// Dreamcatcher — Vanilla. A slow, warm groove for drifting off: lazy, safe,
// half asleep, the good dreams kept and the rest let through.
// STYLE: dreamy pastel airbrush: soft sprayed gradients, no hard edges, a
// striped sunset disc whose bands slide down like blinds.
// STORY: camped on a hill, the ronin lies in the back of the SUV under a
// dreamcatcher hung from the tailgate, drifts into a pastel dream, and wakes
// beside the SUV in the morning.
//   0 the camp under a striped sun (title)      1 lying in the back, the dreamcatcher swaying
//   2 the ronin's eyes: out of the tailgate      3 the dream: floating among clouds and feathers
//   4 the dream road: walking a band of the sun  5 morning: sitting beside the SUV, steam rising
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PEACH = '#ffc9b0', LILAC = '#c9b6ff', MINT = '#bfe8d8', PINK = '#ffb3c8', SKY = '#9fc7ff', DUSK = '#7a4f33', DARK = '#3a2e44';

export default {
  kind: '2d',
  look: { fg: '#fff7f2', accent: '#ffb3c8', scrim: '#3a2e44' },
  style: { fps: 10, overlay: 'grain', grade: 'saturate(0.95)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Evening. Nowhere to be until tomorrow.' },
    { at: 0.32, until: 0.47, text: 'Lie still. Let the sky do the moving.' },
    { at: 0.48, until: 0.63, text: 'Some dreams get caught. The rest slip through.' },
    { at: 0.64, until: 0.81, text: 'Drift a while. The way back will be there.' },
    { at: 0.84, until: 0.97, text: 'Morning keeps the good ones.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    // airbrush: everything is a soft sprayed glow
    const spray = (x, y, r, color, a = 1) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, a));
      g.addColorStop(0.55, mix(color, color, 0, a * 0.45));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const sky = (top, mid, low) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(0.55, mid);
      g.addColorStop(1, low);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const cloud = (x, y, s, color, a = 0.8, seed = 0) => {
      for (let k = 0; k < 6; k++) spray(x + (rnd(k, seed) - 0.5) * s * 2.2, y + (rnd(k, seed + 1) - 0.5) * s * 0.5, s * (0.5 + rnd(k, seed + 2) * 0.6), color, a);
    };
    // the striped sun: bands slide down through the disc like blinds
    const sun = (x, y, r, slide) => {
      spray(x, y, r * 2.2, PINK, 0.5);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.clip();
      const g = ctx.createLinearGradient(0, y - r, 0, y + r);
      g.addColorStop(0, '#ffe2a8');
      g.addColorStop(1, '#ff8a5c');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let b = 0; b < 7; b++) {
        const by = y - r + (((b / 7 + slide) % 1) * r * 2.2), bh = r * 0.05 * (1 + b * 0.35);
        ctx.fillStyle = mix(PINK, LILAC, 0.4, 0.9);
        ctx.fillRect(x - r, by, r * 2, bh);
      }
      ctx.restore();
    };
    const hill = (color, base) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, base);
      ctx.bezierCurveTo(w * 0.3, base - h * 0.12, w * 0.6, base - h * 0.06, w, base + h * 0.02);
      ctx.lineTo(w, h);
      ctx.fill();
      spray(w * 0.45, base, w * 0.4, mix(color, '#ffffff', 0.3), 0.25);
    };
    // a dreamcatcher: hoop, web, beads and feathers, swaying from a string
    const catcher = (x, y, r, sway) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.strokeStyle = mix(DARK, LILAC, 0.25);
      ctx.lineWidth = Math.max(1, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.2);
      ctx.lineTo(0, -r);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = Math.max(0.7, r * 0.02);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU, b = ((k + 3) / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.quadraticCurveTo(0, 0, Math.cos(b) * r * 0.35, Math.sin(b) * r * 0.35);
        ctx.stroke();
      }
      for (let f = -1; f <= 1; f++) {
        const fx = f * r * 0.6, fy = r * (1 + (f === 0 ? 0.5 : 0.25));
        ctx.beginPath();
        ctx.moveTo(fx, r * 0.8);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(t * 1.3 + f) * 0.2);
        spray(0, r * 0.4, r * 0.45, [PINK, MINT, LILAC][f + 1], 0.9);
        ctx.fillStyle = mix([PINK, MINT, LILAC][f + 1], '#ffffff', 0.2);
        ctx.beginPath();
        ctx.ellipse(0, r * 0.4, r * 0.1, r * 0.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const feathers = (n, seed, a = 0.8) => {
      for (let k = 0; k < n; k++) {
        const fx = ((rnd(k, seed) * w + t * m * 0.02 * (0.5 + rnd(k, seed + 1))) % (w * 1.1)) - w * 0.05;
        const fy = ((rnd(k, seed + 2) * h + t * m * 0.03) % (h * 1.1)) - h * 0.05;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(t + k) * 0.6);
        ctx.fillStyle = mix([PINK, MINT, LILAC, PEACH][k % 4], '#ffffff', 0.3, a);
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.008, m * 0.03, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    };
    const slide = t * 0.04;
    const sway = Math.sin(bar * Math.PI * 0.5) * 0.12;

    if (shot === 0 || shot === 1) {
      sky(LILAC, PINK, PEACH);
      sun(w * 0.62, h * 0.42, m * 0.2, slide);
      cloud(w * 0.2, h * 0.25, m * 0.08, '#ffffff', 0.35, 3);
      hill(mix(DUSK, LILAC, 0.45), h * 0.74);
      const close = shot === 1, s = close ? m * 0.06 : m * 0.022;
      const sx = close ? w * 0.6 : w * 0.32, sy = close ? h * 0.86 : h * 0.72;
      suv(ctx, sx, sy, s, DARK, { glass: mix(PINK, DARK, 0.5), open: 1, dir: 1 });
      if (close) {
        // lying in the back, boots out over the tailgate, the catcher hanging from the gate
        ctx.save();
        ctx.translate(sx - s * 2.6, sy - s * 2.15);
        ctx.rotate(-Math.PI / 2 + 0.06 * Math.sin(t * 0.5));
        walker(ctx, 0, 0, s * 0.8, mix(DARK, '#000000', 0.3));
        ctx.restore();
        catcher(sx - s * 5.6, sy - s * 3.4, s * 0.55, sway);
      }
      spray(sx - s * 4, sy - s * 1.5, s * 3, PEACH, 0.15);
    }

    if (shot === 2) {
      // first person, lying in the back: the tailgate opening frames the sky, own boots at the bottom
      sky(LILAC, PINK, PEACH);
      sun(w * (0.5 + px * 0.02), h * (0.5 + py * 0.02) + u * h * 0.06, m * 0.24, slide);
      cloud(w * 0.25, h * 0.3, m * 0.1, '#ffffff', 0.35, 8);
      ctx.fillStyle = mix(DUSK, LILAC, 0.45);
      ctx.fillRect(0, h * 0.78, w, h * 0.3);
      ctx.fillStyle = DARK;
      const ix = w * 0.14, iy = h * 0.14, iw = w * 0.72, ih = h * 0.66, rr = m * 0.06;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.moveTo(ix + rr, iy);
      ctx.arcTo(ix, iy, ix, iy + rr, rr);
      ctx.arcTo(ix, iy + ih, ix + rr, iy + ih, rr);
      ctx.arcTo(ix + iw, iy + ih, ix + iw, iy + ih - rr, rr);
      ctx.arcTo(ix + iw, iy, ix + iw - rr, iy, rr);
      ctx.closePath();
      ctx.fill('evenodd');
      spray(w * 0.5, iy, w * 0.35, PEACH, 0.12);
      catcher(w * 0.5 + Math.sin(t * 0.7) * m * 0.01, iy + m * 0.12, m * 0.07, sway);
      for (const sx of [-1, 1]) {
        const bob = Math.sin(t * 0.8 + sx) * m * 0.004;
        ctx.fillStyle = '#20182a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + sx * m * 0.09, h * 0.98 + bob, m * 0.05, m * 0.1, sx * 0.15, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 3) {
      // the dream: pastel clouds, the ronin floating, feathers drifting up
      sky(SKY, LILAC, PINK);
      sun(w * 0.5, h * (0.3 + u * 0.1), m * 0.28, slide * 2);
      for (let k = 0; k < 7; k++) cloud(((rnd(k, 1) * w + t * m * 0.015 * (k % 3 + 1)) % (w * 1.3)) - w * 0.15, h * (0.45 + rnd(k, 2) * 0.5), m * (0.08 + rnd(k, 3) * 0.07), k % 2 ? '#ffffff' : MINT, 0.55, k * 10);
      ctx.save();
      ctx.translate(w * 0.42 + Math.sin(t * 0.4) * m * 0.03, h * 0.62 + Math.sin(t * 0.6) * m * 0.02);
      ctx.rotate(-0.3 + Math.sin(t * 0.3) * 0.15);
      spray(0, -m * 0.04, m * 0.12, '#ffffff', 0.35);
      walker(ctx, 0, 0, m * 0.035, DARK);
      ctx.restore();
      feathers(24, 40);
    }

    if (shot === 4) {
      // the dream road: one band of the sun laid down as a path; walking it, the SUV waiting at the end
      sky(LILAC, PEACH, PINK);
      for (let b = 0; b < 6; b++) {
        const by = h * (0.2 + b * 0.12) + ((t * m * 0.01) % (h * 0.12));
        ctx.fillStyle = mix(b % 2 ? PINK : PEACH, '#ffffff', 0.2, 0.55);
        ctx.fillRect(0, by, w, h * 0.04);
      }
      ctx.fillStyle = mix('#ff9a6c', PINK, 0.3);
      ctx.beginPath();
      ctx.moveTo(w * 0.47, h * 0.42);
      ctx.lineTo(w * 0.53, h * 0.42);
      ctx.lineTo(w * 0.85, h);
      ctx.lineTo(w * 0.15, h);
      ctx.fill();
      spray(w * 0.5, h * 0.42, m * 0.22, '#ffe2a8', 0.7);
      suv(ctx, w * 0.5, h * 0.44, m * 0.008, DARK, { glass: PINK });
      const walk = lerp(0.95, 0.62, u), sc = lerp(0.05, 0.025, u);
      walker(ctx, w * 0.5 + Math.sin(bar * Math.PI) * m * 0.004, h * walk, m * sc, DARK);
      feathers(10, 80, 0.6);
    }

    if (shot === 5) {
      // morning: mint and peach, the ronin sitting against the SUV, steam from a cup
      sky(SKY, MINT, PEACH);
      spray(w * 0.78, h * 0.62, m * 0.25, '#fff2c8', 0.8);
      cloud(w * 0.3, h * 0.22, m * 0.09, '#ffffff', 0.5, 50);
      hill(mix(DUSK, MINT, 0.5), h * 0.74);
      suv(ctx, w * 0.38, h * 0.76, m * 0.035, DARK, { glass: mix(SKY, DARK, 0.4), open: 1, dir: -1 });
      ctx.save();
      ctx.translate(w * 0.56, h * 0.765);
      ctx.scale(1, 0.72);
      walker(ctx, 0, 0, m * 0.032, DARK);
      ctx.restore();
      for (let k = 0; k < 4; k++) {
        const life = (t * 0.25 + k / 4) % 1;
        spray(w * 0.58 + Math.sin(life * 6 + k) * m * 0.01, h * 0.69 - life * m * 0.12, m * 0.02 * (1 + life), '#ffffff', 0.5 * (1 - life));
      }
      catcher(w * 0.38 + m * 0.16, h * 0.62, m * 0.025, sway * 0.5);
    }
  },
};
