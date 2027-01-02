import { describe, it, expect } from 'vitest';
import { decideIntent } from '../src/ai/planner.js';
import { EventBus } from '../src/core/events.js';
import { skillLook } from '../src/data/battle-fx.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { GameController } from '../src/sim/commands.js';
import { landingTile } from '../src/sim/leap.js';
import { getAvailableSkills, getSkillTargetTiles } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { createUnit, moveTiles } from '../src/sim/unit.js';
import { describeAction } from '../src/ui/describe-action.js';
import { TileType } from '../src/world/tile-types.js';
import { flatWorld } from './helpers.js';

const KICK = CLASS_SKILLS.barbarian.findIndex((s) => s.effectKey === 'meteorKick');

/** A level 2 Barbarian on his turn at (3, 6), with others as [player, class, x, y]. */
function battle(...others) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(13, 13);
  const bus = new EventBus(), controller = new GameController(state, bus);
  const all = [[1, 'barbarian', 3, 6], ...others].map(([player, classKey, x, y]) => state.addUnit(
    Object.assign(createUnit({ id: state.ids.next(), player, classKey, x, y, level: 2 }), { facing: { dx: 0, dy: 1 } }),
  ));
  controller.startPlaying();
  state.initiativeOrder = all.map((u) => u.id);
  const [barbarian, target] = all;
  const kick = (at = target) => controller.dispatch({ type: 'skill', unitId: barbarian.id, targetId: at.id, skillIndex: KICK });
  return { state, bus, controller, all, kick };
}

const at = ({ x, y }) => [x, y];
const block = (state, type, ...tiles) => { for (const [x, y] of tiles) state.world.type[y][x] = type; };

