// What people built on a story stage, as solid blocks of stone and timber: fortress walls,
// ruins, the rails of plank bridges and the bridge over the river. All of a map's blocks are
// one mesh with one draw call, painted from the stage's own art.

import * as THREE from 'three';
import { TILE_SIZE } from '../../config.js';
import { TILE_PX } from '../../data/terrain-sprites.js';
import { TileType } from '../../world/tile-types.js';
import { FOG_VERTEX, FOG_FRAGMENT, VEIL_VERTEX, VEIL_FRAGMENT } from '../sprites/shader-chunks.js';
import { sharedUniforms } from '../sprites/shared-uniforms.js';
import { tileHash } from './hash.js';
import { tileSurfaceY } from './ground-mesh.js';
import { layLand, wallTiles } from './stage-land.js';
import { WEATHER } from './weather.js';

const PX_PER_UNIT = TILE_PX / TILE_SIZE;
/** Light on the top and on each side of a block, as on the steps of the ground. */
const LIGHT = { top: 1.06, south: 0.9, north: 0.58, east: 0.74, west: 0.66 };
const MERLON = { wide: 0.26, deep: 0.17, high: 0.2 };
const MOSS = [0.78, 1.02, 0.74];

const VERTEX = /* glsl */ `
  attribute vec2 px;
  attribute vec3 tint;
  attribute vec3 middle; // of the block
  varying vec2 vPx;
  varying vec3 vLight;
  uniform vec3 uDaylight;
  ${WEATHER}
  ${FOG_VERTEX}
  ${VEIL_VERTEX}
  void main() {
    vPx = px;
    vLight = tint * cloudAt(position.xz) * uDaylight;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
    vec4 heart = projectionMatrix * modelViewMatrix * vec4(middle, 1.0);
    veil(heart.xy / heart.w, heart.w);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uAtlas;
  varying vec2 vPx;
  varying vec3 vLight;
  ${FOG_FRAGMENT}
  ${VEIL_FRAGMENT}
  void main() {
    if (seenThrough()) discard;
    vec4 c = texture2D(uMap, vPx / uAtlas, -0.5);
    gl_FragColor = vec4(applyFog(c.rgb / max(c.a, 0.01) * vLight), 1.0);
  }
`;

/** Collects blocks; all of them in tiles across the map and world units upwards. */
class Blocks {
  constructor(world, art) {
    Object.assign(this, { world, art, pos: [], px: [], tint: [], middle: [], index: [] });
  }

  /**
   * @param {number[]} area [x0, z0, x1, z1] in tiles
   * @param {number} y0 bottom and y1 top above the ground of the tile the block stands on
   * @param {{ side?: string, top?: string, color?: number[], topColor?: number[], skip?: string }} [o] `skip` names sides nobody can see
   */
  add([x0, z0, x1, z1], y0, y1, { side = 'wall', top = 'wallTop', color = [1, 1, 1], topColor = color, skip = '' } = {}) {
    const { world } = this, hw = (world.w * TILE_SIZE) / 2, hh = (world.h * TILE_SIZE) / 2;
    const tx = Math.min(world.w - 1, Math.max(0, Math.floor((x0 + x1) / 2))), tz = Math.min(world.h - 1, Math.max(0, Math.floor((z0 + z1) / 2)));
    const base = tileSurfaceY(world, tx, tz), X = (x) => x * TILE_SIZE - hw, Z = (z) => z * TILE_SIZE - hh;
    const a = X(x0), b = X(x1), c = Z(z0), d = Z(z1), lo = base + y0, hi = base + y1;
    const heart = [(a + b) / 2, (lo + hi) / 2, (c + d) / 2];
    const face = (name, corners, along, wide, tall, kind, light, hue) => {
      if (skip.includes(name)) return;
      const [sx, sy, sw, sh] = this.art.tiles[kind] ?? this.art.tiles.wall, w = Math.min(wide * TILE_PX, sw), h = Math.min(tall * PX_PER_UNIT, sh);
      const u = sx + (((along * TILE_PX) % sw) + sw) % sw, left = Math.min(u, sx + sw - w), from = this.pos.length / 3;
      corners.forEach((p) => { this.pos.push(...p); this.tint.push(...hue.map((v) => v * light)); this.middle.push(...heart); });
      this.px.push(left, sy + h, left + w, sy + h, left + w, sy, left, sy);
      this.index.push(from, from + 1, from + 2, from, from + 2, from + 3);
    };
    const t = y1 - y0;
    face('s', [[a, lo, d], [b, lo, d], [b, hi, d], [a, hi, d]], x0, x1 - x0, t, side, LIGHT.south, color);
    face('n', [[b, lo, c], [a, lo, c], [a, hi, c], [b, hi, c]], x0, x1 - x0, t, side, LIGHT.north, color);
    face('e', [[b, lo, d], [b, lo, c], [b, hi, c], [b, hi, d]], z0, z1 - z0, t, side, LIGHT.east, color);
    face('w', [[a, lo, c], [a, lo, d], [a, hi, d], [a, hi, c]], z0, z1 - z0, t, side, LIGHT.west, color);
    face('t', [[a, hi, d], [b, hi, d], [b, hi, c], [a, hi, c]], x0, x1 - x0, (z1 - z0) * TILE_SIZE, top, LIGHT.top, topColor);
  }

