// Temporary buffs and debuffs. A unit carries a list of each: different effects add
// up and run out on their own, and using the same effect again renews it.
// Lists are replaced, never changed in place, so copies of a unit stay independent.

/** @typedef {{ effectKey: string, duration: number } & Record<string, any>} TempEffect */

export function addBuff(unit, effect) {
  unit.tempBuffs = renew(unit.tempBuffs, effect);
}

export function addDebuff(unit, effect) {
  unit.tempDebuffs = renew(unit.tempDebuffs, effect);
}

/** One of the unit's own turns has passed. */
export function countDownEffects(unit) {
  unit.tempBuffs = countDown(unit.tempBuffs);
  unit.tempDebuffs = countDown(unit.tempDebuffs);
}

/** Everything the effects in a list add up to for one stat. */
export function effectTotal(effects, key) {
  let sum = 0;
  for (const e of effects ?? []) sum += e[key] || 0;
  return sum;
}

export function strikesTwice(unit) {
  return !!unit.tempBuffs?.some((e) => e.doubleAttack);
}

/** Id of the enemy that suffers whatever this unit suffers, if any. */
export function vodooVictimId(unit) {
  return unit.tempBuffs?.find((e) => e.vodoo != null)?.vodoo ?? null;
}

function renew(effects = [], effect) {
  return [...effects.filter((e) => e.effectKey !== effect.effectKey), effect];
}

function countDown(effects = []) {
  return effects.map((e) => ({ ...e, duration: e.duration - 1 })).filter((e) => e.duration > 0);
}
