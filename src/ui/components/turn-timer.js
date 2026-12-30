import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { icon } from '../icons.js';

const LOW_SECONDS = 10;

// Time left for the current turn or draft pick of an online match. It keeps its own
// beat, so the rest of the screen is not redrawn every second. Light DOM.
class TurnTimer extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  connectedCallback() {
    super.connectedCallback();
    this._beat = setInterval(() => { if (uiState.value.clock) this.requestUpdate(); }, 250);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._beat);
  }

  render() {
    const { clock } = uiState.value;
    if (!clock) return html``;
    const left = Math.max(0, Math.ceil((clock.endsAt - Date.now()) / 1000));
    return html`
      <p class="turn-timer ${!clock.mine ? 'theirs' : left <= LOW_SECONDS ? 'low' : ''}" role="timer" aria-label="${left} seconds left">
        ${icon('end')}<span>${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span>
      </p>`;
  }
}
customElements.define('turn-timer', TurnTimer);
