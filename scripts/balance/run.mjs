// Plays a series of CPU vs CPU games and reports how every hero does, for balancing.
//
//   npm run balance                      300 games, 12 vs 12, Hard CPU
//   npm run balance 1000                 more games, smaller margins
//   npm run balance 1000 -- --turns 400  other settings: --army, --turns, --difficulty, --seed, --out
//
// Without --turns it uses the game's own turn limit for that army size. The results also
// become the ranking behind every CPU draft preference, unless --out sends them elsewhere.
//
// The same settings always replay the same games, so run it before and after a change
// to see what that change did. Heroes and skills come from src/data, so new ones join
// by themselves. Writes reports/balance/ and src/data/class-win-rates.js.

import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Worker } from 'node:worker_threads';
import { MAX_UNITS_PER_ARMY, turnLimit } from '../../src/config.js';
import { Rng } from '../../src/core/rng.js';
import { CLASS_KEYS } from '../../src/data/classes.js';
import { makeMatchups } from './matchmaking.mjs';
import { csv, html, table } from './report.mjs';
import { buildStandings } from './standings.mjs';

const DEFAULT_GAMES = 300;

const { values: args, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    army: { type: 'string', default: String(MAX_UNITS_PER_ARMY) },
    turns: { type: 'string' },
    difficulty: { type: 'string', default: 'hard' },
    seed: { type: 'string', default: '1' },
    out: { type: 'string' },
  },
});
const count = Number(positionals[0] ?? DEFAULT_GAMES);
// With fewer games than this, a hero cannot be told apart from the company it kept.
const fewest = CLASS_KEYS.length * 2;
if (!Number.isInteger(count) || count < fewest) {
  console.error(`Give a whole number of games, ${fewest} or more: npm run balance 500`);
  process.exit(1);
}
const out = args.out ?? fileURLToPath(new URL('../../reports/balance/', import.meta.url));
const armySize = Number(args.army);
const settings = { maxTurns: Number(args.turns ?? turnLimit(armySize)) };

function schedule() {
  const rng = new Rng(Number(args.seed));
  return makeMatchups(CLASS_KEYS, armySize, count, rng)
    .map((armies) => ({ armies, seed: rng.int(1, 2 ** 31), difficulty: args.difficulty, settings }));
}

/** The ranking behind every draft preference of the CPU (see byWinRate in draft-config.js). */
function saveForDraft(heroes) {
  writeFileSync(new URL('../../src/data/class-win-rates.js', import.meta.url), `// Written by npm run balance: ${count} games of ${armySize} vs ${armySize}. Do not edit by hand.

/** How often an otherwise average army wins with each hero in it, strongest first. */
export const CLASS_WIN_RATES = {
${heroes.map((r) => `  ${r.hero}: ${r.strength.toFixed(3)},`).join('\n')}
};
`);
}

/** Results come back in schedule order however many cores share the work. */
function playAll(games) {
  const results = [];
  let next = 0, done = 0;
  return new Promise((resolve, reject) => {
    for (let i = 0; i < Math.min(availableParallelism(), games.length); i++) {
      const worker = new Worker(new URL('./worker.mjs', import.meta.url));
      const deal = () => {
        if (next < games.length) worker.postMessage({ index: next, game: games[next++] });
        else worker.terminate();
      };
      worker.on('error', reject);
      worker.on('message', ({ index, result }) => {
        results[index] = { ...games[index], ...result };
        done++;
        if (process.stderr.isTTY) process.stderr.write(`\r${done} of ${games.length} games played`);
        if (done === games.length) resolve(results);
        deal();
      });
      deal();
    }
  });
}

console.log(`${count} games of ${armySize} vs ${armySize}, ${args.difficulty} CPU, at most ${settings.maxTurns} unit turns each`);
const games = await playAll(schedule());
const standings = buildStandings(CLASS_KEYS, games);
const setup = { armySize, maxTurns: settings.maxTurns, difficulty: args.difficulty, seed: Number(args.seed) };

mkdirSync(out, { recursive: true });
const save = (name, text) => writeFileSync(join(out, name), text);
save('report.html', html(standings, setup));
save('heroes.csv', csv(standings.heroes));
save('skills.csv', csv(standings.skills));
save('pairs.csv', csv(standings.pairs));
save('games.csv', csv(games.map(({ armies, seed, winner, turns, rounds, timedOut }, i) => ({
  game: i + 1, seed, winner: winner ?? 'draw', turns, rounds, timedOut,
  player1: armies[0].join(' '), player2: armies[1].join(' '),
}))));

if (!args.out) saveForDraft(standings.heroes);

console.log(`\n${table(standings.heroes)}\n\nFull report: ${join(out, 'report.html')}`);
