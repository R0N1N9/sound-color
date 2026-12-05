// Ye — Burna Boy. Easy, self-assured joy: people talk, and the smile stays on.
// STYLE: batik. Wax-resist crackle over indigo, rust and ochre dye, repeat
// patterns of dots, rings and leaves, every colour soaked in. Drawn on tens.
// STORY: the ronin rolls into a market town, walks through the whispering,
// wears their own weather on their hat, takes a picture of the people staring,
// hears a drum, dances anyway, and the dancing spreads until the whole market
// is one turning pattern. Sunset by the SUV, still dancing.
//   0 a dyed sun opening (title)           1 arriving: the SUV rolls in, a boot on the dust
//   2 the market turns and whispers        3 close: a small bright world grows on the hat
//   4 the camera comes up; they stare back through the viewfinder
//   5 a drummer starts; a foot starts tapping   6 dancing alone in the square
//   7 eyes down: their own feet, dye rings spreading from every step (first person)
//   8 the crowd joins in (climax)          9 from above: the market is one turning pattern (climax)
//   10 sunset by the SUV, still dancing
// Within each chapter the camera cuts on the music; build chapters cut faster.
import { rnd, TAU, smooth, lerp, clamp, cut, every, walker, suv, dancer, shooter } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.78, 0.88];
const CAD = [16, 16, 16, 16, 8, 8, 8, 8, 4, 4, 16];
const FR = [
  ['wide', 'ron'],
  ['wide', 'pov', 'ron'],
  ['wide', 'ron', 'det', 'rev'],
  ['wide', 'det', 'ron'],
  ['wide', 'pov', 'det', 'ron'],
  ['wide', 'det', 'pov', 'ron'],
  ['wide', 'ron', 'det', 'rev'],
  ['pov', 'wide', 'pov', 'ron'],
  ['wide', 'ron', 'det', 'pov', 'rev'],
  ['wide', 'ron', 'pov', 'det'],
  ['wide', 'ron', 'det'],
];
const INDIGO = '#1d2a4a', DEEP = '#121a30', RUST = '#a2462a', OCHRE = '#d79a35', TEAL = '#5f9e98', CREAM = '#efe1c0', MOSS = '#6f7764', SIL = '#0a0d18', SKIN = '#6b3f2a';
const TEXT = [
  'New town. Nobody here knows your name yet.',
  'They talk as you pass. Let them.',
  'Carry your own weather.',
  'They stare. You smile back through the lens.',
  'Somewhere a drum starts, and a foot answers.',
  'Joy does not wait to be allowed.',
  'Look down: it spreads from every step.',
  'One by one, the whisperers start to move.',
  'The whole market turns to the same beat.',
  'Still here. Still smiling.',
];

// a dyed cloth background: base, soft blotches, a repeat pattern, wax crackle
function cloth(ctx, w, h, base, blot, pat, seed, drift = 0) {
  const m = Math.min(w, h);
  ctx.fillStyle = base;
  ctx.fillRect(-w, -h, w * 3, h * 3);
  for (let n = 0; n < 7; n++) {
    const x = rnd(n, seed) * w + Math.sin(drift * 0.3 + n) * m * 0.05, y = rnd(n, seed + 1) * h;
    const g = ctx.createRadialGradient(x, y, 0, x, y, m * (0.2 + rnd(n, seed + 2) * 0.3));
    g.addColorStop(0, blot);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = g;
    ctx.fillRect(-w, -h, w * 3, h * 3);
  }
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = pat;
  const step = m * 0.09, off = (drift * m * 0.02) % step;
  for (let y = -step / 2; y < h + step; y += step) {
    for (let x = ((Math.round(y / step) & 1) * step) / 2 - step + off; x < w + step; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, step * 0.14, 0, TAU);
      ctx.fill();
      for (let k = 0; k < 6; k++) {
        ctx.beginPath();
        ctx.arc(x + Math.cos((k * TAU) / 6) * step * 0.3, y + Math.sin((k * TAU) / 6) * step * 0.3, step * 0.04, 0, TAU);
        ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(0.7, m * 0.0012);
  for (let n = 0; n < 26; n++) {
    let x = rnd(n, seed + 7) * w, y = rnd(n, seed + 8) * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (rnd(n * 9 + k, seed + 9) - 0.5) * m * 0.12;
      y += (rnd(n * 9 + k, seed + 10) - 0.4) * m * 0.1;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// a dyed sun: rays of alternating colour around a ringed disc
function sun(ctx, x, y, r, open, spin) {
  if (r <= 0.5) return;
  for (let k = 0; k < 16; k++) {
    const a = spin + (k * TAU) / 16;
    ctx.fillStyle = k % 2 ? OCHRE : RUST;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a - 0.1) * r, y + Math.sin(a - 0.1) * r);
    ctx.lineTo(x + Math.cos(a) * r * (1 + 0.8 * open), y + Math.sin(a) * r * (1 + 0.8 * open));
    ctx.lineTo(x + Math.cos(a + 0.1) * r, y + Math.sin(a + 0.1) * r);
    ctx.fill();
  }
  [OCHRE, RUST, CREAM, OCHRE].forEach((c, n) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r * (1 - n * 0.22), 0, TAU);
    ctx.fill();
  });
}

