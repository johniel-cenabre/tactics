// Draws the battle effects (slashes, impacts, magic, projectiles) as pixel art.
// These are original to this game: every shape is computed here.
//
//   npm run sprites
//
// Two kinds of cells:
//   glow  red = brightness ramp, alpha = coverage; colored per effect at runtime
//   item  drawn in its own colors (arrow, potion, gem, ...)

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { packShelves, unionBounds, Canvas } from './atlas.mjs';
import { enhance, HD } from './hd.mjs';
import { CANVAS } from './lpc.mjs';
import { thrownBranch } from './creatures.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TAU = Math.PI * 2;
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/** Render fn(x, y) → intensity 0..1 (x, y centered) as an antialiased glow cell. */
function glow(w, h, fn) {
  const c = new Canvas(w * HD, h * HD), S = 2;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      let v = 0;
      for (let j = 0; j < S; j++) {
        for (let i = 0; i < S; i++) v += clamp(fn((x + (i + 0.5) / S) / HD - w / 2, (y + (j + 0.5) / S) / HD - h / 2));
      }
      v /= S * S;
      const p = (y * c.width + x) * 4;
      c.data[p] = c.data[p + 1] = c.data[p + 2] = Math.round(v * 255);
      c.data[p + 3] = Math.round(clamp(v * 1.5) * 255);
    }
  }
  return c;
}

/** Draw a cell from text rows; every character looks up a color. */
function item(rows, palette) {
  const c = new Canvas(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    const hex = palette[ch];
    if (!hex) return;
    const p = (y * c.width + x) * 4;
    for (let i = 0; i < 3; i++) c.data[p + i] = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    c.data[p + 3] = 255;
  }));
  return c;
}

const frames = (n, make) => Array.from({ length: n }, (_, i) => make(i / (n - 1), i));

/** Crescent sweeping clockwise from the upper back to the front. */
const slash = (t) => glow(72, 72, (x, y) => {
  const r = Math.hypot(x, y * 1.25);
  const ang = (Math.atan2(y, x) + TAU + Math.PI * 0.75) % TAU; // 0 at upper left
  const head = 0.25 + t * 1.5 * Math.PI;
  const tail = head - Math.PI * (0.95 - t * 0.35);
  if (ang > head || ang < tail) return 0;
  const along = (ang - tail) / (head - tail);
  const thick = 2 + 17 * Math.sin(Math.PI * clamp(along, 0, 0.98)) * (1 - t * 0.45);
  const edge = 32 - r;
  return edge < 0 || edge > thick ? 0 : (1 - edge / thick) * (0.45 + along * 0.85) * (1 - smooth(0.7, 1, t) * 0.6);
});

const claw = (t) => glow(48, 48, (x, y) => {
  let v = 0;
  for (let k = -1; k <= 1; k++) {
    const u = x * 0.72 + y * 0.7, s = -x * 0.7 + y * 0.72 - k * 9 - u * u * 0.006;
    const from = -22 + smooth(0.45, 1, t) * 34, to = -20 + smooth(0, 0.55, t) * 42;
    if (u < from || u > to) continue;
    const width = 2.8 * Math.sin(Math.PI * clamp((u + 22) / 44));
    v = Math.max(v, 1.1 - Math.abs(s) / Math.max(0.4, width));
  }
  return v;
});

const hit = (t) => glow(56, 56, (x, y) => {
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  let v = (1 - smooth(0, 9 * (1 - t) + 1, r)) * (1 - t) * 1.6;
  for (let k = 0; k < 9; k++) {
    const dir = (k / 9) * TAU + hash(k) * 0.4;
    const off = Math.abs(((a - dir + Math.PI * 3) % TAU) - Math.PI) * r;
    const reach = (14 + hash(k + 20) * 13) * smooth(0, 0.6, t + 0.25);
    const inner = reach * smooth(0.1, 1, t);
    if (r < inner || r > reach) continue;
    v = Math.max(v, 1.15 - off / (2.6 * (1 - (r - inner) / (reach - inner + 0.01)) + 0.4));
  }
  return v;
});

const stab = (t) => glow(72, 28, (x, y) => {
  const tip = -30 + smooth(0, 0.5, t) * 64, tail = -34 + smooth(0.25, 1, t) * 62;
  if (x < tail || x > tip) return 0;
  const u = (x - tail) / (tip - tail + 0.01);
  return 1.2 - Math.abs(y) / (0.5 + 6 * u * (1 - t * 0.6) * (1 - smooth(0.86, 1, u)));
});

const ripple = (t) => glow(64, 64, (x, y) => {
  const r = Math.hypot(x, y), at = 6 + t * 24;
  return (1 - Math.abs(r - at) / (5 * (1 - t) + 1)) * (1.1 - t * 0.7);
});

