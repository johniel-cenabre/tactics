import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/events.js';
import { GameController } from '../src/sim/commands.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { applyDamage, basicDamage } from '../src/sim/combat.js';
import { getAvailableSkills, getSkillTargetTiles } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { reanimateDeadUnit } from '../src/sim/summon.js';
import { effectTotal, guardOf, lookOf } from '../src/sim/temp-effects.js';
import { createUnit, getEffectiveStat, unitStatusEffects } from '../src/sim/unit.js';
import { bestChance, listStrikes } from '../src/ai/strikes.js';
import { forecastSkill } from '../src/ai/forecast.js';
import { mayPayHp } from '../src/ai/hp-rules.js';
import { decideIntent } from '../src/ai/planner.js';
import { wouldAct } from '../src/ai/possession.js';
import { mayUseStatus } from '../src/ai/status-rules.js';
import { describeAction } from '../src/ui/describe-action.js';
import { flatWorld } from './helpers.js';

/** Units as [player, class, x, y, level]; the first one is on turn, the others follow in this order. */
function battle(...units) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(12, 12);
  state.settings.maxTurns = 500;
  const controller = new GameController(state, new EventBus());
  const all = units.map(([player, classKey, x, y, level = 3], i) => createUnit({ id: state.ids.next(), player, classKey, x, y, level }));
  for (const u of all) state.addUnit(u);
  controller.startPlaying();
  state.initiativeOrder = all.map((u) => u.id);
  const cast = (name, target) => {
    const unit = state.getActiveUnit();
    const skillIndex = getAvailableSkills(state, unit).findIndex((s) => s.name === name);
    return controller.dispatch({ type: 'skill', unitId: unit.id, targetId: target?.id ?? unit.id, skillIndex });
  };
  const end = () => controller.dispatch({ type: 'endTurn' });
  const hit = (attacker, victim, amount) => applyDamage(controller.ctx, { attacker, victim, amount, preHit: true, ignoreFacing: true });
  return { state, controller, all, cast, end, hit, skill: (unit, name) => getAvailableSkills(state, unit).find((s) => s.name === name) };
}

describe('Gladiator', () => {
  it('adds half her VIT to her STR and costs 70% of it, until the end of her next turn', async () => {
    const { all: [glad], cast, end } = battle([1, 'gladiator', 1, 1], [2, 'mage', 9, 9]);
    const { str, vit } = glad, charged = [Math.floor(vit * 0.5), -Math.floor(vit * 0.7)];
    await cast('Charge');
    const now = () => [getEffectiveStat(glad, 'str') - str, getEffectiveStat(glad, 'vit') - vit];
    expect(now()).toEqual(charged);
    await end(); await end();
    expect(now()).toEqual(charged); // her next turn
    await end();
    expect(now()).toEqual([0, 0]);
  });

  it('gets up on her next turn with 1 HP, once', async () => {
    const { state, all: [glad, mage], cast, end, hit } = battle([1, 'gladiator', 1, 1], [2, 'mage', 1, 3]);
    await cast('Endure');
    await end();
    hit(mage, glad, 99);
    await end();
    expect([state.phase, state.getActiveUnit(), glad.hp, glad.downed, state.deadCorpseCount]).toEqual(['playing', glad, 1, false, 0]);
    expect(glad.tempBuffs).toEqual([]);
    await end();
    hit(mage, glad, 99);
    await end();
    expect([state.phase, glad.hp, !!glad.downed]).toEqual(['gameover', 0, false]);
  });

  it('steps aside if somebody stands where she fell', async () => {
    const { state, all: [glad, mage, ghoul], cast, end, hit } = battle([1, 'gladiator', 5, 5], [2, 'mage', 1, 3], [2, 'ghoul', 5, 7]);
    await cast('Endure');
    await end();
    hit(mage, glad, 99);
    await end();
    Object.assign(ghoul, { x: 5, y: 5 });
    state.rebuildIndexes();
    await end();
    expect([glad.hp, Math.abs(glad.x - 5) + Math.abs(glad.y - 5)]).toEqual([1, 1]);
  });
});

