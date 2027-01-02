// On phones and tablets a battle fills the screen, in landscape.
//
// Android does both by itself, as long as a tap set it off. iPhones offer pages
// neither, so there the whole game runs inside a frame that is laid on its side for
// battles: sizes, media queries and touch positions in it are those of a landscape
// screen, and nothing else in the game has to know.

import { effect } from '@preact/signals-core';
import { uiState } from '../core/store.js';
import { fadeLoading } from './loading-screen.js';

const FRAME_ID = 'game-frame';
const PHONE_SIDE = 600; // shorter side of the screen, in CSS pixels
const page = document.documentElement;
const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
const canLock = typeof window.screen.orientation?.lock === 'function';

export const canFillScreen = isTouch && !!document.fullscreenEnabled;

let inBattle = false;

/** Phones that cannot lock landscape: load the game into a frame. True if this page is just its shell. */
export function frameGame() {
  const { width, height } = window.screen;
  if (window.parent !== window || canLock || !isTouch || Math.min(width, height) >= PHONE_SIDE) return false;
  const frame = document.createElement('iframe'), url = new URL(window.location.href);
  url.searchParams.set('framed', ''); // browsers refuse a page that frames its own address
  Object.assign(frame, { id: FRAME_ID, title: document.title, src: url.href });
  frame.addEventListener('load', fadeLoading); // by then the frame shows a loading screen of its own
  document.body.replaceChildren(frame, ...document.querySelectorAll('#loading'));
  return true;
}

/** Follow the game in and out of battles. */
export function bindBattleView() {
  const frame = window.frameElement?.id === FRAME_ID ? window.frameElement : null;
  const upright = frame && window.parent.matchMedia('(orientation: portrait)');
  const layFrame = () => {
    const sideways = inBattle && upright.matches;
    frame.classList.toggle('sideways', sideways);
    page.classList.toggle('sideways', sideways); // the notch is now at the side
  };
  upright?.addEventListener('change', layFrame);

  effect(() => {
    const now = uiState.value.screen === 'game';
    if (now === inBattle) return;
    inBattle = now;
    if (frame) layFrame();
    else if (inBattle) fillScreen();
    else restoreScreen();
  });
}

/** Go full screen in landscape. Without a recent tap browsers refuse, so the next one tries again. */
export async function fillScreen() {
  if (!canFillScreen || !inBattle) return;
  try {
    if (!document.fullscreenElement) await page.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    window.addEventListener('pointerup', fillScreen, { once: true });
    return;
  }
  if (!inBattle) restoreScreen(); // left again while the screen was changing
  else if (canLock) window.screen.orientation.lock('landscape').catch(() => {}); // some tablets decline
}

function restoreScreen() {
  window.removeEventListener('pointerup', fillScreen);
  if (!document.fullscreenElement) return;
  if (canLock) window.screen.orientation.unlock();
  document.exitFullscreen().catch(() => {});
}
