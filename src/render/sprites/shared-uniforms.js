// Uniform objects shared by reference across all sprite materials, so a single
// write per frame drives every animated sprite, tree and water tile.

import * as THREE from 'three';

/** How many units scenery steps aside for. */
export const MAX_FOCUS = 24;

export const sharedUniforms = {
  uTime: { value: 0 },
  uFogColor: { value: new THREE.Color() },
  uFogRange: { value: new THREE.Vector2(38, 100) },
  /** Units the scenery must not hide: xy = NDC position, z = view depth, w = NDC radius (0 = off). */
  uFocus: { value: Array.from({ length: MAX_FOCUS }, () => new THREE.Vector4()) },
  uAspect: { value: 1 },
  /** The last shock wave: where it went off (x, z), its age in seconds and its strength. */
  uBlast: { value: new THREE.Vector4() },
  /** Color of the light on the land, and the gentler one on the units (see daylight.js). */
  uDaylight: { value: new THREE.Vector3(1, 1, 1) },
  uUnitLight: { value: new THREE.Vector3(1, 1, 1) },
};
