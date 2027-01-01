// A little of a mind of one's own: in the opening the CPU picks differently, from match to
// match, between moves about as good as each other, so that no battle can be learned by heart.
// Later on, where it would cost the CPU games, it always makes its best move. Drawn from the
// match's seed without using up its rolls, so the same match still plays out the same way.

const OPENING_ROUNDS = 2;

/** @returns {number} 0 to 1, the same all turn long for a unit and a key (such as a tile) */
export function whim({ rng, round, turnCount }, unit, key = 0) {
  return round > OPENING_ROUNDS ? 0 : rng.noise(turnCount, unit.id, key);
}
