// Translates sim events into UI store patches. This is the only place that reads
// the sim and writes the store, giving one-directional flow: sim -> events ->
// store -> Lit components. Components never touch the sim except via ui/actions.

import { patchUi, uiState } from '../core/store.js';
import { isInFight, unitSummary } from '../sim/unit.js';
import { getAvailableSkills } from '../sim/skills.js';
import { getCurrentDraftPlayer, getCurrentPlayerPickCount } from '../sim/draft.js';
import { storyObjectiveProgress } from '../sim/story.js';
import { earnedStars } from '../data/stage-stars.js';
import { STAGES, getStageById, getStageIndex } from '../data/stages.js';
import { addStars, unlockNextAfter } from '../data/story-progress.js';
import { MatchStats } from './match-stats.js';
import { MAX_MISSED_TURNS } from '../config.js';

const LOG_LENGTH = 6;
const LOW_HP = 0.25;

/** @param {import('../input/rally.js').Rally} rally */
export function bindStore(state, bus, rally) {
  const stats = new MatchStats(bus);
  /** Whether the player decides for the active unit, rather than the CPU or a rally. */
  const inControl = () => state.isHumanTurn() && !rally.controls();
  const activeUnit = () => (state.phase === 'playing' ? state.getActiveUnit() : null);

  const skillsFor = (unit) => {
    if (!unit) return [];
    return getAvailableSkills(state, unit).map((s, index) => ({
      index,
      name: s.name,
      cost: s.cost || 0,
      hpCost: s.hpCost || 0,
      allIn: !!s.allIn,
      deadly: !!s.allIn || s.hpCost >= unit.hp, // paying for it takes the last HP
      paidBy: s.lender?.name ?? null,
      forPossessed: !!s.possessed && !s.lender,
      level: s.level || 1,
      range: s.range || 0,
      description: s.description || '',
      disabled: !!s.disabled,
      locked: (s.lender ?? unit).level < (s.level || 1),
      target: s.target,
    }));
  };

  /** The units still to act this round, then the next round's, active unit first. */
  const turnOrder = () => {
    const { initiativeOrder: ids, currentTurnIndex: now } = state, active = state.getActiveUnit();
    return [...ids.slice(now), ...ids.slice(0, now)]
      .map((id) => state.getUnitById(id))
      .filter(isInFight)
      .map((u) => ({ id: u.id, class: u.class, name: u.name, player: u.player, level: u.level, active: u === active, low: u.hp <= u.maxHp * LOW_HP }));
  };

  const syncHud = () => {
    const unit = activeUnit();
    const playing = state.phase === 'playing';
    patchUi({
      phase: state.phase,
      gameMode: state.gameMode,
      currentPlayer: state.currentPlayer,
      turnCount: state.turnCount,
      maxTurns: state.settings.maxTurns,
      turnsLeft: playing ? state.settings.maxTurns - state.turnCount : null,
      round: state.round,
      roundsLeft: playing ? state.roundsLeft() : null,
      turnOrder: playing ? turnOrder() : [],
      isHumanTurn: playing && inControl(),
      canUndo: playing && inControl() && !!state.lastMove,
      rallies: playing ? rally.views() : [],
      rallying: playing && rally.controls(),
      selectedUnit: unitSummary(unit),
      availableSkills: skillsFor(unit),
      story: state.story && {
        stageId: state.story.stageId,
        stageIndex: state.story.stageIndex,
        name: getStageById(state.story.stageId)?.name,
        objectives: storyObjectiveProgress(state),
      },
      actionState: {
        attackMode: false,
        skillMode: false,
        choosingFacing: false,
        targets: 0,
        hasMoved: state.hasMoved,
        hasAttacked: state.hasAttacked,
      },
    });
  };

  const syncDraft = () => {
    const d = state.draft;
    if (!d) { patchUi({ draft: null }); return; }
    const player = getCurrentDraftPlayer(state);
    const team = (p) => state.units.filter((u) => u.player === p).map((u) => u.class);
    patchUi({
      phase: 'draft',
      gameMode: state.gameMode,
      currentPlayer: player,
      draft: {
        player,
        pickCount: getCurrentPlayerPickCount(state),
        pendingClassKey: d.pendingClassKey || null,
        availableClasses: d.availableClasses ? Array.from(d.availableClasses) : [],
        teams: { 1: team(1), 2: team(2) },
        drafts: { 1: d.order.includes(1), 2: d.order.includes(2) },
        yours: { 1: state.isLocalHuman(1), 2: state.isLocalHuman(2) },
        picksPerPlayer: state.settings.draftPicksPerPlayer,
        isHumanTurn: state.isLocalHuman(player),
      },
    });
  };

  // --- Playing HUD ---
  for (const type of ['playingStarted', 'turnChanged', 'afterEndTurn', 'actionResolved', 'initiativeChanged', 'unitDied', 'unitDowned', 'unitTransformed', 'controlPassed', 'rallyChanged']) {
    bus.on(type, syncHud);
  }
  bus.on('unitMoved', () => { if (state.story) syncHud(); });
  bus.on('unitStatsChanged', ({ unit }) => {
    const active = activeUnit();
    if (unit === active) patchUi({ selectedUnit: unitSummary(active), availableSkills: skillsFor(active) });
    else if (unit.id === uiState.value.previewUnit?.id) showPreview(unit);
  });

  bus.on('selectionChanged', ({ unit, mode, targets }) => {
    patchUi({
      selectedUnit: unitSummary(unit || activeUnit()),
      availableSkills: skillsFor(unit || activeUnit()),
      skillsOpen: false,
      actionState: {
        ...uiState.value.actionState,
        attackMode: mode === 'attack',
        skillMode: mode === 'skill',
        choosingFacing: mode === 'facing',
        targets: targets ?? 0,
      },
    });
  });

  const showPreview = (unit) => patchUi({ previewUnit: unit && { ...unitSummary(unit), skills: skillsFor(unit) } });
  bus.on('previewUnit', ({ unit }) => {
    if ((unit?.id ?? null) !== (uiState.value.previewUnit?.id ?? null)) showPreview(unit);
  });
  for (const type of ['unitDied', 'unitDowned']) bus.on(type, ({ unit }) => { if (unit.id === uiState.value.previewUnit?.id) showPreview(null); });
  bus.on('actionPreview', ({ preview }) => patchUi({ actionPreview: preview }));

  // --- Whose turn it is, announced when control changes hands ---
  let lastSide = null;
  const announceSide = () => {
    const side = inControl() ? state.currentPlayer : 0;
    if (side && side !== lastSide) {
      const text = state.gameMode === 'pvp' ? `Player ${side}’s turn` : 'Your turn';
      patchUi({ banner: { text, player: state.currentPlayer, id: state.turnCount } });
    }
    lastSide = side;
  };
  bus.on('playingStarted', () => { lastSide = null; announceSide(); });
  bus.on('turnChanged', announceSide);
  bus.on('rallyDone', ({ player }) => {
    patchUi({ banner: { text: 'Everyone has gathered', player, id: `rally-${state.turnCount}` } });
    say('Everyone in the rally has gathered.');
  });

  bus.on('timeUp', ({ player, missed }) => {
    const mine = state.isLocalHuman(player);
    const text = missed ? `Time’s up: missed ${missed} of ${MAX_MISSED_TURNS}` : 'Time’s up';
    if (mine) patchUi({ banner: { text, player, id: `time up, ${state.turnId()}` } });
    say(mine ? `${text}.` : 'Your opponent ran out of time.');
  });

  // --- Spoken log ---
  const say = (text) => patchUi({ log: [...uiState.value.log, { id: performance.now() + Math.random(), text }].slice(-LOG_LENGTH) });
  bus.on('turnChanged', ({ unit }) => {
    if (!unit) return;
    const who = !state.isHumanTurn() ? 'Enemy turn' : rally.controls() ? 'Rally' : 'Your turn';
    say(`Round ${state.round}. ${who}: ${unit.name}, ${unit.hp} of ${unit.maxHp} HP.`);
  });
  bus.on('unitDamaged', ({ victim, amount }) => say(`${victim.name} takes ${amount} damage. ${victim.hp} HP left.`));
  bus.on('unitHealed', ({ target, amount }) => { if (amount > 0) say(`${target.name} recovers ${amount} HP.`); });
  bus.on('unitDied', ({ unit }) => say(`${unit.name} is defeated.`));
  bus.on('unitDowned', ({ unit }) => say(`${unit.name} is down, but will get up again.`));
  bus.on('controlPassed', ({ unit }) => say(`${unit.name} acts now.`));
  bus.on('levelUp', ({ unit }) => say(`${unit.name} reaches level ${unit.level}.`));
  bus.on('floatingText', ({ kind, gx, gy }) => {
    const unit = kind === 'miss' && state.getUnitAtTile(gx, gy);
    if (unit) say(`The attack misses ${unit.name}.`);
  });

  // --- Draft ---
  bus.on('draftStarted', () => { patchUi({ banner: null, log: [], skipping: false, danger: false, actionPreview: null, previewUnit: null }); syncDraft(); });
  bus.on('draftPickChosen', syncDraft);
  bus.on('draftTurnChanged', syncDraft);
  bus.on('unitPlaced', syncDraft);
  bus.on('draftComplete', () => patchUi({ draft: null }));

  // --- Game over ---
  const resultRow = (u) => ({
    id: u.id, class: u.class, name: u.name, level: u.level, player: u.player,
    hp: Math.max(0, u.hp), maxHp: u.maxHp, ...stats.for(u),
  });

  bus.on('gameOver', ({ winner, title, classRecord, outcome, stageId }) => {
    const { units } = state;
    const best = stats.best(winner != null ? units.filter((u) => u.player === winner) : units);
    let nextStageIndex = null, stars = null;
    if (stageId) {
      const stage = getStageById(stageId);
      const before = uiState.value.stars[stageId] || [];
      const earned = outcome === 'win' ? earnedStars(stage, state, stats.fallen) : [];
      const all = earned.length ? addStars(stageId, earned) : uiState.value.stars;
      patchUi({ stars: all });
      stars = { stageId, kept: all[stageId] || [], fresh: earned.filter((id) => !before.includes(id)) };
      if (outcome === 'win') {
        const index = getStageIndex(stageId);
        unlockNextAfter(index);
        nextStageIndex = STAGES[index + 1] ? index + 1 : null;
      }
    }
    say(title || 'The battle is over.');
    patchUi({
      phase: 'gameover',
      actionPreview: null,
      previewUnit: null,
      banner: null,
      skipping: false,
      gameOver: {
        winner,
        title: title || (winner ? `Player ${winner} wins!` : 'Draw'),
        rounds: state.round,
        best: best && resultRow(best),
        teams: [1, 2].map((player) => ({ player, units: units.filter((u) => u.player === player).map(resultRow) })),
        stars,
        classRecord: classRecord || null,
        outcome: outcome || null,
        stageId: stageId || null,
        nextStageIndex,
      },
    });
  });
}
