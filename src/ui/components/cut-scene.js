import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { inCutscene } from '../cutscene.js';
import { icon } from '../icons.js';
import { classPortrait } from './class-portrait.js';

const TYPE_MS = 30;     // between two steps of the text appearing
const TYPE_LETTERS = 2; // letters per step
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

// What a cutscene puts over the board: film bars, the title card, the dialogue and the
// curtain. A press anywhere, Enter or Space finishes the line, then goes on; Escape
// skips the scene. Light DOM.
class CutScene extends SignalWatcher(LitElement) {
  static properties = { _typed: { state: true } }; // letters of the line shown so far
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._typed = 0;
    this._onKey = (e) => this._press(e);
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('keydown', this._onKey);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('keydown', this._onKey);
    clearInterval(this._typing);
  }

  get _line() {
    return uiState.value.cutscene?.line;
  }

  willUpdate() {
    const line = this._line;
    if (line?.id === this._lineId) return;
    this._lineId = line?.id;
    clearInterval(this._typing);
    if (!line) return;
    this._typed = REDUCED.matches ? line.text.length : 0;
    this._typing = setInterval(() => {
      this._typed += TYPE_LETTERS;
      if (this._typed >= line.text.length) clearInterval(this._typing);
    }, TYPE_MS);
  }

  _next() {
    const line = this._line;
    if (line && this._typed < line.text.length) {
      this._typed = line.text.length;
      return;
    }
    if (line) actions.playSound('click');
    actions.nextLine();
  }

  _press(e) {
    if (!inCutscene(uiState.value) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') actions.skipCutscene();
    else if (['Enter', ' ', 'ArrowRight'].includes(e.key) && !e.target.closest?.('button')) { if (!e.repeat) this._next(); }
    else return;
    e.preventDefault();
  }

  _dialogue({ text, name, class: classKey, player }) {
    const typed = this._typed;
    return html`
      <div class="panel dialogue ${name ? `player-${player}` : 'told'}">
        ${name ? classPortrait(classKey, 'speaker') : ''}
        <div class="dialogue-words">
          ${name ? html`<h2 class="title">${name}</h2>` : ''}
          <p class="sr-only" aria-live="polite">${name ? `${name}: ` : ''}${text}</p>
          <p aria-hidden="true">${text.slice(0, typed)}<span class="unsaid">${text.slice(typed)}</span></p>
        </div>
        <i class="dialogue-next ${typed >= text.length ? 'on' : ''}"></i>
      </div>`;
  }

  render() {
    const { cutscene } = uiState.value;
    if (!cutscene) return html``;
    const { title, line, curtain, leaving } = cutscene;
    return html`
      <section id="cutscene" class=${leaving ? 'leaving' : ''} aria-label="Cutscene" @click=${() => this._next()}>
        ${title ? html`<div class="title-card"><p>${title.over}</p><h1 class="title">${title.name}</h1></div>` : ''}
        ${line ? this._dialogue(line) : ''}
        <div class="curtain ${curtain ? 'down' : ''}"></div>
        ${leaving || curtain ? '' : html`
          <button type="button" class="btn cutscene-skip" @click=${(e) => { e.stopPropagation(); actions.skipCutscene(); }}>${icon('skip')}Skip</button>`}
      </section>`;
  }
}
customElements.define('cut-scene', CutScene);
