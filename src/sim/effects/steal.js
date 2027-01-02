// Stats, HP or MP that move from one unit to another. Nobody gives more than they have:
// the last point always stays, and the caster gets only what was really taken.

/** Running totals, which already include every temporary change. */
const POOLS = new Set(['hp', 'maxHp']);

/** Take up to `amount` of a base stat, or MP, away for good. Returns what was taken. */
export function lower(target, key, amount) {
  const taken = Math.min(amount, Math.max(0, (target[key] ?? 0) - 1));
  target[key] -= taken;
  return taken;
}

/** The same, for the caster to keep. */
export function steal(caster, target, key, amount) {
  const taken = lower(target, key, amount);
  caster[key] += taken;
  return taken;
}

/**
 * Take up to the given stats for some of the target's turns. The caster keeps them one turn
 * more, because the turn of the cast already uses one up: that way both sides last equally long.
 * @param {object} ctx the effect context (see sim/skills.js)
 * @param {Record<string, number>} wanted
 * @returns {Record<string, number>} what was taken
 */
export function borrow(ctx, wanted, turns) {
  const { u, t, getEff, effectKey } = ctx;
  // Casting again renews the effect, so what it already holds is there to be taken once more.
  const held = t.tempDebuffs?.find((e) => e.effectKey === effectKey) ?? {};
  const has = (key) => (POOLS.has(key) ? t[key] : getEff(t, key)) + (held[key] || 0);
  const taken = Object.fromEntries(Object.entries(wanted).map(([key, n]) => [key, Math.min(n, Math.max(0, has(key) - 1))]));
  ctx.debuff(t, taken, turns);
  ctx.buff(u, taken, turns + 1);
  return taken;
}
