// Where Is My Mind — Maxence Cyrin (piano). Calm and unmoored: the feeling of
// drifting slightly outside yourself, and finding your way back.
// STYLE: sheet music. A pale engraved page, five-line staves, notes as ink
// ovals, pencil marks. Everything grey but one blue note. On eights.
// STORY: the ronin walks a staff like a tightrope, drives along it, and the
// page starts to come loose: the staff curls, the notes float off, the ronin
// photographs the one blue note, the page empties and they fall through it.
// In the storm of notes they reach for the blue one and catch it, the staves
// draw themselves back, and the lines become a road home to the SUV.
//   0 a staff draws itself, notes arrive (title)   1 walking the top line, stepping over notes
//   2 driving the SUV along the staff               3 the staff curls into a spiral; upside down
//   4 through the viewfinder: notes drifting up, the blue one framed
//   5 the page empties                              6 falling through rows of staves
//   7 floating; the notes begin to circle           8 the storm of notes; reaching (climax)
//   9 caught: the staves draw back in               10 the lines become a road at dusk; sitting by the SUV
// Every chapter cuts on the music between a wide page, the ronin close, their own eyes, a detail.
import { rnd, TAU, smooth, lerp, clamp, cut, every, walker, suv } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.79, 0.89];
const CAD = [8, 8, 8, 8, 8, 8, 4, 4, 4, 8, 8];
const FR = [
  ['wide', 'det'],
  ['wide', 'pov', 'ron', 'det'],
  ['wide', 'pov', 'ron'],
  ['wide', 'ron', 'det'],
  ['pov', 'wide', 'pov', 'ron'],
  ['wide', 'ron', 'det'],
  ['wide', 'pov', 'ron'],
  ['wide', 'ron', 'det', 'rev'],
  ['wide', 'pov', 'ron', 'det', 'pov'],
  ['wide', 'ron', 'pov'],
  ['wide', 'pov', 'ron'],
];
const PAGE = '#e9e6dc', INK = '#2c2a2b', LINE = '#8f8a86', BLUE = '#6c86a8', SKIN = '#cdbfae';
const TEXT = [
  'Your feet are here. The rest of you is somewhere else.',
  'Driving the line, not really steering.',
  'The ground turns over. You hardly notice.',
  'Try to keep one moment. Frame it.',
  'Then nothing at all, and it is quiet.',
  'Falling, slowly, through everything you meant to play.',
  'The notes come loose and circle you.',
  'Reach. One of them is yours.',
  'The lines come back, one by one.',
  'Come back slowly. You were never far.',
];
// a slow four-note figure repeating
const FIG = [0, 2, 4, 2, 1, 3, 5, 3];

function staff(ctx, x0, x1, y, gap, color = LINE) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, gap * 0.08);
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(x0, y + k * gap);
    ctx.lineTo(x1, y + k * gap);
    ctx.stroke();
  }
}

function note(ctx, x, y, gap, color = INK, stem = 1) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, gap * 0.62, gap * 0.44, -0.35, 0, TAU);
  ctx.fill();
  if (stem) {
    ctx.lineWidth = Math.max(1, gap * 0.1);
    ctx.beginPath();
    ctx.moveTo(x + gap * 0.56, y);
    ctx.lineTo(x + gap * 0.56, y - gap * 3.2 * stem);
    ctx.stroke();
  }
}

function paper(ctx, w, h, tone = PAGE, drift = 0) {
  ctx.fillStyle = tone;
  ctx.fillRect(-w, -h, w * 3, h * 3);
  for (let n = 0; n < 6; n++) {
    ctx.fillStyle = 'rgba(120,115,110,0.06)';
    ctx.beginPath();
    ctx.ellipse(rnd(n, 4) * w + Math.sin(drift * 0.2 + n) * w * 0.05, rnd(n, 5) * h, w * 0.2, h * 0.06, rnd(n, 6), 0, TAU);
    ctx.fill();
  }
}

