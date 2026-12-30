// Turn order, death and reanimation.
//
// Death is a pure state change that emits events: 'unitDied' (the renderer plays the
// topple animation). Reanimate raises the freshest corpse on the caster's side.

import { isWalkable } from '../world/grid.js';
import { defaultFacing, getEffectiveStat } from './unit.js';
import { onLoan } from './temp-effects.js';
import { recordClassKill } from './records.js';
import { turnBack } from './transform.js';

/** Sorts the quicker unit first. */
const bySpeed = (a, b) => getEffectiveStat(b, 'agi') - getEffectiveStat(a, 'agi')
  || getEffectiveStat(b, 'dex') - getEffectiveStat(a, 'dex');

export function buildInitiativeOrder(state) {
  return state.getLivingUnits().sort(bySpeed).map((u) => u.id);
}

/**
 * Give a unit that joins during a round its place by speed among those still to act.
 * Everyone else keeps their turn; a unit quicker than the active one waits for the next round.
 */
function joinInitiative(state, unit) {
  const active = state.getActiveUnit();
  const ids = state.initiativeOrder.filter((id) => state.getUnitById(id)?.hp > 0);
  const now = ids.indexOf(active.id);
  const quickerThan = (id) => bySpeed(unit, state.getUnitById(id)) < 0;
  const slower = ids.findIndex((id, i) => i > now && quickerThan(id));
  const place = quickerThan(active.id) ? now : slower < 0 ? ids.length : slower;
  ids.splice(place, 0, unit.id);
  state.initiativeOrder = ids;
  state.currentTurnIndex = ids.indexOf(active.id);
}

/** Where a raised unit appears: on its own corpse, or beside the caster if that tile is taken. */
function risingTile(state, caster, corpse) {
  const beside = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => ({ x: caster.x + dx, y: caster.y + dy }));
  return [corpse, ...beside].find(({ x, y }) => isWalkable(state.world, x, y) && !state.getUnitAtTile(x, y)) ?? null;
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

/** Kill a unit: update the bookkeeping and emit events. */
export function handleUnitDeath(ctx, unit, killer) {
  const { state } = ctx;
  if (unit.trueForm) turnBack(unit);
  state.removeUnitFromTileIndex(unit);
  if (!unit.isReanimated) state.deadCorpseCount++;
  unit.deathOrder = ++state.deathOrderSeq;
  recordClassKill(killer, unit);
  ctx.emit('floatingText', { gx: unit.x, gy: unit.y, text: 'DEAD', kind: 'damage' });
  ctx.emit('unitDied', { unit, killer });
}
