// Skills that reach everybody around the caster.

/**
 * The others a skill reaches: living units on the side it affects, within its radius.
 * @param {{ radius: number, affects: 'enemy'|'ally' }} skill
 * @param {{ x: number, y: number }} [at] another tile to count from
 */
export function unitsAround(units, unit, { radius, affects }, at = unit) {
  return units.filter((u) => u.hp > 0 && u.id !== unit.id && (u.player === unit.player) === (affects === 'ally')
    && Math.abs(u.x - at.x) + Math.abs(u.y - at.y) <= radius);
}
