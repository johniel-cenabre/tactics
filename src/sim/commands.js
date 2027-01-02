// GameController: the single command bus. Human input, AI, and the network all
// produce the same intent objects and call `dispatch`. The controller applies
// them to the pure sim, draws any RNG through the shared seeded generator (so
// both online peers and tests agree), emits events for presentation, and gates
// turn flow on the optional animator's promises.
//
// Intents:
//   { type: 'move',      unitId, toGx, toGy }
//   { type: 'undoMove',  unitId }                  (until the unit acts)
//   { type: 'attack',    unitId, targetId }
//   { type: 'skill',     unitId, targetId, skillIndex }
//   { type: 'endTurn',   unitId, facing? }
//   { type: 'draftPick', classKey }
//   { type: 'draftPlace', gx, gy }
//   { type: 'timeUp',    classKey? }               (online only: the clock ran out)
//
// Online, every intent also carries `at`: the turn it was meant for (state.turnId()).

import { getPath, hasLineOfSight } from '../world/grid.js';
import { MAX_MISSED_TURNS } from '../config.js';
import { facingToward, moveTiles } from './unit.js';
import { computeStrikes, applyDamage } from './combat.js';
import { getAvailableSkills, getSkillTargetTiles, applySkillEffect } from './skills.js';
import { strikeCount, updateLinks } from './temp-effects.js';
import { endTurn as simEndTurn, checkGameOver, forfeit } from './turn.js';
import { buildInitiativeOrder, nextToRise, reanimateDeadUnit, handleUnitDeath } from './summon.js';
import { tryCollectPowerup, spawnPowerup } from './powerups.js';
import { pickClass as draftPickClass, placeUnit as draftPlaceUnit, getCurrentDraftPlayer } from './draft.js';

export class GameController {
  constructor(state, events) {
    this.state = state;
    this.events = events;
    this.animator = null;
    this._chain = Promise.resolve();
    this._deathAnims = [];

    this.ctx = {
      state,
      rng: state.rng,
      emit: (type, payload) => events.emit(type, payload),
      onDeath: (victim, killer) => this._onDeath(victim, killer),
    };

    events.on('unitDied', ({ unit }) => {
      this._deathAnims.push(this._anim('animateDeath', unit));
    });
    events.on('unitDowned', ({ unit }) => {
      this._deathAnims.push(this._anim('animateDeath', unit));
    });
    events.on('unitGotUp', ({ unit }) => {
      this._deathAnims.push(this._anim('animateGetUp', unit));
    });
    events.on('powerupCheck', ({ unit }) => {
      if (unit && unit.hp > 0) tryCollectPowerup(this.ctx, unit);
    });
  }

  setAnimator(animator) {
    this.animator = animator;
  }

  _onDeath(victim, killer) {
    // Delegate to the summon/death system (handles cascade + events).
    handleUnitDeath(this.ctx, victim, killer);
  }

  async _anim(method, ...args) {
    if (this.animator && typeof this.animator[method] === 'function') {
      try {
        await this.animator[method](...args);
      } catch (err) {
        console.error(`[animator] ${method}`, err);
      }
    }
  }

  /** Whether the match this unit belongs to was left or restarted while it was being animated. */
  _isGone(unit) {
    return this.state.getUnitById(unit.id) !== unit;
  }

  async _awaitDeathAnims() {
    if (this._deathAnims.length === 0) return;
    const pending = this._deathAnims;
    this._deathAnims = [];
    await Promise.all(pending);
  }

  async _resolveDeathsAndCheckGameOver() {
    await this._awaitDeathAnims();
    for (const unit of updateLinks(this.state.units)) this.events.emit('unitStatsChanged', { unit });
    checkGameOver(this.ctx);
  }

  /**
   * Serialize intents so animations never overlap. Returns a promise.
   * @param {1|2} [sender] an online player, whose intents only count on their own turn
   */
  dispatch(intent, sender) {
    const run = () => (this._isDue(intent, sender) ? this._apply(intent) : undefined);
    this._chain = this._chain.then(run, run);
    return this._chain;
  }

