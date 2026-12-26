import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { fadeOut } from '../motion.js';

// Card beside the target showing what the pointed-at attack or skill would do.
class ActionPreview extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  willUpdate() {
    if (!uiState.value.actionPreview) fadeOut(this.querySelector('.action-preview'));
  }

  updated() {
    const p = uiState.value.actionPreview;
    actions.followUnit(p?.targetId ?? null, this.querySelector('.action-preview'));
    actions.previewDamage(p?.targetId ?? null, p?.hpAfter);
  }

  _figure(value, label) {
    return html`<div><strong>${value}</strong><span>${label}</span></div>`;
  }

  render() {
    const p = uiState.value.actionPreview;
    if (!p) return html``;
    return html`${keyed(`${p.targetId}:${p.title}`, html`
      <section class="panel action-preview" aria-live="polite">
        <h2 class="title">${p.title}<small> on ${p.targetName}</small></h2>
        <div class="figures">
          ${p.damage ? this._figure(p.damage, 'damage') : ''}
          ${p.hit != null ? this._figure(`${p.hit}%`, 'to hit') : ''}
          ${p.heal > 0 ? this._figure(`+${p.heal}`, 'HP') : ''}
          ${p.damage || p.heal > 0 ? this._figure(html`${p.hp} <i aria-label="to">→</i> ${p.hpAfter}`, 'HP') : ''}
        </div>
        ${p.description ? html`<p>${p.description}</p>` : ''}
        ${p.notes.length || p.cost || p.defeats ? html`
          <ul class="chips">
            ${p.defeats ? html`<li class="chip chip-gold">Defeats it</li>` : ''}
            ${p.notes.map((n) => html`<li class="chip chip-${n.tone}">${n.label}</li>`)}
            ${p.cost ? html`<li class="chip">${p.cost}</li>` : ''}
          </ul>` : ''}
        <button type="button" class="btn btn-gold" @click=${() => actions.confirmAction()}>${p.verb}</button>
      </section>`)}`;
  }
}
customElements.define('action-preview', ActionPreview);
