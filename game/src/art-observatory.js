// Case 1 — Star Hill Observatory at dusk. Ten details change between the
// two panels: moon, comet, flag, telescope, owl, window, pine lights,
// cat collar, sign and a stepping stone.
import { circle, ring, line, poly, ellipse, fillRR, gradient, scatter, text, cat, signBoard } from './draw-helpers.js';

export const diffs = [
  { x: 92, y: 76, r: 36, label: 'the moon changed phase' },
  { x: 452, y: 62, r: 34, label: 'the comet vanished' },
  { x: 248, y: 122, r: 26, label: 'the dome flag changed colour' },
  { x: 272, y: 176, r: 34, label: 'the telescope turned teal' },
  { x: 538, y: 198, r: 30, label: 'the owl flew away' },
  { x: 494, y: 324, r: 28, label: 'the cottage window went dark' },
  { x: 64, y: 302, r: 34, label: 'the pine lost its gold lights' },
  { x: 368, y: 398, r: 30, label: 'the cat lost its red collar' },
  { x: 112, y: 430, r: 40, label: 'the sign now reads MOON HILL' },
  { x: 302, y: 440, r: 30, label: 'a stepping stone is missing' },
];

function pine(ctx, x, baseY, h, lights) {
  poly(ctx, [[x - 8, baseY], [x + 8, baseY], [x + 5, baseY - 26], [x - 5, baseY - 26]], '#5a3d26');
  for (let i = 0; i < 4; i++) {
    const w = 58 - i * 11;
    const y = baseY - 18 - i * (h / 4.4);
    poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x, y - h / 3.4]], i % 2 ? '#1f5c40' : '#276e4c');
  }
  if (lights) {
    for (const [dx, dy] of [[-14, -52], [12, -78], [-8, -108], [10, -132], [0, -156]]) {
      circle(ctx, x + dx, baseY + dy, 5, '#f4c542');
      ring(ctx, x + dx, baseY + dy, 8, 'rgba(244,197,66,0.45)', 2);
    }
  }
}

