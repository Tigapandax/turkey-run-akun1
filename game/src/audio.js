// Gobble Run's sounds, synthesised with WebAudio: no audio files, no
// network, nothing to load. Created lazily on the first key or click,
// because browsers only allow sound after a gesture.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(vol, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

// One named sound per game event. Called from boot.js, which drains the
// state's event queue each frame.
export function playEvent(name) {
  if (name === 'jump') tone(300, 0.16, 'square', 0.05, 620);
  else if (name === 'corn') tone(880, 0.09, 'sine', 0.06, 1320);
  else if (name === 'pie') {
    tone(660, 0.1, 'sine', 0.06, 990);
    setTimeout(() => tone(990, 0.14, 'sine', 0.06, 1320), 90);
  } else if (name === 'feather') {
    tone(520, 0.12, 'triangle', 0.06, 780);
    setTimeout(() => tone(780, 0.16, 'triangle', 0.06, 1170), 110);
  } else if (name === 'hit') {
    tone(140, 0.25, 'sawtooth', 0.09, 60);
    tone(90, 0.3, 'square', 0.05, 50);
  } else if (name === 'caught') {
    tone(220, 0.5, 'sawtooth', 0.08, 55);
  } else if (name === 'escaped') {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.07), i * 130));
  }
}

// A short gobble: three quick low clucks, used on the title screen.
export function gobble() {
  if (muted) return;
  [0, 110, 230].forEach((delay, i) => {
    setTimeout(() => tone(i === 2 ? 300 : 210, 0.09, 'square', 0.05, 140), delay);
  });
}
