// Turn planner for the Normal and Hard CPU. A unit may move and act once, in either
// order, so it compares two kinds of plan: act from here and then walk to the best
// tile, or walk somewhere and act there. Each is worth the action plus the position
// the unit ends up in, and the best total wins.

import { AI_DIFFICULTY, AI_WEIGHTS as W, DEFAULT_AI_DIFFICULTY } from '../data/ai-config.js';
import { hasLineOfSight } from '../world/grid.js';
import { decidePlayingIntent } from './playing-ai.js';
import { forecastAttack, forecastSkill, usableSkills } from './forecast.js';
import { stageAims } from './objectives.js';
import { PositionScorer } from './positions.js';
import { mayUseStatus } from './status-rules.js';
import {
  attackIntent, attackMultiplierFrom, endTurnWithFacing, getReachableTiles, hpRatio,
  livingAllies, livingEnemies, manhattan, moveIntent, skillIntent, turnsLeft,
  BUFF_KEYS, DEBUFF_KEYS, PERMANENT_DEBUFF_KEYS, SUMMON_KEYS, HEAL_HP_RATIO_THRESHOLD, RELIABLE_HIT_CHANCE,
} from './helpers.js';
import { FACING_BACK_MULT } from '../sim/combat.js';
import { getAvailableSkills } from '../sim/skills.js';

/** A healer only walks up to a patient if it expects to lose no more than this much of its HP. */
const SAFE_LOSS = 0.4;

export function decideIntent(state, unit) {
  const level = AI_DIFFICULTY[state.aiDifficulty] ?? AI_DIFFICULTY[DEFAULT_AI_DIFFICULTY];
  return level.plans ? planTurn(state, unit, level) : decidePlayingIntent(state, unit);
}

/**
 * One intent for the active unit. Priorities, highest first:
 *   1. a unit below half HP that cannot heal itself does whatever damage it still can
 *   2. kills it can count on, and heals for whoever needs one
 *   3. buffs and debuffs, in the usual order of habits: they come before plain attacks
 *   4. attacks: Hard picks by real effect, Normal by habit, except that stepping onto
 *      the center or the enemy base is always planned together with the best attack
 *   5. the best place to stand, whether or not it has acted yet
 */
export function planTurn(state, unit, { weighs }) {
  const here = { gx: unit.x, gy: unit.y };
  const tiles = state.hasMoved ? [here] : [here, ...getReachableTiles(state, unit)];
  const places = new PositionScorer(state, unit, stageAims(state, unit));
  const resting = bestPlace(places, tiles);

  if (!state.hasAttacked) {
    const actions = listActions(state, unit, places.aims, places.danger(here).expected);
    const planFor = (wanted) => bestPlan(places, tiles, here, actions.filter(wanted));
    const pays = (plan) => plan && plan.value > resting.value;

    const canHeal = actions.some((a) => a.healed > 0 && tiles.some(a.reaches));
    if (needsHealing(unit) && !canHeal) {
      const lastStand = planFor((a) => a.damages);
      if (lastStand) return firstStep(unit, lastStand, here);
    }
    const pressing = planFor((a) => a.sure || a.urgent);
    if (pays(pressing)) return firstStep(unit, pressing, here);

    const habit = decidePlayingIntent(state, unit);
    const acts = habit?.type === 'attack' || habit?.type === 'skill';
    const careful = weighs || places.levelsUp(resting.tile);
    if (acts && (!careful || isSupportSkill(state, unit, habit))) return habit;

    const plan = planFor((a) => (acts ? a.damages : careful || a.basic));
    if (pays(plan)) return firstStep(unit, plan, here);
  }
  if (resting.tile !== here) return moveIntent(unit, resting.tile.gx, resting.tile.gy);
  return endTurnWithFacing(state, unit);
}

function isSupportSkill(state, unit, intent) {
  if (intent.type !== 'skill') return false;
  const { effectKey } = getAvailableSkills(state, unit)[intent.skillIndex];
  return [BUFF_KEYS, DEBUFF_KEYS, PERMANENT_DEBUFF_KEYS, SUMMON_KEYS].some((keys) => keys.has(effectKey));
}

/** Carry out a plan one intent at a time; the action is re-planned after walking. */
function firstStep(unit, plan, here) {
  return plan.tile === here ? plan.action.intent() : moveIntent(unit, plan.tile.gx, plan.tile.gy);
}

function bestPlace(places, tiles, fallen = null, healed = 0) {
  let best = null;
  for (const tile of tiles) {
    const value = places.value(tile, fallen, healed);
    if (!best || value > best.value + 1e-6) best = { tile, value };
  }
  return best;
}

