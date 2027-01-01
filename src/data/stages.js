// Story stage catalog. Each stage references a map JSON and battle rules.

import { AI_DIFFICULTY_OPTIONS } from './ai-config.js';
import { CLASS_KEYS } from './classes.js';
import { storyName } from './cutscenes.js';
import { worldFromMap } from '../world/map-format.js';
import riverWalk from './maps/river-walk.json';
import marshLand from './maps/marsh-land.json';
import ashenWoods from './maps/ashen-woods.json';
import brokenBridge from './maps/broken-bridge.json';
import theLongMarch from './maps/the-long-march.json';
import envoysRoad from './maps/envoys-road.json';
import warlordsGate from './maps/warlords-gate.json';
import sunkenKeep from './maps/sunken-keep.json';
import finalVigil from './maps/final-vigil.json';
import ironThrone from './maps/iron-throne.json';

/** Resolve a classPool config to a Set of allowed class keys. */
export function resolveClassPool(classPool) {
  let keys = [...CLASS_KEYS];
  if (classPool?.allow?.length) {
    const allow = new Set(classPool.allow);
    keys = keys.filter((k) => allow.has(k));
  }
  if (classPool?.ban?.length) {
    const ban = new Set(classPool.ban);
    keys = keys.filter((k) => !ban.has(k));
  }
  return new Set(keys);
}

export function getStageById(id) {
  return STAGES.find((s) => s.id === id) || null;
}

/** The battlefield of a stage, dressed up as the place it is (see data/stage-looks.js). */
export function stageWorld(stage) {
  return { ...worldFromMap(stage.map), look: stage.id };
}

export function getStageIndex(id) {
  return STAGES.findIndex((s) => s.id === id);
}

const rank = (difficulty) => AI_DIFFICULTY_OPTIONS.findIndex((o) => o.value === difficulty);

/** The units a stage's map brings at a difficulty: those marked `from` stay away below it. */
export function stageUnits({ map }, difficulty) {
  return (map.units ?? []).filter((u) => rank(difficulty) >= rank(u.from ?? 'easy'));
}

/** Unit turns a stage lasts: its rounds, with everybody who starts taking a turn in each. */
export function stageTurns(stage, difficulty) {
  return stage.rounds * (stage.maxPlayerUnits + stageUnits(stage, difficulty).length);
}

/** Human-readable objective lines for the level select. */
export function describeObjectives(stage, difficulty) {
  const { objectives, rounds } = stage, units = stageUnits(stage, difficulty);
  const named = (tag) => { const unit = units.find((u) => u.tag === tag); return unit ? storyName(unit) : tag; };
  const lines = [];
  for (const w of objectives?.win || []) {
    if (w.type === 'eliminate') lines.push('Defeat all enemies');
    else if (w.type === 'boss') lines.push(`Defeat ${named(w.tag || 'boss')}`);
    else if (w.type === 'survive') lines.push(`Hold out for at least ${rounds} rounds`);
    else if (w.type === 'hold') lines.push('Hold the center when time runs out, or defeat all enemies');
    else if (w.type === 'reach') {
      if (w.unitTag) lines.push(`Escort ${named(w.unitTag)} to the enemy base`);
      else if (w.target === 'enemyBase') lines.push('Reach the enemy base');
      else {
        const n = (w.tiles || []).length;
        lines.push(`Reach the objective (${n} tile${n === 1 ? '' : 's'})`);
      }
    }
  }
  for (const l of objectives?.lose || []) {
    if (l.type === 'protect') lines.push(`Keep ${named(l.tag)} alive`);
  }
  if (lines.length === 0) lines.push('Defeat all enemies');
  return lines;
}

