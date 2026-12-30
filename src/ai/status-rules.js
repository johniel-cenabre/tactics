// When the CPU may use a temporary buff or debuff, at every difficulty:
//   buff     whoever gets it carries no similar buff, and could reach an enemy on
//            their next turn from where they stand
//   debuff   the enemy carries no similar debuff, and still has half their HP or more:
//            below that, finishing them is worth more
//   steal    the enemy also has some to give of every stat it takes
//   War Cry  only below 80% HP: it grows with lost HP and takes the place of an attack
// Different effects are welcome to pile up on the same unit.

import { forecastSkill } from './forecast.js';
import { canReachEnemy, hpRatio } from './helpers.js';

const WORTH_DEBUFFING_HP = 0.5;
const WAR_CRY_HP = 0.8;

/** Skills that also hurt, and steals that last, are not held back by these rules. */
export function mayUseStatus(state, unit, target, skill) {
  if (skill.effectKey === 'warCry' && hpRatio(unit) >= WAR_CRY_HP) return false;
  const { effects, damage } = forecastSkill(unit, target, skill);
  if (!effects.length || damage > 0) return true;
  const received = effects.filter((e) => e.on === target);
  if (received.some(hasSimilar) || received.some(comesToNothing)) return false;
  if (target.player !== unit.player) return hpRatio(target) >= WORTH_DEBUFFING_HP; // in reach already
  return canReachEnemy(state, target, { skipSkills: effects.some((e) => e.stats.doubleAttack) });
}

/** How much a temporary steal would bring the unit from a target; 0 for other skills. */
export function stolenFrom(unit, target, skill) {
  const gains = forecastSkill(unit, target, skill).effects.filter((e) => e.on === unit);
  return gains.flatMap((e) => Object.values(e.stats)).reduce((sum, n) => sum + n, 0);
}

/** Part of the effect does nothing, because the unit has none of that stat left to lose. */
function comesToNothing({ stats }) {
  return Object.values(stats).includes(0);
}

/** Similar means doing the same job: changing the same stats, poisoning, healing… */
function hasSimilar({ on, kind, stats }) {
  const job = jobOf(stats);
  return !!(kind === 'buff' ? on.tempBuffs : on.tempDebuffs)?.some((e) => jobOf(e) === job);
}

function jobOf({ effectKey: _key, duration: _turns, ...stats }) {
  return Object.keys(stats).sort().join();
}
