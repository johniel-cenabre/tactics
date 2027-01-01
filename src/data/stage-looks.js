// What makes a story stage look like the place it is named after. Looks only: what can be
// walked on is up to the map, and every rule below reads it from there. The art comes from
// scripts/sprites/build-stages.mjs (see data/stage-sprites.js).
//
// A look:
//   ground    how walkable land is laid:
//     path      material of the map's own paths
//     banks     material of the land along the water
//     road      a road from the lower base to the upper one: { material, wide, lamps }
//     lay       [material, x0, y0, x1, y1] areas
//     decks     land between two stretches of water is a plank bridge
//     stain     [color, share]: dark or wet patches
//     flowers   false where nothing blooms
//   tree, rock, water   what stands on such a tile:
//     main, low   kinds and their odds: something big, or only undergrowth
//     share       how often it is something big
//     extra       odds of some undergrowth beside it
//   landmarks [kind, x, y, { dx, dz, scale, up, piece, open }] in place of what else the tile would
//             hold; `open` ones stand at the edge of a tile that can be walked on
//   walls     rocks side by side are masonry instead, low enough to see who is behind: { height, tower, crenels, ragged, mass, flag,
//             flags: how many of the towers fly one }
//   gate      [x0, x1, y]: the open wings of a gate between two walls
//   bridge    'whole' gives the plaza in the middle parapets over the water, 'broken' leaves
//             the stumps of a stone bridge beside it
//   light     sky, haze, land and units by day; `times` replaces the later ones too
//   life      what drifts about: [kind, how many, colors] (see render/ambient-life.js)
//   sparkle   how much the water glitters, 1 by default

/** Every kind of scenery: usual size, how much that varies, and how far it bends in the wind. */
export const KINDS = {
  blossom: [0.54, 0.12, 1], green: [0.52, 0.13, 1], oak: [0.52, 0.13, 1], orange: [0.53, 0.13, 1], red: [0.53, 0.13, 1], yellow: [0.53, 0.13, 1],
  mossy: [0.52, 0.13, 0.8], willow: [0.52, 0.13, 1], pine: [0.52, 0.13, 1],
  twisted: [0.56, 0.12, 0.25], charred: [0.5, 0.1, 0.12], bare: [0.5, 0.1, 0.4], drowned: [0.54, 0.12, 0.2], spar: [0.56, 0.14, 0.08],
  bush: [0.66, 0.2, 0.6], reeds: [0.66, 0.2, 0.9], sedge: [0.64, 0.2, 0.9], fern: [0.6, 0.14, 0.5], mushroom: [0.7, 0.1, 0],
  boulder: [0.5, 0.12, 0], rock: [0.62, 0.16, 0], stump: [0.62, 0.12, 0], logs: [0.66, 0.12, 0], planks: [0.66, 0.1, 0], bones: [0.56, 0.1, 0],
  pads: [0.72, 0.2, 0], crate: [0.62, 0.08, 0], fence: [0.56, 0, 0], milestone: [0.6, 0, 0], slab: [0.72, 0, 0], wolf: [0.66, 0, 0],
  monolith: [0.6, 0.08, 0], stub: [0.6, 0.06, 0], column: [0.58, 0.08, 0], throne: [0.9, 0, 0], tent: [0.78, 0.08, 0.06],
  standard: [0.66, 0, 0.12], stakes: [0.62, 0.08, 0], lamp: [0.56, 0, 0], candles: [0.6, 0, 0], fire: [0.62, 0, 0], brazier: [0.66, 0, 0],
};

/** What gives off light: color, reach in world units, and how high it burns. */
export const GLOWS = {
  lamp: [0xffc46a, 1.5, 1.05], candles: [0xffc98a, 1.1, 0.72], fire: [0xff8a34, 1.6, 0.26], brazier: [0xff7a2c, 1.5, 0.62],
};

