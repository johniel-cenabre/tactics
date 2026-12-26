import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { fadeOut } from '../motion.js';
import { classPortrait } from './class-portrait.js';
import { crest, effectChips, meter } from './status.js';

const STATS = ['str', 'agi', 'vit', 'dex', 'luk', 'int'];

// Everything worth knowing about the unit being pointed at. Phones name its skills and
// explain them when the card is tapped. Light DOM.
class UnitPreview extends SignalWatcher(LitElement) {
  static properties = { _fullFor: { state: true } }; // id of the unit whose skills are spelled out
  createRenderRoot() { return this; }

  willUpdate() {
    if (!uiState.value.previewUnit) fadeOut(this.querySelector('.unit-preview'), { opacity: 0, translate: '14px 0' });
  }

  render() {
    const s = uiState.value, u = s.previewUnit;
    if (!u || s.screen !== 'game' || s.phase !== 'playing') return html``;
    const full = this._fullFor === u.id;
    return html`${keyed(u.id, html`
      <section class="panel unit-preview player-${u.player} ${full ? 'full' : ''}" aria-label="${u.name} details">
        <header>
          ${classPortrait(u.class, 'unit-preview-portrait')}
          <div>
            <h2 class="title">${crest(u.player)}${u.name} <small><span class="wide">Level </span><span class="narrow">Lv </span>${u.level}</small></h2>
            <div class="meters">
              ${meter('HP', u.lowHp ? 'low' : 'hp', u.hp, u.maxHp)}
              ${meter('MP', 'mp', u.mp, u.maxMp)}
            </div>
          </div>
        </header>
        <button type="button" class="card-toggle" aria-label="Skill details" aria-expanded=${full} @click=${() => { this._fullFor = full ? null : u.id; }}></button>
        ${effectChips(u)}
        <dl class="stats">
          ${STATS.map((k) => html`<div><dt>${k.toUpperCase()}</dt><dd>${unsafeHTML(u.statsHtml[k])}</dd></div>`)}
          <div><dt>Range</dt><dd>${u.range ?? 1}</dd></div>
        </dl>
        <ul class="unit-preview-skills">
          ${u.skills.map((sk) => html`
            <li class="${sk.locked ? 'locked' : ''}">
              <strong>${sk.name}</strong> ${sk.locked ? `(level ${sk.level})` : ''}
              <span>${sk.description}</span>
            </li>`)}
        </ul>
      </section>`)}`;
  }
}
customElements.define('unit-preview', UnitPreview);
