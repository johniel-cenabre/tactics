// Skills that hit everybody around the caster.

/**
 * Living enemies of a unit within so many tiles of it.
 * @param {{ x: number, y: number }} [at] another tile to count from
 */
export function enemiesAround(units, unit, radius, at = unit) {
  return units.filter((u) => u.hp > 0 && u.player !== unit.player && Math.abs(u.x - at.x) + Math.abs(u.y - at.y) <= radius);
}
