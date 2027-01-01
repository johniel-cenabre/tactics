// The story, told in a scene before and after every stage. Pure data: story/cutscenes.js
// plays it on the stage's own map, with the figures and portraits of the heroes.
//
// A scene:
//   at      tile the camera rests on when the curtain rises; `from` starts it elsewhere
//   cast    who already stands where: [x, y, whom or what they face]
//   squad   tiles for the player's units that lived through the battle
//   light   time of day (data/daylight.js), if the words depend on it
//   beats   what happens, in order; each waits for the one before
//
// Beats:
//   say, text       a line with the speaker's portrait, until the player goes on
//   tell            the same without a speaker
//   look            move the camera to somebody or to a tile
//   enter, at, to   come onto the map and walk there
//   walk, to        walk to a tile
//   face, to        turn to somebody or to a tile
//   cast, skill     work one of their own skills; nobody gains or loses anything by it
//   fade            leave this world
//   sound, shake, wait
//   all             several beats at once
// Who is not placed by the scene is the stage's own unit of that class, side and tag.

import { CLASSES } from './classes.js';

/** @type {Record<string, { name: string, class: string, player: 1|2, level?: number, tag?: string }>} */
export const CAST = {
  bram: { name: 'Bram', class: 'knight', player: 1 },
  wren: { name: 'Wren', class: 'ranger', player: 1 },
  ysolde: { name: 'Ysolde', class: 'oracle', player: 1, level: 2, tag: 'envoy' },
  tavin: { name: 'Tavin', class: 'shaman', player: 1, level: 2, tag: 'seer' },
  sable: { name: 'Sable', class: 'amazon', player: 2, tag: 'boss' },
  nettle: { name: 'Nettle', class: 'witch', player: 2 },
  gorrath: { name: 'Gorrath', class: 'berserker', player: 2, level: 3, tag: 'boss' },
  hakon: { name: 'Hakon', class: 'barbarian', player: 2, level: 3, tag: 'boss' },
  malrec: { name: 'Malrec', class: 'necromancer', player: 2, level: 3, tag: 'boss' },
  soldier: { name: 'Soldier', class: 'lancer', player: 2 },
  brute: { name: 'Soldier', class: 'werewolf', player: 2 },
};

/** What the goals call somebody of the story, such as "Gorrath the Berserker"; anyone else goes by their class. */
export function storyName({ class: classKey, tag, player, trueForm }) {
  const own = trueForm?.class ?? classKey;
  const part = tag && Object.values(CAST).find((c) => c.tag === tag && c.class === own && c.player === player);
  return part ? `${part.name} the ${CLASSES[own].name}` : CLASSES[own].name;
}

