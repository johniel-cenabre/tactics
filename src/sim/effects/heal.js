// Heal / MP effect handlers.

import { steal } from './steal.js';

export const healEffects = {
  chakra(ctx) {
    const { u, t, getEff } = ctx;
    ctx.damage(u, Math.max(1, Math.floor(getEff(u, 'int') * 0.3 + getEff(u, 'luk') * 0.15)), { heal: true });
    if (!t || t === u) return;
    ctx.damage(t, Math.max(1, Math.floor(getEff(u, 'int') * 0.3 + getEff(t, 'luk') * 0.15)), { heal: true });
  },

  sacrifice(ctx) {
    const { u, t, getEff } = ctx;
    const d = Math.max(1, Math.floor(getEff(u, 'int') * 0.5));
    ctx.damage(t, d, { heal: true });
    ctx.damage(u, 3, { selfCost: true });
  },

  manaDrain(ctx) {
    const { u, t, getEff } = ctx;
    if (!t) return;
    const dVal = steal(u, t, 'mp', Math.max(1, Math.floor(getEff(t, 'int') * 0.3)));
    u.mp = Math.min(u.maxMp, u.mp);
    ctx.statText(t.x, t.y, `-${dVal} MP`, false);
    ctx.statText(u.x, u.y, `+${dVal} MP`, true);
  },
};
