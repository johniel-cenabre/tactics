// Dust kicked up by feet, landings and blows, in the color of the ground it comes from.
// A puff is written into the pool once, when it is kicked up; from then on the GPU does
// the flying, so any amount of dust costs one draw call, and none while the air is clear.

import * as THREE from 'three';
import { worldPointToTileCoords } from '../world/grid.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';
import { materialAt } from './terrain/ground-painter.js';
import { WEATHER } from './terrain/weather.js';

const CAPACITY = 128; // the oldest puffs make way for new ones
const RENDER_ORDER = 6; // over the units, whose depth still hides what is behind them
const COLORS = { grass: 0xcdc79b, dirt: 0xd9b487, water: 0xd6ecf2, stoneRed: 0xd8bcb4, stoneBlue: 0xbcc4da, stoneGold: 0xe2cf9c };
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

const VERTEX = /* glsl */ `
  attribute vec4 aBirth; // where it rose (x, y, z) and when
  attribute vec4 aThrow; // speed over the ground (x, z), height it climbs, seconds it lasts
  attribute vec4 aLook;  // color, size
  uniform vec3 uDaylight;
  varying vec2 vUv;      // -1..1 across the puff
  varying vec3 vColor;
  varying vec3 vPuff;    // age 0..1, art pixels across, seed
  ${WEATHER}
  ${BILLBOARD}
  void main() {
    float seconds = uTime - aBirth.w, age = seconds / aThrow.w;
    vUv = vec2(position.x, position.y - 0.5) * 2.0;
    vColor = aLook.rgb * uDaylight;
    if (age < 0.0 || age >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } // spent
    float glide = 1.0 - exp(-5.0 * seconds); // off quickly, then held back by the air
    vec2 at = aBirth.xz + aThrow.xy * glide * 0.2 + WIND * 0.3 * seconds * age;
    float size = aLook.w * (0.45 + 0.55 * glide + 0.25 * age);
    vPuff = vec3(age, floor(size * 32.0) + 1.0, fract(aBirth.w * 7.3 + aThrow.x));
    gl_Position = billboard(vec3(at.x, aBirth.y, at.y), vUv * 0.5 * size + vec2(0.0, size * 0.32 + aThrow.z * glide));
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vColor;
  varying vec3 vPuff;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec2 cell = floor((vUv * 0.5 + 0.5) * vPuff.y), p = (cell + 0.5) / vPuff.y * 2.0 - 1.0; // drawn in art pixels
    float side = vPuff.z * 1.2 - 0.6; // three billows, never quite the same
    float body = min(length(p + vec2(0.0, 0.18)) - 0.66, min(length(p - vec2(-0.42 + side * 0.3, -0.12)) - 0.5, length(p - vec2(0.36, 0.2 + side * 0.3)) - 0.52));
    if (body > 0.0 || hash(cell + vPuff.z) < smoothstep(0.42, 1.0, vPuff.x) * (1.2 + body)) discard; // crumbles from the rim
    float shade = p.y + 0.5 * p.x * side > 0.12 ? 1.0 : p.y > -0.4 ? 0.88 : 0.74;
    float a = 0.8 * (1.0 - 0.55 * vPuff.x);
    gl_FragColor = vec4(vColor * shade * a, a); // premultiplied
  }
`;

export class Dust {
  constructor(view) {
    this.view = view;
    this._next = 0;
    this._clearAt = -1; // when the last puff is gone, on the shader's clock
    this._color = new THREE.Color();
    const quad = createSpriteQuad(), geo = new THREE.InstancedBufferGeometry();
    geo.instanceCount = CAPACITY;
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    const attr = (name) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * 4).fill(-1), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
      return a;
    };
    this._birth = attr('aBirth');
    this._throw = attr('aThrow');
    this._look = attr('aLook');
    this.mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uTime: sharedUniforms.uTime, uDaylight: sharedUniforms.uDaylight },
      transparent: true, premultipliedAlpha: true, depthWrite: false,
    }));
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = RENDER_ORDER;
    this.mesh.raycast = () => {};
    view.scene.add(this.mesh);
    view.frameHooks.push(() => { this.mesh.visible = sharedUniforms.uTime.value < this._clearAt; });
  }

  /**
   * Kick up a few puffs: outwards all around, or in a fan along (dx, dz).
   * @param {number} o.size 1 = a fighter landing
   * @param {number} o.pace playback speed, so dust settles as fast as the rest of the battle
   */
  kick(pos, { size = 1, count = 4, dx = 0, dz = 0, pace = 1 } = {}) {
    if (REDUCED_MOTION.matches) return;
    const now = sharedUniforms.uTime.value, aimed = dx !== 0 || dz !== 0, heading = Math.atan2(dz, dx);
    this._color.setHex(this._colorAt(pos), THREE.LinearSRGBColorSpace);
    const { r, g, b } = this._color;
    for (let i = 0; i < count; i++) {
      const share = (i + Math.random()) / count;
      const angle = aimed ? heading + (share - 0.5) * 1.9 : share * Math.PI * 2;
      const speed = size * (1.5 + Math.random() * 1.7), life = (0.5 + Math.random() * 0.35) * (0.7 + 0.3 * size);
      const slot = this._next;
      this._next = (slot + 1) % CAPACITY;
      this._birth.setXYZW(slot, pos.x + Math.cos(angle) * 0.12 * size, pos.y + 0.01, pos.z + Math.sin(angle) * 0.12 * size, now);
      this._throw.setXYZW(slot, Math.cos(angle) * speed, Math.sin(angle) * speed, size * (0.05 + Math.random() * 0.14), life / Math.max(1, pace));
      this._look.setXYZW(slot, r, g, b, (0.34 + Math.random() * 0.2) * (0.5 + 0.5 * size));
      this._clearAt = Math.max(this._clearAt > now + 5 ? 0 : this._clearAt, now + life);
    }
    this._birth.needsUpdate = this._throw.needsUpdate = this._look.needsUpdate = true;
  }

  _colorAt(pos) {
    const { world } = this.view, tile = worldPointToTileCoords(world, pos);
    return COLORS[tile ? materialAt(world, tile.gx, tile.gy) : 'grass'];
  }
}
