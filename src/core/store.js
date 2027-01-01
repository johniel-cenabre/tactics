// Reactive UI store built on @preact/signals-core plus a small Lit mixin.
//
// The store is a plain-object snapshot of everything the DOM UI needs to render
// (phase, current player, selected unit summary, draft progress, overlays, ...).
// The sim never reads from here; instead `ui/store-bindings.js` listens to sim
// events and writes into these signals, and Lit components read from them. This
// gives us one-directional flow: sim -> events -> store -> UI.

import { signal, computed, effect } from '@preact/signals-core';
import { LitElement } from 'lit';
import { getSeenScenes, getStars, getStoryDifficulty } from '../data/story-progress.js';
import { loadPreferences } from '../ui/preferences.js';

/** The single app-wide UI state signal. Holds a plain object; replace wholesale. */
export const uiState = signal(createInitialUiState());

function createInitialUiState() {
  return {
    // High-level flow
    screen: 'mode-select', // 'mode-select' | 'story-select' | 'game' | 'editor'
    phase: 'draft', // 'draft' | 'playing' | 'gameover'
    gameMode: 'pvp',
    unlockedStageIndex: 0,
    storyDifficulty: getStoryDifficulty(),
    stars: getStars(),
    seenScenes: getSeenScenes(),
    preferences: loadPreferences(),
    // Turn HUD
    currentPlayer: 1,
    turnCount: 0,
    maxTurns: 200,
    turnsLeft: null,
    round: 1,
    roundsLeft: null,
    turnOrder: [], // [{ id, class, player, level, low }], the active unit first
    isHumanTurn: true,
    canUndo: false,
    rallies: [],     // rally plans and orders, see Rally.views()
    rallying: false, // the active unit is following a rally
    skipping: false, // fast-forwarding through CPU turns
    danger: false,   // enemy range overlay
    banner: null,    // { text, player, id }
    log: [],         // recent events, spoken by screen readers
    cursorText: '',  // the tile under the keyboard cursor, likewise
    // Selection / unit panel
    selectedUnit: null, // summary object or null
    previewUnit: null,
    actionPreview: null, // what the pointed-at action would do
    skillsOpen: false,
    availableSkills: [], // [{ skill, disabled, reason }]
    actionState: { attackMode: false, skillMode: false, choosingFacing: false, hasMoved: false, hasAttacked: false },
    // Draft
    draft: null, // { title, message, classes, detail, placement, ... }
    // Overlays
    battleStart: false,
    gameOver: null, // { winner, title, teams, best, stars, classRecord }
    menuOpen: false,
    online: null, // online connect UI state
    clock: null, // online: { mine, endsAt }, when the current turn runs out
    rotate: false,
    // Map editor (null when not editing)
    editor: null,
    // Story mode HUD (null outside story)
    story: null,
    // The cutscene on screen: { title, line, curtain, skipping, leaving, calm }, see story/cutscenes.js
    cutscene: null,
  };
}

/** Shallow-merge a patch into the UI state, triggering subscribers. */
export function patchUi(patch) {
  uiState.value = { ...uiState.value, ...patch };
}

export { signal, computed, effect };

/**
 * Lit mixin: re-renders the component whenever any signal read during its last
 * render changes. Keeps components declarative without manual subscriptions.
 */
export function SignalWatcher(Base = LitElement) {
  return class extends Base {
    _disposeEffect = null;

    connectedCallback() {
      super.connectedCallback();
      this._startEffect();
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      if (this._disposeEffect) {
        this._disposeEffect();
        this._disposeEffect = null;
      }
    }

    _startEffect() {
      // Trigger a Lit update whenever a tracked signal changes.
      this._disposeEffect = effect(() => {
        // Reading uiState here subscribes this effect to it. Components that
        // read additional signals in render() will also be tracked because Lit
        // calls performUpdate synchronously within requestUpdate scheduling.
        void uiState.value;
        this.requestUpdate();
      });
    }
  };
}
