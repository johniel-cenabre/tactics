// The two faces of a rally: choosing who gathers where, and following it once it is
// under way. Both let the player put units in or take them out.

import { html } from 'lit';
import { actions } from '../actions.js';
import { icon } from '../icons.js';
import { classPortrait } from './class-portrait.js';

function unitSwitches({ player, units }) {
  const note = (u) => (u.arrived ? ', arrived' : '');
  return html`
    <div class="rally-units" role="group" aria-label="Units in the rally">
      ${units.map((u) => html`
        <button type="button" class="rally-unit player-${player} ${u.arrived ? 'arrived' : ''}" aria-pressed=${u.joined}
          aria-label="${u.name}${note(u)}" title=${u.name} @click=${() => actions.toggleRallyUnit(player, u.id)}>
          ${classPortrait(u.class)}<span class="rally-check">${icon('check')}</span>
        </button>`)}
    </div>`;
}

const joined = (rally) => rally.units.filter((u) => u.joined).length;
const people = (n) => (n === 1 ? '1 unit' : `${n} units`);

export function rallyPlan(rally) {
  const count = joined(rally);
  const next = !count ? 'Choose at least one unit.'
    : rally.spot ? `${people(count)} will gather at the flag.` : 'Now pick a spot on the board.';
  return html`
    <section class="panel rally-plan" aria-label="Plan a rally">
      <p>Choose who joins. <strong role="status">${next}</strong></p>
      ${unitSwitches(rally)}
    </section>`;
}

export function rallyPlanActions(rally) {
  return html`
    <button type="button" class="btn action" @click=${() => actions.cancel()}>Cancel</button>
    <button type="button" class="btn btn-gold action" ?disabled=${!rally.spot || !joined(rally)} @click=${() => actions.startRally()}>
      ${icon('rally')}<span>${rally.started ? 'Update' : 'Start'}<span class="wide"> rally</span></span>
    </button>`;
}

/** `open` and `toggle` fold the units away where space is short. */
export function rallyStatus(rally, open, toggle) {
  const arrived = rally.units.filter((u) => u.arrived).length, all = joined(rally);
  return html`
    <section class="panel rally-status" aria-label="Rally">
      <header>
        <h2 class="title">Rally <small>${arrived} of ${all} arrived</small></h2>
        <button type="button" class="rally-toggle" aria-expanded=${open} aria-label="Rally, ${arrived} of ${all} arrived. Units" @click=${toggle}>
          ${icon('rally')}${arrived}/${all}
        </button>
        <button type="button" class="btn" @click=${() => actions.stopRally(rally.player)}>Stop</button>
      </header>
      <div class="rally-more ${open ? 'open' : ''}">
        ${unitSwitches(rally)}
        <p>Changes apply from each unit’s next turn.</p>
      </div>
    </section>`;
}
