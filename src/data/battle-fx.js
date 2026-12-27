// How attacks and skills look. Pure data read by the renderer; no rules here.

/**
 * Basic attacks. Melee styles: 'slash' | 'claw' | 'stab' | 'blow'.
 * Ranged classes name a projectile sprite from the effects atlas instead.
 * `drive` leans into the release (throws, puffs) where a bow would kick back.
 * `weight` scales timing and impact: light fighters dart, heavy ones crash down.
 */
const DEFAULT_ATTACK = { style: 'slash', color: 0xcfe6ff, weight: 1 };
const ATTACKS = {
  mage: { style: 'blow', color: 0xb58cff },
  monk: { style: 'blow', color: 0xffd27a, weight: 0.85 },
  bandit: { style: 'slash', color: 0xffd0a0, weight: 0.85 },
  barbarian: { style: 'slash', color: 0xffe0c0, weight: 1.3 },
  knight: { style: 'slash', color: 0xcfe6ff, weight: 1.15 },
  ghoul: { style: 'claw', color: 0x9ff0c8 },
  lancer: { style: 'stab', color: 0xd8ecff },
  hunter: { projectile: 'arrow' },
  assassin: { style: 'slash', color: 0xc9b8ff, weight: 0.8 },
  berserker: { style: 'slash', color: 0xff8a6a, weight: 1.4 },
  witch: { projectile: 'orb', color: 0xff4a5a, trail: 0xff8a90 },
  ninja: { style: 'slash', color: 0xa8d8ff, weight: 0.8 },
  werewolf: { style: 'claw', color: 0xdfe8ff },
  paladin: { style: 'slash', color: 0xffe28a },
  exorcist: { style: 'blow', color: 0xffe08a, weight: 1.2 },
  ranger: { projectile: 'arrow', trail: 0xb8f08a },
  blacksmith: { style: 'blow', color: 0xffb060, weight: 1.25 },
  alchemist: { projectile: 'potion', arc: 0.9, spin: 9, burst: 0xff7ac0 },
  vampire: { style: 'claw', color: 0xff5a74 },
  necromancer: { style: 'blow', color: 0x5be0a0 },
  cannibal: { projectile: 'dart', drive: true, speed: 17 },
  shaman: { projectile: 'orb', color: 0x5ad0e8, trail: 0x4eb0e5 },
  oracle: { projectile: 'orb', color: 0xffdf7a, trail: 0xffe9a0 },
  amazon: { projectile: 'spear', arc: 0.45, drive: true, speed: 11 },
};

export function attackLook(classKey) {
  return { ...DEFAULT_ATTACK, ...ATTACKS[classKey] };
}

/** The light each hero fights with, matching their look: main color and accent. */
const DEFAULT_LIGHT = [0xcfe6ff, 0xffffff];
const LIGHTS = {
  knight: [0xc4dcff, 0xffb866],      // steel and bronze
  mage: [0xa070ff, 0x58f0c8],        // violet and a brooch's emerald
  monk: [0xffc24a, 0xfff0b8],        // saffron
  ghoul: [0x4fe0b8, 0xff5a5a],       // grave green and raw flesh
  lancer: [0x5a9cff, 0xffd86a],      // royal blue and gold
  hunter: [0xffb03a, 0xff6a3a],      // amber and her orange scarf
  assassin: [0xb06cff, 0xf0e4ff],    // violet and silver
  berserker: [0xff3b30, 0x8fb8ff],   // rage and cold iron
  witch: [0xff3a52, 0xcfe4ff],       // crimson and moonlight
  ninja: [0x38b6ff, 0xff5a78],       // blue and red neon
  samurai: [0xff9ccf, 0xf4f8ff],     // cherry blossom and polished steel
  werewolf: [0x8ab8ff, 0xeef4ff],    // full moon
  paladin: [0xffd45a, 0x5ab0ff],     // gold and sapphire
  exorcist: [0xe08aff, 0xffe08a],    // stained glass and a golden cross
  bandit: [0xff5a2e, 0xffc04a],      // fire
  ranger: [0x4fe86a, 0xd0ff8a],      // leaves in sunlight
  blacksmith: [0xff9a3a, 0xffe08a],  // the forge
  alchemist: [0xff6ec7, 0x9af07a],   // pink and acid green
  vampire: [0xff2e4e, 0xa45cff],     // blood and dusk
  necromancer: [0x4df0a0, 0xe8e0a0], // soul fire and bone
  barbarian: [0xffb070, 0xff6a3a],   // copper and embers
  cannibal: [0xb4f03a, 0xff8a2e],    // jungle and war paint
  shaman: [0x4fd8f0, 0xb9ffe0],      // spirit water
  oracle: [0xffe08a, 0xfff6d8],      // sun
  amazon: [0x3ce8c0, 0xffc46a],      // river jade and bronze
};

