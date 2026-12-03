// Hurt — near-black. One string trembles; a mound of dust builds, then blows away.
import { rnd, clamp, mix, walker, smooth } from '../kit.js';

export default {
  kind: '2d',
  look: { fg: '#d9d6cf', accent: '#a9a7a1', scrim: '#000000' },
  draw(ctx, w, h, { t, p, beat }) {
    ctx.fillStyle = '#040605';
    ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    // low light from one side, like a face half seen
    const g = ctx.createRadialGradient(w * 0.82, h * 0.2, 0, w * 0.82, h * 0.2, m * 0.9);
    g.addColorStop(0, 'rgb(145 144 141 / 0.16)');
    g.addColorStop(1, 'rgb(145 144 141 / 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // the piano that keeps hammering one note, louder toward the end
    const swell = smooth(0.25, 0.72, p) * (1 - smooth(0.78, 0.9, p));
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = `rgb(217 214 207 / ${beat * swell * (0.05 + 0.2 * rnd(i, 3))})`;
      ctx.fillRect(w * (0.36 + rnd(i, 1) * 0.62), 0, 1 + rnd(i, 2) * 3, h * (0.25 + 0.5 * rnd(i, 4)));
    }

    // the string
    const sy = h * 0.34, x0 = w * 0.34, x1 = w;
    for (let ghost = 0; ghost < 3; ghost++) {
      ctx.strokeStyle = `rgb(217 214 207 / ${0.75 - ghost * 0.28})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s <= 60; s++) {
        const u = s / 60;
        const amp = m * 0.012 * beat * Math.sin(u * Math.PI) * Math.sin(t * 55 + ghost * 2.1);
        ctx.lineTo(x0 + (x1 - x0) * u, sy + amp);
      }
      ctx.stroke();
    }

    // the mound: an empire of dirt
    const ground = h * 0.86, cx = w * 0.7, W = m * 0.42, H = m * 0.3;
    const build = smooth(0, 0.6, p), blow = smooth(0.72, 1, p);
    const N = 1500;
    for (let i = 0; i < N; i++) {
      const fall = clamp((build * 1.05 - i / N) * 10);
      if (fall <= 0) continue;
      const gx = (rnd(i) + rnd(i, 1) + rnd(i, 2) - 1.5) / 1.5;
      const top = H * Math.exp(-Math.pow(gx * 2.1, 2));
      const hh = rnd(i, 3) * top;
      const drift = blow * (0.2 + hh / H) * (0.6 + rnd(i, 5));
      const x = cx + gx * W + drift * w * 0.9 + Math.sin(t * 2 + i) * drift * 20;
      const y = (ground - hh) * (fall * fall) - 20 * (1 - fall) - drift * m * 0.35 * rnd(i, 6);
      const a = (0.35 + 0.6 * rnd(i, 7)) * (1 - clamp(drift * 1.1));
      ctx.fillStyle = mix('#91908d', '#d9d6cf', rnd(i, 8), a);
      ctx.fillRect(x, y, 1.4 + rnd(i, 9) * 1.6, 1.4 + rnd(i, 9) * 1.6);
    }
    ctx.fillStyle = 'rgb(145 144 141 / 0.35)';
    ctx.fillRect(w * 0.34, ground, w, 1);
    walker(ctx, cx - W * 1.05, ground, m * 0.026, '#91908d');
  },
};
