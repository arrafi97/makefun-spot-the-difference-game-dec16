// Detective Duo — a complete spot-the-difference game.
// Two near-identical hand-drawn pictures sit side by side; click a
// difference in either panel to ring it on both. A big counter shows
// how many remain. Five cases, 50 differences, a magnifying glass
// (hold the mouse), hints, hearts, combo scoring, stars per case and
// full keyboard play. No network, no assets: everything is drawn here.
import { SCENES, TOTAL_DIFFS } from './scenes.js';
import { playFind, playWrong, playHint, playCaseClosed, playTick, setMuted, isMuted } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_W = 600;
const PANEL_H = 470;
const PANEL_Y = 116;
const LEFT_X = 28;
const RIGHT_X = 652;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const state = {
  sceneIdx: 0,
  found: new Set(),
  score: 0,
  caseScore: 0,
  combo: 0,
  hearts: 3,
  hints: 3,
  hintsUsed: 0,
  wrong: 0,
  timeLeft: SCENES[0].seconds,
  phase: 'playing', // playing | closed | failed | champion
  stars: SCENES.map(() => 0),
  unlocked: 1,
  message: '',
  messageKind: 'info',
  hintPulse: null, // {x, y, until}
  wrongMarks: [], // {panel, x, y, until}
  particles: [],
  shakeUntil: 0,
  crosshair: null, // {panel, x, y} keyboard cursor
  lens: null, // {panel, x, y} magnifier while mouse held
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function scene() {
  return SCENES[state.sceneIdx];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function announce(text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
  statusEl.textContent = text;
}

function startCase(idx, keepScore = true) {
  state.sceneIdx = idx;
  state.found = new Set();
  state.combo = 0;
  state.hearts = 3;
  state.hints = 3;
  state.hintsUsed = 0;
  state.wrong = 0;
  state.caseScore = 0;
  if (!keepScore) state.score = 0;
  state.timeLeft = scene().seconds;
  state.phase = 'playing';
  state.hintPulse = null;
  state.wrongMarks = [];
  state.particles = [];
  state.crosshair = null;
  state.lens = null;
  announce(`${scene().name}. ${scene().blurb} ${scene().diffs.length} differences to find.`);
}

function starsForCase() {
  let stars = 1;
  if (state.hearts >= 2 && state.hintsUsed <= 1) stars++;
  if (state.hearts === 3 && state.hintsUsed === 0 && state.timeLeft >= 45) stars++;
  return stars;
}

function closeCase() {
  const bonus = Math.round(state.timeLeft) * 5 + state.hearts * 100;
  state.score += bonus;
  state.caseScore += bonus;
  const stars = starsForCase();
  state.stars[state.sceneIdx] = Math.max(state.stars[state.sceneIdx], stars);
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length, state.sceneIdx + 2));
  const allDone = state.stars.every((s) => s > 0);
  state.phase = allDone ? 'champion' : 'closed';
  playCaseClosed();
  announce(
    allDone
      ? `All five cases closed! Final score ${state.score}. You are a master detective.`
      : `Case closed! ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} Time and heart bonus +${bonus}. Press Enter for the next case.`,
    'good',
  );
}

function failCase(reason) {
  state.phase = 'failed';
  announce(`${reason} Press R to retry ${scene().short}.`, 'bad');
}

function burst(panelX, x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    state.particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * (40 + Math.random() * 70),
      vy: Math.sin(a) * (40 + Math.random() * 70) - 30,
      born: performance.now(),
      color: ['#ffd873', '#7be495', '#ffffff'][i % 3],
    });
  }
}

function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + 14 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.combo++;
    const gained = 150 + state.combo * 50;
    state.score += gained;
    state.caseScore += gained;
    playFind(state.combo);
    burst(LEFT_X, diffs[best].x, diffs[best].y);
    burst(RIGHT_X, diffs[best].x, diffs[best].y);
    if (remaining() === 0) {
      closeCase();
    } else {
      announce(`Found: ${diffs[best].label} (+${gained}${state.combo > 1 ? `, combo ×${state.combo}` : ''}) · ${remaining()} to go!`, 'good');
    }
  } else {
    state.combo = 0;
    state.wrong++;
    state.hearts--;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 50);
    state.shakeUntil = performance.now() + 320;
    state.wrongMarks.push({ panel, x, y, until: performance.now() + 900 });
    playWrong();
    if (state.hearts <= 0) failCase('Out of hearts — the trail went cold.');
    else announce(`Not a difference — minus 5 seconds, minus 50 points. ${state.hearts} ${state.hearts === 1 ? 'heart' : 'hearts'} left.`, 'bad');
  }
}

