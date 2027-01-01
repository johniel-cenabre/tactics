/** Whether a cutscene has the screen to itself. Once the curtain lifts again, the next screen takes over. */
export function inCutscene({ cutscene }) {
  return !!cutscene && !cutscene.leaving;
}
