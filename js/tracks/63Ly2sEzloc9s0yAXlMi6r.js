// Warm Water (Snakehips Remix) — the pull of someone you know will take you
// under, and wading in anyway. Cool on the surface, heat underneath.
// STYLE: sumi-e. Grey ink washes and dry-brush strokes on rice paper; when
// the ronin goes under, the ink turns vermilion and warm. A red seal stamp
// signs the last frame.
// STORY: a grey sea at night. The ronin leaves the SUV on the sand, looks
// down at their own feet stepping into the water, and goes under. Below, the
// grey warms into red, and they dance in it. They come up at dusk, warm.
//   0 one stroke becomes the horizon (title)   1 on the shore, the SUV behind, a pale moon
//   2 POV: own feet stepping into the water     3 under: the grey warms, ink blooms red
//   4 dancing in the warm water                 5 surfacing at dusk; the seal
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const PAPER = '#e9e6dc', INK = '#1d1d1f', RED = '#c2412b';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#f5f2ea', accent: '#e0663f', scrim: '#232323' },
  style: { fps: 12, overlay: 'watercolor', grade: 'contrast(1.05)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You can tell from the shore how deep it goes.' },
    { at: 0.32, until: 0.47, text: 'One step. Then the next one is easier.' },
    { at: 0.48, until: 0.63, text: 'Under the cold, it is warm. That is the trouble.' },
    { at: 0.64, until: 0.81, text: 'Stop fighting it. Move with it.' },
    { at: 0.84, until: 0.97, text: 'Out again, and still warm.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const { i: shot, u } = cut(p, MARKS);

    // a dry-brush stroke: many fine hairs, some running out of ink
    const brush = (x1, y1, x2, y2, wd, col, alpha, seed, bend = 0) => {
      const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      const hairs = 14;
      for (let hr = 0; hr < hairs; hr++) {
        const off = (hr / (hairs - 1) - 0.5) * wd, dry = rnd(hr, seed);
        if (dry < 0.12) continue;
        ctx.strokeStyle = mix(col, col, 0, alpha * (0.35 + 0.65 * dry));
        ctx.lineWidth = Math.max(0.6, wd / hairs * (0.8 + dry));
        ctx.lineCap = 'round';
        const end = 0.6 + 0.4 * rnd(hr, seed + 1);
        const ox = (nx / L) * off, oy = (ny / L) * off;
        ctx.beginPath();
        ctx.moveTo(x1 + ox, y1 + oy);
        ctx.quadraticCurveTo((x1 + x2) / 2 + ox + (nx / L) * bend, (y1 + y2) / 2 + oy + (ny / L) * bend,
          lerp(x1, x2, end) + ox, lerp(y1, y2, end) + oy);
        ctx.stroke();
      }
    };
    // a wash: a soft pool of diluted ink
    const wash = (x, y, rx, ry, col, alpha) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
      g.addColorStop(0, mix(col, col, 0, alpha));
      g.addColorStop(0.6, mix(col, col, 0, alpha * 0.5));
      g.addColorStop(1, mix(col, col, 0, 0));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / Math.max(rx, ry));
      ctx.translate(-x, -y);
      ctx.fillStyle = g;
      ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
      ctx.restore();
    };
    const paper = (warm = 0) => {
      ctx.fillStyle = mix(PAPER, '#f0c9a4', warm);
      ctx.fillRect(0, 0, w, h);
    };
    const waves = (y0, rows, col, alpha, seed, sway = 1) => {
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * (h - y0) / rows * (0.6 + r * 0.08);
        for (let n = 0; n < 6; n++) {
          const x = ((rnd(r * 9 + n, seed) * w * 1.3 + t * m * 0.02 * sway * (r + 1)) % (w * 1.3)) - w * 0.15;
          brush(x, y, x + m * (0.08 + 0.1 * rnd(n, r)), y + m * 0.004, m * (0.006 + r * 0.002), col, alpha, r * 31 + n + seed, -m * 0.01);
        }
      }
    };

    if (shot === 0) {
      // one stroke drawn across the paper becomes the horizon; mist below it
      paper();
      const reach = smooth(0.05, 0.7, u);
      brush(w * 0.08, h * 0.55, w * (0.08 + 0.84 * reach), h * 0.54, m * 0.03, INK, 0.9, 3, m * 0.01);
      wash(w * 0.5, h * 0.7, w * 0.6, h * 0.12, '#7c7c7c', 0.25 * reach);
      waves(h * 0.62, 5, '#5e5e5e', 0.5 * smooth(0.4, 1, u), 1);
    }

    if (shot === 1) {
      // the shore: moon, sea in grey strokes, the SUV left on the sand, the ronin facing the water
      paper();
      wash(w * 0.72, h * 0.22, m * 0.09, m * 0.09, '#b9b9b9', 0.6);
      ctx.strokeStyle = mix(INK, INK, 0, 0.5);
      ctx.lineWidth = m * 0.003;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.22, m * 0.06, 0, TAU);
      ctx.stroke();
      brush(0, h * 0.5, w, h * 0.5, m * 0.012, INK, 0.7, 5);
      wash(w * 0.5, h * 0.6, w * 0.7, h * 0.12, '#5e5e5e', 0.35);
      waves(h * 0.53, 6, '#464646', 0.6, 7);
      // the sand: a pale wash, a dry-brush edge
      wash(w * 0.4, h * 0.95, w * 0.8, h * 0.2, '#a0a0a0', 0.4);
      brush(-w * 0.05, h * 0.8, w * 1.05, h * 0.76, m * 0.02, '#464646', 0.5, 9, m * 0.02);
      suv(ctx, w * 0.2, h * 0.82, m * 0.03, mix(INK, PAPER, 0.35), { open: 0 });
      walker(ctx, w * 0.56, h * 0.8, m * 0.05, INK);
    }

    if (shot === 2) {
      // through the ronin's eyes: looking down at their own feet stepping into the water
      paper();
      wash(w * 0.5, h * 0.5, w * 0.7, h * 0.6, '#7c7c7c', 0.35);
      const deep = smooth(0, 1, u);
      // looking down: knees at the bottom of the frame, shins running up to the feet
      const wl = lerp(h * 0.2, h * 0.68, deep); // the water creeping toward the knees
      ctx.fillStyle = mix('#7c7c7c', '#7c7c7c', 0, 0.3);
      ctx.fillRect(0, wl, w, h - wl);
      const stepN = Math.floor(u * 4);
      for (const d of [-1, 1]) {
        const fwd = (stepN + (d > 0 ? 1 : 0)) % 2 ? -m * 0.05 : 0;
        const kx = w * 0.5 + d * m * 0.17, fx = w * 0.5 + d * m * 0.1, fy = h * 0.42 + fwd;
        // the shin: wide at the knee, narrowing to the ankle
        ctx.fillStyle = mix(INK, INK, 0, 0.88);
        ctx.beginPath();
        ctx.moveTo(kx - m * 0.08, h * 1.02);
        ctx.lineTo(fx - m * 0.035, fy + m * 0.05);
        ctx.lineTo(fx + m * 0.035, fy + m * 0.05);
        ctx.lineTo(kx + m * 0.08, h * 1.02);
        ctx.fill();
        brush(kx - d * m * 0.08, h * 1.02, fx - d * m * 0.03, fy + m * 0.06, m * 0.02, PAPER, 0.25, 20 + d);
        // the foot, pointing away, a single loaded stroke
        brush(fx, fy + m * 0.04, fx + d * m * 0.01, fy - m * 0.09, m * 0.075, INK, 0.95, 30 + d, d * m * 0.01);
        // rings spreading where each foot breaks the surface
        for (let r = 0; r < 3; r++) {
          const age = ((t * 0.7 + r / 3 + (d > 0 ? 0.5 : 0)) % 1);
          ctx.strokeStyle = mix(INK, INK, 0, 0.5 * (1 - age));
          ctx.lineWidth = m * 0.004 * (1 - age);
          ctx.beginPath();
          ctx.ellipse(fx, fy, m * (0.06 + age * 0.25), m * (0.02 + age * 0.08), 0, 0, TAU);
          ctx.stroke();
        }
      }
      // the water line moving up the legs, grey and see-through
      ctx.fillStyle = mix('#5e5e5e', '#5e5e5e', 0, 0.4);
      ctx.fillRect(0, 0, w, wl);
      waves(Math.max(0, wl - h * 0.25), 3, '#232323', 0.5, 40, 2);
      brush(0, wl, w, wl + m * 0.005, m * 0.008, INK, 0.7, 44, m * 0.01);
    }

    if (shot === 3 || shot === 4) {
      // under the surface: the grey warms toward vermilion from below
      const warm = shot === 3 ? smooth(0.1, 1, u) : 1;
      paper(warm * 0.6);
      wash(w * 0.5, h * 0.2, w * 0.9, h * 0.3, '#464646', 0.6 * (1 - warm * 0.6));
      // light from the surface, a few long strokes
      for (let n = 0; n < 6; n++) {
        const x = w * (0.15 + n * 0.14) + Math.sin(t * 0.4 + n) * m * 0.02;
        brush(x, -h * 0.05, x + m * 0.08, h * 0.7, m * 0.04, mix('#ffffff', '#ffe0c0', warm), 0.25, 50 + n);
      }
      // ink clouds bloom red in the water, swelling on the beat
      for (let n = 0; n < 9; n++) {
        const x = w * rnd(n, 60), y = h * (0.3 + rnd(n, 61) * 0.6) - t * m * 0.01 * (1 + rnd(n, 62));
        const yy = ((y % h) + h) % h;
        const r = m * (0.06 + rnd(n, 63) * 0.12) * (1 + 0.15 * beat) * (0.3 + warm);
        wash(x, yy, r, r * 0.8, n % 3 ? RED : '#e0663f', 0.35 * warm);
      }
      // bubbles
      for (let n = 0; n < 22; n++) {
        const life = (t * (0.15 + rnd(n, 70) * 0.2) + rnd(n, 71)) % 1;
        ctx.strokeStyle = mix(INK, INK, 0, 0.45 * (1 - life));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(w * rnd(n, 72) + Math.sin(t + n) * m * 0.01, h * (1 - life), m * (0.004 + rnd(n, 73) * 0.008), 0, TAU);
        ctx.stroke();
      }
      if (shot === 3) {
        // sinking slowly, arms loose
        ctx.save();
        ctx.translate(w * 0.5, lerp(h * 0.4, h * 0.62, u));
        ctx.rotate(0.3 + Math.sin(t * 0.6) * 0.1);
        walker(ctx, 0, m * 0.08, m * 0.05, INK);
        ctx.restore();
      } else {
        // dancing in it: drifting, turning, ink trailing from the cloak
        const cx = w * 0.5 + Math.sin(t * 0.5) * m * 0.08, cy = h * 0.66 + Math.sin(bar * Math.PI / 2) * m * 0.02;
        for (let n = 1; n < 6; n++) wash(cx - n * m * 0.03 * Math.sin(t), cy - m * 0.08 + n * m * 0.01, m * 0.04, m * 0.03, RED, 0.12);
        dancer(ctx, cx, cy, m * 0.055, INK, bar / 2);
      }
    }

    if (shot === 5) {
      // dusk: a warm sea, the ronin standing in the shallows, the SUV on the sand, the seal
      paper(0.5);
      wash(w * 0.62, h * 0.42, m * 0.12, m * 0.12, RED, 0.8);
      brush(0, h * 0.48, w, h * 0.48, m * 0.01, INK, 0.6, 80);
      wash(w * 0.62, h * 0.55, m * 0.1, m * 0.25, RED, 0.25);
      waves(h * 0.5, 6, '#7a3b2a', 0.45, 81);
      brush(-w * 0.05, h * 0.84, w * 1.05, h * 0.8, m * 0.03, '#4a2a22', 0.5, 85, m * 0.02);
      suv(ctx, w * 0.2, h * 0.84, m * 0.032, mix(INK, '#7a3b2a', 0.3), { open: 1 });
      const rise = smooth(0, 0.6, u);
      walker(ctx, w * 0.56, h * lerp(0.72, 0.68, rise), m * 0.045, INK);
      ctx.fillStyle = mix('#5e5e5e', '#7a3b2a', 0.5, 0.5);
      ctx.fillRect(w * 0.5, h * 0.7, m * 0.12, m * 0.012);
      // the seal: a red square stamp, slightly uneven
      const sx = w * 0.88, sy = h * 0.2, ss = m * 0.06;
      ctx.fillStyle = mix(RED, RED, 0, 0.88 * smooth(0.3, 0.5, u));
      ctx.fillRect(sx, sy, ss, ss);
      ctx.fillStyle = mix('#f0c9a4', '#f0c9a4', 0, 0.9 * smooth(0.3, 0.5, u));
      ctx.fillRect(sx + ss * 0.2, sy + ss * 0.2, ss * 0.14, ss * 0.6);
      ctx.fillRect(sx + ss * 0.46, sy + ss * 0.2, ss * 0.34, ss * 0.14);
      ctx.fillRect(sx + ss * 0.46, sy + ss * 0.5, ss * 0.34, ss * 0.12);
      ctx.fillRect(sx + ss * 0.6, sy + ss * 0.2, ss * 0.12, ss * 0.6);
    }
    void k;
  },
};
