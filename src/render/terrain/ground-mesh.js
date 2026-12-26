// The board surface as one mesh with one material: tile tops, the short steps
// between elevations and the earth wall around the edge of the map.

import * as THREE from 'three';
import { TILE_SIZE, BASE_HEIGHT } from '../../config.js';
import { TileType } from '../../world/tile-types.js';
import { configureSpriteTexture } from '../sprites/assets.js';
import { FOG_VERTEX, FOG_FRAGMENT } from '../sprites/shader-chunks.js';
import { sharedUniforms } from '../sprites/shared-uniforms.js';
import { paintGround, TILE_PX, WALL_PX } from './ground-painter.js';

const FLOOR_Y = -1.6; // bottom of the earth wall at the board edge
const PX_PER_UNIT = TILE_PX / TILE_SIZE;

export function tileSurfaceY(world, x, y) {
  return BASE_HEIGHT + world.height[y][x] * 0.175;
}

const VERTEX = /* glsl */ `
  attribute vec2 px;
  attribute vec2 look; // x = brightness, y = 1 on water
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${FOG_VERTEX}
  void main() {
    vPx = px;
    vLook = look;
    vGround = position.xz;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vFogDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uSize;
  uniform float uTime;
  varying vec2 vPx;
  varying vec2 vLook;
  varying vec2 vGround;
  ${FOG_FRAGMENT}
  void main() {
    vec3 c = texture2D(uMap, vPx / uSize).rgb;
    if (vLook.y > 0.5 && c.b > c.r + 0.12) {
      // Water: let the surface drift sideways and small glints wander across.
      float sway = sin(vPx.y * ${(13.4 / TILE_PX).toFixed(3)} + uTime * 1.7) * ${(TILE_PX * 0.045).toFixed(2)};
      vec2 tile = floor(vPx / ${TILE_PX}.0) * ${TILE_PX}.0;
      vec2 px = vec2(clamp(vPx.x + sway, tile.x + 1.0, tile.x + ${TILE_PX - 1}.0), vPx.y);
      vec3 w = texture2D(uMap, px / uSize).rgb;
      if (w.b > w.r + 0.12) c = w;
      vec2 p = vPx * ${(32 / TILE_PX).toFixed(3)};
      float glint = sin(p.x * 0.31 + uTime * 0.9) * sin(p.y * 0.83 - uTime * 0.6) * sin((p.x + p.y) * 0.17 + uTime * 0.4);
      c += smoothstep(0.62, 0.86, glint) * vec3(0.2, 0.23, 0.22);
    }
    // Slow cloud shadows keep the field from looking flat.
    float cloud = sin(vGround.x * 0.21 + uTime * 0.05) + sin(vGround.y * 0.27 - uTime * 0.04) + sin((vGround.x + vGround.y) * 0.13 + 1.7);
    c *= vLook.x * (1.0 - 0.13 * smoothstep(0.7, 1.7, cloud));
    gl_FragColor = vec4(applyFog(c), 1.0);
  }
`;

export function buildGroundMesh(world, atlas) {
  const pos = [], px = [], look = [], index = [];
  const hw = (world.w * TILE_SIZE) / 2, hh = (world.h * TILE_SIZE) / 2;
  const quad = (corners, uvs, shade, water = 0) => {
    const base = pos.length / 3;
    corners.forEach((c, i) => { pos.push(...c); px.push(...uvs[i]); look.push(shade, water); });
    index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let y = 0; y < world.h; y++) {
    for (let x = 0; x < world.w; x++) {
      const top = tileSurfaceY(world, x, y);
      const x0 = x * TILE_SIZE - hw, x1 = x0 + TILE_SIZE;
      const z0 = y * TILE_SIZE - hh, z1 = z0 + TILE_SIZE;
      const u0 = x * TILE_PX, u1 = u0 + TILE_PX, v0 = y * TILE_PX, v1 = v0 + TILE_PX;
      const water = world.type[y][x] === TileType.WATER ? 1 : 0;
      quad([[x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0]],
        [[u0, v1], [u1, v1], [u1, v0], [u0, v0]], 1, water);

      const wall = (nx, ny, a, b, shade) => {
        const inside = nx >= 0 && nx < world.w && ny >= 0 && ny < world.h;
        const bottom = inside ? tileSurfaceY(world, nx, ny) : FLOOR_Y;
        if (bottom >= top - 1e-4) return;
        const s0 = ((x + y) % 2) * TILE_PX;
        const t0 = world.h * TILE_PX + 0.5;
        const t1 = Math.min(t0 + (top - bottom) * PX_PER_UNIT, world.h * TILE_PX + WALL_PX - 0.5);
        quad([[a[0], bottom, a[1]], [b[0], bottom, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]],
          [[s0, t1], [s0 + TILE_PX, t1], [s0 + TILE_PX, t0], [s0, t0]], shade);
      };
      wall(x, y + 1, [x0, z1], [x1, z1], 0.92);
      wall(x, y - 1, [x1, z0], [x0, z0], 0.62);
      wall(x + 1, y, [x1, z1], [x1, z0], 0.76);
      wall(x - 1, y, [x0, z0], [x0, z1], 0.7);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('px', new THREE.Float32BufferAttribute(px, 2));
  geo.setAttribute('look', new THREE.Float32BufferAttribute(look, 2));
  geo.setIndex(index);

  const canvas = paintGround(world, atlas);
  const tex = configureSpriteTexture(new THREE.CanvasTexture(canvas));
  tex.flipY = false;
  tex.anisotropy = 4;
  const { uTime, uFogColor, uFogRange } = sharedUniforms;
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uMap: { value: tex },
      uSize: { value: new THREE.Vector2(canvas.width, canvas.height) },
      uTime, uFogColor, uFogRange,
    },
  });
  material.addEventListener('dispose', () => tex.dispose());

  const mesh = new THREE.Mesh(geo, material);
  mesh.userData.boardGround = true; // tile picking reads the hit point
  return mesh;
}
