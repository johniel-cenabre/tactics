// The open air around a battle: wind that comes and goes, and a bird now and then. It
// only picks the moments; the sound board synthesizes the sounds, so they follow the
// volume of the sound effects and stay silent while turns are being skipped.

/** Voices take turns at random: which sounds, and how many seconds apart. */
const VOICES = [
  { sounds: ['breeze', 'breeze', 'gust'], pause: [6, 13] },
  { sounds: ['wren', 'finch', 'warbler'], pause: [5, 16] },
];

const between = ([min, max]) => min + Math.random() * (max - min);

export class Ambience {
  /** @param {(name: string) => void} play */
  constructor(play) {
    this._play = play;
    this._timers = null;
  }

  /** @param {boolean} active whether the player is out on the battlefield */
  setActive(active) {
    if (active === !!this._timers) return;
    if (!active) {
      this._timers.forEach(clearTimeout);
      this._timers = null;
      return;
    }
    this._timers = VOICES.map(() => 0);
    VOICES.forEach((_, i) => this._wait(i));
  }

  _wait(i) {
    const { sounds, pause } = VOICES[i];
    this._timers[i] = setTimeout(() => {
      if (!document.hidden) this._play(sounds[Math.floor(Math.random() * sounds.length)]);
      this._wait(i);
    }, between(pause) * 1000);
  }
}
