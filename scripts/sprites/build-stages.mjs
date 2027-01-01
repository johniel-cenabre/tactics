// Builds the land and the scenery of every story stage, so a battlefield looks like the
// place it is named after.
//
//   npm run sprites
//
// Output for each stage: assets/sprites/stages/<id>-ground.webp, laid out like
// terrain.webp, and <id>-props.webp, plus the lookup tables in src/data/stage-sprites.js.
// Which prop goes where is up to src/data/stage-looks.js.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Canvas, packShelves } from './atlas.mjs';
import { buildGround } from './ground-tiles.mjs';
import { enhance, HD } from './hd.mjs';
import { Art } from './painting.mjs';
import { brazier, breakOff, ironThrone, overgrow, spar, stakes, standard, tent } from './scenery.mjs';
import { region, sheet } from './terrain-sources.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'assets', 'sprites', 'stages');
const PAD = 2 * HD;
const WET = 0.12 * 255; // the source's water is this much bluer than it is red

const TREES = { autumn: 'Terrain/trees_autumn.png', winter: 'Terrain/trees_winter.png', spring: 'Terrain/trees_spring.png', summer: 'Terrain/trees_summer.png' };
const PLANTS = 'Terrain/plants_summer.png', GOLDEN = 'Terrain/plants_autumn.png', FLOWERS = 'Terrain/flowers.png', SHROOMS = 'Terrain/mushrooms.png';
const ROCKS = 'Terrain/Rocks, Grasslands.png', CLIFFS = 'Terrain/Rocks, Cliffs.png';
const PILLARS = 'Structure/Pillars/Stone Pillar A.png', WALLS = 'Structure/Walls/Jagged Stone Walls.png', FLOOR = 'Structure/Floor/Tile C.png';
const PLANKS = 'Structure/Bridges/Wood Bridge A - No Rails.png', FENCE = 'Structure/Fences/Plain Fence A.png';
const LUMBER = 'Objects/Small Items/Lumber.png', FIRE = 'Objects/Small Items/Fire, Camp.png', BONES = 'Objects/Small Items/Skeletons A.png';
const SLAB = 'Objects/Furniture/Stone Slab.png', WOLF = 'Objects/Furniture/Wolf Stone.png', LAMP = 'Objects/Furniture/Lighting, Outdoors.png';
const CANDLES = 'Objects/Furniture/Lighting, Floor.png', CRATE = 'Objects/Furniture/Crate.png', BARREL = 'Objects/Furniture/Barrel.png';

/** Light and volume, by what a thing is made of. */
const LIT = {
  leaves: { volume: 60, inkless: 1, saturation: 0.86 }, needles: { volume: 44, inkless: 1, saturation: 0.86 },
  bare: { volume: 20, inkless: 1 }, bush: { volume: 28, inkless: 1 }, stone: { volume: 40, inkless: 1.4 }, pebble: { volume: 30, inkless: 1.4 }, made: null,
};

const clamp = (v) => Math.max(0, Math.min(255, v));

/** Pull colors towards grey, then tint them. */
function grade({ grey = 0, tint = [1, 1, 1], lift = 0 }) {
  return (r, g, b) => {
    const l = 0.3 * r + 0.59 * g + 0.11 * b;
    return [r, g, b].map((v, c) => clamp((v * (1 - grey) + l * grey) * tint[c] + lift));
  };
}
function regrade(img, pick) {
  for (let p = 0; p < img.data.length; p += 4) {
    if (!img.data[p + 3]) continue;
    const [r, g, b] = img.data.subarray(p, p + 3);
    pick(r, g, b)(r, g, b).forEach((v, c) => { img.data[p + c] = v; });
  }
  return img;
}

// --- parts ---------------------------------------------------------------------

/** A piece of a sheet as it is, or graded. */
const cut = (file, x, y, w, h, look = null) => async () => {
  const art = region(await sheet(file), x, y, w, h);
  return look ? regrade(art, () => grade(look)) : art;
};
/** The same piece of several places of a sheet. */
const cuts = (file, boxes, look) => boxes.map((b) => cut(file, ...b, look));
/** A drawing made from sheets. */
const drawn = (make, ...files) => async () => make(...await Promise.all(files.map(sheet)));
/** Four frames of a fire side by side; the game steps through them. */
const fires = (tint) => drawn((fire) => {
  const art = new Art(128, 36);
  art.put(fire, [0, 28, 128, 36], 0, 0, { tint });
  return art;
}, FIRE);
const braziers = (tint) => drawn((fire) => {
  const art = new Art(128, 58);
  for (let i = 0; i < 4; i++) art.put({ data: brazier(fire, i, tint).data, w: 32 }, [0, 0, 32, 58], i * 32, 0);
  return art;
}, FIRE);

