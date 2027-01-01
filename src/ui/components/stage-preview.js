import { LitElement, html } from 'lit';
import { lightsOf } from '../../data/daylight.js';
import { TILE_PX } from '../../data/terrain-sprites.js';
import { stageUnits, stageWorld } from '../../data/stages.js';
import { paintGround } from '../../render/terrain/ground-painter.js';
import { propsOf } from '../../render/terrain/props.js';
import { wallTiles } from '../../render/terrain/stage-land.js';
import { loadTerrainImages } from '../../render/tiles.js';

// Miniature of a stage's battlefield, painted with the same art as the board itself.
const CREST = { 1: '#5b8cff', 2: '#ef5a50' };
const TILE = 28; // canvas pixels per tile

class StagePreview extends LitElement {
  static properties = { stage: { attribute: false }, difficulty: { attribute: false } };
  createRenderRoot() { return this; }

  updated(changed) {
    if (changed.has('stage') || changed.has('difficulty')) this._paint(this.stage, this.difficulty);
  }

  async _paint(stage, difficulty) {
    const world = stageWorld(stage), { w, h } = world;
    const art = await loadTerrainImages(world.look);
    if (stage !== this.stage || difficulty !== this.difficulty) return; // something else was picked meanwhile
    const canvas = this.querySelector('canvas');
    canvas.width = w * TILE;
    canvas.height = h * TILE;
    const g = canvas.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(paintGround(world, art.tiles, undefined, art.stage), 0, 0, w * TILE_PX, h * TILE_PX, 0, 0, canvas.width, canvas.height);
    const standing = [...propsOf(world, art.stage).map((p) => ({ ...p, z: p.y + p.dz })), ...(art.stage ? wallTiles(world, art.stage.look).values() : [])];
    for (const it of standing.sort((a, b) => (a.z ?? a.y) - (b.z ?? b.y))) {
      if (it.rect) this._prop(g, art.props, it);
      else this._wall(g, art, it);
    }
    this._tint(g, art.stage?.look, canvas);
    for (const u of stageUnits(stage, difficulty)) this._crest(g, u);
  }

  _prop(g, art, { x, y, rect: [sx, sy, w, h], scale, dx, dz, up }) {
    const k = (scale * TILE) / TILE_PX;
    g.drawImage(art, sx, sy, w, h, (x + 0.5 + dx) * TILE - (w * k) / 2, (y + 0.8 + dz - up) * TILE - h * k, w * k, h * k);
  }

  /** One block of masonry: its front, and the paving on top. */
  _wall(g, { props, stage: { sprites } }, { x, y, height }) {
    const [fx, fy, fw] = sprites.tiles.wall, [tx, ty] = sprites.tiles.wallTop, rise = height * 0.8 * TILE;
    g.drawImage(props, fx + ((x * TILE_PX) % fw), fy, TILE_PX, height * 0.8 * TILE_PX, x * TILE, (y + 1) * TILE - rise, TILE, rise);
    g.drawImage(props, tx + (x % 2) * TILE_PX, ty + (y % 2) * TILE_PX, TILE_PX, TILE_PX, x * TILE, y * TILE - rise, TILE, TILE);
  }

  /** The stage's own light, laid over the finished picture. */
  _tint(g, look, { width, height }) {
    const land = look && lightsOf(look).day.land;
    if (!land) return;
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = `rgb(${land.map((v) => Math.min(255, Math.round(v * 255))).join(' ')})`;
    g.fillRect(0, 0, width, height);
    g.globalCompositeOperation = 'source-over';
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
