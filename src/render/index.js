// Assembles the presentation layer and wires it to the sim event bus. Returns the
// pieces main.js needs (scene view for camera/input, the animator for the command
// bus, and the highlight helper for the input controller).

import { TweenScheduler } from '../core/tween.js';
import { SceneView } from './scene.js';
import { UnitRenderer } from './units.js';
import { Highlights } from './highlights.js';
import { UnitTags } from './unit-tags.js';
import { PowerupRenderer } from './powerups.js';
import { FloatingText } from './floating-text.js';
import { Effects } from './effects.js';
import { AmbientLife } from './ambient-life.js';
import { Daylight } from './daylight.js';
import { STAGE_LOOKS } from '../data/stage-looks.js';

export function createRenderer(container, state, bus) {
  const view = new SceneView(container, state.world);
  const tween = new TweenScheduler();
  tween.onFrame = () => view.setPresentationActive({ camera: view._cameraActive, tweens: tween.active });

  const effects = new Effects(view, tween);
  const units = new UnitRenderer(view, state, bus, tween, effects);
  const highlights = new Highlights(view);
  const tags = new UnitTags(view, units, state, bus);
  const powerups = new PowerupRenderer(view, bus, effects);
  const floatingText = new FloatingText(view);
  const life = new AmbientLife(view);
  bus.on('worldRebuilt', () => life.dress(STAGE_LOOKS[view.world.look]?.life));
  const daylight = new Daylight(view, state, bus);

  bus.on('floatingText', ({ gx, gy, text, kind }) => {
    const isMiss = kind === 'miss';
    const extraClass = kind === 'damage' || kind === 'miss' ? undefined : kind;
    floatingText.showCombat(gx, gy, text, isMiss, extraClass);
  });
  bus.on('levelUp', ({ unit }) => {
    // Color the LEVEL UP text by the unit's new tier (orange at 2, purple at 3).
    const levelClass = unit.level >= 3 ? 'levelup level3' : unit.level >= 2 ? 'levelup level2' : 'levelup';
    floatingText.showLevelUp(unit.x, unit.y, levelClass);
  });

  view.start();
  effects.ready.then(() => view.warmUp());

  return { view, tween, units, highlights, tags, powerups, floatingText, daylight, animator: units };
}
