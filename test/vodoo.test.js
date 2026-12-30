import { describe, it, expect } from 'vitest';
import { applyDamage } from '../src/sim/combat.js';
import { applySkillEffect } from '../src/sim/skills.js';
import { GameState } from '../src/sim/state.js';
import { endTurn } from '../src/sim/turn.js';
import { listStrikes } from '../src/ai/strikes.js';
import { describeAction } from '../src/ui/describe-action.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { flatWorld, makeCtx } from './helpers.js';

const [vodoo] = CLASS_SKILLS.shaman;

function unit(over = {}) {
  return { id: 1, player: 1, x: 0, y: 0, hp: 30, maxHp: 30, mp: 20, maxMp: 20, str: 20, agi: 5, vit: 5, dex: 20, luk: 5, int: 10, range: 1, level: 2, class: 'knight', ...over };
}

/** A Shaman and an ally against three enemies, the first two of them under Vodoo. */
function battle() {
  const state = new GameState({ seed: 1 });
  state.world = flatWorld();
  state.phase = 'playing';
  const shaman = unit({ class: 'shaman' }), ally = unit({ id: 2, x: 1 });
  const foes = [3, 4, 5].map((id) => unit({ id, player: 2, x: id - 1, y: 1 }));
  state.units = [shaman, ally, ...foes];
  state.rebuildIndexes();
  const sim = makeCtx(state);
  for (const foe of foes.slice(0, 2)) applySkillEffect(sim.ctx, shaman, foe, vodoo);
  return { state, shaman, ally, foes, ...sim };
}

const lost = (units) => units.map((u) => u.maxHp - u.hp);

describe('Vodoo', () => {
  it('passes part of the damage one target takes on to the others, once', () => {
    const { ctx, ally, foes } = battle();
    applyDamage(ctx, { attacker: ally, victim: foes[0], amount: 9, preHit: true });
    expect(lost(foes)).toEqual([9, 3, 0]);
    applyDamage(ctx, { attacker: ally, victim: foes[2], amount: 9, preHit: true });
    expect(lost(foes)).toEqual([9, 3, 9]);
    applyDamage(ctx, { attacker: ally, victim: foes[0], amount: 1, preHit: true });
    expect(lost(foes)).toEqual([10, 4, 9]); // never less than 1
  });

  it('splits a hit on the Shaman evenly, without passing it on again', () => {
    const { ctx, shaman, foes } = battle();
    applyDamage(ctx, { attacker: foes[2], victim: shaman, amount: 12, preHit: true });
    expect([shaman.hp, ...lost(foes)]).toEqual([26, 4, 4, 0]);
  });

  it('can bring several down with one blow, and leaves HP costs alone', () => {
    const { ctx, ally, foes, deaths } = battle();
    applyDamage(ctx, { attacker: foes[0], victim: foes[0], amount: 4, selfCost: true });
    expect(lost(foes)).toEqual([4, 0, 0]);
    foes[1].hp = 5;
    applyDamage(ctx, { attacker: ally, victim: foes[0], amount: 26, preHit: true });
    expect(deaths.map((d) => [d.victim.id, d.killer.id]).sort()).toEqual([[3, 2], [4, 2]]);
  });

  it('passes on poison too', () => {
    const { ctx, state, foes } = battle();
    foes[0].tempDebuffs = [...foes[0].tempDebuffs, { effectKey: 'poison', poison: 4, duration: 3 }];
    Object.assign(state, { initiativeOrder: [1, 3, 2, 4, 5], currentTurnIndex: 0 });
    endTurn(ctx);
    expect(lost(foes)).toEqual([4, 1, 0]);
  });

  it('the CPU prefers a target whose wounds others feel, and the preview says so', () => {
    const { state, ally, foes } = battle();
    const here = { gx: ally.x, gy: ally.y };
    const worth = (foe) => listStrikes(state, ally).find((s) => !s.skill && s.target === foe).worth(here).value;
    expect(worth(foes[0])).toBeGreaterThan(worth(foes[2]));
    expect(describeAction(state, ally, foes[0]).notes.some((n) => /^Vodoo deals \d+ to/.test(n.label))).toBe(true);
    expect(describeAction(state, ally, foes[2]).notes.some((n) => /^Vodoo/.test(n.label))).toBe(false);
  });
});
