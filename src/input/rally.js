// Rally: a player's standing order for chosen units to gather around one tile. On
// each of their turns the units walk there and do nothing else. It only issues the
// same move and end-turn intents a player could, so rules and online play are
// untouched, and the AI never uses it.
//
// Whether a unit follows the order is decided once, when its turn begins. Stopping
// the rally or taking a unit out therefore applies from that unit's next turn.

import {
  endTurnWithFacing, farthestUnoccupiedOnPath, getReachableTiles, moveIntent, occupiedKeys, pathToNearestTarget,
} from '../ai/helpers.js';
import { distanceField } from '../ai/positions.js';
import { moveTiles } from '../sim/unit.js';
import { isWalkable } from '../world/grid.js';

const BEAT_MS = 240; // a short pause so each step can be followed
const PAUSED_CHECK_MS = 200;

export class Rally {
  /**
   * @param {(intent: object) => Promise} opts.dispatch the player's intent sink
   * @param {() => number} opts.speed game speed; 0 while the match is paused
   */
  constructor({ state, bus, dispatch, speed }) {
    Object.assign(this, { state, bus, dispatch, speed });
    this.orders = new Map(); // player → { spot: {gx,gy}, members: Set of unit ids }
    this.plan = null;        // the order being put together: { player, spot, members }
    this._unitId = null;     // the unit whose current turn follows the order
    bus.on('playingStarted', () => this._beginTurn());
    bus.on('turnChanged', () => this._beginTurn());
    bus.on('gameOver', () => this.reset());
    bus.on('unitDied', ({ unit }) => {
      if (this.orders.get(unit.player)?.members.delete(unit.id)) this._membersChanged(unit.player);
    });
  }

  /** Whether the active unit is following an order instead of the player. */
  controls() {
    return this._unitId != null && this.state.getActiveUnit()?.id === this._unitId;
  }

  reset() {
    this.orders.clear();
    this.plan = null;
    this._unitId = null;
    this._changed();
  }

  // --- giving the order ---

  /** Start planning, from the current order if there is one, otherwise with everyone. */
  begin(player) {
    const order = this.orders.get(player);
    const members = new Set(order?.members ?? this._units(player).map((u) => u.id));
    this.plan = { player, spot: order?.spot ?? null, members };
    this._changed();
  }

  /** Aim the plan at a tile a unit can stand on. */
  aim(gx, gy) {
    if (!this.plan || !isWalkable(this.state.world, gx, gy)) return;
    this.plan.spot = { gx, gy };
    this._changed();
  }

  confirm() {
    const { plan, state } = this;
    if (!plan?.spot || !plan.members.size) return;
    this.plan = null;
    this.orders.set(plan.player, { spot: plan.spot, members: plan.members });
    if (this._finishIfDone(plan.player)) return;
    // The active unit sets off at once, unless its turn is already under way.
    const unit = state.getActiveUnit();
    if (this._follows(unit) && !state.hasMoved && !state.hasAttacked) this._carryOut(unit);
    else this._changed();
  }

  cancelPlan() {
    if (!this.plan) return;
    this.plan = null;
    this._changed();
  }

  /** Put a unit in or take it out, while planning or during the rally. */
  toggle(player, unitId) {
    const planning = this.plan?.player === player;
    const members = (planning ? this.plan : this.orders.get(player))?.members;
    if (!members) return;
    if (!members.delete(unitId)) members.add(unitId);
    if (planning) this._changed();
    else this._membersChanged(player);
  }

  stop(player) {
    if (this.orders.delete(player)) this._changed();
  }

  _membersChanged(player) {
    if (!this.orders.get(player).members.size) this.stop(player);
    else if (!this._finishIfDone(player)) this._changed();
  }

  _changed() {
    this.bus.emit('rallyChanged', {});
  }

  // --- what the screen shows ---

  /** The plan and orders the people at this screen may see, as plain data. */
  views() {
    const { gameMode, localPlayerNumber } = this.state;
    return [1, 2]
      .filter((player) => (gameMode === 'online' ? player === localPlayerNumber : !this.state.isCPUPlayer(player)))
      .filter((player) => this._current(player))
      .map((player) => this._view(player));
  }

