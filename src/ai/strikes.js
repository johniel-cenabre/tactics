// Every way a unit can hit an enemy: its basic attack and the skills aimed at enemies.
// Says what each does from a given tile and what that is worth, so that every
// difficulty picks the best result it can expect to land.
//
//   A skill is not spent on a target the basic attack is sure to finish from the same
//   tile, unless it gives life back.

import { AI_WEIGHTS as W } from '../data/ai-config.js';
import { hasLineOfSight } from '../world/grid.js';
import { FACING_BACK_MULT, resolvePush } from '../sim/combat.js';
import { endurance } from '../sim/mp-shield.js';
import { linkedHit, shareHit, vodooLinked, vodooTargets } from '../sim/temp-effects.js';
import { forecastAttack, forecastSkill, usableSkills } from './forecast.js';
import { mayPayHp } from './hp-rules.js';
import { mayUseStatus } from './status-rules.js';
import {
  attackIntent, attackMultiplierFrom, estimateHitChance, hpRatio, livingEnemies, manhattan, skillIntent,
  RELIABLE_HIT_CHANCE,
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
  const skills = usableSkills(state, unit).filter((s) => s.target === 'enemy');
  return livingEnemies(state, unit).flatMap((target) => {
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
  });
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

function strike(state, unit, target, aims, forecast, skill = null) {
  const { damage, dodgeable, selfHeal, selfCost, push, status } = forecast;
  const left = endurance(target);
  const sharing = vodooTargets(state.units, target); // our own, who suffer part of the hit
  const linked = vodooLinked(state.units, target); // more enemies, who do too
  const land = (angle) => shareHit(damage > 0 ? Math.max(1, Math.round(damage * angle)) : 0, sharing.length);
  // Being pushed into something hurts too, unless the blow itself already kills.
  const slam = (tile, own) => {
    if (!push || own >= left) return 0;
    const { collisionDamage } = resolvePush(state, { ...unit, x: tile.gx, y: tile.gy }, target, push);
    return shareHit(collisionDamage, sharing.length).own;
  };
  return {
    target, skill, forecast,
    damages: damage > 0,
    most: land(FACING_BACK_MULT).own,
    healed: selfHeal - selfCost,
    reaches: inRange(state.world, target, skill ? skill.range : unit.range ?? 1),
    worth(tile) {
      // Where it is struck from changes how hard the blow lands and how likely.
      const angle = attackMultiplierFrom(tile.gx, tile.gy, target);
      const chance = dodgeable ? estimateHitChance(unit, target, angle) : 1;
      const { own, each } = land(angle);
      const dealt = own + slam(tile, own);
      const lethal = dealt >= left;
      const toll = (units, part) => units.reduce((sum, u) => sum + Math.min(endurance(u), part) + (part >= endurance(u) ? W.kill : 0), 0);
      const besides = toll(linked, linkedHit(own)) - toll(sharing, each);
      const value = chance * (Math.min(left, dealt) * aims.focus(target) + besides)
        + (lethal ? chance * (W.kill + aims.bounty(target)) : 0)
        + (damage > 0 ? (1 - hpRatio(target)) * W.finishing : 0)
        + selfHeal * W.heal - selfCost * W.threat + status;
      return { value, kills: lethal && chance >= RELIABLE_HIT_CHANCE, surelyKills: lethal && chance >= 1 };
    },
    intent: () => (skill ? skillIntent(unit, skill.index, target) : attackIntent(unit, target)),
  };
}
