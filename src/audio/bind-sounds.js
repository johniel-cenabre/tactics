// Which game event makes which sound. Listens only; the sim knows nothing of audio.

import { attackLook, skillLook } from '../data/battle-fx.js';

const TEXT_SOUNDS = { miss: 'miss', heal: 'heal', buff: 'buff', debuff: 'debuff', poison: 'poison', vodoo: 'debuff' };

export function bindSounds(bus, state, sounds) {
  let attacker = null;
  bus.on('footstep', () => sounds.play('step'));
  bus.on('unitAttack', ({ attacker: unit }) => {
    attacker = unit;
    sounds.play((unit.range ?? 1) > 2 ? 'shot' : 'swing');
  });
  bus.on('unitSkill', ({ unit, skill }) => { attacker = unit; sounds.play(skillLook(skill).stage === 'spell' ? 'charge' : 'spell'); });
  bus.on('spellReleased', () => sounds.play('spell'));
  bus.on('blowReleased', () => sounds.play('swing'));
  bus.on('shotReleased', () => sounds.play('shot'));
  bus.on('floatingText', ({ kind }) => {
    if (kind === 'damage') sounds.play((attackLook(attacker?.class)?.weight ?? 1) > 1.15 ? 'heavyHit' : 'hit');
    else sounds.play(TEXT_SOUNDS[kind]);
  });
  bus.on('powerupCollected', () => sounds.play('pickup'));
  bus.on('unitDied', () => sounds.play('death'));
  bus.on('levelUp', () => sounds.play('levelUp'));
  bus.on('gameOver', ({ winner, outcome }) => {
    const lost = outcome === 'lose' || (state.gameMode === 'pvcpu' && winner === 2)
      || (state.gameMode === 'online' && winner !== state.localPlayerNumber);
    sounds.play(lost ? 'defeat' : 'victory');
  });
}
