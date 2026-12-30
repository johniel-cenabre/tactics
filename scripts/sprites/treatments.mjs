// Changes to library layers that the library has no version of: torn wings, a ragged
// hem, a leaf wreath, a spiked ball. A recipe names one with `treat`; it gets
// each frame of the layer after it was enlarged, and may repaint it in place.
//
// Coordinates are source pixels inside the layer's own frame, x = MID being the spine.

import { WORK } from './hd.mjs';

const MID = 32;

/** Visit every painted pixel of a cell: visit(x, y, offset of its color). */
function eachPixel(cell, visit) {
  for (let j = 0; j < cell.h; j++) {
    for (let i = 0; i < cell.w; i++) {
      const p = (j * cell.w + i) * 4;
      if (cell.data[p + 3]) visit(cell.x0 + (i + 0.5) / WORK, cell.y0 + (j + 0.5) / WORK, p);
    }
  }
}

const scale = (data, p, r, g, b) => { data[p] *= r; data[p + 1] *= g; data[p + 2] *= b; };

/** Smooth, repeatable unevenness between 0 and 1 along one axis. */
function ragged(t, seed = 0) {
  const at = (n) => { const s = Math.sin((n + seed) * 127.1) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(t), f = t - i;
  return at(i) + (at(i + 1) - at(i)) * f;
}

// --- torn wings ----------------------------------------------------------------

/** Gaps where feathers are missing: from the edge at (u, y) to (u2, y2), this wide there. u counts from the spine. */
const BROKEN = [[27, 26, 21, 30.5, 1.5], [26, 38, 20, 38.5, 1.2]];
const RAGGED = [[27, 32, 21.5, 35, 1.4], [24, 43.5, 18.5, 42.5, 1.3], [15, 57, 11, 50, 1.5], [21, 16.5, 20.5, 20.5, 1]];
/** The broken wing has lost its long lower feathers from about here down. */
const SNAPPED = 50;

/** How far a point is inside a gap, in pixels; negative outside. */
function insideGap(u, y, [u1, y1, u2, y2, width]) {
  const du = u2 - u1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((u - u1) * du + (y - y1) * dy) / (du * du + dy * dy)));
  return width * (1 - t) ** 0.8 - Math.hypot(u - u1 - du * t, y - y1 - dy * t);
}

function tornWings(cell, { dir }) {
  const side = dir === 'left' || dir === 'right';
  eachPixel(cell, (x, y, p) => {
    // From the side the near wing hangs behind the back and the far one shows in front.
    const broken = dir === 'left' ? x > MID : x < MID;
    const u = Math.abs(x - MID) * (side && !broken ? 2 : 1);
    let depth = Math.max(...(broken ? BROKEN : RAGGED).map((gap) => insideGap(u, y, gap)));
    if (broken) depth = Math.max(depth, y - SNAPPED - ragged(u * 0.9, 3) * 7 + 2);
    if (depth > 0) { cell.data[p + 3] = 0; return; }
    // Singed around every tear, and grimy towards the tips.
    const singed = Math.max(0, 1 + depth / 2.6), grime = Math.max(0, (y - 34) / 34) + ragged(u * 0.7 + y * 0.45, 9) * 0.22;
    const k = (1 - 0.6 * singed) * (1 - 0.5 * Math.min(1, grime));
    scale(cell.data, p, k * 0.98, k * 0.94, k * 0.93);
  });
}

// --- cloth ---------------------------------------------------------------------

/** Rip the lower edge of a skirt into uneven strips. */
function raggedHem(cell) {
  const hem = cell.box.y1 + 1;
  eachPixel(cell, (x, y, p) => {
    const rip = ragged(x * 0.55, 5) * 7.5 + ragged(x * 1.7, 11) * 2.5 - 2.6, above = hem - rip - y;
    if (above < 0) cell.data[p + 3] = 0;
    else if (above < 9) { const k = 0.68 + above * 0.035; scale(cell.data, p, k, k * 0.97, k * 0.94); }
  });
}

// --- a wreath of leaves in place of a headband ---------------------------------

const LEAF = { edge: [38, 62, 22], dark: [70, 112, 38], light: [138, 182, 66], vein: [186, 214, 110] };

function leafWreath(cell, { dir }) {
  const { x0, x1 } = cell.box, rows = new Map();
  eachPixel(cell, (x, y) => { const c = Math.floor(x), r = rows.get(c); rows.set(c, r ? [Math.min(r[0], y), Math.max(r[1], y)] : [y, y]); });
  const leaves = [];
  for (let c = x0, n = 0; c <= x1; c += 2.1, n++) {
    const r = rows.get(Math.floor(c));
    if (r) leaves.push({ x: c + 0.5, y: (r[0] + r[1]) / 2 + (n % 2 ? 0.9 : -0.9), angle: (n % 2 ? 0.75 : -0.75) + (dir === 'right' ? 0 : Math.PI * (c < (x0 + x1) / 2 ? 1 : 0)) });
  }
  const big = grow(cell, 3);
  for (const leaf of leaves) {
    stamp(big, leaf.x, leaf.y, 3.4, (dx, dy) => {
      const along = dx * Math.cos(leaf.angle) + dy * Math.sin(leaf.angle), side = -dx * Math.sin(leaf.angle) + dy * Math.cos(leaf.angle);
      const half = 1.5 * Math.sqrt(Math.max(0, 1 - (along / 3) ** 2)) * (1 - along * 0.12);
      if (Math.abs(along) > 3 || Math.abs(side) > half) return null;
      if (Math.abs(side) > half - 0.42) return LEAF.edge;
      return Math.abs(side) < 0.22 ? LEAF.vein : side < 0 ? LEAF.light : LEAF.dark;
    });
  }
  return big;
}

