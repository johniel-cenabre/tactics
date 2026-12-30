import { html, nothing } from 'lit';
import { CLASSES } from '../../data/classes.js';
import { PORTRAIT_HEADS } from '../../data/class-look.js';
import { assetUrl } from '../../core/asset-url.js';

const hideBroken = (e) => { e.target.style.visibility = 'hidden'; };
const showLoaded = (e) => { e.target.style.visibility = ''; };

/**
 * Hero portrait in the shared frame: the whole picture where there is room, the face in
 * small frames, all heroes at the same size (see styles/class-portrait.css).
 * `className` only sets how large the frame is on that screen.
 */
export function classPortrait(classKey, className = '') {
  const head = PORTRAIT_HEADS[classKey];
  const style = head ? `--cx:${head[0]};--cy:${head[1]};--head:${head[2]}` : nothing;
  const initial = (CLASSES[classKey]?.name || '').charAt(0);
  return html`
    <span class="class-portrait ${className}" data-initial=${initial}>
      ${classKey ? html`<img class=${head ? 'framed' : ''} style=${style} src=${assetUrl(`portraits/${classKey}.webp`)}
        alt="" @error=${hideBroken} @load=${showLoaded} />` : ''}
    </span>`;
}
