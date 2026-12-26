// Small building blocks shared by the unit panels: HP/MP bars and effect chips.

import { html } from 'lit';
import { keyed } from 'lit/directives/keyed.js';

/** Labeled bar; the numbers stay readable next to it. */
export function meter(label, kind, value, max) {
  return html`
    <span class="meter-label">${label}</span>
    <span class="meter meter-${kind}"><i style="transform:scaleX(${max ? Math.max(0, value) / max : 0})"></i></span>
    <span class="meter-value">${keyed(value, html`<b class="bump">${value}</b>`)}/${max}</span>`;
}

export function effectChips(unit) {
  const chip = (kind) => ({ name, detail }) => html`<li class="chip chip-${kind}">${name}${detail ? html` <small>${detail}</small>` : ''}</li>`;
  const list = [...(unit.buffs ?? []).map(chip('good')), ...(unit.debuffs ?? []).map(chip('bad'))];
  return list.length ? html`<ul class="chips">${list}</ul>` : '';
}

/** Circle for the blue side, diamond for the red one: never color alone. */
export function crest(player) {
  return html`<span class="crest player-${player}" aria-hidden="true"></span>`;
}