function useHint() {
  if (state.phase !== 'playing') return;
  if (state.hints <= 0) {
    announce('No hints left in this case. Trust your eyes, detective.', 'bad');
    return;
  }
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  const d = scene().diffs[pick];
  state.hints--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 100);
  state.hintPulse = { x: d.x, y: d.y, until: performance.now() + 2600 };
  playHint();
  announce(`Hint: something changed near the pulsing ring (−100). ${state.hints} hints left.`, 'info');
}

// ---------- drawing ----------

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panelPath(x) {
  rr(x, PANEL_Y, PANEL_W, PANEL_H, 18);
}

function drawPanel(x, changed, label) {
  ctx.save();
  panelPath(x);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  scene().draw(ctx, changed);
  ctx.restore();
  // Frame and label chip
  ctx.strokeStyle = changed ? '#e8a13a' : '#7be495';
  ctx.lineWidth = 4;
  panelPath(x);
  ctx.stroke();
  ctx.fillStyle = changed ? '#e8a13a' : '#2e7d4f';
  rr(x + 14, PANEL_Y + 12, changed ? 118 : 112, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 14 + (changed ? 59 : 56), PANEL_Y + 28);
}

function drawMarkers(now) {
  for (const panelX of [LEFT_X, RIGHT_X]) {
    for (const i of state.found) {
      const d = scene().diffs[i];
      const x = panelX + d.x;
      const y = PANEL_Y + d.y;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, d.r + 4, 0, Math.PI * 2); ctx.stroke();
      // Check badge at the ring's top-right
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(x + d.r * 0.72, y - d.r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + d.r * 0.72 - 6, y - d.r * 0.72);
      ctx.lineTo(x + d.r * 0.72 - 1.6, y - d.r * 0.72 + 5);
      ctx.lineTo(x + d.r * 0.72 + 6.4, y - d.r * 0.72 - 5.4);
      ctx.stroke();
    }
    if (state.hintPulse && now < state.hintPulse.until) {
      const t = (state.hintPulse.until - now) / 2600;
      const r = 26 + Math.sin(now / 130) * 9;
      ctx.strokeStyle = `rgba(244,197,66,${0.45 + t * 0.55})`;
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(panelX + state.hintPulse.x, PANEL_Y + state.hintPulse.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  for (const m of state.wrongMarks) {
    const x = (m.panel === 0 ? LEFT_X : RIGHT_X) + m.x;
    const y = PANEL_Y + m.y;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14);
    ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14);
    ctx.stroke();
  }
  // Particles
  state.particles = state.particles.filter((p) => now - p.born < 750);
  for (const p of state.particles) {
    const age = (now - p.born) / 1000;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.75);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 90 * age * age, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Keyboard crosshair
  if (state.crosshair && state.phase === 'playing') {
    const x = (state.crosshair.panel === 0 ? LEFT_X : RIGHT_X) + state.crosshair.x;
    const y = PANEL_Y + state.crosshair.y;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
    ctx.stroke();
  }
  // Magnifying glass: a 1.9x circular lens over the held panel
  if (state.lens && state.phase === 'playing') {
    const { panel, x, y } = state.lens;
    const panelX = panel === 0 ? LEFT_X : RIGHT_X;
    const cx = panelX + x;
    const cy = PANEL_Y + y;
    const R = 80;
    const zoom = 1.9;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-x, -y);
    scene().draw(ctx, panel === 1);
    ctx.restore();
    ctx.strokeStyle = '#3a2c22';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#c9962e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R - 6, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 1.18, cy + R * 1.18);
    ctx.stroke();
  }
}

