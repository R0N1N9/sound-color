// YEAH RIGHT — a hollow, numb night behind the party. Flash photos in a black
// room that smear and decay, like a night remembered through a camera roll.
//   1 the first flashes   2 they smear into each other   3 the camera roll scrolls by   4 one last flash; then only grain, and you
import { rnd, clamp, mix, walker, TAU, smooth, lerp } from '../kit.js';

function crowd(ctx, w, h, k, I, ox, sx, m) {
  const n = 3 + Math.floor(rnd(k, 1) * 4);
  for (let j = 0; j < n; j++) {
    const q = k * 7 + j;
    const s = m * (0.09 + rnd(q, 3) * 0.11);
    const x = ox + (w * (0.28 + rnd(q, 2) * 0.66) - w * 0.6) * sx + w * 0.6;
    const y = h * (0.6 + rnd(q, 4) * 0.14);
    const g = ctx.createRadialGradient(x - s * 0.15, y - s * 1.05, s * 0.05, x, y - s * 0.9, s * 0.75);
    g.addColorStop(0, mix('#fff1ec', '#fff1ec', 0, I));
    g.addColorStop(0.55, mix('#c7a79f', '#c7a79f', 0, I * 0.9));
    g.addColorStop(1, mix('#906559', '#906559', 0, I * 0.6));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.9, s * 0.4 * sx, s * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = mix('#906559', '#2a1712', 0.3, I * 0.75);
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.42, s * 0.95 * sx, s * 0.7, 0, Math.PI, TAU);
    ctx.fill();
  }
}

export default {
  kind: '2d',
  look: { fg: '#f3e2dd', accent: '#d0b9b7', scrim: '#050604' },
  acts: [
    { at: 0.16, text: 'The flash goes off. Everyone looks happy.' },
    { at: 0.34, text: 'Nights blur into the same night.' },
    { at: 0.56, text: 'The camera roll remembers more than you do.' },
    { at: 0.84, until: 0.97, text: 'When the flash fades, you are still here.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    const m = Math.min(w, h);
    const flashes = smooth(0.1, 0.16, p) * (1 - smooth(0.54, 0.58, p));
    const smear = smooth(0.3, 0.45, p);
    const roll = smooth(0.56, 0.62, p) * (1 - smooth(0.78, 0.82, p));
    const last = smooth(0.82, 0.835, p) * (1 - smooth(0.84, 0.9, p));
    const alone = smooth(0.86, 0.94, p);

    ctx.fillStyle = '#050604';
    ctx.fillRect(0, 0, w, h);

    const period = p < 0.34 ? 4 : 2;
    const k = Math.floor(bar / period), ph = (bar / period) % 1;
    const I = Math.exp(-ph * 4.5) * flashes;
    const ox = px * m * 0.04;

    if (flashes > 0) {
      const g = ctx.createRadialGradient(w * 0.55, h * 0.45, 0, w * 0.55, h * 0.45, m * 0.95);
      g.addColorStop(0, `rgb(255 227 220 / ${I * 0.45})`);
      g.addColorStop(1, 'rgb(255 227 220 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // afterimages: earlier flashes, dragged sideways and fading
      for (let b = 3; b >= 1; b--) {
        const a = smear * flashes * (0.55 - b * 0.14);
        if (a <= 0) continue;
        for (let s = 0; s < 4; s++) crowd(ctx, w, h, k - b, a * (1 - s * 0.22), ox + (b * 0.06 + s * 0.02) * w * (b % 2 ? 1 : -1), 1 + s * 0.25 * smear, m);
      }
      crowd(ctx, w, h, k, I, ox, 1, m);
    }

    // the camera roll
    if (roll > 0) {
      const sh = m * 0.38, fw = sh * 1.3, sy = h * 0.44 - sh / 2 + py * 10;
      const off = t * fw * 0.4;
      ctx.save();
      ctx.globalAlpha = roll;
      ctx.fillStyle = '#2b140b';
      ctx.fillRect(0, sy - sh * 0.16, w, sh * 1.32);
      for (let j = Math.floor(off / fw) - 1; j * fw - off < w + fw; j++) {
        const x = j * fw - off;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + fw * 0.05, sy, fw * 0.9, sh);
        ctx.clip();
        ctx.fillStyle = '#0a0605';
        ctx.fillRect(x, sy, fw, sh);
        ctx.translate(x + fw * 0.05, sy);
        ctx.scale((fw * 0.9) / w, sh / h);
        const Ij = 0.45 + 0.55 * rnd(j, 5) * (0.7 + 0.3 * beat);
        const g = ctx.createRadialGradient(w * 0.55, h * 0.45, 0, w * 0.55, h * 0.45, m);
        g.addColorStop(0, `rgb(255 227 220 / ${Ij * 0.4})`);
        g.addColorStop(1, 'rgb(255 227 220 / 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        crowd(ctx, w, h, j + 100, Ij, 0, 1, m);
        ctx.restore();
        ctx.fillStyle = '#050302';
        for (let s = 0; s < 6; s++) {
          ctx.fillRect(x + fw * (0.08 + s * 0.15), sy - sh * 0.11, fw * 0.07, sh * 0.06);
          ctx.fillRect(x + fw * (0.08 + s * 0.15), sy + sh * 1.05, fw * 0.07, sh * 0.06);
        }
      }
      ctx.restore();
    }

    if (alone > 0) {
      const g = ctx.createRadialGradient(w * 0.66, h * 0.8, 0, w * 0.66, h * 0.8, m * 0.4);
      g.addColorStop(0, `rgb(199 167 159 / ${alone * 0.18})`);
      g.addColorStop(1, 'rgb(199 167 159 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = `rgb(208 185 183 / ${alone * 0.3})`;
      ctx.fillRect(w * 0.4, h * 0.8, w * 0.5, 1);
      ctx.globalAlpha = alone;
      walker(ctx, w * 0.66, h * 0.8, m * 0.03, '#c7a79f');
      ctx.globalAlpha = 1;
    }
    if (last > 0) {
      ctx.fillStyle = `rgb(255 240 236 / ${last})`;
      ctx.fillRect(0, 0, w, h);
    }

    // film grain over everything
    const seed = Math.floor(t * 24);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = rnd(i, seed) > 0.5 ? `rgb(255 235 230 / ${0.03 + 0.07 * rnd(i, seed + 1)})` : 'rgb(0 0 0 / 0.18)';
      ctx.fillRect(rnd(i, seed + 2) * w, rnd(i, seed + 3) * h, 1.6, 1.6);
    }
  },
};
