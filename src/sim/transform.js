// Taking the shape of another hero and turning back: class, stats, range, skills and max HP
// change, with HP at the same percentage as before. MP, level, place, side and temporary
// effects stay the unit's own.

import { createUnit, STAT_KEYS } from './unit.js';
import { onLoan } from './temp-effects.js';

const SHAPE_KEYS = ['class', 'range', ...STAT_KEYS];

/** The hero who fell last on either side, if there is one unlike the unit itself. */
export function lastFallen(units, unit) {
  const fallen = units.filter((u) => u.hp <= 0 && !u.downed && u.class !== unit.class);
  return fallen.sort((a, b) => (b.deathOrder ?? 0) - (a.deathOrder ?? 0))[0] ?? null;
}

/** Its own shape waits in `trueForm`, and grows with every level gained (see growLevel). */
export function transform(unit, classKey) {
  const { id, player, x, y, level } = unit;
  const own = shapeOf(unit);
  wear(unit, shapeOf(createUnit({ id, player, classKey, x, y, level })));
  unit.trueForm = own;
}

export function turnBack(unit) {
  const own = unit.trueForm;
  delete unit.trueForm;
  wear(unit, own);
}

function shapeOf(unit) {
  const shape = { maxHp: unit.maxHp - onLoan(unit, 'maxHp') };
  for (const key of SHAPE_KEYS) shape[key] = unit[key];
  return shape;
}

function wear(unit, shape) {
  const share = unit.hp / Math.max(1, unit.maxHp);
  Object.assign(unit, shape, { maxHp: shape.maxHp + onLoan(unit, 'maxHp') });
  if (unit.hp > 0) unit.hp = Math.max(1, Math.round(share * unit.maxHp));
}
