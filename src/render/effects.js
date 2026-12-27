// Battle effects: slashes, impacts, magic, projectiles and particles. All live in
// one instanced mesh with a fixed pool of slots, so any number of effects costs a
// single draw call and nothing is allocated on the GPU mid-battle.

import * as THREE from 'three';
import { TILE_SIZE } from '../config.js';
import { FX_SPRITES, FX_ATLAS_SIZE, FX_ART_SCALE } from '../data/fx-sprites.js';
import { linear, easeOutQuad } from '../core/tween.js';
import { loadSpriteTexture } from './sprites/assets.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';

const SLOTS = 160;
const UNIT_PER_PX = TILE_SIZE / 32 / FX_ART_SCALE;
const TAU = Math.PI * 2;
const CHEST = 0.62;

const VERTEX = /* glsl */ `
  attribute vec3 aAnchor;
  attribute vec4 aRect;
  attribute vec4 aShape;  // width, height (world units), roll, 1 = lies on the ground
  attribute vec4 aColor;  // rgb + opacity
  attribute vec2 aKind;   // 1 = glow ramp / 0 = item in its own colors; height above the ground
  varying vec2 vPx;
  varying vec4 vColor;
  varying float vGlow;
  ${BILLBOARD}
  void main() {
    vPx = aRect.xy + vec2(position.x + 0.5, 1.0 - position.y) * aRect.zw;
    vColor = aColor;
    vGlow = aKind.x;
    vec2 local = vec2(position.x, position.y - 0.5) * aShape.xy;
    float c = cos(aShape.z), s = sin(aShape.z);
    local = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
    if (aShape.w > 0.5) {
      gl_Position = projectionMatrix * viewMatrix * vec4(aAnchor + vec3(local.x, 0.0, -local.y), 1.0);
    } else {
      // Height is measured up the screen, like the hero sprites, so an effect at
      // chest height meets the chest from any camera angle.
      gl_Position = billboard(aAnchor, local + vec2(0.0, aKind.y));
      gl_Position.z -= 0.0005 * gl_Position.w; // win ties against the unit it hits
    }
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec4 vColor;
  varying float vGlow;
  void main() {
    vec4 t = texture2D(uMap, vPx / vec2(${FX_ATLAS_SIZE[0]}.0, ${FX_ATLAS_SIZE[1]}.0));
    if (t.a < 0.02) discard;
    float ramp = t.r / t.a;
    vec3 lit = mix(vColor.rgb * (0.4 + 0.8 * ramp), vec3(1.0), smoothstep(0.75, 1.0, ramp) * 0.72) * t.a;
    vec3 own = t.rgb * vColor.rgb;
    float a = vColor.a;
    // Premultiplied output: glows lean additive, items cover what is behind them.
    gl_FragColor = vec4(mix(own, lit, vGlow) * a, t.a * a * mix(1.0, 0.6, vGlow));
  }
`;

const GLOWING = new Set(['slash', 'claw', 'hit', 'stab', 'ripple', 'sigil', 'orb', 'twinkle', 'plus', 'puff', 'pillar', 'bubble', 'cursor', 'chevron']);

