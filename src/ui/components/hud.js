import { LitElement, html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { repeat } from 'lit/directives/repeat.js';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { inCutscene } from '../cutscene.js';
import { battleGoals } from '../goals.js';
import { icon } from '../icons.js';
import { play, SPRING, trackMoves } from '../motion.js';
import { classPortrait } from './class-portrait.js';
import { rallyStatus } from './rally.js';
import { crest } from './status.js';
import './turn-timer.js';

const LAST_ROUNDS = 3;

// Top of the battle screen: the goal, who acts next, and the menu. Phones fold the
// goals and the rally's units behind buttons; only one of them is open at a time.
// Light DOM.
class Hud extends SignalWatcher(LitElement) {
  static properties = { _open: { state: true } }; // 'goals', 'rally-<player>' or null
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._open = null;
    window.addEventListener('pointerdown', (e) => { if (this._open && !e.target.closest?.('.hud-left')) this._open = null; });
  }

  _toggle(what) {
    this._open = this._open === what ? null : what;
  }

  /** Slide the portraits along when the order changes; skip it while fast-forwarding. */
  willUpdate() {
    const s = uiState.value;
    const order = s.turnOrder.map((u) => u.id).join();
    const changed = order !== this._lastOrder && !!this._lastOrder && !s.skipping;
    this._lastOrder = order;
    this._slide = changed ? trackMoves(() => this.querySelectorAll('.order-unit'), (el) => el.dataset.id) : null;
  }

  updated() {
    this._slide?.();
    this._slide = null;
    const { round, phase } = uiState.value;
    if (phase === 'playing' && this._lastRound && round > this._lastRound) {
      play(this.querySelector('.hud-round strong'), [{ scale: 1.35 }, {}], { duration: 420, easing: SPRING });
    }
    this._lastRound = phase === 'playing' ? round : null;
  }

  _goals(s) {
    const goals = battleGoals(s.story), open = this._open === 'goals';
    return html`
      <button type="button" class="panel round-btn goals-btn ${goals.some((g) => g.danger) ? 'warning' : ''}" aria-label="Goals"
        aria-expanded=${open} @click=${() => this._toggle('goals')}>${icon('goals')}</button>
      <section class="panel hud-goals ${open ? 'open' : ''}" aria-label="Goals">
        <h2 class="title">${s.story?.name ?? 'Battle'}</h2>
        <ul>
          ${goals.map((g) => html`<li class="${g.done ? 'done' : ''} ${g.danger ? 'warning' : ''}">${g.text}</li>`)}
        </ul>
      </section>`;
  }

  _order(s) {
    const left = s.roundsLeft;
    return html`
      <section class="panel hud-order" aria-label="Turn order">
        <ol>
          ${repeat(s.turnOrder, (u) => u.id, (u) => html`
            <li data-id=${u.id} class="order-unit player-${u.player} ${u.active ? 'now' : ''} ${u.low ? 'low' : ''}"
              aria-label="${u.name}, ${u.player === 1 ? 'blue' : 'red'}${u.active ? ', acting now' : ''}">
              ${classPortrait(u.class)}${crest(u.player)}
            </li>`)}
        </ol>
        <p class="hud-round ${left <= LAST_ROUNDS ? 'ending' : ''}">
          <strong>Round ${s.round}</strong>
          <span>${left === 1 ? html`Last<span class="wide"> round</span>` : html`${left} <span class="wide">rounds </span>left`}</span>
        </p>
        <turn-timer></turn-timer>
      </section>`;
  }

  render() {
    const s = uiState.value;
    if (s.screen !== 'game' || s.phase === 'gameover' || inCutscene(s)) return html``;
    const playing = s.phase === 'playing';
    const { speed } = s.preferences;
    return html`
      <div id="hud">
        ${playing ? html`
          <div class="hud-left">
            ${this._goals(s)}
            ${s.rallies.filter((r) => !r.planning).map((r) => rallyStatus(r, this._open === `rally-${r.player}`, () => this._toggle(`rally-${r.player}`)))}
          </div>
          ${this._order(s)}` : ''}
        <div class="hud-buttons">
          ${playing ? html`
            <button type="button" class="panel round-btn" aria-label="Game speed ${speed}×. Press to change." title="Game speed (F)"
              @click=${() => actions.cycleSpeed()}>${keyed(speed, html`<span class="speed pop">${speed}×</span>`)}</button>` : ''}
          <button type="button" class="panel round-btn" aria-label="Menu" title="Menu (Esc)"
            @click=${() => actions.openMenu()}>${icon('menu')}</button>
        </div>
      </div>`;
  }
}
customElements.define('hud-bar', Hud);
