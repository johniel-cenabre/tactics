// Paints the story map: the road through ten stages, each at the place it is named
// after. The ground uses the same painter as the battlefields.
//
//   npm run sprites
//
// Output: assets/sprites/story-map.webp. The road and the stops come from
// src/data/story-map.js.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { enhance, HD } from './hd.mjs';
import { Art, Painting } from './painting.mjs';
import { region, sheet } from './terrain-sources.mjs';
import { curve, MAP_TILES, roadTo, STOPS } from '../../src/data/story-map.js';
import { HERO_SPRITES } from '../../src/data/hero-sprites.js';
import { PROPS } from '../../src/data/terrain-sprites.js';
import { paintGround, patchNoise, TILE_PX, tileHash } from '../../src/render/terrain/ground-painter.js';
import { TileType } from '../../src/world/tile-types.js';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'sprites');
const FINAL_WIDTH = 2048;
const { w: W, h: H } = MAP_TILES;
const T = TILE_PX; // finished pixels per tile

const load = async (path) => {
  const { data, info } = await sharp(readFileSync(path)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
};
const cut = (img, [x, y, w, h]) => region({ data: img.data, w: img.width }, x, y, w, h);
const finish = (art, light = null) => enhance(art, { light, melt: { radius: 2, range: 22 } });

// --- the lay of the land -----------------------------------------------------

const ROAD = roadTo(STOPS.length - 1);
const LAKE = { x: 8.8, y: 10.8, rx: 5.6, ry: 2.9 };
const RIVERS = [
  { width: 1.05, path: curve([[9.5, 13], [6.4, 15.8], [8.6, 18.6], [10.6, 21], [10.2, 24], [11, 28]]) },
  { width: 1.35, path: curve([[41.8, -1], [44, 3.5], [43.2, 7.4], [39.6, 10], [38, 13], [37.8, 16.5], [40, 19.6], [40.6, 23], [39.6, 28]]) },
];
/** The walk along the river, from the first stop up towards the lake. */
const RIVERSIDE = curve([[5.5, 22.8], [7.4, 20.6], [5.4, 18.2], [4.2, 15.6], [6.6, 14.6], [9, 14.6]]);
const PONDS = [
  [14, 19.5, 2.1, 1.3], [18.8, 19.8, 2.4, 1.3], [16.5, 17.9, 1.7, 1], [20.6, 21.7, 1.3, 1], [13.1, 21.6, 1.3, 0.8], // the marsh
  [47, 12.2, 1.6, 1.2], [41, 12, 1.2, 0.8], [47.2, 18.2, 1.4, 1.1], [42.8, 18.6, 0.9, 0.7],                          // flooded lowlands
];

const near = (points, x, y, r) => points.some(([px, py]) => Math.hypot(px - x, py - y) < r);
const onRoad = (x, y, r = 0.72) => near(ROAD, x, y, r);
const inEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const isWater = (x, y) => inEllipse(x, y, LAKE.x, LAKE.y, LAKE.rx, LAKE.ry)
  || RIVERS.some((r) => near(r.path, x, y, r.width)) || PONDS.some((p) => inEllipse(x, y, ...p));

/** The envoy travels a proper highway; everyone else walks on earth. */
const isPaved = (x, y) => onRoad(x, y, 1.3) && x > 26 && x < 36.6 && y > 12 && y < 17;

function material(_, tx, ty) {
  const x = tx + 0.5, y = ty + 0.5;
  if (isWater(x, y)) return 'water';
  if (isPaved(x, y)) return 'stoneGold';
  const isEarth = (i, j) => onRoad(x + i, y + j) || near(RIVERSIDE, x + i, y + j, 0.62)
    || inEllipse(x + i, y + j, 37, 6, 7.5, 1.9) || inEllipse(x + i, y + j, 21.5, 13.8, 5.4, 1.4); // trampled at the gates
  // Slivers of grass between two stretches of earth look torn: close them.
  if (isEarth(0, 0) || (isEarth(0, -1) && isEarth(0, 1)) || (isEarth(-1, 0) && isEarth(1, 0))) return 'dirt';
  return 'grass';
}

/** Just enough of a 2D canvas for the ground painter; it needs no grid or shade here. */
class TileCanvas {
  getContext() {
    const canvas = this;
    this.data = Buffer.alloc(this.width * this.height * 4);
    return {
      fillRect() {},
      drawImage(img, sx, sy, w, h, dx, dy) {
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const s = ((sy + y) * img.width + sx + x) * 4, a = img.data[s + 3] / 255;
            const px = dx + x, py = dy + y;
            if (!a || px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue;
            const d = (py * canvas.width + px) * 4;
            for (let c = 0; c < 3; c++) canvas.data[d + c] = canvas.data[d + c] * (1 - a) + img.data[s + c] * a;
            canvas.data[d + 3] = 255;
          }
        }
      },
    };
  }
}

