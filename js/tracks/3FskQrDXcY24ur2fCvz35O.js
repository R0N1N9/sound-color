// Ye — Burna Boy. Easy, self-assured joy: people talk, and the smile stays on.
// STYLE: batik. Wax-resist crackle over indigo, rust and ochre dye, repeat
// patterns of dots, rings and leaves, every colour soaked in. Drawn on tens.
// STORY: the ronin walks through a market that whispers, wears their own
// weather on their hat, dances anyway, and the dancing spreads.
//   0 a dyed sun opening (title)          1 the market turns and whispers
//   2 close: a small bright world on the hat   3 dancing in the middle; the crowd starts to sway
//   4 eyes down: their own feet, dye rings spreading from every step (first person)
//   5 sunset by the SUV, still dancing
import { rnd, TAU, smooth, lerp, cut, walker, suv, dancer } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const INDIGO = '#1d2a4a', DEEP = '#121a30', RUST = '#a2462a', OCHRE = '#d79a35', TEAL = '#5f9e98', CREAM = '#efe1c0', MOSS = '#6f7764';

// a dyed cloth background: base, soft blotches, a repeat pattern, wax crackle
function cloth(ctx, w, h, base, blot, pat, seed) {
  const m = Math.min(w, h);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let n = 0; n < 9; n++) {
    const g = ctx.createRadialGradient(rnd(n, seed) * w, rnd(n, seed + 1) * h, 0, rnd(n, seed) * w, rnd(n, seed + 1) * h, m * (0.2 + rnd(n, seed + 2) * 0.3));
    g.addColorStop(0, blot);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = pat;
  const step = m * 0.09;
  for (let y = step / 2; y < h; y += step) {
    for (let x = ((y / step) % 2) * step / 2; x < w; x += step) {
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
  // crackle: thin pale veins where the wax broke
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = CREAM;
  ctx.lineWidth = Math.max(0.7, m * 0.0012);
  for (let n = 0; n < 34; n++) {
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

// a patterned market figure: body cloth with stripes, round head, head-wrap
function local(ctx, x, y, s, c1, c2, lean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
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

export default {
  kind: '2d',
  look: { fg: '#f6e8c8', accent: '#d79a35', scrim: '#121a30' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(1.15)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'They talk as you pass. Let them.' },
    { at: 0.32, until: 0.47, text: 'Carry your own weather.' },
    { at: 0.48, until: 0.63, text: 'Joy does not wait to be allowed.' },
    { at: 0.64, until: 0.81, text: 'Look down: it spreads from every step.' },
    { at: 0.84, until: 0.97, text: 'Still here. Still smiling.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    if (shot === 0) {
      cloth(ctx, w, h, INDIGO, TEAL, CREAM, 3);
      sun(ctx, w * 0.5, h * 0.48, m * 0.16 * smooth(0, 0.6, u), smooth(0.2, 1, u) * (0.8 + 0.2 * beat), t * 0.15);
    }

    if (shot === 1) {
      // the market street: stalls, figures who turn their heads; speech dots flicker
      cloth(ctx, w, h, '#2a2f45', RUST, OCHRE, 11);
      ctx.fillStyle = DEEP;
      ctx.fillRect(0, h * 0.8, w, h);
      for (let n = 0; n < 5; n++) {
        const x = w * (0.08 + n * 0.21);
        ctx.fillStyle = [RUST, TEAL, OCHRE, MOSS, RUST][n];
        ctx.beginPath();
        ctx.moveTo(x - m * 0.12, h * 0.5);
        ctx.lineTo(x, h * 0.42);
        ctx.lineTo(x + m * 0.12, h * 0.5);
        ctx.fill();
        ctx.fillRect(x - m * 0.1, h * 0.5, m * 0.2, h * 0.3);
      }
      const walk = lerp(0.05, 0.75, u);
      for (let n = 0; n < 7; n++) {
        const x = w * (0.1 + n * 0.13), turn = Math.sign(w * walk - x) * 0.12;
        local(ctx, x, h * 0.84, m * 0.05, [TEAL, OCHRE, RUST, MOSS][n % 4], CREAM, turn);
        if ((Math.floor(t * 3) + n) % 3 === 0) {
          ctx.fillStyle = CREAM;
          for (let k = 0; k < 3; k++) {
            ctx.beginPath();
            ctx.arc(x + m * (0.03 + k * 0.025), h * 0.84 - m * 0.22, m * 0.007, 0, TAU);
            ctx.fill();
          }
        }
      }
      walker(ctx, w * walk, h * 0.9, m * 0.065, '#0a0d18');
    }

    if (shot === 2) {
      // close on the head: under the hat brim, a tiny world stacks up and bobs
      cloth(ctx, w, h, TEAL, '#2e6b66', CREAM, 21);
      const cx = w * 0.5, cy = h * 0.66 + Math.sin(bar * Math.PI) * m * 0.01;
      ctx.fillStyle = '#0a0d18';
      ctx.beginPath();
      ctx.arc(cx, cy + m * 0.2, m * 0.2, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - m * 0.4, cy);
      ctx.lineTo(cx, cy - m * 0.17);
      ctx.lineTo(cx + m * 0.4, cy);
      ctx.fill();
      ctx.fillStyle = '#05070c';
      ctx.fillRect(cx - m * 0.13, cy + m * 0.08, m * 0.26, m * 0.06);
      // the world on top: hill, flowers, clouds, a sun, each arriving in turn
      const grow = (a) => smooth(a, a + 0.15, u);
      ctx.fillStyle = MOSS;
      ctx.beginPath();
      ctx.ellipse(cx, cy - m * 0.17, m * 0.18 * grow(0.05), m * 0.05, 0, Math.PI, 0);
      ctx.fill();
      for (let k = 0; k < 5; k++) {
        const fx = cx + (k - 2) * m * 0.06, fy = cy - m * 0.21 - Math.sin(t * 4 + k) * m * 0.004;
        ctx.fillStyle = [RUST, OCHRE, CREAM, RUST, OCHRE][k];
        ctx.beginPath();
        ctx.arc(fx, fy, m * 0.015 * grow(0.2 + k * 0.04), 0, TAU);
        ctx.fill();
      }
      for (const [dx, dy] of [[-0.12, -0.36], [0.1, -0.4]]) {
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.ellipse(cx + dx * m, cy + dy * m, m * 0.07 * grow(0.4), m * 0.03 * grow(0.4), 0, 0, TAU);
        ctx.fill();
      }
      sun(ctx, cx, cy - m * 0.5, m * 0.05 * grow(0.6), beat * 0.5, t * 0.3);
    }

    if (shot === 3) {
      // the middle of the square: the ronin dances; the market sways in rings
      cloth(ctx, w, h, '#3a1f2a', OCHRE, RUST, 31);
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.88, w * 0.55, h * 0.12, 0, 0, TAU);
      ctx.fill();
      const join = smooth(0.15, 0.8, u);
      for (let n = 0; n < 10; n++) {
        const a = (n / 10) * Math.PI, x = w * 0.5 - Math.cos(a) * w * 0.4, y = h * 0.8 - Math.sin(a) * h * 0.08;
        local(ctx, x, y, m * 0.04, [TEAL, OCHRE, MOSS, RUST][n % 4], CREAM, Math.sin(bar * Math.PI + n) * 0.18 * join);
      }
      dancer(ctx, w * 0.5, h * 0.88, m * 0.07, '#0a0d18', bar / 2);
    }

    if (shot === 4) {
      // first person: looking down at their own feet; each step drops a ring of dye
      cloth(ctx, w, h, '#c08a3e', RUST, INDIGO, 41);
      const steps = Math.floor(bar), frac = bar - steps;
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
      // two feet, alternately lifting on the beat, seen from above; the cloak hem at the top
      for (const side of [-1, 1]) {
        const lift = side === (steps % 2 ? 1 : -1) ? Math.sin(frac * Math.PI) : 0;
        ctx.fillStyle = '#0a0d18';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + side * m * 0.14, h * 0.8 - lift * m * 0.06, m * 0.06 * (1 + lift * 0.15), m * 0.13 * (1 + lift * 0.15), side * 0.12, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#0a0d18';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w * 0.78, h * 0.28 + Math.sin(bar * Math.PI) * m * 0.02);
      ctx.lineTo(w * 0.22, h * 0.28 - Math.sin(bar * Math.PI) * m * 0.02);
      ctx.fill();
      // hands swing into view at the sides
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(w * 0.5 + side * w * (0.33 + 0.04 * Math.sin(bar * Math.PI * side)), h * 0.42, m * 0.04, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 5) {
      // sunset by the SUV: everything dyed orange, still dancing
      cloth(ctx, w, h, '#b65a2c', OCHRE, '#5a1f12', 51);
      sun(ctx, w * 0.72, h * 0.52, m * 0.12, 0.4 + 0.2 * beat, t * 0.1);
      ctx.fillStyle = '#2a1410';
      ctx.fillRect(0, h * 0.74, w, h);
      suv(ctx, w * 0.3, h * 0.76, m * 0.05, '#2a1410', { open: 1 });
      dancer(ctx, w * 0.56, h * 0.76, m * 0.06, '#120806', bar / 2);
    }
  },
};
