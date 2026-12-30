// Turns the layered 64px pixel art into higher-resolution, smoothly shaded sprites.
//
// Everything happens at build time, so the game pays nothing for it at runtime:
//   1. each layer is enlarged 4x with xBR, which redraws curves instead of blocks
//   2. head and body are placed separately to turn chibi into adult proportions
//   3. color bands are melted into gradients without blurring real edges
//   4. volume, light, metal highlights and soft occlusion are painted on
//   5. the result is averaged down to the final size for clean, antialiased edges

import { createRequire } from 'node:module';

globalThis.window ??= globalThis; // the library's bundle expects a browser global
const { xbr4x } = createRequire(import.meta.url)('xbr-js/dist/xBRjs.umd.js');

export const WORK = 4;   // working resolution, times the source art
export const HD = 2;     // final resolution, times the source art

/** Adult proportions: a smaller head, a slightly longer torso and much longer legs. */
const HEAD_SCALE = 0.79;
const TORSO_STRETCH = 1.07;
const LEG_STRETCH = 1.36;
const HIP = 17;          // source pixels from the feet to the hip
const HAND = 23;         // ... and to the hands: weapons move with them, undistorted
const NECK_OVERLAP = 1.4; // sink the smaller head into the collar

const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

// --- 1. enlarge -----------------------------------------------------------

function xbr(cell, w, h) {
  return new Uint8Array(xbr4x(cell, w, h, { blendColors: true, scaleAlpha: true }).buffer);
}

/** Iron out the stair-steps left in long straight shafts and blades. */
function straighten(data, w, h) {
  const n = w * h, plane = [0, 1, 2, 3].map(() => new Float32Array(n));
  for (let i = 0; i < n; i++) {
    const a = data[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) plane[c][i] = data[i * 4 + c] * a;
    plane[3][i] = a;
  }
  // The outline needs a wide filter, the metal's highlights only a narrow one.
  const edge = blur(plane[3], w, h, 2);
  const [r, g, b, a] = plane.map((p) => blur(p, w, h, 1));
  for (let i = 0; i < n; i++) {
    const near = a[i];
    if (near < 0.02) { data[i * 4 + 3] = 0; continue; }
    data[i * 4] = r[i] / near; data[i * 4 + 1] = g[i] / near; data[i * 4 + 2] = b[i] / near;
    data[i * 4 + 3] = clamp((edge[i] - 0.46) * 3.2 + 0.5) * 255;
  }
}

/** One frame of a layer sheet, enlarged, as premultiplied floats; null when empty. */
export function enlargeCell(img, size, col, row, { straight = false } = {}) {
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  const at = (x, y) => ((row * size + y) * img.w + col * size + x) * 4;
  if ((col + 1) * size > img.w || (row + 1) * size > img.h) return null;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (img.data[at(x, y) + 3] < 8) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  x0 -= 2; y0 -= 2; // xBR looks two pixels around
  const w = x1 - x0 + 3, h = y1 - y0 + 3;
  const cell = new Uint32Array(w * h);
  const bytes = new Uint8Array(cell.buffer);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x0 + x, sy = y0 + y;
      if (sx < 0 || sy < 0 || sx >= size || sy >= size) continue;
      const s = at(sx, sy), d = (y * w + x) * 4;
      for (let c = 0; c < 4; c++) bytes[d + c] = img.data[s + c];
    }
  }
  const big = xbr(cell, w, h);
  if (straight) straighten(big, w * WORK, h * WORK);
  return { data: big, w: w * WORK, h: h * WORK, x0, y0, box: { x0: x0 + 2, y0: y0 + 2, x1, y1 } };
}

// --- 2. place layers --------------------------------------------------------

/**
 * Painter for one frame. `size` is the source canvas (feet anchored at feet.x/y),
 * the head pivot is where chin meets neck. `upright` fades the longer legs out while
 * a figure collapses, because lying down there are no legs below the hip line.
 */
export class FramePainter {
  constructor(size, feet, pivot, upright = 1) {
    this.leg = 1 + (LEG_STRETCH - 1) * upright;
    this.size = size;
    this.feet = feet;
    this.pivot = pivot;
    this.w = this.h = size * WORK;
    this.rgba = new Float32Array(this.w * this.h * 4); // premultiplied
    this.gloss = new Float32Array(this.w * this.h);
    this.box = { x0: this.w, y0: this.h, x1: 0, y1: 0 };
  }

  /** Height of a body row in the adult figure: legs and torso stretch differently. */
  rise(y) {
    const up = this.feet.y - y;
    if (up <= 0) return y;
    return this.feet.y - (up < HIP ? up * this.leg : HIP * this.leg + (up - HIP) * TORSO_STRETCH);
  }

