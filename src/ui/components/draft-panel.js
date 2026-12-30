import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { describeCost } from '../describe-action.js';
import { icon } from '../icons.js';
import { CLASSES } from '../../data/classes.js';
import { CLASS_SKILLS } from '../../data/skills.js';
import { ROLE_LABELS } from '../../data/draft-config.js';
import { classPortrait } from './class-portrait.js';
import { crest } from './status.js';
import './turn-timer.js';

const STATS = [['HP', 'hp'], ['MP', 'mp'], ['STR', 'str'], ['AGI', 'agi'], ['VIT', 'vit'], ['DEX', 'dex'], ['LUK', 'luk'], ['INT', 'int'], ['Range', 'range']];

// Draft screen: both teams on top, the classes to choose from, and details of the
// chosen one. While placing, it shrinks to a card so the board is visible. Light DOM.
class DraftPanel extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._selected = null;
    this._role = null;
  }

  _set(changes) {
    Object.assign(this, changes);
    this.requestUpdate();
  }

  _confirm(classKey) {
    this._selected = null;
    actions.draftPick(classKey);
  }

  _teamName(s, player) {
    if (s.gameMode === 'pvp' || s.gameMode === 'cvcpu') return player === 1 ? 'Blue army' : 'Red army';
    return s.draft.yours[player] ? 'Your army' : 'Enemy army';
  }

  _team(s, d, player) {
    const units = d.teams[player];
    const slots = d.drafts[player] ? Math.max(0, d.picksPerPlayer - units.length) : 0;
    const placing = d.pendingClassKey && d.player === player ? d.pendingClassKey : null;
    return html`
      <section class="draft-team player-${player} ${d.player === player ? 'picking' : ''}" aria-label="${this._teamName(s, player)}">
        <h3>${crest(player)}${this._teamName(s, player)}</h3>
        <ul>
          ${units.map((k) => html`<li title=${CLASSES[k].name} aria-label=${CLASSES[k].name}>${classPortrait(k)}</li>`)}
          ${placing ? html`<li class="placing" aria-label="${CLASSES[placing].name}, being placed">${classPortrait(placing)}</li>` : ''}
          ${Array.from({ length: slots - (placing ? 1 : 0) }, () => html`<li class="empty" aria-hidden="true"></li>`)}
        </ul>
      </section>`;
  }

  _teams(s, d) {
    return html`<div class="draft-teams">${this._team(s, d, 1)}${this._team(s, d, 2)}</div>`;
  }

  _roleTag(classKey) {
    const { role } = CLASSES[classKey];
    return html`<span class="role role-${role}">${icon(role)}${ROLE_LABELS[role].name}</span>`;
  }

  _details(classKey, d) {
    const c = CLASSES[classKey];
    return html`
      <section class="draft-details" aria-live="polite" aria-label="${c.name} details">
        <header>
          ${classPortrait(classKey, 'draft-details-portrait')}
          <div>
            <h2 class="title">${c.name}</h2>
            ${this._roleTag(classKey)}
            <p>${ROLE_LABELS[c.role].hint}</p>
          </div>
        </header>
        <dl class="stats">${STATS.map(([label, key]) => html`<div><dt>${label}</dt><dd>${c[key]}</dd></div>`)}</dl>
        <ul class="draft-skills">
          ${(CLASS_SKILLS[classKey] || []).map((sk) => html`
            <li><strong>${sk.name}</strong> <small>${describeCost(sk)}, level ${sk.level}</small><span>${sk.description}</span></li>`)}
        </ul>
        <button type="button" class="btn btn-gold" ?disabled=${!d.isHumanTurn} @click=${() => this._confirm(classKey)}>Choose ${c.name}</button>
      </section>`;
  }

  _picker(s, d) {
    const roles = Object.keys(ROLE_LABELS).filter((r) => d.availableClasses.some((k) => CLASSES[k].role === r));
    const role = roles.includes(this._role) ? this._role : null;
    const classes = d.availableClasses.filter((k) => !role || CLASSES[k].role === role);
    const selected = d.availableClasses.includes(this._selected) ? this._selected : classes[0];
    const heading = d.isHumanTurn
      ? `${s.gameMode === 'pvp' ? `${this._teamName(s, d.player)}: c` : 'C'}hoose unit ${d.pickCount} of ${d.picksPerPlayer}`
      : 'The enemy is choosing…';
    return html`
      <main class="panel draft-panel ${d.isHumanTurn ? '' : 'waiting'}">
        ${this._teams(s, d)}
        <div class="draft-head">
          <h1 class="title" aria-live="polite">${heading}</h1>
          <turn-timer></turn-timer>
          <div class="segments" role="group" aria-label="Show">
            <button type="button" aria-pressed=${!role} @click=${() => this._set({ _role: null })}>All</button>
            ${roles.map((r) => html`<button type="button" aria-pressed=${role === r} @click=${() => this._set({ _role: r, _selected: null })}>${ROLE_LABELS[r].name}</button>`)}
          </div>
        </div>
        <div class="draft-body">
          <div class="draft-grid" role="group" aria-label="Classes">
            ${classes.map((k) => html`
              <button type="button" class="draft-card ${k === selected ? 'on' : ''}" aria-pressed=${k === selected} ?disabled=${!d.isHumanTurn}
                @click=${() => this._set({ _selected: k })} @dblclick=${() => d.isHumanTurn && this._confirm(k)}>
                ${classPortrait(k)}
                <span class="draft-card-name">${CLASSES[k].name}</span>
                <span class="draft-card-role" title=${ROLE_LABELS[CLASSES[k].role].name}>${icon(CLASSES[k].role)}</span>
              </button>`)}
          </div>
          ${selected ? keyed(selected, this._details(selected, d)) : ''}
        </div>
      </main>`;
  }

  _placement(s, d) {
    const { name } = CLASSES[d.pendingClassKey];
    return html`
      <section class="panel draft-placement">
        ${this._teams(s, d)}
        <p role="status">${d.isHumanTurn ? html`Place <strong>${name}</strong> on one of the green tiles.` : html`The enemy is placing <strong>${name}</strong>…`}</p>
        <turn-timer></turn-timer>
      </section>`;
  }

  render() {
    const s = uiState.value, d = s.draft;
    if (s.screen !== 'game' || s.phase !== 'draft' || !d) return html``;
    return d.pendingClassKey ? this._placement(s, d) : this._picker(s, d);
  }
}
customElements.define('draft-panel', DraftPanel);
