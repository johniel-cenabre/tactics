// When the CPU may use a temporary buff or debuff, at every difficulty:
//   buff     whoever gets it carries no similar buff, and could reach an enemy on
//            their next turn from where they stand
//   debuff   the enemy carries no similar debuff, and still has half their HP or more:
//            below that, finishing them is worth more
//   steal    the enemy also has some to give of every stat it takes
//   some     only at the right moment, see WORTH_IT
// Different effects are welcome to pile up on the same unit.

import { forecastSkill } from './forecast.js';
import { canReachEnemy, getEnemiesInRangeFrom, hpRatio, livingEnemies } from './helpers.js';
import { unitsAround } from '../sim/area.js';
import { guardedBy } from '../sim/temp-effects.js';

const WORTH_DEBUFFING_HP = 0.5;
/** So many enemies caught at once make up for a lost turn. */
const WORTH_CATCHING = 3;

/** Buffs that take the place of an attack, and when that is worth it. */
const WORTH_IT = {
  /** It grows with lost HP. */
  warCry: (_state, unit) => hpRatio(unit) < 0.8,
  /** After walking up to nobody: whoever is in reach is better struck right away. */
  charge: (state, unit) => state.hasMoved
    && !getEnemiesInRangeFrom(state.world, unit.x, unit.y, livingEnemies(state, unit), unit.range ?? 1).length,
  endure: (_state, unit) => hpRatio(unit) <= 0.6,
  /** Only for as long as the unit can take it. */
  link: (_state, unit) => hpRatio(unit) >= 0.5,
  /** Its strength and most of its healing come from links. */
  bearForm: (state, unit) => {
    const linked = guardedBy(state.units, unit);
    return linked.length > 0 && [unit, ...linked].some((u) => hpRatio(u) <= 0.7);
  },
  entangle: (state, unit, skill) => unitsAround(state.units, unit, skill)
    .filter((foe) => !foe.tempDebuffs?.some((e) => e.effectKey === skill.effectKey)).length >= WORTH_CATCHING,
};

/** Skills that also hurt, and steals that last, are not held back by these rules. */
export function mayUseStatus(state, unit, target, skill) {
  if (WORTH_IT[skill.effectKey]?.(state, unit, skill) === false) return false;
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
