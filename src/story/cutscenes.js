// Plays the story's cutscenes (data/cutscenes.js) on the battlefield itself, with the
// game's own figures, camera and effects. The sim never notices: actors exist only for
// the renderer, and a stage's own units act through copies and are put back afterwards.

import { assetUrl } from '../core/asset-url.js';
import { patchUi, uiState } from '../core/store.js';
import { CAST } from '../data/cutscenes.js';
import { CLASS_SKILLS } from '../data/skills.js';
import { createUnit } from '../sim/unit.js';
import { getPath } from '../world/grid.js';

const CURTAIN_MS = 400; // the fade to black, see styles/cutscene.css
const TITLE_MS = 2400;
const GLIDE_MS = 1000;
/** Where the camera stands, as a share of the usual distance. */
const CLOSE_UP = 0.54;
/** How far below the actors it looks, in world units: the dialogue covers the bottom of the screen. */
const HEADROOM = 0.7;

export class Cutscenes {
  constructor({ state, units, powerups, view, camera, daylight, tween, playSound }) {
    Object.assign(this, { state, units, powerups, view, camera, daylight, tween, playSound });
    /** The scene on screen: { over } once the player skips it. */
    this._run = null;
    /** @type {Map<string, object>} cast key → the unit standing in for them */
    this._actors = new Map();
    this._lastId = 0; // extras count down, so they never meet the ids of real units
    this._turnPage = null; // resolves what waits for the player
    this._pages = 0;
  }

  get playing() {
    return !!this._run;
  }

  /**
   * @param {object} scene one of CUTSCENES
   * @param {{ over?: string, name: string }} [o.title] card shown while the camera arrives
   * @param {number} [o.hush] how long a battle that just ended sinks in before the curtain falls
   * @param {boolean} [o.emptied] take everybody and every gem off the board first
   * @param {() => void} [o.next] called behind the curtain once the scene is over or skipped
   */
  async play(scene, { title = null, hush = 0, emptied = false, next } = {}) {
    this.stop();
    const run = this._run = { over: false };
    const gone = () => this._run !== run;
    const stance = this.camera.stance();
    patchUi({ cutscene: { title: null, line: null, curtain: !hush, skipping: false, leaving: false, calm: emptied } });
    if (hush) {
      await this._wait(hush);
      if (gone()) return;
      await this._drop();
      if (gone()) return;
    }

    if (emptied) {
      this.units.clear();
      this.powerups.clear();
    }
    this.units.bare = true;
    await this._set(scene);
    if (gone()) return;
    this._patch({ curtain: run.over, title: run.over ? null : title });
    if (scene.from) this._look(scene.at, TITLE_MS);
    if (title) await this._hold(TITLE_MS);
    for (const beat of scene.beats) {
      if (run.over || gone()) break;
      await this._play(beat);
    }
    if (gone()) return;
    await this._drop();
    if (gone()) return;

    this._strike(emptied);
    this.camera.stand(stance);
    this._run = null;
    next?.();
    if (this._run) return; // straight on to another scene
    this._patch({ curtain: false, leaving: true, skipping: false });
    await this._wait(CURTAIN_MS);
    if (!this._run) patchUi({ cutscene: null });
  }

  /** The player has read the line. */
  next() {
    const turn = this._turnPage;
    this._turnPage = null;
    turn?.();
  }

  /** Drop the curtain on the scene. Whatever still moves then hurries to its end behind it. */
  async skip() {
    const run = this._run;
    if (!run || run.over) return;
    run.over = true;
    const down = this._drop();
    this.next();
    await down;
    if (this._run === run) this._patch({ skipping: true });
  }

  /** Drop everything at once, for when the board is needed for something else. */
  stop() {
    if (this._run) this._strike(false);
    this._run = this._turnPage = null;
    if (uiState.value.cutscene) patchUi({ cutscene: null });
  }

  // --- the stage ---

  async _set(scene) {
    this._preload(scene);
    for (const [key, [x, y]] of Object.entries(scene.cast ?? {})) this._place(key, CAST[key], x, y);
    for (const [key, [, , to]] of Object.entries(scene.cast ?? {})) if (to) this._face(key, to);
    const [cx, cy] = scene.at;
    const living = this.state.units.filter((u) => u.player === 1 && u.hp > 0 && !u.tag);
    living.slice(0, scene.squad?.length ?? 0).forEach((u, i) => {
      const [x, y] = scene.squad[i], key = `squad-${i}`;
      this._place(key, u, x, y);
      this._face(key, [cx, cy]);
    });
    if (scene.light) this.daylight.set(scene.light);
    this._look(scene.from ?? scene.at, 0);
    await Promise.all([this.view.terrainReady, ...[...this._actors.values()].map((a) => this.units.figures.get(a.id).ready)]);
  }

  /** Fetch the portraits early, so none pops in late. */
  _preload({ beats }) {
    const speakers = new Set(beats.map((b) => b.say).filter(Boolean));
    for (const key of speakers) new Image().src = assetUrl(`portraits/${CAST[key].class}.webp`);
  }