/**
 * Skills. `kind` selects the choreography:
 *   strike  close in and hit with the weapon      bolt  cast, then a projectile
 *   aura    cast; energy rises on the receiver     holy  cast; column of light
 * `charged` marks the damaging spells: a long wind-up on a darkened stage.
 * `windUp` marks the other damage skills and names their wind-up (render/wind-ups.js):
 * a slightly dimmed stage, and blows struck in light.
 * Skills without a `color` shine in their hero's own light.
 */
const SKILLS = {
  brave: { kind: 'aura', color: 0xffb45a }, dominate: { kind: 'strike' },
  arcaneBolt: { kind: 'bolt', charged: true }, manaDrain: { kind: 'bolt' },
  mantra: { kind: 'aura', color: 0xffe08a }, chakra: { kind: 'aura', color: 0x7af0a0 },
  weaken: { kind: 'strike', style: 'claw' }, feast: { kind: 'strike', windUp: 'prowl', style: 'claw' },
  impale: { kind: 'strike' }, pierce: { kind: 'strike', windUp: 'pump' },
  focus: { kind: 'aura', color: 0xffd86a }, snipe: { kind: 'bolt', windUp: 'aim', role: 'attack', projectile: 'arrow' },
  cripple: { kind: 'strike' }, execute: { kind: 'strike', windUp: 'hop' },
  berserk: { kind: 'strike', windUp: 'spin' }, bloodlust: { kind: 'aura', color: 0xff4a4a },
  hex: { kind: 'bolt' }, drain: { kind: 'bolt', charged: true },
  blind: { kind: 'strike' }, shuriken: { kind: 'bolt', windUp: 'spin', role: 'attack', style: 'slash', projectile: 'shuriken', spin: 26 },
  iaido: { kind: 'aura', color: 0xbfe0ff }, chokuto: { kind: 'strike', windUp: 'hop' },
  bite: { kind: 'strike', windUp: 'prowl', style: 'claw' }, howl: { kind: 'aura', color: 0xa8c0ff },
  sacrifice: { kind: 'holy', color: 0xffe9a0 }, judgement: { kind: 'strike', charged: true },
  sanctuary: { kind: 'holy', color: 0xfff2c0 }, exorcise: { kind: 'holy', charged: true },
  raid: { kind: 'strike' }, ambush: { kind: 'strike', windUp: 'hop' },
  windWalk: { kind: 'aura', color: 0xa8f0b8 }, powerShot: { kind: 'bolt', windUp: 'aim', role: 'attack', projectile: 'arrow' },
  forge: { kind: 'aura', color: 0xffa04a }, fortify: { kind: 'aura', color: 0xffc070 },
  poison: { kind: 'bolt', role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, burst: 0x8af05a },
  concoct: { kind: 'bolt', charged: true, role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, burst: 0xff7ac0 },
  gaze: { kind: 'bolt' }, bloodSuck: { kind: 'strike', windUp: 'prowl', style: 'claw' },
  debilitate: { kind: 'bolt' }, reanimate: { kind: 'holy', color: 0x5af0a0 },
  warCry: { kind: 'aura', color: 0xffa060 }, bash: { kind: 'strike', style: 'blow' },
  gnaw: { kind: 'strike', windUp: 'prowl', style: 'claw' },
  infect: { kind: 'bolt', role: 'attack', projectile: 'dart', drive: true, speed: 17, burst: 0x8af05a },
  vodoo: { kind: 'bolt' }, malediction: { kind: 'bolt', charged: true },
  foresight: { kind: 'aura', color: 0x9ad8ff }, overheal: { kind: 'aura', color: 0x7af0a0 },
  skewer: { kind: 'bolt', windUp: 'pump', role: 'attack', projectile: 'spear', arc: 0.45, drive: true, speed: 14 }, rapid: { kind: 'aura', color: 0xffd86a },
};

export function skillLook(skill, classKey) {
  const [color, accent] = LIGHTS[classKey] ?? DEFAULT_LIGHT;
  return { color, accent, trail: accent, ...(SKILLS[skill?.effectKey] ?? inferLook(skill)) };
}

/** Unknown skill (newly added): something sensible from its rules data. */
function inferLook(skill) {
  if (skill?.target !== 'enemy') return { kind: 'aura', color: 0xffe08a };
  return { kind: (skill.range || 1) > 2 ? 'bolt' : 'strike' };
}

/** Soft aura around a unit by level, matching the tier colors of the unit cards. */
export const LEVEL_AURA = {
  1: { color: 0xa9ccff, strength: 0.3 },
  2: { color: 0xffa030, strength: 0.85 },
  3: { color: 0xb45cff, strength: 1.05 },
};
