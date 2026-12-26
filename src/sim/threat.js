// The tiles a unit could strike on its next turn: everywhere it can walk, plus its
// weapon range from there.

import { getReachable, getTilesInManhattanRange, hasLineOfSight } from '../world/grid.js';
import { getEffectiveStat } from './unit.js';

/** @returns {Set<number>} tile keys */
export function strikeZone(state, unit) {
  const { world } = state;
  const range = unit.range ?? 1;
  const zone = new Set();
  const occupied = new Set(state.getLivingUnits().filter((u) => u !== unit).map((u) => state.tileKey(u.x, u.y)));
  const reachable = getReachable(world, unit.x, unit.y, getEffectiveStat(unit, 'agi'), state.units, unit);
  reachable.forEach((_, from) => {
    if (occupied.has(from)) return; // cannot stop there
    const x = from % world.w, y = (from / world.w) | 0;
    getTilesInManhattanRange(world, x, y, range).forEach((_d, k) => {
      if (zone.has(k)) return;
      if (range === 1 || hasLineOfSight(world, x, y, k % world.w, (k / world.w) | 0)) zone.add(k);
    });
  });
  return zone;
}

/** Walkable tiles threatened by any of the given units. */
export function threatenedTiles(state, units) {
  const { world } = state;
  const all = new Set();
  for (const unit of units) for (const k of strikeZone(state, unit)) all.add(k);
  return [...all].map((k) => ({ gx: k % world.w, gy: (k / world.w) | 0 })).filter((t) => world.path[t.gy][t.gx]);
}
