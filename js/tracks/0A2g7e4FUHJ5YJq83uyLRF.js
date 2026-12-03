// Hookah & Sheridan's (Bachata Version) — late-night romance, a memory that
// starts to sway, then a real dance in a dark room.
// STYLE: candlelit chiaroscuro. One flame; everything else falls off into
// black, forms modelled by a single warm light, like an old oil painting.
// STORY: alone at a table with one candle and a torn photograph. In the
// ronin's own hands the photo sways to the step. Someone steps out of the dark,
// and the two of them dance until the candle gives out.
//   0 a candle in the dark (title)          1 seated at the table, the photo beside the flame
//   2 own hands: the photo sways, one-two-three-tap   3 someone steps into the light; the first steps
//   4 looking down: two pairs of feet on the boards   5 wide, the candle low, still swaying
import { rnd, mix, walker, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const WARM = '#f2b35e', DEEP = '#0b0705';
// the bachata box: three steps and a tap, then back the other way
const STEP = [0, 1, 2, 2, 2, 1, 0, 0];
const stepX = (bar) => {
  const b = Math.floor(bar) % 8, f = bar - Math.floor(bar), nb = (b + 1) % 8;
  const tap = b % 4 === 3;
  return { x: tap ? STEP[b] : lerp(STEP[b], STEP[nb], smooth(0, 0.5, f)), lift: tap ? Math.sin(f * Math.PI) : 0 };
};

export default {
  kind: '2d',
  look: { fg: '#ffe9c8', accent: '#f2b35e', scrim: '#080503' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.1)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Late. One candle and an old picture.' },
    { at: 0.32, until: 0.47, text: 'The tape lets go, and the memory starts to sway.' },
    { at: 0.48, until: 0.63, text: 'Then someone steps into the light.' },
    { at: 0.64, until: 0.81, text: 'One, two, three, and the pause where you find each other.' },
    { at: 0.84, until: 0.97, text: 'Keep dancing until the candle gives up.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const flick = 0.92 + 0.05 * Math.sin(t * 13) + 0.03 * Math.sin(t * 31 + 1);
    ctx.fillStyle = DEEP;
    ctx.fillRect(0, 0, w, h);

    const flame = (x, y, s) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 6);
      g.addColorStop(0, 'rgba(255,200,120,0.55)');
      g.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - s * 6, y - s * 6, s * 12, s * 12);
      ctx.fillStyle = '#fff1cf';
      ctx.beginPath();
      const sway = Math.sin(t * 7) * s * 0.15;
      ctx.moveTo(x - s * 0.35, y);
      ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.9, x + sway, y - s * 1.7 * flick);
      ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.9, x + s * 0.35, y);
      ctx.arc(x, y, s * 0.35, 0, Math.PI);
      ctx.fill();
    };
    const candle = (x, y, s, burnt = 0) => {
      const ht = s * (3.2 - burnt * 2.2);
      ctx.fillStyle = mix('#efe0c0', DEEP, 0.15);
      ctx.fillRect(x - s * 0.5, y - ht, s, ht);
      ctx.fillStyle = mix('#efe0c0', DEEP, 0.55);
      ctx.fillRect(x - s * 0.5, y - ht, s * 0.25, ht);
      flame(x, y - ht - s * 0.1, s * 0.55);
      return y - ht - s * 0.6;
    };
    // the light falls off into black from the flame
    const dark = (x, y, r) => {
      const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r * flick);
      g.addColorStop(0, 'rgba(8,5,3,0)');
      g.addColorStop(1, 'rgba(8,5,3,0.93)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    // a figure modelled by the flame: lit edge on the candle side, the rest in shadow
    const lit = (x, y, s, fromX, pose) => {
      const off = Math.sign(fromX - x) * s * 0.18;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pose || 0);
      walker(ctx, off, 0, s, mix(WARM, DEEP, 0.1));
      walker(ctx, 0, 0, s, '#140b06');
      ctx.restore();
    };
    const smoke = (x, y, s) => {
      ctx.strokeStyle = 'rgba(220,200,180,0.12)';
      ctx.lineWidth = s * 0.08;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let n = 0; n < 20; n++) {
          const yy = y - n * s * 0.6, xx = x + Math.sin(n * 0.5 + t * 1.3 + k * 2) * s * (0.2 + n * 0.08);
          n ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
        }
        ctx.stroke();
      }
    };
    const photo = (x, y, s, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#e8dcc6';
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.75);
      ctx.lineTo(s, -s * 0.75);
      ctx.lineTo(s, s * 0.75);
      // the torn edge
      for (let n = 0; n <= 12; n++) ctx.lineTo(s - (n / 12) * s * 2, s * 0.75 - rnd(n, 4) * s * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7a5a40';
      ctx.fillRect(-s * 0.86, -s * 0.62, s * 1.72, s * 0.7);
      ctx.fillStyle = '#c99a62';
      ctx.fillRect(-s * 0.86, s * 0.08, s * 1.72, s * 0.45);
      walker(ctx, -s * 0.2, s * 0.32, s * 0.12, '#2a1a10');
      walker(ctx, s * 0.15, s * 0.32, s * 0.12, '#3a2216');
      // tape at the corners, one lifting
      ctx.fillStyle = 'rgba(240,230,200,0.6)';
      ctx.save();
      ctx.translate(-s, -s * 0.75);
      ctx.rotate(-0.7);
      ctx.fillRect(-s * 0.25, -s * 0.07, s * 0.5, s * 0.14);
      ctx.restore();
      ctx.save();
      ctx.translate(s, -s * 0.75);
      ctx.rotate(0.7 - smooth(0.1, 0.4, u) * 0.6 * (shot === 2 ? 1 : 0));
      ctx.fillRect(-s * 0.25, -s * 0.07, s * 0.5, s * 0.14);
      ctx.restore();
      ctx.restore();
    };

    if (shot === 0) {
      const tip = candle(w * 0.5, h * 0.75, m * 0.05);
      smoke(w * 0.5, tip - m * 0.02, m * 0.05);
      dark(w * 0.5, tip, m * lerp(0.2, 0.45, smooth(0, 1, u)));
    }

    if (shot === 1) {
      // the table in the dark: the ronin seated, the candle, the photo by the flame
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(w * 0.2, h * 0.68, w * 0.62, h * 0.04);
      ctx.fillRect(w * 0.24, h * 0.72, w * 0.02, h * 0.3);
      ctx.fillRect(w * 0.76, h * 0.72, w * 0.02, h * 0.3);
      const tip = candle(w * 0.6, h * 0.68, m * 0.03);
      photo(w * 0.47, h * 0.665, m * 0.045, 0.1);
      lit(w * 0.34, h * 0.86, m * 0.09, w * 0.6, 0.06);
      smoke(w * 0.6, tip, m * 0.03);
      dark(w * 0.55, tip, m * 0.75);
    }

    if (shot === 2) {
      // through the ronin's eyes: both hands hold the photo near the flame; it sways to the step
      const s = stepX(bar);
      const tip = candle(w * 0.84, h * 1.02, m * 0.06);
      photo(w * 0.5 + (s.x - 1) * m * 0.05, h * 0.5 - s.lift * m * 0.02, m * 0.28, (s.x - 1) * 0.07 + Math.sin(t) * 0.02);
      // hands at the bottom corners of the picture
      for (const sd of [-1, 1]) {
        const hx = w * 0.5 + (s.x - 1) * m * 0.05 + sd * m * 0.29, hy = h * 0.66;
        ctx.fillStyle = mix('#b07a50', DEEP, 0.2);
        ctx.beginPath();
        ctx.ellipse(hx, hy + m * 0.12, m * 0.07, m * 0.16, sd * 0.2, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(hx - sd * m * 0.04, hy - m * 0.02, m * 0.022, m * 0.05, sd * -0.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#140b06'; // the cloak's sleeve
        ctx.fillRect(hx - m * 0.09, hy + m * 0.22, m * 0.18, h);
      }
      dark(w * 0.8, tip, m * 1.1);
    }

    if (shot === 3) {
      // a second figure comes out of the black; they meet and begin the step
      const tip = candle(w * 0.5, h * 0.88, m * 0.025);
      const come = smooth(0, 0.45, u), s = stepX(bar), sx = (s.x - 1) * m * 0.035 * smooth(0.4, 0.6, u);
      lit(w * 0.4 + sx, h * 0.84 - s.lift * m * 0.01, m * 0.085, w * 0.5);
      lit(lerp(w * 0.9, w * 0.58, come) + sx, h * 0.84, m * 0.085, w * 0.5);
      dark(w * 0.5, tip, m * lerp(0.75, 0.95, come));
    }

    if (shot === 4) {
      // looking down: floorboards, the ronin's own feet below, theirs facing, the box step
      ctx.lineWidth = 2;
      ctx.fillStyle = '#3a2416';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#6a4630';
      for (let n = -8; n <= 8; n++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + n * w * 0.04, 0);
        ctx.lineTo(w * 0.5 + n * w * 0.12, h);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const s = stepX(bar), dx = (s.x - 1) * m * 0.12;
      const shoe = (x, y, sc, up, col) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(x, y - up * m * 0.03, m * 0.045 * sc, m * 0.09 * sc, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,190,110,0.35)'; // the candle catching the toe
        ctx.beginPath();
        ctx.ellipse(x + m * 0.012 * sc, y - up * m * 0.03 - m * 0.05 * sc, m * 0.015 * sc, m * 0.03 * sc, 0, 0, TAU);
        ctx.fill();
      };
      // theirs, far side, mirroring the step
      shoe(w * 0.45 - dx * 0.7, h * 0.24, 0.7, 0, '#8a3a2e');
      shoe(w * 0.55 - dx * 0.7, h * 0.24, 0.7, s.lift, '#8a3a2e');
      // the ronin's own, near, cloak hem cutting across the top of the view
      shoe(w * 0.42 + dx, h * 0.66, 1.2, 0, '#4a2a1a');
      shoe(w * 0.58 + dx, h * 0.66, 1.2, s.lift, '#4a2a1a');
      // the edges of the ronin's own cloak, swinging in at the sides of the view
      ctx.fillStyle = '#0c0704';
      const sw = Math.sin(bar * Math.PI) * m * 0.02;
      for (const sd of [-1, 1]) {
        const ex = sd < 0 ? 0 : w;
        ctx.beginPath();
        ctx.moveTo(ex, h * 0.35);
        ctx.quadraticCurveTo(ex - sd * w * 0.16 + sw, h * 0.7, ex - sd * w * 0.24 + sw, h);
        ctx.lineTo(ex, h);
        ctx.fill();
      }
      dark(w * 0.6, h * 0.55, m * 1.3);
    }

    if (shot === 5) {
      // wide: the candle burnt low, two silhouettes still swaying, the light shrinking
      const burnt = smooth(0, 1, u);
      const tip = candle(w * 0.25, h * 0.86, m * 0.025, 0.4 + burnt * 0.5);
      const s = stepX(bar), sx = (s.x - 1) * m * 0.03;
      lit(w * 0.52 + sx, h * 0.86, m * 0.075, w * 0.25, Math.sin(bar * Math.PI / 2) * 0.05);
      lit(w * 0.6 + sx, h * 0.86, m * 0.075, w * 0.25, -Math.sin(bar * Math.PI / 2) * 0.05);
      dark(w * 0.36, tip, m * lerp(1.05, 0.5, burnt));
    }
  },
};
