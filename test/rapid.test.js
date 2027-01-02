import { describe, it, expect } from 'vitest';
import { decideIntent } from '../src/ai/planner.js';
import { EventBus } from '../src/core/events.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { GameController } from '../src/sim/commands.js';
import { getAvailableSkills } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { createUnit } from '../src/sim/unit.js';
import { describeAction } from '../src/ui/describe-action.js';
import { flatWorld } from './helpers.js';

const [SKEWER, RAPID] = ['skewer', 'rapid'].map((key) => CLASS_SKILLS.amazon.findIndex((s) => s.effectKey === key));

/** A level 3 Amazon with MP to spare, whose Rapid took effect, on her turn with a sturdy enemy two tiles away. */
async function underRapid(foeStats = {}) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(12, 12);
  const bus = new EventBus(), controller = new GameController(state, bus), strikes = [];
  controller.setAnimator({ animateAttack: async (_u, _t, all, land) => { strikes.push(all.length); all.forEach((_, i) => land(i)); } });
  const unit = (player, classKey, x, stats) => state.addUnit(Object.assign(createUnit({ id: state.ids.next(), player, classKey, x, y: 1, level: 3 }), stats));
  const amazon = unit(1, 'amazon', 1, { mp: 20, maxMp: 20, dex: 40, agi: 60 });
  const foe = unit(2, 'treant', 3, { agi: 30, hp: 500, maxHp: 500, facing: { dx: 0, dy: 0 }, ...foeStats });
  unit(2, 'mage', 11, { hp: 500, maxHp: 500 });
  controller.startPlaying();
  state.initiativeOrder = [amazon.id, foe.id];
  state.currentTurnIndex = 0;
  const skill = (index, target) => controller.dispatch({ type: 'skill', unitId: amazon.id, targetId: target.id, skillIndex: index });
  await skill(RAPID, amazon);
  await controller.dispatch({ type: 'endTurn', unitId: amazon.id });
  await controller.dispatch({ type: 'endTurn', unitId: foe.id });
  return { state, amazon, foe, strikes, skewer: () => skill(SKEWER, foe), attack: () => controller.dispatch({ type: 'attack', unitId: amazon.id, targetId: foe.id }) };
}

describe('Rapid', () => {
  it('makes a basic attack strike twice on her next turn', async () => {
    const { state, strikes, attack } = await underRapid();
    await attack();
    expect([strikes, state.hasAttacked]).toEqual([[2], true]);
  });

  it('makes Skewer hit twice, for its price once, with the lasting AGI loss each time', async () => {
    const { state, amazon, foe, skewer } = await underRapid();
    const { mp } = amazon, { agi, hp } = foe;
    const card = describeAction(state, amazon, foe, getAvailableSkills(state, amazon)[SKEWER]);
    await skewer();
    const each = Math.ceil(amazon.str * 0.4 + amazon.dex * 0.5 - foe.vit * 0.3 - foe.luk * 0.2);
    expect([hp - foe.hp, agi - foe.agi, mp - amazon.mp]).toEqual([2 * each, 2 * Math.floor(each / 2), CLASS_SKILLS.amazon[SKEWER].cost]);
    expect([card.damage, card.notes.some((n) => n.label === 'Strikes twice')]).toEqual([2 * each, true]);
    expect(state.hasAttacked).toBe(true);
  });

  it('does not go on when the first hit was enough', async () => {
    const { foe, skewer } = await underRapid({ hp: 5 });
    const { agi } = foe;
    await skewer();
    expect(foe.hp).toBe(0);
    expect(agi - foe.agi).toBeLessThan(agi / 2);
  });

  it('is used by the CPU for whatever hits harder, skills included', async () => {
    for (const level of ['easy', 'normal', 'hard']) {
      const { state, amazon } = await underRapid();
      state.aiDifficulty = level;
      expect(decideIntent(state, amazon)).toMatchObject({ type: 'skill', skillIndex: SKEWER });
      amazon.mp = 2;
      expect(decideIntent(state, amazon)).toMatchObject({ type: 'attack' });
    }
  });
});
