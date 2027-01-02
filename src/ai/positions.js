// How good is it to end the turn on a tile? One score covers every situation:
// danger from each enemy, leveling up, holding the center as time runs out, staying
// in the fight, powerups, supporting allies, keeping formation and stage objectives.

import { AI_WEIGHTS as W } from '../data/ai-config.js';
import { hasLineOfSight, getReachable, isWalkable } from '../world/grid.js';
import { getCenterTiles, getEnemyBaseTiles } from '../world/worldgen.js';
import { strongestHit, usableSkills } from './forecast.js';
import { strayingOf } from './formation.js';
import { endurance } from '../sim/mp-shield.js';
import { vodooTargets } from '../sim/temp-effects.js';
import { moveTiles } from '../sim/unit.js';
import { livingAllies, livingEnemies, manhattan, playsSafe, turnsLeft } from './helpers.js';
import { whim } from './whim.js';

const FAR = 99; // turns of walking when there is no way through
const fields = new WeakMap(); // world → Map(goal key → distances)

/** Walking distance from every tile to the nearest goal tile, ignoring units. */
export function distanceField(world, goals) {
  if (!fields.has(world)) fields.set(world, new Map());
  const cache = fields.get(world);
  const id = goals.map((t) => t.gy * world.w + t.gx).join();
  if (cache.has(id)) return cache.get(id);
  const dist = new Float64Array(world.w * world.h).fill(Infinity);
  const queue = goals.map((t) => t.gy * world.w + t.gx);
  for (const k of queue) dist[k] = 0;
  for (let i = 0; i < queue.length; i++) {
    const k = queue[i], x = k % world.w, y = (k / world.w) | 0;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      const nk = ny * world.w + nx;
      if (!isWalkable(world, nx, ny) || dist[nk] !== Infinity) continue;
      dist[nk] = dist[k] + 1;
      queue.push(nk);
    }
  }
  if (cache.size > 32) cache.clear(); // goals that move, like a VIP, leave stale entries
  cache.set(id, dist);
  return dist;
}

/** Turns the unit needs to walk from a tile to the goal of a distance field. */
export function turnsToWalk(state, unit, field, tile) {
  const d = field[state.tileKey(tile.gx, tile.gy)];
  return d === Infinity ? FAR : d / Math.max(1, moveTiles(unit));
}

