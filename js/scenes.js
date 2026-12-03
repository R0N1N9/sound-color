// Scenes are pure functions of time and scroll, so any frame can be drawn
// in isolation (crossfades, reduced motion, jumping between chapters).
//
//   draw(ctx, w, h, f)
//     f.t     seconds (follows the song while it plays)
//     f.p     0..1 progress through the chapter
//     f.beat  1 on the beat, decaying to 0 before the next
//     f.pal   { bg, mid, ink, accent }

const TAU = Math.PI * 2;

export const rnd = (i, s = 0) => {
  const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// accepts '#rrggbb' or the 'rgb(r g b / a)' strings mix() returns, so mixes can nest
const rgb = (hex) => {
  if (hex[0] !== '#') return hex.match(/[\d.]+/g).slice(0, 3).map(Number);
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};

export const mix = (a, b, t, alpha = 1) => {
  const A = rgb(a), B = rgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]} ${c[1]} ${c[2]} / ${alpha})`;
};

function sky(ctx, w, h, top, bottom, stop = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, h * stop);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function disc(ctx, x, y, r, color, glow = 0) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// The walker: straw hat, cloak, sword. They appear in every world.
export function walker(ctx, x, y, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 0.95 * s, y - 2.55 * s);
  ctx.lineTo(x, y - 3.2 * s);
  ctx.lineTo(x + 0.95 * s, y - 2.55 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 0.3 * s, y - 2.6 * s);
  ctx.lineTo(x + 0.3 * s, y - 2.6 * s);
  ctx.lineTo(x + 0.62 * s, y);
  ctx.lineTo(x - 0.62 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = Math.max(1, s * 0.12);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 0.7 * s, y - 1.55 * s);
  ctx.lineTo(x + 1.35 * s, y - 1.0 * s);
  ctx.stroke();
  ctx.restore();
}

const ridgeY = (x, i, shift) =>
  Math.sin(x * 0.004 * (1 + i * 0.3) + i * 2.1 + shift) * 0.05 +
  Math.sin(x * 0.011 * (1 + i * 0.2) + i * 5.3 + shift * 1.7) * 0.02;

// ---------- moon ----------
function moon(ctx, w, h, { t, p, beat, pal }) {
  sky(ctx, w, h, pal.bg, pal.mid);
  for (let i = 0; i < 90; i++) {
    const a = 0.25 + 0.5 * Math.abs(Math.sin(t * (0.3 + rnd(i, 3)) + i));
    ctx.fillStyle = mix(pal.accent, pal.mid, 0.3, a * (1 - rnd(i, 1) * 0.7));
    ctx.fillRect(rnd(i) * w, rnd(i, 1) * h * 0.7, 1.5, 1.5);
  }
  const r = Math.min(w, h) * 0.17;
  disc(ctx, w * 0.68, h * (0.78 - 0.5 * p), r * (1 + 0.025 * beat), pal.accent, 60 + 50 * beat);

  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const base = h * (0.58 + 0.11 * i);
    const shift = p * (0.6 + i * 0.9) + t * 0.004 * (i + 1);
    ctx.fillStyle = mix(pal.mid, pal.ink, 0.35 + (0.65 * i) / (layers - 1));
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 12; x += 12) ctx.lineTo(x, base + ridgeY(x, i, shift) * h);
    ctx.lineTo(w, h);
    ctx.fill();
    if (i === 1) {
      const x = w * (0.42 + 0.4 * p);
      walker(ctx, x, base + ridgeY(x, i, shift) * h + 2, Math.min(w, h) * 0.014, pal.ink);
    }
  }
}

// ---------- rain ----------
function rain(ctx, w, h, { t, p, beat, pal }) {
  sky(ctx, w, h, pal.ink, pal.bg);
  const ground = h * 0.78;
  // distant signs
  for (let i = 0; i < 9; i++) {
    const x = (rnd(i, 2) * 1.4 - 0.2 - p * 0.25 * (0.5 + rnd(i, 5))) * w;
    const sw = (0.03 + rnd(i, 3) * 0.07) * w;
    const sh = (0.08 + rnd(i, 4) * 0.3) * h;
    const flick = 0.35 + 0.4 * beat * rnd(i, 6) + 0.25 * Math.sin(t * (1 + rnd(i, 7) * 3) + i);
    const col = i % 3 ? pal.accent : pal.mid;
    ctx.save();
    ctx.shadowColor = col;
    ctx.shadowBlur = 50;
    ctx.fillStyle = mix(pal.bg, col, 0.9, clamp(flick));
    ctx.fillRect(x, ground - sh - rnd(i, 8) * h * 0.2, sw, sh);
    // reflection
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x, ground + 6, sw, sh * 0.5);
    ctx.restore();
  }
  // wet street
  const g = ctx.createLinearGradient(0, ground, 0, h);
  g.addColorStop(0, mix(pal.ink, pal.mid, 0.25, 0.75));
  g.addColorStop(1, pal.ink);
  ctx.fillStyle = g;
  ctx.fillRect(0, ground, w, h - ground);
  walker(ctx, w * 0.62, ground + h * 0.05, Math.min(w, h) * 0.03, pal.ink);
  // ripples
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const life = (t * (0.5 + rnd(i, 1) * 0.5) + rnd(i)) % 1;
    ctx.strokeStyle = mix(pal.accent, pal.mid, 0.5, (1 - life) * 0.5);
    ctx.beginPath();
    ctx.ellipse(rnd(i, 2) * w, ground + (0.1 + rnd(i, 3) * 0.85) * (h - ground), life * 40, life * 8, 0, 0, TAU);
    ctx.stroke();
  }
  // rain
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 220; i++) {
    const sp = 0.9 + rnd(i, 1) * 0.9;
    const y = ((rnd(i, 2) + t * sp) % 1) * h * 1.15 - h * 0.1;
    const x = rnd(i) * w * 1.2 - y * 0.12;
    const len = 14 + rnd(i, 3) * 26;
    ctx.strokeStyle = mix(pal.accent, '#ffffff', 0.6, 0.12 + rnd(i, 4) * 0.3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - len * 0.12, y + len);
    ctx.stroke();
  }
}

// ---------- grass ----------
function grass(ctx, w, h, { t, p, beat, pal }) {
  sky(ctx, w, h, pal.mid, pal.bg, 0.7);
  const horizon = h * 0.62;
  disc(ctx, w * (0.25 + 0.2 * p), horizon - h * (0.22 - 0.2 * p), Math.min(w, h) * 0.09 * (1 + 0.03 * beat), pal.accent, 80);
  // far hills
  ctx.fillStyle = mix(pal.mid, pal.ink, 0.45);
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w + 16; x += 16) ctx.lineTo(x, horizon + ridgeY(x, 2, p) * h * 0.6);
  ctx.lineTo(w, h);
  ctx.fill();

  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const k = r / (rows - 1);
    const y0 = horizon + (h - horizon) * (0.12 + 0.88 * k) + 30;
    const len = h * (0.1 + 0.2 * k);
    const count = Math.ceil(w / (7 + 4 * k));
    ctx.strokeStyle = mix(pal.mid, pal.ink, 0.5 + 0.5 * k);
    ctx.lineWidth = 1.5 + 2 * k;
    ctx.lineCap = 'round';
    if (r === 2) walker(ctx, w * (0.15 + 0.7 * p), y0 - len * 0.35, Math.min(w, h) * 0.022, pal.ink);
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const x = (i + rnd(i, r)) * (w / count);
      const l = len * (0.6 + 0.4 * rnd(i, r + 9));
      const wind = Math.sin(t * 1.3 - x * 0.006 + r) * 0.5 + Math.sin(t * 0.5 - x * 0.002) * 0.5;
      const bend = l * (0.25 + 0.35 * wind + 0.08 * beat);
      ctx.moveTo(x, y0);
      ctx.quadraticCurveTo(x + bend * 0.2, y0 - l * 0.6, x + bend, y0 - l);
    }
    ctx.stroke();
  }
}

// ---------- waves ----------
function waves(ctx, w, h, { t, p, beat, pal }) {
  sky(ctx, w, h, pal.bg, mix(pal.bg, pal.accent, 0.25), 0.5);
  const sea = h * 0.42;
  disc(ctx, w * 0.7, sea - h * 0.06 + h * 0.1 * p, Math.min(w, h) * 0.13 * (1 + 0.02 * beat), pal.accent);
  const R = clamp(w / 14, 34, 90);
  const step = R * 0.5;
  const rows = Math.ceil((h - sea) / step) + 2;
  // the boat rides the first row
  const bx = w * (0.2 + 0.25 * p);
  const by = sea + Math.sin(t * 0.8) * 4;
  walker(ctx, bx, by, R * 0.2, pal.ink);
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.ellipse(bx, by, R * 0.5, R * 0.07, 0, 0, TAU);
  ctx.fill();

  for (let r = 0; r < rows; r++) {
    const swell = Math.sin(t * 0.8 - r * 0.45) * R * 0.14;
    const y = sea + r * step + R + swell;
    const off = (r % 2 ? R : 0) + Math.sin(t * 0.4 + r * 0.7) * R * 0.25 - p * R * 2;
    const fill = mix(pal.bg, pal.mid, clamp(r / rows + 0.15));
    for (let x = -2 * R + (off % (2 * R)); x < w + 2 * R; x += 2 * R) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, R, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      for (let k = 0; k < 4; k++) {
        ctx.lineWidth = k === 0 ? 2 : 1.2;
        ctx.beginPath();
        ctx.arc(x, y, R * (1 - k * 0.22), Math.PI, 0);
        ctx.stroke();
      }
    }
  }
}

// ---------- embers ----------
function embers(ctx, w, h, { t, p, beat, pal }) {
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);
  const fx = w * 0.6, fy = h * 0.9;
  const reach = Math.max(w, h) * (0.55 + 0.12 * beat + 0.2 * p);
  const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, reach);
  g.addColorStop(0, mix(pal.accent, '#ffffff', 0.2, 0.9));
  g.addColorStop(0.18, mix(pal.accent, pal.mid, 0.5, 0.75));
  g.addColorStop(0.55, mix(pal.mid, pal.bg, 0.5, 0.5));
  g.addColorStop(1, mix(pal.bg, pal.bg, 0, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, fy - 4, w, h);
  walker(ctx, fx - Math.min(w, h) * 0.2, fy, Math.min(w, h) * 0.035, pal.ink);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const n = 170;
  for (let i = 0; i < n; i++) {
    const sp = 0.05 + rnd(i, 1) * 0.12;
    const life = (rnd(i, 2) + t * sp * (1 + p)) % 1;
    const spread = (rnd(i) - 0.5) * w * (0.15 + life * 0.9);
    const x = fx + spread + Math.sin(t * (0.6 + rnd(i, 3)) + i) * 26 * life;
    const y = fy - life * h * 1.05;
    const s = (1 - life) * (1.5 + rnd(i, 4) * 3.5) * (1 + 0.5 * beat);
    ctx.fillStyle = mix(pal.accent, pal.mid, life, (1 - life) * 0.9);
    ctx.beginPath();
    ctx.arc(x, y, s, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---------- ink ----------
function brush(ctx, x0, y0, x1, y1, width, amount, color, seed) {
  const steps = 40;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const nx = -(y1 - y0), ny = x1 - x0;
  const nl = Math.hypot(nx, ny) || 1;
  for (let s = 0; s < steps * amount; s++) {
    const u = s / steps, v = (s + 1) / steps;
    const bow = (q) => Math.sin(q * Math.PI) * 0.06;
    const pt = (q) => [x0 + (x1 - x0) * q + (nx / nl) * bow(q) * nl, y0 + (y1 - y0) * q + (ny / nl) * bow(q) * nl];
    const [ax, ay] = pt(u), [bx, by] = pt(v);
    ctx.lineWidth = width * (0.25 + Math.pow(Math.sin(u * Math.PI * 0.92 + 0.12), 0.7)) * (0.85 + 0.3 * rnd(s, seed));
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  }
}

function ink(ctx, w, h, { t, p, beat, pal }) {
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);
  // paper fibre
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = mix(pal.mid, pal.bg, 0.4, 0.35);
    ctx.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 10 + rnd(i, 3) * 40, 1);
  }
  const m = Math.min(w, h);
  disc(ctx, w * 0.72, h * 0.3, m * 0.12 * (1 + 0.05 * beat), pal.accent);

  const strokes = 8;
  for (let i = 0; i < strokes; i++) {
    const amount = clamp(p * (strokes + 1.5) - i);
    if (amount <= 0) break;
    const a = (rnd(i, 4) - 0.5) * 1.3 + (i % 2 ? Math.PI : 0);
    const cx = w * (0.55 + rnd(i, 5) * 0.3), cy = h * (0.2 + rnd(i, 6) * 0.45);
    const len = Math.min(m * (0.25 + rnd(i, 7) * 0.35), w * 0.3);
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.6;
    brush(ctx, cx - dx, cy - dy, cx + dx, cy + dy, m * (0.012 + rnd(i, 8) * 0.03), amount, mix(pal.ink, pal.mid, rnd(i, 9) * 0.35), i);
  }
  // ground line and the walker, breathing slightly
  ctx.fillStyle = pal.ink;
  ctx.fillRect(w * 0.55, h * 0.86, w * 0.4, 2);
  walker(ctx, w * 0.8, h * 0.86 + Math.sin(t) * 0.5, m * 0.03, pal.ink);
}

// ---------- drive ----------
function drive(ctx, w, h, { t, p, beat, pal }) {
  const hz = h * 0.56;
  sky(ctx, w, h, pal.bg, pal.mid, 0.56);
  // striped sun, sinking as the chapter goes
  const r = Math.min(w, h) * 0.24, sx = w * 0.5, sy = hz - r * (0.55 - 0.5 * p);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, hz);
  for (let k = 0; k < 6; k++) ctx.rect(0, sy + r * (0.1 + k * 0.16), w, -r * 0.02 * (k + 1));
  ctx.clip('evenodd');
  disc(ctx, sx, sy, r, pal.accent, 70 + 40 * beat);
  ctx.restore();
  ctx.fillStyle = pal.ink;
  ctx.fillRect(0, hz, w, h - hz);
  ctx.strokeStyle = mix(pal.mid, pal.accent, 0.35 + 0.4 * beat, 0.9);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = -14; i <= 14; i++) {
    ctx.moveTo(sx + i * w * 0.012, hz);
    ctx.lineTo(sx + i * w * 0.2, h);
  }
  const rows = 12, run = (t * 0.6) % 1;
  for (let k = 0; k < rows; k++) {
    const y = hz + (h - hz) * Math.pow((k + run) / rows, 2.2);
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  walker(ctx, sx, hz + (h - hz) * (0.1 + 0.3 * p), Math.min(w, h) * (0.014 + 0.03 * p), pal.ink);
}

// ---------- snow ----------
function snow(ctx, w, h, { t, p, beat, pal }) {
  sky(ctx, w, h, pal.bg, pal.mid);
  disc(ctx, w * 0.3, h * 0.26, Math.min(w, h) * 0.07, mix(pal.accent, pal.mid, 0.25), 90 + 40 * beat);
  for (let i = 0; i < 3; i++) {
    const base = h * (0.6 + 0.13 * i), shift = p * (0.5 + i * 0.7);
    const y = (x) => base + ridgeY(x, i + 4, shift) * h * 0.8;
    ctx.fillStyle = mix(pal.mid, pal.accent, 0.35 + 0.3 * i);
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 14; x += 14) ctx.lineTo(x, y(x));
    ctx.lineTo(w, h);
    ctx.fill();
    ctx.fillStyle = mix(pal.ink, pal.mid, 0.35 - 0.15 * i);
    const n = 9 + i * 3;
    for (let k = 0; k < n; k++) {
      const x = ((rnd(k, i + 20) - p * 0.12 * (i + 1) + 2) % 1) * w * 1.1 - w * 0.05;
      const s = h * (0.035 + 0.03 * i) * (0.6 + rnd(k, i + 30));
      ctx.beginPath();
      ctx.moveTo(x, y(x) - s * 2.6);
      ctx.lineTo(x + s * 0.55, y(x) + 4);
      ctx.lineTo(x - s * 0.55, y(x) + 4);
      ctx.fill();
    }
    if (i === 1) {
      const x = w * (0.3 + 0.45 * p);
      walker(ctx, x, y(x) + 2, Math.min(w, h) * 0.02, pal.ink);
    }
  }
  for (let i = 0; i < 240; i++) {
    const sp = 0.04 + rnd(i, 1) * 0.07;
    const y = ((rnd(i, 2) + t * sp) % 1) * h;
    const x = ((rnd(i) + Math.sin(t * 0.4 + i) * 0.015 + t * 0.008) % 1) * w;
    ctx.fillStyle = mix(pal.accent, pal.mid, 0, 0.35 + rnd(i, 3) * 0.6);
    ctx.beginPath();
    ctx.arc(x, y, 1 + rnd(i, 4) * 2.2, 0, TAU);
    ctx.fill();
  }
}

export const scenes = { moon, rain, grass, waves, embers, ink, drive, snow };
