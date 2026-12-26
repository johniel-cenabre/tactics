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

/**
 * Skills. `kind` selects the choreography:
 *   strike  close in and hit with the weapon      bolt  cast, then a projectile
 *   aura    cast; energy rises on the receiver     holy  cast; column of light
 * `charged` marks the damaging spells: a long wind-up on a darkened stage.
 */
const SKILLS = {
  brave: { kind: 'aura', color: 0xffb45a }, dominate: { kind: 'strike', color: 0xff8a5a },
  arcaneBolt: { kind: 'bolt', charged: true, color: 0xa070ff }, manaDrain: { kind: 'bolt', color: 0x5a9cff },
  mantra: { kind: 'aura', color: 0xffe08a }, chakra: { kind: 'aura', color: 0x7af0a0 },
  weaken: { kind: 'strike', style: 'claw', color: 0x8ad0b0 }, feast: { kind: 'strike', style: 'claw', color: 0xff6a5a },
  impale: { kind: 'strike', color: 0x9ad8ff }, pierce: { kind: 'strike', color: 0xffffff },
  focus: { kind: 'aura', color: 0xffd86a }, snipe: { kind: 'bolt', role: 'attack', projectile: 'arrow', trail: 0xffd86a },
  cripple: { kind: 'strike', color: 0xb08aff }, execute: { kind: 'strike', color: 0xff5a6a },
  berserk: { kind: 'strike', color: 0xff5a4a }, bloodlust: { kind: 'aura', color: 0xff4a4a },
  hex: { kind: 'bolt', color: 0xe8305a }, drain: { kind: 'bolt', charged: true, color: 0xff3a4a },
  blind: { kind: 'strike', color: 0x8a9ab8 }, shuriken: { kind: 'bolt', role: 'attack', projectile: 'shuriken', spin: 26 },
  iaido: { kind: 'aura', color: 0xbfe0ff }, chokuto: { kind: 'strike', color: 0xffffff },
  bite: { kind: 'strike', style: 'claw', color: 0xff8a7a }, howl: { kind: 'aura', color: 0xa8c0ff },
  sacrifice: { kind: 'holy', color: 0xffe9a0 }, judgement: { kind: 'strike', charged: true, color: 0xffe28a },
  sanctuary: { kind: 'holy', color: 0xfff2c0 }, exorcise: { kind: 'holy', charged: true, color: 0x8adfff },
  raid: { kind: 'strike', color: 0xffc85a }, ambush: { kind: 'strike', color: 0xff9a5a },
  windWalk: { kind: 'aura', color: 0xa8f0b8 }, powerShot: { kind: 'bolt', role: 'attack', projectile: 'arrow', trail: 0xff9a5a },
  forge: { kind: 'aura', color: 0xffa04a }, fortify: { kind: 'aura', color: 0xffc070 },
  poison: { kind: 'bolt', role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, burst: 0x8af05a },
  concoct: { kind: 'bolt', charged: true, role: 'attack', projectile: 'potion', arc: 0.9, spin: 9, burst: 0xff7ac0 },
  gaze: { kind: 'bolt', color: 0xff4a6a }, bloodSuck: { kind: 'strike', style: 'claw', color: 0xff3a5a },
  debilitate: { kind: 'bolt', color: 0x5ae0a0 }, reanimate: { kind: 'holy', color: 0x5af0a0 },
  warCry: { kind: 'aura', color: 0xffa060 }, bash: { kind: 'strike', style: 'blow', color: 0xffd08a },
  gnaw: { kind: 'strike', style: 'claw', color: 0xffa060 },
  infect: { kind: 'bolt', role: 'attack', projectile: 'dart', drive: true, speed: 17, burst: 0x8af05a },
  vodoo: { kind: 'bolt', color: 0xc070ff }, malediction: { kind: 'bolt', charged: true, color: 0x8a5ae0 },
  foresight: { kind: 'aura', color: 0x9ad8ff }, overheal: { kind: 'aura', color: 0x7af0a0 },
  skewer: { kind: 'bolt', role: 'attack', projectile: 'spear', arc: 0.45, drive: true, speed: 14, trail: 0x7ae0d0 }, rapid: { kind: 'aura', color: 0xffd86a },
};

export function skillLook(skill) {
  const look = SKILLS[skill?.effectKey];
  if (look) return look;
  // Unknown skill (newly added): infer something sensible from its rules data.
  if (skill?.target !== 'enemy') return { kind: 'aura', color: 0xffe08a };
  return (skill.range || 1) > 2 ? { kind: 'bolt', color: 0x9ab8ff } : { kind: 'strike', color: 0xffffff };
}

/** Soft aura around a unit by level, matching the tier colors of the unit cards. */
export const LEVEL_AURA = {
  1: { color: 0xa9ccff, strength: 0.3 },
  2: { color: 0xffa030, strength: 0.85 },
  3: { color: 0xb45cff, strength: 1.05 },
};
