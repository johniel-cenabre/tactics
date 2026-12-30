// Heroes that are not people, as posable models for sculpt.mjs. Each takes an animation
// and a frame and returns its shapes. Frame counts and timing are those of the library's
// animations, so the game plays them like any other hero.

import { add, ball, bone, chain, cross, dot, joint, mix, noise, render, slab, unit } from './sculpt.mjs';
import { ANIMATIONS, CANVAS, FEET } from './lpc.mjs';

const TAU = Math.PI * 2;
const flat = (color, gloss = 0.05) => ({ color, gloss });
const shaded = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

/** Turn everything around a point on the ground, as when a figure topples over. */
function topple(shapes, angle, [px, py] = [0, 0], drop = 0) {
  const c = Math.cos(angle), s = Math.sin(angle);
  const v = ([x, y, z]) => [x * c + y * s, y * c - x * s, z];
  const at = ([x, y, z]) => { const [a, b, d] = v([x - px, y - py, z]); return [a + px, b + py + drop, d]; };
  return shapes.map((t) => (t.kind === 'bone' ? { ...t, a: at(t.a), b: at(t.b) }
    : t.kind === 'slab' ? { ...t, at: at(t.at), u: v(t.u), v: v(t.v) }
      : { ...t, at: at(t.at), turn: [t.turn?.[0] ?? 0, t.turn?.[1] ?? 0, (t.turn?.[2] ?? 0) - angle] }));
}

// --- the druid's bear ---------------------------------------------------------------

const fur = (base, tip) => ({
  gloss: 0.03,
  rough: (q) => noise(q[0] * 0.85, q[1] * 0.3, q[2] * 0.85) * 0.9 - 0.45,
  paint: (q) => {
    const strand = noise(q[0] * 1.5 + 40, q[1] * 0.34, q[2] * 1.5 + 7), patch = noise(q[0] * 0.16, q[1] * 0.13, q[2] * 0.16 + 3);
    return mix(base, tip, Math.min(1, Math.max(0, (strand - 0.25) * 1.1 + (patch - 0.5) * 0.5)));
  },
});
const COAT = fur([84, 50, 27], [150, 98, 56]), SHAG = fur([66, 39, 22], [126, 80, 46]), PALE = fur([150, 108, 68], [206, 166, 116]);
const NOSE = flat([34, 26, 28], 0.8), CLAW = flat([52, 44, 42], 0.5), EYE = flat([96, 176, 70], 0.6), PUPIL = flat([16, 18, 14], 0.9), EAR = flat([128, 84, 66]);
const TEETH = flat([240, 232, 210], 0.3), MOUTH = flat([110, 34, 36], 0.4), SASH = { gloss: 0.04, paint: (q) => shaded([98, 128, 58], 0.75 + 0.45 * noise(q[0] * 0.6, q[1] * 1.6, q[2] * 0.6)) };
const LEAVES = [[104, 156, 54], [134, 182, 66], [84, 130, 46]].map((c) => flat(c, 0.12));

const BARK = { gloss: 0.06, paint: (q) => mix([74, 48, 28], [148, 104, 62], noise(q[0] * 1.2, q[1] * 0.22, q[2] * 1.2)) };
const VINE = flat([122, 168, 66], 0.12), STEEL = { gloss: 0.7, paint: (q) => (q[0] > 9.2 - q[1] * q[1] * 0.016 ? [232, 240, 240] : mix([92, 104, 110], [150, 162, 166], 0.5 + q[1] * 0.05)) };

/** The druid's own axe, from the hand's place on the haft: `up` runs to the head, `edge` is where the blade looks. */
function axe(hand, up, look) {
  const dir = unit(up), edge = unit(add(look, dir, -dot(look, dir))), at = (t) => add(hand, dir, t), head = at(31);
  const outline = (u, v) => { // broad bearded blade
    const reach = 12.4 - v * v * 0.016, neck = 3.2 + Math.max(0, u - 2) ** 1.35 * 0.37;
    return Math.max(u - reach, -u - 1, Math.abs(v) - Math.min(11.5, neck));
  };
  const winds = Array.from({ length: 9 }, (_, i) => { const a = i * 1.25; return add(add(at(4 + i * 2.6), edge, Math.cos(a) * 1.9), cross(dir, edge), Math.sin(a) * 1.9); });
  return [
    ...chain([at(-14), at(-2), at(12), at(25), at(38)], [1.9, 1.7, 1.8, 1.8, 2.1], BARK, { group: 'haft', melt: 1 }),
    ...chain(winds, winds.map(() => 0.75), VINE, { group: 'vine', melt: 0.5 }),
    slab(head, edge, dir, outline, 1.15, 17, STEEL, { group: 'blade', melt: 0.5 }),
    bone(at(27.5), at(34.5), 2.8, 2.8, STEEL, { group: 'socket', melt: 0.5 }),
  ];
}
/** A paw or foot with claws pointing along `out`. */
function paw(at, out, size, look, spread = [1, 0, 0]) {
  const claws = [-1.3, -0.45, 0.45, 1.3].flatMap((k) => {
    const root = add(add(at, spread, k * size * 0.5), out, size * 0.72), tip = add(add(root, out, size * 0.72), [0, -size * 0.34, 0]);
    return [bone(root, tip, size * 0.21, 0.22, CLAW)];
  });
  return [ball(at, size, look, { group: 'body', melt: 3 }), ...claws];
}

