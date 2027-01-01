import { existsSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { lightsOf, TIMES } from '../src/data/daylight.js';
import { GLOWS, KINDS, STAGE_LOOKS } from '../src/data/stage-looks.js';
import { STAGE_SPRITES } from '../src/data/stage-sprites.js';
import { STAGES, stageWorld } from '../src/data/stages.js';
import { layLand, standingLandmarks, wallTiles } from '../src/render/terrain/stage-land.js';
import { isWalkable } from '../src/world/grid.js';

const OWN_TILES = new Set(['paving', 'planks']); // materials that need a tile of the stage's own
const TILE_OF = { planks: 'timber' };

describe.each(STAGES.map((stage) => [stage.id, stage]))('look of %s', (id, stage) => {
  const look = STAGE_LOOKS[id], sprites = STAGE_SPRITES[id], world = stageWorld(stage);

  it('has art for everything it puts on the map', () => {
    const kinds = [look.tree, look.rock, look.water].flatMap((plan) => [...Object.keys(plan?.main ?? {}), ...Object.keys(plan?.low ?? {})]);
    kinds.push(...(look.landmarks ?? []).map(([kind]) => kind), look.walls?.flag, look.ground?.road?.lamps);
    for (const kind of new Set(kinds.filter(Boolean))) {
      expect(KINDS, kind).toHaveProperty(kind);
      expect(sprites.props[kind]?.length, `art for ${kind}`).toBeGreaterThan(0);
    }
    for (const [kind, , , { piece = 0 } = {}] of look.landmarks ?? []) expect(sprites.props[kind][piece], `${kind} ${piece}`).toBeDefined();
    for (const part of ['ground', 'props']) expect(existsSync(new URL(`../assets/sprites/stages/${id}-${part}.webp`, import.meta.url))).toBe(true);
  });

  it('has a tile for every material it lays', () => {
    for (const material of new Set(layLand(world, look).values())) {
      if (OWN_TILES.has(material)) expect(sprites.tiles, material).toHaveProperty(TILE_OF[material] ?? material);
    }
    if (look.walls) expect(Object.keys(sprites.tiles)).toEqual(expect.arrayContaining(['wall', 'wallTop']));
  });

  it('leaves every tile that can be walked on free', () => {
    expect(standingLandmarks(world, look)).toEqual(look.landmarks ?? []);
    for (const { x, y } of wallTiles(world, look).values()) expect(isWalkable(world, x, y), `wall on ${x},${y}`).toBe(false);
  });

  it('is lit at every time of day', () => {
    for (const time of TIMES) expect(lightsOf(look)[time]).toMatchObject({ sky: expect.any(Array), land: expect.any(Array), units: expect.any(Array) });
    for (const kind of Object.keys(look.glows ?? {})) expect(GLOWS).toHaveProperty(kind);
  });
});
