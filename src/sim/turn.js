// Turn/initiative system: level-ups, end-of-turn upkeep (buff/debuff ticks, MP
// regen, poison, base/center level-ups), initiative advance, and win/timeout
// checks. Emits events; the controller sequences animations around them.

import { hurtLinked, passToGuard } from './combat.js';
import { takeDamage } from './mp-shield.js';
import { getEffectiveStat, growLevel, isInFight } from './unit.js';
import { countDownEffects, effectTotal, lookOf, payTurn } from './temp-effects.js';
import { TileType } from '../world/tile-types.js';
import { centerStanding } from './center.js';
import { buildInitiativeOrder, getUp, handleUnitDeath } from './summon.js';
import { recordGameOver } from './records.js';
import { evaluateStory, holdsCenter, isStanding } from './story.js';
import { turnBack } from './transform.js';

export function levelUpUnit(ctx, unit) {
  if (unit.level >= 3) return;
  growLevel(unit);
  ctx.emit('levelUp', { unit, level: unit.level });
  ctx.emit('unitStatsChanged', { unit });
}

/**
 * On to the next unit that is still in the fight; after the last one a new round starts,
 * ordered by everyone's speed as it is now. Whoever endured a deadly blow gets up for it.
 */
function passTurn(ctx) {
  const { state } = ctx;
  const { initiativeOrder: ids, currentTurnIndex: now } = state;
  const next = ids.findIndex((id, i) => i > now && isInFight(state.getUnitById(id)));
  state.currentTurnIndex = Math.max(0, next);
  if (next < 0) {
    state.round++;
    state.initiativeOrder = buildInitiativeOrder(state);
  }
  const unit = state.getActiveUnit();
  if (unit?.downed && !getUp(ctx, unit)) passTurn(ctx);
}

/** Advance to the next living unit. Returns turn payload for the controller to
 *  emit after death animations; may end the game by turn limit synchronously. */
export function endTurn(ctx) {
  const { state } = ctx;
  if (!state.initiativeOrder.length) return;

  const currentUnit = state.getActiveUnit();
  if (currentUnit) {
    const look = lookOf(currentUnit);
    countDownEffects(currentUnit);
    if (currentUnit.trueForm && currentUnit.hp > 0 && !currentUnit.tempBuffs.some((e) => e.form)) turnBack(currentUnit);
    if (lookOf(currentUnit) !== look) ctx.emit('unitTransformed', { unit: currentUnit });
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

  passTurn(ctx);

  // Poison tick at start of the next unit's turn (may kill and skip forward).
  for (let cur = state.getActiveUnit(); cur && cur.hp > 0; cur = state.getActiveUnit()) {
    const value = effectTotal(cur.tempDebuffs, 'poison');
    if (value <= 0) break;
    const own = passToGuard(ctx, cur, value, null);
    takeDamage(cur, own);
    ctx.emit('floatingText', { gx: cur.x, gy: cur.y, text: String(own), kind: 'poison' });
    ctx.emit('unitStatsChanged', { unit: cur });
    hurtLinked(ctx, cur, own, null);
    if (cur.hp > 0) break;
    handleUnitDeath(ctx, cur, null);
    passTurn(ctx);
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

  if (starting && starting.hp > 0 && payTurn(starting)) {
    ctx.emit('floatingText', { gx: starting.x, gy: starting.y, text: 'Loses this turn', kind: 'debuff' });
    ctx.emit('unitStatsChanged', { unit: starting });
    return endTurn(ctx);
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
  const p1Alive = isStanding(state, 1);
  const p2Alive = isStanding(state, 2);
  if (!p1Alive && !p2Alive) declareWinner(ctx, null, 'Draw! Nobody is left standing.');
  else if (!p1Alive) declareWinner(ctx, 2);
  else if (!p2Alive) declareWinner(ctx, 1);
}

export function endGameByTurnLimit(ctx) {
  const { state } = ctx;
  if (state.story) {
    const result = evaluateStory(state);
    if (result.outcome === 'win') {
      declareWinner(ctx, 1, result.title || 'Victory — you held out!', 'win');
    } else {
      const lostCenter = holdsCenter(state.story) && centerStanding(state).winner !== 1;
      declareWinner(ctx, 2, lostCenter ? 'Defeat — you did not hold the center.' : 'Defeat — time ran out.', 'lose');
    }
    return;
  }
  const { winner, onCenter, totalHp } = centerStanding(state);
  if (!winner) {
    declareWinner(ctx, null, `Draw! (equal units on center: ${onCenter[1]}, equal HP)`);
    return;
  }
  const loser = 3 - winner, name = playerLabel(state, winner);
  declareWinner(ctx, winner, onCenter[winner] > onCenter[loser]
    ? `Time's up! ${name} wins! (${onCenter[winner]} vs ${onCenter[loser]} units on center base)`
    : `Time's up! Draw on center — ${name} wins on total HP (${totalHp[winner]} vs ${totalHp[loser]})`);
}

/** A player who left too many turns untouched loses, even during the draft. */
export function forfeit(ctx, player) {
  const label = (p) => playerLabel(ctx.state, p);
  declareWinner(ctx, 3 - player, `${label(3 - player)} wins! ${label(player)} ran out of time.`);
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
