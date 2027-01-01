// Mutable action hub the Lit UI calls into. main.js populates these once the game
// controller, input controller, and match lifecycle are wired. Keeping them in one
// place avoids threading callbacks through every component.

export const actions = {
  /** Start a match from the mode-select screen. cfg = { mode, settings, ... }. */
  startMatch: (_cfg) => {},
  /** Return to the mode-select screen. */
  toModeSelect: () => {},
  /** Open the story level-select screen. */
  openStorySelect: () => {},
  /** Choose the CPU strength for story stages. */
  setStoryDifficulty: (_level) => {},
  /** Start a story stage by id. */
  startStage: (_stageId) => {},
  /** Retry the current story stage. */
  retryStage: () => {},
  /** Advance to the next unlocked story stage. */
  nextStage: () => {},
  /** Watch a stage's cutscenes without playing it. */
  watchScenes: (_stageId) => {},
  /** Cutscene: the line has been read. */
  nextLine: () => {},
  skipCutscene: () => {},
  /** Draft: choose a class. */
  draftPick: (_classKey) => {},
  /** Turn menu: enter attack targeting. */
  attack: () => {},
  /** Turn menu: enter skill targeting by available-skill index. */
  skill: (_index) => {},
  /** Turn menu: open or close the skill list. */
  openSkills: () => {},
  /** Carry out the action being previewed. */
  confirmAction: () => {},
  /** Take back the active unit's move. */
  undoMove: () => {},
  /** Turn menu: end the current unit's turn. */
  endTurn: () => {},
  /** Accept the direction the active unit is facing. */
  confirmFacing: () => {},
  /** Leave attack or skill targeting, or the rally plan. */
  cancel: () => {},

  // --- Rally: chosen units gather at one spot ---
  /** Turn menu: choose who gathers where. */
  planRally: () => {},
  startRally: () => {},
  /** Put a unit in the rally or take it out. */
  toggleRallyUnit: (_player, _unitId) => {},
  stopRally: (_player) => {},

  /** Show or hide the tiles enemies could strike. */
  toggleDanger: () => {},
  /** Keep an element beside a unit on the board (null lets go). */
  followUnit: (_unitId, _el) => {},
  /** Show the HP a unit would be left with on its bar (null clears it). */
  previewDamage: (_unitId, _hpAfter) => {},

  // --- Match menu and preferences ---
  openMenu: () => {},
  closeMenu: () => {},
  restart: () => {},
  quit: () => {},
  setPreference: (_key, _value) => {},
  toggleMusic: () => {},
  cycleSpeed: () => {},
  /** Fast-forward to the player's next turn. */
  skipTurn: () => {},
  playSound: (_name) => {},

  // --- Online (WebRTC copy/paste signaling) ---
  /** Open the online connect overlay for the given match config. */
  onlineStart: (_cfg) => {},
  /** Host: create an offer code for the given player name. */
  onlineHost: (_name) => {},
  /** Host: apply the guest's reply code to complete the connection. */
  onlineHostConnect: (_replyCode) => {},
  /** Guest: consume the host's offer code and produce a reply code. */
  onlineJoin: (_offerCode, _name) => {},
  /** Close the connect overlay and tear down any pending connection. */
  onlineCancel: () => {},

  // --- Map editor ---
  openEditor: () => {},
  closeEditor: () => {},
  editorSetTool: (_tool) => {},
  editorSetTileType: (_t) => {},
  editorSetHeight: (_h) => {},
  editorSetUnitPlayer: (_p) => {},
  editorSetUnitClass: (_classKey) => {},
  editorSetUnitLevel: (_level) => {},
  editorSetUnitFacing: (_facing) => {},
  editorSetName: (_name) => {},
  editorResize: (_w, _h) => {},
  editorNew: () => {},
  editorSave: () => {},
  editorLoad: (_map) => {},
  editorError: (_msg) => {},
};
