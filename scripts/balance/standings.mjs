// Turns the recorded games into standings and per-hero, per-skill and per-pair numbers.

import { CLASSES } from '../../src/data/classes.js';
import { CLASS_DRAFT_ROLE, ROLE_LABELS } from '../../src/data/draft-config.js';
import { CLASS_SKILLS } from '../../src/data/skills.js';
import { measureStrength } from './strength.mjs';

/** Standard errors that cover 95% of what luck alone would do. */
const Z95 = 1.96;
/** With hundreds of pairs, some look special by luck, so a pair has to clear a higher bar. */
export const PAIR_Z = 3;

const sum = (list, of = (x) => x) => list.reduce((total, x) => total + of(x), 0);
const mean = (list) => sum(list) / list.length;
const ratio = (part, whole) => (whole ? part / whole : null);

const pointsOf = (winner, player) => (winner == null ? 0.5 : Number(winner === player));

/**
 * @param {string[]} roster
 * @param {{ armies: string[][], winner: 1|2|null, turns: number, rounds: number, timedOut: boolean, heroes: object }[]} games
 */
export function buildStandings(roster, games) {
  const entries = Object.fromEntries(roster.map((hero) => [hero, []]));
  for (const { winner, armies, heroes } of games) {
    const damage = [1, 2].map((p) => sum(armies[p - 1], (h) => damageOf(heroes[h])));
    for (const [hero, stats] of Object.entries(heroes)) {
      const points = pointsOf(winner, stats.player);
      entries[hero].push({ ...stats, points, share: ratio(damageOf(stats), damage[stats.player - 1]) ?? 0 });
    }
  }
  const strength = measureStrength(roster, games);
  const heroes = roster.map((hero) => heroRow(hero, entries[hero], strength)).sort((a, b) => b.strength - a.strength);
  heroes.forEach((row, i) => { row.rank = i + 1; });
  return {
    heroes,
    skills: heroes.flatMap(({ hero }) => skillRows(hero, entries[hero])),
    pairs: pairRows(roster, games, strength),
    fairness: fairness(roster, games),
  };
}

const damageOf = (stats) => stats.attackDamage + stats.skillDamage;

function heroRow(hero, entries, { gain, error }) {
  const total = (key) => sum(entries, (e) => e[key]);
  const perGame = (key) => total(key) / entries.length;
  const share = (test) => entries.filter(test).length / entries.length;
  const strength = 0.5 + gain[hero];
  const margin = Z95 * error[hero];
  const damage = sum(entries, damageOf);
  return {
    hero,
    name: CLASSES[hero].name,
    role: ROLE_LABELS[CLASS_DRAFT_ROLE[hero]]?.name ?? '',
    strength,
    margin,
    verdict: strength - margin > 0.5 ? 'Strong' : strength + margin < 0.5 ? 'Weak' : 'Even',
    winRate: perGame('points'),
    games: entries.length,
    wins: entries.filter((e) => e.points === 1).length,
    losses: entries.filter((e) => e.points === 0).length,
    draws: entries.filter((e) => e.points === 0.5).length,
    damage: damage / entries.length,
    damageShare: perGame('share'),
    damagePerTurn: ratio(damage, total('turns')),
    skillShare: ratio(total('skillDamage'), damage),
    hitRate: ratio(total('hits'), total('strikes')),
    kills: perGame('kills'),
    assists: perGame('assists'),
    healing: perGame('healing'),
    taken: perGame('taken'),
    dodgeRate: ratio(total('dodged'), total('strikesFaced')),
    deathRate: perGame('died'),
    roundsAlive: perGame('roundsAlive'),
    hpLeft: perGame('hpLeft'),
    activeTurns: ratio(total('actions'), total('turns')),
    tilesPerTurn: ratio(total('tiles'), total('turns')),
    level2: share((e) => e.level >= 2),
    level3: share((e) => e.level >= 3),
    mpSpent: perGame('mpSpent'),
    hpSpent: perGame('hpSpent'),
    gems: perGame('gems'),
  };
}