const crowns = (row) => [[129, row, 94, 93], [225, row, 94, 100]];
const TWISTED = [[240, 14, 80, 106], [240, 142, 80, 106]], BARE = [[0, 272, 96, 126]], STUMP = [[25, 435, 46, 36]];
const REEDS = [[352, 0, 32, 54], [384, 0, 32, 54], [416, 0, 32, 54]], SEDGE = [[256, 62, 32, 46], [288, 62, 32, 46], [320, 62, 32, 46]];
const PADS = [[384, 68, 32, 24], [416, 68, 32, 24], [386, 104, 28, 16], [384, 132, 32, 24], [416, 132, 32, 24]];
const FERNS = [[99, 77, 55, 51], [160, 74, 88, 56]];
const BOULDERS = [[0, 0, 64, 91], [68, 0, 50, 63], [130, 3, 59, 54]], STONES = [[64, 65, 58, 30], [129, 71, 29, 24], [64, 96, 55, 31], [128, 96, 32, 30], [0, 97, 61, 30]];
const LOGS = [[4, 63, 54, 30], [70, 63, 54, 30]];

const pines = (look) => cuts(TREES.summer, [[132, 389, 85, 104], [228, 389, 85, 111]], look);
const boulders = (look, file = ROCKS) => cuts(file, BOULDERS, look);
const stones = (look, file = ROCKS) => cuts(file, STONES, look);

/** A column, or what is left of one. */
const column = (sx, tint, { broken = 0, moss = 0 } = {}) => drawn((pillars) => {
  const art = new Art(32, 96);
  art.put(pillars, [sx, 0, 32, 96], 0, 0, { tint });
  if (broken) breakOff(art, broken);
  if (moss) overgrow(art, moss);
  if (!broken) return art;
  return region({ data: art.data, w: 32 }, 0, broken - 12, 32, 108 - broken);
}, PILLARS);

/** Masonry for walls that the game builds as solid blocks: courses of stone, and the paving on top. */
const masonry = (sx, sy, look, top, topLook = look) => {
  const graded = (l) => (Array.isArray(l) ? { tint: l } : l);
  return { wall: cut(WALLS, sx, sy + 14, 96, 64, graded(look)), wallTop: cut(FLOOR, ...top, 64, 64, graded(topLook)) };
};
const TIMBER = { timber: cut(PLANKS, 0, 112, 96, 64) };
const lay = (walls, sx, sy) => (art, x, y, w, h, light, tint) => art.tile(walls, [sx, sy + 14, 96, 64], x, y, w, h, light, tint);

// --- the stages ------------------------------------------------------------------
//   season, soil, water   the land: whose grass, and how its colors are graded
//   props                 kind → [material, pieces]; `frames` marks strips of a fire
//   tiles                 flat art that is repeated: paving, planks, masonry

const ASH = { grey: 0.9, tint: [0.84, 0.77, 0.76] }, CHAR = { grey: 0.75, tint: [0.52, 0.44, 0.46] };
const DEAD = { grey: 0.4, tint: [0.7, 0.58, 0.7] }, SOUR = { grey: 0.15, tint: [0.84, 0.94, 0.72] };
const DUSTY = { grey: 0.25, tint: [1.08, 0.92, 0.74] }, WEED = { grey: 0.25, tint: [0.78, 1, 0.98] };