  _current(player) {
    return this.plan?.player === player ? this.plan : this.orders.get(player);
  }

  _view(player) {
    const { spot, members } = this._current(player);
    const area = spot && this._area({ spot, members });
    const units = this._units(player).map((u) => ({
      id: u.id, class: u.class, name: u.name, joined: members.has(u.id), arrived: !!area && members.has(u.id) && area.holds(u),
    }));
    return { player, planning: this.plan?.player === player, started: this.orders.has(player), spot, tiles: area?.tiles ?? [], units };
  }

  // --- carrying it out ---

  _units(player) {
    return this.state.getLivingUnitsForPlayer(player);
  }

  _follows(unit) {
    return !!unit && unit.hp > 0 && this.state.isHumanTurn() && !!this.orders.get(unit.player)?.members.has(unit.id);
  }

  _beginTurn() {
    this._unitId = null;
    const unit = this.state.getActiveUnit();
    if (this._follows(unit) && !this._finishIfDone(unit.player)) this._carryOut(unit);
  }

  async _carryOut(unit) {
    const { player } = unit, turn = this.state.turnCount;
    const order = { ...this.orders.get(player) }; // still followed this turn if the rally stops
    const mine = () => this.controls() && this.state.phase === 'playing' && this.state.turnCount === turn;
    this._unitId = unit.id;
    this._changed();
    await this._beat();
    if (!mine()) return;
    const step = this._step(unit, order);
    if (step) {
      await this.dispatch(moveIntent(unit, step.gx, step.gy));
      this._finishIfDone(player);
      await this._beat();
      if (!mine()) return;
    }
    await this.dispatch(endTurnWithFacing(this.state, unit));
    if (!mine()) return;
    this._unitId = null; // the rules turned it down: never leave the match waiting
    this._changed();
  }

  /** Once everyone has arrived the order is fulfilled and control returns. */
  _finishIfDone(player) {
    const order = this.orders.get(player);
    if (!order) return false;
    const { holds } = this._area(order);
    if (this._units(player).some((u) => order.members.has(u.id) && !holds(u))) return false;
    this.orders.delete(player);
    this.bus.emit('rallyDone', { player });
    this._changed();
    return true;
  }

  /** The tiles nearest to the spot, enough of them for every member. */
  _area({ spot, members }) {
    const { state } = this, { world } = state;
    const field = distanceField(world, [spot]);
    const others = new Set(state.getLivingUnits().filter((u) => !members.has(u.id)).map((u) => state.tileKey(u.x, u.y)));
    const open = [...field.keys()].filter((k) => field[k] !== Infinity && !others.has(k)).sort((a, b) => field[a] - field[b]);
    const radius = field[open[Math.min(open.length, Math.max(1, members.size)) - 1]] ?? 0;
    const tiles = open.filter((k) => field[k] <= radius).map((k) => ({ gx: k % world.w, gy: (k / world.w) | 0 }));
    // A unit with no way to the spot counts as arrived: it can do no better.
    const holds = (u) => { const d = field[state.tileKey(u.x, u.y)]; return d <= radius || d === Infinity; };
    return { field, tiles, holds };
  }

  /** The tile to walk to this turn, or null to stay put. */
  _step(unit, order) {
    const { state } = this;
    const { field, tiles, holds } = this._area(order);
    if (holds(unit)) return null;
    const taken = occupiedKeys(state, unit.id);
    const free = tiles.filter((t) => !taken.has(state.tileKey(t.gx, t.gy)));
    const route = pathToNearestTarget(state, unit, free);
    const toward = route && farthestUnoccupiedOnPath(route.path, moveTiles(unit), taken, state.world);
    if (toward) return toward;
    // The way is blocked for now: get as close as possible.
    const left = (t) => field[state.tileKey(t.gx, t.gy)];
    const [best] = getReachableTiles(state, unit).sort((a, b) => left(a) - left(b) || a.dist - b.dist);
    return best && left(best) < field[state.tileKey(unit.x, unit.y)] ? best : null;
  }

  async _beat() {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    while (this.speed() <= 0) await wait(PAUSED_CHECK_MS);
    await wait(BEAT_MS / this.speed());
  }
}
