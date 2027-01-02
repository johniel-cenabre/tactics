// Skills that reach everybody around a tile: the caster's own, or the one where somebody rises.

import { risingPlace } from './summon.js';

/**
 * The others a skill reaches: living units on the side it affects, within its radius.
 * @param {{ radius: number, affects: 'enemy'|'ally' }} skill
 * @param {{ x: number, y: number }} [at] another tile to count from
 */
export function unitsAround(units, unit, { radius, affects }, at = unit) {
  return units.filter((u) => u.hp > 0 && u.id !== unit.id && (u.player === unit.player) === (affects === 'ally')
    && Math.abs(u.x - at.x) + Math.abs(u.y - at.y) <= radius);
}

/** The tile a skill's radius counts from, or null if nobody can rise. */
export function areaCenter(state, unit, { around }) {
  return around === 'risen' ? risingPlace(state, unit) : unit;
}

/** The others a skill would reach if it were cast now. */
export function unitsReached(state, unit, skill) {
  const at = areaCenter(state, unit, skill);
  return at ? unitsAround(state.units, unit, skill, at) : [];
}
