// Crème De La Crème — Mayinbito. Pride earned the hard way: the best of the
// best, made from whatever was at hand.
// STYLE: an ink-wash cartoon. Bold wobbling brush outlines, grey washes that
// pool and bleed on warm paper, one touch of gold.
// STORY: a bare wall, a bucket and a brush. The ronin paints a mural through
// the night; the street comes out; they dance in front of it; they drive off
// and watch it shrink in the mirror; the skyline wears it like a crown.
//   0 the bare wall under a streetlight (title)   1 first person: our hand and brush laying the strokes
//   2 third person: half a mural, heads at the windows   3 a crowd, and the ronin dancing in front of it
//   4 first person: at the wheel, the mural shrinking in the mirror
//   5 night: the city, the mural lit, the SUV parked under a gold crown
import { rnd, smooth, lerp, cut, walker, suv, dancer, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAPER = '#efe6d6', INK = '#1d1915', GOLD = '#d1a23c';

export default {
  kind: '2d',
  look: { fg: '#1d1915', accent: '#d1a23c', scrim: '#efe6d6' },
  style: { fps: 8, overlay: 'paper', grade: 'sepia(0.15) contrast(1.05)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Start with a wall and whatever is in the bucket.' },
    { at: 0.32, until: 0.47, text: 'Nobody hands you the good stuff. You make it.' },
    { at: 0.48, until: 0.63, text: 'Then the whole street comes out to look.' },
    { at: 0.64, until: 0.81, text: 'Leave it behind. It stays up without you.' },
    { at: 0.84, until: 0.97, text: 'The best of the best, out of almost nothing.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const { i: shot, u } = cut(p, MARKS);
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.004 * a; // the line boils, frame to frame

    // a wash: pigment pooled in a few soft, overlapping blots
    const wash = (cx, cy, rx, ry, color, alpha, seed) => {
      ctx.fillStyle = color;
      for (let n = 0; n < 4; n++) {
        ctx.globalAlpha = alpha * (0.35 + 0.2 * n);
        ctx.beginPath();
        ctx.ellipse(cx + (rnd(seed, n) - 0.5) * rx * 0.3, cy + (rnd(seed, n + 9) - 0.5) * ry * 0.3, rx * (1 - n * 0.15), ry * (1 - n * 0.15), (rnd(seed, n + 3) - 0.5) * 0.4, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    // a brush line: thick-thin, pressed and lifted
    const brush = (pts, width, color = INK, seed = 0) => {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let n = 1; n < pts.length; n++) {
        const press = 0.5 + 0.5 * Math.sin((n / pts.length) * Math.PI);
        ctx.lineWidth = width * (0.4 + press) * m * 0.001;
        ctx.beginPath();
        ctx.moveTo(pts[n - 1][0] + j(seed + n), pts[n - 1][1] + j(seed + n + 50));
        ctx.lineTo(pts[n][0] + j(seed + n + 1), pts[n][1] + j(seed + n + 51));
        ctx.stroke();
      }
    };
    const box = (x0, y0, x1, y1, width, seed) => brush([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], width, INK, seed);

    // the mural: a skyline and a crown, revealed stroke by stroke (amount 0..1)
    const mural = (cx, cy, s, amount, seed = 0) => {
      const towers = [[-0.9, 0.5], [-0.62, 0.8], [-0.35, 0.6], [-0.1, 1], [0.15, 0.7], [0.4, 0.9], [0.66, 0.55], [0.88, 0.75]];
      towers.forEach(([tx, th], n) => {
        if (n / towers.length > amount * 1.2) return;
        wash(cx + tx * s, cy - th * s * 0.5, s * 0.1, th * s * 0.5, '#5a5048', 0.5, seed + n);
        box(cx + (tx - 0.1) * s, cy - th * s, cx + (tx + 0.1) * s, cy, 6, seed + n * 10);
      });
      if (amount > 0.8) {
        const a = smooth(0.8, 1, amount);
        ctx.globalAlpha = a;
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        const cyy = cy - s * 1.35;
        ctx.moveTo(cx - s * 0.4, cyy + s * 0.2);
        [[-0.4, -0.15], [-0.2, 0.05], [0, -0.22], [0.2, 0.05], [0.4, -0.15], [0.4, 0.2]].forEach(([px, py]) => ctx.lineTo(cx + px * s, cyy + py * s));
        ctx.fill();
        ctx.globalAlpha = 1;
        brush([[cx - s * 0.4, cyy + s * 0.2], [cx - s * 0.4, cyy - s * 0.15], [cx - s * 0.2, cyy + s * 0.05], [cx, cyy - s * 0.22], [cx + s * 0.2, cyy + s * 0.05], [cx + s * 0.4, cyy - s * 0.15], [cx + s * 0.4, cyy + s * 0.2], [cx - s * 0.4, cyy + s * 0.2]], 5, INK, seed + 99);
      }
    };
    // a brick wall in loose washes
    const wall = (x0, y0, x1, y1, seed) => {
      wash((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.55, (y1 - y0) * 0.6, '#a8988a', 0.35, seed);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) {
        if (rnd(r * 7 + c, seed) < 0.6) continue;
        const bx = x0 + ((c + (r % 2) * 0.5) / 7) * (x1 - x0), by = y0 + (r / 9) * (y1 - y0);
        brush([[bx, by], [bx + (x1 - x0) / 9, by]], 1.5, '#6d6158', seed + r * 7 + c);
      }
      box(x0, y0, x1, y1, 4, seed + 300);
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      wall(w * 0.15, h * 0.18, w * 0.85, h * 0.8, 1);
      brush([[w * 0.06, h * 0.82], [w * 0.94, h * 0.82]], 5, INK, 20);
      // the streetlight and its cone of light
      brush([[w * 0.9, h * 0.82], [w * 0.9, h * 0.08], [w * 0.8, h * 0.08]], 5, INK, 30);
      ctx.fillStyle = GOLD;
      ctx.globalAlpha = 0.12 + 0.05 * beat;
      ctx.beginPath(); ctx.moveTo(w * 0.8, h * 0.09); ctx.lineTo(w * 0.55, h * 0.82); ctx.lineTo(w * 0.98, h * 0.82); ctx.fill();
      ctx.globalAlpha = 1;
      // the bucket
      wash(w * 0.24, h * 0.78, m * 0.03, m * 0.03, '#3a332c', 0.5, 40);
      box(w * 0.22, h * 0.74, w * 0.26, h * 0.82, 4, 41);
    }

    if (shot === 1) {
      // through our own eyes: the wall fills the frame, our hand drags the brush
      wall(-w * 0.05, -h * 0.05, w * 1.05, h * 1.05, 2);
      const amount = smooth(0, 0.95, u);
      mural(w * 0.5, h * 0.9, m * 0.45, amount, 7);
      const hx = lerp(w * 0.2, w * 0.82, (u * 2.5) % 1), hy = h * (0.55 + 0.15 * Math.sin(u * 14));
      wash(hx, hy, m * 0.05, m * 0.035, '#8a6a52', 0.8, 60); // the hand
      brush([[hx, hy], [hx - m * 0.14, hy - m * 0.06]], 9, INK, 61); // the brush handle
      brush([[w * 1.02, h * 1.05], [hx + m * 0.04, hy + m * 0.02]], 26, '#2c2622', 62); // our sleeve
    }

    if (shot === 2) {
      // third person: the ronin small against half a mural; the neighbours look out
      wall(w * 0.1, h * 0.15, w * 0.9, h * 0.8, 3);
      mural(w * 0.5, h * 0.76, m * 0.45, 0.6, 7);
      for (let n = 0; n < 3; n++) {
        const wx = w * (0.2 + n * 0.3), wy = h * 0.07;
        box(wx - m * 0.05, wy - m * 0.04, wx + m * 0.05, wy + m * 0.05, 3, 70 + n);
        const up = smooth(0.15 + n * 0.2, 0.3 + n * 0.2, u);
        wash(wx, wy + m * 0.04 - up * m * 0.04, m * 0.025, m * 0.025, '#5a5048', 0.7, 80 + n);
      }
      walker(ctx, w * 0.72, h * 0.8, m * 0.035, INK);
      brush([[w * 0.06, h * 0.8], [w * 0.94, h * 0.8]], 5, INK, 21);
    }

    if (shot === 3) {
      // the street comes out, and the ronin dances in front of the finished wall
      wall(w * 0.05, h * 0.06, w * 0.95, h * 0.66, 4);
      mural(w * 0.5, h * 0.62, m * 0.42, 1, 7);
      dancer(ctx, w * 0.5, h * 0.86, m * 0.06, INK, bar / 2);
      for (let n = 0; n < 12; n++) { // heads bobbing in a crowd at the edges
        const cx = n < 6 ? w * (0.04 + n * 0.05) : w * (0.69 + (n - 6) * 0.05), bob = Math.abs(Math.sin(bar * Math.PI + n)) * m * 0.012;
        wash(cx, h * 0.9 - bob, m * 0.028, m * 0.03, n % 3 ? '#4a423a' : '#6d6158', 0.8, 90 + n);
        wash(cx, h * 1.0 - bob, m * 0.045, m * 0.06, '#3a332c', 0.6, 110 + n);
      }
    }

    if (shot === 4) {
      // first person at the wheel: the street ahead, the mural shrinking in the mirror
      wash(w * 0.5, h * 0.35, w * 0.5, h * 0.3, '#c8bba8', 0.5, 120);
      for (let n = 0; n < 6; n++) {
        const z = (n / 6 + t * 0.25) % 1, sx = w * (0.5 + (n % 2 ? 1 : -1) * (0.08 + z * z * 0.6));
        box(sx - m * 0.03 * (1 + z * 3), h * (0.42 - z * z * 0.3), sx + m * 0.03 * (1 + z * 3), h * 0.5, 3, 130 + n);
      }
      brush([[w * 0.5, h * 0.5], [w * 0.1, h * 0.95]], 4, INK, 140);
      brush([[w * 0.5, h * 0.5], [w * 0.9, h * 0.95]], 4, INK, 141);
      wash(w * 0.5, h * 1.0, w * 0.6, h * 0.22, '#2c2622', 0.9, 150); // the dash
      brush([[w * 0.28, h * 1.05], [w * 0.36, h * 0.82], [w * 0.5, h * 0.78], [w * 0.64, h * 0.82], [w * 0.72, h * 1.05]], 14, INK, 151); // the wheel
      // the mirror, and in it the mural getting smaller
      const mx = w * 0.5, my = h * 0.1, mw = m * 0.2, mh = m * 0.07;
      ctx.fillStyle = PAPER;
      ctx.fillRect(mx - mw, my - mh, mw * 2, mh * 2);
      ctx.save();
      ctx.beginPath(); ctx.rect(mx - mw, my - mh, mw * 2, mh * 2); ctx.clip();
      mural(mx, my + mh * 0.8, m * lerp(0.08, 0.035, u), 1, 7);
      ctx.restore();
      box(mx - mw, my - mh, mx + mw, my + mh, 5, 160);
    }

    if (shot === 5) {
      // night over the city; the mural lit; the crown floats over the skyline
      ctx.fillStyle = '#2a2622';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      for (let n = 0; n < 14; n++) {
        const bx = (n / 14) * w, bh = h * (0.2 + rnd(n, 2) * 0.35);
        wash(bx + w * 0.035, h * 0.8 - bh / 2, w * 0.04, bh / 2, '#120f0d', 0.9, 170 + n);
        for (let q = 0; q < 4; q++) if (rnd(n * 4 + q, 3) < 0.4) { ctx.fillStyle = GOLD; ctx.fillRect(bx + w * 0.02 + rnd(q, n) * w * 0.03, h * 0.8 - bh + rnd(q, n + 1) * bh * 0.8, 3, 3); }
      }
      ctx.save();
      ctx.globalAlpha = 0.9;
      mural(w * 0.5, h * 0.8, m * 0.5, 1, 7);
      ctx.restore();
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.12, 0, w * 0.5, h * 0.12, m * 0.4);
      glow.addColorStop(0, `rgba(209,162,60,${0.25 + 0.15 * beat})`);
      glow.addColorStop(1, 'rgba(209,162,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      brush([[0, h * 0.86], [w, h * 0.86]], 4, '#efe6d6', 180);
      suv(ctx, w * 0.78, h * 0.86, m * 0.03, '#0b0908', { glass: GOLD, lights: 0.6 });
      walker(ctx, w * lerp(0.62, 0.64, u), h * 0.86, m * 0.026, '#0b0908');
    }
  },
};
