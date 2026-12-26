// Level auras: a faint shimmer rising around each unit, colored by its level. All
// units share one instanced draw call and the movement runs entirely on the GPU.

import * as THREE from 'three';
import { LEVEL_AURA } from '../data/battle-fx.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';

const CAPACITY = 64;

const VERTEX = /* glsl */ `
  attribute vec4 aAnchor; // feet position, height off the ground
  attribute vec4 aLook;   // color, strength
  attribute float aPhase;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  ${BILLBOARD}
  void main() {
    vUv = vec2(position.x * 2.0, position.y);
    vLook = aLook;
    vPhase = aPhase;
    vec2 local = vec2(position.x * 1.7, position.y * 2.1 - 0.36 + aAnchor.w);
    gl_Position = billboard(aAnchor.xyz, local);
    // Nudged forward so the ground at the feet doesn't cut it off; units draw later
    // and still cover it.
    gl_Position.z = billboard(aAnchor.xyz, vec2(local.x, max(local.y, 0.0))).z - 0.0007 * gl_Position.w;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec4 vLook;
  varying float vPhase;
  void main() {
    float t = uTime + vPhase;
    float x = vUv.x, y = vUv.y;
    // Tongues of light climb and drift inside a soft, body-shaped glow.
    float drift = x + 0.09 * sin(y * 7.0 - t * 2.2) + 0.05 * sin(y * 15.0 - t * 3.7);
    float body = exp(-drift * drift * 7.0) * smoothstep(0.06, 0.24, y) * pow(1.0 - y, 1.3);
    float wisps = 0.5 + 0.5 * sin(drift * 13.0 + 1.6 * sin(y * 6.0 - t * 2.6) + vPhase);
    float pool = exp(-(x * x * 6.0 + pow((y - 0.165) * 13.0, 2.0)));
    float pulse = 0.86 + 0.14 * sin(t * 1.9);
    float a = (body * (0.5 + 0.7 * wisps * y) + pool * 0.4) * vLook.a * pulse;
    a = min(a, 1.0);
    gl_FragColor = vec4(vLook.rgb * a, a * 0.7); // partly covering, so the hue survives on green grass
  }
`;

export class Auras {
  constructor(scene) {
    const quad = createSpriteQuad();
    const geo = new THREE.InstancedBufferGeometry();
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    const attr = (name, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * size), size);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
      return a;
    };
    this._anchor = attr('aAnchor', 4);
    this._look = attr('aLook', 4);
    this._phase = attr('aPhase', 1);
    geo.instanceCount = 0;
    this._geo = geo;
    this._color = new THREE.Color();
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uTime: sharedUniforms.uTime },
      transparent: true, premultipliedAlpha: true, depthWrite: false,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 3; // over ground shadows, under the units
    mesh.raycast = () => {};
    scene.add(mesh);
  }

  /** Follow the units. `figures` maps unit id → SpriteFigure carrying its `level`. */
  update(figures) {
    let i = 0;
    for (const [id, fig] of figures) {
      const aura = LEVEL_AURA[fig.level];
      if (!aura || fig.dying || i === CAPACITY) continue;
      const { x, y, z } = fig.position;
      this._anchor.setXYZW(i, x + fig.body.position.x, y, z + fig.body.position.z, fig.uniforms.uPose.value.w);
      this._color.setHex(aura.color, THREE.LinearSRGBColorSpace);
      this._look.setXYZW(i, this._color.r, this._color.g, this._color.b, aura.strength);
      this._phase.setX(i, (id * 1.7) % 6.283);
      i++;
    }
    this._geo.instanceCount = i;
    this._anchor.needsUpdate = this._look.needsUpdate = this._phase.needsUpdate = true;
  }
}
