import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';

// Sweeps across the board when control passes to a player or time runs out, then gets
// out of the way.
class TurnBanner extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  updated() {
    const id = uiState.value.banner?.id ?? null;
    if (id != null && id !== this._seen) actions.playSound('turn');
    this._seen = id;
  }

  render() {
    const { banner, phase, screen } = uiState.value;
    if (!banner || phase === 'gameover' || screen !== 'game') return html``;
    return html`${keyed(banner.id, html`
      <div class="turn-banner player-${banner.player}" aria-hidden="true"><span>${banner.text}</span></div>`)}`;
  }
}
customElements.define('turn-banner', TurnBanner);
