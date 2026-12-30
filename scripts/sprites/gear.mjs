// Weapons the LPC library does not have. They are described as shapes and posed
// frame by frame on the library's body animations, then painted straight at working
// resolution so long edges stay perfectly clean.

import { WORK } from './hd.mjs';

const RAD = Math.PI / 180;
const DIRS = ['up', 'left', 'down', 'right'];

// --- shapes: color at (along, side) in source pixels, or null outside ---------
// `along` runs from the grip towards the tip, `side` across.

const BAMBOO = { edge: [70, 44, 26], body: [196, 154, 84], light: [236, 206, 136], ring: [128, 74, 36] };

function blowgun(along, side, length) {
  if (along < 0 || along > length || Math.abs(side) > 1.9) return null;
  if (Math.abs(side) > 1.3 || along > length - 0.7) return BAMBOO.edge;
  if (along < 2 || Math.abs((along % 8) - 6) < 0.7) return BAMBOO.ring;
  return side < -0.2 ? BAMBOO.light : BAMBOO.body;
}

const IRON = { edge: [24, 22, 30], dark: [48, 46, 56], face: [66, 64, 76], bevel: [150, 150, 162], rune: [232, 92, 44], bronze: [168, 112, 52], shine: [226, 178, 98], wrap: [94, 58, 40], cord: [58, 34, 26] };

/** Broad two-handed greatsword: long wrapped grip, winged bronze guard, ember runes. */
function greatsword(along, side) {
  const s = Math.abs(side);
  if (along < -9) return Math.hypot(along + 10.5, side) < 2.3 ? (side < 0 ? IRON.shine : IRON.bronze) : null; // pommel
  if (along < 6) return s > 1.5 ? null : ((along + side * 0.8 + 20) % 3 < 1 ? IRON.cord : IRON.wrap);
  const wing = 6 + Math.max(0, s - 2) * 0.35; // guard sweeps forward at its ends
  if (along < wing + 2.6 && along >= wing - 0.2 && s < 8.5) return s > 7.2 || along > wing + 1.9 ? IRON.shine : IRON.bronze;
  const tip = 52, half = along > tip - 9 ? 5.4 * (tip - along) / 9 : along < 14 ? 4.4 + (along - 8) * 0.17 : 5.4;
  if (along < 8 || along > tip || s > half) return null;
  if (s > half - 0.7) return IRON.edge;
  if (s > half - 1.9) return IRON.bevel;
  const mark = (along - 14) % 6; // short glowing strokes down the middle
  if (along > 14 && along < 40 && s < 1.1 && mark < 3.4 && (mark < 1.1 || side > 0 || mark > 2.6)) return IRON.rune;
  return side < 0 ? IRON.face : IRON.dark;
}

const GOLD = { edge: [92, 54, 20], deep: [170, 108, 34], face: [226, 170, 62], light: [250, 216, 118], shine: [255, 244, 196], gem: [196, 40, 58], glint: [255, 170, 160] };

/** Tall ornate cross carried by its stem and swung like a warhammer. */
function goldenCross(along, side) {
  const s = Math.abs(side), beam = along - 29; // distance from the crossing
  const b = Math.abs(beam);
  // Arms flare towards their ends and finish in rounded points.
  const stem = along >= -10 && along <= 45 ? 2.5 + (along > 39 ? (along - 39) * 0.42 : 0) - (along > 43.5 ? (along - 43.5) * 2.4 : 0) : -1;
  const arms = s <= 15.5 ? 2.7 + (s > 9.5 ? (s - 9.5) * 0.42 : 0) - (s > 14 ? (s - 14) * 2.6 : 0) : -1;
  const inStem = s <= stem, inArms = b <= arms;
  const halo = Math.hypot(beam, side);
  const ring = Math.abs(halo - 8) < 1.1; // ring behind the crossing
  if (halo < 2.6) return halo < 1 && beam > 0 ? GOLD.glint : GOLD.gem;
  if (halo < 3.5) return GOLD.edge;
  if (!inStem && !inArms) return ring ? (Math.abs(halo - 8) > 0.75 ? GOLD.edge : side < 0 ? GOLD.light : GOLD.deep) : null;
  const depth = Math.max(inStem ? stem - s : -1, inArms ? arms - b : -1);
  if (depth < 0.65) return GOLD.edge;
  if (along < 8 && Math.abs((along + 20) % 4 - 2) < 0.5) return GOLD.deep; // grip rings
  const lit = inArms && !inStem ? beam * 0.5 : -side;
  if (Math.abs(lit) < 0.45 && depth > 1.4) return GOLD.shine;
  return lit > 0 ? GOLD.light : depth < 1.2 ? GOLD.deep : GOLD.face;
}

