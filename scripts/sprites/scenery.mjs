// Things people put up, drawn in art pixels: banners, drapes and tents for the story map
// and the stages, and what else the stages need that the source art does not have.

import { Art } from './painting.mjs';

/** Pole with a pennant blowing to the right. */
export function banner(art, x, y, color, size = 14) {
  art.rect(x - 1, y - size - 8, 2, size + 9, [92, 66, 44]);
  for (let i = 0; i < size + 4; i++) {
    const sag = Math.round(Math.sin(i / 3.2) * 1.6), h = Math.round(size * 0.72 * (1 - i / (size + 9)));
    for (let j = 0; j < h; j++) art.dot(x + 1 + i, y - size - 7 + sag + j, color.map((c) => Math.min(255, c * (j < 2 ? 1.3 : 1.05 - (i % 7) * 0.05))));
  }
}

/** Long cloth hanging down a wall. */
export function drape(art, x, y, w, h, color) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      if (j > h - 7 && Math.abs(i - (w - 1) / 2) < j - (h - 7)) continue; // swallowtail
      art.dot(x + i, y + j, color.map((c) => Math.min(255, c * (1.12 - 0.35 * (i / w)) * (j < 3 ? 1.3 : 1))));
    }
  }
}

export function tent(cloth, w = 62, h = 46) {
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

const clamp255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Standard planted in the ground: a tall pole with a long flag. */
export function standard(color, size = 30) {
  const art = new Art(40, size + 32);
  banner(art, 6, size + 30, color, size);
  art.rect(5, size - 12, 2, 42, [92, 66, 44]);
  art.outline();
  return art;
}

/** Sharpened logs leaning out of the ground. */
export function stakes(wood = [112, 78, 52], count = 4) {
  const art = new Art(count * 11 + 10, 50);
  for (let i = 0; i < count; i++) {
    const foot = 6 + i * 11, top = 4 + ((i * 7) % 9), lean = 4 + (i % 2) * 2;
    for (let y = top; y < 48; y++) {
      const t = (y - top) / (48 - top), half = Math.min(3, (y - top) * 0.45), x = foot + lean * (1 - t);
      for (let dx = -Math.ceil(half); dx <= half; dx++) {
        const k = 1.2 - 0.18 * (dx + 3) + (y - top < 7 ? 0.35 : 0);
        art.dot(Math.round(x + dx), y, wood.map((c) => clamp255(c * k)));
      }
    }
  }
  art.outline([22, 16, 20]);
  return art;
}

/** What a forest fire leaves standing: a black spar with the stubs of its branches. */
export function spar(height = 84, seed = 1) {
  const art = new Art(44, height + 4), cx = 21, rnd = (n) => (Math.abs(Math.sin(seed * 12.9 + n * 78.2)) * 43758.5) % 1;
  for (let y = 2; y < height + 2; y++) {
    const t = (y - 2) / height, half = 1 + t * 4.2 + (y > height - 5 ? 1.5 : 0), sway = Math.sin(t * 3 + seed) * 2.4;
    for (let dx = -Math.round(half); dx <= half; dx++) {
      const bark = (Math.round(dx * 2 + y * 0.31) % 3 === 0 ? 0.7 : 1) * (1.25 - 0.13 * (dx + half));
      art.dot(Math.round(cx + sway + dx), y, [62, 54, 58].map((c) => clamp255(c * bark)));
    }
  }
  for (let i = 0; i < 6; i++) {
    const y0 = 12 + i * (height / 8.5) + rnd(i) * 6, side = i % 2 ? 1 : -1, length = 7 + rnd(i + 9) * 9;
    const sway = Math.sin(((y0 - 2) / height) * 3 + seed) * 2.4;
    for (let k = 2; k < length; k++) art.rect(Math.round(cx + sway + side * k), Math.round(y0 - k * 0.55), 1, k < length * 0.6 ? 2 : 1, [50, 43, 48]);
  }
  art.outline([20, 16, 22]);
  return art;
}

/** Iron bowl on a tripod with one frame of a fire in it. */
export function brazier(fire, frame, tint = [1, 1, 1]) {
  const art = new Art(32, 58), iron = (x, y, w, h, k = 1) => art.rect(x, y, w, h, [52 * k, 50 * k, 66 * k]);
  for (let i = 0; i < 16; i++) { iron(9 - (i >> 2), 40 + i, 2, 1); iron(21 + (i >> 2), 40 + i, 2, 1, 0.8); }
  iron(15, 40, 2, 15, 0.9);
  for (let y = 0; y < 9; y++) for (let x = -11 + (y >> 1) * 1.6; x < 11 - (y >> 1) * 1.6; x++) art.dot(Math.round(16 + x), 33 + y, [66, 62, 80].map((c) => c * (1.35 - 0.035 * (x + 11) - y * 0.05)));
  art.outline([14, 12, 22]);
  art.put(fire, [frame * 32, 28, 32, 26], 0, 9, { tint });
  return art;
}

/** The seat of the king: a throne of dark iron on two steps, with red cushions and a carpet. */
export function ironThrone(thrones, lay, tint) {
  const seat = new Art(60, 84);
  for (const [i, w] of [[0, 56], [1, 46]]) lay(seat, 30 - w / 2, 74 - i * 9, w, 10, (u, v) => 1.7 - v * 0.9, tint);
  seat.rect(23, 64, 14, 20, [150, 26, 40]); // carpet down the steps
  seat.put(thrones, [64, 0, 32, 64], 14, 4);
  for (let i = 14; i < 46; i++) { // the wood becomes iron, the cushion stays red
    for (let j = 4; j < 68; j++) {
      const d = (j * seat.width + i) * 4, [r, g, blue] = seat.data.subarray(d, d + 3);
      if (r < 128) [0.92, 1, 1.22].forEach((k, c) => { seat.data[d + c] = Math.min(255, (12 + (r + g + blue) * 0.95) * k); });
    }
  }
  seat.outline([8, 6, 18]);
  return seat;
}

/** Green growth creeping up whatever is already drawn. */
export function overgrow(art, amount = 0.5, color = [70, 116, 66]) {
  const { width: w, height: h, data } = art;
  for (let x = 0; x < w; x++) {
    const n = Math.abs(Math.sin(x * 1.7) + Math.sin(x * 0.43 + 2)) / 2, reach = h * amount * n;
    for (let y = h - 1; y > h - reach; y--) {
      if (data[(y * w + x) * 4 + 3] < 200) continue;
      const k = 0.75 + 0.4 * (((x * 7 + y * 13) % 5) / 4);
      art.dot(x, y, [...color.map((c) => c * k), 90 + 110 * (1 - (h - y) / (reach || 1))]);
    }
  }
  return art;
}

/** Take the upper part off along a jagged line. */
export function breakOff(art, at, rough = 7) {
  for (let x = 0; x < art.width; x++) {
    const edge = at + Math.round(rough * (Math.sin(x * 0.9) * 0.6 + Math.sin(x * 0.37 + 1)));
    for (let y = 0; y < edge; y++) art.data[(y * art.width + x) * 4 + 3] = 0;
  }
  return art;
}
