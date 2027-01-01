import { LitElement, html } from 'lit';
import { SignalWatcher, uiState } from '../../core/store.js';
import { stageStars } from '../../data/stage-stars.js';
import { getStageById } from '../../data/stages.js';
import { actions } from '../actions.js';
import { inCutscene } from '../cutscene.js';
import { classPortrait } from './class-portrait.js';
import { starGoals, starRow } from './star-row.js';
import { crest } from './status.js';

const RECORD_COLUMNS = [['battles', 'Battles'], ['kills', 'Kills'], ['deaths', 'Deaths'], ['wins', 'Wins'], ['losses', 'Losses'], ['winRate', 'Win %'], ['lossRate', 'Loss %']];

// Results screen: outcome, story stars, the best unit and what everyone did.
class GameOver extends SignalWatcher(LitElement) {
  createRenderRoot() { return this; }

  _best(u) {
    const feats = [[u.damage, 'damage dealt'], [u.kills, u.kills === 1 ? 'defeat' : 'defeats'], [u.healing, 'HP healed']].filter(([n]) => n > 0);
    return html`
      <section class="panel best-unit player-${u.player}" aria-label="Best unit">
        ${classPortrait(u.class, 'best-unit-portrait')}
        <div>
          <p>Best unit</p>
          <h2 class="title">${u.name} <small>Level ${u.level}</small></h2>
          <ul class="figures">${feats.map(([n, what]) => html`<li><strong>${n}</strong><span>${what}</span></li>`)}</ul>
        </div>
      </section>`;
  }

  _team(go, { player, units }) {
    return html`
      <table class="panel results player-${player}">
        <caption>${crest(player)}${player === 1 ? 'Blue army' : 'Red army'}${go.winner === player ? html` <strong>Winner</strong>` : ''}</caption>
        <thead><tr><th scope="col">Unit</th><th scope="col">HP</th><th scope="col">Damage</th><th scope="col">Defeats</th><th scope="col">Healing</th></tr></thead>
        <tbody>
          ${units.map((u) => html`
            <tr class="${u.hp > 0 ? '' : 'fallen'}">
              <th scope="row">${classPortrait(u.class)}<span>${u.name}<small>Level ${u.level}</small></span></th>
              <td>${u.hp > 0 ? `${u.hp}/${u.maxHp}` : 'Fallen'}</td><td>${u.damage}</td><td>${u.kills}</td><td>${u.healing}</td>
            </tr>`)}
        </tbody>
      </table>`;
  }

  _classRecord(rows) {
    return html`
      <details class="panel class-record">
        <summary>Class record</summary>
        <table>
          <thead><tr><th scope="col">Class</th>${RECORD_COLUMNS.map(([, label]) => html`<th scope="col">${label}</th>`)}</tr></thead>
          <tbody>${rows.map((r) => html`<tr><th scope="row">${r.class}</th>${RECORD_COLUMNS.map(([key]) => html`<td>${r[key]}</td>`)}</tr>`)}</tbody>
        </table>
      </details>`;
  }

  _buttons(go) {
    const next = go.nextStageIndex != null;
    return html`
      <nav class="game-over-actions" aria-label="What next">
        ${next ? html`<button type="button" class="btn btn-gold" @click=${() => actions.nextStage()}>Next stage</button>` : ''}
        ${uiState.value.gameMode !== 'online' ? html`<button type="button" class="btn ${next ? '' : 'btn-gold'}" @click=${() => actions.restart()}>${go.outcome ? 'Try again' : 'Play again'}</button>` : ''}
        ${go.outcome ? html`<button type="button" class="btn" @click=${() => actions.openStorySelect()}>Story map</button>` : ''}
        <button type="button" class="btn" @click=${() => actions.toModeSelect()}>Main menu</button>
      </nav>`;
  }

  render() {
    const go = uiState.value.gameOver;
    if (!go || inCutscene(uiState.value)) return html``;
    const stage = go.stars && getStageById(go.stars.stageId);
    const goals = stage && stageStars(stage);
    return html`
      <main id="game-over" class="${go.outcome ? `story-${go.outcome}` : ''}">
        <h1 class="title">${go.title}</h1>
        <p class="game-over-rounds">Decided in round ${go.rounds}</p>
        ${goals ? html`${starRow(goals, go.stars.kept, go.stars.fresh)}` : ''}
        <div class="game-over-top">
          ${go.best ? this._best(go.best) : ''}
          ${goals ? html`<section class="panel star-panel" aria-label="Stage stars">${starGoals(goals, go.stars.kept, go.stars.fresh)}</section>` : ''}
        </div>
        ${this._buttons(go)}
        <div class="game-over-teams">${go.teams.map((t) => this._team(go, t))}</div>
        ${go.classRecord ? this._classRecord(go.classRecord) : ''}
      </main>`;
  }
}
customElements.define('game-over-screen', GameOver);
