// Decides who fights whom, so that a hero's results say something about the hero and
// not about the company it kept. Works for any roster that can fill two armies.

/**
 * @param {string[]} heroes the whole roster
 * @param {number} armySize
 * @param {number} count
 * @param {import('../../src/core/rng.js').Rng} rng
 * @returns {[string[], string[]][]} per game the armies of player 1 and player 2, each in placement order
 */
export function makeMatchups(heroes, armySize, count, rng) {
  const seats = armySize * 2;
  if (heroes.length < seats) throw new Error(`${seats} heroes are needed for ${armySize} vs ${armySize}, the roster has ${heroes.length}`);

  const played = tally(heroes, () => 0);
  const slots = tally(heroes, () => 0);
  const sides = tally(heroes, () => 0); // above zero: player 1 more often than player 2
  // Above zero: this pair has been allied more often than its fair share.
  const allied = tally(heroes, () => tally(heroes, () => 0));

  return Array.from({ length: count }, () => {
    // Whoever has played least plays now, so everyone sits out equally often.
    const lineUp = rng.shuffle([...heroes]).sort((a, b) => played[a] - played[b]).slice(0, seats);
    const armies = splitFairly(rng.shuffle(lineUp), armySize, allied);
    const lean = (army) => army.reduce((sum, hero) => sum + sides[hero], 0);
    if (lean(armies[0]) > lean(armies[1])) armies.reverse();

    for (const [side, army] of armies.entries()) {
      // The first unit placed stands closest to the center, so take turns at that too.
      army.sort((a, b) => slots[b] / (played[b] || 1) - slots[a] / (played[a] || 1));
      army.forEach((hero, slot) => {
        for (const other of army) allied[hero][other] += armySize;
        for (const other of armies[1 - side]) allied[hero][other] -= armySize - 1;
        slots[hero] += slot;
        sides[hero] += side ? -1 : 1;
      });
    }
    for (const hero of lineUp) played[hero]++;
    return armies;
  });
}

/** Swap heroes between the armies for as long as that separates pairs that were allied too often. */
function splitFairly(lineUp, armySize, allied) {
  const armies = [lineUp.slice(0, armySize), lineUp.slice(armySize)];
  const pull = (hero, army, except) => army.reduce((sum, o) => (o === hero || o === except ? sum : sum + allied[hero][o]), 0);
  for (;;) {
    let best = { gain: 0 };
    armies[0].forEach((a, i) => armies[1].forEach((b, j) => {
      const gain = pull(a, armies[0]) - pull(a, armies[1], b) + pull(b, armies[1]) - pull(b, armies[0], a);
      if (gain > best.gain) best = { gain, i, j };
    }));
    if (!best.gain) return armies;
    [armies[0][best.i], armies[1][best.j]] = [armies[1][best.j], armies[0][best.i]];
  }
}

function tally(keys, start) {
  return Object.fromEntries(keys.map((k) => [k, start()]));
}
