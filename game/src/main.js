// Bootstrap for SPLICE!: build the game from the URL's seed, stage a screenshot scene
// when ?shot= is present, and hand input + rendering to their modules.

import { createGame } from './state.js';
import { renderAll } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const game = createGame(seed);
if (shot !== null) {
  stageShot(shot, game);
}
renderAll(game);
wireInput(game);
