import { describe, it, expect } from 'vitest';
import { chooseClass } from '../src/ai/draft-ai.js';
import { AI_DRAFT_CUSTOM_ORDER, byWinRate, CLASS_DRAFT_ROLE } from '../src/data/draft-config.js';
import { CLASS_KEYS, CLASSES } from '../src/data/classes.js';

const pick = (preference, over = {}) => chooseClass({
  preference, available: CLASS_KEYS, lineup: [], lineupSize: 7, rng: { next: () => 0 }, ...over,
});

// The win rates change with every balancing run, so these compare against the ranking itself.
describe('chooseClass', () => {
  it('strongest and custom follow the win rate ranking', () => {
    expect(pick('strongest')).toBe(byWinRate(CLASS_KEYS)[0]);
    expect(pick('custom')).toBe(AI_DRAFT_CUSTOM_ORDER[0]);
    expect(AI_DRAFT_CUSTOM_ORDER).toEqual(byWinRate(CLASS_KEYS));
  });

  it('a style takes the strongest of the heroes that suit it best', () => {
    const toughest = [...CLASS_KEYS].sort((a, b) => CLASSES[b].hp - CLASSES[a].hp).slice(0, 3);
    expect(pick('tanky')).toBe(byWinRate(toughest)[0]);
  });

  it('balanced fills a missing role with its strongest hero', () => {
    const lineup = ['knight', 'berserker', 'samurai', 'lancer', 'paladin', 'hunter'];
    const casters = byWinRate(CLASS_KEYS.filter((k) => CLASS_DRAFT_ROLE[k] === 'caster'));
    expect(pick('balanced', { lineup, available: CLASS_KEYS.filter((k) => !lineup.includes(k)) })).toBe(casters[0]);
  });

  it('has nothing to pick from an empty pool', () => {
    expect(pick('balanced', { available: [] })).toBe(null);
  });
});
