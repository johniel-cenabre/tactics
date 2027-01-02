// Before the CPU pays for Possess, it plays the ally's turn in its head.

/**
 * Whether an ally, once taken over, would attack or use a skill, and not just walk or stay put.
 * @param {(state: object, unit: object) => object} decide what the CPU does next with a unit
 */
export function wouldAct(state, unit, ally, skill, decide) {
  const taken = { ...ally }, payer = { ...unit, mp: unit.mp - skill.cost };
  const trial = Object.assign(Object.create(state), {
    possession: { unitId: ally.id, by: unit.id, hasMoved: state.hasMoved },
    hasMoved: false, hasAttacked: false, lastMove: null,
    units: state.units.map((u) => (u === ally ? taken : u === unit ? payer : u)),
    unitById: new Map(), unitAtTileKey: new Map(),
  });
  trial.rebuildIndexes();
  let next = decide(trial, taken);
  if (next?.type === 'move') {
    Object.assign(taken, { x: next.toGx, y: next.toGy });
    trial.hasMoved = true;
    trial.rebuildIndexes();
    next = decide(trial, taken);
  }
  return next?.type === 'attack' || next?.type === 'skill';
}
