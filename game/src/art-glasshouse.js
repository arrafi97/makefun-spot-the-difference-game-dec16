// Case 5 — The Fern House Glasshouse. Ten details change: the
// parrot's tail, a butterfly, the hanging lantern, the sign, the
// fountain duck, the big flower, the watering can, the bench
// cushion, a striped pot and the snail on the leaf.
import { circle, ring, line, poly, ellipse, fillRR, gradient, scatter, signBoard, pottedPlant } from './draw-helpers.js';

export const diffs = [
  { x: 108, y: 168, r: 38, label: "the parrot's tail turned blue" },
  { x: 452, y: 120, r: 32, label: 'the butterfly turned orange' },
  { x: 300, y: 92, r: 32, label: 'the hanging lantern turned teal' },
  { x: 300, y: 196, r: 48, label: 'the sign now reads PALM HOUSE' },
  { x: 300, y: 356, r: 38, label: 'a duck landed in the fountain' },
  { x: 500, y: 300, r: 38, label: 'the big flower turned pink' },
  { x: 150, y: 410, r: 34, label: 'the watering can turned red' },
  { x: 452, y: 402, r: 38, label: 'the bench cushion vanished' },
  { x: 66, y: 330, r: 36, label: 'the tall pot lost its stripes' },
  { x: 212, y: 300, r: 32, label: 'the snail slid away' },
];

function bigLeaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  line(ctx, 4, 0, len - 6, 0, 'rgba(20,70,40,0.55)', 3);
  ctx.restore();
}

function butterfly(ctx, x, y, wing) {
  ellipse(ctx, x - 13, y - 8, 14, 9, wing, -0.6);
  ellipse(ctx, x + 13, y - 8, 14, 9, wing, 0.6);
  ellipse(ctx, x - 11, y + 9, 11, 7.4, wing, 0.5);
  ellipse(ctx, x + 11, y + 9, 11, 7.4, wing, -0.5);
  ellipse(ctx, x, y, 4, 13, '#33302a');
  circle(ctx, x, y - 14, 4.6, '#33302a');
  line(ctx, x, y - 17, x - 9, y - 27, '#33302a', 2.2);
  line(ctx, x, y - 17, x + 9, y - 27, '#33302a', 2.2);
  circle(ctx, x - 14, y - 9, 3.4, 'rgba(255,255,255,0.8)');
  circle(ctx, x + 14, y - 9, 3.4, 'rgba(255,255,255,0.8)');
}