describe('Druid', () => {
  it('takes 30% of what linked allies take, but not the other way round', async () => {
    const { state, all: [druid, mage, ghoul, foe], cast, end, hit, controller } = battle([1, 'druid', 1, 1], [1, 'mage', 2, 2], [1, 'ghoul', 1, 3], [2, 'knight', 9, 9]);
    await cast('Link', druid);
    expect(guardOf(state.units, druid)).toBe(null);
    await cast('Link', mage);
    state.hasAttacked = false;
    await cast('Link', ghoul);
    const before = [druid.hp, mage.hp, ghoul.hp];
    hit(foe, mage, 10);
    expect([druid.hp, mage.hp, ghoul.hp]).toEqual([before[0] - 3, before[1] - 7, before[2]]);
    hit(foe, druid, 5);
    expect([druid.hp, mage.hp]).toEqual([before[0] - 8, before[1] - 7]);
    expect(controller.state.phase).toBe('playing');
    await end();
  });

  it('gains 1 STR for every ally he is linked to, while the link lasts', async () => {
    const { state, all: [druid, mage, monk, foe], cast, end, hit } = battle([1, 'druid', 1, 1], [1, 'mage', 2, 2], [1, 'monk', 1, 3], [2, 'knight', 1, 4]);
    druid.mp = 30;
    const { str } = druid, gained = () => getEffectiveStat(druid, 'str') - str;
    const link = async (ally) => { await cast('Link', ally); state.hasAttacked = false; };
    await link(mage);
    await link(mage); // renewed, not added
    expect(gained()).toBe(1);
    await link(monk);
    expect([gained(), unitStatusEffects(druid).buffs]).toEqual([2, [{ name: 'Links', detail: '+2 STR' }]]);
    await cast('Bear Form');
    expect(gained()).toBe(4); // twice as much as a bear
    druid.tempBuffs = druid.tempBuffs.filter((e) => !e.look);
    while (state.getActiveUnit() !== foe) await end();
    monk.hp = 1;
    hit(foe, monk, 5);
    await end();
    expect([monk.hp, gained()]).toEqual([0, 1]);
    for (let turns = 0; turns < 5;) { if (state.getActiveUnit() === mage) turns++; await end(); }
    expect([gained(), druid.tempBuffs]).toEqual([0, []]);
  });

  it('shows as a bear for three turns, stronger and healing himself, and half as much whoever is linked', async () => {
    const { state, all: [druid, mage, foe], cast, end } = battle([1, 'druid', 1, 1], [1, 'mage', 2, 2], [2, 'knight', 9, 9]);
    await cast('Link', mage);
    state.hasAttacked = false;
    const str = [druid, mage].map((u) => getEffectiveStat(u, 'str'));
    await cast('Bear Form');
    expect([druid, mage].map((u) => getEffectiveStat(u, 'str'))).toEqual([str[0] + 1, str[1]]); // 2 for the link instead of 1
    druid.hp = mage.hp = 1;
    const regen = druid.tempBuffs.find((e) => e.look).heal, half = mage.tempBuffs.find((e) => e.heal).heal;
    expect(half).toBe(Math.max(1, Math.floor(regen / 2)));
    const seen = [];
    for (let i = 0; i < 5; i++) { seen.push(lookOf(druid)); await end(); await end(); await end(); }
    expect(seen).toEqual(['bear', 'bear', 'bear', 'bear', 'druid']);
    expect(getEffectiveStat(druid, 'str')).toBe(druid.str); // the link ran out, too
    expect([druid.hp, mage.hp]).toEqual([1 + 3 * regen, 1 + 3 * half]);
    expect(foe.hp).toBe(foe.maxHp);
  });

  it('heals more as a bear for every ally he is linked to', async () => {
    const heals = async (links) => {
      const { state, all: [druid, ...others], cast } = battle([1, 'druid', 1, 1], [1, 'mage', 2, 2], [1, 'monk', 1, 3], [2, 'knight', 9, 9]);
      druid.mp = 30;
      for (const ally of others.slice(0, links)) { await cast('Link', ally); state.hasAttacked = false; }
      await cast('Bear Form');
      return [druid, ...others].map((u) => effectTotal(u.tempBuffs, 'heal'));
    };
    expect([await heals(0), await heals(1), await heals(2)]).toEqual([[2, 0, 0, 0], [4, 2, 0, 0], [6, 3, 3, 0]]);
  });
});

