// Hurt — one string in the dark, the people who leave, and what is left.
//   1 a single string   2 a mound builds; the others fade one by one   3 the hammering rises to white   4 after: almost nothing, and it is yours
import { rnd, clamp, mix, walker, smooth } from '../kit.js';

export default {
  kind: '2d',
  look: { fg: '#d9d6cf', accent: '#a9a7a1', scrim: '#000000' },
  acts: [
    { at: 0.16, text: 'Say the true thing, even when it is quiet.' },
    { at: 0.34, text: 'What you gathered. Who stood beside it.' },
    { at: 0.58, text: 'It gets loud before it gets honest.' },
    { at: 0.82, until: 0.97, text: 'What remains is small, and it is yours.' },
  ],
  draw(ctx, w, h, { t, p, beat, px, py }) {
    const m = Math.min(w, h);
    const build = smooth(0.12, 0.55, p);
    const swell = smooth(0.5, 0.76, p);
    const flash = smooth(0.74, 0.78, p) * (1 - smooth(0.78, 0.86, p));
    const after = smooth(0.78, 0.9, p);

    ctx.fillStyle = '#040605';
    ctx.fillRect(0, 0, w, h);
    // low light from one side, like a face half seen
    const g = ctx.createRadialGradient(w * 0.84, h * 0.16, 0, w * 0.84, h * 0.16, m * 1.0);
    g.addColorStop(0, `rgb(145 144 141 / ${0.14 + 0.1 * after})`);
    g.addColorStop(1, 'rgb(145 144 141 / 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // the piano hammering one note, more of them and louder
    const pulse = Math.pow(beat, 0.6);
    for (let i = 0; i < 46; i++) {
      if (i / 46 > swell * 1.1) break;
      const a = pulse * (0.04 + 0.3 * rnd(i, 3) * swell) * (1 - after);
      ctx.fillStyle = `rgb(217 214 207 / ${a})`;
      const bw = 1 + rnd(i, 2) * (3 + 26 * swell * swell);
      ctx.fillRect(w * rnd(i, 1) - bw / 2, 0, bw, h * (0.3 + 0.7 * rnd(i, 4) * (0.4 + swell)));
    }

    // the string, plucked on every beat
    const sy = h * 0.3, x0 = w * 0.3, x1 = w;
    for (let ghost = 0; ghost < 3; ghost++) {
      ctx.strokeStyle = `rgb(217 214 207 / ${0.8 - ghost * 0.28})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s <= 60; s++) {
        const u = s / 60;
        const amp = m * (0.012 + 0.03 * swell * (1 - after)) * beat * Math.sin(u * Math.PI) * Math.sin(t * 55 + ghost * 2.1);
        ctx.lineTo(x0 + (x1 - x0) * u, sy + amp);
      }
      ctx.stroke();
    }

    const ground = h * 0.82, cx = w * 0.72, W = m * 0.46, H = m * 0.34;
    // the ones who stood here, leaving one at a time
    for (let i = 0; i < 7; i++) {
      const gone = smooth(0.3 + i * 0.045, 0.36 + i * 0.045, p);
      const here = smooth(0.14, 0.24, p) * (1 - gone);
      if (here <= 0) continue;
      const x = cx + (i - 3) * W * 0.26 + (i > 2 ? W * 0.5 : -W * 0.5);
      ctx.save();
      ctx.globalAlpha = here * 0.55;
      walker(ctx, x + gone * 30 * (i % 2 ? 1 : -1), ground, m * (0.02 + 0.004 * rnd(i, 1)), '#91908d');
      ctx.restore();
    }

    // the mound; dust moves away from the pointer, and at the end from everything
    const mx = w * (0.5 + px * 0.5), my = h * (0.5 + py * 0.5);
    const N = 2200;
    for (let i = 0; i < N; i++) {
      const fall = clamp((build * 1.05 - i / N) * 10);
      if (fall <= 0) continue;
      const gx = (rnd(i) + rnd(i, 1) + rnd(i, 2) - 1.5) / 1.5;
      const top = H * Math.exp(-Math.pow(gx * 2.1, 2));
      const hh = rnd(i, 3) * top;
      const drift = after * (0.25 + hh / H) * (0.5 + rnd(i, 5));
      let x = cx + gx * W + drift * w * 0.8 + Math.sin(t * 2 + i) * drift * 20;
      let y = (ground - hh) * (fall * fall) - 30 * (1 - fall) - drift * m * 0.4 * rnd(i, 6);
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) + 1;
      const push = Math.max(0, 1 - d / (m * 0.14)) * m * 0.05;
      x += (dx / d) * push;
      y += (dy / d) * push;
      const keep = rnd(i, 10) > 0.985 ? 1 : 1 - clamp(drift * 1.3);  // a few grains stay
      ctx.fillStyle = mix('#91908d', '#e9e6df', rnd(i, 8), (0.35 + 0.6 * rnd(i, 7)) * keep);
      const s = 1.3 + rnd(i, 9) * 1.7;
      ctx.fillRect(x, y, s, s);
    }

    ctx.fillStyle = `rgb(217 214 207 / ${0.25 + 0.5 * after})`;
    ctx.fillRect(w * 0.3, ground, w, 1);
    walker(ctx, cx - W * 0.2, ground - 1, m * 0.028, mix('#91908d', '#e9e6df', after));

    if (flash > 0) {
      ctx.fillStyle = `rgb(240 238 232 / ${flash * 0.92})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