function bearShapes({ bob = 0, lean = 0, twist = 0, right, left, rightHip = [0, 0, 0], leftHip = [0, 0, 0], axeUp = [0.12, 1, 0.1], axeEdge = [-1, 0, 0.35], roar = 0, nod = 0 }) {
  const body = { group: 'body', melt: 5 };
  // The spine leans forward from the hips, and the shoulders turn with each blow.
  const spine = (y, z = 0) => [Math.sin(twist) * (y - 22) * 0.06, y + bob, z + Math.sin(lean) * (y - 22)];
  const shoulder = (side) => add(spine(51, 0), [Math.cos(twist) * side * 14.5, 0, Math.sin(twist) * -side * 14.5]);
  const arm = (side, hand) => {
    const s = shoulder(side), h = add(s, hand), e = joint(s, h, 13.5, 13, [side * 0.9, -0.5, -0.5]);
    return { h, shapes: [bone(s, e, 7.2, 5.6, SHAG, body), bone(e, h, 5.9, 4.9, COAT, body)] };
  };
  const leg = (side, step) => {
    const hip = [side * 8, 22 + bob, 0], foot = [side * 9.5 + step[0], 4.4 + step[1], step[2]], knee = joint(hip, foot, 11, 10.5, [side * 0.35, 0, 1]);
    return [bone(hip, knee, 8.8, 6.9, SHAG, body), bone(knee, foot, 6.6, 5, COAT, body), bone(foot, add(foot, [0, -0.6, 6.5]), 4.6, 4.1, COAT, body),
      ...[-2.6, 0, 2.6].map((x) => bone(add(foot, [x, -1.8, 9.6]), add(foot, [x * 1.1, -3.4, 12.6]), 1, 0.25, CLAW))];
  };
  const r = arm(-1, right), l = arm(1, left);
  const head = spine(66, 5 + nod * 3), face = (x, y, z) => add(head, [x, y - nod * z * 0.16, z]);
  const jaw = roar * 3.6;
  return [
    ball(spine(24), [13.6, 11.5, 11.6], SHAG, body), ball(spine(35, 1.5), [15.6, 13.5, 13.4], COAT, body), ball(spine(48, 0), [15.8, 11, 12], COAT, body),
    ball(spine(36, 6.8), [10.8, 11.5, 9.4], PALE, body), ball(spine(56, -1), [12.5, 7.5, 9.5], SHAG, body),
    ...leg(-1, rightHip), ...leg(1, leftHip), ...r.shapes, ...l.shapes,
    ...paw(r.h, [0, -0.35, 0.95], 5.4, COAT), ...paw(l.h, [0, -0.75, 0.65], 5.4, COAT),
    // A strip of the druid's green robe is still around the waist.
    ...ring(16, (a) => { const p = spine(27.5, 0.4); return [p[0] + Math.sin(a) * 15.4, p[1] + Math.cos(a * 3) * 0.5, p[2] + Math.cos(a) * 14.2]; }).map(([a, b]) => bone(a, b, 1.9, 1.9, SASH, { group: 'sash', melt: 1.5 })),
    bone(spine(27, 14.2), spine(17, 15.6), 2, 1.2, SASH, { group: 'sash', melt: 1.5 }),
    ball(head, [10, 9.2, 9], COAT, { group: 'head', melt: 3 }), ball(face(-6, -3.4, 2), [5.5, 5.6, 5.5], SHAG, { group: 'head', melt: 3 }), ball(face(6, -3.4, 2), [5.5, 5.6, 5.5], SHAG, { group: 'head', melt: 3 }),
    bone(face(0, -2.4, 6), face(0, -3 + jaw * 0.2, 13), 5.2, 3.7, PALE, { group: 'head', melt: 2.5 }),
    bone(face(0, -5.4 - jaw * 0.6, 5), face(0, -6.2 - jaw, 11.2), 3.8, 2.6, PALE, { group: roar ? 'jaw' : 'head', melt: 1.6 }),
    ...(roar ? [ball(face(0, -5.2 - jaw * 0.35, 9.5), [2.9, 1.2 + jaw * 0.45, 3.6], MOUTH, { group: 'mouth' }), ...[-2, 2].flatMap((x) => [bone(face(x, -4.6, 13.2), face(x, -7.4, 13.6), 0.8, 0.15, TEETH), bone(face(x * 0.9, -5.6 - jaw, 11.8), face(x * 0.9, -3.4 - jaw, 12.2), 0.7, 0.15, TEETH)])] : []),
    ball(face(0, -0.9 + jaw * 0.2, 16), [2.4, 1.7, 1.6], NOSE),
    ...[-1, 1].flatMap((x) => [
      ball(face(x * 8, 7.6, -1), [3.7, 3.9, 2.4], SHAG, { group: 'head', melt: 1.5 }), ball(face(x * 8, 7.3, 1), [2.1, 2.3, 1.2], EAR),
      ball(face(x * 4.3, 1.7, 8), [1.55, 1.75, 1.2], EYE), ball(face(x * 4.2, 1.6, 9), [0.75, 1.1, 0.7], PUPIL),
      bone(face(x * 2.6, 4.3, 8.2), face(x * 6.6, 4.9 - roar, 6.2), 1, 0.9, SHAG, { group: 'head', melt: 1 }), // brow
    ]),
    ...ring(15, (a) => face(Math.sin(a) * 9.4, 5.9 + Math.cos(a) * 0.9, Math.cos(a) * 8.6 + 0.4)).map(([p], i) => {
      const a = (i / 15) * TAU;
      return ball(add(p, [0, i % 2 ? 0.8 : -0.8, 0]), [3, 1.35, 0.7], LEAVES[i % 3], { turn: [0, a, (i % 2 ? 0.6 : -0.6)] });
    }),
    ...axe(add(r.h, [0, 0, 1.5]), axeUp, axeEdge),
  ];
}

/** Pieces of a closed loop: [from, to] for each of n steps. */
function ring(n, at) {
  return Array.from({ length: n }, (_, i) => [at((i / n) * TAU), at(((i + 1) / n) * TAU)]);
}

