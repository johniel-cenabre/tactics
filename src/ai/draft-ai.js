// Draft AI: produces draftPick / draftPlace intents for CPU-controlled players.
// Preferences: strongest, balanced lineup, tanky, aggressive, scout, ranged, caster,
// custom and random. All but random rank heroes by the win rates that balancing
// measured. It only decides; the command bus applies.

import { CLASS_KEYS, CLASSES } from '../data/classes.js';
import {
  AI_DRAFT_CUSTOM_ORDER, byWinRate, DRAFT_STYLE_STATS, getBalancedTargets,
} from '../data/draft-config.js';
import { AI_DIFFICULTY, DEFAULT_AI_DIFFICULTY } from '../data/ai-config.js';
import { getCurrentDraftPlayer } from '../sim/draft.js';
import { pickPlacementTile } from './helpers.js';

/** 'strongest' picks at random among this many top classes, so line-ups vary. */
const STRONGEST_POOL = 3;
/** A style takes the strongest of this many heroes that suit it best. */
const STYLE_POOL = 3;

export class DraftAI {
  constructor({ state, controller, bus, isCPU }) {
    this.state = state;
    this.controller = controller;
    this.bus = bus;
    this.isCPU = isCPU; // (player) => boolean
    this._busy = false;

    const tick = () => this._maybeAct();
    bus.on('draftStarted', tick);
    bus.on('draftPickChosen', tick);
    bus.on('draftTurnChanged', tick);
    bus.on('unitPlaced', tick);
  }

  _maybeAct() {
    const state = this.state;
    if (state.phase !== 'draft' || this._busy) return;
    if (this._draftComplete()) return;
    const player = getCurrentDraftPlayer(state);
    if (player == null || !this.isCPU(player)) return;
    this._busy = true;
    // Small delay so the human sees the CPU "think".
    setTimeout(() => this._act(player), 400);
  }

  /** Once every pick is placed there is no valid current player; stop drafting. */
  _draftComplete() {
    const d = this.state.draft;
    const total = d.totalPicks != null ? d.totalPicks : 2 * this.state.settings.draftPicksPerPlayer;
    return d.pickIndex >= total;
  }

  async _act(player) {
    const state = this.state;
    try {
      if (state.phase !== 'draft' || this._draftComplete()) return;
      if (getCurrentDraftPlayer(state) !== player) return;
      const d = state.draft;
      if (!d.pendingClassKey) {
        const key = this._pickClass(player);
        if (key) await this.controller.dispatch({ type: 'draftPick', classKey: key });
      } else {
        const tile = pickPlacementTile(this.state, player, d.placementTiles);
        if (tile) await this.controller.dispatch({ type: 'draftPlace', gx: tile.gx, gy: tile.gy });
      }
    } finally {
      this._busy = false;
      // Advance again if it's still this CPU's turn (pick -> place).
      this._maybeAct();
    }
  }

  _pickClass(player) {
    const { rng, aiDifficulty, aiDraftPreference } = this.state;
    let preference = aiDraftPreference || 'auto';
    if (preference === 'auto') preference = (AI_DIFFICULTY[aiDifficulty] ?? AI_DIFFICULTY[DEFAULT_AI_DIFFICULTY]).draft;
    return chooseClass({ preference, ...draftOptions(this.state, player), rng });
  }
}

/** What a player can still draft, and what they have. */
function draftOptions({ draft, units, settings }, player) {
  return {
    available: CLASS_KEYS.filter((k) => draft.availableClasses.has(k)),
    lineup: units.filter((u) => u.player === player).map((u) => u.class),
    lineupSize: settings.draftPicksPerPlayer,
  };
}

/** The class for an online player who ran out of time. Both games have to agree on it, so chance plays no part. */
export function standInPick(state) {
  return chooseClass({ preference: 'balanced', ...draftOptions(state, getCurrentDraftPlayer(state)) });
}

/**
 * The class to draft next. Every preference except 'random' decides which heroes fit, and
 * then goes by their win rates in the latest balancing run.
 * @param {object} opts
 * @param {string} opts.preference any AI_DRAFT_PREFERENCE_OPTIONS value but 'auto'
 * @param {string[]} opts.available
 * @param {string[]} opts.lineup classes this player already has
 * @param {number} opts.lineupSize
 * @param {{ next: () => number }} opts.rng
 * @returns {string|null}
 */
export function chooseClass({ preference, available, lineup, lineupSize, rng }) {
  if (!available.length) return null;
  const anyOf = (keys) => keys[Math.floor(rng.next() * keys.length)];
  if (preference === 'random') return anyOf(available);
  if (preference === 'strongest') return anyOf(byWinRate(available).slice(0, STRONGEST_POOL));
  if (preference === 'custom') return AI_DRAFT_CUSTOM_ORDER.find((k) => available.includes(k)) ?? available[0];
  if (DRAFT_STYLE_STATS[preference]) return byWinRate(bestSuited(available, DRAFT_STYLE_STATS[preference]))[0];
  return byWinRate(mostNeeded(available, lineup, lineupSize))[0];
}

/** The few heroes with the most of a style's stats. */
function bestSuited(available, [first, second]) {
  const stat = (k, key) => CLASSES[k][key] ?? 0;
  return [...available]
    .sort((a, b) => stat(b, first) - stat(a, first) || stat(b, second) - stat(a, second))
    .slice(0, STYLE_POOL);
}

/** The heroes whose role a balanced lineup lacks most. */
function mostNeeded(available, lineup, lineupSize) {
  const targets = getBalancedTargets(lineupSize);
  const lack = (k) => {
    const { role } = CLASSES[k];
    return Math.max(0, (targets[role] ?? 0) - lineup.filter((l) => CLASSES[l].role === role).length);
  };
  const most = Math.max(...available.map(lack));
  return available.filter((k) => lack(k) === most);
}