async function paintLand() {
  globalThis.document = { createElement: () => new TileCanvas() };
  const rows = (value) => Array.from({ length: H }, () => new Array(W).fill(value));
  const world = { w: W, h: H, type: rows(TileType.GRASS), path: rows(true), height: rows(0) };
  const ground = paintGround(world, await load(join(OUT, 'terrain.webp')), material);
  const land = new Painting(W * T, H * T);
  ground.data.copy(land.data, 0, 0, land.data.length);
  return land;
}

/** Climates: each colors the ground, and the plants standing on it. */
const CLIMATES = [
  { at: [16.5, 20.6, 6.6, 4.6], color: [0.74, 0.86, 0.62], grey: 0.12 },   // sour marsh green
  { at: [27, 19.6, 6.4, 5.4], color: [0.62, 0.52, 0.48], grey: 0.8 },      // ash
  { at: [32, 13.4, 5.6, 4], color: [1.1, 1.03, 0.84], grey: 0.05 },       // late autumn along the highway
  { at: [20, 3.6, 7.4, 5.4], color: [0.66, 0.68, 1.06], grey: 0.4 },       // dusk around the vigil
  { at: [38, 3.4, 10.5, 7], color: [0.55, 0.48, 0.6], grey: 0.72 },        // the throne's dead land
];

function climateAt(x, y) {
  let color = [1, 1, 1], grey = 0;
  for (const c of CLIMATES) {
    const r = Math.hypot((x - c.at[0]) / c.at[2], (y - c.at[1]) / c.at[3]) + (patchNoise(x, y, 1.6, 5) - 0.5) * 0.35;
    const k = Math.min(1, Math.max(0, (1 - r) * 2.6));
    color = color.map((v, i) => v + (c.color[i] - v) * k);
    grey += (c.grey - grey) * k;
  }
  return { color, grey };
}

function applyClimate(land) {
  const step = 8; // finished pixels per sample: the change is gradual
  for (let by = 0; by < land.height; by += step) {
    for (let bx = 0; bx < land.width; bx += step) {
      const { color, grey } = climateAt((bx + step / 2) / T, (by + step / 2) / T);
      for (let y = by; y < by + step; y++) {
        for (let x = bx; x < bx + step; x++) {
          const d = (y * land.width + x) * 4, l = 0.3 * land.data[d] + 0.59 * land.data[d + 1] + 0.11 * land.data[d + 2];
          for (let c = 0; c < 3; c++) land.data[d + c] = Math.min(255, (land.data[d + c] * (1 - grey) + l * grey) * color[c]);
        }
      }
    }
  }
}

// --- buildings, in art pixels ---------------------------------------------------

const STONE = { pale: [0, 0], brown: [96, 0], blue: [0, 96], black: [0, 192] };
const DARK = [16, 14, 30];

function masonry(kit, stone) {
  const [sx, sy] = STONE[stone];
  return (art, x, y, w, h, light, tint) => art.tile(kit.stone, [sx, sy + 14, 96, 64], x, y, w, h, light, tint);
}

/** Wall with battlements; (x, base) is its lower left corner. */
function wall(art, lay, x, base, w, h, tint) {
  lay(art, x, base - h, w, h, (u, v) => 1.12 - v * 0.42, tint);
  for (let i = 0; i + 8 <= w; i += 14) lay(art, x + i + 1, base - h - 8, 9, 9, () => 1.22, tint);
  art.rect(x, base - h + 1, w, 2, [255, 255, 255, 46]);
  art.rect(x, base - h + 4, w, 2, [...DARK, 120]);
}

