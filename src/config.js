// Central configuration: immutable constants and the mutable runtime settings
// that the mode-select screen tweaks before a match starts.

/** Fixed rendering / gameplay constants. */
export const TILE_SIZE = 0.95;
export const BASE_HEIGHT = 0.35;

/** Tiles a unit can walk in one turn: the same start for everyone, plus a share of its AGI. */
export const BASE_MOVES = 4;
export const MOVES_PER_AGI = 0.48;

/** A level-up multiplies the stats, max HP and max MP by this, rounded up. */
export const LEVEL_GROWTH = 1.1;
/** It also restores this share of max HP and max MP, rounded up. */
export const LEVEL_RESTORE = 0.24;

/** Each hero can be drafted once, so two full armies have to fit the roster. */
export const MAX_UNITS_PER_ARMY = 12;

/** Default match settings. Cloned into a mutable settings object at boot. */
export const DEFAULT_SETTINGS = {
  gridW: 35,
  gridH: 25,
  centerPlazaRadius: 0.29,
  maxTurns: 200,
  draftPicksPerPlayer: 7,
  moveDurationMs: 300,
};

/** Preset dimensions for the PvP "short" map. */
export const SHORT_MAP = {
  gridW: 27,
  gridH: 15,
  centerPlazaRadius: 0.35,
  maxTurns: 100,
};

const TURNS_PER_EXTRA_UNIT = 20;

/**
 * Unit turns before time runs out. The limit counts every unit's turn, so armies above
 * the standard size get more of them; otherwise each hero would act fewer times.
 * @param {number} [standard] the limit for a standard army on this map
 */
export function turnLimit(armySize, standard = DEFAULT_SETTINGS.maxTurns) {
  return standard + Math.max(0, armySize - DEFAULT_SETTINGS.draftPicksPerPlayer) * TURNS_PER_EXTRA_UNIT;
}

/** Online play: how long a player has for one hero's turn and for one draft pick. */
export const ONLINE_TURN_SECONDS = 45;
export const ONLINE_PICK_SECONDS = 30;
/** Letting this many turns or picks in a row go by untouched loses the match. */
export const MAX_MISSED_TURNS = 3;

export const DEV_MODE =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.search.includes('dev=1'));

/** Create a fresh mutable settings object from the defaults. */
export function createSettings(overrides = {}) {
  return { ...DEFAULT_SETTINGS, ...overrides };
}
