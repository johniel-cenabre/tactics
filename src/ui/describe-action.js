// What an attack or skill would do, worded for the player. Numbers come from the
// same forecasts the AI uses, which follow the game's own combat and skill code.

import { forecastAttack, forecastSkill } from '../ai/forecast.js';
import { estimateHitChance } from '../ai/helpers.js';
import { unitsReached } from '../sim/area.js';
import { directionalMultiplier, FACING_BACK_MULT, FACING_FRONT_MULT, FACING_SIDE_MULT, resolvePush } from '../sim/combat.js';
import { landingTile } from '../sim/leap.js';
import { endurance, takeDamage } from '../sim/mp-shield.js';
import { guardOf, guardShare, linkedHit, shareHit, strikeCount, vodooLinked, vodooTargets } from '../sim/temp-effects.js';

const ANGLES = {
  [FACING_BACK_MULT]: { label: 'From behind', tone: 'good' },
  [FACING_SIDE_MULT]: { label: 'From the side', tone: 'good' },
  [FACING_FRONT_MULT]: { label: 'Head on', tone: 'bad' },
};

/** What using a skill takes, such as "3 MP + 3 HP". */
export function describeCost({ cost, hpCost, allIn }) {
  if (allIn) return 'All HP and MP';
  return [cost && `${cost} MP`, hpCost && `${hpCost} HP`].filter(Boolean).join(' + ') || 'Free';
}

/** Whom a skill that reaches all around finds there, and what it does to enemies. */
function describeArea(state, unit, skill) {
  const found = unitsReached(state, unit, skill);
  if (!found.length) return [{ label: `No ${skill.affects} in reach`, tone: 'bad' }];
  return found.map((other) => {
    const { damage } = forecastSkill(unit, unit, skill, undefined, [other]);
    if (!damage) return { label: `Reaches ${other.name}`, tone: 'good' };
    const hit = Math.max(1, Math.round(damage * directionalMultiplier(unit, other)));
    return { label: hit >= endurance(other) ? `Defeats ${other.name}` : `${other.name} takes ${hit}`, tone: 'good' };
  });
}

/** @returns {object} plain data for the preview card */
export function describeAction(state, unit, target, skill = null) {
  const f = skill ? forecastSkill(unit, target, skill) : forecastAttack(unit, target);
  const foe = target.player !== unit.player;
  const landing = skill?.leap ? landingTile(state, unit, target) : null;
  const striker = landing ? { ...unit, x: landing.gx, y: landing.gy } : unit; // where the blow comes from
  const angle = foe && f.damage > 0 ? directionalMultiplier(striker, target) : 1;
  const sharing = foe && f.damage > 0 ? vodooTargets(state.units, target).length : 0;
  const { own, each } = shareHit(f.damage > 0 ? Math.max(1, Math.round(f.damage * angle)) : 0, sharing);
  const guard = foe ? guardOf(state.units, target) : null, passed = guard ? guardShare(own) : 0;
  const damage = own - passed;
  const heal = Math.round(target === unit ? f.selfHeal - f.selfCost : f.heal);
  const slam = f.push && damage < endurance(target) ? shareHit(resolvePush(state, striker, target, f.push).collisionDamage, sharing).own : 0;
  const after = { ...target };
  const lost = takeDamage(after, damage + slam);
  const hpAfter = Math.max(0, Math.min(target.maxHp, after.hp + heal));
  const notes = [];
  const apart = Math.abs(striker.x - target.x) + Math.abs(striker.y - target.y);
  if (landing && apart > 1) notes.push({ label: `No room beside ${target.name}: you land ${apart} tiles away`, tone: 'bad' });
  if (ANGLES[angle]) notes.push({ ...ANGLES[angle], label: `${ANGLES[angle].label} ${angle > 1 ? '+' : '−'}${Math.abs(Math.round((angle - 1) * 100))}%` });
  if (strikeCount(unit, skill) > 1) notes.push({ label: 'Strikes twice', tone: 'good' });
  if (lost.mp > 0) notes.push({ label: `Takes ${lost.mp} MP before HP`, tone: 'bad' });
  if (each > 0 && sharing) notes.push({ label: `Vodoo costs ${sharing > 1 ? `${sharing} of your units ${each} HP each` : `one of your units ${each} HP`}`, tone: 'bad' });
  if (passed > 0) notes.push({ label: `${guard.name} takes ${passed} of it`, tone: 'bad' });
  if (skill?.radius) notes.push(...describeArea(state, unit, skill));
  if (f.effects.some((e) => e.stats.rest)) notes.push({ label: 'You lose your next turn', tone: 'bad' });
  const linked = foe ? vodooLinked(state.units, target) : [];
  if (linked.length && linkedHit(damage) > 0) notes.push({ label: `Vodoo deals ${linkedHit(damage)} to ${linked.length > 1 ? `${linked.length} more enemies` : linked[0].name}`, tone: 'good' });
  if (slam > 0) notes.push({ label: `Pushed into an obstacle for ${slam} more`, tone: 'good' });
  if (damage > 0 && f.selfHeal > 0) notes.push({ label: `Heals you ${Math.round(f.selfHeal)}`, tone: 'good' });
  if (f.selfCost > 0 && unit.hp + f.selfHeal <= f.selfCost) notes.push({ label: 'Kills you', tone: 'bad' });
  else if (f.selfCost > 0 && target !== unit) notes.push({ label: `Costs you ${f.selfCost} HP`, tone: 'bad' });
  return {
    targetId: target.id,
    landing,
    verb: skill ? `Use ${skill.name}` : 'Attack',
    title: skill ? skill.name : 'Attack',
    targetName: target === unit ? 'yourself' : target.name,
    damage,
    heal,
    hit: damage > 0 ? Math.round((f.dodgeable ? estimateHitChance(unit, target, angle) : 1) * 100) : null,
    hp: target.hp,
    hpAfter,
    defeats: damage + slam >= endurance(target),
    description: skill && !damage && heal <= 0 ? skill.description : '',
    cost: skill ? describeCost(skill) : '',
    notes,
  };
}
