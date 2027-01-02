// What would an action do? Skills are dry-run through the real effect handlers on
// copies of the units, so estimates always follow the game's own rules and balance.

import { basicDamage } from '../sim/combat.js';
import { getEffectHandler } from '../sim/effects/index.js';
import { getEffectiveStat } from '../sim/unit.js';
import { getAvailableSkills } from '../sim/skills.js';
import { addBuff, addDebuff, strikeCount } from '../sim/temp-effects.js';
import { estimateHitChance } from './helpers.js';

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
 * @property {number} chance   how likely the damage is to land, before flanking
 * @property {boolean} dodgeable whether it can miss; spells never do
 * @property {number} heal     HP restored to the target
 * @property {number} selfHeal HP restored to the acting unit
 * @property {number} selfCost HP the acting unit pays
 * @property {number} push     tiles the target is knocked back; what it hits depends on where the unit stands
 * @property {number} status   HP value of every buff, debuff and stolen stat
 * @property {Array}  effects  temporary effects it leaves: { on: unit, kind: 'buff'|'debuff', stats }
 */

export function forecastAttack(unit, target) {
  return {
    damage: basicDamage(unit, target) * strikeCount(unit),
    chance: estimateHitChance(unit, target),
    dodgeable: true,
    heal: 0, selfHeal: 0, selfCost: 0, push: 0, status: 0, effects: [],
  };
}

/**
 * @param {number} rounds how many more rounds the match can last
 * @param {object[]} [others] who else a skill that reaches all around finds there; `damage` is what they take together
 */
export function forecastSkill(unit, target, skill, rounds = LASTING_ROUNDS, others = []) {
  const handler = getEffectHandler(skill.effectKey);
  const out = { damage: 0, chance: 1, dodgeable: false, heal: 0, selfHeal: 0, selfCost: 0, push: 0, status: 0, effects: [] };
  if (!handler) return out;
  const u = { ...unit, mp: unit.mp - (skill.lender ? 0 : skill.cost || 0) };
  const t = target === unit || !target ? u : { ...target };
  const { effectKey } = skill;
  const around = others.map((o) => ({ ...o, x: unit.x, y: unit.y })); // within reach, wherever that is
  const copies = new Map([[t, target], [u, unit], ...around.map((o, i) => [o, others[i]])]);
  const leave = (kind, add) => (on, stats, duration) => {
    add(on, { ...stats, effectKey, duration });
    out.effects.push({ on: copies.get(on), kind, stats });
  };
  const ctx = {
    u, t, effectKey, skill, lender: skill.lender,
    state: { units: around },
    getEff: getEffectiveStat,
    statText() {},
    buff: leave('buff', addBuff),
    debuff: leave('debuff', addDebuff),
    knockback(_u, _t, tiles) { out.push = tiles; },
    damage(victim, amount, opts = {}) {
      if (opts.heal) out[victim === u ? 'selfHeal' : 'heal'] += Math.min(amount, victim.maxHp - victim.hp);
      else if (victim === u) out.selfCost += amount;
      else {
        out.damage += amount;
        if (!opts.spell) { out.dodgeable = true; out.chance = estimateHitChance(unit, target); }
      }
      return true;
    },
  };
  for (let left = strikeCount(unit, skill); left > 0; left--) handler(ctx);
  for (const [after, before] of copies) out.status += statusValue(before, after, rounds) * (before.player === unit.player ? 1 : -1);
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
  const gained = (list) => temporaryValue(after[list], worth, rounds, before) - temporaryValue(before[list], worth, rounds, before);
  value += gained('tempBuffs') - gained('tempDebuffs');
  value += regeneration(after.tempBuffs, before) - regeneration(before.tempBuffs, before);
  return value;
}

/** Auto-heal is only worth the HP there is to restore. */
function regeneration(buffs = [], unit) {
  const healed = buffs.reduce((sum, e) => sum + (e.heal || 0) * Math.max(0, e.duration - 1), 0);
  return Math.min(unit.maxHp - unit.hp, healed);
}

/** What a unit's temporary effects of one kind are worth until they run out. */
function temporaryValue(effects = [], worth, rounds, unit) {
  let value = 0;
  for (const e of effects) {
    let perRound = e.poison || 0;
    for (const k of STATS) perRound += Math.min(e[k] || 0, Math.max(8, unit[k])) * worth(k);
    value += perRound * Math.min(Math.max(0, e.duration - 1), rounds);
  }
  return value;
}
