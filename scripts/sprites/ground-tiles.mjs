// The tile sheet the ground painter composes maps from. Every season of the source art
// has the same layout, so one table of blocks serves all of them, and a stage can bring
// its own colors without the game having to know.

import { Canvas, packShelves } from './atlas.mjs';
import { enhance } from './hd.mjs';
import { region, sheet } from './terrain-sources.mjs';

const T = 32;

export function over(dst, src, dx, dy) {
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const s = (y * src.width + x) * 4;
      if (src.data[s + 3] < 128) continue;
      const d = ((dy + y) * dst.width + dx + x) * 4;
      src.data.copy(dst.data, d, s, s + 4);
    }
  }
}

/**
 * @param {string} season which of the source's seasons the land is in
 * @param {(img: object, block: string) => object} [grade] last touch to the finished colors of a block
 * @returns {Promise<{ atlas: Canvas, table: Record<string, number[]> }>}
 */
export async function buildGround(season, grade = (img) => img) {
  const ground = await sheet(`Terrain/terrain_${season}.png`);
  const cliff = await sheet(`Terrain/cliff_${season}.png`);
  const floor = await sheet('Structure/Floor/Tile C.png');
  const wild = await sheet(`Terrain/wildflowers_${season}.png`);
  const at = (sx, sy, w, h) => region(ground, sx * T, sy * T, w * T, h * T);

  // Earth wall under the board edge; the grassy version gets the turf fringe on top.
  const earth = new Canvas(64, 96);
  for (let y = 0; y < 96; y += T) {
    for (const x of [0, T]) over(earth, region(cliff, 176, 128, T, T), x, y);
  }
  const turf = new Canvas(64, 96);
  over(turf, earth, 0, 0);
  for (const x of [0, T]) over(turf, at(1, 2, 1, 0.5), x, 0);

  const blocks = {
    grass: at(3, 1, 3, 2),
    grassEdge: at(0, 0, 3, 3),
    grassInner: at(0, 6, 2, 2),
    dirt: at(3, 3, 3, 2),
    waterEdge: at(0, 10, 3, 3),
    waterInner: at(0, 13, 2, 2),
    water: at(12, 16, 2, 2),
    stoneRed: region(floor, 0, 64, 64, 64, [1.12, 0.86, 0.8]),
    stoneBlue: region(floor, 64, 64, 64, 64, [0.9, 1.0, 1.16]),
    stoneGold: region(floor, 0, 0, 64, 64, [1.02, 0.93, 0.68]),
    wallTurf: turf,
    wallEarth: earth,
    flowers: region(wild, 0, 0, 144, 160),
  };
  const names = Object.keys(blocks);
  const big = names.map((n) => grade(enhance(blocks[n], { tiling: n !== 'flowers', melt: { radius: 2, range: 22 } }), n));
  const pack = packShelves(big.map((b) => ({ w: b.width, h: b.height })), [512, 1024]);
  const atlas = new Canvas(pack.width, pack.height);
  const table = {};
  names.forEach((n, i) => {
    const p = pack.pos[i];
    const b = big[i];
    atlas.blit(b.data, b.width, 0, 0, b.width, b.height, p.x, p.y);
    table[n] = [p.x, p.y, b.width, b.height];
  });
  return { atlas, table };
}
