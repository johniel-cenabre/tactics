// How the standings are shown: a table for the terminal, CSV for spreadsheets, and a
// self-contained web page.

import { PAIR_Z } from './standings.mjs';

const none = '–';
const pct = (v) => (v == null ? none : `${(v * 100).toFixed(0)}%`);
const pct1 = (v) => (v == null ? none : `${(v * 100).toFixed(1)}%`);
const dec = (digits) => (v) => (v == null ? none : v.toFixed(digits));
const range = ([low, high], digits = 0) => (low === high ? low.toFixed(digits) : `${low.toFixed(digits)} to ${high.toFixed(digits)}`);

/** [key, heading, explanation, format] */
const HERO_STATS = [
  ['damage', 'Damage', 'HP taken from enemies per game, poison and mirrored damage included', dec(1)],
  ['damageShare', 'Share of army', "Part of its army's damage; an even split would be 1 / army size", pct1],
  ['damagePerTurn', 'Damage per turn', 'Damage divided by the turns it got to play', dec(2)],
  ['skillShare', 'From skills', 'Part of its damage that came from skills', pct],
  ['hitRate', 'Hit rate', 'Basic attacks that landed', pct],
  ['kills', 'Kills', 'Per game', dec(2)],
  ['assists', 'Assists', 'Enemies it hurt that someone else finished, per game', dec(2)],
  ['healing', 'Healing', 'HP restored to itself and allies per game', dec(1)],
  ['taken', 'Damage taken', 'Per game', dec(1)],
  ['dodgeRate', 'Dodge rate', 'Basic attacks against it that missed', pct],
  ['deathRate', 'Died', 'Part of its games in which it fell', pct],
  ['roundsAlive', 'Rounds alive', 'Rounds played before falling or the end of the game', dec(1)],
  ['activeTurns', 'Active turns', 'Turns in which it attacked or used a skill', pct],
  ['tilesPerTurn', 'Tiles per turn', 'Distance walked', dec(1)],
  ['level2', 'Reached level 2', 'Part of its games', pct],
  ['level3', 'Reached level 3', 'Part of its games', pct],
  ['mpSpent', 'MP spent', 'Per game', dec(1)],
];

const SKILL_STATS = [
  ['level', 'Unlocks at', 'Hero level', (v) => `level ${v}`],
  ['cost', 'MP', 'Cost per use', String],
  ['gamesUsed', 'Used in', "Part of the hero's games with at least one use", pct],
  ['usesPerGame', 'Uses per game', 'Average', dec(2)],
  ['damagePerUse', 'Damage per use', 'Poison, mirrored and raised-unit damage included', (v) => dec(1)(v || null)],
  ['healingPerUse', 'Healing per use', 'HP restored', (v) => dec(1)(v || null)],
  ['missRate', 'Missed', 'Uses that did not land', pct],
  ['killsPerUse', 'Kills per use', 'Part of its uses that finished an enemy', (v) => pct1(v || null)],
];

export function table(heroes) {
  const columns = [
    ['#', (r) => r.rank], ['Hero', (r) => r.name], ['Strength', (r) => pct1(r.strength)], ['+/-', (r) => pct1(r.margin)], ['', (r) => (r.verdict === 'Even' ? '' : r.verdict)],
    ['Dmg', (r) => dec(1)(r.damage)], ['Kills', (r) => dec(2)(r.kills)], ['Assists', (r) => dec(2)(r.assists)], ['Healing', (r) => dec(1)(r.healing)],
    ['Taken', (r) => dec(1)(r.taken)], ['Died', (r) => pct(r.deathRate)], ['Lv 3', (r) => pct(r.level3)],
  ];
  const rows = [columns.map(([heading]) => heading), ...heroes.map((r) => columns.map(([, cell]) => String(cell(r))))];
  const widths = columns.map((_, i) => Math.max(...rows.map((row) => row[i].length)));
  return rows.map((row) => row.map((cell, i) => (i === 1 || i === 4 ? cell.padEnd(widths[i]) : cell.padStart(widths[i]))).join('  ')).join('\n');
}

export function csv(rows) {
  const keys = Object.keys(rows[0]);
  const cell = (v) => (typeof v === 'number' && !Number.isInteger(v) ? v.toFixed(4) : String(v ?? ''));
  return [keys, ...rows.map((row) => keys.map((k) => cell(row[k])))].map((line) => line.join(',')).join('\n') + '\n';
}

