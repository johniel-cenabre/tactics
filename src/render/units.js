// Unit presentation: owns the per-unit sprites, tile borders, the active-turn
// pointer, and the move/attack/skill/death choreography. It subscribes to sim
// events and also implements the animator interface consumed by GameController
// (animateMove / animateAttack / animateSkill return promises the sim awaits).

import * as THREE from 'three';
import { TILE_SIZE } from '../config.js';
import { linear } from '../core/tween.js';
import { attackLook, skillLook } from '../data/battle-fx.js';
import { unitsAround } from '../sim/area.js';
import { lookOf } from '../sim/temp-effects.js';
import { BASIC_STRENGTH } from './effects.js';
import { SpriteFigure, Afterimages, STRIKE_AT, freeHeroArt, preloadHero } from './sprites/sprite-figure.js';
import { Auras } from './auras.js';
import { SpellStage } from './spell-stage.js';
import { WIND_UPS } from './wind-ups.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';
import { lerp, easeOut, easeIn, arc, spring, phase, clamp01 } from './motion.js';

// Beats of a melee attack, before the class weight stretches or shortens them.
const CROUCH_MS = 90;
const LEAP_MS = 155;
const WHIP_MS = 85;
const HIT_STOP_MS = 75;
const FOLLOW_MS = 210;
const RETREAT_MS = 230;
const REWIND_MS = 115; // between strikes of a multi-hit attack
// A leap at a target: so long for each tile on top, flying feet first at this angle.
const FLIGHT_MS = 230, FLIGHT_TILE_MS = 52;
const REBOUND_MS = 300;
const TOUCHDOWN_MS = 240;
const FEET_FIRST = -1.35;

const SHOT_MS = { slash: 460, thrust: 460, shoot: 660, spellcast: 560 };
const CAST_MS = 680;
/** Wind-up of a skill by its stage (see data/battle-fx.js). */
const WIND_UP_MS = { spell: 1050, skill: 520, support: 600 };
const SUPPORT_PACE = 1.4;  // how much slower a buff, debuff or heal settles
const AFTERGLOW_MS = 340;  // a moment to see what a skill left on its target
const SKIP_PACE = 4;       // playback faster than this leaves the slow staging out
const DRAW_PACE = 0.75;     // share of its natural time a shot or spell takes to wind up
const PULSE_MS = 700;
const FLINCH_MS = 460;
const DODGE_MS = 340;
const KNOCKBACK_MS = 280;
const COLLAPSE_MS = 760;
const FADE_MS = 420;
const GET_UP_MS = 620;
const ARRIVE_MS = 350;
const SPEAK_MS = 360;

const TEAM_COLOR = { 1: 0x3366ff, 2: 0xcc3333 };
const POINTER_COLOR = { 1: 0x7ba3f5, 2: 0xee7a8f };
const TILE_BORDER_THICKNESS = 0.035;
const LOW_HP = 0.35;
const HEAD_HEIGHT = 1.5;   // screen-up distance from a person's feet to just above the head
/** How far from the target a melee fighter stops, by weapon range in tiles. */
const STRIKE_DISTANCE = { 1: TILE_SIZE * 0.72, 2: TILE_SIZE * 1.72 };
const FOCUS_CENTER = 0.6;   // chest height, where the see-through hole is centered
const FOCUS_RADIUS = 0.72;  // world units of scenery cleared in front of a unit

/** P1 (bottom base) faces toward the top; P2 (top base) faces toward the bottom. */
function defaultFacingForPlayer(player) {
  return player === 1 ? Math.PI : 0;
}

/** Yaw from a sim facing vector (world x≈gx, world z≈gy → yaw = atan2(dx, dy)). */
function facingAngle(unit) {
  const f = unit.facing;
  if (f && (f.dx !== 0 || f.dy !== 0)) return Math.atan2(f.dx, f.dy);
  return defaultFacingForPlayer(unit.player);
}

/** Raise, hold while the power gathers, then let go. */
const chargePose = (t) => (t < 0.25 ? 0.8 * easeOut(t / 0.25) : lerp(0.8, 1, phase(t, 0.86, 1)));

/** Constant speed with soft ends: distance eased only over the first/last half tile. */
function travelEase(tiles) {
  const ramp = Math.min(0.5, 0.5 / tiles);
  const area = 1 - ramp;
  return (t) => {
    if (t < ramp) return (t * t) / (2 * ramp) / area;
    if (t > 1 - ramp) return 1 - ((1 - t) * (1 - t)) / (2 * ramp) / area;
    return (t - ramp / 2) / area;
  };
}

export class UnitRenderer {
  constructor(sceneView, state, bus, tween, effects) {
    this.view = sceneView;
    this.state = state;
    this.bus = bus;
    this.tween = tween;
    this.fx = effects;
    this.afterimages = new Afterimages(sceneView.scene);
    this.spells = new SpellStage(sceneView, tween);
    this.auras = new Auras(sceneView.scene);
    /** @type {Map<number, SpriteFigure>} */
    this.figures = new Map();
    /** Optional camera-follow callback(position, distance walked since the last call). */
    this.cameraFollow = null;

    this.borders = this._makeBorders();
    this.view.scene.add(this.borders);

    this._pointer = null; // { unitId, sprite }
    this._arrow = null;   // { unitId, sprite }
    this._facingMode = false;
    this._lastHp = new Map();
    /** Direction of the blow being resolved, so victims recoil the right way. */
    this._blow = null;
    this._scratch = new THREE.Vector3();

    this.view.frameHooks.push((now) => this._onFrame(now));
    this._subscribe();
  }

  // --- event wiring ---