  /** Whether it is the sender's turn, and still the turn the intent was meant for. */
  _isDue(intent, sender) {
    return (sender == null || sender === this.playerToAct()) && (intent?.at == null || intent.at === this.state.turnId());
  }

  /** Resolves once everything dispatched so far has been carried out. */
  get settled() {
    return this._chain;
  }

  playerToAct() {
    return this.state.phase === 'draft' ? this.currentDraftPlayer : this.state.getActiveUnit()?.player;
  }

  async _apply(intent) {
    if (intent?.type === 'timeUp') return this._timeUp(intent);
    const player = this.playerToAct();
    if (player) this.state.missedTurns[player] = 0;
    switch (intent?.type) {
      case 'move': return this._move(intent);
      case 'undoMove': return this._undoMove(intent);
      case 'attack': return this._attack(intent);
      case 'skill': return this._skill(intent);
      case 'endTurn': return this._endTurn(intent);
      case 'draftPick': return this._draftPick(intent);
      case 'draftPlace': return this._draftPlace(intent);
      default: console.warn('[dispatch] unknown intent', intent);
    }
  }

  // --- Playing-phase intents ---

  async _move(intent) {
    const { state } = this;
    const unit = state.getUnitById(intent.unitId);
    if (!unit || unit.hp <= 0 || state.hasMoved) return;
    if (unit !== state.getActiveUnit()) return;
    const path = getPath(state.world, unit.x, unit.y, intent.toGx, intent.toGy, state.units, unit);
    if (!path || path.length <= 1 || path.length - 1 > moveTiles(unit)) return;
    if (state.getUnitAtTile(intent.toGx, intent.toGy)) return;

    const fromGx = unit.x;
    const fromGy = unit.y;
    const fromFacing = unit.facing;
    await this._anim('animateMove', unit, path);
    if (this._isGone(unit)) return;
    const last = path[path.length - 1];
    const prev = path[path.length - 2];
    unit.x = last.x;
    unit.y = last.y;
    // Face the direction of the final step (matches the walk animation).
    unit.facing = facingToward(prev.x, prev.y, last.x, last.y) || unit.facing;
    state.updateUnitTileIndex(unit, fromGx, fromGy);
    state.hasMoved = true;
    const gems = state.powerups.size;
    tryCollectPowerup(this.ctx, unit);
    // A collected gem cannot be given back, so that move is final.
    const canUndo = !state.hasAttacked && state.powerups.size === gems;
    state.lastMove = canUndo ? { unitId: unit.id, gx: fromGx, gy: fromGy, facing: fromFacing } : null;
    this.events.emit('unitMoved', { unit, from: { gx: fromGx, gy: fromGy }, to: { gx: unit.x, gy: unit.y }, path });
    if (state.story) await this._resolveDeathsAndCheckGameOver();
    if (state.phase !== 'playing') return;
    this._finishAction(unit);
  }

  _canAttack(unit, target) {
    const distance = Math.abs(unit.x - target.x) + Math.abs(unit.y - target.y);
    return target.player !== unit.player && distance <= (unit.range ?? 1)
      && hasLineOfSight(this.state.world, unit.x, unit.y, target.x, target.y);
  }

  async _undoMove(intent) {
    const { state } = this;
    const last = state.lastMove;
    const unit = state.getUnitById(intent.unitId);
    if (!unit || !last || last.unitId !== unit.id || state.hasAttacked) return;
    if (unit !== state.getActiveUnit()) return;
    const from = { gx: unit.x, gy: unit.y };
    unit.x = last.gx;
    unit.y = last.gy;
    unit.facing = last.facing;
    state.updateUnitTileIndex(unit, from.gx, from.gy);
    state.hasMoved = false;
    state.lastMove = null;
    this.events.emit('moveUndone', { unit, from });
    this.events.emit('actionResolved', { unit });
  }