/** The same cell with room around it. */
function grow(cell, by) {
  const m = by * WORK, w = cell.w + m * 2, h = cell.h + m * 2, data = new Uint8Array(w * h * 4);
  for (let j = 0; j < cell.h; j++) data.set(cell.data.subarray(j * cell.w * 4, (j + 1) * cell.w * 4), ((j + m) * w + m) * 4);
  return { ...cell, data, w, h, x0: cell.x0 - by, y0: cell.y0 - by };
}

/** Paint a small shape around (x, y): color(dx, dy) in source pixels, or null. */
function stamp(cell, x, y, reach, color) {
  const at = (v, o) => Math.round((v - o) * WORK);
  for (let j = Math.max(0, at(y - reach, cell.y0)); j < Math.min(cell.h, at(y + reach, cell.y0)); j++) {
    for (let i = Math.max(0, at(x - reach, cell.x0)); i < Math.min(cell.w, at(x + reach, cell.x0)); i++) {
      const c = color(cell.x0 + (i + 0.5) / WORK - x, cell.y0 + (j + 0.5) / WORK - y);
      if (c) cell.data.set([...c, 255], (j * cell.w + i) * 4);
    }
  }
}

// --- the library's flail with a bigger, spiked ball -------------------------------

const STEEL = { edge: [22, 20, 26], dark: [58, 56, 68], mid: [104, 104, 120], light: [176, 178, 194], shine: [240, 242, 250] };
const BALL = 4.7, SPIKES = 9, SPIKE = 3;

/** The ball is known by its dark studs, each with gray all around it; a swing's trail has none. */
function spikedFlail(cell) {
  const { data, w, h } = cell;
  const tone = (x, y) => {
    const i = Math.floor((x - cell.x0) * WORK), j = Math.floor((y - cell.y0) * WORK), p = (j * w + i) * 4;
    if (i < 0 || j < 0 || i >= w || j >= h || data[p + 3] < 128) return null;
    const [r, g, b] = data.subarray(p, p + 3);
    return Math.max(r, g, b) < 46 ? 'dark' : b >= r && r > 52 ? 'gray' : null;
  };
  const studs = [];
  eachPixel(cell, (x, y) => {
    if (tone(x, y) !== 'dark') return;
    let gray = 0;
    for (let k = 0; k < 8; k++) if (tone(x + Math.cos(k * Math.PI / 4) * 1.5, y + Math.sin(k * Math.PI / 4) * 1.5) === 'gray') gray++;
    if (gray > 5) studs.push([x, y]);
  });
  const ball = densest(studs, 3.4);
  if (!ball || ball.n < 10) return null; // the ball is not in this layer
  const big = grow(cell, 6);
  stamp(big, ball.x, ball.y, BALL + SPIKE + 1, (dx, dy) => spikedBall(dx, dy, 0.3));
  return big;
}

/** Center of the thickest cluster of points within radius r. */
function densest(points, r) {
  let best = null;
  for (const [x, y] of points) {
    let n = 0, sx = 0, sy = 0;
    for (const [px, py] of points) if ((px - x) ** 2 + (py - y) ** 2 < r * r) { n++; sx += px; sy += py; }
    if (!best || n > best.n) best = { n, x: sx / n, y: sy / n };
  }
  return best;
}

function spikedBall(dx, dy, turn) {
  const r = Math.hypot(dx, dy), step = (Math.PI * 2) / SPIKES;
  const a = (((Math.atan2(dy, dx) - turn) % step) + step * 1.5) % step - step / 2; // angle from the nearest spike
  if (r > BALL - 0.4) {
    const half = 1.75 * (1 - (r - BALL + 0.4) / SPIKE), s = Math.abs(Math.sin(a) * r);
    if (s < half) return s > half - 0.45 ? STEEL.edge : a < 0 ? STEEL.shine : STEEL.light;
  }
  if (r > BALL) return null;
  if (r > BALL - 0.6) return STEEL.edge;
  // Spikes pointing at the viewer show as bright studs.
  for (const [x, y] of [[-1.6, -1.4], [1.9, -0.6], [0, 2.3], [-2.9, 1.6]]) {
    const d = Math.hypot(dx - x, dy - y);
    if (d < 0.95) return dx - x + dy - y < 0 ? STEEL.shine : STEEL.mid;
    if (d < 1.3) return STEEL.edge;
  }
  const lit = (-dx * 0.6 - dy * 0.8) / BALL;
  return lit > 0.55 ? STEEL.light : lit > 0.05 ? STEEL.mid : STEEL.dark;
}

// --- a face with an attitude ----------------------------------------------------

/** One corner of the mouth goes up. */
function smirk(cell, { dir }) {
  if (dir === 'up') return null;
  const { x0, x1, y1 } = cell.box, front = dir === 'down', turn = dir === 'left' ? -1 : 1;
  const big = grow(cell, 6), x = front ? (x0 + x1 + 1) / 2 : turn > 0 ? x1 - 1.4 : x0 + 2.4;
  stamp(big, x, y1 + 3.6, 4, (dx, dy) => {
    const t = dx * turn, bend = front ? -0.05 * (t + 1.6) ** 2 : -0.1 * (t - 1.4) ** 2;
    if (t < (front ? -1.7 : -1.9) || t > (front ? 2.9 : 1.2)) return null;
    return Math.abs(dy - bend) < 0.36 ? [96, 38, 34] : null;
  });
  return big;
}

export const TREATMENTS = { smirk, tornWings, raggedHem, leafWreath, spikedFlail };
