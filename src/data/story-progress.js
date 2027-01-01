// Local story-mode progress: the highest unlocked stage (0-based), the stars earned
// on each stage, the cutscenes already shown and the chosen CPU strength.

import { AI_DIFFICULTY, DEFAULT_STORY_DIFFICULTY } from './ai-config.js';

const STORAGE_KEY = 'tactics.story.unlocked';
const DIFFICULTY_KEY = 'tactics.story.difficulty';
const STARS_KEY = 'tactics.story.stars';
const SCENES_KEY = 'tactics.story.scenes';

/** @returns {Record<string, string[]>} star ids earned so far, by stage id */
export function getStars() {
  try {
    return JSON.parse(localStorage.getItem(STARS_KEY) || '{}');
  } catch {
    return {};
  }
}

/** Stars add up over attempts: each goal only has to be met once. */
export function addStars(stageId, earned) {
  const all = getStars();
  all[stageId] = [...new Set([...(all[stageId] || []), ...earned])];
  try {
    localStorage.setItem(STARS_KEY, JSON.stringify(all));
  } catch {
    /* ignore quota / private mode */
  }
  return all;
}

/** @returns {string[]} cutscenes the player has seen, as `<stage id>/before` or `<stage id>/after` */
export function getSeenScenes() {
  try {
    return JSON.parse(localStorage.getItem(SCENES_KEY) || '[]');
  } catch {
    return [];
  }
}

export function markSceneSeen(id) {
  const all = [...new Set([...getSeenScenes(), id])];
  try {
    localStorage.setItem(SCENES_KEY, JSON.stringify(all));
  } catch {
    /* ignore quota / private mode */
  }
  return all;
}

export function getStoryDifficulty() {
  try {
    const level = localStorage.getItem(DIFFICULTY_KEY);
    return AI_DIFFICULTY[level] ? level : DEFAULT_STORY_DIFFICULTY;
  } catch {
    return DEFAULT_STORY_DIFFICULTY;
  }
}

export function saveStoryDifficulty(level) {
  try {
    localStorage.setItem(DIFFICULTY_KEY, level);
  } catch {
    /* ignore quota / private mode */
  }
  return level;
}

export function getUnlockedStageIndex() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.floor(n);
  } catch {
    return 0;
  }
}

/** Unlock the stage at `index` (and everything before it). */
export function unlockStage(index) {
  const next = Math.max(0, Math.floor(Number(index) || 0));
  const cur = getUnlockedStageIndex();
  if (next <= cur) return cur;
  try {
    localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    /* ignore quota / private mode */
  }
  return next;
}

/** After winning stage at `wonIndex`, unlock the next one. */
export function unlockNextAfter(wonIndex) {
  return unlockStage((wonIndex | 0) + 1);
}