  /** Which source row ends up at height y: the inverse of rise(). */
  sink(y) {
    const up = this.feet.y - y, hip = HIP * this.leg;
    if (up <= 0) return y;
    return this.feet.y - (up < hip ? up / this.leg : HIP + (up - hip) / TORSO_STRETCH);
  }

  /** Mapping of a part into the figure and back, per axis, in source pixels. */
  mapping(part) {
    const { feet, pivot } = this;
    if (part === 'head' && pivot) return rigid(pivot.x, pivot.y, pivot.x, this.rise(pivot.y) + NECK_OVERLAP, HEAD_SCALE);
    if (part === 'gear') {
      const lift = this.rise(feet.y - HAND) - (feet.y - HAND);
      return rigid(0, 0, 0, lift, 1);
    }
    const same = (v) => v;
    return { toX: same, toY: (y) => this.rise(y), fromX: same, fromY: (y) => this.sink(y) };
  }

  /** Composite an enlarged cell whose top-left source pixel sits at (ox, oy). */
  draw(cell, ox, oy, { part = 'body', gloss = 0 } = {}) {
    const left = ox + cell.x0, top = oy + cell.y0;
    const m = this.mapping(part);
    const x0 = Math.max(0, Math.floor(m.toX(left) * WORK)), x1 = Math.min(this.w, Math.ceil(m.toX(left + cell.w / WORK) * WORK));
    const y0 = Math.max(0, Math.floor(m.toY(top) * WORK)), y1 = Math.min(this.h, Math.ceil(m.toY(top + cell.h / WORK) * WORK));
    const { data, w, h } = cell, out = this.rgba;
    for (let y = y0; y < y1; y++) {
      const v = (m.fromY((y + 0.5) / WORK) - top) * WORK - 0.5, vy = Math.floor(v), fy = v - vy;
      for (let x = x0; x < x1; x++) {
        const u = (m.fromX((x + 0.5) / WORK) - left) * WORK - 0.5, ux = Math.floor(u), fx = u - ux;
        let r = 0, g = 0, b = 0, a = 0;
        for (let j = 0; j < 2; j++) {
          const qy = vy + j;
          if (qy < 0 || qy >= h) continue;
          for (let i = 0; i < 2; i++) {
            const qx = ux + i;
            if (qx < 0 || qx >= w) continue;
            const p = (qy * w + qx) * 4;
            const k = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * (data[p + 3] / 255);
            r += data[p] * k; g += data[p + 1] * k; b += data[p + 2] * k; a += k;
          }
        }
        if (a < 0.004) continue;
        const d = (y * this.w + x) * 4, keep = 1 - a;
        out[d] = out[d] * keep + r; out[d + 1] = out[d + 1] * keep + g;
        out[d + 2] = out[d + 2] * keep + b; out[d + 3] = out[d + 3] * keep + a;
        const px = y * this.w + x;
        this.gloss[px] = this.gloss[px] * keep + gloss * a;
      }
    }
    const k = this.box;
    k.x0 = Math.min(k.x0, x0); k.y0 = Math.min(k.y0, y0); k.x1 = Math.max(k.x1, x1); k.y1 = Math.max(k.y1, y1);
  }

  /** Shade the painted frame and return it at final size: RGBA, size*HD square. */
  finish() {
    const pad = 12;
    const bx = Math.max(0, this.box.x0 - pad), by = Math.max(0, this.box.y0 - pad);
    const w = Math.min(this.w, this.box.x1 + pad) - bx, h = Math.min(this.h, this.box.y1 + pad) - by;
    const crop = cropPlane(this.rgba, this.w, 4, bx, by, w, h);
    const gloss = cropPlane(this.gloss, this.w, 1, bx, by, w, h);
    const smooth = meltBands(crop, w, h);
    shade(smooth, gloss, w, h, (this.feet.y * WORK - by));
    return this._reduce(smooth, bx, by, w, h);
  }

  _reduce(src, bx, by, w, h) {
    return reduce(src, bx, by, w, h, this.size * HD, this.size * HD);
  }
}

