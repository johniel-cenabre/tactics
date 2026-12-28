// Plays one CPU vs CPU match without the renderer. Shared by the simulation scripts.

import { decideIntent } from '../../src/ai/planner.js';
import { endTurnWithFacing, pickSpreadPlacementTile } from '../../src/ai/helpers.js';
import { createSettings } from '../../src/config.js';
import { EventBus } from '../../src/core/events.js';
import { GameController } from '../../src/sim/commands.js';
import { GameState } from '../../src/sim/state.js';
import { createUnit } from '../../src/sim/unit.js';
import { createWorld, getBaseTiles, sortTilesByDistanceToCenter } from '../../src/world/worldgen.js';

/** Attack damage lands from the animation callback, so stand in for the renderer. */
const instantStrikes = { animateAttack: async (_u, _t, strikes, onStrike) => strikes.forEach((_, i) => onStrike(i)) };

/**
 * @param {object} opts
 * @param {[string[], string[]]} opts.armies class keys of player 1 and player 2, in placement order
 * @param {number} opts.seed the map, hit rolls and gems
 * @param {'easy'|'normal'|'hard'} [opts.difficulty]
 * @param {object} [opts.settings] overrides for the default match settings
 * @param {(match: { state: GameState, bus: EventBus }) => void} [opts.onReady] both armies stand, nobody has moved
 * @returns {Promise<{ winner: 1|2|null, state: GameState }>}
 */
export async function playMatch({ armies, seed, difficulty = 'hard', settings, onReady }) {
  const state = new GameState({ seed });
  const bus = new EventBus();
  const controller = new GameController(state, bus);
  controller.setAnimator(instantStrikes);
  state.gameMode = 'cvcpu';
  state.aiDifficulty = difficulty;
  state.settings = createSettings({ draftPicksPerPlayer: armies[0].length, ...settings });
  const { gridW: w, gridH: h, centerPlazaRadius } = state.settings;
  state.world = createWorld({ w, h, centerPlazaRadius, seed });

  for (let i = 0; i < armies[0].length; i++) {
    for (const player of [1, 2]) placeUnit(state, player, armies[player - 1][i]);
  }
  onReady?.({ state, bus });

  let winner = null;
  bus.on('gameOver', (e) => { winner = e.winner; });
  controller.startPlaying();
  while (state.phase === 'playing') {
    const unit = state.getActiveUnit();
    const done = state.hasMoved && state.hasAttacked;
    await controller.dispatch(!unit || unit.hp <= 0 ? { type: 'endTurn' }
      : done ? endTurnWithFacing(state, unit) : decideIntent(state, unit));
  }
  return { winner, state };
}

function placeUnit(state, player, classKey) {
  const taken = new Set(state.units.map((u) => state.tileKey(u.x, u.y)));
  const tiles = sortTilesByDistanceToCenter(state.world, getBaseTiles(state.world, player, taken));
  const { gx: x, gy: y } = pickSpreadPlacementTile(state, player, tiles);
  state.addUnit(createUnit({ id: state.ids.next(), player, classKey, x, y }));
}