const STAGES = {
  'river-walk': {
    season: 'spring', soil: { tint: [1, 1, 0.98] }, water: { tint: [0.92, 1.12, 1.1] },
    props: {
      blossom: ['leaves', cuts(TREES.spring, crowns(144), { grey: 0.08, tint: [1, 1.04, 1.22], lift: 6 })],
      green: ['leaves', [...cuts(TREES.spring, crowns(16)), ...cuts(TREES.spring, crowns(272))]],
      bush: ['bush', [...cuts(PLANTS, [[0, 0, 32, 32], [32, 0, 32, 32], [64, 0, 32, 32]]), ...cuts(FLOWERS, [[0, 0, 32, 32], [32, 0, 32, 32], [160, 0, 32, 32]])]],
      reeds: ['bush', cuts(PLANTS, [...REEDS, ...SEDGE])],
      pads: ['made', cuts(PLANTS, PADS)],
      boulder: ['stone', boulders()], rock: ['pebble', stones()],
      fence: ['made', cuts(FENCE, [[10, 0, 76, 32]])],
      lamp: ['made', cuts(LAMP, [[0, 0, 32, 96]])],
    },
    tiles: { ...masonry(0, 0, [1, 0.97, 0.88], [0, 0], [1, 0.95, 0.84]) },
  },
  'marsh-land': {
    season: 'summer', soil: { grey: 0.34, tint: [0.72, 0.76, 0.54] }, water: { grey: 0.6, tint: [0.6, 0.76, 0.52] },
    props: {
      twisted: ['bare', cuts(TREES.winter, TWISTED, { grey: 0.35, tint: [0.84, 0.86, 0.7] })],
      mossy: ['leaves', cuts(TREES.summer, crowns(272), { grey: 0.3, tint: [0.82, 0.9, 0.62] })],
      reeds: ['bush', cuts(PLANTS, [...REEDS, ...SEDGE], { grey: 0.1, tint: [0.92, 0.98, 0.78] })],
      fern: ['bush', cuts(PLANTS, FERNS, SOUR)],
      pads: ['made', cuts(PLANTS, PADS, { grey: 0.1, tint: [0.9, 1, 0.74] })],
      mushroom: ['bush', cuts(SHROOMS, [[101, 97, 21, 21], [103, 64, 19, 26], [6, 98, 18, 23]])],
      boulder: ['stone', boulders({ grey: 0.3, tint: [0.72, 0.82, 0.62] })], rock: ['pebble', stones({ grey: 0.3, tint: [0.72, 0.82, 0.62] })],
      bones: ['pebble', cuts(BONES, [[30, 32, 36, 32], [30, 0, 34, 32]], { tint: [0.92, 0.94, 0.78] })],
      stump: ['bare', cuts(TREES.autumn, STUMP, SOUR)],
    },
  },
  'ashen-woods': {
    season: 'summer', soil: ASH, water: { grey: 0.7, tint: [0.5, 0.5, 0.56] },
    props: {
      charred: ['bare', [...cuts(TREES.autumn, BARE, CHAR), ...cuts(TREES.winter, TWISTED, CHAR)]],
      spar: ['bare', [drawn(() => spar(88, 1)), drawn(() => spar(76, 2.3)), drawn(() => spar(62, 4.1))]],
      stump: ['bare', cuts(TREES.autumn, STUMP, CHAR)],
      logs: ['bare', cuts(LUMBER, LOGS, { grey: 0.85, tint: [0.44, 0.38, 0.4] })],
      boulder: ['stone', boulders({ grey: 0.7, tint: [0.6, 0.55, 0.58] })], rock: ['pebble', stones({ grey: 0.7, tint: [0.6, 0.55, 0.58] })],
      fire: ['made', [fires()], { frames: 4 }],
    },
  },
  'broken-bridge': {
    season: 'summer', soil: { grey: 0.22, tint: [0.92, 0.96, 0.9] }, water: { grey: 0.15, tint: [0.72, 0.84, 0.94] },
    props: {
      oak: ['leaves', [...cuts(TREES.summer, crowns(16)), ...cuts(TREES.summer, crowns(272))]], pine: ['needles', pines()],
      bush: ['bush', cuts(PLANTS, [[0, 0, 32, 32], [64, 0, 32, 32], [96, 0, 32, 32], ...FERNS])],
      boulder: ['stone', boulders()], rock: ['pebble', stones()],
      planks: ['bare', cuts(LUMBER, [...LOGS, [131, 61, 46, 28], [196, 61, 46, 28]])],
      crate: ['made', cuts(CRATE, [[0, 32, 32, 32], [32, 32, 32, 32]])],
      stump: ['bare', cuts(TREES.autumn, STUMP)],
    },
    tiles: { ...masonry(0, 0, [0.86, 0.86, 0.88], [0, 0], [0.84, 0.84, 0.86]), ...TIMBER, paving: cut(FLOOR, 0, 0, 64, 64, { grey: 0.5, tint: [0.78, 0.79, 0.82] }) },
  },
  'the-long-march': {
    season: 'autumn', soil: { grey: 0.42, tint: [0.74, 0.74, 0.62] }, water: { grey: 0.5, tint: [0.78, 0.76, 0.72] },
    props: {
      bare: ['bare', cuts(TREES.autumn, BARE, { grey: 0.3, tint: [0.9, 0.86, 0.84] })],
      twisted: ['bare', cuts(TREES.winter, TWISTED, { grey: 0.3, tint: [0.9, 0.86, 0.84] })],
      pine: ['needles', pines({ grey: 0.3, tint: [0.86, 0.88, 0.9] })],
      sedge: ['bush', cuts(GOLDEN, [...REEDS, ...SEDGE], { grey: 0.35, tint: [0.86, 0.84, 0.76] })],
      boulder: ['stone', boulders({ grey: 0.2, tint: [0.86, 0.84, 0.84] })], rock: ['pebble', stones({ grey: 0.2, tint: [0.86, 0.84, 0.84] })],
      tent: ['made', [drawn(() => tent([206, 192, 160])), drawn(() => tent([176, 84, 74]))]],
      standard: ['made', [drawn(() => standard([176, 44, 46]))]],
      column: ['made', [drawn(() => standard([62, 98, 200]))]],
      crate: ['made', [...cuts(CRATE, [[0, 32, 32, 32], [32, 32, 32, 32]]), ...cuts(BARREL, [[0, 0, 32, 40]])]],
      fire: ['made', [fires()], { frames: 4 }],
      stump: ['bare', cuts(TREES.autumn, STUMP)],
    },
    tiles: { ...TIMBER },
  },
  'envoys-road': {
    season: 'autumn', soil: { grey: 0.08, tint: [0.98, 0.94, 0.9] }, water: {},
    props: {
      orange: ['leaves', cuts(TREES.autumn, crowns(16))], red: ['leaves', cuts(TREES.autumn, crowns(144))], yellow: ['leaves', cuts(TREES.autumn, crowns(272), { tint: [1, 0.92, 0.8] })],
      bush: ['bush', cuts(GOLDEN, [[0, 0, 32, 32], [32, 0, 32, 32], [0, 32, 32, 32], [64, 0, 32, 32], [64, 32, 32, 32]])],
      boulder: ['stone', boulders()], rock: ['pebble', stones()],
      lamp: ['made', cuts(LAMP, [[0, 0, 32, 96]])],
      milestone: ['stone', [column(96, [0.96, 0.95, 0.92], { broken: 52 })]],
    },
    tiles: { paving: cut(FLOOR, 0, 64, 64, 64, { grey: 0.55, tint: [1.12, 1.08, 1.02] }) },
  },
  'warlords-gate': {
    season: 'autumn', soil: { grey: 0.34, tint: [0.92, 0.74, 0.6] }, water: {},
    props: {
      pine: ['needles', pines(DUSTY)], bare: ['bare', cuts(TREES.autumn, BARE, DUSTY)],
      boulder: ['stone', boulders({ grey: 0.15, tint: [0.96, 0.82, 0.76] }, CLIFFS)], rock: ['pebble', stones({ grey: 0.15, tint: [0.96, 0.82, 0.76] }, CLIFFS)],
      stakes: ['bare', [drawn(() => stakes()), drawn(() => stakes([126, 88, 58], 3))]],
      brazier: ['made', [braziers()], { frames: 4 }],
      standard: ['made', [drawn(() => standard([190, 40, 44]))]],
      crate: ['made', [...cuts(CRATE, [[0, 32, 32, 32], [32, 32, 32, 32]]), ...cuts(BARREL, [[0, 0, 32, 40]])]],
      bush: ['bush', cuts(GOLDEN, [[64, 32, 32, 32], [256, 62, 32, 46], [288, 62, 32, 46]], DUSTY)],
    },
    tiles: { ...masonry(96, 0, [1.06, 0.84, 0.78], [0, 64], [1, 0.84, 0.78]), ...TIMBER },
  },
  'sunken-keep': {
    season: 'summer', soil: { grey: 0.5, tint: [0.66, 0.9, 0.96] }, water: { grey: 0.1, tint: [0.56, 0.9, 0.92] },
    props: {
      drowned: ['bare', cuts(TREES.winter, TWISTED, { grey: 0.6, tint: [0.78, 0.96, 0.98] })],
      willow: ['leaves', cuts(TREES.summer, crowns(272), { grey: 0.4, tint: [0.7, 1, 1.04] })],
      column: ['stone', [column(96, [0.74, 0.94, 1], { moss: 0.5 }), column(96, [0.74, 0.94, 1], { broken: 34, moss: 0.6 }), column(96, [0.74, 0.94, 1], { broken: 54, moss: 0.7 })]],
      reeds: ['bush', cuts(PLANTS, [...REEDS, ...SEDGE], WEED)], fern: ['bush', cuts(PLANTS, FERNS, WEED)],
      pads: ['made', cuts(PLANTS, PADS, WEED)],
      boulder: ['stone', boulders({ grey: 0.2, tint: [0.72, 0.9, 0.94] })], rock: ['pebble', stones({ grey: 0.2, tint: [0.72, 0.9, 0.94] })],
    },
    tiles: { ...masonry(0, 96, [0.96, 1.14, 1.12], [64, 64], [0.82, 1, 1]), paving: cut(FLOOR, 64, 64, 64, 64, { tint: [0.78, 0.98, 0.98] }) },
  },
  'final-vigil': {
    season: 'summer', soil: { grey: 0.3, tint: [0.86, 0.94, 1.06] }, water: { tint: [0.84, 0.9, 1.06] },
    props: {
      pine: ['needles', pines({ grey: 0.1, tint: [0.9, 0.96, 1.08] })],
      monolith: ['stone', [column(96, [0.86, 0.88, 1.06]), column(96, [0.86, 0.88, 1.06], { broken: 30 })]],
      stub: ['stone', [column(96, [0.86, 0.88, 1.06], { broken: 54 })]],
      wolf: ['stone', cuts(WOLF, [[64, 0, 64, 64]])],
      slab: ['stone', cuts(SLAB, [[70, 0, 54, 34]], { tint: [0.9, 0.92, 1.1] })],
      boulder: ['stone', boulders({ tint: [0.86, 0.9, 1.08] })], rock: ['pebble', stones({ tint: [0.86, 0.9, 1.08] })],
      bush: ['bush', cuts(PLANTS, [[64, 0, 32, 32], [96, 0, 32, 32], ...FERNS], { grey: 0.15, tint: [0.9, 0.96, 1.06] })],
      candles: ['made', cuts(CANDLES, [[64, 0, 32, 56]])],
      fire: ['made', [fires([0.72, 0.72, 1.9])], { frames: 4 }],
    },
  },
  'iron-throne': {
    season: 'summer', soil: { grey: 0.8, tint: [0.56, 0.48, 0.56] }, water: { grey: 0.75, tint: [0.44, 0.32, 0.5] },
    props: {
      twisted: ['bare', cuts(TREES.winter, TWISTED, DEAD)], bare: ['bare', cuts(TREES.autumn, BARE, DEAD)],
      pine: ['needles', pines({ grey: 0.5, tint: [0.62, 0.56, 0.74] })],
      column: ['stone', [column(192, [1.25, 1.1, 1.25]), column(192, [1.25, 1.1, 1.25], { broken: 40 })]],
      boulder: ['stone', boulders({ grey: 0.5, tint: [0.56, 0.5, 0.6] })], rock: ['pebble', stones({ grey: 0.5, tint: [0.56, 0.5, 0.6] })],
      bones: ['pebble', cuts(BONES, [[30, 32, 36, 32], [30, 0, 34, 32]], { tint: [0.88, 0.82, 0.86] })],
      brazier: ['made', [braziers([1.05, 0.8, 0.8])], { frames: 4 }],
      standard: ['made', [drawn(() => standard([168, 26, 44]))]],
      throne: ['made', [drawn((thrones, walls) => ironThrone(thrones, lay(walls, 0, 192), [1.12, 1, 1.18]), 'Objects/Furniture/Seating/Thrones.png', WALLS)]],
    },
    tiles: { ...masonry(0, 192, { grey: 0.55, tint: [1.34, 1.24, 1.42] }, [0, 192], { grey: 0.55, tint: [1.02, 0.94, 1.08] }), paving: cut(FLOOR, 0, 128, 64, 64, { tint: [0.8, 0.72, 0.8] }) },
  },
};

