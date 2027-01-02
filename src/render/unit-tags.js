// HP bar and level badge above every unit, plus the anchor for the attack preview.
// Plain DOM placed over the board: text stays crisp and readable at any zoom, and
// bars drain through CSS transitions. Teams differ by badge shape as well as color.

import { Vector3 } from 'three';

const HEIGHT = 1.22;          // up the screen from a person's feet, world units
const REFERENCE_DISTANCE = 11; // camera distance at which tags show at full size
const MIN_SCALE = 0.75;
const SHORT_VIEW = 520;       // phones held sideways have slimmer bars

/** Replay a CSS animation tied to a class. */
function restart(el, name) {
  el.classList.remove(name);
  requestAnimationFrame(() => el.classList.add(name));
}

export class UnitTags {
  constructor(sceneView, units, state, bus) {
    this.view = sceneView;
    this.units = units;
    this.state = state;
    this.layer = document.createElement('div');
    this.layer.id = 'unit-tags';
    this.layer.setAttribute('aria-hidden', 'true');
    sceneView.container.appendChild(this.layer);
    this._tags = new Map(); // unit id → { el, fill, loss, badge, x, y }
    this._anchor = null;    // { unitId, el } an element that follows a unit
    this._point = new Vector3();
    this._up = new Vector3();

    sceneView.frameHooks.push(() => this._place());
    bus.on('unitStatsChanged', ({ unit }) => this._refresh(unit));
    bus.on('levelUp', ({ unit }) => this._refresh(unit));
    bus.on('unitTransformed', ({ unit }) => {
      const tag = this._tags.get(unit.id);
      if (tag) tag.hp = unit.hp; // other HP, not a hit
      this._refresh(unit);
    });
  }

  /** Keep an overlay element beside a unit; pass null to let go. */
  follow(unitId, el) {
    this._anchor = unitId != null && el ? { unitId, el } : null;
    this.view.requestRender();
  }

  /** Show how much HP an action would take off (or null to clear). */
  preview(unitId, hpAfter) {
    for (const [id, tag] of this._tags) {
      const unit = this.state.getUnitById(id);
      const target = id === unitId && unit;
      tag.el.classList.toggle('previewed', !!target);
      tag.fill.style.transform = `scaleX(${(target ? hpAfter : unit?.hp ?? 0) / Math.max(1, unit?.maxHp ?? 1)})`;
    }
  }

  _create(id) {
    const unit = this.state.getUnitById(id);
    const el = document.createElement('div');
    el.className = `unit-tag player-${unit?.player ?? 1}`;
    el.innerHTML = '<span class="unit-tag-badge"><b></b></span><span class="unit-tag-bar"><i class="loss"></i><i class="fill"></i></span>';
    this.layer.appendChild(el);
    const tag = { el, badge: el.querySelector('b'), loss: el.querySelector('.loss'), fill: el.querySelector('.fill'), x: NaN, y: NaN };
    this._tags.set(id, tag);
    if (unit) this._refresh(unit);
    return tag;
  }

  _refresh(unit) {
    const tag = this._tags.get(unit?.id);
    if (!tag) return;
    if (unit.hp < tag.hp) restart(tag.el, 'hit');
    if (unit.level > tag.level) restart(tag.el, 'raised');
    tag.hp = unit.hp;
    tag.level = unit.level;
    const share = `scaleX(${Math.max(0, unit.hp) / Math.max(1, unit.maxHp)})`;
    tag.fill.style.transform = share;
    tag.loss.style.transform = share;
    tag.badge.textContent = unit.level;
    tag.el.classList.toggle('low', unit.hp > 0 && unit.hp <= unit.maxHp * 0.25);
    tag.el.classList.toggle('blessed', !!unit.tempBuffs?.length);
    tag.el.classList.toggle('cursed', !!unit.tempDebuffs?.length);
  }

  /** Runs once per rendered frame. */
  _place() {
    const { camera, container } = this.view;
    const w = container.clientWidth, h = container.clientHeight;
    const show = this.state.phase === 'playing';
    this.layer.hidden = !show;
    for (const [id, tag] of this._tags) {
      const fig = this.units.figures.get(id);
      if (!fig || fig.dying) {
        tag.el.remove();
        this._tags.delete(id);
      }
    }
    if (!show) return;
    this._up.setFromMatrixColumn(camera.matrixWorld, 1);
    for (const [id, fig] of this.units.figures) {
      if (fig.dying) continue;
      const tag = this._tags.get(id) ?? this._create(id);
      tag.el.style.visibility = fig.flying ? 'hidden' : ''; // it would hang in front of the body
      const p = this._point.copy(fig.position).addScaledVector(this._up, HEIGHT + fig.headroom);
      const scale = Math.max(MIN_SCALE, Math.min(1, REFERENCE_DISTANCE / p.distanceTo(camera.position)));
      p.project(camera);
      const x = Math.round((p.x * 0.5 + 0.5) * w * 2) / 2, y = Math.round((0.5 - p.y * 0.5) * h * 2) / 2;
      if (x !== tag.x || y !== tag.y || scale !== tag.scale) {
        tag.x = x; tag.y = y; tag.scale = scale;
        tag.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
      }
    }
    if (this._anchor) this._placeAnchor(w, h);
  }

  /** Beside the unit, on whichever side has room, clear of the bars above and below. */
  _placeAnchor(w, h) {
    const { unitId, el } = this._anchor;
    const tag = this._tags.get(unitId);
    if (!tag) return;
    const { offsetWidth: cw, offsetHeight: ch } = el, gap = 46, edge = 10;
    const barHeight = h < SHORT_VIEW ? 82 : 108;
    const right = tag.x + gap + cw + edge < w;
    const x = right ? tag.x + gap : tag.x - gap - cw;
    const y = Math.max(edge, Math.min(Math.max(barHeight - 10, tag.y - ch * 0.25), h - ch - barHeight));
    el.style.transform = `translate(${Math.max(edge, x).toFixed(0)}px, ${y.toFixed(0)}px)`;
  }
}
