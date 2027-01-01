// Terrain artwork: pinned source, access to its sheets, and the attribution that goes
// with it.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { Canvas } from './atlas.mjs';

const CACHE = process.env.LPC_CACHE || join(dirname(fileURLToPath(import.meta.url)), '.cache');

const COMMIT = 'f07f7f5892e67c932c68f70bb04472f2c64e46bc';
export const LPC_REVISED_RAW = `https://raw.githubusercontent.com/ElizaWy/LPC/${COMMIT}/`;
export const LPC_REVISED_SOURCE = `https://github.com/ElizaWy/LPC/tree/${COMMIT}`;

export const TERRAIN_CREDITS = {
  everyone: 'Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling), Hyptosis, bluecarrot16, Demetrius',
  license: 'OGA-BY 3.0 (https://static.opengameart.org/OGA-BY-3.0.txt)',
  items: [
    'Terrain (grass, dirt, shallows): Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling) — https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles',
    'Cliffs: Eliza Wyatt (DeathsDarling), Lanea Zimmerman (Sharm)',
    'Trees: Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling) — https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles',
    'Rocks: Eliza Wyatt (DeathsDarling)',
    'Plants: Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling), Hyptosis — https://opengameart.org/content/lots-of-free-2d-tiles-and-sprites-by-hyptosis',
    'Flowers and mushrooms: Lanea Zimmerman (Sharm), Hyptosis, bluecarrot16 (rose bush, CC0), Eliza Wyatt (DeathsDarling)',
    'Wildflowers: Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling), Demetrius — https://opengameart.org/content/lpc-winter-tiles',
    'Stone floor tiles: Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling) — https://opengameart.org/content/lpc-dungeon-elements',
    'Buildings, bridges, pillars, doors, thrones, walls, lamps, candles, campfires, fences, bones, crates, barrels, wolf stones (story map and stages): Lanea Zimmerman (Sharm), Eliza Wyatt (DeathsDarling) — https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles, https://opengameart.org/content/lpc-interior-castle-tiles, https://opengameart.org/content/lpc-dungeon-elements, https://opengameart.org/content/lpc-modified-base-tiles',
    'Stone slab (story map and stages): bluecarrot16 — https://opengameart.org/content/lpc-blacksmith',
    'Lumber (stages): bluecarrot16, Eliza Wyatt (DeathsDarling) — https://opengameart.org/content/lpc-woodshop',
  ],
};

export async function sheet(path) {
  const local = join(CACHE, 'revised', path);
  if (!existsSync(local)) {
    const res = await fetch(LPC_REVISED_RAW + path.split('/').map(encodeURIComponent).join('/'));
    if (!res.ok) throw new Error(`${res.status} fetching ${path}`);
    mkdirSync(dirname(local), { recursive: true });
    writeFileSync(local, Buffer.from(await res.arrayBuffer()));
  }
  const { data, info } = await sharp(readFileSync(local)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Copy of a sheet region, optionally multiplied by a tint. */
export function region(src, x, y, w, h, tint = null) {
  const out = new Canvas(w, h);
  out.blit(src.data, src.w, x, y, w, h, 0, 0);
  if (tint) {
    for (let p = 0; p < out.data.length; p += 4) {
      for (let c = 0; c < 3; c++) out.data[p + c] = Math.min(255, Math.round(out.data[p + c] * tint[c]));
    }
  }
  return out;
}
