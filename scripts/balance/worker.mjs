// Plays the games it is handed, one at a time, on its own CPU core.

import { parentPort } from 'node:worker_threads';
import { playMatch } from '../ai/match.mjs';
import { recordMatch } from './recorder.mjs';

parentPort.on('message', async ({ index, game }) => {
  let finish;
  const { winner } = await playMatch({ ...game, onReady: (match) => { finish = recordMatch(match); } });
  parentPort.postMessage({ index, result: { winner, ...finish() } });
});