const AXE = { ...IRON, bark: [92, 62, 36], barkLight: [142, 100, 60], barkEdge: [40, 26, 18], vine: [98, 146, 52], vineLight: [160, 198, 88], steel: [128, 138, 142], steelDark: [78, 88, 94], honed: [226, 236, 236] };

/** A woodsman's great axe: gnarled haft with a vine around it, one broad bearded blade. */
export function woodAxe(along, side) {
  const knot = Math.sin(along * 0.42) * 0.35 + Math.sin(along * 0.17 + 1) * 0.3, s = Math.abs(side - knot);
  const at = along - 35; // blade: from the haft towards one side
  if (Math.abs(at) < 11.5 && side < 1.6) {
    const out = -side, reach = 12.5 - (at * at) * 0.016; // curved cutting edge
    const neck = 3.1 + Math.max(0, out - 2.5) ** 1.35 * 0.36, beard = at < 0 ? 1.12 : 1;
    if (out > 1 && out < reach && Math.abs(at) < Math.min(11, neck * beard)) {
      const rim = Math.min(reach - out, neck * beard - Math.abs(at));
      if (rim < 0.55) return AXE.edge;
      if (reach - out < 2.6) return AXE.honed;
      return Math.hypot(at, out - 6) < 1.5 ? AXE.vine : at > 0 ? AXE.steel : AXE.steelDark;
    }
    if (Math.abs(at) < 3.4 && out > -2.6 && out <= 1.6) return Math.abs(at) > 2.8 || out < -2 ? AXE.edge : at > 0 ? AXE.steel : AXE.steelDark; // socket
  }
  if (along < -12 || along > 42 || s > 1.75) return null;
  if (s > 1.2) return AXE.barkEdge;
  const twist = Math.sin(along * 0.62) * 1.5;
  if (along > 8 && along < 30 && Math.abs(side - knot - twist) < 0.62) return side < knot ? AXE.vineLight : AXE.vine;
  return side < knot ? AXE.barkLight : AXE.bark;
}

const WOOD = { edge: [44, 28, 22], body: [122, 78, 48], light: [164, 112, 72], bind: [150, 40, 44] };

/** Throwing spear, held at its balance point. */
function javelin(along, side) {
  const s = Math.abs(side);
  if (along < -20 || along > 27) return null;
  if (along > 17) { // leaf-shaped head
    const half = along < 20 ? 1.4 + (along - 17) * 0.45 : 2.8 * (27 - along) / 7;
    if (s > half) return null;
    return s > half - 0.6 ? IRON.edge : side < 0 ? [226, 232, 238] : [142, 150, 166];
  }
  if (s > 1.35) return null;
  if (s > 0.95) return WOOD.edge;
  if (along > 14 || Math.abs(along) < 3) return WOOD.bind;
  return side < 0 ? WOOD.light : WOOD.body;
}

const SPIRIT = { rim: [58, 150, 214], outer: [104, 206, 246], inner: [186, 240, 255], core: [255, 255, 255] };

/** Wisp of spirit fire: a round heart, a curling tail and a smaller tongue beside it. */
function spiritFlame(along, side, length) {
  const tongue = (offset, reach, width, curl) => {
    if (along < -width || along > reach) return -1;
    const rise = Math.max(0, along) / reach;
    const c = side - offset * (0.4 + rise) - Math.sin(rise * 4.6 + length) * curl * rise;
    const half = along < 0 ? Math.sqrt(width * width - along * along) : width * (1 - rise) ** 0.95;
    return 1 - Math.max(Math.abs(c) / half, rise * 1.1, -along / width);
  };
  const heat = Math.max(tongue(-0.6, length, 4.6, 3.4), tongue(2.2, length * 0.58, 3.4, -1.6) * 0.8);
  if (heat < 0) return null;
  return heat > 0.56 ? SPIRIT.core : heat > 0.32 ? SPIRIT.inner : heat > 0.12 ? SPIRIT.outer : SPIRIT.rim;
}

// --- poses ---------------------------------------------------------------------
// [x, y, angle] per frame in the 64px body cell: grip point and direction of the tip
// (0 = right, 90 = down). An optional 4th value foreshortens the length.

const flip = (poses) => poses.map(([x, y, a, ...rest]) => [63 - x, y, 180 - a, ...rest]);
const hold = (n, pose) => Array.from({ length: n }, () => pose);

const TUBE_AIM = [
  [33, 50, -20], [34, 51, -17], [36, 50, -25], [36, 44, -9], [36, 37, -4],
  [36, 34.5, -1], [36, 34.5, -5], [36, 34.5, -1], [36, 34.5, 0], [36, 34.5, 0],
  [36, 37, -4], [36, 42, -12], [35, 46, -18],
];
const TUBE_DOWN = [
  [30, 39, 128], [30, 39, 128], [31, 37, 128], [31, 36, 118], [31, 36, 98],
  ...hold(5, [31, 36, 93]), [31, 36, 98], [31, 38, 122], [30, 39, 128],
];
const TUBE_UP = [...hold(4, [40, 47, -72]), ...hold(7, [33, 27, -88]), ...hold(2, [40, 47, -72])];