describe('Demon', () => {
  it('lets an ally act at once in her own turn, and may walk afterwards', async () => {
    const { state, controller, all: [demon, knight, foe], cast, end, skill } = battle([1, 'demon', 1, 1], [1, 'knight', 2, 2], [2, 'mage', 5, 2]);
    expect(skill(demon, 'Hell Fire').disabled).toBe(true);
    expect(getSkillTargetTiles(state, demon, skill(demon, 'Possess')).map((t) => t.targetUnit)).toEqual([knight]);
    const { hp, mp } = demon, cost = skill(demon, 'Possess').cost;
    await cast('Possess', knight);
    expect([demon.hp, demon.mp]).toEqual([hp, mp - cost]);
    expect([state.getActiveUnit(), state.hasMoved, state.hasAttacked, state.turnCount]).toEqual([knight, false, false, 0]);
    await controller.dispatch({ type: 'move', unitId: knight.id, toGx: 4, toGy: 2 });
    expect(skill(knight, 'Hell Fire').disabled).toBe(false);
    const kept = knight.mp;
    await cast('Hell Fire', foe);
    expect([knight.mp, demon.mp]).toEqual([kept, mp - cost - skill(demon, 'Hell Fire').cost]);
    expect(foe.tempDebuffs[0].poison).toBeGreaterThan(0);
    await end();
    expect([state.getActiveUnit(), state.hasMoved, state.hasAttacked, state.turnCount]).toEqual([demon, false, true, 0]);
    await end();
    expect([state.getActiveUnit(), state.turnCount]).toEqual([knight, 1]); // their own turn is still to come
  });

  it('is only used by the CPU on an ally who would do more than walk', () => {
    const { state, all: [demon, knight], skill } = battle([1, 'demon', 1, 1], [1, 'knight', 2, 2], [2, 'mage', 9, 9]);
    const before = JSON.stringify(state.units);
    const acts = (...turn) => wouldAct(state, demon, knight, skill(demon, 'Possess'), (trial, unit) => {
      expect(trial.getActiveUnit()).toBe(unit);
      return turn.shift();
    });
    const walk = { type: 'move', toGx: 4, toGy: 4 };
    expect([acts({ type: 'endTurn' }), acts(walk, { type: 'endTurn' }), acts(walk, null)]).toEqual([false, false, false]);
    expect([acts({ type: 'skill' }), acts(walk, { type: 'attack' })]).toEqual([true, true]);
    expect([JSON.stringify(state.units), state.possession, state.getUnitAtTile(2, 2)]).toEqual([before, null, knight]);
  });

  it('does not lose the turn when the possessed ally dies', async () => {
    const { state, all: [demon, fallen], cast } = battle([1, 'demon', 1, 1], [1, 'fallen', 2, 2], [2, 'mage', 9, 9]);
    await cast('Possess', fallen);
    await cast('Repent');
    expect([fallen.hp, state.getActiveUnit(), state.hasAttacked]).toEqual([0, demon, true]);
  });

  it('gives a raised unit its place in the order while somebody is possessed', async () => {
    const { state, controller, all: [demon, necro, foe], cast } = battle([1, 'demon', 1, 1], [1, 'necromancer', 2, 2], [2, 'mage', 9, 9]);
    const corpse = state.addUnit(createUnit({ id: state.ids.next(), player: 2, classKey: 'knight', x: 6, y: 6 }));
    corpse.hp = 0;
    await cast('Possess', necro);
    reanimateDeadUnit(controller.ctx, necro, corpse);
    expect(state.getTurnUnit()).toBe(demon);
    expect(state.initiativeOrder.length).toBe(4);
    expect(foe.hp).toBeGreaterThan(0);
  });
});

describe('Fallen', () => {
  it('hurts HP and MP alike', async () => {
    const { all: [fallen, foe], cast } = battle([1, 'fallen', 1, 1], [2, 'berserker', 1, 4]);
    foe.maxMp = foe.mp = 30;
    foe.facing = { dx: 0, dy: 0 };
    const hp = foe.hp;
    await cast('Unholy Light', foe);
    expect(hp - foe.hp).toBeGreaterThan(3);
    expect(30 - foe.mp).toBe(hp - foe.hp);
    expect(fallen.mp).toBeLessThan(fallen.maxMp);
  });

  it('gives its life to hurt everyone within four tiles', async () => {
    const { state, all: [fallen, near, edge, far, ally], cast } = battle([1, 'fallen', 5, 5], [2, 'knight', 5, 6], [2, 'ghoul', 7, 7], [2, 'mage', 7, 8], [1, 'monk', 4, 5]);
    const full = [near, edge, far, ally].map((u) => u.hp);
    const preview = describeAction(state, fallen, fallen, getAvailableSkills(state, fallen)[1]);
    expect(preview.cost).toBe('All HP and MP');
    expect(preview.notes.map((n) => n.label)).toContain('Kills you');
    await cast('Repent');
    const lost = [near, edge, far, ally].map((u, i) => full[i] - u.hp);
    expect(lost.map((n) => n > 0)).toEqual([true, true, false, false]);
    expect(preview.notes.map((n) => n.label)).toContain(`Knight takes ${lost[0]}`);
    expect([fallen.hp, fallen.mp]).toEqual([0, 0]);
  });

  it('is a last resort for the CPU, set off where it catches the most enemies', () => {
    const { state, all: [fallen] } = battle([1, 'fallen', 2, 2], [2, 'knight', 8, 5], [2, 'ghoul', 8, 7], [2, 'mage', 7, 6], [2, 'witch', 0, 3]);
    const skill = getAvailableSkills(state, fallen)[1];
    fallen.hp = Math.ceil(fallen.maxHp / 2);
    expect(mayPayHp(fallen, skill)).toBe(false);
    fallen.hp--;
    expect(mayPayHp(fallen, skill)).toBe(true);
    const { spot, reaches } = listStrikes(state, fallen).find((s) => s.dies);
    const caught = state.units.filter((u) => u.player === 2 && Math.abs(u.x - spot.gx) + Math.abs(u.y - spot.gy) <= skill.radius);
    expect(caught.length).toBe(3);
    expect(reaches({ gx: 2, gy: 2 })).toBe(false);
    expect(bestChance(state, fallen).value).toBeGreaterThan(0);
    for (const level of ['easy', 'normal', 'hard']) {
      state.aiDifficulty = level;
      expect(decideIntent(state, fallen)).toMatchObject({ type: 'move', toGx: spot.gx, toGy: spot.gy });
    }
  });
});

