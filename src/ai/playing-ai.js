// The Easy CPU, and the habits Normal falls back on. Produces one intent per
// activation. Decision logic mirrors the original cascade: skills, attacks, powerups, retreat,
// turn-limit center rush, and level-2 base leveling.

import { getSkillTargetTiles } from '../sim/skills.js';
import { facingToward } from '../sim/unit.js';
import { strikesTwice } from '../sim/temp-effects.js';
import { forecastSkill, usableSkills } from './forecast.js';
import { mayPayHp } from './hp-rules.js';
import { mayUseStatus, stolenFrom } from './status-rules.js';
import { bestChance, bestStrike, listStrikes } from './strikes.js';
import {
  HEAL_HP_RATIO_THRESHOLD, HEAL_KEYS, BUFF_KEYS, DEBUFF_KEYS, PERMANENT_DEBUFF_KEYS, SUMMON_KEYS,
  attemptMoveWithinAttackRange, bestKiteTile, bestRetreatTowardAlliesTile, centerAndBaseTiles,
  effectiveRange, endTurnWithFacing, enemiesThreateningAllies, getEnemiesInRangeFrom, getReachableTiles,
  hpRatio, isCriticalHp, isLowHpUnit, isRangedUnitForAi, livingAllies, livingEnemies, manhattan,
  moveIntent, moveTowardTargets, occupiedKeys, pathToNearestTarget, playsSafe, powerupTiles,
  safestTileAgainstThreat, skillIntent, tileThreatScore, turnsLeft,
} from './helpers.js';

/** With no more turns left than this, holding the center is all that counts. */
const LAST_RUSH = 20;

/** Living units the skill can be used on from here. */
function getSkillUnits(state, unit, skill) {
  return getSkillTargetTiles(state, unit, skill).map((t) => t.targetUnit).filter(Boolean);
}

const byHp = (a, b) => a.hp - b.hp;

/** Use the first skill that has a target worth it, on the one that gains most and then the weakest. */
function useOnBest(state, unit, skills, isWorthIt, gain = () => 0) {
  for (const skill of skills) {
    const [target] = getSkillUnits(state, unit, skill)
      .filter((t) => isWorthIt(t, skill))
      .sort((a, b) => gain(b, skill) - gain(a, skill) || byHp(a, b));
    if (target) return skillIntent(unit, skill.index, target);
  }
  return null;
}

function raiseFallen(state, unit, skills) {
  const fallen = state.units.some((u) => u.hp <= 0 && !u.downed && !u.isReanimated);
  return skills.length && fallen ? skillIntent(unit, skills[0].index, unit) : null;
}

/** The highest-level buff that does somebody good. */
function useBuff(state, unit, skills) {
  const helps = (t, skill) => (skill.effectKey !== 'overheal' || hpRatio(t) <= 0.7) && mayUseStatus(state, unit, t, skill);
  for (const skill of [...skills].sort((a, b) => (b.level || 1) - (a.level || 1))) {
    if (skill.effectKey === 'bloodlust' && hpRatio(unit) > 0.8) continue;
    const receivers = skill.target === 'self' ? [unit] : getSkillUnits(state, unit, skill).sort(byHp);
    const target = receivers.find((t) => helps(t, skill));
    if (target) return skillIntent(unit, skill.index, target);
  }
  return null;
}

/** Let the ally with the best chance strike again, if that beats what the unit could do itself. */
function giveTurn(state, unit, skill, own, wouldAct) {
  const best = getSkillUnits(state, unit, skill)
    .map((ally) => ({ ally, chance: bestChance(state, ally) }))
    .filter(({ chance }) => chance.value > own + (skill.hpCost ?? 0) && mayPayHp(unit, skill, () => chance.surelyKills))
    .sort((a, b) => b.chance.value - a.chance.value)
    .find(({ ally }) => wouldAct(ally, skill));
  return best ? skillIntent(unit, skill.index, best.ally) : null;
}