// a patterned market figure: body cloth with stripes, round head, head-wrap; arms up when dancing
function local(ctx, x, y, s, c1, c2, lean, dance = 0, bar = 0) {
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(bar * Math.PI)) * s * 0.4 * dance);
  ctx.rotate(lean);
  if (dance > 0) {
    ctx.strokeStyle = DEEP;
    ctx.lineWidth = s * 0.22;
    ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      const up = 0.5 + 0.5 * Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI));
      ctx.beginPath();
      ctx.moveTo(d * 0.4 * s, -2.1 * s);
      ctx.lineTo(d * (0.9 + 0.3 * up) * s, (-2.0 - 1.3 * up * dance) * s);
      ctx.stroke();
    }
  }
  ctx.fillStyle = c1;
  ctx.beginPath();
  ctx.moveTo(-0.7 * s, 0);
  ctx.lineTo(-0.45 * s, -2.4 * s);
  ctx.lineTo(0.45 * s, -2.4 * s);
  ctx.lineTo(0.7 * s, 0);
  ctx.fill();
  ctx.fillStyle = c2;
  for (let k = 0; k < 3; k++) ctx.fillRect(-0.6 * s, -(0.5 + k * 0.6) * s, 1.2 * s, 0.18 * s);
  ctx.fillStyle = DEEP;
  ctx.beginPath();
  ctx.arc(0, -2.85 * s, 0.45 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = c2;
  ctx.beginPath();
  ctx.ellipse(0, -3.25 * s, 0.55 * s, 0.25 * s, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function stalls(ctx, w, h, m, y, seed) {
  for (let n = -1; n < 7; n++) {
    const x = w * (0.08 + n * 0.17);
    ctx.fillStyle = [RUST, TEAL, OCHRE, MOSS, RUST, TEAL, OCHRE, MOSS][(n + 8 + seed) % 8];
    ctx.beginPath();
    ctx.moveTo(x - m * 0.11, y);
    ctx.lineTo(x, y - h * 0.08);
    ctx.lineTo(x + m * 0.11, y);
    ctx.fill();
    ctx.fillRect(x - m * 0.09, y, m * 0.18, h * 0.3);
    ctx.fillStyle = CREAM;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x - m * 0.06 + k * m * 0.04, y + h * 0.12, m * 0.012, 0, TAU);
      ctx.fill();
    }
  }
}

function dots(ctx, x, y, m, n) {
  ctx.fillStyle = CREAM;
  for (let k = 0; k < n; k++) {
    ctx.beginPath();
    ctx.arc(x + m * k * 0.025, y, m * 0.007, 0, TAU);
    ctx.fill();
  }
}

