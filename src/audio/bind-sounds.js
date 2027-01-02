// Which game event makes which sound. Listens only; the sim knows nothing of audio.

import { attackLook, skillLook } from '../data/battle-fx.js';

const TEXT_SOUNDS = { miss: 'miss', heal: 'heal', buff: 'buff', debuff: 'debuff', poison: 'poison', vodoo: 'debuff', link: 'debuff' };

export function bindSounds(bus, state, sounds) {
  let attacker = null, magic = false; // who struck last, and whether with a damaging spell
  bus.on('footstep', () => sounds.play('step'));
  bus.on('unitAttack', ({ attacker: unit }) => {
    attacker = unit;
    magic = false;
    sounds.play((unit.range ?? 1) > 2 ? 'shot' : 'swing');
  });
  bus.on('unitSkill', ({ unit, skill }) => {
    attacker = unit;
    magic = skillLook(skill).stage === 'spell';
    sounds.play(magic ? 'charge' : 'spell');
  });
  bus.on('turnChanged', () => { magic = false; });
  bus.on('spellReleased', () => sounds.play('spellCast'));
  bus.on('blowReleased', () => sounds.play('swing'));
  bus.on('shotReleased', () => sounds.play('shot'));
  bus.on('unitLeapt', () => sounds.play('heavyHit'));
  bus.on('floatingText', ({ kind }) => {
    if (kind !== 'damage') sounds.play(TEXT_SOUNDS[kind]);
    else if (magic) sounds.play('spellHit');
    else sounds.play((attackLook(attacker?.class)?.weight ?? 1) > 1.15 ? 'heavyHit' : 'hit');
  });
  bus.on('powerupCollected', () => sounds.play('pickup'));
  for (const type of ['unitDied', 'unitDowned']) bus.on(type, () => sounds.play('death'));
  bus.on('levelUp', () => sounds.play('levelUp'));
  bus.on('gameOver', ({ winner, outcome }) => {
    const lost = outcome === 'lose' || (state.gameMode === 'pvcpu' && winner === 2)
      || (state.gameMode === 'online' && winner !== state.localPlayerNumber);
    sounds.play(lost ? 'defeat' : 'victory');
  });
}
