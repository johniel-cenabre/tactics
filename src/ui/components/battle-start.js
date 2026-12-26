import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';

// Title card between the draft and the first turn. Light DOM.
class BattleStart extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  render() {
    if (!uiState.value.battleStart) return html``;
    return html`<div class="battle-start" role="status"><span class="title">Battle start</span></div>`;
  }
}
customElements.define('battle-start', BattleStart);
