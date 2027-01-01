// Map editor interaction: paint tiles, place/erase units, resize, load/save.
// Active only while ui screen === 'editor'. Reuses the game scene/camera/units.

import { BoardGestures } from '../input/board-gestures.js';
import { isWalkable } from '../world/grid.js';
import { TileType } from '../world/tile-types.js';
import {
  createBlankMap,
  mapFromWorld,
  worldFromMap,
  validateMap,
} from '../world/map-format.js';
import { addMapUnits } from '../sim/map-units.js';
import { createUnit, defaultFacing } from '../sim/unit.js';
import { patchUi, uiState } from '../core/store.js';
import { DEFAULT_SETTINGS } from '../config.js';

export class EditorController {
  constructor({ view, state, camera, units, bus }) {
    this.view = view;
    this.state = state;
    this.units = units;
    this.bus = bus;

    this.enabled = false;
    this.mapName = 'Untitled';
    this.tool = 'terrain'; // 'terrain' | 'unit' | 'erase'
    this.tileType = TileType.PATH;
    this.height = 1;
    this.unitPlayer = 1;
    this.unitClass = 'knight';
    this.unitLevel = 1;
    this.unitFacing = defaultFacing(this.unitPlayer);

    this._dirty = false;
    this._lastPaintKey = -1;

    // A click paints one tile and Shift-drag a stroke; the other buttons only pan.
    const paints = ({ button, ctrl }) => button === 0 && !ctrl;
    this.gestures = new BoardGestures({
      view, camera,
      isActive: () => this.enabled,
      onTap: ({ gx, gy }, press) => { if (paints(press)) this.applyTile(gx, gy); },
      draws: (press) => press.shift && paints(press),
      onDraw: ({ gx, gy }) => this.applyTile(gx, gy),
      onEnd: () => { this._flushTerrain(); this._lastPaintKey = -1; },
    });
    view.container.addEventListener('contextmenu', (e) => { if (this.enabled) e.preventDefault(); });
  }

  setEnabled(on) {
    this.enabled = !!on;
    this._dirty = false;
    this.gestures.cancel();
  }

  _syncUi(extra = {}) {
    const cur = uiState.value.editor || {};
    patchUi({
      editor: {
        ...cur,
        mapName: this.mapName,
        tool: this.tool,
        tileType: this.tileType,
        height: this.height,
        unitPlayer: this.unitPlayer,
        unitClass: this.unitClass,
        unitLevel: this.unitLevel,
        unitFacing: { ...this.unitFacing },
        w: this.state.world?.w ?? 0,
        h: this.state.world?.h ?? 0,
        unitCount: this.state.units.length,
        ...extra,
      },
    });
  }

  setTool(tool) {
    this.tool = tool;
    this._syncUi();
  }

  setTileType(t) {
    this.tileType = t;
    this.tool = 'terrain';
    this._syncUi();
  }

  setHeight(h) {
    this.height = Math.max(0, Math.min(2, h | 0));
    this.tool = 'terrain';
    this._syncUi();
  }

  setUnitPlayer(p) {
    this.unitPlayer = p === 2 ? 2 : 1;
    this.unitFacing = defaultFacing(this.unitPlayer);
    this.tool = 'unit';
    this._syncUi();
  }

  setUnitClass(classKey) {
    this.unitClass = classKey;
    this.tool = 'unit';
    this._syncUi();
  }

  setUnitLevel(level) {
    this.unitLevel = Math.max(1, Math.min(3, level | 0));
    this.tool = 'unit';
    this._syncUi();
  }

  setUnitFacing(facing) {
    const dx = Math.sign(facing?.dx || 0);
    const dy = Math.sign(facing?.dy || 0);
    if (Math.abs(dx) + Math.abs(dy) !== 1) return;
    this.unitFacing = { dx, dy };
    this.tool = 'unit';
    this._syncUi();
  }

  setMapName(name) {
    this.mapName = String(name || 'Untitled');
    this._syncUi();
  }

  /** Start a fresh blank map and enter editor mode. */
  open(w = DEFAULT_SETTINGS.gridW, h = DEFAULT_SETTINGS.gridH) {
    const map = createBlankMap(w, h, 'Untitled');
    this.load(map);
    this.setEnabled(true);
  }

