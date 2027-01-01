import { describe, it, expect } from 'vitest';
import { CAST, CUTSCENES } from '../src/data/cutscenes.js';
import { CLASS_SKILLS } from '../src/data/skills.js';
import { STAGES, stageUnits } from '../src/data/stages.js';
import { getPath, isWalkable } from '../src/world/grid.js';
import { worldFromMap } from '../src/world/map-format.js';

const PARTS = ['before', 'after'];
const LONGEST_LINE = 150; // what the dialogue holds on a phone

/** Act a scene out on its map without drawing it. Returns everything that would go wrong. */
function rehearse(stage, part) {
  const scene = CUTSCENES[stage.id][part], world = worldFromMap(stage.map);
  const places = new Map(), problems = [];
  const stand = (key, [x, y]) => {
    if (!isWalkable(world, x, y)) problems.push(`${key} cannot stand on ${x},${y}`);
    for (const [other, at] of places) if (other !== key && at[0] === x && at[1] === y) problems.push(`${key} stands on ${other}`);
    places.set(key, [x, y]);
  };
  const find = (who) => {
    if (Array.isArray(who)) return who;
    if (!places.has(who)) {
      const { class: classKey, player, tag } = CAST[who];
      const unit = part === 'before' && stageUnits(stage, 'easy').find((u) => u.class === classKey && u.player === player && (!tag || u.tag === tag));
      if (unit) places.set(who, [unit.x, unit.y]);
      else problems.push(`${who} is not there`);
    }
    return places.get(who) ?? [0, 0];
  };
  const act = (beat) => {
    beat.all?.forEach(act);
    for (const key of ['say', 'look', 'face', 'cast', 'fade']) if (beat[key]) find(beat[key]);
    if (beat.face) find(beat.to);
    if (beat.fade) places.delete(beat.fade);
    if ((beat.text ?? beat.tell ?? '').length > LONGEST_LINE) problems.push(`too long: ${beat.text ?? beat.tell}`);
    if (beat.cast && !CLASS_SKILLS[CAST[beat.cast].class].some((s) => s.name === beat.skill)) problems.push(`${beat.cast} has no ${beat.skill}`);
    const walker = beat.enter ?? beat.walk;
    if (!walker) return;
    if (beat.enter) stand(walker, beat.at);
    if (!getPath(world, ...find(walker), ...beat.to, [], {})) problems.push(`no way for ${walker} to ${beat.to}`);
    stand(walker, beat.to);
  };
  for (const [key, [x, y]] of Object.entries(scene.cast ?? {})) stand(key, [x, y]);
  for (const [, , , to] of Object.entries(scene.cast ?? {}).map(([key, place]) => [key, ...place])) if (to) find(to);
  scene.squad?.forEach((tile, i) => stand(`squad ${i}`, tile));
  scene.beats.forEach(act);
  return problems;
}

describe('cutscenes', () => {
  it('are told before and after every stage', () => {
    for (const { id } of STAGES) expect(Object.keys(CUTSCENES[id] ?? {}), id).toEqual(PARTS);
  });

  it('can be acted out on the map of their stage', () => {
    for (const stage of STAGES) for (const part of PARTS) expect(rehearse(stage, part), `${stage.id}/${part}`).toEqual([]);
  });

  it('have a place for everybody who can come home', () => {
    for (const { id, maxPlayerUnits } of STAGES) expect(CUTSCENES[id].after.squad.length, id).toBe(maxPlayerUnits);
  });
});
