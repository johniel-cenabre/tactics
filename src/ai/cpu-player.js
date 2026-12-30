// Plays the CPU's turns: waits for its units to become active, asks the AI for one
// intent at a time and sends it through the command bus.

import { endTurnWithFacing } from './helpers.js';
import { decideIntent } from './planner.js';

/** Changes whenever the rules accept an intent, also one that gives an extra turn: that comes with a new shape or another unit. */
const progress = (state) => {
  const unit = state.getActiveUnit();
  return `${state.turnCount}:${state.hasMoved}:${state.hasAttacked}:${unit?.id}:${unit?.class}`;
};

const THINK_MS = 350;
const PAUSED_CHECK_MS = 200;

export class PlayingAI {
  /** @param {() => number} [opts.speed] game speed; 0 while the match is paused */
  constructor({ state, controller, bus, isCPU, speed = () => 1 }) {
    this.state = state;
    this.controller = controller;
    this.bus = bus;
    this.isCPU = isCPU;
    this.speed = speed;
    this._busy = false;

    const tick = () => this._maybeAct();
    const endFacing = () => this._endWithFacing();
    bus.on('playingStarted', tick);
    bus.on('turnChanged', tick);
    bus.on('actionResolved', tick);
    bus.on('initiativeChanged', tick);
    bus.on('turnEndRequested', endFacing);
  }

  async _endWithFacing() {
    const state = this.state;
    if (state.phase !== 'playing' || !this.isCPU(state.currentPlayer)) return;
    if (!state.hasMoved || !state.hasAttacked) return;
    const unit = state.getActiveUnit();
    if (!unit || unit.hp <= 0) {
      await this.controller.dispatch({ type: 'endTurn' });
      return;
    }
    await this.controller.dispatch(endTurnWithFacing(state, unit));
  }

  _maybeAct() {
    const state = this.state;
    if (state.phase !== 'playing' || this._busy) return;
    if (!this.isCPU(state.currentPlayer)) return;
    this._busy = true;
    this._think();
  }

  _think() {
    const speed = this.speed();
    if (speed > 0) setTimeout(() => this._act(), THINK_MS / speed);
    else setTimeout(() => this._think(), PAUSED_CHECK_MS);
  }

  async _act() {
    const state = this.state;
    try {
      if (state.phase !== 'playing' || !this.isCPU(state.currentPlayer)) return;
      const unit = state.getActiveUnit();
      if (!unit || unit.hp <= 0) {
        await this.controller.dispatch({ type: 'endTurn' });
        return;
      }
      const before = progress(state);
      await this.controller.dispatch(decideIntent(state, unit) || endTurnWithFacing(state, unit));
      // An intent the rules turned down must never leave the match waiting forever.
      if (state.phase === 'playing' && progress(state) === before) {
        await this.controller.dispatch(endTurnWithFacing(state, unit));
      }
    } finally {
      this._busy = false;
      if (!(state.hasMoved && state.hasAttacked)) this._maybeAct();
    }
  }
}