  async _attack(intent) {
    const { state } = this;
    const unit = state.getUnitById(intent.unitId);
    const target = state.getUnitById(intent.targetId);
    if (!unit || unit.hp <= 0 || !target || target.hp <= 0 || state.hasAttacked) return;
    if (unit !== state.getActiveUnit() || !this._canAttack(unit, target)) return;

    // Turn to face the target before striking (the victim's own facing decides flanking).
    unit.facing = facingToward(unit.x, unit.y, target.x, target.y) || unit.facing;
    const strikes = computeStrikes(unit, target, state.rng);
    state.hasAttacked = true;
    state.lastMove = null;
    this.events.emit('unitAttack', { attacker: unit, target, strikes });
    await this._anim('animateAttack', unit, target, strikes, (strikeIndex) => {
      if (target.hp <= 0 || this._isGone(unit)) return;
      const s = strikes[strikeIndex];
      if (!s) return;
      applyDamage(this.ctx, { attacker: unit, victim: target, amount: s.damage, preHit: s.isHit });
    });
    if (this._isGone(unit)) return;
    await this._resolveDeathsAndCheckGameOver();
    await this._finishAction(unit);
  }

  async _skill(intent) {
    const { state } = this;
    const unit = state.getUnitById(intent.unitId);
    if (!unit || unit.hp <= 0 || state.hasAttacked) return;
    if (unit !== state.getActiveUnit()) return;

    const skills = getAvailableSkills(state, unit);
    const skill = skills[intent.skillIndex];
    if (!skill || skill.disabled) return;
    const target = state.getUnitById(intent.targetId ?? unit.id);
    if (!getSkillTargetTiles(state, unit, skill).some((t) => (t.targetUnit ?? unit) === target)) return;

    if (target.x !== unit.x || target.y !== unit.y) {
      unit.facing = facingToward(unit.x, unit.y, target.x, target.y) || unit.facing;
    }
    const payer = skill.lender ?? unit;
    payer.mp = Math.max(0, payer.mp - (skill.cost || 0));
    state.hasAttacked = true;
    state.lastMove = null;
    this.events.emit('unitSkill', { unit, target, skill });
    for (let left = strikeCount(unit, skill); left > 0 && unit.hp > 0 && target.hp > 0; left--) {
      await this._useSkill(unit, target, skill);
      if (this._isGone(unit)) return;
    }
    if (unit.hp > 0) tryCollectPowerup(this.ctx, unit); // a leap may have taken it to a gem
    await this._resolveDeathsAndCheckGameOver();
    await this._finishAction(unit);
  }

  async _useSkill(unit, target, skill) {
    const { state } = this;
    // Apply the effect at the animation's impact moment (like basic-attack onStrike)
    // so damage numbers + victim flinch land with the hit, not after the wind-down.
    let applied = false;
    const apply = () => {
      if (applied || this._isGone(unit)) return;
      applied = true;
      applySkillEffect(this.ctx, unit, target, skill, {
        reanimate: (summoner) => reanimateDeadUnit(this.ctx, summoner, nextToRise(state.units, summoner)),
        possess: (ally) => this._possess(unit, ally),
      });
    };
    await this._anim('animateSkill', unit, target, skill, apply);
    apply();
  }

  async _endTurn(intent) {
    const { state } = this;
    if (state.phase !== 'playing') return;
    const unit = state.getActiveUnit();
    if (intent.unitId != null && intent.unitId !== unit?.id) return;
    const { dx, dy } = intent.facing ?? {};
    if (unit && [dx, dy].every((d) => [-1, 0, 1].includes(d)) && (dx || dy)) {
      unit.facing = { dx, dy };
      this.events.emit('unitFacingChanged', { unit });
    }
    await this._doEndTurn();
  }