/** Round tower, optionally with a pointed roof and a banner. */
function tower(art, lay, x, base, w, h, { roof = null, flag = null, tint, slits = 1 } = {}) {
  const round = (u, v) => (1.24 - 2.1 * (u - 0.32) ** 2) * (1.06 - v * 0.3);
  lay(art, x, base - h, w, h, round, tint);
  lay(art, x - 3, base - h - 6, w + 6, 10, round, tint);
  art.rect(x - 3, base - h + 4, w + 6, 2, [...DARK, 150]);
  for (let i = 0; i < slits; i++) art.rect(x + (w >> 1) - 2, base - h + 16 + i * 26, 4, 11, [...DARK, 235]);
  const top = base - h - 6;
  if (!roof) {
    for (let i = 0; i + 7 <= w + 6; i += 12) lay(art, x - 3 + i, top - 8, 8, 9, (u) => round((i + u * 8) / (w + 6), 0) * 1.08, tint);
  } else {
    const rh = Math.round(w * 1.15), half = w / 2 + 6;
    for (let j = 0; j < rh; j++) {
      const span = Math.round(half * (j + 1) / rh), cx = x + w / 2;
      for (let i = -span; i < span; i++) {
        const u = (i + span) / (2 * span || 1), k = (1.25 - 1.0 * u) * ((j % 6) === 5 ? 0.72 : 1);
        art.dot(Math.round(cx + i), top - rh + j + 2, roof.map((c) => Math.min(255, c * k)));
      }
    }
    if (flag) banner(art, x + (w >> 1), top - rh + 3, flag);
  }
  if (flag && !roof) banner(art, x + (w >> 1), top - 2, flag);
}

/** Pole with a pennant blowing to the right. */
function banner(art, x, y, color, size = 14) {
  art.rect(x - 1, y - size - 8, 2, size + 9, [92, 66, 44]);
  for (let i = 0; i < size + 4; i++) {
    const sag = Math.round(Math.sin(i / 3.2) * 1.6), h = Math.round(size * 0.72 * (1 - i / (size + 9)));
    for (let j = 0; j < h; j++) art.dot(x + 1 + i, y - size - 7 + sag + j, color.map((c) => Math.min(255, c * (j < 2 ? 1.3 : 1.05 - (i % 7) * 0.05))));
  }
}

/** Long cloth hanging down a wall. */
function drape(art, x, y, w, h, color) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (j > h - 7 && Math.abs(i - (w - 1) / 2) < j - (h - 7)) continue; // swallowtail
      art.dot(x + i, y + j, color.map((c) => Math.min(255, c * (1.12 - 0.35 * (i / w)) * (j < 3 ? 1.3 : 1))));
    }
  }
}

function tent(cloth, w = 62, h = 46) {
  const art = new Art(w + 8, h + 16), cx = (w >> 1) + 4, top = 12;
  for (let j = 0; j < h; j++) {
    const span = Math.round((w / 2) * (0.1 + 0.9 * (j / (h - 1)) ** 0.85));
    for (let i = -span; i < span; i++) {
      const u = (i + span) / (2 * span), stripe = Math.floor((i / span) * 4 + 8) % 2;
      const k = (1.16 - 0.55 * u) * (stripe ? 0.86 : 1);
      art.dot(cx + i, top + j, cloth.map((c) => Math.min(255, c * k)));
    }
    const door = Math.round(Math.max(0, j - h * 0.35) * 0.24);
    art.rect(cx - door, top + j, door * 2, 1, [42, 30, 40]);
  }
  art.rect(cx - 1, 2, 2, 12, [92, 66, 44]);
  drape(art, cx + 1, 3, 12, 7, [200, 60, 60]);
  art.outline();
  return art;
}

// --- landmarks: [image, x, y (tiles, bottom center), stamp options] ----------------

