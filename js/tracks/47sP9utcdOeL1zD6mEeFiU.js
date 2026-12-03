// I Love You (Acoustic) — devotion at the moment of losing someone; running,
// aching, and grand.
// STYLE: chalk and charcoal on a slate board, redrawn eight times a second,
// half-wiped smudges left behind.
// STORY: two chalk figures, then one starts to run and the other is erased a
// step at a time. The ronin keeps running, and ends beside the SUV, keeping
// the outline.
//   0 a horizon is drawn (title)        1 together inside one chalk circle
//   2 the chase: both running, apart     3 the eraser takes them, stride by stride
//   4 through the ronin's eyes: own feet and fists, running on   5 first their own knees and hands
//     against the SUV, the outline above; then wide, beside the SUV, their outline in the stars
import { rnd, clamp, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#ecebe4', accent: '#f4f1e6', scrim: '#141917' },
  style: { fps: 8, overlay: 'chalk', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'For a while, you were the whole map.' },
    { at: 0.32, until: 0.47, text: 'Then they started to run, and so did you.' },
    { at: 0.48, until: 0.63, text: 'Every step, a little less of them is left.' },
    { at: 0.64, until: 0.81, text: 'Love does not stop because they did.' },
    { at: 0.84, until: 0.97, text: 'Keep their outline. Keep going.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);

    // the slate, with the ghosts of old lessons wiped across it
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#202826');
    g.addColorStop(1, '#161c1a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let n = 0; n < 9; n++) {
      const x = rnd(n, 31) * w, y = rnd(n, 32) * h, r = m * (0.15 + rnd(n, 33) * 0.35);
      const s = ctx.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, 'rgb(230 230 220 / 0.05)');
      s.addColorStop(1, 'rgb(230 230 220 / 0)');
      ctx.fillStyle = s;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // a chalk line: several dry passes, each a little off, redrawn every frame
    const line = (x0, y0, x1, y1, wd = 1, seed = 0, a = 0.85) => {
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 3; pass++) {
        const j = (q) => (rnd(seed * 13 + pass * 5 + q, k) - 0.5) * m * 0.004;
        ctx.strokeStyle = `rgb(238 236 226 / ${a * (0.55 - pass * 0.12)})`;
        ctx.lineWidth = Math.max(1, m * 0.0035 * wd * (1 - pass * 0.25));
        ctx.beginPath();
        ctx.moveTo(x0 + j(1), y0 + j(2));
        ctx.lineTo(x1 + j(3), y1 + j(4));
        ctx.stroke();
      }
    };
    const poly = (pts, wd, seed, a) => { for (let n = 1; n < pts.length; n++) line(...pts[n - 1], ...pts[n], wd, seed + n, a); };
    const circle = (cx, cy, r, wd, seed, a = 0.85, from = 0, to = TAU) => {
      const N = Math.max(8, Math.ceil(((to - from) / TAU) * 40));
      const pts = [];
      for (let n = 0; n <= N; n++) {
        const an = from + ((to - from) * n) / N;
        pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
      }
      poly(pts, wd, seed, a);
    };
    // a long breath of strings: a big slow arc of fine lines
    const bow = (x0, y0, x1, y1, bend, seed, a = 0.35) => {
      for (let s = 0; s < 4; s++) {
        const pts = [];
        for (let n = 0; n <= 16; n++) {
          const q = n / 16, mx = lerp(x0, x1, q), my = lerp(y0, y1, q) - Math.sin(q * Math.PI) * bend + s * m * 0.008;
          pts.push([mx, my]);
        }
        poly(pts, 0.6, seed + s * 20, a);
      }
    };
    // a smudge: the side of a hand dragged through chalk
    const smudge = (x, y, rw, rh, a = 0.12) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, rh / rw);
      const s = ctx.createRadialGradient(0, 0, 0, 0, 0, rw);
      s.addColorStop(0, `rgb(225 225 215 / ${a})`);
      s.addColorStop(1, 'rgb(225 225 215 / 0)');
      ctx.fillStyle = s;
      ctx.fillRect(-rw, -rw, rw * 2, rw * 2);
      ctx.restore();
    };

    // the ronin in chalk: hat, cloak, running legs. phase drives the stride; run 0 stands
    const ronin = (x, y, s, phase, run = 1, seed = 1, a = 0.9) => {
      const st = Math.sin(phase) * run, bob = Math.abs(Math.cos(phase)) * s * 0.12 * run;
      const hy = y - s * 2.6 - bob, lean = s * 0.35 * run;
      poly([[x + lean - s * 0.9, hy - s * 0.05], [x + lean, hy - s * 0.65], [x + lean + s * 0.9, hy - s * 0.05], [x + lean - s * 0.9, hy - s * 0.05]], 1.2, seed, a);
      const hip = [x, y - s * 1.25 - bob];
      line(x + lean, hy, ...hip, 1.4, seed + 4, a);
      // the cloak streams back
      for (let c = 0; c < 3; c++) line(x + lean, hy + s * 0.2, x + lean - s * (1 + c * 0.35) * (0.4 + run), hy + s * (0.8 + c * 0.4) + Math.sin(t * 6 + c) * s * 0.1, 0.8, seed + 10 + c, a * 0.8);
      for (const d of [1, -1]) {
        const sw = st * d;
        const knee = [hip[0] + sw * s * 0.55, hip[1] + s * 0.6], foot = [knee[0] + (sw > 0 ? s * 0.1 : -s * 0.45), y - (sw > 0 ? 0 : s * 0.15 * run)];
        poly([hip, knee, foot], 1.2, seed + 20 + d * 3, a);
        const sh = [x + lean * 0.8, hy + s * 0.5];
        poly([sh, [sh[0] - sw * s * 0.5, sh[1] + s * 0.5], [sh[0] - sw * s * 0.8, sh[1] + s * 0.25]], 1, seed + 30 + d * 3, a);
      }
    };
    // the one they love: a round head and long hair, a simpler hand
    const other = (x, y, s, phase, run = 1, seed = 50, a = 0.9) => {
      const st = Math.sin(phase) * run, bob = Math.abs(Math.cos(phase)) * s * 0.12 * run;
      const hy = y - s * 2.5 - bob;
      circle(x, hy, s * 0.35, 1.1, seed, a);
      for (let c = 0; c < 4; c++) line(x - s * 0.2, hy - s * 0.15, x - s * (0.6 + c * 0.2) * (0.5 + run * 0.6), hy + s * (0.4 + c * 0.15), 0.7, seed + 5 + c, a * 0.8);
      const hip = [x, y - s * 1.2 - bob];
      line(x, hy + s * 0.35, ...hip, 1.3, seed + 12, a);
      poly([[hip[0] - s * 0.5, y - s * 0.02], hip, [hip[0] + s * 0.5, y - s * 0.02]], 0.9, seed + 15, a * 0.5); // a skirt line
      for (const d of [1, -1]) {
        const sw = st * d;
        poly([hip, [hip[0] + sw * s * 0.5, hip[1] + s * 0.6], [hip[0] + sw * s * 0.7, y]], 1.1, seed + 20 + d * 3, a);
        poly([[x, hy + s * 0.7], [x - sw * s * 0.6, hy + s * 1.3]], 1, seed + 30 + d * 3, a);
      }
    };

    const gy = h * 0.8;

    if (shot === 0) {
      const rev = smooth(0, 0.8, u);
      line(w * 0.05, gy, w * (0.05 + 0.9 * rev), gy, 1.5, 1);
      if (u > 0.4) {
        ronin(w * 0.72, gy, m * 0.035, 0, 0, 3, smooth(0.4, 0.8, u));
        other(w * 0.78, gy, m * 0.035, 0, 0, 60, smooth(0.5, 0.9, u));
      }
    }

    if (shot === 1) {
      // side by side, a ring drawn around them by a slow hand
      line(0, gy, w, gy, 1.5, 1);
      const cx = w * 0.55, r = m * 0.34;
      circle(cx, gy - r * 0.55, r, 1.4, 70, 0.7, -Math.PI / 2, -Math.PI / 2 + TAU * smooth(0, 0.7, u));
      ronin(cx - m * 0.08, gy, m * 0.09, Math.sin(t * 0.8) * 0.15, 0.1, 3);
      other(cx + m * 0.08, gy, m * 0.09, Math.sin(t * 0.8 + 1) * 0.15, 0.1, 60);
      line(cx - m * 0.02, gy - m * 0.17, cx + m * 0.02, gy - m * 0.17, 1.2, 90); // hands joined
    }

    if (shot === 2 || shot === 3) {
      // running: the ground marks slide back, the strings pass overhead like slow breaths
      const run = t * 2.6, scroll = (t * m * 0.6) % (w * 0.25);
      line(0, gy, w, gy, 1.5, 1);
      for (let n = 0; n < 6; n++) {
        const x = w - ((n * w * 0.25 + scroll) % (w * 1.25)) + w * 0.1;
        line(x, gy + m * 0.03, x - m * 0.08, gy + m * 0.03, 0.8, 200 + n, 0.5);
      }
      bow(-w * 0.1, h * 0.25, w * 1.1, h * 0.45, -m * 0.25 * Math.sin(t * 0.5), 300);
      bow(-w * 0.1, h * 0.5, w * 1.1, h * 0.2, m * 0.2 * Math.cos(t * 0.4), 340, 0.25);
      const gap = shot === 2 ? lerp(0.12, 0.3, u) : 0.3 + 0.1 * u;
      const ox = w * (0.42 + gap);
      ronin(w * 0.32, gy, m * 0.075, run * Math.PI, 1, 3);
      if (shot === 2) other(ox, gy, m * 0.07, run * Math.PI + 1, 1, 60);
      else {
        // the eraser sweeps through, stride by stride: less of them every beat
        const left = 1 - smooth(0.05, 0.85, Math.floor(u * 10) / 10);
        ctx.save();
        ctx.beginPath();
        ctx.rect(ox - m * 0.09, 0, m * 0.18 * left, h);
        ctx.clip();
        other(ox, gy, m * 0.07, run * Math.PI + 1, 1, 60, 0.9 * (0.3 + 0.7 * left));
        ctx.restore();
        const ex = ox - m * 0.09 + m * 0.18 * left;
        smudge(ex + m * 0.06, gy - m * 0.12, m * 0.14, m * 0.2, 0.18);
        smudge(ex + m * 0.25, gy - m * 0.1, m * 0.2, m * 0.08, 0.08);
        // an arm reaches toward where they were
        line(w * 0.32 + m * 0.04, gy - m * 0.16, w * 0.32 + m * (0.16 + 0.04 * Math.sin(t * 3)), gy - m * 0.2, 1.2, 99);
      }
    }

    // first person: a chalk fist, knuckles and thumb, seen at the edge of the eye
    const fist = (x, y, s, d, seed) => {
      poly([[x - s * 0.5, y - s * 0.4], [x + s * 0.5, y - s * 0.45], [x + s * 0.55, y + s * 0.35], [x - s * 0.45, y + s * 0.45], [x - s * 0.5, y - s * 0.4]], 1.3, seed);
      for (let n = 0; n < 4; n++) circle(x - s * 0.38 + n * s * 0.26, y - s * 0.42, s * 0.13, 0.8, seed + 7 + n, 0.8, Math.PI, TAU);
      for (let n = 1; n < 4; n++) line(x - s * 0.5 + n * s * 0.26, y - s * 0.3, x - s * 0.5 + n * s * 0.26, y - s * 0.05, 0.6, seed + 12 + n, 0.6);
      line(x - d * s * 0.45, y + s * 0.05, x + d * s * 0.2, y + s * 0.15, 1, seed + 20); // thumb across
    };
    // first person: a bare foot in a sandal, pointing up the board (forward)
    const foot = (x, y, s, seed) => {
      const pts = [];
      for (let n = 0; n <= 24; n++) {
        const an = (n / 24) * TAU, wd = an < Math.PI ? 0.42 : 0.34;
        pts.push([x + Math.cos(an) * s * wd, y + Math.sin(an) * s * 0.85]);
      }
      poly(pts, 1.2, seed);
      [0.13, 0.1, 0.085, 0.07, 0.06].forEach((r, n) => circle(x - s * 0.28 + n * s * 0.14, y - s * 0.95 + Math.abs(n - 1) * s * 0.04, s * r, 0.8, seed + 30 + n, 0.85));
      line(x - s * 0.45, y - s * 0.1, x + s * 0.45, y - s * 0.25, 1.4, seed + 40); // strap
      line(x - s * 0.05, y - s * 0.75, x, y - s * 0.2, 0.8, seed + 41, 0.6);
    };
    // first person: an open hand resting, fingers hanging over a knee
    const hand = (x, y, s, d, seed) => {
      poly([[x - s * 0.45, y - s * 0.5], [x + s * 0.45, y - s * 0.5], [x + s * 0.5, y + s * 0.3], [x - s * 0.5, y + s * 0.3], [x - s * 0.45, y - s * 0.5]], 1.2, seed);
      for (let n = 0; n < 4; n++) {
        // each finger as two sides and a rounded tip, so it reads as a finger
        const fx = x - s * 0.36 + n * s * 0.24, len = s * (0.75 + (n === 1 || n === 2 ? 0.15 : 0) - (n === 3 ? 0.12 : 0));
        line(fx - s * 0.08, y + s * 0.3, fx - s * 0.07, y + s * 0.3 + len, 0.9, seed + 3 + n);
        line(fx + s * 0.08, y + s * 0.3, fx + s * 0.07, y + s * 0.3 + len, 0.9, seed + 13 + n);
        circle(fx, y + s * 0.3 + len, s * 0.075, 0.9, seed + 23 + n, 0.85, 0, Math.PI);
      }
      poly([[x + d * s * 0.5, y - s * 0.1], [x + d * s * 0.8, y + s * 0.2], [x + d * s * 0.85, y + s * 0.45]], 1.1, seed + 9);
    };

    if (shot === 4 && u < 0.5) {
      // through their own eyes: the board rushes underfoot, fists pump at the edges,
      // the strings pass overhead
      const run = t * 2.6 * Math.PI, hz = h * 0.3;
      line(0, hz, w, hz, 1.2, 1, 0.6);
      bow(-w * 0.1, h * 0.06, w * 1.1, h * 0.2, m * 0.15 * Math.sin(t * 0.6), 400, 0.35);
      bow(-w * 0.1, h * 0.22, w * 1.1, h * 0.04, -m * 0.12, 440, 0.25);
      for (let n = 0; n < 9; n++) {
        const z = ((n - t * 4) % 9 + 9) % 9 + 0.7, y = hz + (h * 0.55) / z;
        if (y < h) line(0, y, w, y, 0.8 + 0.6 / z, 500 + n, 0.25 + 0.4 / z);
      }
      line(w * 0.5, hz, w * 0.1, h, 1, 520, 0.4);
      line(w * 0.5, hz, w * 0.9, h, 1, 521, 0.4);
      const sw = Math.sin(run);
      for (const d of [-1, 1]) {
        const f = sw * d, q = (f + 1) / 2;
        const fx = w * 0.5 + d * m * 0.15, fy = lerp(h * 0.8, h * 0.52, q), fs = m * lerp(0.17, 0.11, q);
        poly([[w * 0.5 + d * m * 0.08, h + 4], [fx - d * fs * 0.3, fy + fs * 0.7]], 1.3, 600 + d * 5, 0.7);
        poly([[w * 0.5 + d * m * 0.3, h + 4], [fx + d * fs * 0.4, fy + fs * 0.6]], 1.3, 610 + d * 5, 0.7);
        foot(fx, fy, fs, 620 + d * 50);
        if (q > 0.85) for (let n = 0; n < 10; n++) {
          const a = rnd(n, k) * TAU, r = m * 0.05 * rnd(n, k + 1);
          ctx.fillStyle = 'rgb(235 233 222 / 0.5)';
          ctx.fillRect(fx + Math.cos(a) * r, fy + fs + Math.sin(a) * r * 0.4, m * 0.004, m * 0.004);
        }
        const g2 = (-f + 1) / 2, hx = w * 0.5 + d * w * 0.33, hy = lerp(h * 0.86, h * 0.58, g2), hs = m * lerp(0.15, 0.11, g2);
        line(w * 0.5 + d * w * 0.56, h + 10, hx + d * hs * 0.3, hy + hs * 0.4, 2.2, 700 + d * 5, 0.7);
        fist(hx, hy, hs, d, 720 + d * 40);
      }
    } else if (shot === 4) {
      // close and low: the runner fills the board, chalk dust flies off every step
      const run = t * 2.6;
      const sx = w * 0.45, sy = h * 0.84, s = m * 0.16;
      bow(-w * 0.1, h * 0.15, w * 1.1, h * 0.35, m * 0.3 * Math.sin(t * 0.6), 400, 0.4);
      bow(-w * 0.1, h * 0.55, w * 1.1, h * 0.1, -m * 0.25, 440, 0.3);
      bow(-w * 0.1, h * 0.05, w * 1.1, h * 0.6, m * 0.15, 480, 0.25);
      ronin(sx, sy, s, run * Math.PI, 1, 3);
      for (let n = 0; n < 40; n++) {
        const life = ((t * 1.3 + rnd(n, 1)) % 1);
        ctx.fillStyle = `rgb(235 233 222 / ${0.6 * (1 - life)})`;
        ctx.fillRect(sx - s * 1.5 - life * m * 0.5 * rnd(n, 2), sy - s * 0.2 - life * m * 0.3 * rnd(n, 3), m * 0.004, m * 0.004);
      }
      smudge(w * 0.15, h * 0.7, m * 0.3, m * 0.12, 0.1);
    }

    if (shot === 5 && u < 0.45) {
      // through their eyes: back against the wheel, knees up, hands hanging loose,
      // and above the knees their outline in the stars
      for (let n = 0; n < 60; n++) {
        ctx.fillStyle = `rgb(240 238 228 / ${0.3 + 0.5 * rnd(n, k % 3)})`;
        ctx.fillRect(rnd(n, 7) * w, rnd(n, 8) * h * 0.6, m * 0.003, m * 0.003);
      }
      const ox = w * 0.5, oy = h * 0.34, os = m * 0.07, gone = 0.45 + 0.15 * Math.sin(t * 0.7);
      other(ox, oy, os, 0, 0, 60, gone);
      circle(ox, oy - os * 1.3, os * 2.2, 0.6, 77, gone * 0.5);
      line(0, h * 0.5, w, h * 0.49, 1.2, 1, 0.5);
      for (const d of [-1, 1]) {
        const kx = w * 0.5 + d * m * 0.34, ky = h * 0.6;
        circle(kx, ky + m * 0.12, m * 0.18, 1.6, 800 + d * 9, 0.85, Math.PI * 1.05, Math.PI * 1.95);
        line(kx - m * 0.18, ky + m * 0.15, kx - m * 0.24 - d * m * 0.04, h + 4, 1.4, 820 + d * 9);
        line(kx + m * 0.18, ky + m * 0.15, kx + m * 0.24 - d * m * 0.04, h + 4, 1.4, 830 + d * 9);
        hand(kx + d * m * 0.02 + Math.sin(t * 0.8 + d) * m * 0.004, ky - m * 0.02, m * 0.12, -d, 840 + d * 30);
      }
    } else if (shot === 5) {
      // night on the board. The SUV in thick chalk; the ronin sits against it.
      // Up in the stars, their outline, kept.
      line(0, gy, w, gy, 1.5, 1);
      for (let n = 0; n < 50; n++) {
        const x = rnd(n, 7) * w, y = rnd(n, 8) * h * 0.6;
        ctx.fillStyle = `rgb(240 238 228 / ${0.3 + 0.5 * rnd(n, k % 3)})`;
        ctx.fillRect(x, y, m * 0.003, m * 0.003);
      }
      const ox = w * 0.66, oy = h * 0.42, os = m * 0.08;
      const gone = 0.45 + 0.15 * Math.sin(t * 0.7);
      other(ox, oy, os, 0, 0, 60, gone); // still, and fainter than the rest
      circle(ox, oy - os * 1.3, os * 2.2, 0.6, 77, gone * 0.5);
      suv(ctx, w * 0.36, gy, m * 0.03, 'rgb(232 230 220 / 0.82)', { glass: '#1c2321' });
      // chalk grain over the painted SUV
      ctx.fillStyle = 'rgb(28 35 33 / 0.5)';
      for (let n = 0; n < 160; n++) ctx.fillRect(w * 0.36 + (rnd(n, 1) - 0.5) * m * 0.28, gy - rnd(n, 2) * m * 0.13, m * 0.004, m * 0.002);
      // sitting: knees up, back to the wheel
      const sx = w * 0.53, s = m * 0.05;
      poly([[sx - s * 0.9, gy - s * 1.85], [sx, gy - s * 2.45], [sx + s * 0.9, gy - s * 1.85], [sx - s * 0.9, gy - s * 1.85]], 1.2, 5);
      poly([[sx, gy - s * 1.8], [sx - s * 0.1, gy - s * 0.4], [sx + s * 0.7, gy - s * 0.9], [sx + s * 0.9, gy]], 1.2, 9);
      line(sx, gy - s * 1.3, sx + s * 0.6, gy - s * 0.9, 1, 12);
      line(sx + s * 0.1, gy - s * 1.9, ox - os * 0.4, oy - os * 1.6, 0.4, 13, 0.18 * clamp(smooth(0.2, 0.8, u))); // a look upward
    }
  },
};
