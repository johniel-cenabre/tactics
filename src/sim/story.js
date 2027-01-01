// Story-mode objective evaluation. Pure: reads state.story + units/turnCount.

import { getEnemyBaseTiles } from '../world/worldgen.js';
import { storyName } from '../data/cutscenes.js';
import { centerStanding } from './center.js';
import { isInFight } from './unit.js';

/** Whether a player still has anybody in the fight. */
export function isStanding(state, player) {
  return state.units.some((u) => u.player === player && isInFight(u));
}

export function findByTag(state, tag) {
  if (!tag) return null;
  return state.units.find((u) => u.tag === tag) || null;
}

function isOnTile(unit, tiles) {
  if (!unit || !tiles?.length) return false;
  return tiles.some((t) => (t.x | 0) === unit.x && (t.y | 0) === unit.y);
}

export function resolveReachTiles(state, obj) {
  if (obj?.tiles?.length) return obj.tiles;
  if (obj?.target === 'enemyBase' && state.world) {
    return getEnemyBaseTiles(state.world, 1).map((t) => ({ x: t.gx, y: t.gy }));
  }
  return [];
}

function winEliminate(state) {
  return !isStanding(state, 2);
}

function winBoss(state, obj) {
  const boss = findByTag(state, obj.tag || 'boss');
  return !boss || boss.hp <= 0;
}

function winSurvive(state) {
  return state.turnCount >= state.settings.maxTurns;
}

function winReach(state, obj) {
  const tiles = resolveReachTiles(state, obj);
  if (tiles.length === 0) return false;
  const by = obj.by === 'all' ? 'all' : 'any';
  let candidates;
  if (obj.unitTag) {
    const u = findByTag(state, obj.unitTag);
    candidates = u && u.hp > 0 && u.player === 1 ? [u] : [];
  } else {
    candidates = state.units.filter((u) => u.player === 1 && u.hp > 0);
  }
  if (candidates.length === 0) return false;
  if (by === 'all') return candidates.every((u) => isOnTile(u, tiles));
  return candidates.some((u) => isOnTile(u, tiles));
}

/** Whether the center decides a stage, as it does an ordinary battle. */
export function holdsCenter(story) {
  return !!story?.objectives?.win?.some((w) => w.type === 'hold');
}

/** Holding the center when time runs out, or leaving nobody to fight over it. */
function winHold(state) {
  return winEliminate(state) || (state.turnCount >= state.settings.maxTurns && centerStanding(state).winner === 1);
}

function checkWinEntry(state, obj) {
  if (!obj || !obj.type) return false;
  switch (obj.type) {
    case 'eliminate': return winEliminate(state);
    case 'boss': return winBoss(state, obj);
    case 'survive': return winSurvive(state);
    case 'reach': return winReach(state, obj);
    case 'hold': return winHold(state);
    default: return false;
  }
}

function checkLoseProtect(state, obj) {
  const vip = findByTag(state, obj.tag);
  return !vip || vip.hp <= 0;
}

/**
 * @returns {{ outcome: 'win'|'lose'|null, title: string|null }}
 */
export function evaluateStory(state) {
  const story = state.story;
  if (!story) return { outcome: null, title: null };

  const objectives = story.objectives || { win: [{ type: 'eliminate' }], lose: [] };

  // Lose conditions first.
  if (!isStanding(state, 1)) {
    return { outcome: 'lose', title: 'Defeat — your army has fallen.' };
  }
  for (const l of objectives.lose || []) {
    if (l.type === 'protect' && checkLoseProtect(state, l)) {
      const vip = findByTag(state, l.tag);
      return { outcome: 'lose', title: `Defeat — ${vip ? storyName(vip) : l.tag} was lost.` };
    }
  }

  const winList = objectives.win?.length ? objectives.win : [{ type: 'eliminate' }];
  if (winList.every((w) => checkWinEntry(state, w))) {
    return { outcome: 'win', title: 'Victory!' };
  }

  return { outcome: null, title: null };
}

/** Progress strings for the HUD. */
export function storyObjectiveProgress(state) {
  const story = state.story;
  if (!story) return [];
  const objectives = story.objectives || {};
  const lines = [];

  const alive = state.units.filter((u) => u.player === 2 && isInFight(u)).length;

  for (const w of objectives.win || []) {
    if (w.type === 'eliminate') {
      lines.push({ text: `Defeat all enemies (${alive} remaining)`, done: alive === 0 });
    } else if (w.type === 'hold') {
      const { onCenter } = centerStanding(state);
      lines.push(
        { text: `Hold the center when time runs out (you ${onCenter[1]}, enemy ${onCenter[2]})`, done: onCenter[1] > onCenter[2] },
        { text: `Or defeat all enemies (${alive} remaining)`, done: alive === 0 },
      );
    } else if (w.type === 'boss') {
      const boss = findByTag(state, w.tag || 'boss');
      const dead = !boss || boss.hp <= 0;
      lines.push({ text: dead ? 'Boss defeated' : `Defeat ${storyName(boss)}`, done: dead });
    } else if (w.type === 'survive') {
      const rounds = Math.max(0, state.roundsLeft());
      lines.push({ text: `Hold out for ${rounds} more round${rounds === 1 ? '' : 's'}`, done: winSurvive(state) });
    } else if (w.type === 'reach') {
      const escorted = findByTag(state, w.unitTag);
      const text = escorted
        ? `Escort ${storyName(escorted)} to the enemy base`
        : w.target === 'enemyBase'
          ? 'Reach the enemy base'
          : 'Reach the objective';
      lines.push({ text, done: checkWinEntry(state, w) });
    }
  }
  for (const l of objectives.lose || []) {
    if (l.type === 'protect') {
      const vip = findByTag(state, l.tag);
      const alive = vip && vip.hp > 0;
      lines.push({
        text: `${alive ? 'Protect' : 'Lost:'} ${vip ? storyName(vip) : l.tag}`,
        done: !alive,
        danger: true,
      });
    }
  }
  return lines;
}