const REST = { right: [-5, -20, 9], left: [5, -23, 4] };
/** Chop: frames of a swing from over the shoulder down to the ground in front. */
const BEAR_CHOP = [
  { right: [-4, -14, 9], axeUp: [-0.1, 1, -0.15], lean: 0, twist: 0.1 },
  { right: [-3, 6, 4], axeUp: [-0.05, 0.75, -0.75], lean: -0.1, twist: 0.35 },
  { right: [1, 21, 1], left: [-9, 18, 5], axeUp: [0.05, 0.4, -1], lean: -0.2, twist: 0.45 },
  { right: [6, 10, 17], left: [-10, 6, 16], axeUp: [0.05, 0.8, 0.8], lean: 0.12, twist: 0 },
  { right: [9, -13, 19], left: [-8, -15, 18], axeUp: [0.1, -0.32, 1], lean: 0.36, twist: -0.25, nod: 0.8 },
  { right: [7, -15, 17], left: [-7, -18, 14], axeUp: [0.1, -0.45, 1], lean: 0.33, twist: -0.2, nod: 0.8 },
];
const BEAR_ROAR = [0, 0.25, 0.55, 0.85, 1, 1, 0.45];

function bear(anim, f) {
  if (anim === 'walk') {
    if (!f) return bearShapes(REST);
    const t = ((f - 1) / 8) * TAU, s = Math.sin(t), c = Math.cos(t), up = (v) => Math.max(0, v) * 4.5;
    return bearShapes({
      ...REST, bob: Math.abs(c) * 1.4 - 0.6, twist: s * 0.13, lean: 0.05,
      rightHip: [0, up(c), s * 7], leftHip: [0, up(-c), -s * 7], right: [-5, -20 + Math.abs(s), 9 - s * 3], left: [5, -22.5, 4 + s * 7], axeUp: [0.12, 1, 0.1 + s * 0.05],
    });
  }
  if (anim === 'slash') return bearShapes({ ...REST, axeEdge: [-0.55, -0.7, 0.45], ...BEAR_CHOP[f], rightHip: [0, 0, f > 2 ? -3 : 1], leftHip: [0, 0, f > 2 ? 6 : 0] });
  if (anim === 'spellcast') {
    const k = BEAR_ROAR[f];
    return bearShapes({ right: mix(REST.right, [-19, 9, 7], k), left: mix(REST.left, [19, 9, 8], k), axeUp: mix([0.12, 1, 0.1], [-0.35, 1, 0], k), roar: k, lean: -0.14 * k, bob: k * 1.2 });
  }
  const fall = [0, 0.1, 0.42, 0.95, 1.42, 1.5][f];
  const limp = Math.min(1, f / 3);
  return topple(bearShapes({ ...REST, right: mix(REST.right, [-9, -18, 12], limp), left: mix(REST.left, [9, -17, 9], limp), axeUp: mix([0.12, 1, 0.1], [0.7, 0.75, 0.5], limp), lean: 0.1 * limp, nod: limp }), fall, [10, 0], [0, 0, 0, 1, 4, 4.5][f]);
}

// --- the demon ----------------------------------------------------------------------

const hide = (dark, light) => ({
  gloss: 0.32,
  rough: (q) => (noise(q[0] * 0.7, q[1] * 0.7, q[2] * 0.7) - 0.5) * 0.35,
  paint: (q) => mix(dark, light, Math.min(1, Math.max(0, noise(q[0] * 0.35 + 9, q[1] * 0.28, q[2] * 0.35) * 1.5 - 0.25))),
});
const SKIN = hide([62, 7, 14], [118, 18, 24]), LIMB = hide([44, 6, 13], [94, 14, 21]);
const PLATE = { gloss: 0.55, paint: (q) => mix([34, 14, 22], [70, 26, 36], noise(q[0] * 0.5, q[1] * 0.9, q[2] * 0.5)) };
const HORN = { gloss: 0.45, paint: (q, s) => mix([44, 26, 30], [206, 184, 158], Math.min(1, Math.max(0, (q[1] / (s.len ?? 1)) * 0.5 + (s.tip ?? 0)))) };
const TALON = { gloss: 0.7, paint: (q, s) => mix([52, 22, 26], [232, 214, 190], Math.min(1, Math.max(0, (s.tip ?? 0) + (q[1] / (s.len ?? 1)) * 0.5))) };
const MANE = { gloss: 0.4, paint: (q) => mix([18, 12, 18], [78, 48, 66], noise(q[0] * 2.2, q[1] * 0.25, q[2] * 2.2)) };
const EMBER = { color: [255, 196, 52], gloss: 0, glow: 0.85 }, FANG = flat([244, 234, 214], 0.4), MAW = flat([70, 6, 14], 0.3);

/** Hand or foot with long curved claws. `out` is where they point, `curl` where they bend to. */
function talons(at, out, curl, size, reach, count, group) {
  const o = unit(out), across = unit(cross(o, curl));
  return [
    ball(at, [size, size * 0.8, size], LIMB, { group, melt: 2 }),
    ...Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) / Math.max(1, (count - 1) / 2)).flatMap((k) => {
      const way = unit(add(o, across, k * 0.55)), len = reach * (1 - 0.16 * Math.abs(k));
      const knuckle = add(add(at, across, k * size * 0.8), way, size * 0.5), root = add(knuckle, way, len * 0.3);
      const bend = add(add(root, way, len * 0.42), curl, len * 0.1), tip = add(add(bend, way, len * 0.36), curl, len * 0.34);
      return [
        bone(knuckle, root, size * 0.44, size * 0.4, LIMB, { group, melt: 1.4 }),
        bone(root, bend, size * 0.4, size * 0.31, TALON, { group: `${group}claw${k}`, melt: 0.6, tip: 0 }),
        bone(bend, tip, size * 0.31, 0.14, TALON, { group: `${group}claw${k}`, melt: 0.6, tip: 0.5 }),
      ];
    }),
  ];
}

