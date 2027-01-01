import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/events.js';
import { GameController } from '../src/sim/commands.js';
import { applyDamage } from '../src/sim/combat.js';
import { applySkillEffect, getAvailableSkills } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { buildInitiativeOrder, handleUnitDeath } from '../src/sim/summon.js';
import { lastFallen } from '../src/sim/transform.js';
import { endTurn, levelUpUnit } from '../src/sim/turn.js';
import { createUnit, unitStatusEffects } from '../src/sim/unit.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { describeAction } from '../src/ui/describe-action.js';
import { flatWorld } from './helpers.js';

const STATS = ['maxHp', 'str', 'agi', 'vit', 'dex', 'luk', 'int', 'range'];
const statsOf = (u) => STATS.map((k) => u[k]);

/** A level 2 Shaman on his turn; a lancer and then an enemy knight have died. */
function battle(over = {}) {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld();
  const controller = new GameController(state, new EventBus());
  const place = (id, player, classKey, x, y, level = 2) => createUnit({ id, player, classKey, x, y, level });
  const shaman = Object.assign(place(1, 1, 'shaman', 1, 1), over);
  const lancer = place(2, 1, 'lancer', 6, 6), knight = place(3, 2, 'knight', 5, 5, 1), mage = place(4, 2, 'mage', 7, 7);
  for (const u of [shaman, lancer, knight, mage]) state.addUnit(u);
  controller.startPlaying();
  for (const u of [lancer, knight]) { u.hp = 0; handleUnitDeath(controller.ctx, u, null); }
  const giveTurn = () => Object.assign(state, { initiativeOrder: [1, 4], currentTurnIndex: 0, hasMoved: false, hasAttacked: false });
  giveTurn();
  return { state, shaman, knight, ctx: controller.ctx, giveTurn, cast: () => controller.dispatch({ type: 'skill', unitId: 1, targetId: 1, skillIndex: 1 }) };
}

