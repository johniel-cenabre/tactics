import { LitElement, html } from 'lit';
import { SignalWatcher } from '../../core/store.js';
import './mode-select.js';
import './hud.js';
import './turn-menu.js';
import './action-preview.js';
import './draft-panel.js';
import './unit-preview.js';
import './turn-banner.js';
import './tips.js';
import './match-menu.js';
import './announcer.js';
import './game-over.js';
import './battle-start.js';
import './rotate-overlay.js';
import './online-connect.js';
import './map-editor.js';
import './story-select.js';
import './cut-scene.js';

// Root overlay. Sits above #canvas-wrap and hosts every screen/overlay. Each child
// decides its own visibility from the store, so app-root just mounts them all.
class AppRoot extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  render() {
    return html`
      <mode-select-screen></mode-select-screen>
      <story-select-screen></story-select-screen>
      <hud-bar></hud-bar>
      <draft-panel></draft-panel>
      <unit-preview></unit-preview>
      <turn-menu></turn-menu>
      <game-tips></game-tips>
      <action-preview></action-preview>
      <turn-banner></turn-banner>
      <battle-start></battle-start>
      <game-over-screen></game-over-screen>
      <rotate-overlay></rotate-overlay>
      <online-connect></online-connect>
      <map-editor></map-editor>
      <cut-scene></cut-scene>
      <match-menu></match-menu>
      <game-announcer></game-announcer>
    `;
  }
}
customElements.define('app-root', AppRoot);
