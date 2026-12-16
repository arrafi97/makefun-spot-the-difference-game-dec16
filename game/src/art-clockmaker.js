// Case 3 — The Clockmaker's Workshop. Ten details change: the big
// clock's hands, the cuckoo, the sign, the lamp shade, a gear, the
// window moon, the cat's collar, the mug, the plant's blooms and
// the pendulum bob.
import { circle, ring, line, poly, ellipse, fillRR, gradient, scatter, text, cat, pottedPlant, signBoard } from './draw-helpers.js';

export const diffs = [
  { x: 300, y: 128, r: 42, label: 'the big clock shows a new time' },
  { x: 112, y: 128, r: 34, label: 'the cuckoo bird popped out' },
  { x: 188, y: 262, r: 50, label: 'the sign now reads TOCK & TICK' },
  { x: 492, y: 150, r: 36, label: 'the lamp shade turned green' },
  { x: 168, y: 330, r: 34, label: 'a brass gear went missing' },
  { x: 508, y: 66, r: 30, label: 'the moon left the window' },
  { x: 428, y: 392, r: 32, label: "the cat's collar turned blue" },
  { x: 238, y: 368, r: 30, label: 'the mug turned red' },
  { x: 66, y: 392, r: 36, label: 'the plant lost its pink blooms' },
  { x: 300, y: 330, r: 30, label: 'the pendulum bob turned silver' },
];

function gear(ctx, x, y, r, color, teeth = 8) {
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillRect(-4, -r - 7, 8, 12);
    ctx.restore();
  }
  circle(ctx, x, y, r, color);
  circle(ctx, x, y, r * 0.42, '#3a2c22');
  circle(ctx, x, y, r * 0.2, color);
}

function smallClock(ctx, x, y, r, face, rim, hourA, minA) {
  circle(ctx, x, y, r, rim);
  circle(ctx, x, y, r - 5, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.sin(a) * (r - 11), y - Math.cos(a) * (r - 11), 1.8, '#5a4632');
  }
  line(ctx, x, y, x + Math.sin(hourA) * (r - 16), y - Math.cos(hourA) * (r - 16), '#33302a', 4);
  line(ctx, x, y, x + Math.sin(minA) * (r - 9), y - Math.cos(minA) * (r - 9), '#33302a', 3);
  circle(ctx, x, y, 3.4, '#b83a3a');
}