/** Average a premultiplied working image, placed at (bx, by), down to final size. */
export function reduce(src, bx, by, w, h, outW, outH) {
  const f = WORK / HD;
  const out = new Uint8ClampedArray(outW * outH * 4);
  for (let y = Math.max(0, Math.floor(by / f)); y < Math.min(outH, Math.ceil((by + h) / f)); y++) {
    for (let x = Math.max(0, Math.floor(bx / f)); x < Math.min(outW, Math.ceil((bx + w) / f)); x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let j = 0; j < f; j++) {
        for (let i = 0; i < f; i++) {
          const sx = x * f + i - bx, sy = y * f + j - by;
          if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
          const p = (sy * w + sx) * 4;
          r += src[p]; g += src[p + 1]; b += src[p + 2]; a += src[p + 3];
        }
      }
      if (a < 0.02) continue;
      const d = (y * outW + x) * 4;
      out[d] = r / a; out[d + 1] = g / a; out[d + 2] = b / a; out[d + 3] = (a / (f * f)) * 255;
    }
  }
  return out;
}

/**
 * The same treatment for a standalone picture (scenery, items, ground tiles).
 * `tiling` repeats the border outwards so tiles still join up; `light` turns on the
 * volume and lighting pass.
 * @returns {{ data: Uint8ClampedArray, width: number, height: number }}
 */
export function enhance({ data, width, height }, { melt = {}, light = null, tiling = false, gloss = 0.04 } = {}) {
  const pad = 3, w = width + pad * 2, h = height + pad * 2;
  const cell = new Uint32Array(w * h);
  const src = new Uint32Array(Uint8Array.from(data).buffer);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = tiling ? clamp(x - pad, 0, width - 1) : x - pad;
      const sy = tiling ? clamp(y - pad, 0, height - 1) : y - pad;
      if (sx < 0 || sy < 0 || sx >= width || sy >= height) continue;
      cell[y * w + x] = src[sy * width + sx];
    }
  }
  const big = xbr(cell, w, h), W = w * WORK, H = h * WORK;
  let px = new Float32Array(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = big[i * 4 + 3] / 255;
    for (let c = 0; c < 3; c++) px[i * 4 + c] = big[i * 4 + c] * a;
    px[i * 4 + 3] = a;
  }
  px = meltBands(px, W, H, melt.radius, melt.range);
  if (light) shade(px, new Float32Array(W * H).fill(gloss), W, H, (height + pad) * WORK, light);
  const out = reduce(px, -pad * WORK, -pad * WORK, W, H, width * HD, height * HD);
  return { data: Buffer.from(out.buffer), width: width * HD, height: height * HD };
}

/** Uniform scale around a point that also moves. */
function rigid(fromX, fromY, toX, toY, scale) {
  return {
    toX: (x) => toX + (x - fromX) * scale, toY: (y) => toY + (y - fromY) * scale,
    fromX: (x) => fromX + (x - toX) / scale, fromY: (y) => fromY + (y - toY) / scale,
  };
}

function cropPlane(src, srcW, ch, bx, by, w, h) {
  const out = new Float32Array(w * h * ch);
  for (let y = 0; y < h; y++) {
    const s = ((by + y) * srcW + bx) * ch;
    out.set(src.subarray(s, s + w * ch), y * w * ch);
  }
  return out;
}

// --- 3. smooth shading ------------------------------------------------------

/**
 * Edge-preserving blur: neighbouring shades of one material flow into a gradient,
 * while different materials and drawn lines stay separate.
 */
function meltBands(src, w, h, radius = 3, range = 30) {
  let from = src;
  const inv = 1 / (2 * range * range);
  const weight = Array.from({ length: radius + 1 }, (_, i) => Math.exp(-(i * i) / (2 * (radius * 0.6) ** 2)));
  // Two separable passes: visually equal to the full kernel at a fraction of the work.
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 0], [0, 1]]) {
    const out = new Float32Array(from.length);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = (y * w + x) * 4;
        const a = from[p + 3];
        if (a < 0.004) continue;
        const r0 = from[p] / a, g0 = from[p + 1] / a, b0 = from[p + 2] / a;
        let r = 0, g = 0, b = 0, n = 0;
        for (let k = -radius; k <= radius; k++) {
          const qx = x + dx * k, qy = y + dy * k;
          if (qx < 0 || qy < 0 || qx >= w || qy >= h) continue;
          const q = (qy * w + qx) * 4, qa = from[q + 3];
          if (qa < 0.5) continue;
          const dr = from[q] / qa - r0, dg = from[q + 1] / qa - g0, db = from[q + 2] / qa - b0;
          const t = weight[k < 0 ? -k : k] * Math.exp(-(dr * dr + dg * dg + db * db) * inv);
          r += (r0 + dr) * t; g += (g0 + dg) * t; b += (b0 + db) * t; n += t;
        }
        if (n) { out[p] = (r / n) * a; out[p + 1] = (g / n) * a; out[p + 2] = (b / n) * a; }
        else { out[p] = from[p]; out[p + 1] = from[p + 1]; out[p + 2] = from[p + 2]; }
        out[p + 3] = a;
      }
    }
    from = out;
  }
  return from;
}

