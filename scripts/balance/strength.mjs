// Separates what a hero adds to its army from what its teammates, its enemies and the
// side of the map added. A least-squares fit over all games: every hero is worth some
// win chance to whichever army it is in, and starting as player 1 is worth some too.

/**
 * @param {string[]} heroes
 * @param {{ armies: string[][], winner: 1|2|null }[]} games
 * @returns {{ gain: Record<string, number>, error: Record<string, number>, surprises: number[], luck: number }}
 *   `gain`: win chance added compared to the average hero, `error` its standard error;
 *   `surprises`: per game, how much better player 1 did than its army promised, and `luck` their usual size
 */
export function measureStrength(heroes, games) {
  const side = heroes.length;
  const rows = games.map(({ armies }) => {
    const row = new Array(side + 1).fill(0);
    armies[0].forEach((h) => { row[heroes.indexOf(h)] = 1; });
    armies[1].forEach((h) => { row[heroes.indexOf(h)] = -1; });
    row[side] = 1;
    return row;
  });
  const results = games.map(({ winner }) => (winner == null ? 0 : winner === 1 ? 0.5 : -0.5));

  // Only differences between heroes show in results, so pin their average to zero.
  const products = rows[0].map((_, i) => rows[0].map((_, j) => dot(rows, (r) => r[i] * r[j]) + (i < side && j < side ? 1 : 0)));
  const inverse = invert(products);
  const totals = rows[0].map((_, i) => dot(rows, (r, n) => r[i] * results[n]));
  const worth = inverse.map((line) => dot(line, (v, i) => v * totals[i]));

  const surprises = rows.map((r, n) => results[n] - dot(r, (v, i) => v * worth[i]));
  const luck = Math.sqrt(dot(surprises, (s) => s * s) / (games.length - heroes.length));
  const perHero = (of) => Object.fromEntries(heroes.map((h, i) => [h, of(i)]));
  return {
    gain: perHero((i) => worth[i]),
    error: perHero((i) => luck * Math.sqrt(inverse[i][i] - 1 / side ** 2)),
    surprises,
    luck,
  };
}

const dot = (list, term) => list.reduce((sum, x, i) => sum + term(x, i), 0);

/** Gauss-Jordan elimination with row swaps. */
function invert(matrix) {
  const n = matrix.length;
  const m = matrix.map((row, i) => [...row, ...row.map((_, j) => Number(i === j))]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const scale = m[col][col];
    m[col] = m[col].map((v) => v / scale);
    for (let r = 0; r < n; r++) {
      const factor = m[r][col];
      if (r !== col && factor) m[r] = m[r].map((v, j) => v - factor * m[col][j]);
    }
  }
  return m.map((row) => row.slice(n));
}