async function buildKit() {
  const S = 'Structure/', wood = await sheet(`${S}Bridges/Wood Bridge A - Rails.png`);
  return {
    stone: await sheet(`${S}Walls/Jagged Stone Walls.png`),
    doors: await sheet(`${S}Doors/64x64px Arched Doors/Arched Double Doors A.png`),
    pillars: await sheet(`${S}Pillars/Stone Pillar A.png`),
    rope: await sheet(`${S}Bridges/Rope Bridge A - Rails.png`),
    fence: await sheet(`${S}Fences/Plain Fence A.png`),
    throne: await sheet('Objects/Furniture/Seating/Thrones.png'),
    lamp: await sheet('Objects/Furniture/Lighting, Outdoors.png'),
    fire: await sheet('Objects/Small Items/Fire, Camp.png'),
    bones: await sheet('Objects/Small Items/Skeletons A.png'),
    slab: await sheet('Objects/Furniture/Stone Slab.png'),
    autumn: await sheet('Terrain/trees_autumn.png'),
    winter: await sheet('Terrain/trees_winter.png'),
    plants: await sheet('Terrain/plants_summer.png'),
    wood,
    props: await load(join(OUT, 'props.webp')),
  };
}

/** One frame of a hero from the game, standing or mid-stride. */
async function hero(classKey, facing, frame = 0) {
  const { anims } = HERO_SPRITES[classKey];
  const cell = anims.walk[{ up: 0, down: 2, right: 3, left: 3 }[facing]];
  return cut(await load(join(OUT, 'heroes', `${classKey}.webp`)), [cell.at[frame * 2], cell.at[frame * 2 + 1], cell.w, cell.h]);
}