// --- build --------------------------------------------------------------------------

/** The land in a stage's colors, and how much bluer than red its water still is. */
async function buildLand(id, { season, soil, water }) {
  const earth = grade(soil), wet = grade(water), stone = grade({ grey: (soil.grey ?? 0) * 0.3, tint: (soil.tint ?? [1, 1, 1]).map((t) => 1 + (t - 1) * 0.4) });
  const gaps = { wet: [], dry: [] };
  const { atlas } = await buildGround(season, (img, block) => {
    const isWet = (r, g, b) => block.startsWith('water') && b > r + WET;
    return regrade(img, (r, g, b) => {
      const pick = isWet(r, g, b) ? wet : block.startsWith('stone') ? stone : earth;
      if (block.startsWith('water')) { const c = pick(r, g, b); gaps[pick === wet ? 'wet' : 'dry'].push((c[2] - c[0]) / 255); }
      return pick;
    });
  });
  const at = (list, share) => list.sort((a, b) => a - b)[Math.floor(list.length * share)];
  const bytes = await atlas.saveWebp(join(OUT, `${id}-ground.webp`), 90);
  const low = at(gaps.wet, 0.03), high = at(gaps.dry, 0.97);
  if (low <= high) console.warn(`  ${id}: water and banks are hard to tell apart (${low.toFixed(3)} / ${high.toFixed(3)})`);
  return { bytes, wet: +((low + high) / 2).toFixed(3) };
}

