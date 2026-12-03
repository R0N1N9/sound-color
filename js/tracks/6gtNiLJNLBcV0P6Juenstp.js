// Biking (Solo) — a wheel fills the frame while the roadside streams past.
import { rnd, mix, walker, TAU } from '../kit.js';

export default {
  kind: '2d',
  look: { fg: '#f3ead2', accent: '#f0c773', scrim: '#140c05' },
  draw(ctx, w, h, { t, p, beat, bar }) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, mix('#d9c48f', '#2a1420', p));
    sky.addColorStop(0.7, mix('#e9d7a6', '#c9682f', p));
    sky.addColorStop(1, mix('#b99a5b', '#3b1e0d', p));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const m = Math.min(w, h);
    const road = h * 0.84;

    // a far rider on the horizon, for scale
    ctx.fillStyle = mix('#866b38', '#1a0d08', p);
    ctx.fillRect(0, h * 0.6, w, 2);
    walker(ctx, w * (0.08 + 0.2 * p), h * 0.6, m * 0.012, mix('#543c19', '#0f0a06', p));

    // roadside, smeared by speed
    for (let i = 0; i < 90; i++) {
      const depth = rnd(i, 1);
      const y = h * (0.3 + 0.52 * rnd(i, 2));
      const len = w * (0.1 + 0.4 * depth);
      const x = ((rnd(i, 3) - t * (0.25 + depth * 0.9)) % 1 + 1) % 1 * (w + len * 2) - len;
      const col = [mix('#4d6b2f', '#1c2a16', p), '#f6efd8', mix('#b99a5b', '#e0763a', p), '#866b38'][i % 4];
      const g = ctx.createLinearGradient(x, 0, x + len, 0);
      g.addColorStop(0, mix(col, col, 0, 0));
      g.addColorStop(0.5, mix(col, col, 0, 0.1 + 0.3 * depth));
      g.addColorStop(1, mix(col, col, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, len, 2 + depth * m * 0.03);
    }
    ctx.fillStyle = mix('#3b2a16', '#0f0a06', p);
    ctx.fillRect(0, road, w, h - road);

    // the wheel: one turn every four beats
    const cx = w * 0.68, R = m * 0.4, cy = road - R + 4;
    const turn = (bar / 4) * TAU;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f0a06';
    ctx.lineWidth = R * 0.085;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = mix('#b99a5b', '#f0c773', beat);
    ctx.lineWidth = R * 0.018;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.93, 0, TAU);
    ctx.stroke();
    for (let ghost = 0; ghost < 5; ghost++) {
      ctx.strokeStyle = mix('#ddd6c2', '#f0c773', p, 0.55 - ghost * 0.1);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s < 32; s++) {
        const a = turn + (s / 32) * TAU - ghost * 0.035;
        const cross = (s % 2 ? 1 : -1) * 0.22;
        ctx.moveTo(cx + Math.cos(a + cross) * R * 0.07, cy + Math.sin(a + cross) * R * 0.07);
        ctx.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#0f0a06';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.07, 0, TAU);
    ctx.fill();
    // frame tubes leaving the hub
    ctx.strokeStyle = '#1a120a';
    ctx.lineWidth = R * 0.06;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - R * 1.25, cy - R * 0.95);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - R * 1.5, cy - R * 0.1);
    ctx.stroke();
  },
};
