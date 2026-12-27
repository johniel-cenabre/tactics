// When the CPU may use a temporary buff or debuff, at every difficulty:
//   buff     whoever gets it carries no similar buff, and could reach an enemy on
//            their next turn from where they stand
//   debuff   the enemy carries no similar debuff
// Different effects are welcome to pile up on the same unit.

import { forecastSkill } from './forecast.js';
import { canReachEnemy } from './helpers.js';

/** Skills that also hurt, and steals that last, are not held back by these rules. */
export function mayUseStatus(state, unit, target, skill) {
  const { effects, damage } = forecastSkill(unit, target, skill);
  if (!effects.length || damage > 0) return true;
  const received = effects.filter((e) => e.on === target);
  if ((received.length ? received : effects).some(hasSimilar)) return false; // Vodoo leaves its mark on the caster
  if (target.player !== unit.player) return true; // the enemy is in reach already
  return canReachEnemy(state, target, { skipSkills: effects.some((e) => e.stats.doubleAttack) });
}

/** Similar means doing the same job: changing the same stats, poisoning, healing… */
function hasSimilar({ on, kind, stats }) {
  const job = jobOf(stats);
  return !!(kind === 'buff' ? on.tempBuffs : on.tempDebuffs)?.some((e) => jobOf(e) === job);
}

function jobOf({ effectKey: _key, duration: _turns, ...stats }) {
  return Object.keys(stats).sort().join();
}