  build(texture) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('px', new THREE.Float32BufferAttribute(this.px, 2));
    geo.setAttribute('tint', new THREE.Float32BufferAttribute(this.tint, 3));
    geo.setAttribute('middle', new THREE.Float32BufferAttribute(this.middle, 3));
    geo.setIndex(this.index);
    const { uTime, uDaylight, uFogColor, uFogRange, uFocus, uAspect } = sharedUniforms;
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      vertexShader: VERTEX, fragmentShader: FRAGMENT,
      uniforms: { uMap: { value: texture }, uAtlas: { value: new THREE.Vector2(...this.art.size) }, uTime, uDaylight, uFogColor, uFogRange, uFocus, uAspect },
    }));
    mesh.raycast = () => {};
    return mesh;
  }
}

/** Walls with battlements and towers, or what the years have left of them. */
function raiseWalls(blocks, world, look) {
  const { walls } = look, tiles = wallTiles(world, look), at = (x, y) => tiles.get(`${x},${y}`)?.height ?? 0;
  for (const { x, y, height, tower } of tiles.values()) {
    if (walls.ragged) {
      // Four stumps of different heights instead of one clean block.
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const h = Math.max(0.12, height * (0.45 + 0.85 * tileHash(x * 2 + i, y * 2 + j, 9)));
        blocks.add([x + i / 2, y + j / 2, x + (i + 1) / 2, y + (j + 1) / 2], 0, h, { topColor: MOSS });
      }
      continue;
    }
    const rim = tower ? 0.07 : 0; // towers stand a little proud of the wall
    const beside = { n: at(x, y - 1), s: at(x, y + 1), w: at(x - 1, y), e: at(x + 1, y) };
    const skip = tower ? '' : Object.keys(beside).filter((k) => beside[k] >= height).join('');
    const open = Object.fromEntries(Object.entries(beside).map(([k, h]) => [k, !h || (tower && h < height)])); // where the wall ends
    blocks.add([x - rim, y - rim, x + 1 + rim, y + 1 + rim], 0, height, { skip });
    if (!walls.crenels) continue;
    const { wide, deep, high } = MERLON, x0 = x - rim, y0 = y - rim, x1 = x + 1 + rim, y1 = y + 1 + rim;
    for (const k of [0.04, 0.53]) {
      if (open.s) blocks.add([x0 + k * (x1 - x0), y1 - deep, x0 + k * (x1 - x0) + wide, y1], height, height + high);
      if (open.n) blocks.add([x0 + k * (x1 - x0), y0, x0 + k * (x1 - x0) + wide, y0 + deep], height, height + high);
      if (open.e) blocks.add([x1 - deep, y0 + k * (y1 - y0), x1, y0 + k * (y1 - y0) + wide], height, height + high);
      if (open.w) blocks.add([x0, y0 + k * (y1 - y0), x0 + deep, y0 + k * (y1 - y0) + wide], height, height + high);
    }
  }
}

/** Posts and a handrail on both sides of every plank bridge. */
function railDecks(blocks, world, look) {
  const wood = { side: 'timber', top: 'timber', color: [0.8, 0.74, 0.7], topColor: [1.05, 1, 0.95] };
  for (const [id, material] of layLand(world, look)) {
    if (material !== 'planks') continue;
    const [x, y] = id.split(',').map(Number);
    for (const side of [x + 0.03, x + 0.91]) {
      for (const z of [y + 0.02, y + 0.5]) blocks.add([side, z, side + 0.07, z + 0.07], 0, 0.36, wood);
      blocks.add([side + 0.01, y, side + 0.06, y + 1], 0.25, 0.31, wood);
    }
  }
}

