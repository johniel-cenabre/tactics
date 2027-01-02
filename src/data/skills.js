// Skill definitions (data only). The actual behavior for each `effectKey` lives
// in sim/effects/. To add a skill: add an entry here plus one effect handler.
//
// SkillDef shape:
//   name, description, cost (MP), target ('self'|'enemy'|'ally'), range (Manhattan),
//   level (unlock), effectKey (dispatch key),
//   hpCost? (HP the caster pays, to the last if need be: the skill list warns the player,
//   and only the CPU holds back, see ai/hp-rules.js)
//   allIn? (costs all HP and MP), radius? (reaches everybody on the side it `affects`, 'enemy'
//   or 'ally', this many tiles around the caster, or around whoever rises if `around` is 'risen'),
//   leap? (the caster jumps to the target and lands beside it, see sim/leap.js),
//   notSelf? (an ally skill for somebody else), possessed? (only for an ally under Possess,
//   who casts it with the level and MP of the one who took them over)
//
// Turns in a description are the unit's own turns after the cast: the duration given in
// sim/effects/, or one less on the caster, who also uses up the turn of the cast.

export const CLASS_SKILLS = {
  knight: [
    { name: 'Brave', description: 'Gain +1 STR and +1 VIT for 2 turns.', cost: 4, target: 'self', range: 0, level: 2, effectKey: 'brave' },
    { name: 'Dominate', description: 'Steal 1 STR and 1 VIT from an enemy.', cost: 6, target: 'enemy', range: 1, level: 3, effectKey: 'dominate' },
  ],
  mage: [
    { name: 'Arcane Bolt', description: 'Deal INT-based damage to one enemy.', cost: 9, target: 'enemy', range: 6, level: 1, effectKey: 'arcaneBolt' },
    { name: 'Mana Drain', description: 'Drain enemy MP based on INT.', cost: 3, target: 'enemy', range: 6, level: 2, effectKey: 'manaDrain' },
  ],
  monk: [
    { name: 'Mantra', description: 'Gain LUK based on INT for ally (3 turns) and self (2 turns).', cost: 3, target: 'ally', range: 1, level: 2, effectKey: 'mantra' },
    { name: 'Chakra', description: 'Heal HP for both ally and self.', cost: 5, target: 'ally', range: 4, level: 3, effectKey: 'chakra' },
  ],
  ghoul: [
    { name: 'Weaken', description: 'Steal 2 VIT from an enemy.', cost: 3, target: 'enemy', range: 1, level: 2, effectKey: 'weaken' },
    { name: 'Feast', description: 'Deal STR-based damage to enemy and heal self.', cost: 4, target: 'enemy', range: 1, level: 3, effectKey: 'feast' },
  ],
  lancer: [
    { name: 'Impale', description: "Reduce target's AGI by 2 for 4 turns.", cost: 3, target: 'enemy', range: 2, level: 2, effectKey: 'impale' },
    { name: 'Pierce', description: 'Deal STR-based damage through the defense.', cost: 5, target: 'enemy', range: 2, level: 3, effectKey: 'pierce' },
  ],
  hunter: [
    { name: 'Focus', description: 'Gain +3 DEX for 2 turns.', cost: 3, target: 'self', range: 0, level: 1, effectKey: 'focus' },
    { name: 'Snipe', description: 'Deal long-ranged, DEX-based damage to one enemy.', cost: 6, target: 'enemy', range: 12, level: 2, effectKey: 'snipe' },
  ],
  assassin: [
    { name: 'Cripple', description: 'Steal 1 AGI from an enemy.', cost: 3, target: 'enemy', range: 1, level: 2, effectKey: 'cripple' },
    { name: 'Execute', description: 'Deal AGI-based damage to one enemy.', cost: 4, target: 'enemy', range: 1, level: 3, effectKey: 'execute' },
  ],
  berserker: [
    { name: 'Berserk', description: 'Deal STR-based damage for -4 HP.', cost: 0, hpCost: 4, target: 'enemy', range: 1, level: 2, effectKey: 'berserk' },
    { name: 'Bloodlust', description: 'Gain STR and VIT based on lost HP for 1 turn.', cost: 5, target: 'self', range: 0, level: 3, effectKey: 'bloodlust' },
  ],
  witch: [
    { name: 'Hex', description: 'Steal 2 INT permanently and 3 VIT for 3 turns.', cost: 5, target: 'enemy', range: 4, level: 1, effectKey: 'hex' },
    { name: 'Drain', description: 'Steal HP and MP from an enemy based on INT.', cost: 8, target: 'enemy', range: 4, level: 2, effectKey: 'drain' },
  ],
  ninja: [
    { name: 'Blind', description: 'Steal 1 DEX from an enemy.', cost: 3, target: 'enemy', range: 1, level: 2, effectKey: 'blind' },
    { name: 'Shuriken', description: 'Deal DEX-based ranged attack.', cost: 6, target: 'enemy', range: 4, level: 3, effectKey: 'shuriken' },
  ],
  samurai: [
    { name: 'Iaido', description: 'Gain +1 STR and +1 DEX for 2 turns.', cost: 4, target: 'self', range: 0, level: 2, effectKey: 'iaido' },
    { name: 'Chokuto', description: 'Deal STR+DEX-based damage to one enemy.', cost: 7, target: 'enemy', range: 1, level: 3, effectKey: 'chokuto' },
  ],
  werewolf: [
    { name: 'Bite', description: 'Deal STR+AGI-based damage to one enemy.', cost: 5, target: 'enemy', range: 1, level: 2, effectKey: 'bite' },
    { name: 'Howl', description: 'Gain +2 STR and +2 AGI for 2 turns.', cost: 6, target: 'self', range: 0, level: 3, effectKey: 'howl' },
  ],
  paladin: [
    { name: 'Sacrifice', description: 'Heal ally for -3 HP.', cost: 3, hpCost: 3, target: 'ally', range: 3, level: 2, effectKey: 'sacrifice' },
    { name: 'Judgement', description: 'Deal damage based on lost HP.', cost: 8, target: 'enemy', range: 1, level: 3, effectKey: 'judgement' },
  ],
  exorcist: [
    { name: 'Sanctuary', description: 'Gain +1 ALL stats for ally (4 turns) and self (3 turns).', cost: 6, target: 'ally', range: 4, level: 1, effectKey: 'sanctuary' },
    { name: 'Exorcise', description: 'Deal damage based on enemy lost HP.', cost: 8, target: 'enemy', range: 3, level: 2, effectKey: 'exorcise' },
  ],
  bandit: [
    { name: 'Raid', description: 'Steal 2 LUK from an enemy.', cost: 3, target: 'enemy', range: 1, level: 2, effectKey: 'raid' },
    { name: 'Ambush', description: 'Deal LUK-based damage to one enemy.', cost: 5, target: 'enemy', range: 1, level: 3, effectKey: 'ambush' },
  ],
  ranger: [
    { name: 'Wind walk', description: 'Gain +3 AGI for 4 turns.', cost: 4, target: 'self', range: 0, level: 1, effectKey: 'windWalk' },
    { name: 'Power Shot', description: 'Deal knockback damage to one enemy.', cost: 7, target: 'enemy', range: 7, level: 3, effectKey: 'powerShot' },
  ],
  blacksmith: [
    { name: 'Forge', description: 'Gain +2 STR for both ally and self for 2 turns.', cost: 5, target: 'ally', range: 1, level: 2, effectKey: 'forge' },
    { name: 'Fortify', description: 'Gain +1 STR and +3 VIT for both ally and self for 2 turns.', cost: 6, target: 'ally', range: 2, level: 3, effectKey: 'fortify' },
  ],
  alchemist: [
    { name: 'Poison', description: 'Poison enemy for 3 turns.', cost: 4, target: 'enemy', range: 6, level: 1, effectKey: 'poison' },
    { name: 'Concoct', description: 'Deal INT-based damage and add all of it to your LUK', cost: 7, target: 'enemy', range: 7, level: 2, effectKey: 'concoct' },
  ],
  vampire: [
    { name: 'Gaze', description: 'Steal 3 AGI and 3 VIT for 3 turns', cost: 5, target: 'enemy', range: 4, level: 1, effectKey: 'gaze' },
    { name: 'Blood Suck', description: 'Absorb enemy HP based on your MP', cost: 6, target: 'enemy', range: 1, level: 2, effectKey: 'bloodSuck' },
  ],
  necromancer: [
    { name: 'Debilitate', description: "Steal target's 3 HP and 3 VIT for 4 turns", cost: 5, target: 'enemy', range: 5, level: 1, effectKey: 'debilitate' },
    { name: 'Reanimate', description: 'Resurrect dead unit to your control, and deal INT-based damage to enemies 1 tile away from it', cost: 9, target: 'self', range: 0, radius: 1, affects: 'enemy', around: 'risen', level: 2, effectKey: 'reanimate' },
  ],
  barbarian: [
    { name: 'War Cry', description: 'Gain VIT and DEX based on lost HP for 3 turns, for -2 HP', cost: 0, hpCost: 2, target: 'self', range: 0, level: 1, effectKey: 'warCry' },
    { name: 'Meteor Kick', description: "Drop kick an enemy from afar and land beside it. Reduce its AGI to 0 for 3 turns, for -2 HP", cost: 2, hpCost: 2, target: 'enemy', range: 5, leap: true, level: 2, effectKey: 'meteorKick' },
  ],
  cannibal: [
    { name: 'Gnaw', description: 'Deal STR based damage to heal self', cost: 3, target: 'enemy', range: 1, level: 2, effectKey: 'gnaw' },
    { name: 'Infect', description: 'Poison enemy for 4 turns', cost: 4, target: 'enemy', range: 6, level: 3, effectKey: 'infect' },
  ],
  shaman: [
    { name: 'Vodoo', description: 'For 5 turns, share damage you take evenly with every target under Vodoo, and when one of them takes damage the others take 40% of it', cost: 3, target: 'enemy', range: 5, level: 1, effectKey: 'vodoo' },
    { name: 'Spirit Form', description: 'Turn into the hero who died last, with their stats and skills at your level, for 3 turns. You keep Vodoo, your MP, your percentage of HP and your place in the turn order, lose MP before HP, and can move and act again right away', cost: 4, target: 'self', range: 0, level: 2, effectKey: 'spiritForm' },
  ],
  oracle: [
    { name: 'Foresight', description: 'Gain INT, DEX and MP based on INT for ally (3 turns) and self (2 turns)', cost: 4, target: 'ally', range: 6, level: 1, effectKey: 'foresight' },
    { name: 'Overheal', description: 'Heal ally (3 turns) and self (2 turns)', cost: 7, target: 'ally', range: 6, level: 2, effectKey: 'overheal' },
  ],
  amazon: [
    { name: 'Skewer', description: 'Deal STR+DEX-based damage, and permanently lower AGI by half of it', cost: 3, target: 'enemy', range: 3, level: 2, effectKey: 'skewer' },
    { name: 'Rapid', description: 'Your attacks and your skills on enemies strike twice for 1 turn', cost: 4, target: 'self', range: 0, level: 3, effectKey: 'rapid' },
  ],
  gladiator: [
    { name: 'Charge', description: 'Until the end of your next turn, add half your VIT to your STR but lose 70% of your VIT', cost: 4, target: 'self', range: 0, level: 2, effectKey: 'charge' },
    { name: 'Endure', description: 'For 3 turns, if you fall you get up again on your next turn with 1 HP', cost: 7, target: 'self', range: 0, level: 3, effectKey: 'endure' },
  ],
  druid: [
    { name: 'Link', description: 'For 4 turns, split the damage an ally takes: 70% to them, 30% to you. Every linked ally gives you +1 STR', cost: 4, target: 'ally', notSelf: true, range: 4, level: 1, effectKey: 'link' },
    { name: 'Bear Form', description: 'For 3 turns, turn into a bear: linked allies give you +2 STR instead of +1, and you regain 2 HP each turn, plus 2 for every linked ally. They regain half as much', cost: 6, target: 'self', range: 0, level: 2, effectKey: 'bearForm' },
  ],
  demon: [
    { name: 'Possess', description: 'Take control of an ally, who moves and acts right away', cost: 5, target: 'ally', notSelf: true, range: 4, level: 1, effectKey: 'possess' },
    { name: 'Hell Fire', description: 'Only for an ally under Possess, with your MP: deal damage based on your INT, and burn for 2 turns based on your LUK', cost: 6, target: 'enemy', possessed: true, range: 1, level: 2, effectKey: 'hellFire' },
  ],
  fallen: [
    { name: 'Unholy Light', description: 'Deal INT+LUK-based damage to both HP and MP', cost: 5, target: 'enemy', range: 5, level: 1, effectKey: 'unholyLight' },
    { name: 'Repent', description: 'Give up all your HP and MP to damage every enemy within 4 tiles, based on what you had left', cost: 0, allIn: true, target: 'self', range: 0, radius: 4, affects: 'enemy', level: 2, effectKey: 'repent' },
  ],
  treant: [
    { name: 'Entangle', description: 'Every enemy within 4 tiles loses 2 AGI for 3 turns, but you lose your next turn', cost: 2, target: 'self', range: 0, radius: 4, affects: 'enemy', level: 1, effectKey: 'entangle' },
    { name: 'Crushing Bough', description: 'Deal STR+VIT+DEX-based damage to one enemy. Never misses', cost: 4, target: 'enemy', range: 1, level: 2, effectKey: 'crushingBough' },
  ],
};

const titles = new Map(Object.values(CLASS_SKILLS).flat().map((s) => [s.effectKey, s.name]));

/** The name to show for an effect: its skill's, or for a gem the effect key in words. */
export function getSkillEffectDisplayTitle(effectKey) {
  return titles.get(effectKey)
    ?? effectKey.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()).trim();
}
