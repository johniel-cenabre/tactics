import { describe, it, expect } from 'vitest';
import { GameState } from '../src/sim/state.js';
import { flatWorld, makeCtx } from './helpers.js';
import { applySkillEffect, getAvailableSkills } from '../src/sim/skills.js';
import { forecastSkill } from '../src/ai/forecast.js';
import { CLASS_SKILLS } from '../src/data/skills.js';

function unit(over = {}) {
  return { id: 1, player: 1, x: 0, y: 0, hp: 30, maxHp: 30, mp: 5, maxMp: 5, str: 12, agi: 8, vit: 10, dex: 15, luk: 4, int: 10, range: 1, ...over };
}

describe('skill effects', () => {
  it('manaDrain moves MP from target to caster (not STR — original bug fixed)', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const caster = unit({ int: 20, mp: 2 });
    const target = unit({ id: 2, player: 2, x: 1, y: 0, int: 30, mp: 8, str: 12 });
    state.units = [caster, target];
    const { ctx } = makeCtx(state);
    const targetStrBefore = target.str;
    applySkillEffect(ctx, caster, target, { effectKey: 'manaDrain', target: 'enemy', range: 3 });
    expect(target.str).toBe(targetStrBefore); // STR untouched
    expect(target.mp).toBeLessThan(8); // MP drained
    expect(caster.mp).toBeGreaterThan(2); // MP gained
  });

  it.each([['weaken', 'vit'], ['cripple', 'agi'], ['blind', 'dex'], ['raid', 'luk'], ['hex', 'int'], ['manaDrain', 'mp']])(
    '%s takes no more than the target can give', (effectKey, stat) => {
      const state = new GameState({ seed: 1 });
      state.world = flatWorld();
      const caster = unit({ maxMp: 20 });
      const target = unit({ id: 2, player: 2, x: 1, [stat]: 1 });
      state.units = [caster, target];
      const before = caster[stat];
      applySkillEffect(makeCtx(state).ctx, caster, target, { effectKey, target: 'enemy', range: 3 });
      expect(target[stat]).toBe(1);
      expect(caster[stat]).toBe(before);
    },
  );

  it('chakra and sanctuary heal once when cast on oneself', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const { ctx } = makeCtx(state);
    const healed = (effectKey) => {
      const caster = unit({ hp: 5 });
      state.units = [caster];
      applySkillEffect(ctx, caster, caster, { effectKey, target: 'ally', range: 4 });
      return caster.hp - 5;
    };
    expect(healed('chakra')).toBe(3); // 0.3 INT + 0.15 LUK
    expect(healed('sanctuary')).toBe(1);
  });

  it('arcaneBolt damages an enemy', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const caster = unit({ int: 30 });
    const target = unit({ id: 2, player: 2, x: 2, y: 0, int: 2, luk: 1, hp: 30 });
    state.units = [caster, target];
    const { ctx } = makeCtx(state);
    applySkillEffect(ctx, caster, target, { effectKey: 'arcaneBolt', target: 'enemy', range: 3 });
    expect(target.hp).toBeLessThan(30);
  });

  it('warCry trades HP for VIT and DEX', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const warCry = { effectKey: 'warCry', target: 'self', range: 0 };
    const caster = unit({ hp: 20, maxHp: 40 });
    state.units = [caster];
    const { ctx } = makeCtx(state);
    applySkillEffect(ctx, caster, null, warCry);
    expect(caster.tempBuffs).toEqual([{ effectKey: 'warCry', vit: 6, dex: 6, duration: 4 }]);
    expect(caster.hp).toBe(18);
  });

  it('every skill takes the HP its data says, which the CPU goes by', () => {
    for (const skill of Object.values(CLASS_SKILLS).flat()) {
      const caster = unit({ hp: 20 });
      const target = skill.target === 'self' ? caster : unit({ id: 2, player: skill.target === 'ally' ? 1 : 2, x: 1 });
      expect([skill.name, forecastSkill(caster, target, skill).selfCost]).toEqual([skill.name, skill.allIn ? caster.hp : skill.hpCost ?? 0]);
    }
  });

  it('a cost in HP never locks a skill, even when it takes the last one', () => {
    const state = new GameState({ seed: 1 });
    for (const [key, list] of Object.entries(CLASS_SKILLS)) {
      const open = getAvailableSkills(state, unit({ class: key, level: 3, hp: 1, mp: 99 })).filter((s) => s.hpCost && !s.disabled);
      expect(open.length).toBe(list.filter((s) => s.hpCost).length);
    }
  });

  it('gaze and debilitate give no more than the target had, also when cast again', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const { ctx } = makeCtx(state);
    const target = unit({ id: 2, player: 2, x: 1, agi: 2, vit: 1, hp: 2 });
    const gazer = unit(), other = unit({ id: 3 });
    state.units = [gazer, other, target];
    const gaze = { effectKey: 'gaze', target: 'enemy', range: 4 };
    applySkillEffect(ctx, gazer, target, gaze);
    applySkillEffect(ctx, gazer, target, gaze);
    expect(gazer.tempBuffs).toEqual([{ agi: 1, vit: 0, effectKey: 'gaze', duration: 4 }]);
    applySkillEffect(ctx, other, target, { effectKey: 'debilitate', target: 'enemy', range: 5 });
    expect(target.hp).toBe(1);
    expect(other.tempBuffs[0]).toMatchObject({ vit: 0, maxHp: 3 });
  });

  it('skewer takes HP and half as much AGI for good, and neither when it misses', () => {
    const skewer = (agi) => {
      const state = new GameState({ seed: 1 });
      state.world = flatWorld();
      const caster = unit({ str: 20, dex: 10 }), target = unit({ id: 2, player: 2, x: 1, vit: 10, luk: 0, agi, facing: null });
      state.units = [caster, target];
      applySkillEffect(makeCtx(state).ctx, caster, target, { effectKey: 'skewer', target: 'enemy', range: 3 });
      return target;
    };
    const hit = skewer(8), slow = skewer(3), missed = skewer(9999);
    expect(hit.hp).toBe(30 - 10); // 0.4 STR + 0.5 DEX - 0.3 VIT
    expect([hit.agi, hit.tempDebuffs ?? []]).toEqual([3, []]);
    expect(slow.agi).toBe(1); // never all of it
    expect([missed.hp, missed.agi]).toEqual([30, 9999]);
  });

  it('chakra heals the caster', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const caster = unit({ int: 20, hp: 10, maxHp: 30 });
    state.units = [caster];
    const { ctx } = makeCtx(state);
    applySkillEffect(ctx, caster, null, { effectKey: 'chakra', target: 'self', range: 0 });
    expect(caster.hp).toBeGreaterThan(10);
  });

  it('sacrifice heals ally and costs caster HP without killing at 4+ HP', () => {
    const state = new GameState({ seed: 1 });
    state.world = flatWorld();
    const caster = unit({ class: 'paladin', int: 20, hp: 10, maxHp: 30 });
    const ally = unit({ id: 2, player: 1, x: 1, y: 0, hp: 5, maxHp: 30 });
    state.units = [caster, ally];
    const { ctx } = makeCtx(state);
    applySkillEffect(ctx, caster, ally, { effectKey: 'sacrifice', target: 'ally', range: 3 });
    expect(ally.hp).toBeGreaterThan(5);
    expect(caster.hp).toBe(7);
    expect(caster.hp).toBeGreaterThan(0);
  });
});
