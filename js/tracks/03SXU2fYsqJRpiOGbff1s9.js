// Only Fan — Jonna Fraser. Self-belief without an audience: you back yourself first.
// STYLE: a stained-glass window, jewel panes held in black lead, lit from behind.
// STORY: no crowd turns up, so the ronin walks, dances, drives and rises on their own,
// until the whole window is lit around them.
//   0 a dark window, a few panes catching (title)   1 night street, walking alone
//   2 dancing in the one lit pane                    3 from the driver's seat, a crimson dusk
//   4 champagne drops rising                         5 the rose window, haloed
import { rnd, mix, walker, suv, dancer, TAU, smooth, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const LEAD = '#0c0a08';
const COLS = 15, ROWS = 9;

export default {
  kind: '2d',
  look: { fg: '#fbf6ea', accent: '#e8b64a', scrim: '#120d08' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nobody came to watch. Walk anyway.' },
    { at: 0.32, until: 0.47, text: 'No crowd, no cheering. Dance like there is one.' },
    { at: 0.48, until: 0.63, text: 'Self-made, self-driven, sure of it.' },
    { at: 0.64, until: 0.81, text: 'Good things rise on their own.' },
    { at: 0.84, until: 0.97, text: 'Be the first one to believe it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    // the window: a pointed arch inside a stone wall
    const ax = w * 0.08, aw = w * 0.84, ay = h * 0.06, ah = h * 0.9;
    const arch = () => {
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + ah * 0.32);
      ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay);
      ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + ah * 0.32);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.closePath();
    };

    // the colour of the glass at a point, for this shot; second value is how lit it is
    const colourAt = (x, y, n) => {
      const nx = x / w, ny = y / h, r = rnd(n, 7);
      if (shot === 0) {
        const lit = rnd(n, Math.floor(bar / 2)) < 0.12 + 0.2 * u;
        return [lit ? (r < 0.5 ? '#e8a23a' : '#c2402e') : (r < 0.5 ? '#1b2c5a' : '#2a1f48'), lit ? 0.9 : 0.25];
      }
      if (shot === 1) {
        if (Math.hypot(nx - 0.72, ny - 0.24) < 0.09) return ['#f4e3a1', 1];
        if (ny < 0.7) return [r < 0.6 ? '#16285c' : r < 0.85 ? '#22387a' : '#3a2a6a', 0.45];
        return [r < 0.5 ? '#3a2e26' : '#2b2420', 0.35];
      }
      if (shot === 2) {
        const d = Math.hypot(nx - 0.5, (ny - 0.6) * 1.4);
        if (d < 0.22) return [r < 0.5 ? '#f2c14e' : '#f7d77e', 0.95 + 0.05 * beat];
        return [r < 0.5 ? '#3a1d4f' : '#24183a', 0.25 + 0.15 * beat * (d < 0.35)];
      }
      if (shot === 3) {
        const band = ny + 0.04 * Math.sin(nx * 9 + t);
        if (band < 0.25) return ['#6a1530', 0.6];
        if (band < 0.45) return [r < 0.5 ? '#c2402e' : '#d9653a', 0.8];
        if (band < 0.5) return [r < 0.5 ? '#e89a5a' : '#f2bd74', 0.85];
        // the road running to a point through the windscreen
        if (Math.abs(nx - 0.5) < (ny - 0.5) * 0.9) return [Math.abs(nx - 0.5) < 0.012 + (ny - 0.5) * 0.03 && (ny * 12 + t * 3) % 1 < 0.5 ? '#f2d27a' : '#3a3030', 0.5];
        return [r < 0.5 ? '#2a2120' : '#1d1817', 0.35];
      }
      if (shot === 4) return [r < 0.4 ? '#f3e6c4' : r < 0.75 ? '#e9cf8e' : '#d9b46a', 0.8];
      // rose window: rings of jewel colour around the centre
      const a = Math.atan2(ny - 0.46, nx - 0.5), d = Math.hypot(nx - 0.5, (ny - 0.46) * 1.2);
      const ring = Math.floor(d * 9), seg = Math.floor(((a + Math.PI) / TAU) * 12 + t * 0.2 * (ring % 2 ? 1 : -1));
      const jewels = ['#c2402e', '#1f4fa0', '#e8a23a', '#2e7a52', '#7a2f8a', '#f2d27a'];
      return [jewels[(ring + seg + 12) % 6], 0.55 + 0.45 * smooth(0, 0.7, u) * (ring < 5 ? 1 : 0.6)];
    };

    ctx.fillStyle = '#16120e';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    arch();
    ctx.clip();
    // panes: a jittered grid, each a piece of glass with its own sheen
    const pt = (i, j) => [
      ax + (i / COLS) * aw + (i % COLS ? (rnd(i * 31 + j, 1) - 0.5) * aw / COLS * 0.6 : 0),
      ay + (j / ROWS) * ah + (j % ROWS ? (rnd(i * 31 + j, 2) - 0.5) * ah / ROWS * 0.6 : 0),
    ];
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
      const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      const [col, lit] = colourAt(cx, cy, i * 37 + j);
      const g = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
      g.addColorStop(0, mix(col, '#ffffff', 0.25 * lit));
      g.addColorStop(1, mix(col, '#000000', 0.75 - 0.6 * lit));
      ctx.fillStyle = g;
      ctx.beginPath();
      q.forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = m * 0.009;
      ctx.stroke();
    }

    // the figures: leaded silhouettes laid over the glass
    const ground = ay + ah * 0.78;
    if (shot === 1) {
      suv(ctx, w * 0.16, ground, m * 0.03, LEAD, { glass: '#22387a' });
      walker(ctx, w * (0.3 + 0.25 * u), ground + Math.abs(Math.sin(bar * Math.PI)) * -m * 0.004, m * 0.07, LEAD);
      for (let n = 0; n < 6; n++) { // empty seats: nobody came
        ctx.fillStyle = LEAD;
        ctx.fillRect(w * (0.6 + n * 0.045), ground - m * 0.05, m * 0.03, m * 0.05);
        ctx.fillRect(w * (0.6 + n * 0.045), ground - m * 0.09, m * 0.008, m * 0.04);
      }
    }
    if (shot === 2) dancer(ctx, w * 0.5, ground + m * 0.04, m * 0.11, LEAD, bar / 2);
    if (shot === 3) {
      // through the ronin's own eyes: pillars, dash, the wheel and both hands, in lead
      const sway = Math.sin(t * 0.7) * 0.05;
      ctx.fillStyle = LEAD;
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah * 0.72);
      ctx.quadraticCurveTo(w * 0.5, ay + ah * 0.64, ax + aw, ay + ah * 0.72);
      ctx.lineTo(ax + aw, h);
      ctx.lineTo(ax, h);
      ctx.fill();
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + sx * aw * 0.5, ay);
        ctx.lineTo(w * 0.5 + sx * aw * 0.42, ay);
        ctx.lineTo(w * 0.5 + sx * aw * 0.47, ay + ah * 0.72);
        ctx.lineTo(w * 0.5 + sx * aw * 0.5, ay + ah * 0.72);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(w * 0.42, ay + ah * 0.9);
      ctx.rotate(sway);
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.3, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = '#2a1f1a';
      for (const sx of [-1, 1]) { // the hands on the wheel, catching a little of the dusk
        ctx.beginPath();
        ctx.ellipse(sx * m * 0.25, -m * 0.17, m * 0.035, m * 0.05, sx * 0.6, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    if (shot === 4) {
      // drops of champagne, rising instead of falling
      for (let n = 0; n < 40; n++) {
        const life = (t * (0.08 + 0.1 * rnd(n, 1)) + rnd(n, 2)) % 1;
        const x = ax + aw * (0.1 + 0.8 * rnd(n, 3)) + Math.sin(t * 2 + n) * m * 0.01, y = ay + ah * (0.95 - life * 0.95);
        ctx.fillStyle = mix('#fff4cf', '#f2d27a', rnd(n, 4));
        ctx.strokeStyle = LEAD;
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.012, m * 0.018, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      walker(ctx, w * 0.5, ground + m * 0.05, m * 0.08, LEAD);
    }
    if (shot === 5) {
      ctx.strokeStyle = mix('#f7e3a0', '#ffffff', beat * 0.4);
      ctx.lineWidth = m * 0.012;
      ctx.beginPath();
      ctx.arc(w * 0.5, ay + ah * 0.46 - m * 0.05, m * 0.075, 0, TAU);
      ctx.stroke();
      walker(ctx, w * 0.5, ay + ah * 0.46 + m * 0.17, m * 0.075, LEAD);
    }
    ctx.restore();

    // the stone frame and the lead around it
    arch();
    ctx.strokeStyle = '#2a241d';
    ctx.lineWidth = m * 0.03;
    ctx.stroke();
    ctx.strokeStyle = LEAD;
    ctx.lineWidth = m * 0.012;
    ctx.stroke();
    // light through the glass falls on the sill
    ctx.fillStyle = `rgb(255 220 150 / ${0.05 + 0.05 * beat})`;
    ctx.fillRect(0, ay + ah, w, h - ay - ah);
  },
};