// rounds: how long a stage lasts if nobody falls; it lasts longer when somebody does
// swift:  what its speed star asks, in rounds to win in, or in enemies to defeat where the goal is to hold out
export const STAGES = [
  {
    id: 'river-walk',
    name: 'River Walk',
    description: 'Draft a small squad and hold the only crossing against the bandits of the western camp.',
    map: riverWalk,
    maxPlayerUnits: 4,
    classPool: {
      allow: ['knight', 'mage', 'monk', 'hunter', 'lancer', 'assassin', 'ranger', 'paladin'],
    },
    rounds: 11,
    swift: 8,
    objectives: {
      win: [{ type: 'hold' }],
      lose: [],
    },
  },
  {
    id: 'marsh-land',
    name: 'Marsh Land',
    description: 'Push through the wetlands and seize the enemy base before your squad falls.',
    map: marshLand,
    maxPlayerUnits: 3,
    classPool: {
      allow: ['witch', 'shaman', 'necromancer', 'alchemist', 'ghoul', 'vampire', 'cannibal', 'berserker', 'druid', 'demon'],
    },
    rounds: 11,
    swift: 4,
    objectives: {
      win: [{ type: 'reach', target: 'enemyBase' }],
      lose: [],
    },
  },
  {
    id: 'ashen-woods',
    name: 'Ashen Woods',
    description: 'A bandit warlord hides in the burnt forest. Cut through the trees and take his head.',
    map: ashenWoods,
    maxPlayerUnits: 5,
    classPool: {
      allow: ['knight', 'monk', 'lancer', 'hunter', 'assassin', 'samurai', 'werewolf', 'ranger', 'bandit', 'treant'],
    },
    rounds: 7,
    swift: 5,
    objectives: {
      win: [{ type: 'boss', tag: 'boss' }],
      lose: [],
    },
  },
  {
    id: 'broken-bridge',
    name: 'Broken Bridge',
    description: 'Two bridges are all that hold the river. Dig in and hold out until the assault breaks.',
    map: brokenBridge,
    maxPlayerUnits: 4,
    classPool: {
      allow: ['knight', 'paladin', 'monk', 'blacksmith', 'mage', 'ranger', 'hunter', 'amazon'],
    },
    rounds: 5,
    swift: 2,
    objectives: {
      win: [{ type: 'survive' }],
      lose: [],
    },
  },
  {
    id: 'the-long-march',
    name: 'The Long March',
    description: 'Fight across the flooded lowlands and seize the enemy base at the far end.',
    map: theLongMarch,
    maxPlayerUnits: 4,
    classPool: {
      ban: ['barbarian', 'necromancer', 'vampire', 'cannibal', 'ghoul'],
    },
    rounds: 6,
    swift: 4,
    objectives: {
      win: [{ type: 'reach', target: 'enemyBase' }],
      lose: [],
    },
  },
  {
    id: 'envoys-road',
    name: "Envoy's Road",
    description: 'Guide the envoy up the ambushed road to the enemy base. If she falls, all is lost.',
    map: envoysRoad,
    maxPlayerUnits: 3,
    classPool: {
      allow: ['knight', 'paladin', 'monk', 'lancer', 'samurai', 'werewolf', 'berserker', 'amazon', 'gladiator'],
    },
    rounds: 5,
    swift: 3,
    objectives: {
      win: [{ type: 'reach', target: 'enemyBase', unitTag: 'envoy' }],
      lose: [{ type: 'protect', tag: 'envoy' }],
    },
  },
  {
    id: 'warlords-gate',
    name: "Warlord's Gate",
    description: 'Storm the fortress. Slay the warlord and hold the ground before his gate.',
    map: warlordsGate,
    maxPlayerUnits: 7,
    classPool: {
      allow: ['knight', 'mage', 'monk', 'lancer', 'hunter', 'assassin', 'paladin', 'samurai', 'ranger', 'ninja', 'bandit', 'gladiator'],
    },
    rounds: 7,
    swift: 8,
    objectives: {
      win: [
        { type: 'boss', tag: 'boss' },
        { type: 'hold' },
      ],
      lose: [],
    },
  },
  {
    id: 'sunken-keep',
    name: 'Sunken Keep',
    description: 'A moat rings the shrine. Break the garrison and hold the central dais.',
    map: sunkenKeep,
    maxPlayerUnits: 4,
    classPool: {
      allow: ['mage', 'witch', 'shaman', 'oracle', 'exorcist', 'alchemist', 'ranger', 'hunter', 'assassin', 'ninja', 'druid', 'fallen'],
    },
    rounds: 6,
    swift: 4,
    objectives: {
      win: [{
        type: 'reach',
        tiles: [
          { x: 9, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 0 }, { x: 12, y: 0 }, { x: 13, y: 0 },
        ],
      }],
      lose: [],
    },
  },
  {
    id: 'final-vigil',
    name: 'Final Vigil',
    description: 'The seer must complete his rite. Hold the redoubt until it is done and keep him alive.',
    map: finalVigil,
    maxPlayerUnits: 4,
    classPool: {
      allow: ['knight', 'paladin', 'monk', 'blacksmith', 'berserker', 'barbarian', 'samurai', 'amazon', 'lancer'],
    },
    rounds: 6,
    swift: 4,
    objectives: {
      win: [{ type: 'survive' }],
      lose: [{ type: 'protect', tag: 'seer' }],
    },
  },
  {
    id: 'iron-throne',
    name: 'The Iron Throne',
    description: 'The last army guards the necromancer king. Destroy them all and end his reign.',
    map: ironThrone,
    maxPlayerUnits: 8,
    classPool: {},
    rounds: 11,
    swift: 10,
    objectives: {
      win: [
        { type: 'eliminate' },
        { type: 'boss', tag: 'boss' },
      ],
      lose: [],
    },
  },
];
