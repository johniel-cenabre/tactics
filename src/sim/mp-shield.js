// HP lost to damage, which comes off MP first for a unit under a buff with an `mpShield`.

function hasMpShield(unit) {
  return !!unit.tempBuffs?.some((e) => e.mpShield);
}

/** How much damage it takes to bring the unit down. */
export function endurance(unit) {
  return unit.hp + (hasMpShield(unit) ? unit.mp : 0);
}

/** Take damage off a unit, never below zero. Returns what each pool lost. */
export function takeDamage(unit, amount) {
  const mp = hasMpShield(unit) ? Math.min(unit.mp, amount) : 0;
  const hp = Math.min(unit.hp, amount - mp);
  unit.mp -= mp;
  unit.hp -= hp;
  return { hp, mp };
}
