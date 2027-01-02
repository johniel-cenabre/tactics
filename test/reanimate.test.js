import { describe, it, expect } from 'vitest';
import { decideIntent } from '../src/ai/planner.js';
import { EventBus } from '../src/core/events.js';
import { applyDamage } from '../src/sim/combat.js';
import { GameController } from '../src/sim/commands.js';
import { getAvailableSkills, getSkillRangeTiles } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { createUnit } from '../src/sim/unit.js';
import { describeAction } from '../src/ui/describe-action.js';
import { flatWorld } from './helpers.js';

const REANIMATE = 1;

/** A level 2 Necromancer on his turn, with others as [player, class, x, y]. Nobody faces anywhere, so no blow is flanked. */
function battle(...others) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(12, 12);
  state.aiDifficulty = 'hard';
  const controller = new GameController(state, new EventBus());
  const all = [[1, 'necromancer', 1, 1], ...others].map(([player, classKey, x, y]) => {
    const unit = createUnit({ id: state.ids.next(), player, classKey, x, y, level: 2 });
    return state.addUnit(Object.assign(unit, { facing: { dx: 0, dy: 0 } }));
  });
  controller.startPlaying();
  state.initiativeOrder = all.map((u) => u.id);
  const [necro] = all;
  const kill = (victim) => applyDamage(controller.ctx, { attacker: necro, victim, amount: 99, preHit: true });
  const cast = () => controller.dispatch({ type: 'skill', unitId: necro.id, targetId: necro.id, skillIndex: REANIMATE });
  return { state, all, kill, cast, skill: () => getAvailableSkills(state, necro)[REANIMATE] };
}

describe('Reanimate', () => {
  it('hurts the enemies beside whoever rises, and nobody else', async () => {
    const { state, all: [necro, knight, beside, apart, friend], kill, cast } = battle(
      [1, 'knight', 6, 6], [2, 'berserker', 6, 7], [2, 'berserker', 7, 7], [1, 'berserker', 5, 6],
    );
    kill(knight);
    await cast();
    const armor = beside.int * 0.4 + beside.luk * 0.3, lost = (u) => u.maxHp - u.hp;
    expect(state.getUnitAtTile(6, 6)).toMatchObject({ class: 'knight', player: 1, isReanimated: true });
    expect(lost(beside)).toBe(Math.ceil(necro.int * 0.7 - armor));
    expect([apart, friend].map(lost)).toEqual([0, 0]);
    expect(necro.mp).toBe(necro.maxMp - 9);
  });

  it('raises the last ally to fall, and an enemy only when there is none', async () => {
    const { state, all: [, mage, monk, foe], kill, cast } = battle([1, 'mage', 4, 4], [1, 'monk', 8, 8], [2, 'knight', 6, 6], [2, 'ghoul', 9, 1]);
    for (const u of [monk, mage, foe]) kill(u);
    const risen = () => state.units.filter((u) => u.isReanimated).map((u) => u.class);
    for (let i = 0; i < 3; i++) {
      state.units[0].mp = 20;
      state.hasAttacked = false;
      await cast();
    }
    expect(risen()).toEqual(['mage', 'monk', 'knight']);
  });

  it('shows where it will happen and what it does there', () => {
    const { state, all: [necro, knight], kill, skill } = battle([1, 'knight', 6, 6], [2, 'berserker', 6, 7]);
    kill(knight);
    const tiles = getSkillRangeTiles(state, necro, skill()).map((t) => `${t.gx},${t.gy}`).sort();
    expect(tiles).toEqual(['5,6', '6,5', '6,7', '7,6']); // around where the knight fell
    expect(describeAction(state, necro, necro, skill()).notes[0].label).toMatch(/^Berserker takes \d+$/);
  });

  it('is what the CPU does when it finishes somebody off', () => {
    const { state, all: [necro, knight, weak], kill } = battle([1, 'knight', 6, 6], [2, 'berserker', 6, 7]);
    kill(knight);
    weak.hp = 2;
    expect(decideIntent(state, necro)).toMatchObject({ type: 'skill', skillIndex: REANIMATE });
  });
});