describe('Meteor Kick', () => {
  it('lands beside the target, on the near side, and pins it down', async () => {
    const { state, all: [barbarian, target], kick } = battle([2, 'knight', 8, 6]);
    const { hp, mp } = barbarian, { agi } = target, full = target.hp;
    await kick();
    expect(at(barbarian)).toEqual([7, 6]);
    expect(barbarian.facing).toEqual({ dx: 1, dy: 0 });
    expect([state.getUnitAtTile(7, 6), state.getUnitAtTile(3, 6)]).toEqual([barbarian, null]);
    expect(target.tempDebuffs).toEqual([{ agi, effectKey: 'meteorKick', duration: 3 }]);
    expect([moveTiles(target), target.hp]).toEqual([0, full]);
    expect([barbarian.hp, barbarian.mp]).toEqual([hp - 2, mp - 2]);
  });

  it('takes the nearest free tile when others stand in the way, whoever they are', async () => {
    const near = [[1, 'mage', 7, 6], [2, 'monk', 8, 5], [1, 'monk', 8, 7]];
    const one = battle([2, 'knight', 8, 6], ...near);
    await one.kick();
    expect(at(one.all[0])).toEqual([9, 6]); // over the target
    const none = battle([2, 'knight', 8, 6], ...near, [2, 'mage', 9, 6]);
    expect(describeAction(none.state, none.all[0], none.all[1], getAvailableSkills(none.state, none.all[0])[KICK]).notes[0].label)
      .toBe(`No room beside ${none.all[1].name}: you land 2 tiles away`);
    await none.kick();
    expect(at(none.all[0])).toEqual([6, 6]);
  });

  it('stays where he is from right beside the target, or if nothing nearer is free', async () => {
    const beside = battle([2, 'knight', 4, 6]);
    await beside.kick();
    expect(at(beside.all[0])).toEqual([3, 6]);
    const crowd = battle([2, 'knight', 5, 6], [2, 'monk', 4, 6], [2, 'monk', 6, 6], [2, 'monk', 5, 5], [2, 'monk', 5, 7]);
    await crowd.kick();
    expect(at(crowd.all[0])).toEqual([3, 6]);
  });

  it('never lands in water, in a tree, off the map or on somebody', () => {
    const { state, all: [barbarian, target] } = battle([2, 'knight', 0, 12], [2, 'monk', 1, 12]);
    block(state, TileType.WATER, [0, 11]);
    Object.assign(barbarian, { x: 3, y: 12 });
    state.rebuildIndexes();
    expect(landingTile(state, barbarian, target)).toEqual({ gx: 2, gy: 12 });
    block(state, TileType.TREE, [2, 12]);
    expect(landingTile(state, barbarian, target)).toEqual({ gx: 1, gy: 11 });
    block(state, TileType.ROCK, [1, 11], [0, 10]);
    expect(landingTile(state, barbarian, target)).toEqual({ gx: 3, gy: 12 });
  });

  it('reaches five tiles, in a clear line', () => {
    const { state, all: [barbarian] } = battle([2, 'knight', 8, 6], [2, 'monk', 9, 6], [1, 'mage', 5, 6]);
    const targets = () => getSkillTargetTiles(state, barbarian, getAvailableSkills(state, barbarian)[KICK]).map((t) => t.targetUnit.class);
    expect(targets()).toEqual(['knight']); // a unit in between does not matter
    block(state, TileType.ROCK, [6, 6]);
    expect(targets()).toEqual([]);
  });

  it('picks up a gem where he lands, after paying for the kick', async () => {
    const { state, all: [barbarian], kick } = battle([2, 'knight', 8, 6]);
    state.powerups.set(state.tileKey(7, 6), { type: 'green' });
    barbarian.hp = 10;
    await kick();
    expect([barbarian.hp, state.powerups.size]).toEqual([14, 0]);
  });

  it('can take his last HP, and then he falls where he landed', async () => {
    const { state, all: [barbarian, target], kick } = battle([2, 'knight', 8, 6], [1, 'monk', 0, 0]);
    state.powerups.set(state.tileKey(7, 6), { type: 'green' });
    barbarian.hp = 2;
    await kick();
    expect([barbarian.hp, at(barbarian), state.getUnitAtTile(7, 6)]).toEqual([0, [7, 6], null]);
    expect([moveTiles(target), state.powerups.size]).toEqual([0, 1]);
    expect(state.getActiveUnit()).toBe(target);
  });

  it('leaves the walk for afterwards, from the new tile, and cannot be undone', async () => {
    const { state, controller, all: [barbarian], kick } = battle([2, 'knight', 8, 6]);
    await kick();
    await controller.dispatch({ type: 'undoMove', unitId: barbarian.id });
    expect(at(barbarian)).toEqual([7, 6]);
    await controller.dispatch({ type: 'move', unitId: barbarian.id, toGx: 7, toGy: 8 });
    expect([at(barbarian), state.hasMoved]).toEqual([[7, 8], true]);
    await controller.dispatch({ type: 'undoMove', unitId: barbarian.id });
    expect(at(barbarian)).toEqual([7, 8]);
  });

  it('is judged by the CPU by the tile it ends on', () => {
    for (const aiDifficulty of ['normal', 'hard']) {
      const friends = [[1, 'knight', 6, 7], [1, 'paladin', 6, 5]];
      const open = battle([2, 'knight', 8, 6], ...friends);
      open.state.aiDifficulty = aiDifficulty;
      expect(decideIntent(open.state, open.all[0])).toMatchObject({ type: 'skill', skillIndex: KICK });
      const deep = battle([2, 'knight', 8, 6], [2, 'berserker', 12, 5], [2, 'samurai', 12, 7], [2, 'berserker', 12, 6], [2, 'lancer', 12, 4]);
      Object.assign(deep.state, { aiDifficulty, hasMoved: true }); // no way back out
      expect(decideIntent(deep.state, deep.all[0])).not.toMatchObject({ type: 'skill', skillIndex: KICK });
    }
  });

  it('every skill that leaps is shown as a leap', () => {
    for (const skill of Object.values(CLASS_SKILLS).flat()) expect([skill.name, skillLook(skill).kind === 'leap']).toEqual([skill.name, !!skill.leap]);
  });
});
