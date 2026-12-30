// Figures the character library cannot dress up: they are modeled in 3D from simple
// round shapes that melt into each other, posed, and rendered from the three viewing
// directions with the light and soft dark outlines of the other heroes.
//
// A model stands on the origin and faces +z, with x to the right as seen from the
// front and y up, in source pixels: a human hero is about 50 tall.

import { HD, LIGHT, WORK, reduce } from './hd.mjs';

const TILT = 19 * Math.PI / 180; // how far the camera looks down
const TURN = { up: Math.PI, down: 0, right: 1.2 }; // short of a full profile, so that the face still shows
const TILE = 8;           // working pixels per side that share a list of nearby shapes
const INK = 0.27;         // brightness left in the outline
const NEAR = 160;         // where the rays start

// --- shapes -----------------------------------------------------------------------
// Shapes of one `group` melt together over `melt` pixels; others keep a crease.

/** Ellipsoid. `turn` is [x, y, z] in radians. */
export const ball = (at, radii, look, extra = {}) => ({ kind: 'ball', at, r: typeof radii === 'number' ? [radii, radii, radii] : radii, look, ...extra });
/** Limb: a cone with round ends. */
export const bone = (a, b, ra, rb, look, extra = {}) => ({ kind: 'bone', a, b, ra, rb, look, ...extra });
/** Limb through several points. */
export const chain = (points, radii, look, extra) => points.slice(1).map((p, i) => bone(points[i], p, radii[i], radii[i + 1], look, extra));
/** Flat piece, e.g. a blade: `outline(u, v)` is the signed distance to its edge, in the plane of `u` and `v`. */
export const slab = (at, u, v, outline, thick, reach, look, extra = {}) => ({ kind: 'slab', at, u: unit(u), v: unit(v), outline, thick, reach, look, ...extra });

export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

/** Where the elbow goes when a limb of two parts reaches from a to c, bent towards `pole`. */
export function joint(a, c, upper, lower, pole) {
  const d = add(c, a, -1), n = Math.min(Math.hypot(...d), (upper + lower) * 0.999), dir = unit(d);
  const along = (upper * upper - lower * lower + n * n) / (2 * n), out = Math.sqrt(Math.max(0, upper * upper - along * along));
  const side = unit(add(pole, dir, -dot(pole, dir)));
  return add(add(a, dir, along), side, out);
}

// --- noise ------------------------------------------------------------------------

function hash(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth random values between 0 and 1. */
export function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const s = (t) => t * t * (3 - 2 * t), u = s(x - xi), v = s(y - yi), w = s(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const plane = (k) => l(l(hash(xi, yi, k), hash(xi + 1, yi, k), u), l(hash(xi, yi + 1, k), hash(xi + 1, yi + 1, k), u), v);
  return l(plane(zi), plane(zi + 1), w);
}

// --- rendering --------------------------------------------------------------------

const rotY = (p, c, s) => [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s];
const rotX = (p, c, s) => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];

/** Axes of a turned ball. */
function axes([x, y, z] = [0, 0, 0]) {
  return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((a) => {
    let [px, py, pz] = a;
    [py, pz] = [py * Math.cos(x) - pz * Math.sin(x), py * Math.sin(x) + pz * Math.cos(x)];
    [px, pz] = [px * Math.cos(y) + pz * Math.sin(y), pz * Math.cos(y) - px * Math.sin(y)];
    return [px * Math.cos(z) - py * Math.sin(z), px * Math.sin(z) + py * Math.cos(z), pz];
  });
}

