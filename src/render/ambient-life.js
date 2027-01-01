// What drifts about on a battlefield: leaves and petals on the wind, a few butterflies,
// and now and then the shadows of birds passing overhead. Story stages have their own
// (see data/stage-looks.js): ash and embers, fireflies, mist, rain. All of it is one
// instanced draw call that moves on the GPU. It fills a field around the middle of the
// screen and wraps at its edges, so a handful of sprites is enough for any map.

import * as THREE from 'three';
import { BASE_HEIGHT, TILE_SIZE } from '../config.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';
import { WEATHER } from './terrain/weather.js';

const KINDS = ['leaf', 'petal', 'butterfly', 'bird', 'ash', 'ember', 'firefly', 'mist', 'rain']; // numbered as in the shaders
/** An ordinary battlefield: what there is, how many of each, and the colors they come in. */
const LIFE = [
  ['leaf', 22, [0xd8d24e, 0xb4d44c, 0xf0b83c, 0xe88a34]],
  ['petal', 12, [0xffd3e0, 0xfff3f6, 0xf7a8c4]],
  ['butterfly', 5, [0xffffff, 0xffd84f, 0x8fc4ff]],
  ['bird', 5, [0x0a1028]],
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
    } else if (kind < 3.5) {
      // Birds cross the field together in a loose wedge, then stay away for a while.
      float pass = uTime / 34.0 + 0.6, turn = floor(pass), age = (pass - turn) * 34.0 / 9.0;
      float heading = hash(turn) * 6.283, side = aSeed.x - 0.5;
      vec2 ahead = vec2(cos(heading), sin(heading)), across = vec2(-ahead.y, ahead.x);
      at = uCenter + ahead * ((age - 0.5) * 34.0 - abs(side) * 3.0) + across * (side * 5.0 + (hash(turn + 0.5) - 0.5) * 7.0);
      alpha = age < 1.0 ? 0.34 : 0.0;
      beat = 0.45 + 0.55 * sin(uTime * 9.0 + phase);
      q = ahead * q.y + across * q.x;
      size *= 38.0;
    } else if (kind < 4.5) {
      // Flakes of ash sink slowly, weaving.
      float life = uTime * (0.07 + 0.03 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${FIELD.toFixed(1)} + WIND * age * 4.0 + 0.3 * vec2(sin(age * 19.0 + phase), cos(age * 15.0 + phase)));
      up = mix(2.3, 0.04, age);
      roll = phase + age * 9.0;
      alpha = smoothstep(0.0, 0.1, age) * (1.0 - smoothstep(0.86, 1.0, age)) * 0.85;
      size *= 3.0 + 3.0 * aSeed.y;
    } else if (kind < 5.5) {
      // Sparks rise and burn out.
      float life = uTime * (0.2 + 0.16 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${FIELD.toFixed(1)} + WIND * age * 2.2 + 0.22 * vec2(sin(age * 13.0 + phase), cos(age * 17.0 + phase)));
      up = 0.05 + 2.4 * age;
      alpha = smoothstep(0.0, 0.08, age) * (1.0 - age) * (0.65 + 0.35 * sin(uTime * 17.0 + phase));
      size *= 9.0;
    } else if (kind < 6.5) {
      // Little lights that wander, and glow in their own time.
      float t = uTime + aSeed.z * 50.0;
      at = wrap(aSeed.xy * ${FIELD.toFixed(1)} + 1.6 * vec2(sin(t * 0.21), cos(t * 0.17)) + 0.4 * vec2(sin(t * 0.9), cos(t * 0.7)));
      up = 0.55 + 0.35 * sin(t * 0.6 + phase);
      alpha = smoothstep(-0.2, 0.9, sin(t * 1.1 + phase));
      size *= 15.0;
    } else if (kind < 7.5) {
      // Banks of mist creep along the ground.
      at = wrap(aSeed.xy * ${FIELD.toFixed(1)} + WIND * uTime * (0.16 + 0.14 * aSeed.z));
      up = 0.16 + 0.1 * aSeed.y;
      alpha = 0.3 + 0.1 * sin(uTime * 0.3 + phase);
      size *= 150.0 + 110.0 * aSeed.z;
    } else {
      // Rain: every drop falls somewhere new.
      float life = uTime * (1.5 + 0.5 * aSeed.y) + aSeed.z * 7.0, turn = floor(life), age = life - turn, seed = aSeed.x * 91.0 + turn;
      at = wrap(vec2(hash(seed), hash(seed + 0.37)) * ${FIELD.toFixed(1)});
      up = mix(3.4, 0.0, age);
      roll = 0.14;
      alpha = 0.5;
      size *= 24.0;
    }
    vec2 rim = abs(at - uCenter) / ${(FIELD / 2).toFixed(1)}, edge = uBoard - abs(at);
    if (abs(kind - 3.0) > 0.5) alpha *= 1.0 - smoothstep(0.82, 1.0, max(rim.x, rim.y));
    alpha *= smoothstep(0.0, kind > 6.5 && kind < 7.5 ? 2.0 : 0.6, min(edge.x, edge.y));
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = vec4(kind > 4.5 && kind < 6.5 ? aColor : aColor * uDaylight, alpha); // sparks and fireflies bring their own light
    vLook = vec2(kind, kind > 6.5 && kind < 7.5 ? phase : beat);
    vec3 anchor = vec3(at.x, ${GROUND.toFixed(3)}, at.y);
    if (alpha < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // off the screen
    else if (kind > 2.5 && kind < 3.5 || kind > 6.5 && kind < 7.5) gl_Position = projectionMatrix * viewMatrix * vec4(anchor + vec3(q.x, 0.0, q.y) * size, 1.0);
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
  /** The story stages' own: ash, embers, fireflies, mist and rain. */
  void glimmer() {
    float far = length(vUv), a = vColor.a, light = 1.0; // light 0 adds to what is behind instead of covering it
    if (vLook.x < 4.5) a *= step(max(abs(vUv.x), abs(vUv.y)), 0.8);
    else if (vLook.x < 5.5) { a *= far < 0.3 ? 1.0 : 0.5 * pow(max(0.0, 1.0 - far), 2.0); light = 0.0; }
    else if (vLook.x < 6.5) { a *= far < 0.16 ? 1.0 : 0.6 * pow(max(0.0, 1.0 - far), 2.0); light = 0.0; }
    else if (vLook.x < 7.5) {
      float wisp = 0.6 + 0.4 * sin(vUv.x * 5.0 + vLook.y) * sin(vUv.y * 7.0 - vLook.y * 2.0);
      a *= pow(max(0.0, 1.0 - far), 1.4) * wisp;
    } else a *= step(abs(vUv.x), 0.05) * smoothstep(-1.0, 0.6, vUv.y);
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor.rgb * a, a * light); // premultiplied
  }
  void main() {
    if (vLook.x > 3.5) { glimmer(); return; }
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
    this._life = LIFE;
    this.mesh = new THREE.Mesh(this._populate(LIFE), new THREE.ShaderMaterial({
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

  /** Change what drifts about: a list of [kind, how many, colors], or nothing for the usual. */
  dress(life = LIFE) {
    if (life === this._life) return;
    this._life = life;
    this.mesh.geometry.dispose();
    this.mesh.geometry = this._populate(life);
  }

  _populate(life) {
    const seeds = [], tints = [], color = new THREE.Color();
    for (const [kind, count, colors] of life) {
      for (let i = 0; i < count; i++) {
        seeds.push((i + Math.random()) / count, Math.random(), Math.random(), KINDS.indexOf(kind));
        tints.push(...color.setHex(colors[i % colors.length], THREE.LinearSRGBColorSpace).toArray());
      }
    }
    const quad = createSpriteQuad(), geo = new THREE.InstancedBufferGeometry();
    geo.instanceCount = tints.length / 3;
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 4));
    geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(tints), 3));
    return geo;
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
