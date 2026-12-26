// What would an action do? Skills are dry-run through the real effect handlers on
// copies of the units, so estimates always follow the game's own rules and balance.

import { getEffectHandler } from '../sim/effects/index.js';
import { getEffectiveStat } from '../sim/unit.js';
import { getAvailableSkills } from '../sim/skills.js';
import { estimateBasicDamage, estimateHitChance } from './helpers.js';

/** Rough HP value of one point of a stat over one round of fighting. */
const STAT_WORTH = { str: 0.45, dex: 0.35, vit: 0.3, luk: 0.25, agi: 0.2, int: 0.1 };
const CASTER_INT_WORTH = 0.5;
const MP_WORTH = 0.12;
/** Rounds a permanent change is assumed to matter for. */
const LASTING_ROUNDS = 4;

const STATS = Object.keys(STAT_WORTH);

/**
 * @typedef {object} Forecast
 * @property {number} damage   HP the target loses if hit, before flanking
 * @property {number} chance   how likely the damage is to land
 * @property {number} heal     HP restored to the target
 * @property {number} selfHeal HP restored to the acting unit
 * @property {number} selfCost HP the acting unit pays
 * @property {number} status   HP value of every buff, debuff and stolen stat
 */

export function forecastAttack(unit, target) {
  const strikes = unit.tempBuff?.doubleAttack === true ? 2 : 1;
  return {
    damage: estimateBasicDamage(unit, target) * strikes,
    chance: estimateHitChance(unit, target),
    heal: 0, selfHeal: 0, selfCost: 0, status: 0,
  };
}

/** @param {number} rounds how many more rounds the match can last */
export function forecastSkill(unit, target, skill, rounds = LASTING_ROUNDS) {
  const handler = getEffectHandler(skill.effectKey);
  const out = { damage: 0, chance: 1, heal: 0, selfHeal: 0, selfCost: 0, status: 0 };
  if (!handler) return out;
  const u = { ...unit, mp: unit.mp - (skill.cost || 0) };
  const t = target === unit || !target ? u : { ...target };
  handler({
    u, t,
    state: { units: [] },
    getEff: getEffectiveStat,
    statText() {},
    damage(victim, amount, opts = {}) {
      if (opts.heal) out[victim === u ? 'selfHeal' : 'heal'] += Math.min(amount, victim.maxHp - victim.hp);
      else if (victim === u) out.selfCost += amount;
      else {
        out.damage += amount;
        if (!opts.spell) out.chance = estimateHitChance(unit, target);
      }
      return true;
    },
  });
  out.status = statusValue(unit, u, rounds);
  if (t !== u) out.status += statusValue(target, t, rounds) * (target.player === unit.player ? 1 : -1);
  return out;
}

/** Everything the unit could do to `target` for damage, strongest expectation first. */
export function strongestHit(unit, target, skills) {
  let best = forecastAttack(unit, target);
  best.range = unit.range ?? 1;
  for (const skill of skills) {
    const hit = forecastSkill(unit, target, skill);
    if (hit.damage * hit.chance > best.damage * best.chance) best = { ...hit, range: skill.range };
  }
  return best;
}

export function usableSkills(state, unit) {
  if (unit.tempBuff?.doubleAttack === true) return []; // Rapid is for attacking
  return getAvailableSkills(state, unit)
    .map((skill, index) => ({ ...skill, index }))
    .filter((skill) => !skill.disabled);
}

/** Net HP value to a unit of its stats, MP and effects changing from `before` to `after`. */
function statusValue(before, after, rounds) {
  const intWorth = before.int > before.str ? CASTER_INT_WORTH : STAT_WORTH.int;
  const worth = (k) => (k === 'int' ? intWorth : STAT_WORTH[k]);
  let value = 0;
  for (const k of STATS) {
    value += (after[k] - before[k]) * worth(k) * Math.min(LASTING_ROUNDS, rounds);
  }
  value += after.hp - before.hp + (after.mp - before.mp) * MP_WORTH;
  value += temporaryValue(after.tempBuff, before.tempBuff, worth, rounds, before);
  value += regeneration(after.tempBuff, before) - regeneration(before.tempBuff, before);
  value -= temporaryValue(after.tempDebuff, before.tempDebuff, worth, rounds, before);
  return value;
}

/** Auto-heal only ticks from the buff slot, and only while there is HP to restore. */
function regeneration(buff, unit) {
  return buff?.heal > 0 ? Math.min(unit.maxHp - unit.hp, buff.heal * Math.max(0, buff.duration - 1)) : 0;
}

/** A new temporary effect replaces the old one, so only the difference counts. */
function temporaryValue(now, old, worth, rounds, unit) {
  if (now === old) return 0;
  const total = (e) => {
    if (!e) return 0;
    let perRound = 0;
    for (const k of STATS) perRound += Math.min(e[k] || 0, Math.max(8, unit[k])) * worth(k);
    if (e.poison > 0) perRound += e.poison;
    return perRound * Math.min(Math.max(0, e.duration - 1), rounds);
  };
  return total(now) - total(old);
}
