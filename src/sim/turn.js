// Turn/initiative system: level-ups, end-of-turn upkeep (buff/debuff ticks, MP
// regen, poison, base/center level-ups), initiative advance, and win/timeout
// checks. Emits events; the controller sequences animations around them.

import { hurtLinked } from './combat.js';
import { takeDamage } from './mp-shield.js';
import { getEffectiveStat, growLevel } from './unit.js';
import { countDownEffects, effectTotal } from './temp-effects.js';
import { TileType } from '../world/tile-types.js';
import { getCenterTiles } from '../world/worldgen.js';
import { buildInitiativeOrder, handleUnitDeath } from './summon.js';
import { recordGameOver } from './records.js';
import { evaluateStory } from './story.js';
import { turnBack } from './transform.js';

export function levelUpUnit(ctx, unit) {
  if (unit.level >= 3) return;
  growLevel(unit);
  ctx.emit('levelUp', { unit, level: unit.level });
  ctx.emit('unitStatsChanged', { unit });
}

/** On to the next living unit; after the last one a new round starts, ordered by everyone's speed as it is now. */
function passTurn(state) {
  const { initiativeOrder: ids, currentTurnIndex: now } = state;
  const next = ids.findIndex((id, i) => i > now && state.getUnitById(id)?.hp > 0);
  state.currentTurnIndex = Math.max(0, next);
  if (next >= 0) return;
  state.round++;
  state.initiativeOrder = buildInitiativeOrder(state);
}

/** Advance to the next living unit. Returns turn payload for the controller to
 *  emit after death animations; may end the game by turn limit synchronously. */
export function endTurn(ctx) {
  const { state } = ctx;
  if (!state.initiativeOrder.length) return;

  const currentUnit = state.getActiveUnit();
  if (currentUnit) countDownEffects(currentUnit);
  if (currentUnit?.trueForm && currentUnit.hp > 0 && !currentUnit.tempBuffs.some((e) => e.form)) {
    turnBack(currentUnit);
    ctx.emit('unitTransformed', { unit: currentUnit });
  }
  if (currentUnit && currentUnit.hp > 0) {
    // 0.15 MP per INT, counted in hundredths: what does not make a whole MP waits for the next turn.
    const owed = (currentUnit.mpOwed ?? 0) + getEffectiveStat(currentUnit, 'int') * 15;
    currentUnit.mpOwed = owed % 100;
    currentUnit.mp = Math.min(currentUnit.maxMp, currentUnit.mp + Math.floor(owed / 100));
    // HP can only have gone down here because a buff ran out, which is no hit.
    ctx.emit('unitStatsChanged', { unit: currentUnit, selfCost: true });
  }
  if (currentUnit && currentUnit.hp > 0) {
    const gx = currentUnit.x;
    const gy = currentUnit.y;
    if (state.world.type[gy][gx] === TileType.CENTER && currentUnit.level === 1) levelUpUnit(ctx, currentUnit);
    const enemyBase = currentUnit.player === 1 ? TileType.BASE_TOP : TileType.BASE_BOTTOM;
    if (state.world.type[gy][gx] === enemyBase && currentUnit.level === 2) levelUpUnit(ctx, currentUnit);
  }

  state.turnCount++;
  if (state.turnCount >= state.settings.maxTurns) {
    endGameByTurnLimit(ctx);
    return;
  }

  passTurn(state);

  // Poison tick at start of the next unit's turn (may kill and skip forward).
  for (let cur = state.getActiveUnit(); cur && cur.hp > 0; cur = state.getActiveUnit()) {
    const value = effectTotal(cur.tempDebuffs, 'poison');
    if (value <= 0) break;
    takeDamage(cur, value);
    ctx.emit('floatingText', { gx: cur.x, gy: cur.y, text: String(value), kind: 'poison' });
    ctx.emit('unitStatsChanged', { unit: cur });
    hurtLinked(ctx, cur, value, null);
    if (cur.hp > 0) break;
    handleUnitDeath(ctx, cur, null);
    passTurn(state);
  }

  // Start-of-turn auto-heal buff.
  const starting = state.getActiveUnit();
  if (starting && starting.hp > 0) {
    const healAmt = effectTotal(starting.tempBuffs, 'heal');
    if (healAmt > 0) {
      const before = starting.hp;
      starting.hp = Math.min(starting.maxHp, starting.hp + healAmt);
      const applied = starting.hp - before;
      if (applied > 0) {
        ctx.emit('floatingText', { gx: starting.x, gy: starting.y, text: `+${applied}`, kind: 'heal' });
        ctx.emit('unitStatsChanged', { unit: starting });
      }
    }
  }

  state.currentPlayer = starting && starting.hp > 0 ? starting.player : 1;
  state.hasMoved = false;
  state.hasAttacked = false;
  state.lastMove = null;

  return {
    unit: state.getActiveUnit(),
    currentPlayer: state.currentPlayer,
    turnCount: state.turnCount,
  };
}