/** The skill to use from here, by habit: with a kill within reach, or under Rapid, only damage counts. */
function pickSkill(state, unit, { here, strikes, hasLowHpEnemyInRange, hasLowHpEnemyReachable }, wouldAct) {
  // A damage skill only if nothing else is worth more, the basic attack included.
  const damage = () => {
    const best = bestStrike(strikes, here);
    return best?.skill ? best.intent() : null;
  };
  // Skills whose HP cost could pay off with a kill are among the strikes.
  const skills = usableSkills(state, unit), usable = skills.filter((s) => mayPayHp(unit, s));
  const possess = skills.find((s) => s.effectKey === 'possess');
  const again = possess && giveTurn(state, unit, possess, bestStrike(strikes, here)?.worth(here).value ?? 0, wouldAct);
  if (again) return again;
  if (strikesTwice(unit) || hasLowHpEnemyInRange || (!state.hasMoved && hasLowHpEnemyReachable)) return damage();
  const those = (keys) => usable.filter((s) => keys.has(s.effectKey));
  return useOnBest(state, unit, those(HEAL_KEYS), (t) => hpRatio(t) < HEAL_HP_RATIO_THRESHOLD)
    ?? raiseFallen(state, unit, those(SUMMON_KEYS))
    ?? useBuff(state, unit, those(BUFF_KEYS))
    ?? damage()
    ?? useOnBest(state, unit, those(PERMANENT_DEBUFF_KEYS), (t, skill) => forecastSkill(unit, t, skill).status > 0)
    ?? useOnBest(state, unit, those(DEBUFF_KEYS),
      (t, skill) => mayUseStatus(state, unit, t, skill), (t, skill) => stolenFrom(unit, t, skill));
}

/** Push toward the enemy base, which takes a level-2 unit to its last level. */
function moveTowardEnemyBase({ here, prioritizeEnemyBase, enemyBaseTiles, baseTargets, toward }) {
  return prioritizeEnemyBase && !isOn(here, enemyBaseTiles) ? toward(baseTargets) : null;
}

/** The objective: enemy base first for level-2 pushers, else the center. */
function advanceTowardObjective(ctx) {
  return moveTowardEnemyBase(ctx) ?? ctx.toward(ctx.centerTargets);
}

/** Early in the match, retreat to a less-exposed reachable tile when hurt and threatened. */
function lowHpRetreat(state, unit, { reachableTiles, enemies }) {
  if (!playsSafe(state) || !isLowHpUnit(unit)) return null;
  const { world } = state;
  const threat = tileThreatScore(world, unit.x, unit.y, enemies, unit.facing);
  const safe = threat > 0 ? safestTileAgainstThreat(world, reachableTiles, enemies, unit) : null;
  if (!safe) return null;
  const facing = facingToward(unit.x, unit.y, safe.gx, safe.gy) || unit.facing;
  return tileThreatScore(world, safe.gx, safe.gy, enemies, facing) < threat ? moveIntent(unit, safe.gx, safe.gy) : null;
}

/** On to the center, stopping where an enemy that is nearly down comes into range on the way. */
function rushToCenter(state, unit, { here, reachableTiles, centerTiles, centerTargets, weakFrom, toward }) {
  if (!centerTiles.length) return null;
  const left = (t) => Math.min(...centerTiles.map((c) => manhattan(t.gx, t.gy, c.gx, c.gy)));
  const path = pathToNearestTarget(state, unit, centerTargets)?.path;
  const along = (t) => (path ? path.findIndex((p) => p.x === t.gx && p.y === t.gy) : 0);
  const stops = reachableTiles
    .filter((t) => left(t) <= left(here) && along(t) >= 0 && weakFrom(t).length)
    .sort((a, b) => along(b) - along(a));
  return stops.length ? moveIntent(unit, stops[0].gx, stops[0].gy) : toward(centerTargets);
}

/** The reachable tile that brings the weakest of the enemies that are nearly down into range. */
function tileNearWeakest({ reachableTiles, weakFrom }) {
  let best = null, least = Infinity;
  for (const tile of reachableTiles) {
    const hp = Math.min(...weakFrom(tile).map((e) => e.hp));
    if (hp < least) { best = tile; least = hp; }
  }
  return best;
}

const isOn = (tile, tiles) => tiles.some((t) => t.gx === tile.gx && t.gy === tile.gy);

/** The best basic attack from here, first of all on enemies that can hit an ally. */
function attackFromHere(state, { here, strikes, enemies, allies }) {
  const attacks = strikes.filter((s) => !s.skill && s.reaches(here));
  if (!attacks.length) return null;
  const threats = enemiesThreateningAllies(state, enemies, allies);
  const best = bestStrike(attacks.filter((s) => threats.has(s.target.id)), here) ?? bestStrike(attacks, here);
  return best.intent();
}

/** Where to walk with the action still to come. */
function moveBeforeActing(state, unit, ctx) {
  const { enemies, reachableTiles, effRange, skipSkills, centerTiles, centerTargets, tl, toward } = ctx;
  const careful = playsSafe(state);
  const intoRange = () => attemptMoveWithinAttackRange(state, unit, effRange, enemies, reachableTiles);
  const outOfReach = () => {
    const safe = safestTileAgainstThreat(state.world, reachableTiles, enemies, unit);
    return safe && moveIntent(unit, safe.gx, safe.gy);
  };
  return (skipSkills && intoRange())
    || (!ctx.hasLowHpEnemyReachable && (lowHpRetreat(state, unit, ctx) || toward(powerupTiles(state))))
    || (tl <= LAST_RUSH && !isOn(ctx.here, centerTiles) && rushToCenter(state, unit, ctx))
    || (tl <= LAST_RUSH / 2 && toward(centerTargets))
    || moveTowardEnemyBase(ctx)
    || (careful && tl > LAST_RUSH && isCriticalHp(unit) && outOfReach())
    || intoRange()
    || (tl > LAST_RUSH && (!careful || !isLowHpUnit(unit)) && advanceTowardObjective(ctx))
    || null;
}

