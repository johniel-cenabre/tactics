// Easing curves for exaggerated, springy character animation. Each takes and returns
// plain numbers; t runs from 0 to 1.

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const easeOut = (t) => 1 - (1 - t) ** 3;
export const easeIn = (t) => t ** 3;
/** Rise and fall: 0 → 1 → 0. */
export const arc = (t) => Math.sin(clamp01(t) * Math.PI);
/** Rings down from 1 to 0, swinging past the rest position on the way. */
export const spring = (t, swings = 1.5, damping = 4.5) => Math.exp(-damping * t) * Math.cos(t * swings * Math.PI * 2) * (1 - t);
/** Position along a stretch of a longer timeline, clamped to 0..1. */
export const phase = (t, from, to) => clamp01((t - from) / (to - from));
