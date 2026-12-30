// When the CPU may use a skill that costs HP, whatever the skill and the difficulty:
//   never      if it would cost its life
//   below 40%  only for a kill that cannot fail

import { hpRatio } from './helpers.js';

const WORTH_PAYING_HP = 0.4;

/** @param {() => boolean} [surelyKills] only asked when the answer depends on it */
export function mayPayHp(unit, { hpCost = 0 }, surelyKills = () => false) {
  if (!hpCost) return true;
  return unit.hp > hpCost && (hpRatio(unit) >= WORTH_PAYING_HP || surelyKills());
}
