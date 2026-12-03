// Drinkin' Problem — wry heartbreak in a honky-tonk: everybody blames the
// bottle, but the trouble is the empty spot on the dance floor.
// STYLE: a western letterpress poster. Wood type, two inks (black and rust)
// on cream stock, the rust pass landing a little off, ink worn thin in specks.
// STORY: the SUV pulls up to a desert bar at dusk. The ronin sits alone at the
// end of the counter, gets pulled into a two-step anyway, stays to last call,
// and ends on the tailgate under the stars, the bar sign switched off.
//   0 the poster: sunburst, road, a bar on the horizon (title)
//   1 the SUV pulls up, the sign buzzes    2 inside: the counter, the band, sequins
//   3 the two-step                         4 last call, an empty room
//   5 outside on the tailgate under the stars
import { rnd, walker, dancer, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];
const CREAM = '#efe4cc', INK = '#1b1512', RUST = '#b5482a', GOLD = '#c99a3a';
const WOOD = '"Familjen Grotesk", Impact, "Arial Black", sans-serif';

export default {
  kind: '2d',
  look: { fg: '#1b1512', accent: '#b5482a', scrim: '#efe4cc' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.05)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Everybody in town has a theory about you.' },
    { at: 0.32, until: 0.49, text: 'They point at the glass. It is not the glass.' },
    { at: 0.5, until: 0.65, text: 'It is the space beside you on the floor.' },
    { at: 0.66, until: 0.81, text: 'Last call comes around for everyone.' },
    { at: 0.84, until: 0.97, text: 'Out here the stars keep the tab, and they never ask.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    // the rust pass never quite lines up with the black one
    const ox = m * (0.004 + 0.002 * rnd(k, 1)), oy = m * 0.002 * (rnd(k, 2) - 0.5);
    const two = (fn) => {
      ctx.save();
      ctx.translate(ox, oy);
      fn(RUST);
      ctx.restore();
      fn(INK);
    };
    const wood = (text, x, y, size, color, { align = 'center', squash = 0.72 } = {}) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(squash, 1);
      ctx.font = `900 ${size}px ${WOOD}`;
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    const rays = (cx, cy, n, r, color, spin = 0) => {
      ctx.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const a = spin + (i / n) * TAU;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a - 0.06) * r, cy + Math.sin(a - 0.06) * r);
        ctx.lineTo(cx + Math.cos(a + 0.06) * r, cy + Math.sin(a + 0.06) * r);
        ctx.fill();
      }
    };

    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);
    const ground = h * 0.76;

    if (shot === 0 || shot === 1) {
      // a sunburst over the desert; the bar on the horizon with its sign
      const sx = w * 0.5, sy = ground;
      rays(sx, sy, 28, Math.hypot(w, h), shot ? RUST : GOLD, t * 0.02);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(sx, sy, m * 0.16, 0, TAU);
      ctx.fill();
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, ground, w, h - ground);
        // the bar: a low box with a tall sign
        const bx = shot ? w * 0.62 : w * 0.66, bw = shot ? m * 0.5 : m * 0.22, bh = bw * 0.36;
        ctx.fillRect(bx, ground - bh, bw, bh);
        ctx.fillRect(bx + bw * 0.12, ground - bh * 2.4, bw * 0.04, bh * 1.4);
      });
      const bx = shot ? w * 0.62 : w * 0.66, bw = shot ? m * 0.5 : m * 0.22, bh = bw * 0.36;
      // the sign buzzes: some frames it drops out
      const lit = shot === 0 || rnd(k, 7) > 0.18;
      ctx.fillStyle = lit ? RUST : INK;
      ctx.fillRect(bx + bw * 0.02, ground - bh * 2.9, bw * 0.5, bh * 0.6);
      wood('OPEN', bx + bw * 0.27, ground - bh * 2.42, bh * 0.5, lit ? CREAM : '#5c4a3a');
      // two cacti and the road
      two((c) => {
        ctx.fillStyle = c;
        for (const [x, s] of [[0.12, 1], [0.3, 0.6]]) {
          const cx = w * x, hh = m * 0.2 * s;
          ctx.fillRect(cx - m * 0.012 * s, ground - hh, m * 0.024 * s, hh);
          ctx.fillRect(cx - m * 0.045 * s, ground - hh * 0.65, m * 0.012 * s, hh * 0.35);
          ctx.fillRect(cx + m * 0.033 * s, ground - hh * 0.8, m * 0.012 * s, hh * 0.4);
        }
      });
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 9; i++) ctx.fillRect(((i * w) / 8 + (shot ? -u * w * 0.2 : 0)) % (w * 1.1), ground + (h - ground) * 0.5, w * 0.05, m * 0.01);
      if (shot === 0) wood('HONKY TONK', w * 0.5, h * 0.2, m * 0.13, INK);
      if (shot === 1) {
        // the SUV rolls in from the left and stops; dust kicks up
        const x = lerp(-m * 0.3, w * 0.38, smooth(0, 0.55, u));
        suv(ctx, x, ground + m * 0.02, m * 0.04, INK, { glass: GOLD, lights: 1 - smooth(0.6, 0.8, u), spin: u * 40 * (1 - smooth(0.4, 0.55, u)) });
        for (let i = 0; i < 12; i++) {
          const a = smooth(0.3, 0.9, u) * (1 - smooth(0.85, 1, u));
          ctx.fillStyle = `rgba(181,72,42,${0.5 * a})`;
          ctx.beginPath();
          ctx.arc(x - m * 0.2 - rnd(i, 3) * m * 0.2, ground - rnd(i, 4) * m * 0.06, m * (0.01 + rnd(i, 5) * 0.03), 0, TAU);
          ctx.fill();
        }
      }
    }

    if (shot === 2 || shot === 3 || shot === 4) {
      // the room: a back bar of bottles, a counter, a little stage
      const empty = shot === 4;
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, h * 0.18, w, m * 0.012);
        ctx.fillRect(0, h * 0.4, w, m * 0.012);
        for (let i = 0; i < 26; i++) {
          const x = w * (0.03 + i * 0.037), bh = m * (0.07 + 0.05 * rnd(i, 9));
          ctx.fillRect(x, h * 0.4 - bh, m * 0.022, bh);
          ctx.fillRect(x + m * 0.006, h * 0.4 - bh - m * 0.03, m * 0.01, m * 0.03);
        }
        ctx.fillRect(0, ground, w, h - ground);
      });
      if (shot === 2) {
        // through the ronin's own eyes: the band across the room, sequins catching the light on the beat
        for (let b = 0; b < 3; b++) {
          const x = w * (0.62 + b * 0.1);
          walker(ctx, x, ground, m * 0.05, INK);
          for (let s = 0; s < 14; s++) {
            const on = rnd(s + b * 20, Math.floor(bar)) < 0.25 + 0.5 * beat;
            if (!on) continue;
            ctx.fillStyle = s % 2 ? CREAM : GOLD;
            ctx.fillRect(x + (rnd(s, b + 4) - 0.5) * m * 0.05, ground - m * (0.02 + rnd(s, b + 8) * 0.12), m * 0.008, m * 0.008);
          }
        }
        // close in front: the counter edge, two hands around one glass, turning it slowly
        two((c) => {
          ctx.fillStyle = c;
          ctx.fillRect(0, h * 0.66, w, h * 0.34);
        });
        ctx.fillStyle = CREAM;
        ctx.fillRect(0, h * 0.66, w, m * 0.008);
        const gx = w * 0.46 + Math.sin(t * 0.7) * m * 0.01;
        ctx.fillStyle = GOLD;
        ctx.fillRect(gx - m * 0.05, h * 0.47, m * 0.1, h * 0.19);
        ctx.fillStyle = CREAM;
        ctx.fillRect(gx - m * 0.05, h * 0.47, m * 0.1, m * 0.025);
        two((c) => {
          ctx.fillStyle = c;
          for (const d of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(gx + d * m * 0.045, h * 0.52);
            ctx.lineTo(gx + d * m * 0.1, h * 0.56);
            ctx.lineTo(gx + d * m * 0.4, h * 0.82);
            ctx.lineTo(gx + d * m * 0.22, h * 0.82);
            ctx.lineTo(gx + d * m * 0.04, h * 0.63);
            ctx.fill();
          }
        });
      }
      if (shot === 3) {
        // the two-step: couples rocking on the beat, the ronin pulled into the middle
        rays(w * 0.5, h * 0.3, 18, m * 0.5, GOLD, bar * 0.2);
        for (let i = 0; i < 6; i++) {
          const x = w * (0.1 + i * 0.16), lean = Math.sin(bar * Math.PI + i) * 0.12;
          if (i === 3) continue;
          ctx.save();
          ctx.translate(x, ground);
          ctx.rotate(lean);
          walker(ctx, -m * 0.02, 0, m * 0.05, INK);
          walker(ctx, m * 0.03, 0, m * 0.048, RUST);
          ctx.restore();
        }
        dancer(ctx, w * 0.5, ground, m * 0.07, INK, bar / 2);
      }
      if (empty) {
        // stools up on the counter, a clock, a hand-set card on the wall
        two((c) => {
          ctx.fillStyle = c;
          ctx.fillRect(w * 0.05, h * 0.62, w * 0.9, m * 0.03);
          for (let i = 0; i < 8; i++) ctx.fillRect(w * (0.1 + i * 0.1), h * 0.62 - m * 0.06, m * 0.012, m * 0.06);
        });
        ctx.fillStyle = RUST;
        ctx.fillRect(w * 0.34, h * 0.45, w * 0.32, h * 0.11);
        wood('LAST CALL', w * 0.5, h * 0.54, m * 0.08, CREAM);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.arc(w * 0.85, h * 0.27, m * 0.05, 0, TAU);
        ctx.moveTo(w * 0.85, h * 0.27);
        ctx.lineTo(w * 0.85, h * 0.235);
        ctx.moveTo(w * 0.85, h * 0.27);
        ctx.lineTo(w * 0.85 + m * 0.03 * Math.cos(-0.4 + u), h * 0.27 + m * 0.03 * Math.sin(-0.4 + u));
        ctx.stroke();
        // the ronin at the open door, the dark beyond
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.08, h * 0.44, m * 0.16, ground - h * 0.44);
        walker(ctx, w * 0.08 + m * 0.2, ground, m * 0.07, INK);
      }
    }

    if (shot === 5) {
      // under the stars: the sign off, the tailgate up, the ronin sitting on it
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const tw = rnd(i, Math.floor(t * 2)) < 0.15 ? 0.4 : 1;
        ctx.fillStyle = i % 5 ? CREAM : GOLD;
        ctx.globalAlpha = tw;
        const x = rnd(i, 21) * w, y = rnd(i, 22) * ground * 0.85, s = m * (0.003 + 0.006 * rnd(i, 23));
        ctx.fillRect(x - s, y, s * 2, s * 0.4);
        ctx.fillRect(x - s * 0.2, y - s * 0.8, s * 0.4, s * 2);
      }
      ctx.globalAlpha = 1;
      rays(w * 0.82, h * 0.2, 16, m * 0.08, GOLD, t * 0.1);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(w * 0.82, h * 0.2, m * 0.045, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#2a211b';
      ctx.fillRect(0, ground, w, h - ground);
      ctx.fillRect(w * 0.04, ground - m * 0.09, m * 0.24, m * 0.09);
      ctx.fillRect(w * 0.04 + m * 0.03, ground - m * 0.22, m * 0.012, m * 0.13);
      wood('OPEN', w * 0.04 + m * 0.1, ground - m * 0.17, m * 0.05, '#4a3b30');
      const cx = w * 0.56, scale = lerp(0.06, 0.055, u);
      suv(ctx, cx, ground + m * 0.01, m * scale, CREAM, { dir: -1, glass: INK, open: 1 });
      // sitting: a small figure perched at the open tailgate, swinging a boot
      walker(ctx, cx + m * scale * 4.9, ground - m * scale * 1.3 + Math.sin(bar * Math.PI) * m * 0.002, m * 0.035, RUST);
      wood('GOODNIGHT', w * 0.3, h * 0.95, m * 0.06, '#5c4a3a', { align: 'left' });
    }

    // worn wood type: specks where the ink did not take
    ctx.fillStyle = CREAM;
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.5;
      ctx.fillRect(rnd(i, 31 + (k % 3)) * w, rnd(i, 32) * h, m * 0.003, m * 0.003);
    }
    ctx.globalAlpha = 1;
  },
};
