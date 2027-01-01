// The time of day tells how much of a match is left: daylight, a golden afternoon from
// halfway on, and a red sunset once time is running out. Pure data and rules, no drawing.

export const TIMES = ['day', 'afternoon', 'sunset'];
const LATER = 0.5; // how far a stage's own sky follows the usual afternoon and sunset
const SUNSET_ROUNDS = 3;

/**
 * @param {number} o.turnCount unit turns taken
 * @param {number} o.maxTurns unit turns before time runs out
 * @param {number} o.roundsLeft full rounds that still fit
 */
export function timeOfDay({ turnCount, maxTurns, roundsLeft }) {
  if (turnCount < maxTurns / 2) return 'day';
  // In short matches three rounds can be most of the time, so the afternoon gets its share first.
  const late = roundsLeft <= SUNSET_ROUNDS && turnCount >= maxTurns * (2 / 3);
  return late ? 'sunset' : 'afternoon';
}

/**
 * How each time looks. `sky` runs from the top of the sky to the horizon, `haze` colors
 * the distance. `land` and `units` multiply the colors of the art; units keep closer to
 * their own, so teams, wounds and highlights stay easy to tell apart.
 */
export const DAYLIGHT = {
  day: {
    sky: [0x5b92cc, 0x92bfe6, 0xc2d9ef, 0xdce8f4], haze: 0xc4d8ec,
    land: [1, 1, 1], units: [1, 1, 1],
  },
  afternoon: {
    sky: [0x74a0c8, 0xb4cad2, 0xe2d9c0, 0xf0e6cc], haze: 0xdcd8c4,
    land: [1.05, 0.99, 0.88], units: [1.02, 1, 0.95],
  },
  sunset: {
    sky: [0x94708a, 0xd08f86, 0xeeb488, 0xf8d8aa], haze: 0xe2ac8e,
    land: [1.1, 0.88, 0.8], units: [1.03, 0.96, 0.92],
  },
};

const mix = (a, b, t) => [16, 8, 0].reduce((hex, shift) => hex | (Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t) << shift), 0);

/**
 * The light of a map through the day: the usual one, or that of a story stage.
 * @param {{ light?: object, times?: Record<string, object> }} [look] see data/stage-looks.js
 */
export function lightsOf({ light, times } = {}) {
  if (times || !light) return times ?? DAYLIGHT;
  return Object.fromEntries(TIMES.map((time) => {
    const usual = DAYLIGHT[time];
    return [time, time === 'day' ? light : {
      sky: light.sky.map((hex, i) => mix(hex, usual.sky[i], LATER)), haze: mix(light.haze, usual.haze, LATER),
      land: light.land.map((v, i) => v * usual.land[i]), units: light.units.map((v, i) => v * usual.units[i]),
    }];
  }));
}
