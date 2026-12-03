// SWEET — brash, sunny, bouncing confidence; a crew that knows it looks good.
// STYLE: spray paint on a white wall: soft over-sprayed edges, drips that run
// down as the paint sits, colours popping one per verse. Drawn on twelves.
// STORY: the ronin pulls up to a blank wall, paints the SUV on it, fills the
// wall with colour, then dances in front of what they made, ending on the hood
// of the real thing.
//   0 a blank wall, one tag (title)           1 POV: own hand, the can, the SUV outline appearing
//   2 the wall bursts into colour             3 dancing in front of the mural
//   4 POV: looking down at own feet on the hood, mural behind   5 wide: dancing on the hood
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAINT = ['#2e7dd7', '#ff7a1a', '#ff4fa0', '#ffd23a', '#2bc4a8', '#8a4fff'];

export default {
  kind: '2d',
  look: { fg: '#ffffff', accent: '#ffd23a', scrim: '#1d2a30' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.2) contrast(1.05)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Blank wall. Full can. No permission needed.' },
    { at: 0.32, until: 0.47, text: 'Every verse, another colour.' },
    { at: 0.48, until: 0.63, text: 'You made this. Now move in front of it.' },
    { at: 0.64, until: 0.81, text: 'Look down. Still here. Still moving.' },
    { at: 0.84, until: 0.97, text: 'Sun out, windows down, nothing to prove.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const k = Math.floor(t * 12);

    const wall = (y0 = 0) => {
      ctx.fillStyle = '#f2f1ec';
      ctx.fillRect(0, y0, w, h);
      // block joints and grime
      ctx.strokeStyle = 'rgb(0 0 0 / 0.06)';
      ctx.lineWidth = 1;
      const bh = m * 0.07;
      for (let r = 0; r * bh < h; r++) {
        ctx.beginPath();
        ctx.moveTo(0, y0 + r * bh);
        ctx.lineTo(w, y0 + r * bh);
        ctx.stroke();
        for (let c = (r % 2) * 0.5; c * bh * 2 < w; c++) {
          ctx.beginPath();
          ctx.moveTo(c * bh * 2, y0 + r * bh);
          ctx.lineTo(c * bh * 2, y0 + (r + 1) * bh);
          ctx.stroke();
        }
      }
    };
    // sprayed blob: a soft core, an overspray halo of dots, and drips that grow
    const spray = (x, y, r, color, amt, seed, drip = 1) => {
      if (amt <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, 0.95 * amt));
      g.addColorStop(0.75, mix(color, color, 0, 0.85 * amt));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(color, color, 0, 0.6 * amt);
      for (let n = 0; n < 40; n++) {
        const a = rnd(n, seed) * TAU, d = r * (0.9 + rnd(n, seed + 1) * 0.5);
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5, 1.5);
      }
      ctx.strokeStyle = mix(color, color, 0, 0.85 * amt);
      ctx.lineCap = 'round';
      for (let n = 0; n < 4; n++) {
        const dx = (rnd(n, seed + 2) - 0.5) * r * 1.2, len = r * (0.3 + rnd(n, seed + 3) * 1.2) * drip * amt;
        ctx.lineWidth = Math.max(1.5, r * 0.06);
        ctx.beginPath();
        ctx.moveTo(x + dx, y + r * 0.6);
        ctx.lineTo(x + dx, y + r * 0.6 + len);
        ctx.stroke();
      }
    };
    // a sprayed line drawn over time (the tag)
    const tag = (pts, upto, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const n = Math.max(2, Math.floor(pts.length * upto));
      pts.slice(0, n).forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
      ctx.stroke();
    };
    const loops = (cx, cy, s) => Array.from({ length: 60 }, (_, i) => {
      const a = i / 59;
      return [cx + (a - 0.5) * s * 4 + Math.cos(a * 18) * s * 0.4, cy + Math.sin(a * 18) * s * 0.5 - Math.sin(a * 3) * s * 0.3];
    });
    const mural = (amt) => {
      PAINT.forEach((c, n) => {
        const on = amt * 6 - n;
        spray(w * (0.12 + n * 0.15), h * (0.3 + 0.18 * Math.sin(n * 2.1)), m * (0.12 + 0.05 * rnd(n, 50)) * (1 + 0.06 * beat), c, Math.max(0, Math.min(1, on)), n * 20 + 100);
      });
      tag(loops(w * 0.5, h * 0.3, m * 0.08), 1, '#111', m * 0.012);
      suv(ctx, w * 0.5, h * 0.62, m * 0.04, '#111', { glass: '#2e7dd7' });
    };

    if (shot === 0) {
      wall();
      tag(loops(w * 0.58, h * 0.38, m * 0.1), smooth(0.1, 0.9, u), '#111', m * 0.014);
      ctx.fillStyle = '#c9c4b8';
      ctx.fillRect(0, h * 0.84, w, h);
    }

    if (shot === 1) {
      // own hand, the can hissing, the SUV's outline appearing left to right
      wall();
      const reveal = smooth(0, 0.95, u);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * (0.2 + 0.65 * reveal), h);
      ctx.clip();
      suv(ctx, w * 0.5, h * 0.66, m * 0.06, '#111', { glass: '#f2f1ec' });
      ctx.restore();
      const nx = w * (0.2 + 0.65 * reveal), ny = h * (0.42 + 0.08 * Math.sin(u * 20));
      // mist
      for (let n = 0; n < 50; n++) {
        const a = rnd(n, k) * 0.8 - 0.4, d = rnd(n, k + 1) * m * 0.14;
        ctx.fillStyle = `rgb(17 17 17 / ${0.25 * (1 - d / (m * 0.14))})`;
        ctx.fillRect(nx + Math.cos(a + Math.PI * 0.9) * d * 0.3, ny + Math.sin(a) * d * 0.5, 2, 2);
      }
      // the can and the hand holding it, foreground, out of focus a little
      const hx = nx + m * 0.16, hy = ny + m * 0.22;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-0.5);
      ctx.fillStyle = '#ff4fa0';
      ctx.fillRect(-m * 0.05, -m * 0.2, m * 0.1, m * 0.28);
      ctx.fillStyle = '#ddd';
      ctx.fillRect(-m * 0.03, -m * 0.24, m * 0.06, m * 0.04);
      ctx.fillStyle = '#222';
      ctx.fillRect(-m * 0.012, -m * 0.265, m * 0.024, m * 0.025);
      ctx.fillStyle = '#6b4a35';
      ctx.beginPath();
      ctx.ellipse(0, -m * 0.02, m * 0.085, m * 0.07, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(-m * 0.07, 0, m * 0.14, m * 0.5);
      ctx.restore();
    }

    if (shot === 2) {
      wall();
      mural(smooth(0, 0.9, u));
      walker(ctx, w * 0.9, h * 0.94, m * 0.06, '#111');
    }

    if (shot === 3) {
      wall();
      mural(1);
      ctx.fillStyle = '#c9c4b8';
      ctx.fillRect(0, h * 0.84, w, h);
      dancer(ctx, w * 0.5, h * 0.92, m * 0.07, '#111', bar);
      // paint mist hanging in the sun
      for (let n = 0; n < 30; n++) {
        ctx.fillStyle = mix(PAINT[n % 6], PAINT[n % 6], 0, 0.4);
        const x = (rnd(n, 70) * w + t * m * 0.02 * (n % 3)) % w, y = h * (0.6 + rnd(n, 71) * 0.3) - (t * m * 0.01 * rnd(n, 72)) % (h * 0.4);
        ctx.fillRect(x, y, 3, 3);
      }
    }

    if (shot === 4) {
      // looking down: own feet on the white hood, the mural blurred past it
      wall(0);
      ctx.save();
      ctx.globalAlpha = 0.6;
      mural(1);
      ctx.restore();
      // the hood, white, curving away
      ctx.fillStyle = '#fafafa';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.45);
      ctx.quadraticCurveTo(w / 2, h * 0.38, w, h * 0.45);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = '#364f57';
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.4);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
      // two feet, stepping in turn
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const fx = w * (0.5 + s * 0.12), fy = h * (0.82 - lift * 0.06);
        ctx.fillStyle = 'rgb(0 0 0 / 0.12)';
        ctx.beginPath();
        ctx.ellipse(fx, h * 0.86, m * 0.07, m * 0.02, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.ellipse(fx, fy, m * 0.06, m * 0.1, s * 0.15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2e7dd7';
        ctx.fillRect(fx - m * 0.05, fy + m * 0.06, m * 0.1, m * 0.025);
      }
    }

    if (shot === 5) {
      wall();
      mural(1);
      ctx.fillStyle = '#c9c4b8';
      ctx.fillRect(0, h * 0.84, w, h);
      const sx = w * 0.42, sy = h * 0.9, ss = m * 0.05;
      suv(ctx, sx, sy + ss * 0.08, ss * 1.04, '#364f57'); // outline, so a white car reads on a white wall
      suv(ctx, sx, sy, ss, '#fafafa', { glass: '#364f57', dir: 1 });
      dancer(ctx, sx + ss * 3, sy - ss * 2.3, m * 0.05, '#111', bar);
      // sun
      spray(w * 0.88, h * 0.14, m * 0.08, '#ffd23a', 1, 300, 0.3);
    }
  },
};
