// Turn order, death and reanimation.
//
// Death is a pure state change that emits events: 'unitDied' (the renderer plays the
// topple animation). Reanimate raises the freshest corpse on the caster's side.

import { isWalkable } from '../world/grid.js';
import { defaultFacing, getEffectiveStat, isInFight } from './unit.js';
import { clearEffects, endures, onLoan } from './temp-effects.js';
import { recordClassKill } from './records.js';
import { turnBack } from './transform.js';

/** Whoever took another shape keeps their own place in the turn order: going from last to first would give them two turns in a row. */
const ownStat = (unit, key) => getEffectiveStat({ ...unit, ...unit.trueForm }, key);

/** Sorts the quicker unit first. */
const bySpeed = (a, b) => ownStat(b, 'agi') - ownStat(a, 'agi') || ownStat(b, 'dex') - ownStat(a, 'dex');

export function buildInitiativeOrder(state) {
  return state.units.filter(isInFight).sort(bySpeed).map((u) => u.id);
}

/**
 * Give a unit that joins during a round its place by speed among those still to act.
 * Everyone else keeps their turn; a unit quicker than the active one waits for the next round.
 */
function joinInitiative(state, unit) {
  const active = state.getTurnUnit();
  const ids = state.initiativeOrder.filter((id) => isInFight(state.getUnitById(id)));
  const now = ids.indexOf(active.id);
  const quickerThan = (id) => bySpeed(unit, state.getUnitById(id)) < 0;
  const slower = ids.findIndex((id, i) => i > now && quickerThan(id));
  const place = quickerThan(active.id) ? now : slower < 0 ? ids.length : slower;
  ids.splice(place, 0, unit.id);
  state.initiativeOrder = ids;
  state.currentTurnIndex = ids.indexOf(active.id);
}

/** Where a fallen unit gets up: where it lies, or beside the caster if that tile is taken. */
function risingTile(state, caster, corpse) {
  const beside = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => ({ x: caster.x + dx, y: caster.y + dy }));
  return [corpse, ...beside].find(({ x, y }) => isWalkable(state.world, x, y) && !state.getUnitAtTile(x, y)) ?? null;
}

/** Whom a caster would raise: the last of their own side to fall, or else the last enemy. Nobody rises twice. */
export function nextToRise(units, caster) {
  const fallen = units.filter((u) => u.hp <= 0 && !u.downed && !u.isReanimated);
  const own = fallen.filter((u) => u.player === caster.player);
  return (own.length ? own : fallen).sort((a, b) => (b.deathOrder ?? 0) - (a.deathOrder ?? 0))[0] ?? null;
}

/** The tile where that would happen, if there is somebody to raise and room for them. */
export function risingPlace(state, caster) {
  const corpse = nextToRise(state.units, caster);
  return corpse && risingTile(state, caster, corpse);
}

/** Bring a fallen unit back, a little weaker, on the caster's side. */
export function reanimateDeadUnit(ctx, caster, corpse) {
  const { state } = ctx;
  if (!state.units.includes(corpse)) return null;
  state.removeUnit(corpse);
  state.deadCorpseCount = Math.max(0, state.deadCorpseCount - 1);
  ctx.emit('unitRemoved', { unit: corpse });
  const tile = risingTile(state, caster, corpse);
  if (!tile) return null;

  const weaker = (v) => Math.max(1, Math.floor(((v || 0) * 6) / 7));
  const maxHp = weaker(corpse.maxHp - onLoan(corpse, 'maxHp'));
  const maxMp = weaker(corpse.maxMp - onLoan(corpse, 'maxMp'));
  const { name, level, range, str, agi, vit, dex, luk, int } = corpse;
  const raised = {
    id: state.ids.next(), player: caster.player, x: tile.x, y: tile.y, facing: defaultFacing(caster.player),
    name: `Reanimated ${name}`, class: corpse.class, level, range,
    hp: maxHp, maxHp, mp: maxMp, maxMp,
    str: weaker(str), agi: weaker(agi), vit: weaker(vit), dex: weaker(dex), luk: weaker(luk), int: weaker(int),
    isReanimated: true,
  };
  state.addUnit(raised);
  joinInitiative(state, raised);
  ctx.emit('unitSummoned', { unit: raised });
  ctx.emit('initiativeChanged', {});
  return raised;
}

/** Whoever endured a deadly blow stands up with 1 HP. Returns whether there was room to. */
export function getUp(ctx, unit) {
  const { state } = ctx;
  const tile = risingTile(state, unit, unit);
  if (!tile) return false;
  Object.assign(unit, { x: tile.x, y: tile.y, hp: 1, downed: false });
  state.updateUnitTileIndex(unit);
  ctx.emit('unitGotUp', { unit });
  ctx.emit('floatingText', { gx: unit.x, gy: unit.y, text: 'Endure', kind: 'buff' });
  ctx.emit('unitStatsChanged', { unit });
  return true;
}

/** Kill a unit, unless it endures: update the bookkeeping and emit events. */
export function handleUnitDeath(ctx, unit, killer) {
  const { state } = ctx;
  if (unit.trueForm) turnBack(unit);
  state.removeUnitFromTileIndex(unit);
  if (endures(unit)) {
    unit.downed = true;
    clearEffects(unit);
    unit.hp = 0; // whatever its effects gave back
    ctx.emit('unitDowned', { unit });
    return;
  }
  if (!unit.isReanimated) state.deadCorpseCount++;
  unit.deathOrder = ++state.deathOrderSeq;
  recordClassKill(killer, unit);
  ctx.emit('floatingText', { gx: unit.x, gy: unit.y, text: 'DEAD', kind: 'damage' });
  ctx.emit('unitDied', { unit, killer });
}
