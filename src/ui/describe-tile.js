// Words for the tile under the keyboard cursor, read out by screen readers.

import { TileType } from '../world/tile-types.js';

const TERRAIN = {
  [TileType.PATH]: 'Grass', [TileType.GRASS]: 'Rough ground', [TileType.TREE]: 'Tree', [TileType.WATER]: 'Water',
  [TileType.ROCK]: 'Rock', [TileType.BASE_TOP]: 'Red base', [TileType.BASE_BOTTOM]: 'Blue base', [TileType.CENTER]: 'Center',
};

export function describeTile(state, input, { gx, gy }) {
  const where = `Column ${gx + 1}, row ${gy + 1}. ${TERRAIN[state.world.type[gy][gx]] ?? ''}`;
  if (state.phase === 'draft') {
    const open = state.draft.placementTiles?.some((t) => t.gx === gx && t.gy === gy);
    return `${where}. ${open ? 'You can place your unit here.' : ''}`;
  }
  const key = state.tileKey(gx, gy);
  const unit = state.getUnitAtTile(gx, gy);
  const active = state.getActiveUnit();
  const parts = [where];
  if (unit) {
    const side = unit === active ? 'active unit' : unit.player === active?.player ? 'ally' : 'enemy';
    parts.push(`${unit.name}, ${side}, level ${unit.level}, ${unit.hp} of ${unit.maxHp} HP`);
  }
  if (input.mode === 'rally') parts.push('Press Enter to rally here');
  else if (input.targets.has(key)) parts.push('Press Enter to act on this target');
  else if (input.mode === 'move' && input.rangeKeys.has(key) && !unit) parts.push('Press Enter to walk here');
  return `${parts.filter(Boolean).join('. ')}.`;
}
