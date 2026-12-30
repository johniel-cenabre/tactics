// Liberated Pixel Cup (LPC) layer compositor.
//
// Pulls the individual layers of the Universal LPC character library (pinned
// commit, cached on disk), recolors them through the library's palettes and
// stacks them into finished animation strips. No game knowledge lives here: a
// "recipe" is just a body type plus an ordered list of [definition, options].

import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { enlargeCell, FramePainter } from './hd.mjs';
import { CUSTOM_GEAR, gearLayers, spearToTube } from './gear.mjs';
import { TREATMENTS } from './treatments.mjs';

const COMMIT = '505d947928f051c420a5e7edd495e7649c21855c';
const REMOTE = `https://raw.githubusercontent.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/${COMMIT}/`;
export const LPC_SOURCE = `https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator/tree/${COMMIT}`;

const BODY_FRAME = 64;
const ROW_OF_DIR = [0, 1, 2, 3]; // up, left, down, right — the LPC row order
const DIRS = ['up', 'left', 'down', 'right'];

/** Base animations: frame count, and whether the sheet holds four directions. */
export const ANIMATIONS = {
  walk: { frames: 9, dirs: 4 },
  slash: { frames: 6, dirs: 4 },
  thrust: { frames: 8, dirs: 4 },
  shoot: { frames: 13, dirs: 4 },
  spellcast: { frames: 7, dirs: 4 },
  hurt: { frames: 6, dirs: 1 },
};

/** Oversized weapon sheets → the base animation whose frames they line up with. */
const OVERSIZE = {
  walk_128: { anim: 'walk', size: 128 },
  slash_128: { anim: 'slash', size: 128 },
  slash_oversize: { anim: 'slash', size: 192 },
  thrust_128: { anim: 'thrust', size: 128 },
  thrust_oversize: { anim: 'thrust', size: 192 },
};

export class LpcLibrary {
  constructor(cacheDir) {
    this.cacheDir = cacheDir;
    this.palettes = new Map();
    this.usedDefinitions = new Map(); // definition path → Set(sprite paths)
  }

  async file(path) {
    const local = join(this.cacheDir, path);
    if (existsSync(local)) {
      const buf = readFileSync(local);
      return buf.length ? buf : null;
    }
    const res = await fetch(REMOTE + path);
    if (!res.ok && res.status !== 404) throw new Error(`${res.status} fetching ${path}`);
    const buf = res.ok ? Buffer.from(await res.arrayBuffer()) : Buffer.alloc(0);
    mkdirSync(dirname(local), { recursive: true });
    writeFileSync(local, buf); // an empty file remembers "this layer does not exist"
    return buf.length ? buf : null;
  }

  async json(path) {
    const buf = await this.file(path);
    if (!buf) throw new Error(`Missing LPC file: ${path}`);
    return JSON.parse(buf.toString('utf8'));
  }

  async image(path) {
    const buf = await this.file(path);
    if (!buf) return null;
    const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { data, w: info.width, h: info.height };
  }

  async palette(material, version) {
    const key = `${material}_${version}`;
    if (!this.palettes.has(key)) {
      this.palettes.set(key, await this.json(`palette_definitions/${material}/${key}.json`));
    }
    return this.palettes.get(key);
  }

  /** Resolve a color name ("navy", "lpcr.navy") or "#rrggbb" to a dark→light ramp. */
  async ramp(name, material, refs, length) {
    if (name.startsWith('#')) return rampFromHex(name, length);
    const [wantVersion, wantName] = name.includes('.') ? name.split('.') : [null, name];
    for (const ref of refs) {
      const [mat, version] = ref.includes('.') ? ref.split('.') : [material, ref];
      if (wantVersion && version !== wantVersion) continue;
      const colors = (await this.palette(mat, version))[wantName];
      if (colors) return colors.map(parseHex);
    }
    throw new Error(`Unknown ${material} color "${name}"`);
  }
}

const parseHex = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Hue-shifted ramp: cool, deep shadows and slightly warm highlights. */
export function rampFromHex(hex, length = 6) {
  const [r, g, b] = parseHex(hex);
  const shadow = [26, 18, 34];
  const stops = length === 3
    ? [0.45, 1, 1.35]
    : [0.16, 0.4, 0.62, 0.82, 1, 1.24];
  return stops.map((s) => [r, g, b].map((c, i) => {
    const v = s <= 1 ? shadow[i] * (1 - s) + c * s : c + (255 - c) * (s - 1) * (i === 2 ? 0.75 : 1);
    return Math.max(0, Math.min(255, Math.round(v)));
  }));
}