async function buildLandmarks(kit) {
  const out = [];
  const add = (img, x, y, options = {}) => out.push({ img, x, y, ...options });
  const piece = (src, box, tint) => { const a = new Art(box[2], box[3]); a.put(src, box, 0, 0, { tint }); return a; };

  // River Walk: a footbridge over the stream, and a fence along the bank.
  add(finish(piece(kit.wood, [128, 112, 96, 64])), 10.45, 24.1, { flat: true, sortY: 22.4 });
  for (const [x, y] of [[3, 21.6], [2.6, 18.2], [6.2, 16.9]]) add(finish(piece(kit.fence, [0, 96, 76, 32])), x, y);
  add(await hero('monk', 'up', 3), 6.6, 19.6, { scale: 0.9 });

  // Ashen Woods: only charred trunks are left.
  const charred = finish(piece(kit.autumn, [0, 272, 96, 126], [0.46, 0.4, 0.44]));
  const twisted = finish(piece(kit.winter, [240, 14, 80, 106], [0.5, 0.42, 0.44]));
  for (const [x, y, s, t] of [[23.4, 19.6, 1, 0], [25, 18.4, 0.92, 1], [26.7, 19.9, 1.06, 0], [28.5, 18.5, 0.95, 0], [30.2, 19.8, 1.02, 1], [24.4, 21, 0.86, 0],
    [29.6, 21.4, 0.9, 0], [31.6, 21.2, 0.94, 0], [22.4, 21.6, 0.9, 1], [27.8, 21, 0.78, 1], [31.4, 18.2, 0.84, 0], [22.6, 18, 0.8, 0]]) {
    add(t ? twisted : charred, x, y, { scale: s, flip: x % 2 > 1 });
  }

  // Broken Bridge: what still hangs of it, and planks in the water.
  const half = (flip) => {
    const a = new Art(56, 96);
    a.put(kit.rope, [64, 0, 50, 96], 0, 0);
    for (let i = 0; i < 3; i++) a.rect(44 + i * 4, 40 + i * 9, 7, 3, [120, 78, 48]); // snapped slats dangling
    return finish(a);
  };
  add(half(), 38.9, 23.9, { sortY: 21 });
  add(half(), 42.2, 23.9, { flip: true, sortY: 21 });
  const plank = finish(piece(kit.wood, [0, 112, 30, 8]));
  for (const [x, y, a] of [[40.4, 24.6, 0.9], [40.9, 25.5, 0.75], [39.9, 26.2, 0.7]]) add(plank, x, y, { alpha: a, flat: true, sortY: 0 });

  // The Long March: a camp by the road and a column on the move.
  for (const [cloth, x, y] of [[[222, 206, 170], 41.2, 11.2], [[196, 92, 78], 44.2, 10.7], [[222, 206, 170], 46.4, 14.6]]) add(finish(tent(cloth)), x, y);
  add(finish(piece(kit.fire, [32, 28, 32, 36])), 43.1, 12.3, { glow: [255, 150, 60] });
  const march = ['knight', 'lancer', 'ranger', 'barbarian', 'samurai', 'paladin'];
  for (let i = 0; i < march.length; i++) {
    const [x, y] = [[44.9, 17.3], [45.3, 18.3], [45, 19.4], [44.5, 20.5], [43.7, 21.4], [45.9, 19.9]][i];
    add(await hero(march[i], 'up', 1 + (i * 3) % 7), x, y, { scale: 0.9 });
  }
  const standard = new Art(30, 62);
  banner(standard, 6, 60, [60, 100, 210], 34);
  standard.rect(5, 18, 2, 42, [92, 66, 44]);
  standard.outline();
  for (const [x, y] of [[46.4, 17.4], [44.1, 19.9]]) add(finish(standard), x, y);

  // Envoy's Road: lamps along the paving and the envoy under escort.
  for (const x of [28.4, 30.6, 33.2, 35.6]) add(finish(piece(kit.lamp, [0, 0, 32, 96])), x, 13.9, { glow: [255, 196, 96], glowUp: 2.35 });
  for (const [k, x, y, f] of [['knight', 34.9, 15, 2], ['oracle', 34, 14.9, 0], ['paladin', 33.1, 15.1, 5]]) add(await hero(k, 'left', f), x, y, { flip: true, scale: 0.92 });

  // Warlord's Gate: the fortress wall across the pass.
  {
    const a = new Art(400, 190), lay = masonry(kit, 'brown'), base = 186, tint = [1.02, 0.84, 0.8], red = [178, 40, 44];
    wall(a, lay, 26, base, 348, 74, tint);
    for (const x of [60, 300]) drape(a, x, base - 66, 18, 48, red);
    for (const x of [12, 346]) tower(a, lay, x, base, 42, 104, { tint, slits: 2, flag: red });
    for (const x of [128, 232]) tower(a, lay, x, base, 44, 122, { tint, roof: [120, 44, 46], slits: 2, flag: red });
    wall(a, lay, 172, base, 60, 96, tint);
    a.put(kit.doors, [0, 96 + 28, 64, 68], 170, base - 68);
    a.rect(170, base - 2, 64, 2, [...DARK, 160]);
    a.outline();
    add(finish(a), 21.5, 13.6, { shadow: 6 });
  }

  // Sunken Keep: the lake has it up to the battlements.
  {
    const a = new Art(230, 190), lay = masonry(kit, 'blue'), base = 184, tint = [0.92, 1.04, 1.08], slate = [70, 86, 128];
    wall(a, lay, 30, base, 168, 62, tint);
    tower(a, lay, 84, base, 56, 118, { tint, roof: slate, slits: 2 });
    tower(a, lay, 22, base, 34, 82, { tint });
    tower(a, lay, 172, base, 36, 70, { tint, roof: slate });
    for (const [x, y, w, h] of [[140, 96, 22, 14], [30, 88, 12, 10]]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i + j < w * 0.8) a.data[((y + j) * a.width + x + i) * 4 + 3] = 0; // breaches
    for (let i = 0; i < 26; i++) { // moss creeping up from the waterline
      const x = 24 + Math.floor(tileHash(i, 1) * 180), h = 6 + Math.floor(tileHash(i, 2) * 26);
      for (let j = 0; j < h; j++) if (a.data[((base - 30 - j) * a.width + x) * 4 + 3]) a.rect(x, base - 30 - j, 2, 1, [58, 104, 66, 150]);
    }
    a.outline();
    const keep = finish(a);
    // Under water it only shimmers through.
    add(keep, 8.8, 12.9, { fade: (v) => (v < 0.79 ? 1 : v < 0.8 ? 0.7 : Math.max(0, 0.34 - (v - 0.8) * 1.7)), waterline: 0.79, sortY: 11.7 });
  }

  // Final Vigil: old stones around the rite.
  {
    const column = finish(piece(kit.pillars, [96, 0, 32, 96], [0.86, 0.88, 1.12]));
    const stump = finish(piece(kit.pillars, [96, 58, 32, 38], [0.86, 0.88, 1.12]));
    for (const [x, y, whole] of [[16.6, 4.3, 1], [18.1, 3.2, 1], [20, 2.75, 1], [21.9, 3.2, 1], [23.4, 4.3, 1], [17, 5.5, 0], [23, 5.5, 0]]) add(whole ? column : stump, x, y, { shadow: 0.6, scale: 0.86 });
    const slab = finish(piece(kit.slab, [70, 0, 54, 34], [0.9, 0.92, 1.15]));
    add(slab, 20, 4.8, { glow: [150, 120, 255], glowUp: 1, glowSize: 5 });
    add(await hero('oracle', 'down'), 20, 4.45, { sortY: 4.85, glow: [190, 160, 255], glowUp: 1.4 });
    for (const [x, y] of [[18.2, 4.9], [21.8, 4.9]]) add(finish(piece(kit.fire, [32, 28, 32, 36], [0.75, 0.7, 1.7])), x, y, { glow: [130, 130, 255], scale: 0.9 });
  }

  // The Iron Throne: a black citadel with the seat of the king before its doors.
  {
    const a = new Art(440, 250), lay = masonry(kit, 'black'), base = 244, tint = [1.12, 1, 1.18], roof = [66, 34, 62], red = [196, 32, 48];
    tower(a, lay, 196, base - 34, 48, 150, { tint, roof, slits: 3, flag: red });
    for (const x of [120, 272]) tower(a, lay, x, base - 18, 46, 130, { tint, roof, slits: 3 });
    wall(a, lay, 40, base, 360, 76, tint);
    for (const x of [24, 368]) tower(a, lay, x, base, 46, 112, { tint, roof, slits: 2, flag: red });
    for (const x of [86, 154, 268, 336]) drape(a, x, base - 66, 18, 50, red);
    a.put(kit.doors, [0, 96 + 28, 64, 68], 188, base - 68, { tint: [0.62, 0.5, 0.62] });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) a.rect(220 + s * (60 + i * 22) - 2, base - 36, 4, 8, [255, 176, 72, tileHash(i, s + 3) > 0.45 ? 255 : 0]); // lit windows
    a.outline([8, 6, 18]);
    add(finish(a), 37, 5.6, { shadow: 6, scale: 0.7 });
    const seat = new Art(60, 84);
    for (const [i, w] of [[0, 56], [1, 46]]) lay(seat, 30 - w / 2, 74 - i * 9, w, 10, (u, v) => 1.7 - v * 0.9, tint);
    seat.rect(23, 64, 14, 20, [150, 26, 40]); // carpet down the steps
    seat.put(kit.throne, [64, 0, 32, 64], 14, 4);
    for (let i = 14; i < 46; i++) { // the wood becomes iron, the cushion stays red
      for (let j = 4; j < 68; j++) {
        const d = (j * seat.width + i) * 4, [r, g, blue] = seat.data.subarray(d, d + 3);
        if (r < 128) [0.92, 1, 1.22].forEach((k, c) => { seat.data[d + c] = Math.min(255, (12 + (r + g + blue) * 0.95) * k); });
      }
    }
    seat.outline([8, 6, 18]);
    add(finish(seat), 40.9, 8.1, { shadow: 0.6, glow: [120, 130, 200], glowUp: 1.6 });
    for (const x of [35.5, 38.5]) add(finish(piece(kit.fire, [64, 28, 32, 36])), x, 6.1, { glow: [255, 110, 60], scale: 0.9 });
    for (const [x, y] of [[33.4, 6.9], [42.6, 6.6]]) add(finish(piece(kit.bones, [0, 30, 60, 34], [0.86, 0.8, 0.84])), x, y, { scale: 0.7 });
  }
  return out;
}

