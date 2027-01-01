import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { actions } from '../actions.js';
import { STAGES, describeObjectives, resolveClassPool } from '../../data/stages.js';
import { isSurvival, stageStars } from '../../data/stage-stars.js';
import { CLASSES, CLASS_KEYS } from '../../data/classes.js';
import { AI_DIFFICULTY_OPTIONS } from '../../data/ai-config.js';
import { MAP_TILES, roadTo, STOPS } from '../../data/story-map.js';
import { assetUrl } from '../../core/asset-url.js';
import { classPortrait } from './class-portrait.js';
import { icon } from '../icons.js';
import { starGoals, starRow } from './star-row.js';
import './stage-preview.js';

const { w: MAP_W, h: MAP_H } = MAP_TILES;
/** How far the land is known around the road walked so far, in tiles. */
const SIGHT = 9.5;

const trail = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('');

class StorySelect extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  constructor() {
    super();
    this._picked = null;
  }

  _stop(stage, index, current, unlocked, stars) {
    const locked = index > unlocked;
    const [x, y] = STOPS[index].at;
    const goals = stageStars(stage), kept = stars[stage.id] || [];
    return html`
      <li style="left:${(x / MAP_W) * 100}%;top:${(y / MAP_H) * 100}%">
        <button type="button" class="stop ${index === current ? 'on' : ''} ${locked ? 'locked' : ''}" aria-pressed=${index === current}
          aria-label="Stage ${index + 1}, ${stage.name}${locked ? ', locked' : `, ${kept.length} of ${goals.length} stars`}"
          @click=${() => { this._picked = index; this.requestUpdate(); }}>
          <span class="stop-mark">${locked ? icon('lock') : index + 1}</span>
          <span class="stop-plate">
            <span class="stop-name">${stage.name}</span>
            ${locked ? '' : starRow(goals, kept)}
          </span>
        </button>
      </li>`;
  }

  /** The trail so far in gold, the way ahead faint, and mist over land not reached yet. */
  _road(unlocked) {
    const walked = trail(roadTo(unlocked));
    return html`
      <svg viewBox="0 0 ${MAP_W} ${MAP_H}" aria-hidden="true">
        <filter id="mist-edge" filterUnits="userSpaceOnUse" x="-9" y="-9" width=${MAP_W + 18} height=${MAP_H + 18}><feGaussianBlur stdDeviation="1.5" /></filter>
        <mask id="mist"><rect width=${MAP_W} height=${MAP_H} fill="#fff" />
          <path d=${walked || 'M0 0'} fill="none" stroke="#000" stroke-width=${SIGHT} stroke-linecap="round" stroke-linejoin="round" filter="url(#mist-edge)" /></mask>
        <rect class="mist" width=${MAP_W} height=${MAP_H} mask="url(#mist)" />
        <path class="trail" d=${trail(roadTo(STOPS.length - 1))} />
        <path class="trail walked" d=${walked} />
      </svg>`;
  }

  /** On small screens the map scrolls: start at the current stop. */
  updated() {
    const open = uiState.value.screen === 'story-select';
    if (open && !this._shown) {
      const map = this.querySelector('.story-map'), stop = this.querySelector('.stop.on').parentElement;
      map.scrollLeft = stop.offsetLeft - map.clientWidth / 2;
    }
    this._shown = open;
  }

  /** @param {boolean} watchable whether its cutscenes can be watched without giving anything away */
  _details(stage, { locked, watchable, stars, difficulty }) {
    const pool = resolveClassPool(stage.classPool);
    const goals = stageStars(stage), kept = stars[stage.id] || [];
    return html`
      <section class="panel stage-details" aria-live="polite" aria-label="${stage.name}">
        <stage-preview .stage=${stage} .difficulty=${difficulty}></stage-preview>
        <h2 class="title">${stage.name}</h2>
        <p>${stage.description}</p>
        ${watchable ? html`<button type="button" class="link-btn" @click=${() => actions.watchScenes(stage.id)}>Watch the cutscenes</button>` : ''}
        <ul class="stage-goals">${describeObjectives(stage, difficulty).map((o) => html`<li>${o}</li>`)}</ul>
        <p class="stage-facts">Bring ${stage.maxPlayerUnits} units.${isSurvival(stage) ? '' : ` You have at least ${stage.rounds} rounds.`}</p>
        ${starGoals(goals, kept)}
        <h3>${pool.size === CLASS_KEYS.length ? 'Every class can join' : 'Classes you can bring'}</h3>
        ${pool.size === CLASS_KEYS.length ? '' : html`
          <ul class="stage-classes">${[...pool].map((k) => html`<li title=${CLASSES[k].name} aria-label=${CLASSES[k].name}>${classPortrait(k)}</li>`)}</ul>`}
        <button type="button" class="btn btn-gold stage-play" ?disabled=${locked} @click=${() => actions.startStage(stage.id)}>
          ${locked ? html`${icon('lock')}Clear the stage before it first` : 'Play'}
        </button>
      </section>`;
  }

  render() {
    const s = uiState.value;
    if (s.screen !== 'story-select') { this._picked = null; return html``; }
    const unlocked = Math.min(s.unlockedStageIndex, STAGES.length - 1);
    const current = this._picked ?? unlocked;
    const total = STAGES.reduce((n, st) => n + (s.stars[st.id]?.length ?? 0), 0);
    return html`
      <main id="story-select">
        <header>
          <button type="button" class="btn" @click=${() => actions.toModeSelect()}>Main menu</button>
          <h1 class="title">Story</h1>
          <p class="star-total">${icon('star', 'kept')}${total} of ${STAGES.length * 5}</p>
          <div class="segments" role="group" aria-label="AI difficulty">
            ${AI_DIFFICULTY_OPTIONS.map(({ value, label }) => html`
              <button type="button" aria-pressed=${s.storyDifficulty === value} @click=${() => actions.setStoryDifficulty(value)}>${label}</button>`)}
          </div>
        </header>
        <div class="story-body">
          <div class="panel story-map">
            <div class="story-land">
              <img src=${assetUrl('sprites/story-map.webp')} alt="" />
              ${this._road(unlocked)}
              <ol>${STAGES.map((stage, i) => this._stop(stage, i, current, unlocked, s.stars))}</ol>
            </div>
          </div>
          ${this._details(STAGES[current], {
            locked: current > unlocked,
            watchable: !!s.stars[STAGES[current].id] || s.seenScenes.includes(`${STAGES[current].id}/before`),
            stars: s.stars,
            difficulty: s.storyDifficulty,
          })}
        </div>
      </main>`;
  }
}
customElements.define('story-select-screen', StorySelect);
