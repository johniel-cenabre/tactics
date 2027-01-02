// Skills with `leap` jump at their target: where the unit comes down, and getting there.

import { isWalkable } from '../world/grid.js';
import { facingToward } from './unit.js';

/**
 * The free tile nearest to the target, and of those the one nearest to where the jump
 * starts. The unit's own tile counts too: from right beside the target it stays there,
 * and it never ends up further away than it was.
 * @param {object} unit can be a copy on another tile, to weigh up a leap from there
 */
export function landingTile(state, unit, target) {
  const room = Math.abs(unit.x - target.x) + Math.abs(unit.y - target.y);
  let best = { gx: unit.x, gy: unit.y }, least = [room, 0];
  for (let y = target.y - room; y <= target.y + room; y++) {
    for (let x = target.x - room; x <= target.x + room; x++) {
      const away = Math.abs(x - target.x) + Math.abs(y - target.y);
      const jump = (x - unit.x) ** 2 + (y - unit.y) ** 2;
      if (away > least[0] || (away === least[0] && jump >= least[1])) continue;
      if (isFree(state, unit, x, y)) { best = { gx: x, gy: y }; least = [away, jump]; }
    }
  }
  return best;
}

function isFree(state, unit, x, y) {
  if (!isWalkable(state.world, x, y)) return false;
  const other = state.getUnitAtTile(x, y);
  return !other || other.id === unit.id;
}

/** Jump to a target and face it. Emits a 'unitLeapt' event with old/new coords for animation. */
export function applyLeap(ctx, unit, target) {
  const from = { gx: unit.x, gy: unit.y }, to = landingTile(ctx.state, unit, target);
  Object.assign(unit, { x: to.gx, y: to.gy });
  unit.facing = facingToward(unit.x, unit.y, target.x, target.y) ?? unit.facing;
  ctx.state.updateUnitTileIndex(unit, from.gx, from.gy);
  ctx.emit('unitLeapt', { unit, target, from, to });
}
