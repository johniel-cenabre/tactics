// The five stars of every story stage. Each is a goal of its own; a stage keeps every
// star earned on any attempt.

const SWIFT_SHARE = 0.7;

const isSurvival = (stage) => !!stage.objectives?.win?.some((w) => w.type === 'survive');

/** Everyone on the field when the stage begins. */
export function stageUnitCount(stage) {
  return stage.maxPlayerUnits + (stage.map.units?.length ?? 0);
}

/** How many full rounds a stage lasts if nobody falls. */
export function stageRounds(stage) {
  return Math.ceil(stage.maxTurns / stageUnitCount(stage));
}

const swiftRounds = (stage) => Math.max(2, Math.round(stageRounds(stage) * SWIFT_SHARE));

/** @returns {{ id: string, label: string }[]} */
export function stageStars(stage) {
  return [
    { id: 'clear', label: 'Clear the stage' },
    { id: 'together', label: 'Bring everyone home' },
    { id: 'healthy', label: 'Finish with half your squad’s health or more' },
    isSurvival(stage)
      ? { id: 'swift', label: 'Defeat at least half of the enemies' }
      : { id: 'swift', label: `Win in ${swiftRounds(stage)} rounds or fewer` },
    { id: 'daring', label: 'Clear it on Normal or Hard' },
  ];
}

/**
 * Star ids earned by a won stage.
 * @param {Record<number, number>} fallen units lost so far, by player
 */
export function earnedStars(stage, state, fallen) {
  const squad = state.units.filter((u) => u.player === 1);
  const total = (key) => squad.reduce((sum, u) => sum + Math.max(0, u[key]), 0);
  const foes = state.getLivingUnitsForPlayer(2).length + fallen[2];
  return [
    'clear',
    fallen[1] === 0 && 'together',
    total('hp') * 2 >= total('maxHp') && 'healthy',
    (isSurvival(stage) ? fallen[2] * 2 >= foes : state.round <= swiftRounds(stage)) && 'swift',
    state.aiDifficulty !== 'easy' && 'daring',
  ].filter(Boolean);
}
