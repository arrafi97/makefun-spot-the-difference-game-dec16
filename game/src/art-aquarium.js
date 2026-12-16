// Case 2 — The Coral Aquarium. Ten details change: jellyfish colour,
// a reversed fish, the turtle's shell, the castle flag, a seahorse,
// coral colour, the treasure chest, a starfish, a bubble ring and
// the big fish's stripes.
import { circle, ring, line, poly, ellipse, fillRR, gradient, scatter } from './draw-helpers.js';

export const diffs = [
  { x: 498, y: 92, r: 36, label: 'the jellyfish turned purple' },
  { x: 176, y: 142, r: 34, label: 'the blue fish turned around' },
  { x: 392, y: 196, r: 38, label: 'the turtle lost its shell spots' },
  { x: 300, y: 252, r: 28, label: 'the castle flag changed colour' },
  { x: 458, y: 306, r: 32, label: 'the seahorse swam away' },
  { x: 84, y: 330, r: 38, label: 'the coral turned teal' },
  { x: 300, y: 402, r: 40, label: 'the treasure chest closed' },
  { x: 122, y: 428, r: 32, label: 'the starfish turned purple' },
  { x: 238, y: 84, r: 30, label: 'the big bubble ring popped' },
  { x: 118, y: 216, r: 38, label: 'the big fish lost a stripe' },
];

function fish(ctx, x, y, s, body, fin, flip = 1, stripes = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(flip * s, s);
  ellipse(ctx, 0, 0, 34, 19, body);
  poly(ctx, [[-30, 0], [-52, -17], [-52, 17]], fin);
  poly(ctx, [[-4, -16], [12, -16], [4, -27]], fin);
  for (let i = 0; i < stripes; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12 + i * 15, -16);
    ctx.quadraticCurveTo(-6 + i * 15, 0, -12 + i * 15, 16);
    ctx.stroke();
  }
  circle(ctx, 20, -4, 4.4, '#ffffff');
  circle(ctx, 21, -4, 2.4, '#14202e');
  ctx.strokeStyle = 'rgba(20,32,46,0.6)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(28, 4, 6, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function seaweed(ctx, x, baseY, h, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.bezierCurveTo(x - 14, baseY - h * 0.35, x + 14, baseY - h * 0.65, x - 4, baseY - h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 16, baseY);
  ctx.bezierCurveTo(x + 26, baseY - h * 0.3, x + 6, baseY - h * 0.55, x + 18, baseY - h * 0.78);
  ctx.stroke();
}

function coral(ctx, x, baseY, color) {
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  const branch = (bx, by, len, ang, w) => {
    const ex = bx + Math.sin(ang) * len;
    const ey = by - Math.cos(ang) * len;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
    circle(ctx, ex, ey, w * 0.75, color);
    if (len > 26) { branch(ex, ey, len * 0.66, ang - 0.5, w * 0.72); branch(ex, ey, len * 0.6, ang + 0.45, w * 0.72); }
  };
  branch(x, baseY, 52, 0, 13);
  branch(x - 22, baseY, 38, -0.35, 10);
  branch(x + 24, baseY, 42, 0.3, 10);
}

