// Where casters and ranged heroes belong: with the bulk of their army, and never in
// front of it, so that whoever wants to strike them has to get past someone sturdier.

import { CLASS_DRAFT_ROLE } from '../data/draft-config.js';
import { strikesTwice } from '../sim/temp-effects.js';
import {
  effectiveRange, endTurnWithFacing, getEnemiesInRangeFrom, getReachableTiles,
  livingAllies, livingEnemies, manhattan, moveIntent, turnsLeft,
} from './helpers.js';

const BACK_LINE_ROLES = new Set(['ranged', 'caster']);
/** Tiles from most of the army that still count as being with it: about one turn's walk. */
const WITH_THE_ARMY = 6;
/** With no more turns left than this, the Easy CPU rushes to the center, and so does the back line. */
const LAST_RUSH = 20;

export function isBackLine(unit) {
  return BACK_LINE_ROLES.has(CLASS_DRAFT_ROLE[unit.class]);
}

/**
 * How many tiles out of place a back-line unit is on a tile: too far from most of its
 * allies, or not behind the front line as seen from the nearest enemy. Always zero for
 * the front line itself; once that has fallen, only the company counts.
 * @returns {(tile: { gx: number, gy: number }) => number}
 */
export function strayingOf(unit, allies, enemies) {
  if (!isBackLine(unit) || !allies.length) return () => 0;
  const front = allies.filter((a) => !isBackLine(a));
  return ({ gx, gy }) => {
    const apart = Math.max(0, distanceToMost(allies, gx, gy) - WITH_THE_ARMY);
    if (!front.length || !enemies.length) return apart;
    const foe = nearest(enemies, gx, gy);
    const lead = nearest(front, foe.x, foe.y);
    const ahead = Math.max(0, manhattan(lead.x, lead.y, foe.x, foe.y) + 1 - manhattan(gx, gy, foe.x, foe.y));
    return apart + ahead;
  };
}

/**
 * Corrects a back-line unit's move that would leave the formation: it goes to the tile
 * least out of place, and of those the one nearest to where it was headed. A move that
 * brought an enemy into range still does. Any other intent stays as it is.
 */
export function holdFormation(state, unit, intent) {
  if (intent?.type !== 'move' || turnsLeft(state) <= LAST_RUSH) return intent;
  const enemies = livingEnemies(state, unit);
  const straying = strayingOf(unit, livingAllies(state, unit), enemies);
  const goal = { gx: intent.toGx, gy: intent.toGy };
  if (!straying(goal)) return intent;

  const range = effectiveRange(state, unit, { skipSkills: strikesTwice(unit) });
  const strikes = (t) => !state.hasAttacked && getEnemiesInRangeFrom(state.world, t.gx, t.gy, enemies, range).length > 0;
  const mustStrike = strikes(goal);
  const here = { gx: unit.x, gy: unit.y };
  const detour = (t) => manhattan(t.gx, t.gy, goal.gx, goal.gy);
  const best = [here, ...getReachableTiles(state, unit)]
    .filter((t) => !mustStrike || strikes(t))
    .reduce((a, b) => ((straying(b) - straying(a) || detour(b) - detour(a)) < 0 ? b : a));
  return best === here ? endTurnWithFacing(state, unit) : moveIntent(unit, best.gx, best.gy);
}

/** The distance from a tile within which more than half of the units stand. */
function distanceToMost(units, gx, gy) {
  const distances = units.map((u) => manhattan(gx, gy, u.x, u.y)).sort((a, b) => a - b);
  return distances[distances.length >> 1];
}

function nearest(units, gx, gy) {
  return units.reduce((a, b) => (manhattan(gx, gy, b.x, b.y) < manhattan(gx, gy, a.x, a.y) ? b : a));
}
