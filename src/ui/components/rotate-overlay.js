import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { canFillScreen, fillScreen } from '../battle-view.js';

// Shown during a battle on a small upright screen: battles turn to landscape by
// themselves (see battle-view.js), so this is for when that was undone or not allowed.
// Light DOM.
class RotateOverlay extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  render() {
    if (uiState.value.screen !== 'game') return html``;
    return html`
      <div id="rotate-overlay" role="status">
        <div class="rotate-overlay-icon" aria-hidden="true">↻</div>
        <p>${canFillScreen ? 'The board needs the wider screen.' : 'Turn your phone sideways. The board needs the wider screen.'}</p>
        ${canFillScreen ? html`<button type="button" class="btn btn-gold" @click=${fillScreen}>Play full screen</button>` : ''}
      </div>
    `;
  }
}
customElements.define('rotate-overlay', RotateOverlay);
