// How attacks and skills look. Pure data read by the renderer; no rules here.

/**
 * How strongly battle light shows: strokes, glows, particles and lit ground.
 * Damaging spells outshine everything else.
 */
export const LIGHT_STRENGTH = 0.6;
export const SPELL_LIGHT_STRENGTH = 1.6;

/** The neon each hero fights with, matching their look: main color and accent. */
const DEFAULT_LIGHT = [0x2f9dff, 0x7a4dff];
const LIGHTS = {
  knight: [0x3aa8ff, 0xff9a1f],      // cold steel and bronze
  mage: [0x9030ff, 0x00ffb0],        // violet and a brooch's emerald
  monk: [0xffa800, 0xffe600],        // saffron
  ghoul: [0x00ffb2, 0xff2a3c],       // grave green and raw flesh
  lancer: [0x1f7bff, 0xffc400],      // royal blue and gold
  hunter: [0xffa200, 0xff4a1a],      // amber and her orange scarf
  assassin: [0xa01fff, 0xff3fd8],    // violet and magenta
  berserker: [0xff1a1a, 0x2f7dff],   // rage and cold iron
  witch: [0xff1444, 0x35c8ff],       // crimson and moonlight
  ninja: [0x00b4ff, 0xff1f5a],       // blue and red
  samurai: [0xff3f9f, 0x4accff],     // cherry blossom and polished steel
  werewolf: [0x3a7cff, 0x3ff0ff],    // full moon
  paladin: [0xffc21a, 0x1f8fff],     // gold and sapphire
  exorcist: [0xd030ff, 0xffd21f],    // stained glass and a golden cross
  bandit: [0xff3d12, 0xffb000],      // fire
  ranger: [0x1fff4a, 0xc2ff1a],      // leaves in sunlight
  blacksmith: [0xff7a00, 0xffd000],  // the forge
  alchemist: [0xff2fb0, 0x6bff2a],   // pink and acid green
  vampire: [0xff0a3a, 0x8f1fff],     // blood and dusk
  necromancer: [0x12ff8a, 0xffcc2a], // soul fire and old gold
  barbarian: [0xff8a2a, 0xff3a1a],   // copper and embers
  cannibal: [0xa8ff12, 0xff7a12],    // jungle and war paint
  shaman: [0x12e0ff, 0x2affa8],      // spirit water
  oracle: [0xffcf1f, 0xff8a1f],      // sun
  amazon: [0x12ffc0, 0xffa42a],      // river jade and bronze
  gladiator: [0xffb52e, 0xff2e2e],   // arena sand and her red plume
  druid: [0x5aff2a, 0xffb84a],       // moss and honey
  demon: [0xff2a0a, 0xff8a1a],       // hellfire
  fallen: [0xa8c8ff, 0x5a4dff],      // a fading halo
  treant: [0xff8420, 0x8aff3a],      // autumn leaves
};

/**
 * Basic attacks, in the hero's light. Melee styles: 'slash' | 'claw' | 'stab' | 'blow'.
 * Ranged classes name a projectile sprite from the effects atlas instead.
 * `drive` leans into the release (throws, puffs) where a bow would kick back.
 * `weight` scales timing and impact: light fighters dart, heavy ones crash down.
 */
const DEFAULT_ATTACK = { style: 'slash', weight: 1 };
const ATTACKS = {
  mage: { style: 'blow' },
  monk: { style: 'blow', weight: 0.85 },
  bandit: { weight: 0.85 },
  barbarian: { weight: 1.3 },
  knight: { weight: 1.15 },
  ghoul: { style: 'claw' },
  lancer: { style: 'stab' },
  hunter: { projectile: 'arrow' },
  assassin: { weight: 0.8 },
  berserker: { weight: 1.4 },
  witch: { projectile: 'orb' },
  ninja: { weight: 0.8 },
  werewolf: { style: 'claw' },
  exorcist: { style: 'blow', weight: 1.2 },
  ranger: { projectile: 'arrow' },
  blacksmith: { style: 'blow', weight: 1.25 },
  alchemist: { projectile: 'potion', arc: 0.9, spin: 9, bubbles: true },
  vampire: { style: 'claw' },
  necromancer: { style: 'blow' },
  cannibal: { projectile: 'dart', drive: true, speed: 17 },
  shaman: { projectile: 'orb' },
  oracle: { projectile: 'orb' },
  amazon: { projectile: 'spear', arc: 0.45, drive: true, speed: 11 },
  gladiator: { style: 'blow', weight: 1.1 },
  druid: { weight: 1.25 },
  demon: { style: 'claw' },
  fallen: { weight: 1.1 },
  treant: { projectile: 'branch', arc: 0.6, spin: 7, drive: true, speed: 10, weight: 1.3 },
};

export function attackLook(classKey) {
  const [color, accent] = LIGHTS[classKey] ?? DEFAULT_LIGHT;
  return { ...DEFAULT_ATTACK, color, accent, ...ATTACKS[classKey] };
}

/**
 * Skills. `kind` selects the choreography:
 *   strike  close in and hit with the weapon      bolt  cast, then a projectile
 *   aura    cast; energy rises on the receiver     holy  cast; column of light
 *   leap    fly feet first into the target and come down where the jump ends (skills with `leap`)
 * `stage` sets how dark the board gets and how long the wind-up is:
 *   spell    damaging spells: long, on a dark board
 *   skill    other damage skills: dimmed, with blows struck in light
 *   support  buffs, debuffs and heals (the default): slightly dimmed
 * `windUp` names the wind-up of weapon skills (render/wind-ups.js), `heal` mends,
 * `steal` sends what was taken flowing back to the caster.
 * Skills without a `color` shine in their hero's own light.
 */