export const CUTSCENES = {
  'river-walk': {
    before: {
      from: [12, 11], at: [13, 4],
      cast: { bram: [14, 4, [10, 4]] },
      beats: [
        { tell: 'The old king died three hundred years ago. Nobody remembers his name.' },
        { tell: 'There has been no king since. When raiders come, every town looks for a captain of its own. River Walk found you.' },
        { enter: 'wren', at: [7, 4], to: [12, 4] },
        { say: 'wren', text: 'Fourteen tents on the west bank. And a cook. Bandits don’t bring a cook.' },
        { say: 'bram', text: 'Then they mean to stay. Who leads them?' },
        { look: [6, 14] },
        { say: 'sable', text: 'Hold that crossing until sundown, and every one of you gets paid. In gold this time.' },
        { look: [13, 4] },
        { say: 'wren', text: 'Somebody is paying them. Have you ever heard of a bandit on wages?' },
        { face: 'bram', to: [16, 15] },
        { say: 'bram', text: 'We’ll ask who it is once the crossing is ours. Pick your squad, Captain. Put them on those stones and don’t let go.' },
      ],
    },
    after: {
      at: [11, 4],
      cast: { sable: [9, 4, 'bram'], bram: [11, 4, 'sable'], wren: [11, 3, 'sable'] },
      squad: [[13, 4], [14, 4], [14, 5], [14, 3]],
      beats: [
        { say: 'bram', text: 'That’s the last of them running. Good work, Captain.' },
        { say: 'wren', text: 'She had this in her purse. A gold coin, with a king’s face on it, and the name…' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'Somebody has filed the name off.' },
        { say: 'sable', text: 'They’re all like that. A whole chest of them. Ask in the marsh, if you’re tired of living.' },
        { walk: 'sable', to: [5, 4] },
        { tell: 'That night the town slept. Its captain did not.' },
      ],
    },
  },

  'marsh-land': {
    before: {
      from: [11, 8], at: [19, 6],
      cast: { bram: [18, 6, 'wren'], wren: [20, 6, 'bram'] },
      beats: [
        { say: 'bram', text: 'I hate this place already. It took my boot.' },
        { say: 'wren', text: 'Knights sink here. So I hired some marsh folk. Witches, ghouls, a demon, a gentleman who eats people. They know where the ground holds.' },
        { say: 'bram', text: 'And why would they help us?' },
        { say: 'wren', text: 'Because someone has been digging up their dead.' },
        { look: 'nettle' },
        { say: 'nettle', text: 'Careful with that one, his arm is loose. The king wants them in rows by the new moon.' },
        { look: [19, 6] },
        { face: 'wren', to: 'nettle' },
        { say: 'wren', text: 'Sound carries over water. Did she say the king?' },
        { face: 'bram', to: 'nettle' },
        { say: 'bram', text: 'There is no king. Get into that camp, Captain, and let’s hear her say it again.' },
      ],
    },
    after: {
      at: [3, 6],
      cast: { nettle: [2, 6, 'bram'], bram: [4, 6, 'nettle'], wren: [4, 5, 'nettle'] },
      squad: [[6, 6], [7, 6], [3, 7]],
      beats: [
        { say: 'nettle', text: 'Stop, stop! I only dig. I never asked what he does with them.' },
        { say: 'bram', text: 'What who does with them?' },
        { say: 'nettle', text: 'The king. The old one. He walks, he talks, he pays on time. But you mustn’t ask him his name.' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'Three hundred years dead, and he still does the payroll.' },
        { say: 'nettle', text: 'His man Gorrath is burning the woods to the east. Once the people leave, nobody counts the graves.' },
      ],
    },
  },

  'ashen-woods': {
    before: {
      from: [10, 7], at: [12, 12],
      cast: { bram: [11, 12, 'wren'], wren: [13, 12, 'bram'] },
      beats: [
        { say: 'wren', text: 'There was a village here. I used to buy apples in it.' },
        { say: 'bram', text: 'Any tracks?' },
        { say: 'wren', text: 'Hundreds, all leading out. He let them go, and burned the houses behind them.' },
        { look: 'gorrath' },
        { say: 'gorrath', text: 'Captain! I can smell your boot polish from here! Come up, and I’ll give you a grave with a view!' },
        { look: [12, 12] },
        { say: 'bram', text: 'Loud, isn’t he?' },
        { say: 'wren', text: 'There are others in those trees. He wants us to look at him and not at them.' },
        { face: 'bram', to: [10, 1] },
        { say: 'bram', text: 'Then look at them, Captain. But it’s his head that ends this.' },
      ],
    },
    after: {
      at: [9, 2],
      cast: { gorrath: [10, 1, 'bram'], bram: [8, 1, 'gorrath'], wren: [8, 2, 'gorrath'] },
      squad: [[6, 1], [5, 1], [6, 0], [6, 3], [5, 3]],
      beats: [
        { say: 'gorrath', text: 'Ha. I told him somebody would come. He said nobody remembered how.' },
        { say: 'bram', text: 'Where is he?' },
        { say: 'gorrath', text: 'Behind an army. A fresh one. Never tired, never hungry. It’s walking to the river bridges while you stand here.' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'If they cross, there’s nothing behind us but farms.' },
        { tell: 'Gorrath laughed for a while. Then he stopped.' },
        { fade: 'gorrath' },
      ],
    },
  },

  'broken-bridge': {
    before: {
      from: [9, 2], at: [9, 8],
      cast: { bram: [8, 7, [10, 7]] },
      beats: [
        { tell: 'They came in the morning, in step, without a drum.' },
        { enter: 'wren', at: [14, 7], to: [10, 7] },
        { say: 'wren', text: 'I counted them twice. Not one of them blinked.' },
        { say: 'bram', text: 'Do they bleed?' },
        { say: 'wren', text: 'Not much.' },
        { say: 'bram', text: 'How long do the farms need to get everybody out?' },
        { say: 'wren', text: 'Until evening.' },
        { all: [{ face: 'bram', to: [8, 2] }, { face: 'wren', to: [10, 2] }] },
        { say: 'bram', text: 'Then evening it is. We don’t have to beat them, Captain. We only have to be here when the sun goes down.' },
      ],
    },
    after: {
      at: [10, 7], light: 'sunset',
      cast: { bram: [9, 7, 'soldier'], wren: [8, 8, 'soldier'], soldier: [11, 7, 'bram'], brute: [12, 6, 'bram'] },
      squad: [[7, 7], [6, 8], [6, 6], [5, 7]],
      beats: [
        { tell: 'At sundown they stopped, all at the same moment.' },
        { all: [{ fade: 'soldier' }, { fade: 'brute' }] },
        { say: 'wren', text: 'They just… lay down.' },
        { say: 'bram', text: 'Somebody called them back. Or ran out of whatever he fills them with.' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'So now we chase them?' },
        { face: 'bram', to: 'wren' },
        { say: 'bram', text: 'Now we chase them.' },
      ],
    },
  },

  'the-long-march': {
    before: {
      from: [12, 9], at: [12, 13],
      cast: { bram: [11, 13, 'wren'], wren: [13, 13, 'bram'] },
      beats: [
        { say: 'wren', text: 'Nine days across the lowlands, and it rained for eight of them.' },
        { say: 'bram', text: 'I liked the ninth.' },
        { look: [12, 2] },
        { say: 'wren', text: 'That’s their camp, past the second stream. Living soldiers this time. I saw them eating.' },
        { look: [12, 13] },
        { say: 'bram', text: 'Living men, working for him?' },
        { say: 'wren', text: 'They wear a duke’s colors. Some of our lords have already picked a side.' },
        { say: 'bram', text: 'Then we take the camp, Captain, and read their letters.' },
      ],
    },
    after: {
      at: [11, 1],
      cast: { bram: [10, 1, 'wren'], wren: [12, 1, 'bram'] },
      squad: [[8, 1], [9, 3], [11, 3], [13, 3]],
      beats: [
        { say: 'wren', text: 'Letters, as ordered. Forty lords, forty seals. He offers every one of them the same thing.' },
        { say: 'bram', text: 'Gold?' },
        { say: 'wren', text: 'Not dying.' },
        { say: 'bram', text: 'Hm. That’s hard to outbid.' },
        { say: 'wren', text: 'The free cities haven’t answered him yet. They’d listen to an envoy, if we could get one through.' },
      ],
    },
  },

  'envoys-road': {
    before: {
      from: [11, 7], at: [11, 12],
      cast: { bram: [9, 12, 'ysolde'], wren: [13, 12, 'ysolde'] },
      beats: [
        { face: 'ysolde', to: 'bram' },
        { say: 'ysolde', text: 'I have argued with four kings and a bishop. I can manage a road.' },
        { say: 'bram', text: 'It isn’t the road, my lady. It’s the people behind the trees.' },
        { say: 'wren', text: 'Three with knives, one with a bow, and an old man talking to a tree.' },
        { look: [10, 4] },
        { say: 'wren', text: 'The tree is talking back.' },
        { look: [11, 12] },
        { face: 'ysolde', to: 'wren' },
        { say: 'ysolde', text: 'So I’m worth killing. How encouraging.' },
        { face: 'ysolde', to: [11, 1] },
        { look: [11, 1] },
        { say: 'ysolde', text: 'The cities are waiting at the top. I mean to walk in on my own feet.' },
        { look: [11, 12] },
        { say: 'bram', text: 'Then stay close to us, and never in front. Captain, if she falls, so does everything else.' },
      ],
    },
    after: {
      at: [11, 1],
      cast: { ysolde: [11, 1, 'bram'], bram: [9, 1, 'ysolde'], wren: [10, 2, 'ysolde'] },
      squad: [[13, 1], [13, 2], [12, 3]],
      beats: [
        { say: 'ysolde', text: 'Three cities. Nine thousand spears. I asked for ten, but one of the mayors has a cold.' },
        { say: 'bram', text: 'How did you do it?' },
        { say: 'ysolde', text: 'I asked each of them for the old king’s name. Nobody could tell me. I think that scared them more than his army did.' },
        { say: 'wren', text: 'Why would a king hide his own name?' },
        { face: 'ysolde', to: 'wren' },
        { say: 'ysolde', text: 'Find out. Quickly, please. I have promised people results.' },
      ],
    },
  },

  'warlords-gate': {
    before: {
      from: [12, 6], at: [11, 12],
      cast: { bram: [10, 12, [12, 2]], wren: [12, 12, 'bram'] },
      beats: [
        { say: 'bram', text: 'Hakon’s Gate. I stormed it once, when I was young and there were more of us.' },
        { say: 'wren', text: 'Did you win?' },
        { face: 'bram', to: 'wren' },
        { say: 'bram', text: 'I’m here, aren’t I?' },
        { look: 'hakon' },
        { say: 'hakon', text: 'Go home, old man! The king has given me a thousand years. I won’t waste the first of them on you!' },
        { look: [11, 12] },
        { say: 'wren', text: 'So he took the offer.' },
        { say: 'bram', text: 'Then let’s see what it’s worth. Bring Hakon down, Captain, and hold the ground before his gate, or the rest will shut it on us.' },
      ],
    },
    after: {
      at: [12, 7],
      cast: { hakon: [12, 5, 'bram'], bram: [12, 7, 'hakon'], wren: [11, 7, 'hakon'] },
      squad: [[10, 8], [11, 9], [12, 9], [13, 9], [14, 8], [9, 7], [9, 9]],
      beats: [
        { say: 'hakon', text: 'A thousand years… He said a thousand years.' },
        { say: 'bram', text: 'He gave you three weeks.' },
        { say: 'hakon', text: 'The keep in the lake. He made us drown it, and wouldn’t say why. I think he’s afraid of it.' },
        { fade: 'hakon' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'What is a dead man afraid of?' },
      ],
    },
  },

  'sunken-keep': {
    before: {
      from: [11, 8], at: [11, 14],
      cast: { bram: [10, 14, 'wren'], wren: [12, 14, 'bram'] },
      beats: [
        { say: 'wren', text: 'I asked the fishermen. This was a chapel once. Every king had his name carved into the floor.' },
        { say: 'bram', text: 'What for?' },
        { say: 'wren', text: 'So they’d know whom to call when it was time to bury him.' },
        { say: 'bram', text: 'And if nobody can call you…' },
        { say: 'wren', text: 'Then nobody can bury you.' },
        { look: [11, 1] },
        { say: 'bram', text: 'He filed it off every coin. He drowned the only floor that still has it. And he left something with wings to watch it.' },
        { look: [11, 14] },
        { all: [{ face: 'bram', to: [10, 1] }, { face: 'wren', to: [12, 1] }] },
        { say: 'wren', text: 'It’s up there on the far side, Captain. Get somebody onto that stone.' },
      ],
    },
    after: {
      at: [11, 1],
      cast: { wren: [11, 0, [11, 4]], bram: [9, 0, 'wren'] },
      squad: [[13, 0], [14, 0], [7, 0], [6, 0]],
      beats: [
        { say: 'wren', text: 'Here, under the weed. It’s worn down, but I can read it.' },
        { say: 'bram', text: 'Well?' },
        { say: 'wren', text: 'Malrec.' },
        { all: [{ shake: 0.16 }, { sound: 'gust' }, { sound: 'heavyHit' }, { wait: 900 }] },
        { say: 'bram', text: 'Did you feel that?' },
        { say: 'wren', text: 'I think he heard me.' },
      ],
    },
  },

  'final-vigil': {
    before: {
      from: [10, 7], at: [10, 12],
      cast: { bram: [9, 12, 'tavin'], wren: [11, 12, 'tavin'] },
      beats: [
        { face: 'tavin', to: 'bram' },
        { say: 'tavin', text: 'Saying it once only woke him. It has to be said three hundred times. Once for every year he has dodged it.' },
        { say: 'wren', text: 'And if you stop?' },
        { face: 'tavin', to: 'wren' },
        { say: 'tavin', text: 'Then I start again, with fewer friends.' },
        { look: [10, 6] },
        { say: 'bram', text: 'He’s sending everything he has left, and something he must have borrowed. How long do you need?' },
        { look: [10, 12] },
        { face: 'tavin', to: 'bram' },
        { say: 'tavin', text: 'Until dawn.' },
        { face: 'bram', to: [9, 6] },
        { say: 'bram', text: 'Nobody touches him before the sun is up, Captain.' },
        { face: 'tavin', to: [10, 16] },
        { cast: 'tavin', skill: 'Spirit Form' },
        { say: 'tavin', text: 'Malrec. That’s one.' },
      ],
    },
    after: {
      at: [10, 12], light: 'sunset',
      cast: { tavin: [10, 12, [10, 16]], bram: [9, 12, 'tavin'], wren: [11, 12, 'tavin'] },
      squad: [[7, 12], [13, 12], [9, 10], [11, 10]],
      beats: [
        { cast: 'tavin', skill: 'Spirit Form' },
        { say: 'tavin', text: 'Malrec. Three hundred.' },
        { say: 'wren', text: 'Is that it? Is he dead?' },
        { face: 'tavin', to: 'wren' },
        { say: 'tavin', text: 'No. But now he can be.' },
        { say: 'bram', text: 'That’ll do.' },
      ],
    },
  },

  'iron-throne': {
    before: {
      from: [13, 9], at: [14, 15],
      cast: { bram: [13, 15, 'ysolde'], wren: [13, 14, 'ysolde'], ysolde: [15, 15, 'bram'], tavin: [15, 14, 'wren'] },
      beats: [
        { say: 'ysolde', text: 'The cities hold the walls. Nobody else is coming out of that gate. I’m afraid nobody else is going in, either.' },
        { all: [{ face: 'bram', to: [13, 3] }, { face: 'wren', to: [13, 3] }, { face: 'ysolde', to: [13, 3] }, { face: 'tavin', to: [13, 3] }] },
        { look: 'malrec' },
        { say: 'malrec', text: 'I kept the roads safe. I kept the borders. In return I asked for one thing. Forget me.' },
        { look: [14, 15] },
        { say: 'wren', text: 'We did. Look what you did with it.' },
        { look: 'malrec' },
        { cast: 'malrec', skill: 'Reanimate' },
        { say: 'malrec', text: 'Then kneel with the others.' },
        { look: [14, 15] },
        { face: 'bram', to: [14, 17] },
        { say: 'bram', text: 'One last squad, Captain. Bring everyone you trust.' },
      ],
    },
    after: {
      at: [13, 7],
      cast: { malrec: [13, 5, 'bram'], bram: [13, 7, 'malrec'], wren: [14, 7, 'malrec'], tavin: [12, 8, 'malrec'], ysolde: [14, 8, 'malrec'] },
      squad: [[10, 5], [16, 5], [10, 6], [17, 6], [10, 8], [15, 8], [10, 7], [16, 7]],
      beats: [
        { say: 'malrec', text: 'Wait. If I go… who will know that I was here?' },
        { say: 'bram', text: 'We will, Malrec. It’s carved in the floor. We’ll even keep it dry.' },
        { say: 'malrec', text: 'Malrec. Yes. That was it.' },
        { all: [{ cast: 'malrec', skill: 'Reanimate' }, { sound: 'heal' }] },
        { fade: 'malrec' },
        { tell: 'So he went the way kings are meant to go: called by name, and buried.' },
        { face: 'wren', to: 'ysolde' },
        { say: 'wren', text: 'No king, then. What happens now?' },
        { face: 'ysolde', to: 'wren' },
        { say: 'ysolde', text: 'Forty lords will each suggest themselves by Tuesday.' },
        { face: 'bram', to: 'wren' },
        { say: 'bram', text: 'And us?' },
        { face: 'wren', to: 'bram' },
        { say: 'wren', text: 'Home. River Walk still owes us fourteen tents. And a cook.' },
        { title: 'The End' },
      ],
    },
  },
};
