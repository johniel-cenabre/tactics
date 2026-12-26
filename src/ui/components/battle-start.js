import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { battleGoals } from '../goals.js';

// Title card between the draft and the first turn. Phones keep the goals folded away
// during the battle, so there the card names them too. Light DOM.
class BattleStart extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  render() {
    if (!uiState.value.battleStart) return html``;
    return html`<div class="battle-start" role="status"><span class="title">Battle start</span>
      <ul>${battleGoals(uiState.value.story).map((g) => html`<li>${g.text}</li>`)}</ul></div>`;
  }
}
customElements.define('battle-start', BattleStart);