const GREEN = 0x1fff7a;
const SKILLS = {
  brave: { kind: 'aura', color: 0xff8a1a }, dominate: { kind: 'strike', windUp: 'hop', steal: true },
  arcaneBolt: { kind: 'bolt', stage: 'spell' }, manaDrain: { kind: 'bolt', steal: true },
  mantra: { kind: 'aura', color: 0xffc81f }, chakra: { kind: 'aura', heal: true, color: GREEN },
  weaken: { kind: 'strike', windUp: 'prowl', style: 'claw', steal: true },
  feast: { kind: 'strike', stage: 'skill', windUp: 'prowl', style: 'claw', steal: true },
  impale: { kind: 'strike', windUp: 'pump' }, pierce: { kind: 'strike', stage: 'skill', windUp: 'pump' },
  focus: { kind: 'aura', color: 0xffc21a },
  snipe: { kind: 'bolt', stage: 'skill', windUp: 'aim', role: 'attack', projectile: 'arrow' },
  cripple: { kind: 'strike', windUp: 'hop', steal: true }, execute: { kind: 'strike', stage: 'skill', windUp: 'hop' },
  berserk: { kind: 'strike', stage: 'skill', windUp: 'spin' }, bloodlust: { kind: 'aura', color: 0xff1a2e },
  hex: { kind: 'bolt', steal: true }, drain: { kind: 'bolt', stage: 'spell', steal: true },
  blind: { kind: 'strike', windUp: 'spin', steal: true },
  shuriken: { kind: 'bolt', stage: 'skill', windUp: 'spin', role: 'attack', style: 'slash', projectile: 'shuriken', spin: 26 },
  iaido: { kind: 'aura', color: 0x3ab4ff }, chokuto: { kind: 'strike', stage: 'skill', windUp: 'hop' },
  bite: { kind: 'strike', stage: 'skill', windUp: 'prowl', style: 'claw' }, howl: { kind: 'aura', color: 0x5a6dff },
  sacrifice: { kind: 'holy', heal: true, color: GREEN }, judgement: { kind: 'strike', stage: 'spell' },
  sanctuary: { kind: 'holy', color: 0xffe02a }, exorcise: { kind: 'holy', stage: 'spell' },
  raid: { kind: 'strike', windUp: 'hop', steal: true }, ambush: { kind: 'strike', stage: 'skill', windUp: 'hop' },
  windWalk: { kind: 'aura', color: 0x2affb8 },
  powerShot: { kind: 'bolt', stage: 'skill', windUp: 'aim', role: 'attack', projectile: 'arrow' },
  forge: { kind: 'aura', color: 0xff7a12 }, fortify: { kind: 'aura', color: 0xffa21a },
  poison: { kind: 'bolt', role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, bubbles: true, color: 0x6bff1a },
  concoct: { kind: 'bolt', stage: 'spell', role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, bubbles: true },
  gaze: { kind: 'bolt', steal: true },
  bloodSuck: { kind: 'strike', stage: 'skill', windUp: 'prowl', style: 'claw', steal: true },
  debilitate: { kind: 'bolt', steal: true }, reanimate: { kind: 'holy', color: 0x12ff8a },
  warCry: { kind: 'aura', color: 0xff5a1a }, meteorKick: { kind: 'leap', windUp: 'spring' },
  gnaw: { kind: 'strike', stage: 'skill', windUp: 'prowl', style: 'claw', steal: true },
  infect: { kind: 'bolt', role: 'attack', projectile: 'dart', drive: true, speed: 17, bubbles: true, color: 0x6bff1a },
  vodoo: { kind: 'bolt' }, spiritForm: { kind: 'holy' },
  foresight: { kind: 'aura', color: 0x2ac4ff }, overheal: { kind: 'aura', heal: true, color: GREEN },
  skewer: { kind: 'bolt', stage: 'skill', windUp: 'pump', role: 'attack', projectile: 'spear', arc: 0.45, drive: true, speed: 14 },
  rapid: { kind: 'aura', color: 0xffe01f },
  charge: { kind: 'aura', color: 0xff3a1a }, endure: { kind: 'aura', color: 0xffd21f },
  link: { kind: 'aura', color: 0x5aff2a }, bearForm: { kind: 'holy', color: 0x3aff6a },
  possess: { kind: 'aura', color: 0xff2a0a }, hellFire: { kind: 'strike', stage: 'spell', color: 0xff5a12 },
  unholyLight: { kind: 'holy', stage: 'spell', color: 0x7a3dff }, repent: { kind: 'holy', stage: 'spell', color: 0xffe9b0 },
  entangle: { kind: 'aura', color: 0xc8842a }, crushingBough: { kind: 'strike', stage: 'skill', windUp: 'pump', style: 'blow' },
};

export function skillLook(skill, classKey) {
  const [main, second] = LIGHTS[classKey] ?? DEFAULT_LIGHT;
  const look = SKILLS[skill?.effectKey] ?? inferLook(skill);
  return { stage: 'support', color: main, accent: look.color ? main : second, ...look };
}

/** Unknown skill (newly added): something sensible from its rules data. */
function inferLook(skill) {
  if (skill?.target !== 'enemy') return { kind: 'aura', color: 0xffc81f };
  return (skill.range || 1) > 2 ? { kind: 'bolt' } : { kind: 'strike', windUp: 'hop' };
}

/** Soft aura around a unit by level, matching the tier colors of the unit cards. */
export const LEVEL_AURA = {
  1: { color: 0xa9ccff, strength: 0.3 },
  2: { color: 0xffa030, strength: 0.85 },
  3: { color: 0xb45cff, strength: 1.05 },
};