  /** The ally acts at once, in the caster's turn, as if it were their own. */
  _possess(unit, ally) {
    const { state } = this;
    state.possession = { unitId: ally.id, by: unit.id, hasMoved: state.hasMoved };
    Object.assign(state, { hasMoved: false, hasAttacked: false, lastMove: null });
    this.events.emit('controlPassed', { unit: ally });
  }

  /** The possessed ally is done: back to the caster, who may still walk if they had not. */
  async _returnControl() {
    const { state } = this, { by, hasMoved } = state.possession;
    const unit = state.getUnitById(by);
    Object.assign(state, { possession: null, hasMoved, hasAttacked: true, lastMove: null });
    this.events.emit('controlPassed', { unit });
    await this._finishAction(unit);
  }

  async _doEndTurn() {
    const { state } = this;
    if (state.possession) return this._returnControl();
    const turnPayload = simEndTurn(this.ctx);
    await this._resolveDeathsAndCheckGameOver();
    if (state.phase !== 'playing') return;
    this._maybeSpawnPowerups();
    if (turnPayload) this.events.emit('turnChanged', turnPayload);
    this.events.emit('afterEndTurn', { unit: state.getActiveUnit() });
  }

  async _finishAction(unit) {
    const { state } = this;
    if (state.phase !== 'playing') return;
    if (unit.hp <= 0) {
      await this._doEndTurn();
    } else if (state.hasMoved && state.hasAttacked) {
      this.events.emit('turnEndRequested', { unit });
    } else {
      this.events.emit('actionResolved', { unit });
    }
  }

  _maybeSpawnPowerups() {
    const { state } = this;
    const turnsLeft = state.settings.maxTurns - state.turnCount;
    for (const threshold of [30, 20, 10]) {
      if (turnsLeft <= threshold && !state.powerupSpawnedTurnsLeft[threshold]) {
        spawnPowerup(this.ctx, turnsLeft);
        state.powerupSpawnedTurnsLeft[threshold] = true;
      }
    }
  }

  /** Out of time: the hero's turn ends as it stands, or the draft goes on without the player. */
  async _timeUp({ classKey }) {
    const { state } = this, { draft, missedTurns } = state;
    const player = this.playerToAct(), drafting = state.phase === 'draft';
    if (!player || state.phase === 'gameover') return;
    if (drafting ? !draft.pendingClassKey : !state.hasMoved && !state.hasAttacked && !state.possession) missedTurns[player]++;
    this.events.emit('timeUp', { player, missed: missedTurns[player] });
    if (missedTurns[player] >= MAX_MISSED_TURNS) return forfeit(this.ctx, player);
    if (!drafting) {
      state.possession = null;
      return this._doEndTurn();
    }
    if (!draft.pendingClassKey) draftPickClass(this.ctx, classKey);
    const [nearest] = draft.placementTiles;
    if (nearest) draftPlaceUnit(this.ctx, nearest.gx, nearest.gy);
  }

  // --- Draft intents ---

  _draftPick(intent) {
    draftPickClass(this.ctx, intent.classKey);
  }

  _draftPlace(intent) {
    draftPlaceUnit(this.ctx, intent.gx, intent.gy);
  }

  // --- Transitions ---

  /** Begin the playing phase after the draft completes. */
  startPlaying() {
    const { state } = this;
    state.phase = 'playing';
    state.turnCount = 0;
    state.round = 1;
    state.lastMove = null;
    state.possession = null;
    state.initiativeOrder = buildInitiativeOrder(state);
    state.currentTurnIndex = 0;
    state.hasMoved = false;
    state.hasAttacked = false;
    const active = state.getActiveUnit();
    state.currentPlayer = active ? active.player : 1;
    this.events.emit('playingStarted', { unit: active, currentPlayer: state.currentPlayer });
    this.events.emit('turnChanged', { unit: active, currentPlayer: state.currentPlayer, turnCount: 0 });
  }

  get currentDraftPlayer() {
    return getCurrentDraftPlayer(this.state);
  }
}
