// When the CPU may use a skill that costs HP, whatever the skill and the difficulty:
//   never      if it would cost its life
//   below 40%  only for a kill that cannot fail
// A skill that takes everything is a last resort, below 30%.

import { hpRatio } from './helpers.js';

const WORTH_PAYING_HP = 0.4;
const LAST_RESORT_HP = 0.3;

/** @param {() => boolean} [surelyKills] only asked when the answer depends on it */
export function mayPayHp(unit, { hpCost = 0, allIn = false }, surelyKills = () => false) {
  if (allIn) return hpRatio(unit) < LAST_RESORT_HP;
  if (!hpCost) return true;
  return unit.hp > hpCost && (hpRatio(unit) >= WORTH_PAYING_HP || surelyKills());
}