export function draw(ctx, changed) {
  gradient(ctx, 0, 0, 600, 470, [[0, '#1b2450'], [0.55, '#3a3f7d'], [0.78, '#8a5a7d'], [1, '#2c2a4a']]);
  scatter(ctx, 12345, 130, 0, 0, 600, 300, 'rgba(255,255,255,0.85)', 0.8, 2.2);
  // Milky-way band
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#cfd8ff';
  ctx.beginPath();
  ctx.ellipse(330, 92, 300, 34, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Moon: crescent in the original, full in the changed panel.
  circle(ctx, 92, 76, 30, '#f7e8b0');
  if (!changed) circle(ctx, 108, 66, 26, '#232a5c');
  else { circle(ctx, 82, 68, 6, '#e3d08e'); circle(ctx, 100, 86, 4.5, '#e3d08e'); }
  ring(ctx, 92, 76, 38, 'rgba(247,232,176,0.35)', 3);
  // Comet (original only)
  if (!changed) {
    line(ctx, 486, 44, 428, 78, 'rgba(160,220,255,0.75)', 5);
    line(ctx, 486, 44, 440, 86, 'rgba(160,220,255,0.4)', 3);
    circle(ctx, 488, 43, 8, '#dff4ff');
  }
  // Constellation with connecting lines
  const stars = [[330, 60], [362, 84], [398, 72], [420, 104], [384, 122]];
  for (let i = 0; i < stars.length - 1; i++) line(ctx, stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1], 'rgba(255,255,255,0.35)', 1.5);
  for (const [x, y] of stars) circle(ctx, x, y, 3.4, '#ffffff');
  // Hills and ground
  ellipse(ctx, 90, 392, 260, 78, '#2e4a5e');
  ellipse(ctx, 520, 398, 260, 84, '#274257');
  gradient(ctx, 0, 352, 600, 118, [[0, '#2f6b4a'], [1, '#1e4a33']]);
  scatter(ctx, 777, 60, 0, 380, 600, 84, 'rgba(255,255,255,0.28)', 1, 2.2);
  // Observatory: base, dome, slit, telescope, flag
  fillRR(ctx, 158, 252, 176, 140, 8, '#e8ddc8');
  fillRR(ctx, 158, 252, 176, 18, 8, '#c9b896');
  for (let i = 0; i < 5; i++) line(ctx, 182 + i * 32, 276, 182 + i * 32, 384, 'rgba(120,100,70,0.35)', 3);
  ctx.fillStyle = '#7d8fb3';
  ctx.beginPath(); ctx.arc(246, 254, 92, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,50,80,0.5)'; ctx.lineWidth = 3;
  for (const a of [0.35, 0.7, 1.05, 1.4]) {
    ctx.beginPath(); ctx.arc(246, 254, 92 * Math.cos(a * 0.0) - a * 18, Math.PI, 0); ctx.stroke();
  }
  poly(ctx, [[232, 254], [262, 254], [254, 168], [238, 168]], '#141b38');
  // Telescope poking through the slit
  ctx.save();
  ctx.translate(272, 176); ctx.rotate(-0.62);
  fillRR(ctx, -52, -11, 104, 22, 10, changed ? '#1f9e9a' : '#c9962e');
  fillRR(ctx, 38, -14, 18, 28, 6, changed ? '#15706c' : '#9a721f');
  fillRR(ctx, -58, -8, 14, 16, 5, '#333a55');
  ctx.restore();
  line(ctx, 246, 162, 246, 122, '#e8ddc8', 4);
  poly(ctx, [[246, 122], [246, 140], [274, 131]], changed ? '#3a7bd5' : '#d64545');
  // Round window and door
  circle(ctx, 196, 312, 17, '#ffd873'); ring(ctx, 196, 312, 17, '#8a6f45', 4);
  line(ctx, 196, 295, 196, 329, '#8a6f45', 3); line(ctx, 179, 312, 213, 312, '#8a6f45', 3);
  fillRR(ctx, 272, 316, 40, 76, 16, '#6b4632');
  circle(ctx, 304, 356, 4, '#f4c542');
  // Cottage on the right
  fillRR(ctx, 428, 298, 128, 94, 6, '#f0e2cc');
  poly(ctx, [[416, 302], [568, 302], [492, 252]], '#a34a3a');
  fillRR(ctx, 524, 258, 20, 34, 3, '#8a6f5a');
  fillRR(ctx, 448, 330, 34, 62, 5, '#5a7d4f');
  circle(ctx, 474, 362, 3.5, '#f4c542');
  fillRR(ctx, 494, 308, 34, 34, 4, changed ? '#2c3550' : '#ffd873');
  ctx.strokeStyle = '#8a6f45'; ctx.lineWidth = 3;
  ctx.strokeRect(494, 308, 34, 34);
  line(ctx, 511, 308, 511, 342, '#8a6f45', 3);
  // Pines, owl tree
  pine(ctx, 64, 392, 190, !changed);
  pine(ctx, 128, 398, 130, false);
  pine(ctx, 578, 396, 150, false);
  line(ctx, 512, 238, 566, 214, '#4a3220', 7);
  if (!changed) {
    ellipse(ctx, 538, 198, 15, 19, '#8a6a48');
    circle(ctx, 532, 190, 6.5, '#f3e2c2'); circle(ctx, 544, 190, 6.5, '#f3e2c2');
    circle(ctx, 532, 190, 3, '#1d1d26'); circle(ctx, 544, 190, 3, '#1d1d26');
    poly(ctx, [[534, 197], [542, 197], [538, 203]], '#e08a2e');
    poly(ctx, [[526, 182], [530, 172], [534, 182]], '#8a6a48');
    poly(ctx, [[542, 182], [546, 172], [550, 182]], '#8a6a48');
  }
  // Fence with the cat sitting on it
  for (let x = 330; x <= 420; x += 18) fillRR(ctx, x, 392, 7, 34, 3, '#7a5a3a');
  line(ctx, 326, 402, 428, 402, '#7a5a3a', 5);
  cat(ctx, 368, 392, 0.95, '#3a3a46', changed ? null : '#d64545');
  // Path of stepping stones (one missing when changed)
  const stones = [[268, 410], [302, 440], [258, 452], [338, 424], [368, 452]];
  stones.forEach(([x, y], i) => {
    if (changed && i === 1) return;
    ellipse(ctx, x, y, 24, 9, '#b9b3a4');
    ellipse(ctx, x - 4, y - 2, 16, 5, '#cfc9ba');
  });
  signBoard(ctx, 112, 430, 132, 36, '#5a4632', changed ? 'MOON HILL' : 'STAR HILL', '#ffe9b0', 19);
  line(ctx, 72, 448, 72, 468, '#4a3826', 6); line(ctx, 152, 448, 152, 468, '#4a3826', 6);
  text(ctx, 'est. 1897', 246, 286, 13, '#7a6a4f');
}
