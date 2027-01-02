// Input controller: turns taps on the board (see board-gestures.js) into game intents
// dispatched through the command bus. It owns the local interaction state (which unit is
// selected, whether we're in move / attack / skill / facing targeting, and which target is
// being previewed) and drives the highlight overlay. It never mutates the sim directly —
// every action becomes an intent.
//
// Acting on a target takes two beats: the first shows what would happen, the second
// commits. A mouse previews by hovering, so a single click is enough; touch and
// keyboard press the same target twice, or use the button on the preview card.

import { BoardGestures, normalizeAngle } from './board-gestures.js';
import { getReachable, getTilesInManhattanRange, hasLineOfSight } from '../world/grid.js';
import { facingToward, moveTiles } from '../sim/unit.js';
import { getAvailableSkills, getSkillTargetTiles, getSkillRangeTiles } from '../sim/skills.js';
import { cardinalFacingsForUnit, endTurnWithFacing, facingHighlightTiles } from '../ai/helpers.js';
import { describeAction } from '../ui/describe-action.js';

/** The allowed facing closest to the direction of a tile. */
function snapFacingToward(unit, gx, gy, allowedFacings) {
  const wanted = facingToward(unit.x, unit.y, gx, gy) ? { dx: gx - unit.x, dy: gy - unit.y } : unit.facing;
  const angle = Math.atan2(wanted.dx, wanted.dy);
  const off = (f) => Math.abs(normalizeAngle(angle - Math.atan2(f.dx, f.dy)));
  return allowedFacings.reduce((best, f) => (off(f) < off(best) ? f : best), allowedFacings[0] ?? unit.facing);
}

export class InputController {
  /** @param {() => boolean} opts.choosesFacing whether the player sets facing by hand */
  constructor({ view, state, controller, camera, highlights, bus, dispatch, units, rally, choosesFacing = () => false }) {
    this.state = state;
    this.controller = controller;
    // Outbound intent sink: controller.dispatch offline, or the netplay sender
    // online (so local moves are also forwarded to the peer). Swappable by main.
    this.dispatch = dispatch || ((intent) => controller.dispatch(intent));
    this.highlights = highlights;
    this.units = units;
    this.rally = rally;
    this.choosesFacing = choosesFacing;
    this.bus = bus;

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

    this.gestures = new BoardGestures({
      view, camera,
      isActive: () => this.enabled,
      onTap: ({ gx, gy }) => this.activateTile(gx, gy),
      onHover: (x, y) => this._hover(x, y),
      onSteer: (x, y) => this._steerFacing(x, y),
    });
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
      const reachable = getReachable(world, unit.x, unit.y, moveTiles(unit), this.state.units, unit);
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
    const preview = unit ? describeAction(this.state, unit, target, skill) : null;
    this.highlights.showLanding(preview?.landing);
    this.bus.emit('actionPreview', { preview });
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

  /** While a facing is being chosen, the unit turns after the pointer and the board stays put. */
  _steerFacing(clientX, clientY) {
    if (this.mode !== 'facing') return false;
    const tile = this._activeHumanUnit() && this._allowedFacings.length ? this.gestures.tileAt(clientX, clientY) : null;
    if (tile) this.turnToward(tile.gx, tile.gy);
    return true;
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

  /** Look up the tile under the mouse at most once per frame. */
  _hover(clientX, clientY) {
    cancelAnimationFrame(this._hoverFrame);
    this._hoverFrame = requestAnimationFrame(() => this.pointAt(this.gestures.tileAt(clientX, clientY)));
  }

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
}
