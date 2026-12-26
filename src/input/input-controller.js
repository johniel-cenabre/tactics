// Input controller: translates pointer/touch/wheel into camera moves and, on a
// click, into game intents dispatched through the command bus. It owns the local
// interaction state (which unit is selected, whether we're in move / attack / skill /
// facing targeting, and which target is being previewed) and drives the highlight
// overlay. It never mutates the sim directly — every action becomes an intent.
//
// Acting on a target takes two beats: the first shows what would happen, the second
// commits. A mouse previews by hovering, so a single click is enough; touch and
// keyboard press the same target twice, or use the button on the preview card.

import { pointerToNdc, createTilePicker } from './raycast.js';
import { getReachable, getTilesInManhattanRange, hasLineOfSight } from '../world/grid.js';
import { getEffectiveStat } from '../sim/unit.js';
import { getAvailableSkills, getSkillTargetTiles, getSkillRangeTiles } from '../sim/skills.js';
import { cardinalFacingsForUnit, endTurnWithFacing, facingHighlightTiles } from '../ai/helpers.js';
import { describeAction } from '../ui/describe-action.js';
import { facingToward } from '../sim/unit.js';

const CLICK_DRAG_THRESHOLD_PX = 5;
/** Matches camera-controller ROTATE_SENSITIVITY — twist radians → rotate() pixel args. */
const ROTATE_SENSITIVITY = 0.004;

