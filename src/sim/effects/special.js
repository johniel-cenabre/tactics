// Effects that need extra systems: damage-over-time debuffs, knockback, mirror,
// changing shape and summoning.

import { CLASSES } from '../../data/classes.js';
import { unitsAround } from '../area.js';
import { lastFallen } from '../transform.js';

export const specialEffects = {
  poison(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const poisonVal = Math.max(1, Math.ceil(getEff(u, 'luk') * 0.4 - getEff(t, 'luk') * 0.1));
    ctx.debuff(t, { poison: poisonVal }, 3);
    ctx.statText(t.x, t.y, `${poisonVal} poison for 3 turns`, false);
  },

  infect(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const poisonVal = Math.max(1, Math.ceil(getEff(u, 'luk') * 0.4 - getEff(t, 'luk') * 0.1));
    ctx.debuff(t, { poison: poisonVal }, 4);
    ctx.statText(t.x, t.y, `${poisonVal} poison for 4 turns`, false);
  },

  vodoo(ctx) {
    const { u, t } = ctx;
    if (!t) return;
    ctx.debuff(t, { vodoo: u.id }, 5);
    ctx.statText(t.x, t.y, `Vodoo for 5 turns`, false);
  },

  spiritForm(ctx) {
    const { u, state } = ctx;
    const fallen = lastFallen(state.units, u);
    if (!fallen) return;
    ctx.buff(u, { form: fallen.class, mpShield: true }, 4);
    ctx.transform(u, fallen.class);
    ctx.extraTurn();
    ctx.statText(u.x, u.y, `${CLASSES[fallen.class].name} for 3 turns`, true);
  },

  possess(ctx) {
    const { u, t, skill } = ctx;
    if (!t) return;
    if (skill.hpCost) ctx.damage(u, skill.hpCost, { selfCost: true });
    if (u.hp > 0) ctx.possess?.(t);
  },

  powerShot(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'dex') * 0.6 + getEff(u, 'str') * 0.3 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    const isHit = ctx.damage(t, d);
    if (isHit && ctx.knockback) {
      const tilesToPush = 1 + Math.floor(d / 5);
      ctx.knockback(u, t, tilesToPush);
    }
  },

  /** `ctx.reanimate` is missing in a forecast, where whoever it would reach stands around the caster. */
  reanimate(ctx) {
    const { u, state, skill, getEff } = ctx;
    const risen = ctx.reanimate ? ctx.reanimate(u) : u;
    if (!risen) return;
    for (const foe of unitsAround(state.units, u, skill, risen)) {
      ctx.damage(foe, Math.max(1, Math.ceil(getEff(u, 'int') * 0.7 - (getEff(foe, 'int') * 0.4 + getEff(foe, 'luk') * 0.3))), { spell: true });
    }
  },
};