// --- woods, rocks and undergrowth --------------------------------------------------

/** Places that must stay readable: buildings, stops and their labels. */
const CLEAR = [
  [21.5, 11.6, 7, 3.4], [37, 3.4, 8.4, 4.6], [20, 3.6, 4.6, 3], [27, 19.8, 5.6, 2.6], [43.8, 11.4, 4.6, 3], [32, 14, 5, 2.2],
  [16.8, 19.9, 4.6, 2.2], [44.8, 19, 3, 4], [46, 13.6, 2, 1.8], [40.5, 22.8, 3.4, 2.2], [4.6, 18.6, 3.6, 5], [34.8, 16.4, 3, 1.8], [9, 11, 6, 3.4],
  // Trees are tall: keep them well below a label too.
  [40.9, 9.4, 1.8, 2.4],
  ...STOPS.map(({ at: [x, y] }) => [x, y + 1.6, 3, 2.7]),
];
const isOpen = (x, y) => !isWater(x, y) && !onRoad(x, y, 1.15) && !CLEAR.some((c) => inEllipse(x, y, ...c));

function buildWoods(kit) {
  const prop = (kind, i) => cut(kit.props, PROPS[kind][i % PROPS[kind].length]);
  const tree = (src, y) => finish(region(src, 129, y, 94, 93), { volume: 60, inkless: 1, saturation: 0.92 });
  const gold = [16, 144, 272].map((y) => tree(kit.autumn, y));
  const dead = finish(region(kit.winter, 240, 14, 80, 106, [0.62, 0.52, 0.6]));
  const reed = (x, y, w, h) => finish(region(kit.plants, x, y, w, h));
  const reeds = [reed(352, 0, 32, 64), reed(384, 0, 32, 64), reed(416, 0, 32, 64), reed(256, 64, 32, 56), reed(288, 64, 32, 56)];
  const lilies = [reed(384, 64, 32, 24), reed(416, 64, 32, 24), reed(384, 124, 32, 28), reed(448, 64, 32, 28)];
  const out = [];
  const add = (img, x, y, options = {}) => out.push({ img, x, y, natural: true, shadow: 0.5, ...options });

  // Mountains wall off the north-west and stand between the vigil and the throne.
  const peaks = [[1.2, 5.6, 2.3], [3.6, 4.2, 2.7], [6.4, 4.8, 2.4], [9.2, 3.8, 2.8], [12, 4.6, 2.2], [0.6, 8.6, 1.9], [13.6, 2.6, 2], [2.4, 7.4, 1.7], [27.2, 3.4, 2.3], [25.4, 2.2, 1.9],
    [46.8, 3.6, 2.4], [47.4, 7.2, 1.9], [29, 1.9, 2]];
  for (const [x, y, s] of peaks) add(prop('boulder', Math.floor(x)), x, y, { scale: s, shadow: 1.2, tint: x > 24 ? [0.72, 0.66, 0.78] : [0.92, 0.95, 1.06] });

  for (let gy = 0; gy < H * 1.5; gy++) {
    for (let gx = 0; gx < W * 1.5; gx++) {
      const r = (salt) => tileHash(gx, gy, salt);
      const x = (gx + 0.15 + r(1) * 0.8) / 1.5, y = (gy + 0.3 + r(2) * 0.8) / 1.5;
      if (!isOpen(x, y)) continue;
      const edge = Math.min(x, W - x, (H - y) * 1.1, y + 2) < 2.2;
      const wood = patchNoise(x, y, 4.2, 9) + (edge ? 0.25 : 0);
      const scale = 0.68 + r(3) * 0.22, flip = r(4) > 0.5;
      const dusk = y < 9.5, throne = x > 28.5 && y < 10.5, marsh = inEllipse(x, y, 16.5, 20.4, 7, 5), ash = inEllipse(x, y, 27, 20, 6.8, 5.4), fall = inEllipse(x, y, 32, 13, 6.6, 4.6);
      if (ash) { if (r(5) > 0.8) add(prop('rock', Math.floor(r(6) * 5)), x, y, { scale: 0.5, tint: [0.6, 0.56, 0.6] }); continue; }
      if (wood > 0.56 && r(5) > 0.26) {
        if (throne) add(r(6) > 0.55 ? dead : prop('pine', gx), x, y, { scale: scale * 0.92, flip, tint: r(6) > 0.55 ? [1, 1, 1] : [0.62, 0.56, 0.78] });
        else if (fall) add(gold[Math.floor(r(6) * 3)], x, y, { scale, flip });
        else if (dusk) add(prop('pine', gx), x, y, { scale, flip });
        else if (marsh) add(prop('darkOak', gx), x, y, { scale: scale * 0.9, flip, tint: [0.84, 0.94, 0.78] });
        else add(prop(r(6) > 0.7 ? 'pine' : r(6) > 0.36 ? 'oak' : 'darkOak', gx), x, y, { scale, flip });
      } else if (r(7) > 0.8) {
        if (throne) add(prop('rock', gx), x, y, { scale: 0.6, flip, tint: [0.68, 0.62, 0.74] });
        else add(prop(r(8) > 0.82 ? 'rock' : 'bush', Math.floor(r(9) * 10)), x, y, { scale: 0.62, flip });
      }
    }
  }

  // The marsh: reeds around the pools, lily pads on them.
  for (let i = 0; i < 90; i++) {
    const x = 11.6 + tileHash(i, 70) * 10, y = 17.4 + tileHash(i, 71) * 5.6;
    const pool = PONDS.slice(0, 5).some((p) => inEllipse(x, y, p[0], p[1], p[2] * 0.72, p[3] * 0.6));
    if (pool) add(lilies[i % 4], x, y, { scale: 0.75, shadow: 0, flat: true });
    else if (!isWater(x, y) && !onRoad(x, y, 1) && !inEllipse(x, y, 16.5, 24.2, 3, 1.7)) add(i % 5 ? reeds[i % 5] : prop('mushroom', i), x, y, { scale: 0.8, shadow: 0.2 });
  }
  return out;
}