/** Ground sigil: two rings, a six-pointed star and rune ticks. */
const sigil = () => glow(96, 96, (x, y) => {
  const r = Math.hypot(x, y), a = Math.atan2(y, x);
  const line = (d, w = 1.1) => clamp(1.4 - Math.abs(d) / w);
  let v = Math.max(line(r - 45, 1.4), line(r - 36), line(r - 16, 0.9) * 0.8);
  if (r < 37) {
    for (let k = 0; k < 6; k++) {
      const n = (k / 6) * TAU + Math.PI / 6;
      const d = x * Math.cos(n) + y * Math.sin(n) - 18;
      if (r > 17) v = Math.max(v, line(d, 0.9) * 0.9);
    }
  }
  if (r > 38 && r < 43.5) {
    const slot = ((a + Math.PI) / TAU) * 24;
    const f = slot - Math.floor(slot);
    if (f > 0.25 && f < 0.75 && hash(Math.floor(slot) * 7 + Math.floor(r - 38)) > 0.42) v = 0.85;
  }
  return v * 0.9;
});

const orb = (i) => glow(28, 28, (x, y) => {
  const r = Math.hypot(x, y), a = Math.atan2(y, x) + i * 0.9;
  return 1.35 - r / (7.5 + 1.6 * Math.sin(a * 5)) + (r < 4 ? 0.3 : 0);
});

const twinkle = (t) => glow(18, 18, (x, y) => {
  const s = Math.sin(Math.PI * clamp(t * 0.8 + 0.15));
  const r = Math.hypot(x, y);
  return r > 8.5 * s + 1 ? 0 : 1.25 - (Math.abs(x) * Math.abs(y) * 0.45 + r * 0.1) / (s + 0.1);
});

const plus = () => glow(12, 12, (x, y) =>
  ((Math.abs(x) < 2 && Math.abs(y) < 5) || (Math.abs(y) < 2 && Math.abs(x) < 5) ? 0.75 + (Math.abs(x) < 1 && Math.abs(y) < 4 ? 0.25 : 0) : 0));

const puff = (t) => glow(28, 28, (x, y) => {
  let v = 0;
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU + 0.6, d = 3 + t * 7;
    v = Math.max(v, 1.1 - Math.hypot(x - Math.cos(a) * d, y - Math.sin(a) * d * 0.7) / (5.2 * (1 - t * 0.75)));
  }
  return v * (0.75 - t * 0.35);
});

const pillar = () => glow(40, 112, (x, y) => {
  const h = (y + 56) / 112; // 0 top → 1 ground
  const streak = 0.75 + 0.25 * Math.sin(x * 1.9);
  return (1 - Math.abs(x) / 18) * smooth(0, 0.55, h) * streak * 0.8;
});

const bubble = (t) => glow(14, 14, (x, y) => {
  const r = Math.hypot(x, y), R = 2.5 + t * 3.2;
  return t > 0.9 ? (Math.abs(r - 6) < 0.8 && hash(Math.round(Math.atan2(y, x) * 3)) > 0.5 ? 0.7 : 0)
    : Math.max(1 - Math.abs(r - R) / 1.2, r < R ? 0.35 : 0, Math.hypot(x + R * 0.4, y + R * 0.4) < 1 ? 1 : 0);
});

/** Bouncing marker over the active unit, pointing down. */
const cursor = () => glow(20, 18, (x, y) => {
  const half = (8 - y) * 0.62;
  const d = half - Math.abs(x);
  return y > 8 || y < -8 || d < 0 ? 0 : d < 1.6 || y < -6.4 ? 0.2 : 0.48 + (x < 0 ? 0.24 : 0);
});

/** Ground chevron pointing right: the way a unit will face. */
const chevron = () => glow(30, 34, (x, y) => {
  const d = x + Math.abs(y) * 0.8 - 6;
  return Math.abs(y) > 15 ? 0 : 1.2 - Math.abs(d) / 4.6;
});

const STEEL = { o: '#1d1a2a', d: '#6b7588', s: '#a8b3b8', w: '#f2f6f4', b: '#5a3520', t: '#8a5a34', r: '#b8323a', g: '#d8a531', y: '#ffe9a0' };

