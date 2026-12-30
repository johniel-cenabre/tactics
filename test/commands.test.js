import { describe, it, expect } from 'vitest';
import { GameState } from '../src/sim/state.js';
import { EventBus } from '../src/core/events.js';
import { GameController } from '../src/sim/commands.js';
import { createUnit } from '../src/sim/unit.js';
import { flatWorld } from './helpers.js';

/** A match with a knight next to a mage, and an animator that waits to be let go. */
function match() {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld();
  const controller = new GameController(state, new EventBus());
  let finish;
  controller.setAnimator({
    animateMove: () => new Promise((done) => { finish = done; }),
    animateAttack: (_unit, _target, _strikes, land) => new Promise((done) => { finish = () => { land(0); done(); }; }),
  });
  state.addUnit(createUnit({ id: 1, player: 1, classKey: 'knight', x: 1, y: 1 }));
  state.addUnit(createUnit({ id: 2, player: 2, classKey: 'mage', x: 2, y: 1 }));
  controller.startPlaying();
  return { state, controller, finish: () => finish() };
}

/** Leave while the action is being animated, as a restart does. */
async function leaveDuring({ state, controller, finish }, intent) {
  const done = controller.dispatch(intent);
  await Promise.resolve();
  state.clearUnits();
  state.phase = 'draft';
  finish();
  await done;
}

describe('checking intents', () => {
  const instant = { animateAttack: async (_unit, _target, strikes, land) => strikes.forEach((_, i) => land(i)) };

  it('turns down moves, attacks and skills that are out of reach', async () => {
    const { state, controller } = match();
    controller.setAnimator(instant);
    const knight = state.getActiveUnit(), mage = state.getUnitById(2);
    await controller.dispatch({ type: 'move', unitId: 1, toGx: 2, toGy: 1 }); // taken
    knight.agi = 1; // walks 4 tiles
    await controller.dispatch({ type: 'move', unitId: 1, toGx: 7, toGy: 7 });
    expect([knight.x, knight.y, state.hasMoved]).toEqual([1, 1, false]);
    mage.x = 5;
    await controller.dispatch({ type: 'attack', unitId: 1, targetId: 2, strikes: [{ isHit: true, damage: 99 }] });
    expect([mage.hp, state.hasAttacked]).toEqual([mage.maxHp, false]);
  });

  it('lets an online opponent act only on their own turn', async () => {
    const { state, controller } = match();
    await controller.dispatch({ type: 'endTurn', unitId: 1 }, 2);
    expect(state.getActiveUnit().id).toBe(1);
    await controller.dispatch({ type: 'endTurn', unitId: 1 }, 1);
    expect(state.getActiveUnit().id).toBe(2);
  });

  it('casts an ally skill on the caster when no target is given', async () => {
    const { state, controller } = match();
    controller.setAnimator(instant);
    const smith = state.addUnit(createUnit({ id: 3, player: 1, classKey: 'blacksmith', x: 4, y: 4, level: 2 }));
    state.initiativeOrder = [3, 1, 2];
    await controller.dispatch({ type: 'skill', unitId: 3, targetId: null, skillIndex: 0 });
    expect(smith.tempBuffs).toEqual([{ str: 2, effectKey: 'forge', duration: 3 }]);
  });
});

describe('leaving a match during an animation', () => {
  it('puts nobody on the board of the next match', async () => {
    const m = match();
    await leaveDuring(m, { type: 'move', unitId: 1, toGx: 1, toGy: 2 });
    expect(m.state.getUnitAtTile(1, 2)).toBe(null);
    expect(m.state.hasMoved).toBe(false);
  });

  it('lands no blow either', async () => {
    const m = match();
    const mage = m.state.getUnitById(2);
    await leaveDuring(m, { type: 'attack', unitId: 1, targetId: 2 });
    expect(mage.hp).toBe(mage.maxHp);
  });
});
