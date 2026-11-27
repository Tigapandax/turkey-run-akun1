// The road the turkey runs: three stages from farmyard to kitchen, and the
// obstacles and treats that appear on it. Distances are in metres; the
// screen scrolls at 50 pixels per metre.

import { chance, pick, range } from './rng.js';

export const STAGE_LENGTH = 1000;
export const PX_PER_M = 50;

export const STAGES = [
  { name: 'Farmyard', from: 0, to: 300 },
  { name: 'The Barn', from: 300, to: 650 },
  { name: 'The Kitchen', from: 650, to: 1000 },
];

export function stageAt(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}

// One thing on the road: an obstacle to clear or a treat to grab.
// x is in world pixels; y is the ground line it stands on.
export function makeEntity(kind, x, rng) {
  const base = { kind, x, taken: false, seed: rng() };
  if (kind === 'fence') return { ...base, w: 30, h: 40, y: 452 };
  if (kind === 'hay') return { ...base, w: 48, h: 34, y: 452 };
  if (kind === 'oven') return { ...base, w: 64, h: 58, y: 452 };
  if (kind === 'knife') return { ...base, w: 40, h: 12, y: 424, spin: 0 };
  if (kind === 'corn') return { ...base, w: 18, h: 26, y: 420 };
  if (kind === 'pie') return { ...base, w: 30, h: 16, y: 424 };
  return { ...base, w: 16, h: 26, y: 414 }; // feather
}

// Pick the next thing to appear ahead, harder as the stages go on.
export function nextSpawn(rng, stageIndex) {
  const table =
    stageIndex === 0
      ? ['fence', 'fence', 'hay', 'corn', 'corn', 'knife']
      : stageIndex === 1
        ? ['fence', 'hay', 'hay', 'oven', 'knife', 'corn', 'pie']
        : ['oven', 'oven', 'knife', 'knife', 'hay', 'fence', 'corn', 'feather'];
  const kind = pick(rng, table);
  const gap = kind === 'corn' || kind === 'pie' || kind === 'feather' ? range(rng, 260, 380) : range(rng, 380, 560);
  return { kind, gap };
}

// A little cluster of corn after an obstacle, as a reward for clearing it.
export function cornTrail(rng, x) {
  const out = [];
  const n = 3;
  for (let i = 0; i < n; i++) {
    out.push(makeEntity('corn', x + 90 + i * 46, rng));
  }
  if (chance(rng, 0.22)) out.push(makeEntity('pie', x + 90 + n * 46, rng));
  return out;
}
