/** Stable per-tile random number in [0, 1): repainting a map never reshuffles it. */
export function tileHash(x, y, salt = 0) {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(salt + 1, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth noise for terrain patches a few tiles wide. */
export function patchNoise(x, y, scale, salt) {
  const fx = x / scale, fy = y / scale;
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const ease = (t) => t * t * (3 - 2 * t);
  const tx = ease(fx - x0), ty = ease(fy - y0);
  const top = tileHash(x0, y0, salt) * (1 - tx) + tileHash(x0 + 1, y0, salt) * tx;
  const bottom = tileHash(x0, y0 + 1, salt) * (1 - tx) + tileHash(x0 + 1, y0 + 1, salt) * tx;
  return top * (1 - ty) + bottom * ty;
}
