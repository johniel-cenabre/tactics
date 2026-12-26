// Small, finite interface animations. Everything here moves only `transform`,
// `translate`, `scale` and `opacity`, which the browser composites without redoing
// layout, and nothing loops: an idle screen costs nothing extra.

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Quick start, slight overshoot, soft landing. */
export const SPRING = 'cubic-bezier(0.2, 1.35, 0.4, 1)';
export const SETTLE = 'cubic-bezier(0.2, 0.8, 0.3, 1)';

export function play(el, keyframes, options) {
  if (!el || REDUCED.matches) return null;
  return el.animate(keyframes, { duration: 200, easing: SETTLE, ...options });
}

/** Let something that is about to be removed fade away, using a throwaway copy. */
export function fadeOut(el, keyframes = { opacity: 0, scale: 0.97 }) {
  if (!el || REDUCED.matches) return;
  const { left, top, width } = el.getBoundingClientRect();
  const copy = el.cloneNode(true);
  copy.removeAttribute('id');
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;
  Object.assign(copy.style, {
    position: 'fixed', inset: 'auto', left: `${left}px`, top: `${top}px`, width: `${width}px`,
    margin: 0, transform: 'none', animation: 'none', pointerEvents: 'none',
  });
  // Outside the component, whose next render would clear the copy at once.
  document.querySelector('app-root').appendChild(copy);
  copy.animate(keyframes, { duration: 130, easing: 'ease-in', fill: 'forwards' }).finished.finally(() => copy.remove());
}

/**
 * Slide list items from where they were to where they are now.
 * @returns {() => void} call after the DOM has changed
 */
export function trackMoves(items, key) {
  const before = new Map([...items()].map((el) => [key(el), el.getBoundingClientRect()]));
  return () => {
    for (const el of items()) {
      const from = before.get(key(el)), to = el.getBoundingClientRect();
      if (!to.width) continue;
      if (!from?.width) {
        play(el, [{ opacity: 0, scale: 0.6 }, {}], { duration: 240, easing: SPRING });
        continue;
      }
      const dx = from.left - to.left, dy = from.top - to.top;
      if (Math.abs(dx) + Math.abs(dy) < 1) continue;
      play(el, [
        { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
        { transformOrigin: '0 0', transform: 'none' },
      ], { duration: 340, easing: SPRING });
    }
  };
}