// a hand in the batik style: deep brown, a ring of cream dots on the cuff
function hand(ctx, x, y, s, rot, grip = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = SIL;
  ctx.beginPath();
  ctx.roundRect(-0.6, 0.45, 1.2, 3, 0.3);
  ctx.fill();
  ctx.fillStyle = OCHRE;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.arc(-0.42 + k * 0.28, 0.62, 0.07, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.5, 0.6, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.ellipse(-0.33 + k * 0.22, -0.55 + grip * 0.3, 0.11, 0.3 - grip * 0.12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-0.55, 0.1, 0.16, 0.34, -0.7, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---- the chapters, each placing the camera with L(...) and then drawing ----

function arrive(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.8, s = m * 0.055;
  const roll = smooth(0, 0.55, u), sx = lerp(-w * 0.2, w * 0.4, roll);
  const out = smooth(0.6, 0.8, u), rx = sx + s * 6 + out * m * 0.05 + smooth(0.8, 1, u) * w * 0.25;
  L(rx, gy - m * 0.1, sx, gy - s * 2);
  cloth(ctx, w, h, '#c9843a', CREAM, RUST, 61, f.t);
  sun(ctx, w * 0.78, h * (0.42 - u * 0.12), m * 0.1, 0.3 + 0.3 * f.beat, f.t * 0.1);
  ctx.fillStyle = '#7a3a22';
  ctx.beginPath();
  ctx.moveTo(-w, gy);
  for (let x = -w * 0.2; x <= w * 1.2; x += w / 16) ctx.lineTo(x, gy - h * (0.12 + 0.06 * Math.sin(x / w * 7)));
  ctx.lineTo(w * 2, gy);
  ctx.fill();
  stalls(ctx, w, h, m * 0.6, gy - h * 0.12, 1);
  ctx.fillStyle = DEEP;
  ctx.fillRect(-w, gy, w * 3, h * 2);
  const bump = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.006 * (1 - roll);
  suv(ctx, sx, gy - bump, s, SIL, { glass: TEAL, spin: -roll * 30, lights: 1 - out });
  for (let k = 0; k < 6; k++) {
    const age = ((f.bar / 2 + k / 6) % 1);
    ctx.fillStyle = `rgba(215,154,53,${0.5 * (1 - age) * (1 - out)})`;
    ctx.beginPath();
    ctx.arc(sx - s * 5 - age * m * 0.2, gy - age * m * 0.05, m * (0.01 + age * 0.03), 0, TAU);
    ctx.fill();
  }
  if (out > 0) {
    const step = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.01;
    walker(ctx, rx, gy - step * smooth(0.8, 0.85, u), m * 0.065, SIL);
  }
}

function market(ctx, w, h, f, u, L, ch) {
  const m = Math.min(w, h), gy = h * 0.86;
  const walk = ch === 2 ? lerp(0.1, 0.8, u) : 0.5;
  const rx = w * walk, step = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.01;
  L(rx, gy - m * 0.12, w * 0.7, gy - m * 0.15);
  cloth(ctx, w, h, '#2a2f45', RUST, OCHRE, 11, f.t);
  stalls(ctx, w, h, m, h * 0.5, 0);
  ctx.fillStyle = DEEP;
  ctx.fillRect(-w, h * 0.8, w * 3, h * 2);
  for (let n = 0; n < 8; n++) {
    const x = w * (0.04 + n * 0.13), turn = clamp((rx - x) / (w * 0.2), -1, 1) * 0.14;
    local(ctx, x, h * 0.84, m * 0.05, [TEAL, OCHRE, RUST, MOSS][n % 4], CREAM, turn);
    if ((f.n + n) % 3 === 0) dots(ctx, x + m * 0.03, h * 0.84 - m * 0.22 - f.beat * m * 0.01, m, 3);
  }
  walker(ctx, rx, gy - step, m * 0.065, SIL);
  // a smile: a little crescent of cream under the brim that never goes away
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(1, m * 0.004);
  ctx.beginPath();
  ctx.arc(rx, gy - step - m * 0.165, m * 0.012, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function hat(ctx, w, h, f, u, L) {
  // close on the head: under the hat brim, a tiny world stacks up and bobs
  const m = Math.min(w, h), cx = w * 0.5, cy = h * 0.66 + Math.sin(f.bar * Math.PI) * m * 0.012;
  L(cx, cy - m * 0.05, cx, cy - m * 0.3);
  cloth(ctx, w, h, TEAL, '#2e6b66', CREAM, 21, f.t);
  for (let k = 0; k < 6; k++) local(ctx, w * (0.05 + k * 0.18), h * 1.05, m * 0.07, [RUST, OCHRE, MOSS][k % 3], CREAM, Math.sin(f.t + k) * 0.05);
  ctx.fillStyle = SIL;
  ctx.beginPath();
  ctx.arc(cx, cy + m * 0.2, m * 0.2, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - m * 0.2, cy + m * 0.2, m * 0.4, h);
  ctx.beginPath();
  ctx.moveTo(cx - m * 0.4, cy);
  ctx.lineTo(cx, cy - m * 0.17);
  ctx.lineTo(cx + m * 0.4, cy);
  ctx.fill();
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(1.5, m * 0.006);
  ctx.beginPath();
  ctx.arc(cx, cy + m * 0.12, m * 0.05, 0.25, Math.PI - 0.25);
  ctx.stroke();
  const grow = (a) => smooth(a, a + 0.12, u);
  ctx.fillStyle = MOSS;
  ctx.beginPath();
  ctx.ellipse(cx, cy - m * 0.17, Math.max(0.1, m * 0.18 * grow(0.02)), m * 0.05, 0, Math.PI, 0);
  ctx.fill();
  for (let k = 0; k < 7; k++) {
    const fx = cx + (k - 3) * m * 0.045, fy = cy - m * 0.21 - Math.abs(Math.sin(f.bar * Math.PI + k)) * m * 0.01;
    ctx.fillStyle = [RUST, OCHRE, CREAM, RUST, OCHRE, CREAM, RUST][k];
    ctx.beginPath();
    ctx.arc(fx, fy, Math.max(0.1, m * 0.014 * grow(0.12 + k * 0.03) * (1 + f.beat * 0.3)), 0, TAU);
    ctx.fill();
  }
  for (const [dx, dy, k] of [[-0.14, -0.36, 0], [0.12, -0.42, 1]]) {
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(cx + dx * m + Math.sin(f.t * 0.6 + k) * m * 0.03, cy + dy * m, Math.max(0.1, m * 0.07 * grow(0.35)), Math.max(0.1, m * 0.03 * grow(0.35)), 0, 0, TAU);
    ctx.fill();
  }
  // a rain shower falls from one cloud, then the sun takes over
  if (u > 0.4 && u < 0.6) {
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = 2;
    for (let k = 0; k < 8; k++) {
      const y = ((f.t * 1.5 + k / 8) % 1) * m * 0.12;
      ctx.beginPath();
      ctx.moveTo(cx - m * 0.18 + k * m * 0.015, cy - m * 0.34 + y);
      ctx.lineTo(cx - m * 0.18 + k * m * 0.015, cy - m * 0.32 + y);
      ctx.stroke();
    }
  }
  sun(ctx, cx, cy - m * 0.52, m * 0.06 * grow(0.55), f.beat * 0.6, f.t * 0.4);
}

function photo(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.86, rx = w * 0.3;
  L(rx, gy - m * 0.12, w * 0.7, gy - m * 0.12);
  cloth(ctx, w, h, '#3a2f45', OCHRE, TEAL, 71, f.t);
  stalls(ctx, w, h, m, h * 0.48, 3);
  ctx.fillStyle = DEEP;
  ctx.fillRect(-w, h * 0.8, w * 3, h * 2);
  const flash = Math.exp(-((f.bar / 4) % 1) * 10);
  for (let n = 0; n < 5; n++) {
    const x = w * (0.55 + n * 0.1);
    local(ctx, x, h * 0.84, m * 0.05, [TEAL, OCHRE, RUST, MOSS][n % 4], CREAM, -0.08 + flash * 0.1 * (n % 2 ? 1 : -1));
  }
  shooter(ctx, rx, gy, m * 0.065, SIL, { dir: 1, flash: flash * 0.8 });
}

function square(ctx, w, h, f, u, L, ch) {
  // the middle of the square: a drummer, the ronin, the market in a ring
  const m = Math.min(w, h), gy = h * 0.88, rx = w * 0.5, dxm = w * 0.18;
  L(rx, gy - m * 0.15, dxm, gy - m * 0.12);
  cloth(ctx, w, h, ch === 8 ? '#4a1f22' : '#3a1f2a', OCHRE, RUST, 31, f.t);
  // dye rays wheel behind on the downbeats in the climax
  if (ch === 8) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.6);
    ctx.rotate(f.bar * 0.2);
    for (let k = 0; k < 12; k++) {
      ctx.fillStyle = k % 2 ? 'rgba(215,154,53,0.25)' : 'rgba(162,70,42,0.25)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, m * (1.2 + f.down * 0.2), (k * TAU) / 12, ((k + 0.5) * TAU) / 12);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.fillStyle = DEEP;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.9, w * 0.6, h * 0.14, 0, 0, TAU);
  ctx.fill();
  const join = ch === 5 ? 0 : ch === 6 ? smooth(0.3, 1, u) * 0.4 : ch === 8 ? lerp(0.4, 1, smooth(0, 0.4, u)) : 0;
  const ring = ch === 8 ? 14 : 10;
  for (let n = 0; n < ring; n++) {
    const a = (n / (ring - 1)) * Math.PI, x = w * 0.5 - Math.cos(a) * w * 0.42, y = h * 0.8 - Math.sin(a) * h * 0.08;
    const on = ch === 8 ? smooth(n / ring * 0.5, n / ring * 0.5 + 0.1, u) : join;
    local(ctx, x, y, m * 0.04, [TEAL, OCHRE, MOSS, RUST][n % 4], CREAM, Math.sin(f.bar * Math.PI + n) * 0.18 * join, on, f.bar + n * 0.5);
  }
  // the drummer at the side, hands on the beat
  const hit = f.beat;
  local(ctx, dxm, gy, m * 0.05, RUST, OCHRE, 0);
  ctx.fillStyle = OCHRE;
  ctx.fillRect(dxm + m * 0.03, gy - m * 0.1, m * 0.06, m * 0.1);
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(dxm + m * 0.06, gy - m * 0.1, m * 0.03, m * 0.01, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = DEEP;
  ctx.lineWidth = m * 0.01;
  ctx.beginPath();
  ctx.moveTo(dxm + m * 0.01, gy - m * 0.11);
  ctx.lineTo(dxm + m * 0.05, gy - m * 0.1 - (1 - hit) * m * 0.05);
  ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const r = m * (0.03 + (1 - hit) * 0.06 + k * 0.03);
    ctx.strokeStyle = `rgba(239,225,192,${hit * 0.6})`;
    ctx.beginPath();
    ctx.arc(dxm + m * 0.06, gy - m * 0.1, r, -2.4, -0.7);
    ctx.stroke();
  }
  if (ch === 5) {
    // only a foot tapping, then a hip, the ronin catching it
    const go = smooth(0.4, 0.9, u);
    ctx.save();
    ctx.translate(rx, gy);
    ctx.rotate(Math.sin(f.bar * Math.PI) * 0.06 * go);
    walker(ctx, 0, -Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.006, m * 0.07, SIL);
    ctx.restore();
    ctx.fillStyle = SIL;
    ctx.beginPath();
    ctx.ellipse(rx + m * 0.05, gy - f.beat * m * 0.02, m * 0.025, m * 0.01, 0, 0, TAU);
    ctx.fill();
  } else dancer(ctx, rx, gy, m * 0.07, SIL, f.bar);
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(1, m * 0.004);
  ctx.beginPath();
  ctx.arc(rx, gy - m * 0.17 - (ch === 5 ? 0 : Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.025), m * 0.012, 0.2, Math.PI - 0.2);
  ctx.stroke();
}

function above(ctx, w, h, f, u, L) {
  // from above: the market is rings of dancers turning in opposite directions around one hat
  const m = Math.min(w, h), cx = w * 0.5, cy = h * 0.5;
  L(cx, cy, cx + m * 0.25, cy);
  cloth(ctx, w, h, INDIGO, TEAL, CREAM, 81, f.t);
  for (let r = 4; r >= 1; r--) {
    const n = 6 + r * 4, rad = m * (0.1 + r * 0.11) * (1 + f.down * 0.04), dir = r % 2 ? 1 : -1;
    ctx.strokeStyle = 'rgba(239,225,192,0.18)';
    ctx.lineWidth = m * 0.05;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + dir * f.bar * 0.12 + Math.sin(f.bar * Math.PI) * 0.03;
      const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad, sc = m * 0.026 * (1 + f.beat * 0.25 * ((k + r) % 2));
      ctx.fillStyle = [RUST, OCHRE, TEAL, MOSS][(k + r) % 4];
      ctx.beginPath();
      ctx.arc(x, y, sc, 0, TAU);
      ctx.fill();
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(x, y, sc * 0.45, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = DEEP;
      ctx.lineWidth = sc * 0.3;
      const arm = Math.sin(f.bar * Math.PI + k) * 0.6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a + 1.6 + arm) * sc * 1.9, y + Math.sin(a + 1.6 + arm) * sc * 1.9);
      ctx.lineTo(x + Math.cos(a - 1.6 - arm) * sc * 1.9, y + Math.sin(a - 1.6 - arm) * sc * 1.9);
      ctx.stroke();
    }
  }
  // the hat at the centre: a cone from above, spinning on each bar
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(f.bar * Math.PI / 2);
  ctx.fillStyle = SIL;
  ctx.beginPath();
  ctx.arc(0, 0, m * 0.07, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = OCHRE;
  ctx.lineWidth = 2;
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos((k * TAU) / 8) * m * 0.07, Math.sin((k * TAU) / 8) * m * 0.07);
    ctx.stroke();
  }
  ctx.restore();
}

function dusk(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.76, rx = w * 0.56;
  L(rx, gy - m * 0.12, w * 0.3, gy - m * 0.1);
  cloth(ctx, w, h, '#b65a2c', OCHRE, '#5a1f12', 51, f.t);
  sun(ctx, w * 0.72, h * (0.5 + u * 0.12), m * 0.12, 0.4 + 0.2 * f.beat, f.t * 0.1);
  ctx.fillStyle = '#2a1410';
  ctx.fillRect(-w, gy, w * 3, h * 2);
  suv(ctx, w * 0.3, gy, m * 0.05, '#2a1410', { open: 1 });
  for (let k = 0; k < 3; k++) local(ctx, w * (0.08 + k * 0.08), gy, m * 0.035 * (1 - k * 0.1), '#3a1a12', '#5a2a1a', 0, 0.6 * (1 - u), f.bar + k);
  dancer(ctx, rx, gy, m * 0.065, '#120806', f.bar);
  for (let k = 0; k < 10; k++) {
    const ph = (f.t * 0.15 + rnd(k, 3)) % 1;
    ctx.fillStyle = `rgba(239,225,192,${0.6 * (1 - ph)})`;
    ctx.beginPath();
    ctx.arc(rnd(k, 4) * w, h * (0.75 - ph * 0.5), m * 0.004 * (1 + f.beat), 0, TAU);
    ctx.fill();
  }
}

// ---- first person ----

function pov(ctx, w, h, f, u, ch) {
  const m = Math.min(w, h);
  if (ch === 1) {
    // behind the wheel, rolling into town: the stalls come up the road, hands drum the wheel
    cloth(ctx, w, h, '#c9843a', CREAM, RUST, 61, f.t);
    sun(ctx, w * 0.7, h * 0.22, m * 0.07, 0.3 + 0.3 * f.beat, f.t * 0.2);
    ctx.fillStyle = '#7a3a22';
    ctx.beginPath();
    ctx.moveTo(-w, h * 0.5);
    ctx.lineTo(w * 2, h * 0.5);
    ctx.lineTo(w * 2, h * 2);
    ctx.lineTo(-w, h * 2);
    ctx.fill();
    ctx.fillStyle = '#a2582c';
    ctx.beginPath();
    ctx.moveTo(w * 0.47, h * 0.5);
    ctx.lineTo(w * 0.53, h * 0.5);
    ctx.lineTo(w * 0.9, h);
    ctx.lineTo(w * 0.1, h);
    ctx.fill();
    // stalls slide toward the windscreen on both sides
    for (let n = 0; n < 6; n++) {
      const z = (n / 6 + f.bar / 32) % 1, zz = z * z, side = n % 2 ? 1 : -1;
      const x = w * 0.5 + side * w * (0.08 + zz * 0.6), y = h * (0.5 + zz * 0.3), sc = m * (0.03 + zz * 0.35);
      ctx.fillStyle = [RUST, TEAL, OCHRE, MOSS][n % 4];
      ctx.beginPath();
      ctx.moveTo(x - sc, y - sc * 0.9);
      ctx.lineTo(x, y - sc * 1.4);
      ctx.lineTo(x + sc, y - sc * 0.9);
      ctx.fill();
      ctx.fillRect(x - sc * 0.8, y - sc * 0.9, sc * 1.6, sc * 0.9);
      dots(ctx, x - sc * 0.5, y - sc * 0.5, sc * 1.2, 3);
    }
    ctx.fillStyle = DEEP;
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.roundRect(w * 0.05, h * 0.06, w * 0.9, h * 0.6, m * 0.05);
    ctx.fill('evenodd');
    ctx.fillStyle = '#1d2238';
    ctx.fillRect(-w, h * 0.64, w * 3, h);
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = [OCHRE, RUST, TEAL][k % 3];
      ctx.beginPath();
      ctx.arc(w * (0.1 + k * 0.1), h * 0.7, m * 0.008, 0, TAU);
      ctx.fill();
    }
    // a charm hanging from the mirror swings on the beat
    const sw = Math.sin(f.bar * Math.PI) * 0.4;
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.06);
    ctx.lineTo(w * 0.5 + Math.sin(sw) * m * 0.12, h * 0.06 + Math.cos(sw) * m * 0.12);
    ctx.stroke();
    sun(ctx, w * 0.5 + Math.sin(sw) * m * 0.12, h * 0.06 + Math.cos(sw) * m * 0.14, m * 0.018, 0.4, 0);
    const steer = Math.sin(f.t * 0.5) * 0.1;
    ctx.save();
    ctx.translate(w * 0.5, h * 1.08);
    ctx.rotate(steer);
    ctx.strokeStyle = '#05070c';
    ctx.lineWidth = m * 0.045;
    ctx.beginPath();
    ctx.arc(0, 0, m * 0.36, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
    const tap = (k) => (f.n % 2 === k ? f.beat : 0) * m * 0.03;
    hand(ctx, w * 0.5 + Math.cos(Math.PI * 1.2 + steer) * m * 0.36, h * 1.08 + Math.sin(Math.PI * 1.2 + steer) * m * 0.36 - tap(0), m * 0.075, -0.6 + steer, 0.6);
    hand(ctx, w * 0.5 + Math.cos(Math.PI * 1.8 + steer) * m * 0.36, h * 1.08 + Math.sin(Math.PI * 1.8 + steer) * m * 0.36 - tap(1), m * 0.075, 0.6 + steer, 0.6);
    return;
  }
  if (ch === 4) {
    // through the viewfinder: the whisperers stare, then the flash, then one of them grins
    cloth(ctx, w, h, '#3a2f45', OCHRE, TEAL, 71, f.t * 2);
    stalls(ctx, w, h, m * 1.6, h * 0.35, 3);
    const flash = Math.exp(-((f.bar / 4) % 1) * 10);
    for (let n = 0; n < 3; n++) {
      const x = w * (0.28 + n * 0.22) + Math.sin(f.t * 0.7 + n) * m * 0.01;
      local(ctx, x, h * 1.12, m * 0.12, [TEAL, OCHRE, RUST][n], CREAM, Math.sin(f.bar * Math.PI / 2 + n) * 0.05);
      const grin = Math.floor(f.bar / 4) % 3 === n;
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      if (grin) ctx.arc(x, h * 1.12 - m * 0.32, m * 0.03, 0.3, Math.PI - 0.3);
      else {
        ctx.moveTo(x - m * 0.025, h * 1.12 - m * 0.31);
        ctx.lineTo(x + m * 0.025, h * 1.12 - m * 0.31);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(10,13,24,0.85)';
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.roundRect(w * 0.12, h * 0.1, w * 0.76, h * 0.72, m * 0.03);
    ctx.fill('evenodd');
    ctx.strokeStyle = CREAM;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, m * (0.05 + f.beat * 0.01), 0, TAU);
    ctx.stroke();
    ctx.fillStyle = CREAM;
    ctx.font = `${m * 0.026}px ui-monospace, Menlo, monospace`;
    ctx.fillText(`1/500  f5.6  ${String(Math.floor(f.bar / 4) % 36).padStart(2, '0')}`, w * 0.13, h * 0.9);
    hand(ctx, w * 0.06, h * 0.86, m * 0.12, 0.5, 0.8);
    hand(ctx, w * 0.94, h * 0.86, m * 0.12, -0.5, 0.8);
    ctx.fillStyle = `rgba(255,245,220,${0.45 * flash})`;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  if (ch === 5) {
    // eyes on the drum: a hand starts drumming on the thigh with it
    cloth(ctx, w, h, '#3a1f2a', OCHRE, RUST, 33, f.t);
    const hit = f.beat;
    ctx.fillStyle = OCHRE;
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.55, m * 0.3, m * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(w * 0.62 - m * 0.3, h * 0.55, m * 0.6, h);
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.55, m * 0.27, m * 0.085, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = `rgba(162,70,42,${hit * (0.7 - k * 0.2)})`;
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      ctx.ellipse(w * 0.62, h * 0.55, m * (0.05 + k * 0.07 + (1 - hit) * 0.05), m * (0.015 + k * 0.022), 0, 0, TAU);
      ctx.stroke();
    }
    hand(ctx, w * 0.55, h * 0.5 - (1 - hit) * m * 0.12, m * 0.08, 0.2, 0.3);
    hand(ctx, w * 0.7, h * 0.5 - (f.n % 2 ? 0 : (1 - hit) * m * 0.1), m * 0.08, -0.2, 0.3);
    ctx.fillStyle = SIL;
    ctx.beginPath();
    ctx.ellipse(w * 0.15, h * 1.05, w * 0.18, h * 0.3, 0.3, 0, TAU);
    ctx.fill();
    hand(ctx, w * 0.17, h * 0.85 - (1 - hit) * m * 0.05 * smooth(0.3, 0.7, u), m * 0.08, 0.4, 0.5);
    return;
  }
  // 7, 8, 9: looking down at their own feet; each step drops a ring of dye
  const base = ch === 7 ? '#c08a3e' : ch === 8 ? '#b65a2c' : '#d79a35';
  cloth(ctx, w, h, base, RUST, INDIGO, 41 + ch, f.t);
  const steps = Math.floor(f.bar), frac = f.bar - steps;
  for (let k = 0; k < 8; k++) {
    const n = steps - k, age = k + frac, side = n % 2 ? 1 : -1;
    const x = w * 0.5 + side * m * 0.14, y = h * 0.78;
    [INDIGO, TEAL, RUST, OCHRE].forEach((c, j) => {
      ctx.strokeStyle = c;
      ctx.globalAlpha = Math.max(0, 0.8 - age * 0.1);
      ctx.lineWidth = m * 0.012;
      ctx.beginPath();
      ctx.ellipse(x, y, m * (0.05 + age * 0.09 + j * 0.03), m * (0.02 + age * 0.035 + j * 0.012), 0, 0, TAU);
      ctx.stroke();
    });
  }
  ctx.globalAlpha = 1;
  // other feet join at the edges in the climax
  if (ch >= 8) for (let k = 0; k < 4; k++) {
    const side = k % 2 ? 1 : -1, x = w * 0.5 + side * w * (0.36 + (k > 1 ? 0.1 : 0)), lift = Math.abs(Math.sin(f.bar * Math.PI + k));
    ctx.fillStyle = [TEAL, RUST, MOSS, OCHRE][k];
    ctx.beginPath();
    ctx.ellipse(x, h * (0.62 + (k > 1 ? 0.2 : 0)) - lift * m * 0.04, m * 0.05, m * 0.1, side * 0.3, 0, TAU);
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    const lift = side === (steps % 2 ? 1 : -1) ? Math.sin(frac * Math.PI) : 0;
    ctx.fillStyle = SIL;
    ctx.beginPath();
    ctx.ellipse(w * 0.5 + side * m * 0.14, h * 0.8 - lift * m * 0.06, m * 0.06 * (1 + lift * 0.15), m * 0.13 * (1 + lift * 0.15), side * 0.12, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = SIL;
  ctx.beginPath();
  ctx.moveTo(-w, -h);
  ctx.lineTo(w * 2, -h);
  ctx.lineTo(w * 2, 0);
  ctx.lineTo(w * 0.78, h * 0.26 + Math.sin(f.bar * Math.PI) * m * 0.02);
  ctx.lineTo(w * 0.22, h * 0.26 - Math.sin(f.bar * Math.PI) * m * 0.02);
  ctx.lineTo(-w, 0);
  ctx.fill();
  const sw = Math.sin(f.bar * Math.PI);
  hand(ctx, w * (0.16 + 0.03 * sw), h * 0.46 - Math.abs(sw) * m * 0.05, m * 0.07, 0.6 + sw * 0.3, 0.2);
  hand(ctx, w * (0.84 + 0.03 * sw), h * 0.46 - Math.abs(sw) * m * 0.05, m * 0.07, -0.6 + sw * 0.3, 0.2);
}

export default {
  kind: '2d',
  look: { fg: '#f6e8c8', accent: '#d79a35', scrim: '#121a30' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(1.15)', type: 'caps' },
  acts: TEXT.map((text, k) => ({ at: MARKS[k + 1] + 0.004, until: (MARKS[k + 2] ?? 0.985) - 0.004, text })),
  draw(ctx, w, h, f) {
    const m = Math.min(w, h), { i: ch, u } = cut(f.p, MARKS);
    const cad = CAD[ch], e = every(f, cad), list = FR[ch];
    const fr = list[(e.i + ch) % list.length];
    const E = 0.4 + 0.6 * (f.energy ?? 0.7);
    const into = f.bar - e.i * cad;
    ctx.fillStyle = DEEP;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // a quick dye-swipe whip into some framings
    const whip = e.i % 3 === 1 ? Math.exp(-7 * into) * w * 0.25 : 0;
    ctx.translate(whip, -f.beat * m * 0.006 * E);
    if (ch === 0) {
      ctx.translate(w / 2, h / 2);
      ctx.scale(1 + 0.05 * u, 1 + 0.05 * u);
      ctx.translate(-w / 2, -h / 2);
      cloth(ctx, w, h, INDIGO, TEAL, CREAM, 3, f.t);
      const open = smooth(0, 0.5, u);
      sun(ctx, w * 0.5, h * 0.48, m * 0.16 * open, smooth(0.2, 1, u) * (0.8 + 0.2 * f.beat), f.t * 0.15);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU + f.t * 0.2, r = m * (0.3 + 0.05 * Math.sin(f.bar * Math.PI / 2 + k));
        ctx.fillStyle = k % 2 ? RUST : CREAM;
        ctx.beginPath();
        ctx.arc(w * 0.5 + Math.cos(a) * r, h * 0.48 + Math.sin(a) * r, m * 0.012 * open, 0, TAU);
        ctx.fill();
      }
    } else if (fr === 'pov' && (ch === 1 || ch === 4 || ch === 5 || ch >= 7)) {
      const k = 1.04 + 0.05 * e.u;
      ctx.translate(w / 2 + Math.sin(f.t * 0.5) * w * 0.015, h / 2);
      ctx.scale(k, k);
      ctx.rotate(Math.sin(f.bar * Math.PI / 2) * 0.03 * E);
      ctx.translate(-w / 2, -h / 2);
      pov(ctx, w, h, f, u, ch);
    } else {
      const L = (rx, ry, dx, dy) => {
        let z = 1.04, cx = w / 2, cy = h / 2, flip = 1;
        if (fr === 'ron' || fr === 'pov') { z = 2.2; cx = rx; cy = ry; }
        if (fr === 'det') { z = 2.6; cx = dx; cy = dy; }
        if (fr === 'rev') { z = 1.45; cx = rx; cy = ry - m * 0.05; flip = -1; }
        z *= 1 + 0.08 * e.u + 0.02 * Math.sin(f.t * 0.6);
        cx += Math.sin(f.t * 0.5) * w * 0.03;
        cy += Math.cos(f.t * 0.37) * h * 0.015;
        cx = clamp(cx, w / (2 * z), w - w / (2 * z));
        cy = clamp(cy, h / (2 * z), h - h / (2 * z));
        ctx.translate(w / 2, h / 2);
        ctx.scale(z * flip, z);
        ctx.translate(-cx, -cy);
      };
      if (ch === 1) arrive(ctx, w, h, f, u, L);
      else if (ch === 2) market(ctx, w, h, f, u, L, ch);
      else if (ch === 3) hat(ctx, w, h, f, u, L);
      else if (ch === 4) photo(ctx, w, h, f, u, L);
      else if (ch === 5 || ch === 6 || ch === 8) square(ctx, w, h, f, u, L, ch);
      else if (ch === 7) square(ctx, w, h, f, u, L, 6);
      else if (ch === 9) above(ctx, w, h, f, u, L);
      else dusk(ctx, w, h, f, u, L);
    }
    ctx.restore();

    // chapter turns: a wax-resist wipe of cream dots sweeps across; phrases get a soft dye pulse
    const since = (f.p - MARKS[ch]) * f.len * f.bpm / 60;
    if (ch > 0 && since < 2) {
      const x = w * (smooth(0, 2, since) * 1.4 - 0.2);
      ctx.fillStyle = INDIGO;
      ctx.fillRect(x, 0, w * 1.5, h);
      ctx.fillStyle = CREAM;
      for (let k = 0; k < 12; k++) {
        ctx.beginPath();
        ctx.arc(x, (k + 0.5) * h / 12, m * 0.03, 0, TAU);
        ctx.fill();
      }
    } else if (f.pu < 0.0625) {
      ctx.fillStyle = `rgba(215,154,53,${0.28 * (1 - f.pu * 16) * E})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (f.p > 0.975) {
      ctx.fillStyle = DEEP;
      ctx.globalAlpha = smooth(0.975, 0.995, f.p);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  },
};