const ITEMS = {
  dart: [[
    'ooo...........',
    'orro..oo......',
    'orrrootttssswo',
    'orrrootttsssdo',
    'orro..oo......',
    'ooo...........',
  ]],
  arrow: [[
    'rr....................so....',
    '.rr..................sswo...',
    'rrrttttttttttttttttttswwwwo.',
    'rrrbbbbbbbbbbbbbbbbbbsswwo..',
    '.rr..................sswo...',
    'rr....................so....',
  ]],
  dagger: [[
    '....oo..............',
    '....ogo..oooooooo...',
    'obttogowwwwwwwwwwoo.',
    'obbbogosssssssssswwo',
    '....ogo.oddddddddoo.',
    '....oo...oooooooo...',
  ]],
  spear: [[
    '.............................ooo........',
    '............................osswoo......',
    'ottttttttttttttttttttttttttggwwwwwwoo...',
    'obbbbbbbbbbbbbbbbbbbbbbbbbbgosssssswwwoo',
    '............................osssdoo.....',
    '.............................ooo........',
  ]],
  shuriken: [[
    '......oo......', '.....owwo.....', '.....owwo.....', '....owwso.....', '....owsso.ooo.',
    '.oooowssoowwwo', 'owwwwsoosswwwo', 'owwwssoosswwwo'.slice(0, 14), 'owwwoosswoooo.', '.ooo.osswo....',
    '.....osswo....', '.....owwo.....', '.....owwo.....', '......oo......',
  ]],
  potion: [[
    '.....oooo.....', '.....obbo.....', '....owwwwo....', '.....owwo.....', '.....owwo.....', '....owwwwo....',
    '...owpppwwo...', '..owPpppppwo..', '..owPpppppqo..', '..owppppppqo..', '..owpppppqqo..', '...oqqqqqqo...', '....oooooo....',
  ]],
};
const PALETTE = { ...STEEL, p: '#e35aa8', P: '#ffb3dc', q: '#9c2f74' };

/** Faceted pickup gem, drawn in greys so each powerup can tint it. */
const gem = () => {
  const c = new Canvas(20, 24);
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 20; x++) {
      const dx = Math.abs(x + 0.5 - 10), up = y < 8;
      const half = up ? 4 + y * 0.75 : (24 - y) * 0.62;
      if (dx > half) continue;
      const left = x < 10;
      let v = up ? (dx < 4 ? 1 : left ? 0.92 : 0.66) : left ? 0.84 - dx * 0.02 : 0.52 + (dx < 3 ? 0.14 : 0);
      if (y === 8) v = 1;
      if (dx > half - 1.05 || y === 0 || y === 23) v = 0.16;
      if (left && y > 2 && y < 6 && dx > 3 && dx < 5) v = 1.25;
      const p = (y * 20 + x) * 4;
      c.data[p] = c.data[p + 1] = c.data[p + 2] = Math.round(clamp(v) * 255);
      c.data[p + 3] = 255;
    }
  }
  return c;
};

/** The treant's branch, cut out of its canvas. */
const thrown = () => {
  const px = thrownBranch(), box = unionBounds([px], CANVAS * HD), c = new Canvas(box.w, box.h);
  c.blit(px, CANVAS * HD, box.x, box.y, box.w, box.h, 0, 0);
  return c;
};

const FX = {
  slash: frames(7, slash), claw: frames(6, claw), hit: frames(6, hit), stab: frames(6, stab),
  ripple: frames(6, ripple), sigil: [sigil()], orb: [0, 1, 2, 3].map(orb), twinkle: frames(5, twinkle),
  plus: [plus()], puff: frames(6, puff), pillar: [pillar()], bubble: frames(5, bubble),
  gem: [enhance(gem(), { melt: { radius: 2, range: 18 } })], cursor: [cursor()], chevron: [chevron()],
  ...Object.fromEntries(Object.entries(ITEMS).map(([k, list]) => [k, list.map((rows) => {
    const width = Math.max(...rows.map((r) => r.length));
    return enhance(item(rows.map((r) => r.padEnd(width, '.')), PALETTE), { melt: { radius: 2, range: 26 } });
  })])),
  branch: [thrown()],
};

const PAD = 2 * HD;
const cells = Object.entries(FX).flatMap(([name, list]) => list.map((c) => ({ name, c })));
const pack = packShelves(cells.map(({ c }) => ({ w: c.width + PAD * 2, h: c.height + PAD * 2 })), [512, 1024]);
const atlas = new Canvas(pack.width, pack.height);
const table = {};
cells.forEach(({ name, c }, i) => {
  const p = pack.pos[i];
  atlas.blit(c.data, c.width, 0, 0, c.width, c.height, p.x + PAD, p.y + PAD);
  (table[name] ||= []).push([p.x + PAD, p.y + PAD, c.width, c.height]);
});

mkdirSync(join(ROOT, 'assets', 'sprites'), { recursive: true });
const bytes = await atlas.saveWebp(join(ROOT, 'assets', 'sprites', 'fx.webp'));
console.log(`fx       ${pack.width}x${pack.height}  ${(bytes / 1024).toFixed(1)} KB`);
writeFileSync(join(ROOT, 'src', 'data', 'fx-sprites.js'), `// GENERATED by scripts/sprites/build-fx.mjs — do not edit by hand.

/** Atlas pixels per pixel of the original art scale. */
export const FX_ART_SCALE = ${HD};
export const FX_ATLAS_SIZE = [${pack.width}, ${pack.height}];

/** Effect name → frames as [x, y, width, height] atlas rectangles. */
export const FX_SPRITES = {
${Object.entries(table).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n')}
};
`);
