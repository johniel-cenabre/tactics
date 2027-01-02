// Tile overlays: where the active unit can move or act, which enemies it can hit
// from here, the area enemies threaten, and the tile under the pointer or keyboard
// cursor. Each kind is an instanced layer, so a full board costs a few draw calls.

import * as THREE from 'three';

const SQUARE_SIZE = 0.82;
const GLOW_SIZE = 0.93;

const STYLES = {
  move: { glow: 0x3399ff, square: 0x66b3ff },
  attack: { glow: 0xb02222, square: 0xe04848 },
  skill: { glow: 0x8833aa, square: 0xb070d8 },
  placement: { glow: 0x22aa44, square: 0x5ad67a },
  facing: { glow: 0x2288cc, square: 0x44aaff },
};
const CURSOR_COLOR = 0xffe2a1;
const RALLY_COLOR = 0xffd23f;

/** Diagonal stripes, so the threatened area reads without relying on color. */
function stripes() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const g = canvas.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.fillRect(0, 0, 32, 32);
  g.strokeStyle = '#fff';
  g.lineWidth = 5;
  for (let x = -32; x <= 32; x += 16) {
    g.beginPath();
    g.moveTo(x, 36);
    g.lineTo(x + 40, -4);
    g.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A little pixel flag on a pole, 16×24. */
function flag() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 24;
  const g = canvas.getContext('2d');
  const box = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  box('#14162b', 1, 0, 4, 24);
  box('#14162b', 4, 1, 12, 12);
  box('#b98b52', 2, 1, 2, 22);
  box('#ffd23f', 5, 2, 10, 5);
  box('#e2a127', 5, 7, 10, 5);
  box('#fff1b8', 5, 2, 10, 1);
  g.clearRect(13, 5, 3, 4); // the notch
  box('#14162b', 12, 5, 1, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  return texture;
}

export class Highlights {
  constructor(sceneView) {
    this.view = sceneView;
    this.danger = this._layer(1, { color: 0xe03a30, opacity: 0.4, map: stripes() });
    this.glow = this._layer(GLOW_SIZE);
    this.square = this._layer(SQUARE_SIZE);
    this.targetGlow = this._layer(GLOW_SIZE, { color: STYLES.attack.glow });
    this.targetSquare = this._layer(SQUARE_SIZE, { color: STYLES.attack.square });
    this.landing = this._layer(SQUARE_SIZE, { color: STYLES.move.square, opacity: 0.85 });
    this.pointer = this._pointer();
    this.rally = this._layer(GLOW_SIZE, { color: RALLY_COLOR, opacity: 0.42 });
    this.flag = this._flag();
    this.materials = [this.glow, this.square, this.targetGlow, this.targetSquare].map((m) => m.material);
  }

  _layer(size, material = {}) {
    const geo = new THREE.PlaneGeometry(size, size);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...material }), 128);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.raycast = () => {};
    this.view.scene.add(mesh);
    return mesh;
  }

  _pointer() {
    const half = 0.49, inner = 0.42;
    const square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([x, y]) => new THREE.Vector2(x, y));
    const shape = new THREE.Shape(square(half));
    shape.holes.push(new THREE.Path(square(inner)));
    const geo = new THREE.ShapeGeometry(shape);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: CURSOR_COLOR, transparent: true, depthWrite: false }));
    mesh.visible = false;
    mesh.raycast = () => {};
    this.view.scene.add(mesh);
    return mesh;
  }

  _flag() {
    // Drawn over everything, so trees never hide where the units are heading.
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: flag(), alphaTest: 0.5, depthTest: false }));
    sprite.renderOrder = 7;
    sprite.center.set(0.16, 0);
    sprite.scale.set(0.8, 1.2, 1);
    sprite.visible = false;
    sprite.raycast = () => {};
    this.view.scene.add(sprite);
    return sprite;
  }

  _fill(mesh, tiles, lift) {
    const p = new THREE.Vector3(), m = new THREE.Matrix4();
    if (mesh.instanceMatrix.count < tiles.length) {
      mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(tiles.length * 2 * 16), 16);
    }
    mesh.count = tiles.length;
    tiles.forEach(({ gx, gy }, i) => {
      this.view.worldPos(gx, gy, p);
      mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y + lift, p.z));
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  _changed() {
    this.view.pulseMaterials = this.glow.count + this.targetGlow.count ? this.materials : [];
    this.view.requestRender();
  }

  clear() {
    this.glow.count = this.square.count = this.targetGlow.count = this.targetSquare.count = this.landing.count = 0;
    this._changed();
  }

  /** @param {{gx,gy}[]} targets tiles to mark as targets on top, whatever the style */
  show(tiles, styleKey, targets = []) {
    const style = STYLES[styleKey] || STYLES.move;
    this.glow.material.color.setHex(style.glow);
    this.square.material.color.setHex(style.square);
    this._fill(this.glow, tiles, 0.01);
    this._fill(this.square, tiles, 0.016);
    this._fill(this.targetGlow, targets, 0.018);
    this._fill(this.targetSquare, targets, 0.02);
    this._changed();
  }

  /** The tile the active unit would jump to; nothing hides it. */
  showLanding(tile) {
    this._fill(this.landing, tile ? [tile] : [], 0.022);
    this._changed();
  }

  /** The area enemies could strike next turn; an empty list hides it. */
  showDanger(tiles) {
    this._fill(this.danger, tiles, 0.007);
    this._changed();
  }

  /** A rally spot and the tiles around it that will fill up; nothing hides it. */
  showRally({ spot = null, tiles = [] } = {}) {
    this._fill(this.rally, tiles, 0.012);
    this.flag.visible = !!spot;
    if (spot) this.view.worldPos(spot.gx, spot.gy, this.flag.position);
    this._changed();
  }

  /** Outline one tile, or none. */
  point(tile) {
    this.pointer.visible = !!tile;
    if (tile) {
      this.view.worldPos(tile.gx, tile.gy, this.pointer.position);
      this.pointer.position.y += 0.024;
    }
    this.view.requestRender();
  }
}