/** Where to walk once the action is spent. */
function moveAfterActing(state, unit, ctx) {
  const { here, enemies, allies, reachableTiles, effRange, isRangedAi, centerTiles, centerTargets, tl, toward } = ctx;
  const { world } = state;
  const careful = playsSafe(state);
  const gem = isRangedAi && toward(powerupTiles(state));
  if (gem) return gem;
  if (tl <= LAST_RUSH && centerTiles.length) return isOn(here, centerTiles) ? null : toward(centerTargets);

  const retreat = lowHpRetreat(state, unit, ctx);
  if (retreat) return retreat;
  const advance = (!careful || !isLowHpUnit(unit)) && advanceTowardObjective(ctx);
  if (advance) return advance;
  if (!careful) return null; // the rest is about staying out of trouble

  const tile = isCriticalHp(unit) && tl > LAST_RUSH
    ? tileNearWeakest(ctx) ?? safestTileAgainstThreat(world, reachableTiles, enemies, unit)
    : (isRangedAi && bestKiteTile(reachableTiles, enemies, effRange, world))
      || bestRetreatTowardAlliesTile(reachableTiles, unit, enemies, allies);
  return tile && moveIntent(unit, tile.gx, tile.gy);
}

/** Everything the habits go by, worked out once per decision. */
function survey(state, unit) {
  const enemies = livingEnemies(state, unit);
  const reachableTiles = getReachableTiles(state, unit);
  const occupied = occupiedKeys(state, unit.id);
  const skipSkills = strikesTwice(unit);
  const effRange = effectiveRange(state, unit, { skipSkills });
  const here = { gx: unit.x, gy: unit.y };
  const tl = turnsLeft(state);
  const weak = enemies.filter(isLowHpUnit);
  const weakFrom = (t, range = effRange) => getEnemiesInRangeFrom(state.world, t.gx, t.gy, weak, range).map((e) => e.target);
  const hasLowHpEnemyInRange = weakFrom(here, unit.range ?? 1).length > 0;
  return {
    here, enemies, reachableTiles, skipSkills, effRange, tl, weakFrom, hasLowHpEnemyInRange,
    allies: livingAllies(state, unit),
    isRangedAi: isRangedUnitForAi(unit, effRange, skipSkills),
    prioritizeEnemyBase: unit.level === 2 && tl > LAST_RUSH,
    hasLowHpEnemyReachable: hasLowHpEnemyInRange || reachableTiles.some((t) => weakFrom(t).length > 0),
    strikes: state.hasAttacked ? [] : listStrikes(state, unit).filter((s) => s.damages),
    /** Walk to the nearest of some tiles; null if there is no way or none to go to. */
    toward: (targets) => moveTowardTargets(state, unit, targets, reachableTiles, occupied),
    ...centerAndBaseTiles(state, unit, occupied), // centerTiles, centerTargets, enemyBaseTiles, baseTargets
  };
}

/** @param {(ally: object, skill: object) => boolean} [wouldAct] whether an ally under Possess would do anything but walk */
export function decidePlayingIntent(state, unit, wouldAct = () => true) {
  const ctx = survey(state, unit);
  const { here, strikes, toward } = ctx;
  const rest = () => endTurnWithFacing(state, unit);

  if (!ctx.enemies.length) {
    return (!state.hasMoved && toward(ctx.prioritizeEnemyBase ? ctx.baseTargets : ctx.centerTargets)) || rest();
  }
  if (state.hasAttacked) {
    return state.hasMoved ? null : moveAfterActing(state, unit, ctx) || rest(); // null: the controller asks for a facing
  }
  // Secure a kill with a basic attack or life steal before anything else.
  const finisher = bestStrike(strikes.filter((s) => (!s.skill || s.healed > 0) && s.worth(here).kills), here);
  if (finisher) return finisher.intent();
  const { spot } = strikes.find((s) => s.dies) ?? {};
  if (spot) return isOn(here, [spot]) ? strikes.find((s) => s.dies).intent() : moveIntent(unit, spot.gx, spot.gy);
  return pickSkill(state, unit, ctx, wouldAct)
    || attackFromHere(state, ctx)
    || (!state.hasMoved && moveBeforeActing(state, unit, ctx))
    || rest();
}