  load(map) {
    const result = validateMap(map);
    if (!result.ok) throw new Error(result.error);

    this.mapName = map.name || 'Untitled';
    this.state.clearUnits();
    this.units.clear();

    const world = worldFromMap(map);
    this.state.world = world;
    this.view.setWorld(world);
    this.bus.emit('worldRebuilt', {});

    addMapUnits(this.state, map).forEach((unit) => this.units.addUnit(unit));
    this.units.updateBorders();
    this.view.requestRender();
    this._syncUi({ error: '' });
  }

  serialize() {
    return mapFromWorld(this.state.world, this.state.units, this.mapName);
  }

  newBlank(w, h) {
    const map = createBlankMap(w || this.state.world.w, h || this.state.world.h, this.mapName);
    this.load(map);
  }

  resize(w, h) {
    w = Math.max(5, Math.min(50, w | 0));
    h = Math.max(5, Math.min(50, h | 0));
    const old = this.state.world;
    if (!old || (old.w === w && old.h === h)) {
      this._syncUi();
      return;
    }

    const type = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        (y < old.h && x < old.w) ? old.type[y][x] : TileType.GRASS));
    const height = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x) =>
        (y < old.h && x < old.w) ? old.height[y][x] : 0));

    const kept = this.state.units.filter((u) => u.x < w && u.y < h);
    const map = {
      version: 1,
      name: this.mapName,
      w,
      h,
      type,
      height,
      units: kept.map((u) => {
        const entry = {
          player: u.player,
          class: u.class,
          level: u.level,
          x: u.x,
          y: u.y,
          facing: u.facing || defaultFacing(u.player),
        };
        if (u.tag) entry.tag = u.tag;
        if (u.from) entry.from = u.from;
        return entry;
      }),
    };
    this.load(map);
  }

  _rebuildWorldMeta() {
    const world = this.state.world;
    const map = mapFromWorld(world, [], this.mapName);
    const rebuilt = worldFromMap(map);
    world.path = rebuilt.path;
    world.centerTiles = rebuilt.centerTiles;
    world.topBaseX = rebuilt.topBaseX;
    world.topBaseY = rebuilt.topBaseY;
    world.botBaseX = rebuilt.botBaseX;
    world.botBaseY = rebuilt.botBaseY;
  }

  _flushTerrain() {
    if (!this._dirty) return;
    this._rebuildWorldMeta();
    this.view.setWorld(this.state.world);
    this.bus.emit('worldRebuilt', {});
    // Re-add unit meshes after terrain rebuild (setWorld only rebuilds tiles).
    this.units.clear();
    for (const u of this.state.units) this.units.addUnit(u);
    this.units.updateBorders();
    this.view.requestRender();
    this._dirty = false;
    this._syncUi();
  }

  applyTile(gx, gy) {
    const world = this.state.world;
    if (!world || gx < 0 || gx >= world.w || gy < 0 || gy >= world.h) return;
    const key = gy * world.w + gx;
    if (key === this._lastPaintKey) return;
    this._lastPaintKey = key;

    if (this.tool === 'erase') {
      const unit = this.state.getUnitAtTile(gx, gy);
      if (unit) {
        this.state.removeUnit(unit);
        this.units.removeUnit(unit);
        this._syncUi();
      }
      return;
    }

    if (this.tool === 'unit') {
      if (!isWalkable(world, gx, gy)) return;
      const existing = this.state.getUnitAtTile(gx, gy);
      if (existing) {
        this.state.removeUnit(existing);
        this.units.removeUnit(existing);
      }
      const unit = createUnit({
        id: this.state.ids.next(),
        player: this.unitPlayer,
        classKey: this.unitClass,
        x: gx,
        y: gy,
        level: this.unitLevel,
      });
      unit.facing = { ...this.unitFacing };
      this.state.addUnit(unit);
      this.units.addUnit(unit);
      this.units.updateBorders();
      this.view.requestRender();
      this._syncUi();
      return;
    }

    // terrain
    world.type[gy][gx] = this.tileType;
    world.height[gy][gx] = this.height;
    world.path[gy][gx] = isWalkable(world, gx, gy);
    this._dirty = true;

    if (!isWalkable(world, gx, gy)) {
      const unit = this.state.getUnitAtTile(gx, gy);
      if (unit) {
        this.state.removeUnit(unit);
        this.units.removeUnit(unit);
      }
    }
  }
}
