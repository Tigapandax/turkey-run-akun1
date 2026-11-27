// The rules of Gobble Run: gravity, jumping and sliding, the farmer
// closing in, lives, score and the win at 1000 metres. Pure logic — no
// drawing here, so it can be tested headlessly.

import { mulberry32 } from './rng.js';
import { PX_PER_M, STAGE_LENGTH, cornTrail, makeEntity, nextSpawn, stageAt } from './world.js';

export const GRAVITY = 2350;
export const JUMP_VELOCITY = -1100;
export const GROUND_Y = 452;
export const TURKEY_X = 210;

export function newRun(seed) {
  const rng = mulberry32(seed);
  const state = {
    mode: 'title',
    seed,
    rng,
    time: 0,
    distance: 0,
    speed: 250,
    score: 0,
    lives: 3,
    corn: 0,
    farmerGap: 26,
    turkeyY: GROUND_Y,
    turkeyVy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    legPhase: 0,
    entities: [],
    nextSpawnAt: 700,
    stageIndex: 0,
    stageName: 'Farmyard',
    best: 0,
    flash: 0,
    muted: false,
    events: [],
  };
  return state;
}

function turkeyBox(state) {
  if (state.sliding) return { x: TURKEY_X - 18, y: state.turkeyY - 26, w: 48, h: 26 };
  return { x: TURKEY_X - 18, y: state.turkeyY - 52, w: 38, h: 52 };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function startRun(state) {
  const fresh = newRun(state.seed);
  fresh.mode = 'play';
  fresh.best = state.best;
  fresh.muted = state.muted;
  return fresh;
}

export function doJump(state) {
  if (state.mode !== 'play') return;
  if (state.onGround) {
    state.turkeyVy = JUMP_VELOCITY;
    state.onGround = false;
    state.sliding = false;
    state.events.push('jump');
  }
}

export function doSlide(state) {
  if (state.mode !== 'play' || !state.onGround) return;
  state.sliding = true;
  state.slideTimer = 0.7;
}

export function update(state, dt) {
  if (state.mode !== 'play') return;
  state.time += dt;
  state.flash = Math.max(0, state.flash - dt);
  const speed = Math.min(520, 250 + state.distance * 0.27);
  state.speed = speed;
  state.distance += (speed * dt) / PX_PER_M;
  state.score = Math.floor(state.distance) + state.corn * 25;
  state.stageIndex = stageAt(state.distance);
  state.stageName = ['Farmyard', 'The Barn', 'The Kitchen'][state.stageIndex];

  // The turkey's vertical motion.
  if (!state.onGround) {
    state.turkeyVy += GRAVITY * dt;
    state.turkeyY += state.turkeyVy * dt;
    if (state.turkeyY >= GROUND_Y) {
      state.turkeyY = GROUND_Y;
      state.turkeyVy = 0;
      state.onGround = true;
    }
  }
  if (state.sliding) {
    state.slideTimer -= dt;
    if (state.slideTimer <= 0) state.sliding = false;
  }
  state.legPhase += dt * (state.onGround ? speed / 26 : 6);

  // The farmer: he gains when the turkey stumbles, loses ground on a clean run.
  state.farmerGap = Math.min(30, state.farmerGap + dt * 0.5);
  if (state.farmerGap <= 0) {
    state.mode = 'caught';
    state.events.push('caught');
    return;
  }

  // Spawn what lies ahead. nextSpawnAt is a world position; convert it to
  // a screen position so the turkey (fixed at TURKEY_X) meets it on time.
  const aheadPx = state.distance * PX_PER_M + 1100;
  while (state.nextSpawnAt < aheadPx) {
    const pick_ = nextSpawn(state.rng, state.stageIndex);
    const screenX = state.nextSpawnAt - state.distance * PX_PER_M + TURKEY_X;
    const entity = makeEntity(pick_.kind, screenX, state.rng);
    state.entities.push(entity);
    if (pick_.kind === 'fence' || pick_.kind === 'hay' || pick_.kind === 'oven') {
      state.entities.push(...cornTrail(state.rng, screenX));
    }
    state.nextSpawnAt += pick_.gap;
  }

  // Move the world past the turkey and resolve what it meets.
  const scroll = speed * dt;
  const box = turkeyBox(state);
  const kept = [];
  for (const e of state.entities) {
    e.x -= scroll;
    if (e.kind === 'knife') e.spin += dt * 9;
    if (e.x < -120) continue;
    if (!e.taken) {
      const eb = { x: e.x, y: e.y - e.h, w: e.w, h: e.h };
      if (e.kind === 'corn' || e.kind === 'pie' || e.kind === 'feather') {
        if (overlaps(box, eb)) {
          e.taken = true;
          if (e.kind === 'corn') {
            state.corn += 1;
            state.events.push('corn');
          } else if (e.kind === 'pie') {
            state.corn += 2;
            state.events.push('pie');
          } else {
            state.lives = Math.min(3, state.lives + 1);
            state.events.push('feather');
          }
          continue;
        }
      } else if (overlaps(box, eb)) {
        e.taken = true;
        state.lives -= 1;
        state.farmerGap -= 7;
        state.flash = 0.4;
        state.events.push('hit');
        if (state.lives <= 0 || state.farmerGap <= 0) {
          state.mode = 'caught';
          state.events.push('caught');
          return;
        }
        continue;
      }
    }
    kept.push(e);
  }
  state.entities = kept;

  if (state.distance >= STAGE_LENGTH) {
    state.mode = 'escaped';
    state.events.push('escaped');
  }
}