export function html({ heroes, skills, pairs, fairness }, { armySize, maxTurns, difficulty, seed }) {
  const typicalMargin = heroes.reduce((sum, r) => sum + r.margin, 0) / heroes.length;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hero balance report</title>
<style>${CSS}</style>
</head>
<body>
<h1>Hero balance report</h1>
<p>${fairness.games} games of ${armySize} vs ${armySize}, ${difficulty} CPU on both sides, at most ${maxTurns} unit turns per game (seed ${seed}). Select a column heading to sort.</p>

<h2>Standings</h2>
<p>Strength is how often an otherwise average army wins with this hero in it: the win rate, corrected for its teammates, its enemies and its side of the map. The line shows how far luck could have moved it, here about ${pct1(typicalMargin)} either way. Only heroes whose whole line is on one side of 50% are called strong or weak.</p>
${standingsTable(heroes)}

<h2>What each hero does in a game</h2>
<p>Blue is above the roster average, red is below it, and a deeper color is further away. High is not always good: look at damage taken or deaths.</p>
${heroTable(heroes)}

<h2>Skills</h2>
<p>A skill that is rarely used is either too expensive, unlocked too late, or not worth it to the CPU.</p>
${skillTable(skills)}

<h2>Who kills whom</h2>
<p>How often the hero on the left killed the hero above, out of the games they were enemies.</p>
${killTable(heroes, pairs)}

<h2>Pairs that stand out</h2>
${pairList(heroes, pairs)}

<h2>Is the comparison fair?</h2>
${fairnessList(fairness)}
<script>${SORT}</script>
</body>
</html>
`;
}

const heading = (label, hint = '', kind = '') => `<th scope="col" title="${hint}" class="${kind}"><button type="button">${label}</button></th>`;
const textHeading = (label) => heading(label, '', 'text');
const cell = (value, text, attributes = '') => `<td data-v="${value ?? ''}" ${attributes}>${text}</td>`;
const grid = (head, rows, name = '') => `<div class="scroll"><table class="${name}"><thead><tr>${head.join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.join('')}</tr>`).join('\n')}</tbody></table></div>`;
const nameCell = (name) => `<th scope="row" data-v="${name}">${name}</th>`;

function standingsTable(heroes) {
  // The same distance either side of 50%, rounded out to the next 5%.
  const reach = Math.ceil(Math.max(...heroes.map((r) => Math.abs(r.strength - 0.5) + r.margin)) * 20) / 20;
  const x = (rate) => `${(((rate - 0.5 + reach) / (2 * reach)) * 100).toFixed(2)}%`;
  const plot = (r) => `<div class="plot ${r.verdict.toLowerCase()}" title="${r.name}: ${pct1(r.strength)}, between ${pct1(r.strength - r.margin)} and ${pct1(r.strength + r.margin)}">
<i class="mid"></i><i class="line" style="left:${x(r.strength - r.margin)};right:calc(100% - ${x(r.strength + r.margin)})"></i><i class="dot" style="left:${x(r.strength)}"></i></div>`;
  const scale = `<div class="scale"><span>${pct(0.5 - reach)}</span><span>50%</span><span>${pct(0.5 + reach)}</span></div>`;
  return grid(
    [heading('#'), textHeading('Hero'), textHeading('Role'), `<th scope="col">${scale}</th>`, heading('Strength'), heading('Margin', 'What luck alone could account for, 95% of the time'), textHeading('Verdict'), heading('Won'), heading('Lost'), heading('Drawn'), heading('Win rate', 'Before the correction')],
    heroes.map((r) => [
      cell(r.rank, r.rank), nameCell(r.name), cell(r.role, r.role || none, 'class="text"'), `<td>${plot(r)}</td>`,
      cell(r.strength, pct1(r.strength)), cell(r.margin, `±${pct1(r.margin)}`), cell(r.verdict, r.verdict, 'class="text"'),
      cell(r.wins, r.wins), cell(r.losses, r.losses), cell(r.draws, r.draws), cell(r.winRate, pct1(r.winRate)),
    ]),
    'standings',
  );
}

function heroTable(heroes) {
  const tints = Object.fromEntries(HERO_STATS.map(([key]) => [key, tint(heroes.map((r) => r[key]))]));
  return grid(
    [textHeading('Hero'), ...HERO_STATS.map(([, label, hint]) => heading(label, hint))],
    heroes.map((r) => [nameCell(r.name), ...HERO_STATS.map(([key, , , format]) => cell(r[key], format(r[key]), tints[key](r[key])))]),
  );
}

/** Colors a value by its distance from the average of its column. */
function tint(values) {
  const known = values.filter((v) => v != null);
  const mean = known.reduce((a, b) => a + b, 0) / known.length;
  const spread = Math.sqrt(known.reduce((a, v) => a + (v - mean) ** 2, 0) / known.length);
  return (v) => {
    if (v == null || !spread) return '';
    const distance = (v - mean) / spread;
    return `style="--tint:${Math.round(Math.min(1, Math.abs(distance) / 2.5) * 55)}%" class="${distance > 0 ? 'above' : 'below'}"`;
  };
}

function skillTable(skills) {
  return grid(
    [textHeading('Hero'), textHeading('Skill'), ...SKILL_STATS.map(([, label, hint]) => heading(label, hint))],
    skills.map((s) => [nameCell(s.name), cell(s.skill, s.skill, 'class="text"'), ...SKILL_STATS.map(([key, , , format]) => (
      key === 'gamesUsed'
        ? cell(s[key], `<span class="meter"><i style="width:${pct1(s[key])}"></i></span><span class="figure">${format(s[key])}</span>`)
        : cell(s[key], format(s[key]))))]),
  );
}

function killTable(heroes, pairs) {
  const byPair = new Map(pairs.map((p) => [`${p.hero} ${p.other}`, p]));
  const most = Math.max(...pairs.map((p) => p.killRate ?? 0));
  return grid(
    ['<th></th>', ...heroes.map((r) => `<th scope="col"><span>${r.name}</span></th>`)],
    heroes.map((killer) => [nameCell(killer.name), ...heroes.map((victim) => {
      const pair = byPair.get(`${killer.hero} ${victim.hero}`);
      if (!pair) return '<td></td>';
      const text = `${killer.name} killed ${victim.name} ${pair.kills} times in ${pair.againstGames} games`;
      return `<td title="${text}" class="above" style="--tint:${Math.round(((pair.killRate ?? 0) / most) * 70)}%">${pair.kills ? pct(pair.killRate) : ''}</td>`;
    })]),
    'kills',
  );
}

function pairList(heroes, pairs) {
  const name = Object.fromEntries(heroes.map((r) => [r.hero, r.name]));
  const standOut = (kind) => pairs
    .filter((p) => Math.abs(p[`${kind}Surprise`]) >= PAIR_Z && (kind === 'together' ? p.hero < p.other : p[`${kind}Surprise`] > 0))
    .sort((a, b) => Math.abs(b[`${kind}Surprise`]) - Math.abs(a[`${kind}Surprise`]));
  const line = (p, kind, joiner) => `<li><b>${name[p.hero]} ${joiner} ${name[p.other]}</b>: won ${pct(p[`${kind}WinRate`])} of ${p[`${kind}Games`]} games, ${pct(p[`${kind}Expected`])} expected from the armies they were in</li>`;
  const list = (kind, joiner, title) => {
    const found = standOut(kind);
    return `<h3>${title}</h3>${found.length ? `<ul>${found.map((p) => line(p, kind, joiner)).join('')}</ul>` : '<p>None in this run.</p>'}`;
  };
  return `<p>Pairs whose results are too far from what the strength of their armies promised to be easily put down to luck. All pairs are in pairs.csv.</p>
${list('together', 'with', 'Together')}${list('against', 'against', 'Against each other')}`;
}

function fairnessList(f) {
  const rows = [
    ['Line-ups', `${f.lineUps} different ones in ${f.games} games, each on its own map`],
    ['Games per hero', `${range(f.gamesPerHero)} (${range(f.gamesAsPlayer1)} as player 1, ${range(f.gamesAsPlayer2)} as player 2)`],
    ['Games any two heroes were allies', range(f.allied)],
    ['Games any two heroes were enemies', range(f.opposed)],
    ['Average place in the placement order', range(f.slot, 1)],
    ['Won by player 1 / player 2 / drawn', `${f.wins[1]} / ${f.wins[2]} / ${f.wins.draws}`],
    ['Ended by the turn limit', `${pct(f.timedOut / f.games)} of games; the rest ended with an army wiped out`],
    ['Average length', `${f.turns.toFixed(0)} unit turns, ${f.rounds.toFixed(1)} rounds`],
  ];
  return `<div class="scroll"><table class="facts"><tbody>${rows.map(([label, text]) => `<tr><th scope="row">${label}</th><td class="text">${text}</td></tr>`).join('')}</tbody></table></div>`;
}

const CSS = `
:root { color-scheme: light dark; --page: #fff; --ink: #191919; --muted: #666; --grid: #e7e7e7; --axis: #c2c2c2; --above: #257de0; --below: #ec4647; }
@media (prefers-color-scheme: dark) { :root { --page: #191919; --ink: #efefef; --muted: #9c9c9c; --grid: #303030; --axis: #5a5a5a; --above: #338ced; --below: #eb6263; } }
body { margin: 0 auto; max-width: 1200px; padding: 32px 20px 64px; background: var(--page); color: var(--ink); font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
h1 { font-size: 28px; margin: 0 0 8px; } h2 { font-size: 20px; margin: 48px 0 4px; } h3 { font-size: 15px; margin: 16px 0 4px; }
p { margin: 0 0 12px; max-width: 75ch; color: var(--muted); }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
th, td { padding: 5px 9px; text-align: right; border-bottom: 1px solid var(--grid); white-space: nowrap; }
thead th { vertical-align: bottom; color: var(--muted); font-weight: 500; }
tbody th { position: sticky; left: 0; background: var(--page); text-align: left; font-weight: 600; }
.text { text-align: left; }
th button { all: unset; cursor: pointer; white-space: normal; } th button:hover { color: var(--ink); } th button:focus-visible { outline: 2px solid var(--above); outline-offset: 2px; }
th[aria-sort=ascending] button::after { content: " ↑"; } th[aria-sort=descending] button::after { content: " ↓"; }
.above { background: color-mix(in srgb, var(--above) var(--tint), transparent); } .below { background: color-mix(in srgb, var(--below) var(--tint), transparent); }
.plot { position: relative; width: 320px; height: 16px; } .plot i { position: absolute; }
.plot .mid { left: 50%; top: -6px; bottom: -6px; border-left: 1px solid var(--axis); }
.plot .line { top: 7px; height: 2px; background: var(--mark); } .plot .dot { top: 3px; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: var(--mark); }
.even { --mark: var(--muted); } .strong { --mark: var(--above); } .weak { --mark: var(--below); }
.scale { display: flex; justify-content: space-between; width: 320px; }
.meter { display: inline-block; width: 60px; height: 6px; margin-right: 8px; border-radius: 3px; background: var(--grid); vertical-align: middle; } .meter i { display: block; height: 100%; border-radius: 3px; background: var(--above); }
.figure { display: inline-block; min-width: 36px; }
.kills td, .kills th { padding: 4px 5px; border: 0; font-size: 12px; } .kills td { min-width: 26px; text-align: center; } .kills thead span { writing-mode: vertical-rl; transform: rotate(180deg); }
.facts th { font-weight: 500; }
ul { margin: 0; padding-left: 20px; }
`;

const SORT = `
for (const th of document.querySelectorAll('thead th:has(button)')) th.firstChild.onclick = () => {
  const column = [...th.parentNode.children].indexOf(th), body = th.closest('table').tBodies[0];
  const down = th.ariaSort ? th.ariaSort === 'ascending' : isFinite(body.rows[0].cells[column].dataset.v);
  for (const other of th.parentNode.children) other.ariaSort = null;
  th.ariaSort = down ? 'descending' : 'ascending';
  const value = (row) => row.cells[column].dataset.v;
  const order = (a, b) => (value(a) === '') - (value(b) === '') || (down ? -1 : 1) * (isFinite(value(a)) && isFinite(value(b)) ? value(a) - value(b) : value(a).localeCompare(value(b)));
  body.append(...[...body.rows].sort(order));
};
`;