const CRAWL = {
  hips: [0, 17, -12], chest: [0, 18.5, 5], head: [0, 23.5, 14.5],
  handR: [-14, 3.4, 16], handL: [14, 3.4, 16], footR: [-11.5, 2.8, -15], footL: [11.5, 2.8, -15],
};

function demonShapes(pose = {}) {
  const { hips, chest, head, handR, handL, footR, footL, tail = 0, hiss = 0, reachR = null, reachL = null, look = 0, eyes = true } = { ...CRAWL, ...pose };
  const body = { group: 'body', melt: 3.5 }, spine = (t, y = 0) => add(mix(hips, chest, t), [0, y + Math.sin(t * Math.PI) * 1.6, 0]);
  const arm = (side, hand, reach) => {
    const s = add(chest, [side * 6.4, 1.6, 1.5]), e = joint(s, hand, 11.5, 12.5, [side * 1, 0.95, -0.35]);
    const g = side < 0 ? 'armR' : 'armL';
    return [
      bone(s, e, 3.1, 2.3, SKIN, { group: 'body', melt: 3 }), bone(e, hand, 2.5, 2.1, LIMB, { group: g, melt: 2 }),
      bone(e, add(e, unit(add(e, hand, -1)), 5), 1.7, 0.2, HORN, { group: `${g}spur`, tip: 0.2 }),
      ...talons(hand, reach ?? [side * 0.28, -0.05, 1], reach ? add(unit(add([0, -1, 0], reach, 0.2)), [0, 0, 0]) : [0, -0.45, 0.2], 3.4, 10.5, 4, g),
    ];
  };
  const leg = (side, foot) => {
    const h = add(hips, [side * 4.6, -0.5, 0]), k = joint(h, foot, 12, 12, [side * 1, 0.8, 0.75]), g = side < 0 ? 'legR' : 'legL';
    return [bone(h, k, 4.5, 2.9, SKIN, { group: 'body', melt: 3 }), bone(k, foot, 2.9, 1.8, LIMB, { group: g, melt: 2 }), ...talons(foot, [side * 0.35, -0.05, 1], [0, -0.4, 0.2], 2.6, 6.5, 3, g)];
  };
  const face = (x, y, z) => { const c = Math.cos(look), s = Math.sin(look); return add(head, [x * c + z * s, y - z * 0.1, z * c - x * s]); };
  const lash = (n) => { const a = n * 0.62; return add(hips, [Math.sin(a * 1.3 + tail) * n * 1.5, 1 + n * 2.5 + Math.sin(a) * 1.5, -5.5 - n * 2.6 + n * n * 0.17]); };
  const sweep = [0, 1, 2, 3, 4, 5, 6].map(lash), tip = sweep.at(-1), way = unit(add(tip, sweep.at(-2), -1));
  return [
    // A narrow waist between shoulders and hips.
    ball(chest, [7.2, 5.6, 6.6], SKIN, body), ball(spine(0.52), [4.2, 4, 5.8], SKIN, body), ball(hips, [7, 5.4, 6], SKIN, body),
    ball(add(chest, [0, -1.1, 1.2]), [7.1, 5.1, 6.4], PLATE, { group: 'plate', melt: 2 }), ball(add(hips, [0, 0.2, -0.9]), [8.3, 6, 6.9], PLATE, { group: 'loin', melt: 2 }), ball(spine(0.24), [6.1, 4.7, 5], SKIN, { group: 'waist', melt: 2 }),
    bone(add(chest, [0, 2, 3]), add(head, [0, -2, -2]), 3.2, 2.7, SKIN, body),
    ...arm(-1, handR, reachR), ...arm(1, handL, reachL), ...leg(-1, footR), ...leg(1, footL),
    ...[0, 0.17, 0.34, 0.51, 0.68, 0.85].map((t, i) => { const p = spine(t, 4.6); return bone(p, add(p, [0, 3.7 - Math.abs(i - 3) * 0.35, -2.6]), 1.15, 0.15, HORN, { tip: 0.15 }); }),
    ...chain(sweep, [2.6, 2.1, 1.7, 1.4, 1.15, 0.95, 0.8], LIMB, { group: 'tail', melt: 1.5 }),
    slab(add(tip, way, 2.4), cross(way, [0, 0, 1]), way, (u, v) => Math.max(Math.abs(u) * 0.85 + v * 0.55 - 2.3, -v - 2.2 + Math.abs(u) * -0.35), 0.7, 6, PLATE),
    // Head: a sharp face, long wild hair, horns sweeping back.
    ball(head, [5.2, 5.4, 5], SKIN, { group: 'head', melt: 1.6 }), bone(face(0, -1.6, 1.5), face(0, -4 - hiss, 3.2), 3.6, 1.7, SKIN, { group: 'head', melt: 1.6 }),
    ...[-1, 1].flatMap((x) => [
      ball(face(x * 2.2, 0.1, 4.5), eyes ? [1.35, 0.8, 0.7] : [1.35, 0.3, 0.7], eyes ? EMBER : MAW, { turn: [0, 0, x * 0.42] }),
      bone(face(x * 0.6, 1, 5), face(x * 4, 2.6, 3.5), 0.75, 0.5, LIMB, { group: 'head', melt: 0.7 }),
      ...chain([face(x * 3.2, 3.6, 1.5), face(x * 6.4, 7, -0.6), face(x * 7.6, 11, -4.2), face(x * 6, 14.4, -8)], [1.9, 1.55, 1.05, 0.15], HORN, { group: `horn${x}`, melt: 0.8 }).map((s, i) => ({ ...s, tip: i * 0.3 - 0.1 })),
      bone(face(x * 4.6, 0.6, 0.2), face(x * 9.6, 3, -1.8), 1.35, 0.15, SKIN, { group: `ear${x}` }),
    ]),
    ...(hiss ? [ball(face(0, -3.6 - hiss * 0.3, 4.4), [1.9, 0.6 + hiss * 0.45, 1], MAW)] : []),
    ...[-1, 1].map((x) => bone(face(x * 1.2, -2.7, 5), face(x * 1.25, -4.4, 5.2), 0.45, 0.1, FANG)),
    ...hair(face, chest, hips),
  ];
}