export class Effects {
  constructor(sceneView, tween) {
    this.view = sceneView;
    this.tween = tween;
    this._free = Array.from({ length: SLOTS }, (_, i) => SLOTS - 1 - i);
    this._color = new THREE.Color();

    const quad = createSpriteQuad();
    const geo = new THREE.InstancedBufferGeometry();
    geo.instanceCount = 0;
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    const attr = (name, size) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(SLOTS * size), size);
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(name, a);
      return a;
    };
    this._attrs = {
      anchor: attr('aAnchor', 3), rect: attr('aRect', 4), shape: attr('aShape', 4),
      color: attr('aColor', 4), kind: attr('aKind', 2),
    };
    this._geo = geo;
    this._live = 0;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { uMap: { value: null } },
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.Mesh(geo, material);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 10;
    this.mesh.raycast = () => {};
    sceneView.scene.add(this.mesh);
    loadSpriteTexture('fx.webp')
      .then((tex) => { material.uniforms.uMap.value = tex; this._ready = true; this._refresh(); })
      .catch((err) => console.error('[effects] art failed to load', err));
  }

  _refresh() {
    this.mesh.visible = !!this._ready && this._live > 0;
    this._geo.instanceCount = this.mesh.visible ? SLOTS : 0;
  }

  /**
   * Claim a slot. The returned sprite is moved with set() and must be freed.
   * Returns null when the pool is exhausted: effects are decoration, never required.
   */
  sprite(name, { color = 0xffffff } = {}) {
    const slot = this._free.pop();
    if (slot == null) return null;
    this._live++;
    this._refresh();
    const { anchor, rect, shape, color: tint, kind } = this._attrs;
    const cells = FX_SPRITES[name];
    this._color.setHex(color, THREE.LinearSRGBColorSpace);
    const { r, g, b } = this._color;
    const glow = GLOWING.has(name) ? 1 : 0;
    return {
      /** Ground point plus `up` (height on screen); `t` picks the animation frame. */
      set: (x, y, z, { up = 0, scale = 1, stretch = 1, roll = 0, alpha = 1, t = 0, flat = false } = {}) => {
        const c = cells[Math.min(cells.length - 1, Math.floor(t * cells.length))];
        anchor.setXYZ(slot, x, y, z);
        kind.setXY(slot, glow, up);
        rect.setXYZW(slot, ...c);
        shape.setXYZW(slot, c[2] * UNIT_PER_PX * scale, c[3] * UNIT_PER_PX * scale * stretch, roll, flat ? 1 : 0);
        tint.setXYZW(slot, r, g, b, alpha);
        anchor.needsUpdate = kind.needsUpdate = rect.needsUpdate = shape.needsUpdate = tint.needsUpdate = true;
      },
      free: () => {
        shape.setXYZW(slot, 0, 0, 0, 0);
        shape.needsUpdate = true;
        this._free.push(slot);
        this._live--;
        this._refresh();
      },
    };
  }

  /** Play a sprite for a while; `at(t)` returns { x, y, z, ...set options } per frame. */
  play(name, duration, at, { color, delay = 0 } = {}) {
    const start = () => {
      const s = this.sprite(name, { color });
      if (!s) return;
      const update = (t) => { const p = at(t); s.set(p.x, p.y, p.z, { t, ...p }); };
      update(0);
      this.tween.add({ duration, ease: linear, onUpdate: update, onComplete: s.free });
    };
    if (delay > 0) this.tween.add({ duration: delay, onUpdate() {}, onComplete: start });
    else start();
  }

  // --- ready-made effects, all placed by world position ---

  /** Screen-space angle of a ground direction, so slashes point at their target. */
  screenAngle(dx, dz) {
    const e = this.view.camera.matrixWorldInverse.elements;
    return Math.atan2(e[1] * dx + e[9] * dz, e[0] * dx + e[8] * dz);
  }

  slash(pos, dx, dz, { color = 0xbfe0ff, claw = false, mirrored = false, scale = 1 } = {}) {
    const roll = this.screenAngle(dx, dz) + (mirrored ? Math.PI : 0);
    const name = claw ? 'claw' : 'slash';
    this.play(name, claw ? 260 : 240, () => ({
      x: pos.x, y: pos.y, z: pos.z, up: CHEST, roll: claw ? (mirrored ? Math.PI / 2 : 0) : roll,
      scale: scale * (claw ? 0.95 : 0.85), stretch: mirrored && !claw ? -1 : 1,
    }), { color });
  }

  stab(pos, dx, dz, { color = 0xd8ecff } = {}) {
    const roll = this.screenAngle(dx, dz);
    this.play('stab', 260, () => ({ x: pos.x, y: pos.y, z: pos.z, up: CHEST, roll, scale: 0.95 }), { color });
  }

  /** The blow of a damage skill, struck in light: big, layered and bursting out the far side. */
  lightBlow(style, pos, dx, dz, { color, accent, scale = 1 }) {
    const angle = this.screenAngle(dx, dz);
    const stroke = (sprite, delay, duration, look, tint) => this.play(sprite, duration, (t) => ({
      x: pos.x, y: pos.y, z: pos.z, up: CHEST, ...look, alpha: Math.min(1, (1 - t) * 3),
    }), { color: tint, delay });
    if (style === 'claw') {
      for (const [i, roll] of [-0.35, 0.95, 0.2].entries()) stroke('claw', i * 75, 300, { roll, scale: (1.5 + i * 0.25) * scale }, i === 1 ? accent : color);
    } else if (style === 'stab') {
      for (const [i, tilt] of [0.16, -0.16, 0].entries()) stroke('stab', i * 60, 280, { roll: angle + tilt, scale: (1.3 + i * 0.35) * scale, stretch: 0.8 }, i < 2 ? accent : color);
    } else {
      stroke('slash', 0, 280, { roll: angle + 0.5, scale: 1.4 * scale }, color);
      stroke('slash', 85, 300, { roll: angle + Math.PI - 0.5, scale: 1.55 * scale, stretch: -1 }, accent);
      stroke('stab', 60, 260, { roll: angle + 0.75, scale: 1.7 * scale, stretch: 0.45 }, 0xffffff);
    }
    this.shards(pos, angle, { colors: [color, accent], reach: scale });
  }

  /** Slivers of light flying off in a fan around a direction on screen. */
  shards(pos, angle, { colors, count = 7, reach = 1 }) {
    const e = this.view.camera.matrixWorldInverse.elements; // its first row is the screen's right
    for (let i = 0; i < count; i++) {
      const a = angle + ((i + Math.random()) / count - 0.5) * 2.2, far = reach * (0.8 + Math.random() * 0.7);
      this.play('stab', 260 + Math.random() * 160, (t) => {
        const d = 0.25 + far * easeOutQuad(t), along = Math.cos(a) * d;
        return { x: pos.x + e[0] * along, y: pos.y, z: pos.z + e[8] * along, up: CHEST + Math.sin(a) * d, roll: a, scale: 0.42 * (1 - 0.4 * t), alpha: 1 - t * t, t: 0.35 };
      }, { color: colors[i % colors.length], delay: 40 });
    }
  }

  /** A sparkle on the weapon: the blow is coming. */
  glint(pos, { color = 0xffffff, up = 0.75 } = {}) {
    this.play('hit', 260, (t) => ({ x: pos.x, y: pos.y, z: pos.z, up, roll: 0.4 + t * 0.8, scale: 0.5, t: 0.1 + t * 0.6, alpha: 1 - t * t }), { color });
    this.play('twinkle', 300, (t) => ({ x: pos.x, y: pos.y, z: pos.z, up, roll: -t * 1.2, scale: 1.7, alpha: 1 - t * t }));
  }

  impact(pos, { color = 0xfff0c0, scale = 1 } = {}) {
    const roll = Math.random() * TAU;
    this.play('hit', 300, () => ({ x: pos.x, y: pos.y, z: pos.z, up: CHEST, roll, scale: 0.8 * scale }), { color });
    this.burst(pos, { color, count: 4, spread: 0.55 });
  }

  /** Sparks thrown outwards that fall back down. */
  burst(pos, { color = 0xffffff, count = 6, spread = 0.7, sprite = 'twinkle' } = {}) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * TAU, v = spread * (0.5 + Math.random() * 0.7), lift = 0.5 + Math.random() * 0.5;
      this.play(sprite, 380 + Math.random() * 160, (t) => ({
        x: pos.x + Math.cos(a) * v * t, z: pos.z + Math.sin(a) * v * t,
        y: pos.y, up: CHEST + lift * t - 1.1 * t * t, scale: 0.5, alpha: 1 - t * t,
      }), { color });
    }
  }

  dust(pos, scale = 1) {
    for (const side of [-1, 1]) {
      this.play('puff', 340, (t) => ({ x: pos.x + side * (0.12 + t * 0.2), y: pos.y, z: pos.z, up: 0.1 + t * 0.12, scale: 0.6 * scale, alpha: 0.7 }), { color: 0xd9c8a4 });
    }
  }

  /** Magic circle under a caster. */
  sigil(pos, duration, color) {
    this.play('sigil', duration, (t) => ({
      x: pos.x, y: pos.y + 0.03, z: pos.z, flat: true, roll: t * 1.6,
      scale: 0.42 + 0.16 * easeOutQuad(Math.min(1, t * 3)), alpha: Math.min(1, t * 6, (1 - t) * 4),
    }), { color });
    this.rise(pos, { color, count: 7, duration });
  }

  /** Motes drifting upwards: charging, healing, buffs. */
  rise(pos, { color = 0xffffff, count = 8, duration = 600, sprite = 'twinkle', radius = 0.42 } = {}) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + Math.random(), r = radius * (0.5 + Math.random() * 0.5);
      this.play(sprite, duration * 0.6, (t) => ({
        x: pos.x + Math.cos(a) * r, z: pos.z + Math.sin(a) * r, y: pos.y, up: 0.1 + t * 1.25,
        scale: sprite === 'plus' ? 0.75 : 0.55, alpha: Math.min(1, (1 - t) * 2.5),
      }), { color, delay: (i / count) * duration * 0.4 });
    }
  }

  ripple(pos, { color = 0xffffff, scale = 1 } = {}) {
    this.play('ripple', 380, () => ({ x: pos.x, y: pos.y + 0.03, z: pos.z, flat: true, scale: 0.8 * scale }), { color });
  }

  /** Column of light: level up, resurrection, holy damage. */
  pillar(pos, { color = 0xffe28a, duration = 700 } = {}) {
    this.play('pillar', duration, (t) => ({
      x: pos.x, y: pos.y, z: pos.z, up: 1.5, scale: 0.9, alpha: Math.min(1, t * 5, (1 - t) * 2.5) * 0.7,
    }), { color });
    this.ripple(pos, { color });
  }

  /**
   * Fly a sprite between two ground points at chest height; resolves on arrival.
   * `comet`, a pair of colors, gives it a tail and a halo of light;
   * `onMove(x, y, z, up, t)` follows it.
   */
  projectile(name, from, to, { color, speed = 13, arc = 0, spin = 0, trail = null, scale = 1, comet = null, onMove = null } = {}) {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
    const duration = Math.max(160, (Math.hypot(dx, dz) / speed) * 1000);
    const angle = this.screenAngle(dx, dz);
    const dip = Math.sign(Math.cos(angle)) || 1;
    const tail = comet && this.sprite('stab', { color: comet[0] });
    const halo = comet && this.sprite('orb', { color: comet[1] });
    const s = this.sprite(name, { color: GLOWING.has(name) ? color : undefined });
    const sparkle = comet ? 0.05 : 0.09; // share of the flight between two sparkles
    const ux = dx / (Math.hypot(dx, dz) || 1), uz = dz / (Math.hypot(dx, dz) || 1);
    let last = 0;
    return new Promise((resolve) => {
      this.tween.add({
        duration,
        ease: linear,
        onUpdate: (t) => {
          const x = from.x + dx * t, y = from.y + dy * t, z = from.z + dz * t;
          const up = CHEST + arc * 4 * t * (1 - t);
          onMove?.(x, y, z, up, t);
          const heading = angle + arc * (1 - 2 * t) * dip;
          s?.set(x, y, z, { up, t: (t * 3) % 1, roll: spin ? t * spin : heading, scale: 0.9 * scale });
          const reach = Math.min(1, t * 5); // the tail grows out of the hand
          halo?.set(x, y, z, { up, t: (t * 5) % 1, scale: 1.5 + 0.15 * Math.sin(t * 40), alpha: 0.55 });
          tail?.set(x - ux * 0.75 * reach, y, z - uz * 0.75 * reach, { up, t: 0.35, roll: heading, scale: 0.4 + 0.75 * reach, stretch: 0.9, alpha: 0.9 });
          if (trail != null && t - last > sparkle) {
            last = t;
            this.play('twinkle', 260, (k) => ({ x, y, z, up, scale: 0.6 * scale * (1 - k * 0.5), alpha: 1 - k }), { color: trail });
          }
        },
        onComplete: () => { for (const part of [s, halo, tail]) part?.free(); resolve(); },
      });
    });
  }
}
