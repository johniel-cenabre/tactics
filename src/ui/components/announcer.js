import { LitElement, html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { SignalWatcher, uiState } from '../../core/store.js';

// Invisible live regions: the board is a picture, so turns, damage and the tile under
// the keyboard cursor are spoken instead.
class Announcer extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  render() {
    const { log, cursorText } = uiState.value;
    return html`
      <div class="sr-only" role="log" aria-label="Battle log">
        ${repeat(log, (e) => e.id, (e) => html`<p>${e.text}</p>`)}
      </div>
      <div class="sr-only" role="status">${cursorText}</div>`;
  }
}
customElements.define('game-announcer', Announcer);
