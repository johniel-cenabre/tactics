// Every way a unit can hit an enemy: its basic attack, the skills aimed at enemies and
// those that hit everybody around it.
// Says what each does from a given tile and what that is worth, so that every
// difficulty picks the best result it can expect to land.
//
//   A skill is not spent on a target the basic attack is sure to finish from the same
//   tile, unless it gives life back.

import { AI_WEIGHTS as W } from '../data/ai-config.js';
import { hasLineOfSight } from '../world/grid.js';
import { FACING_BACK_MULT, resolvePush } from '../sim/combat.js';
import { landingTile } from '../sim/leap.js';
import { endurance } from '../sim/mp-shield.js';
import { guardOf, guardShare, linkedHit, shareHit, vodooLinked, vodooTargets } from '../sim/temp-effects.js';
import { forecastAttack, forecastSkill, usableSkills } from './forecast.js';
import { mayPayHp } from './hp-rules.js';
import { mayUseStatus } from './status-rules.js';
import {
  attackIntent, attackMultiplierFrom, estimateHitChance, getReachableTiles, hpRatio, livingEnemies, manhattan,
  skillIntent, RELIABLE_HIT_CHANCE,
} from './helpers.js';
import { NO_AIMS } from './objectives.js';

/** Whether something with this range reaches the target from a tile. */
export function inRange(world, target, range) {
  return (tile) => {
    const d = manhattan(tile.gx, tile.gy, target.x, target.y);
    return d <= range && (d <= 1 || hasLineOfSight(world, tile.gx, tile.gy, target.x, target.y));
  };
}

/** @param {number} [rounds] how many more rounds the match can last */
export function listStrikes(state, unit, aims = NO_AIMS, rounds) {
  const usable = usableSkills(state, unit), skills = usable.filter((s) => s.target === 'enemy');
  const blasts = usable.filter((s) => s.allIn && mayPayHp(unit, s)).map((s) => blast(state, unit, s, aims));
  return blasts.concat(livingEnemies(state, unit).flatMap((target) => {
    const attack = strike(state, unit, target, aims, forecastAttack(unit, target));
    const finishes = (tile) => attack.reaches(tile) && attack.worth(tile).kills;
    const cast = skills.filter((skill) => mayUseStatus(state, unit, target, skill)).map((skill) => {
      const forecast = forecastSkill(unit, target, skill, rounds);
      const s = strike(state, unit, target, aims, forecast, skill);
      const spares = s.damages && !forecast.selfHeal ? finishes : () => false;
      const affordable = (tile) => mayPayHp(unit, skill, () => s.worth(tile).surelyKills);
      return { ...s, reaches: (tile) => s.reaches(tile) && !spares(tile) && affordable(tile) };
    });
    return [attack, ...cast];
  }));
}

/** The strike worth most from a tile, out of those that reach from there. */
export function bestStrike(strikes, tile) {
  let best = null, most = -Infinity;
  for (const s of strikes) {
    if (!s.reaches(tile)) continue;
    const { value } = s.worth(tile);
    if (value > most) { best = s; most = value; }
  }
  return best;
}

/** The best strike a unit can get to in one turn: what it is worth, and whether it kills for sure. */
export function bestChance(state, unit) {
  const tiles = tilesInReach(state, unit);
  let best = { value: 0, surelyKills: false };
  for (const s of listStrikes(state, unit)) {
    if (!s.damages) continue;
    for (const t of tiles) {
      if (!s.reaches(t)) continue;
      const worth = s.worth(t);
      if (worth.value > best.value) best = worth;
    }
  }
  return best;
}

function tilesInReach(state, unit) {
  const here = { gx: unit.x, gy: unit.y };
  return state.hasMoved && unit === state.getActiveUnit() ? [here] : [here, ...getReachableTiles(state, unit)];
}

/** What a hit that cannot miss is worth, cast from a tile. */
export function hitWorth(foe, damage, tile, aims) {
  const dealt = Math.round(damage * attackMultiplierFrom(tile.gx, tile.gy, foe)), left = endurance(foe);
  return Math.min(left, dealt) * aims.focus(foe) + (dealt >= left ? W.kill + aims.bounty(foe) : 0);
}

