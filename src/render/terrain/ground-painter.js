// Paints the whole board into one canvas: grass, dirt, water with banks, stone
// bases, flowers, forest shade and the tactical grid. The ground is then a single
// textured mesh, so map detail costs nothing per frame. Story stages bring their own
// tiles and lay some of the land differently (see stage-land.js).

import { TERRAIN_TILES as TILES, TILE_PX } from '../../data/terrain-sprites.js';
import { TileType } from '../../world/tile-types.js';
import { patchNoise, tileHash } from './hash.js';
import { layLand, wallTiles } from './stage-land.js';

export { TILE_PX };
export const WALL_PX = TILE_PX * 3; // height of the wall strips stored under the board
const HALF = TILE_PX / 2;
const BANK_TRIM = TILE_PX * 0.3125; // banks are drawn this much thinner, so even one-tile channels show water

const AROUND = [-1, 0, 1].flatMap((j) => [-1, 0, 1].map((i) => [i, j]));
const WETTED = new Set(['water', 'planks']); // water runs on under a bridge

const STONE = {
  [TileType.BASE_TOP]: 'stoneRed',
  [TileType.BASE_BOTTOM]: 'stoneBlue',
  [TileType.CENTER]: 'stoneGold',
};

/** What the ground of a tile is made of. */
export function materialAt(world, x, y) {
  const t = world.type[y][x];
  if (t === TileType.WATER) return 'water';
  if (STONE[t]) return STONE[t];
  if (t === TileType.PATH && patchNoise(x, y, 3.2, 7) > 0.66) return 'dirt';
  return 'grass';
}

/**
 * @param materialOf what a tile is made of; the story map brings its own roads and rivers
 * @param [stage] the look of a story stage, its art and the tables for it (see tiles.js)
 */
export function paintGround(world, atlas, materialOf = materialAt, stage = null) {
  const canvas = document.createElement('canvas');
  canvas.width = world.w * TILE_PX;
  canvas.height = world.h * TILE_PX + WALL_PX;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const land = stage && layLand(world, stage.look);
  const mat = Array.from({ length: world.h }, (_, y) =>
    Array.from({ length: world.w }, (_, x) => land?.get(`${x},${y}`) ?? materialOf(world, x, y)));
  // Beyond the board edge a tile continues itself, so borders get no odd banks.
  const at = (x, y, self) => (y < 0 || y >= world.h || x < 0 || x >= world.w ? self : mat[y][x]);

  const put = (block, sx, sy, dx, dy, w = TILE_PX, h = w) =>
    ctx.drawImage(atlas, TILES[block][0] + sx, TILES[block][1] + sy, w, h, dx, dy, w, h);
  const fill = (block, x, y, salt = 0) => {
    const [, , w, h] = TILES[block];
    const cols = w / TILE_PX, rows = h / TILE_PX;
    const i = Math.floor(tileHash(x, y, salt) * cols * rows);
    put(block, (i % cols) * TILE_PX, Math.floor(i / cols) * TILE_PX, x * TILE_PX, y * TILE_PX);
  };
  /** Hard ground that grass grows over with a ragged edge. */
  const under = (m, x, y) => {
    if (m !== 'paving') { fill('dirt', x, y); return; }
    const [sx, sy] = stage.sprites.tiles.paving;
    ctx.drawImage(stage.props, sx + (x % 2) * TILE_PX, sy + (y % 2) * TILE_PX, TILE_PX, TILE_PX, x * TILE_PX, y * TILE_PX, TILE_PX, TILE_PX);
  };
  const isHard = (m) => m === 'dirt' || m === 'paving';

  /**
   * Draw a tile as four quarters, each picked from an edge set by which neighbours
   * belong to the same material (outer corner, straight edge, inner corner, fill).
   * `trim` slides the edge art outwards, leaving more of the tile to the fill.
   */
  const autotile = (edge, inner, x, y, same, fillTile, trim = 0) => {
    for (let qy = 0; qy < 2; qy++) {
      for (let qx = 0; qx < 2; qx++) {
        const sx = qx ? 1 : -1, sy = qy ? 1 : -1;
        const h = same(x + sx, y), v = same(x, y + sy), d = same(x + sx, y + sy);
        if (h && v && d) { if (fillTile) fillTile(qx, qy); continue; }
        const block = h && v ? inner : edge;
        const col = h && v ? 1 - qx : h ? 1 : qx * 2;
        const row = h && v ? 1 - qy : v ? 1 : qy * 2;
        const cornered = h === v; // corners slide on both axes, straight edges on one
        const tx = cornered || !h ? -sx * trim : 0, ty = cornered || !v ? -sy * trim : 0;
        put(block, col * TILE_PX + qx * HALF + tx, row * TILE_PX + qy * HALF + ty,
          x * TILE_PX + qx * HALF, y * TILE_PX + qy * HALF, HALF);
      }
    }
  };

  // 1. Base fills. Grass sits on whatever hard ground it borders, so its ragged
  //    edge reveals the right material underneath.
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const m = mat[y][x];
      if (isHard(m)) under(m, x, y);
      else if (m.startsWith('stone')) put(m, (x % 2) * TILE_PX, (y % 2) * TILE_PX, x * TILE_PX, y * TILE_PX);
      else if (m === 'grass') fill('dirt', x, y);
    }
  }

  // 2. Grass, ragged only towards hard ground.
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      if (mat[y][x] !== 'grass') continue;
      fill('grass', x, y, 1);
      const same = (nx, ny) => !isHard(at(nx, ny, 'grass'));
      const touches = AROUND.find(([i, j]) => !same(x + i, y + j));
      if (touches) {
        under(at(x + touches[0], y + touches[1]), x, y);
        autotile('grassEdge', 'grassInner', x, y, same, (qx, qy) =>
          put('grass', qx * HALF, qy * HALF, x * TILE_PX + qx * HALF, y * TILE_PX + qy * HALF, HALF));
      }
    }
  }

  // 3. Water with banks.
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      if (mat[y][x] !== 'water') continue;
      const same = (nx, ny) => WETTED.has(at(nx, ny, 'water'));
      const variant = [((x + y) % 2) * TILE_PX, (y % 2) * TILE_PX];
      autotile('waterEdge', 'waterInner', x, y, same, (qx, qy) =>
        put('water', variant[0] + qx * HALF, variant[1] + qy * HALF, x * TILE_PX + qx * HALF, y * TILE_PX + qy * HALF, HALF), BANK_TRIM);
    }
  }

  if (stage) paintStage(ctx, world, mat, put, stage);
  paintDetails(ctx, world, mat, put, stage?.look);

  for (let x = 0; x < world.w; x += 2) {
    ctx.drawImage(atlas, ...TILES.wallTurf, x * TILE_PX, world.h * TILE_PX, TILE_PX * 2, WALL_PX);
  }
  return canvas;
}

