// Trees, rocks and undergrowth as instanced sprites: every prop on the map shares
// one draw call, plus one for all their ground shadows. Wind runs on the GPU.

import * as THREE from 'three';
import { TILE_SIZE } from '../../config.js';
import { TileType } from '../../world/tile-types.js';
import { PROPS, PROP_ATLAS_SIZE, TILE_PX } from '../../data/terrain-sprites.js';
import { BILLBOARD, CAST_SHADOW, FOG_VERTEX, FOG_FRAGMENT } from '../sprites/shader-chunks.js';
import { createSpriteQuad, SHADOW_STATE } from '../sprites/quad.js';
import { sharedUniforms, MAX_FOCUS } from '../sprites/shared-uniforms.js';
import { tileHash, patchNoise } from './ground-painter.js';
import { WEATHER } from './weather.js';
import { tileSurfaceY } from './ground-mesh.js';

const UNIT_PER_PX = TILE_SIZE / TILE_PX;
const RENDER_ORDER_SHADOW = 1;
const BEND_ROWS = 2; // enough for a trunk that stands while the canopy leans

const pick = (list, r) => list[Math.floor(r * list.length) % list.length];

/** Decide what stands on a tile. Pure function of the map, so it never reshuffles. */
export function propsForTile(world, x, y) {
  const type = world.type[y][x];
  const r = (salt) => tileHash(x, y, 100 + salt);
  const jitter = (salt, amount) => (r(salt) - 0.5) * amount;
  const out = [];
  const add = (kind, salt, scale, dx = 0, dz = 0, sway = 0) =>
    out.push({ rect: pick(PROPS[kind], r(salt)), scale, dx, dz, sway, flip: r(salt + 50) > 0.5 });

  if (type === TileType.TREE) {
    const grove = patchNoise(x, y, 4.5, 11);
    const kind = grove > 0.54 ? 'pine' : grove > 0.42 ? 'darkOak' : 'oak';
    // Leave some gaps for undergrowth so forests stay readable and units visible.
    if (r(1) < 0.72) {
      add(kind, 2, 0.52 + r(3) * 0.13, jitter(4, 0.24), jitter(5, 0.2), 1);
      if (r(6) < 0.3) add('bush', 7, 0.55, r(8) < 0.5 ? -0.32 : 0.32, 0.3, 0.6);
    } else {
      add('bush', 9, 0.85, jitter(10, 0.2), jitter(11, 0.1), 0.7);
      if (r(12) < 0.55) add('bush', 13, 0.6, r(14) < 0.5 ? -0.28 : 0.28, 0.28, 0.7);
      if (r(15) < 0.18) add('mushroom', 16, 0.7, jitter(17, 0.5), 0.36);
    }
  } else if (type === TileType.ROCK) {
    if (r(1) < 0.6) {
      add('boulder', 2, 0.48 + r(3) * 0.12, jitter(4, 0.2), jitter(5, 0.16));
      if (r(6) < 0.7) add('rock', 7, 0.5, r(8) < 0.5 ? -0.28 : 0.28, 0.3);
    } else {
      add('rock', 9, 0.8, jitter(10, 0.16), -0.08);
      add('rock', 11, 0.55, r(12) < 0.5 ? -0.24 : 0.24, 0.26);
      if (r(13) < 0.4) add('bush', 14, 0.5, r(12) < 0.5 ? 0.26 : -0.26, 0.24, 0.5);
    }
  }
  return out;
}

const INSTANCE = /* glsl */ `
  attribute vec3 aAnchor;
  attribute vec4 aRect;  // atlas pixels: x, y, w, h
  attribute vec4 aLook;  // size scale (negative = mirrored), sway, phase, shade
  uniform vec4 uBlast;
  varying vec2 vPx;
  ${WEATHER}
  ${FOG_VERTEX}

  /** How far the top leans to the right of the screen: with the wind, and away from a blast. */
  float lean() {
    vec2 right = vec2(viewMatrix[0][0], viewMatrix[2][0]);
    float gust = gustAt(aAnchor.xz);
    float flutter = sin(uTime * 1.3 + aLook.z) + 0.5 * sin(uTime * 2.9 + aLook.z * 1.7);
    float bend = flutter * (0.012 + 0.026 * gust) + 0.09 * gust * dot(WIND, right);
    vec2 away = aAnchor.xz - uBlast.xy;
    float dist = length(away);
    float swing = max(uBlast.z - dist * 0.09, 0.0); // farther trees are reached later
    float push = uBlast.w * exp(-dist * 0.4 - swing * 3.4) * sin(swing * 11.0);
    return bend + 0.75 * push * dot(away / max(dist, 0.01), right);
  }

  // Quad corner in world units; the foot stays put and the canopy bends.
  vec2 propLocal() {
    float s = abs(aLook.x) * ${UNIT_PER_PX.toFixed(6)};
    vec2 local = vec2(position.x * aRect.z, position.y * aRect.w) * s;
    if (aLook.y > 0.0 && position.y > 0.0) local.x += lean() * aLook.y * position.y * position.y;
    vPx = aRect.xy + vec2(aLook.x < 0.0 ? 0.5 - position.x : position.x + 0.5, 1.0 - position.y) * aRect.zw;
    return local;
  }
`;

