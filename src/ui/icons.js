// Line icons shared by every screen, drawn on a 24px grid in the current color.

import { html, svg } from 'lit';

const PATHS = {
  attack: svg`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,
  skill: svg`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,
  rally: svg`<path d="M6 21V3.5M6 4.5h12l-3.2 4 3.2 4H6"/>`,
  goals: svg`<path d="m4 6.8 1.7 1.7L9 5.2M12.5 7H20M4 13.8l1.7 1.7L9 12.2M12.5 14H20M12.5 19.5H17"/>`,
  check: svg`<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  end: svg`<path d="M7 4h10M7 20h10M8 4c0 5 8 5 8 8s-8 3-8 8M16 4c0 5-8 5-8 8s8 3 8 8"/>`,
  undo: svg`<path d="M8 5 4 9l4 4M4 9h9.5a5 5 0 0 1 0 10H11"/>`,
  danger: svg`<path d="M12 4 21 20H3zM12 10v4.5M12 17.2v.3"/>`,
  menu: svg`<path d="M5 7h14M5 12h14M5 17h14"/>`,
  skip: svg`<path d="m5 6 7 6-7 6zM12 6l7 6-7 6z"/>`,
  lock: svg`<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>`,
  star: svg`<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z"/>`,
  tank: svg`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6z"/>`,
  melee: svg`<path d="M5 19l3-3M6.5 14.5l3 3M9 15 19 5V4h-1L8 14z"/>`,
  support: svg`<path d="M12 5v14M5 12h14"/>`,
  ranged: svg`<path d="M6 4c8 1 13 6 14 14M6 4l14 14M4 20 15 9M4 16v4h4"/>`,
  caster: svg`<path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>`,
  story: svg`<path d="M5 5.5c3-1 5-1 7 .5 2-1.5 4-1.5 7-.5V19c-3-1-5-1-7 .5-2-1.5-4-1.5-7-.5zM12 6v13.5"/>`,
  pvp: svg`<path d="M4 4l11 11M4 4v3l9 9M20 4 9 15M20 4v3l-9 9M6 14l4 4M18 14l-4 4M4 20l3-3M20 20l-3-3"/>`,
  pvcpu: svg`<path d="m12 3 7 2.6v5.6c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V5.6zM9 11l2.2 2.2L15.5 9"/>`,
  cvcpu: svg`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>`,
  online: svg`<path d="M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>`,
};

export function icon(name, className = '') {
  return html`<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
}
