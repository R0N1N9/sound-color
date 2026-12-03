// BTSTU (Demo) — cool, unbothered defiance. A grey field, a hard X, a spinning
// label, a signal that breaks up while the voice stays steady.
//   1 the X closes in from the corners   2 the record spins   3 the signal stutters and drops   4 the X parts; one figure stands where it crossed
import { rnd, clamp, mix, walker, TAU, smooth, lerp } from '../kit.js';

export default {
  kind: '2d',
  look: { fg: '#f9f9f9', accent: '#ffffff', scrim: '#1a1a1a' },
  acts: [
    { at: 0.16, text: 'Quiet, until someone tests the line.' },
    { at: 0.34, text: 'Know exactly where your edges are.' },
    { at: 0.56, text: 'The signal breaks up. The voice does not.' },
    { at: 0.82, until: 0.97, text: 'No one owns this but you.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    const m = Math.min(w, h);
    const xin = smooth(0.06, 0.34, p);
    const disc = smooth(0.32, 0.42, p) * (1 - smooth(0.8, 0.88, p));
    const glitch = smooth(0.54, 0.6, p) * (1 - smooth(0.78, 0.82, p));
    const part = smooth(0.8, 0.95, p);

    // the tape catches: time freezes and jumps
    let tt = t;
    const k6 = Math.floor(t * 6);
    if (glitch > 0 && rnd(k6, 3) < 0.4 * glitch) tt = k6 / 6 - rnd(k6, 4) * 0.4;

    ctx.fillStyle = '#9e9e9e';
    ctx.fillRect(0, 0, w, h);
    const cx = w * 0.58 + px * 10, cy = h * 0.48 + py * 8;

    // the X: four arms growing in from the corners, parting at the end
    const hb = m * 0.16;
    ctx.fillStyle = '#050505';
    for (const [ex, ey] of [[0, 0], [w, 0], [w, h], [0, h]]) {
      const dx = ex - cx, dy = ey - cy, D = Math.hypot(dx, dy) * 1.15;
      const ux = dx / D * 1.15, uy = dy / D * 1.15;
      const nx = -uy, ny = ux;
      const shift = part * D * 0.75;
      const a = D * (1 - xin) + shift, b = D * 1.2 + shift;
      ctx.beginPath();
      ctx.moveTo(cx + ux * a + nx * hb, cy + uy * a + ny * hb);
      ctx.lineTo(cx + ux * b + nx * hb, cy + uy * b + ny * hb);
      ctx.lineTo(cx + ux * b - nx * hb, cy + uy * b - ny * hb);
      ctx.lineTo(cx + ux * a - nx * hb, cy + uy * a - ny * hb);
      ctx.fill();
    }

    // the record, at 33⅓
    if (disc > 0) {
      const R = m * 0.3 * (0.85 + 0.15 * disc), ang = tt * (100 / 3 / 60) * TAU;
      ctx.save();
      ctx.globalAlpha = disc;
      ctx.fillStyle = '#0b0b0b';
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.fill();
      for (let g = 0; g < 26; g++) {
        ctx.strokeStyle = `rgb(60 60 60 / ${0.25 + 0.35 * rnd(g, 1)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.38 + g * 0.023), 0, TAU);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgb(255 255 255 / 0.12)';
      ctx.lineWidth = R * 0.5;
      for (const a0 of [-0.9, 2.25]) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.68, a0, a0 + 0.35);
        ctx.stroke();
      }
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = '#f4f4f4';
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.33, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.font = `600 ${R * 0.09}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('DEMO', 0, -R * 0.13);
      ctx.fillRect(-R * 0.18, R * 0.1, R * 0.36, 1.5);
      ctx.fillRect(-R * 0.12, R * 0.16, R * 0.24, 1.5);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.025, 0, TAU);
      ctx.fill();
      ctx.restore();
      // tonearm
      ctx.strokeStyle = mix('#d8d8d8', '#d8d8d8', 0, disc);
      ctx.lineWidth = m * 0.008;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + R * 1.15, cy - R * 0.95);
      ctx.lineTo(cx + R * 1.05, cy - R * 0.1);
      ctx.lineTo(cx + R * 0.62, cy + R * 0.28);
      ctx.stroke();
    }

    // signal meter, stuttering with the beat
    const bars = 18, bw = m * 0.012, base = h - 24, mx = w - 24 - bars * bw * 1.8;
    for (let i = 0; i < bars; i++) {
      const dead = glitch > 0 && rnd(i, Math.floor(bar * 4)) < glitch * 0.5;
      const v = dead ? 0.02 : 0.1 + 0.9 * beat * rnd(i, Math.floor(bar * 2)) * (0.3 + 0.7 * smooth(0.1, 0.3, p));
      ctx.fillStyle = i / bars < v ? '#f9f9f9' : 'rgb(5 5 5 / 0.35)';
      ctx.fillRect(mx + i * bw * 1.8, base - m * 0.06, bw, m * 0.06);
    }

    // the breakup: slices slip, frames drop, scanlines
    if (glitch > 0) {
      const C = ctx.canvas, sx = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const n = Math.floor(3 + 10 * glitch);
      for (let i = 0; i < n; i++) {
        if (rnd(i, k6 + 50) > glitch) continue;
        const y = rnd(i, k6 + 60) * h, hh = (0.01 + rnd(i, k6 + 70) * 0.07) * h, dx = (rnd(i, k6 + 80) - 0.5) * m * 0.25;
        ctx.drawImage(C, 0, y * sx, C.width, hh * sx, dx * sx, y * sx, C.width, hh * sx);
      }
      ctx.restore();
      ctx.fillStyle = 'rgb(0 0 0 / 0.12)';
      for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
      if (rnd(Math.floor(t * 10), 9) < 0.12 * glitch) {
        ctx.fillStyle = 'rgb(0 0 0 / 0.9)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#f9f9f9';
        ctx.fillRect(0, cy, w, 2);
      }
    }

    // where the X crossed: one figure, one held line
    if (part > 0) {
      ctx.fillStyle = `rgb(5 5 5 / ${part * 0.6})`;
      ctx.fillRect(0, cy + m * 0.16, w, 1.5);
      ctx.globalAlpha = part;
      walker(ctx, cx, cy + m * 0.16, m * 0.045, '#050505');
      ctx.globalAlpha = 1;
    }
  },
};