// --- put it together ---------------------------------------------------------------

function layer(land, items) {
  const order = (i) => i.sortY ?? (i.flat ? 0 : i.y);
  for (const i of items.sort((a, b) => order(a) - order(b))) {
    const x = i.x * T, y = i.y * T;
    if (i.shadow) land.shadow(x + 0.12 * T, y - 0.08 * T, i.img.width * (i.scale ?? 1) * 0.52, Math.min(1.1, 0.34 + i.shadow * 0.1) * T, 0.42);
    let { tint } = i;
    if (i.natural) { const c = climateAt(i.x, i.y); tint = c.color.map((v, k) => (0.5 + 0.5 * v) * (tint?.[k] ?? 1)); }
    land.stamp(i.img, x, y, { ...i, tint });
    if (i.waterline) { // foam where the walls meet the lake
      const top = y - i.img.height, line = top + i.img.height * i.waterline;
      land.area(x, line, i.img.width * 0.5, 9, (c, t, px, py) => (Math.abs(py - line - Math.sin(px * 0.09) * 2) < 2.2 ? c.map((v) => v * 0.45 + 130) : c));
    }
    if (i.glow) land.glow(x, y - (i.glowUp ?? 0.5) * T, (i.glowSize ?? 2.6) * T, i.glow, 0.5);
  }
}

