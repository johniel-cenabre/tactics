// Terrain builder. Consumes a world (from world/worldgen.js) and the loaded terrain
// art, and produces one Group: the painted ground plus instanced scenery sprites.
// Pure rendering, no game rules.

import * as THREE from 'three';
import { TILE_SIZE } from '../config.js';
import { loadImage, loadSpriteTexture } from './sprites/assets.js';
import { buildGroundMesh } from './terrain/ground-mesh.js';
import { buildProps } from './terrain/props.js';

export function halfW(world) {
  return (world.w * TILE_SIZE) / 2;
}
export function halfH(world) {
  return (world.h * TILE_SIZE) / 2;
}

/** Load everything buildTileMesh needs. */
export async function loadTerrainArt() {
  const [tiles, props] = await Promise.all([loadImage('terrain.webp'), loadSpriteTexture('props.webp')]);
  return { tiles, props };
}

export function buildTileMesh(world, art) {
  const group = new THREE.Group();
  group.add(buildGroundMesh(world, art.tiles), buildProps(world, art.props));
  return group;
}
