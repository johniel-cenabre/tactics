// The loading screen is part of index.html, so it is up before any script or style is in.
// This is the other half: the game waits for its styles, then clears the screen away.

const LONGEST_MS = 4000; // once the scripts run: a menu over an unfinished board beats no menu
const FONTS = ['700 1em Almendra', '500 1em Outfit'];

/** Resolves once the game's stylesheet applies; index.html loads it beside the first picture. */
export function stylesReady() {
  const link = document.getElementById('game-styles');
  if (link.media !== 'print') return Promise.resolve();
  return new Promise((done) => link.addEventListener('load', done, { once: true }));
}

/** Clear the loading screen once the first picture and the fonts are in, or when that takes too long. */
export async function endLoading(firstPicture) {
  const all = Promise.allSettled([firstPicture, ...FONTS.map((font) => document.fonts.load(font))]);
  await Promise.race([all, new Promise((done) => setTimeout(done, LONGEST_MS))]);
  fadeLoading();
}

export function fadeLoading() {
  const screen = document.getElementById('loading');
  screen?.addEventListener('transitionend', () => screen.remove(), { once: true });
  screen?.classList.add('done');
}
