import { describe, it, expect } from 'vitest';
import { GameState } from '../src/sim/state.js';
import { flatWorld, makeCtx } from './helpers.js';
import { buildInitiativeOrder, reanimateDeadUnit } from '../src/sim/summon.js';
import { endTurn, checkGameOver, levelUpUnit } from '../src/sim/turn.js';

function unit(over = {}) {
  return { id: 1, player: 1, x: 0, y: 0, hp: 30, maxHp: 30, mp: 5, maxMp: 5, str: 12, agi: 8, vit: 10, dex: 15, luk: 4, int: 6, range: 1, ...over };
}

function playingState() {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(10, 10);
  state.phase = 'playing';
  const a = unit({ id: 1, player: 1, agi: 12, x: 1, y: 1 });
  const b = unit({ id: 2, player: 2, agi: 6, x: 2, y: 2 });
  state.units = [a, b];
  state.rebuildIndexes();
  state.initiativeOrder = buildInitiativeOrder(state);
  state.currentTurnIndex = 0;
  return state;
}

describe('turn / initiative', () => {
  it('orders initiative by agility descending', () => {
    const state = playingState();
    expect(state.initiativeOrder).toEqual([1, 2]);
    expect(state.getActiveUnit().id).toBe(1);
  });

  it('endTurn advances to the next unit and increments the turn count', () => {
    const state = playingState();
    const { ctx } = makeCtx(state);
    const payload = endTurn(ctx);
    expect(state.currentTurnIndex).toBe(1);
    expect(state.getActiveUnit().id).toBe(2);
    expect(state.turnCount).toBe(1);
    expect(state.currentPlayer).toBe(2);
    expect(payload).toEqual({ unit: state.getActiveUnit(), currentPlayer: 2, turnCount: 1 });
  });

  it('wrapping the order rebuilds initiative and resets the index', () => {
    const state = playingState();
    const { ctx } = makeCtx(state);
    endTurn(ctx); // -> unit 2
    endTurn(ctx); // wraps -> unit 1, new round
    expect(state.currentTurnIndex).toBe(0);
    expect(state.getActiveUnit().id).toBe(1);
    expect(state.turnCount).toBe(2);
  });

  it('gives control to the owner of the unit a new round really starts with', () => {
    const state = playingState();
    const { ctx } = makeCtx(state);
    endTurn(ctx); // -> unit 2
    state.getUnitById(1).agi = 3; // crippled during the round: unit 2 is now the quickest
    const payload = endTurn(ctx);
    expect(state.getActiveUnit().id).toBe(2);
    expect(state.currentPlayer).toBe(2);
    expect(payload.currentPlayer).toBe(2);
    expect(state.round).toBe(2);
  });

  it('poison takes effect on the unit whose turn it really is', () => {
    const state = playingState();
    const { ctx } = makeCtx(state);
    endTurn(ctx);
    state.getUnitById(1).agi = 3;
    state.getUnitById(1).tempDebuffs = [{ effectKey: 'poison', poison: 5, duration: 3 }];
    endTurn(ctx); // unit 2 starts the round
    expect(state.getUnitById(1).hp).toBe(30);
    endTurn(ctx); // -> unit 1
    expect(state.getUnitById(1).hp).toBe(25);
  });

  it('a level-up keeps the shares of HP and MP a unit had left', () => {
    const { ctx } = makeCtx(playingState());
    const u = unit({ level: 1, hp: 30, maxHp: 30, mp: 0, maxMp: 20 });
    levelUpUnit(ctx, u);
    expect([u.hp, u.maxHp, u.mp, u.maxMp]).toEqual([33, 33, 6, 22]);
    const hurt = unit({ level: 1, hp: 10, maxHp: 30, mp: 20, maxMp: 20 });
    levelUpUnit(ctx, hurt);
    expect([hurt.hp, hurt.mp]).toEqual([18, 22]);
  });

  it('a raised unit joins the round without anyone losing or repeating a turn', () => {
    const state = playingState();
    const { ctx } = makeCtx(state);
    const add = (over) => state.addUnit(unit(over));
    add({ id: 3, player: 1, agi: 9, x: 3, y: 3 }); // the caster
    add({ id: 4, player: 2, agi: 8, x: 4, y: 4 });
    const fallen = add({ id: 5, player: 2, agi: 8, x: 5, y: 5, hp: 0, name: 'Knight', class: 'knight' });
    state.initiativeOrder = [1, 3, 4, 2];
    state.currentTurnIndex = 1;
    state.getUnitById(1).agi = 1;  // has acted, and is now the slowest
    state.getUnitById(2).agi = 20; // has not, and is now the quickest
    state.ids = { next: () => 9 };
    const raised = reanimateDeadUnit(ctx, state.getUnitById(3), fallen); // AGI 8 -> 6
    expect(raised.player).toBe(1);
    expect(state.initiativeOrder).toEqual([1, 3, 4, 2, 9]);
    expect(state.getActiveUnit().id).toBe(3);
  });

  it('endTurn clears the acted flags for the next unit', () => {
    const state = playingState();
    state.hasMoved = true;
    state.hasAttacked = true;
    const { ctx } = makeCtx(state);
    endTurn(ctx);
    expect(state.hasMoved).toBe(false);
    expect(state.hasAttacked).toBe(false);
  });

  it('checkGameOver declares the surviving player the winner', () => {
    const state = playingState();
    state.getUnitById(2).hp = 0;
    const { ctx, events } = makeCtx(state);
    checkGameOver(ctx);
    const go = events.find((e) => e.type === 'gameOver');
    expect(go).toBeTruthy();
    expect(go.payload.winner).toBe(1);
    expect(state.phase).toBe('gameover');
  });
});
