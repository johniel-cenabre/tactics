// Temporary buffs and debuffs. A unit carries a list of each: different effects add
// up and run out on their own, and using the same effect again renews it.
// Lists are replaced, never changed in place, so copies of a unit stay independent.

/** @typedef {{ effectKey: string, duration: number } & Record<string, any>} TempEffect */

/**
 * Other stats are added up when someone looks at them, but HP and MP are running totals:
 * an effect moves them when it starts and moves them back when it ends. It never kills,
 * hence the least that stays. [what is left, how much fits, least]
 */
const POOLS = [['hp', 'maxHp', 1], ['mp', 'maxMp', 0]];

export function addBuff(unit, effect) {
  unit.tempBuffs = renew(unit, unit.tempBuffs, effect, 1);
}

export function addDebuff(unit, effect) {
  unit.tempDebuffs = renew(unit, unit.tempDebuffs, effect, -1);
}

/** One of the unit's own turns has passed. */
export function countDownEffects(unit) {
  if (unit.hp <= 0) return; // giving HP back would raise the dead
  unit.tempBuffs = countDown(unit, unit.tempBuffs, 1);
  unit.tempDebuffs = countDown(unit, unit.tempDebuffs, -1);
}

/** Everything the effects in a list add up to for one stat. */
export function effectTotal(effects, key) {
  let sum = 0;
  for (const e of effects ?? []) sum += e[key] || 0;
  return sum;
}

/** The part of a unit's maxHp or maxMp that goes away again when its effects end. */
export function onLoan(unit, key) {
  return effectTotal(unit.tempBuffs, key) - effectTotal(unit.tempDebuffs, key);
}

export function strikesTwice(unit) {
  return !!unit.tempBuffs?.some((e) => e.doubleAttack);
}

/** Id of the enemy that suffers whatever this unit suffers, if any. */
export function vodooVictimId(unit) {
  return unit.tempBuffs?.find((e) => e.vodoo != null)?.vodoo ?? null;
}

function renew(unit, effects = [], effect, sign) {
  const old = effects.find((e) => e.effectKey === effect.effectKey);
  return [...effects.filter((e) => e !== old), movePools(unit, old, effect, sign)];
}

function countDown(unit, effects = [], sign) {
  const aged = effects.map((e) => ({ ...e, duration: e.duration - 1 }));
  for (const e of aged) if (e.duration <= 0) movePools(unit, e, {}, sign);
  return aged.filter((e) => e.duration > 0);
}

/** Go from what `old` did to HP and MP to what `effect` does. Returns the effect, noting what really moved. */
function movePools(unit, old = {}, effect, sign) {
  const moved = { ...effect };
  for (const [left, fits, least] of POOLS) {
    if (!old[fits] && !effect[fits]) continue;
    const before = unit[left];
    unit[fits] += sign * ((effect[fits] || 0) - (old[fits] || 0));
    unit[left] = Math.max(least, before + sign * ((effect[left] || 0) - (old[left] || 0)));
    moved[left] = (old[left] || 0) + sign * (unit[left] - before);
  }
  return moved;
}
