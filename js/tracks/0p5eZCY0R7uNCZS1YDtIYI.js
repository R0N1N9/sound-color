// Hey — aching, desperate longing to reach someone, quiet then screaming.
// A surveyor's diagram on aged paper that measures the distance and cannot close it.
//   1 one circle drawn   2 the diagram builds   3 loud: lines jolt and howl, ink splatters   4 two figures, chained, still not meeting
import { rnd, clamp, mix, walker, TAU, smooth, lerp } from '../kit.js';

const INK = '#3b2a18', OCHRE = '#8a5a22', RUST = '#9a2f1c';

function arc(ctx, x, y, r, amt) {
  if (amt <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * amt);
  ctx.stroke();
}

function line(ctx, x0, y0, x1, y1, amt) {
  if (amt <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + (x1 - x0) * amt, y0 + (y1 - y0) * amt);
  ctx.stroke();
}

export default {
  kind: '2d',
  look: { fg: '#2a1c0e', accent: '#9a2f1c', scrim: '#d8ccae' },
  acts: [
    { at: 0.16, text: 'You keep circling someone you have never really met.' },
    { at: 0.34, text: 'Measure the distance. It does not get shorter.' },
    { at: 0.56, text: 'Some longing only comes out as a scream.' },
    { at: 0.82, until: 0.97, text: 'Chained to each other, and still trying to meet.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    const m = Math.min(w, h);
    const loud = smooth(0.54, 0.58, p) * (1 - smooth(0.78, 0.82, p));
    const jolt = loud * (0.4 + 0.6 * beat);
    const sk = Math.floor(t * 24);
    const reveal = (a) => smooth(a, a + 0.06, p);

    ctx.save();
    ctx.translate((rnd(sk, 1) - 0.5) * m * 0.014 * jolt, (rnd(sk, 2) - 0.5) * m * 0.014 * jolt);

    // aged paper
    ctx.fillStyle = '#d8ccae';
    ctx.fillRect(-30, -30, w + 60, h + 60);
    for (let i = 0; i < 34; i++) {
      const x = rnd(i, 3) * w, y = rnd(i, 4) * h, r = m * (0.04 + rnd(i, 5) * 0.2);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgb(125 95 55 / ${0.04 + 0.06 * rnd(i, 6)})`);
      g.addColorStop(1, 'rgb(125 95 55 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const edge = ctx.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.6);
    edge.addColorStop(0, 'rgb(90 66 36 / 0)');
    edge.addColorStop(1, 'rgb(90 66 36 / 0.55)');
    ctx.fillStyle = edge;
    ctx.fillRect(-30, -30, w + 60, h + 60);
    ctx.strokeStyle = 'rgb(59 42 24 / 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += m * 0.06) line(ctx, x, 0, x, h, 1);
    for (let y = 0; y < h; y += m * 0.06) line(ctx, 0, y, w, y, 1);

    const cx = w * 0.62 + px * 8, cy = h * 0.44 + py * 6, R = m * 0.33;
    const J = (i) => (rnd(i, sk) - 0.5) * m * 0.03 * jolt;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.2 + 2.6 * loud;
    ctx.strokeStyle = mix(OCHRE, RUST, loud);

    arc(ctx, cx + J(1), cy + J(2), R, reveal(0.1));
    arc(ctx, cx + J(3), cy + J(4), R * 0.62, reveal(0.18));
    ctx.setLineDash([4, 7]);
    arc(ctx, cx + J(5), cy + J(6), R * 0.82, reveal(0.21));
    ctx.setLineDash([]);
    // something orbiting, never landing
    if (reveal(0.21) > 0.5) {
      const a = (bar / 8) * TAU;
      ctx.fillStyle = mix(INK, RUST, loud);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82, m * 0.01 * (1 + beat * 0.5), 0, TAU);
      ctx.fill();
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU, amt = clamp(reveal(0.23) * 24 - i);
      line(ctx, cx + Math.cos(a) * R + J(i + 10), cy + Math.sin(a) * R, cx + Math.cos(a) * R * (i % 6 ? 1.06 : 1.14), cy + Math.sin(a) * R * (i % 6 ? 1.06 : 1.14), amt);
    }
    const tri = reveal(0.26);
    for (let i = 0; i < 3; i++) {
      const a0 = -Math.PI / 2 + (i / 3) * TAU, a1 = a0 + TAU / 3;
      line(ctx, cx + Math.cos(a0) * R + J(i + 40), cy + Math.sin(a0) * R + J(i + 41), cx + Math.cos(a1) * R, cy + Math.sin(a1) * R, clamp(tri * 3 - i));
    }
    const sq = reveal(0.29);
    for (let i = 0; i < 4; i++) {
      const a0 = Math.PI / 4 + (i / 4) * TAU, a1 = a0 + TAU / 4;
      line(ctx, cx + Math.cos(a0) * R * 0.62, cy + Math.sin(a0) * R * 0.62, cx + Math.cos(a1) * R * 0.62 + J(i + 50), cy + Math.sin(a1) * R * 0.62 + J(i + 51), clamp(sq * 4 - i));
    }
    ctx.font = `500 ${m * 0.075}px "Shippori Mincho", Georgia, serif`;
    ctx.textAlign = 'center';
    [['5', -1.12, -0.95, 0.22], ['6', 1.08, 0.3, 0.25], ['1', -0.1, 1.27, 0.28], ['3', 0.92, -0.95, 0.31]].forEach(([s, ox, oy, a], i) => {
      ctx.fillStyle = mix(INK, RUST, loud, reveal(a));
      ctx.fillText(s, cx + ox * R + J(i + 60), cy + oy * R + J(i + 61));
    });

    // the howl: jagged rays leaving the centre when it is loud
    if (loud > 0) {
      ctx.strokeStyle = mix(RUST, INK, 0.2, loud * 0.8);
      ctx.lineWidth = 1.5 + 2 * beat;
      for (let r = 0; r < 10; r++) {
        const a = (r / 10) * TAU + rnd(r, 70) * 0.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        for (let s = 1; s <= 8; s++) {
          const d = R * 1.6 * (s / 8) * loud, z = (rnd(r * 9 + s, sk) - 0.5) * m * 0.06;
          ctx.lineTo(cx + Math.cos(a) * d - Math.sin(a) * z, cy + Math.sin(a) * d + Math.cos(a) * z);
        }
        ctx.stroke();
      }
      for (let b = 0; b < 7; b++) {
        const k = Math.floor(bar) - b;
        const x = rnd(k, 80) * w, y = rnd(k, 81) * h, s = m * (0.01 + rnd(k, 82) * 0.04);
        ctx.fillStyle = mix(INK, RUST, rnd(k, 83), loud * (1 - b / 7) * 0.8);
        ctx.beginPath();
        ctx.arc(x, y, s, 0, TAU);
        ctx.fill();
        for (let d = 0; d < 5; d++) {
          const a = rnd(d, k + 90) * TAU, dd = s * (1.4 + rnd(d, k + 91) * 1.8);
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * dd, y + Math.sin(a) * dd, s * 0.2 * rnd(d, k + 92) + 1, 0, TAU);
          ctx.fill();
        }
      }
    }

    // the figure at the centre, a halo it did not ask for
    const ground = cy + R * 0.36;
    const fig = reveal(0.31);
    const pair = smooth(0.8, 0.9, p);
    const ax = lerp(cx, cx - R * 0.45, pair);
    ctx.globalAlpha = fig;
    walker(ctx, ax + J(90), ground, m * 0.035, INK);
    ctx.strokeStyle = mix(OCHRE, RUST, loud);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(ax + J(91), ground - m * 0.035 * 3.55, m * 0.03, m * 0.008, 0, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // the other one, and the chain between them
    if (pair > 0) {
      const bx = cx + R * 0.45;
      ctx.globalAlpha = pair;
      walker(ctx, bx, ground, m * 0.035, INK);
      ctx.globalAlpha = 1;
      const links = 11, y = ground - m * 0.035 * 1.3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < links; i++) {
        if (i / links > pair * 1.2) break;
        const u = (i + 0.5) / links;
        const x = lerp(ax + m * 0.04, bx - m * 0.02, u), sag = Math.sin(u * Math.PI) * m * 0.03;
        ctx.beginPath();
        ctx.ellipse(x, y + sag, m * 0.012, m * (i % 2 ? 0.004 : 0.008), 0, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  },
};
