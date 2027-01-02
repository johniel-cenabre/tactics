// One animated hero on the board: a camera-facing sprite, its ground shadow and the
// frame logic that picks art by animation, progress and viewing angle. It knows
// nothing about the game; UnitRenderer tells it what to play.

import * as THREE from 'three';
import { TILE_SIZE } from '../../config.js';
import { HERO_SPRITES, HERO_ART_SCALE } from '../../data/hero-sprites.js';
import { freeTextures, loadSpriteTexture } from './assets.js';
import { BILLBOARD, CAST_SHADOW } from './shader-chunks.js';
import { sharedUniforms } from './shared-uniforms.js';
import { createSpriteQuad, SHADOW_STATE } from './quad.js';

const UNIT_PER_PX = (TILE_SIZE / 32 / HERO_ART_SCALE) * 0.86; // a touch under art scale: neighbours overlap less
const HEAD_PX = 52 * HERO_ART_SCALE; // a person's height; a bend reaches its full amount here
const artPx = (n) => (n * HERO_ART_SCALE).toFixed(1);
const DIR = { UP: 0, LEFT: 1, DOWN: 2, RIGHT: 3 };
const TAU = Math.PI * 2;

/**
 * Relative time each frame stays on screen. Uneven on purpose: a held wind-up, a
 * fast strike and a settled follow-through read as weight.
 */
const TIMING = {
  slash: [5, 3, 1.6, 1.4, 2.6, 5],
  thrust: [2, 2.4, 2.8, 2, 1.4, 4, 2.4, 2],
  shoot: [1, 1.2, 1.4, 1.4, 1.4, 1.6, 1.8, 2, 2.4, 1, 1.4, 1.6, 1.4],
  spellcast: [1.4, 1.6, 1.8, 2, 2.4, 4.2, 1.6],
  hurt: [2, 1.6, 1.4, 1.6, 2, 6],
};

/** Moment of impact / release within each attack animation. */
export const STRIKE_AT = { slash: 0.5, thrust: 0.5, shoot: 0.72, spellcast: 0.55 };

const WALK_FRAMES = 8; // frame 0 is the standing pose
const TILES_PER_STRIDE = 1.7;
const IDLE_BLEND = 9; // per second
const BREATH_RATE = 4.2; // radians per second: about 40 quick, eager breaths a minute

const timeline = Object.fromEntries(Object.entries(TIMING).map(([k, list]) => {
  const total = list.reduce((a, b) => a + b, 0);
  let acc = 0;
  return [k, list.map((v) => (acc += v / total))];
}));

function frameAt(anim, t) {
  const ends = timeline[anim];
  const i = ends.findIndex((end) => t < end);
  return i < 0 ? ends.length - 1 : i;
}

const LOCAL = /* glsl */ `
  uniform vec4 uRect;   // atlas cell in pixels
  uniform vec2 uOff;    // cell's top-left corner relative to the feet, pixels
  uniform float uSide;  // -1 mirrors the art
  uniform vec4 uPose;   // stretch x, stretch y, bend, lift (world units)
  uniform float uTilt;  // turned about the hips, clockwise
  uniform vec4 uIdle;   // resting amount, phase, how labored, body size (1 = a person)
  uniform float uTime;
  varying vec2 vPx;
  vec2 figureLocal() {
    vPx = uRect.xy + vec2(position.x + 0.5, 1.0 - position.y) * uRect.zw;
    vec2 p = vec2((uOff.x + (position.x + 0.5) * uRect.z) * uSide, uOff.y - (1.0 - position.y) * uRect.w);
    float rise = p.y / uIdle.w;
    p *= uPose.xy;
    float h = max(p.y, 0.0) / ${HEAD_PX.toFixed(1)};
    // Resting units give in the knees and chest with each breath, and shift their weight
    // from foot to foot every other one. The upper body follows a moment later.
    float t = uTime + uIdle.y * 3.0 - h * 0.14;
    float sway = (sin(t * ${(BREATH_RATE / 2).toFixed(2)}) * 0.7 + sin(t * 0.65 + uIdle.y) * 0.3) * uIdle.x / uIdle.w;
    float sunk = (0.5 - 0.5 * sin(t * ${BREATH_RATE.toFixed(2)})) * uIdle.x * uIdle.w;
    p.y -= sunk * (smoothstep(${artPx(2)}, ${artPx(14)}, rise) * ${artPx(1.9)}
      + smoothstep(${artPx(15)}, ${artPx(32)}, rise) * (${artPx(2.5)} + ${artPx(1.5)} * uIdle.z));
    // Bend like a sapling: feet planted, the curve growing towards the head.
    float curve = h < 1.0 ? h * h : 2.0 * h - 1.0;
    p.x += (uPose.z + sway * 0.07) * curve * ${HEAD_PX.toFixed(1)};
    vec2 hips = vec2(0.0, ${(HEAD_PX * 0.45).toFixed(1)});
    float c = cos(uTilt), s = sin(uTilt);
    p = hips + mat2(c, -s, s, c) * (p - hips);
    return p * ${UNIT_PER_PX.toFixed(6)};
  }
`;

