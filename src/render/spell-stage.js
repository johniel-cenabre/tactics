// The stage for spells and skills: the board darkens, pools of light follow the
// caster, the shot and its target, and sparks stream into the caster's hands.
// Damaging spells get the darkest one, buffs, debuffs and heals the lightest.
//
// The darkness is one screen-sized layer and all sparks are one instanced draw whose
// motion runs on the GPU. Both exist only while the skill lasts.

import * as THREE from 'three';
import { linear } from '../core/tween.js';
import { LIGHT_STRENGTH, SPELL_LIGHT_STRENGTH } from '../data/battle-fx.js';
import { BILLBOARD } from './sprites/shader-chunks.js';
import { createSpriteQuad } from './sprites/quad.js';
import { clamp01, easeOut, lerp } from './motion.js';

const DIM_MS = 260;
const RESTORE_MS = 420;
const FLARE_MS = 360;
const CHEST = 0.62;
const SHADE_ORDER = 8;   // over units and terrain, under the battle effects (10)
const SPARK_ORDER = 11;

const SHADE_VERTEX = /* glsl */ `
  varying vec2 vNdc;
  void main() {
    vNdc = vec2(position.x * 2.0, position.y * 2.0 - 1.0);
    gl_Position = vec4(vNdc, 0.0, 1.0);
  }
`;

const SHADE_FRAGMENT = /* glsl */ `
  uniform vec4 uLights[3]; // xy = screen position, z = radius, w = strength
  uniform vec3 uColor;   // around the attacker and the shot
  uniform vec3 uAccent;  // around the target
  uniform float uDark;
  uniform float uShine;  // strength of the light
  uniform float uAspect;
  varying vec2 vNdc;
  void main() {
    float lit = 0.0;
    vec3 glow = vec3(0.0);
    for (int i = 0; i < 3; i++) {
      vec4 light = uLights[i];
      if (light.w <= 0.0) continue;
      vec2 d = (vNdc - light.xy) * vec2(uAspect, 1.2) / light.z;
      float r = dot(d, d);
      lit = max(lit, light.w * (1.0 - smoothstep(0.12, 1.0, r)));
      glow += (i < 2 ? uColor : uAccent) * light.w * exp(-r * 3.2);
    }
    float a = uDark * (1.0 - min(lit, 1.0));
    vec3 tint = min(glow * min(uDark * 2.0, 1.0) * 0.26 * uShine, 0.42); // color the ground, never bleach it
    gl_FragColor = vec4(vec3(0.02, 0.025, 0.1) * a + tint, a);
  }
`;

const MOTES = 34, ARCS = 7; // plus one glowing core

/** How dark the board gets, how many of the sparks appear and how bright; only spells crackle. */
const STAGES = {
  spell: { darkness: 0.74, sparks: MOTES + ARCS + 1, shine: SPELL_LIGHT_STRENGTH },
  skill: { darkness: 0.42, sparks: 9, shine: LIGHT_STRENGTH },
  support: { darkness: 0.3, sparks: 14, shine: LIGHT_STRENGTH },
};

