// Shared canvas primitives for Detective Duo's five hand-drawn scenes.
// Every scene module draws the same picture twice; a `changed` flag flips
// only the details listed in that scene's difference table, so the two
// panels are near-identical by construction.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function fillRR(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function sans(ctx, str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function gradient(ctx, x, y, w, h, stops) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// A deterministic scatter of dots (stars, snow, bubbles, sparkles) so both
// panels share exactly the same field; `seed` differs per scene.
export function scatter(ctx, seed, count, x, y, w, h, color, rMin = 1, rMax = 2.6) {
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + next() * w;
    const py = y + next() * h;
    const r = rMin + next() * (rMax - rMin);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A leafy plant in a pot; `bloom` picks the flower colour (a difference
// in several scenes), `leaves` how many fronds it carries.
export function pottedPlant(ctx, x, y, scale, potColor, bloom) {
  poly(ctx, [[x - 20 * scale, y], [x + 20 * scale, y], [x + 14 * scale, y + 30 * scale], [x - 14 * scale, y + 30 * scale]], potColor);
  fillRR(ctx, x - 23 * scale, y - 6 * scale, 46 * scale, 9 * scale, 3, potColor);
  for (let i = -2; i <= 2; i++) {
    const tipX = x + i * 15 * scale;
    const tipY = y - (34 - Math.abs(i) * 6) * scale;
    line(ctx, x, y - 4 * scale, tipX, tipY, '#2e7d4f', 3 * scale);
    ellipse(ctx, tipX, tipY, 9 * scale, 5 * scale, i % 2 ? '#3f9e63' : '#57b877', i * 0.5);
  }
  if (bloom) {
    circle(ctx, x - 16 * scale, y - 26 * scale, 6 * scale, bloom);
    circle(ctx, x + 15 * scale, y - 30 * scale, 6 * scale, bloom);
    circle(ctx, x, y - 40 * scale, 6.5 * scale, bloom);
  }
}

// A simple seated cat silhouette with tail; `collar` may be null.
export function cat(ctx, x, y, scale, fur, collar) {
  ellipse(ctx, x, y, 20 * scale, 15 * scale, fur);
  circle(ctx, x + 14 * scale, y - 14 * scale, 11 * scale, fur);
  poly(ctx, [[x + 6 * scale, y - 22 * scale], [x + 10 * scale, y - 33 * scale], [x + 15 * scale, y - 23 * scale]], fur);
  poly(ctx, [[x + 17 * scale, y - 23 * scale], [x + 23 * scale, y - 33 * scale], [x + 25 * scale, y - 21 * scale]], fur);
  ctx.strokeStyle = fur;
  ctx.lineWidth = 5 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 18 * scale, y + 4 * scale);
  ctx.quadraticCurveTo(x - 34 * scale, y - 2 * scale, x - 30 * scale, y - 20 * scale);
  ctx.stroke();
  circle(ctx, x + 18 * scale, y - 15 * scale, 1.8 * scale, '#1d1d26');
  if (collar) {
    ctx.strokeStyle = collar;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.arc(x + 13 * scale, y - 6 * scale, 9 * scale, 0.3, Math.PI - 0.4);
    ctx.stroke();
    circle(ctx, x + 13 * scale, y + 3 * scale, 3 * scale, '#f4c542');
  }
}

// A hanging sign board with a word on it (sign text is a classic
// difference: the word, its colour, or the board itself changes).
export function signBoard(ctx, x, y, w, h, board, word, ink, size = 19) {
  fillRR(ctx, x - w / 2, y - h / 2, w, h, 7, board);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  rr(ctx, x - w / 2, y - h / 2, w, h, 7);
  ctx.stroke();
  text(ctx, word, x, y + 1, size, ink);
}
