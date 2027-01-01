import { describe, it, expect } from 'vitest';
import { AI_DIFFICULTY_OPTIONS } from '../src/data/ai-config.js';
import { stageStars } from '../src/data/stage-stars.js';
import { describeObjectives, getStageById, STAGES, stageTurns, stageUnits } from '../src/data/stages.js';
import { addMapUnits } from '../src/sim/map-units.js';
import { GameState } from '../src/sim/state.js';
import { worldFromMap } from '../src/world/map-format.js';

const LEVELS = AI_DIFFICULTY_OPTIONS.map((o) => o.value);
const enemies = (stage, difficulty) => stageUnits(stage, difficulty).filter((u) => u.player === 2);

describe('stages', () => {
  it('bring at least as many enemies with every difficulty', () => {
    for (const stage of STAGES) {
      const counts = LEVELS.map((level) => enemies(stage, level).length);
      expect(counts, stage.id).toEqual([...counts].sort((a, b) => a - b));
      expect(stageUnits(stage, 'hard').length, stage.id).toBe(stage.map.units.length);
    }
  });

  it('only place units where they can stand', () => {
    for (const stage of STAGES) {
      const state = new GameState({ seed: 1 });
      state.world = worldFromMap(stage.map);
      expect(addMapUnits(state, stage.map).length, stage.id).toBe(stage.map.units.length);
    }
  });

  it('always have the units their goals are about', () => {
    for (const stage of STAGES) {
      const { win, lose } = stage.objectives, here = stageUnits(stage, 'easy').map((u) => u.tag);
      for (const { tag, unitTag } of [...win, ...lose]) if (tag ?? unitTag) expect(here, stage.id).toContain(tag ?? unitTag);
    }
  });

  it('last their rounds, however many take part', () => {
    const stage = { rounds: 5, maxPlayerUnits: 3, map: { units: [{ player: 2 }, { player: 2, from: 'hard' }] } };
    expect(LEVELS.map((level) => stageTurns(stage, level))).toEqual([20, 20, 25]);
  });

  it('have a speed star that can be earned', () => {
    for (const stage of STAGES) {
      const kills = stage.objectives.win.some((w) => w.type === 'survive');
      expect(stage.swift, stage.id).toBeGreaterThan(0);
      if (kills) expect(stage.swift, stage.id).toBeLessThanOrEqual(enemies(stage, 'easy').length);
      expect(stageStars(stage).find((s) => s.id === 'swift').label).toContain(stage.swift);
    }
  });

  it('call the people of the story by their names', () => {
    expect(describeObjectives(getStageById('ashen-woods'), 'easy')).toEqual(['Defeat Gorrath the Berserker']);
    expect(describeObjectives(getStageById('final-vigil'), 'easy')).toEqual(['Hold out for at least 6 rounds', 'Keep Tavin the Shaman alive']);
  });
});
