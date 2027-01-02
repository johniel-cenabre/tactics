// How fighters wind up for a weapon skill. `glint` says where the weapon flashes at the
// end: how far ahead of the body (negative = drawn behind it). `at` takes progress 0..1
// and returns how the body is held at that moment:
//   draw         how far the weapon is drawn back, 0..1
//   step, side   distance towards the target and across that line, in world units
//   turn         spin on the spot, in full turns
//   lift, lean, sway, wide, tall   see SpriteFigure
// All of them end coiled and still, so the blow can start from there.

import { arc, easeOut, lerp, phase } from './motion.js';

const POSE = { draw: 0, step: 0, side: 0, turn: 0, lift: 0, lean: 0, sway: 0, wide: 1, tall: 1 };
const pose = (changes) => ({ ...POSE, ...changes });
const smooth = (t) => t * t * (3 - 2 * t);

export const WIND_UPS = {
  /** Rock forward, spring back and land low with the blade drawn. */
  hop: { glint: -0.4, at(t) {
    const rock = arc(phase(t, 0, 0.3)), hop = phase(t, 0.2, 0.56), coil = easeOut(phase(t, 0.42, 0.85));
    return pose({
      draw: Math.max(0.3 * rock, coil), step: 0.16 * rock - 0.5 * smooth(hop),
      lift: 0.24 * arc(hop), lean: 0.45 * rock - 0.5 * coil,
      wide: 1 + 0.06 * rock - 0.08 * arc(hop) + 0.14 * coil, tall: 1 - 0.1 * rock + 0.1 * arc(hop) - 0.19 * coil,
    });
  } },

  /** Whirl around once in the air, gathering speed for the blow. */
  spin: { glint: -0.4, at(t) {
    const dip = arc(phase(t, 0, 0.26)), spin = phase(t, 0.16, 0.74), coil = easeOut(phase(t, 0.68, 0.94));
    return pose({
      draw: Math.max(0.6 * smooth(spin), coil), step: -0.36 * smooth(spin), turn: smooth(spin),
      lift: 0.3 * arc(spin), lean: 0.3 * dip - 0.46 * coil,
      wide: 1 + 0.12 * dip - 0.1 * arc(spin) + 0.12 * coil, tall: 1 - 0.15 * dip + 0.12 * arc(spin) - 0.16 * coil,
    });
  } },

  /** Sink down and stalk from side to side before the pounce. */
  prowl: { glint: 0.2, at(t) {
    const sink = easeOut(phase(t, 0, 0.3)), coil = easeOut(phase(t, 0.6, 0.95));
    const weave = Math.sin(phase(t, 0.08, 0.8) * Math.PI * 3) * (1 - 0.3 * t);
    return pose({
      draw: 0.35 * sink + 0.65 * coil, step: -0.38 * smooth(phase(t, 0.2, 0.9)), side: 0.2 * weave,
      lift: 0.05 * Math.abs(weave), lean: 0.12 * sink - 0.5 * coil, sway: 0.24 * weave,
      wide: 1 + 0.1 * sink + 0.05 * coil, tall: 1 - 0.14 * sink - 0.07 * coil,
    });
  } },

  /** Skip back for a run-up, then sink down on both legs like a spring. */
  spring: { glint: 0.1, at(t) {
    const skip = phase(t, 0.04, 0.42), dip = easeOut(phase(t, 0.44, 0.84));
    return pose({
      draw: 0.3 * dip, step: -0.42 * smooth(skip), lift: 0.16 * arc(skip), lean: 0.16 * arc(skip) + 0.3 * dip,
      wide: 1 + 0.16 * dip, tall: 1 + 0.05 * arc(skip) - 0.26 * dip,
    });
  } },

  /** Pull the point back twice, the second time all the way. */
  pump: { glint: 0.45, at(t) {
    const pull = t < 0.44 ? lerp(0, 0.65, arc(phase(t, 0, 0.44))) : easeOut(phase(t, 0.44, 0.86));
    const skip = arc(phase(t, 0.44, 0.72));
    const rock = arc(phase(t, 0.26, 0.52));
    return pose({
      draw: pull, step: 0.14 * rock - 0.46 * pull, lift: 0.14 * skip, lean: 0.34 * rock - 0.52 * pull,
      wide: 1 + 0.1 * pull, tall: 1 - 0.13 * pull + 0.06 * skip,
    });
  } },

  /** Skip back for distance, sink to one knee and rise into a full draw. */
  aim: { glint: 0.3, at(t) {
    const skip = phase(t, 0.04, 0.38), knee = arc(phase(t, 0.3, 0.68)), pull = easeOut(phase(t, 0.34, 0.88));
    return pose({
      draw: pull, step: -0.36 * smooth(skip), lift: 0.24 * arc(skip), lean: 0.22 * arc(skip) - 0.36 * pull,
      wide: 1 + 0.13 * knee - 0.04 * pull, tall: 1 - 0.17 * knee + 0.06 * pull,
    });
  } },
};