/** Smoke over the burnt woods, mist over the marsh, embers, and a soft dark border. */
function weather(land) {
  const puff = (x, y, rx, ry, color, strength) => land.area(x * T, y * T, rx * T, ry * T, (c, t) => c.map((v, i) => v + (color[i] - v) * strength * Math.min(1, t * 1.6)));
  for (const [x, y, s] of [[24.6, 16.8, 1], [25.3, 15.8, 1.3], [26.2, 14.9, 1.5], [30, 16.9, 0.9], [30.6, 15.9, 1.1]]) puff(x, y, s * 1.3, s * 0.8, [62, 56, 66], 0.42);
  for (const [x, y, s] of [[14, 18.4, 2.4], [18.6, 21, 2.6], [20, 18.4, 1.8]]) puff(x, y, s, s * 0.34, [214, 226, 206], 0.3);
  for (let i = 0; i < 46; i++) {
    const x = (22 + tileHash(i, 80) * 10) * T, y = (17 + tileHash(i, 81) * 5) * T;
    land.glow(x, y, 9, [255, 120, 30], 0.9);
    land.area(x, y, 2.6, 2.6, () => [255, 206, 120]);
  }
  for (let y = 0; y < land.height; y++) {
    for (let x = 0; x < land.width; x++) {
      const e = Math.min(x, y, land.width - x, land.height - y) / (1.5 * T);
      if (e >= 1) continue;
      const d = (y * land.width + x) * 4, k = 0.62 + 0.38 * e;
      for (let c = 0; c < 3; c++) land.data[d + c] *= k;
    }
  }
}

const land = await paintLand();
applyClimate(land);
const kit = await buildKit();
layer(land, [...buildWoods(kit), ...await buildLandmarks(kit)]);
weather(land);
const info = await sharp(land.data, { raw: { width: land.width, height: land.height, channels: 4 } })
  .removeAlpha().resize(FINAL_WIDTH, null, { kernel: 'lanczos3' })
  .webp({ quality: 80, effort: 6, smartSubsample: true })
  .toFile(join(OUT, 'story-map.webp'));
console.log(`story map ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
