// Lays out the land of a story stage: reads the look (data/stage-looks.js) against the map
// and decides what every tile is made of, where the road runs and which rocks are masonry.
// Pure functions of the map, so a stage always looks the same.

import { TileType } from '../../world/tile-types.js';
import { tileHash } from './hash.js';

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const SCENERY = new Set([TileType.TREE, TileType.ROCK, TileType.WATER]); // tiles nobody can walk on
const SIGHT = [[-1, 0], [0, -1], [-1, -1], [-2, 0], [0, -2], [-1, -2], [-2, -1]]; // what a high wall would hide from the camera
const TURN = 1.6; // a bend in the road costs as much as this many extra tiles

const inside = (world, x, y) => x >= 0 && y >= 0 && x < world.w && y < world.h;
const typeAt = (world, x, y) => (inside(world, x, y) ? world.type[y][x] : null);
const key = (x, y) => `${x},${y}`;

/** Material of the tiles a look lays differently, by "x,y". */
export function layLand(world, { ground = {} }) {
  const land = new Map();
  const isWater = (x, y) => typeAt(world, x, y) === TileType.WATER;
  const isOpen = (x, y) => typeAt(world, x, y) === TileType.GRASS || typeAt(world, x, y) === TileType.PATH;
  const lay = (x, y, material) => { if (isOpen(x, y)) land.set(key(x, y), material); };

  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      if (ground.path && world.type[y][x] === TileType.PATH) lay(x, y, ground.path);
      if (ground.banks && nearWater(x, y)) lay(x, y, ground.banks);
    }
  }
  for (const [material, x0, y0, x1, y1] of ground.lay ?? []) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) lay(x, y, material);
  }
  if (ground.road) for (const [x, y] of roadTiles(world, ground.road.wide)) lay(x, y, ground.road.material);
  if (ground.decks) {
    for (let y = 0; y < world.h; y++) {
      for (let x = 0; x < world.w; x++) if (isWater(x - 1, y) && isWater(x + 1, y)) lay(x, y, 'planks');
    }
  }
  return land;

  /** A strip along the water, behind whatever grows right on the bank. */
  function nearWater(x, y) {
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (isWater(x + i, y + j)) return true;
    return false;
  }
}

/** The way from the lower base to the upper one with the fewest bends, as [x, y] tiles. */
export function roadPath(world) {
  const from = [world.botBaseX, world.botBaseY], to = [world.topBaseX, world.topBaseY];
  const best = new Map(), open = [{ x: from[0], y: from[1], dir: 0, cost: 0, back: null }];
  while (open.length) {
    open.sort((a, b) => b.cost - a.cost);
    const at = open.pop(), id = `${at.x},${at.y},${at.dir}`;
    if (best.has(id)) continue;
    best.set(id, at);
    if (at.x === to[0] && at.y === to[1]) {
      const path = [];
      for (let p = at; p; p = p.back) path.unshift([p.x, p.y]);
      return path;
    }
    SIDES.forEach(([dx, dy], dir) => {
      const x = at.x + dx, y = at.y + dy;
      if (inside(world, x, y) && world.path[y][x]) open.push({ x, y, dir, cost: at.cost + 1 + (dir === at.dir ? 0 : TURN), back: at });
    });
  }
  return [];
}

function roadTiles(world, wide) {
  const path = roadPath(world);
  return wide ? path.flatMap(([x, y]) => [[x, y], [x + 1, y], [x, y + 1]]) : path;
}

/** Spots for lamps along the road, on alternate sides: [x, y, dx, dz] with the offset from the middle of the tile. */
export function roadside(world, land, { material, every = 3 }) {
  const spots = [], isRoad = (x, y) => land.get(key(x, y)) === material;
  roadPath(world).forEach(([x, y], i) => {
    if (i % every !== 1 || !isRoad(x, y)) return;
    const sides = (Math.floor(i / every) % 2 ? [[-1, 0], [0, -1]] : [[2, 0], [0, 2]]).filter(([dx, dy]) => typeAt(world, x + dx, y + dy) === TileType.GRASS && !isRoad(x + dx, y + dy));
    if (sides.length) spots.push([x + sides[0][0], y + sides[0][1], -Math.sign(sides[0][0]) * 0.36, -Math.sign(sides[0][1]) * 0.36]);
  });
  return spots;
}

/** The landmarks that fit the map: where a tile can be walked on they make way, unless meant for its edge. */
export function standingLandmarks(world, { landmarks = [] }) {
  return landmarks.filter(([, x, y, options]) => options?.open || SCENERY.has(typeAt(world, x, y)));
}

/**
 * The rocks that are masonry, by "x,y": those with another one beside them.
 * @returns {Map<string, { x: number, y: number, height: number, tower: boolean }>}
 */
export function wallTiles(world, look) {
  const { walls } = look, out = new Map();
  if (!walls) return out;
  const taken = new Set(standingLandmarks(world, look).map(([, x, y]) => key(x, y)));
  const isRock = (x, y) => typeAt(world, x, y) === TileType.ROCK && !taken.has(key(x, y));
  const isOpen = (x, y) => inside(world, x, y) && world.path[y][x];
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      if (!isRock(x, y)) continue;
      const beside = SIDES.filter(([dx, dy]) => isRock(x + dx, y + dy)).length;
      if (!beside) continue;
      const tower = !!walls.tower && beside === 1;
      const hides = SIGHT.some(([dx, dy]) => isOpen(x + dx, y + dy));
      const bulk = walls.mass && beside === 4 && !hides ? walls.mass * (1 + 2 * tileHash(x, y, 7)) : 0; // a citadel rises towards its middle
      const worn = 1 - (walls.ragged ?? 0) * tileHash(x, y, 8);
      out.set(key(x, y), { x, y, tower, height: ((tower ? walls.tower : walls.height) + bulk) * worn });
    }
  }
  return out;
}
