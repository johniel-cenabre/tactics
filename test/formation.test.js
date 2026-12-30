import { describe, it, expect } from 'vitest';
import { GameState } from '../src/sim/state.js';
import { flatWorld } from './helpers.js';
import { holdFormation, strayingOf } from '../src/ai/formation.js';

function unit(over = {}) {
  return {
    id: 1, player: 1, x: 0, y: 0, hp: 30, maxHp: 30, mp: 0, maxMp: 10,
    str: 12, agi: 8, vit: 10, dex: 15, luk: 4, int: 6, range: 1, level: 1, class: 'knight', ...over,
  };
}

function playingState(units) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld(20, 20);
  state.phase = 'playing';
  state.units = units;
  state.rebuildIndexes();
  return state;
}

const enemy = unit({ id: 9, player: 2, x: 10, y: 18 });
const knights = [unit({ id: 2, x: 9, y: 8 }), unit({ id: 3, x: 10, y: 8 }), unit({ id: 4, x: 11, y: 8 })];

describe('formation', () => {
  it('keeps casters and ranged heroes near the army and behind its front line', () => {
    const straying = strayingOf(unit({ class: 'mage' }), knights, [enemy]);
    expect(straying({ gx: 10, gy: 7 })).toBe(0);
    expect(straying({ gx: 10, gy: 10 })).toBe(3); // level with the front line would be 1
    expect(straying({ gx: 10, gy: 0 })).toBeGreaterThan(0); // too far back
  });

  it('leaves the front line alone', () => {
    expect(strayingOf(unit(), knights, [enemy])({ gx: 10, gy: 15 })).toBe(0);
  });

  it('turns a move past the front line into one behind it', () => {
    const mage = unit({ class: 'mage', x: 10, y: 5 });
    const state = playingState([mage, ...knights, enemy]);
    const straying = strayingOf(mage, knights, [enemy]);
    expect(straying({ gx: 10, gy: 9 })).toBe(2);
    const move = holdFormation(state, mage, { type: 'move', unitId: 1, toGx: 10, toGy: 9 });
    expect(move.type).toBe('move');
    expect(straying({ gx: move.toGx, gy: move.toGy })).toBe(0);
  });

  it('does not touch other intents or the last rush to the center', () => {
    const mage = unit({ class: 'mage', x: 10, y: 5 });
    const state = playingState([mage, ...knights, enemy]);
    const attack = { type: 'attack', unitId: 1, targetId: 9 };
    expect(holdFormation(state, mage, attack)).toBe(attack);
    state.turnCount = state.settings.maxTurns - 10;
    const move = { type: 'move', unitId: 1, toGx: 10, toGy: 9 };
    expect(holdFormation(state, mage, move)).toBe(move);
  });
});