export function draw(ctx, changed) {
  gradient(ctx, 0, 0, 600, 470, [[0, '#cfeee0'], [0.6, '#e8f6df'], [1, '#cfe6c8']]);
  // Glasshouse arch and panes
  ctx.strokeStyle = 'rgba(70,130,110,0.75)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(300, 470, 300, Math.PI, 0); ctx.stroke();
  ctx.lineWidth = 4;
  for (const r of [238, 176, 116]) { ctx.beginPath(); ctx.arc(300, 470, r, Math.PI, 0); ctx.stroke(); }
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    line(ctx, 300 + Math.cos(a) * 116, 470 + Math.sin(a) * 116, 300 + Math.cos(a) * 300, 470 + Math.sin(a) * 300, 'rgba(70,130,110,0.55)', 4);
  }
  // Sunbeams and drifting pollen
  ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff6c9';
  poly(ctx, [[120, 0], [210, 0], [330, 470], [210, 470]], '#fff6c9');
  poly(ctx, [[380, 0], [440, 0], [540, 470], [460, 470]], '#fff6c9');
  ctx.restore();
  scatter(ctx, 60606, 60, 20, 30, 560, 380, 'rgba(255,240,170,0.8)', 1, 2.6);
  // Tiled floor
  gradient(ctx, 0, 398, 600, 72, [[0, '#d9c9a8'], [1, '#bfae8c']]);
  for (let x = 0; x <= 600; x += 60) line(ctx, x, 398, x - 24, 470, 'rgba(120,100,70,0.4)', 3);
  line(ctx, 0, 430, 600, 430, 'rgba(120,100,70,0.4)', 3);
  // Hanging lantern (colour changes)
  line(ctx, 300, 8, 300, 58, '#5a6e5a', 4);
  const lantern = changed ? '#1f9e9a' : '#e8a13a';
  ellipse(ctx, 300, 92, 27, 34, lantern);
  for (const dx of [-16, 0, 16]) {
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(300 + dx * 0.4, 92, 12, 33, 0, 0, Math.PI * 2); ctx.stroke();
  }
  fillRR(ctx, 286, 52, 28, 10, 4, '#5a4632');
  line(ctx, 300, 126, 300, 142, '#d64545', 4);
  circle(ctx, 300, 146, 5, '#d64545');
  // Sign across the arch
  signBoard(ctx, 300, 196, 210, 42, '#2e5a40', changed ? 'PALM HOUSE' : 'FERN HOUSE', '#ffe9b0', 25);
  // Parrot on a perch; tail feathers change colour
  line(ctx, 44, 226, 172, 226, '#7a5a3a', 8);
  line(ctx, 60, 226, 60, 398, '#7a5a3a', 7);
  const tail = changed ? '#3a7bd5' : '#d64545';
  poly(ctx, [[96, 196], [82, 262], [100, 266], [112, 204]], tail);
  poly(ctx, [[108, 198], [104, 258], [120, 256], [120, 202]], changed ? '#57b5e8' : '#f27b8a');
  ellipse(ctx, 108, 176, 24, 32, '#2e9e63', 0.18);
  ellipse(ctx, 116, 186, 15, 22, '#57c47e', 0.18);
  circle(ctx, 122, 140, 17, '#35b06e');
  poly(ctx, [[136, 134], [156, 142], [137, 152]], '#f4c542');
  circle(ctx, 126, 136, 3.4, '#14202e');
  circle(ctx, 118, 128, 6, '#f27bb5');
  line(ctx, 100, 206, 100, 224, '#e8a13a', 4);
  line(ctx, 116, 206, 116, 224, '#e8a13a', 4);
  // Butterflies (the big one changes colour)
  butterfly(ctx, 452, 120, changed ? '#f08a2e' : '#9b59d0');
  butterfly(ctx, 196, 108, '#3a9bd5');
  butterfly(ctx, 528, 206, '#f27bb5');
  // Tall striped pot, left (stripes vanish when changed)
  poly(ctx, [[34, 300], [98, 300], [88, 392], [44, 392]], '#c96a4a');
  fillRR(ctx, 28, 288, 76, 16, 5, '#b85a3c');
  if (!changed) {
    line(ctx, 38, 326, 94, 326, '#ffe9b0', 7);
    line(ctx, 41, 352, 91, 352, '#ffe9b0', 7);
  }
  bigLeaf(ctx, 66, 292, 96, -2.5, '#2e7d4f');
  bigLeaf(ctx, 66, 292, 110, -1.9, '#3f9e63');
  bigLeaf(ctx, 66, 292, 92, -1.25, '#57b877');
  // Fern cluster with a snail on a leaf (snail gone when changed)
  for (let i = 0; i < 6; i++) bigLeaf(ctx, 196, 396, 92 - Math.abs(i - 2.5) * 10, -2.7 + i * 0.34, i % 2 ? '#3f9e63' : '#2e7d4f');
  fillRR(ctx, 168, 392, 58, 40, 6, '#8a6238');
  if (!changed) {
    circle(ctx, 212, 300, 13, '#e8a13a');
    ctx.strokeStyle = '#b87a24'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(212, 300, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(212, 300, 3.6, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, 228, 310, 13, 6, '#a8c686');
    line(ctx, 238, 306, 246, 294, '#a8c686', 3.4);
    line(ctx, 232, 306, 236, 293, '#a8c686', 3.4);
    circle(ctx, 246, 293, 3, '#7da85e'); circle(ctx, 236, 292, 3, '#7da85e');
  }
  // Fountain in the centre; a duck lands when changed
  ellipse(ctx, 300, 402, 104, 30, '#9db8c4');
  ellipse(ctx, 300, 394, 96, 25, '#bfe3f2');
  ellipse(ctx, 300, 392, 78, 18, '#8fd0ee');
  fillRR(ctx, 288, 316, 24, 66, 8, '#9db8c4');
  ellipse(ctx, 300, 318, 44, 13, '#bfe3f2');
  ctx.strokeStyle = 'rgba(110,190,235,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(300, 292);
    ctx.quadraticCurveTo(300 + s * 52, 306, 300 + s * 66, 386);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(300, 292);
    ctx.quadraticCurveTo(300 + s * 30, 318, 300 + s * 34, 392);
    ctx.stroke();
  }
  circle(ctx, 300, 288, 9, '#bfe3f2');
  ring(ctx, 262, 392, 16, 'rgba(255,255,255,0.75)', 2.6);
  ring(ctx, 340, 396, 12, 'rgba(255,255,255,0.75)', 2.6);
  if (changed) {
    ellipse(ctx, 300, 360, 24, 15, '#f7d54d');
    circle(ctx, 320, 346, 11, '#f7d54d');
    poly(ctx, [[329, 344], [344, 349], [329, 354]], '#f08a2e');
    circle(ctx, 323, 343, 2.4, '#14202e');
    ellipse(ctx, 298, 358, 13, 8, '#e8bc2e', -0.3);
    poly(ctx, [[278, 354], [264, 344], [280, 366]], '#f7d54d');
  }
  // Giant flower, right (petals change colour)
  line(ctx, 500, 398, 500, 330, '#2e7d4f', 7);
  bigLeaf(ctx, 500, 376, 54, -0.5, '#3f9e63');
  bigLeaf(ctx, 500, 384, 48, Math.PI + 0.5, '#2e7d4f');
  const petal = changed ? '#f27bb5' : '#f4c542';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, 500 + Math.cos(a) * 26, 300 + Math.sin(a) * 26, 19, 12, petal, a);
  }
  circle(ctx, 500, 300, 16, '#8a5a2a');
  scatter(ctx, 1717, 18, 488, 288, 24, 24, '#6b4423', 1.2, 2.2);
  pottedPlant(ctx, 548, 404, 1.1, '#3a7da8', '#f27bb5');
  pottedPlant(ctx, 404, 414, 0.9, '#a34a3a', null);
  // Watering can (turns red)
  const can = changed ? '#d64545' : '#2e9e8e';
  fillRR(ctx, 126, 392, 52, 38, 8, can);
  poly(ctx, [[126, 404], [96, 384], [90, 394], [124, 420]], can);
  circle(ctx, 92, 390, 8, can);
  ctx.strokeStyle = can; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(152, 392, 20, Math.PI, 0); ctx.stroke();
  for (const [dx, dy] of [[-16, 22], [-6, 30], [-24, 32]]) circle(ctx, 92 + dx, 396 + dy, 3, 'rgba(110,190,235,0.9)');
  // Bench with a cushion (cushion gone when changed)
  fillRR(ctx, 404, 398, 104, 12, 5, '#7a5a3a');
  fillRR(ctx, 404, 362, 104, 10, 5, '#7a5a3a');
  for (const x of [412, 444, 476]) fillRR(ctx, x, 366, 9, 34, 4, '#8a6a45');
  fillRR(ctx, 412, 410, 10, 34, 4, '#6b4a28');
  fillRR(ctx, 490, 410, 10, 34, 4, '#6b4a28');
  if (!changed) {
    fillRR(ctx, 420, 378, 72, 20, 9, '#d64545');
    line(ctx, 456, 378, 456, 398, 'rgba(255,255,255,0.6)', 4);
  }
  // Small flowers along the floor edge
  for (const [x, c] of [[36, '#f27bb5'], [238, '#f4c542'], [386, '#9b59d0'], [566, '#f08a2e']]) {
    line(ctx, x, 452, x, 432, '#2e7d4f', 3.4);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 7, 428 + Math.sin(a) * 7, 5, c);
    }
    circle(ctx, x, 428, 3.6, '#fff3c4');
  }
}