describe('Spirit Form', () => {
  it('needs somebody to have died, and takes the last one', () => {
    const { state, shaman } = battle();
    expect(lastFallen(state.units, shaman).class).toBe('knight');
    expect(getAvailableSkills(state, shaman)[1].disabled).toBe(false);
    state.units = state.units.filter((u) => u.hp > 0);
    expect(getAvailableSkills(state, shaman)[1]).toMatchObject({ disabled: true, missing: 'fallen' });
  });

  it('gives the stats and skills of that hero at his own level, HP by percentage, but not the MP', async () => {
    const { state, shaman, cast } = battle({ hp: 10, mp: 20 }); // of 19 HP
    await cast();
    const knight = createUnit({ id: 9, player: 1, classKey: 'knight', x: 0, y: 0, level: 2 });
    expect(statsOf(shaman)).toEqual(statsOf(knight));
    expect([shaman.class, shaman.level, shaman.hp, shaman.mp, shaman.maxMp]).toEqual(['knight', 2, 16, 16, 24]);
    expect(getAvailableSkills(state, shaman).map((s) => [s.name, s.disabled])).toEqual([['Vodoo', false], ['Brave', false], ['Dominate', true]]);
    expect(unitStatusEffects(shaman).buffs).toEqual([{ name: 'Spirit Form', detail: 'Knight, MP as HP' }]);
  });

  it('turns back after three more turns, with the wounds taken since', async () => {
    const { ctx, shaman, giveTurn, cast } = battle({ hp: 10 });
    const own = statsOf(shaman);
    await cast();
    shaman.hp -= 8;
    const shapes = [];
    for (let i = 0; i < 4; i++) { giveTurn(); endTurn(ctx); shapes.push(shaman.class); }
    expect(shapes).toEqual(['knight', 'knight', 'knight', 'shaman']);
    expect(statsOf(shaman)).toEqual(own);
    expect([shaman.hp, shaman.maxMp]).toEqual([5, 24]); // 8 of 30 is 5 of 19
  });

  it('gives an extra turn at once, on top of the three', async () => {
    const { state, shaman, cast } = battle();
    state.hasMoved = true;
    await cast();
    expect([state.getActiveUnit() === shaman, state.hasMoved, state.hasAttacked]).toEqual([true, false, false]);
  });

  it('keeps his place in the turn order, however quick the other shape is', async () => {
    const { state, ctx, shaman, cast } = battle();
    const order = () => buildInitiativeOrder(state);
    const before = order();
    Object.assign(state, { initiativeOrder: before, currentTurnIndex: before.indexOf(shaman.id) });
    expect(before.at(-1)).toBe(shaman.id); // the slowest: last in this round
    await cast();
    expect(shaman.agi).toBeGreaterThan(state.getUnitById(4).agi);
    endTurn(ctx);
    expect([state.round, state.getActiveUnit().id, order()]).toEqual([2, 4, before]);
  });

  it('loses MP before HP in the other shape, and only there', async () => {
    const { ctx, state, shaman, giveTurn, cast } = battle({ mp: 14 });
    const mage = state.getUnitById(4);
    const hit = (amount) => applyDamage(ctx, { attacker: mage, victim: shaman, amount, preHit: true, ignoreFacing: true });
    await cast(); // 10 MP left, 30 of 30 HP
    hit(7);
    expect([shaman.mp, shaman.hp]).toEqual([3, 30]);
    expect(describeAction(state, Object.assign(mage, { int: 99, mp: 20 }), shaman).notes.some((n) => /MP before HP/.test(n.label))).toBe(true);
    hit(7);
    expect([shaman.mp, shaman.hp]).toEqual([0, 26]);
    for (let i = 0; i < 4; i++) { giveTurn(); endTurn(ctx); }
    Object.assign(shaman, { mp: 9, hp: 15 });
    hit(5);
    expect([shaman.mp, shaman.hp]).toEqual([9, 10]);
  });

  it('keeps his Vodoo working in the other shape', async () => {
    const { state, ctx, shaman, cast } = battle();
    const mage = state.getUnitById(4), hunter = createUnit({ id: 5, player: 2, classKey: 'hunter', x: 3, y: 3, level: 2 });
    state.addUnit(hunter);
    for (const foe of [mage, hunter]) applySkillEffect(ctx, shaman, foe, CLASS_SKILLS.shaman[0]);
    await cast();
    expect(getAvailableSkills(state, shaman)[0]).toMatchObject({ name: 'Vodoo', disabled: false });
    shaman.mp = 0; // so that he feels it himself
    const lost = () => [shaman, mage, hunter].map((u) => u.maxHp - u.hp);
    applyDamage(ctx, { attacker: hunter, victim: shaman, amount: 9, preHit: true, ignoreFacing: true });
    expect(lost()).toEqual([3, 3, 3]); // a hit on him is shared
    applyDamage(ctx, { attacker: shaman, victim: mage, amount: 10, preHit: true, ignoreFacing: true });
    expect(lost()).toEqual([3, 13, 7]); // and the others feel 40% of a hit on one
  });

  it('grows in both shapes', async () => {
    const { ctx, shaman, cast, giveTurn } = battle();
    await cast();
    levelUpUnit(ctx, shaman);
    const grown = (classKey) => createUnit({ id: 9, player: 1, classKey, x: 0, y: 0, level: 3 });
    expect(statsOf(shaman)).toEqual(statsOf(grown('knight')));
    for (let i = 0; i < 4; i++) { giveTurn(); endTurn(ctx); }
    expect([shaman.level, ...statsOf(shaman)]).toEqual([3, ...statsOf(grown('shaman'))]);
  });

  it('dies as himself', async () => {
    const { state, ctx, shaman, cast } = battle();
    await cast();
    shaman.hp = 0;
    handleUnitDeath(ctx, shaman, null);
    expect([shaman.class, shaman.hp, shaman.trueForm]).toEqual(['shaman', 0, undefined]);
    expect(lastFallen(state.units, { class: 'mage' })).toBe(shaman);
  });
});
