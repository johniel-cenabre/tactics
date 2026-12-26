// Geometry and render state common to all sprite layers.

import * as THREE from 'three';

/**
 * Unit quad standing on its anchor: x in [-0.5, 0.5], y in [0, 1]. Extra rows let a
 * vertex shader bend it smoothly.
 */
export function createSpriteQuad(rows = 1) {
  const pos = [], index = [];
  for (let r = 0; r <= rows; r++) {
    pos.push(-0.5, r / rows, 0, 0.5, r / rows, 0);
    if (r) { const b = (r - 1) * 2; index.push(b, b + 1, b + 3, b, b + 3, b + 2); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  return geo;
}

/** Flat shadows never stack: the stencil lets each pixel darken only once per frame. */
export const SHADOW_STATE = {
  transparent: true,
  depthWrite: false,
  stencilWrite: true,
  stencilRef: 1,
  stencilFunc: THREE.NotEqualStencilFunc,
  stencilZPass: THREE.ReplaceStencilOp,
};
