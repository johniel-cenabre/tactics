import { html, nothing } from 'lit';
import { CLASSES } from '../../data/classes.js';
import { CLASS_IMAGES, PORTRAIT_HEADS } from '../../data/class-look.js';

const hideBroken = (e) => { e.target.style.visibility = 'hidden'; };
const showLoaded = (e) => { e.target.style.visibility = ''; };

/**
 * Hero portrait in the shared frame. Every screen uses this, so all heroes appear at
 * the same size with the head in the same place (see styles/class-portrait.css).
 * `className` only sets how large the frame is on that screen.
 */
export function classPortrait(classKey, className = '') {
  const head = PORTRAIT_HEADS[classKey];
  const style = head ? `--aspect:${head[0]};--cx:${head[1]};--cy:${head[2]};--head:${head[3]}` : nothing;
  const initial = (CLASSES[classKey]?.name || '').charAt(0);
  return html`
    <span class="class-portrait ${className}" data-initial=${initial}>
      ${classKey ? html`<img class=${head ? 'framed' : ''} style=${style} src=${CLASS_IMAGES[classKey] || ''}
        alt="" referrerpolicy="no-referrer" @error=${hideBroken} @load=${showLoaded} />` : ''}
    </span>`;
}