/** Express a shape in camera space, where the viewer looks along -z. */
function toCamera(shape, view) {
  const s = { ...shape, group: shape.group ?? shape, melt: shape.melt ?? 2, rough: shape.look.rough };
  if (s.kind === 'bone') {
    s.a = view(shape.a); s.b = view(shape.b);
    const d = add(s.b, s.a, -1);
    s.len = Math.hypot(...d) || 1e-6;
    s.dir = d.map((v) => v / s.len);
    s.side = unit(cross(s.dir, Math.abs(s.dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    s.front = cross(s.dir, s.side);
    s.slope = Math.max(-0.99, Math.min(0.99, (s.ra - s.rb) / s.len));
    s.flat = Math.sqrt(1 - s.slope * s.slope);
    s.mid = mix(s.a, s.b, 0.5); s.bound = s.len / 2 + Math.max(s.ra, s.rb);
  } else {
    const o = view([0, 0, 0]), turn = (v) => add(view(v), o, -1);
    s.at = view(shape.at);
    if (s.kind === 'ball') { s.axes = axes(shape.turn).map(turn); s.bound = Math.max(...s.r); } else {
      const w = cross(shape.u, shape.v);
      s.axes = [shape.u, shape.v, w].map(turn); s.bound = s.reach;
    }
    s.mid = s.at;
  }
  s.bound += s.melt + (s.rough ? 1.5 : 0.3);
  return s;
}

/** Signed distance from p to a shape; leaves the point in the shape's own axes in `q`. */
function distance(s, p, q) {
  if (s.kind === 'bone') {
    const x = p[0] - s.a[0], y = p[1] - s.a[1], z = p[2] - s.a[2], { dir: d, side: e, front: f } = s;
    const along = x * d[0] + y * d[1] + z * d[2];
    const u = x * e[0] + y * e[1] + z * e[2], v = x * f[0] + y * f[1] + z * f[2], r = Math.sqrt(u * u + v * v);
    q[0] = u; q[1] = along; q[2] = v;
    const k = along - r * s.slope / s.flat; // foot of the perpendicular to the cone's side
    if (k <= 0) return Math.sqrt(r * r + along * along) - s.ra;
    if (k >= s.len) return Math.hypot(r, along - s.len) - s.rb;
    return r * s.flat + along * s.slope - s.ra;
  }
  const x = p[0] - s.at[0], y = p[1] - s.at[1], z = p[2] - s.at[2], [a, b, c] = s.axes;
  q[0] = x * a[0] + y * a[1] + z * a[2]; q[1] = x * b[0] + y * b[1] + z * b[2]; q[2] = x * c[0] + y * c[1] + z * c[2];
  if (s.kind === 'slab') {
    const edge = s.outline(q[0], q[1]), face = Math.abs(q[2]) - s.thick * Math.min(1, Math.max(0.15, -edge / 2.2));
    return Math.min(Math.max(edge, face), 0) + Math.hypot(Math.max(edge, 0), Math.max(face, 0));
  }
  const [rx, ry, rz] = s.r;
  const k0 = Math.hypot(q[0] / rx, q[1] / ry, q[2] / rz), k1 = Math.hypot(q[0] / (rx * rx), q[1] / (ry * ry), q[2] / (rz * rz));
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
}

const Q = [0, 0, 0];

/** Distance to the nearest surface among `near`; `hit.group` tells whose it is. */
function field(near, p, hit) {
  let best = 1e9;
  for (let g = 0; g < near.length; g++) {
    const { shapes, melt } = near[g];
    let d = 1e9;
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      let e = distance(s, p, Q);
      if (s.rough && e < 1.6) e -= s.rough(Q, s);
      const h = Math.max(melt - Math.abs(d - e), 0) / melt;
      d = Math.min(d, e) - h * h * melt * 0.25;
    }
    if (d < best) { best = d; if (hit) hit.group = g; }
  }
  return best;
}

/** What a point on a melted surface looks like: its shapes' colors, blended by closeness. */
function lookAt({ shapes, melt }, p) {
  const each = shapes.map((s) => { const d = distance(s, p, Q); return { d, s, q: [...Q] }; });
  const nearest = Math.min(...each.map((e) => e.d));
  let r = 0, g = 0, b = 0, gloss = 0, glow = 0, n = 0;
  for (const { d, s, q } of each) {
    const w = Math.exp(-(d - nearest) * (5 / melt));
    if (w < 0.02) continue;
    const c = s.look.paint ? s.look.paint(q, s) : s.look.color;
    r += c[0] * w; g += c[1] * w; b += c[2] * w; gloss += (s.look.gloss ?? 0.05) * w; glow += (s.look.glow ?? 0) * w; n += w;
  }
  return { r: r / n, g: g / n, b: b / n, gloss: gloss / n, glow: glow / n };
}

const L = unit([LIGHT[0], -LIGHT[1], LIGHT[2]]);

/**
 * Render a posed model.
 * @param {object[]} shapes
 * @param {'up'|'down'|'right'} dir
 * @param {{ size: number, feet: { x: number, y: number } }} frame canvas in source pixels
 * @returns {Uint8ClampedArray} RGBA, size*HD square
 */
export function render(shapes, dir, { size, feet }) {
  const cy = Math.cos(TURN[dir]), sy = Math.sin(TURN[dir]), cx = Math.cos(TILT), sx = Math.sin(TILT);
  const all = shapes.map((s) => toCamera(s, (p) => rotX(rotY(p, cy, sy), cx, sx)));
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const s of all) {
    x0 = Math.min(x0, s.mid[0] - s.bound); x1 = Math.max(x1, s.mid[0] + s.bound);
    y0 = Math.min(y0, s.mid[1] - s.bound); y1 = Math.max(y1, s.mid[1] + s.bound);
  }
  // Working pixels: column i is x0 + i / WORK, row j counts down from the top.
  const left = Math.floor((x0 + feet.x) * WORK / TILE) * TILE, top = Math.floor((feet.y - y1) * WORK / TILE) * TILE;
  const w = Math.ceil(((x1 + feet.x) * WORK - left) / TILE) * TILE, h = Math.ceil(((feet.y - y0) * WORK - top) / TILE) * TILE;
  const depth = new Float32Array(w * h).fill(-1e6), owner = new Int32Array(w * h).fill(-1), px = new Float32Array(w * h * 4);
  const ids = new Map(all.map((s) => [s.group, 0]));
  [...ids.keys()].forEach((k, i) => ids.set(k, i));

  for (let ty = 0; ty < h; ty += TILE) {
    for (let tx = 0; tx < w; tx += TILE) {
      const mx = (left + tx + TILE / 2) / WORK - feet.x, my = feet.y - (top + ty + TILE / 2) / WORK, half = TILE * 0.71 / WORK;
      const near = new Map();
      let far = 1e6;
      for (const s of all) {
        if (s.kind === 'bone') { // distance on screen from the tile to the limb
          const ax = s.a[0], ay = s.a[1], bx = s.b[0] - ax, by = s.b[1] - ay, n = bx * bx + by * by;
          const t = n ? Math.max(0, Math.min(1, ((mx - ax) * bx + (my - ay) * by) / n)) : 0;
          if (Math.hypot(mx - ax - bx * t, my - ay - by * t) > s.bound - s.len / 2 + half) continue;
        } else if (Math.hypot(mx - s.mid[0], my - s.mid[1]) > s.bound + half) continue;
        const key = s.group;
        if (!near.has(key)) near.set(key, { shapes: [], melt: s.melt, id: ids.get(key) });
        near.get(key).shapes.push(s);
        far = Math.min(far, s.mid[2] - s.bound);
      }
      if (near.size) traceTile([...near.values()], far, tx, ty);
    }
  }

  function traceTile(near, far, tx, ty) {
    const hit = { group: 0 }, p = [0, 0, 0];
    for (let j = ty; j < ty + TILE; j++) {
      for (let i = tx; i < tx + TILE; i++) {
        p[0] = (left + i + 0.5) / WORK - feet.x; p[1] = feet.y - (top + j + 0.5) / WORK;
        let z = NEAR, d = 1, steps = 0;
        while (z > far && steps++ < 90) { p[2] = z; d = field(near, p, hit); if (d < 0.03) break; z -= Math.max(0.04, d * 0.82); }
        if (d >= 0.03) continue;
        const o = j * w + i, g = near[hit.group];
        depth[o] = z; owner[o] = g.id;
        shadeAt(near, g, p, o);
      }
    }
  }

  function shadeAt(near, group, p, o) {
    const e = 0.22, at = (dx, dy, dz) => field(near, [p[0] + dx * e, p[1] + dy * e, p[2] + dz * e]);
    const a = at(1, -1, -1), b = at(-1, -1, 1), c = at(-1, 1, -1), d = at(1, 1, 1);
    const n = unit([a - b - c + d, -a - b + c + d, -a + b - c + d]);
    const look = lookAt(group, p);
    // Folds and places under an overhang get less light.
    let open = 1;
    for (const reach of [1.5, 4, 8]) open -= Math.max(0, reach - field(near, add(p, n, reach))) / reach * 0.2;
    const light = Math.max(0, dot(n, L)), ground = 1 - 0.16 * Math.max(0, 1 - p[1] / 15);
    const k = (0.5 + 0.74 * light) * (0.35 + 0.65 * open) * ground;
    const half = unit([L[0], L[1], L[2] + 1]), spec = Math.max(0, dot(n, half)) ** 26 * look.gloss * 150 * open;
    const rim = Math.max(0, n[0] * 0.8 + n[1] * 0.2) * (1 - n[2]) * 22 * open;
    const lit = (v, s) => (v * k + spec * s + rim) * (1 - look.glow) + v * look.glow;
    px.set([lit(look.r, 1), lit(look.g, 1), lit(look.b, 1.05), 1], o * 4);
  }

  ink(px, depth, owner, w, h);
  return reduce(px, left, top, w, h, size * HD, size * HD);
}

/** Dark outline around the figure, and thinner where one part passes in front of another. */
function ink(px, depth, owner, w, h) {
  const dark = new Float32Array(w * h);
  const R = 3;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (owner[i] < 0) continue;
      let k = 0;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const n = Math.hypot(dx, dy);
          if (!n || n > R + 0.2) continue;
          const nx = x + dx, ny = y + dy, j = ny * w + nx;
          const outside = nx < 0 || ny < 0 || nx >= w || ny >= h || owner[j] < 0;
          // Inside, the line lies on the part behind.
          const behind = !outside && depth[j] - depth[i] > (owner[j] === owner[i] ? 2.6 : 0.9);
          if (outside) k = Math.max(k, Math.min(1, R + 0.4 - n));
          else if (behind) k = Math.max(k, Math.min(1, 2.6 - n) * 0.85);
        }
      }
      dark[i] = k;
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (!dark[i]) continue;
    const k = 1 - (1 - INK) * dark[i];
    px[i * 4] *= k; px[i * 4 + 1] *= k * 0.97; px[i * 4 + 2] *= k;
  }
}
