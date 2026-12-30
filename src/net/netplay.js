// Netplay over the command bus. Because the sim is fully deterministic (single
// seeded RNG) and every action is an intent, online play just needs both peers to
// apply the same intents in the same order against the same seed. Each peer issues
// intents only on its own turn, dispatches them locally, and forwards them; the
// remote peer dispatches them on arrival. RNG rolls (hit/damage) therefore match
// on both sides with no extra syncing — fixing the old re-roll desync.
// The controller checks every intent against the rules and whose turn it is, so a
// tampered peer can only make moves that are allowed.
//
// The one thing a peer can do on the other's turn is call time on it (see
// turn-clock.js). Both sides then have to agree on what was done before that. When
// they cannot, the match is over: playing on would show each of them another battle.

export class NetPlay {
  /** @param {() => void} [opts.onOutOfStep] the two games no longer agree */
  constructor({ transport, controller, localPlayerNumber, onOutOfStep }) {
    this.transport = transport;
    this.controller = controller;
    this.localPlayerNumber = localPlayerNumber;
    this.onOutOfStep = onOutOfStep;
    this.clock = null; // set by the TurnClock
    this._opponent = 3 - localPlayerNumber;
    this._outSeq = 0;
    this._inSeq = 0;
    this._lastSent = new Map(); // turn id → the last intent sent in it
    this._queue = [];
    this._ready = false;

    transport.onMessage = (msg) => this._onMessage(msg);
  }

  /** Call once the match sim is ready to take intents on this side. */
  markReady() {
    this._ready = true;
    for (const msg of this._queue.splice(0)) this._receive(msg);
  }

  /** Keep what arrives for later, e.g. while the draft gives way to the battle. */
  hold() {
    this._ready = false;
  }

  sendLocal(intent) {
    const at = this.controller.state.turnId(), seq = ++this._outSeq;
    this._lastSent.set(at, seq);
    this.transport.send({ kind: 'intent', seq, intent: { ...intent, at } });
    return this.controller.dispatch({ ...intent, at });
  }

  /** Tell the opponent that this player's turn has begun here. */
  announceTurn(at) {
    this.transport.send({ kind: 'turnBegan', at });
  }

  /** End a turn that ran out of time: this player's, or that of an opponent whose game has not. */
  callTime(player, intent) {
    this.transport.send({ kind: 'timeUp', player, after: this._inSeq, intent });
    return this.controller.dispatch(intent, player);
  }

  _onMessage(msg) {
    if (msg?.kind === 'turnBegan') { this.clock?.opponentBegan(msg.at); return; }
    if (msg?.kind === 'intent') {
      if (!(msg.seq > this._inSeq)) return;
      this._inSeq = msg.seq;
    } else if (msg?.kind !== 'timeUp' || msg.intent?.type !== 'timeUp') return;
    if (this._ready) this._receive(msg);
    else this._queue.push(msg);
  }

  _receive({ kind, player, after, intent }) {
    const called = kind === 'timeUp' && player === this.localPlayerNumber;
    if (called && !this._accepts(intent.at, after)) this.onOutOfStep?.();
    else this.controller.dispatch(intent, called ? player : this._opponent);
  }

  /** Whether the opponent called time on a turn that is over, knowing everything that was done in it. */
  _accepts(at, after) {
    return !!this.clock?.allowsCall(at) && (this._lastSent.get(at) ?? 0) <= after;
  }
}
