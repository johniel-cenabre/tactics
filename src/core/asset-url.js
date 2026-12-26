// Where static files live. The production bundle sits next to assets/, the dev
// bundle (src/game.bundle.js) one level below it.

const IN_SRC = /\/src\/[^/]*$/.test(import.meta.url);
const BASE = new URL(IN_SRC ? '../assets/' : './assets/', import.meta.url).href;

export function assetUrl(path) {
  return BASE + path;
}
