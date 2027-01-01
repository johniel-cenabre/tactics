// Terrain builder. Consumes a world (from world/worldgen.js) and the loaded terrain
// art, and produces one Group: the painted ground plus instanced scenery sprites, and
// on story stages their walls, bridges and lights. Pure rendering, no game rules.

import * as THREE from 'three';
import { TILE_SIZE } from '../config.js';
import { STAGE_LOOKS } from '../data/stage-looks.js';
import { STAGE_SPRITES } from '../data/stage-sprites.js';
import { freeTextures, loadImage, loadSpriteTexture } from './sprites/assets.js';
import { buildGlows } from './terrain/glows.js';
import { buildGroundMesh } from './terrain/ground-mesh.js';
import { buildMasonry } from './terrain/masonry.js';
import { buildProps } from './terrain/props.js';

export function halfW(world) {
  return (world.w * TILE_SIZE) / 2;
}
export function halfH(world) {
  return (world.h * TILE_SIZE) / 2;
}

const stageFile = (look, part) => (STAGE_LOOKS[look] ? `stages/${look}-${part}.webp` : null);

/**
 * The pictures a 2D canvas needs to paint a map.
 * @param {string} [look] a story stage whose own art to use
 * @returns {Promise<{ tiles: HTMLImageElement, props: HTMLImageElement, stage: object|null }>}
 */
export async function loadTerrainImages(look) {
  const [tiles, props] = await Promise.all([loadImage(stageFile(look, 'ground') ?? 'terrain.webp'), loadImage(stageFile(look, 'props') ?? 'props.webp')]);
  return { tiles, props, stage: STAGE_LOOKS[look] ? { look: STAGE_LOOKS[look], sprites: STAGE_SPRITES[look], props } : null };
}

/** Load everything buildTileMesh needs. */
export async function loadTerrainArt(look) {
  const [images, texture] = await Promise.all([loadTerrainImages(look), loadSpriteTexture(stageFile(look, 'props') ?? 'props.webp')]);
  return { ...images, texture };
}

/** Free the graphics memory of every stage but the one on the board. */
export function freeStageArt(look) {
  freeTextures('stages', new Set([stageFile(look, 'props')]));
}

export function buildTileMesh(world, { tiles, texture, stage }) {
  const group = new THREE.Group();
  group.add(buildGroundMesh(world, tiles, stage), buildProps(world, texture, stage));
  if (stage) group.add(buildMasonry(world, texture, stage), buildGlows(world, stage));
  return group;
}