/** Javelin drawn back beside the ear; from frame 9 on it has left the hand. */
const THROW = [[33, 47, -62], [32, 45, -52], [31, 42, -40], [29, 37, -28], [27, 32, -17], [26, 29, -9], [24, 28, -6], [23, 28, -5], [25, 29, -7]];
const THROW_DOWN = [[25, 47, -100], [24, 45, -110, 0.9], [23, 42, -130, 0.8], [22, 37, -160, 0.6], [21, 33, 150, 0.5], ...hold(4, [21, 31, 112, 0.6])];
const THROW_UP = [[40, 46, -80], [41, 44, -82], [42, 40, -85], [43, 35, -88, 0.9], [43, 31, -92, 0.75], ...hold(4, [43, 29, -95, 0.65])];

/** Spirit fire bobs beside the caster, gathers between the hands and is let go. */
const WISP = (x) => Array.from({ length: 9 }, (_, i) => [x, 31 + Math.sin(i * 0.7) * 1.2, -90 + Math.sin(i * 1.4) * 9]);
const WISP_DOWN = [[49, 30, -90], [47, 30, -84], [41, 25, -90], [34, 15, -92], [32, 12, -90]];
const WISP_SIDE = [[45, 30, -100], [46, 29, -104], [47, 28, -110], [48, 30, -118], [50, 33, -130]];

/** Rests on the shoulder, winds back overhead, then comes down with full weight. */
const CHOP = [[37, 44, -136], [39, 45, -140], [38, 41, -158], [38, 38, -118], [45, 41, -38], [47, 45, 22], [46, 46, 27], [40, 44, -70]];
const CHOP_DOWN = [[29, 45, -122], [29, 44, -112], [30, 40, -98], [31, 37, -88], [31, 43, 70, 0.8], [31, 46, 92], [31, 46, 94], [31, 43, -96, 0.9]];
const CHOP_UP = [[35, 45, -58], [35, 44, -66], [34, 40, -84], [33, 37, -92], [33, 34, -92, 0.85], [33, 32, -90, 0.7], [33, 32, -90, 0.7], [34, 40, -78]];
const DROP = [[37, 45, -128], [42, 47, -62], [44, 52, -20], [42, 57, 4], [42, 58, 6], [42, 58, 6]];

const SHOULDERED = {
  up: hold(9, CHOP_UP[0]), down: hold(9, CHOP_DOWN[0]), right: hold(9, CHOP[0]), left: flip(hold(9, CHOP[0])),
};

/** Two-handed weapons share their choreography; the head rides behind the shoulders. */
const TWO_HANDED = {
  poses: {
    walk: SHOULDERED,
    thrust: { up: CHOP_UP, down: CHOP_DOWN, right: CHOP, left: flip(CHOP) },
    hurt: { up: DROP, down: DROP, left: DROP, right: DROP },
  },
  behind: (anim, dir, frame) => (dir === 'up' ? anim === 'thrust' && frame > 2 && frame < 7 : anim === 'walk' || (anim === 'thrust' && (frame < 3 || frame === 7))),
  splitAt: 6, // the grip up to here stays in front, in the fists
};

/**
 * Custom gear by recipe name. `behind(dir, frame)` tells when the blade passes behind
 * the body; hands and hilt always stay in front.
 */
export const CUSTOM_GEAR = {
  blowgun: {
    paint: blowgun, length: 26, gloss: 0.15,
    poses: { shoot: { up: TUBE_UP, down: TUBE_DOWN, right: TUBE_AIM, left: flip(TUBE_AIM) } },
    lengthOf: (dir, frame) => (dir === 'down' && frame > 3 && frame < 11 ? 15 : dir === 'up' && frame > 3 && frame < 11 ? 19 : 26),
    behind: (anim, dir) => dir === 'up',
  },
  javelin: {
    paint: javelin, length: 28, gloss: 0.25,
    poses: { shoot: { up: THROW_UP, down: THROW_DOWN, right: THROW, left: flip(THROW) } },
    behind: () => false,
  },
  spiritFlame: {
    paint: spiritFlame, length: 15, gloss: 0, floats: true, // not held, so it stays while casting
    poses: {
      walk: { up: WISP(14), down: WISP(49), right: WISP(45), left: flip(WISP(45)) },
      spellcast: { up: flip(WISP_DOWN), down: WISP_DOWN, right: WISP_SIDE, left: flip(WISP_SIDE) },
    },
    lengthOf: (dir, frame) => 13.5 + (frame % 3) * 1.4,
    behind: (anim, dir) => dir === 'up',
  },
  greatsword: { ...TWO_HANDED, paint: greatsword, length: 52, gloss: 0.7 },
  goldenCross: { ...TWO_HANDED, paint: goldenCross, length: 46, gloss: 0.8 },
  woodAxe: { ...TWO_HANDED, paint: woodAxe, length: 44, gloss: 0.45, edge: { up: 1, left: 1, down: -1, right: -1 } }, // it swings edge first
};

