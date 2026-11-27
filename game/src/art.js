// All of Gobble Run's pictures, drawn with canvas paths: the turkey, the
// farmer, the farmyard-to-kitchen scenery, the obstacles and the screens.
// Nothing here is loaded from a file; every shape is code.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;

const STAGE_LOOK = [
  { name: 'Farmyard', skyTop: '#8ec9ee', skyBot: '#fde8b0', sun: '#fff3b0', hill: '#7fae5a', hill2: '#67994a', ground: '#b98a4a', dirt: '#a1763a' },
  { name: 'The Barn', skyTop: '#e8956b', skyBot: '#f7cf8e', sun: '#ffdf9e', hill: '#8a6f4d', hill2: '#755f42', ground: '#a87c46', dirt: '#8f6836' },
  { name: 'The Kitchen', skyTop: '#3c2a52', skyBot: '#8a4a5e', sun: '#ffd9a0', hill: '#4a3550', hill2: '#3d2c44', ground: '#7c5a3c', dirt: '#68492f' },
];

export function lookFor(stageIndex) {
  return STAGE_LOOK[Math.min(stageIndex, STAGE_LOOK.length - 1)];
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// The turkey: a plump brown bird with a fanned tail, a red wattle and
// two scrambling legs. `phase` drives the leg swing; `slide` flattens it.
export function drawTurkey(ctx, x, y, s, phase, slide) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (slide) ctx.scale(1.25, 0.62);
  const legSwing = Math.sin(phase) * 7;
  // Tail fan.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-16, -8);
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, -16, 6, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-16, -8);
    ctx.rotate(i * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -15, 4, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(-4 + legSwing, 24);
  ctx.moveTo(6, 12);
  ctx.lineTo(6 - legSwing, 24);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, 0, 0, 22, 17);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, -2, -3, 17, 12);
  // Wing.
  ctx.fillStyle = '#5a3a1c';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 12, 7, -0.5 + Math.sin(phase * 0.5) * 0.12, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle, eye.
  ctx.fillStyle = '#7a4a26';
  circle(ctx, 18, -16, 9);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.lineTo(36, -14);
  ctx.lineTo(26, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(24, -8, 3, 6, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  circle(ctx, 20, -19, 2.6);
  ctx.fillStyle = '#1d1d1d';
  circle(ctx, 21, -19, 1.3);
  ctx.restore();
}

// The farmer: overalls, a straw hat and a carving knife, always a few
// metres behind the turkey. `phase` swings his legs as he runs.
export function drawFarmer(ctx, x, y, s, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const swing = Math.sin(phase) * 8;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 8);
  ctx.lineTo(-3 + swing, 24);
  ctx.moveTo(5, 8);
  ctx.lineTo(5 - swing, 24);
  ctx.stroke();
  ctx.fillStyle = '#4a6fa5';
  ctx.fillRect(-10, -14, 20, 24);
  ctx.fillStyle = '#3a5a8a';
  ctx.fillRect(-10, -14, 20, 7);
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 2, -22, 8);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(2, -28, 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-6, -36, 16, 8);
  // Carving knife held high.
  ctx.save();
  ctx.translate(12, -12);
  ctx.rotate(-0.7 + Math.sin(phase * 0.5) * 0.1);
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(0, 0, 4, 10);
  ctx.fillStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(4, -14);
  ctx.lineTo(4, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawFencePost(ctx, x, y, h) {
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 3, y - h, 6, h);
  ctx.beginPath();
  ctx.moveTo(x - 4, y - h);
  ctx.lineTo(x, y - h - 6);
  ctx.lineTo(x + 4, y - h);
  ctx.closePath();
  ctx.fill();
}

export function drawFence(ctx, x, y, w) {
  drawFencePost(ctx, x, y, 34);
  drawFencePost(ctx, x + w, y, 34);
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x, y - 30, w, 5);
  ctx.fillRect(x, y - 16, w, 5);
}

export function drawHay(ctx, x, y, w) {
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 14, w / 2, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b07f2a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + i * 8, y - 26);
    ctx.lineTo(x + w / 2 + i * 8, y - 4);
    ctx.stroke();
  }
}

export function drawOven(ctx, x, y) {
  ctx.fillStyle = '#3d3d3d';
  ctx.fillRect(x, y - 56, 62, 56);
  ctx.fillStyle = '#222';
  ctx.fillRect(x + 8, y - 46, 46, 30);
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 18);
  ctx.lineTo(x + 22, y - 40);
  ctx.lineTo(x + 30, y - 18);
  ctx.lineTo(x + 38, y - 40);
  ctx.lineTo(x + 48, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 18);
  ctx.lineTo(x + 28, y - 32);
  ctx.lineTo(x + 34, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cfd6dd';
  ctx.fillRect(x + 50, y - 52, 14, 4);
}

