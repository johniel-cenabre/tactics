// Player preferences that outlive a match. Kept in localStorage when available and
// in memory otherwise.

const STORAGE_KEY = 'tactics.preferences';

export const DEFAULTS = {
  volume: 0.6,         // sound effects; 0 is silent
  musicVolume: 0.4,    // likewise
  speed: 1,            // 1 or 2
  chooseFacing: false, // pick the facing by hand at the end of every turn
  tips: true,
  seenTips: [],
};

export function loadPreferences() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}

export function savePreferences(preferences) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* ignore quota / private mode */
  }
  return preferences;
}