const VERTEX = /* glsl */ `
  ${LOCAL}
  ${BILLBOARD}
  void main() {
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = billboard(anchor, figureLocal() + vec2(0.0, uPose.w));
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec4 uTint;     // color + amount: hit flash, buffs, wounds
  uniform vec2 uFade;     // greyscale, opacity
  uniform vec4 uOutline;  // color + strength
  uniform vec3 uUnitLight;
  uniform float uTime;
  varying vec2 vPx;
  void main() {
    vec4 c = texture2D(uMap, vPx / uSize, -0.5); // favor the sharper mip level
    c.rgb *= uUnitLight;
    if (uOutline.a > 0.0 && c.a < 0.5) {
      vec2 s = uSize;
      float o = ${artPx(1)};
      float near = max(
        max(texture2D(uMap, (vPx + vec2(1.0, 0.0) * o) / s).a, texture2D(uMap, (vPx - vec2(1.0, 0.0) * o) / s).a),
        max(texture2D(uMap, (vPx + vec2(0.0, 1.0) * o) / s).a, texture2D(uMap, (vPx - vec2(0.0, 1.0) * o) / s).a));
      float k = step(0.5, near) * uOutline.a * (0.7 + 0.3 * sin(uTime * 4.0));
      c = mix(c, vec4(uOutline.rgb, 1.0), k * (1.0 - c.a));
    }
    if (c.a < 0.08) discard;
    vec3 rgb = c.rgb / c.a;
    rgb = mix(rgb, vec3(dot(rgb, vec3(0.3, 0.59, 0.11)) * 0.8), uFade.x);
    rgb = mix(rgb, uTint.rgb, uTint.a);
    float a = c.a * uFade.y;
    gl_FragColor = vec4(rgb * a, a);
  }
`;

const SHADOW_VERTEX = /* glsl */ `
  ${LOCAL}
  ${CAST_SHADOW}
  void main() {
    // Airborne units leave a smaller shadow, right below them.
    vec3 anchor = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = groundShadow(anchor, figureLocal() * (1.0 - clamp(uPose.w * 0.35, 0.0, 0.45)));
  }
`;

const SHADOW_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform vec2 uFade;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / uSize).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.36 * uFade.y);
  }