// an ink ring spreading from a note when the piano strikes it
function ring(ctx, x, y, r, a, color = INK) {
  if (a <= 0.01) return;
  ctx.strokeStyle = color;
  ctx.globalAlpha = a;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// a pencil-drawn hand: pale fill, graphite outline, the cloak sleeve
function hand(ctx, x, y, s, rot, { open = 0, hold = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-0.6, 0.5);
  ctx.lineTo(0.6, 0.5);
  ctx.lineTo(0.8, 3.5);
  ctx.lineTo(-0.8, 3.5);
  ctx.fill();
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.06;
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.5, 0.58, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  for (let k = 0; k < 4; k++) {
    const a = (k - 1.5) * (0.18 + open * 0.2);
    ctx.save();
    ctx.translate(-0.3 + k * 0.2, -0.45);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.roundRect(-0.09, -0.5 + hold * 0.25, 0.18, 0.55 - hold * 0.25, 0.09);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(-0.48, 0.05);
  ctx.rotate(-0.8 - open * 0.4);
  ctx.beginPath();
  ctx.roundRect(-0.1, -0.45, 0.2, 0.5, 0.1);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function balance(ctx, x, y, s, sway, step) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  walker(ctx, 0, -step, s, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1.5, s * 0.12);
  ctx.beginPath();
  ctx.moveTo(-s * 1.8, -s * 2.1 - step + Math.sin(sway * 6) * s * 0.3);
  ctx.lineTo(s * 1.8, -s * 2.1 - step - Math.sin(sway * 6) * s * 0.3);
  ctx.stroke();
  ctx.restore();
}

// ---- chapters ----

function title(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gap = m * 0.03, y = h * 0.42;
  L(w * 0.5, y + gap * 2, w * 0.3, y + gap * 2);
  paper(ctx, w, h, PAGE, f.t);
  const drawn = smooth(0, 0.4, u);
  staff(ctx, w * 0.1, w * (0.1 + 0.8 * drawn), y, gap);
  const shown = Math.floor(f.bar) + 1;
  for (let k = 0; k < Math.min(12, shown); k++) {
    const nx = w * (0.18 + k * 0.062), ny = y + gap * (4 - FIG[k % 8] * 0.5);
    note(ctx, nx, ny, gap, k === 7 ? BLUE : INK);
    if (k === shown - 1) ring(ctx, nx, ny, gap * (1 + (1 - f.beat) * 3), f.beat * 0.6);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.font = `${gap * 4.6}px Georgia, serif`;
  ctx.fillStyle = INK;
  ctx.globalAlpha = smooth(0.1, 0.3, u);
  ctx.fillText('𝄞', w * 0.1, y + gap * 3.9);
  ctx.globalAlpha = 1;
}

function line(ctx, w, h, f, u, L) {
  // a long staff scrolls past; the ronin balances along the top line, one step per beat
  const m = Math.min(w, h), gap = m * 0.03, y = h * 0.56, g = gap * 1.6, rx = w * 0.42;
  const sp = f.bar * gap * 2.2;
  L(rx, y - m * 0.08, rx + g * 4, y + g * 2);
  paper(ctx, w, h, PAGE, f.t);
  staff(ctx, -w, w * 2, y, g);
  const off = sp % (g * 9);
  for (let k = -3; k < w / (g * 9) + 4; k++) {
    const idx = k + Math.floor(sp / (g * 9));
    const x = k * g * 9 - off;
    const ny = y + g * (4 - FIG[((idx % 8) + 8) % 8] * 0.5);
    note(ctx, x, ny, g, idx % 8 === 5 ? BLUE : INK);
    const near = 1 - clamp(Math.abs(x - rx) / (g * 4));
    ring(ctx, x, ny, g * (1 + (1 - f.beat) * 2), f.beat * near * 0.6);
    if (idx % 4 === 0) {
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x + g * 4, y);
      ctx.lineTo(x + g * 4, y + g * 4);
      ctx.stroke();
    }
  }
  const step = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.008;
  balance(ctx, rx, y, m * 0.04, Math.sin(f.t * 1.1) * 0.08 + Math.sin(f.bar * Math.PI / 2) * 0.03, step);
}

function drive(ctx, w, h, f, u, L) {
  // the SUV drives the top line of a staff that runs over hills; notes roll past like stones
  const m = Math.min(w, h), gap = m * 0.03, g = gap * 1.4, sx = w * 0.45;
  const yAt = (x) => h * 0.6 + Math.sin((x + f.t * m * 0.25) / w * 4) * h * 0.06;
  const y0 = yAt(sx), slope = Math.atan2(yAt(sx + 10) - yAt(sx - 10), 20);
  L(sx, y0 - m * 0.06, sx + m * 0.3, y0);
  paper(ctx, w, h, '#e4e0d6', f.t);
  for (let k = 0; k < 3; k++) {
    const cx = ((rnd(k, 3) * w - f.t * m * 0.02 * (k + 1)) % (w * 1.3) + w * 1.3) % (w * 1.3) - w * 0.15;
    note(ctx, cx, h * (0.15 + k * 0.08), gap * 0.7, 'rgba(44,42,43,0.25)', 0.6);
  }
  ctx.strokeStyle = LINE;
  ctx.lineWidth = Math.max(1, g * 0.08);
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    for (let x = -w * 0.2; x <= w * 1.2; x += w / 60) ctx.lineTo(x, yAt(x) + k * g);
    ctx.stroke();
  }
  const roll = f.t * m * 0.25, sp = g * 7;
  for (let k = -2; k < w / sp + 3; k++) {
    const x = k * sp - (roll % sp), idx = k + Math.floor(roll / sp);
    note(ctx, x, yAt(x) + g * (4 - FIG[((idx % 8) + 8) % 8] * 0.5), g, idx % 8 === 3 ? BLUE : INK);
  }
  ctx.save();
  ctx.translate(sx, y0 - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.004);
  ctx.rotate(slope);
  suv(ctx, 0, 0, m * 0.025, INK, { glass: PAGE, spin: -f.t * 6, lights: 0.6 });
  ctx.restore();
  // pencil speed lines behind
  ctx.strokeStyle = 'rgba(44,42,43,0.35)';
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    const yy = y0 - m * 0.02 - k * m * 0.015, len = m * (0.06 + 0.05 * f.beat);
    ctx.beginPath();
    ctx.moveTo(sx - m * 0.13 - len, yy);
    ctx.lineTo(sx - m * 0.13, yy);
    ctx.stroke();
  }
}

