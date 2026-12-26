import { html } from 'lit';
import { icon } from '../icons.js';

/** Stage stars in goal order: filled when kept, popping when just earned. */
export function starRow(goals, kept, fresh = []) {
  return html`
    <span class="stars" role="img" aria-label="${kept.length} of ${goals.length} stars">
      ${goals.map(({ id }, i) => icon('star', `${kept.includes(id) ? 'kept' : ''} ${fresh.includes(id) ? `fresh fresh-${i}` : ''}`))}
    </span>`;
}

/** The goals behind the stars, ticked off as they are met. */
export function starGoals(goals, kept, fresh = []) {
  return html`
    <ul class="star-goals">
      ${goals.map(({ id, label }) => html`
        <li class="${kept.includes(id) ? 'kept' : ''}">${icon('star', kept.includes(id) ? 'kept' : '')}
          <span>${label}${fresh.includes(id) ? html` <strong>New</strong>` : ''}</span></li>`)}
    </ul>`;
}
