// The world of the story: where each stage lies and how the road runs between them.
// Shared by the map screen and by scripts/sprites/build-story-map.mjs, which paints
// the land underneath, so the drawn road and the markers always agree.

/** Size of the painted map, in ground tiles. */
export const MAP_TILES = { w: 48, h: 27 };

/** One stop per stage, in story order; `via` bends the road leading to it. */
export const STOPS = [
  { stage: 'river-walk', at: [5.5, 22.8] },
  { stage: 'marsh-land', at: [16.5, 23.2], via: [[10.4, 23.4]] },
  { stage: 'ashen-woods', at: [27, 22.8], via: [[21.5, 24]] },
  { stage: 'broken-bridge', at: [36.6, 22.4], via: [[32, 23.6]] },
  { stage: 'the-long-march', at: [43.2, 14.6], via: [[41.5, 22.5], [44.8, 21], [45.2, 17.6]] },
  { stage: 'envoys-road', at: [31.8, 14.8], via: [[38, 14.6]] },
  { stage: 'warlords-gate', at: [21.5, 14.6], via: [[26.6, 15.2]] },
  { stage: 'sunken-keep', at: [9, 14.6], via: [[15.2, 15.6]] },
  { stage: 'final-vigil', at: [20, 6.2], via: [[14.8, 12.8], [15, 8.6]] },
  { stage: 'iron-throne', at: [37, 6.8], via: [[26, 7.6], [31.5, 6.4]] },
];

/** Points along a smooth curve through `points` (Catmull-Rom), about `step` tiles apart. */
export function curve(points, step = 0.25) {
  const out = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i], c = points[i + 1], a = points[i - 1] ?? b, d = points[i + 2] ?? c;
    const n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
        + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  return out;
}

/** The road from the first stop to stop number `last` (0-based). */
export function roadTo(last) {
  return curve(STOPS.slice(0, last + 1).flatMap(({ at, via = [] }) => [...via, at]));
}
