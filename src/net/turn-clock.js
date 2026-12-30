// The clock of an online match: how long a player has for a hero's turn or a draft pick.
//
// A player's own game ends the turn when time is up. If it does not, because it froze or
// was tampered with, the opponent's game does so a little later. Each game plays its
// animations at its own pace, so the two never begin a turn at quite the same moment:
// the player's game says when the turn began, and the opponent's counts from there.

import { ONLINE_PICK_SECONDS, ONLINE_TURN_SECONDS } from '../config.js';
import { standInPick } from '../ai/draft-ai.js';

const TICK_MS = 250;
/** Extra time for the player's own game to end the turn. */
const GRACE_MS = 5000;
/** How long its word that the turn began may take before the turn is counted without it. */
const LAG_MS = 15000;
/** Ticks this far apart mean the page was asleep. */
const ASLEEP_MS = 4000;
/** For this long after being hidden or asleep, a page takes the opponent's word on the time. */
const CATCH_UP_MS = 10000;
/** How far the two clocks may disagree on when a turn is over. */
const LEEWAY_MS = 1000;

export class TurnClock {
  /**
   * @param {(clock: { mine: boolean, endsAt: number }|null) => void} [opts.onChange]
   * @param {() => number} [opts.now]
   * @param {() => boolean} [opts.isHidden] whether the page is out of sight, and so standing still
   */
  constructor({ state, bus, netplay, onChange = () => {}, now = Date.now, isHidden = () => document.hidden }) {
    Object.assign(this, { state, netplay, onChange, now, isHidden });
    this._turn = null;         // { id, player, mine, limit, endsAt, callAt, called }
    this._began = new Map();   // opponent's turns not reached here yet → when they began there
    this._over = new Set();    // ids of the turns gone by
    this._lastTick = now();
    this._awakeSince = -Infinity;
    netplay.clock = this;
    this._off = [
      ...['draftStarted', 'draftTurnChanged', 'turnChanged'].map((type) => bus.on(type, () => this._begin())),
      ...['draftComplete', 'gameOver'].map((type) => bus.on(type, () => this._finish())),
    ];
    this._timer = setInterval(() => this.tick(), TICK_MS);
  }

  stop() {
    clearInterval(this._timer);
    this._off.forEach((off) => off());
    this._finish();
  }

  tick() {
    const now = this.now(), turn = this._turn;
    if (this.isHidden() || now - this._lastTick > ASLEEP_MS) this._awakeSince = now;
    this._lastTick = now;
    if (!turn || turn.called) return;
    // Straight after waking up, the opponent's last intents may still be on their way in.
    if (now >= (turn.mine ? turn.endsAt : Math.max(turn.callAt, this._awakeSince + GRACE_MS))) this._call(turn);
  }

  /** The opponent's game has begun a turn of theirs. Saying so again does not buy more time. */
  opponentBegan(id) {
    const turn = this._turn;
    if (turn?.id !== id) { if (!this._began.has(id)) this._began.set(id, this.now()); }
    else if (!turn.mine && !turn.began) this._count(turn, this.now());
  }

  /** Whether the opponent may call time on this player's turn: never while it is still running. */
  allowsCall(id) {
    if (id == null) return false;
    this.tick();
    const now = this.now(), turn = this._turn;
    return this._over.has(id) || now - this._awakeSince < CATCH_UP_MS || (turn?.id === id && now >= turn.endsAt - LEEWAY_MS);
  }

  _begin() {
    const { state, netplay } = this, id = state.turnId();
    if (this._turn?.id === id) return;
    this._finish();
    const player = netplay.controller.playerToAct(), mine = player === netplay.localPlayerNumber;
    if (mine) netplay.announceTurn(id);
    const limit = 1000 * (state.phase === 'draft' ? ONLINE_PICK_SECONDS : ONLINE_TURN_SECONDS);
    this._count({ id, player, mine, limit }, mine ? undefined : this._began.get(id));
    this._began.delete(id);
  }

  _count(turn, began) {
    const endsAt = (began ?? this.now()) + turn.limit;
    this._turn = { ...turn, began, endsAt, callAt: endsAt + GRACE_MS + (began ? 0 : LAG_MS) };
    this.onChange({ mine: turn.mine, endsAt });
  }

  _finish() {
    if (!this._turn) return;
    this._over.add(this._turn.id);
    this._turn = null;
    this.onChange(null);
  }

  async _call(turn) {
    const { state, netplay } = this;
    turn.called = true;
    // What the opponent did just in time may still be playing here.
    if (!turn.mine) await netplay.controller.settled;
    if (this._turn !== turn) return;
    const pick = state.phase === 'draft' && { classKey: standInPick(state) };
    netplay.callTime(turn.player, { type: 'timeUp', at: turn.id, ...pick });
  }
}
