// Every sound in the game, synthesized with Web Audio: no files to download. Each
// sound is a short recipe of tones and filtered noise.

const MIN_GAP_MS = 35; // the same sound never stacks up on itself

/** tone: [start s, frequency Hz, end frequency, length s, volume, wave] */
const tone = (at, from, to, length, volume, wave = 'triangle') => ({ kind: 'tone', at, from, to, length, volume, wave });
/** noise: a burst shaped by a filter sweeping between two frequencies */
const noise = (at, from, to, length, volume, filter = 'bandpass') => ({ kind: 'noise', at, from, to, length, volume, filter });
const melody = (notes, step, length, volume, wave) => notes.map((f, i) => tone(i * step, f, f, length, volume, wave));

const SOUNDS = {
  click: [tone(0, 660, 520, 0.05, 0.12)],
  select: [tone(0, 520, 780, 0.07, 0.12)],
  step: [noise(0, 420, 180, 0.07, 0.1, 'lowpass')],
  swing: [noise(0, 700, 2600, 0.13, 0.16)],
  shot: [noise(0, 2600, 900, 0.1, 0.14), tone(0, 240, 120, 0.09, 0.12)],
  hit: [noise(0, 1500, 260, 0.12, 0.42, 'lowpass'), tone(0, 190, 70, 0.14, 0.4)],
  heavyHit: [noise(0, 1100, 120, 0.24, 0.55, 'lowpass'), tone(0, 130, 42, 0.28, 0.55, 'sine')],
  miss: [noise(0, 1800, 3400, 0.16, 0.1)],
  spell: [tone(0, 420, 980, 0.32, 0.12, 'sine'), tone(0.05, 634, 1480, 0.3, 0.08, 'sine')],
  charge: [tone(0, 130, 520, 1, 0.11, 'sine'), tone(0.1, 196, 1040, 0.92, 0.05, 'sine'), noise(0, 500, 5200, 1.02, 0.05)],
  heal: melody([523, 659, 784], 0.07, 0.22, 0.13, 'sine'),
  buff: melody([440, 587], 0.08, 0.18, 0.13),
  debuff: melody([392, 294], 0.09, 0.22, 0.13),
  poison: [tone(0, 230, 150, 0.2, 0.14, 'sawtooth')],
  pickup: melody([784, 1047, 1319], 0.055, 0.14, 0.12),
  death: [tone(0, 210, 48, 0.55, 0.32), noise(0.18, 500, 90, 0.35, 0.3, 'lowpass')],
  levelUp: melody([523, 659, 784, 1047], 0.09, 0.26, 0.16),
  turn: melody([587, 880], 0.1, 0.22, 0.13),
  victory: [
    ...melody([523, 523, 523, 698, 880], 0.15, 0.24, 0.17),
    ...melody([784, 880, 1047], 0.2, 0.5, 0.17).map((n) => ({ ...n, at: n.at + 0.85 })),
    tone(0.85, 262, 262, 1.2, 0.12), tone(0.85, 330, 330, 1.2, 0.1),
  ],
  defeat: melody([392, 349, 311, 262], 0.26, 0.5, 0.16),
};

export class SoundBoard {
  constructor(volume = 0.6) {
    this.volume = volume;
    this.muted = false; // e.g. while CPU turns are being skipped
    this._ctx = null;
    this._last = new Map();
    // Browsers only allow sound after the first press or tap.
    const unlock = () => this._context()?.resume?.();
    for (const type of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(type, unlock, { once: true });
  }

  setVolume(volume) {
    this.volume = volume;
    if (this._out) this._out.gain.value = volume;
  }

  play(name) {
    const parts = SOUNDS[name];
    if (!parts || this.muted || this.volume <= 0) return;
    const now = performance.now();
    if (now - (this._last.get(name) ?? -Infinity) < MIN_GAP_MS) return;
    this._last.set(name, now);
    const ctx = this._context();
    if (!ctx || ctx.state !== 'running') return;
    for (const part of parts) this._play(ctx, part);
  }

  _context() {
    if (this._ctx) return this._ctx;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    this._ctx = new Context();
    this._out = this._ctx.createGain();
    this._out.gain.value = this.volume;
    this._out.connect(this._ctx.destination);
    const samples = this._ctx.sampleRate;
    this._noise = this._ctx.createBuffer(1, samples, samples);
    const data = this._noise.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = Math.random() * 2 - 1;
    return this._ctx;
  }

  _play(ctx, { kind, at, from, to, length, volume, wave, filter }) {
    const start = ctx.currentTime + at, end = start + length;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(0.012, length / 4));
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(this._out);
    let source, pitch;
    if (kind === 'tone') {
      source = ctx.createOscillator();
      source.type = wave;
      pitch = source.frequency;
      source.connect(gain);
    } else {
      source = ctx.createBufferSource();
      source.buffer = this._noise;
      const shape = ctx.createBiquadFilter();
      shape.type = filter;
      pitch = shape.frequency;
      source.connect(shape).connect(gain);
    }
    pitch.setValueAtTime(from, start);
    pitch.exponentialRampToValueAtTime(to, end);
    source.start(start);
    source.stop(end + 0.02);
  }
}