function hudBox(x, w, label, value, accent) {
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  rr(x, 16, w, 84, 14);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  rr(x, 16, w, 84, 14);
  ctx.stroke();
  ctx.fillStyle = '#cfc7e8';
  ctx.font = '800 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px Verdana, sans-serif';
  ctx.fillText(value, x + w / 2, 72);
}

const buttons = [];

function drawButton(id, x, y, w, label, active = false) {
  buttons.push({ id, x, y, w, h: 40 });
  ctx.fillStyle = active ? '#e8a13a' : 'rgba(255,255,255,0.12)';
  rr(x, y, w, 40, 12);
  ctx.fill();
  ctx.strokeStyle = active ? '#ffd873' : 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 2;
  rr(x, y, w, 40, 12);
  ctx.stroke();
  ctx.fillStyle = active ? '#2a1c08' : '#ffffff';
  ctx.font = '800 16px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 21);
}

function drawHeader() {
  // Magnifier logo
  ctx.strokeStyle = '#ffd873';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(58, 52, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(76, 70); ctx.lineTo(96, 92); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DETECTIVE DUO', 112, 42);
  ctx.fillStyle = '#ffd873';
  ctx.font = '700 19px Verdana, sans-serif';
  ctx.fillText(scene().name, 114, 80);
  const totalStars = state.stars.reduce((a, b) => a + b, 0);
  ctx.fillStyle = '#cfc7e8';
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText(`★ ${totalStars}/15 · ${TOTAL_DIFFS} differences in 5 cases`, 114, 103 - 4);
  hudBox(668, 150, 'STILL TO FIND', `${remaining()} LEFT`, remaining() <= 3 ? '#7be495' : '#e8a13a');
  hudBox(830, 128, 'FOUND', `${state.found.size} / ${scene().diffs.length}`, '#7be495');
  hudBox(970, 128, 'SCORE', String(state.score), '#ffd873');
  const t = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  hudBox(1110, 142, 'TIME', clock, t <= 30 ? '#ef4444' : '#8fd0ee');
}

function drawFooter(now) {
  buttons.length = 0;
  // Progress dots for this case
  const dotsY = 622;
  scene().diffs.forEach((d, i) => {
    const x = 48 + i * 34;
    ctx.fillStyle = state.found.has(i) ? '#22c55e' : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.arc(x, dotsY, 12, 0, Math.PI * 2); ctx.fill();
    if (state.found.has(i)) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 5, dotsY); ctx.lineTo(x - 1.4, dotsY + 4.4); ctx.lineTo(x + 5.6, dotsY - 4.6);
      ctx.stroke();
    }
  });
  // Hearts and hints
  ctx.font = '24px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ef4444';
  ctx.fillText('♥'.repeat(state.hearts) + '♡'.repeat(3 - state.hearts), 402, dotsY + 1);
  ctx.fillStyle = '#ffd873';
  ctx.font = '800 17px Verdana, sans-serif';
  ctx.fillText(`Hints ${'●'.repeat(state.hints)}${'○'.repeat(3 - state.hints)}`, 512, dotsY + 1);
  if (state.combo > 1 && state.phase === 'playing') {
    ctx.fillStyle = '#7be495';
    ctx.fillText(`COMBO ×${state.combo}`, 652, dotsY + 1);
  }
  // Case tabs
  const tabNames = ['Stars', 'Reef', 'Clocks', 'Post', 'Fern'];
  SCENES.forEach((s, i) => {
    const x = 792 + i * 94;
    const label = `${i + 1} ${tabNames[i]}${state.stars[i] ? ' ★' : ''}`;
    drawButton(`case-${i}`, x, 602, 88, label, i === state.sceneIdx);
  });
  // Message bar
  const colors = { info: '#8fd0ee', good: '#7be495', bad: '#fca5a5' };
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  rr(28, 650, 872, 46, 12);
  ctx.fill();
  ctx.fillStyle = colors[state.messageKind] || '#ffffff';
  ctx.font = '700 19px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 46, 674);
  drawButton('hint', 916, 653, 104, 'Hint (H)');
  drawButton('restart', 1032, 653, 104, 'Restart (R)');
  drawButton('sound', 1148, 653, 104, isMuted() ? 'Sound off' : 'Sound on');
  ctx.fillStyle = '#9a92b8';
  ctx.font = '600 13.5px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Click a difference in either picture · hold mouse = magnifying glass · arrows + Enter · Tab switches panel · 1–5 cases · M sound', 28, 712);
  void now;
}