/**
 * A skill that hits every enemy around the unit and costs its life. It goes off where it
 * catches the most of them, and of those places where it does the most.
 */
function blast(state, unit, skill, aims) {
  const victims = livingEnemies(state, unit).map((foe) => ({
    foe, damage: forecastSkill(unit, unit, skill, undefined, [foe]).damage,
  }));
  const caught = (tile) => victims.filter(({ foe }) => manhattan(tile.gx, tile.gy, foe.x, foe.y) <= skill.radius);
  const worth = (tile) => ({
    kills: false,
    value: caught(tile).reduce((sum, { foe, damage }) => sum + hitWorth(foe, damage, tile, aims), -W.sacrifice),
  });
  const options = tilesInReach(state, unit).map((tile) => ({ tile, count: caught(tile).length, value: worth(tile).value }));
  const spot = options.reduce((a, b) => (b.count - a.count || b.value - a.value) > 0 ? b : a);
  return {
    target: unit, skill, worth,
    forecast: { chance: 1, selfHeal: 0, selfCost: 0 },
    damages: true, dies: true, most: 0, healed: 0,
    spot: spot.count && spot.value > 0 ? spot.tile : null,
    reaches: (tile) => spot.value > 0 && caught(tile).length === spot.count,
    intent: () => skillIntent(unit, skill.index, unit),
  };
}

function strike(state, unit, target, aims, forecast, skill = null) {
  const { damage, dodgeable, selfHeal, selfCost, push, status } = forecast;
  const left = endurance(target);
  const sharing = vodooTargets(state.units, target); // our own, who suffer part of the hit
  const linked = vodooLinked(state.units, target); // more enemies, who do too
  const guard = guardOf(state.units, target); // takes part of it, too
  const land = (angle) => {
    const { own, each } = shareHit(damage > 0 ? Math.max(1, Math.round(damage * angle)) : 0, sharing.length);
    const passed = guard ? guardShare(own) : 0;
    return { own: own - passed, each, passed };
  };
  // Being pushed into something hurts too, unless the blow itself already kills.
  const slam = (tile, own) => {
    if (!push || own >= left) return 0;
    const { collisionDamage } = resolvePush(state, { ...unit, x: tile.gx, y: tile.gy }, target, push);
    return shareHit(collisionDamage, sharing.length).own;
  };
  const endsOn = skill?.leap ? (tile) => landingTile(state, { ...unit, x: tile.gx, y: tile.gy }, target) : (tile) => tile;
  return {
    target, skill, forecast, endsOn,
    damages: damage > 0,
    most: land(FACING_BACK_MULT).own,
    healed: selfHeal - selfCost,
    reaches: inRange(state.world, target, skill ? skill.range : unit.range ?? 1),
    worth(tile) {
      // Where it is struck from changes how hard the blow lands and how likely.
      const from = endsOn(tile);
      const angle = attackMultiplierFrom(from.gx, from.gy, target);
      const chance = dodgeable ? estimateHitChance(unit, target, angle) : 1;
      const { own, each, passed } = land(angle);
      const dealt = own + slam(from, own);
      const lethal = dealt >= left;
      const toll = (units, part) => units.reduce((sum, u) => sum + Math.min(endurance(u), part) + (part >= endurance(u) ? W.kill : 0), 0);
      const besides = toll(linked, linkedHit(own)) + (passed ? toll([guard], passed) : 0) - toll(sharing, each);
      const value = chance * (Math.min(left, dealt) * aims.focus(target) + besides)
        + (lethal ? chance * (W.kill + aims.bounty(target)) : 0)
        + (damage > 0 ? (1 - hpRatio(target)) * W.finishing : 0)
        + selfHeal * W.heal - selfCost * W.threat + status;
      return { value, kills: lethal && chance >= RELIABLE_HIT_CHANCE, surelyKills: lethal && chance >= 1 };
    },
    intent: () => (skill ? skillIntent(unit, skill.index, target) : attackIntent(unit, target)),
  };
}
