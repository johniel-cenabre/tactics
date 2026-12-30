import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/events.js';
import { MAX_MISSED_TURNS, ONLINE_PICK_SECONDS, ONLINE_TURN_SECONDS } from '../src/config.js';
import { NetPlay } from '../src/net/netplay.js';
import { TurnClock } from '../src/net/turn-clock.js';
import { GameController } from '../src/sim/commands.js';
import { startDraft } from '../src/sim/draft.js';
import { GameState } from '../src/sim/state.js';
import { createUnit } from '../src/sim/unit.js';
import { createWorld } from '../src/world/worldgen.js';
import { flatWorld } from './helpers.js';

const TURN = ONLINE_TURN_SECONDS * 1000, PICK = ONLINE_PICK_SECONDS * 1000;
const PATIENCE = 6000; // longer than the opponent waits for a game to end its own turn
const CATCH_UP = 11000; // longer than a page that just began takes the opponent's word on the time

/** Two games joined by a line that can be held up, sharing a clock the test sets. */
function online(setUp) {
  const line = { now: 1_000_000, waiting: [], held: false, players: {} };
  for (const me of [1, 2]) {
    const state = new GameState({ seed: 7 }), bus = new EventBus(), controller = new GameController(state, bus);
    controller.setAnimator({ animateAttack: async (_u, _t, strikes, land) => strikes.forEach((_, i) => land(i)) });
    Object.assign(state, { gameMode: 'online', localPlayerNumber: me, playerNames: { 1: 'Ana', 2: 'Ben' } });
    const player = { state, bus, controller, frozen: false, hidden: false, outOfStep: false, over: null };
    const transport = { send: (msg) => line.waiting.push([3 - me, JSON.stringify(msg)]) };
    player.net = new NetPlay({ transport, controller, localPlayerNumber: me, onOutOfStep: () => { player.outOfStep = true; } });
    player.deliver = (msg) => transport.onMessage(JSON.parse(msg));
    player.clock = new TurnClock({ state, bus, netplay: player.net, now: () => line.now, isHidden: () => player.hidden });
    clearInterval(player.clock._timer);
    bus.on('gameOver', (e) => { player.over = e; });
    setUp(player);
    player.net.markReady();
    line.players[me] = player;
  }
  const settle = async () => {
    for (let i = 0; i < 8; i++) {
      if (!line.held) for (const [to, msg] of line.waiting.splice(0)) line.players[to].deliver(msg);
      await Promise.all([1, 2].map((p) => line.players[p].controller.settled));
      await Promise.resolve();
    }
  };
  const pass = async (ms) => {
    for (const end = line.now + ms; line.now < end;) {
      line.now += 250;
      for (const p of [1, 2]) if (!line.players[p].frozen) line.players[p].clock.tick();
      await settle();
    }
  };
  return { line, a: line.players[1], b: line.players[2], settle, pass };
}

/** Ana's knight acts first, then Ben's; both far apart. */
const battle = (player) => {
  player.state.world = flatWorld();
  player.state.addUnit(createUnit({ id: 1, player: 1, classKey: 'ninja', x: 0, y: 0 }));
  player.state.addUnit(createUnit({ id: 2, player: 2, classKey: 'knight', x: 7, y: 7 }));
  player.controller.startPlaying();
};
const draft = (player) => {
  player.state.settings.draftPicksPerPlayer = 5;
  player.state.world = createWorld({ w: 27, h: 15, centerPlazaRadius: 0.35, seed: 7 });
  startDraft(player.controller.ctx);
};
const board = ({ state }) => JSON.stringify([state.turnId(), state.missedTurns, state.units.map((u) => [u.id, u.class, u.x, u.y, u.hp, u.facing])]);

describe('turn clock', () => {
  it('ends a turn that runs out, on both sides', async () => {
    const { a, b, pass } = online(battle);
    await pass(TURN - 500);
    expect(a.state.turnId()).toBe('turn 0');
    await pass(1000);
    expect(a.state.turnId()).toBe('turn 1');
    expect(a.state.missedTurns).toEqual({ 1: 1, 2: 0 });
    expect(board(b)).toBe(board(a));
  });

  it('keeps what the player had done, and does not count that turn as missed', async () => {
    const { a, b, pass } = online(battle);
    await a.net.sendLocal({ type: 'move', unitId: 1, toGx: 2, toGy: 0 });
    await pass(TURN + 250);
    expect(a.state.getUnitById(1).x).toBe(2);
    expect(a.state.missedTurns[1]).toBe(0);
    expect(board(b)).toBe(board(a));
  });

  it('gives a new turn its full time', async () => {
    const { a, pass } = online(battle);
    await pass(TURN - 1000);
    await a.net.sendLocal({ type: 'endTurn', unitId: 1 });
    await pass(TURN - 1000);
    expect(a.state.turnId()).toBe('turn 1');
  });

  it('gives the match to the opponent after too many missed turns in a row', async () => {
    const { a, b, pass } = online(battle);
    for (let i = 0; i < MAX_MISSED_TURNS; i++) {
      expect(a.over).toBe(null);
      await pass(TURN + 250);
      await b.net.sendLocal({ type: 'endTurn', unitId: 2 });
    }
    expect([a.over.winner, b.over.winner]).toEqual([2, 2]);
    expect(a.over.title).toBe('Ben wins! Ana ran out of time.');
  });

  it('ends the turn of a frozen opponent, who agrees on waking up', async () => {
    const { a, b, pass, settle } = online(battle);
    a.frozen = true;
    await pass(TURN + PATIENCE);
    expect(b.state.turnId()).toBe('turn 1');
    a.frozen = false;
    await pass(250);
    await settle();
    expect(a.outOfStep).toBe(false);
    expect(board(a)).toBe(board(b));
  });

  it('refuses to have a running turn cut short', async () => {
    const { a, b, pass, settle } = online(battle);
    await pass(CATCH_UP);
    b.net.callTime(1, { type: 'timeUp', at: 'turn 0' });
    await settle();
    expect(a.state.turnId()).toBe('turn 0');
    expect(a.outOfStep).toBe(true);
  });

  it('stops the match when the opponent called time without knowing the last move', async () => {
    const { line, a, b, pass, settle } = online(battle);
    await pass(TURN - 250);
    line.held = true; // the move is sent, but the line is stuck
    await a.net.sendLocal({ type: 'move', unitId: 1, toGx: 2, toGy: 0 });
    await pass(PATIENCE);
    expect(b.state.turnId()).toBe('turn 1');
    line.held = false;
    await settle();
    expect(a.outOfStep).toBe(true);
  });

  it('picks and places a hero for a player who does not', async () => {
    const { a, b, pass } = online(draft);
    await pass(PICK + 250);
    expect(a.state.units.map((u) => u.player)).toEqual([1]);
    expect(a.state.turnId()).toBe('pick 1');
    expect(board(b)).toBe(board(a));
  });

  it('places the hero a player had chosen', async () => {
    const { a, b, pass } = online(draft);
    await a.net.sendLocal({ type: 'draftPick', classKey: 'monk' });
    await pass(PICK + 250);
    expect(a.state.units.map((u) => u.class)).toEqual(['monk']);
    expect(a.state.missedTurns[1]).toBe(0);
    expect(board(b)).toBe(board(a));
  });

  it('is not needed offline: nothing ends a turn by itself', () => {
    const state = new GameState({ seed: 7 });
    battle({ state, controller: new GameController(state, new EventBus()) });
    expect(state.turnId()).toBe('turn 0');
  });
});

