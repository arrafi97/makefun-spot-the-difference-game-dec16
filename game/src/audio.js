// Synthesized WebAudio feedback for Detective Duo — no sound files.
// A soft two-note chime for a find, a low thud for a wrong click, a
// sparkle for a hint and a little fanfare when a case is closed.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 1) {
  const lift = Math.min(combo - 1, 6) * 40;
  tone(660 + lift, 0, 0.16);
  tone(990 + lift, 0.09, 0.22);
}

export function playWrong() {
  tone(150, 0, 0.22, 'triangle', 0.16);
  tone(110, 0.05, 0.26, 'triangle', 0.14);
}

export function playHint() {
  tone(1320, 0, 0.12, 'sine', 0.08);
  tone(1760, 0.1, 0.18, 'sine', 0.08);
}

export function playCaseClosed() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34));
}

export function playTick() {
  tone(1180, 0, 0.05, 'square', 0.035);
}
