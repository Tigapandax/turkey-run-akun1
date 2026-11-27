// Gobble Run's front door: the canvas, the frame loop, keyboard and mouse,
// and the drawing order. The rules live in rules.js, the pictures in art.js.

import { GROUND_Y, TURKEY_X, doJump, doSlide, newRun, startRun, update } from './rules.js';
import { drawBackdrop, drawCorn, drawEnd, drawFarmer, drawFeather, drawFence, drawHay, drawHud, drawKnife, drawOven, drawPie, drawTitle, drawTurkey, lookFor } from './art.js';
import { gobble, isMuted, playEvent, setMuted } from './audio.js';
import { applyShot } from './stage.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const W = 960;
const H = 540;

const params = new URLSearchParams(window.location.search);
let state = newRun(Number(params.get('seed') || 7));
let best = 0;
try {
  best = Number(window.localStorage.getItem('gobble-run-best') || 0) || 0;
} catch {
  best = 0;
}
state.best = best;

const frozen = applyShot(state, params);

function announce(text) {
  if (status) status.textContent = text;
}

function drawWorld() {
  const look = lookFor(state.stageIndex);
  drawBackdrop(ctx, look, state.distance * 50, state.time);
  // Entities, back to front by x.
  const sorted = [...state.entities].sort((a, b) => a.x - b.x);
  for (const e of sorted) {
    const sx = e.x;
    if (e.kind === 'fence') drawFence(ctx, sx, e.y, e.w);
    else if (e.kind === 'hay') drawHay(ctx, sx, e.y, e.w);
    else if (e.kind === 'oven') drawOven(ctx, sx, e.y);
    else if (e.kind === 'knife') drawKnife(ctx, sx + e.w / 2, e.y, e.spin || 0);
    else if (e.kind === 'corn') drawCorn(ctx, sx + e.w / 2, e.y - 6, Math.sin(state.time * 5 + e.seed * 9) * 3);
    else if (e.kind === 'pie') drawPie(ctx, sx + e.w / 2, e.y - 4, Math.sin(state.time * 4 + e.seed * 7) * 3);
    else if (e.kind === 'feather') drawFeather(ctx, sx + e.w / 2, e.y - 6, Math.sin(state.time * 6 + e.seed * 5) * 4);
  }
  // The farmer runs behind, his gap shown in metres. turkeyY is the
  // turkey's feet, so the drawings sit 24 px above their y.
  const farmerX = TURKEY_X - 40 - state.farmerGap * 2.4;
  drawFarmer(ctx, Math.max(farmerX, -30), GROUND_Y - 24, 1, state.legPhase * 1.15);
  drawTurkey(ctx, TURKEY_X, state.turkeyY - 24, 1, state.legPhase, state.sliding);
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(232,69,44,${state.flash * 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  if (state.mode === 'title') {
    const look = lookFor(0);
    drawBackdrop(ctx, look, 0, state.time);
    drawTurkey(ctx, 240, GROUND_Y - 40, 1.5, state.time * 4, false);
    drawFarmer(ctx, 120, GROUND_Y - 24, 1, state.time * 4.6);
    drawTitle(ctx, best);
    return;
  }
  drawWorld();
  drawHud(ctx, state);
  if (state.mode === 'caught' || state.mode === 'escaped') {
    drawEnd(ctx, state);
  }
}

function drainEvents() {
  for (const event of state.events) {
    playEvent(event);
    if (event === 'caught' || event === 'escaped') {
      const done = Math.floor(state.distance);
      if (done > best) {
        best = done;
        try {
          window.localStorage.setItem('gobble-run-best', String(best));
        } catch {
          // Storage may be unavailable; the best distance is a nicety.
        }
      }
      announce(event === 'escaped' ? `Escaped! Score ${state.score}.` : `Caught at ${done} metres. Score ${state.score}.`);
    }
  }
  state.events.length = 0;
}

function begin() {
  if (state.mode === 'title' || state.mode === 'caught' || state.mode === 'escaped') {
    state = startRun(state);
    state.best = best;
    announce('Run! Jump the fences, slide under the knives.');
    gobble();
  }
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key;
  if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
    event.preventDefault();
    if (state.mode === 'play') doJump(state);
    else begin();
  } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
    event.preventDefault();
    doSlide(state);
  } else if (key === 'Enter') {
    begin();
  } else if (key === 'p' || key === 'P') {
    if (state.mode === 'play') {
      state.mode = 'paused';
      announce('Paused. Press P to keep running.');
    } else if (state.mode === 'paused') {
      state.mode = 'play';
    }
  } else if (key === 'm' || key === 'M') {
    setMuted(!isMuted());
  }
});

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  if (state.mode === 'play') doJump(state);
  else begin();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'play') update(state, dt);
  if (state.mode === 'title' || state.mode === 'paused') state.time += dt;
  drainEvents();
  draw();
  requestAnimationFrame(frame);
}

// One frame immediately, so a screenshot taken on load already shows the game.
draw();
if (!frozen) requestAnimationFrame(frame);