function skillRows(hero, entries) {
  return (CLASS_SKILLS[hero] ?? []).map((skill) => {
    const used = entries.map((e) => e.skills[skill.effectKey]).filter(Boolean);
    const total = (key) => sum(used, (s) => s[key]);
    const uses = total('uses');
    return {
      hero,
      name: CLASSES[hero].name,
      skill: skill.name,
      level: skill.level || 1,
      cost: skill.cost || 0,
      gamesUsed: used.length / entries.length,
      usesPerGame: uses / entries.length,
      damagePerUse: ratio(total('damage'), uses),
      healingPerUse: ratio(total('healing'), uses),
      missRate: ratio(total('misses'), uses),
      kills: total('kills'),
      killsPerUse: ratio(total('kills'), uses),
    };
  });
}

/** Every two heroes, seen from the first: results together, results against, and who killed whom. */
function pairRows(roster, games, { surprises, luck }) {
  /** `expected`: what both armies' strength promised; `surprise`: standard errors away from that. */
  const describe = (label, entries) => {
    const rate = entries.length ? mean(entries.map((e) => e.points)) : null;
    const extra = sum(entries, (e) => e.extra);
    return {
      [`${label}Games`]: entries.length,
      [`${label}WinRate`]: rate,
      [`${label}Expected`]: entries.length ? rate - extra / entries.length : null,
      [`${label}Surprise`]: entries.length ? extra / (luck * Math.sqrt(entries.length)) : null,
    };
  };
  return roster.flatMap((hero) => roster.filter((other) => other !== hero).map((other) => {
    const together = [], against = [];
    games.forEach(({ winner, heroes }, i) => {
      const a = heroes[hero], b = heroes[other];
      if (!a || !b) return;
      const entry = { points: pointsOf(winner, a.player), extra: a.player === 1 ? surprises[i] : -surprises[i], kills: a.victims[other] || 0 };
      (a.player === b.player ? together : against).push(entry);
    });
    const kills = sum(against, (e) => e.kills);
    return { hero, other, ...describe('together', together), ...describe('against', against), kills, killRate: ratio(kills, against.length) };
  }));
}

/** What the matchmaking promises, measured on the games that were really played. */
function fairness(roster, games) {
  const spread = (list) => [Math.min(...list), Math.max(...list)];
  const withHero = (hero, test = () => true) => games.filter(({ armies }) => armies.some((army, side) => army.includes(hero) && test(army, side)));
  const duos = roster.flatMap((a, i) => roster.slice(i + 1).map((b) => [a, b]));
  const allied = duos.map(([a, b]) => withHero(a, (army) => army.includes(b)).length);
  const opposed = duos.map(([a, b], i) => withHero(a).filter(({ heroes }) => heroes[b]).length - allied[i]);
  const wins = (player) => games.filter((g) => g.winner === player).length;
  return {
    games: games.length,
    lineUps: new Set(games.map(({ armies }) => armies.map((a) => [...a].sort().join()).sort().join('|'))).size,
    wins: { 1: wins(1), 2: wins(2), draws: wins(null) },
    timedOut: games.filter((g) => g.timedOut).length,
    turns: mean(games.map((g) => g.turns)),
    rounds: mean(games.map((g) => g.rounds)),
    gamesPerHero: spread(roster.map((h) => withHero(h).length)),
    gamesAsPlayer1: spread(roster.map((h) => withHero(h, (_, side) => side === 0).length)),
    gamesAsPlayer2: spread(roster.map((h) => withHero(h, (_, side) => side === 1).length)),
    allied: spread(allied),
    opposed: spread(opposed),
    slot: spread(roster.map((h) => mean(withHero(h).map(({ armies }) => armies.find((a) => a.includes(h)).indexOf(h) + 1)))),
  };
}
