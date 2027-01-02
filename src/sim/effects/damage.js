// Damage-dealing effect handlers. Damage math is ported verbatim from the
// original game. `ctx.damage(victim, d, { heal, spell })` centralizes the hit
// roll, floating text, vodoo mirror, and death handling.

import { unitsAround } from '../area.js';
import { lower } from './steal.js';

export const damageEffects = {
  arcaneBolt(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(u, 'int') * 0.8 - (getEff(t, 'int') * 0.4 + getEff(t, 'luk') * 0.3)));
    ctx.damage(t, d, { spell: true });
  },

  pierce(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 0.7));
    ctx.damage(t, d);
  },

  snipe(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'dex') * 0.7 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  execute(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'agi') * 0.8 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  berserk(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    ctx.damage(t, Math.max(1, Math.floor(getEff(u, 'str') * 0.85 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2))));
    ctx.damage(u, 4, { selfCost: true });
  },

  drain(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const armor = getEff(t, 'int') * 0.4 + getEff(t, 'luk') * 0.3;
    const dHp = Math.max(1, Math.ceil(getEff(u, 'int') * 0.6 - armor));
    const dMp = Math.min(t.mp, Math.max(1, Math.ceil(getEff(u, 'int') * 0.4 - armor)));
    ctx.damage(t, dHp, { spell: true });
    ctx.damage(u, dHp, { heal: true });
    t.mp = Math.max(0, t.mp - dMp); // the damage may have come off MP already
    u.mp = Math.min(u.maxMp, u.mp + dMp);
    ctx.statText(u.x, u.y, `+${dHp} HP and +${dMp} MP`, true);
    ctx.statText(t.x, t.y, `-${dHp} HP and -${dMp} MP`, false);
  },

  shuriken(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(u, 'dex') * 0.8 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  chokuto(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 0.6 + getEff(u, 'dex') * 0.5 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  bite(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 0.5 + getEff(u, 'agi') * 0.4 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  judgement(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor((u.maxHp - u.hp) - (getEff(t, 'int') * 0.2 + getEff(t, 'luk') * 0.1)));
    ctx.damage(t, d, { spell: true });
  },

  exorcise(ctx) {
    const { t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor((t.maxHp - t.hp) * 1.3 - (getEff(t, 'int') * 0.2 + getEff(t, 'luk') * 0.1)));
    ctx.damage(t, d, { spell: true });
  },

  ambush(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'luk') * 0.8 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d);
  },

  feast(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 0.85 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    const isHit = ctx.damage(t, d);
    if (isHit) ctx.damage(u, d, { heal: true });
  },

  concoct(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'int') * 0.8 - (getEff(t, 'int') * 0.4 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d, { spell: true });
    u.luk += d;
    ctx.statText(u.x, u.y, `+${d} LUK`, true);
  },

  bloodSuck(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor((u.mp * 0.6 + getEff(u, 'int') * 0.6) - (t.hp * 0.3 + getEff(t, 'luk') * 0.1)));
    const isHit = ctx.damage(t, d, { spell: true });
    if (isHit) ctx.damage(u, d, { heal: true });
  },

  gnaw(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 1.2 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d, { spell: true });
    ctx.damage(u, d, { heal: true });
  },

  skewer(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(u, 'str') * 0.4 + getEff(u, 'dex') * 0.5 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    if (!ctx.damage(t, d)) return;
    const lost = lower(t, 'agi', Math.max(1, Math.floor(d / 2)));
    ctx.statText(t.x, t.y, `-${lost} AGI`, false);
  },

  unholyLight(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(u, 'int') * 0.8 + getEff(u, 'luk') * 0.5 - (getEff(t, 'int') * 0.4 + getEff(t, 'luk') * 0.3)));
    ctx.damage(t, d, { spell: true });
    const mp = Math.min(t.mp, d);
    t.mp -= mp;
    if (mp) ctx.statText(t.x, t.y, `-${mp} MP`, false);
  },

  /** `lender` is the Demon behind the possessed ally: the fire is hers. */
  hellFire(ctx) {
    const { u, t, getEff, lender = u } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.ceil(getEff(lender, 'int') * 1.5 - (getEff(t, 'int') * 0.2 + getEff(t, 'luk') * 0.1)));
    ctx.damage(t, d, { spell: true });
    const burn = Math.max(1, Math.ceil(getEff(lender, 'luk') * 0.8 - getEff(t, 'luk') * 0.1));
    ctx.debuff(t, { poison: burn }, 2);
    ctx.statText(t.x, t.y, `${burn} burn for 2 turns`, false);
  },

  repent(ctx) {
    const { u, state, skill, getEff } = ctx;
    const power = (u.hp + u.mp) * 0.5;
    for (const foe of unitsAround(state.units, u, skill)) {
      ctx.damage(foe, Math.max(1, Math.floor(power - (getEff(foe, 'int') * 0.2 + getEff(foe, 'luk') * 0.1))), { spell: true });
    }
    u.mp = 0;
    ctx.damage(u, u.hp, { selfCost: true });
  },

  crushingBough(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const d = Math.max(1, Math.floor(getEff(u, 'str') * 0.6 + getEff(u, 'vit') * 0.3 + getEff(u, 'dex') * 0.2 - (getEff(t, 'vit') * 0.3 + getEff(t, 'luk') * 0.2)));
    ctx.damage(t, d, { spell: true });
  },
};