export const STAGE_LOOKS = {
  'river-walk': {
    ground: { banks: 'dirt' },
    tree: { main: { blossom: 5, green: 6 }, low: { bush: 4, reeds: 1 }, share: 0.74, extra: 0.35 },
    rock: { main: { boulder: 1 }, low: { rock: 3, bush: 1 }, share: 0.45, extra: 0.6 },
    water: { main: { pads: 1 }, share: 0.16 },
    landmarks: [['lamp', 8, 2, { dx: -0.4 }], ['lamp', 15, 8, { dx: 0.4, open: true }], ['lamp', 8, 9, { dx: -0.4, open: true }], ['lamp', 15, 1, { dx: 0.4, open: true }],
      ['fence', 13, 10], ['fence', 9, 13], ['fence', 13, 8]],
    bridge: 'whole',
    light: { sky: [0x4f9fdc, 0x93cbf0, 0xc9e6f6, 0xeef6ee], haze: 0xcfe6ee, land: [1.04, 1.03, 0.98], units: [1.02, 1.01, 0.99] },
    life: [['petal', 30, [0xffc2cf, 0xffe3e6, 0xff9fb4]], ['butterfly', 8, [0xffffff, 0xffd84f, 0x8fc4ff]], ['bird', 5, [0x0a1028]]],
    sparkle: 1.5,
  },

  'marsh-land': {
    ground: { path: 'dirt', stain: [[18, 24, 12, 0.34], 0.3] },
    tree: { main: { twisted: 7, mossy: 2 }, low: { reeds: 3, fern: 3, mushroom: 1, stump: 1 }, share: 0.7, extra: 0.6 },
    rock: { main: { boulder: 3, stump: 1, bones: 1 }, low: { rock: 2, reeds: 2, mushroom: 1, bones: 1 }, share: 0.5, extra: 0.7 },
    water: { main: { pads: 5, reeds: 4 }, share: 0.52 },
    light: { sky: [0x4c5f52, 0x7f9078, 0xa9b38e, 0xc6caa0], haze: 0x9aa682, land: [0.94, 0.98, 0.84], units: [0.97, 1, 0.93] },
    life: [['mist', 18, [0xc9d6b4]], ['firefly', 22, [0xd8ff6a, 0xa8ff7a]], ['leaf', 6, [0x8a8a3c, 0x6e7a34]]],
    sparkle: 0.35,
  },

  'ashen-woods': {
    ground: { path: 'dirt', stain: [[10, 7, 9, 0.5], 0.42], flowers: false },
    tree: { main: { charred: 5, spar: 5, stump: 2 }, low: { logs: 3, stump: 2, rock: 2, fire: 2 }, share: 0.78, extra: 0.3 },
    rock: { main: { boulder: 1 }, low: { rock: 3, logs: 1, fire: 1 }, share: 0.5, extra: 0.5 },
    light: { sky: [0x4a4048, 0x7d6460, 0xb8805c, 0xe0a268], haze: 0xa07a60, land: [1.06, 0.97, 0.91], units: [1.04, 0.98, 0.94] },
    life: [['ash', 46, [0xd8d0cc, 0x9a9090, 0x6a6064]], ['ember', 26, [0xff9a3c, 0xffc860, 0xff6a2a]]],
  },

  'broken-bridge': {
    ground: { decks: true, lay: [['paving', 8, 0, 10, 3], ['paving', 8, 8, 10, 14]] },
    tree: { main: { oak: 4, pine: 5 }, low: { bush: 1 }, share: 0.72, extra: 0.3 },
    rock: { main: { boulder: 1 }, low: { rock: 3, planks: 2, crate: 1 }, share: 0.45, extra: 0.6 },
    bridge: 'broken',
    light: { sky: [0x6f8294, 0x9fb0bb, 0xc6cfd2, 0xdde0dc], haze: 0xbac4c8, land: [0.97, 0.98, 1], units: [0.99, 1, 1.01] },
    life: [['leaf', 18, [0xb4b44c, 0xd8b23c, 0x8c9a3c]], ['mist', 4, [0xdfe8ee]], ['bird', 5, [0x0a1028]]],
    sparkle: 1.3,
  },

  'the-long-march': {
    ground: { road: { material: 'dirt', wide: true }, stain: [[40, 30, 24, 0.3], 0.3], flowers: false },
    tree: { main: { bare: 5, twisted: 2, pine: 2 }, low: { sedge: 3, stump: 1 }, share: 0.74, extra: 0.45 },
    rock: { main: { boulder: 1 }, low: { rock: 3, crate: 1, sedge: 1 }, share: 0.45, extra: 0.6 },
    water: { main: { sedge: 1 }, share: 0.14 },
    landmarks: [['tent', 7, 2, { piece: 1 }], ['tent', 10, 2], ['tent', 14, 2], ['tent', 7, 3, { dx: -0.1 }], ['tent', 13, 4, { piece: 1 }], ['tent', 16, 4],
      ['fire', 6, 3], ['fire', 15, 6], ['standard', 19, 4], ['standard', 10, 7], ['column', 16, 11], ['column', 14, 11], ['column', 15, 13], ['column', 8, 13], ['crate', 2, 4], ['tent', 3, 4]],
    light: { sky: [0x5c656e, 0x828b90, 0xa3a9a8, 0xbbbcb4], haze: 0x9ba19e, land: [0.92, 0.93, 0.95], units: [0.96, 0.97, 0.99] },
    life: [['rain', 90, [0xc8d6e4]], ['mist', 5, [0xc2c8c8]]],
    sparkle: 0.5,
  },

  'envoys-road': {
    ground: { road: { material: 'paving', wide: true, lamps: 'lamp', every: 2 } },
    tree: { main: { orange: 5, yellow: 4, red: 4 }, low: { bush: 1 }, share: 0.8, extra: 0.3 },
    rock: { main: { boulder: 2, milestone: 1 }, low: { rock: 3, bush: 1 }, share: 0.5, extra: 0.5 },
    light: { sky: [0x6c9cc4, 0xb5cdd4, 0xecd8b0, 0xf8e4bc], haze: 0xe6d6b4, land: [1.04, 0.98, 0.9], units: [1.02, 1, 0.96] },
    life: [['leaf', 42, [0xe8a02c, 0xe0702a, 0xc8401e, 0xf0c848]], ['bird', 5, [0x0a1028]]],
  },

  'warlords-gate': {
    ground: { path: 'dirt', lay: [['dirt', 7, 4, 17, 8], ['dirt', 11, 9, 13, 14]], stain: [[52, 26, 16, 0.26], 0.3], flowers: false },
    tree: { main: { pine: 3, bare: 4, stakes: 4 }, low: { stakes: 2, crate: 1, bush: 2 }, share: 0.8, extra: 0.25 },
    rock: { main: { boulder: 1 }, low: { rock: 2, stakes: 1 }, share: 0.6, extra: 0.5 },
    landmarks: [['brazier', 14, 7], ['brazier', 10, 6], ['stakes', 8, 10], ['stakes', 13, 10], ['stakes', 10, 13], ['stakes', 15, 13], ['stakes', 14, 12]],
    walls: { height: 0.86, tower: 1.3, crenels: true, flag: 'standard', flags: 0.8 },
    gate: [11, 14, 6],
    light: { sky: [0x6b6470, 0xa98a7c, 0xdcae82, 0xf0cf9c], haze: 0xcfa684, land: [1.02, 0.95, 0.88], units: [1.02, 0.99, 0.95] },
    life: [['ash', 16, [0xe0c0a0, 0xb89878]], ['ember', 10, [0xff9a3c, 0xffc860]], ['bird', 5, [0x0a1028]]],
  },

  'sunken-keep': {
    ground: { path: 'paving', lay: [['paving', 8, 2, 14, 13]], stain: [[6, 34, 50, 0.4], 0.45], flowers: false },
    tree: { main: { drowned: 5, willow: 3, column: 4 }, low: { reeds: 3, fern: 2, rock: 1 }, share: 0.72, extra: 0.5 },
    rock: { main: { column: 4, boulder: 2 }, low: { rock: 2, reeds: 1 }, share: 0.7, extra: 0.7 },
    water: { main: { pads: 3, reeds: 2, column: 2 }, share: 0.34 },
    walls: { height: 0.74, ragged: 0.6 },
    light: { sky: [0x2c5a6c, 0x4f8c98, 0x86b6b4, 0xb4d2c6], haze: 0x7fb0b0, land: [0.84, 0.98, 1], units: [0.94, 1, 1.02] },
    life: [['mist', 12, [0xbfe6e2]], ['firefly', 14, [0x8affea, 0x9ad8ff]]],
    sparkle: 1.2,
  },

  'final-vigil': {
    ground: { path: 'dirt', stain: [[14, 16, 52, 0.3], 0.3] },
    tree: { main: { pine: 1 }, low: { bush: 3, rock: 1 }, share: 0.76, extra: 0.3 },
    rock: { main: { monolith: 4, stub: 3, boulder: 2 }, low: { rock: 1, stub: 1 }, share: 0.75, extra: 0.3 },
    landmarks: [['slab', 10, 13], ['fire', 9, 13], ['fire', 11, 13], ['monolith', 9, 11, { piece: 0 }], ['monolith', 11, 11, { piece: 0 }], ['monolith', 8, 12, { piece: 0 }], ['monolith', 12, 12, { piece: 0 }],
      ['candles', 8, 13], ['candles', 12, 13], ['wolf', 7, 7], ['wolf', 16, 7]],
    glows: { fire: [0x8f80ff, 1.9, 0.26] },
    // The rite lasts all night: the later it gets, the closer the dawn.
    times: {
      day: { sky: [0x0b1026, 0x1b2450, 0x38427c, 0x5b629c], haze: 0x343e70, land: [0.56, 0.62, 0.92], units: [0.8, 0.84, 1.02] },
      afternoon: { sky: [0x0d1230, 0x232a5a, 0x4a4684, 0x7a6298], haze: 0x4a4678, land: [0.6, 0.62, 0.92], units: [0.82, 0.84, 1.01] },
      sunset: { sky: [0x35477e, 0x8a7ab0, 0xe8a49a, 0xffd9a4], haze: 0xcfa0a4, land: [0.96, 0.84, 0.86], units: [1, 0.94, 0.95] },
    },
    life: [['firefly', 34, [0xb8a8ff, 0x8fd0ff, 0xe0c8ff]], ['mist', 6, [0x8c90d0]]],
    sparkle: 1.4,
  },

  'iron-throne': {
    ground: { path: 'paving', lay: [['paving', 8, 5, 18, 5]], stain: [[10, 4, 12, 0.5], 0.4], flowers: false },
    tree: { main: { twisted: 5, bare: 3, pine: 2 }, low: { bones: 2, rock: 2 }, share: 0.8, extra: 0.25 },
    rock: { main: { column: 3, boulder: 1 }, low: { rock: 2, bones: 2 }, share: 0.8, extra: 0.3 },
    landmarks: [['throne', 13, 3, { dz: -0.46, open: true }], ['brazier', 11, 4], ['brazier', 15, 4], ['brazier', 11, 9], ['brazier', 17, 9], ['brazier', 12, 6], ['brazier', 16, 8]],
    walls: { height: 0.92, tower: 1.35, crenels: true, mass: 0.3, flag: 'standard', flags: 0.5 },
    light: { sky: [0x1c0e1c, 0x4a1a2c, 0x8c2e34, 0xc8583c], haze: 0x6a2c38, land: [1.06, 0.92, 0.98], units: [1.03, 0.97, 0.99] },
    life: [['ember', 34, [0xff7a3c, 0xffb050, 0xff4a2a]], ['ash', 22, [0x9a8a92, 0x5e5260]], ['bird', 5, [0x0a0408]]],
    sparkle: 0.5,
  },
};