function drawOverlay() {
  if (state.phase === 'playing') return;
  ctx.fillStyle = 'rgba(16,12,28,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#241d3d';
  rr(390, 196, 500, 300, 22);
  ctx.fill();
  ctx.strokeStyle = '#ffd873';
  ctx.lineWidth = 3;
  rr(390, 196, 500, 300, 22);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (state.phase === 'champion') {
    ctx.fillStyle = '#ffd873';
    ctx.font = '900 44px Georgia, serif';
    ctx.fillText('MASTER DETECTIVE!', 640, 258);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px Verdana, sans-serif';
    ctx.fillText(`All 5 cases closed · ${state.stars.reduce((a, b) => a + b, 0)}/15 stars`, 640, 312);
    ctx.font = '900 34px Verdana, sans-serif';
    ctx.fillText(`Final score ${state.score}`, 640, 362);
    ctx.fillStyle = '#cfc7e8';
    ctx.font = '600 18px Verdana, sans-serif';
    ctx.fillText('Press 1–5 to replay a case and chase 3 stars.', 640, 420);
  } else if (state.phase === 'closed') {
    const stars = state.stars[state.sceneIdx];
    ctx.fillStyle = '#7be495';
    ctx.font = '900 46px Georgia, serif';
    ctx.fillText('CASE CLOSED!', 640, 252);
    ctx.fillStyle = '#ffd873';
    ctx.font = '52px Verdana, sans-serif';
    ctx.fillText('★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 316);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 21px Verdana, sans-serif';
    ctx.fillText(`${scene().short} solved · case score ${state.caseScore}`, 640, 368);
    ctx.fillStyle = '#cfc7e8';
    ctx.font = '600 18px Verdana, sans-serif';
    ctx.fillText(state.sceneIdx < SCENES.length - 1 ? 'Press Enter for the next case · R to replay' : 'Press Enter to finish · R to replay', 640, 424);
  } else {
    ctx.fillStyle = '#fca5a5';
    ctx.font = '900 44px Georgia, serif';
    ctx.fillText('TRAIL WENT COLD', 640, 258);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 21px Verdana, sans-serif';
    ctx.fillText(`${state.found.size} of ${scene().diffs.length} differences found`, 640, 322);
    ctx.fillStyle = '#cfc7e8';
    ctx.font = '600 18px Verdana, sans-serif';
    ctx.fillText('Press R to retry this case.', 640, 392);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      failCase('Time up — the suspect slipped away.');
    }
  }
  // Fit the 1280x720 stage into the window, letterboxed.
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#14101f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate((window.innerWidth - W * scale) / 2, (window.innerHeight - H * scale) / 2);
  ctx.scale(scale, scale);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#241d3d');
  grad.addColorStop(1, '#17122a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  if (now < state.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  }
  drawHeader();
  drawPanel(LEFT_X, false, 'ORIGINAL');
  drawPanel(RIGHT_X, true, 'CHANGED');
  drawMarkers(now);
  drawFooter(now);
  drawOverlay();
  requestAnimationFrame(frame);
}

// ---------- input ----------

function toStage(event) {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  return {
    x: (event.clientX - (window.innerWidth - W * scale) / 2) / scale,
    y: (event.clientY - (window.innerHeight - H * scale) / 2) / scale,
  };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { panel: 0, x: x - LEFT_X, y: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { panel: 1, x: x - RIGHT_X, y: y - PANEL_Y };
  return null;
}

let pressInfo = null;
canvas.addEventListener('pointerdown', (event) => {
  const p = toStage(event);
  const hit = panelAt(p.x, p.y);
  pressInfo = { ...p, at: performance.now(), hit };
  if (hit) state.lens = hit;
});
canvas.addEventListener('pointermove', (event) => {
  if (!pressInfo) return;
  const p = toStage(event);
  const hit = panelAt(p.x, p.y);
  if (hit) state.lens = hit;
});
canvas.addEventListener('pointerup', (event) => {
  const p = toStage(event);
  const heldMs = pressInfo ? performance.now() - pressInfo.at : 0;
  const moved = pressInfo ? Math.hypot(p.x - pressInfo.x, p.y - pressInfo.y) : 99;
  state.lens = null;
  // A short, still press is a click that marks; a long hold was the lens.
  if (heldMs < 350 && moved < 14) {
    const hit = panelAt(p.x, p.y);
    if (hit) { markAt(hit.panel, hit.x, hit.y); pressInfo = null; return; }
    const btn = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) activateButton(btn.id);
  }
  pressInfo = null;
});
canvas.addEventListener('pointercancel', () => { state.lens = null; pressInfo = null; });

function activateButton(id) {
  if (id === 'hint') useHint();
  else if (id === 'restart') startCase(state.sceneIdx);
  else if (id === 'sound') { setMuted(!isMuted()); announce(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (id.startsWith('case-')) startCase(Number(id.slice(5)));
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key >= '1' && key <= '5') { startCase(Number(key) - 1); return; }
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { startCase(state.sceneIdx); return; }
  if (key === 'm') { setMuted(!isMuted()); announce(isMuted() ? 'Sound off.' : 'Sound on.'); return; }
  if (key === 'enter' && state.phase === 'closed') {
    startCase(Math.min(SCENES.length - 1, state.sceneIdx + 1));
    return;
  }
  if (key === 'tab') {
    event.preventDefault();
    if (!state.crosshair) state.crosshair = { panel: 0, x: 300, y: 235 };
    else state.crosshair.panel = state.crosshair.panel === 0 ? 1 : 0;
    announce(`Crosshair on the ${state.crosshair.panel === 0 ? 'ORIGINAL' : 'CHANGED'} picture. Arrows move, Enter marks.`);
    return;
  }
  if (key.startsWith('arrow')) {
    if (!state.crosshair) state.crosshair = { panel: 0, x: 300, y: 235 };
    const step = event.shiftKey ? 6 : 18;
    if (key === 'arrowleft') state.crosshair.x -= step;
    if (key === 'arrowright') state.crosshair.x += step;
    if (key === 'arrowup') state.crosshair.y -= step;
    if (key === 'arrowdown') state.crosshair.y += step;
    state.crosshair.x = Math.max(8, Math.min(PANEL_W - 8, state.crosshair.x));
    state.crosshair.y = Math.max(8, Math.min(PANEL_H - 8, state.crosshair.y));
    return;
  }
  if ((key === 'enter' || key === ' ') && state.crosshair && state.phase === 'playing') {
    markAt(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
  }
});

// ---------- screenshot presets (real game states for the dossier) ----------

function applyShotPreset() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const idx = SCENES.findIndex((s) => s.id === shot);
  if (idx < 0) return false;
  startCase(idx, false);
  // Pre-find a spread of differences so markers, counter and several
  // still-unfound changes all show at once.
  const preFound = [0, 2, 4, 6];
  for (const i of preFound) state.found.add(i);
  state.score = 1250 + idx * 350;
  state.caseScore = state.score;
  state.combo = 3;
  state.hearts = idx === 2 ? 2 : 3;
  state.hints = 2;
  state.timeLeft = [132, 118, 154, 141, 167][idx];
  const labels = preFound.map((i) => scene().diffs[i].label);
  announce(`Found: ${labels[labels.length - 1]} (+300, combo ×3) · ${remaining()} to go!`, 'good');
  if (idx === 0) {
    // Cover shot: magnifying glass held over the observatory dome.
    state.lens = { panel: 1, x: 272, y: 190 };
  }
  if (idx === 3) {
    // Hint ring pulsing on the snowman.
    state.hintPulse = { x: scene().diffs[7].x, y: scene().diffs[7].y, until: performance.now() + 60000 };
  }
  return true;
}

startCase(0, false);
applyShotPreset();
window.__shotReady = true;
requestAnimationFrame(frame);
