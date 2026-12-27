// What an attack or skill would do, worded for the player. Numbers come from the
// same forecasts the AI uses, which follow the game's own combat and skill code.

import { forecastAttack, forecastSkill } from '../ai/forecast.js';
import { directionalMultiplier, FACING_BACK_MULT, FACING_FRONT_MULT, FACING_SIDE_MULT } from '../sim/combat.js';
import { strikesTwice } from '../sim/temp-effects.js';

const ANGLES = {
  [FACING_BACK_MULT]: { label: 'From behind', tone: 'good' },
  [FACING_SIDE_MULT]: { label: 'From the side', tone: 'good' },
  [FACING_FRONT_MULT]: { label: 'Head on', tone: 'bad' },
};

/** @returns {object} plain data for the preview card */
export function describeAction(state, unit, target, skill = null) {
  const f = skill ? forecastSkill(unit, target, skill) : forecastAttack(unit, target);
  const foe = target.player !== unit.player;
  const angle = foe && f.damage > 0 ? directionalMultiplier(unit, target) : 1;
  const damage = f.damage > 0 ? Math.max(1, Math.round(f.damage * angle)) : 0;
  const heal = Math.round(target === unit ? f.selfHeal - f.selfCost : f.heal);
  const hpAfter = Math.max(0, Math.min(target.maxHp, target.hp - damage + Math.max(0, heal)));
  const notes = [];
  if (ANGLES[angle]) notes.push({ ...ANGLES[angle], label: `${ANGLES[angle].label} ${angle > 1 ? '+' : '−'}${Math.abs(Math.round((angle - 1) * 100))}%` });
  if (!skill && strikesTwice(unit)) notes.push({ label: 'Strikes twice', tone: 'good' });
  if (damage > 0 && f.selfHeal > 0) notes.push({ label: `Heals you ${Math.round(f.selfHeal)}`, tone: 'good' });
  if (f.selfCost > 0 && target !== unit) notes.push({ label: `Costs you ${f.selfCost} HP`, tone: 'bad' });
  return {
    targetId: target.id,
    verb: skill ? `Use ${skill.name}` : 'Attack',
    title: skill ? skill.name : 'Attack',
    targetName: target === unit ? 'yourself' : target.name,
    damage,
    heal,
    hit: damage > 0 ? Math.round(Math.min(1, f.chance * (skill?.type === 'spell' ? 1 : angle)) * 100) : null,
    hp: target.hp,
    hpAfter,
    defeats: damage >= target.hp,
    description: skill && !damage && !heal ? skill.description : '',
    cost: skill ? (skill.hpCost ? `${skill.hpCost} HP` : `${skill.cost || 0} MP`) : '',
    notes,
  };
}
