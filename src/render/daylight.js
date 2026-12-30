// Lights the map by the time of day (see data/daylight.js). The tint is a color the map
// shaders multiply in along with the cloud shadows, and the sky a small gradient that is
// repainted only while the light is changing: nothing is drawn on top of the scene.

import * as THREE from 'three';
import { DAYLIGHT, TIMES, timeOfDay } from '../data/daylight.js';
import { sharedUniforms } from './sprites/shared-uniforms.js';
import { clamp01, lerp } from './motion.js';

const FADE_MS = 3000;
const SKY_STOPS = [0, 0.48, 0.82, 1];
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

const rgb = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
/** A look as one flat list of numbers, which makes blending two of them a single loop. */
const flatten = ({ sky, haze, land, units }) => [...sky.flatMap(rgb), ...rgb(haze), ...land, ...units];
const LOOKS = Object.fromEntries(TIMES.map((time) => [time, flatten(DAYLIGHT[time])]));

export class Daylight {
  constructor(view, state, bus) {
    this.view = view;
    this.time = 'day';
    this._shown = [...LOOKS.day];
    this._fade = null; // { from, start } while the light is changing
    this._canvas = document.createElement('canvas');
    this._canvas.width = 4;
    this._canvas.height = 512;
    this._sky = new THREE.CanvasTexture(this._canvas);
    this._sky.colorSpace = THREE.SRGBColorSpace;
    view.scene.background = this._sky;
    this._show(LOOKS.day);

    bus.on('worldRebuilt', () => this._reset());
    bus.on('turnChanged', () => this._follow(state));
    view.frameHooks.push((now) => this._step(now));
  }

  _reset() {
    if (this.time === 'day') return; // the editor rebuilds the world on every change
    this.time = 'day';
    this._fade = null;
    this._show(LOOKS.day);
  }

  /** Time only moves on: fallen units leave more rounds, but the sun does not climb back. */
  _follow(state) {
    const time = timeOfDay({ turnCount: state.turnCount, maxTurns: state.settings.maxTurns, roundsLeft: state.roundsLeft() });
    if (TIMES.indexOf(time) <= TIMES.indexOf(this.time)) return;
    this.time = time;
    if (REDUCED_MOTION.matches) this._show(LOOKS[time]);
    else this._fade = { from: [...this._shown], start: null };
    this.view.requestRender();
  }

  _step(now) {
    if (!this._fade) return;
    this._fade.start ??= now;
    const t = clamp01((now - this._fade.start) / FADE_MS), eased = t * t * (3 - 2 * t);
    const { from } = this._fade, to = LOOKS[this.time];
    this._show(from.map((v, i) => lerp(v, to[i], eased)));
    if (t === 1) this._fade = null;
  }

  _show(look) {
    this._shown = look;
    const ctx = this._canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    SKY_STOPS.forEach((stop, i) => gradient.addColorStop(stop, `rgb(${look.slice(i * 3, i * 3 + 3).map(Math.round).join(' ')})`));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 4, 512);
    this._sky.needsUpdate = true;
    sharedUniforms.uFogColor.value.setRGB(look[12] / 255, look[13] / 255, look[14] / 255, THREE.LinearSRGBColorSpace);
    sharedUniforms.uDaylight.value.fromArray(look, 15);
    sharedUniforms.uUnitLight.value.fromArray(look, 18);
  }
}
