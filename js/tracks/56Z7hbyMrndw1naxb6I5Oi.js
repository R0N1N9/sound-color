// Reckoner — coloured wax thrown on black; ripples that separate on a shore.
import { rnd, clamp, mix, walker, TAU, smooth } from '../kit.js';

const WAX = ['#e63b2e', '#f28a1e', '#f2c230', '#3fae5a', '#2f8fd0', '#d94fa0'];

export default {
  kind: '2d',
  look: { fg: '#f4efe2', accent: '#f2c230', scrim: '#000000' },
  draw(ctx, w, h, { t, p, beat, bar }) {
    ctx.fillStyle = '#050506';
    ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    const sources = 10;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < sources; k++) {
      const born = smooth(k / (sources + 2), k / (sources + 2) + 0.12, p + 0.08);
      if (born <= 0) continue;
      const x = w * (0.38 + rnd(k, 1) * 0.58), y = h * (0.12 + rnd(k, 2) * 0.6);
      const R = m * (0.22 + rnd(k, 3) * 0.3) * born;
      const col = WAX[k % WAX.length];
      // rings spreading outward and thinning
      for (let j = 0; j < 4; j++) {
        const u = (t * 0.09 * (0.7 + rnd(k, 4)) + j / 4) % 1;
        ctx.strokeStyle = mix(col, '#ffffff', 0.1, Math.pow(1 - u, 1.6) * 0.8 * born);
        ctx.lineWidth = 1 + 3 * (1 - u) + 2 * beat * (j === 0);
        ctx.beginPath();
        ctx.arc(x, y, R * 1.5 * u + 2, 0, TAU);
        ctx.stroke();
      }
      // spatter, shivering on every cymbal tick
      const tick = Math.exp(-6 * ((bar * 2) % 1));
      for (let i = 0; i < 70; i++) {
        const a = rnd(i, k + 10) * TAU;
        const d = R * Math.pow(rnd(i, k + 30), 0.6) * (1 + 0.04 * tick * rnd(i, 7));
        const s = (0.8 + Math.pow(rnd(i, k + 50), 3) * m * 0.012) * born;
        ctx.fillStyle = mix(col, WAX[(k + 1 + (i % 2)) % WAX.length], rnd(i, k + 70) * 0.5, 0.55 + 0.4 * rnd(i, 9));
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, s, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    // the shore
    const shore = h * 0.86;
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.05 + i / 5) % 1;
      ctx.strokeStyle = mix('#f4efe2', '#2f8fd0', u, (1 - u) * 0.5);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(w * 0.72, shore, m * 0.5 * u + 6, m * 0.05 * u + 1, 0, 0, TAU);
      ctx.stroke();
    }
    walker(ctx, w * 0.72, shore, m * 0.028, '#f4efe2');
  },
};