/** Layers of a custom weapon for one frame: painted cell, depth and what it covers. */
export function gearLayers(name, anim, dirIndex, frame) {
  const gear = CUSTOM_GEAR[name], dir = DIRS[dirIndex];
  const pose = gear.poses[anim]?.[dir]?.[frame];
  if (!pose) return [];
  const length = gear.lengthOf?.(dir, frame) ?? gear.length;
  const back = gear.behind(anim, dir, frame);
  const layer = (z, from, to) => ({ z, part: 'gear', gloss: gear.gloss, cell: paintGear(gear, dir, pose, length, from, to) });
  return back && gear.splitAt ? [layer(4, gear.splitAt, 99), layer(145, -99, gear.splitAt)] : [layer(back ? 8 : 145, -99, 99)];
}

function paintGear(gear, dir, [gx, gy, angle, squeeze = 1], length, from, to) {
  const { paint } = gear, edge = gear.edge?.[dir];
  const reach = length + 14, x0 = Math.floor(gx - reach), y0 = Math.floor(gy - reach);
  const n = Math.ceil(reach * 2 + 1) * WORK;
  const data = new Uint8Array(n * n * 4);
  const cos = Math.cos(angle * RAD), sin = Math.sin(angle * RAD);
  // Keep the lit side of a shape facing up whichever way it points, unless it has an edge.
  const up = edge || (cos >= 0 ? 1 : -1);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x0 + (x + 0.5) / WORK - gx, py = y0 + (y + 0.5) / WORK - gy;
      const along = (px * cos + py * sin) / squeeze;
      if (along < from || along >= to) continue;
      const c = paint(along, (-px * sin + py * cos) * up, length);
      if (c) data.set([...c, 255], (y * n + x) * 4);
    }
  }
  return { data, w: n, h: n, x0, y0 };
}

// --- the carried blowgun reuses the library's spear, hands and all --------------

const FRAME = 64;

/** Rebuild a carried spear as a bamboo tube: drop the metal tip, thicken, repaint. */
export function spearToTube(img) {
  const { data, w, h } = img;
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) solid[i] = data[i * 4 + 3] > 128 ? 1 : 0;
  for (let i = 0; i < w * h; i++) {
    const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
    const metal = a > 128 && Math.max(r, g, b) > 95 && Math.max(r, g, b) - Math.min(r, g, b) < 34;
    if (metal) forNeighbours(i, w, h, 2, (j) => { solid[j] = 0; });
  }
  data.fill(0);
  for (let top = 0; top < h; top += FRAME) {
    for (let left = 0; left < w; left += FRAME) paintTubeCell(img, solid, left, top);
  }
}

function forNeighbours(i, w, h, r, visit) {
  const x = i % w, y = (i / w) | 0, cx = (x / FRAME) | 0, cy = (y / FRAME) | 0;
  for (let ny = Math.max(cy * FRAME, y - r); ny <= Math.min(cy * FRAME + FRAME - 1, y + r); ny++) {
    for (let nx = Math.max(cx * FRAME, x - r); nx <= Math.min(cx * FRAME + FRAME - 1, x + r); nx++) visit(ny * w + nx);
  }
}

function paintTubeCell(img, solid, left, top) {
  const pts = [];
  for (let y = top; y < top + FRAME; y++) {
    for (let x = left; x < left + FRAME; x++) if (solid[y * img.w + x]) pts.push([x, y]);
  }
  if (pts.length < 8) return;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length, my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let xx = 0, xy = 0, yy = 0;
  for (const [x, y] of pts) { xx += (x - mx) ** 2; xy += (x - mx) * (y - my); yy += (y - my) ** 2; }
  const angle = 0.5 * Math.atan2(2 * xy, xx - yy), dx = Math.cos(angle), dy = Math.sin(angle);
  for (const [x, y] of pts) {
    forNeighbours(y * img.w + x, img.w, img.h, 1, (j) => {
      const px = (j % img.w) - mx, py = ((j / img.w) | 0) - my;
      const c = blowgun(px * dx + py * dy + 40, -px * dy + py * dx, 99);
      if (c) img.data.set([...c, 255], j * 4);
    });
  }
}
