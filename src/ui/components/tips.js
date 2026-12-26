import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { fadeOut } from '../motion.js';

/** Shown once each, at the first moment they are useful. */
const TIPS = [
  { id: 'move', when: (s) => !s.actionState.hasMoved && !s.actionState.targets,
    text: (s) => `${s.selectedUnit.name} can walk to any blue tile. Pick one to move.` },
  { id: 'attack', when: (s) => !s.actionState.hasAttacked && s.actionState.targets > 0,
    text: () => 'The red tile marks an enemy in reach. Point at it to see what an attack would do, then press it.' },
  { id: 'undo', when: (s) => s.canUndo,
    text: () => 'Changed your mind? Undo move works until this unit attacks or uses a skill.' },
  { id: 'range', when: (s) => s.turnCount > 6,
    text: () => 'Enemy range shows every tile the enemies could strike next. Stay out of it, or go in together.' },
  { id: 'level', when: (s) => s.turnCount > 10 && s.selectedUnit.level === 1 && s.gameMode !== 'story',
    text: () => 'End a turn on the sandstone tiles in the center to reach level 2, then on the enemy base for level 3.' },
  { id: 'angle', when: (s) => s.turnCount > 14,
    text: () => 'Hits from the side or from behind do more damage. Try to get around an enemy.' },
];

class Tips extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  _dismiss(id) {
    fadeOut(this.querySelector('.tip'), { opacity: 0, translate: '0 10px' });
    actions.setPreference('seenTips', [...uiState.value.preferences.seenTips, id]);
  }

  render() {
    const s = uiState.value, { tips, seenTips } = s.preferences;
    const ready = tips && s.screen === 'game' && s.phase === 'playing' && s.isHumanTurn && s.selectedUnit && !s.actionPreview && !s.skillsOpen && !s.actionState.choosingFacing && !s.rallies.some((r) => r.planning);
    const tip = ready && TIPS.find((t) => !seenTips.includes(t.id) && t.when(s));
    if (!tip) return html``;
    return html`${keyed(tip.id, html`
      <aside class="panel tip" aria-label="Tip">
        <p>${tip.text(s)}</p>
        <div>
          <button type="button" class="link-btn" @click=${() => actions.setPreference('tips', false)}>Turn off tips</button>
          <button type="button" class="btn" @click=${() => this._dismiss(tip.id)}>Got it</button>
        </div>
      </aside>`)}`;
  }
}
customElements.define('game-tips', Tips);