describe('Treant', () => {
  it('slows every enemy within four tiles by 2 AGI for three of their turns', async () => {
    const { state, all, cast, end } = battle([1, 'treant', 5, 5], [1, 'mage', 6, 5], [2, 'knight', 6, 8], [2, 'ghoul', 5, 10]);
    const near = all[2], before = all.map((u) => getEffectiveStat(u, 'agi'));
    const lost = () => all.map((u, i) => before[i] - getEffectiveStat(u, 'agi'));
    await cast('Entangle');
    expect(lost()).toEqual([0, 0, 2, 0]);
    const untilHis = async () => { do await end(); while (state.getActiveUnit() !== near); };
    await untilHis();
    await untilHis();
    await untilHis();
    expect(lost()).toEqual([0, 0, 2, 0]); // his third turn
    await end();
    expect(lost()).toEqual([0, 0, 0, 0]);
  });

  it('loses exactly one turn for it', async () => {
    const { state, all: [treant], cast, end } = battle([1, 'treant', 5, 5], [1, 'mage', 6, 6], [2, 'knight', 9, 9]);
    const turns = [];
    await cast('Entangle');
    for (let i = 0; i < 7; i++) { await end(); turns.push(state.getActiveUnit().class); }
    expect(turns).toEqual(['mage', 'knight', 'knight', 'mage', 'knight', 'mage', 'treant']); // the quickest first from round 2
    expect([treant.tempDebuffs, state.round, state.turnCount]).toEqual([[], 3, 8]);
  });

  it('loses only one turn when somebody else made him do it', async () => {
    const { state, all: [, treant], cast, end } = battle([1, 'demon', 5, 5], [1, 'treant', 6, 6], [2, 'knight', 9, 9]);
    await cast('Possess', treant);
    await cast('Entangle');
    await end(); await end();
    expect(state.getActiveUnit().class).toBe('knight');
    expect(treant.tempDebuffs).toEqual([]);
    await end(); await end(); await end();
    expect(state.getActiveUnit()).toBe(treant);
  });

  it('never misses with Crushing Bough, and hits harder than he throws', async () => {
    const { all: [treant, ninja], cast } = battle([1, 'treant', 5, 5], [2, 'ninja', 6, 5]);
    ninja.facing = { dx: 0, dy: 0 };
    ninja.agi = 99;
    const hp = ninja.hp, expected = forecastSkill(treant, ninja, CLASS_SKILLS.treant[1]);
    await cast('Crushing Bough', ninja);
    expect(hp - ninja.hp).toBe(Math.min(hp, expected.damage));
    expect(expected.dodgeable).toBe(false);
    expect(expected.damage).toBeGreaterThan(basicDamage(treant, ninja));
  });

  it('is told what Entangle reaches and costs him', () => {
    const { state, all: [treant], skill } = battle([1, 'treant', 5, 5], [1, 'mage', 6, 6], [2, 'knight', 6, 5]);
    const labels = describeAction(state, treant, treant, skill(treant, 'Entangle')).notes.map((n) => n.label);
    expect(labels).toEqual(['Reaches Knight', 'You lose your next turn']);
  });

  it('is only worth a turn to the CPU when it catches three enemies that are not caught yet', () => {
    const { state, all: [treant, knight], skill } = battle([1, 'treant', 5, 5], [2, 'knight', 6, 5], [2, 'mage', 5, 7], [2, 'monk', 3, 5]);
    const may = () => mayUseStatus(state, treant, treant, skill(treant, 'Entangle'));
    expect(may()).toBe(true);
    knight.tempDebuffs = [{ effectKey: 'entangle', duration: 2, agi: 2 }];
    expect(may()).toBe(false);
  });
});