function recolor(img, from, to) {
  const d = img.data;
  const n = Math.min(from.length, to.length);
  for (let p = 0; p < d.length; p += 4) {
    if (!d[p + 3]) continue;
    for (let i = 0; i < n; i++) {
      const f = from[i];
      if (Math.abs(d[p] - f[0]) <= 1 && Math.abs(d[p + 1] - f[1]) <= 1 && Math.abs(d[p + 2] - f[2]) <= 1) {
        [d[p], d[p + 1], d[p + 2]] = to[i];
        break;
      }
    }
  }
}

/** Gradient-map a pre-colored layer by brightness (for items without palettes). */
function tint(img, ramp) {
  const d = img.data;
  let lo = 255, hi = 0;
  const lum = (p) => 0.3 * d[p] + 0.59 * d[p + 1] + 0.11 * d[p + 2];
  for (let p = 0; p < d.length; p += 4) {
    if (d[p + 3] < 128) continue;
    const l = lum(p);
    if (l < lo) lo = l;
    if (l > hi) hi = l;
  }
  const span = Math.max(1, hi - lo);
  for (let p = 0; p < d.length; p += 4) {
    if (!d[p + 3]) continue;
    const t = ((lum(p) - lo) / span) * (ramp.length - 1);
    const c = ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t)))];
    [d[p], d[p + 1], d[p + 2]] = c;
  }
}

const isObject = (v) => v && typeof v === 'object';

function recolorSlots(def) {
  const r = def.recolors;
  if (!r) return [];
  return r.material ? [r] : Object.values(r).filter(isObject);
}

/** Load one layer image, already recolored; null when the library has no such sheet. */
async function loadLayer(lib, defPath, def, basePath, anim, custom, opts, bodyColor) {
  const slots = recolorSlots(def);
  const variant = opts.variant ?? (slots.length ? null : def.variants?.[0]);
  const file = (variant ?? '').replaceAll(' ', '_');
  const stem = `spritesheets/${basePath}`;
  let path;
  if (custom) path = file ? `${stem.replace(/\/$/, '')}/${file}.png` : `${stem.replace(/\/$/, '')}.png`;
  else path = file ? `${stem}${anim}/${file}.png` : `${stem}${anim}.png`;
  const img = await lib.image(path);
  if (!img) return null;
  if (!lib.usedDefinitions.has(defPath)) lib.usedDefinitions.set(defPath, new Set());
  lib.usedDefinitions.get(defPath).add(basePath.replace(/\/$/, ''));

  const names = [opts.color ?? (def.match_body_color ? bodyColor : null), opts.color2, opts.color3];
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const name = names[i];
    if (!name) continue;
    const meta = await lib.json(`palette_definitions/${slot.material}/meta_${slot.material}.json`);
    const base = slot.base ?? meta.base;
    const from = slot.source
      ? slot.source.map(parseHex)
      : await lib.ramp(base, slot.material, [meta.default, 'lpcr'], 6);
    const to = await lib.ramp(name, slot.material, slot.palettes ?? [meta.default], from.length);
    recolor(img, from, to);
  }
  if (opts.asTube) spearToTube(img);
  if (opts.tint) tint(img, rampFromHex(opts.tint));
  return img;
}

export const CANVAS = 256; // every composed frame is centered on this canvas
/** Ground contact point of the LPC body on that canvas. */
export const FEET = { x: CANVAS / 2, y: CANVAS / 2 + 29 };

const HEAD_PARTS = /^(head|hair|hat|facial|beards|eyes)\//;
const GEAR = /^(weapon|shield)\//;
/** How upright a figure still is on each frame of the collapse. */
const COLLAPSE = [1, 0.7, 0.3, 0, 0, 0];

/** How much a layer catches the light: polished metal, hair, everything else. */
function glossOf(def, base) {
  if (base.startsWith('weapon/magic')) return 0.25;
  if (base.startsWith('weapon/') || base.startsWith('shield/')) return 0.85;
  if (recolorSlots(def)[0]?.material === 'metal') return 0.8;
  return base.startsWith('hair/') ? 0.22 : 0.04;
}

