// Keyboard play. Arrow keys walk a cursor over the board in screen directions, Enter
// presses the tile under it, and single keys trigger the battle actions. Buttons and
// fields keep their normal keys while they have focus.

import * as THREE from 'three';

export const SHORTCUTS = [
  ['Arrow keys', 'Move the cursor'],
  ['Enter', 'Walk, attack or confirm'],
  ['1', 'Attack'],
  ['2', 'Skills'],
  ['3', 'Rally units'],
  ['Z', 'Undo move'],
  ['E', 'End turn'],
  ['R', 'Show enemy range'],
  ['C', 'Back to the active unit'],
  ['+ and −', 'Zoom'],
  ['Q and W', 'Rotate the board'],
  ['F', 'Change game speed'],
  ['Esc', 'Cancel, or open the menu'],
];

const STEPS = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const EDGE = 0.82; // recenter once the cursor gets this close to the edge of the view
const ZOOM_STEP = 120, ROTATE_STEP = 60;

export class KeyboardController {
  /** @param {(tile) => void} opts.describe tells screen readers about the cursor tile */
  constructor({ input, state, view, camera, actions, isPlaying, describe }) {
    Object.assign(this, { input, state, view, camera, actions, isPlaying, describe });
    this._point = new THREE.Vector3();
    window.addEventListener('keydown', (e) => this._onKey(e));
  }

  _onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !this.isPlaying()) return;
    const focus = document.activeElement;
    if (focus?.closest?.('input, select, textarea, dialog')) return;
    const onButton = !!focus?.closest?.('button, a');

    if (STEPS[e.key]) {
      if (onButton) focus.blur();
      this._step(...STEPS[e.key]);
    } else if ((e.key === 'Enter' || e.key === ' ') && !onButton) this._press();
    else if (!this._shortcut(e.key)) return;
    e.preventDefault();
  }

  _shortcut(key) {
    const { actions, camera } = this;
    const unit = this.state.phase === 'playing' ? this.state.getActiveUnit() : null;
    switch (key.toLowerCase()) {
      case '1': actions.attack(); this._toNearestTarget(); return true;
      case '2': actions.openSkills(); return true;
      case '3': actions.planRally(); return true;
      case 'z': actions.undoMove(); return true;
      case 'e': actions.endTurn(); return true;
      case 'r': actions.toggleDanger(); return true;
      case 'f': actions.cycleSpeed(); return true;
      case 'c': if (unit) { camera.centerOn(unit.x, unit.y); this._moveTo(unit.x, unit.y); } return true;
      case '+': case '=': camera.zoom(-ZOOM_STEP); return true;
      case '-': camera.zoom(ZOOM_STEP); return true;
      case 'q': camera.rotate(ROTATE_STEP, 0); return true;
      case 'w': camera.rotate(-ROTATE_STEP, 0); return true;
      case 'escape': if (!this.input.cancel()) actions.openMenu(); return true;
      default: return false;
    }
  }

  _press() {
    if (this.input.mode === 'facing') this.input.confirmFacing();
    else if (this.input.cursor) this.input.activateTile(this.input.cursor.gx, this.input.cursor.gy);
  }

  /** Turn a screen direction into the board axis that points that way most. */
  _step(right, up) {
    const e = this.view.camera.matrixWorld.elements;
    const across = Math.abs(e[0]) >= Math.abs(e[2]) ? [Math.sign(e[0]), 0] : [0, Math.sign(e[2])];
    const away = [-e[8], -e[10]];
    const along = across[0] ? [0, Math.sign(away[1]) || 1] : [Math.sign(away[0]) || 1, 0];
    const dx = right * across[0] + up * along[0], dy = right * across[1] + up * along[1];
    const unit = this.state.phase === 'playing' ? this.state.getActiveUnit() : null;
    if (this.input.mode === 'facing' && unit) {
      this.input.turnToward(unit.x + dx, unit.y + dy);
      return;
    }
    const from = this.input.cursor ?? this._start(unit);
    const { w, h } = this.state.world;
    this._moveTo(Math.min(w - 1, Math.max(0, from.gx + dx)), Math.min(h - 1, Math.max(0, from.gy + dy)));
  }

  _start(unit) {
    if (unit) return { gx: unit.x, gy: unit.y };
    const [tile] = this.state.draft?.placementTiles ?? [];
    return tile ?? { gx: this.state.world.w >> 1, gy: this.state.world.h >> 1 };
  }

  _toNearestTarget() {
    const unit = this.state.getActiveUnit();
    const [nearest] = [...this.input.targets.values()]
      .sort((a, b) => Math.abs(a.x - unit.x) + Math.abs(a.y - unit.y) - Math.abs(b.x - unit.x) - Math.abs(b.y - unit.y));
    if (nearest) this._moveTo(nearest.x, nearest.y);
  }

  _moveTo(gx, gy) {
    this.input.pointAt({ gx, gy });
    this.describe({ gx, gy });
    const p = this.view.worldPos(gx, gy, this._point).project(this.view.camera);
    if (Math.abs(p.x) > EDGE || Math.abs(p.y) > EDGE) this.camera.centerOn(gx, gy);
  }
}