  _subscribe() {
    const b = this.bus;
    b.on('draftPickChosen', ({ classKey }) => preloadHero(classKey));
    b.on('unitPlaced', ({ unit }) => { this.addUnit(unit); this.updateBorders(); });
    b.on('unitSummoned', ({ unit }) => {
      this.addUnit(unit);
      this.fx.pillar(this.figures.get(unit.id).position, { color: 0x12ff8a });
      this.updateBorders();
      this.updatePointer();
    });
    b.on('unitRemoved', ({ unit }) => this.removeUnit(unit));
    b.on('unitTransformed', ({ unit }) => this.changeShape(unit));
    b.on('unitStatsChanged', ({ unit, selfCost }) => {
      const prev = this._lastHp.get(unit.id);
      const tookDamage = prev != null && unit.hp < prev && unit.hp > 0;
      this._lastHp.set(unit.id, unit.hp);
      this.updateLowHp(unit);
      if (tookDamage && !selfCost) {
        this.animateDamageFlinch(unit, (prev - unit.hp) / Math.max(1, unit.maxHp));
      }
    });
    b.on('unitKnockback', ({ unit, to }) => this.animateKnockback(unit, to));
    b.on('unitFacingChanged', ({ unit }) => this.syncFacing(unit));
    b.on('unitMoved', () => { this.updateBorders(); this.updatePointer(); });
    b.on('moveUndone', ({ unit }) => this.animateReturn(unit));
    b.on('buffAnimation', ({ unit }) => this.animatePulse(unit));
    b.on('levelUp', ({ unit }) => this.animateLevelUp(unit));
    b.on('floatingText', (e) => this._reactToText(e));
    b.on('turnChanged', () => this.updatePointer());
    b.on('playingStarted', () => { this.updateBorders(); this.updatePointer(); });
    b.on('actionResolved', () => this.updatePointer());
    b.on('initiativeChanged', () => this.updatePointer());
    b.on('controlPassed', () => this.updatePointer());
    b.on('gameOver', () => this.updatePointer());
    b.on('worldRebuilt', () => {
      this.clear();
      queueMicrotask(() => freeHeroArt(this.figures.values())); // once the new map has its own units
    });
  }

  /** Combat text already marks every heal, buff and miss: give each one a visual. */
  _reactToText({ gx, gy, kind }) {
    const unit = this.state.getUnitAtTile(gx, gy);
    const fig = unit && this.figures.get(unit.id);
    if (!fig) return;
    const pos = fig.position;
    if (kind === 'miss') this.animateDodge(fig);
    else if (kind === 'heal') this.fx.rise(pos, { sprite: 'plus', color: 0x1fff7a, count: 7 });
    else if (kind === 'buff') this.fx.rise(pos, { color: 0xffc81f, count: 6 });
    else if (kind === 'debuff') this.fx.rise(pos, { sprite: 'bubble', color: 0xb030ff, count: 5 });
    else if (kind === 'poison') this.fx.rise(pos, { sprite: 'bubble', color: 0x6bff1a, count: 7 });
    else if (kind === 'vodoo') this.fx.impact(pos, { color: 0xc030ff });
    else if (kind === 'link') this.fx.impact(pos, { color: 0x5aff2a });
    else if (kind === 'mana') this.fx.impact(pos, { color: 0x3a9bff });
  }

  /** Per-frame upkeep: sprite art by view angle, markers, see-through scenery. */
  _onFrame(now) {
    const camera = this.view.camera;
    const e = camera.matrixWorld.elements;
    const viewYaw = Math.atan2(e[8], e[10]); // direction from the board back to the camera
    for (const fig of this.figures.values()) fig.update(viewYaw);
    this.auras.update(this.figures);

    const marked = this._pointer && this.figures.get(this._pointer.unitId);
    if (marked) {
      const { x, y, z } = marked.position;
      this._pointer.sprite?.set(x, y, z, { up: HEAD_HEIGHT + marked.headroom + 0.05 * Math.sin(now * 0.006), scale: marked.flying ? 0 : 0.8 });
    }
    if (this._arrow?.sprite) {
      const fig = this.figures.get(this._arrow.unitId);
      if (fig) {
        const dx = Math.sin(fig.facingYaw), dz = Math.cos(fig.facingYaw);
        const reach = TILE_SIZE * (0.72 + 0.05 * Math.sin(now * 0.008));
        this._arrow.sprite.set(fig.position.x + dx * reach, fig.position.y + 0.04, fig.position.z + dz * reach,
          { flat: true, roll: Math.atan2(-dz, dx), scale: 0.75 });
      }
    }
    this._updateFocus(camera);
  }

  /** Tell the scenery shader where units stand so trees never hide them. */
  _updateFocus(camera) {
    const slots = sharedUniforms.uFocus.value;
    const v = this._scratch;
    let i = 0;
    for (const fig of this.figures.values()) {
      if (i === slots.length) break;
      v.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(FOCUS_CENTER).add(fig.position);
      const depth = -v.applyMatrix4(camera.matrixWorldInverse).z;
      if (depth <= 0) continue;
      v.applyMatrix4(camera.projectionMatrix);
      slots[i++].set(v.x, v.y, depth, (FOCUS_RADIUS * camera.projectionMatrix.elements[5]) / depth);
    }
    while (i < slots.length) slots[i++].w = 0;
  }

  // --- sprite lifecycle ---

  addUnit(unit) {
    if (this.figures.has(unit.id)) this.removeUnit(unit);
    const fig = new SpriteFigure(lookOf(unit));
    fig.position.copy(this.view.worldPos(unit.x, unit.y));
    fig.setFacing(facingAngle(unit));
    fig.busy = 0;
    fig.level = unit.level || 1;
    if (unit.isReanimated) fig.grey = 0.85;
    this.view.scene.add(fig);
    this.figures.set(unit.id, fig);
    this._lastHp.set(unit.id, unit.hp);
    this.updateLowHp(unit);
    fig.ready.then(() => this.view.requestRender());
  }

  removeUnit(unit) {
    const id = typeof unit === 'object' ? unit.id : unit;
    const fig = this.figures.get(id);
    if (!fig) return;
    for (const marker of ['_pointer', '_arrow']) {
      if (this[marker]?.unitId === id) this._dropMarker(marker);
    }
    this.view.scene.remove(fig);
    fig.dispose();
    this.figures.delete(id);
    this._lastHp.delete(id);
    this.updateBorders();
  }

