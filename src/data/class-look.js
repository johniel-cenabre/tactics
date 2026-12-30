// How each hero's portrait is framed.

/**
 * Where the head is in each portrait (assets/portraits/<class>.webp, all 3:4), so small
 * frames can close in on every face alike: [head center x, head center y, head height]
 * as fractions of the picture. A new hero without an entry shows the whole picture.
 */
export const PORTRAIT_HEADS = {
  knight:     [0.55, 0.26, 0.37],
  mage:       [0.51, 0.26, 0.33],
  monk:       [0.51, 0.28, 0.40],
  ghoul:      [0.49, 0.30, 0.41],
  lancer:     [0.52, 0.27, 0.34],
  hunter:     [0.47, 0.25, 0.36],
  assassin:   [0.50, 0.28, 0.46],
  berserker:  [0.50, 0.25, 0.36],
  witch:      [0.51, 0.28, 0.38],
  ninja:      [0.48, 0.28, 0.40],
  samurai:    [0.51, 0.28, 0.42],
  werewolf:   [0.50, 0.28, 0.40],
  paladin:    [0.54, 0.21, 0.40],
  exorcist:   [0.50, 0.28, 0.37],
  bandit:     [0.52, 0.22, 0.42],
  ranger:     [0.50, 0.24, 0.35],
  blacksmith: [0.50, 0.24, 0.42],
  alchemist:  [0.51, 0.24, 0.34],
  vampire:    [0.52, 0.29, 0.34],
  necromancer:[0.51, 0.24, 0.38],
  barbarian:  [0.50, 0.29, 0.40],
  cannibal:   [0.50, 0.35, 0.48],
  shaman:     [0.50, 0.28, 0.40],
  oracle:     [0.51, 0.20, 0.37],
  amazon:     [0.51, 0.30, 0.37],
  gladiator:  [0.50, 0.28, 0.40],
  druid:      [0.50, 0.29, 0.42],
  demon:      [0.49, 0.37, 0.39],
  fallen:     [0.49, 0.31, 0.35],
  treant:     [0.51, 0.49, 0.52],
};
