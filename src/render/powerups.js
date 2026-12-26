// Powerup pickups. Subscribes to sim events and mirrors the powerup set as hovering
// gem sprites over a slowly turning glow. Keyed by tile index like the sim state.

import { POWERUP_COLORS } from '../sim/powerups.js';

export class PowerupRenderer {
  constructor(sceneView, bus, effects) {
    this.view = sceneView;
    this.fx = effects;
    this.byKey = new Map();
    bus.on('powerupSpawned', ({ gx, gy, type }) => this.add(gx, gy, type));
    bus.on('powerupCollected', ({ gx, gy }) => this.remove(gx, gy));
    bus.on('worldRebuilt', () => this.clear());
    sceneView.frameHooks.push((now) => this._float(now));
  }

  _key(gx, gy) {
    return gy * this.view.world.w + gx;
  }

  add(gx, gy, type) {
    const color = POWERUP_COLORS[type];
    this.remove(gx, gy);
    const pos = this.view.worldPos(gx, gy);
    this.byKey.set(this._key(gx, gy), {
      pos,
      phase: gx * 1.3 + gy,
      gem: this.fx.sprite('gem', { color }),
      glow: this.fx.sprite('sigil', { color }),
    });
    this.fx.pillar(pos, { color });
    this.view.requestRender();
  }

  _float(now) {
    for (const { pos, phase, gem, glow } of this.byKey.values()) {
      const s = now * 0.001;
      gem?.set(pos.x, pos.y, pos.z, { up: 0.55 + Math.sin(s * 2.4 + phase) * 0.07, scale: 0.85 });
      glow?.set(pos.x, pos.y + 0.02, pos.z, { flat: true, roll: s * 0.7, scale: 0.32, alpha: 0.75 + 0.25 * Math.sin(s * 3 + phase) });
    }
  }

  remove(gx, gy) {
    const key = this._key(gx, gy);
    const entry = this.byKey.get(key);
    if (!entry) return;
    entry.gem?.free();
    entry.glow?.free();
    this.fx.burst(entry.pos, { count: 8 });
    this.byKey.delete(key);
    this.view.requestRender();
  }

  clear() {
    for (const { gem, glow } of this.byKey.values()) {
      gem?.free();
      glow?.free();
    }
    this.byKey.clear();
  }
}