export function drawKnife(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.fillStyle = '#5a3a1c';
  ctx.fillRect(-14, -3, 10, 6);
  ctx.fillStyle = '#dfe6ec';
  ctx.beginPath();
  ctx.moveTo(-4, -5);
  ctx.lineTo(16, 0);
  ctx.lineTo(-4, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae5a';
  ctx.beginPath();
  ctx.moveTo(-8, -10);
  ctx.lineTo(-14, -20);
  ctx.lineTo(-2, -14);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -10);
  ctx.lineTo(14, -20);
  ctx.lineTo(2, -14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawPie(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#c96a2b';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(8, 12);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7e3b0';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(10, -4);
  ctx.lineTo(-10, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = '#e8c33d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b08a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 16);
  ctx.stroke();
  ctx.restore();
}

// The scrolling scenery: sky, sun or moon, hills, a barn silhouette in
// the middle stage and a kitchen window glow in the last one.
export function drawBackdrop(ctx, look, distance, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, look.skyTop);
  sky.addColorStop(1, look.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = look.sun;
  circle(ctx, 810, 78, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const cloudX = (time * 12) % 1100;
  ellipse(ctx, 200 - cloudX * 0.4, 70, 46, 14);
  ellipse(ctx, 620 - cloudX * 0.3, 110, 56, 16);
  ellipse(ctx, 950 - cloudX * 0.35, 56, 40, 12);
  const off = (distance * 0.6) % 480;
  ctx.fillStyle = look.hill2;
  ctx.beginPath();
  ctx.moveTo(0, 340);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, 330 - Math.sin((x + off) * 0.012) * 26);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = look.hill;
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x <= VIEW_W; x += 60) {
    ctx.lineTo(x, 372 - Math.sin((x + off * 1.7) * 0.01) * 18);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  if (look.name === 'The Barn') {
    ctx.fillStyle = '#7a3a28';
    ctx.fillRect(700 - ((distance * 0.9) % 1200), 300, 150, 152);
    ctx.fillStyle = '#5e2c1e';
    ctx.beginPath();
    ctx.moveTo(690 - ((distance * 0.9) % 1200), 302);
    ctx.lineTo(775 - ((distance * 0.9) % 1200), 250);
    ctx.lineTo(860 - ((distance * 0.9) % 1200), 302);
    ctx.closePath();
    ctx.fill();
  }
  if (look.name === 'The Kitchen') {
    ctx.fillStyle = '#2c1c30';
    ctx.fillRect(0, 120, 130, 332);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(24, 160, 46, 60);
    ctx.fillRect(24, 250, 46, 60);
  }
  ctx.fillStyle = look.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = look.dirt;
  for (let i = 0; i < 24; i++) {
    const px = ((i * 173 - distance * 2.2) % (VIEW_W + 40) + VIEW_W + 40) % (VIEW_W + 40) - 20;
    ctx.fillRect(px, GROUND_Y + 14 + (i % 4) * 18, 26, 4);
  }
}

export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 14, 12, 330, 66, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${state.score}`, 28, 34);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`${Math.floor(state.distance)} m  ·  ${state.stageName}`, 28, 60);
  // Lives as little hearts.
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < state.lives ? '#e8452c' : 'rgba(255,255,255,0.35)';
    const hx = 372 + i * 30;
    ctx.beginPath();
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 9, 32, hx - 18, 40, hx, 52);
    ctx.bezierCurveTo(hx + 18, 40, hx + 9, 32, hx, 44);
    ctx.fill();
  }
  // Farmer gap meter.
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, VIEW_W - 214, 12, 200, 66, 10);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('FARMER', VIEW_W - 200, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(VIEW_W - 200, 44, 172, 10);
  ctx.fillStyle = state.farmerGap < 8 ? '#e8452c' : '#7fae5a';
  ctx.fillRect(VIEW_W - 200, 44, Math.max(4, (state.farmerGap / 30) * 172), 10);
  ctx.fillStyle = '#fff';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${Math.max(0, state.farmerGap).toFixed(0)} m behind`, VIEW_W - 200, 66);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,12,4,0.72)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#f2a541';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = '#5a3a1c';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', VIEW_W / 2, 120);
  ctx.fillStyle = '#d9382b';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Thanksgiving Breakout', VIEW_W / 2, 162);
  ctx.fillStyle = '#3a2410';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The farmer is coming. The oven is hot. The knife is sharp.', VIEW_W / 2, 210);
  ctx.fillText('Jump the fences and ovens — slide under the flying knives.', VIEW_W / 2, 238);
  ctx.fillText('Grab corn on the way. Reach the woods, 1000 m away, and live.', VIEW_W / 2, 266);
  panel(ctx, VIEW_W / 2 - 210, 300, 420, 92);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('SPACE / CLICK — jump', VIEW_W / 2, 330);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('↓ / S — slide      P — pause      M — sound', VIEW_W / 2, 364);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('Press ENTER or click to run!', VIEW_W / 2, 432);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`Best escape so far: ${best} m`, VIEW_W / 2, 470);
  }
}

export function drawEnd(ctx, state) {
  const won = state.mode === 'escaped';
  panel(ctx, VIEW_W / 2 - 300, 90, 600, 330, 18);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7fae5a' : '#e8452c';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 160);
  ctx.fillStyle = '#fff';
  ctx.font = '22px Georgia, serif';
  if (won) {
    ctx.fillText('The turkey made it to the woods —', VIEW_W / 2, 208);
    ctx.fillText('no Thanksgiving dinner this year!', VIEW_W / 2, 238);
  } else {
    ctx.fillText('The farmer caught up at the dinner table.', VIEW_W / 2, 208);
    ctx.fillText('The oven was already warm…', VIEW_W / 2, 238);
  }
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`Score ${state.score}   ·   ${Math.floor(state.distance)} m   ·   ${state.corn} corn`, VIEW_W / 2, 296);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Press ENTER or click to run again', VIEW_W / 2, 348);
  ctx.fillStyle = '#fff';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Best escape so far: ' + Math.max(state.best || 0, Math.floor(state.distance)) + ' m', VIEW_W / 2, 384);
}
