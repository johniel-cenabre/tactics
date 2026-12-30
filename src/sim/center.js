// Who holds the center, which decides a battle that runs out of time.

import { getCenterTiles } from '../world/worldgen.js';

/**
 * The side with more units on the center leads; when even, the one with more total HP.
 * @returns {{ winner: 1|2|null, onCenter: Record<1|2, number>, totalHp: Record<1|2, number> }}
 */
export function centerStanding(state) {
  const center = new Set(getCenterTiles(state.world).map((t) => state.tileKey(t.gx, t.gy)));
  const both = (count) => ({ 1: count(state.getLivingUnitsForPlayer(1)), 2: count(state.getLivingUnitsForPlayer(2)) });
  const onCenter = both((units) => units.filter((u) => center.has(state.tileKey(u.x, u.y))).length);
  const totalHp = both((units) => units.reduce((sum, u) => sum + u.hp, 0));
  const lead = onCenter[1] - onCenter[2] || totalHp[1] - totalHp[2];
  return { winner: lead ? (lead > 0 ? 1 : 2) : null, onCenter, totalHp };
}