/** What only story stages have: plank bridges, dark patches, and the shade of their walls. */
function paintStage(ctx, world, mat, put, { look, sprites, props }) {
  const { stain } = look.ground ?? {};
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const px = x * TILE_PX, py = y * TILE_PX;
      if (mat[y][x] === 'planks') {
        put('water', ((x + y) % 2) * TILE_PX, (y % 2) * TILE_PX, px, py);
        const [sx, sy, w] = sprites.tiles.timber, inset = TILE_PX * 0.08;
        ctx.fillStyle = 'rgba(8, 14, 30, 0.45)';
        ctx.fillRect(px, py, inset * 1.6, TILE_PX);
        ctx.drawImage(props, sx + ((y * 24) % (w - TILE_PX)), sy + (y % 2) * TILE_PX, TILE_PX - inset * 2, TILE_PX, px + inset, py, TILE_PX - inset * 2, TILE_PX);
      } else if (stain && mat[y][x] !== 'water' && !mat[y][x].startsWith('stone') && tileHash(x, y, 72) < stain[1]) {
        const [r, g, b, a] = stain[0], cx = px + tileHash(x, y, 73) * TILE_PX, cy = py + tileHash(x, y, 74) * TILE_PX, reach = TILE_PX * (0.5 + 0.7 * tileHash(x, y, 75));
        const blot = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach);
        blot.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a})`);
        blot.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${a * 0.6})`);
        blot.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = blot;
        ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2);
      }
    }
  }
  // Walls throw their shade the way all scenery does.
  for (const { x, y, height } of wallTiles(world, look).values()) {
    const shade = ctx.createLinearGradient(x * TILE_PX, 0, (x - height * 0.75) * TILE_PX, 0);
    shade.addColorStop(0, 'rgba(10, 12, 34, 0.42)');
    shade.addColorStop(0.7, 'rgba(10, 12, 34, 0.3)');
    shade.addColorStop(1, 'rgba(10, 12, 34, 0)');
    ctx.fillStyle = shade;
    ctx.fillRect((x - height * 0.75) * TILE_PX, y * TILE_PX, height * 0.75 * TILE_PX, TILE_PX);
  }
}

function paintDetails(ctx, world, mat, put, look) {
  const [, , fw, fh] = TILES.flowers;
  const cell = TILE_PX / 2, u = TILE_PX / 32; // u: one pixel of the original art
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const px = x * TILE_PX, py = y * TILE_PX;
      const type = world.type[y][x];

      // Wildflowers grow in drifts of one color.
      if (mat[y][x] === 'grass' && look?.ground?.flowers !== false && patchNoise(x, y, 2.4, 21) > 0.58) {
        const row = Math.floor(patchNoise(x, y, 5, 33) * (fh / cell));
        for (let k = 0; k < 3; k++) {
          const col = Math.floor(tileHash(x, y, 40 + k) * (fw / cell));
          put('flowers', col * cell, row * cell,
            px + Math.floor(tileHash(x, y, 50 + k) * cell), py + Math.floor(tileHash(x, y, 60 + k) * cell), cell);
        }
      }

      // Forest floor and rocky ground sit in shade: reads as "not walkable".
      if (!world.path[y][x] && type !== TileType.WATER) {
        ctx.fillStyle = 'rgba(14, 26, 44, 0.3)';
        ctx.fillRect(px, py, TILE_PX, TILE_PX);
      }

      // Contact shade below higher neighbours.
      const here = world.height[y][x];
      const higher = (nx, ny) => ny >= 0 && ny < world.h && nx >= 0 && nx < world.w && world.height[ny][nx] > here;
      ctx.fillStyle = 'rgba(12, 18, 36, 0.28)';
      if (higher(x, y - 1)) ctx.fillRect(px, py, TILE_PX, 4 * u);
      if (higher(x - 1, y)) ctx.fillRect(px, py, 4 * u, TILE_PX);
      if (higher(x + 1, y)) ctx.fillRect(px + TILE_PX - 3 * u, py, 3 * u, TILE_PX);

      // Faint grid on walkable tiles.
      if (world.path[y][x]) {
        ctx.fillStyle = 'rgba(10, 20, 20, 0.16)';
        ctx.fillRect(px, py, TILE_PX, u);
        ctx.fillRect(px, py + u, u, TILE_PX - u);
      }
    }
  }
}
