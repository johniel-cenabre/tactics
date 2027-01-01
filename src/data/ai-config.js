// CPU strength and the weights behind its judgement (pure data).

export const AI_DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Easy' },
  { value: 'normal', label: 'Normal' },
  { value: 'hard', label: 'Hard' },
];

export const DEFAULT_AI_DIFFICULTY = 'normal';
/** The stages were balanced against the Easy CPU. */
export const DEFAULT_STORY_DIFFICULTY = 'easy';

/**
 * What each level does on its turn:
 *   plans    considers every tile it can reach together with what it could do there
 *   weighs   compares every attack and skill by its real effect; without it the unit
 *            plans its kills, heals and walking but otherwise acts by simple habits
 *   draft    class preference used when the draft style is left on "Match difficulty"
 */
export const AI_DIFFICULTY = {
  easy: { plans: false, weighs: false, draft: 'balanced' },
  normal: { plans: true, weighs: false, draft: 'balanced' },
  hard: { plans: true, weighs: true, draft: 'strongest' },
};

/** Weights are in HP: 1 is worth as much as one point of damage dealt. */
export const AI_WEIGHTS = {
  kill: 12,            // removing an enemy for good
  finishing: 1.5,      // preferring already wounded targets
  threat: 0.15,        // expected damage taken before the next turn
  crowd: 0.4,          // how much each other ally in an enemy's reach draws it away
  outnumbered: 3,      // per attacker beyond the allies able to strike back
  death: 25,           // likely losing the unit
  heal: 0.9,
  urgentHeal: 1.5,     // multiplier when the patient is below half HP
  reanimate: 14,
  sacrifice: 6,        // giving the unit's own life, when little of it is left
  levelUp: 14,         // ending the turn on the tile that grants the next level
  approach: 2.6,       // per turn of walking left to that tile
  engage: 1.5,         // per turn of walking left until an enemy is in reach
  center: 14,          // holding the center when time runs out
  powerup: 4,
  company: 0.15,       // per tile between a supporter and the nearest ally
  whim: 1,             // how far short of the best a move in the opening may fall
  formation: 0.6,      // per tile a caster or ranged hero is away from the army or ahead of its front
};
