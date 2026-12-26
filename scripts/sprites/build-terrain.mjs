// Builds the battlefield art: a tile sheet the ground painter composes maps from,
// and an atlas of standing props (trees, rocks, bushes).
//
//   npm run sprites
//
// Output: assets/sprites/terrain.webp, assets/sprites/props.webp and the matching
// lookup tables in src/data/terrain-sprites.js.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packShelves, Canvas } from './atlas.mjs';
import { enhance, HD } from './hd.mjs';
import { region, sheet } from './terrain-sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'assets', 'sprites');
const T = 32;

function over(dst, src, dx, dy) {
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const s = (y * src.width + x) * 4;
      if (src.data[s + 3] < 128) continue;
      const d = ((dy + y) * dst.width + dx + x) * 4;
      src.data.copy(dst.data, d, s, s + 4);
    }
  }
}

// --- tiles ---

async function buildTiles() {
  const ground = await sheet('Terrain/terrain_summer.png');
  const cliff = await sheet('Terrain/cliff_summer.png');
  const floor = await sheet('Structure/Floor/Tile C.png');
  const wild = await sheet('Terrain/wildflowers_summer.png');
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
  const big = names.map((n) => enhance(blocks[n], { tiling: n !== 'flowers', melt: { radius: 2, range: 22 } }));
  const pack = packShelves(big.map((b) => ({ w: b.width, h: b.height })), [512, 1024]);
  const atlas = new Canvas(pack.width, pack.height);
  const table = {};
  names.forEach((n, i) => {
    const p = pack.pos[i];
    const b = big[i];
    atlas.blit(b.data, b.width, 0, 0, b.width, b.height, p.x, p.y);
    table[n] = [p.x, p.y, b.width, b.height];
  });
  const bytes = await atlas.saveWebp(join(OUT, 'terrain.webp'), 92);
  console.log(`terrain  ${pack.width}x${pack.height}  ${(bytes / 1024).toFixed(1)} KB`);
  return table;
}

// --- props --- [sheet, x, y, w, h] boxes measured on the source sheets.

const TREES = 'Terrain/trees_summer.png';
const ROCKS = 'Terrain/Rocks, Grasslands.png';
const PLANTS = 'Terrain/plants_summer.png';
const FLOWERS = 'Terrain/flowers.png';
const SHROOMS = 'Terrain/mushrooms.png';

const PROPS = {
  oak: [[TREES, 129, 16, 94, 93], [TREES, 225, 16, 94, 100], [TREES, 129, 144, 94, 93]],
  darkOak: [[TREES, 129, 272, 94, 93], [TREES, 225, 272, 94, 100]],
  pine: [[TREES, 132, 389, 85, 104], [TREES, 228, 389, 85, 111]],
  bush: [
    [PLANTS, 0, 0, 32, 32], [PLANTS, 32, 0, 32, 32], [PLANTS, 64, 0, 32, 32], [PLANTS, 96, 0, 32, 32],
    [PLANTS, 32, 69, 32, 58], [PLANTS, 2, 70, 29, 57], [PLANTS, 99, 77, 55, 51],
    [FLOWERS, 0, 0, 32, 32], [FLOWERS, 32, 0, 32, 32], [FLOWERS, 160, 0, 32, 32],
  ],
  boulder: [[ROCKS, 0, 0, 64, 91], [ROCKS, 68, 0, 50, 63], [ROCKS, 130, 3, 59, 54]],
  rock: [[ROCKS, 64, 65, 58, 30], [ROCKS, 129, 71, 29, 24], [ROCKS, 64, 96, 55, 31], [ROCKS, 128, 96, 32, 30], [ROCKS, 0, 97, 61, 30]],
  mushroom: [[SHROOMS, 101, 97, 21, 21], [SHROOMS, 103, 64, 19, 26], [SHROOMS, 6, 98, 18, 23]],
};

async function buildProps() {
  const PAD = 2 * HD;
  const LIT = {
    boulder: { volume: 40, inkless: 1.4 }, rock: { volume: 30, inkless: 1.4 },
    oak: { volume: 60, inkless: 1, saturation: 0.86 }, darkOak: { volume: 60, inkless: 1, saturation: 0.86 },
    pine: { volume: 44, inkless: 1, saturation: 0.86 }, bush: { volume: 28, inkless: 1 }, mushroom: { volume: 20, inkless: 1 },
  };
  const items = [];
  for (const [kind, list] of Object.entries(PROPS)) {
    for (const [file, x, y, w, h] of list) {
      const art = region(await sheet(file), x, y, w, h);
      const leafy = kind !== 'boulder' && kind !== 'rock';
      items.push({ kind, ...enhance(art, { light: LIT[kind], melt: { radius: leafy ? 2 : 3, range: leafy ? 20 : 30 } }) });
    }
  }
  const pack = packShelves(items.map((i) => ({ w: i.width + PAD * 2, h: i.height + PAD * 2 })), [1024]);
  const atlas = new Canvas(pack.width, pack.height);
  const table = {};
  items.forEach((it, i) => {
    const p = pack.pos[i];
    atlas.blit(it.data, it.width, 0, 0, it.width, it.height, p.x + PAD, p.y + PAD);
    (table[it.kind] ||= []).push([p.x + PAD, p.y + PAD, it.width, it.height]);
  });
  const bytes = await atlas.saveWebp(join(OUT, 'props.webp'));
  console.log(`props    ${pack.width}x${pack.height}  ${(bytes / 1024).toFixed(1)} KB`);
  return { size: [pack.width, pack.height], items: table };
}

mkdirSync(OUT, { recursive: true });
const tiles = await buildTiles();
const props = await buildProps();
const rows = (o) => Object.entries(o).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n');
writeFileSync(join(ROOT, 'src', 'data', 'terrain-sprites.js'), `// GENERATED by scripts/sprites/build-terrain.mjs — do not edit by hand.
// Pixel rectangles are [x, y, width, height].

/** Edge length of one ground tile in the art. */
export const TILE_PX = ${T * HD};

/** Tile blocks inside assets/sprites/terrain.webp. */
export const TERRAIN_TILES = {
${rows(tiles)}
};

/** Standing props inside assets/sprites/props.webp. */
export const PROP_ATLAS_SIZE = ${JSON.stringify(props.size)};
export const PROPS = {
${rows(props.items)}
};
`);