export function draw(ctx, changed) {
  gradient(ctx, 0, 0, 600, 470, [[0, '#4a3628'], [0.72, '#5d4433'], [1, '#3a2a20']]);
  // Wallpaper stripes and wainscot
  for (let x = 24; x < 600; x += 48) { ctx.fillStyle = 'rgba(255,220,170,0.07)'; ctx.fillRect(x, 0, 20, 340); }
  fillRR(ctx, 0, 336, 600, 10, 0, '#2e2018');
  gradient(ctx, 0, 346, 600, 124, [[0, '#6b4a30'], [1, '#4a3220']]);
  for (let i = 0; i < 7; i++) line(ctx, 0, 364 + i * 16, 600, 364 + i * 16, 'rgba(0,0,0,0.18)', 2);
  // Window with night sky (moon only in the original)
  fillRR(ctx, 462, 26, 104, 128, 8, '#7a5a3a');
  gradient(ctx, 472, 36, 84, 108, [[0, '#1b2450'], [1, '#3a4a8a']]);
  scatter(ctx, 31337, 26, 476, 40, 76, 100, 'rgba(255,255,255,0.9)', 0.8, 1.8);
  if (!changed) {
    circle(ctx, 508, 66, 16, '#f7e8b0');
    circle(ctx, 517, 59, 13, '#232a5c');
  }
  line(ctx, 514, 36, 514, 144, '#7a5a3a', 5);
  line(ctx, 472, 90, 556, 90, '#7a5a3a', 5);
  // Cuckoo clock, left (bird out only when changed)
  poly(ctx, [[62, 92], [162, 92], [112, 40]], '#8a5a34');
  fillRR(ctx, 70, 92, 84, 104, 6, '#a9713f');
  fillRR(ctx, 96, 100, 32, 30, 12, '#3a2a1c');
  if (changed) {
    ellipse(ctx, 112, 116, 11, 13, '#3a9bd5');
    circle(ctx, 112, 102, 8, '#57b5e8');
    poly(ctx, [[106, 104], [118, 104], [112, 112]], '#f08a2e');
    circle(ctx, 109, 100, 1.8, '#14202e'); circle(ctx, 115, 100, 1.8, '#14202e');
  }
  smallClock(ctx, 112, 162, 27, '#f7ecd2', '#6b4632', 2.4, 0.6);
  line(ctx, 96, 196, 90, 238, '#c9a86a', 3); line(ctx, 128, 196, 134, 238, '#c9a86a', 3);
  ellipse(ctx, 90, 246, 7, 12, '#8a6a3a'); ellipse(ctx, 134, 246, 7, 12, '#8a6a3a');
  // The big wall clock; hands move in the changed panel
  circle(ctx, 300, 128, 74, '#6b4632');
  circle(ctx, 300, 128, 64, '#f7ecd2');
  ring(ctx, 300, 128, 64, '#c9a86a', 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx, 300 + Math.sin(a) * 52, 128 - Math.cos(a) * 52, 300 + Math.sin(a) * (big ? 60 : 57), 128 - Math.cos(a) * (big ? 60 : 57), '#5a4632', big ? 4 : 2.4);
  }
  text(ctx, 'XII', 300, 84, 15, '#5a4632');
  text(ctx, 'VI', 300, 174, 15, '#5a4632');
  const hourA = changed ? 4.4 : 1.15;
  const minA = changed ? 5.6 : 0.5;
  line(ctx, 300, 128, 300 + Math.sin(hourA) * 34, 128 - Math.cos(hourA) * 34, '#33302a', 7);
  line(ctx, 300, 128, 300 + Math.sin(minA) * 50, 128 - Math.cos(minA) * 50, '#33302a', 5);
  circle(ctx, 300, 128, 6, '#b83a3a');
  // Pendulum case below the big clock
  fillRR(ctx, 272, 206, 56, 150, 8, 'rgba(90,64,40,0.9)');
  fillRR(ctx, 280, 214, 40, 134, 6, 'rgba(30,22,16,0.85)');
  line(ctx, 300, 222, 300, 316, '#c9a86a', 4);
  circle(ctx, 300, 330, 16, changed ? '#c0c8d4' : '#f4c542');
  ring(ctx, 300, 330, 16, 'rgba(0,0,0,0.35)', 3);
  // Shelf of small clocks, right of the big clock
  fillRR(ctx, 398, 196, 176, 10, 4, '#7a5a3a');
  smallClock(ctx, 428, 168, 26, '#fdf6e0', '#b83a3a', 0.8, 3.4);
  smallClock(ctx, 486, 164, 30, '#fdf6e0', '#2e6e8e', 5.2, 1.2);
  smallClock(ctx, 542, 170, 24, '#fdf6e0', '#4f9e63', 3.1, 5.8);
  // Lamp with a shade that changes colour
  line(ctx, 492, 356, 492, 196, '#33302a', 6);
  poly(ctx, [[462, 196], [522, 196], [508, 142], [476, 142]], changed ? '#2e9e63' : '#e8a13a');
  ellipse(ctx, 492, 200, 34, 8, 'rgba(255,220,140,0.5)');
  ellipse(ctx, 492, 362, 30, 7, '#33302a');
  // Workbench with gears, tools, mug and blueprints
  fillRR(ctx, 96, 376, 330, 16, 5, '#8a6238');
  fillRR(ctx, 112, 392, 14, 62, 4, '#6b4a28');
  fillRR(ctx, 396, 392, 14, 62, 4, '#6b4a28');
  fillRR(ctx, 128, 348, 120, 28, 4, '#dfe9f5');
  ring(ctx, 168, 362, 11, '#5a7da8', 2.4);
  line(ctx, 196, 354, 238, 354, '#5a7da8', 2.4); line(ctx, 196, 364, 230, 364, '#5a7da8', 2.4);
  gear(ctx, 112, 344, 20, '#c9962e');
  if (!changed) gear(ctx, 168, 330, 24, '#b8862e');
  gear(ctx, 336, 348, 17, '#9aa6b5');
  // Screwdriver and wrench
  line(ctx, 268, 366, 306, 356, '#b83a3a', 8);
  line(ctx, 306, 356, 330, 350, '#c0c8d4', 4);
  ring(ctx, 356, 366, 9, '#9aa6b5', 5);
  line(ctx, 362, 372, 384, 382, '#9aa6b5', 6);
  // Mug of tea (turns red), with steam
  fillRR(ctx, 224, 352, 30, 26, 5, changed ? '#d64545' : '#3a7bd5');
  ctx.strokeStyle = changed ? '#d64545' : '#3a7bd5'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(258, 365, 8, -1.2, 1.2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const dx of [-6, 5]) {
    ctx.beginPath();
    ctx.moveTo(238 + dx, 344);
    ctx.bezierCurveTo(232 + dx, 334, 244 + dx, 328, 238 + dx, 318);
    ctx.stroke();
  }
  // Cat asleep on a cushion, collar colour changes
  ellipse(ctx, 428, 414, 52, 16, '#7d4a6e');
  cat(ctx, 428, 400, 1.15, '#d98a4a', changed ? '#3a7bd5' : '#d64545');
  // Plant by the bench (blooms vanish when changed)
  pottedPlant(ctx, 66, 416, 1.25, '#a34a3a', changed ? null : '#f27bb5');
  // Books and a jar of springs on the floor shelf
  fillRR(ctx, 486, 398, 16, 52, 3, '#b83a3a');
  fillRR(ctx, 504, 404, 16, 46, 3, '#2e6e8e');
  fillRR(ctx, 522, 410, 16, 40, 3, '#4f9e63');
  fillRR(ctx, 548, 396, 34, 54, 8, 'rgba(190,220,235,0.55)');
  ring(ctx, 565, 416, 9, '#c9962e', 3); ring(ctx, 558, 434, 7, '#9aa6b5', 3);
  // The shop sign, centred over the pendulum case top
  signBoard(ctx, 188, 262, 176, 38, '#3a2a1c', changed ? 'TOCK & TICK' : 'TICK & TOCK', '#ffe9b0', 21);
}
