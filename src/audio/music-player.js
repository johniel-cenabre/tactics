// Background music. Tracks are streamed one at a time and fade between scenes; none
// is downloaded before it plays.

import { assetUrl } from '../core/asset-url.js';
import { audioContext, onFirstGesture } from './audio-context.js';

/** What plays where. A scene's tracks follow one another, then start over. */
const SCENES = {
  menu: ['old-tower-inn'],
  battle: ['exploration', 'bards-tale'],
};
const FADE_S = 0.8;

export class MusicPlayer {
  constructor() {
    this._scene = null;
    this._volume = 0;
    this._track = 0;
    this._changing = null; // timer while the last scene fades out
    this._allowed = false;
    this._audio = new Audio();
    this._audio.preload = 'none';
    this._audio.addEventListener('ended', () => this._cue(this._track + 1));
    document.addEventListener('visibilitychange', () => this._update());
    onFirstGesture(() => { this._allowed = true; this._update(); });
  }

  /** @param {'menu'|'battle'|null} scene null for silence */
  setScene(scene) {
    if (scene === this._scene) return;
    this._scene = scene;
    this._fadeTo(0);
    clearTimeout(this._changing);
    this._changing = setTimeout(() => { this._changing = null; this._cue(0); }, this._audio.paused ? 0 : FADE_S * 1000);
  }

  setVolume(volume) {
    if (volume === this._volume) return;
    this._volume = volume;
    this._update();
  }

  _cue(track) {
    const tracks = SCENES[this._scene];
    if (tracks) {
      this._track = track % tracks.length;
      this._audio.src = assetUrl(`music/${tracks[this._track]}.mp3`);
    }
    this._update();
  }

  /** Play or pause to match the scene, the volume and whether the game is in view. */
  _update() {
    if (this._changing) return;
    if (!this._scene || !this._allowed || this._volume <= 0 || document.hidden) {
      this._audio.pause();
      return;
    }
    if (!this._output()) return;
    audioContext().resume();
    this._audio.play().catch(() => {}); // refused until a gesture the browser accepts
    this._fadeTo(this._volume);
  }

  /** Volume goes through Web Audio because iPhones ignore the volume of an audio element. */
  _output() {
    const ctx = audioContext();
    if (!ctx || this._gain) return this._gain;
    this._gain = ctx.createGain();
    this._gain.gain.value = 0;
    ctx.createMediaElementSource(this._audio).connect(this._gain).connect(ctx.destination);
    return this._gain;
  }

  _fadeTo(volume) {
    if (!this._gain) return;
    const { gain } = this._gain, now = audioContext().currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(volume, now + FADE_S);
  }
}
