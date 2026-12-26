// Drawing helpers for composed pictures: `Art` puts one object together in original
// art pixels, `Painting` layers finished objects, light and shade on a large canvas.

import { Canvas } from './atlas.mjs';

const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Small canvas in art pixels with alpha compositing. */
export class Art extends Canvas {
  dot(x, y, [r, g, b, a = 255]) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height || !a) return;
    const d = (y * this.width + x) * 4, k = a / 255, under = this.data[d + 3] / 255, out = k + under * (1 - k);
    [r, g, b].forEach((c, i) => { this.data[d + i] = clamp255((c * k + this.data[d + i] * under * (1 - k)) / out); });
    this.data[d + 3] = out * 255;
  }

  rect(x, y, w, h, color) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.dot(x + i, y + j, color);
  }

  /** Copy part of a sheet; `tint` multiplies its colors. */
  put(src, [sx, sy, w, h], dx, dy, { flip = false, tint = [1, 1, 1] } = {}) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const s = ((sy + y) * src.w + sx + (flip ? w - 1 - x : x)) * 4;
        this.dot(dx + x, dy + y, [...tint.map((k, c) => clamp255(src.data[s + c] * k)), src.data[s + 3]]);
      }
    }
  }

  /** Cover an area with a repeating piece of a sheet, lit per column and row by `light(u, v)`. */
  tile(src, [sx, sy, sw, sh], x, y, w, h, light = () => 1, tint = [1, 1, 1]) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const s = ((sy + (j % sh)) * src.w + sx + (i % sw)) * 4, k = light(i / (w - 1 || 1), j / (h - 1 || 1));
        this.dot(x + i, y + j, [0, 1, 2].map((c) => clamp255(src.data[s + c] * tint[c] * k)).concat(src.data[s + 3]));
      }
    }
  }

  /** Dark line around everything drawn so far. */
  outline(color = [18, 16, 34]) {
    const solid = new Uint8Array(this.width * this.height);
    for (let i = 0; i < solid.length; i++) solid[i] = this.data[i * 4 + 3] > 100 ? 1 : 0;
    const at = (x, y) => x >= 0 && y >= 0 && x < this.width && y < this.height && solid[y * this.width + x];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.dot(x, y, color);
      }
    }
  }
}

/** Opaque picture that finished images are layered onto. */
export class Painting {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 4, 255);
  }

  /** Place an image with its bottom center at (x, y). `fade(v)` can thin it out by height. */
  stamp(img, x, y, { scale = 1, flip = false, tint = [1, 1, 1], alpha = 1, fade = null } = {}) {
    const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
    const left = Math.round(x - w / 2), top = Math.round(y - h);
    for (let j = Math.max(0, -top); j < h && top + j < this.height; j++) {
      const v = (j + 0.5) / scale - 0.5, v0 = Math.max(0, Math.floor(v)), v1 = Math.min(img.height - 1, v0 + 1), fv = Math.max(0, v - v0);
      const thin = alpha * (fade ? fade(j / h) : 1);
      for (let i = Math.max(0, -left); i < w && left + i < this.width; i++) {
        let u = (i + 0.5) / scale - 0.5;
        if (flip) u = img.width - 1 - u;
        const u0 = Math.min(img.width - 1, Math.max(0, Math.floor(u))), u1 = Math.min(img.width - 1, u0 + 1), fu = Math.min(1, Math.max(0, u - u0));
        let r = 0, g = 0, b = 0, a = 0;
        for (const [px, py, k] of [[u0, v0, (1 - fu) * (1 - fv)], [u1, v0, fu * (1 - fv)], [u0, v1, (1 - fu) * fv], [u1, v1, fu * fv]]) {
          const s = (py * img.width + px) * 4, q = (img.data[s + 3] / 255) * k;
          r += img.data[s] * q; g += img.data[s + 1] * q; b += img.data[s + 2] * q; a += q;
        }
        if (a < 0.01) continue;
        const d = ((top + j) * this.width + left + i) * 4, keep = 1 - a * thin;
        this.data[d] = clamp255(this.data[d] * keep + r * tint[0] * thin);
        this.data[d + 1] = clamp255(this.data[d + 1] * keep + g * tint[1] * thin);
        this.data[d + 2] = clamp255(this.data[d + 2] * keep + b * tint[2] * thin);
      }
    }
  }

  /** Run `paint(rgb, t, x, y)` over an ellipse, where t falls from 1 in the middle to 0 at its rim. */
  area(cx, cy, rx, ry, paint) {
    for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(this.height, cy + ry); y++) {
      for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(this.width, cx + rx); x++) {
        const r = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (r >= 1) continue;
        const d = (y * this.width + x) * 4, rgb = [this.data[d], this.data[d + 1], this.data[d + 2]];
        paint(rgb, 1 - r, x, y).forEach((c, i) => { this.data[d + i] = clamp255(c); });
      }
    }
  }

  shadow(x, y, rx, ry, strength = 0.4) {
    this.area(x, y, rx, ry, (c, t) => c.map((v, i) => v * (1 - strength * Math.min(1, t * 2.2)) + [8, 12, 34][i] * strength * 0.35 * Math.min(1, t * 2)));
  }

  glow(x, y, radius, color, strength = 0.6) {
    this.area(x, y, radius, radius, (c, t) => c.map((v, i) => v + color[i] * strength * t * t));
  }
}