  /** The unit looks like the hero it has become, with that hero's HP: no wound to flinch at. */
  changeShape(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig) return;
    fig.wear(lookOf(unit));
    fig.ready.then(() => this.view.requestRender());
    this._lastHp.set(unit.id, unit.hp);
    this.updateLowHp(unit);
  }

  clear() {
    for (const id of Array.from(this.figures.keys())) this.removeUnit(id);
    this.bare = false;
  }

  /** Wounded units flush, sag and breathe heavily. */
  updateLowHp(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig || fig.dying) return;
    const ratio = unit.maxHp > 0 ? unit.hp / unit.maxHp : 1;
    fig.severity = unit.hp > 0 && ratio < LOW_HP ? (LOW_HP - ratio) / LOW_HP : 0;
    if (!fig.busy) this._rest(fig);
    this.view.requestRender();
  }

  /** Settle into the idle stance for the unit's condition. */
  _rest(fig) {
    const s = fig.severity || 0;
    fig.stand();
    fig.lift = 0;
    fig.stretch(1 + s * 0.03, 1 - s * 0.05);
    fig.lean = s * 0.12;
    fig.sway = 0;
    fig.tilt = 0;
    fig.nudge(0, 0);
    fig.tint(0x7a1420, s * 0.28);
    fig.idle(1, s);
  }

  syncFacing(unit) {
    this.figures.get(unit.id)?.setFacing(facingAngle(unit));
    this.view.requestRender();
  }

  // --- end-of-turn facing choice ---

  setFacingMode(active) {
    this._facingMode = !!active;
    this.updatePointer();
  }

  showFacingArrow(unitId) {
    if (!this.figures.has(unitId)) return;
    this._dropMarker('_arrow');
    this._arrow = { unitId, sprite: this.fx.sprite('chevron', { color: 0x44aaff }) };
    this.view.requestRender();
  }

  setFacingPreview(unitId, facing) {
    const fig = this.figures.get(unitId);
    if (!fig || !facing) return;
    fig.setFacing(Math.atan2(facing.dx, facing.dy));
    this.view.requestRender();
  }

  hideFacingArrow() {
    this._dropMarker('_arrow');
    this.view.requestRender();
  }

  _dropMarker(name) {
    this[name]?.sprite?.free();
    this[name] = null;
  }

  // --- borders + turn pointer ---

  /** Team-colored frames under the units, one instanced draw call. */
  _makeBorders() {
    const half = TILE_SIZE / 2, inner = half - TILE_BORDER_THICKNESS;
    const square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.Shape(square(half));
    shape.holes.push(new THREE.Path(square(inner)));
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85 }), 64);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    return mesh;
  }

  updateBorders(excludeUnitId = null) {
    const units = this.state.units.filter((u) => u.hp > 0 && u.id !== excludeUnitId);
    const m = new THREE.Matrix4(), color = new THREE.Color(), pos = new THREE.Vector3();
    this.borders.count = Math.min(units.length, this.borders.instanceMatrix.count);
    for (let i = 0; i < this.borders.count; i++) {
      const u = units[i];
      this.view.worldPos(u.x, u.y, pos);
      this.borders.setMatrixAt(i, m.makeTranslation(pos.x, pos.y + 0.014, pos.z));
      this.borders.setColorAt(i, color.setHex(TEAM_COLOR[u.player] ?? TEAM_COLOR[1]));
    }
    this.borders.instanceMatrix.needsUpdate = true;
    if (this.borders.instanceColor) this.borders.instanceColor.needsUpdate = true;
    this.view.requestRender();
  }

  updatePointer() {
    const { state } = this;
    const live = state.phase === 'playing' && state.initiativeOrder.length > 0 && !this._facingMode;
    const unit = live ? state.getActiveUnit() : null;
    const fig = unit && unit.hp > 0 ? this.figures.get(unit.id) : null;

    if (this._pointer) this.figures.get(this._pointer.unitId)?.outline(0, 0);
    this._dropMarker('_pointer');
    if (fig) {
      const color = POINTER_COLOR[unit.player] ?? POINTER_COLOR[1];
      this._pointer = { unitId: unit.id, sprite: this.fx.sprite('cursor', { color }) };
      fig.outline(color, 1);
    }
    this.view.requestRender();
  }

  // --- choreography helpers ---

  _run(duration, onUpdate, ease = linear) {
    return new Promise((resolve) => {
      this.tween.add({ duration, ease, onUpdate: (e) => { onUpdate(e); this.view.requestRender(); }, onComplete: resolve });
    });
  }

  /** Hold a figure's idle stance back while `action` animates it. */
  async _perform(fig, action) {
    fig.busy++;
    fig.idle(0);
    try {
      await action();
    } finally {
      fig.busy--;
      if (!fig.busy && !fig.dying) this._rest(fig);
      this.view.requestRender();
    }
  }

  /** Turn towards a tile; returns the ground direction and distance to it. */
  _aim(fig, target) {
    const to = this.view.worldPos(target.x, target.y);
    const dx = to.x - fig.position.x, dz = to.z - fig.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 1e-3) fig.setFacing(Math.atan2(dx, dz));
    return { to, dist, dx: dist ? dx / dist : 0, dz: dist ? dz / dist : 1 };
  }

  _posOf(target) {
    return this.figures.get(target.id)?.position ?? this.view.worldPos(target.x, target.y);
  }

  /** Leave a fading copy of the figure behind. */
  _afterimage(fig, color = 0xffffff, strength = 0.35) {
    const fade = this.afterimages.capture(fig, color);
    this._run(210, (t) => fade(strength * (1 - t)));
  }

  /** Jump between two points in an arc, trailing afterimages. */
  async _leap(fig, from, to, duration, height, onUpdate, trail = null) {
    let images = 0;
    await this._run(duration, (t) => {
      fig.position.lerpVectors(from, to, t);
      fig.lift = arc(t) * height;
      onUpdate?.(t);
      if (trail != null && t > (images + 0.5) / 3) { images++; this._afterimage(fig, trail); }
    });
    fig.lift = 0;
  }

  /** @param {boolean} skilled the blow of a damage skill, struck in light */
  _strikeFx({ style, color, accent, weight, skilled }, target, aim, i) {
    const at = this._posOf(target);
    const mirrored = i % 2 === 1;
    if (skilled) this.fx.lightBlow(style, at, aim.dx, aim.dz, { color, accent, scale: 0.85 + 0.15 * weight });
    else if (style === 'claw') this.fx.slash(at, aim.dx, aim.dz, { color, claw: true, mirrored, scale: 1.32 });
    else if (style === 'stab') {
      // The thrust streaks from the spear point into the target.
      const back = Math.min(0.35, aim.dist * 0.2);
      this.fx.stab(new THREE.Vector3(at.x - aim.dx * back, at.y, at.z - aim.dz * back), aim.dx, aim.dz, { color });
    } else if (style === 'slash') this.fx.slash(at, aim.dx, aim.dz, { color, mirrored, scale: 1.22 * weight });
    this.fx.impact(at, { color, scale: (style === 'blow' ? 1.35 : 1) * weight, alpha: skilled ? 1 : BASIC_STRENGTH });
    if (!skilled) this._slivers(at, aim, color, accent, weight);
    if (skilled || style === 'blow' || weight > 1.2) this.fx.ripple(at, { color: skilled ? accent : color, scale: weight });
    this.view.shake((skilled ? 0.065 : 0.045) * weight ** 2);
    if (skilled || weight > 1.2) this.view.blast(at, 0.55 * weight);
    this.fx.dust(at, (skilled ? 1.15 : 0.75) * weight, { count: skilled ? 9 : 5, dx: aim.dx, dz: aim.dz });
  }

  /** A few slivers of light out the far side: the finish of a basic attack. */
  _slivers(at, aim, color, accent, weight = 1) {
    this.fx.shards(at, this.fx.screenAngle(aim.dx, aim.dz), { colors: [accent, color], count: 3, reach: 0.7 * weight });
  }

  /** Report a hit to the sim with its direction and light known to the victim's reaction. */
  _land(aim, weight, { color, flash }, report) {
    this._blow = { dx: aim.dx, dz: aim.dz, weight, color, flash };
    report?.();
    this._blow = null;
  }

  /**
   * Close-range attack: crouch, leap in with the weapon drawn back, whip through the
   * target, freeze for a beat on impact, follow through and hop home. Fighters with
   * reach plant their feet and lunge a short step instead. A `windUp` replaces the
   * crouch with a longer one, on the given stage.
   */
  async _melee(fig, target, { style, color, accent, weight = 1, range = 1, strikes = 1, windUp = null, stage = null, onStrike }) {
    const skilled = !!stage && stage.kind !== 'support';
    const role = 'strike';
    const strikeAt = STRIKE_AT[fig.animFor(role)] ?? 0.5;
    const start = fig.position.clone();
    const aim = this._aim(fig, target);
    const dir = new THREE.Vector3(aim.dx, 0, aim.dz);
    const reaching = range >= 2;
    const step = Math.max(0, aim.dist - STRIKE_DISTANCE[reaching ? 2 : 1]);
    const near = start.clone().addScaledVector(dir, step);
    const back = start.clone().addScaledVector(dir, reaching ? -0.14 : -0.24);
    const drawn = windUp ? 0.7 : 0.35, coiled = windUp ? -0.5 : -0.3;

    if (windUp) {
      await this._coil(fig, windUp, { role, reach: strikeAt * drawn, aim, color, accent, stage });
      this._release(fig, stage, 'blowReleased');
      back.copy(fig.position);
    } else {
      await this._run(CROUCH_MS * weight, (t) => {
        const e = easeOut(t);
        fig.position.lerpVectors(start, back, e);
        fig.pose(role, strikeAt * drawn * t);
        fig.lean = coiled * e;
        fig.stretch(1 + 0.1 * e, 1 - 0.15 * e);
      });
    }
    const height = reaching ? 0.05 : 0.2 + step * 0.16;
    this.fx.dust(back, 0.75 * weight, { count: 4, dx: -aim.dx, dz: -aim.dz });
    await this._leap(fig, back, near, (LEAP_MS + step * 55) * (reaching ? 0.7 : 1) * weight, height, (t) => {
      fig.pose(role, strikeAt * lerp(drawn, 0.85, t));
      fig.lean = lerp(coiled, -0.5, easeOut(t));
      fig.stretch(lerp(1.1, 0.95, t), lerp(0.85, 1.1, easeOut(t)));
    }, color);

    for (let i = 0; i < strikes; i++) {
      if (i > 0) {
        await this._run(REWIND_MS * weight, (t) => {
          fig.pose(role, strikeAt * lerp(0.4, 0.85, t));
          fig.lean = lerp(0.2, -0.45, easeOut(t));
          fig.stretch(1 + 0.05 * arc(t), 1 - 0.06 * arc(t));
        });
      }
      await this._whip(fig, role, strikeAt, weight, reaching);
      stage?.land();
      this._strikeFx({ style, color, accent, weight, skilled }, target, aim, i);
      this._land(aim, weight, { color, flash: stage ? 0.3 : 0.24 }, () => onStrike?.(i));
      await this._followThrough(fig, role, strikeAt, weight * (stage ? 1.25 : 1), i < strikes - 1 ? 0.45 : 1);
    }

    await this._leap(fig, near, start, RETREAT_MS * (reaching ? 0.7 : 1), reaching ? 0.04 : 0.17, (t) => {
      fig.walk(t * 0.8);
      fig.lean = -0.18 * arc(t);
      const land = phase(t, 0.8, 1);
      fig.stretch(1 + 0.09 * land, 1 - 0.1 * land);
    });
    fig.position.copy(start);
    if (!reaching) this.fx.dust(start, 0.55 * weight, { count: 3 });
  }

  /**
   * Skill that jumps at its target: a run-up, a high arc over whoever is in between,
   * both feet into the target, and off it again to the tile the unit ends up on.
   */
  async _dropKick(fig, unit, target, { look, weight, stage, onHit }) {
    const { color, accent, windUp } = look;
    const aim = this._aim(fig, target), tiles = aim.dist / TILE_SIZE;
    const contact = aim.to.clone().add(new THREE.Vector3(-aim.dx, 0, -aim.dz).multiplyScalar(Math.min(aim.dist, STRIKE_DISTANCE[1])));
    const last = fig.position.clone();
    const follow = () => {
      this.cameraFollow?.(fig.position, fig.position.distanceTo(last));
      last.copy(fig.position);
    };
    if (stage) {
      await this._coil(fig, windUp, { role: 'strike', reach: 0.3, aim, color, accent, stage });
      this._release(fig, stage, 'blowReleased');
    }
    this.updateBorders(unit.id);
    const from = fig.position.clone();
    this.fx.dust(from, 1.1 * weight, { count: 7, dx: -aim.dx, dz: -aim.dz });
    this.fx.ripple(from, { color, scale: 0.8 });
    await this._leap(fig, from, contact, FLIGHT_MS + tiles * FLIGHT_TILE_MS, 0.5 + tiles * 0.16, (t) => {
      fig.tilt = FEET_FIRST * easeOut(phase(t, 0.15, 0.75));
      fig.lean = lerp(0.3, 0, phase(t, 0, 0.3));
      fig.stretch(lerp(1.1, 0.96, t), lerp(0.8, 1.08, phase(t, 0, 0.3)));
      follow();
    }, color);

    stage?.land();
    this._strikeFx({ style: 'blow', color, accent, weight: weight * 1.15 }, target, aim, 0);
    this._land(aim, weight, { color, flash: 0.3 }, () => {
      onHit();
      this.animateDamageFlinch(target, 0.3);
    });
    await this._run(HIT_STOP_MS * weight, () => {});

    const down = this.view.worldPos(unit.x, unit.y); // the sim has moved it by now
    await this._leap(fig, contact, down, REBOUND_MS + down.distanceTo(contact) * 60, 0.45 + down.distanceTo(contact) * 0.12, (t) => {
      fig.tilt = FEET_FIRST * (1 - easeOut(phase(t, 0, 0.8)));
      if (!fig.dying) fig.stretch(1, 1);
      follow();
    });
    fig.setFacing(facingAngle(unit));
    this.updateBorders();
    this.fx.dust(down, 0.95 * weight, { count: 6 });
    if (fig.dying) return; // it took the last HP
    await this._run(TOUCHDOWN_MS, (t) => {
      const s = spring(t, 0.9, 3);
      fig.lean = 0.24 * s;
      fig.stretch(1 + 0.16 * s, 1 - 0.2 * s);
    });
  }

  /** The fast part of a swing: the whole body snaps from drawn back to thrown forward. */
  _whip(fig, role, strikeAt, weight, reaching = false) {
    return this._run(WHIP_MS * weight, (t) => {
      const e = easeIn(t);
      fig.pose(role, strikeAt * lerp(0.85, 1.02, t));
      fig.lean = lerp(-0.5, reaching ? 0.62 : 0.55, e);
      fig.stretch(lerp(0.95, reaching ? 1.12 : 1.08, e), lerp(1.1, 0.9, e));
    });
  }

  /** Freeze on contact, then let the weight carry through and settle. */
  async _followThrough(fig, role, strikeAt, weight, share = 1) {
    await this._run(HIT_STOP_MS * weight * share, () => fig.pose(role, strikeAt * 1.02));
    await this._run(FOLLOW_MS * weight * share, (t) => {
      fig.pose(role, lerp(strikeAt * 1.02, 1, t * share));
      const s = spring(t, 0.9, 2.6);
      fig.lean = 0.55 * s;
      fig.stretch(1 + 0.08 * s, 1 - 0.1 * s);
    });
  }

  /** Play a wind-up; on a stage it takes longer, and power gathers all through it. Spells blow the dust away in pulses. */
  _windUp(fig, duration, stage, onUpdate) {
    if (!stage) return this._run(duration, onUpdate);
    const ms = WIND_UP_MS[stage.kind];
    let pulses = 0;
    return this._run(ms, (t) => {
      stage.charge(t, (t * ms) / 1000);
      if (stage.kind === 'spell' && t > (pulses + 0.6) / 4) this.fx.dust(fig.position, 0.7 + 0.15 * pulses++, { count: 5 });
      onUpdate(chargePose(t), t);
    });
  }

  /**
   * Wind up for a weapon skill (see wind-ups.js): the fighter moves about, coils, and
   * a glint on the weapon announces the blow. Leaves the figure where the coil ends.
   * @param {number} o.reach progress of the attack art at full draw
   */
  async _coil(fig, windUp, { role, reach, aim, color, accent, stage }) {
    const start = fig.position.clone(), yaw = fig.facingYaw, { at, glint } = WIND_UPS[windUp];
    const ms = WIND_UP_MS[stage.kind];
    let images = 0, glinted = false, airborne = false;
    this.fx.dust(start, 0.9);
    await this._run(ms, (t) => {
      const p = at(t);
      fig.position.set(start.x + aim.dx * p.step - aim.dz * p.side, start.y, start.z + aim.dz * p.step + aim.dx * p.side);
      fig.setFacing(yaw + p.turn * Math.PI * 2);
      fig.pose(role, reach * p.draw);
      fig.lift = p.lift;
      fig.lean = p.lean;
      fig.sway = p.sway;
      if (airborne && p.lift < 0.02) this.fx.dust(fig.position, 0.85);
      airborne = p.lift > 0.02;
      fig.stretch(p.wide, p.tall);
      this._shiver(fig, 0.02 * phase(t, 0.8, 0.9), t);
      stage.charge(t, (t * ms) / 1000);
      if (t > (images + 1) * 0.2 && images < 3) { images++; this._afterimage(fig, color, 0.22); }
      if (t > 0.78 && !glinted) {
        glinted = true;
        this.fx.glint(this._scratch.set(aim.dx * glint, 0, aim.dz * glint).add(fig.position).clone(), { color: accent });
      }
    });
    fig.setFacing(yaw);
  }

  /** Float and tremble a little while the power builds. */
  _strain(fig, t, height) {
    const held = phase(t, 0, 0.35) * (1 - easeIn(phase(t, 0.88, 1)));
    fig.lift = held * (height + 0.05 * Math.sin(t * 9));
    this._shiver(fig, 0.018 * held * t, t);
  }

  _shiver(fig, amount, t) {
    fig.nudge(amount * Math.sin(t * 190), amount * Math.cos(t * 230));
  }

  /** Draw, release a projectile on the strike frame, recoil; resolves when it lands. */
  async _shoot(fig, target, look, role, duration, onHit, stage = null) {
    const aim = this._aim(fig, target);
    const start = fig.position.clone();
    const { color, accent } = look;
    const skilled = stage?.kind === 'skill', spell = stage?.kind === 'spell';
    const anim = fig.animFor(role);
    const strikeAt = STRIKE_AT[anim] ?? 0.5;
    // Bows kick back on release; throws, spells and puffs drive forward.
    const kick = anim === 'shoot' && !look.drive ? -0.42 : 0.55;
    const draw = look.arc || anim !== 'shoot' ? -0.45 : -0.2; // lobbed weapons wind up further

    if (skilled) await this._coil(fig, look.windUp, { role, reach: strikeAt, aim, color, accent, stage });
    else await this._windUp(fig, duration * strikeAt * DRAW_PACE, stage, (t, elapsed) => {
      fig.pose(role, strikeAt * t);
      const e = easeOut(t), snap = kick > 0 ? easeIn(phase(t, 0.82, 1)) : 0;
      fig.lean = lerp(draw * e, kick, snap);
      fig.stretch(1 - 0.04 * e + 0.1 * snap, 1 + 0.06 * e - 0.14 * snap);
      if (stage) this._strain(fig, elapsed, 0.14);
    });
    if (stage) this._release(fig, stage, spell ? 'spellReleased' : look.role && 'shotReleased');
    const stand = fig.position.clone();
    const from = this._scratch.set(aim.dx * 0.35, 0, aim.dz * 0.35).add(stand).clone();
    const flight = this.fx.projectile(look.projectile || 'orb', from, aim.to, {
      ...look, scale: spell ? 1.6 : skilled ? 1.25 : 1, comet: [color, accent], glow: stage ? 1 : 0.75, onMove: stage?.fly,
    });
    this.fx.dust(fig.position, 0.8, { count: 3, dx: kick * aim.dx, dz: kick * aim.dz });
    const recoil = this._run(duration * (1 - strikeAt) + 120, (t) => {
      fig.position.lerpVectors(stand, start, easeOut(t));
      fig.pose(role, lerp(strikeAt, 1, t));
      const s = spring(t, 1.1, 3.2);
      fig.lean = kick * s;
      fig.stretch(1 + 0.07 * s, 1 - 0.09 * s);
      if (kick < 0) fig.nudge(-aim.dx * 0.16 * s, -aim.dz * 0.16 * s);
    });
    await flight;
    stage?.land();
    this.fx.impact(aim.to, { color, scale: spell ? 1.7 : skilled ? 1.2 : 1.1, alpha: stage ? 1 : BASIC_STRENGTH });
    if (skilled) {
      this.fx.lightBlow(look.style ?? 'stab', this._posOf(target), aim.dx, aim.dz, { color, accent });
      this.fx.ripple(aim.to, { color: accent, scale: 1.2 });
    } else if (spell) {
      this.fx.ripple(aim.to, { color: accent, scale: 1.7 });
      for (const c of [color, accent]) this.fx.burst(aim.to, { color: c, count: 5, spread: 1.1 });
      this.fx.shards(this._posOf(target), this.fx.screenAngle(aim.dx, aim.dz), { colors: [color, accent], count: 6 });
    } else if (!stage) this._slivers(this._posOf(target), aim, color, accent);
    if (look.bubbles) {
      this.fx.burst(aim.to, { color, count: 7, sprite: 'bubble' });
      this.fx.ripple(aim.to, { color });
    }
    this.view.shake(spell || skilled ? 0.07 : 0.03);
    if (spell || skilled) this.view.blast(aim.to, spell ? 1.1 : 0.6);
    if (spell) this.fx.dust(aim.to, 1.7, { count: 16 });
    else this.fx.dust(aim.to, skilled ? 1.15 : 0.65, { count: skilled ? 9 : 4, dx: aim.dx, dz: aim.dz });
    this._land(aim, spell || skilled ? 1.1 : 0.8, { color, flash: stage ? 0.3 : 0.24 }, onHit);
    await recoil;
  }

  /** Rise off the ground gathering power, then slam it down; `onRelease` may take its time. */
  async _cast(fig, color, onRelease, stage = null) {
    const strikeAt = STRIKE_AT[fig.animFor('cast')] ?? 0.5;
    await this._windUp(fig, CAST_MS * strikeAt * DRAW_PACE, stage, (t) => {
      fig.pose('cast', strikeAt * t);
      const e = easeOut(t), slam = easeIn(phase(t, 0.84, 1));
      fig.lift = lerp(0.3 * e + 0.02 * Math.sin(t * 20), 0, slam);
      fig.lean = lerp(-0.2 * e, 0.3, slam);
      fig.stretch(lerp(1 - 0.06 * e, 1.16, slam), lerp(1 + 0.1 * e, 0.82, slam));
    });
    fig.lift = 0;
    if (stage) this._release(fig, stage, stage.kind === 'spell' && 'spellReleased');
    this.fx.ripple(fig.position, { color, scale: 0.8 });
    this.fx.dust(fig.position, stage?.kind === 'spell' ? 1.2 : 0.9, { count: 8 });
    this.view.shake(0.03);
    const delivered = onRelease();
    await this._run(CAST_MS * (1 - strikeAt) * (stage?.kind === 'support' ? SUPPORT_PACE : 1), (t) => {
      fig.pose('cast', lerp(strikeAt, 1, t));
      const s = spring(t, 1.2, 3.4);
      fig.lean = 0.3 * s;
      fig.stretch(1 + 0.16 * s, 1 - 0.18 * s);
    });
    await delivered;
  }

  /** Charge a weapon with magic before closing in. */
  async _gather(fig, stage) {
    const strikeAt = STRIKE_AT[fig.animFor('cast')] ?? 0.5;
    await this._windUp(fig, 0, stage, (t, elapsed) => {
      fig.pose('cast', strikeAt * t);
      this._strain(fig, elapsed, 0.14);
    });
    this._release(fig, stage, 'spellReleased');
  }

  _release(fig, stage, event) {
    fig.lift = 0;
    fig.nudge(0, 0);
    stage.release();
    if (event) this.bus.emit(event, {});
  }

  /** Darken the board around a skill; null while turns are being skipped. No target: cast on oneself. */
  _stageFor(fig, target, look) {
    if (this.tween.timeScale > SKIP_PACE) return null;
    const hands = new THREE.Vector3(); // power gathers there: in front, around the body, or overhead
    if (target) {
      const aim = this._aim(fig, target);
      if (look.kind === 'strike' || look.kind === 'bolt') hands.set(aim.dx * 0.35, 0, aim.dz * 0.35);
    }
    return this.spells.begin({
      kind: look.stage, caster: fig.position, target: target ? this._posOf(target) : fig.position,
      hands, up: look.kind === 'holy' ? 1.5 : 0.7, color: look.color, accent: look.accent,
    });
  }

  // --- animator interface (awaited by the sim) ---

  async animateMove(unit, path) {
    const fig = this.figures.get(unit.id);
    if (!fig || path.length < 2) return;
    this.updateBorders(unit.id);
    const points = path.map((p) => this.view.worldPos(p.x, p.y));
    const tiles = path.length - 1;
    const duration = (this.state.settings.moveDurationMs || 300) * tiles;

    // The walk cycle does the moving: the body itself keeps its shape.
    fig.stretch(1, 1);
    fig.lean = 0;
    let step = 0;
    const last = points[0].clone();
    await this._perform(fig, () => this._run(duration, (t) => {
      const at = Math.min(tiles - 1e-6, t * tiles);
      const i = Math.floor(at);
      const from = points[i], to = points[i + 1];
      fig.position.lerpVectors(from, to, at - i);
      fig.setFacing(Math.atan2(to.x - from.x, to.z - from.z));
      const footfall = fig.walk(at);
      if (footfall < step) {
        this.bus.emit('footstep', { unit });
        this.fx.dust(fig.position, 0.5, { count: 3, dx: from.x - to.x, dz: from.z - to.z });
      }
      step = footfall;
      // A light bounce between steps, fading in and out at the ends of the path.
      fig.lift = arc(footfall) * 0.06 * clamp01(3 * Math.min(at, tiles - at));
      this.cameraFollow?.(fig.position, fig.position.distanceTo(last));
      last.copy(fig.position);
    }, travelEase(tiles)));
    fig.position.copy(points[tiles]);
    this.updateBorders();
  }

  /** Slide back to where a taken-back move started. */
  animateReturn(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig) return;
    const from = fig.position.clone(), to = this.view.worldPos(unit.x, unit.y);
    this.syncFacing(unit);
    this.updateBorders();
    this._perform(fig, () => this._run(160, (t) => fig.position.lerpVectors(from, to, easeOut(t))));
  }

  async animateAttack(unit, target, strikes, onStrike) {
    const fig = this.figures.get(unit.id);
    if (!fig) return;
    const look = attackLook(unit.class);
    const range = unit.range ?? 1;
    const count = Math.max(1, strikes?.length || 1);
    await this._perform(fig, async () => {
      if (range > 2) {
        const duration = SHOT_MS[fig.animFor('attack')];
        for (let i = 0; i < count; i++) {
          await this._shoot(fig, target, look, 'attack', duration, () => onStrike?.(i));
        }
      } else {
        await this._melee(fig, target, { ...look, range, strikes: count, onStrike });
      }
    });
  }

  async animateSkill(unit, target, skill, onHit) {
    const fig = this.figures.get(unit.id);
    if (!fig) {
      onHit?.();
      return;
    }
    const look = skillLook(skill, unit.class);
    const basic = attackLook(unit.class);
    const onSelf = !target || (target.x === unit.x && target.y === unit.y);
    const stage = this._stageFor(fig, onSelf ? null : target, look), normal = this.fx.shine;
    if (stage) this.fx.shine = stage.shine;
    try {
      await this._perform(fig, () => this._playSkill(fig, unit, target, { skill, look, basic, onSelf, stage, onHit }));
    } finally {
      this.fx.shine = normal;
      stage?.end();
    }
  }

  async _playSkill(fig, unit, target, { skill, look, basic, onSelf, stage, onHit }) {
    const light = [look.color, look.accent];
    const hit = () => {
      onHit?.();
      if (look.stage === 'support') this._mark(target, look, true);
      if (look.steal && stage) this.fx.stream(this._posOf(target), fig.position, light);
    };
    if (look.kind === 'strike' && !onSelf) {
      const windUp = stage && look.windUp;
      if (stage && !windUp) await this._gather(fig, stage);
      else this.fx.rise(fig.position, { color: look.color, count: 6, duration: stage ? WIND_UP_MS[stage.kind] : 320 });
      await this._melee(fig, target, {
        style: look.style || basic.style, color: look.color, accent: look.accent, weight: basic.weight * 1.15,
        range: Math.min(2, unit.range ?? 1), windUp, stage, onStrike: hit,
      });
      return;
    }
    if (look.kind === 'leap' && !onSelf) {
      await this._dropKick(fig, unit, target, { look, weight: basic.weight, stage, onHit: hit });
      return;
    }
    if (!look.windUp) this.fx.sigil(fig.position.clone(), (stage ? WIND_UP_MS[stage.kind] : CAST_MS) + 200, look.color);
    if (look.kind === 'bolt' && !onSelf) {
      const role = look.role || 'cast';
      await this._shoot(fig, target, look, role, look.role ? SHOT_MS[fig.animFor(role)] : CAST_MS, hit, stage);
      if (stage && (look.steal || look.stage === 'support')) await this._run(AFTERGLOW_MS, () => {});
      return;
    }
    if (!onSelf) this._aim(fig, target);
    const shared = !onSelf && skill?.target === 'ally'; // both the caster and the ally gain
    const caught = skill?.radius ? unitsAround(this.state.units, unit, skill) : [];
    const harmful = skill?.affects === 'enemy' && look.stage === 'support';
    const receivers = shared ? [unit, target] : harmful ? caught : [onSelf ? unit : target, ...caught];
    await this._cast(fig, look.color, async () => {
      if (caught.length) this.fx.ripple(fig.position, { color: look.accent, scale: skill.radius * 2 });
      if (shared && stage) await this.fx.stream(fig.position, this._posOf(target), light);
      stage?.land();
      for (const r of receivers) {
        if (look.kind === 'holy' && !look.heal) this.fx.pillar(this._posOf(r), { color: look.color });
        if (look.stage === 'support') this._mark(r, look, harmful);
        else {
          this.fx.rise(this._posOf(r), { color: look.accent, count: 9 });
          this.view.blast(this._posOf(r), 1.1);
          this.fx.dust(this._posOf(r), 1.7, { count: 16 });
        }
      }
      onHit?.();
      if (stage) await this._run(AFTERGLOW_MS, () => {});
    }, stage);
  }

  /** What a buff, heal or debuff leaves on a unit: a glow, and light winding up or draining away. */
  _mark(unit, look, harmful = false) {
    const at = this._posOf(unit), light = [look.color, look.accent];
    if (harmful) this.fx.afflict(at, light);
    else if (look.heal) this.fx.mend(at, light);
    else this.fx.empower(at, light);
    const fig = this.figures.get(unit.id);
    if (!fig) return;
    this._run(PULSE_MS, (t) => { if (!fig.dying) fig.tint(look.color, 0.18 * arc(t)); })
      .then(() => { if (!fig.busy && !fig.dying) this._rest(fig); });
  }

  animateDeath(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig) {
      this.updateBorders();
      this.updatePointer();
      return Promise.resolve();
    }
    const live = this.state.getUnitById(unit.id);
    if (!live || live.hp > 0) return Promise.resolve();
    const blow = this._blow ?? { dx: 0, dz: 0, weight: 1 };
    fig.dying = true;
    fig.busy++;
    fig.outline(0, 0);
    fig.idle(0);
    fig.sway = 0;
    let landed = false;
    // Thrown back in an arc, crashing to the ground.
    return this._run(COLLAPSE_MS, (t) => {
      const fly = phase(t, 0, 0.5);
      fig.pose('death', t);
      fig.nudge(blow.dx * 0.4 * easeOut(fly), blow.dz * 0.4 * easeOut(fly));
      fig.lift = arc(fly) * 0.34;
      const s = t < 0.5 ? 0 : spring(phase(t, 0.5, 1), 1.4, 4);
      fig.stretch(1 + 0.16 * s, 1 - 0.2 * s + 0.08 * arc(fly));
      fig.lean = -0.3 * arc(fly);
      fig.tint(blow.color ?? 0xffffff, Math.max(0, 0.4 - t * 2.5));
      if (!landed && t >= 0.5) {
        landed = true;
        this.fx.dust(fig.position, 1.3, { count: 8 });
        this.view.shake(0.05);
      }
    }).then(() => (live.downed ? this.updateBorders() : this._fade(unit, fig)));
  }

  /** Turn grey, fade away and leave the board. */
  _fade(unit, fig) {
    return this._run(FADE_MS, (t) => {
      fig.grey = t;
      fig.opacity = 1 - t;
    }).then(() => {
      this.removeUnit(unit);
      this.updatePointer();
    });
  }

  /** Back on its feet after a blow it endured (see animateDeath). */
  async animateGetUp(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig?.dying) return;
    fig.position.copy(this.view.worldPos(unit.x, unit.y));
    this.changeShape(unit);
    this.fx.pillar(fig.position, { color: 0xffd21f });
    await this._run(GET_UP_MS, (t) => fig.pose('death', 1 - easeOut(t)));
    fig.dying = false;
    fig.busy--;
    this.updateBorders();
    this.updateLowHp(unit);
  }

  // --- cutscenes ---

  /** Show the figures alone, without the team colors under them. */
  set bare(on) {
    this.borders.visible = !on;
  }

  async animateArrive(unit) {
    const fig = this.figures.get(unit.id);
    fig.opacity = 0;
    await fig.ready;
    await this._run(ARRIVE_MS, (t) => { fig.opacity = t; });
  }

  /** A small hop: this is the one speaking. */
  animateSpeak(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig || fig.busy || fig.dying) return;
    this._perform(fig, () => this._run(SPEAK_MS, (t) => this._hop(fig, t, 0.1)));
  }

  /** Leave the board the way the fallen do, but standing. */
  animateVanish(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig) return Promise.resolve();
    fig.dying = true;
    fig.busy++;
    fig.idle(0);
    this.fx.rise(fig.position, { color: 0xbfe8ff, count: 9, duration: 900 });
    return this._fade(unit, fig);
  }

  // --- reactions (fire and forget) ---

  /** A flash in the color of the blow, then thrown back along the blow and springing upright again. */
  animateDamageFlinch(unit, damageRatio) {
    const fig = this.figures.get(unit.id);
    if (!fig || fig.dying) return;
    const blow = this._blow;
    const force = Math.min(1.2, 0.5 + damageRatio * 1.5) * (blow?.weight ?? 0.8);
    const right = new THREE.Vector3().setFromMatrixColumn(this.view.camera.matrixWorld, 0);
    const side = blow ? blow.dx * right.x + blow.dz * right.z : Math.random() - 0.5;
    this._perform(fig, () => this._run(FLINCH_MS, (t) => {
      if (fig.dying) return;
      const push = blow ? 0.3 * force * (t < 0.16 ? easeOut(t / 0.16) : 1 - easeOut(phase(t, 0.3, 1))) : 0;
      const s = spring(t, 1.8, 3.6);
      fig.nudge((blow?.dx ?? 0) * push, (blow?.dz ?? 0) * push);
      fig.lift = arc(phase(t, 0, 0.5)) * 0.14 * force;
      fig.sway = (Math.abs(side) > 0.2 ? Math.sign(side) : side * 2) * 0.55 * force * s;
      fig.stretch(1 + 0.16 * force * s, 1 - 0.18 * force * s);
      if (t < 0.18) fig.tint(blow?.color ?? 0xff5a6a, blow?.flash ?? 0.3);
      else fig.tint(0xd02030, 0.45 * Math.min(1, force) * (1 - t));
    }));
  }

  /** Duck out of the way when an attack misses. */
  animateDodge(fig) {
    if (fig.busy || fig.dying) return;
    const right = new THREE.Vector3().setFromMatrixColumn(this.view.camera.matrixWorld, 0);
    let imaged = false;
    this._perform(fig, () => this._run(DODGE_MS, (t) => {
      const k = t < 0.35 ? easeOut(t / 0.35) : 1 - easeOut(phase(t, 0.5, 1));
      fig.nudge(right.x * k * 0.42, right.z * k * 0.42);
      fig.sway = k * 0.35;
      fig.lift = arc(phase(t, 0, 0.5)) * 0.12;
      fig.stretch(1 + 0.05 * k, 1 - 0.08 * k);
      if (!imaged && t > 0.08) { imaged = true; this._afterimage(fig, 0xdfeaff, 0.6); }
    }));
  }

  animateKnockback(unit, to) {
    const fig = this.figures.get(unit.id);
    if (!fig) return;
    const from = fig.position.clone();
    const end = this.view.worldPos(to.gx, to.gy);
    this.updateBorders();
    this.fx.dust(from, 0.9, { count: 5, dx: end.x - from.x, dz: end.z - from.z });
    this._perform(fig, () => this._run(KNOCKBACK_MS, (t) => {
      fig.position.lerpVectors(from, end, easeOut(t));
    }).then(() => {
      fig.position.copy(end);
      this.fx.dust(end, 1.2);
    }));
  }

  /** Crouch, hop, land: pickup collected or buff received. */
  animatePulse(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig || fig.dying) return;
    this.fx.ripple(fig.position, { color: 0xffc81f });
    this._perform(fig, () => this._run(PULSE_MS, (t) => this._hop(fig, t, 0.42)));
  }

  /** Jump cycle: anticipation, flight and a springy landing. */
  _hop(fig, t, height) {
    const crouch = arc(phase(t, 0, 0.22)), fly = phase(t, 0.18, 0.68), land = phase(t, 0.68, 1);
    const s = t > 0.68 ? spring(land, 1.2, 3.4) : 0;
    fig.lift = arc(fly) * height;
    fig.stretch(1 + 0.12 * crouch - 0.07 * arc(fly) + 0.13 * s, 1 - 0.16 * crouch + 0.11 * arc(fly) - 0.16 * s);
    return fly;
  }

  /** Victory leap with a full spin inside a column of light. */
  animateLevelUp(unit) {
    const fig = this.figures.get(unit.id);
    if (!fig || fig.dying) return;
    fig.level = unit.level;
    this.fx.pillar(fig.position, { duration: 1000 });
    this.fx.rise(fig.position, { color: 0xffd21f, count: 14, duration: 900 });
    const yaw = fig.facingYaw;
    this._perform(fig, () => this._run(1000, (t) => {
      const fly = this._hop(fig, t, 0.75);
      fig.setFacing(yaw + easeOut(fly) * Math.PI * 2);
      if (fly > 0.2) fig.pose('cast', Math.min(0.85, fly));
      fig.tint(0xffc81f, 0.3 * arc(t));
    }).then(() => fig.setFacing(yaw)));
  }
}
