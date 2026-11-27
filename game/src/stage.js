// Fixed scenes for the screenshots: ?shot=title|run|kitchen|win (with an
// optional ?seed=). Each one builds a deterministic world so the picture
// is the same every time it is taken, and freezes the game on that frame.

import { mulberry32 } from './rng.js';
import { GROUND_Y, JUMP_VELOCITY, TURKEY_X, newRun, update } from './rules.js';
import { makeEntity, stageAt } from './world.js';

function fillRun(state, seconds, seed) {
  state.mode = 'play';
  state.rng = mulberry32(seed);
  const step = 1 / 60;
  for (let t = 0; t < seconds; t += step) {
    // A steady player: jump whenever a fence, hay bale or oven is close,
    // slide when a knife is close.
    const near = state.entities.find((e) => (e.kind === 'fence' || e.kind === 'hay' || e.kind === 'oven') && e.x - TURKEY_X > 0 && e.x - TURKEY_X < 170);
    if (near && state.onGround) {
      state.turkeyVy = JUMP_VELOCITY;
      state.onGround = false;
    }
    update(state, step);
    if (state.mode !== 'play') break;
  }
}

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 7);
  if (shot === 'title') {
    state.mode = 'title';
    state.distance = 0;
    return true;
  }
  if (shot === 'run') {
    fillRun(state, 6, seed);
    // Freeze mid-run in the farmyard with the farmer in view.
    state.mode = 'play';
    state.farmerGap = 21;
    state.distance = Math.min(state.distance, 120);
    state.stageIndex = stageAt(state.distance);
    return true;
  }
  if (shot === 'kitchen') {
    fillRun(state, 26, seed);
    state.mode = 'play';
    state.distance = 700;
    state.stageIndex = 2;
    state.stageName = 'The Kitchen';
    state.farmerGap = 6;
    state.lives = 1;
    state.entities = state.entities.filter((e) => e.x > 60 && e.x < 940);
    if (!state.entities.some((e) => e.kind === 'oven')) {
      state.entities.push(makeEntity('oven', 640, mulberry32(seed + 3)));
    }
    if (!state.entities.some((e) => e.kind === 'knife')) {
      state.entities.push(makeEntity('knife', 500, mulberry32(seed + 4)));
    }
    return true;
  }
  if (shot === 'win') {
    state.mode = 'escaped';
    state.distance = 1000;
    state.score = 1120;
    state.corn = 9;
    state.lives = 2;
    state.turkeyY = GROUND_Y;
    // The escape happens at the far end of the kitchen, not the farmyard.
    state.stageIndex = 2;
    state.stageName = 'The Kitchen';
    return true;
  }
  if (shot === 'caught') {
    state.mode = 'caught';
    state.distance = 412;
    state.score = 437;
    state.corn = 1;
    state.lives = 0;
    state.farmerGap = 0;
    return true;
  }
  return false;
}