`;

const QUAD = createSpriteQuad(10);
QUAD.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3); // widest weapon swing

const fileOf = (key) => `heroes/${key}.webp`;
const loadHeroArt = (key) => loadSpriteTexture(fileOf(key), { adaptive: true });

/** Start fetching a hero's art early (e.g. while it is being drafted). */
export function preloadHero(classKey) {
  if (HERO_SPRITES[classKey]) loadHeroArt(classKey).catch(() => {});
}

/** Keep only the heroes on the board in graphics memory. */
export function freeHeroArt(figures) {
  freeTextures('heroes', new Set(Array.from(figures, (fig) => fileOf(fig.hero))));
}

/** Short-lived copies of a moving figure, drawn from a small reusable pool. */
export class Afterimages {
  constructor(scene, count = 6) {
    this.pool = Array.from({ length: count }, () => {
      const uniforms = {
        uMap: { value: null }, uSize: { value: new THREE.Vector2() }, uRect: { value: new THREE.Vector4() },
        uOff: { value: new THREE.Vector2() }, uSide: { value: 1 }, uPose: { value: new THREE.Vector4() }, uTilt: { value: 0 },
        uTint: { value: new THREE.Vector4() }, uFade: { value: new THREE.Vector2() }, uIdle: { value: new THREE.Vector4(0, 0, 0, 1) },
        uOutline: { value: new THREE.Vector4() }, uTime: sharedUniforms.uTime, uUnitLight: sharedUniforms.uUnitLight,
      };
      const mesh = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({
        vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms,
        transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide,
      }));
      mesh.visible = false;
      mesh.renderOrder = 4;
      mesh.raycast = () => {};
      scene.add(mesh);
      return mesh;
    });
    this._next = 0;
  }

  /** Freeze the figure's current look; the caller fades it with the returned setter. */
  capture(figure, hex) {
    const mesh = this.pool[this._next];
    this._next = (this._next + 1) % this.pool.length;
    const from = figure.uniforms, to = mesh.material.uniforms;
    to.uMap.value = from.uMap.value;
    for (const k of ['uSide', 'uTilt']) to[k].value = from[k].value;
    for (const k of ['uSize', 'uRect', 'uOff', 'uPose']) to[k].value.copy(from[k].value);
    to.uTint.value.set(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, 0.65);
    figure.body.getWorldPosition(mesh.position);
    mesh.visible = !!to.uMap.value;
    return (opacity) => {
      to.uFade.value.y = opacity;
      if (opacity <= 0) mesh.visible = false;
    };
  }
}

export class SpriteFigure extends THREE.Group {
  constructor(classKey) {
    super();
    const key = HERO_SPRITES[classKey] ? classKey : 'knight';
    this.art = HERO_SPRITES[key];
    this.facingYaw = 0;
    this._dir = DIR.DOWN;
    this._anim = 'walk';
    this._frame = 0;
    this._shown = '';
    this._stretch = [1, 1];
    this._lean = 0;
    this._sway = 0;
    this._tilt = 0;
    this._idle = 1;
    this._clock = 0;

    const phase = Math.random() * TAU;
    this.uniforms = {
      uMap: { value: null },
      uSize: { value: new THREE.Vector2(...this.art.size) },
      uRect: { value: new THREE.Vector4() },
      uOff: { value: new THREE.Vector2() },
      uSide: { value: 1 },
      uPose: { value: new THREE.Vector4(1, 1, 0, 0) },
      uTilt: { value: 0 },
      uTint: { value: new THREE.Vector4(1, 1, 1, 0) },
      uFade: { value: new THREE.Vector2(0, 1) },
      uIdle: { value: new THREE.Vector4(1, phase, 0, 1) },
      uOutline: { value: new THREE.Vector4(1, 1, 1, 0) },
      uTime: sharedUniforms.uTime,
      uUnitLight: sharedUniforms.uUnitLight,
    };
    this.body = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: this.uniforms,
      transparent: true, premultipliedAlpha: true, side: THREE.DoubleSide, // mirrored art flips the winding
    }));
    this.body.renderOrder = 5;
    this.shadow = new THREE.Mesh(QUAD, new THREE.ShaderMaterial({
      vertexShader: SHADOW_VERTEX, fragmentShader: SHADOW_FRAGMENT, uniforms: this.uniforms,
      side: THREE.DoubleSide, ...SHADOW_STATE,
    }));
    this.shadow.renderOrder = 1;
    for (const mesh of [this.body, this.shadow]) {
      mesh.visible = false;
      mesh.raycast = () => {};
      this.add(mesh);
    }

    this.wear(key);
  }

  /** Put on a hero's art as soon as it has loaded. */
  wear(classKey) {
    const key = this.hero = HERO_SPRITES[classKey] ? classKey : 'knight';
    this.ready = loadHeroArt(key).then((tex) => {
      this.art = HERO_SPRITES[key];
      this.uniforms.uMap.value = tex;
      this.uniforms.uSize.value.set(...this.art.size);
      this.uniforms.uIdle.value.w = Math.max(1, (this.art.tall ?? 0) / HEAD_PX);
      this._shown = '';
      this.stand();
      this.body.visible = this.shadow.visible = true;
    }).catch((err) => console.error(`[sprites] ${key} failed to load`, err));
  }

  /** How far this hero towers over a person, world units. */
  get headroom() {
    return Math.max(0, (this.art.tall ?? 0) - HEAD_PX) * UNIT_PER_PX;
  }

  /** Name of the art used for a role: 'walk' | 'attack' | 'strike' | 'cast' | 'death'. */
  animFor(role) {
    return this.art.roles[role];
  }

  // --- poses ---

  stand() {
    this._anim = 'walk';
    this._frame = 0;
  }

  /**
   * Walk cycle driven by distance, so feet keep pace with the ground.
   * @returns {number} progress of the current step, 0 and 1 being footfalls
   */
  walk(tiles) {
    this._anim = 'walk';
    const strides = tiles / TILES_PER_STRIDE;
    this._frame = 1 + (Math.floor(strides * WALK_FRAMES) % WALK_FRAMES);
    return (strides * 2) % 1;
  }

  /** Show a one-shot animation at progress t (0..1). */
  pose(role, t) {
    this._anim = this.animFor(role);
    this._frame = frameAt(this._anim, t);
  }

  setFacing(yaw) {
    this.facingYaw = yaw;
  }

  /** Squash and stretch; 1, 1 is neutral. */
  stretch(x, y) {
    this._stretch[0] = x; this._stretch[1] = y;
  }

  /** Bend towards (positive) or away from the direction the unit faces. */
  set lean(v) { this._lean = v; }

  /** Bend sideways on screen regardless of facing, e.g. from a blow. */
  set sway(v) { this._sway = v; }

  /** Lie in the air: turned head first (positive) or feet first, in radians from upright. */
  set tilt(v) { this._tilt = v; }
  get flying() { return this._tilt !== 0; }

  /** Displace the drawing without moving the unit itself. */
  nudge(x, z) {
    this.body.position.set(x, 0, z);
    this.shadow.position.set(x, 0, z);
  }

  set lift(v) { this.uniforms.uPose.value.w = v; }

  tint(hex, amount) {
    const c = this.uniforms.uTint.value;
    c.set(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, amount);
  }

  outline(hex, strength) {
    const c = this.uniforms.uOutline.value;
    c.set(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255, strength);
  }

  set grey(v) { this.uniforms.uFade.value.x = v; }
  set opacity(v) { this.uniforms.uFade.value.y = v; }

  /** Resting movement on (1) or off (0); wounded units labor for breath. */
  idle(amount, labored = 0) {
    this._idle = amount;
    this.uniforms.uIdle.value.z = labored;
  }

  /** Pick the art for the current pose as seen from the camera. Runs once per frame. */
  update(viewYaw) {
    // Ease in and out of the resting sway, so starting and stopping never snaps.
    const idle = this.uniforms.uIdle.value, now = sharedUniforms.uTime.value;
    idle.x += (this._idle - idle.x) * Math.min(1, Math.max(0, now - this._clock) * IDLE_BLEND);
    this._clock = now;

    const dirs = this.art.anims[this._anim];
    if (dirs.length > 1) this._dir = this._viewDirection(viewYaw);
    const mirrored = dirs.length > 1 && this._dir === DIR.LEFT;
    const dir = dirs.length < 2 ? 0 : mirrored ? DIR.RIGHT : this._dir;

    // Leaning along the screen bends the body; leaning in depth foreshortens it.
    const turn = this.facingYaw - viewYaw;
    const pose = this.uniforms.uPose.value;
    pose.x = this._stretch[0];
    pose.y = this._stretch[1] * (1 - 0.22 * Math.abs(this._lean * Math.cos(turn)));
    pose.z = (this._lean * Math.sin(turn) + this._sway) * HEAD_PX / Math.max(HEAD_PX, this.art.tall ?? 0); // giants are stiffer
    // So does lying in the air: only what goes across the screen turns the body.
    const across = Math.sin(this._tilt) * Math.sin(turn), upright = Math.max(0.35, Math.cos(this._tilt));
    this.uniforms.uTilt.value = this._tilt ? Math.atan2(across, upright) : 0;
    if (this._tilt) pose.y *= Math.hypot(across, upright);
    this.uniforms.uSide.value = mirrored ? -1 : 1;

    const shown = `${this._anim}${dir}:${this._frame}`;
    if (shown === this._shown) return;
    this._shown = shown;
    const cell = dirs[dir];
    this.uniforms.uRect.value.set(cell.at[this._frame * 2], cell.at[this._frame * 2 + 1], cell.w, cell.h);
    this.uniforms.uOff.value.set(cell.ox, cell.oy);
  }

  _viewDirection(viewYaw) {
    const rel = this.facingYaw - viewYaw;
    const turn = (a) => Math.abs(((((rel - a) % TAU) + TAU + Math.PI) % TAU) - Math.PI);
    const away = { [DIR.DOWN]: turn(0), [DIR.RIGHT]: turn(Math.PI / 2), [DIR.UP]: turn(Math.PI), [DIR.LEFT]: turn(-Math.PI / 2) };
    let best = this._dir;
    for (const d of [0, 1, 2, 3]) {
      if (away[d] < away[best] - 0.12) best = d; // small bias stops flicker near diagonals
    }
    return best;
  }

  dispose() {
    this.body.material.dispose();
    this.shadow.material.dispose();
  }
}