export function draw(ctx, changed) {
  gradient(ctx, 0, 0, 600, 470, [[0, '#2a7fb8'], [0.6, '#17608f'], [1, '#0d4568']]);
  // Light rays from the surface
  ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = '#dff4ff';
  for (const x of [70, 210, 360, 500]) poly(ctx, [[x, 0], [x + 44, 0], [x + 96, 330], [x + 30, 330]], '#dff4ff');
  ctx.restore();
  scatter(ctx, 4242, 70, 0, 10, 600, 360, 'rgba(255,255,255,0.35)', 1, 3);
  // Sand floor with shells and pebbles
  ellipse(ctx, 300, 512, 380, 96, '#e6cf9a');
  scatter(ctx, 99, 46, 10, 412, 580, 52, 'rgba(160,120,70,0.5)', 1.4, 3.4);
  for (const [x, y] of [[210, 442], [420, 450], [520, 436]]) {
    ctx.fillStyle = '#f6e3ee';
    ctx.beginPath(); ctx.arc(x, y, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
    line(ctx, x - 7, y, x, y - 9, '#d9a8c4', 2); line(ctx, x + 7, y, x, y - 9, '#d9a8c4', 2);
  }
  // Bubble columns; one big ring bubble pops in the changed panel
  for (const [bx, n] of [[150, 6], [530, 5]]) {
    for (let i = 0; i < n; i++) ring(ctx, bx + (i % 2) * 10 - 5, 360 - i * 34, 4 + (i % 3) * 2, 'rgba(255,255,255,0.75)', 2);
  }
  if (!changed) { ring(ctx, 238, 84, 17, 'rgba(255,255,255,0.9)', 3.4); circle(ctx, 232, 77, 4, 'rgba(255,255,255,0.8)'); }
  // Jellyfish
  const jelly = changed ? '#9b59d0' : '#f27bb5';
  ctx.fillStyle = jelly;
  ctx.beginPath(); ctx.arc(498, 92, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
  circle(ctx, 486, 74, 5, 'rgba(255,255,255,0.55)'); circle(ctx, 508, 68, 4, 'rgba(255,255,255,0.55)');
  ctx.strokeStyle = jelly; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(498 + i * 11, 94);
    ctx.bezierCurveTo(498 + i * 11 - 8, 116, 498 + i * 11 + 8, 132, 498 + i * 11, 152);
    ctx.stroke();
  }
  circle(ctx, 489, 86, 3, '#3a2140'); circle(ctx, 507, 86, 3, '#3a2140');
  // Fish: the blue one reverses; the big orange one loses a stripe
  fish(ctx, 176, 142, 0.82, '#3a9bd5', '#2470a8', changed ? -1 : 1, 0);
  fish(ctx, 118, 216, 1.05, '#f08a2e', '#c96a1e', 1, changed ? 2 : 3);
  fish(ctx, 330, 120, 0.55, '#f4c542', '#d9a41f', 1, 1);
  fish(ctx, 372, 152, 0.45, '#f4c542', '#d9a41f', 1, 1);
  fish(ctx, 70, 96, 0.5, '#7bd88a', '#4fae62', 1, 0);
  // Turtle (shell spots vanish when changed)
  ellipse(ctx, 392, 200, 46, 30, '#4f9e63');
  ellipse(ctx, 392, 196, 38, 24, '#6fbf82');
  if (!changed) for (const [dx, dy] of [[-18, -6], [2, -12], [20, -4], [-6, 8], [16, 10]]) circle(ctx, 392 + dx, 196 + dy, 6.5, '#3c7d4e');
  circle(ctx, 442, 190, 13, '#8fd0a0');
  circle(ctx, 447, 186, 2.6, '#14202e');
  ellipse(ctx, 360, 228, 15, 7, '#8fd0a0', 0.6);
  ellipse(ctx, 424, 228, 15, 7, '#8fd0a0', -0.6);
  // Sandcastle with a flag
  fillRR(ctx, 262, 300, 76, 92, 6, '#d9b878');
  fillRR(ctx, 246, 268, 34, 124, 6, '#e2c384');
  fillRR(ctx, 320, 268, 34, 124, 6, '#e2c384');
  for (let i = 0; i < 3; i++) { fillRR(ctx, 246 + i * 12, 256, 9, 14, 2, '#e2c384'); fillRR(ctx, 320 + i * 12, 256, 9, 14, 2, '#e2c384'); }
  fillRR(ctx, 286, 344, 28, 48, 12, '#8a6a3a');
  circle(ctx, 263, 306, 8, '#8a6a3a'); circle(ctx, 337, 306, 8, '#8a6a3a');
  line(ctx, 300, 300, 300, 238, '#7a5a34', 4);
  poly(ctx, [[300, 238], [300, 258], [330, 248]], changed ? '#3a7bd5' : '#d64545');
  // Treasure chest: open with gold, or shut
  fillRR(ctx, 262, 396, 76, 40, 6, '#7a4a2a');
  if (!changed) {
    ctx.save(); ctx.translate(262, 396); ctx.rotate(-0.5);
    fillRR(ctx, 0, -22, 76, 24, 10, '#8f5a34'); ctx.restore();
    for (const [dx, dy] of [[-24, -4], [-8, -10], [10, -6], [24, -2], [0, -2]]) circle(ctx, 300 + dx, 398 + dy, 8, '#f4c542');
    circle(ctx, 300, 388, 6, '#ffe08a');
  } else {
    fillRR(ctx, 262, 374, 76, 26, 12, '#8f5a34');
  }
  fillRR(ctx, 292, 390, 16, 20, 3, '#f4c542');
  circle(ctx, 300, 399, 3.4, '#7a5a1f');
  // Coral, seaweed, seahorse, starfish, crab
  coral(ctx, 84, 420, changed ? '#1f9e9a' : '#f27b8a');
  coral(ctx, 522, 428, '#f2994a');
  seaweed(ctx, 196, 436, 130, '#2e9e63');
  seaweed(ctx, 402, 440, 104, '#3cb371');
  seaweed(ctx, 40, 440, 92, '#2e9e63');
  if (!changed) {
    // Seahorse: curled tail, pot belly, coronet and a fluttering fin
    ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(454, 286);
    ctx.bezierCurveTo(472, 300, 470, 326, 454, 336);
    ctx.bezierCurveTo(442, 344, 446, 358, 460, 356);
    ctx.stroke();
    ellipse(ctx, 460, 312, 13, 19, '#f7d54d', 0.25);
    for (let i = 0; i < 4; i++) line(ctx, 450, 300 + i * 9, 468, 302 + i * 9, 'rgba(184,122,36,0.65)', 3);
    circle(ctx, 452, 280, 11, '#f4c542');
    poly(ctx, [[444, 278], [426, 284], [444, 288]], '#e0aa2e');
    poly(ctx, [[446, 270], [442, 258], [452, 266]], '#e0aa2e');
    poly(ctx, [[454, 269], [454, 256], [462, 266]], '#e0aa2e');
    circle(ctx, 454, 277, 2.6, '#14202e');
    ellipse(ctx, 476, 306, 12, 7, 'rgba(244,197,66,0.6)', -0.7);
  }
  // Starfish
  ctx.save(); ctx.translate(122, 428); ctx.rotate(0.4);
  ctx.fillStyle = changed ? '#9b59d0' : '#f08a2e';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 11 : 26;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  circle(ctx, 0, 0, 3.4, 'rgba(255,255,255,0.7)');
  ctx.restore();
  // Little crab guarding the chest
  ellipse(ctx, 372, 434, 20, 12, '#d64545');
  circle(ctx, 348, 420, 9, '#d64545'); circle(ctx, 396, 420, 9, '#d64545');
  circle(ctx, 366, 424, 3, '#14202e'); circle(ctx, 378, 424, 3, '#14202e');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(ctx, 372 + s * 18, 438 + i * 4, 372 + s * 32, 446 + i * 5, '#b83a3a', 3.4);
}