/** Long strands from the crown, over the shoulders and down the back. */
function hair(face, chest, hips) {
  const group = { group: 'hair', melt: 1.1 };
  const strands = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap((i) => {
    const x = i / 5, side = Math.abs(x), root = face(x * 4, 4.4 - side * 1.6, 1.8 - (1 - side) * 0.8), back = face(x * 5.2, 2.6 - side * 3.4, -4.2 + side * 2.2);
    const nape = add(chest, [x * 8.2, 6.2 - side * 2.4, -1.5 + side * 3]), end = add(mix(chest, hips, 0.62 - side * 0.35), [x * 8.4, 5.4 - side * 5.5 + (i % 2) * 1.2, 0]);
    return chain([root, back, nape, end], [1.8, 2, 1.7, 0.3], MANE, group);
  });
  // Two locks hang down in front of the shoulders.
  const locks = [-1, 1].flatMap((x) => chain([face(x * 3.4, 4.2, 2.6), face(x * 5.6, 0.4, 3.2), face(x * 6.6, -5, 2), face(x * 5.6, -10.5, 2.6)], [1.5, 1.6, 1.4, 0.25], MANE, group));
  return [ball(face(0, 1.6, -1.4), [5.7, 5, 4.9], MANE, group), ...strands, ...locks];
}

/** Right hand rises, tears across and ends low on the other side. */
const DEMON_SWIPE = [
  { chest: [0, 20, 3], head: [0, 25, 12], handR: [-17, 14, 12], reachR: [-0.3, 0.3, 1] },
  { chest: [1, 24, 0], head: [1, 30, 8], handR: [-19, 30, 6], reachR: [-0.4, 0.9, 0.5], hiss: 1.4 },
  { chest: [1, 25, 1], head: [1, 31, 9], handR: [-14, 37, 9], reachR: [0, 0.9, 0.7], hiss: 2.4 },
  { chest: [0, 23, 6], head: [0, 28, 15], handR: [-6, 29, 23], reachR: [0.5, 0.1, 1], hiss: 2.6 },
  { chest: [0, 19, 8], head: [0, 23, 17], handR: [8, 12, 27], reachR: [0.9, -0.5, 0.8], hiss: 2 },
  { chest: [0, 18.5, 7], head: [0, 23, 16], handR: [11, 8, 23], reachR: [0.9, -0.5, 0.6], hiss: 1 },
];
const DEMON_SUMMON = [0, 0.3, 0.65, 0.9, 1, 1, 0.5];

function demon(anim, f) {
  if (anim === 'walk') {
    if (!f) return demonShapes();
    // Opposite hand and foot move together, belly low, like a lizard.
    const t = ((f - 1) / 8) * TAU, s = Math.sin(t), c = Math.cos(t), up = (v) => Math.max(0, v) * 5;
    const step = (p, k, lift) => add(p, [0, lift, k * 5.5]);
    return demonShapes({
      hips: [c * 1.1, 16.6 + Math.abs(s) * 0.8, -12], chest: [-c * 1.1, 18 + Math.abs(c) * 0.8, 5], head: [-c * 0.6, 23, 14.5 + Math.abs(s) * 0.6],
      handR: step(CRAWL.handR, s, up(c)), footL: step(CRAWL.footL, s, up(c)), handL: step(CRAWL.handL, -s, up(-c)), footR: step(CRAWL.footR, -s, up(-c)), tail: t, look: -c * 0.1,
    });
  }
  if (anim === 'slash') return demonShapes({ ...DEMON_SWIPE[f], hips: [0, 16, f > 2 ? -9 : -12], handL: [15, 3.4, f > 2 ? 14 : 12], tail: f * 0.7 });
  if (anim === 'spellcast') {
    const k = DEMON_SUMMON[f], up = (a, b) => mix(a, b, k);
    return demonShapes({
      hips: up(CRAWL.hips, [0, 14, -9]), chest: up(CRAWL.chest, [0, 28, -4]), head: up(CRAWL.head, [0, 36, 0]), hiss: k * 2.6, tail: f * 0.5,
      handR: up(CRAWL.handR, [-21, 34, 5]), handL: up(CRAWL.handL, [21, 34, 5]), reachR: k > 0.2 ? up([-0.28, -0.05, 1], [-0.4, 0.9, 0.5]) : null, reachL: k > 0.2 ? up([0.28, -0.05, 1], [0.4, 0.9, 0.5]) : null,
    });
  }
  const k = [0, 0.2, 0.55, 0.9, 1, 1][f], down = (a, b) => mix(a, b, k);
  const shapes = demonShapes({
    hips: down(CRAWL.hips, [2, 5.5, -11]), chest: down(CRAWL.chest, [0, 5.8, 4]), head: down(CRAWL.head, [-2, 6.5, 14]), look: -0.5 * k, eyes: f < 4, tail: k * 2, hiss: f === 1 ? 2.4 : f === 2 ? 1.5 : 0,
    handR: down(CRAWL.handR, [-20, 2.4, 14]), handL: down(CRAWL.handL, [19, 2.4, 19]), footR: down(CRAWL.footR, [-15, 2.2, -20]), footL: down(CRAWL.footL, [16, 2.2, -17]),
  });
  return topple(shapes, [0, 0.05, 0.12, 0.2, 0.22, 0.22][f], [8, 0], 0);
}