/**
 * Compose one animation of a recipe.
 * @returns {Uint8ClampedArray[][]} frames[dir][i] — RGBA, CANVAS*HD square
 */
export async function composeAnimation(lib, recipe, anim, { bare = false } = {}) {
  const spec = ANIMATIONS[anim];
  const layers = [];
  let custom = null;
  for (const [defPath, opts = {}] of recipe.layers) {
    if (opts.only && !opts.only.includes(anim)) continue;
    if (CUSTOM_GEAR[defPath]) { if (!bare || CUSTOM_GEAR[defPath].floats) custom = defPath; continue; }
    if (bare && defPath.startsWith('weapons/')) continue;
    const def = await lib.json(`sheet_definitions/${defPath}.json`);
    for (let n = 1; def[`layer_${n}`]; n++) {
      const layer = def[`layer_${n}`];
      let base = layer[recipe.body] ?? layer.male ?? layer.female;
      if (!base) continue;
      if (base.includes('${head}')) base = base.replace('${head}', recipe.face);
      const over = layer.custom_animation ? OVERSIZE[layer.custom_animation] : null;
      if (layer.custom_animation && over?.anim !== anim) continue;
      const img = await loadLayer(lib, defPath, def, base, anim, !!over, opts, recipe.skin);
      if (!img) continue;
      layers.push({
        img, z: opts.z ?? layer.zPos, size: over?.size ?? BODY_FRAME,
        below: opts.belowChin, treat: opts.treat, part: HEAD_PARTS.test(base) ? 'head' : GEAR.test(base) ? 'gear' : 'body',
        straight: !opts.asTube && /^weapon\/(sword|polearm|magic\/simple)/.test(base), isSkull: base.startsWith('head/heads/'), gloss: glossOf(def, base),
      });
    }
  }
  const out = [];
  for (let d = 0; d < spec.dirs; d++) {
    const row = [];
    for (let f = 0; f < spec.frames; f++) row.push(paintFrame(layers, custom ? gearLayers(custom, anim, d, f) : [], f, ROW_OF_DIR[d], anim === 'hurt' ? COLLAPSE[f] : 1));
    out.push(row);
  }
  return out;
}

/** Erase everything above a source row, e.g. wraps drawn for the original big head. */
function clipAbove(cell, row) {
  const rows = Math.max(0, Math.min(cell.h, Math.round((row - cell.y0) * 4)));
  cell.data.fill(0, 0, rows * cell.w * 4);
}

function paintFrame(layers, gear, col, row, upright) {
  const cells = layers.map((l) => ({ ...l, cell: enlargeCell(l.img, l.size, col, row, l), off: (CANVAS - l.size) / 2 }));
  for (const c of cells) if (c.cell && c.treat) c.cell = TREATMENTS[c.treat](c.cell, { dir: DIRS[row], frame: col }) ?? c.cell;
  for (const g of gear) cells.push({ ...g, off: (CANVAS - BODY_FRAME) / 2 });
  cells.sort((a, b) => a.z - b.z);
  const skull = cells.find((c) => c.isSkull && c.cell);
  let pivot = null;
  if (skull) {
    const { x0, x1, y1 } = skull.cell.box;
    pivot = { x: skull.off + (x0 + x1 + 1) / 2, y: skull.off + y1 };
  }
  const painter = new FramePainter(CANVAS, FEET, pivot, upright);
  for (const { cell, off, part, gloss, below } of cells) {
    if (cell && below && pivot) clipAbove(cell, pivot.y + 1 - off);
    if (cell) painter.draw(cell, off, off, { part, gloss });
  }
  return painter.finish();
}

/** Author / license rows for every library definition that was actually used. */
export async function collectCredits(lib) {
  const rows = [];
  for (const [defPath, used] of lib.usedDefinitions) {
    const def = await lib.json(`sheet_definitions/${defPath}.json`);
    const credits = (def.credits ?? []).filter((c) => {
      const file = c.file.replace(/\/$/, '');
      return [...used].some((u) => u.startsWith(file) || file.startsWith(u));
    });
    for (const c of credits.length ? credits : def.credits ?? []) {
      rows.push({ item: def.name, file: c.file, authors: c.authors, licenses: c.licenses, urls: c.urls });
    }
  }
  return rows.sort((a, b) => a.file.localeCompare(b.file));
}