// --- 4. light ---------------------------------------------------------------

function blur(src, w, h, r) {
  let from = src;
  for (const [step, len, lines, jump] of [[1, w, h, w], [w, h, w, 1], [1, w, h, w], [w, h, w, 1]]) {
    const out = new Float32Array(from.length);
    for (let l = 0; l < lines; l++) {
      const base = l * jump;
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += from[base + clamp(i, 0, len - 1) * step];
      for (let i = 0; i < len; i++) {
        out[base + i * step] = sum / (2 * r + 1);
        sum += from[base + Math.min(len - 1, i + r + 1) * step] - from[base + Math.max(0, i - r) * step];
      }
    }
    from = out;
  }
  return from;
}

/** Distance to the silhouette edge (chamfer), capped. */
function insideDistance(alpha, w, h, cap) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = alpha[i] > 0.5 ? cap : 0;
  const relax = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!d[i]) continue;
    relax(i, i - 1, 1); relax(i, i - w, 1); relax(i, i - w - 1, 1.41); relax(i, i - w + 1, 1.41);
  }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    relax(i, i + 1, 1); relax(i, i + w, 1); relax(i, i + w + 1, 1.41); relax(i, i + w - 1, 1.41);
  }
  return d;
}

export const LIGHT = [-0.46, -0.66, 0.6]; // from the upper left, towards the viewer

/**
 * Paint light onto an image in place. `feetY` fades the bottom into shade, `volume`
 * is how far (in working pixels) the silhouette rounds off, `inkless` shaves the
 * drawn outline down to a soft dark edge.
 */
function shade(px, gloss, w, h, feetY, { volume: R = 26, inkless = 1.2, saturation = 0.9 } = {}) {
  const n = w * h;
  const alpha = new Float32Array(n), lum = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = (alpha[i] = px[i * 4 + 3]);
    lum[i] = a > 0.01 ? (0.3 * px[i * 4] + 0.59 * px[i * 4 + 1] + 0.11 * px[i * 4 + 2]) / a : 0;
  }
  const dist = insideDistance(alpha, w, h, R);
  // Rounded body volume, plus relief from the drawn folds and features.
  const body = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = 1 - dist[i] / R; body[i] = Math.sqrt(Math.max(0, 1 - t * t)) * R; }
  const volume = blur(body, w, h, 3);
  const relief = blur(lum, w, h, 1);
  const broad = blur(lum, w, h, 7);

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, p = i * 4, a = px[p + 3];
      if (a < 0.01) continue;
      const nx = -(volume[i + 1] - volume[i - 1]) * 0.42 - (relief[i + 1] - relief[i - 1]) * 0.012;
      const ny = -(volume[i + w] - volume[i - w]) * 0.42 - (relief[i + w] - relief[i - w]) * 0.012;
      const len = Math.hypot(nx, ny, 1);
      const diffuse = (nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / len;
      const g = gloss[i];
      // Local contrast stands in for fine surface detail; stronger on metal.
      const detail = (relief[i] - broad[i]) * (0.1 + g * 0.35);
      const ground = 1 - 0.2 * clamp((y - feetY + 60) / 60); // legs fall into shade
      let k = (0.62 + 0.62 * Math.max(0, diffuse)) * ground;
      const spec = Math.pow(Math.max(0, (nx * -0.3 + ny * -0.5 + 0.81) / len), 18) * g * 58 * clamp(lum[i] / 150);
      const rim = Math.max(0, nx * 0.8 - ny * 0.2) / len * (dist[i] < 7 ? 1 : 0) * 14;
      let r = px[p] / a, gr = px[p + 1] / a, b = px[p + 2] / a;
      const grey = lum[i];
      const sat = saturation;
      r = (grey + (r - grey) * sat) * k + detail + spec + rim * 0.8;
      gr = (grey + (gr - grey) * sat) * k + detail + spec + rim * 0.9;
      b = (grey + (b - grey) * sat) * (k * 0.97 + 0.03) + detail + spec * 1.04 + rim * 1.1;
      // Shave the drawn outline: it stays as a soft dark edge instead of an ink line.
      const edge = inkless > 0 ? clamp((dist[i] - inkless) / 1.6) : 1;
      const na = a * edge;
      px[p] = clamp(r, 0, 255) * na; px[p + 1] = clamp(gr, 0, 255) * na; px[p + 2] = clamp(b, 0, 255) * na; px[p + 3] = na;
    }
  }
}