const VERTEX = /* glsl */ `
  ${INSTANCE}
  ${BILLBOARD}
  uniform vec4 uFocus[${MAX_FOCUS}];
  uniform float uAspect;
  uniform vec3 uDaylight;
  varying vec3 vLight;
  varying vec3 vVeil; // offset from the hidden unit in hole radii, z = 1 when hiding one
  void main() {
    vLight = aLook.w * cloudAt(aAnchor.xz) * uDaylight;
    gl_Position = billboard(aAnchor, propLocal());
    float depth = -(viewMatrix * vec4(aAnchor, 1.0)).z;
    vFogDepth = depth;
    // Find the unit this prop hides most, if any. Runs per vertex, so it is cheap.
    vec4 foot = projectionMatrix * viewMatrix * vec4(aAnchor, 1.0);
    vec2 middle = foot.xy / foot.w + vec2(0.0, 0.5 * aRect.w * abs(aLook.x) * ${UNIT_PER_PX.toFixed(6)} * projectionMatrix[1][1] / foot.w);
    vec2 square = vec2(uAspect, 1.0);
    vVeil = vec3(0.0);
    float nearest = 1e9;
    for (int i = 0; i < ${MAX_FOCUS}; i++) {
      vec4 unit = uFocus[i];
      if (unit.w <= 0.0) break; // the units come first, the rest is empty
      if (depth > unit.z - 0.25) continue;
      float d = length((middle - unit.xy) * square);
      if (d < nearest) {
        nearest = d;
        vVeil = vec3((gl_Position.xy / gl_Position.w - unit.xy) * square / unit.w, 1.0);
      }
    }
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vPx;
  varying vec3 vLight;
  varying vec3 vVeil;
  ${FOG_FRAGMENT}
  void main() {
    vec4 c = texture2D(uMap, vPx / vec2(${PROP_ATLAS_SIZE[0]}.0, ${PROP_ATLAS_SIZE[1]}.0), -0.5);
    if (c.a < 0.5) discard;
    if (vVeil.z > 0.5) {
      float hole = 1.0 - smoothstep(0.55, 1.0, length(vVeil.xy));
      vec2 cell = mod(floor(gl_FragCoord.xy), 2.0);
      float dither = (cell.x + cell.y * 2.0 + 0.5) * 0.25;
      if (hole * 0.8 > dither) discard;
    }
    gl_FragColor = vec4(applyFog(c.rgb / c.a * vLight), 1.0);
  }
`;

const SHADOW_VERTEX = /* glsl */ `
  ${INSTANCE}
  ${CAST_SHADOW}
  void main() {
    vec2 local = propLocal();
    gl_Position = groundShadow(aAnchor, local);
    vFogDepth = gl_Position.w;
  }
`;

const SHADOW_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vPx;
  void main() {
    if (texture2D(uMap, vPx / vec2(${PROP_ATLAS_SIZE[0]}.0, ${PROP_ATLAS_SIZE[1]}.0)).a < 0.5) discard;
    gl_FragColor = vec4(0.04, 0.06, 0.16, 0.34);
  }
`;

export function buildProps(world, texture) {
  const anchors = [], rects = [], looks = [];
  const hw = (world.w * TILE_SIZE) / 2, hh = (world.h * TILE_SIZE) / 2;
  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      if (world.path[y][x]) continue;
      for (const p of propsForTile(world, x, y)) {
        anchors.push(
          (x + 0.5 + p.dx) * TILE_SIZE - hw,
          tileSurfaceY(world, x, y),
          (y + 0.5 + p.dz) * TILE_SIZE - hh,
        );
        rects.push(...p.rect);
        looks.push(p.flip ? -p.scale : p.scale, p.sway, tileHash(x, y, 90) * 6.283 + x * 0.35, 0.9 + tileHash(x, y, 91) * 0.14);
      }
    }
  }

  const group = new THREE.Group();
  const count = anchors.length / 3;
  if (!count) return group;

  const quad = createSpriteQuad(BEND_ROWS);
  const geo = new THREE.InstancedBufferGeometry();
  geo.instanceCount = count;
  geo.setIndex(quad.index);
  geo.setAttribute('position', quad.attributes.position);
  geo.setAttribute('aAnchor', new THREE.InstancedBufferAttribute(new Float32Array(anchors), 3));
  geo.setAttribute('aRect', new THREE.InstancedBufferAttribute(new Float32Array(rects), 4));
  geo.setAttribute('aLook', new THREE.InstancedBufferAttribute(new Float32Array(looks), 4));

  const { uTime, uBlast, uDaylight, uFogColor, uFogRange, uFocus, uAspect } = sharedUniforms;
  const map = { value: texture };
  const body = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: { uMap: map, uTime, uBlast, uDaylight, uFogColor, uFogRange, uFocus, uAspect },
  }));
  const shadow = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    vertexShader: SHADOW_VERTEX,
    fragmentShader: SHADOW_FRAGMENT,
    uniforms: { uMap: map, uTime, uBlast },
    side: THREE.DoubleSide,
    ...SHADOW_STATE,
  }));
  shadow.renderOrder = RENDER_ORDER_SHADOW;
  for (const mesh of [body, shadow]) {
    mesh.frustumCulled = false; // instances span the whole board
    mesh.raycast = () => {};
    group.add(mesh);
  }
  return group;
}