function bestPlan(places, tiles, here, actions) {
  let best = null;
  const consider = (plan) => { if (!best || plan.value > best.value) best = plan; };
  const staying = places.danger(here).expected;
  for (const action of actions) {
    for (const tile of tiles) {
      if (!action.reaches(tile)) continue;
      const { value, kills } = action.worth(tile);
      const fallen = kills ? action.target : null;
      if (tile === here) {
        // Acting first leaves the walk for afterwards.
        consider({ action, tile, value: value + bestPlace(places, tiles, fallen, action.healed).value });
        continue;
      }
      if (action.heals && places.caution) {
        const risk = places.danger(tile).expected;
        if (risk > staying && risk > places.unit.hp * SAFE_LOSS) continue;
      }
      consider({ action, tile, value: value + places.value(tile, fallen, action.healed) });
    }
  }
  return best;
}

/** Below half HP. */
const needsHealing = (u) => hpRatio(u) < HEAL_HP_RATIO_THRESHOLD;

/** Everything the unit could do this turn, with what each is worth from a given tile. */
function listActions(state, unit, aims, danger) {
  const { world } = state;
  const enemies = livingEnemies(state, unit), allies = livingAllies(state, unit);
  const rounds = turnsLeft(state) / Math.max(1, state.getLivingUnits().length);
  const actions = [];

  const inRange = (target, range) => (tile) => {
    const d = manhattan(tile.gx, tile.gy, target.x, target.y);
    return d <= range && (d <= 1 || hasLineOfSight(world, tile.gx, tile.gy, target.x, target.y));
  };
  const strike = (target, forecast, range, rest) => {
    const { damage, chance, selfHeal, selfCost, status } = forecast;
    const lethal = (tile) => damage * attackMultiplierFrom(tile.gx, tile.gy, target) >= target.hp;
    actions.push({
      target, healed: selfHeal - selfCost, reaches: inRange(target, range), ...rest,
      damages: damage > 0,
      urgent: selfHeal > selfCost && needsHealing(unit), // life steal is a heal too
      sure: damage > 0 && chance >= RELIABLE_HIT_CHANCE && damage * FACING_BACK_MULT >= target.hp,
      worth(tile) {
        const dealt = Math.min(target.hp, damage * attackMultiplierFrom(tile.gx, tile.gy, target));
        const kills = damage > 0 && lethal(tile);
        const value = chance * dealt * aims.focus(target)
          + (kills ? chance * (W.kill + aims.bounty(target)) : 0)
          + (damage > 0 ? (1 - hpRatio(target)) * W.finishing : 0)
          + selfHeal * W.heal - selfCost * W.threat + status;
        return { value, kills: kills && chance >= RELIABLE_HIT_CHANCE };
      },
    });
  };

  for (const target of enemies) {
    strike(target, forecastAttack(unit, target), unit.range ?? 1, { basic: true, intent: () => attackIntent(unit, target) });
  }
  for (const skill of usableSkills(state, unit)) {
    if (skill.target === 'enemy') {
      for (const target of enemies) {
        if (!mayUseStatus(state, unit, target, skill)) continue;
        const forecast = forecastSkill(unit, target, skill, rounds);
        if (skill.effectKey === 'vodoo') forecast.status += danger; // returns what we suffer
        strike(target, forecast, skill.range, { intent: () => skillIntent(unit, skill.index, target) });
      }
    } else {
      const targets = skill.target === 'ally' ? [unit, ...allies] : [unit];
      for (const target of targets) {
        if (mayUseStatus(state, unit, target, skill)) actions.push(supportAction(state, unit, target, skill, rounds, inRange, enemies));
      }
    }
  }
  return actions;
}

function supportAction(state, unit, target, skill, rounds, inRange, enemies) {
  const f = forecastSkill(unit, target, skill, rounds);
  const care = (hp, u) => hp * W.heal * (needsHealing(u) ? W.urgentHeal : 1);
  let value = care(f.heal, target) + care(f.selfHeal - f.selfCost, unit) + f.status;
  if (skill.effectKey === 'reanimate') value += W.reanimate;
  if (skill.effectKey === 'rapid') value += Math.max(0, ...enemies.map((e) => { const a = forecastAttack(unit, e); return a.damage * a.chance; })) * 0.6;
  return {
    target,
    healed: f.selfHeal - f.selfCost,
    heals: f.heal > 0,
    urgent: (f.heal > 0 && needsHealing(target)) || (f.selfHeal > f.selfCost && needsHealing(unit)),
    // Acting on yourself works from anywhere, so there is no reason to walk first.
    reaches: target === unit ? (tile) => tile.gx === unit.x && tile.gy === unit.y : inRange(target, skill.range),
    worth: () => ({ value, kills: false }),
    intent: () => skillIntent(unit, skill.index, target),
  };
}