const SPARK_VERTEX = /* glsl */ `
  attribute vec4 aSeed; // angle, two random numbers, kind: 0 = mote, 1 = arc, 2 = core
  uniform vec3 uAnchor;
  uniform float uUp;
  uniform float uAge;    // seconds since the casting began
  uniform float uCharge; // 0..1
  varying vec2 vUv;      // -1..1 across the quad
  varying vec2 vCells;   // art pixels across the quad, so the light matches the sprites
  varying vec3 vLook;    // kind, brightness, arc shape
  varying float vAccent; // share of the accent color
  ${BILLBOARD}
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    vec2 q = vec2(position.x, position.y - 0.5);
    vUv = q * 2.0;
    vec2 local, size;
    float bright;
    if (aSeed.w < 0.5) {
      // Motes fall inwards on a spiral, faster and longer the closer they get.
      float life = fract(uAge * (0.95 + aSeed.y * 0.8) + aSeed.z);
      float a = aSeed.x + life * 1.7;
      vec2 dir = vec2(cos(a), sin(a));
      float r = mix(1.35, 0.06, life * life) * (0.7 + 0.45 * aSeed.y);
      size = vec2(0.07, mix(0.1, 0.4, life));
      local = dir * r * vec2(1.0, 0.85) + dir * q.y * size.y + vec2(-dir.y, dir.x) * q.x * size.x;
      bright = smoothstep(0.0, 0.2, life) * (1.0 - smoothstep(0.88, 1.0, life)) * smoothstep(0.0, 0.2, uCharge);
    } else if (aSeed.w < 1.5) {
      // Arcs crackle out of the core, jumping to a new place several times a second.
      float beat = floor(uAge * 12.0 + aSeed.y * 9.0);
      float h = hash(beat + aSeed.z * 57.0);
      float a = h * 6.283 + aSeed.x;
      vec2 dir = vec2(cos(a), sin(a));
      size = vec2(0.36, 0.45 + 0.6 * hash(beat * 1.7 + aSeed.y));
      local = dir * position.y * size.y + vec2(-dir.y, dir.x) * q.x * size.x;
      bright = step(0.42, hash(beat * 2.3 + aSeed.x)) * smoothstep(0.2, 0.6, uCharge);
      vLook.z = beat + aSeed.x;
    } else {
      size = vec2(mix(0.15, 1.2, uCharge) * (1.0 + 0.07 * sin(uAge * 34.0)));
      local = q * size;
      bright = smoothstep(0.0, 0.15, uCharge);
    }
    vLook.x = aSeed.w;
    vAccent = aSeed.w < 1.5 ? step(0.55, fract(aSeed.z * 7.0)) : 0.0;
    vLook.y = bright;
    vCells = max(floor(size * 60.0), 4.0);
    gl_Position = billboard(uAnchor, local + vec2(0.0, uUp));
    gl_Position.z -= 0.2 / gl_Position.w; // one unit nearer to the camera at any zoom: in front of the caster
  }
`;

const SPARK_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uShine;
  varying vec2 vUv;
  varying vec2 vCells;
  varying vec3 vLook;
  varying float vAccent;
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    if (vLook.y < 0.01) discard;
    vec2 p = (floor((vUv * 0.5 + 0.5) * vCells) + 0.5) / vCells * 2.0 - 1.0;
    float heat;
    if (vLook.x < 0.5) heat = 1.0 - dot(p, p);
    else if (vLook.x < 1.5) {
      float along = (p.y * 0.5 + 0.5) * 6.0, i = floor(along);
      float bend = mix(hash(i + vLook.z), hash(i + 1.0 + vLook.z), along - i) * 2.0 - 1.0;
      float off = abs(p.x - bend * 0.7 * (1.0 - p.y * p.y));
      heat = (1.0 - smoothstep(0.04, 0.3, off)) * (1.0 - 0.6 * (p.y * 0.5 + 0.5));
    } else {
      float r = length(p);
      heat = pow(max(1.0 - r, 0.0), 1.6) * 1.5;
    }
    heat *= vLook.y;
    if (heat <= 0.02) discard;
    vec3 hue = mix(uColor, uAccent, vAccent);
    vec3 c = mix(hue, vec3(1.0), smoothstep(0.95, 1.5, heat) * 0.5); // neon: only the very core pales
    float a = min(heat * 1.15, 1.0);
    gl_FragColor = vec4(c * a, a * 0.7) * uShine;
  }
