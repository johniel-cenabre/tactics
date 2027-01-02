// Unit factory + stat helpers. A "unit" is a plain object (an entity of stat +
// position + status components); these helpers keep its shape consistent and
// compute effective stats including temporary buffs/debuffs.

import { BASE_MOVES, LEVEL_GROWTH, LEVEL_RESTORE, MOVES_PER_AGI } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { getSkillEffectDisplayTitle } from '../data/skills.js';
import { effectTotal, onLoan } from './temp-effects.js';

/** Team-default facing as a grid vector: P1 (bottom) looks up, P2 (top) looks down. */
export function defaultFacing(player) {
  return player === 1 ? { dx: 0, dy: -1 } : { dx: 0, dy: 1 };
}

/** Facing vector (components in {-1,0,1}) pointing from one tile toward another. */
export function facingToward(fromX, fromY, toX, toY) {
  const dx = Math.sign(toX - fromX);
  const dy = Math.sign(toY - fromY);
  if (dx === 0 && dy === 0) return null;
  return { dx, dy };
}

/** Create a live unit object from a class template, grown to its level. */
export function createUnit({ id, player, classKey, x, y, level = 1, tag = null }) {
  const template = CLASSES[classKey];
  const unit = {
    id,
    player,
    x,
    y,
    level: 1,
    tag,
    facing: defaultFacing(player),
    name: template.name,
    class: classKey,
    hp: template.hp,
    maxHp: template.maxHp,
    mp: template.mp,
    maxMp: template.maxMp,
    str: template.str,
    agi: template.agi,
    vit: template.vit,
    dex: template.dex,
    luk: template.luk,
    int: template.int,
    range: template.range,
    // runtime-only fields added lazily: tempBuffs, tempDebuffs, isReanimated, deathOrder, downed
  };
  while (unit.level < level) growLevel(unit);
  return unit;
}

/** One level up: everything grows, and part of the HP and MP comes back. */
export function growLevel(unit) {
  unit.level += 1;
  const grown = (v) => Math.max(1, Math.ceil(v * LEVEL_GROWTH));
  for (const [left, full] of [['hp', 'maxHp'], ['mp', 'maxMp']]) {
    const loan = onLoan(unit, full);
    unit[full] = grown(unit[full] - loan) + loan;
    unit[left] = Math.min(unit[full], unit[left] + Math.ceil(unit[full] * LEVEL_RESTORE));
  }
  for (const shape of [unit, unit.trueForm]) { // whoever is in another shape grows in both
    if (!shape) continue;
    for (const key of STAT_KEYS) shape[key] = grown(shape[key]);
    if (shape.range > 3) shape.range = grown(shape.range);
  }
  if (unit.trueForm) unit.trueForm.maxHp = grown(unit.trueForm.maxHp);
}

/** Base stat plus every buff, less every debuff; never below zero. */
export function getEffectiveStat(unit, key) {
  return Math.max(0, (unit[key] ?? 0) + effectTotal(unit.tempBuffs, key) - effectTotal(unit.tempDebuffs, key));
}

/** Tiles the unit can walk this turn. Without any AGI left (Meteor Kick) it is pinned down. */
export function moveTiles(unit) {
  const agi = getEffectiveStat(unit, 'agi');
  return agi > 0 ? BASE_MOVES + Math.floor(agi * MOVES_PER_AGI) : 0;
}

/** HTML snippet showing base plus buff/debuff deltas (for UI stat rows). */
export function formatStatWithBuffs(unit, key) {
  const buff = effectTotal(unit.tempBuffs, key);
  const debuff = effectTotal(unit.tempDebuffs, key);
  let html = String(unit[key] ?? 0);
  if (buff > 0) html += ` <span class="stat-val-buff">+${buff}</span>`;
  if (debuff > 0) html += ` <span class="stat-val-debuff">-${debuff}</span>`;
  return html;
}

/** Alive, or down for a moment and about to get up again (Endure). */
export function isInFight(unit) {
  return !!unit && (unit.hp > 0 || !!unit.downed);
}

export function isLowHp(unit) {
  return unit && unit.hp > 0 && unit.hp <= unit.maxHp * 0.25;
}

export const STAT_KEYS = ['str', 'agi', 'vit', 'dex', 'luk', 'int'];

/** UI-facing buff/debuff entries, one per effect the unit carries. */
export function unitStatusEffects(unit) {
  return { buffs: statusEntries(unit?.tempBuffs), debuffs: statusEntries(unit?.tempDebuffs) };
}

function statusEntries(effects = []) {
  return effects
    .filter((e) => e.effectKey)
    .map((e) => ({ name: getSkillEffectDisplayTitle(e.effectKey), detail: statusDetail(e) }));
}

function statusDetail({ poison, heal, form, mpShield, rest, links, str }) {
  if (poison > 0) return `${poison} dmg/turn`;
  if (heal > 0) return `${heal} HP/turn`;
  return [form && CLASSES[form].name, mpShield && 'MP as HP', rest && 'loses next turn', links && `+${str} STR`].filter(Boolean).join(', ');
}

/** Plain serializable snapshot for the UI store (no functions/meshes). */
export function unitSummary(unit) {
  if (!unit) return null;
  const stats = {};
  for (const k of STAT_KEYS) stats[k] = formatStatWithBuffs(unit, k);
  const { buffs, debuffs } = unitStatusEffects(unit);
  return {
    id: unit.id,
    player: unit.player,
    name: unit.name,
    class: unit.class,
    level: unit.level,
    hp: unit.hp,
    maxHp: unit.maxHp,
    mp: unit.mp,
    maxMp: unit.maxMp,
    range: unit.range,
    lowHp: isLowHp(unit),
    poison: effectTotal(unit.tempDebuffs, 'poison'),
    autoHeal: effectTotal(unit.tempBuffs, 'heal'),
    buffs,
    debuffs,
    statsHtml: stats,
  };
}
