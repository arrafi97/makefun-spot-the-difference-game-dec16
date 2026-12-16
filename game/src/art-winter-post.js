// Case 4 — The Winter Post Office. Ten details change: chimney
// smoke, the pine's star, the sign, the wreath bow, the window
// curtains, an icicle, the post-box flag, the snowman's scarf,
// the sled's parcel and the cat in the window.
import { circle, ring, line, poly, ellipse, fillRR, gradient, scatter, text, signBoard } from './draw-helpers.js';

export const diffs = [
  { x: 428, y: 84, r: 34, label: 'the chimney smoke changed shape' },
  { x: 84, y: 128, r: 30, label: 'the pine lost its star' },
  { x: 300, y: 196, r: 46, label: 'the sign now reads MAIL' },
  { x: 300, y: 292, r: 34, label: 'the wreath bow turned gold' },
  { x: 196, y: 282, r: 34, label: 'the curtains turned blue' },
  { x: 452, y: 222, r: 30, label: 'the longest icicle melted' },
  { x: 128, y: 366, r: 34, label: 'the post-box flag went down' },
  { x: 500, y: 330, r: 36, label: "the snowman's scarf turned green" },
  { x: 356, y: 424, r: 36, label: 'the sled parcel turned purple' },
  { x: 404, y: 282, r: 32, label: 'a cat appeared in the window' },
];

