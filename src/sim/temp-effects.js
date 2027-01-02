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

/** End everything a fallen unit carries, so that it can get up without it. */
export function clearEffects(unit) {
  for (const e of unit.tempBuffs ?? []) movePools(unit, e, {}, 1);
  for (const e of unit.tempDebuffs ?? []) movePools(unit, e, {}, -1);
  unit.tempBuffs = [];
  unit.tempDebuffs = [];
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

/** How many times the unit's basic attack strikes, or a skill of its takes effect: only those on an enemy repeat. */
export function strikeCount(unit, skill = null) {
  return strikesTwice(unit) && (!skill || skill.target === 'enemy') ? 2 : 1;
}

/** Whether the unit gets up again after a deadly blow. */
export function endures(unit) {
  return !!unit.tempBuffs?.some((e) => e.endure);
}

/** Whoever owes a turn pays with this one, however long ago that was. Returns whether they did. */
export function payTurn(unit) {
  const owes = !!unit.tempDebuffs?.some((e) => e.rest);
  if (owes) unit.tempDebuffs = unit.tempDebuffs.filter((e) => !e.rest);
  return owes;
}

/** The hero whose art the unit is shown with. */
export function lookOf(unit) {
  return unit.tempBuffs?.findLast((e) => e.look)?.look ?? unit.class;
}

/** Share of a linked ally's damage that the Druid takes in their place. */
const GUARD_SHARE = 0.3;

/** The living unit that takes part of this unit's damage, if any. */
export function guardOf(units, unit) {
  const id = unit.tempBuffs?.find((e) => e.guard)?.guard;
  return (id && units.find((u) => u.id === id && u.hp > 0)) || null;
}

/** Living allies this unit takes damage for. */
export function guardedBy(units, unit) {
  return units.filter((u) => u.hp > 0 && u.tempBuffs?.some((e) => e.guard === unit.id));
}

/** What a guard gains in STR for every ally it is linked to, unless an effect with `strPerLink` says otherwise. */
const STR_PER_LINK = 1;

/** Bring every guard's STR in line with the links it has right now. Returns the units that changed. */
export function updateLinks(units) {
  return units.filter((unit) => {
    const buffs = unit.tempBuffs ?? [];
    const each = buffs.find((e) => e.strPerLink)?.strPerLink ?? STR_PER_LINK;
    const str = unit.hp > 0 ? guardedBy(units, unit).length * each : 0;
    if (str === effectTotal(buffs.filter((e) => e.links), 'str')) return false;
    const others = buffs.filter((e) => !e.links);
    unit.tempBuffs = str ? [...others, { effectKey: 'links', duration: Infinity, links: true, str }] : others;
    return true;
  });
}

/** The part of a hit that goes to the guard. */
export function guardShare(amount) {
  return Math.floor(amount * GUARD_SHARE);
}

/** Living enemies under this unit's Vodoo: they share every hit it takes. */
export function vodooTargets(units, unit) {
  return units.filter((u) => u.hp > 0 && u.player !== unit.player && u.tempDebuffs?.some((e) => e.vodoo === unit.id));
}

/** Split a hit evenly between a unit and `count` others. What does not divide stays with the unit. */
export function shareHit(amount, count) {
  const each = Math.floor(amount / (count + 1));
  return { own: amount - each * count, each };
}

/** Share of a blow on one unit under Vodoo that the others under it feel. */
const VODOO_LINK = 0.4;

/** The others under the same Vodoo as this unit: they feel every blow it takes. */
export function vodooLinked(units, unit) {
  const casters = (unit.tempDebuffs ?? []).map((e) => e.vodoo).filter(Boolean);
  if (!casters.length) return [];
  return units.filter((u) => u.id !== unit.id && u.hp > 0 && u.tempDebuffs?.some((e) => casters.includes(e.vodoo)));
}

/** What each linked unit suffers when one of them takes this much: at least 1. */
export function linkedHit(amount) {
  return amount > 0 ? Math.max(1, Math.floor(amount * VODOO_LINK)) : 0;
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
