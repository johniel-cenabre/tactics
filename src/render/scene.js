// Scene/renderer/camera owner + render loop. Presentation only: it renders whatever
// is in the scene graph and exposes worldPos + requestRender helpers that the other
// render modules use. No game rules live here.
//
// Everything on the board is unlit pixel art, so there are no lights, no shadow map
// and no environment map: colors come straight from the sprites.

import * as THREE from 'three';
import { TILE_SIZE } from '../config.js';
import { buildTileMesh, freeStageArt, loadTerrainArt, halfW, halfH } from './tiles.js';
import { tileSurfaceY } from './terrain/ground-mesh.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';

const FOG_RANGE = [38, 100];

/** Idle scenes still breathe (sprites, wind, water) but at a battery-friendly rate. */
const AMBIENT_FRAME_MS = 1000 / 30;
const IDLE_AFTER_MS = 500;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

function disposeGroup(group) {
  group.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
}

export class SceneView {
  constructor(container, world) {
    this.container = container;
    this._useWorld(world);

    this.scene = new THREE.Scene();
    sharedUniforms.uFogRange.value.set(...FOG_RANGE);

    this.camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 200);

    this.renderer = new THREE.WebGLRenderer({ antialias: false, stencil: true, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(this.renderer.domElement);

    this.needsRender = true;
    this.lastInteractionTime = 0;
    this.lastFrameTime = 0;
    this._frameCount = 0;
    this._loopActive = false;
    this._cameraActive = false;
    this._tweensActive = false;
    this._blastStart = 0;
    /** Callbacks run before every rendered frame: hook(now). */
    this.frameHooks = [];
    // Materials that pulse (highlight tiles). Populated by highlights module.
    this.pulseMaterials = [];

    // The board appears as soon as its art is in; setWorld() may run before that.
    this.tilesGroup = new THREE.Group();
    this.scene.add(this.tilesGroup);
    /** Settles once the board on screen is the current one. */
    this.terrainReady = this._rebuildTerrain();

    this._resize = this._resize.bind(this);
    this._animate = this._animate.bind(this);
    window.addEventListener('resize', this._resize);
    this._resize();
  }

  _useWorld(world) {
    this.world = world;
    this.hw = halfW(world);
    this.hh = halfH(world);
  }

  worldPos(gx, gy, out) {
    const v = out || new THREE.Vector3();
    v.set(gx * TILE_SIZE - this.hw + TILE_SIZE / 2, this.surfaceY(gx, gy), gy * TILE_SIZE - this.hh + TILE_SIZE / 2);
    return v;
  }

  surfaceY(gx, gy) {
    return tileSurfaceY(this.world, gx, gy);
  }

  /**
   * Prepare every shader and texture in the scene, hidden effects included, so the first
   * spell does not stall the battle. Compiling runs beside the game; the full draw that
   * follows is needed because graphics drivers finish a shader only when it is first used.
   */
  async warmUp() {
    await this.renderer.compileAsync(this.scene, this.camera);
    const hidden = [];
    this.scene.traverse((obj) => {
      if (!obj.material || obj.visible) return;
      obj.visible = true;
      hidden.push(obj);
    });
    this.renderer.render(this.scene, this.camera);
    for (const obj of hidden) obj.visible = false;
    this.markDirty(); // a clean frame replaces this one before it reaches the screen
  }

  /** Mark the scene dirty without treating it as user interaction (camera/tween pans). */
  markDirty() {
    this.needsRender = true;
    if (!this._loopActive) this.start();
  }

  setPresentationActive({ camera = this._cameraActive, tweens = this._tweensActive } = {}) {
    this._cameraActive = camera;
    this._tweensActive = tweens;
    if (camera || tweens) this.markDirty();
  }

  requestRender() {
    this.lastInteractionTime = performance.now();
    this.markDirty();
  }

  setWorld(world) {
    this._useWorld(world);
    this.terrainReady = this._rebuildTerrain();
  }

  /** Build the board as soon as its art is in; a story stage without its own gets the usual one. */
  async _rebuildTerrain() {
    const { world } = this;
    try {
      const art = await loadTerrainArt(world.look).catch((err) => {
        console.error(`[terrain] art of ${world.look ?? 'the land'} failed to load`, err);
        return loadTerrainArt();
      });
      if (world !== this.world) return; // another map was chosen meanwhile
      this.scene.remove(this.tilesGroup);
      disposeGroup(this.tilesGroup);
      this.tilesGroup = buildTileMesh(world, art);
      this.scene.add(this.tilesGroup);
      freeStageArt(world.look);
      this.requestRender();
    } catch (err) {
      console.error('[terrain] the board could not be built', err);
    }
  }

  _resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    sharedUniforms.uAspect.value = this.camera.aspect;
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.requestRender();
  }

  start() {
    if (this._loopActive) return;
    this._loopActive = true;
    requestAnimationFrame(this._animate);
  }

  _animate(now) {
    requestAnimationFrame(this._animate);
    this._frameCount++;
    const presenting = this._cameraActive || this._tweensActive;
    if (!presenting && !this.needsRender) {
      const idle = now - this.lastInteractionTime > IDLE_AFTER_MS;
      if (idle && (REDUCED_MOTION.matches || now - this.lastFrameTime < AMBIENT_FRAME_MS - 2)) return;
      if (!idle && this._frameCount % 2 !== 0) return;
    }
    this.lastFrameTime = now;
    this._render(now);
  }

  _render(now) {
    sharedUniforms.uTime.value = (now / 1000) % 3600;
    sharedUniforms.uBlast.value.z = Math.max(0, now - this._blastStart) / 1000;
    this.camera.updateMatrixWorld();
    for (const hook of this.frameHooks) hook(now);
    const pulse = 0.6 + 0.4 * Math.sin(now * 0.004);
    const pm = this.pulseMaterials;
    for (let i = 0; i < pm.length; i++) pm[i].opacity = (i % 2 === 0 ? 0.4 : 0.7) * pulse;
    this._drawShaken(now);
    this.needsRender = false;
  }

  /** Jolt the view for a moment; strength is in world units. */
  shake(strength, duration = 220) {
    this._shake = { strength: Math.min(0.22, strength), start: performance.now(), duration };
  }

  /** A shock wave: trees around the spot are pushed outwards and swing back. */
  blast({ x, z }, strength = 1) {
    if (REDUCED_MOTION.matches) return;
    this._blastStart = performance.now();
    sharedUniforms.uBlast.value.set(x, z, 0, strength);
  }

  _drawShaken(now) {
    const s = this._shake;
    const left = s ? 1 - (now - s.start) / s.duration : 0;
    if (left <= 0 || REDUCED_MOTION.matches) {
      this._shake = null;
      this.renderer.render(this.scene, this.camera);
      return;
    }
    // Offset only for this draw, so camera logic never sees the jolt.
    const p = this.camera.position, x = p.x, y = p.y, z = p.z;
    const k = s.strength * Math.min(1, left) ** 2;
    p.set(x + Math.sin(now * 0.09) * k, y + Math.sin(now * 0.13 + 1) * k * 0.7, z + Math.cos(now * 0.11) * k);
    this.renderer.render(this.scene, this.camera);
    p.set(x, y, z);
  }
}