function snowyPine(ctx, x, baseY, h) {
  poly(ctx, [[x - 8, baseY], [x + 8, baseY], [x + 5, baseY - 24], [x - 5, baseY - 24]], '#5a3d26');
  for (let i = 0; i < 4; i++) {
    const w = 76 - i * 14;
    const y = baseY - 16 - i * (h / 4.6);
    poly(ctx, [[x - w / 2, y], [x + w / 2, y], [x, y - h / 3.2]], i % 2 ? '#1f5c40' : '#276e4c');
    ellipse(ctx, x - w / 4, y - 4, w / 4.4, 6, 'rgba(255,255,255,0.85)');
    ellipse(ctx, x + w / 4.4, y - 8, w / 5.4, 5, 'rgba(255,255,255,0.7)');
  }
  for (const [dx, dy, c] of [[-18, -64, '#d64545'], [14, -96, '#f4c542'], [-10, -128, '#3a9bd5'], [12, -156, '#f27bb5'], [-6, -182, '#d64545']]) {
    circle(ctx, x + dx, baseY + dy, 5.4, c);
  }
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

export function draw(ctx, changed) {
  gradient(ctx, 0, 0, 600, 470, [[0, '#a8c8e8'], [0.55, '#d8e8f5'], [1, '#eef5fb']]);
  scatter(ctx, 20261216, 110, 0, 0, 600, 380, 'rgba(255,255,255,0.95)', 1.2, 3);
  circle(ctx, 540, 58, 26, '#fff3c4');
  ring(ctx, 540, 58, 34, 'rgba(255,243,196,0.6)', 4);
  // Distant rooftops and hills
  ellipse(ctx, 60, 360, 220, 70, '#e4eef7');
  ellipse(ctx, 560, 366, 220, 76, '#ddeaf4');
  fillRR(ctx, 0, 352, 600, 118, 0, '#f7fbff');
  scatter(ctx, 555, 40, 0, 380, 600, 80, 'rgba(170,200,230,0.5)', 1.4, 3);
  // The post office building
  fillRR(ctx, 168, 216, 264, 168, 6, '#b84a42');
  for (let y = 236; y < 380; y += 22) line(ctx, 168, y, 432, y, 'rgba(0,0,0,0.14)', 3);
  poly(ctx, [[150, 222], [450, 222], [300, 128]], '#5a4632');
  poly(ctx, [[150, 222], [450, 222], [300, 128]], 'rgba(255,255,255,0.0)');
  // Snow cap on the roof
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(158, 218); ctx.lineTo(300, 130); ctx.lineTo(442, 218); ctx.stroke();
  // Chimney and its smoke (rings vs a single puff trail)
  fillRR(ctx, 404, 118, 34, 56, 3, '#8a4a42');
  fillRR(ctx, 398, 110, 46, 12, 4, '#ffffff');
  if (!changed) {
    ring(ctx, 420, 92, 10, 'rgba(255,255,255,0.95)', 5);
    ring(ctx, 438, 66, 14, 'rgba(255,255,255,0.85)', 5);
    ring(ctx, 462, 40, 18, 'rgba(255,255,255,0.7)', 5);
  } else {
    ellipse(ctx, 424, 92, 17, 12, 'rgba(255,255,255,0.95)');
    ellipse(ctx, 446, 70, 22, 15, 'rgba(255,255,255,0.85)');
    ellipse(ctx, 474, 48, 27, 18, 'rgba(255,255,255,0.7)');
  }
  // Icicles along the eave; the longest melts when changed
  const icicles = [176, 206, 236, 368, 398, 424, 452];
  icicles.forEach((x, i) => {
    const len = i === 6 ? 44 : 20 + (i % 3) * 7;
    if (changed && i === 6) return;
    poly(ctx, [[x - 5, 224], [x + 5, 224], [x, 224 + len]], 'rgba(190,225,250,0.95)');
  });
  // Sign over the door
  signBoard(ctx, 300, 196, 168, 40, '#3f5a3a', changed ? '— MAIL —' : '— POST —', '#ffe9b0', 24);
  // Door with wreath (bow colour changes)
  fillRR(ctx, 268, 276, 64, 108, 26, '#3f5a3a');
  circle(ctx, 322, 334, 4.4, '#f4c542');
  ring(ctx, 300, 306, 21, '#2e7d4f', 10);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    circle(ctx, 300 + Math.cos(a) * 21, 306 + Math.sin(a) * 21, 3.6, '#d64545');
  }
  const bow = changed ? '#f4c542' : '#d64545';
  poly(ctx, [[300, 326], [284, 316], [286, 334]], bow);
  poly(ctx, [[300, 326], [316, 316], [314, 334]], bow);
  circle(ctx, 300, 326, 5, bow);
  // Windows: curtains left, cat appears right when changed
  for (const wx of [196, 404]) {
    fillRR(ctx, wx - 34, 248, 68, 68, 6, '#7a5a3a');
    fillRR(ctx, wx - 28, 254, 56, 56, 4, '#ffe9a8');
    line(ctx, wx, 254, wx, 310, '#7a5a3a', 4);
    line(ctx, wx - 28, 282, wx + 28, 282, '#7a5a3a', 4);
    ellipse(ctx, wx, 318, 40, 7, '#ffffff');
  }
  const curtain = changed ? '#3a7bd5' : '#d64545';
  poly(ctx, [[168, 254], [196, 254], [184, 310], [168, 310]], curtain);
  poly(ctx, [[224, 254], [196, 254], [208, 310], [224, 310]], curtain);
  if (changed) {
    ellipse(ctx, 404, 300, 15, 11, '#3a3a46');
    circle(ctx, 416, 290, 8.4, '#3a3a46');
    poly(ctx, [[410, 284], [412, 276], [416, 283]], '#3a3a46');
    poly(ctx, [[418, 283], [422, 276], [424, 284]], '#3a3a46');
    circle(ctx, 419, 289, 1.6, '#ffd873');
  }
  // Steps, lanterns
  fillRR(ctx, 256, 384, 88, 10, 4, '#ffffff');
  fillRR(ctx, 246, 394, 108, 10, 4, '#eef5fb');
  for (const lx of [240, 360]) {
    line(ctx, lx, 384, lx, 330, '#33302a', 5);
    fillRR(ctx, lx - 10, 306, 20, 26, 5, '#33302a');
    circle(ctx, lx, 319, 7, '#ffd873');
    ring(ctx, lx, 319, 13, 'rgba(255,216,115,0.45)', 3);
  }
  // Decorated pine with a star (star gone when changed)
  snowyPine(ctx, 84, 404, 250);
  if (!changed) star(ctx, 84, 128, 17, '#f4c542');
  snowyPine(ctx, 560, 410, 180);
  // Red post box; its flag drops when changed
  fillRR(ctx, 104, 336, 48, 74, 16, '#c93a3a');
  fillRR(ctx, 112, 354, 32, 7, 3, '#5a1f1f');
  text(ctx, 'POST', 128, 384, 14, '#ffffff');
  ellipse(ctx, 128, 412, 30, 6, '#dbe9f5');
  if (!changed) {
    line(ctx, 152, 352, 152, 322, '#8a2a2a', 5);
    fillRR(ctx, 152, 318, 26, 15, 3, '#f4c542');
  } else {
    line(ctx, 152, 352, 176, 366, '#8a2a2a', 5);
    fillRR(ctx, 168, 360, 24, 14, 3, '#f4c542');
  }
  // Snowman with a scarf that changes colour
  circle(ctx, 500, 396, 34, '#ffffff');
  circle(ctx, 500, 344, 24, '#ffffff');
  circle(ctx, 500, 308, 17, '#ffffff');
  circle(ctx, 494, 304, 2.6, '#1d1d26'); circle(ctx, 506, 304, 2.6, '#1d1d26');
  poly(ctx, [[500, 310], [528, 315], [500, 317]], '#f08a2e');
  for (const dy of [-6, 8, 22]) circle(ctx, 500, 344 + dy, 3.4, '#1d1d26');
  const scarf = changed ? '#2e9e63' : '#d64545';
  fillRR(ctx, 478, 320, 44, 11, 5, scarf);
  fillRR(ctx, 512, 328, 13, 34, 5, scarf);
  line(ctx, 468, 338, 436, 316, '#7a5a3a', 5);
  line(ctx, 532, 338, 562, 318, '#7a5a3a', 5);
  fillRR(ctx, 482, 282, 36, 8, 4, '#33302a');
  fillRR(ctx, 488, 258, 24, 26, 4, '#33302a');
  // Sled with a parcel (parcel colour changes)
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(300, 442); ctx.lineTo(404, 442); ctx.quadraticCurveTo(424, 442, 422, 424); ctx.stroke();
  for (const x of [318, 352, 386]) line(ctx, x, 442, x, 424, '#8a5a34', 5);
  fillRR(ctx, 306, 414, 104, 11, 5, '#a9713f');
  fillRR(ctx, 326, 376, 58, 40, 5, changed ? '#9b59d0' : '#3a9bd5');
  line(ctx, 355, 376, 355, 416, '#ffe9b0', 6);
  line(ctx, 326, 396, 384, 396, '#ffe9b0', 6);
  circle(ctx, 348, 370, 7, '#ffe9b0'); circle(ctx, 363, 370, 7, '#ffe9b0');
  // Footprints in the snow
  for (let i = 0; i < 5; i++) ellipse(ctx, 210 + i * 22, 428 + (i % 2) * 12, 8, 4.4, 'rgba(170,200,230,0.75)', 0.4);
}
