// GameState: the single container for all *rules* state (the "entity store" plus
// match/turn/draft state). It holds plain data and cheap index maintenance only.
// All behavior lives in the systems (turn, combat, skills, ...) that operate on a
// GameState instance. Presentation state (selection, camera, meshes) lives
// elsewhere so the sim stays headless and deterministic.

import { IdGenerator } from '../core/ids.js';
import { Rng } from '../core/rng.js';
import { createSettings } from '../config.js';
import { DEFAULT_AI_DIFFICULTY } from '../data/ai-config.js';

export class GameState {
  constructor({ seed } = {}) {
    this.settings = createSettings();
    this.rng = new Rng(seed ?? Date.now());
    this.ids = new IdGenerator(1);

    /** @type {object|null} */
    this.world = null;

    // Entity store
    /** @type {object[]} master unit list (dead units remain until removed) */
    this.units = [];
    /** @type {Map<number, object>} */
    this.unitById = new Map();
    /** @type {Map<number, object>} living units keyed by tile key */
    this.unitAtTileKey = new Map();

    // Match / turn
    this.phase = 'draft'; // 'draft' | 'playing' | 'gameover'
    this.gameMode = 'pvp'; // 'pvp' | 'pvcpu' | 'cvcpu' | 'online' | 'story'
    this.turnCount = 0; // single unit turns; `round` counts full passes through the initiative
    this.round = 1;
    this.currentPlayer = 1;
    /** @type {number[]} unit ids in initiative order */
    this.initiativeOrder = [];
    this.currentTurnIndex = 0;
    this.hasMoved = false;
    this.hasAttacked = false;
    /**
     * While somebody under Possess acts in the turn of the unit that took them over.
     * @type {{ unitId: number, by: number, hasMoved: boolean }|null} `hasMoved`: whether that one had walked
     */
    this.possession = null;
    /** Where the active unit came from, while its move can still be taken back. */
    this.lastMove = null;

    // Death bookkeeping
    this.deadCorpseCount = 0;
    this.deathOrderSeq = 0;

    // Powerups (sim side: type only; meshes handled by renderer)
    /** @type {Map<number, { type: string }>} */
    this.powerups = new Map();
    this.powerupSpawnedTurnsLeft = { 30: false, 20: false, 10: false };

    // Draft sub-state
    this.draft = createDraftState();

    // Story-mode runtime (null outside story)
    /** @type {{ stageId: string, objectives: object, stageIndex: number }|null} */
    this.story = null;

    // Online sub-state
    this.localPlayerNumber = 1;
    this.playerNames = { 1: 'Player 1', 2: 'Player 2' };
    /** Turns or draft picks in a row each player let go by untouched. */
    this.missedTurns = { 1: 0, 2: 0 };

    // CPU strength and draft preference (mode-select controlled)
    this.aiDifficulty = DEFAULT_AI_DIFFICULTY;
    this.aiDraftPreference = 'auto';
  }

  tileKey(gx, gy) {
    return gy * this.world.w + gx;
  }

  // --- Entity index maintenance ---

  addUnit(unit) {
    this.units.push(unit);
    this.unitById.set(unit.id, unit);
    if (unit.hp > 0) this.unitAtTileKey.set(this.tileKey(unit.x, unit.y), unit);
    return unit;
  }

  getUnitById(id) {
    return this.unitById.get(id) || null;
  }

  getUnitAtTile(gx, gy) {
    const u = this.unitAtTileKey.get(this.tileKey(gx, gy));
    return u && u.hp > 0 ? u : null;
  }

  /** Move a unit's tile-index entry after its x/y changed. */
  updateUnitTileIndex(unit, prevGx, prevGy) {
    if (prevGx != null && prevGy != null) {
      const prevKey = this.tileKey(prevGx, prevGy);
      if (this.unitAtTileKey.get(prevKey) === unit) this.unitAtTileKey.delete(prevKey);
    }
    if (unit.hp > 0) this.unitAtTileKey.set(this.tileKey(unit.x, unit.y), unit);
  }

  removeUnitFromTileIndex(unit) {
    const key = this.tileKey(unit.x, unit.y);
    if (this.unitAtTileKey.get(key) === unit) this.unitAtTileKey.delete(key);
  }

  /** Fully remove a unit (used by reanimate consuming a corpse). */
  removeUnit(unit) {
    const idx = this.units.indexOf(unit);
    if (idx >= 0) this.units.splice(idx, 1);
    this.unitById.delete(unit.id);
    this.removeUnitFromTileIndex(unit);
  }

  rebuildIndexes() {
    this.unitById.clear();
    this.unitAtTileKey.clear();
    for (const u of this.units) {
      this.unitById.set(u.id, u);
      if (u.hp > 0) this.unitAtTileKey.set(this.tileKey(u.x, u.y), u);
    }
  }

  clearUnits() {
    this.units = [];
    this.unitById.clear();
    this.unitAtTileKey.clear();
    this.ids.reset(1);
    this.deadCorpseCount = 0;
    this.deathOrderSeq = 0;
  }

  // --- Queries ---

  getLivingUnits() {
    return this.units.filter((u) => u.hp > 0);
  }

  getLivingUnitsForPlayer(player) {
    return this.units.filter((u) => u.hp > 0 && u.player === player);
  }

  /** Full rounds that still fit before the turn limit. */
  roundsLeft() {
    const turns = this.settings.maxTurns - this.turnCount;
    return Math.ceil(turns / Math.max(1, this.getLivingUnits().length));
  }

  /** The unit whose turn it is. */
  getTurnUnit() {
    if (!this.initiativeOrder.length) return null;
    return this.getUnitById(this.initiativeOrder[this.currentTurnIndex]);
  }

  /** The unit to act now: whose turn it is, or whom it has possessed. */
  getActiveUnit() {
    return this.possession ? this.getUnitById(this.possession.unitId) : this.getTurnUnit();
  }

  /** Names the current turn or draft pick, to tell an intent meant for it from a late one. */
  turnId() {
    return this.phase === 'draft' ? `pick ${this.draft.pickIndex}` : `turn ${this.turnCount}`;
  }

  /** Whether the local human controls the current turn (mode-aware). */
  isHumanTurn() {
    return this.isLocalHuman(this.currentPlayer);
  }

  /** Whether a player is a human at this screen, rather than the CPU or an online opponent. */
  isLocalHuman(player) {
    return this.gameMode === 'online' ? player === this.localPlayerNumber : !this.isCPUPlayer(player);
  }

  isCPUPlayer(player) {
    return (this.gameMode === 'pvcpu' && player === 2)
      || (this.gameMode === 'story' && player === 2)
      || this.gameMode === 'cvcpu';
  }
}

export function createDraftState() {
  return {
    order: [], // snake pick order (player numbers)
    totalPicks: 0, // order.length; used for completion (supports solo draft)
    pickIndex: 0,
    pickCountByPlayer: { 1: 0, 2: 0 },
    availableClasses: new Set(),
    classOrder: [], // shuffled display order
    pendingClassKey: null, // class chosen, awaiting placement
    selectedClassKey: null, // UI card selection
    placementTiles: [], // [{gx,gy}] valid spawn tiles (sorted)
  };
}
