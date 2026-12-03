// Everlasting Light — devotion with grit: a promise to be the light that
// stays on for someone, sung over fuzz.
// STYLE: a two-block woodcut. Black ink carved with gouge strokes on cream
// paper, a second red block printed slightly off register; the print is
// re-pulled eight times a second, so every line shivers.
// STORY: the sun goes down and the road goes black. The ronin parks the SUV,
// hangs one lantern on the open tailgate and leaves it burning. Someone lost
// in the dark field follows the rays in; the two of them sway by the lamp;
// morning comes up behind a light that never went out.
//   0 a carved sun sets over hills (title)   1 night road, walking in the dark
//   2 the lantern hung on the tailgate       3 POV from inside the open tailgate: a stranger follows the rays
//   4 two figures sway by the lamp           5 dawn behind a lamp still burning
import { rnd, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const INK = '#141112', PAPER = '#e9e1cf', RED = '#b8322b';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#f3ecdc', accent: '#d94a3a', scrim: '#141112' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.08)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'When the light goes, keep walking anyway.' },
    { at: 0.32, until: 0.47, text: 'Hang one lamp and leave it burning.' },
    { at: 0.48, until: 0.63, text: 'Somebody out there is looking for exactly this.' },
    { at: 0.64, until: 0.81, text: 'Stay. It is warm enough for two.' },
    { at: 0.84, until: 0.97, text: 'It was never going to go out.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const j = (n) => (rnd(n, k) - 0.5) * m * 0.003; // the block never lands twice in the same place

    // a gouge: a tapered cut through the ink, showing paper
    const gouge = (x1, y1, x2, y2, wd, col = PAPER, seed = 0) => {
      const mx = (x1 + x2) / 2 + j(seed) * 2, my = (y1 + y2) / 2 + j(seed + 1) * 2;
      const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx + (nx / L) * wd, my + (ny / L) * wd, x2, y2);
      ctx.quadraticCurveTo(mx - (nx / L) * wd, my - (ny / L) * wd, x1, y1);
      ctx.fill();
    };
    // carve the inside of the current clip with rows of gouges
    const carve = (y0, y1, gap, wd, seed, wave = 0.01) => {
      for (let r = 0, y = y0; y < y1; r++, y += gap) {
        let x = -w * 0.05 + rnd(r, seed) * gap * 3;
        while (x < w * 1.05) {
          const len = m * (0.04 + rnd(r * 31 + Math.floor(x), seed + 1) * 0.12);
          const dy = Math.sin(x / w * 7 + r + seed) * m * wave;
          gouge(x, y + dy, x + len, y + dy + m * 0.004, wd, PAPER, r * 7 + seed);
          x += len + m * (0.01 + rnd(r, Math.floor(x) + seed) * 0.03);
        }
      }
    };
    // rays carved out of black, from a point
    const rays = (cx, cy, r0, r1, n, wd, seed, col = PAPER) => {
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * TAU + rnd(a, seed) * 0.05;
        const rr = r1 * (0.7 + 0.3 * rnd(a, seed + 1));
        gouge(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, wd, col, a + seed);
      }
    };
    const hills = (base, amp, seed, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-10, h + 10);
      for (let x = -10; x <= w + 10; x += w / 40) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x / w * 5 + seed)) * (0.7 + 0.3 * Math.sin(x / w * 13 + seed * 3)) + j(x));
      ctx.lineTo(w + 10, h + 10);
      ctx.fill();
    };
    const red = (fn) => {
      // the red block: printed a hair off register
      ctx.save();
      ctx.translate(m * 0.004, -m * 0.003);
      ctx.globalAlpha = 0.92;
      fn();
      ctx.restore();
    };
    const lamp = (x, y, s, glow) => {
      // the lantern's light: rays cut out of the night, then the red flame on top
      rays(x, y, s * 0.5, s * (4 + glow * 9) * (1 + 0.05 * beat), 34, m * 0.004, 900);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(x, y, s * (1.1 + 0.15 * beat), 0, TAU);
      ctx.fill();
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.ellipse(x, y, s * 0.55, s * 0.8, 0, 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = INK;
      ctx.fillRect(x - s * 0.6, y - s * 1.3, s * 1.2, s * 0.18);
    };
    const night = (stars = 60) => {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < stars; n++) {
        const x = rnd(n, 11) * w, y = rnd(n, 12) * h * 0.6, s = m * (0.002 + rnd(n, 13) * 0.004);
        gouge(x - s * 2, y, x + s * 2, y, s, PAPER, n);
        gouge(x, y - s * 2, x, y + s * 2, s, PAPER, n + 50);
      }
    };

    if (shot === 0) {
      // the sun goes down: a red disc, carved rays, black hills taking it
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      const sy = h * lerp(0.42, 0.66, u);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h * 0.74);
      ctx.clip();
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.6, sy, m * 0.17, 0, TAU);
        ctx.fill();
      });
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.006;
      for (let a = 0; a < 22; a++) {
        const ang = Math.PI + (a / 21) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(w * 0.6 + Math.cos(ang) * m * 0.22, sy + Math.sin(ang) * m * 0.22);
        ctx.lineTo(w * 0.6 + Math.cos(ang) * m * (0.3 + 0.08 * rnd(a, 3)), sy + Math.sin(ang) * m * (0.3 + 0.08 * rnd(a, 3)));
        ctx.stroke();
      }
      hills(h * 0.8, h * 0.16, 1, INK);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, h * 0.78, w, h);
      ctx.clip();
      carve(h * 0.84, h, m * 0.035, m * 0.004, 21);
      ctx.restore();
    }

    if (shot === 1) {
      // the road in the dark: only the edges of things are cut out
      night();
      hills(h * 0.62, h * 0.1, 4, '#221c1d');
      // the road narrowing to the horizon, carved as converging lines
      for (let n = -6; n <= 6; n++) gouge(w * 0.5 + n * m * 0.012, h * 0.62, w * 0.5 + n * m * 0.16, h * 1.02, m * 0.003, '#6a5a58', n + 70);
      for (let n = 0; n < 7; n++) {
        const z = ((n / 7 + u * 0.6 + t * 0.05) % 1), y = lerp(h * 0.64, h * 1.05, z * z);
        gouge(w * 0.5, y, w * 0.5, y + m * 0.03 * z * 2, m * 0.004 * (0.5 + z), PAPER, n);
      }
      const step = Math.sin(k * 0.9) * m * 0.004;
      // rim of paper around the figure, as if the cutter traced it
      ctx.fillStyle = PAPER;
      walker(ctx, w * 0.44, h * 0.8 + step, m * 0.072, PAPER);
      walker(ctx, w * 0.44, h * 0.8 + step, m * 0.066, INK);
    }

    if (shot === 2 || shot === 4) {
      // the camp: the SUV with its tailgate up and one lantern
      night(shot === 2 ? 30 : 50);
      hills(h * 0.7, h * 0.08, 7, '#1d1718');
      const glow = shot === 2 ? smooth(0, 0.5, u) : 1;
      const close = shot === 2;
      const sx = close ? w * 0.42 : w * 0.3, sy = close ? h * 0.86 : h * 0.78, ss = close ? m * 0.07 : m * 0.035;
      const lx = sx - ss * 4.9, ly = sy - ss * 3.0;
      if (glow > 0) lamp(lx, ly, ss * 0.55, glow);
      // the SUV, outlined in paper so it holds against the night
      suv(ctx, sx, sy, ss * 1.05, PAPER, { open: 1 });
      suv(ctx, sx, sy, ss, INK, { open: 1, glass: '#3a3132' });
      if (close) {
        // the ronin reaching up to hang it
        walker(ctx, lx + ss * 1.6, sy, ss * 0.95, PAPER);
        walker(ctx, lx + ss * 1.6, sy, ss * 0.88, INK);
      }
      if (shot === 4) {
        // close: two figures swaying by the lamp
        const cx = lx + m * 0.09;
        dancer(ctx, cx, sy, m * 0.036, PAPER, bar / 2);
        dancer(ctx, cx, sy, m * 0.033, INK, bar / 2);
        dancer(ctx, cx + m * 0.12, sy, m * 0.036, PAPER, bar / 2 + 1);
        dancer(ctx, cx + m * 0.12, sy, m * 0.033, INK, bar / 2 + 1);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sy + m * 0.01, w, h);
      ctx.clip();
      carve(sy + m * 0.03, h, m * 0.03, m * 0.0035, 33 + shot);
      ctx.restore();
    }

    if (shot === 3) {
      // through the ronin's eyes: sitting in the back of the SUV, looking out of the
      // open tailgate. The lamp hangs from the gate above; someone comes in from the field.
      night(70);
      hills(h * 0.6, h * 0.07, 12, '#241d1e');
      const fx = lerp(w * 0.8, w * 0.52, smooth(0.05, 1, u)), fs = lerp(m * 0.02, m * 0.05, smooth(0.05, 1, u));
      lamp(w * 0.5, h * 0.2, m * 0.03, 1);
      walker(ctx, fx, h * 0.62 + fs * 0.6, fs * 1.08, PAPER);
      walker(ctx, fx, h * 0.62 + fs * 0.6, fs, INK);
      // the frame of the open back: roof, pillars, the bed and the ronin's own boots
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.16, h * 0.1); ctx.lineTo(w * 0.12, h * 0.78); ctx.lineTo(0, h); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.84, h * 0.1); ctx.lineTo(w * 0.88, h * 0.78); ctx.lineTo(w, h); ctx.fill();
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h * 0.1);
      ctx.rect(0, h * 0.8, w, h);
      ctx.clip();
      carve(h * 0.02, h, m * 0.028, m * 0.003, 77, 0.004);
      ctx.restore();
      // a lit edge where the lamp catches the gate and the bed
      gouge(w * 0.12, h * 0.78, w * 0.88, h * 0.78, m * 0.004, PAPER, 300);
      gouge(w * 0.16, h * 0.1, w * 0.84, h * 0.1, m * 0.003, PAPER, 301);
      for (const d of [-1, 1]) {
        // the ronin's boots, dangling over the edge, swinging a little on the beat
        const bx = w * 0.5 + d * m * 0.09, by = h * 0.88 + Math.sin(bar * Math.PI + d) * m * 0.006;
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.ellipse(bx, by, m * 0.05, m * 0.085, d * 0.12, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2a2223';
        ctx.beginPath();
        ctx.ellipse(bx, by, m * 0.044, m * 0.078, d * 0.12, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 5) {
      // dawn: the paper shows through again; the lamp is still burning on the tailgate
      const day = smooth(0, 0.8, u);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.globalAlpha = 1 - day;
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.66, h * lerp(0.78, 0.5, day), m * 0.16, 0, TAU);
        ctx.fill();
      });
      hills(h * 0.76, h * 0.12, 9, INK);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, h * 0.7, w, h);
      ctx.clip();
      carve(h * 0.8, h, m * 0.03, m * 0.004, 55);
      ctx.restore();
      const sx = w * 0.3, sy = h * 0.74, ss = m * 0.03;
      suv(ctx, sx, sy, ss, INK, { open: 1, glass: '#6a5a58' });
      lamp(sx - ss * 4.9, sy - ss * 3.0, ss * 0.5, 0.25);
      walker(ctx, sx - ss * 2, sy, ss * 0.9, INK);
      walker(ctx, sx - ss * 0.6, sy, ss * 0.9, INK);
    }

    // the edition mark, pencilled in the margin
    ctx.fillStyle = shot === 0 || shot === 5 ? INK : PAPER;
    ctx.globalAlpha = 0.55;
    ctx.font = `italic ${m * 0.018}px Georgia, serif`;
    ctx.fillText(`${shot + 1}/6`, w * 0.04, h * 0.14);
    ctx.globalAlpha = 1;
  },
};
