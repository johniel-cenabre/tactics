// Listens to one match and adds up what every hero did in it. Everything a raised unit
// does counts for whoever raised it, under the skill that raised it.

import { CLASS_SKILLS } from '../../src/data/skills.js';

const emptyHero = () => ({
  turns: 0, actions: 0, tiles: 0, strikes: 0, hits: 0, strikesFaced: 0, dodged: 0,
  attackDamage: 0, skillDamage: 0, taken: 0, hpSpent: 0, healing: 0, mpSpent: 0,
  kills: 0, assists: 0, died: 0, roundsAlive: 0, level: 1, gems: 0, hpLeft: 0,
});
const emptySkill = () => ({ uses: 0, misses: 0, damage: 0, healing: 0, kills: 0 });

/** Whether an attack or skill comes with another hero's shape rather than being the unit's own. */
const borrowed = ({ trueForm }, skill) => !!trueForm && !CLASS_SKILLS[trueForm.class].some((s) => s.effectKey === skill);

/**
 * @param {{ state: object, bus: object }} match with both armies standing
 * @returns {() => object} call it once the match is over
 */
export function recordMatch({ state, bus }) {
  const heroes = {}; // hero -> its numbers, plus `skills` and `victims`
  const owners = new Map(); // unit id -> { hero, skill }; `skill` is set on raised units
  // unit id -> HP missing when last seen. HP lent by a buff also raises the maximum, so it does not show up here.
  const wounds = new Map();
  const look = (unit) => wounds.set(unit.id, unit.maxHp - unit.hp);
  const lasting = new Map(); // `unitId:effectKey` -> who put that effect there
  const blows = new Map(); // unit id -> [who hurt it, latest last]
  for (const u of state.units) {
    heroes[u.class] = { ...emptyHero(), player: u.player, skills: {}, victims: {} };
    owners.set(u.id, { hero: u.class });
    look(u);
  }

  let action = null; // { hero, skill } being carried out right now
  let announced = null; // what the next change of HP was announced as

  const own = (unit) => (owners.get(unit.id).skill ? null : heroes[owners.get(unit.id).hero]);
  const skillOf = ({ hero, skill }) => (heroes[hero].skills[skill] ??= emptySkill());
  const actor = (unit, skill) => {
    const owner = owners.get(unit.id);
    return { hero: owner.hero, skill: owner.skill ?? (borrowed(unit, skill) ? 'spiritForm' : skill) };
  };

  function hurt(victim, by, amount) {
    heroes[by.hero][by.skill ? 'skillDamage' : 'attackDamage'] += amount;
    if (by.skill) skillOf(by).damage += amount;
    if (own(victim)) own(victim).taken += amount;
    blows.set(victim.id, [...(blows.get(victim.id) ?? []), by]);
  }

  function heal(by, amount) {
    heroes[by.hero].healing += amount;
    if (by.skill) skillOf(by).healing += amount;
  }

  /** Who a lasting effect on a unit comes from. Bear Form also reaches everybody linked to the Druid. */
  const sourceOf = (unit, { effectKey }) => lasting.get(`${unit.id}:${effectKey}`)
    ?? { ...lasting.get(`${unit.id}:link`), skill: effectKey };

  /** Split an amount over the effects that caused it, by how much each of them does. */
  function share(unit, effects, key, amount, credit) {
    const total = effects.reduce((sum, e) => sum + (e[key] ?? 0), 0);
    for (const e of effects) if (e[key]) credit(sourceOf(unit, e), (amount * e[key]) / total);
  }

  /** Changes the rules make without naming a source: poison, Vodoo, Link, healing over time. */
  function settle(unit) {
    const change = wounds.get(unit.id) - (unit.maxHp - unit.hp);
    const kind = announced;
    look(unit);
    announced = null;
    if (!change) return;
    if (kind === 'poison') {
      share(unit, unit.tempDebuffs, 'poison', -change, (by, n) => hurt(unit, by, n));
    } else if (kind === 'vodoo') {
      hurt(unit, lasting.get(`${unit.id}:vodoo`), -change);
    } else if (kind === 'heal') {
      share(unit, unit.tempBuffs, 'heal', change, heal);
    } else if (kind === 'link') {
      if (action) hurt(unit, action, -change); // not when poison was passed on
    } else if (change > 0 && action?.skill && heroes[action.hero].player === unit.player) {
      heal(action, change);
    }
  }

  bus.on('turnChanged', ({ unit }) => {
    action = null;
    if (unit && own(unit)) own(unit).turns++;
  });
  bus.on('unitMoved', ({ unit, path }) => {
    if (own(unit)) own(unit).tiles += path.length - 1;
  });
  bus.on('unitAttack', ({ attacker, target, strikes }) => {
    action = actor(attacker);
    const hits = strikes.filter((s) => s.isHit).length;
    if (own(attacker)) {
      own(attacker).actions++;
      own(attacker).strikes += strikes.length;
      own(attacker).hits += hits;
    }
    if (own(target)) {
      own(target).strikesFaced += strikes.length;
      own(target).dodged += strikes.length - hits;
    }
  });
  bus.on('unitSkill', ({ unit, skill }) => {
    action = skill.lender ? { hero: owners.get(skill.lender.id).hero, skill: skill.effectKey } : actor(unit, skill.effectKey);
    if (!own(unit)) return;
    own(unit).actions++;
    if (own(skill.lender ?? unit)) own(skill.lender ?? unit).mpSpent += skill.cost || 0;
    if (!borrowed(unit, skill.effectKey)) skillOf(action).uses++;
  });
  bus.on('skillResolved', ({ unit, target, skill }) => {
    for (const u of [unit, target]) if (u) lasting.set(`${u.id}:${skill.effectKey}`, action);
    if (unit.hp <= 0) action = null; // nothing follows; others may strike a second time
  });
  for (const type of ['actionResolved', 'turnEndRequested']) bus.on(type, () => { action = null; });
  bus.on('unitDamaged', ({ attacker, victim, amount }) => {
    look(victim);
    if (attacker !== victim) hurt(victim, action, amount);
    else if (own(victim)) own(victim).hpSpent += amount;
  });
  for (const type of ['unitTransformed', 'unitDowned', 'unitGotUp']) bus.on(type, ({ unit }) => look(unit));
  bus.on('unitHealed', ({ target, amount }) => {
    look(target);
    heal(action, amount);
  });
  bus.on('floatingText', ({ kind }) => {
    announced = kind;
    if (kind === 'miss' && action?.skill) skillOf(action).misses++;
  });
  bus.on('unitStatsChanged', ({ unit }) => settle(unit));
  bus.on('levelUp', ({ unit, level }) => {
    look(unit);
    if (own(unit)) own(unit).level = level;
  });
  bus.on('powerupCollected', ({ unit }) => {
    if (own(unit)) own(unit).gems++;
  });
  bus.on('unitSummoned', ({ unit }) => {
    owners.set(unit.id, { ...action });
    look(unit);
  });
  bus.on('unitDied', ({ unit, killer }) => {
    const mine = own(unit);
    if (mine) Object.assign(mine, { died: 1, roundsAlive: state.round });
    const by = killer === unit ? null : blows.get(unit.id)?.at(-1);
    if (!by) return;
    const winner = heroes[by.hero];
    winner.kills++;
    if (by.skill) skillOf(by).kills++;
    if (mine) winner.victims[unit.class] = (winner.victims[unit.class] || 0) + 1;
    const helpers = new Set(blows.get(unit.id).map((b) => b.hero));
    helpers.delete(by.hero);
    for (const hero of helpers) heroes[hero].assists++;
  });

  return () => {
    for (const u of state.getLivingUnits()) {
      if (own(u)) Object.assign(own(u), { roundsAlive: state.round, hpLeft: u.hp / u.maxHp });
    }
    return {
      heroes,
      turns: state.turnCount,
      rounds: state.round,
      timedOut: state.turnCount >= state.settings.maxTurns,
    };
  };
}
