// Pointer, touch and wheel gestures over the board, shared by the battle and the map
// editor. Dragging pans, Ctrl-drag and a two-finger twist rotate, the wheel and a pinch
// zoom; all of that moves the camera right here. What a tap or a drawn stroke means is up
// to whoever listens.

import { ROTATE_SENSITIVITY } from '../camera/camera-controller.js';
import { pointerToNdc, createTilePicker } from './raycast.js';

const DRAG_THRESHOLD_PX = 5;
const PINCH_SENSITIVITY = 0.15;
const MIN_TWIST = 0.001;
const CURSORS = { draw: 'crosshair', pan: 'grabbing', rotate: 'grabbing' };

/** Bring an angle into -π..π. */
export function normalizeAngle(a) {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

/**
 * @typedef {object} Press where a drag stands
 * @property {number} button 0 left, 1 middle, 2 right; always 0 for touch
 * @property {boolean} ctrl
 * @property {boolean} shift
 */

export class BoardGestures {
  /**
   * @param {() => boolean} opts.isActive gestures are left alone while this is false
   * @param {(tile: {gx,gy}, press: Press) => void} opts.onTap pressed and let go on the spot
   * @param {(x: number, y: number) => void} [opts.onHover] the mouse moves with nothing pressed
   * @param {(x: number, y: number) => boolean} [opts.onSteer] takes a movement before it can become a drag
   * @param {(press: Press) => boolean} [opts.draws] whether a drag draws instead of moving the camera
   * @param {(tile: {gx,gy}) => void} [opts.onDraw] a stroke passes over a tile
   * @param {() => void} [opts.onEnd] everything was let go
   */
  constructor({ view, camera, isActive, onTap, onHover, onSteer = () => false, draws = () => false, onDraw, onEnd }) {
    Object.assign(this, { camera, isActive, onTap, onHover, onSteer, draws, onDraw, onEnd });
    this.container = view.container;
    this._pickTile = createTilePicker(view);
    this._press = null; // { x, y, ndc, button, ctrl, shift, drag: null | 'pan' | 'rotate' | 'draw' }
    this._pinch = null; // { dist, angle }
    this._bind();
  }

  /** The tile under a point of the screen, or null. */
  tileAt(clientX, clientY) {
    const { x, y } = pointerToNdc(this.container, clientX, clientY);
    return this._pickTile(x, y);
  }

  /** Forget a press that is under way. */
  cancel() {
    this._press = null;
    this._pinch = null;
    this.container.style.cursor = 'grab';
  }

  _bind() {
    const c = this.container, active = { passive: false };
    c.style.cursor = 'grab';
    const when = (handle) => (e) => { if (this.isActive() && !this._isUiTarget(e.target)) handle(e); };
    const mouse = (handle) => (e) => { if (e.pointerType !== 'touch') handle(e); }; // touch has its own events
    window.addEventListener('pointerdown', mouse(when((e) => this._begin(e.clientX, e.clientY, { button: e.button, ctrl: e.ctrlKey, shift: e.shiftKey }))));
    window.addEventListener('pointermove', mouse((e) => this._onPointerMove(e)));
    window.addEventListener('pointerup', mouse((e) => { if (this.isActive()) this._end(e.clientX, e.clientY); }));
    window.addEventListener('wheel', when((e) => {
      e.preventDefault();
      this.camera.disableFollow();
      this.camera.zoom(e.deltaY);
    }), active);
    // Touch stays on the canvas only. Window-level non-passive touchmove
    // blocks native scroll on Android Chrome even when preventDefault is skipped.
    c.addEventListener('touchstart', when((e) => this._onTouchStart(e)), active);
    c.addEventListener('touchmove', when((e) => this._onTouchMove(e)), active);
    for (const type of ['touchend', 'touchcancel']) {
      c.addEventListener(type, (e) => { if (this.isActive()) this._onTouchEnd(e); }, active);
    }
  }

  /** app-root hosts every overlay, so scrollable panels keep their native touch scroll. */
  _isUiTarget(target) {
    const el = target && (target.nodeType === 1 ? target : target.parentElement);
    return !!el?.closest('app-root, button, input, select, textarea, a');
  }

  // --- one finger, or the mouse ---

  _begin(x, y, { button = 0, ctrl = false, shift = false } = {}) {
    const press = { x, y, ndc: pointerToNdc(this.container, x, y), button, ctrl, shift, drag: null };
    if (this.draws(press)) press.drag = 'draw';
    this._press = press;
    this.container.style.cursor = CURSORS[press.drag ?? 'pan'];
  }

  _onPointerMove(e) {
    if (!this.isActive()) return;
    if (!this._press?.drag && this.onSteer(e.clientX, e.clientY)) return;
    if (this._press) this._move(e.clientX, e.clientY, e);
    else if (!this._isUiTarget(e.target)) this.onHover?.(e.clientX, e.clientY);
  }

  _move(x, y, { ctrlKey = false, shiftKey = false } = {}) {
    const press = this._press;
    if (!press) return;
    const dx = x - press.x, dy = y - press.y;
    if (!press.drag && (Math.abs(dx) > DRAG_THRESHOLD_PX || Math.abs(dy) > DRAG_THRESHOLD_PX)) {
      if (ctrlKey || press.ctrl) press.drag = 'rotate';
      else press.drag = this.draws({ ...press, shift: press.shift || shiftKey }) ? 'draw' : 'pan';
      this.camera.disableFollow();
      this.container.style.cursor = CURSORS[press.drag];
    }
    if (press.drag === 'rotate') {
      this.camera.rotate(dx, dy);
      Object.assign(press, { x, y });
    } else if (press.drag === 'pan') {
      const ndc = pointerToNdc(this.container, x, y);
      this.camera.panFromNdc(press.ndc, ndc);
      press.ndc = ndc;
    } else if (press.drag === 'draw') this._draw(x, y);
  }

  _draw(x, y) {
    const tile = this.tileAt(x, y);
    if (tile) this.onDraw(tile);
  }

  _end(x, y) {
    const press = this._press;
    this._press = null;
    this.container.style.cursor = 'grab';
    if (press?.drag === 'draw') this._draw(x, y);
    else if (press && !press.drag) {
      const tile = this.tileAt(x, y);
      if (tile) this.onTap(tile, press);
    }
    this.onEnd?.();
  }

  // --- touch ---

  _onTouchStart({ touches }) {
    if (touches.length === 2) this._beginPinch(touches);
    else if (touches.length === 1) {
      this._pinch = null;
      this._begin(touches[0].clientX, touches[0].clientY);
    }
  }

  _onTouchMove(e) {
    const { touches } = e;
    if (touches.length !== 1 && touches.length !== 2) return;
    e.preventDefault();
    if (touches.length === 2) { this._movePinch(touches); return; }
    const { clientX: x, clientY: y } = touches[0];
    if (!this._press?.drag && this.onSteer(x, y)) return;
    this._move(x, y);
  }

  _onTouchEnd({ touches, changedTouches }) {
    if (touches.length === 1) { // one finger left of a pinch: it may drag on, but is no tap
      this._pinch = null;
      this._begin(touches[0].clientX, touches[0].clientY);
      this._press.drag = 'pan';
      return;
    }
    if (touches.length) return;
    this._pinch = null;
    const { clientX = 0, clientY = 0 } = changedTouches[0] ?? {};
    this._end(clientX, clientY);
  }

  _beginPinch(touches) {
    this._pinch = measure(touches);
    this._press = null;
  }

  _movePinch(touches) {
    const last = this._pinch, now = measure(touches);
    this._pinch = now;
    if (!last) { this._press = null; return; }
    this.camera.disableFollow();
    if (last.dist > 0) this.camera.zoom(last.dist - now.dist, PINCH_SENSITIVITY);
    const twist = normalizeAngle(now.angle - last.angle);
    if (Math.abs(twist) > MIN_TWIST) this.camera.rotate(-twist / ROTATE_SENSITIVITY, 0);
  }
}

/** How far apart two fingers are, and the direction from one to the other. */
function measure([a, b]) {
  const dx = b.clientX - a.clientX, dy = b.clientY - a.clientY;
  return { dist: Math.hypot(dx, dy), angle: Math.atan2(dy, dx) };
}