export function checkGameOver(ctx) {
  const { state } = ctx;
  if (state.phase !== 'playing') return;
  if (state.story) {
    const result = evaluateStory(state);
    if (result.outcome === 'win') declareWinner(ctx, 1, result.title, 'win');
    else if (result.outcome === 'lose') declareWinner(ctx, 2, result.title, 'lose');
    return;
  }
  const p1Alive = state.getLivingUnitsForPlayer(1).length > 0;
  const p2Alive = state.getLivingUnitsForPlayer(2).length > 0;
  if (!p1Alive) declareWinner(ctx, 2);
  else if (!p2Alive) declareWinner(ctx, 1);
}

export function endGameByTurnLimit(ctx) {
  const { state } = ctx;
  if (state.story) {
    const result = evaluateStory(state);
    if (result.outcome === 'win') {
      declareWinner(ctx, 1, result.title || 'Victory — you held out!', 'win');
    } else {
      declareWinner(ctx, 2, 'Defeat — time ran out.', 'lose');
    }
    return;
  }
  const world = state.world;
  const centerTiles = getCenterTiles(world);
  const centerKeys = new Set(centerTiles.map((c) => c.gy * world.w + c.gx));
  const onCenter = (p) => state.getLivingUnitsForPlayer(p).filter((u) => centerKeys.has(u.y * world.w + u.x)).length;
  const totalHp = (p) => state.getLivingUnitsForPlayer(p).reduce((sum, u) => sum + u.hp, 0);
  const p1OnCenter = onCenter(1);
  const p2OnCenter = onCenter(2);
  let winningPlayer = null;
  let title;
  if (p1OnCenter > p2OnCenter) {
    winningPlayer = 1;
    title = `Time's up! ${playerLabel(state, 1)} wins! (${p1OnCenter} vs ${p2OnCenter} units on center base)`;
  } else if (p2OnCenter > p1OnCenter) {
    winningPlayer = 2;
    title = `Time's up! ${playerLabel(state, 2)} wins! (${p2OnCenter} vs ${p1OnCenter} units on center base)`;
  } else {
    const p1TotalHp = totalHp(1);
    const p2TotalHp = totalHp(2);
    if (p1TotalHp > p2TotalHp) {
      winningPlayer = 1;
      title = `Time's up! Draw on center — ${playerLabel(state, 1)} wins on total HP (${p1TotalHp} vs ${p2TotalHp})`;
    } else if (p2TotalHp > p1TotalHp) {
      winningPlayer = 2;
      title = `Time's up! Draw on center — ${playerLabel(state, 2)} wins on total HP (${p2TotalHp} vs ${p1TotalHp})`;
    } else {
      title = `Draw! (equal units on center: ${p1OnCenter}, equal HP)`;
    }
  }
  declareWinner(ctx, winningPlayer, title);
}

function playerLabel(state, player) {
  return state.playerNames[player] || `Player ${player}`;
}

function declareWinner(ctx, winningPlayer, titleOverride, outcomeOverride) {
  const { state } = ctx;
  if (state.phase === 'gameover') return;
  state.phase = 'gameover';
  for (const u of state.units) if (u.trueForm) turnBack(u); // the results are about who they really are
  const table = recordGameOver(state.units, winningPlayer);
  let outcome = outcomeOverride || null;
  if (outcome == null && state.story) {
    outcome = winningPlayer === 1 ? 'win' : 'lose';
  }
  ctx.emit('gameOver', {
    winner: winningPlayer,
    title: titleOverride != null ? titleOverride : `${playerLabel(state, winningPlayer)} wins!`,
    classRecord: table,
    outcome,
    stageId: state.story?.stageId || null,
  });
}

export { playerLabel };
