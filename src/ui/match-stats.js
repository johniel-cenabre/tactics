// Damage, kills and healing per unit for the results screen, gathered from events.

export class MatchStats {
  constructor(bus) {
    this.byUnit = new Map();
    this.fallen = { 1: 0, 2: 0 };
    bus.on('playingStarted', () => {
      this.byUnit.clear();
      this.fallen = { 1: 0, 2: 0 };
    });
    bus.on('unitDamaged', ({ attacker, victim, amount }) => {
      if (attacker && attacker.player !== victim.player) this._of(attacker).damage += amount;
    });
    bus.on('unitHealed', ({ healer, amount }) => { if (healer) this._of(healer).healing += amount; });
    bus.on('unitDied', ({ unit, killer }) => {
      if (!unit.summonedBy) this.fallen[unit.player] += 1;
      if (killer && killer.player !== unit.player) this._of(killer).kills += 1;
    });
  }

  _of(unit) {
    if (!this.byUnit.has(unit.id)) this.byUnit.set(unit.id, { damage: 0, kills: 0, healing: 0 });
    return this.byUnit.get(unit.id);
  }

  for(unit) {
    return this.byUnit.get(unit.id) ?? { damage: 0, kills: 0, healing: 0 };
  }

  /** The unit that did the most for its side. */
  best(units) {
    const score = (u) => { const s = this.for(u); return s.damage + s.healing + s.kills * 10; };
    const top = [...units].sort((a, b) => score(b) - score(a))[0];
    return top && score(top) > 0 ? top : null;
  }
}
