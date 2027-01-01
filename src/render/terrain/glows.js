// The light of a stage's lamps and fires: a halo around each flame and a pool on the ground
// below it, flickering. One instanced draw call; stronger the darker the land is.

import * as THREE from 'three';
import { TILE_SIZE } from '../../config.js';
import { GLOWS } from '../../data/stage-looks.js';
import { BILLBOARD } from '../sprites/shader-chunks.js';
import { createSpriteQuad } from '../sprites/quad.js';
import { sharedUniforms } from '../sprites/shared-uniforms.js';
import { tileSurfaceY } from './ground-mesh.js';
import { propsOf } from './props.js';

const VERTEX = /* glsl */ `
  attribute vec3 aAt;
  attribute vec4 aGlow; // reach, height, phase, 1 for the pool on the ground
  attribute vec3 aColor;
  uniform float uTime;
  uniform vec3 uDaylight;
  varying vec2 vUv;
  varying vec3 vColor;
  ${BILLBOARD}
  void main() {
    vec2 q = vec2(position.x, position.y - 0.5) * 2.0;
    vUv = q;
    float flicker = 0.88 + 0.08 * sin(uTime * 7.3 + aGlow.z) + 0.06 * sin(uTime * 12.1 + aGlow.z * 2.3);
    float dark = clamp(1.5 - dot(uDaylight, vec3(0.333)), 0.35, 1.0);
    vColor = aColor * flicker * dark * (aGlow.w > 0.5 ? 0.42 : 0.5);
    if (aGlow.w > 0.5) gl_Position = projectionMatrix * viewMatrix * vec4(aAt + vec3(q.x, 0.02, q.y) * aGlow.x, 1.0);
    else gl_Position = billboard(aAt, q * aGlow.x * 0.55 + vec2(0.0, aGlow.y));
  }
`;
const FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  void main() {
    float fall = max(0.0, 1.0 - length(vUv));
    gl_FragColor = vec4(vColor * fall * fall, 1.0);
  }
`;

export function buildGlows(world, stage) {
  const kinds = { ...GLOWS, ...stage.look.glows }, at = [], glow = [], tint = [], color = new THREE.Color();
  const hw = (world.w * TILE_SIZE) / 2, hh = (world.h * TILE_SIZE) / 2;
  propsOf(world, stage).filter((p) => kinds[p.kind]).forEach((p, i) => {
    const [hex, reach, height] = kinds[p.kind];
    for (const pool of [0, 1]) {
      at.push((p.x + 0.5 + p.dx) * TILE_SIZE - hw, tileSurfaceY(world, p.x, p.y) + p.up, (p.y + 0.5 + p.dz) * TILE_SIZE - hh);
      glow.push(reach, height, i * 1.7, pool);
      tint.push(...color.setHex(hex, THREE.LinearSRGBColorSpace).toArray());
    }
  });
  if (!at.length) return new THREE.Group();
  const quad = createSpriteQuad(), geo = new THREE.InstancedBufferGeometry();
  geo.instanceCount = at.length / 3;
  geo.setIndex(quad.index);
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at), 3));
  geo.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(glow), 4));
  geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(tint), 3));
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT,
    uniforms: { uTime: sharedUniforms.uTime, uDaylight: sharedUniforms.uDaylight },
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  }));
  mesh.renderOrder = -1; // under tile highlights and units
  mesh.frustumCulled = false;
  mesh.raycast = () => {};
  return mesh;
}
