// Frame trimming and shelf packing shared by the sprite builders.

import sharp from 'sharp';

/** Tight bounds of a set of equally sized RGBA frames (union), or null if empty. */
export function unionBounds(frames, size) {
  let x0 = size, y0 = size, x1 = -1, y1 = -1;
  for (const px of frames) {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (px[(y * size + x) * 4 + 3] < 8) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

const roundUp = (n) => Math.ceil(n / 8) * 8;

/** Place rectangles on shelves, tallest first; picks the atlas width wasting the least. */
export function packShelves(rects, widths = [256, 512, 1024, 2048]) {
  let best = null;
  const order = rects.map((r, i) => i).sort((a, b) => rects[b].h - rects[a].h || rects[b].w - rects[a].w);
  for (const width of widths) {
    if (rects.some((r) => r.w > width)) continue;
    const pos = new Array(rects.length);
    let x = 0, y = 0, shelf = 0;
    for (const i of order) {
      const r = rects[i];
      if (x + r.w > width) { x = 0; y += shelf; shelf = 0; }
      if (!shelf) shelf = r.h;
      pos[i] = { x, y };
      x += r.w;
    }
    const height = roundUp(y + shelf);
    const cost = width * height;
    if (height <= 4096 && (!best || cost < best.cost)) best = { width, height, pos, cost };
  }
  if (!best) throw new Error('Frames do not fit one atlas');
  return best;
}

export class Canvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 4);
  }

  /** Copy a rectangle out of a larger RGBA buffer. */
  blit(src, srcW, sx, sy, w, h, dx, dy) {
    for (let y = 0; y < h; y++) {
      const from = ((sy + y) * srcW + sx) * 4;
      const to = ((dy + y) * this.width + dx) * 4;
      for (let i = 0; i < w * 4; i++) this.data[to + i] = src[from + i];
    }
  }

  /** Smooth art compresses far better lossy; alpha stays close to exact for clean edges. */
  async saveWebp(path, quality = 84) {
    const info = await sharp(this.data, { raw: { width: this.width, height: this.height, channels: 4 } })
      .webp({ quality, alphaQuality: 88, smartSubsample: true, effort: 6 })
      .toFile(path);
    return info.size;
  }
}