  _place(key, { class: classKey, player, level = 1 }, x, y) {
    const actor = createUnit({ id: --this._lastId, player, classKey, x, y, level });
    this._actors.set(key, actor);
    this.units.addUnit(actor);
    return actor;
  }

  /** Whoever plays a part: somebody the scene placed, or else a copy of the stage's own unit. */
  _actor(key) {
    if (!this._actors.has(key)) {
      const { class: classKey, player, tag } = CAST[key];
      const unit = this.state.units.find((u) => u.class === classKey && u.player === player && (!tag || u.tag === tag));
      this._actors.set(key, { ...unit });
    }
    return this._actors.get(key);
  }

  /** Put the board back as it was. An emptied one keeps the closing picture until the next map. */
  _strike(emptied) {
    if (!emptied) {
      for (const actor of this._actors.values()) {
        const own = this.state.getUnitById(actor.id);
        if (own) this.units.addUnit(own);
        else this.units.removeUnit(actor);
      }
      this.units.bare = false;
    }
    this._actors.clear();
  }

  // --- beats ---

  _play(beat) {
    if (beat.say) return this._say(beat.say, beat.text);
    if (beat.tell) return this._read({ text: beat.tell });
    if (beat.all) return Promise.all(beat.all.map((b) => this._play(b)));
    if (uiState.value.cutscene.line) this._patch({ line: null });
    if (beat.title) return this._title(beat.title);
    if (beat.look) return this._look(beat.look);
    if (beat.enter) return this._enter(beat);
    if (beat.walk) return this._walk(this._actor(beat.walk), beat.to);
    if (beat.face) return this._face(beat.face, beat.to);
    if (beat.cast) return this._cast(this._actor(beat.cast), beat.skill);
    if (beat.fade) return this._fade(beat.fade);
    if (beat.sound) return this.playSound(beat.sound);
    if (beat.shake) return this.view.shake(beat.shake, 900);
    return this._wait(beat.wait);
  }

  _say(key, text) {
    const { name, class: classKey, player } = CAST[key];
    this.units.animateSpeak(this._actor(key));
    return this._read({ text, name, class: classKey, player });
  }

  _read(line) {
    this._patch({ line: { ...line, id: ++this._pages } });
    return new Promise((resolve) => { this._turnPage = resolve; });
  }

  async _title(name) {
    this._patch({ title: { name } });
    await this._hold(TITLE_MS * 1.5);
  }

  /** @param {string|[number, number]} spot somebody of the cast, or a tile */
  _tile(spot) {
    return Array.isArray(spot) ? { x: spot[0], y: spot[1] } : this._actor(spot);
  }

  _look(spot, duration = GLIDE_MS) {
    const { x, y } = this._tile(spot), stance = this.camera.offset.clone().multiplyScalar(CLOSE_UP);
    const point = this.view.worldPos(x, y);
    const near = Math.hypot(stance.x, stance.z) || 1;
    point.x += (stance.x / near) * HEADROOM;
    point.z += (stance.z / near) * HEADROOM;
    return this.camera.glide(point, stance, duration);
  }

  async _enter({ enter: key, at: [x, y], to }) {
    const actor = this._place(key, CAST[key], x, y);
    this.units.animateArrive(actor);
    await this._walk(actor, to);
  }

  async _walk(actor, [x, y]) {
    const path = getPath(this.state.world, actor.x, actor.y, x, y, [], actor);
    if (!path || path.length < 2) return;
    await this.units.animateMove(actor, path);
    const last = path.at(-1), before = path.at(-2);
    Object.assign(actor, { x, y, facing: { dx: last.x - before.x, dy: last.y - before.y } });
  }

  _face(key, to) {
    const actor = this._actor(key), { x, y } = this._tile(to);
    if (x === actor.x && y === actor.y) return;
    actor.facing = { dx: x - actor.x, dy: y - actor.y };
    this.units.syncFacing(actor);
  }

  _cast(actor, name) {
    this.playSound('spell');
    return this.units.animateSkill(actor, null, CLASS_SKILLS[actor.class].find((s) => s.name === name));
  }

  async _fade(key) {
    await this.units.animateVanish(this._actor(key));
  }

  // --- time ---

  _patch(patch) {
    const { cutscene } = uiState.value;
    if (cutscene) patchUi({ cutscene: { ...cutscene, ...patch } });
  }

  _drop() {
    this._patch({ curtain: true, line: null, title: null });
    return this._wait(CURTAIN_MS);
  }

  _wait(ms) {
    return new Promise((resolve) => { this.tween.add({ duration: ms, onUpdate() {}, onComplete: resolve }); });
  }

  /** Wait, unless the player is faster. */
  async _hold(ms) {
    const run = this._run;
    await Promise.race([this._wait(ms), new Promise((resolve) => { this._turnPage = resolve; })]);
    if (this._run !== run) return;
    this._turnPage = null;
    this._patch({ title: null });
  }
}
