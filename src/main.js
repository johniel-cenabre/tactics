// Thin bootstrap. Creates the deterministic sim, the command bus, the presentation
// layer, and the controllers (input/AI/net), then wires the match lifecycle. All
// cross-layer communication flows through the event bus and the command bus, so
// this file only connects the pieces — no game rules live here.

import { EventBus } from './core/events.js';
import { createSettings, DEFAULT_SETTINGS, MAX_UNITS_PER_ARMY, SHORT_MAP, turnLimit } from './config.js';
import { GameState } from './sim/state.js';
import { GameController } from './sim/commands.js';
import { createWorld } from './world/worldgen.js';
import { addMapUnits } from './sim/map-units.js';
import { startDraft } from './sim/draft.js';

import { createRenderer } from './render/index.js';
import { CameraController } from './camera/camera-controller.js';
import { InputController } from './input/input-controller.js';
import { Rally } from './input/rally.js';

import { bindStore } from './ui/store-bindings.js';
import { actions } from './ui/actions.js';
import { effect, patchUi, uiState } from './core/store.js';
import './ui/components/app-root.js';

import { Transport } from './net/transport.js';
import { NetPlay } from './net/netplay.js';
import { TurnClock } from './net/turn-clock.js';

import { SoundBoard } from './audio/sound-board.js';
import { bindSounds } from './audio/bind-sounds.js';
import { MusicPlayer } from './audio/music-player.js';
import { Ambience } from './audio/ambience.js';
import { KeyboardController } from './input/keyboard-controller.js';
import { threatenedTiles } from './sim/threat.js';
import { DEFAULTS, savePreferences } from './ui/preferences.js';
import { describeTile } from './ui/describe-tile.js';
import { DraftAI } from './ai/draft-ai.js';
import { DEFAULT_AI_DIFFICULTY } from './data/ai-config.js';
import { PlayingAI } from './ai/cpu-player.js';
import { resetClassRecord } from './sim/records.js';
import { EditorController } from './editor/editor-controller.js';
import { bindBattleView, frameGame } from './ui/battle-view.js';
import { endLoading, stylesReady } from './ui/loading-screen.js';
import { bindStayAwake } from './ui/stay-awake.js';
import { STAGES, getStageById, getStageIndex, resolveClassPool, stageTurns, stageUnits, stageWorld } from './data/stages.js';
import { getUnlockedStageIndex, markSceneSeen, saveStoryDifficulty } from './data/story-progress.js';
import { CUTSCENES } from './data/cutscenes.js';
import { Cutscenes } from './story/cutscenes.js';

const SKIP_SPEED = 14; // playback speed while fast-forwarding CPU turns
const SKIP_SCENE_SPEED = 60; // and while a skipped cutscene runs out behind the curtain
const BATTLE_START_MS = 1600;
const AFTERMATH_MS = 1100; // between the last blow and the cutscene after it