`;

const layer = (options) => new THREE.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, ...options });

export class SpellStage {
  constructor(view, tween) {
    this.view = view;
    this.tween = tween;
    this._darkness = 0;
    this._fade = null;
    /** Light pools: ground position, height, radius in world units and strength. */
    this.lights = [2.1, 1.7, 1.9].map((radius) => ({ at: new THREE.Vector3(), up: CHEST, radius, strength: 0 }));
    this._point = new THREE.Vector3();
    this._up = new THREE.Vector3();
    this.shade = this._addShade();
    this.sparks = this._addSparks();
    view.frameHooks.push(() => { if (this.shade.visible) this._placeLights(); });
  }

  _addShade() {
    const mesh = new THREE.Mesh(createSpriteQuad(), layer({
      vertexShader: SHADE_VERTEX, fragmentShader: SHADE_FRAGMENT, depthTest: false,
      uniforms: {
        uLights: { value: this.lights.map(() => new THREE.Vector4()) },
        uColor: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() }, uDark: { value: 0 }, uAspect: { value: 1 },
        uShine: { value: 0 },
      },
    }));
    mesh.renderOrder = SHADE_ORDER;
    return this._add(mesh);
  }

  _addSparks() {
    const quad = createSpriteQuad(), geo = new THREE.InstancedBufferGeometry();
    const seeds = [];
    for (let i = 0; i < MOTES; i++) seeds.push(Math.random() * 6.283, Math.random(), Math.random(), 0);
    for (let i = 0; i < ARCS; i++) seeds.push(Math.random() * 6.283, Math.random(), Math.random(), 1);
    seeds.push(0, 0, 0, 2);
    geo.setIndex(quad.index);
    geo.setAttribute('position', quad.attributes.position);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(seeds), 4));
    const mesh = new THREE.Mesh(geo, layer({
      vertexShader: SPARK_VERTEX, fragmentShader: SPARK_FRAGMENT,
      uniforms: {
        uAnchor: { value: new THREE.Vector3() }, uUp: { value: CHEST }, uAge: { value: 0 }, uCharge: { value: 0 },
        uColor: this.shade.material.uniforms.uColor, uAccent: this.shade.material.uniforms.uAccent,
        uShine: this.shade.material.uniforms.uShine,
      },
    }));
    mesh.renderOrder = SPARK_ORDER;
    return this._add(mesh);
  }

  _add(mesh) {
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    this.view.scene.add(mesh);
    return mesh;
  }

  /** Each light's place and size on screen, for this frame's camera. */
  _placeLights() {
    const { camera, container } = this.view, { uLights, uAspect } = this.shade.material.uniforms;
    uAspect.value = container.clientWidth / Math.max(1, container.clientHeight);
    this._up.setFromMatrixColumn(camera.matrixWorld, 1);
    this.lights.forEach((light, i) => {
      const p = this._point.copy(light.at).addScaledVector(this._up, light.up);
      const depth = p.distanceTo(camera.position);
      p.project(camera);
      uLights.value[i].set(p.x, p.y, (light.radius * camera.projectionMatrix.elements[5]) / depth, light.strength);
    });
  }

  _dimTo(darkness, duration) {
    this._fade?.cancel();
    const from = this._darkness;
    this.shade.visible = true;
    this.view.container.style.setProperty('--darkness', darkness); // bars over the units fade along
    this._fade = this.tween.add({
      duration, ease: linear,
      onUpdate: (t) => {
        this._darkness = lerp(from, darkness, t);
        this.shade.material.uniforms.uDark.value = this._darkness;
      },
      onComplete: () => { if (!darkness) this.shade.visible = false; },
    });
  }

  /** The ground around the target lights up and settles again. */
  _flare(uShine, shine) {
    this.tween.add({ duration: FLARE_MS, ease: linear, onUpdate: (t) => { uShine.value = shine * (1 + 0.6 * (1 - t) ** 2); } });
  }

  /**
   * Set the stage. Positions are live vectors: the lights keep following them.
   * @param {'spell'|'skill'|'support'} o.kind
   * @param {THREE.Vector3} o.hands where the power gathers, from the caster's feet; `up` above them
   */
  begin({ kind, caster, target, hands, up = CHEST, color, accent }) {
    const [onCaster, onBolt, onTarget] = this.lights;
    const { darkness, sparks, shine } = STAGES[kind];
    const { uniforms } = this.sparks.material;
    onCaster.at = caster;
    onTarget.at = target;
    onCaster.strength = onBolt.strength = onTarget.strength = 0;
    uniforms.uColor.value.setHex(color, THREE.LinearSRGBColorSpace);
    uniforms.uAccent.value.setHex(accent, THREE.LinearSRGBColorSpace);
    uniforms.uShine.value = shine;
    uniforms.uUp.value = up;
    uniforms.uCharge.value = 0;
    this.sparks.geometry.instanceCount = sparks;
    this._dimTo(darkness, DIM_MS);
    return {
      kind,
      shine,
      /** Wind-up progress, 0..1, with the seconds it has lasted. */
      charge: (t, seconds) => {
        this.sparks.visible = true;
        uniforms.uAnchor.value.addVectors(caster, hands);
        uniforms.uCharge.value = easeOut(t);
        uniforms.uAge.value = seconds;
        onCaster.strength = 0.55 + 0.4 * t + 0.05 * Math.sin(seconds * 31);
        onTarget.strength = 0.5 * clamp01(t * 2);
      },
      release: () => { this.sparks.visible = false; },
      /** The spell is in the air: light travels with it, and the target brightens. */
      fly: (x, y, z, height, t) => {
        onBolt.at.set(x, y, z);
        onBolt.up = height;
        onBolt.strength = 1;
        onCaster.strength = lerp(0.95, 0.5, t);
        onTarget.strength = lerp(0.5, 0.85, t);
      },
      land: () => {
        onBolt.strength = 0;
        onTarget.strength = 1;
        if (kind === 'spell') this._flare(uniforms.uShine, shine);
      },
      end: () => { this.sparks.visible = false; this._dimTo(0, RESTORE_MS); },
    };
  }
}
