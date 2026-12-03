// La Mar (The Ocean) — easy, sun-warmed devotion to the sea; letting the water set the pace.
// STYLE: a two-colour linocut. Ocean-blue ink on cream, with carved gouge marks, chunky rays
// and wobbling cut edges; re-printed on eights so the ink shifts slightly every frame.
// STORY: the ronin drives the coast road, parks, walks down to the water, dances barefoot in
// the surf, and camps by the SUV at sunset.
//   0 sun and waves (title)   1 the SUV on the cliff road   2 down to the shore
//   3 first person: feet in the surf, dancing   4 dancing under the sun   5 sunset camp
import { rnd, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const INK = '#1f3d78', PAPER = '#f4ecd8', GOLD = '#e2a43b';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#fbf4e4', accent: GOLD, scrim: '#132650' },
  style: { fps: 8, overlay: 'paper', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The road keeps the sea on your right the whole way.' },
    { at: 0.32, until: 0.47, text: 'Park where the sand starts. Leave the shoes.' },
    { at: 0.48, until: 0.63, text: 'Let the water decide how your feet move.' },
    { at: 0.64, until: 0.81, text: 'Nobody here to impress. Just the sun and the swell.' },
    { at: 0.84, until: 0.97, text: 'Sleep where you can hear it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.004 * a; // the cut edge, never quite still

    // carved marks: little cream gouges scattered through an inked area
    const gouge = (x0, y0, x1, y1, count, seed, len = 0.03) => {
      ctx.strokeStyle = PAPER;
      ctx.lineCap = 'round';
      for (let n = 0; n < count; n++) {
        const x = lerp(x0, x1, rnd(n, seed)), y = lerp(y0, y1, rnd(n, seed + 1)), l = m * len * (0.4 + rnd(n, seed + 2));
        ctx.lineWidth = m * (0.002 + rnd(n, seed + 3) * 0.003);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + l * 0.5, y - l * 0.15, x + l, y + j(n));
        ctx.stroke();
      }
    };
    // a band of curling waves, carved as scallops
    const waves = (y, amp, rows, drift, seed) => {
      ctx.fillStyle = INK;
      ctx.fillRect(0, y, w, h - y);
      for (let r = 0; r < rows; r++) {
        const yy = y + r * amp * 1.4, step = m * (0.09 + r * 0.03), off = ((t * drift * (1 + r * 0.3)) % step + step) % step;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = m * (0.004 + r * 0.0015);
        for (let x = -step + off; x < w + step; x += step) {
          ctx.beginPath();
          ctx.arc(x + j(x + r), yy + Math.sin(x * 0.01 + t + r) * amp * 0.3, step * 0.45, Math.PI * 1.05, Math.PI * 1.95);
          ctx.stroke();
        }
      }
      gouge(0, y + amp, w, h, 40, seed);
    };
    const sunRays = (cx, cy, r, n) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 0.05);
      for (let a = 0; a < n; a++) {
        ctx.fillStyle = a % 2 ? INK : GOLD;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.max(w, h) * 1.2, (a / n) * TAU, ((a + 1) / n) * TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(cx + j(1), cy + j(2), r * 1.12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(cx + j(3), cy + j(4), r * (1 + 0.04 * beat), 0, TAU);
      ctx.fill();
    };
    const birds = (n, seed, scale = 1) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.004;
      for (let b = 0; b < n; b++) {
        const x = ((rnd(b, seed) * w * 1.4 + t * m * 0.04 * (0.5 + rnd(b, seed + 1))) % (w * 1.4)) - w * 0.2, y = h * (0.12 + rnd(b, seed + 2) * 0.3);
        const s = m * 0.018 * scale * (0.6 + rnd(b, seed + 3)), flap = Math.sin(t * 6 + b) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s * flap);
        ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.6, x, y);
        ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.6, x + s, y - s * flap);
        ctx.stroke();
      }
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      sunRays(w * 0.5, h * 0.62, m * 0.16, 28);
      waves(h * 0.6, m * 0.04, 6, m * 0.04, 10);
    }

    if (shot === 1) {
      // the cliff road, high above the sea, and the SUV running along it
      birds(5, 20);
      waves(h * 0.55, m * 0.03, 6, m * 0.05, 30);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      for (let x = 0; x <= w; x += w / 24) ctx.lineTo(x, h * (0.62 + 0.03 * Math.sin(x * 0.02)) + j(x));
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      gouge(0, h * 0.7, w, h, 60, 40, 0.05);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, h * 0.64, w, m * 0.008);
      const x = lerp(-w * 0.1, w * 1.05, u);
      suv(ctx, x, h * 0.64, m * 0.03, INK, { glass: PAPER, spin: t * 8 });
    }

    if (shot === 2) {
      // parked up top; down the dune to the water
      sunRays(w * 0.78, h * 0.42, m * 0.08, 20);
      waves(h * 0.52, m * 0.03, 5, m * 0.03, 50);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.55);
      ctx.quadraticCurveTo(w * 0.4, h * 0.6, w * 0.65, h * 0.95);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.004;
      for (let n = 0; n < 18; n++) {
        ctx.beginPath();
        ctx.arc(w * (0.05 + rnd(n, 60) * 0.4), h * (0.62 + rnd(n, 61) * 0.33), m * 0.02, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      suv(ctx, w * 0.1, h * 0.57, m * 0.022, INK, { glass: PAPER });
      const wx = lerp(w * 0.18, w * 0.5, u), wy = lerp(h * 0.62, h * 0.86, u);
      walker(ctx, wx, wy + Math.abs(Math.sin(u * 30)) * m * 0.004, m * 0.03, INK);
      birds(4, 70);
    }

    if (shot === 3) {
      // first person, looking down: wet sand, two feet stepping with the beat, foam washing over
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      const reach = 0.5 + 0.5 * Math.sin(t * 0.9);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let x = 0; x <= w; x += w / 20) ctx.lineTo(x, h * (0.08 + 0.42 * reach) + Math.sin(x * 0.02 + t * 2) * m * 0.03 + j(x, 3));
      ctx.lineTo(w, 0);
      ctx.fill();
      gouge(0, 0, w, h * 0.3 * reach + h * 0.05, 40, 80, 0.06);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.003;
      for (let n = 0; n < 30; n++) {
        ctx.beginPath();
        ctx.arc(rnd(n, 90) * w, h * (0.55 + rnd(n, 91) * 0.45), m * 0.008, 0, TAU);
        ctx.stroke();
      }
      // the feet, from above: step, twist, step
      for (const side of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (side > 0 ? 0 : Math.PI)));
        const x = w * 0.5 + side * m * 0.12 + Math.sin(bar * Math.PI * 0.5) * m * 0.06, y = h * 0.78 - lift * m * 0.05;
        ctx.save();
        ctx.translate(x + j(side), y);
        ctx.rotate(side * 0.15 + Math.sin(bar * Math.PI) * 0.25);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.055, m * 0.11, 0, 0, TAU);
        ctx.fill();
        for (let toe = 0; toe < 5; toe++) {
          ctx.beginPath();
          ctx.arc((toe - 2) * m * 0.024, -m * 0.13 + Math.abs(toe - 2) * m * 0.012, m * (0.02 - Math.abs(toe - 2) * 0.003), 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      // the cloak's hem, at the bottom edge of what you can see
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.5, h * 0.93 + Math.sin(bar * Math.PI) * m * 0.01, w, h);
      ctx.fill();
    }

    if (shot === 4) {
      sunRays(w * 0.5, h * 0.55, m * 0.2, 32);
      waves(h * 0.62, m * 0.035, 3, m * 0.05, 100);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, h * 0.76, w, h);
      dancer(ctx, w * 0.5, h * 0.78, m * 0.07, INK, bar);
      birds(6, 110, 1.3);
    }

    if (shot === 5) {
      // low sun, the SUV with the tailgate up, the ronin sitting beside it
      const sink = smooth(0, 1, u);
      sunRays(w * 0.62, h * (0.55 + 0.12 * sink), m * 0.14, 24);
      waves(h * 0.56, m * 0.03, 4, m * 0.02, 120);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.7);
      ctx.quadraticCurveTo(w * 0.5, h * 0.64, w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      suv(ctx, w * 0.3, h * 0.7, m * 0.04, INK, { glass: GOLD, dir: -1, open: 1 });
      ctx.save();
      ctx.translate(w * 0.45, h * 0.695);
      ctx.scale(1, 0.75);
      walker(ctx, 0, 0, m * 0.035, INK);
      ctx.restore();
      birds(3, 130);
    }
  },
};
