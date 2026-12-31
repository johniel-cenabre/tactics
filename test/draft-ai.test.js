import { describe, it, expect } from 'vitest';
import { chooseClass } from '../src/ai/draft-ai.js';
import { AI_DRAFT_CUSTOM_ORDER, byWinRate, DRAFT_STYLE_STATS } from '../src/data/draft-config.js';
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

  it('a style goes by its stats, and by win rate between equals', () => {
    const most = (keys, stat) => keys.filter((k) => CLASSES[k][stat] === Math.max(...keys.map((other) => CLASSES[other][stat])));
    for (const [style, [first, second]] of Object.entries(DRAFT_STYLE_STATS)) {
      for (let available = CLASS_KEYS; available.length;) { // a whole draft, so equals come up too
        const [best] = byWinRate(most(most(available, first), second));
        expect(pick(style, { available })).toBe(best);
        available = available.filter((k) => k !== best);
      }
    }
  });

  it('balanced fills a missing role with its strongest hero', () => {
    const lineup = ['knight', 'berserker', 'samurai', 'lancer', 'paladin', 'hunter'];
    const casters = byWinRate(CLASS_KEYS.filter((k) => CLASSES[k].role === 'caster'));
    expect(pick('balanced', { lineup, available: CLASS_KEYS.filter((k) => !lineup.includes(k)) })).toBe(casters[0]);
  });

  it('has nothing to pick from an empty pool', () => {
    expect(pick('balanced', { available: [] })).toBe(null);
  });
});
