// The weather over the board: one wind with its gusts, and the cloud shadows. Everything
// outdoors reads the same GLSL, so a gust that crosses the grass bends the trees and
// carries the leaves on its way. Meant for vertex shaders: both change slowly from tile
// to tile, so there is no need to work them out for every pixel.

export const WEATHER = /* glsl */ `
  uniform float uTime;
  const vec2 WIND = vec2(0.97, -0.243); // where it blows, across the ground

  /** Strength of the wind, 0..1: long fronts rolling downwind, with calm spells between. */
  float gustAt(vec2 ground) {
    float along = dot(ground, WIND), across = dot(ground, vec2(-WIND.y, WIND.x));
    float front = sin(along * 0.42 - uTime * 1.5 + 0.9 * sin(across * 0.21 + uTime * 0.11));
    float spell = smoothstep(-0.8, 0.5, sin(uTime * 0.23) + 0.5 * sin(uTime * 0.13));
    return smoothstep(-0.2, 1.0, front) * mix(0.25, 1.0, spell);
  }

  /** Brightness under the drifting clouds. */
  float cloudAt(vec2 ground) {
    float cloud = sin(ground.x * 0.21 - uTime * 0.15) + sin(ground.y * 0.27 + uTime * 0.05) + sin((ground.x + ground.y) * 0.13 + 1.7);
    return 1.0 - 0.13 * smoothstep(0.7, 1.7, cloud);
  }
`;