function main() {
  if (frameGame()) return; // the game itself starts inside the frame
  const container = document.getElementById('canvas-wrap');
  const bus = new EventBus();
  const state = new GameState({ seed: Date.now() });
  // Boot with a throwaway world so the renderer has terrain to build; startMatch
  // replaces it with the configured one.
  state.world = createWorld({
    w: DEFAULT_SETTINGS.gridW,
    h: DEFAULT_SETTINGS.gridH,
    centerPlazaRadius: DEFAULT_SETTINGS.centerPlazaRadius,
    seed: state.rng.next() * 1e9,
  });

  const controller = new GameController(state, bus);
  const renderer = createRenderer(container, state, bus);
  controller.setAnimator(renderer.animator);

  const camera = new CameraController(renderer.view, renderer.tween);

  // Outbound intent sink. Offline it applies locally; online it goes through the
  // netplay sender (apply locally + forward to the peer). `send` is the single
  // origination point used by input and the action hub.
  let outboundDispatch = (intent) => controller.dispatch(intent);
  const send = (intent) => outboundDispatch(intent);

  const preferences = () => uiState.value.preferences;
  // Before the input and the UI, so both see whether a new turn follows a rally.
  const rally = new Rally({ state, bus, dispatch: send, speed: () => gameSpeed() });
  const input = new InputController({
    view: renderer.view, state, controller, camera, highlights: renderer.highlights, bus, dispatch: send, rally,
    units: renderer.units, choosesFacing: () => preferences().chooseFacing,
  });

  const editor = new EditorController({
    view: renderer.view,
    state,
    camera,
    units: renderer.units,
    bus,
  });

  bindStore(state, bus, rally);
  const sounds = new SoundBoard(preferences().volume);
  bindSounds(bus, state, sounds);
  const cutscenes = new Cutscenes({
    state, units: renderer.units, powerups: renderer.powerups, view: renderer.view, camera, daylight: renderer.daylight, tween: renderer.tween,
    playSound: (name) => sounds.play(name),
  });
  const music = new MusicPlayer();
  const ambience = new Ambience((name) => sounds.play(name));
  effect(() => {
    const { screen, gameOver, cutscene } = uiState.value;
    if (cutscene?.calm) music.setScene('menu');
    else music.setScene(gameOver ? null : screen === 'game' ? 'battle' : 'menu'); // the fanfare plays alone
    music.setVolume(preferences().musicVolume);
    ambience.setActive(screen === 'game' && (!gameOver || !!cutscene));
  });

  // --- Game speed: 1x or 2x, fast-forward through CPU turns, frozen by the menu ---
  const gameSpeed = () => {
    const { menuOpen, gameMode, skipping, cutscene } = uiState.value;
    if (cutscene) return cutscene.skipping ? SKIP_SCENE_SPEED : 1;
    if (menuOpen && gameMode !== 'online') return 0;
    return skipping ? SKIP_SPEED : preferences().speed;
  };
  effect(() => {
    renderer.tween.timeScale = gameSpeed();
    sounds.muted = uiState.value.skipping;
    sounds.setVolume(preferences().volume);
  });
  bus.on('turnChanged', () => {
    const yours = state.isHumanTurn() && !rally.controls();
    if (uiState.value.skipping && (yours || state.gameMode === 'cvcpu')) patchUi({ skipping: false });
  });

  const clearDraftHighlights = () => renderer.highlights.clear();
  bus.on('draftStarted', clearDraftHighlights);
  bus.on('draftTurnChanged', () => {
    if (!state.draft.pendingClassKey) clearDraftHighlights();
  });
  bus.on('draftPickChosen', ({ placementTiles }) => {
    if (!placementTiles?.length) return;
    renderer.highlights.show(placementTiles, 'placement');
    if (!uiState.value.draft?.isHumanTurn) return;
    // Bring the base into view: its tiles can start well outside the screen.
    const middle = placementTiles[placementTiles.length >> 1];
    camera.centerOn(middle.gx, middle.gy);
  });
  bus.on('unitPlaced', clearDraftHighlights);
  bus.on('draftComplete', clearDraftHighlights);

  // CPU ownership is mode-aware (pvcpu: P2, cvcpu: both). Online players are never AI.
  const isCPU = (player) => state.isCPUPlayer(player);
  new DraftAI({ state, controller, bus, isCPU });
  new PlayingAI({ state, controller, bus, isCPU, speed: gameSpeed });

  // Recenter the camera on the active unit each turn.
  const recenter = ({ unit } = {}) => { if (unit) camera.centerOn(unit.x, unit.y); };
  bus.on('turnChanged', recenter);
  bus.on('playingStarted', recenter);
  bus.on('controlPassed', recenter);
  // Units that walk by themselves may go anywhere, so stay with them; your own go where you tapped.
  renderer.units.cameraFollow = (pos, walked) => {
    if (!cutscenes.playing) camera.follow(pos, walked, state.isHumanTurn() && !rally.controls() ? 'loose' : 'close');
  };

  // Draft finished -> battle-start splash -> begin playing (unless the player left).
  let battleStartTimer = null;
  bus.on('draftComplete', () => {
    patchUi({ battleStart: true, draft: null });
    net?.netplay.hold(); // the opponent's battle may start a moment sooner
    battleStartTimer = setTimeout(() => {
      controller.startPlaying();
      net?.netplay.markReady();
      patchUi({ battleStart: false });
    }, BATTLE_START_MS);
  });

  // --- Enemy range overlay ---
  const refreshDanger = () => {
    const show = uiState.value.danger && state.phase === 'playing';
    const side = state.isHumanTurn() ? state.currentPlayer : state.localPlayerNumber;
    renderer.highlights.showDanger(show ? threatenedTiles(state, state.getLivingUnits().filter((u) => u.player !== side)) : []);
  };
  for (const type of ['turnChanged', 'actionResolved', 'unitDied', 'worldRebuilt', 'gameOver']) bus.on(type, refreshDanger);

  // --- Rally points: the current player's, or the other one's in a shared-screen match ---
  const refreshRally = () => {
    const views = state.phase === 'playing' ? rally.views() : [];
    renderer.highlights.showRally(views.find((v) => v.player === state.currentPlayer) ?? views[0]);
  };
  for (const type of ['rallyChanged', 'turnChanged', 'actionResolved', 'unitDied']) bus.on(type, refreshRally);

  // Watch mode (cvcpu) can run a series of games for balance stats.
  let seriesCfg = null;
  let seriesTotal = 1;
  let seriesPlayed = 0;
  let seriesTimer = null;

  function clearSeriesTimer() {
    if (seriesTimer != null) {
      clearTimeout(seriesTimer);
      seriesTimer = null;
    }
  }

  /** Stop whatever is still running from the match on screen. */
  function leaveMatch() {
    clearTimeout(battleStartTimer);
    cutscenes.stop();
    rally.reset();
    patchUi({ menuOpen: false, battleStart: false, skipping: false, actionPreview: null, previewUnit: null, danger: false });
  }

  let lastMatch = null;

  function startMatch(cfg, { continueSeries = false } = {}) {
    clearSeriesTimer();
    leaveMatch();
    lastMatch = cfg;
    editor.setEnabled(false);
    input.enabled = true;
    state.gameMode = cfg.mode;
    state.story = null;
    state.aiDifficulty = cfg.aiDifficulty || DEFAULT_AI_DIFFICULTY;
    state.aiDraftPreference = cfg.aiDraftPreference || 'auto';
    const seed = cfg.seed != null ? cfg.seed : (Date.now() >>> 0);

    if (cfg.mode === 'cvcpu') {
      if (!continueSeries) {
        seriesCfg = { ...cfg };
        delete seriesCfg.seed;
        seriesTotal = Math.max(1, Number(cfg.numGames) || 1);
        seriesPlayed = 0;
        resetClassRecord();
      }
    } else {
      seriesCfg = null;
      seriesTotal = 1;
      seriesPlayed = 0;
    }

    const isShort = (cfg.mode === 'pvp' || cfg.mode === 'online') && cfg.mapMode === 'short';
    const armySize = Math.min(cfg.numUnits || DEFAULT_SETTINGS.draftPicksPerPlayer, MAX_UNITS_PER_ARMY);
    state.settings = createSettings({
      gridW: isShort ? 27 : (cfg.gridW || DEFAULT_SETTINGS.gridW),
      gridH: isShort ? 15 : (cfg.gridH || DEFAULT_SETTINGS.gridH),
      centerPlazaRadius: isShort ? 0.35 : (cfg.centerPlazaRadius || DEFAULT_SETTINGS.centerPlazaRadius),
      maxTurns: isShort ? turnLimit(armySize, SHORT_MAP.maxTurns) : (cfg.maxTurns || turnLimit(armySize)),
      draftPicksPerPlayer: armySize,
      moveDurationMs: cfg.moveDurationMs != null ? cfg.moveDurationMs : DEFAULT_SETTINGS.moveDurationMs,
    });

    state.rng.reseed(seed);
    state.clearUnits();
    state.world = createWorld({
      w: state.settings.gridW,
      h: state.settings.gridH,
      centerPlazaRadius: state.settings.centerPlazaRadius,
      seed,
    });
    renderer.view.setWorld(state.world);
    bus.emit('worldRebuilt', {});
    input.clearSelection();

    patchUi({ screen: 'game', phase: 'draft', gameMode: cfg.mode, gameOver: null, battleStart: false, previewUnit: null, story: null });
    startDraft(controller.ctx);
  }

  /** Put a story stage on the board, with the units its map brings. */
  function setStage(stage) {
    clearSeriesTimer();
    leaveMatch();
    seriesCfg = null;
    editor.setEnabled(false);
    input.enabled = true;
    teardownNet();

    const stageIndex = getStageIndex(stage.id);
    const seed = Date.now() >>> 0;
    state.gameMode = 'story';
    state.story = {
      stageId: stage.id,
      stageIndex,
      objectives: stage.objectives || { win: [{ type: 'eliminate' }], lose: [] },
    };
    state.aiDifficulty = uiState.value.storyDifficulty;
    state.aiDraftPreference = 'auto';
    state.playerNames = { 1: 'You', 2: 'Enemy' };
    state.localPlayerNumber = 1;

    state.settings = createSettings({
      gridW: stage.map.w,
      gridH: stage.map.h,
      maxTurns: stageTurns(stage, state.aiDifficulty),
      draftPicksPerPlayer: stage.maxPlayerUnits || DEFAULT_SETTINGS.draftPicksPerPlayer,
      moveDurationMs: DEFAULT_SETTINGS.moveDurationMs,
    });

    state.rng.reseed(seed);
    state.clearUnits();
    renderer.units.clear();
    state.world = stageWorld(stage);
    renderer.view.setWorld(state.world);
    bus.emit('worldRebuilt', {});
    addMapUnits(state, { ...stage.map, units: stageUnits(stage, state.aiDifficulty) }).forEach((unit) => renderer.units.addUnit(unit));
    renderer.units.updateBorders();
    input.clearSelection();

    patchUi({
      screen: 'game',
      phase: 'draft',
      gameMode: 'story',
      gameOver: null,
      battleStart: false,
      previewUnit: null,
      story: {
        stageId: stage.id,
        stageIndex,
        objectives: [],
      },
    });
  }

  function startStage(stageId) {
    const stage = getStageById(stageId);
    if (!stage) return;
    setStage(stage);
    tellStory(stage, 'before', () => {
      startDraft(controller.ctx, {
        players: [1],
        picksPerPlayer: stage.maxPlayerUnits,
        classPool: resolveClassPool(stage.classPool),
      });
      camera.centerOn(Math.floor(state.world.w / 2), Math.floor(state.world.h / 2));
    });
  }

  // --- Cutscenes: each plays by itself the first time the player gets there ---

  /** @param {'before'|'after'} part */
  function playScene(stage, part, next, hush = 0) {
    input.enabled = false;
    cutscenes.play(CUTSCENES[stage.id][part], {
      title: part === 'before' ? { over: `Stage ${getStageIndex(stage.id) + 1}`, name: stage.name } : null,
      emptied: part === 'after',
      hush,
      next() {
        input.enabled = true;
        patchUi({ seenScenes: markSceneSeen(`${stage.id}/${part}`) });
        next?.();
      },
    });
  }

  /** Play a scene unless the player knows it, or there is none; `next` follows either way. */
  function tellStory(stage, part, next, hush) {
    const known = uiState.value.seenScenes.includes(`${stage.id}/${part}`) || !CUTSCENES[stage.id]?.[part];
    if (known) next?.();
    else playScene(stage, part, next, hush);
  }

  // After the store's own listener, so the results wait behind the scene.
  bus.on('gameOver', ({ outcome, stageId }) => {
    if (outcome === 'win' && stageId) tellStory(getStageById(stageId), 'after', null, AFTERMATH_MS);
  });

  // After a watch-mode game ends, brief pause then start the next (if any).
  bus.on('gameOver', () => {
    if (state.gameMode !== 'cvcpu' || !seriesCfg) return;
    seriesPlayed++;
    const more = seriesPlayed < seriesTotal;
    if (more) {
      const go = uiState.value.gameOver;
      if (go) patchUi({ gameOver: { ...go, classRecord: null } });
      clearSeriesTimer();
      seriesTimer = setTimeout(() => {
        seriesTimer = null;
        startMatch({ ...seriesCfg }, { continueSeries: true });
      }, 2000);
    }
  });

  function toModeSelect() {
    clearSeriesTimer();
    leaveMatch();
    seriesCfg = null;
    seriesTotal = 1;
    seriesPlayed = 0;
    state.phase = 'draft';
    state.story = null;
    editor.setEnabled(false);
    input.enabled = true;
    input.clearSelection();
    renderer.units.clear();
    state.clearUnits();
    patchUi({ screen: 'mode-select', gameOver: null, battleStart: false, draft: null, previewUnit: null, selectedUnit: null, editor: null, story: null });
  }

  function downloadMapJson(map) {
    const blob = new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safe = String(map.name || 'map').replace(/[^\w-]+/g, '_').slice(0, 40);
    a.href = url;
    a.download = `${safe || 'map'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // --- Online (WebRTC copy/paste signaling) ---
  // The sim is deterministic and intent-driven, so online play just needs both
  // peers to apply the same intents against the same seed. The host picks the seed
  // and match config and embeds them in the offer code; the guest echoes its name
  // in the reply code. On connect, both build the identical match.
  let net = null; // { transport, netplay, clock }
  let onlineCfg = null;
  let onlineSeed = 0;
  let onlineName = '';
  let onlineHostName = 'Player 1';
  let onlineGuestName = 'Player 2';

  function teardownNet() {
    net?.clock?.stop();
    net?.transport.close();
    net = null;
    outboundDispatch = (intent) => controller.dispatch(intent);
  }

  function startOnlineMatch(localPlayerNumber, names) {
    state.localPlayerNumber = localPlayerNumber;
    state.playerNames = { 1: names[1] || 'Player 1', 2: names[2] || 'Player 2' };
    outboundDispatch = (intent) => net.netplay.sendLocal(intent);
    startMatch({ mode: 'online', mapMode: onlineCfg.mapMode, numUnits: onlineCfg.numUnits, seed: onlineSeed });
    net.netplay.markReady();
    patchUi({ online: null });
  }

  function onOnlineConnected(localPlayerNumber, names) {
    net.netplay = new NetPlay({ transport: net.transport, controller, localPlayerNumber, onOutOfStep: endConnection });
    net.clock = new TurnClock({ state, bus, netplay: net.netplay, onChange: (clock) => patchUi({ clock }) });
    startOnlineMatch(localPlayerNumber, names);
  }

  /** Hang up, which tells the opponent as well. */
  function endConnection() {
    net.transport.close();
    onOnlineClosed();
  }

  /** The connection is gone: say so on the connect screen, or end the match that was going on. */
  function onOnlineClosed() {
    net?.clock?.stop();
    const { online, screen, gameOver } = uiState.value;
    if (online?.view === 'lost') return;
    if (online) patchUi({ online: { ...online, waiting: false, error: 'Connection lost.' } });
    else if (screen === 'game' && !gameOver) patchUi({ online: { view: 'lost', error: '' } });
  }

  actions.onlineStart = (cfg) => {
    onlineCfg = cfg;
    teardownNet();
    patchUi({ online: { view: 'menu', error: '' } });
  };

  actions.onlineCancel = () => {
    teardownNet();
    patchUi({ online: null });
  };

  actions.onlineHost = async (name) => {
    onlineName = name || 'Player 1';
    onlineSeed = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
    const transport = new Transport();
    net = { transport, netplay: null };
    transport.onOpen = () => onOnlineConnected(1, { 1: onlineName, 2: onlineGuestName });
    transport.onClose = onOnlineClosed;
    try {
      const sdp = await transport.createOffer();
      const offer = btoa(JSON.stringify({ sdp, seed: onlineSeed, cfg: onlineCfg, name: onlineName }));
      patchUi({ online: { view: 'hosting', offer, error: '' } });
    } catch (err) {
      patchUi({ online: { view: 'menu', error: err.message || 'Failed to create offer.' } });
    }
  };

  actions.onlineHostConnect = async (replyCode) => {
    if (!net || !net.transport) return;
    try {
      const { sdp, name } = JSON.parse(atob(String(replyCode).trim()));
      onlineGuestName = name || 'Player 2';
      const cur = uiState.value.online || {};
      patchUi({ online: { ...cur, error: '', waiting: true } });
      await net.transport.acceptAnswer(sdp);
    } catch (err) {
      const cur = uiState.value.online || {};
      patchUi({ online: { ...cur, waiting: false, error: err.message || 'Invalid reply code.' } });
    }
  };

  actions.onlineJoin = async (offerCode, name) => {
    onlineName = name || 'Player 2';
    try {
      const parsed = JSON.parse(atob(String(offerCode).trim()));
      onlineSeed = parsed.seed;
      onlineCfg = parsed.cfg || { mapMode: 'long', numUnits: DEFAULT_SETTINGS.draftPicksPerPlayer };
      onlineHostName = parsed.name || 'Player 1';
      const transport = new Transport();
      net = { transport, netplay: null };
      transport.onOpen = () => onOnlineConnected(2, { 1: onlineHostName, 2: onlineName });
      transport.onClose = onOnlineClosed;
      const answerSdp = await transport.acceptOffer(parsed.sdp);
      const answer = btoa(JSON.stringify({ sdp: answerSdp, name: onlineName }));
      patchUi({ online: { view: 'joined', answer, error: '' } });
    } catch (err) {
      patchUi({ online: { view: 'joining', error: err.message || 'Invalid host code.' } });
    }
  };

  // Wire the UI action hub.
  actions.startMatch = (cfg) => startMatch(cfg);
  actions.toModeSelect = () => { teardownNet(); toModeSelect(); };
  actions.openStorySelect = () => {
    teardownNet();
    leaveMatch();
    state.phase = 'draft';
    clearSeriesTimer();
    seriesCfg = null;
    editor.setEnabled(false);
    input.enabled = true;
    input.clearSelection();
    renderer.units.clear();
    state.clearUnits();
    state.story = null;
    patchUi({
      screen: 'story-select',
      gameOver: null,
      battleStart: false,
      draft: null,
      previewUnit: null,
      selectedUnit: null,
      editor: null,
      story: null,
      unlockedStageIndex: getUnlockedStageIndex(),
    });
  };
  actions.startStage = (stageId) => startStage(stageId);
  actions.watchScenes = (stageId) => {
    const stage = getStageById(stageId);
    const won = getUnlockedStageIndex() > getStageIndex(stageId) || !!uiState.value.stars[stageId];
    setStage(stage);
    playScene(stage, 'before', () => {
      if (won) playScene(stage, 'after', actions.openStorySelect);
      else actions.openStorySelect();
    });
  };
  actions.nextLine = () => cutscenes.next();
  actions.skipCutscene = () => cutscenes.skip();
  actions.setStoryDifficulty = (level) => patchUi({ storyDifficulty: saveStoryDifficulty(level) });
  actions.retryStage = () => {
    const id = state.story?.stageId || uiState.value.gameOver?.stageId;
    if (id) startStage(id);
  };
  actions.nextStage = () => {
    const go = uiState.value.gameOver;
    const idx = go?.nextStageIndex != null
      ? go.nextStageIndex
      : (state.story ? state.story.stageIndex + 1 : -1);
    const next = STAGES[idx];
    if (next) startStage(next.id);
    else actions.openStorySelect();
  };
  actions.draftPick = (classKey) => {
    if (state.gameMode === 'online' && controller.currentDraftPlayer !== state.localPlayerNumber) return;
    send({ type: 'draftPick', classKey });
  };
  actions.attack = () => input.enterAttackMode();
  actions.skill = (index) => input.enterSkillMode(index);
  actions.endTurn = () => input.endTurn();
  actions.confirmFacing = () => input.confirmFacing();
  actions.undoMove = () => input.undoMove();
  actions.confirmAction = () => input.commitFocused();
  actions.cancel = () => input.cancel();
  actions.planRally = () => input.enterRallyMode();
  actions.startRally = () => rally.confirm();
  actions.toggleRallyUnit = (player, unitId) => rally.toggle(player, unitId);
  actions.stopRally = (player) => rally.stop(player);
  actions.openSkills = () => {
    const { isHumanTurn, actionState, availableSkills, skillsOpen } = uiState.value;
    if (isHumanTurn && !actionState.hasAttacked && availableSkills.length) patchUi({ skillsOpen: !skillsOpen });
  };
  actions.toggleDanger = () => { patchUi({ danger: !uiState.value.danger }); refreshDanger(); };
  actions.followUnit = (unitId, el) => renderer.tags.follow(unitId, el);
  actions.previewDamage = (unitId, hpAfter) => renderer.tags.preview(unitId, hpAfter);
  actions.setPreference = (key, value) => patchUi({ preferences: savePreferences({ ...preferences(), [key]: value }) });
  actions.toggleMusic = () => actions.setPreference('musicVolume', preferences().musicVolume > 0 ? 0 : DEFAULTS.musicVolume);
  actions.cycleSpeed = () => actions.setPreference('speed', preferences().speed === 2 ? 1 : 2);
  actions.skipTurn = () => patchUi({ skipping: true });
  actions.playSound = (name) => sounds.play(name);

  // --- Match menu ---
  actions.openMenu = () => patchUi({ menuOpen: true });
  actions.closeMenu = () => patchUi({ menuOpen: false });
  actions.restart = () => (state.story ? startStage(state.story.stageId) : startMatch(lastMatch));
  actions.quit = () => (state.story ? actions.openStorySelect() : actions.toModeSelect());

  new KeyboardController({
    input, state, view: renderer.view, camera, actions,
    isPlaying: () => uiState.value.screen === 'game' && !uiState.value.menuOpen && !uiState.value.gameOver && !cutscenes.playing,
    describe: (tile) => patchUi({ cursorText: describeTile(state, input, tile) }),
  });

  actions.openEditor = () => {
    teardownNet();
    clearSeriesTimer();
    seriesCfg = null;
    state.story = null;
    input.clearSelection();
    input.enabled = false;
    renderer.units.clear();
    state.clearUnits();
    patchUi({
      screen: 'editor',
      gameOver: null,
      battleStart: false,
      draft: null,
      previewUnit: null,
      selectedUnit: null,
      editor: {},
      story: null,
    });
    editor.open(DEFAULT_SETTINGS.gridW, DEFAULT_SETTINGS.gridH);
    camera.centerOn(Math.floor(state.world.w / 2), Math.floor(state.world.h / 2));
  };
  actions.closeEditor = () => {
    editor.setEnabled(false);
    toModeSelect();
  };
  actions.editorSetTool = (tool) => editor.setTool(tool);
  actions.editorSetTileType = (t) => editor.setTileType(t);
  actions.editorSetHeight = (h) => editor.setHeight(h);
  actions.editorSetUnitPlayer = (p) => editor.setUnitPlayer(p);
  actions.editorSetUnitClass = (classKey) => editor.setUnitClass(classKey);
  actions.editorSetUnitLevel = (level) => editor.setUnitLevel(level);
  actions.editorSetUnitFacing = (facing) => editor.setUnitFacing(facing);
  actions.editorSetName = (name) => editor.setMapName(name);
  actions.editorResize = (w, h) => editor.resize(w, h);
  actions.editorNew = () => editor.newBlank();
  actions.editorSave = () => downloadMapJson(editor.serialize());
  actions.editorLoad = (map) => {
    try {
      editor.load(map);
    } catch (err) {
      patchUi({ editor: { ...(uiState.value.editor || {}), error: err.message || 'Invalid map.' } });
    }
  };
  actions.editorError = (msg) => {
    patchUi({ editor: { ...(uiState.value.editor || {}), error: msg || 'Error.' } });
  };

  patchUi({ screen: 'mode-select' });
  bindBattleView();
  bindStayAwake();
  endLoading(renderer.view.terrainReady);
}

await stylesReady(); // the board takes its size from them
main();
