// Reckoner — coloured wax thrown on black; ripples that separate on a shore.
//   1 still water   2 the wax lands   3 colour drains, only rings   4 it all returns, then settles
import { rnd, clamp, mix, walker, TAU, smooth, lerp } from '../kit.js';

const WAX = ['#e63b2e', '#f28a1e', '#f2c230', '#3fae5a', '#2f8fd0', '#d94fa0'];
const BONE = '#e9e4d4';

function blob(ctx, x, y, r, seed) {
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const a = (i / 14) * TAU;
    const rr = r * (0.72 + 0.5 * rnd(i % 14, seed));
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.fill();
}

export default {
  kind: '2d',
  look: { fg: '#f4efe2', accent: '#f2c230', scrim: '#000000' },
  acts: [
    { at: 0.16, text: 'Start at the edge of still water.' },
    { at: 0.34, text: 'Every choice lands somewhere, and spreads.' },
    { at: 0.56, text: 'Let the colour drain. Watch only the rings.' },
    { at: 0.8, until: 0.97, text: 'Clarity is what is left when the surface settles.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    ctx.fillStyle = '#040405';
    ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    const shore = h * 0.8;
    const landed = smooth(0.18, 0.55, p);            // how much wax has been thrown
    const drain = smooth(0.52, 0.62, p) * (1 - smooth(0.76, 0.8, p)); // colour leaves
    const burst = smooth(0.76, 0.84, p);              // and comes back at once
    const settle = smooth(0.9, 1, p);
    const tick = Math.exp(-6 * ((bar * 2) % 1));
    const tint = (c, a) => mix(c, BONE, drain * 0.92, a);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const sources = 14;
    for (let k = 0; k < sources; k++) {
      const born = smooth(k / sources, k / sources + 0.1, landed * 1.1) * (1 - settle * 0.85);
      if (born <= 0) continue;
      const x = w * (0.3 + rnd(k, 1) * 0.66) + px * 14 * (1 + rnd(k, 5));
      const y = h * (0.08 + rnd(k, 2) * 0.56) + py * 10;
      const R = m * (0.16 + rnd(k, 3) * 0.26) * born * (1 + burst * 0.5);
      const col = WAX[k % WAX.length];

      // the thick centre of each throw
      ctx.fillStyle = tint(col, 0.5 * (1 - drain));
      blob(ctx, x, y, R * 0.16, k);
      // drips running down from it
      for (let d = 0; d < 3; d++) {
        const dx = x + (rnd(d, k + 90) - 0.5) * R * 0.25;
        const len = R * (0.3 + rnd(d, k + 91) * 0.9) * born * (1 - drain);
        ctx.fillRect(dx, y, 1.5 + rnd(d, k + 92) * 2.5, len);
      }
      // rings spreading outward and thinning
      for (let j = 0; j < 5; j++) {
        const u = (t * 0.07 * (0.7 + rnd(k, 4)) + j / 5) % 1;
        ctx.strokeStyle = tint(col, Math.pow(1 - u, 1.5) * (0.75 + 0.25 * drain) * born);
        ctx.lineWidth = 1 + 3.5 * (1 - u) + 2 * beat * (j === 0);
        ctx.beginPath();
        ctx.arc(x, y, R * (1.5 + drain) * u + 2, 0, TAU);
        ctx.stroke();
      }
      // spatter, shivering on every cymbal tick
      for (let i = 0; i < 80; i++) {
        const a = rnd(i, k + 10) * TAU;
        const d = R * Math.pow(rnd(i, k + 30), 0.6) * (1 + 0.05 * tick * rnd(i, 7)) * (1 + burst * rnd(i, 8));
        const s = (0.8 + Math.pow(rnd(i, k + 50), 3) * m * 0.013) * born;
        ctx.fillStyle = tint(mix(col, WAX[(k + 1 + (i % 2)) % WAX.length], rnd(i, k + 70) * 0.5), (0.5 + 0.45 * rnd(i, 9)) * (1 - drain * 0.8));
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, s, 0, TAU);
        ctx.fill();
      }
    }
    // the viewer's own ripple follows the pointer
    const mx = w * (0.5 + px * 0.5), my = h * (0.5 + py * 0.5);
    for (let j = 0; j < 3; j++) {
      const u = (t * 0.35 + j / 3) % 1;
      ctx.strokeStyle = mix(BONE, WAX[2], 1 - drain, (1 - u) * 0.45 * smooth(0.12, 0.2, p));
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(mx, my, m * 0.09 * u, 0, TAU);
      ctx.stroke();
    }
    // the moment everything returns
    if (burst > 0 && burst < 1) {
      ctx.fillStyle = mix('#ffffff', WAX[2], 0.4, Math.sin(burst * Math.PI) * 0.35);
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    // the shore: wide flat rings, a figure and its reflection
    const fx = w * 0.7;
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.045 + i / 6) % 1;
      const c = WAX[(i + Math.floor(t * 0.045 + i / 6)) % WAX.length];
      ctx.strokeStyle = tint(lerp(0, 1, landed) > 0.05 ? c : BONE, (1 - u) * (0.35 + 0.4 * settle));
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(fx, shore, m * (0.6 + settle * 0.5) * u + 6, m * 0.06 * u + 1, 0, 0, TAU);
      ctx.stroke();
    }
    walker(ctx, fx, shore, m * 0.03, '#f4efe2');
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.translate(fx, shore);
    ctx.scale(1, -0.8);
    walker(ctx, Math.sin(t * 2) * 1.5, 0, m * 0.03, '#f4efe2');
    ctx.restore();
  },
};