async function buildScenery(id, { props, tiles = {} }) {
  const items = [];
  for (const [kind, [material, pieces, { frames = 1 } = {}]] of Object.entries(props)) {
    for (const piece of pieces) {
      const leafy = material !== 'stone' && material !== 'pebble';
      items.push({ kind, frames, ...enhance(await piece(), { light: LIT[material], melt: { radius: leafy ? 2 : 3, range: leafy ? 20 : 30 } }) });
    }
  }
  for (const [kind, piece] of Object.entries(tiles)) items.push({ kind, flat: true, ...enhance(await piece(), { tiling: true, melt: { radius: 2, range: 22 } }) });
  const pack = packShelves(items.map((i) => ({ w: i.width + PAD * 2, h: i.height + PAD * 2 })), [1024]);
  const atlas = new Canvas(pack.width, pack.height);
  const table = { props: {}, tiles: {} };
  items.forEach((it, i) => {
    const x = pack.pos[i].x + PAD, y = pack.pos[i].y + PAD;
    atlas.blit(it.data, it.width, 0, 0, it.width, it.height, x, y);
    if (it.flat) table.tiles[it.kind] = [x, y, it.width, it.height];
    else (table.props[it.kind] ||= []).push([x, y, it.width / it.frames, it.height, ...(it.frames > 1 ? [it.frames] : [])]);
  });
  const bytes = await atlas.saveWebp(join(OUT, `${id}-props.webp`));
  return { bytes, size: [pack.width, pack.height], ...table };
}

mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2); // build just these, to try something out
const tables = {};
for (const [id, stage] of Object.entries(STAGES)) {
  if (only.length && !only.includes(id)) continue;
  const land = await buildLand(id, stage), scenery = await buildScenery(id, stage);
  tables[id] = { size: scenery.size, wet: land.wet, props: scenery.props, tiles: scenery.tiles };
  console.log(`${id.padEnd(15)} ground ${(land.bytes / 1024).toFixed(0)} KB, props ${scenery.size.join('x')} ${(scenery.bytes / 1024).toFixed(0)} KB, wet ${land.wet}`);
}
if (!only.length) {
  const list = (o) => Object.entries(o).map(([k, v]) => `      ${k}: ${JSON.stringify(v)},`).join('\n');
  writeFileSync(join(ROOT, 'src', 'data', 'stage-sprites.js'), `// GENERATED by scripts/sprites/build-stages.mjs — do not edit by hand.
//
// What is where in assets/sprites/stages/<id>-props.webp. Rectangles are
// [x, y, width, height] in pixels, with a fifth number for how many frames stand side by
// side. \`tiles\` repeat; \`wet\` is how much bluer than red a stage's water is, 0 to 1.

export const STAGE_SPRITES = {
${Object.entries(tables).map(([id, t]) => `  '${id}': {
    size: ${JSON.stringify(t.size)}, wet: ${t.wet},
    props: {
${list(t.props)}
    },
    tiles: {${Object.keys(t.tiles).length ? `\n${list(t.tiles)}\n    ` : ''}},
  },`).join('\n')}
};
`);
}
