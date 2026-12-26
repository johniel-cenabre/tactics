import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { fadeOut } from '../motion.js';
import { classPortrait } from './class-portrait.js';
import { crest, effectChips, meter } from './status.js';

const STATS = ['str', 'agi', 'vit', 'dex', 'luk', 'int'];

// Everything worth knowing about the unit being pointed at. Light DOM.
class UnitPreview extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  willUpdate() {
    if (!uiState.value.previewUnit) fadeOut(this.querySelector('.unit-preview'), { opacity: 0, translate: '14px 0' });
  }

  render() {
    const s = uiState.value, u = s.previewUnit;
    if (!u || s.screen !== 'game' || s.phase !== 'playing') return html``;
    return html`${keyed(u.id, html`
      <section class="panel unit-preview player-${u.player}" aria-label="${u.name} details">
        <header>
          ${classPortrait(u.class, 'unit-preview-portrait')}
          <div>
            <h2 class="title">${crest(u.player)}${u.name} <small>Level ${u.level}</small></h2>
            <div class="meters">
              ${meter('HP', u.lowHp ? 'low' : 'hp', u.hp, u.maxHp)}
              ${meter('MP', 'mp', u.mp, u.maxMp)}
            </div>
          </div>
        </header>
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
