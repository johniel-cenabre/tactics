// Keeps the screen on while the match plays without the player: CPU and rally turns,
// the enemy's draft picks, CPU against CPU. Devices would count that time as idle.

import { computed, effect } from '@preact/signals-core';
import { uiState } from '../core/store.js';

/** The player's own idle time starts once the CPU is done, so allow a minute of it. */
const LINGER_MS = 60_000;

const turn = computed(() => uiState.value.turnCount);
const playsItself = computed(() => {
  const { screen, phase, menuOpen, isHumanTurn, draft } = uiState.value;
  if (screen !== 'game' || menuOpen) return false; // the menu pauses the match
  return phase === 'playing' ? !isHumanTurn : phase === 'draft' && !!draft && !draft.isHumanTurn;
});

export function bindStayAwake() {
  if (!navigator.wakeLock) return; // older browsers, or a page not served over https
  let wanted = false, asking = false, lock = null, timer = 0;

  const hold = async () => {
    if (!wanted || asking || document.hidden || (lock && !lock.released)) return;
    asking = true;
    try {
      lock = await navigator.wakeLock.request('screen');
    } catch {
      // Refused, e.g. to save battery: the next turn asks again.
    }
    asking = false;
    if (!wanted) lock?.release();
  };
  const letGo = () => {
    wanted = false;
    lock?.release();
  };

  document.addEventListener('visibilitychange', hold); // browsers let go of it when the page is hidden
  effect(() => {
    void turn.value; // look again every turn
    clearTimeout(timer);
    if (playsItself.value) {
      wanted = true;
      hold();
    } else timer = setTimeout(letGo, LINGER_MS);
  });
}