// --- the treant ---------------------------------------------------------------------

const RIND = {
  gloss: 0.04,
  rough: (q) => { const a = Math.atan2(q[2], q[0]) * 3.2; return (noise(a * 1.7 + 20, q[1] * 0.12, 1) - 0.5) * 1.7; },
  paint: (q) => {
    const a = Math.atan2(q[2], q[0]) * 3.2, ridge = noise(a * 1.7 + 20, q[1] * 0.12, 1), grain = noise(a * 5, q[1] * 0.5, 4);
    return mix([112, 81, 56], [212, 170, 122], Math.min(1, Math.max(0, (ridge - 0.22) * 1.3 + (grain - 0.5) * 0.4)));
  },
};
const ROOT = { gloss: 0.04, rough: (q) => (noise(q[0] * 1.2, q[1] * 0.25, q[2] * 1.2) - 0.5) * 0.9, paint: (q) => mix([106, 77, 53], [204, 162, 116], noise(q[0] * 1.1, q[1] * 0.22, q[2] * 1.1)) };
const TWIG = { gloss: 0.04, paint: (q) => mix([110, 79, 53], [192, 149, 104], noise(q[0] * 1.4, q[1] * 0.4, q[2] * 1.4)) };
const MOSS = { gloss: 0.02, rough: (q) => (noise(q[0] * 1.3, q[1] * 1.3, q[2] * 1.3) - 0.5) * 1.2, paint: (q) => mix([82, 106, 44], [148, 176, 80], noise(q[0] * 1.1, q[1] * 1.1, q[2] * 1.1)) };
const HOLLOW = flat([24, 14, 12]), GLEAM = { color: [255, 206, 96], glow: 0.9, gloss: 0 };
const FOLIAGE = [[182, 108, 46], [154, 86, 40], [208, 134, 56], [130, 74, 38], [222, 158, 74], [168, 92, 50]].map((c) => flat(c, 0.1));

/** Repeatable random numbers, so the same tree grows in every frame. */
function dice(seed) {
  let n = seed;
  return (from = 0, to = 1) => { n = (n * 16807) % 2147483647; return from + (n / 2147483647) * (to - from); };
}

/** A bough that forks into twigs, with leaves along them. Returns shapes around the origin. */
function bough(roll, from, way, length, thick, leaves) {
  const knee = add(add(from, way, length * 0.5), [roll(-1.5, 1.5), roll(0, 2), roll(-1.5, 1.5)]), end = add(add(from, way, length), [roll(-2, 2), roll(1, 4), roll(-2, 2)]);
  const shapes = chain([from, knee, end], [thick, thick * 0.66, 0.5], TWIG, { group: 'crown', melt: 1.2 });
  const spots = [end];
  for (const [root, k] of [[knee, 0.52], [knee, 0.44], [mix(knee, end, 0.5), 0.36]]) {
    const out = unit(add(way, [roll(-1, 1), roll(-0.3, 0.9), roll(-1, 1)])), tip = add(root, out, length * k * roll(0.8, 1.2));
    shapes.push(bone(root, tip, thick * 0.42, 0.35, TWIG, { group: 'crown', melt: 1.2 }));
    spots.push(tip, mix(root, tip, 0.55));
  }
  for (let i = 0; i < leaves; i++) {
    const s = spots[i % spots.length];
    shapes.push(ball(add(s, [roll(-3.4, 3.4), roll(-2.6, 2.8), roll(-3.4, 3.4)]), [roll(1.7, 2.6), roll(0.35, 0.5), roll(1.1, 1.7)], FOLIAGE[Math.floor(roll(0, 5.99))], { turn: [roll(-1, 1), roll(0, 6.3), roll(-0.9, 0.9)] }));
  }
  return shapes;
}

const CROWN = (() => {
  const roll = dice(4711), boughs = [];
  const ways = [[-1, 0.42, 0.25], [1, 0.4, 0.2], [-0.72, 0.95, -0.35], [0.7, 1, -0.3], [-0.34, 1.2, 0.5], [0.4, 1.15, 0.5], [0, 1.3, -0.1], [-0.95, 0.6, -0.85], [1, 0.6, -0.8], [0.1, 0.8, -1], [-0.95, 0.85, 0.75], [0.9, 0.85, 0.8]];
  ways.forEach((w, i) => boughs.push(...bough(roll, [w[0] * 5, 0, w[2] * 4], unit(w), roll(24, 30) - (i > 6 ? 5 : 0), 3, 26)));
  return boughs;
})();

/** The branch a treant tears off and throws; also the picture of it in flight. */
export function branch(at, way, size = 1) {
  const roll = dice(99), dir = unit(way), side = unit(cross(dir, [0.2, 0.1, 1])), p = (t, u = 0, w = 0) => add(add(add(at, dir, t * size), side, u * size), cross(dir, side), w * size);
  return [
    ...chain([p(-9), p(-1, 0.7), p(8, -0.4), p(16, 0.6)], [1.9, 1.7, 1.3, 0.4].map((r) => r * size), TWIG, { group: 'branch', melt: 1 }),
    ...[[2, 5, 8], [6, -5.5, 12], [10, 4.5, 15.5]].map(([t, u, e]) => bone(p(t), p(e, u, 1), 0.85 * size, 0.25 * size, TWIG, { group: 'branch', melt: 1 })),
    ...[[8, 5.4], [9, 3.6], [12, -5.8], [11, -4], [15.5, 4.8], [15, 3], [16.5, 0.8], [17.5, -1]].map(([t, u], i) => ball(p(t, u, roll(-1, 1)), [2.1 * size, 0.5 * size, 1.4 * size], FOLIAGE[i % 6], { turn: [roll(-0.8, 0.8), roll(0, 6), roll(-0.8, 0.8)] })),
  ];
}

