// The five stars of every story stage. Each is a goal of its own; a stage keeps every
// star earned on any attempt.

/** Whether the goal is to hold out rather than to win in time. */
export const isSurvival = (stage) => !!stage.objectives?.win?.some((w) => w.type === 'survive');

/** @returns {{ id: string, label: string }[]} */
export function stageStars(stage) {
  return [
    { id: 'clear', label: 'Clear the stage' },
    { id: 'together', label: 'Bring everyone home' },
    { id: 'healthy', label: 'Finish with half your squad’s health or more' },
    { id: 'swift', label: isSurvival(stage) ? `Defeat at least ${stage.swift} enemies` : `Win in ${stage.swift} rounds or fewer` },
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
  return [
    'clear',
    fallen[1] === 0 && 'together',
    total('hp') * 2 >= total('maxHp') && 'healthy',
    (isSurvival(stage) ? fallen[2] >= stage.swift : state.round <= stage.swift) && 'swift',
    state.aiDifficulty !== 'easy' && 'daring',
  ].filter(Boolean);
}
