// Effects that need extra systems: damage-over-time debuffs, knockback, mirror,
// changing shape and summoning.

import { CLASSES } from '../../data/classes.js';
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
    ctx.damage(u, skill.hpCost, { selfCost: true });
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

  reanimate(ctx) {
    const { u, state } = ctx;
    if (!ctx.reanimate) return;
    const list = state.units;
    let bestAll = null;
    let oBestAll = -1;
    let bestAlly = null;
    let oBestAlly = -1;
    let hadDeadAlly = false;
    for (let i = 0; i < list.length; i++) {
      const d = list[i];
      if (d.hp > 0 || d.downed) continue;
      if (d.isReanimated) continue;
      const oD = d.deathOrder ?? 0;
      if (oD >= oBestAll) { oBestAll = oD; bestAll = d; }
      if (d.player === u.player) {
        hadDeadAlly = true;
        if (oD >= oBestAlly) { oBestAlly = oD; bestAlly = d; }
      }
    }
    const pick = hadDeadAlly ? bestAlly : bestAll;
    if (pick) ctx.reanimate(u, pick);
  },
};