/** An enemy's next turn: where it can strike and how hard it would hit this unit. */
function threatOf(state, enemy, unit) {
  const { world } = state;
  const hit = strongestHit(enemy, unit, usableSkills(state, enemy).filter((s) => s.target === 'enemy'));
  const moves = moveTiles(enemy);
  const reach = getReachable(world, enemy.x, enemy.y, moves, state.units, enemy);
  const { range } = hit;
  return {
    enemy,
    damage: hit.damage * hit.chance,
    strikes(gx, gy) {
      const d = manhattan(gx, gy, enemy.x, enemy.y);
      if (d > moves + range) return false;
      if (d <= range && hasLineOfSight(world, gx, gy, enemy.x, enemy.y)) return true;
      if (range > 1) return moves > 0;
      return [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .some(([dx, dy]) => isWalkable(world, gx + dx, gy + dy) && reach.has((gy + dy) * world.w + gx + dx));
    },
  };
}

/**
 * Scores tiles for `unit` as places to end the turn.
 * `value(tile, fallen)` ignores the threat of `fallen`, an enemy about to be killed.
 */
export class PositionScorer {
  constructor(state, unit, aims) {
    this.state = state;
    this.unit = unit;
    this.aims = aims;
    this.caution = playsSafe(state) ? aims.caution : 0;
    this.enemies = livingEnemies(state, unit);
    this.allies = livingAllies(state, unit);
    this.moves = Math.max(1, moveTiles(unit));
    this.threats = this.enemies.map((e) => threatOf(state, e, unit));
    const sharing = vodooTargets(state.units, unit).length;
    // Alone in front, every enemy in reach picks this unit; in company they must choose.
    for (const t of this.threats) {
      const others = this.allies.filter((a) => t.strikes(a.x, a.y)).length;
      t.expected = t.damage / (1 + W.crowd * others) / (1 + sharing);
    }
    const skills = usableSkills(state, unit);
    this.reach = Math.max(unit.range ?? 1, ...skills.filter((s) => s.target === 'enemy' && !s.leap).map((s) => s.range));
    this.supportRange = Math.max(0, ...skills.filter((s) => s.target === 'ally').map((s) => s.range));
    this.straying = strayingOf(unit, this.allies, this.enemies);
    this.growth = this._growthField();
    this.center = this._centerField();
    this._tiles = new Map();
  }

  /** The tiles that grant this unit its next level. */
  _growthField() {
    const { state, unit, aims } = this;
    if (unit.level >= aims.growTo) return null;
    const tiles = unit.level === 1 ? getCenterTiles(state.world) : getEnemyBaseTiles(state.world, unit.player);
    return tiles.length ? distanceField(state.world, tiles) : null;
  }

  /** The center decides matches that run out of time, so it matters more and more. */
  _centerField() {
    const { state, aims } = this;
    const tiles = aims.holdCenter ? getCenterTiles(state.world) : [];
    this.urgency = 0;
    if (!tiles.length) return null;
    const roundsLeft = turnsLeft(state) / Math.max(1, state.getLivingUnits().length);
    this.urgency = Math.min(1, Math.max(0.08, (3.5 - roundsLeft) / 2));
    return distanceField(state.world, tiles);
  }

  /** Would ending the turn here raise the unit's level? */
  levelsUp(tile) {
    return !!this.growth && this.growth[this.state.tileKey(tile.gx, tile.gy)] === 0;
  }

  /** Damage to expect on a tile before the unit acts again. */
  danger(tile, fallen = null, healed = 0) {
    const entry = this._tile(tile);
    let expected = 0, attackers = 0;
    for (const t of entry.threats) {
      if (t.enemy === fallen) continue;
      expected += t.expected;
      attackers++;
    }
    const hp = Math.max(1, endurance(this.unit) + healed);
    const risk = Math.min(1, Math.max(0, (expected / hp - 0.6) / 0.8));
    const outnumbered = Math.max(0, attackers - 1 - entry.backers);
    const cost = Math.min(expected, hp) * W.threat + risk * W.death + outnumbered * W.outnumbered;
    return { expected, cost: cost * this.caution };
  }

  value(tile, fallen = null, healed = 0) {
    return this._tile(tile).base - this.danger(tile, fallen, healed).cost;
  }

  _tile(tile) {
    const key = this.state.tileKey(tile.gx, tile.gy);
    let entry = this._tiles.get(key);
    if (!entry) {
      entry = {
        base: this._baseValue(tile, key),
        threats: this.threats.filter((t) => t.strikes(tile.gx, tile.gy)),
        backers: this.allies.filter((a) => this._backs(a, tile)).length,
      };
      this._tiles.set(key, entry);
    }
    return entry;
  }

  /** Could this ally strike whoever attacks a unit on the tile? */
  _backs(ally, tile) {
    return manhattan(ally.x, ally.y, tile.gx, tile.gy) <= moveTiles(ally) + (ally.range ?? 1);
  }

  /** Everything about a tile except danger. */
  _baseValue(tile, key) {
    const { state, unit, growth, center } = this;
    let v = this.aims.position(tile);
    if (growth) v += this.levelsUp(tile) ? W.levelUp : -W.approach * Math.min(8, turnsToWalk(state, unit, growth, tile));
    if (center) v += this.urgency * (center[key] === 0 ? W.center : -W.center * 0.25 * Math.min(8, turnsToWalk(state, unit, center, tile)));
    if (state.powerups.has(key)) v += W.powerup;
    if (this.enemies.length) {
      const nearest = Math.min(...this.enemies.map((e) => manhattan(tile.gx, tile.gy, e.x, e.y)));
      v -= W.engage * Math.max(0, nearest - this.reach - this.moves) / this.moves;
      v += 0.05 * Math.min(nearest, this.reach); // no closer than needed
    }
    if (this.supportRange && this.allies.length) {
      const nearest = Math.min(...this.allies.map((a) => manhattan(tile.gx, tile.gy, a.x, a.y)));
      v -= W.company * Math.max(0, nearest - this.supportRange);
    }
    v -= W.formation * (1 - this.urgency) * this.straying(tile); // at the end the center comes first
    v += W.whim * whim(state, unit, key);
    return v;
  }
}
