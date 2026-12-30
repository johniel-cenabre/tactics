// What drifts about on a battlefield: leaves and petals on the wind, a few butterflies,
// and now and then the shadows of birds passing overhead. All of it is one instanced
// draw call that moves on the GPU. It fills a field around the middle of the screen and
// wraps at its edges, so a handful of sprites is enough for any map.

import * as THREE from 'three';
import { BASE_HEIGHT, TILE_SIZE } from '../config.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';
import { WEATHER } from './terrain/weather.js';

const LEAF = 0, PETAL = 1, BUTTERFLY = 2, BIRD = 3;
/** How many there are, and the colors they come in. */
const LIFE = [
  { kind: LEAF, count: 22, colors: [0xd8d24e, 0xb4d44c, 0xf0b83c, 0xe88a34] },
  { kind: PETAL, count: 12, colors: [0xffd3e0, 0xfff3f6, 0xf7a8c4] },
  { kind: BUTTERFLY, count: 5, colors: [0xffffff, 0xffd84f, 0x8fc4ff] },
  { kind: BIRD, count: 5, colors: [0x0a1028] },
];
const FIELD = 20;        // edge of the square they live in, in world units
const GROUND = BASE_HEIGHT + 0.36; // just above the highest tiles
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

const VERTEX = /* glsl */ `
  attribute vec4 aSeed; // three random numbers and the kind
  attribute vec3 aColor;
  uniform vec2 uCenter; // of the field
  uniform vec2 uBoard;  // half the size of the board
  uniform vec3 uDaylight;
  varying vec2 vUv;     // -1..1 across the sprite
  varying vec4 vColor;
  varying vec2 vLook;   // kind, wing beat
  ${WEATHER}
  ${BILLBOARD}
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  vec2 wrap(vec2 p) { return uCenter + mod(p - uCenter + ${(FIELD / 2).toFixed(1)}, ${FIELD.toFixed(1)}) - ${(FIELD / 2).toFixed(1)}; }

  void main() {
    float kind = aSeed.w, phase = aSeed.z * 6.283;
    vec2 at, q = vec2(position.x, position.y - 0.5);
    float alpha, up = 0.0, roll = 0.0, beat = 1.0, size = ${(TILE_SIZE / 32).toFixed(5)};
    if (kind < 1.5) {
      // Falling: each turn starts somewhere new and is blown downwind while it sinks.
      float life = uTime * (0.13 + 0.05 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn;
      float seed = aSeed.x * 91.0 + turn;
      vec2 weave = vec2(-WIND.y, WIND.x) * 0.4 * sin(age * 11.0 + phase);
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${FIELD.toFixed(1)} + WIND * age * 6.0 + weave);
      up = mix(kind < 0.5 ? 1.9 : 1.0, 0.04, age) + 0.12 * sin(age * 17.0 + phase);
      roll = phase + 1.3 * sin(age * 13.0 + phase);
      alpha = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.84, 1.0, age)) * mix(0.6, 1.0, gustAt(at));
      size *= kind < 0.5 ? 9.0 : 6.0;
    } else if (kind < 2.5) {
      float t = uTime + aSeed.z * 50.0;
      at = wrap(aSeed.xy * ${FIELD.toFixed(1)} + 2.4 * vec2(sin(t * 0.31), cos(t * 0.23)) + 0.35 * vec2(sin(t * 1.9), cos(t * 1.5)));
      up = 0.62 + 0.2 * sin(t * 1.3) + 0.06 * sin(t * 5.0);
      beat = 0.25 + 0.75 * abs(sin(t * 10.0));
      roll = 0.45 * sin(t * 1.9);
      alpha = 1.0;
      size *= 11.0;
    } else {
      // Birds cross the field together in a loose wedge, then stay away for a while.
      float pass = uTime / 34.0 + 0.6, turn = floor(pass), age = (pass - turn) * 34.0 / 9.0;
      float heading = hash(turn) * 6.283, side = aSeed.x - 0.5;
      vec2 ahead = vec2(cos(heading), sin(heading)), across = vec2(-ahead.y, ahead.x);
      at = uCenter + ahead * ((age - 0.5) * 34.0 - abs(side) * 3.0) + across * (side * 5.0 + (hash(turn + 0.5) - 0.5) * 7.0);
      alpha = age < 1.0 ? 0.34 : 0.0;
      beat = 0.45 + 0.55 * sin(uTime * 9.0 + phase);
      q = ahead * q.y + across * q.x;
      size *= 38.0;
    }
    vec2 rim = abs(at - uCenter) / ${(FIELD / 2).toFixed(1)}, edge = uBoard - abs(at);
    if (kind < 2.5) alpha *= 1.0 - smoothstep(0.82, 1.0, max(rim.x, rim.y));
    alpha *= smoothstep(0.0, 0.6, min(edge.x, edge.y));
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = vec4(aColor * uDaylight, alpha);
    vLook = vec2(kind, beat);
    vec3 anchor = vec3(at.x, ${GROUND.toFixed(3)}, at.y);
    if (alpha < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // off the screen
    else if (kind > 2.5) gl_Position = projectionMatrix * viewMatrix * vec4(anchor + vec3(q.x, 0.0, q.y) * size, 1.0);
    else {
      float c = cos(roll), s = sin(roll);
      if (kind > 1.5) q.x *= beat;
      gl_Position = billboard(anchor, vec2(q.x * c - q.y * s, q.x * s + q.y * c) * size + vec2(0.0, up));
    }
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec4 vColor;
  varying vec2 vLook;
  void main() {
    float cells = vLook.x < 0.5 ? 9.0 : vLook.x < 1.5 ? 6.0 : vLook.x < 2.5 ? 11.0 : 19.0; // drawn in art pixels
    vec2 p = (floor((vUv * 0.5 + 0.5) * cells) + 0.5) / cells * 2.0 - 1.0;
    float x = abs(p.x), shade = 1.0;
    bool inside;
    if (vLook.x < 0.5) {
      inside = abs(p.y) < 0.6 * (1.0 - p.x * p.x);
      shade = p.y < -0.1 ? 0.7 : 1.0;
    } else if (vLook.x < 1.5) {
      inside = dot(p, p) < 0.8;
      shade = p.y < -0.2 ? 0.86 : 1.0;
    } else if (vLook.x < 2.5) {
      // Two pairs of wings with dark rims: the upper ones reach up and out.
      float upper = length(vec2(x - 0.52, p.y - 0.42 - 0.35 * (x - 0.52)) / vec2(0.5, 0.46));
      float lower = length(vec2(x - 0.38, p.y + 0.42) / vec2(0.36, 0.42));
      float wing = min(upper, lower);
      bool body = x < 0.1;
      inside = body ? abs(p.y) < 0.6 : wing < 1.0;
      shade = body || wing > 0.78 ? 0.3 : p.y < 0.0 ? 0.86 : 1.0;
    } else {
      inside = abs(p.y - 0.1 + 0.55 * x * x) < 0.3 - 0.22 * x && x < 0.55 + 0.45 * vLook.y || x < 0.14 && abs(p.y) < 0.52;
    }
    if (!inside) discard;
    gl_FragColor = vec4(vColor.rgb * shade, 1.0) * vColor.a; // premultiplied
  }
`;

