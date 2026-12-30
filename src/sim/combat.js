// Combat resolution: hit/miss + damage math, HP application (shared under Vodoo
// and Link, and death), and knockback. Pure with respect to rendering: it mutates state
// and emits domain events via the provided SimContext.
//
// SimContext = { state, rng, emit(type,payload), onDeath(victim, killer) }

import { getEffectiveStat } from './unit.js';
import { takeDamage } from './mp-shield.js';
import { guardOf, guardShare, linkedHit, shareHit, strikesTwice, vodooLinked, vodooTargets } from './temp-effects.js';
import { getKnockbackResult } from '../world/grid.js';

// Flanking multipliers: striking a unit from behind hurts most, the sides less,
// and meeting it head-on the least.
export const FACING_FRONT_MULT = 0.95;
export const FACING_SIDE_MULT = 1.03;
export const FACING_BACK_MULT = 1.12;

/**
 * Damage multiplier based on where the attacker stands relative to the victim's
 * facing. Uses the dot product of the victim's facing with the direction to the
 * attacker: pointing at the attacker = front, away = back, otherwise a flank.
 */
export function directionalMultiplier(attacker, victim) {
  const f = victim && victim.facing;
  if (!attacker || !f || (f.dx === 0 && f.dy === 0)) return 1;
  const ax = attacker.x - victim.x;
  const ay = attacker.y - victim.y;
  if (ax === 0 && ay === 0) return 1;
  const al = Math.hypot(ax, ay);
  const fl = Math.hypot(f.dx, f.dy);
  const dot = (ax / al) * (f.dx / fl) + (ay / al) * (f.dy / fl);
  if (dot >= 0.5) return FACING_FRONT_MULT;
  if (dot <= -0.5) return FACING_BACK_MULT;
  return FACING_SIDE_MULT;
}

/** How hard a unit is to hit: an attacker whose DEX reaches this never misses. */
export function evasion(unit) {
  return Math.max(0.001, getEffectiveStat(unit, 'agi') * 0.9 + getEffectiveStat(unit, 'luk') * 0.3);
}

function rollToHit(attacker, target, rng) {
  return rng.next() * evasion(target) <= getEffectiveStat(attacker, 'dex') * directionalMultiplier(attacker, target);
}

/** What a basic attack takes off if it hits, before flanking. */
export function basicDamage(attacker, target) {
  const raw =
    getEffectiveStat(attacker, 'str') * 0.6 +
    getEffectiveStat(attacker, 'dex') * 0.2 +
    getEffectiveStat(attacker, 'int') * 0.1 -
    (getEffectiveStat(target, 'vit') * 0.3 + getEffectiveStat(target, 'luk') * 0.2);
  return Math.max(1, Math.floor(raw));
}

/** Roll a single basic-attack strike outcome. */
export function computeStrikeOutcome(attacker, target, rng) {
  const isHit = rollToHit(attacker, target, rng);
  return { isHit, damage: isHit ? basicDamage(attacker, target) : 0 };
}

/** Strikes for a basic attack: one, plus a second if doubleAttack is active. */
export function computeStrikes(attacker, target, rng) {
  const strikes = [computeStrikeOutcome(attacker, target, rng)];
  if (strikesTwice(attacker) && target.hp > 0) {
    strikes.push(computeStrikeOutcome(attacker, target, rng));
  }
  return strikes;
}

/** Each of these units suffers part of a hit on another. That part is never passed on again. */
function sufferPart(ctx, killer, targets, share, kind = 'vodoo') {
  if (share <= 0) return;
  for (const unit of targets) {
    takeDamage(unit, share);
    ctx.emit('floatingText', { gx: unit.x, gy: unit.y, text: String(share), kind });
    ctx.emit('unitStatsChanged', { unit });
    if (unit.hp <= 0 && ctx.onDeath) ctx.onDeath(unit, killer);
  }
}

/** A blow on a unit under Vodoo hurts the others under it too. */
export function hurtLinked(ctx, victim, amount, killer) {
  sufferPart(ctx, killer, vodooLinked(ctx.state.units, victim), linkedHit(amount));
}

/** The Druid linked to a unit takes part of its damage. Returns what is left for the unit itself. */
export function passToGuard(ctx, victim, amount, killer) {
  const guard = guardOf(ctx.state.units, victim);
  const share = guard ? guardShare(amount) : 0;
  sufferPart(ctx, killer, [guard], share, 'link');
  return amount - share;
}

