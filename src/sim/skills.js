// Skill system: availability, targeting, and effect application. Effect behavior
// is delegated to the effect registry (sim/effects). This module builds the
// EffectContext that handlers use and wires it to combat + summon + events.

import { CLASS_SKILLS, getSkillEffectDisplayTitle } from '../data/skills.js';
import { getEffectiveStat } from './unit.js';
import { hasLineOfSight, getTilesInManhattanRange } from '../world/grid.js';
import { areaCenter } from './area.js';
import { applyDamage, applyKnockback } from './combat.js';
import { addBuff, addDebuff } from './temp-effects.js';
import { getEffectHandler } from './effects/index.js';
import { applyLeap } from './leap.js';
import { lastFallen, transform } from './transform.js';

/** A unit in another shape keeps its own skills beside the new ones, except the one that changed it. */
function ownSkills(unit) {
  const skills = CLASS_SKILLS[unit?.class] ?? [];
  if (!unit?.trueForm) return skills;
  return [...CLASS_SKILLS[unit.trueForm.class].filter((s) => s.effectKey !== 'spiritForm'), ...skills];
}

/** A possessed unit can also use the skills that whoever took it over has for that. */
function skillsOf(state, unit) {
  const { possession } = state;
  const lender = possession && possession.unitId === unit?.id ? state.getUnitById(possession.by) : null;
  const lent = ownSkills(lender).filter((s) => s.possessed).map((s) => ({ ...s, lender }));
  return [...ownSkills(unit), ...lent];
}

/** What keeps a unit from using a skill right now, or null. */
function obstacle(state, unit, s) {
  const payer = s.lender ?? unit;
  if (payer.level < (s.level || 1)) return 'level';
  if (s.possessed && !s.lender) return 'possession';
  if (s.effectKey === 'possess' && state.possession) return 'possessing';
  if (s.effectKey === 'reanimate' && state.deadCorpseCount <= 0) return 'fallen';
  if (s.effectKey === 'spiritForm' && !lastFallen(state.units, unit)) return 'fallen';
  return payer.mp < (s.cost ?? 0) ? 'cost' : null;
}

/** Skills for a unit, each with what stands in its way, if anything. */
export function getAvailableSkills(state, unit) {
  return skillsOf(state, unit).map((s) => {
    const missing = obstacle(state, unit, s);
    return { ...s, missing, disabled: !!missing };
  });
}

/** Valid target tiles (with the target unit) for a skill. */
export function getSkillTargetTiles(state, unit, skill) {
  const out = [];
  const range = skill.range || 0;
  const { world } = state;
  const ux = unit.x;
  const uy = unit.y;
  if (skill.target === 'self') {
    out.push({ gx: ux, gy: uy, targetUnit: null });
    return out;
  }
  for (const o of state.units) {
    if (o.hp <= 0) continue;
    const d = Math.abs(ux - o.x) + Math.abs(uy - o.y);
    if (d > range) continue;
    if (skill.target === 'enemy') {
      if (o.player === unit.player) continue;
    } else if (skill.target === 'ally') {
      if (o.player !== unit.player || (skill.notSelf && o === unit)) continue;
    }
    if (range >= 2 && !hasLineOfSight(world, ux, uy, o.x, o.y)) continue;
    out.push({ gx: o.x, gy: o.y, targetUnit: o });
  }
  return out;
}

/** All tiles within a skill's range (for highlighting). */
export function getSkillRangeTiles(state, unit, skill) {
  const { world } = state;
  const range = skill.range || 0;
  const tiles = [];
  if (skill.target === 'self' && !skill.radius) {
    tiles.push({ gx: unit.x, gy: unit.y });
    return tiles;
  }
  const from = areaCenter(state, unit, skill) ?? unit;
  const distMap = getTilesInManhattanRange(world, from.x, from.y, skill.radius ?? range);
  distMap.forEach((d, k) => {
    const gx = k % world.w;
    const gy = (k / world.w) | 0;
    if (range >= 2 && !hasLineOfSight(world, unit.x, unit.y, gx, gy)) return;
    tiles.push({ gx, gy });
  });
  return tiles;
}

/**
 * Apply a skill's effect. Assumes MP/HP costs and targeting were validated by
 * the caller. `summonApi` is optional: only Reanimate and Possess need it.
 */
export function applySkillEffect(ctx, unit, target, skill, summonApi = {}) {
  const effectKey = skill.effectKey;
  const handler = getEffectHandler(effectKey);
  const displayName = getSkillEffectDisplayTitle(effectKey);
  if (skill.leap) applyLeap(ctx, unit, target);
  ctx.emit('floatingText', { gx: unit.x, gy: unit.y, text: displayName, kind: 'skill-name' });

  const changed = new Set([unit, target].filter(Boolean));
  const effectCtx = {
    u: unit,
    t: target,
    state: ctx.state,
    rng: ctx.rng,
    effectKey,
    skill,
    lender: skill.lender,
    getEff: getEffectiveStat,
    damage: (victim, d, opts = {}) =>
      applyDamage(ctx, {
        attacker: unit,
        victim,
        amount: d,
        isHeal: opts.heal,
        isSpell: opts.spell,
        preHit: opts.preHit,
        selfCost: opts.selfCost,
      }),
    buff: (on, stats, duration) => {
      addBuff(on, { ...stats, effectKey, duration });
      changed.add(on);
    },
    debuff: (on, stats, duration) => {
      addDebuff(on, { ...stats, effectKey, duration });
      changed.add(on);
    },
    statText: (gx, gy, text, isBuff) =>
      ctx.emit('floatingText', { gx, gy, text, kind: isBuff ? 'buff' : 'debuff' }),
    knockback: (u, t, tiles) => applyKnockback(ctx, u, t, tiles),
    reanimate: summonApi.reanimate,
    possess: summonApi.possess,
    transform: (u, classKey) => {
      transform(u, classKey);
      ctx.emit('unitTransformed', { unit: u });
    },
    /** An effect with a `look` has begun: show it. */
    changeLook: (u) => ctx.emit('unitTransformed', { unit: u }),
    /** The caster may move and act again before the turn ends. */
    extraTurn: () => Object.assign(ctx.state, { hasMoved: false, hasAttacked: false }),
  };

  if (handler) handler(effectCtx);

  for (const on of changed) ctx.emit('unitStatsChanged', { unit: on });
  ctx.emit('skillResolved', { unit, target, skill });
}
