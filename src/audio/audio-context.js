// The one Web Audio context behind the sound effects and the music.

let context = null;

/** Null where the browser has no Web Audio. */
export function audioContext() {
  const Context = window.AudioContext || window.webkitAudioContext;
  return (context ??= Context ? new Context() : null);
}

/** Browsers only allow sound after the first press or tap. Which one counts differs, so each gets a try. */
export function onFirstGesture(start) {
  for (const type of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(type, start, { once: true });
}
