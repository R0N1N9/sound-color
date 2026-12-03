// Biking (Solo) — life goes in circles; ride anyway.
// STYLE: a three-colour screenprint poster. Flat shapes, each colour pulled
// separately and slightly out of register.
// STORY: a wheel starts turning, a rider leaves town, grinds up a long hill,
// lets go down the far side, and stops at night under a sky that turns like the wheel.
//   0 the wheel (title)       1 leaving the town of blocks
//   2 the hill, rider tiny    3 the crest and the coast down
//   4 night, bike laid down   5 the stars wheel overhead
import { rnd, clamp, walker, TAU, smooth, lerp, cut } from '../kit.js';

const CREAM = '#f1e6c8', ORANGE = '#e8552d', TEAL = '#1d5c63', DARK = '#1b1b22', GOLD = '#f0b441';
const MARKS = [0, 0.16, 0.33, 0.5, 0.67, 0.84];

export default {
  kind: '2d',
  look: { fg: '#1b1b22', accent: '#e8552d', scrim: '#f1e6c8' },
  style: { fps: 12, overlay: 'halftone', type: 'sans' },
  acts: [
    { at: 0.17, until: 0.32, text: 'You leave the same way every time. You pedal.' },
    { at: 0.34, until: 0.49, text: 'The hill does not care who you are.' },
    { at: 0.51, until: 0.66, text: 'Then the top, and everything lets go at once.' },
    { at: 0.68, until: 0.83, text: 'Stop. Lay it down. Look up.' },
    { at: 0.86, until: 0.97, text: 'That turns too. Round and round, and somehow further on.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const { i: shot, u } = cut(p, MARKS);
    const off = m * 0.008; // how far each screen misses the last
    // one pull of one colour; the screen lands a little off each time
    const pull = (col, dx, dy, fn) => {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(dx * off + (rnd(dx + 3, k >> 3) - 0.5) * 1.5, dy * off);
      ctx.fillStyle = ctx.strokeStyle = col;
      fn();
      ctx.restore();
    };
    const poly = (pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
    };
    const disc = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const wheel = (cx, cy, R, turn, spokes = 16, fat = 1) => {
      ctx.lineWidth = Math.max(1.5, R * 0.1) * fat;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      if (R < 10) return;
      ctx.lineWidth = Math.max(1, R * 0.018);
      ctx.beginPath();
      for (let s = 0; s < spokes; s++) {
        const a = turn + (s / spokes) * TAU;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      ctx.stroke();
      disc(cx, cy, R * 0.09);
    };
    // bike and rider; (x, y) is where the rear wheel touches the ground
    const bike = (x, y, R, turn, tilt = 0, fat = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      const B = R * 2.6, cy = -R;
      ctx.lineCap = 'round';
      wheel(0, cy, R, turn, 16, fat);
      wheel(B, cy, R, turn + 1, 16, fat);
      ctx.lineWidth = Math.max(1.5, R * 0.1) * fat;
      ctx.beginPath();
      ctx.moveTo(0, cy); ctx.lineTo(B * 0.42, cy); ctx.lineTo(B * 0.3, cy - R * 1.25); ctx.lineTo(0, cy);
      ctx.moveTo(B * 0.3, cy - R * 1.25); ctx.lineTo(B * 0.82, cy - R * 1.2); ctx.lineTo(B * 0.42, cy);
      ctx.moveTo(B * 0.8, cy - R * 1.45); ctx.lineTo(B, cy);
      ctx.stroke();
      walker(ctx, B * 0.34, cy - R * 1.2 - beat * R * 0.05 + (fat - 1) * R * 0.12, R * 0.62 * (1 + (fat - 1) * 0.07), ctx.fillStyle);
      ctx.restore();
    };
    const turn = (bar / 4) * TAU;

    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      // the wheel, filling the poster, starting to move
      const R = m * 0.42, cx = w * 0.62, cy = h * 0.52, sp = turn * smooth(0, 0.6, u);
      pull(ORANGE, 1, 1, () => disc(cx, cy, R * 1.12));
      pull(TEAL, -1, 0, () => wheel(cx, cy, R, sp, 28));
      pull(DARK, 0, 0, () => { wheel(cx, cy, R, sp + 0.05, 28); ctx.fillRect(0, cy + R, w, h); });
    }

    if (shot === 1) {
      // a town made of blocks slides away behind the rider
      const ground = h * 0.74, scroll = u * w * 0.9;
      pull(GOLD, 1, -1, () => disc(w * 0.78, h * 0.3, m * 0.13));
      pull(TEAL, -1, 0, () => {
        for (let n = 0; n < 14; n++) {
          const x = n * w * 0.13 - scroll * 0.6, bh = h * (0.16 + 0.3 * rnd(n, 1));
          ctx.fillRect(x, ground - bh, w * 0.1, bh);
        }
      });
      pull(ORANGE, 1, 1, () => {
        for (let n = 0; n < 12; n++) {
          const x = n * w * 0.19 - scroll, bh = h * (0.1 + 0.22 * rnd(n, 2));
          ctx.fillRect(x, ground - bh, w * 0.13, bh);
          poly([[x, ground - bh], [x + w * 0.065, ground - bh - h * 0.06], [x + w * 0.13, ground - bh]]);
        }
      });
      pull(DARK, 0, 0, () => {
        ctx.fillRect(0, ground, w, h);
        for (let n = 0; n < 12; n++) {
          const x = n * w * 0.19 - scroll;
          for (let q = 0; q < 2; q++) ctx.fillRect(x + w * (0.025 + q * 0.055), ground - h * 0.07, w * 0.025, h * 0.035);
        }
      });
      // the rider is knocked out of the colours behind, then printed in black
      ctx.fillStyle = ctx.strokeStyle = CREAM;
      bike(w * (0.3 + 0.2 * u), ground, m * 0.06, turn, 0, 3.2);
      ctx.fillStyle = ctx.strokeStyle = DARK;
      bike(w * (0.3 + 0.2 * u), ground, m * 0.06, turn);
      pull(CREAM, 0, 0, () => { ctx.globalCompositeOperation = 'source-over'; for (let n = 0; n < 9; n++) ctx.fillRect(((n / 9 - u * 2) % 1 + 1) % 1 * w * 1.2 - w * 0.1, ground + (h - ground) * 0.45, w * 0.06, 4); });
    }

    if (shot === 2) {
      // one long slope across the whole sheet, a huge sun, the rider a speck on it
      const x0 = -w * 0.1, y0 = h * 0.98, x1 = w * 1.1, y1 = h * 0.3, a = Math.atan2(y1 - y0, x1 - x0);
      const q = lerp(0.2, 0.72, u), rx = lerp(x0, x1, q), ry = lerp(y0, y1, q);
      pull(ORANGE, 1, 1, () => disc(w * 0.3, h * 0.36, m * 0.3));
      pull(GOLD, -1, 1, () => { for (let n = 0; n < 5; n++) ctx.fillRect(0, h * (0.2 + n * 0.09), w, h * 0.012); });
      pull(TEAL, -1, 0, () => poly([[x0, y0 - h * 0.05], [x1, y1 - h * 0.04], [x1, h], [x0, h]]));
      pull(DARK, 0, 0, () => {
        poly([[x0, y0], [x1, y1], [x1, h], [x0, h]]);
        bike(rx, ry, m * 0.022, turn * 0.4, a);
        // sweat and effort: short ticks behind the rider
        ctx.lineWidth = 2;
        for (let n = 0; n < 3; n++) if ((k + n) % 4 < 2) ctx.fillRect(rx - m * (0.03 + n * 0.02), ry - m * (0.07 + n * 0.012), m * 0.012, 2);
      });
    }

    if (shot === 3) {
      // over the top: the slope tips the other way and the world goes to streaks
      const crest = smooth(0, 0.22, u), a = lerp(-0.25, 0.3, crest);
      const R = m * 0.085, x = w * lerp(0.2, 0.44, u), y = h * lerp(0.5, 0.62, crest);
      const streak = (n, s) => {
        const len = w * (0.1 + 0.5 * rnd(n, s)) * crest, yy = rnd(n, s + 1) * h * 0.9;
        const xx = (((rnd(n, s + 2) - t * (0.6 + rnd(n, s + 3))) % 1) + 1) % 1 * (w + len) - len;
        ctx.save();
        ctx.translate(xx, yy + (xx - w / 2) * Math.tan(a));
        ctx.rotate(a);
        ctx.fillRect(0, 0, len, m * (0.006 + 0.02 * rnd(n, s + 4)));
        ctx.restore();
      };
      pull(GOLD, 1, 1, () => { for (let n = 0; n < 16; n++) streak(n, 10); });
      pull(ORANGE, -1, 1, () => { for (let n = 0; n < 16; n++) streak(n, 30); });
      pull(TEAL, -1, 0, () => { for (let n = 0; n < 12; n++) streak(n, 50); });
      pull(DARK, 0, 0, () => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.fillRect(-w, 0, w * 3, h * 2);
        ctx.restore();
        bike(x, y, R, t * 14, a);
      });
    }

    if (shot === 4 || shot === 5) {
      // night. the bike on its side, the rider standing; overhead the stars draw circles
      const up = shot === 5 ? smooth(0, 0.8, u) : 0;       // the frame tilts up to the sky
      const ground = h * lerp(0.76, 1.02, up), ox = w * 0.56, oy = h * lerp(0.2, 0.48, up);
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sweep = shot === 4 ? 0.04 + 0.5 * u : 0.54 + 1.4 * u;
      for (let n = 0; n < 110; n++) {
        const r = m * (0.04 + rnd(n, 1) * 1.1), a0 = rnd(n, 2) * TAU + t * 0.04;
        ctx.strokeStyle = [CREAM, GOLD, ORANGE, '#4fa3ab'][n % 4];
        ctx.lineWidth = m * (0.002 + 0.004 * rnd(n, 6));
        for (const d of [0, off * 0.5]) {
          ctx.beginPath();
          ctx.arc(ox + d, oy, r, a0, a0 + sweep * (0.5 + 0.5 * rnd(n, 3)));
          ctx.stroke();
        }
      }
      // in the last shot the sky grows spokes and a rim: the same wheel
      if (shot === 5) {
        ctx.globalAlpha = smooth(0.45, 0.95, u);
        ctx.strokeStyle = CREAM;
        ctx.fillStyle = CREAM;
        wheel(ox, oy, m * 0.44, t * 0.04, 28);
      }
      ctx.restore();
      ctx.fillStyle = ctx.strokeStyle = TEAL;
      poly([[0, ground - h * 0.05], [w * 0.3, ground - h * 0.1], [w * 0.7, ground - h * 0.04], [w, ground - h * 0.09], [w, h * 1.1], [0, h * 1.1]]);
      ctx.fillStyle = '#0c0c10';
      ctx.fillRect(0, ground, w, h);
      ctx.fillStyle = ctx.strokeStyle = CREAM;
      // bike laid flat: seen as two ellipses and a bar
      const bx = w * 0.3, R = m * 0.06;
      ctx.lineWidth = R * 0.1;
      for (const d of [0, R * 2.6]) { ctx.beginPath(); ctx.ellipse(bx + d, ground - R * 0.2, R, R * 0.22, 0, 0, TAU); ctx.stroke(); }
      ctx.fillRect(bx, ground - R * 0.3, R * 2.6, R * 0.1);
      walker(ctx, w * 0.56, ground, m * 0.055, CREAM);
    }

    // printer's colour bar and edition mark along the bottom edge
    [ORANGE, TEAL, GOLD, DARK].forEach((c, n) => { ctx.fillStyle = c; ctx.fillRect(w * 0.04 + n * m * 0.03, h * 0.135, m * 0.022, m * 0.022); });
  },
};
