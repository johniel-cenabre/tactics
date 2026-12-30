// The units a map brings along: a story stage's armies, or what the map editor placed.

import { unitsFromMap } from '../world/map-format.js';
import { isWalkable } from '../world/grid.js';
import { createUnit } from './unit.js';

/** Put a map's units on the board, skipping tiles nobody can stand on. Returns those added. */
export function addMapUnits(state, map) {
  const free = ({ x, y }) => isWalkable(state.world, x, y) && !state.getUnitAtTile(x, y);
  const added = [];
  for (const place of unitsFromMap(map)) {
    if (!free(place)) continue;
    const { player, class: classKey, x, y, level, tag, facing } = place;
    const unit = createUnit({ id: state.ids.next(), player, classKey, x, y, level, tag });
    if (facing) unit.facing = { ...facing };
    added.push(state.addUnit(unit));
  }
  return added;
}