function treantShapes({ bob = 0, sway = 0, lean = 0, rightFoot = [0, 0, 0], leftFoot = [0, 0, 0], right, left, held = null, mouth = 0, shed = 0 }) {
  const trunk = { group: 'trunk', melt: 5 };
  // The whole trunk stands on the legs and bends as one piece, most at the top.
  const at = ([x, y, z]) => { const h = Math.max(0, y) / 50; return [x + sway * h * h * 9, y + 7 + bob, z + lean * h * h * 12]; };
  const bend = (s) => (s.kind === 'bone' ? { ...s, a: at(s.a), b: at(s.b) } : { ...s, at: at(s.at) });
  const arm = (side, hand) => {
    const s = at([side * 9, 44, 1]), h = add(s, hand), e = joint(s, h, 17, 17, [side * 0.8, -0.6, -0.3]), g = side < 0 ? 'armR' : 'armL', way = unit(add(h, e, -1));
    const across = unit(cross(way, [0, 0.4, 1]));
    return { h, shapes: [
      bone(s, e, 4.7, 3.4, RIND, { group: 'trunk', melt: 3 }), bone(e, h, 3.5, 2.7, RIND, { group: g, melt: 2 }), ball(e, 3.9, MOSS, { group: g, melt: 2 }),
      ...[-1, -0.3, 0.35, 1].map((k) => { const m = add(add(h, way, 4.5), across, k * 4), t = add(add(add(m, way, 4), across, k * 1.2), [0, -1.2, 0.8]); return chain([h, m, t], [1.8, 1.2, 0.25], TWIG, { group: g, melt: 1.2 }); }).flat(),
      ...[[0.35, 1], [0.75, -1]].flatMap(([t, k]) => { const o = mix(s, e, t), tip = add(o, [side * 3 * k, 7, -2]); return [bone(o, tip, 1.1, 0.3, TWIG), ball(tip, [2.3, 0.5, 1.5], FOLIAGE[k > 0 ? 0 : 2], { turn: [0.4, k, 0.5] }), ball(add(tip, [1.4, -1.6, 0.6]), [2, 0.45, 1.4], FOLIAGE[3], { turn: [-0.4, 1, -0.5] })]; }),
    ] };
  };
  // The trunk forks into two legs: roots wound around each other, which spread over the ground as toes.
  const leg = (side, step) => {
    const hip = at([side * 5, 23, 0]), ankle = add([side * 9.8, 5, 0.5], step), knee = joint(hip, ankle, 13, 13, [side * 0.35, 0, 1]);
    const wind = (n, count, turns, width, radii, reach) => {
      const angle = (t) => side * (n / count + t * turns) * TAU, foot = angle(1.04), out = [Math.cos(foot), 0, Math.sin(foot)], sole = add(ankle, [0, -5, 0]);
      const strand = [0, 0.17, 0.34, 0.5, 0.66, 0.83, 1].map((t) => {
        const axis = t < 0.5 ? mix(hip, knee, t * 2) : mix(knee, ankle, t * 2 - 1), r = width * (1.12 - Math.sin(t * Math.PI) * 0.22);
        return add(axis, [Math.cos(angle(t)) * r, 0, Math.sin(angle(t)) * r]);
      });
      return chain([...strand, add(add(sole, out, width + reach * 0.55), [0, 2, 0]), add(add(sole, out, width + reach), [0, 0.8, 0])], radii, ROOT, { group: `root${side}${turns}${n}`, melt: 1 });
    };
    return [
      bone(at([side * 3.4, 25, 0]), hip, 7, 5.4, RIND, trunk),
      ...[0, 1, 2].flatMap((n) => wind(n, 3, 0.62, 3.3, [3.4, 3.2, 3, 2.9, 2.9, 3, 3.1, 2.5, 0.6], 7.5)),
      ...[0.5, 1.5].flatMap((n) => wind(n, 2, -0.8, 5, [1.6, 1.6, 1.5, 1.5, 1.5, 1.5, 1.6, 1.3, 0.4], 6)),
    ];
  };
  const r = arm(-1, right), l = arm(1, left), f = 9.6; // how far the face sits in front of the axis
  const face = [
    ...[-1, 1].flatMap((x) => [
      ball([x * 4.1, 38.4, f + 0.2], [2.7, 2.2, 1.6], HOLLOW, { turn: [0, 0, x * 0.35] }), ball([x * 4, 38.2, f + 1.6], [1.25, 1.1, 0.6], GLEAM),
      bone([x * 1.6, 40.2, f + 1], [x * 7.6, 42.6, f - 0.6], 1.6, 1.3, RIND, { group: 'brow', melt: 1.5 }),
    ]),
    bone([0, 38.5, f + 0.4], [0.6, 33, f + 3.6], 1.5, 1.9, RIND, { group: 'nose', melt: 1.5 }), // a broken-off stub
    ball([0, 28.6 - mouth * 0.8, f + 0.1], [4.6, 1.5 + mouth * 1.5, 1.7], HOLLOW), bone([-4.6, 30.4, f + 0.6], [4.6, 30.4, f + 0.6], 0.9, 0.9, RIND, { group: 'lip', melt: 1 }),
    ball([0, 24.6 - mouth * 1.6, f - 1.2], [5.6, 2.6, 3], RIND, { group: 'chin', melt: 1 }),
    ...[-3, -0.8, 1.4, 3.2].map((x, i) => bone([x, 23.4 - mouth * 1.6, f + 0.6], [x * 1.05, 17.5 - (i % 2) * 2.4 - mouth * 1.6, f + 1], 0.95, 0.25, MOSS, { group: 'beard', melt: 1.4 })),
  ];
  return [
    ...[
      ball([0, 17.5, 0], [11, 5.5, 9.4], RIND, trunk), bone([0, 20, 0], [0, 28, 0], 10.2, 9.4, RIND, trunk), bone([0, 26, 0], [0, 47, 0], 9.4, 10.6, RIND, trunk), ball([0, 50, -1], [11.5, 6, 10.5], RIND, trunk),
      ball([-7.4, 49.5, 4.2], [4.6, 2.6, 3.6], MOSS, { group: 'moss', melt: 2 }), ball([8, 22, 4.6], [3, 5, 3.4], MOSS, { group: 'moss', melt: 2 }), ball([-3, 34, -9.2], [4.6, 7, 2.2], MOSS, { group: 'moss', melt: 2 }),
      ...face, ...CROWN.map((s) => (s.kind === 'bone' ? { ...s, a: add(s.a, [0, 52, 0]), b: add(s.b, [0, 52, 0]) } : { ...s, at: add(s.at, [0, 52, 0]) })),
    ].map(bend),
    ...leg(-1, rightFoot), ...leg(1, leftFoot), ...r.shapes, ...l.shapes,
    ...(held ? branch(add(r.h, unit(held), 5), held, 1.35) : []),
    // Leaves shaken loose drift down around him.
    ...Array.from({ length: shed }, (_, i) => { const roll = dice(31 + i * 7); return ball([roll(-24, 24), roll(8, 60) - shed * 0.6, roll(2, 15)], [2, 0.45, 1.4], FOLIAGE[i % 6], { turn: [roll(-1, 1), roll(0, 6), roll(-1, 1)] }); }),
  ];
}

