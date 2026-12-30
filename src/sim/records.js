// Class win/loss/kill bookkeeping (DEV only). Kept isolated so it can be a no-op
// outside dev builds without touching combat logic.

import { CLASS_KEYS } from '../data/classes.js';
import { DEV_MODE } from '../config.js';

export const CLASS_RECORD = CLASS_KEYS.reduce((acc, k) => {
  acc[k] = { battles: 0, kills: 0, deaths: 0, wins: 0, losses: 0 };
  return acc;
}, {});

/** Zero all class stats (start of a watch-mode series). */
export function resetClassRecord() {
  for (const k of CLASS_KEYS) {
    Object.assign(CLASS_RECORD[k], { battles: 0, kills: 0, deaths: 0, wins: 0, losses: 0 });
  }
}

export function recordClassKill(killer, victim) {
  if (!DEV_MODE) return;
  const killerClass = (killer?.trueForm ?? killer)?.class;
  if (CLASS_RECORD[killerClass]) CLASS_RECORD[killerClass].kills++;
  if (CLASS_RECORD[victim?.class]) CLASS_RECORD[victim.class].deaths++;
}

export function recordGameOver(unitsList, winningPlayer) {
  if (!DEV_MODE) return null;
  for (const u of unitsList) {
    if (!u || !CLASS_RECORD[u.class]) continue;
    CLASS_RECORD[u.class].battles++;
    if (winningPlayer != null) {
      if (u.player === winningPlayer) CLASS_RECORD[u.class].wins++;
      else CLASS_RECORD[u.class].losses++;
    }
  }
  const table = CLASS_KEYS.map((k) => {
    const r = CLASS_RECORD[k];
    const total = r.wins + r.losses || 1;
    return {
      class: k,
      battles: r.battles,
      kills: r.kills,
      deaths: r.deaths,
      wins: r.wins,
      losses: r.losses,
      winRate: r.wins + r.losses > 0 ? ((r.wins / total) * 100).toFixed(1) + '%' : '-',
      lossRate: r.wins + r.losses > 0 ? ((r.losses / total) * 100).toFixed(1) + '%' : '-',
    };
  });
  console.table(table);
  return table;
}
