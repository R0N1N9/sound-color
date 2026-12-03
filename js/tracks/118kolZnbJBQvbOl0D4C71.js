// Daydream In Blue — drifting, wistful, half-asleep in the afternoon.
// STYLE: cyanotype blueprint. Prussian blue paper, white lines drawn as if
// exposed by the sun, construction marks and dimension arrows, slightly soft.
// STORY: the ronin lies back on the hood of the SUV and lets their mind drift.
// The daydream draws itself as plans: a house that unfolds, a second figure
// sketched in, a whole sky of drafted clouds. Then the sun moves and the
// print fades back to blue.
//   0 the sheet exposes (title)        1 on the hood, looking up
//   2 the plan of a house unfolds       3 a second figure drafted beside them
//   4 through their own eyes, looking up: the sky of measured clouds over the hat brim and folded hands
//   5 the print fades, just the SUV and the ronin
import { rnd, clamp, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAPER = '#173e74', DEEP = '#0d2a55', LINE = '#e9f1ff';

export default {
  kind: '2d',
  look: { fg: '#eef4ff', accent: '#ffffff', scrim: '#0b2347' },
  style: { fps: 10, overlay: 'grain', grade: 'contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nowhere to be. Let the afternoon do the thinking.' },
    { at: 0.32, until: 0.47, text: 'The mind starts drawing plans it will never build.' },
    { at: 0.48, until: 0.63, text: 'Someone in the plans, too. Just a few lines.' },
    { at: 0.64, until: 0.81, text: 'The whole sky, measured and drifting.' },
    { at: 0.84, until: 0.97, text: 'The sun moves. The drawing fades. That was enough.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const k = Math.floor(t * 10);
    const wob = (n) => (rnd(n, k) - 0.5) * m * 0.0025;

    // the paper: deep blue, uneven where the chemistry pooled
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    for (let n = 0; n < 9; n++) {
      const g = ctx.createRadialGradient(rnd(n, 1) * w, rnd(n, 2) * h, 0, rnd(n, 1) * w, rnd(n, 2) * h, m * (0.2 + rnd(n, 3) * 0.4));
      g.addColorStop(0, rnd(n, 4) > 0.5 ? 'rgb(255 255 255 / 0.05)' : 'rgb(0 10 40 / 0.18)');
      g.addColorStop(1, 'rgb(0 0 0 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // faint drafting grid
    ctx.strokeStyle = 'rgb(233 241 255 / 0.07)';
    ctx.lineWidth = 1;
    const gs = m * 0.05;
    for (let x = 0; x < w; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // how strongly the white lines have exposed
    const expose = shot === 0 ? smooth(0, 0.9, u) : shot === 5 ? 1 - smooth(0.3, 1, u) * 0.75 : 1;
    const ink = (a = 1) => `rgb(233 241 255 / ${a * expose})`;
    const line = (pts, lw = 1.6, a = 0.9, n = 0) => {
      ctx.strokeStyle = ink(a);
      ctx.lineWidth = lw;
      ctx.beginPath();
      pts.forEach(([x, y], j) => ctx[j ? 'lineTo' : 'moveTo'](x + wob(n + j), y + wob(n + j + 50)));
      ctx.stroke();
    };
    // a dimension arrow between two points, with a tick label
    const dim = (x0, y0, x1, y1, n) => {
      line([[x0, y0], [x1, y1]], 1, 0.55, n);
      const a = Math.atan2(y1 - y0, x1 - x0), s = m * 0.012;
      for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) {
        line([[x + Math.cos(a + 0.4) * s * d, y + Math.sin(a + 0.4) * s * d], [x, y], [x + Math.cos(a - 0.4) * s * d, y + Math.sin(a - 0.4) * s * d]], 1, 0.55, n + 9);
      }
      ctx.fillStyle = ink(0.5);
      ctx.font = `${m * 0.016}px "Shippori Mincho", Georgia, serif`;
      ctx.fillText(`${(rnd(n, 7) * 9 + 1).toFixed(1)}`, (x0 + x1) / 2 + m * 0.01, (y0 + y1) / 2 - m * 0.01);
    };
    // a cloud drafted with a compass: overlapping arcs and a centre cross
    const cloud = (cx, cy, r, n) => {
      ctx.strokeStyle = ink(0.75);
      ctx.lineWidth = 1.4;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(cx + (j - 1.5) * r * 0.7 + wob(n + j), cy - Math.sin((j / 3) * Math.PI) * r * 0.35, r * (0.55 + 0.2 * Math.sin(j * 2)), Math.PI, TAU);
        ctx.stroke();
      }
      line([[cx - r * 1.6, cy], [cx + r * 1.6, cy]], 1.2, 0.6, n + 20);
      line([[cx - r * 0.12, cy - r * 0.12], [cx + r * 0.12, cy + r * 0.12]], 1, 0.45, n + 30);
      line([[cx + r * 0.12, cy - r * 0.12], [cx - r * 0.12, cy + r * 0.12]], 1, 0.45, n + 31);
    };
    const ground = h * 0.78;

    if (shot === 0) {
      // the sheet: a title block, border and the first ruled lines arriving
      ctx.strokeStyle = ink(0.6);
      ctx.lineWidth = 2;
      ctx.strokeRect(m * 0.05, m * 0.05, w - m * 0.1, h - m * 0.1);
      const run = smooth(0.2, 1, u);
      line([[w * 0.1, ground], [w * (0.1 + 0.8 * run), ground]], 2, 0.9, 1);
      cloud(w * 0.7, h * 0.3, m * 0.08 * run, 40);
      ctx.strokeRect(w - m * 0.32, h - m * 0.16, m * 0.27, m * 0.11);
      ctx.fillStyle = ink(0.6);
      ctx.font = `${m * 0.018}px "Shippori Mincho", Georgia, serif`;
      ctx.fillText('SHEET 01 — AFTERNOON', w - m * 0.3, h - m * 0.1);
    }

    if (shot === 1 || shot === 5) {
      // on the hood: SUV side-on, the ronin reclined on it, gazing up
      const s = shot === 1 ? m * 0.07 : m * 0.045;
      const cx = shot === 1 ? w * 0.42 : w * 0.5;
      line([[0, ground], [w, ground]], 2, 0.85, 2);
      ctx.save();
      ctx.globalAlpha = expose;
      suv(ctx, cx, ground, s, DEEP, { glass: '#25508f' });
      ctx.restore();
      // white outline over the silhouette, like a print of an object laid on the paper
      ctx.save();
      ctx.globalAlpha = 0.9 * expose;
      ctx.globalCompositeOperation = 'lighter';
      suv(ctx, cx + 1, ground - 1, s, 'rgb(233 241 255 / 0.12)');
      ctx.restore();
      // the reclined figure on the hood, hat tipped over the face
      const hx = cx + s * 2.6, hy = ground - s * 2.35 - Math.sin(bar * Math.PI * 0.25) * s * 0.03;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-1.35);
      walker(ctx, 0, 0, s * 0.42, LINE);
      ctx.restore();
      dim(cx - s * 4.5, ground + m * 0.04, cx + s * 4.5, ground + m * 0.04, 3);
      // thought line drifting up from the hat
      const rise = shot === 1 ? u : 0.5;
      for (let j = 0; j < 5; j++) {
        ctx.strokeStyle = ink(0.5 - j * 0.07);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hx + j * m * 0.03 + Math.sin(t + j) * m * 0.01, hy - m * (0.05 + j * 0.06) * (0.5 + rise), m * (0.006 + j * 0.004), 0, TAU);
        ctx.stroke();
      }
      cloud(w * 0.75, h * 0.25, m * 0.07, 60);
      cloud(w * 0.22, h * 0.2, m * 0.05, 70);
    }

    if (shot === 2) {
      // the house plan unfolds: elevation drawn wall by wall, then the roof, windows, door
      const run = smooth(0, 0.85, u), x0 = w * 0.3, x1 = w * 0.7, y0 = ground, y1 = h * 0.42;
      line([[w * 0.08, ground], [w * 0.92, ground]], 2, 0.85, 4);
      const seg = (a, b, q) => [[a[0], a[1]], [lerp(a[0], b[0], clamp(q)), lerp(a[1], b[1], clamp(q))]];
      line(seg([x0, y0], [x0, y1], run * 3), 2, 0.95, 5);
      line(seg([x1, y0], [x1, y1], run * 3 - 0.4), 2, 0.95, 6);
      line(seg([x0, y1], [(x0 + x1) / 2, h * 0.24], run * 3 - 1), 2, 0.95, 7);
      line(seg([x1, y1], [(x0 + x1) / 2, h * 0.24], run * 3 - 1.2), 2, 0.95, 8);
      if (run > 0.6) {
        const a = smooth(0.6, 1, run);
        ctx.globalAlpha = a;
        for (const wx of [0.36, 0.56]) {
          ctx.strokeStyle = ink(0.85);
          ctx.lineWidth = 1.6;
          ctx.strokeRect(w * wx, h * 0.5, w * 0.08, h * 0.1);
          line([[w * (wx + 0.04), h * 0.5], [w * (wx + 0.04), h * 0.6]], 1, 0.6, 9);
        }
        ctx.strokeRect(w * 0.475, h * 0.64, w * 0.05, ground - h * 0.64);
        ctx.globalAlpha = 1;
      }
      dim(x0, ground + m * 0.04, x1, ground + m * 0.04, 10);
      dim(x1 + m * 0.04, y0, x1 + m * 0.04, y1, 11);
      // the dreamer, small, at the edge of their own plan, pencil in hand
      walker(ctx, w * 0.82, ground, m * 0.03, LINE);
    }

    if (shot === 3) {
      // a second figure drafted in: dashed construction first, then solid
      line([[0, ground], [w, ground]], 2, 0.85, 12);
      walker(ctx, w * 0.4, ground, m * 0.07, LINE);
      const solid = smooth(0.25, 0.8, u);
      ctx.save();
      ctx.setLineDash([m * 0.012, m * 0.01]);
      ctx.strokeStyle = ink(0.7 * (1 - solid));
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(w * 0.6, ground - m * 0.13, m * 0.05, 0, TAU);
      ctx.stroke();
      ctx.strokeRect(w * 0.575, ground - m * 0.09, m * 0.05, m * 0.09);
      ctx.restore();
      ctx.globalAlpha = solid * expose;
      walker(ctx, w * 0.6, ground, m * 0.065, LINE);
      ctx.globalAlpha = 1;
      dim(w * 0.4, ground + m * 0.05, w * 0.6, ground + m * 0.05, 13);
      // a drafted heart-line arc linking them, drawn on the beat
      ctx.strokeStyle = ink(0.4 + 0.4 * beat);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(w * 0.5, ground - m * 0.2, w * 0.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }

    if (shot === 4) {
      // a sky of measured clouds drifting past; the ground far below
      for (let n = 0; n < 9; n++) {
        const x = ((rnd(n, 1) * w * 1.4 + t * m * 0.03 * (0.5 + rnd(n, 2))) % (w * 1.4)) - w * 0.2;
        cloud(x, h * (0.15 + rnd(n, 3) * 0.55), m * (0.04 + rnd(n, 4) * 0.07), 80 + n * 10);
      }
      // first person: lying on the hood, the brim of the hat across the top,
      // the windscreen's edge and their own folded hands at the bottom
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.moveTo(-10, h + 10);
      ctx.lineTo(-10, h * 0.8);
      ctx.quadraticCurveTo(w * 0.5, h * 0.72, w + 10, h * 0.8);
      ctx.lineTo(w + 10, h + 10);
      ctx.fill();
      line([[-10, h * 0.8], [w * 0.5, h * 0.76], [w + 10, h * 0.8]], 2, 0.8, 14);
      const breathe = Math.sin(t * 1.1) * m * 0.004;
      for (const d of [-1, 1]) {
        ctx.strokeStyle = ink(0.9);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * m * 0.07, h * 0.8 + breathe, m * 0.1, m * 0.045, d * 0.25, Math.PI, TAU);
        ctx.stroke();
        for (let f = 0; f < 4; f++) line([[w * 0.5 + d * m * (0.01 + f * 0.03), h * 0.76 + breathe], [w * 0.5 + d * m * (0.02 + f * 0.03), h * 0.8 + breathe]], 1.6, 0.8, 16 + f);
      }
      ctx.fillStyle = 'rgb(10 30 70 / 0.85)';
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(w + 10, -10);
      ctx.lineTo(w + 10, h * 0.1);
      ctx.quadraticCurveTo(w * 0.5, h * 0.24, -10, h * 0.1);
      ctx.fill();
      line([[-10, h * 0.1], [w * 0.5, h * 0.17], [w + 10, h * 0.1]], 2, 0.7, 18);
      // the compass that drew them, sweeping
      const a = t * 0.6, cx = w * 0.5, cy = h * 0.45, r = m * 0.3;
      line([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1, 0.35, 15);
      ctx.strokeStyle = ink(0.25);
      ctx.beginPath();
      ctx.arc(cx, cy, r, a - 1.2, a);
      ctx.stroke();
    }
  },
};
