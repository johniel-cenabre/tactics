// Turns story-stage objectives into priorities for the CPU army. The human's goals
// are mirrored: whoever must be protected becomes prey, whoever must reach a place
// is intercepted, and a boss looks after himself. Where the center decides, as in an
// ordinary battle, everyone but the boss fights as they do there.

import { findByTag, holdsCenter, resolveReachTiles } from '../sim/story.js';
import { distanceField, turnsToWalk } from './positions.js';
import { livingEnemies, manhattan } from './helpers.js';

export const NO_AIMS = {
  caution: 1,            // multiplies how much danger puts the unit off
  holdCenter: true,      // the center decides a match that runs out of time
  growTo: 3,             // highest level worth leaving the fight for
  bounty: () => 0,       // extra HP value for killing an enemy
  focus: () => 1,        // multiplies the value of damage to an enemy
  position: () => 0,     // extra value of standing on a tile
};

const VIP_BOUNTY = 40;
const INTERCEPT_BOUNTY = 24;
const BLOCK_VALUE = 8;
const LEAD_FOCUS = 3;

export function stageAims(state, unit) {
  if (!state.story || unit.player !== 2) return NO_AIMS;
  const { win = [], lose = [] } = state.story.objectives || {};
  const isBoss = (goal) => goal.type === 'boss' && unit.tag === (goal.tag || 'boss');
  if (holdsCenter(state.story) && !win.some(isBoss)) return NO_AIMS;
  const aims = { ...NO_AIMS, holdCenter: false };
  const enemies = livingEnemies(state, unit);

  for (const goal of win) {
    if (goal.type === 'survive') aims.caution = Math.min(aims.caution, 0.6); // waiting loses
    else if (isBoss(goal)) {
      aims.caution = 2;
      aims.growTo = 1; // stays with his guard
    } else if (goal.type === 'boss') shield(state, unit, findByTag(state, goal.tag || 'boss'), aims);
    else if (goal.type === 'reach') guard(state, unit, goal, enemies, aims);
  }

  for (const goal of lose) {
    const vip = goal.type === 'protect' ? findByTag(state, goal.tag) : null;
    if (vip?.hp > 0) hunt(state, unit, vip, aims);
  }
  return aims;
}

/** Go for the one unit whose loss ends the stage. */
function hunt(state, unit, vip, aims) {
  const { bounty, focus, position } = aims;
  const field = distanceField(state.world, [{ gx: vip.x, gy: vip.y }]);
  aims.bounty = (e) => bounty(e) + (e === vip ? VIP_BOUNTY : 0);
  aims.focus = (e) => focus(e) * (e === vip ? 1.8 : 1);
  aims.position = (t) => position(t) - 0.8 * turnsToWalk(state, unit, field, t);
}

/** Stay within a turn or so of the boss and turn on whoever gets close to him. */
function shield(state, unit, boss, aims) {
  if (!boss || boss.hp <= 0) return;
  const field = distanceField(state.world, [{ gx: boss.x, gy: boss.y }]);
  const close = (e) => turnsToWalk(state, e, field, { gx: e.x, gy: e.y }) <= 1.5;
  const { focus, position } = aims;
  aims.growTo = Math.min(aims.growTo, 2);
  aims.focus = (e) => focus(e) * (close(e) ? 1.3 : 1);
  aims.position = (t) => position(t) - 1.5 * Math.max(0, turnsToWalk(state, unit, field, t) - 1.5);
}

/** Turn back on the runner closest to the goal, all together, and stand in the way at the end. */
function guard(state, unit, goal, enemies, aims) {
  const tiles = resolveReachTiles(state, goal).map((t) => ({ gx: t.x ?? t.gx, gy: t.y ?? t.gy }));
  const runners = goal.unitTag ? enemies.filter((e) => e.tag === goal.unitTag) : enemies;
  if (!tiles.length || !runners.length) return;
  aims.growTo = Math.min(aims.growTo, 2);
  const field = distanceField(state.world, tiles);
  const turnsAway = new Map(runners.map((e) => [e, turnsToWalk(state, e, field, { gx: e.x, gy: e.y })]));
  const lead = runners.reduce((a, b) => (turnsAway.get(b) < turnsAway.get(a) ? b : a));
  const pressure = 3 / (0.5 + turnsAway.get(lead)); // 6 on the doorstep, fading with distance
  const goalKeys = new Set(tiles.map((t) => state.tileKey(t.gx, t.gy)));
  const { bounty, focus, position } = aims;
  const near = (e) => (turnsAway.has(e) ? 1 / (0.5 + turnsAway.get(e)) : 0);
  aims.bounty = (e) => bounty(e) + INTERCEPT_BOUNTY * Math.min(1, near(e));
  const leadFocus = goal.unitTag ? 1 : LEAD_FOCUS; // whoever has to get there is hunted as it is
  aims.focus = (e) => focus(e) * (1 + Math.min(1, near(e))) * (e === lead ? leadFocus : 1);
  aims.position = (t) => {
    const blocks = turnsAway.get(lead) <= 1.5 && goalKeys.has(state.tileKey(t.gx, t.gy)) ? BLOCK_VALUE : 0;
    return position(t) + blocks - 0.25 * pressure * manhattan(t.gx, t.gy, lead.x, lead.y);
  };
}
