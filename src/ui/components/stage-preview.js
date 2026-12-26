import { LitElement, html } from 'lit';
import { PROPS, TILE_PX } from '../../data/terrain-sprites.js';
import { loadImage } from '../../render/sprites/assets.js';
import { paintGround } from '../../render/terrain/ground-painter.js';
import { propsForTile } from '../../render/terrain/props.js';
import { worldFromMap } from '../../world/map-format.js';

// Miniature of a stage's battlefield, painted with the same art as the board itself.
const CREST = { 1: '#5b8cff', 2: '#ef5a50' };
const TILE = 28; // canvas pixels per tile

class StagePreview extends LitElement {
  static properties = { stage: { attribute: false } };
  createRenderRoot() { return this; }

  updated(changed) {
    if (changed.has('stage')) this._paint(this.stage);
  }

  async _paint(stage) {
    const [tiles, props] = await Promise.all([loadImage('terrain.webp'), loadImage('props.webp')]);
    if (stage !== this.stage) return; // another stage was picked meanwhile
    const world = worldFromMap(stage.map), { w, h } = world;
    const canvas = this.querySelector('canvas');
    canvas.width = w * TILE;
    canvas.height = h * TILE;
    const g = canvas.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(paintGround(world, tiles), 0, 0, w * TILE_PX, h * TILE_PX, 0, 0, canvas.width, canvas.height);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (!world.path[y][x]) this._props(g, props, propsForTile(world, x, y), x, y);
      }
    }
    for (const u of stage.map.units ?? []) this._crest(g, u);
  }

  _props(g, art, list, x, y) {
    for (const { rect: [sx, sy, w, h], scale, dx, dz } of list) {
      const k = (scale * TILE) / TILE_PX;
      g.drawImage(art, sx, sy, w, h, (x + 0.5 + dx) * TILE - (w * k) / 2, (y + 0.8 + dz) * TILE - h * k, w * k, h * k);
    }
  }

  /** Circle for the blue side, diamond for the red one. */
  _crest(g, { x, y, player }) {
    const at = (dx, dy) => [(x + dx) * TILE, (y + dy) * TILE];
    g.fillStyle = CREST[player];
    g.strokeStyle = '#0d1022';
    g.lineWidth = 4;
    g.beginPath();
    if (player === 1) g.arc(...at(0.5, 0.5), TILE * 0.44, 0, Math.PI * 2);
    else for (const [dx, dy] of [[0.5, -0.05], [1.05, 0.5], [0.5, 1.05], [-0.05, 0.5]]) g.lineTo(...at(dx, dy));
    g.closePath();
    g.stroke();
    g.fill();
  }

  render() {
    return html`<canvas role="img" aria-label="Map of ${this.stage.name}"></canvas>`;
  }
}
customElements.define('stage-preview', StagePreview);