const BOUGHS = { right: [-14, -17, 9], left: [14, -17, 9] };
/** Reaches into his own crown, tears a branch off, draws back and hurls it at frame 9. */
const TREANT_THROW = [
  { right: [-14, -17, 9] }, { right: [-17, -4, 8] }, { right: [-15, 12, 5], sway: 0.1 }, { right: [-10, 22, 2], sway: 0.15 }, { right: [-9, 23, 1], sway: 0.1, shed: 2 },
  { right: [-20, 14, 2], held: [-0.6, 1, -0.1], sway: 0.2, shed: 5 }, { right: [-20, 8, -10], held: [-0.5, 0.8, -0.8], sway: 0.25, lean: -0.15, shed: 7, mouth: 0.4 },
  { right: [-17, 7, -18], held: [-0.35, 0.6, -1], sway: 0.2, lean: -0.3, shed: 6, mouth: 0.8 }, { right: [-15, 20, 6], held: [-0.25, 1, 0.3], lean: 0.05, shed: 4, mouth: 1.2 },
  { right: [-4, 8, 26], lean: 0.4, mouth: 1.4, shed: 3 }, { right: [-2, -4, 27], lean: 0.45, mouth: 1, shed: 2 }, { right: [-6, -11, 21], lean: 0.3, mouth: 0.4 }, { right: [-11, -15, 14], lean: 0.12 },
];
const TREANT_RUSTLE = [0, 0.3, 0.65, 0.9, 1, 1, 0.45];

function treant(anim, f) {
  if (anim === 'walk') {
    if (!f) return treantShapes(BOUGHS);
    // Heavy, rolling steps: he leans onto one leg and drags the other after.
    const t = ((f - 1) / 8) * TAU, s = Math.sin(t), c = Math.cos(t), up = (v) => Math.max(0, v) * 4;
    return treantShapes({
      bob: -Math.abs(s) * 1.2, sway: c * 0.22, lean: 0.06, rightFoot: [0, up(c), s * 6.5], leftFoot: [0, up(-c), -s * 6.5],
      right: add(BOUGHS.right, [0, 0, -s * 4]), left: add(BOUGHS.left, [0, 0, s * 4]),
    });
  }
  if (anim === 'shoot') return treantShapes({ ...BOUGHS, ...TREANT_THROW[f], left: mix(BOUGHS.left, [17, -6, 13], f > 4 && f < 11 ? 1 : 0.4) });
  if (anim === 'spellcast') {
    const k = TREANT_RUSTLE[f];
    return treantShapes({ right: mix(BOUGHS.right, [-21, 16, 8], k), left: mix(BOUGHS.left, [21, 16, 8], k), sway: Math.sin(f * 2.1) * 0.16 * k, mouth: k * 1.3, shed: Math.round(k * 9), lean: -0.08 * k });
  }
  const limp = Math.min(1, f / 3), fall = [0, 0.06, 0.3, 0.85, 1.38, 1.46][f];
  return topple(treantShapes({ right: mix(BOUGHS.right, [-16, -10, 12], limp), left: mix(BOUGHS.left, [12, -20, 12], limp), mouth: limp, shed: [0, 2, 5, 8, 6, 3][f] }), fall, [9, 0], [0, 0, 0, 1, 4, 5][f]);
}

const CREATURES = { bear, demon, treant };
const FRAME = { size: CANVAS, feet: FEET };

/**
 * The frames of one animation (or only the first `count`), like composeAnimation(): frames[dir][i].
 * There is no left side: the game mirrors the right one.
 */
export function poseCreature(name, anim, count = ANIMATIONS[anim].frames) {
  const { dirs } = ANIMATIONS[anim];
  return (dirs === 1 ? ['down'] : ['up', null, 'down', 'right'])
    .map((dir) => dir && Array.from({ length: count }, (_, f) => render(CREATURES[name](anim, f), dir, FRAME)));
}

/** A thrown branch on its own, pointing right, on the same kind of canvas. */
export function thrownBranch() {
  return render(branch([-6, 12, 0], [1, 0, 0], 1.35), 'down', FRAME);
}