/** The two wings of a gate, standing open against the walls beside it. */
function hangGate(blocks, [x0, x1, y]) {
  const wood = { side: 'timber', top: 'timber', color: [0.72, 0.62, 0.58] };
  for (const x of [x0 + 0.02, x1 - 0.1]) {
    blocks.add([x, y + 0.06, x + 0.08, y + 0.98], 0, 0.98, wood);
    for (const h of [0.2, 0.7]) blocks.add([x - 0.015, y + 0.05, x + 0.095, y + 0.99], h, h + 0.07, { ...wood, color: [0.3, 0.28, 0.34] }); // iron bands
  }
}

const riverBeside = (world, x, y) => world.type[y]?.[x] === TileType.WATER;

/** Parapets where the plaza in the middle crosses the water. */
function wallPlaza(blocks, world) {
  for (const { gx: x, gy: y } of world.centerTiles) {
    for (const [dy, z] of [[-1, y], [1, y + 0.86]]) {
      if (!riverBeside(world, x, y + dy) && !riverBeside(world, x - 1, y + dy) && !riverBeside(world, x + 1, y + dy)) continue;
      if (world.centerTiles.some((t) => t.gx === x && t.gy === y + dy)) continue;
      blocks.add([x, z, x + 1, z + 0.14], 0, 0.26);
      for (const end of [-1, 1]) {
        if (world.centerTiles.some((t) => t.gx === x + end && t.gy === y)) continue;
        const px = end < 0 ? x - 0.05 : x + 0.83;
        blocks.add([px, z - 0.04, px + 0.22, z + 0.18], 0, 0.46);
      }
    }
  }
}

/** The bridge that gave the stage its name: a stump on either bank, and rubble between them. */
function breakBridge(blocks, world) {
  const xs = [...new Set(world.centerTiles.map((t) => t.gx))], top = Math.min(...world.centerTiles.map((t) => t.gy));
  const first = Math.min(...xs), last = Math.max(...xs);
  for (const x of xs) {
    let south = top - 1; // look up the map for the river
    while (south > 0 && !riverBeside(world, x, south)) south--;
    if (!riverBeside(world, x, south)) continue;
    let north = south;
    while (riverBeside(world, x, north - 1)) north--;
    for (const half of [0, 1]) { // each half tile broke off somewhere else
      const r = (salt) => tileHash(x * 2 + half, 3, salt), x0 = x + half / 2, x1 = x0 + 0.5;
      const reach = [0.3 + 0.62 * r(21), 0.2 + 0.55 * r(22)];
      blocks.add([x0, south + 1 - reach[0], x1, south + 1.04], 0, 0.11);
      blocks.add([x0, north - 0.04, x1, north + reach[1]], 0, 0.11);
      const edge = (x === first && !half) ? x0 : (x === last && half) ? x1 - 0.16 : null;
      if (edge != null) { // what is left of the parapet
        blocks.add([edge, south + 1.02 - reach[0] * 0.8, edge + 0.16, south + 1.04], 0.11, 0.4);
        blocks.add([edge, north - 0.04, edge + 0.16, north + reach[1] * 0.7], 0.11, 0.36);
      }
      if (r(23) < 0.6) { // fallen stones, half under water
        const z = north + 0.9 + (south - north - 0.5) * r(24), size = 0.16 + 0.16 * r(25);
        blocks.add([x0 + 0.1, z, x0 + 0.1 + size, z + size * 0.8], 0, 0.05 + 0.1 * r(26), { color: [0.8, 0.86, 0.9] });
      }
    }
  }
  const middle = world.centerTiles.length ? (first + last + 1) / 2 : 0;
  let y = top - 1;
  while (y > 0 && !riverBeside(world, Math.floor(middle), y)) y--;
  for (const side of [-1, 1]) blocks.add([middle + side - 0.2, y - 0.2, middle + side + 0.2, y + 0.2], 0, side < 0 ? 0.3 : 0.16, { color: [0.86, 0.9, 0.94] }); // stumps of the piers
}

export function buildMasonry(world, texture, { look, sprites }) {
  const blocks = new Blocks(world, sprites);
  if (look.walls) raiseWalls(blocks, world, look);
  if (look.gate) hangGate(blocks, look.gate);
  if (look.ground?.decks) railDecks(blocks, world, look);
  if (look.bridge === 'whole') wallPlaza(blocks, world);
  if (look.bridge === 'broken') breakBridge(blocks, world);
  return blocks.index.length ? blocks.build(texture) : new THREE.Group();
}
