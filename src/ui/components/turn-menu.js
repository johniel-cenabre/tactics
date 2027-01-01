import { LitElement, html, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { describeCost } from '../describe-action.js';
import { icon } from '../icons.js';
import { fadeOut, play } from '../motion.js';
import { classPortrait } from './class-portrait.js';
import { rallyPlan, rallyPlanActions } from './rally.js';
import { effectChips, meter } from './status.js';

const STATS = ['str', 'agi', 'vit', 'dex', 'luk', 'int'];
const COMPACT = window.matchMedia('(max-height: 520px), (max-width: 900px)');
/** Words that only show where there is room for them. */
const wide = (text) => html`<span class="wide">${text}</span>`;

// Bottom of the battle screen: the active unit on the left, its actions in the
// middle and the enemy range switch on the right. On phones the actions stand in a
// column under the right thumb instead. Light DOM.
class TurnMenu extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._showStats = !COMPACT.matches;
  }

  willUpdate() {
    const s = uiState.value;
    if (!s.skillsOpen || !s.isHumanTurn) fadeOut(this.querySelector('.skill-list'), { opacity: 0, translate: '0 8px' });
  }

  /** The next unit steps in from the side. */
  updated() {
    const s = uiState.value, id = s.phase === 'playing' ? s.selectedUnit?.id : null;
    if (id != null && this._unitId != null && id !== this._unitId && !s.skipping) {
      play(this.querySelector('.unit-card-portrait'), [{ opacity: 0, translate: '-14px 0' }, {}], { duration: 240 });
      play(this.querySelector('.unit-card-body'), [{ opacity: 0, translate: '-8px 0' }, {}], { duration: 240, delay: 40, fill: 'backwards' });
    }
    this._unitId = id;
  }

  _toggleStats() {
    this._showStats = !this._showStats;
    this.requestUpdate();
  }

  _unitCard(u) {
    return html`
      <section class="panel unit-card player-${u.player} level-${u.level}" aria-label="Active unit">
        ${classPortrait(u.class, 'unit-card-portrait')}
        <div class="unit-card-body">
          <h2 class="title">${u.name} <small>${wide('Level ')}<span class="narrow">Lv </span>${u.level}</small></h2>
          <div class="meters">
            ${meter('HP', u.lowHp ? 'low' : 'hp', u.hp, u.maxHp)}
            ${meter('MP', 'mp', u.mp, u.maxMp)}
          </div>
          ${effectChips(u)}
          <button type="button" class="link-btn card-toggle" aria-label="Stats" aria-expanded=${this._showStats} @click=${() => this._toggleStats()}>
            ${wide(this._showStats ? 'Hide stats' : 'Show stats')}
          </button>
          ${this._showStats ? html`
            <dl class="stats">
              ${STATS.map((k) => html`<div><dt>${k.toUpperCase()}</dt><dd>${unsafeHTML(u.statsHtml[k])}</dd></div>`)}
              <div><dt>Range</dt><dd>${u.range ?? 1}</dd></div>
            </dl>` : ''}
        </div>
      </section>`;
  }

  _skillNote(sk) {
    const cost = describeCost(sk) + (sk.paidBy ? ` from ${sk.paidBy}` : '');
    switch (sk.missing) {
      case 'level': return `Unlocks at level ${sk.level}`;
      case 'possession': return 'For an ally under Possess';
      case 'possessing': return 'You already control an ally';
      case 'fallen': return 'Nobody has fallen yet';
      case 'cost': return `Needs ${cost}`;
      default: return cost;
    }
  }

  _skillList(skills) {
    return html`
      <div class="panel skill-list" id="skill-list" role="group" aria-label="Skills">
        ${skills.map((sk) => html`
          <button type="button" class="skill" ?disabled=${sk.disabled} @click=${() => actions.skill(sk.index)}>
            <span class="skill-name">${sk.name}</span>
            <span class="skill-cost">${sk.locked ? icon('lock') : ''}${this._skillNote(sk)}</span>
            <span class="skill-text">${sk.description}</span>
            ${sk.deadly && !sk.disabled ? html`<span class="skill-warning">Costs your last HP: this hero will die</span>` : ''}
          </button>`)}
      </div>`;
  }

  _action(name, label, key, onClick, { on = false, disabled = false, expanded } = {}) {
    return html`
      <button type="button" class="btn action ${on ? 'on' : ''}" ?disabled=${disabled} aria-pressed=${on}
        aria-expanded=${expanded ?? nothing} aria-keyshortcuts=${key} @click=${onClick}>
        ${icon(name)}<span>${label}</span><kbd>${key}</kbd>
      </button>`;
  }

  _actions(s) {
    const { attackMode, skillMode, choosingFacing, hasAttacked } = s.actionState;
    if (choosingFacing) {
      return html`
        <p class="action-hint wide">Choose where to face, then confirm.</p>
        <button type="button" class="btn btn-gold action" @click=${() => actions.confirmFacing()}>Face this way</button>`;
    }
    return html`
      ${this._action('attack', 'Attack', '1', () => (attackMode ? actions.cancel() : actions.attack()), { on: attackMode, disabled: hasAttacked })}
      ${this._action('skill', 'Skill', '2', () => (skillMode ? actions.cancel() : actions.openSkills()),
        { on: skillMode || s.skillsOpen, disabled: hasAttacked || !s.availableSkills.length, expanded: s.skillsOpen })}
      ${this._action('rally', 'Rally', '3', () => actions.planRally())}
      ${s.canUndo ? this._action('undo', html`Undo${wide(' move')}`, 'Z', () => actions.undoMove()) : ''}
      ${this._action('end', 'End turn', 'E', () => actions.endTurn())}`;
  }

  _waiting(s) {
    const online = s.gameMode === 'online';
    return html`
      <p class="action-hint ${online ? '' : 'wide'}">${s.rallying ? `${s.selectedUnit?.name} is on the way to the rally…` : online ? 'Waiting for your opponent…' : s.selectedUnit ? `${s.selectedUnit.name} is acting…` : 'Enemy turn'}</p>
      ${online ? '' : html`
        <button type="button" class="btn action" ?disabled=${s.skipping} @click=${() => actions.skipTurn()}>
          ${icon('skip')}<span>Skip${wide(s.gameMode === 'cvcpu' ? ' turn' : ' to my turn')}</span>
        </button>`}`;
  }

  render() {
    const s = uiState.value;
    if (s.screen !== 'game' || s.phase !== 'playing') return html``;
    const u = s.selectedUnit, plan = s.rallies.find((r) => r.planning);
    return html`
      <div id="turn-menu">
        ${u ? this._unitCard(u) : ''}
        <div class="action-area">
          ${s.skillsOpen && s.isHumanTurn ? this._skillList(s.availableSkills) : ''}
          ${plan ? rallyPlan(plan) : ''}
          <section class="panel action-bar" aria-label="Actions">
            ${plan ? rallyPlanActions(plan) : s.isHumanTurn ? this._actions(s) : this._waiting(s)}
          </section>
        </div>
        <button type="button" class="panel danger-btn ${s.danger ? 'on' : ''}" aria-label="Enemy range" aria-pressed=${s.danger} aria-keyshortcuts="R"
          @click=${() => actions.toggleDanger()}>
          ${icon('danger')}<span>Enemy range</span><kbd>R</kbd>
        </button>
      </div>`;
  }
}
customElements.define('turn-menu', TurnMenu);