export class AmbientLife {
  constructor(view) {
    this.view = view;
    this._ahead = new THREE.Vector3();
    const seeds = [], tints = [], color = new THREE.Color();
    for (const { kind, count, colors } of LIFE) {
      for (let i = 0; i < count; i++) {
        seeds.push((i + Math.random()) / count, Math.random(), Math.random(), kind);
        tints.push(...color.setHex(colors[i % colors.length], THREE.LinearSRGBColorSpace).toArray());
      }
    }
    const quad = createSpriteQuad(), geo = new THREE.InstancedBufferGeometry();
    geo.instanceCount = tints.length / 3;
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 4));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(tints), 3));
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT,
      uniforms: { uTime: sharedUniforms.uTime, uDaylight: sharedUniforms.uDaylight, uCenter: { value: new THREE.Vector2() }, uBoard: { value: new THREE.Vector2() } },
      transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide,
    }));
    this.mesh.renderOrder = -1; // under tile highlights and units, so the board stays easy to read
    this.mesh.frustumCulled = false;
    this.mesh.raycast = () => {};
    view.scene.add(this.mesh);
    view.frameHooks.push(() => this._follow());
  }

  /** Keep the field around the ground in the middle of the screen. */
  _follow() {
    this.mesh.visible = !REDUCED_MOTION.matches;
    const { camera, hw, hh } = this.view, { uCenter, uBoard } = this.mesh.material.uniforms;
    const { x, y, z } = camera.position;
    camera.getWorldDirection(this._ahead);
    const reach = this._ahead.y < -0.05 ? (GROUND - y) / this._ahead.y : 0;
    uCenter.value.set(x + this._ahead.x * reach, z + this._ahead.z * reach);
    uBoard.value.set(hw, hh);
  }
}