/**
 * Central HP change. Handles heal, spell/physical hit roll, floating text,
 * Vodoo, and death. Returns whether it hit (heals always "hit").
 *
 * @param {object} opts
 * @param {object} opts.attacker source unit (for hit roll / death credit)
 * @param {object} opts.victim
 * @param {number} opts.amount
 * @param {boolean} [opts.isHeal]
 * @param {boolean} [opts.isSpell] spells auto-hit
 * @param {boolean} [opts.preHit] force hit result (basic attack strikes)
 * @param {boolean} [opts.selfCost] voluntary HP cost (e.g. Sacrifice) — not a hit reaction
 */
export function applyDamage(ctx, opts) {
  const { attacker, victim } = opts;
  let amount = opts.amount;
  if (opts.isHeal) {
    const before = victim.hp;
    victim.hp = Math.min(victim.maxHp, victim.hp + amount);
    ctx.emit('unitHealed', { healer: attacker, target: victim, amount: victim.hp - before });
    ctx.emit('floatingText', { gx: victim.x, gy: victim.y, text: `+${amount}`, kind: 'heal' });
    ctx.emit('unitStatsChanged', { unit: victim });
    return true;
  }

  const isSelfDamage = victim === attacker;
  let isHit = true;
  if (opts.preHit !== undefined) {
    isHit = opts.preHit;
  } else if (!isSelfDamage && !opts.isSpell) {
    isHit = rollToHit(attacker, victim, ctx.rng);
  }

  if (isHit) {
    // Flanking bonus for positional attacks (skipped for self-damage / environmental).
    if (!isSelfDamage && !opts.ignoreFacing) {
      amount = Math.max(1, Math.round(amount * directionalMultiplier(attacker, victim)));
    }
    const sharing = isSelfDamage ? [] : vodooTargets(ctx.state.units, victim);
    const share = shareHit(amount, sharing.length);
    amount = isSelfDamage ? share.own : passToGuard(ctx, victim, share.own, attacker);
    const lost = takeDamage(victim, amount);
    ctx.emit('unitDamaged', { attacker, victim, amount: lost.hp + lost.mp });
    if (lost.mp) ctx.emit('floatingText', { gx: victim.x, gy: victim.y, text: `-${lost.mp} MP`, kind: 'mana' });
    if (amount > lost.mp) ctx.emit('floatingText', { gx: victim.x, gy: victim.y, text: String(amount - lost.mp), kind: 'damage' });
    ctx.emit('unitStatsChanged', { unit: victim, selfCost: !!opts.selfCost });
    sufferPart(ctx, victim, sharing, share.each);
    if (!isSelfDamage) hurtLinked(ctx, victim, amount, attacker);
    if (victim.hp <= 0 && ctx.onDeath) ctx.onDeath(victim, attacker);
  } else {
    ctx.emit('floatingText', { gx: victim.x, gy: victim.y, text: 'MISS', kind: 'miss' });
  }
  return isHit;
}

/**
 * Where a push takes the target, and what running into something on the way costs it.
 * The attacker can be a copy on another tile, to weigh up a push from there.
 */
export function resolvePush(state, attacker, target, tilesToPush) {
  const others = state.units.filter((u) => u.id !== attacker.id);
  const pusher = { x: attacker.x, y: attacker.y, str: getEffectiveStat(attacker, 'str') };
  return getKnockbackResult(state.world, others, pusher, target, tilesToPush);
}

/**
 * Apply a knockback from attacker onto target, moving it and applying collision
 * damage, which always lands. Emits a 'unitKnockback' event with old/new coords for
 * animation. A target the blow has already killed stays where it fell.
 */
export function applyKnockback(ctx, attacker, target, tilesToPush) {
  if (target.hp <= 0) return;
  const { state } = ctx;
  const knock = resolvePush(state, attacker, target, tilesToPush);
  const oldGx = target.x;
  const oldGy = target.y;
  target.x = knock.newGx;
  target.y = knock.newGy;
  state.updateUnitTileIndex(target, oldGx, oldGy);
  ctx.emit('unitKnockback', { unit: target, from: { gx: oldGx, gy: oldGy }, to: { gx: knock.newGx, gy: knock.newGy } });
  if (knock.collisionDamage > 0) {
    applyDamage(ctx, { attacker, victim: target, amount: knock.collisionDamage, preHit: true, ignoreFacing: true });
    if (target.hp > 0) ctx.emit('powerupCheck', { unit: target });
  } else {
    if (target.hp > 0) ctx.emit('powerupCheck', { unit: target });
  }
}
