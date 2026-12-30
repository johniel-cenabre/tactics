import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { SHORTCUTS } from '../../input/keyboard-controller.js';
import { actions } from '../actions.js';

const HAS_KEYBOARD = window.matchMedia('(hover: hover) and (pointer: fine)');

// Pause menu: resume, restart or leave, plus sound, speed and play preferences. A
// native dialog keeps focus inside and closes on Escape.
class MatchMenu extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._leaving = null; // 'restart' | 'quit' waiting for a second press
  }

  updated() {
    const dialog = this.querySelector('dialog');
    const open = uiState.value.menuOpen;
    if (open && !dialog.open) { this._leaving = null; dialog.showModal(); }
    else if (!open && dialog.open) dialog.close();
  }

  _leave(what) {
    if (this._leaving !== what) { this._leaving = what; this.requestUpdate(); return; }
    this._leaving = null;
    actions[what]();
  }

  render() {
    const s = uiState.value, p = s.preferences, online = s.gameMode === 'online';
    const set = (key) => (e) => actions.setPreference(key, e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value));
    return html`
      <dialog class="panel match-menu" aria-labelledby="match-menu-title" @close=${() => actions.closeMenu()}>
        <h2 class="title" id="match-menu-title">${online ? 'Menu' : 'Paused'}</h2>
        <div class="match-menu-actions">
          <button type="button" class="btn btn-gold" @click=${() => actions.closeMenu()}>Resume</button>
          ${online ? '' : html`
            <button type="button" class="btn" @click=${() => this._leave('restart')}>${this._leaving === 'restart' ? 'Restart now?' : 'Restart'}</button>`}
          <button type="button" class="btn btn-danger" @click=${() => this._leave('quit')}>${this._leaving === 'quit' ? 'Quit now?' : 'Quit battle'}</button>
        </div>
        <div class="match-menu-settings">
          <label for="pref-music">Music volume</label>
          <input id="pref-music" type="range" min="0" max="1" step="0.1" .value=${String(p.musicVolume)} @change=${set('musicVolume')} />
          <label for="pref-volume">Sound effects volume</label>
          <input id="pref-volume" type="range" min="0" max="1" step="0.1" .value=${String(p.volume)}
            @change=${(e) => { set('volume')(e); actions.playSound('select'); }} />
          <span id="pref-speed">Game speed</span>
          <div class="segments" role="group" aria-labelledby="pref-speed">
            ${[1, 2].map((n) => html`
              <button type="button" aria-pressed=${p.speed === n} @click=${() => actions.setPreference('speed', n)}>${n}×</button>`)}
          </div>
          <label for="pref-facing">Choose facing at the end of each turn</label>
          <input id="pref-facing" type="checkbox" .checked=${p.chooseFacing} @change=${set('chooseFacing')} />
          <label for="pref-tips">Show tips</label>
          <input id="pref-tips" type="checkbox" .checked=${p.tips} @change=${set('tips')} />
        </div>
        ${HAS_KEYBOARD.matches ? html`
          <details>
            <summary>Keyboard shortcuts</summary>
            <dl class="shortcuts">${SHORTCUTS.map(([keys, what]) => html`<div><dt>${keys}</dt><dd>${what}</dd></div>`)}</dl>
          </details>` : ''}
      </dialog>`;
  }
}
customElements.define('match-menu', MatchMenu);