function normalizeAngle(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

function snapFacingToward(unit, gx, gy, allowedFacings) {
  if (!allowedFacings.length) return unit.facing;
  const direct = facingToward(unit.x, unit.y, gx, gy);
  if (direct && allowedFacings.some((f) => f.dx === direct.dx && f.dy === direct.dy)) return direct;
  return snapFacingFromTile(null, unit, gx, gy, allowedFacings);
}

function snapFacingFromTile(view, unit, gx, gy, allowedFacings) {
  if (!allowedFacings.length) return unit.facing;
  let angle;
  if (view) {
    const unitPos = view.worldPos(unit.x, unit.y);
    const clickPos = view.worldPos(gx, gy);
    const dx = clickPos.x - unitPos.x;
    const dz = clickPos.z - unitPos.z;
    angle = dx * dx + dz * dz > 1e-6 ? Math.atan2(dx, dz) : Math.atan2(unit.facing.dx, unit.facing.dy);
  } else {
    const dx = gx - unit.x;
    const dy = gy - unit.y;
    angle = dx !== 0 || dy !== 0 ? Math.atan2(dx, dy) : Math.atan2(unit.facing.dx, unit.facing.dy);
  }
  let best = allowedFacings[0];
  let bestDiff = Math.abs(normalizeAngle(angle - Math.atan2(best.dx, best.dy)));
  for (let i = 1; i < allowedFacings.length; i++) {
    const f = allowedFacings[i];
    const d = Math.abs(normalizeAngle(angle - Math.atan2(f.dx, f.dy)));
    if (d < bestDiff) {
      bestDiff = d;
      best = f;
    }
  }
  return best;
}

export class InputController {
  /** @param {() => boolean} opts.choosesFacing whether the player sets facing by hand */
  constructor({ view, state, controller, camera, highlights, bus, dispatch, units, rally, choosesFacing = () => false }) {
    this.view = view;
    this.state = state;
    this.controller = controller;
    // Outbound intent sink: controller.dispatch offline, or the netplay sender
    // online (so local moves are also forwarded to the peer). Swappable by main.
    this.dispatch = dispatch || ((intent) => controller.dispatch(intent));
    this.camera = camera;
    this.highlights = highlights;
    this.units = units;
    this.rally = rally;
    this.choosesFacing = choosesFacing;
    this.bus = bus;
    this.container = view.container;
    this.pickTile = createTilePicker(view);

    this.selectedUnitId = null;
    this.mode = 'move'; // 'move' | 'attack' | 'skill' | 'facing' | 'rally'
    this.skillIndex = -1;
    this.rangeKeys = new Set(); // valid target/move tile keys
    this.targets = new Map();   // tile key → unit that can be acted on right now
    this.focused = null;        // the target whose preview is showing
    this.cursor = null;         // tile under the pointer or keyboard cursor
    this._hoverFrame = null;
    this._allowedFacings = [];
    this.busy = false;
    /** When false, pointer/touch/wheel are ignored (e.g. map editor is active). */
    this.enabled = true;

    this._isPanning = false;
    this._isRotating = false;
    this._ctrlOnDown = false;
    this._prevNdc = null;
    this._downPixel = { x: 0, y: 0 };
    this._isTouch = false;
    this._pinchDist = null;
    this._pinchAngle = null;

    this._bind();
    this._subscribe();
  }

  _key(gx, gy) {
    return gy * this.state.world.w + gx;
  }

  _subscribe() {
    const refresh = () => this.onTurnRefreshed();
    this.bus.on('turnChanged', () => { this._exitFacingMode(); refresh(); });
    this.bus.on('playingStarted', refresh);
    this.bus.on('actionResolved', refresh);
    this.bus.on('rallyChanged', () => {
      if (this.mode === 'rally' ? !this.rally.plan : this.rally.controls()) refresh();
    });
    this.bus.on('turnEndRequested', () => {
      if (this.state.phase !== 'playing' || !this.state.isHumanTurn()) return;
      this._finishTurn(); // sent while the last action is still wrapping up
    });
  }

  onTurnRefreshed() {
    if (this.mode === 'facing') return;
    this.clearSelection();
    const unit = this._activeHumanUnit();
    if (unit) this.selectUnitForMove(unit);
  }

  // --- interaction modes (called by UI / clicks) ---

  selectUnitForMove(unit) {
    this._begin(unit, 'move');
    const { world } = this.state;
    const tiles = [];
    if (!this.state.hasMoved) {
      const reachable = getReachable(world, unit.x, unit.y, getEffectiveStat(unit, 'agi'), this.state.units, unit);
      reachable.forEach((d, k) => {
        if (d === 0) return;
        tiles.push({ gx: k % world.w, gy: (k / world.w) | 0 });
        this.rangeKeys.add(k);
      });
    }
    // Enemies already in reach can be attacked straight away.
    if (!this.state.hasAttacked) this._addTargets(this._enemiesInReach(unit));
    this.highlights.show(tiles, 'move', this._targetTiles());
    this._emitSelection();
  }

  enterAttackMode() {
    const unit = this._activeHumanUnit();
    if (!unit || this.state.hasAttacked) return;
    this._begin(unit, 'attack');
    const { world } = this.state;
    const tiles = [];
    getTilesInManhattanRange(world, unit.x, unit.y, unit.range ?? 1).forEach((_, k) => {
      const gx = k % world.w, gy = (k / world.w) | 0;
      if (!hasLineOfSight(world, unit.x, unit.y, gx, gy)) return;
      tiles.push({ gx, gy });
      this.rangeKeys.add(k);
    });
    this._addTargets(this._enemiesInReach(unit));
    this.highlights.show(tiles, 'attack', this._targetTiles());
    this._emitSelection();
  }

  enterSkillMode(skillIndex) {
    const unit = this._activeHumanUnit();
    if (!unit || this.state.hasAttacked) return;
    const skill = getAvailableSkills(this.state, unit)[skillIndex];
    if (!skill || skill.disabled) return;
    this._begin(unit, 'skill', skillIndex);
    const targets = getSkillTargetTiles(this.state, unit, skill);
    this._addTargets(targets.map((t) => t.targetUnit ?? unit));
    this.rangeKeys = new Set(this.targets.keys());
    this.highlights.show(getSkillRangeTiles(this.state, unit, skill), 'skill');
    this._emitSelection();
    if (skill.target === 'self') this.focusTarget(unit);
  }

  /** Choose which units gather where; the next tile pressed becomes the spot. */
  enterRallyMode() {
    const unit = this._activeHumanUnit();
    if (!unit || this.busy || this.mode === 'facing') return;
    this._begin(unit, 'rally');
    this.highlights.clear();
    this.rally.begin(unit.player);
    this._emitSelection();
  }

  /** Start a fresh interaction for a unit, dropping whatever was in progress. */
  _begin(unit, mode, skillIndex = -1) {
    this.selectedUnitId = unit.id;
    this.mode = mode;
    this.skillIndex = skillIndex;
    this.rangeKeys = new Set();
    this.targets = new Map();
    this.focusTarget(null);
    if (mode !== 'rally') this.rally.cancelPlan();
    this._closeTappedCard();
  }

  _addTargets(units) {
    for (const u of units) this.targets.set(this._key(u.x, u.y), u);
  }

  _targetTiles() {
    return [...this.targets.values()].map((u) => ({ gx: u.x, gy: u.y }));
  }

  _enemiesInReach(unit) {
    const { world } = this.state;
    return this.state.getLivingUnits().filter((o) => o.player !== unit.player
      && Math.abs(o.x - unit.x) + Math.abs(o.y - unit.y) <= (unit.range ?? 1)
      && hasLineOfSight(world, unit.x, unit.y, o.x, o.y));
  }

  /** Preview the current action on a target, or clear the preview with null. */
  focusTarget(target) {
    if ((this.focused?.id ?? null) === (target?.id ?? null)) return;
    this.focused = target;
    const unit = target && this._activeHumanUnit();
    const skill = unit && this.mode === 'skill' ? getAvailableSkills(this.state, unit)[this.skillIndex] : null;
    this.bus.emit('actionPreview', { preview: unit ? describeAction(this.state, unit, target, skill) : null });
  }

  /** Carry out the previewed action. */
  async commitFocused() {
    const unit = this._activeHumanUnit(), target = this.focused;
    if (!unit || !target || this.busy || this.state.hasAttacked) return;
    const { mode, skillIndex } = this;
    this.focusTarget(null);
    if (mode === 'skill') {
      await this._dispatch({ type: 'skill', unitId: unit.id, targetId: target === unit ? null : target.id, skillIndex });
    } else {
      await this._dispatch({ type: 'attack', unitId: unit.id, targetId: target.id });
    }
  }

  /** Leave attack or skill targeting, or the rally plan. Returns false when there was nothing to cancel. */
  cancel() {
    const unit = this._activeHumanUnit();
    if (this.focused && this.mode === 'move') { this.focusTarget(null); return true; }
    if (!unit || !['attack', 'skill', 'rally'].includes(this.mode)) return false;
    this.selectUnitForMove(unit);
    return true;
  }

  async undoMove() {
    const unit = this._activeHumanUnit();
    if (!unit || !this.state.lastMove || this.busy) return;
    this.focusTarget(null);
    await this._dispatch({ type: 'undoMove', unitId: unit.id });
  }

  /** Finish the turn: facing the nearest enemy, or as the player chooses. */
  endTurn() {
    const unit = this._activeHumanUnit();
    if (!unit || this.mode === 'facing' || this.busy) return;
    this._finishTurn();
  }

  _finishTurn() {
    const unit = this._activeHumanUnit();
    if (!unit) return;
    this.focusTarget(null);
    if (this.choosesFacing()) this.enterFacingMode();
    else this._confirmEndTurn(unit, endTurnWithFacing(this.state, unit).facing);
  }

  enterFacingMode() {
    const unit = this._activeHumanUnit();
    if (!unit) return;
    this._begin(unit, 'facing');
    this._allowedFacings = cardinalFacingsForUnit(this.state, unit);
    const tiles = facingHighlightTiles(this.state, unit);
    this.rangeKeys = new Set(tiles.map((t) => this._key(t.gx, t.gy)));
    this.highlights.show(tiles, 'facing');
    if (this.units) {
      this.units.setFacingMode(true);
      this.units.showFacingArrow(unit.id);
      const initial = endTurnWithFacing(this.state, unit).facing || unit.facing;
      this._facing = initial;
      this.units.setFacingPreview(unit.id, initial);
    }
    this._emitSelection();
  }

  _exitFacingMode() {
    if (this.mode !== 'facing') return;
    if (this.units) {
      this.units.hideFacingArrow();
      this.units.setFacingMode(false);
    }
    this._allowedFacings = [];
  }

  clearSelection() {
    this._exitFacingMode();
    this.selectedUnitId = null;
    this.mode = 'move';
    this.skillIndex = -1;
    this.rangeKeys = new Set();
    this.targets = new Map();
    this.focusTarget(null);
    this.rally.cancelPlan();
    this._closeTappedCard();
    this.highlights.clear();
    this._emitSelection();
  }

  /** A mouse or the keyboard cursor keeps pointing at a unit; after a tap its details should not linger. */
  _closeTappedCard() {
    if (!this.cursor) this.bus.emit('previewUnit', { unit: null });
  }

  /** The active unit when the player is the one deciding for it. */
  _activeHumanUnit() {
    const state = this.state;
    if (state.phase !== 'playing' || !state.isHumanTurn() || this.rally.controls()) return null;
    const unit = state.getActiveUnit();
    return unit && unit.hp > 0 ? unit : null;
  }

  _emitSelection() {
    const unit = this.selectedUnitId != null ? this.state.getUnitById(this.selectedUnitId) : null;
    this.bus.emit('selectionChanged', { unit, mode: this.mode, skillIndex: this.skillIndex, targets: this.targets.size });
  }

  _updateFacingFromPointer(clientX, clientY) {
    const unit = this._activeHumanUnit();
    if (!unit || this.mode !== 'facing' || !this._allowedFacings.length) return;
    const ndc = pointerToNdc(this.container, clientX, clientY);
    const tile = this.pickTile(ndc.x, ndc.y);
    if (!tile) return;
    this.turnToward(tile.gx, tile.gy);
  }

  /** Preview facing a tile while choosing the final direction. */
  turnToward(gx, gy) {
    const unit = this._activeHumanUnit();
    if (!unit || this.mode !== 'facing') return;
    this._facing = snapFacingToward(unit, gx, gy, this._allowedFacings);
    this.units?.setFacingPreview(unit.id, this._facing);
  }

  confirmFacing() {
    const unit = this._activeHumanUnit();
    if (unit && this.mode === 'facing') this._confirmEndTurn(unit, this._facing);
  }

  // --- pointing at tiles ---

  /** The pointer or keyboard cursor is over a tile (null when it left the board). */
  pointAt(tile) {
    if (tile?.gx === this.cursor?.gx && tile?.gy === this.cursor?.gy) return;
    this.cursor = tile;
    this.highlights.point(tile);
    if (!tile || this.state.phase !== 'playing' || this.busy || this.mode === 'facing') return;
    const target = this.targets.get(this._key(tile.gx, tile.gy));
    if (target) this.focusTarget(target);
    else if (this.focused && !this._isSelfSkill()) this.focusTarget(null);
    this.bus.emit('previewUnit', { unit: this._otherUnitAt(tile) });
  }

  _isSelfSkill() {
    return this.mode === 'skill' && this.focused?.id === this.selectedUnitId;
  }

  /** Any unit on the tile except the active one, whose details are always on screen. */
  _otherUnitAt({ gx, gy }) {
    const unit = this.state.getUnitAtTile(gx, gy);
    return unit && unit !== this.state.getActiveUnit() ? unit : null;
  }

  // --- click resolution ---

  /** Press a tile: place, move, preview or act, depending on what is going on. */
  async activateTile(gx, gy) {
    if (this.busy) return;
    const state = this.state;

    if (state.phase === 'draft') {
      if (state.gameMode === 'online' && this.controller.currentDraftPlayer !== state.localPlayerNumber) return;
      const d = state.draft;
      if (d && d.pendingClassKey && d.placementTiles && d.placementTiles.some((t) => t.gx === gx && t.gy === gy)) {
        this.busy = true;
        await this.dispatch({ type: 'draftPlace', gx, gy });
        this.busy = false;
      }
      return;
    }

    if (state.phase !== 'playing' || state.gameMode === 'cvcpu') return;
    const unit = this._activeHumanUnit();

    if (this.mode === 'facing' && unit) {
      const facing = snapFacingToward(unit, gx, gy, this._allowedFacings);
      await this._confirmEndTurn(unit, facing);
      return;
    }

    if (this.mode === 'rally') {
      const spot = this.rally.plan?.spot;
      if (spot?.gx === gx && spot?.gy === gy) this.rally.confirm();
      else this.rally.aim(gx, gy);
      return;
    }

    const target = unit && this.targets.get(this._key(gx, gy));
    if (target) {
      if (this.focused?.id === target.id) await this.commitFocused();
      else this.focusTarget(target);
      return;
    }
    if (this.mode === 'attack' || this.mode === 'skill') return;

    this.focusTarget(null);
    const other = this._otherUnitAt({ gx, gy });
    this.bus.emit('previewUnit', { unit: other });
    if (other || !unit) return;
    if (gx === unit.x && gy === unit.y) this.selectUnitForMove(unit);
    else if (this.selectedUnitId === unit.id && !state.hasMoved && this.rangeKeys.has(this._key(gx, gy))) {
      await this._dispatch({ type: 'move', unitId: unit.id, toGx: gx, toGy: gy });
    }
  }

  async _confirmEndTurn(unit, facing) {
    this.busy = true;
    this._exitFacingMode();
    this.highlights.clear();
    this.rangeKeys = new Set();
    this.targets = new Map();
    this.mode = 'move';
    try {
      await this.dispatch({ type: 'endTurn', unitId: unit.id, facing: facing || unit.facing });
    } finally {
      this.busy = false;
    }
  }

  async _dispatch(intent) {
    this.busy = true;
    this.highlights.clear();
    this.rangeKeys = new Set();
    this.targets = new Map();
    try {
      await this.dispatch(intent);
    } finally {
      this.busy = false;
    }
  }

  // --- DOM wiring ---

  _bind() {
    const c = this.container;
    c.style.cursor = 'grab';
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);

    window.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('wheel', this._onWheel, { passive: false });
    // Touch stays on the canvas only. Window-level non-passive touchmove
    // blocks native scroll on Android Chrome even when preventDefault is skipped.
    c.addEventListener('touchstart', this._onTouchStart, { passive: false });
    c.addEventListener('touchmove', this._onTouchMove, { passive: false });
    c.addEventListener('touchend', this._onTouchEnd, { passive: false });
    c.addEventListener('touchcancel', this._onTouchEnd, { passive: false });
  }

  _isUiTarget(target) {
    const el = target && (target.nodeType === 1 ? target : target.parentElement);
    // app-root hosts every overlay; include it so scrollable panels
    // (mode-select, turn-menu skill list, unit-details, etc.) keep native touch scroll.
    return !!(el && el.closest(
      'app-root, button, input, select, textarea, a',
    ));
  }

  _onPointerDown(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'touch') return; // handled by touch events
    if (this._isUiTarget(e.target)) return;
    this._downPixel = { x: e.clientX, y: e.clientY };
    this._isTouch = false;
    this._ctrlOnDown = e.ctrlKey;
    this._prevNdc = pointerToNdc(this.container, e.clientX, e.clientY);
    this.container.style.cursor = 'grabbing';
  }

  _onPointerMove(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'touch') return;
    if (this.mode === 'facing' && !this._isPanning && !this._isRotating) {
      this._updateFacingFromPointer(e.clientX, e.clientY);
      return;
    }
    if (this._prevNdc) this._drag(e.clientX, e.clientY, e.ctrlKey);
    else this._hover(e);
  }

  /** Look up the tile under the mouse at most once per frame. */
  _hover({ clientX, clientY, target }) {
    if (this._isUiTarget(target)) return;
    cancelAnimationFrame(this._hoverFrame);
    this._hoverFrame = requestAnimationFrame(() => {
      const ndc = pointerToNdc(this.container, clientX, clientY);
      this.pointAt(this.pickTile(ndc.x, ndc.y));
    });
  }

  _drag(clientX, clientY, ctrlKey) {
    if (this._prevNdc == null) return;
    const dx = clientX - this._downPixel.x;
    const dy = clientY - this._downPixel.y;
    if (!this._isPanning && !this._isRotating && (Math.abs(dx) > CLICK_DRAG_THRESHOLD_PX || Math.abs(dy) > CLICK_DRAG_THRESHOLD_PX)) {
      if (ctrlKey || this._ctrlOnDown) this._isRotating = true;
      else this._isPanning = true;
      this.camera.disableFollow();
    }
    if (this._isRotating) {
      this.camera.rotate(dx, dy);
      this._downPixel = { x: clientX, y: clientY };
    } else if (this._isPanning) {
      const curr = pointerToNdc(this.container, clientX, clientY);
      this.camera.panFromNdc(this._prevNdc, curr, this._isTouch ? 1 : 1);
      this._prevNdc = curr;
    }
  }

  _onPointerUp(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'touch') return;
    this._endDrag(e.clientX, e.clientY);
  }

  _endDrag(clientX, clientY) {
    if (this._prevNdc != null && !this._isPanning && !this._isRotating) {
      const ndc = pointerToNdc(this.container, clientX, clientY);
      const tile = this.pickTile(ndc.x, ndc.y);
      if (tile) this.activateTile(tile.gx, tile.gy);
    }
    this._prevNdc = null;
    this._isPanning = false;
    this._isRotating = false;
    this._ctrlOnDown = false;
    this.container.style.cursor = 'grab';
  }

  _onWheel(e) {
    if (!this.enabled) return;
    if (this._isUiTarget(e.target)) return;
    e.preventDefault();
    this.camera.disableFollow();
    this.camera.zoom(e.deltaY);
  }

  _touchCoords(e) {
    if (e.touches && e.touches.length > 0) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    if (e.changedTouches && e.changedTouches.length > 0) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
    return { x: 0, y: 0 };
  }

  _touchDistance(touches) {
    if (!touches || touches.length < 2) return 0;
    return Math.hypot(touches[1].clientX - touches[0].clientX, touches[1].clientY - touches[0].clientY);
  }

  _touchAngle(touches) {
    return Math.atan2(
      touches[1].clientY - touches[0].clientY,
      touches[1].clientX - touches[0].clientX,
    );
  }

  _normalizeAngleDelta(delta) {
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    return delta;
  }

  _beginTwoFingerTouch(touches) {
    this._pinchDist = this._touchDistance(touches);
    this._pinchAngle = this._touchAngle(touches);
    this._prevNdc = null;
    this._isPanning = false;
    this._isRotating = false;
  }

  _onTouchStart(e) {
    if (!this.enabled) return;
    if (this._isUiTarget(e.target)) return;
    if (e.touches.length === 2) {
      this._beginTwoFingerTouch(e.touches);
      return;
    }
    if (e.touches.length !== 1) return;
    this._pinchDist = null;
    this._pinchAngle = null;
    const c = this._touchCoords(e);
    this._downPixel = { x: c.x, y: c.y };
    this._isTouch = true;
    this._ctrlOnDown = false;
    this._prevNdc = pointerToNdc(this.container, c.x, c.y);
  }

  _onTouchMove(e) {
    if (!this.enabled) return;
    if (this._isUiTarget(e.target)) return;
    if (e.touches.length === 2) {
      e.preventDefault();
      if (this._pinchDist == null) {
        this._beginTwoFingerTouch(e.touches);
        return;
      }
      const d = this._touchDistance(e.touches);
      const angle = this._touchAngle(e.touches);
      if (this._pinchDist != null && this._pinchDist > 0) {
        this.camera.disableFollow();
        this.camera.zoom(-(d - this._pinchDist), 0.15);
      }
      if (this._pinchAngle != null) {
        const delta = this._normalizeAngleDelta(angle - this._pinchAngle);
        if (Math.abs(delta) > 0.001) {
          this.camera.disableFollow();
          this.camera.rotate(-delta / ROTATE_SENSITIVITY, 0);
        }
      }
      this._pinchDist = d;
      this._pinchAngle = angle;
      return;
    }
    if (e.touches.length !== 1) return;
    e.preventDefault();
    const c = this._touchCoords(e);
    if (this.mode === 'facing' && !this._isPanning && !this._isRotating) {
      this._updateFacingFromPointer(c.x, c.y);
      return;
    }
    this._drag(c.x, c.y, false);
  }

  _onTouchEnd(e) {
    if (!this.enabled) return;
    if (e.touches.length === 1) {
      this._pinchDist = null;
      this._pinchAngle = null;
      const t = e.touches[0];
      this._downPixel = { x: t.clientX, y: t.clientY };
      this._isTouch = true;
      this._prevNdc = pointerToNdc(this.container, t.clientX, t.clientY);
      return;
    }
    if (e.touches.length < 2) {
      this._pinchDist = null;
      this._pinchAngle = null;
    }
    if (e.touches.length >= 1) return;
    const c = this._touchCoords(e);
    this._isTouch = false;
    this._endDrag(c.x, c.y);
  }
}