function spiral(ctx, w, h, f, u, L) {
  // the staff curls into a spiral; the walker follows it round, upside down at the top
  const m = Math.min(w, h), gap = m * 0.03, cx = w * 0.5, cy = h * 0.5, turn = f.t * 0.25;
  const a = TAU * 1.1 + f.bar * 0.06, r = m * (0.08 + a * 0.032) - gap * 0.2;
  const wx = cx + Math.cos(a + turn) * r, wy = cy + Math.sin(a + turn) * r;
  L(wx, wy, cx, cy);
  paper(ctx, w, h, '#e3dfd3', f.t);
  ctx.lineWidth = Math.max(1, gap * 0.08);
  for (let k = 0; k < 5; k++) {
    ctx.strokeStyle = LINE;
    ctx.beginPath();
    for (let b = 0; b < TAU * 2.4; b += 0.05) {
      const rr = m * (0.08 + b * 0.032) + k * gap;
      const x = cx + Math.cos(b + turn) * rr, y = cy + Math.sin(b + turn) * rr;
      b ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  const lit = f.n % 14;
  for (let k = 0; k < 14; k++) {
    const b = 0.6 + k * 0.62, rr = m * (0.08 + b * 0.032) + gap * (FIG[k % 8] * 0.5);
    const x = cx + Math.cos(b + turn) * rr, y = cy + Math.sin(b + turn) * rr;
    note(ctx, x, y, gap * 0.9, k === 9 ? BLUE : INK, 0);
    if (k === lit) ring(ctx, x, y, gap * (1 + (1 - f.beat) * 3), f.beat * 0.7);
  }
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(a + turn + Math.PI / 2);
  walker(ctx, 0, -Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.004, m * 0.03, INK);
  ctx.restore();
}

function float(ctx, w, h, f, u, L, ch) {
  // 5: the page empties around the ronin; 7: the notes come back and circle
  const m = Math.min(w, h), gap = m * 0.03, cx = w * 0.5, cy = h * 0.5 + Math.sin(f.t * 0.8) * m * 0.03;
  L(cx, cy, cx + m * 0.3, cy);
  paper(ctx, w, h, ch === 5 ? '#f0eee8' : '#e7e3d9', f.t);
  if (ch === 5) {
    // the last staff lines lift off and fade, one per bar
    for (let k = 0; k < 5; k++) {
      const go = smooth(k * 0.15, k * 0.15 + 0.3, u);
      ctx.globalAlpha = 1 - go;
      staff(ctx, -w, w * 2, h * 0.7 + k * gap * 3 - go * h * 0.5, gap, LINE);
    }
    ctx.globalAlpha = 1;
  }
  const n = ch === 5 ? 6 : 16, speed = ch === 5 ? 0.06 : 0.12 + 0.1 * u;
  for (let k = 0; k < n; k++) {
    const a = f.t * speed * (k % 2 ? 1 : -1) + (k * TAU) / n + (ch === 7 ? f.bar * 0.05 : 0);
    const rr = m * (0.22 + 0.05 * (k % 4)) * (1 + (ch === 7 ? f.down * 0.06 : 0));
    const x = cx + Math.cos(a) * rr * 1.3, y = cy + Math.sin(a) * rr;
    note(ctx, x, y, gap * 1.2, k === 2 ? BLUE : ch === 5 ? 'rgba(44,42,43,0.45)' : INK, 0.7);
    if (k === f.n % n) ring(ctx, x, y, gap * (1 + (1 - f.beat) * 3), f.beat * 0.6, k === 2 ? BLUE : INK);
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(f.t * 0.18);
  walker(ctx, 0, m * 0.05, m * 0.035, INK);
  ctx.restore();
}

function rise(ctx, w, h, f, u, L) {
  // the ronin on the last staff, camera up; notes lift off the page like balloons; the shutter on every bar
  const m = Math.min(w, h), gap = m * 0.03, rx = w * 0.3, ry = h * 0.84;
  const bx = w * 0.62 + Math.sin(f.t * 0.5) * m * 0.05, by = h * 0.35 + Math.cos(f.t * 0.4) * m * 0.03;
  L(rx, ry - m * 0.1, bx, by);
  paper(ctx, w, h, '#e2ded4', f.t);
  staff(ctx, -w, w * 2, ry, gap * 1.2);
  for (let k = 0; k < 14; k++) {
    const life = (f.t * 0.06 + rnd(k, 1)) % 1;
    note(ctx, w * (0.1 + 0.85 * rnd(k, 2)) + Math.sin(f.t * 0.7 + k) * m * 0.03, h * (0.95 - life * 1.1), gap * (1 + rnd(k, 3)), 'rgba(44,42,43,0.7)', 0.8);
  }
  note(ctx, bx, by, gap * 1.6, BLUE, 0.8);
  const q = (f.bar / 4) % 1, flash = Math.exp(-q * 12);
  walker(ctx, rx, ry, m * 0.05, INK);
  ctx.fillStyle = INK;
  ctx.fillRect(rx + m * 0.02, ry - m * 0.13, m * 0.035, m * 0.022);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + m * 0.005, ry - m * 0.1);
  ctx.lineTo(rx + m * 0.025, ry - m * 0.12);
  ctx.stroke();
  const g = ctx.createRadialGradient(rx + m * 0.05, ry - m * 0.12, 0, rx + m * 0.05, ry - m * 0.12, m * 0.25);
  g.addColorStop(0, `rgba(255,255,255,${0.9 * flash})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(rx - m * 0.3, ry - m * 0.4, m * 0.6, m * 0.6);
  ring(ctx, bx, by, gap * (2 + q * 6), flash * 0.7, BLUE);
}

function fall(ctx, w, h, f, u, L) {
  // falling through rows of staves; one row passes upward on every beat
  const m = Math.min(w, h), gap = m * 0.022, cx = w * 0.5 + Math.sin(f.t * 0.5) * w * 0.05, cy = h * 0.45;
  L(cx, cy, cx, cy - m * 0.1);
  paper(ctx, w, h, '#e6e2d8', f.t);
  const row = h * 0.3;
  for (let k = -2; k < 6; k++) {
    const y = k * row - (f.bar % 1) * row - smooth(0, 0.3, f.bar % 1) * 0;
    const idx = k + Math.floor(f.bar);
    staff(ctx, -w, w * 2, y, gap, LINE);
    for (let j = 0; j < 7; j++) {
      const x = ((j * w * 0.17 + rnd(idx, j) * w * 0.1) % (w * 1.2)) - w * 0.05;
      note(ctx, x, y + gap * (4 - FIG[(idx + j) % 8] * 0.5), gap, (idx + j) % 11 === 0 ? BLUE : INK);
    }
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI + Math.sin(f.t * 0.7) * 0.3);
  walker(ctx, 0, 0, m * 0.045, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-m * 0.08, -m * 0.09);
  ctx.lineTo(0, -m * 0.095);
  ctx.lineTo(m * 0.08, -m * 0.09 - Math.sin(f.t) * m * 0.02);
  ctx.stroke();
  ctx.restore();
  // the cloak streaming up
  ctx.strokeStyle = 'rgba(44,42,43,0.4)';
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(cx - m * 0.03 + k * m * 0.015, cy - m * 0.02);
    ctx.lineTo(cx - m * 0.03 + k * m * 0.015, cy - m * (0.1 + 0.05 * f.beat));
    ctx.stroke();
  }
}

function storm(ctx, w, h, f, u, L) {
  // the storm: notes everywhere, rushing round; the ronin reaches for the blue one
  const m = Math.min(w, h), gap = m * 0.028, cx = w * 0.5, cy = h * 0.55;
  const bx = cx + Math.cos(f.t * 0.9) * m * 0.25 * (1 - smooth(0.6, 1, u)), by = h * 0.3 + Math.sin(f.t * 1.3) * m * 0.08 * (1 - smooth(0.6, 1, u));
  L(cx, cy - m * 0.05, bx, by);
  paper(ctx, w, h, '#dedad0', f.t);
  for (let k = 0; k < 50; k++) {
    const a = rnd(k, 1) * TAU + f.t * (0.4 + rnd(k, 2) * 0.6) * (k % 2 ? 1 : -1) + f.down * 0.2;
    const rr = m * (0.15 + rnd(k, 3) * 0.6);
    note(ctx, cx + Math.cos(a) * rr * 1.5, cy + Math.sin(a) * rr * 0.8, gap * (0.6 + rnd(k, 4)), `rgba(44,42,43,${0.3 + rnd(k, 5) * 0.6})`, rnd(k, 6) > 0.5 ? 0.6 : 0);
  }
  for (let k = 0; k < 3; k++) staff(ctx, -w, w * 2, h * (0.12 + k * 0.33) + Math.sin(f.t + k) * h * 0.04, gap * 0.8, `rgba(143,138,134,${0.3 + 0.3 * f.down})`);
  note(ctx, bx, by, gap * 1.8 * (1 + f.beat * 0.2), BLUE, 0.8);
  ring(ctx, bx, by, gap * (2 + (1 - f.beat) * 4), f.beat * 0.8, BLUE);
  const reach = smooth(0, 1, (f.bar % 4) / 2) * (1 - smooth(3, 4, f.bar % 4));
  walker(ctx, cx, cy + m * 0.15, m * 0.05, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2, m * 0.008);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + m * 0.015, cy + m * 0.05);
  ctx.lineTo(lerp(cx + m * 0.05, bx, reach * 0.6), lerp(cy, by, reach * 0.6));
  ctx.stroke();
}

function redraw(ctx, w, h, f, u, L) {
  // caught: the blue note in the ronin's hand; staves draw themselves back in, a bar at a time
  const m = Math.min(w, h), gap = m * 0.025, rx = w * 0.5, ry = h * 0.82;
  L(rx, ry - m * 0.1, rx + m * 0.04, ry - m * 0.15);
  paper(ctx, w, h, PAGE, f.t);
  for (let k = 0; k < 5; k++) {
    const y = h * (0.1 + k * 0.15), grow = smooth(k * 0.12, k * 0.12 + 0.35, u) + (f.bar % 4) / 4 * 0;
    staff(ctx, w * 0.05, w * (0.05 + 0.9 * grow), y, gap, LINE);
    const shown = Math.floor(grow * 12);
    for (let j = 0; j < shown; j++) {
      const nx = w * (0.1 + j * 0.07), ny = y + gap * (4 - FIG[(j + k) % 8] * 0.5);
      note(ctx, nx, ny, gap, INK);
      if (j === shown - 1) ring(ctx, nx, ny, gap * (1 + (1 - f.beat) * 3), f.beat * 0.6);
    }
  }
  ctx.fillStyle = 'rgba(233,230,220,0.85)';
  ctx.fillRect(rx - m * 0.12, ry - m * 0.3, m * 0.24, m * 0.32);
  walker(ctx, rx, ry, m * 0.06, INK);
  note(ctx, rx + m * 0.05, ry - m * 0.15 - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.01, gap * 1.3, BLUE, 0.7);
}

function road(ctx, w, h, f, u, L) {
  // dusk: the five lines run off as a road; the SUV at the end; sitting beside it, notes for stars
  const m = Math.min(w, h), gap = m * 0.03, rx = w * 0.53, ry = h * 0.665;
  L(rx, ry - m * 0.05, w * 0.66, h * 0.62);
  const dark = smooth(0, 1, u) * 0.5;
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, `rgb(${92 - dark * 40},${100 - dark * 40},${116 - dark * 30})`);
  sky.addColorStop(1, '#c9c4bb');
  ctx.fillStyle = sky;
  ctx.fillRect(-w, -h, w * 3, h * 3);
  ctx.fillStyle = '#8f8a86';
  ctx.fillRect(-w, h * 0.6, w * 3, h * 2);
  const vx = w * 0.62, vy = h * 0.6;
  ctx.strokeStyle = PAGE;
  ctx.lineWidth = Math.max(1, m * 0.003);
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    ctx.lineTo(w * (0.1 + k * 0.2) - w * 0.2, h);
    ctx.stroke();
  }
  // bar lines rolling toward you along the road, one per beat
  for (let k = 0; k < 4; k++) {
    const z = ((k + f.bar % 1) / 4), zz = z * z;
    ctx.beginPath();
    ctx.moveTo(lerp(vx, -w * 0.1, zz), lerp(vy, h, zz));
    ctx.lineTo(lerp(vx, w * 0.7, zz), lerp(vy, h, zz));
    ctx.globalAlpha = 0.5 * z;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (let k = 0; k < 24; k++) {
    const tw = 0.6 + 0.4 * Math.sin(f.t * 1.5 + k);
    note(ctx, ((rnd(k, 7) * w + f.t * m * 0.01) % w), rnd(k, 8) * h * 0.45, gap * 0.35 * tw, k % 7 ? PAGE : BLUE, 0);
  }
  suv(ctx, w * 0.66, h * 0.66, m * 0.03, INK, { glass: '#c9c4bb', open: 1, lights: 0.4 + 0.2 * f.beat });
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(1, 0.75);
  walker(ctx, 0, 0, m * 0.035, INK);
  ctx.restore();
  note(ctx, rx + m * 0.03, ry - m * 0.06, gap * 0.5, BLUE, 0);
}

// ---- first person ----

function pov(ctx, w, h, f, u, ch) {
  const m = Math.min(w, h), gap = m * 0.03;
  if (ch === 1) {
    // looking down at their own feet on the top line; the staff runs away below like a wire
    paper(ctx, w, h, PAGE, f.t);
    const g = gap * 2.4;
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = LINE;
      ctx.lineWidth = k === 0 ? 3 : 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + (k - 2) * g * 0.2, 0);
      ctx.lineTo(w * 0.5 + (k - 2) * g * 1.6 + (k === 0 ? 0 : 0), h);
      ctx.stroke();
    }
    for (let k = 0; k < 5; k++) {
      const z = ((k / 5 + f.bar / 5) % 1), x = w * 0.5 + (FIG[k] - 2.5) * g * z * 0.8, y = h * z;
      note(ctx, x, y, g * (0.4 + z), k === 3 ? BLUE : INK, 0);
    }
    const n = Math.floor(f.bar), fr = f.bar - n;
    for (const side of [0, 1]) {
      const lift = side === n % 2 ? Math.sin(fr * Math.PI) : 0;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + (side ? 1 : -1) * m * 0.03, h * (side ? 0.72 : 0.92) - lift * m * 0.06, m * 0.05 * (1 + lift * 0.2), m * 0.12, 0, 0, TAU);
      ctx.fill();
    }
    const sw = Math.sin(f.t * 1.1) * 0.08;
    hand(ctx, w * 0.08, h * (0.5 + sw), m * 0.08, 1.3 + sw);
    hand(ctx, w * 0.92, h * (0.5 - sw), m * 0.08, -1.3 + sw);
    return;
  }
  if (ch === 2) {
    // hands on the wheel; through the glass the road is a staff, notes coming up it
    paper(ctx, w, h, '#e4e0d6', f.t);
    const hz = h * 0.26;
    ctx.strokeStyle = 'rgba(44,42,43,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = -w * 0.1; x <= w * 1.1; x += w / 40) ctx.lineTo(x, hz - Math.abs(Math.sin((x + f.t * m * 0.05) / w * 9)) * h * 0.05);
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + (k - 2) * m * 0.012, hz);
      ctx.lineTo(w * 0.5 + (k - 2) * m * 0.45, h * 0.8);
      ctx.stroke();
    }
    for (let k = 0; k < 8; k++) {
      const z = ((k / 8 + f.bar / 4) % 1), zz = z * z;
      const lane = (FIG[k] - 2.5) * 0.36;
      note(ctx, w * 0.5 + lane * m * 0.45 * zz * 1.6, hz + zz * (h * 0.8 - hz) * 1.3, gap * (0.2 + zz * 3), k === 2 ? BLUE : INK, 0);
    }
    for (let k = 0; k < 4; k++) {
      const z = ((k / 4 + f.bar / 4) % 1), zz = z * z, y = hz + zz * (h * 0.8 - hz) * 1.3;
      ctx.strokeStyle = `rgba(143,138,134,${z})`;
      ctx.lineWidth = 1 + zz * 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - m * 0.9 * zz * 1.3, y);
      ctx.lineTo(w * 0.5 + m * 0.9 * zz * 1.3, y);
      ctx.stroke();
    }
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.roundRect(w * 0.04, h * 0.04, w * 0.92, h * 0.68, m * 0.04);
    ctx.fill('evenodd');
    ctx.fillStyle = '#3a3738';
    ctx.fillRect(-w, h * 0.72, w * 3, h);
    const steer = Math.sin(f.t * 0.6) * 0.12;
    ctx.save();
    ctx.translate(w * 0.5, h * 1.08);
    ctx.rotate(steer);
    ctx.strokeStyle = '#111';
    ctx.lineWidth = m * 0.045;
    ctx.beginPath();
    ctx.arc(0, 0, m * 0.36, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
    const tap = f.beat * m * 0.02;
    hand(ctx, w * 0.5 + Math.cos(Math.PI * 1.2 + steer) * m * 0.36, h * 1.08 + Math.sin(Math.PI * 1.2 + steer) * m * 0.36 - tap, m * 0.075, -0.6 + steer, { hold: 1 });
    hand(ctx, w * 0.5 + Math.cos(Math.PI * 1.8 + steer) * m * 0.36, h * 1.08 + Math.sin(Math.PI * 1.8 + steer) * m * 0.36, m * 0.075, 0.6 + steer, { hold: 1 });
    return;
  }
  if (ch === 4) {
    // through the viewfinder: notes rise off the page like balloons; the blue one is framed, then taken
    paper(ctx, w, h, '#dedad0', f.t);
    staff(ctx, -w, w * 2, h * 0.86, gap * 2, 'rgba(143,138,134,0.6)');
    for (let k = 0; k < 16; k++) {
      const life = (f.t * 0.06 + rnd(k, 1)) % 1;
      const x = w * (0.1 + 0.8 * rnd(k, 2)) + Math.sin(f.t * 0.7 + k) * m * 0.03;
      const y = h * (0.9 - life * 1.1);
      note(ctx, x, y, gap * (1.4 + rnd(k, 3)), INK, 0.8);
    }
    const q = (f.bar / 4) % 1;
    note(ctx, w * 0.5 + Math.sin(f.t * 0.5) * m * 0.05, h * 0.46 + Math.cos(f.t * 0.4) * m * 0.03, gap * 2, BLUE, 0.8);
    ctx.fillStyle = 'rgba(15,15,18,0.82)';
    const fx = w * 0.18, fy = h * 0.14, fw = w * 0.64, fh = h * 0.62;
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.rect(fx, fy, fw, fh);
    ctx.fill('evenodd');
    ctx.strokeStyle = PAGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, m * (0.05 + (1 - smooth(0, 0.5, q)) * 0.03), 0, TAU);
    ctx.stroke();
    ctx.fillStyle = PAGE;
    ctx.font = `${m * 0.022}px ui-monospace, Menlo, monospace`;
    ctx.fillText(`1/60   f2.8   ISO 400   ${String(Math.floor(f.bar / 4) % 24 + 1).padStart(2, '0')}`, fx, fy + fh + m * 0.045);
    hand(ctx, w * 0.1, h * 0.95, m * 0.11, 0.5, { hold: 0.8 });
    hand(ctx, w * 0.9, h * 0.95, m * 0.11, -0.5, { hold: 0.8 });
    const shut = Math.exp(-q * 16);
    ctx.fillStyle = `rgba(17,17,17,${0.5 * shut})`;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  if (ch === 6) {
    // looking down past their own feet as the staves rush up
    paper(ctx, w, h, '#e6e2d8', f.t);
    for (let k = 0; k < 7; k++) {
      const z = ((k / 7 + f.bar / 7) % 1), zz = z * z * z;
      ctx.globalAlpha = smooth(0, 0.3, z);
      const sc = 0.1 + zz * 2.4;
      for (let j = 0; j < 5; j++) {
        ctx.strokeStyle = LINE;
        ctx.lineWidth = Math.max(1, sc * 2);
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - w * sc, h * 0.5 + (j - 2) * gap * sc);
        ctx.lineTo(w * 0.5 + w * sc, h * 0.5 + (j - 2) * gap * sc);
        ctx.stroke();
      }
      note(ctx, w * 0.5 + (FIG[k] - 2.5) * w * 0.08 * sc, h * 0.5, gap * sc, k === 4 ? BLUE : INK, 0);
    }
    ctx.globalAlpha = 1;
    for (const d of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + d * m * 0.12, h * 0.95 + Math.sin(f.t * 2 + d) * m * 0.01, m * 0.06, m * 0.14, d * 0.3, 0, TAU);
      ctx.fill();
    }
    hand(ctx, w * 0.15, h * 0.7, m * 0.09, 0.9 + Math.sin(f.t) * 0.2, { open: 1 });
    hand(ctx, w * 0.85, h * 0.7, m * 0.09, -0.9 - Math.sin(f.t) * 0.2, { open: 1 });
    return;
  }
  if (ch === 8) {
    // reaching: two hands stretching into the storm toward the blue note, which slips away and comes back
    paper(ctx, w, h, '#dedad0', f.t);
    for (let k = 0; k < 40; k++) {
      const a = rnd(k, 1) * TAU + f.t * (0.8 + rnd(k, 2)) * (k % 2 ? 1 : -1);
      const rr = m * (0.1 + rnd(k, 3) * 0.7);
      note(ctx, w * 0.5 + Math.cos(a) * rr * 1.4, h * 0.4 + Math.sin(a) * rr * 0.7, gap * (0.8 + rnd(k, 4) * 1.4), `rgba(44,42,43,${0.3 + rnd(k, 5) * 0.5})`, 0);
    }
    const q = (f.bar % 4) / 4;
    const bx = w * 0.5 + Math.sin(f.bar * Math.PI / 2) * w * 0.12, by = h * (0.3 + 0.08 * Math.cos(f.t));
    note(ctx, bx, by, gap * (2 + q), BLUE, 0.8);
    ring(ctx, bx, by, gap * (3 + (1 - f.beat) * 4), f.beat * 0.7, BLUE);
    const reach = smooth(0, 0.7, q);
    hand(ctx, lerp(w * 0.25, bx - m * 0.08, reach), lerp(h * 0.95, by + m * 0.1, reach), m * 0.1, 0.3, { open: 1 - reach * 0.5 });
    hand(ctx, lerp(w * 0.75, bx + m * 0.08, reach), lerp(h * 0.95, by + m * 0.12, reach), m * 0.1, -0.3, { open: 1 - reach * 0.5 });
    return;
  }
  if (ch === 9) {
    // the caught note, cupped in two hands, the staves drawing back in behind it
    paper(ctx, w, h, PAGE, f.t);
    for (let k = 0; k < 4; k++) {
      const grow = smooth(k * 0.15, k * 0.15 + 0.4, u);
      staff(ctx, w * 0.05, w * (0.05 + 0.9 * grow), h * (0.08 + k * 0.17), gap * 0.8);
    }
    const cx = w * 0.5, cy = h * 0.62 + Math.sin(f.t * 0.8) * m * 0.01;
    note(ctx, cx, cy - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.02, gap * 2.2, BLUE, 0.9);
    ring(ctx, cx, cy, gap * (2.5 + (1 - f.beat) * 3), f.beat * 0.6, BLUE);
    hand(ctx, cx - m * 0.12, cy + m * 0.16, m * 0.1, 0.5, { hold: 0.5 });
    hand(ctx, cx + m * 0.12, cy + m * 0.16, m * 0.1, -0.5, { hold: 0.5 });
    return;
  }
  // 10: out of the open tailgate at dusk: the staff-road running away, notes coming out as stars
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, '#565d6c');
  sky.addColorStop(1, '#c9c4bb');
  ctx.fillStyle = sky;
  ctx.fillRect(-w, -h, w * 3, h * 3);
  ctx.fillStyle = '#8f8a86';
  ctx.fillRect(-w, h * 0.58, w * 3, h * 2);
  ctx.strokeStyle = PAGE;
  ctx.lineWidth = 1.5;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.58);
    ctx.lineTo(w * (k * 0.25), h);
    ctx.stroke();
  }
  for (let k = 0; k < 30; k++) {
    const on = (f.bar / 2 + rnd(k, 2) * 8) % 8 < 6;
    if (on) note(ctx, ((rnd(k, 3) * w + f.t * m * 0.01) % w), rnd(k, 4) * h * 0.5, gap * 0.3 * (0.7 + 0.3 * Math.sin(f.t * 2 + k)), k % 9 ? PAGE : BLUE, 0);
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.rect(-w, -h, w * 3, h * 3);
  ctx.roundRect(w * 0.1, h * 0.08, w * 0.8, h * 0.74, m * 0.04);
  ctx.fill('evenodd');
  ctx.fillStyle = '#4a4647';
  ctx.fillRect(-w, h * 0.8, w * 3, h);
  for (const d of [-1, 1]) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(w * 0.5 + d * m * 0.1, h * 0.82, m * 0.05, m * 0.03, 0, 0, TAU);
    ctx.fill();
  }
  hand(ctx, w * 0.3, h * 0.93, m * 0.08, 0.9 + Math.sin(f.bar * Math.PI / 4) * 0.08, { hold: 0.4 });
}

export default {
  kind: '2d',
  look: { fg: '#2c2a2b', accent: '#6c86a8', scrim: '#e9e6dc' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(0.7)', type: 'serif', kick: 0.6 },
  acts: TEXT.map((text, k) => ({ at: MARKS[k + 1] + 0.004, until: (MARKS[k + 2] ?? 0.985) - 0.004, text })),
  draw(ctx, w, h, f) {
    const m = Math.min(w, h), { i: ch, u } = cut(f.p, MARKS);
    const cad = CAD[ch], e = every(f, cad), list = FR[ch];
    const fr = list[(e.i + ch) % list.length];
    const E = 0.4 + 0.6 * (f.energy ?? 0.4);
    const into = f.bar - e.i * cad;
    ctx.fillStyle = PAGE;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // a page-slide into every other framing, like turning sheet music
    const slide = e.i % 2 ? Math.exp(-5 * into) * w * 0.3 * (e.i % 4 === 1 ? 1 : -1) : 0;
    ctx.translate(slide, -f.beat * m * 0.003 * E);
    const hasPov = ch === 1 || ch === 2 || ch === 4 || ch === 6 || ch === 8 || ch === 9 || ch === 10;
    if (fr === 'pov' && hasPov) {
      const k = 1.03 + 0.06 * e.u;
      ctx.translate(w / 2 + Math.sin(f.t * 0.4) * w * 0.015, h / 2);
      ctx.scale(k, k);
      ctx.rotate(Math.sin(f.t * 0.33) * 0.02);
      ctx.translate(-w / 2, -h / 2);
      pov(ctx, w, h, f, u, ch);
    } else {
      const L = (rx, ry, dx, dy) => {
        let z = 1.04, cx = w / 2, cy = h / 2, flip = 1;
        if (fr === 'ron' || fr === 'pov') { z = 2; cx = rx; cy = ry; }
        if (fr === 'det') { z = 2.5; cx = dx; cy = dy; }
        if (fr === 'rev') { z = 1.4; cx = rx; cy = ry; flip = -1; }
        z *= 1 + 0.08 * e.u + 0.02 * Math.sin(f.t * 0.5);
        cx += Math.sin(f.t * 0.4) * w * 0.03;
        cy += Math.cos(f.t * 0.29) * h * 0.015;
        cx = clamp(cx, w / (2 * z), w - w / (2 * z));
        cy = clamp(cy, h / (2 * z), h - h / (2 * z));
        ctx.translate(w / 2, h / 2);
        ctx.scale(z * flip, z);
        ctx.translate(-cx, -cy);
      };
      if (ch === 0) title(ctx, w, h, f, u, L);
      else if (ch === 1) line(ctx, w, h, f, u, L);
      else if (ch === 2) drive(ctx, w, h, f, u, L);
      else if (ch === 3) spiral(ctx, w, h, f, u, L);
      else if (ch === 4) rise(ctx, w, h, f, u, L);
      else if (ch === 5) float(ctx, w, h, f, u, L, 5);
      else if (ch === 6) fall(ctx, w, h, f, u, L);
      else if (ch === 7) float(ctx, w, h, f, u, L, 7);
      else if (ch === 8) storm(ctx, w, h, f, u, L);
      else if (ch === 9) redraw(ctx, w, h, f, u, L);
      else road(ctx, w, h, f, u, L);
    }
    ctx.restore();

    // a page turn opens each chapter: a sheet sweeps across with its shadow
    const since = (f.p - MARKS[ch]) * f.len * f.bpm / 60;
    if (ch > 0 && since < 1.6) {
      const x = w * smooth(0, 1.6, since) * 1.2;
      ctx.fillStyle = PAGE;
      ctx.fillRect(x, 0, w * 1.2, h);
      const g = ctx.createLinearGradient(x - w * 0.06, 0, x, 0);
      g.addColorStop(0, 'rgba(44,42,43,0)');
      g.addColorStop(1, 'rgba(44,42,43,0.25)');
      ctx.fillStyle = g;
      ctx.fillRect(x - w * 0.06, 0, w * 0.06, h);
    } else if (f.pu < 0.0625) {
      ctx.fillStyle = `rgba(108,134,168,${0.16 * (1 - f.pu * 16)})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (f.p > 0.975) {
      ctx.fillStyle = PAGE;
      ctx.globalAlpha = smooth(0.975, 0.995, f.p);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  },
};
