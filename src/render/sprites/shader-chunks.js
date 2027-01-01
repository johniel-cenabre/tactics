// GLSL shared by everything that draws sprites.

import { MAX_FOCUS } from './shared-uniforms.js';

/**
 * Screen-facing sprite that still sorts like an upright cutout: the quad faces the
 * camera, but its depth is taken from a vertical plane standing on the anchor, so
 * tall sprites do not sink into the tiles, trees or units behind them.
 */
export const BILLBOARD = /* glsl */ `
  vec4 billboard(vec3 anchor, vec2 local) {
    vec4 view = viewMatrix * vec4(anchor, 1.0);
    // World up seen from the camera: y is how much of a vertical line is visible.
    vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
    vec4 clip = projectionMatrix * vec4(view.xy + local, view.zw);
    float rise = local.y / max(abs(up.y), 0.3);
    vec4 upright = projectionMatrix * vec4(view.xyz + up * rise, 1.0);
    clip.z = upright.z / upright.w * clip.w;
    return clip;
  }
`;

/**
 * Sprite silhouette laid flat on the ground, falling away from the viewer to the
 * upper left. Same art, no shadow map.
 */
export const CAST_SHADOW = /* glsl */ `
  vec4 groundShadow(vec3 anchor, vec2 local) {
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    right = normalize(right);
    vec3 away = vec3(right.z, 0.0, -right.x);
    vec3 fall = away * 0.42 - right * 0.4;
    vec3 p = anchor + right * local.x + fall * local.y;
    p.y += 0.018;
    return projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;

export const FOG_VERTEX = /* glsl */ `
  varying float vFogDepth;
`;
export const FOG_FRAGMENT = /* glsl */ `
  varying float vFogDepth;
  uniform vec3 uFogColor;
  uniform vec2 uFogRange;
  vec3 applyFog(vec3 c) {
    return mix(c, uFogColor, smoothstep(uFogRange.x, uFogRange.y, vFogDepth));
  }
`;

/** Scenery in front of a unit gets a hole around it: call veil() with the middle of the piece on the screen. */
export const VEIL_VERTEX = /* glsl */ `
  uniform vec4 uFocus[${MAX_FOCUS}];
  uniform float uAspect;
  varying vec3 vVeil; // offset from the hidden unit in hole radii, z = 1 when hiding one
  void veil(vec2 middle, float depth) {
    // Find the unit this piece hides most, if any. Runs per vertex, so it is cheap.
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${MAX_FOCUS}; i++) {
      vec4 unit = uFocus[i];
      if (unit.w <= 0.0) break; // the units come first, the rest is empty
      if (depth > unit.z - 0.25) continue;
      float d = length((middle - unit.xy) * square);
      if (d < nearest) {
        nearest = d;
        vVeil = vec3((gl_Position.xy / gl_Position.w - unit.xy) * square / unit.w, 1.0);
      }
    }
  }
`;
export const VEIL_FRAGMENT = /* glsl */ `
  varying vec3 vVeil;
  bool seenThrough() {
    if (vVeil.z < 0.5) return false;
    float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
    vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
    float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
    return hole * 0.8 > dither;
  }
`;
