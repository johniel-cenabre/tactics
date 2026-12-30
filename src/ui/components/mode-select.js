import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { AI_DIFFICULTY_OPTIONS, DEFAULT_AI_DIFFICULTY } from '../../data/ai-config.js';
import { AI_DRAFT_PREFERENCE_OPTIONS } from '../../data/draft-config.js';
import { DEFAULT_SETTINGS, DEV_MODE, MAX_UNITS_PER_ARMY, turnLimit } from '../../config.js';
import { assetUrl } from '../../core/asset-url.js';
import { icon } from '../icons.js';

const MODES = [
  { id: 'story', title: 'Story', desc: 'Ten stages with their own maps and goals.', start: 'Open the story map' },
  { id: 'pvcpu', title: 'Player vs CPU', desc: 'Draft an army and fight the computer.', start: 'Start battle' },
  { id: 'pvp', title: 'Player vs Player', desc: 'Two players on this device.', start: 'Start battle' },
  { id: 'online', title: 'Online match', desc: 'Play a friend over the internet.', start: 'Connect' },
  { id: 'cvcpu', title: 'CPU vs CPU', desc: 'Watch two armies fight.', start: 'Start watching' },
];
const MAP_SIZES = [{ value: 'long', label: 'Normal' }, { value: 'short', label: 'Small' }];

// Title screen: pick a mode on the left, set it up on the right. Light DOM.
class ModeSelect extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  constructor() {
    super();
    this.mode = 'story';
    this.form = {
      mapMode: 'long',
      numUnits: DEFAULT_SETTINGS.draftPicksPerPlayer,
      aiDifficulty: DEFAULT_AI_DIFFICULTY,
      aiDraftPreference: 'auto',
      numGames: 1,
      moveDurationMs: DEFAULT_SETTINGS.moveDurationMs,
      gridW: DEFAULT_SETTINGS.gridW,
      gridH: DEFAULT_SETTINGS.gridH,
      centerPlazaRadius: DEFAULT_SETTINGS.centerPlazaRadius,
      maxTurns: DEFAULT_SETTINGS.maxTurns,
    };
  }

  _setMode(m) { this.mode = m; this.requestUpdate(); }
  _upd(key, value) {
    this.form = { ...this.form, [key]: value };
    if (key === 'numUnits') this.form.maxTurns = turnLimit(value);
    this.requestUpdate();
  }

  _play() {
    if (this.mode === 'story') { actions.openStorySelect(); return; }
    const cfg = { mode: this.mode, ...this.form };
    if (this.mode === 'online') actions.onlineStart(cfg);
    else actions.startMatch(cfg);
  }

  _number(key, label, { min = 1, max = 999, step = 1 } = {}) {
    return html`
      <div class="field">
        <label for="mode-${key}">${label}</label>
        <input id="mode-${key}" type="number" inputmode="numeric" .value=${String(this.form[key])} min=${min} max=${max} step=${step}
          @input=${(e) => this._upd(key, Number(e.target.value))}
          @change=${(e) => this._upd(key, Math.min(max, Math.max(min, Number(e.target.value))))} />
      </div>`;
  }

  _select(key, label, options) {
    return html`
      <div class="field">
        <label for="mode-${key}">${label}</label>
        <select id="mode-${key}" @change=${(e) => this._upd(key, e.target.value)}>
          ${options.map(({ value, label: text }) => html`<option value=${value} ?selected=${this.form[key] === value}>${text}</option>`)}
        </select>
      </div>`;
  }

  _segments(key, label, options) {
    return html`
      <div class="field">
        <span id="mode-${key}-label">${label}</span>
        <div class="segments" role="group" aria-labelledby="mode-${key}-label">
          ${options.map(({ value, label: text }) => html`
            <button type="button" aria-pressed=${this.form[key] === value} @click=${() => this._upd(key, value)}>${text}</button>`)}
        </div>
      </div>`;
  }

  _settings() {
    if (this.mode === 'story') {
      return html`<p>Travel the road from River Walk to the Iron Throne. Each stage has five stars to earn, and you choose how strong the enemy plays.</p>`;
    }
    const versusCpu = this.mode === 'pvcpu' || this.mode === 'cvcpu';
    return html`
      ${versusCpu ? '' : this._segments('mapMode', 'Map size', MAP_SIZES)}
      ${versusCpu ? this._segments('aiDifficulty', 'AI difficulty', AI_DIFFICULTY_OPTIONS) : ''}
      ${this._number('numUnits', 'Units per army', { max: MAX_UNITS_PER_ARMY })}
      ${versusCpu ? this._select('aiDraftPreference', 'How the AI drafts', AI_DRAFT_PREFERENCE_OPTIONS) : ''}
      ${this.mode === 'cvcpu' ? this._number('numGames', 'Matches to play') : ''}
      ${DEV_MODE ? html`
        <details>
          <summary>Developer settings</summary>
          ${this._number('moveDurationMs', 'Walk time per tile (ms)', { min: 0, max: 5000, step: 50 })}
          ${this._number('gridW', 'Grid width', { min: 5, max: 50 })}
          ${this._number('gridH', 'Grid height', { min: 5, max: 50 })}
          ${this._number('centerPlazaRadius', 'Center size', { min: 0.1, max: 0.9, step: 0.01 })}
          ${this._number('maxTurns', 'Unit turns before time runs out', { min: 10 })}
        </details>` : ''}`;
  }

  render() {
    if (uiState.value.screen !== 'mode-select') return html``;
    const mode = MODES.find((m) => m.id === this.mode);
    return html`
      <main id="mode-select">
        <h1 class="title">Tactics</h1>
        <div class="mode-body">
          <ul class="mode-list" aria-label="Game mode">
            ${MODES.map((m) => html`
              <li><button type="button" class="panel mode-card ${m.id === this.mode ? 'on' : ''}" aria-pressed=${m.id === this.mode}
                @click=${() => this._setMode(m.id)}>
                ${icon(m.id)}<span><strong>${m.title}</strong><small>${m.desc}</small></span>
              </button></li>`)}
          </ul>
          <section class="panel mode-setup" aria-label="${mode.title} setup">
            <h2 class="title">${mode.title}</h2>
            <div class="mode-fields">${this._settings()}</div>
            <button type="button" class="btn btn-gold mode-start" @click=${() => this._play()}>${mode.start}</button>
          </section>
        </div>
        <footer>
          <button type="button" class="link-btn" @click=${() => actions.openEditor()}>Open the map maker</button>
          <button type="button" class="link-btn" @click=${() => actions.toggleMusic()}>
            Turn music ${uiState.value.preferences.musicVolume > 0 ? 'off' : 'on'}</button>
          <a href=${assetUrl('sprites/CREDITS.txt')} target="_blank" rel="noopener">Sprite art by the Liberated Pixel Cup artists</a>
        </footer>
      </main>`;
  }
}
customElements.define('mode-select-screen', ModeSelect);
