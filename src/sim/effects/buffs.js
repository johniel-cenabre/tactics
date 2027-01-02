// Buff / stat-steal effect handlers. Each handler receives an EffectContext
// (see sim/skills.js) and mutates units via ctx helpers. "Permanent" steals
// mutate base stats; temporary ones go through ctx.buff/ctx.debuff and stack.

import { unitsAround } from '../area.js';
import { effectTotal, guardedBy } from '../temp-effects.js';
import { borrow, steal } from './steal.js';

export const buffEffects = {
  brave(ctx) {
    const { u } = ctx;
    const bVal = 1;
    ctx.buff(u, { str: bVal, vit: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} STR, +${bVal} VIT`, true);
  },

  dominate(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const dValStr = steal(u, t, 'str', 1);
    const dValVit = steal(u, t, 'vit', 1);
    ctx.statText(t.x, t.y, `-${dValStr} STR and -${dValVit} VIT`, false);
    ctx.statText(u.x, u.y, `+${dValStr} STR and +${dValVit} VIT`, true);
  },

  mantra(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(u, 'int') * 0.3));
    ctx.buff(u, { luk: d }, 3);
    ctx.statText(u.x, u.y, `+${d} LUK`, true);
    ctx.buff(t, { luk: d }, 3);
    ctx.statText(t.x, t.y, `+${d} LUK`, true);
  },

  weaken(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const dVal = steal(u, t, 'vit', 2);
    ctx.statText(t.x, t.y, `-${dVal} VIT`, false); ctx.statText(u.x, u.y, `+${dVal} VIT`, true);
  },

  impale(ctx) {
    const { t } = ctx;
    if (!t) return;
    const dVal = 2;
    ctx.debuff(t, { agi: dVal }, 4);
    ctx.statText(t.x, t.y, `-${dVal} AGI`, false);
  },

  focus(ctx) {
    const { u } = ctx;
    const bVal = 3;
    ctx.buff(u, { dex: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} DEX`, true);
  },

  cripple(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const dVal = steal(u, t, 'agi', 1);
    ctx.statText(t.x, t.y, `-${dVal} AGI`, false); ctx.statText(u.x, u.y, `+${dVal} AGI`, true);
  },

  bloodlust(ctx) {
    const { u } = ctx;
    const blVal = Math.max(1, Math.floor((u.maxHp - u.hp) * 0.2));
    ctx.buff(u, { str: blVal, vit: blVal }, 2);
    ctx.statText(u.x, u.y, `+${blVal} STR, +${blVal} VIT`, true);
  },

  hex(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const dValInt = steal(u, t, 'int', 2);
    const { vit: dValVit } = borrow(ctx, { vit: 3 }, 3);
    ctx.statText(t.x, t.y, `-${dValInt} INT, -${dValVit} VIT`, false);
    ctx.statText(u.x, u.y, `+${dValInt} INT, +${dValVit} VIT`, true);
  },

  blind(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const dVal = steal(u, t, 'dex', 1);
    ctx.statText(t.x, t.y, `-${dVal} DEX`, false); ctx.statText(u.x, u.y, `+${dVal} DEX`, true);
  },

  iaido(ctx) {
    const { u } = ctx;
    const bVal = 1;
    ctx.buff(u, { str: bVal, dex: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} STR, +${bVal} DEX`, true);
  },

  howl(ctx) {
    const { u } = ctx;
    const bVal = 2;
    ctx.buff(u, { str: bVal, agi: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} STR, +${bVal} AGI`, true);
  },

  sanctuary(ctx) {
    const { u, t } = ctx;
    const bVal = 1;
    for (const unit of new Set([u, t])) { // once when cast on oneself
      ctx.buff(unit, { str: bVal, vit: bVal, dex: bVal, agi: bVal, int: bVal, luk: bVal }, 4);
      if (unit.hp < unit.maxHp) unit.hp += bVal;
      ctx.statText(unit.x, unit.y, `+${bVal} ALL STATS`, true);
    }
  },

  raid(ctx) {
    const { u, t } = ctx;
    const dVal = steal(u, t, 'luk', 2);
    ctx.statText(t.x, t.y, `-${dVal} LUK`, false); ctx.statText(u.x, u.y, `+${dVal} LUK`, true);
  },

  windWalk(ctx) {
    const { u } = ctx;
    const bVal = 3;
    ctx.buff(u, { agi: bVal }, 5);
    ctx.statText(u.x, u.y, `+${bVal} AGI`, true);
  },

  forge(ctx) {
    const { u, t } = ctx;
    const bVal = 2;
    ctx.buff(t, { str: bVal }, 2);
    ctx.buff(u, { str: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} STR`, true);
    ctx.statText(t.x, t.y, `+${bVal} STR`, true);
  },

  fortify(ctx) {
    const { u, t } = ctx;
    const stats = { str: 1, vit: 3 };
    for (const unit of [t, u]) {
      ctx.buff(unit, stats, unit === u ? 3 : 2);
      ctx.statText(unit.x, unit.y, `+${stats.str} STR, +${stats.vit} VIT`, true);
    }
  },

  gaze(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const { agi, vit } = borrow(ctx, { agi: 3, vit: 3 }, 3);
    ctx.statText(t.x, t.y, `-${agi} AGI, -${vit} VIT`, false);
    ctx.statText(u.x, u.y, `+${agi} AGI, +${vit} VIT`, true);
  },

  debilitate(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    const { hp, vit } = borrow(ctx, { hp: 3, maxHp: 3, vit: 3 }, 4);
    ctx.statText(t.x, t.y, `-${hp} HP, -${vit} VIT`, false);
    ctx.statText(u.x, u.y, `+${hp} HP, +${vit} VIT`, true);
  },

  warCry(ctx) {
    const { u } = ctx;
    const bVal = Math.max(2, Math.ceil((u.maxHp - u.hp) * 0.3));
    ctx.buff(u, { vit: bVal, dex: bVal }, 4);
    ctx.statText(u.x, u.y, `+${bVal} VIT, +${bVal} DEX`, true);
    ctx.damage(u, 2, { selfCost: true });
  },

  meteorKick(ctx) {
    const { u, t, skill } = ctx;
    if (!t) return;
    const dVal = t.agi + effectTotal(t.tempBuffs, 'agi');
    ctx.debuff(t, { agi: dVal }, 3);
    ctx.statText(t.x, t.y, `-${dVal} AGI`, false);
    ctx.damage(u, skill.hpCost, { selfCost: true });
  },

  foresight(ctx) {
    const { u, t, getEff } = ctx;
    const bVal = Math.max(2, Math.floor(getEff(u, 'int') * 0.3));
    ctx.buff(u, { int: bVal, dex: bVal, mp: bVal, maxMp: bVal }, 3);
    ctx.statText(u.x, u.y, `+${bVal} INT, +${bVal} DEX, +${bVal} MP`, true);
    if (!t) return;
    ctx.buff(t, { int: bVal, dex: bVal, mp: bVal, maxMp: bVal }, 3);
    ctx.statText(t.x, t.y, `+${bVal} INT, +${bVal} DEX, +${bVal} MP`, true);
  },

  overheal(ctx) {
    const { u, t, getEff } = ctx;
    const d = Math.max(1, Math.floor(getEff(u, 'int') * 0.3 + getEff(u, 'luk') * 0.2));
    ctx.buff(u, { heal: d }, 3);
    ctx.statText(u.x, u.y, `Auto heal for 2 turns`, true);
    if (!t || t === u) return;
    ctx.buff(t, { heal: d }, 3);
    ctx.statText(t.x, t.y, `Auto heal for 3 turns`, true);
  },

  rapid(ctx) {
    const { u } = ctx;
    ctx.buff(u, { doubleAttack: true }, 2);
    ctx.statText(u.x, u.y, 'Strikes twice for 1 turn', true);
  },

  charge(ctx) {
    const { u, getEff, effectKey } = ctx;
    const held = u.tempDebuffs?.find((e) => e.effectKey === effectKey)?.vit ?? 0; // charging again starts from the full VIT
    const full = getEff(u, 'vit') + held;
    const str = Math.floor(full * 0.5), vit = Math.floor(full * 0.7);
    ctx.debuff(u, { vit }, 2);
    ctx.buff(u, { str }, 2);
    ctx.statText(u.x, u.y, `+${str} STR, -${vit} VIT`, true);
  },

  endure(ctx) {
    const { u } = ctx;
    ctx.buff(u, { endure: true }, 4);
    ctx.statText(u.x, u.y, `Endure for 3 turns`, true);
  },

  link(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    ctx.buff(t, { guard: u.id }, 4);
    ctx.statText(t.x, t.y, `Linked for 4 turns`, true);
  },

  bearForm(ctx) {
    const { u, state } = ctx;
    const linked = guardedBy(state.units, u);
    const heal = 2 + 2 * linked.length;
    ctx.buff(u, { strPerLink: 2, heal, look: 'bear' }, 4);
    ctx.changeLook?.(u);
    ctx.statText(u.x, u.y, `+${heal} HP a turn`, true);
    const half = Math.max(1, Math.floor(heal / 2));
    for (const ally of linked) {
      ctx.buff(ally, { heal: half }, 3);
      ctx.statText(ally.x, ally.y, `+${half} HP a turn`, true);
    }
  },

  entangle(ctx) {
    const { u, state, skill } = ctx;
    for (const foe of unitsAround(state.units, u, skill)) {
      ctx.debuff(foe, { agi: 2 }, 3);
      ctx.statText(foe.x, foe.y, `-2 AGI`, false);
    }
    ctx.debuff(u, { rest: true }, 3);
  },
};
