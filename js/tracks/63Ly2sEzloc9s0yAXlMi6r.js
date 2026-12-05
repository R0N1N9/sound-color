// Warm Water (Snakehips Remix) — the pull of someone you know will take you
// under, and wading in anyway. Cool on the surface, heat underneath.
// STYLE: sumi-e. Grey ink washes and dry-brush strokes on rice paper; when
// the ronin goes under, the ink turns vermilion and warm. A red seal stamp
// signs the last frame. Phrases change with a sweep of the loaded brush.
// STORY: a grey sea at night. The ronin is camped by the SUV on the sand and
// keeps watching one warm light out on the water. They walk down, look at
// their own feet going in, and sink. The current fights them; they stop
// fighting and dance in the red. They come up at dusk, warm, and the seal
// signs it.
//   0 one stroke becomes the horizon (title)  1 night shore, the SUV, a pale moon
//   2 camp: tailgate up, a light on the water 3 walking down to the edge, own feet on sand
//   4 POV: own feet stepping into the water   5 under: the grey warms
//   6 the current pulls; swimming for the top 7 letting go: moving with it
//   8 climax: dancing in the red              9 surfacing at dusk
//   10 coda: on the tailgate; the seal
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const PAPER = '#e9e6dc', INK = '#1d1d1f', RED = '#c2412b', ORANGE = '#e0663f';
const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.42, 0.52, 0.62, 0.71, 0.85, 0.93];

export default {
  kind: '2d',
  look: { fg: '#f5f2ea', accent: '#e0663f', scrim: '#232323' },
  style: { fps: 12, overlay: 'watercolor', grade: 'contrast(1.05)', type: 'hand', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'You can tell from the shore how deep it goes.' },
    { at: 0.14, until: 0.235, text: 'One warm light out there, and it keeps calling.' },
    { at: 0.24, until: 0.325, text: 'Only as far as the edge. Only to look.' },
    { at: 0.33, until: 0.415, text: 'One step. Then the next one is easier.' },
    { at: 0.42, until: 0.515, text: 'Under the cold, it is warm. That is the trouble.' },
    { at: 0.52, until: 0.615, text: 'Part of you still swims for the top.' },
    { at: 0.62, until: 0.705, text: 'Stop fighting it. Move with it.' },
    { at: 0.71, until: 0.845, text: 'All the way in. Every part of you.' },
    { at: 0.85, until: 0.925, text: 'Out again, and still warm.' },
    { at: 0.93, until: 0.99, text: 'Keep the heat. Remember the depth.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, energy = 0.8 } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    // cut every 8 beats; every 4 in the build and the climax
    const fast = ch === 8 || (ch === 7 && u > 0.5) || (ch === 6 && u > 0.6);
    const run = every(f, fast ? 4 : 8), k = run.i;
    const punch = 0.5 + 0.5 * energy;

    // a dry-brush stroke: many fine hairs, some running out of ink
    const brush = (x1, y1, x2, y2, wd, col, alpha, seed, bend = 0) => {
      const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      const hairs = 12;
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
      if (alpha <= 0.002) return;
      const R = Math.max(rx, ry);
      const g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, mix(col, col, 0, alpha));
      g.addColorStop(0.6, mix(col, col, 0, alpha * 0.5));
      g.addColorStop(1, mix(col, col, 0, 0));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx / R, ry / R);
      ctx.translate(-x, -y);
      ctx.fillStyle = g;
      ctx.fillRect(x - R, y - R, R * 2, R * 2);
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
    // a framing: look at (cx, cy) with zoom z; always drifting a little, pushing in through the cut
    const cam = (cx, cy, z, fn, drift = 1) => {
      const zz = z * (1 + 0.04 * run.u * drift + 0.012 * beat * punch);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(zz, zz);
      ctx.translate(-cx - Math.sin(t * 0.37) * m * 0.012 * drift, -cy - Math.cos(t * 0.29) * m * 0.008 * drift);
      fn();
      ctx.restore();
    };
    // the walking ronin: one step per beat, a bob and a lean
    const stepper = (x, y, s, col) => {
      const st = Math.abs(Math.sin(Math.PI * bar));
      ctx.save();
      ctx.translate(x, y - st * s * 0.18);
      ctx.rotate(0.05 + Math.sin(Math.PI * bar) * 0.04);
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    const sitter = (x, y, s, col, sway = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.scale(1, 0.72);
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };

    // ---- the shore: moon or dusk sun, the sea, the sand, the camp ----
    const shore = ({ warm = 0, gate = 0, lure = 0, who = 'stand', rx = 0.56, ry = 0.8 }) => {
      if (warm < 0.5) {
        wash(w * 0.72, h * 0.22, m * 0.09, m * 0.09, '#b9b9b9', 0.6 * (1 - warm));
        ctx.strokeStyle = mix(INK, INK, 0, 0.5 * (1 - warm));
        ctx.lineWidth = m * 0.003;
        ctx.beginPath();
        ctx.arc(w * 0.72, h * 0.22, m * 0.06, 0, TAU);
        ctx.stroke();
      } else {
        wash(w * 0.62, h * 0.42, m * 0.12, m * 0.12, RED, 0.8 * warm);
        wash(w * 0.62, h * 0.56, m * 0.1, m * 0.25, RED, 0.25 * warm);
      }
      brush(-w * 0.1, h * 0.5, w * 1.1, h * 0.5, m * 0.012, INK, 0.7, 5);
      // sea mist blowing along the shore
      for (let n = 0; n < 3; n++) {
        const mx = ((t * 0.06 + n / 3) % 1) * w * 1.6 - w * 0.3;
        wash(mx, h * (0.45 + n * 0.12), w * 0.3, h * 0.1, warm > 0.5 ? '#c07a5a' : '#8a8a8a', 0.35);
      }
      wash(w * 0.5, h * 0.6, w * 0.7, h * 0.12, warm > 0.5 ? '#7a3b2a' : '#5e5e5e', 0.35);
      waves(h * 0.53, 5, warm > 0.5 ? '#7a3b2a' : '#464646', 0.55, 7);
      // the light on the water, pulsing on the beat
      if (lure > 0) {
        const lx = w * 0.82, ly = h * 0.57;
        wash(lx, ly, m * 0.05 * (1 + beat * 0.6), m * 0.02 * (1 + beat * 0.6), ORANGE, 0.7 * lure);
        for (let n = 0; n < 4; n++) brush(lx - m * 0.04, ly + n * m * 0.018 + m * 0.02, lx + m * 0.04, ly + n * m * 0.018 + m * 0.02, m * 0.006, RED, 0.5 * lure * (1 - n / 4), 90 + n);
      }
      // a wave rolls up the sand on every beat
      const sw = bar % 1;
      brush(-w * 0.1, lerp(h * 0.66, h * 0.73, Math.sqrt(sw)), w * 1.1, lerp(h * 0.66, h * 0.73, Math.sqrt(sw)) + m * 0.01, m * 0.012, warm > 0.5 ? '#7a3b2a' : '#5e5e5e', 0.55 * (1 - sw), 11 + (f.n % 5));
      wash(w * 0.4, h * 0.95, w * 0.8, h * 0.2, warm > 0.5 ? '#c07a5a' : '#a0a0a0', 0.4);
      brush(-w * 0.1, h * 0.8, w * 1.1, h * 0.76, m * 0.02, warm > 0.5 ? '#4a2a22' : '#464646', 0.5, 9, m * 0.02);
      suv(ctx, w * 0.2, h * 0.82, m * 0.03, mix(INK, warm > 0.5 ? '#7a3b2a' : PAPER, 0.3), { open: gate });
      if (gate > 0.5) {
        // a lamp hung from the open tailgate, swinging on the beat
        const lx = w * 0.2 - m * 0.18, ly = h * 0.82 - m * 0.13, sx = Math.sin(Math.PI * bar) * m * 0.01;
        wash(lx + sx, ly, m * 0.05, m * 0.05, '#f0b060', 0.5 + 0.2 * beat);
      }
      const s = m * 0.05;
      if (who === 'stand') walker(ctx, w * rx, h * ry, s, INK);
      if (who === 'walk') {
        // footprints behind, one per beat
        for (let n = 1; n < 8; n++) {
          const fx = w * rx - n * m * 0.035;
          ctx.fillStyle = mix(INK, INK, 0, 0.35 * (1 - n / 8));
          ctx.beginPath();
          ctx.ellipse(fx, h * ry + (n % 2 ? m * 0.006 : -m * 0.004), m * 0.007, m * 0.003, 0, 0, TAU);
          ctx.fill();
        }
        stepper(w * rx, h * ry, s, INK);
      }
      if (who === 'sit') sitter(w * 0.2 - m * 0.15, h * 0.82 - m * 0.02, m * 0.045, INK, Math.sin(Math.PI * bar / 2) * 0.05);
    };

    // ---- looking back at the shore from the water ----
    const fromSea = ({ warm = 0, who = 'stand', gate = 0 }) => {
      paper(warm * 0.5);
      const dk = warm > 0.5 ? '#7a3b2a' : '#5e5e5e';
      // dunes and the dark line of the land, the camp on it
      wash(w * 0.5, h * 0.36, w * 0.8, h * 0.14, dk, 0.45);
      brush(-w * 0.1, h * 0.4, w * 1.1, h * 0.37, m * 0.05, INK, 0.6, 33, -m * 0.04);
      brush(-w * 0.1, h * 0.47, w * 1.1, h * 0.47, m * 0.012, INK, 0.7, 34);
      suv(ctx, w * 0.34, h * 0.465, m * 0.02, INK, { open: gate });
      if (gate > 0.5) wash(w * 0.34 - m * 0.11, h * 0.4, m * 0.05, m * 0.05, '#f0b060', 0.5 + 0.3 * rnd(f.n, 50));
      if (who === 'stand') walker(ctx, w * 0.56, h * 0.47, m * 0.035, INK);
      if (who === 'walk') stepper(w * lerp(0.44, 0.62, u), h * 0.47, m * 0.035, INK);
      if (who === 'sit') sitter(w * 0.34 - m * 0.1, h * 0.465, m * 0.03, INK);
      // the sea between us and them, darker toward the lens
      const g = ctx.createLinearGradient(0, h * 0.5, 0, h);
      g.addColorStop(0, mix(dk, dk, 0, 0.1));
      g.addColorStop(1, mix(dk, dk, 0, 0.55));
      ctx.fillStyle = g;
      ctx.fillRect(0, h * 0.5, w, h * 0.5);
      for (let n = 0; n < 3; n++) {
        const mx = ((t * 0.07 + n / 3) % 1) * w * 1.6 - w * 0.3;
        wash(mx, h * (0.25 + n * 0.25), w * 0.3, h * 0.12, warm > 0.5 ? '#c07a5a' : '#8a8a8a', 0.35);
      }
      waves(h * 0.54, 5, warm > 0.5 ? '#4a2a22' : '#2a2a2a', 0.7, 41, 2.5);
      // a swell rises toward the lens on each beat and breaks
      const sw = (bar + 0.6) % 1, cy = lerp(h * 1.0, h * 0.62, sw);
      brush(-w * 0.1, cy, w * 1.1, cy - m * 0.03, m * 0.09 * (1 - sw * 0.6), INK, 0.55 * (1 - sw * 0.7), 44 + (f.n % 3), m * 0.05);
      wash(w * (0.2 + rnd(Math.floor(bar + 0.6), 45) * 0.6), cy, m * 0.4, m * 0.08, '#ffffff', 0.7 * (1 - sw));
    };

    // ---- POV: looking down at their own feet; deep is the water up the shins ----
    const feet = ({ deep = 0, sand = false }) => {
      paper();
      wash(w * 0.5, h * 0.5, w * 0.7, h * 0.6, sand ? '#a0a0a0' : '#7c7c7c', 0.35);
      if (sand) {
        // sand streaming under the feet, a print left on every step
        for (let n = 0; n < 14; n++) {
          const z = ((n / 14 + bar * 0.125) % 1);
          brush(w * rnd(n, 3) - m * 0.1, h * z * 1.1 - h * 0.05, w * rnd(n, 3) + m * 0.1, h * z * 1.1 - h * 0.05 + m * 0.003, m * 0.006, '#5e5e5e', 0.35, 70 + n);
        }
        for (let n = 0; n < 6; n++) {
          const side = (f.n - n) % 2 ? 1 : -1, y = h * 0.42 + (n + (bar % 1)) * h * 0.14;
          ctx.fillStyle = mix(INK, INK, 0, 0.3 * (1 - n / 6));
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + side * m * 0.1, y, m * 0.028, m * 0.05, 0, 0, TAU);
          ctx.fill();
        }
        // the foam line arriving at the top of frame on each beat
        const sw = bar % 1;
        brush(-w * 0.1, h * 0.05 + sw * h * 0.15, w * 1.1, h * 0.05 + sw * h * 0.15, m * 0.02, '#464646', 0.6 * (1 - sw), 77);
      }
      const wl = lerp(h * 0.15, h * 0.72, deep);
      if (!sand) {
        ctx.fillStyle = mix('#7c7c7c', '#7c7c7c', 0, 0.3);
        ctx.fillRect(0, wl, w, h - wl);
      }
      for (const d of [-1, 1]) {
        // one foot lifts on each beat, alternating
        const lift = (f.n % 2 === (d > 0 ? 1 : 0)) ? Math.sin(Math.PI * (bar % 1)) : 0;
        const kx = w * 0.5 + d * m * 0.17, fx = w * 0.5 + d * m * 0.1, fy = h * 0.42 - lift * m * 0.07;
        ctx.fillStyle = mix(INK, INK, 0, 0.88);
        ctx.beginPath();
        ctx.moveTo(kx - m * 0.08, h * 1.02);
        ctx.lineTo(fx - m * 0.035, fy + m * 0.05);
        ctx.lineTo(fx + m * 0.035, fy + m * 0.05);
        ctx.lineTo(kx + m * 0.08, h * 1.02);
        ctx.fill();
        brush(kx - d * m * 0.08, h * 1.02, fx - d * m * 0.03, fy + m * 0.06, m * 0.02, PAPER, 0.25, 20 + d);
        brush(fx, fy + m * 0.04, fx + d * m * 0.01, fy - m * 0.09, m * 0.075, INK, 0.95, 30 + d, d * m * 0.01);
        if (!sand) {
          // a ring from each footfall, one per beat
          for (let r = 0; r < 3; r++) {
            const age = ((bar % 2) / 2 + r / 3 + (d > 0 ? 0.5 : 0)) % 1;
            ctx.strokeStyle = mix(INK, INK, 0, 0.5 * (1 - age));
            ctx.lineWidth = m * 0.004 * (1 - age);
            ctx.beginPath();
            ctx.ellipse(fx, fy + m * 0.04, m * (0.06 + age * 0.25), m * (0.02 + age * 0.08), 0, 0, TAU);
            ctx.stroke();
          }
        }
      }
      if (!sand) {
        ctx.fillStyle = mix('#5e5e5e', '#5e5e5e', 0, 0.4);
        ctx.fillRect(0, 0, w, wl);
        waves(Math.max(0, wl - h * 0.25), 3, '#232323', 0.5, 40, 2);
        brush(-w * 0.1, wl, w * 1.1, wl + m * 0.005, m * 0.008, INK, 0.7, 44, m * 0.01);
      }
    };

    // ---- under the surface ----
    // mode: 'sink' | 'fight' | 'drift' | 'dance'; swirl: the current; heat: how red the ink blooms
    const under = ({ warm = 1, mode = 'sink', swirl = 0, heat = 1, x = 0.5, y = 0.6, s = 0.055 }) => {
      paper(warm * 0.6);
      wash(w * 0.5, h * 0.12, w * 0.9, h * 0.3, '#464646', 0.6 * (1 - warm * 0.6));
      for (let n = 0; n < 6; n++) {
        const lx = w * (0.15 + n * 0.14) + Math.sin(t * 0.4 + n) * m * 0.02;
        brush(lx, -h * 0.05, lx + m * 0.08, h * 0.7, m * 0.04, mix('#ffffff', '#ffe0c0', warm), 0.25, 50 + n);
      }
      // the current: spiral strokes turning around the figure
      if (swirl > 0) {
        for (let n = 0; n < 10; n++) {
          const a0 = n * 0.63 + t * 0.9 * swirl, r0 = m * (0.12 + n * 0.035);
          brush(w * x + Math.cos(a0) * r0, h * y + Math.sin(a0) * r0 * 0.7, w * x + Math.cos(a0 + 1.2) * r0, h * y + Math.sin(a0 + 1.2) * r0 * 0.7,
            m * 0.012, n % 3 ? INK : RED, 0.4 * swirl, 120 + n, r0 * 0.2);
        }
      }
      // ink clouds bloom in the water, swelling on the beat
      for (let n = 0; n < 9; n++) {
        const bx = w * rnd(n, 60) + Math.sin(t * 0.3 + n) * m * 0.05, by = h * (0.3 + rnd(n, 61) * 0.6) - t * m * 0.03 * (1 + rnd(n, 62));
        const yy = ((by % h) + h) % h;
        const r = m * (0.06 + rnd(n, 63) * 0.12) * (1 + 0.25 * beat * punch) * (0.3 + warm);
        wash(bx, yy, r, r * 0.8, n % 3 ? RED : ORANGE, 0.35 * warm * heat);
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
      const cx = w * x, cy = h * y, S = m * s;
      if (mode === 'sink') {
        ctx.save();
        ctx.translate(cx, cy + Math.sin(Math.PI * bar / 2) * m * 0.01);
        ctx.rotate(0.3 + Math.sin(t * 0.6) * 0.1);
        walker(ctx, 0, S * 1.5, S, INK);
        ctx.restore();
      } else if (mode === 'fight') {
        // tumbling in the current, kicking on every beat
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(t * 1.3) * 0.9 + beat * 0.3);
        walker(ctx, 0, S * 1.5, S, INK);
        ctx.strokeStyle = INK;
        ctx.lineWidth = S * 0.16;
        ctx.lineCap = 'round';
        for (const d of [-1, 1]) {
          const reach = Math.sin(Math.PI * bar + (d > 0 ? 0 : 1)) * 0.6;
          ctx.beginPath();
          ctx.moveTo(d * 0.3 * S, -0.6 * S);
          ctx.lineTo(d * (0.6 + reach * 0.3) * S, (-2.2 - reach) * S);
          ctx.stroke();
        }
        ctx.restore();
      } else if (mode === 'drift') {
        const cy2 = cy + Math.sin(Math.PI * bar / 2) * m * 0.015;
        for (let n = 1; n < 5; n++) wash(cx - n * m * 0.03 * Math.sin(t), cy2 - S * 1.6 + n * m * 0.01, m * 0.04, m * 0.03, RED, 0.1 * heat);
        dancer(ctx, cx, cy2, S, INK, bar / 2);
      } else {
        // dancing: a red trail streaming off the cloak, a hit on every beat
        const cx2 = cx + Math.sin(t * 0.5) * m * 0.06, cy2 = cy + Math.sin(bar * Math.PI / 2) * m * 0.02;
        for (let n = 1; n < 7; n++) wash(cx2 - n * m * 0.035 * Math.sin(t * 0.8), cy2 - S * 1.6 + n * m * 0.012, m * 0.045, m * 0.03, RED, 0.16 * heat);
        dancer(ctx, cx2, cy2, S, INK, bar);
        wash(cx2, cy2 - S * 1.6, S * 3 * (1 + beat), S * 3 * (1 + beat), ORANGE, 0.25 * beat * heat);
      }
    };

    // ---- POV under: looking up at the surface, own hands reaching ----
    const lookUp = ({ warm = 0.5, far = 0, spin = 0 }) => {
      paper(warm * 0.6);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(spin);
      ctx.translate(-w / 2, -h / 2);
      // the surface: a bright, broken circle overhead; further away as the current wins
      const R = m * lerp(0.45, 0.12, far) * (1 + 0.04 * beat);
      wash(w * 0.5, h * 0.3, R * 1.6, R * 1.2, '#ffffff', 0.9);
      for (let n = 0; n < 8; n++) {
        const a = (n / 8) * TAU + t * 0.2;
        brush(w * 0.5 + Math.cos(a) * R, h * 0.3 + Math.sin(a) * R * 0.7, w * 0.5 + Math.cos(a + 0.6) * R, h * 0.3 + Math.sin(a + 0.6) * R * 0.7, m * 0.01, '#464646', 0.5, 140 + n);
      }
      for (let n = 0; n < 9; n++) {
        const r = m * (0.06 + rnd(n, 63) * 0.12) * (1 + 0.2 * beat);
        wash(w * rnd(n, 160), h * (0.5 + rnd(n, 161) * 0.5), r, r * 0.8, n % 2 ? RED : '#5e5e5e', 0.3 * warm);
      }
      ctx.restore();
      // bubbles from their own breath, rising past
      for (let n = 0; n < 14; n++) {
        const life = (bar * 0.12 + rnd(n, 171)) % 1;
        ctx.strokeStyle = mix(INK, INK, 0, 0.5 * (1 - life));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(w * (0.45 + rnd(n, 172) * 0.1) + Math.sin(t * 2 + n) * m * 0.02, h * (1 - life * 1.1), m * (0.006 + rnd(n, 173) * 0.01), 0, TAU);
        ctx.stroke();
      }
      // hands reaching up, one stroke each, pulling on alternate beats
      for (const d of [-1, 1]) {
        const pull = (f.n % 2 === (d > 0 ? 0 : 1)) ? Math.sin(Math.PI * (bar % 1)) : 0;
        const hx = w * 0.5 + d * m * (0.25 - pull * 0.08), hy = h * (0.55 - pull * 0.12);
        brush(w * 0.5 + d * m * 0.5, h * 1.1, hx, hy, m * 0.07, INK, 0.9, 150 + d, d * m * 0.05);
        wash(hx, hy, m * 0.035, m * 0.045, INK, 0.9);
      }
    };

    // ---- the climax POV: spinning, the red turning around them ----
    const whirl = () => {
      paper(0.7);
      const spin = t * 0.8 + bar * 0.15;
      for (let n = 0; n < 14; n++) {
        const a = spin + n * 0.45, r = m * (0.1 + (n % 7) * 0.08) * (1 + 0.2 * beat);
        wash(w / 2 + Math.cos(a) * r * 1.4, h / 2 + Math.sin(a) * r, m * 0.08 * (1 + beat * 0.5), m * 0.06, n % 3 ? RED : ORANGE, 0.45);
        brush(w / 2 + Math.cos(a) * r * 1.4, h / 2 + Math.sin(a) * r, w / 2 + Math.cos(a + 0.5) * r * 1.4, h / 2 + Math.sin(a + 0.5) * r, m * 0.015, INK, 0.5, 180 + n, r * 0.1);
      }
      // own arms flung out at the edges of frame
      for (const d of [-1, 1]) {
        const lift = Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI)) * 0.15;
        brush(w * 0.5 + d * m * 0.2, h * 1.1, w * 0.5 + d * w * 0.55, h * (0.75 - lift), m * 0.08, INK, 0.9, 190 + d, -m * 0.04);
      }
    };

    // ---- inserts ----
    const moonOnWater = (warm = 0) => {
      paper(warm * 0.5);
      wash(w / 2, h / 2, w * 0.8, h * 0.6, warm > 0.5 ? '#7a3b2a' : '#5e5e5e', 0.45);
      // the moon's reflection, broken into strokes that shiver on the beat
      for (let n = 0; n < 12; n++) {
        const y = h * (0.15 + n * 0.065), half = m * (0.12 - Math.abs(n - 5.5) * 0.012) * (1 + 0.15 * beat);
        const off = Math.sin(t * 2 + n * 0.9) * m * 0.03 + (rnd(n, f.n) - 0.5) * m * 0.02 * beat;
        brush(w / 2 - half + off, y, w / 2 + half + off, y + m * 0.003, m * 0.012, warm > 0.5 ? ORANGE : '#ffffff', 0.9, 200 + n);
      }
      waves(h * 0.05, 8, '#232323', 0.45, 207, 1.5);
      // a cloud slides across the moon and off again
      wash(((t * 0.09) % 1) * w * 1.8 - w * 0.4, h * 0.45, w * 0.35, h * 0.35, '#3a3a3a', 0.4);
    };
    const seal = (x, y, ss, a) => {
      ctx.fillStyle = mix(RED, RED, 0, 0.88 * a);
      ctx.fillRect(x, y, ss, ss);
      ctx.fillStyle = mix('#f0c9a4', '#f0c9a4', 0, 0.9 * a);
      ctx.fillRect(x + ss * 0.2, y + ss * 0.2, ss * 0.14, ss * 0.6);
      ctx.fillRect(x + ss * 0.46, y + ss * 0.2, ss * 0.34, ss * 0.14);
      ctx.fillRect(x + ss * 0.46, y + ss * 0.5, ss * 0.34, ss * 0.12);
      ctx.fillRect(x + ss * 0.6, y + ss * 0.2, ss * 0.12, ss * 0.6);
    };

    // ======== the chapters ========
    const RX = w * 0.56, RY = h * 0.8, rk = k % 4;
    if (ch === 0) {
      paper();
      const reach = smooth(0.05, 0.7, u);
      brush(w * 0.08, h * 0.55, w * (0.08 + 0.84 * reach), h * 0.54, m * 0.03, INK, 0.9, 3, m * 0.01);
      wash(w * (0.5 + 0.25 * Math.sin(t * 0.5)), h * 0.72, w * 0.5, h * 0.16, '#7c7c7c', 0.2 + 0.25 * reach);
      wash(w * (0.5 - 0.3 * Math.sin(t * 0.33)), h * 0.3, w * 0.4, h * 0.14, '#9a9a9a', 0.25);
      waves(h * 0.6, 5, '#5e5e5e', 0.25 + 0.4 * smooth(0.3, 1, u), 1, 3);
      // a drop of grey lands on each beat, somewhere new, and fades
      wash(w * (0.15 + rnd(f.n, 8) * 0.7), h * (0.55 + rnd(f.n, 9) * 0.3), m * 0.32, m * 0.15, '#3a3a3a', 0.6 * beat);
      // rings open on the still water, one per beat
      for (let r = 0; r < 3; r++) {
        const age = (bar % 1 + r) / 3, rx0 = w * (0.25 + rnd(f.n - r, 5) * 0.5);
        ctx.strokeStyle = mix(INK, INK, 0, 0.45 * (1 - age));
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.ellipse(rx0, h * 0.72, m * 0.35 * age, m * 0.07 * age, 0, 0, TAU);
        ctx.stroke();
      }
      // a drop of ink lands on each downbeat and spreads
      wash(w * (0.3 + rnd(Math.floor(bar / 4), 2) * 0.4), h * 0.75, m * 0.05 * (2 - down), m * 0.02 * (2 - down), INK, 0.2 * down);
    } else if (ch === 1) {
      // night shore: wide, close on the ronin, the moon on the water, the reverse from the sea
      paper();
      if (rk === 0) cam(w / 2, h / 2, 1, () => shore({ who: 'stand' }));
      else if (rk === 1) cam(RX, RY - m * 0.1, 3.2, () => shore({ who: 'stand' }));
      else if (rk === 2) moonOnWater();
      else fromSea({ who: 'stand' });
    } else if (ch === 2) {
      // camp: tailgate up, the ronin sitting, watching a warm light on the water
      paper();
      if (rk === 0) cam(w / 2, h / 2, 1.05, () => shore({ gate: 1, lure: 1, who: 'sit' }));
      else if (rk === 1) cam(w * 0.82, h * 0.57, 4, () => shore({ gate: 1, lure: 1, who: 'sit' }));
      else if (rk === 2) cam(w * 0.08, h * 0.74, 3, () => shore({ gate: 1, lure: 1, who: 'sit' }));
      else fromSea({ who: 'sit', gate: 1 });
    } else if (ch === 3) {
      // walking down to the edge: tracking, own feet on the sand, from the sea
      paper();
      const rx = lerp(0.34, 0.66, u);
      if (rk === 0) cam(w / 2, h / 2, 1, () => shore({ gate: 1, lure: 0.7, who: 'walk', rx }));
      else if (rk === 1) feet({ sand: true });
      else if (rk === 2) cam(w * rx, RY - m * 0.1, 2.8, () => shore({ gate: 1, lure: 0.7, who: 'walk', rx }));
      else fromSea({ who: 'walk', gate: 1 });
    } else if (ch === 4) {
      // in: own feet, the light ahead, the figure from behind, deeper each cut
      const deep = smooth(0, 1, u);
      if (rk === 0 || rk === 2) feet({ deep: clamp(deep + (rk === 2 ? 0.15 : 0)) });
      else if (rk === 1) {
        paper();
        cam(w * 0.68, h * 0.62, 2, () => {
          shore({ lure: 1, who: 'none' });
          // wading out: only the top of them above the water now
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, w, h * lerp(0.8, 0.62, deep));
          ctx.clip();
          stepper(w * lerp(0.62, 0.74, deep), h * 0.8, m * 0.05, INK);
          ctx.restore();
          brush(w * 0.55, h * lerp(0.8, 0.62, deep), w * 0.85, h * lerp(0.8, 0.62, deep), m * 0.01, INK, 0.7, 210);
        });
      } else moonOnWater(0.2);
    } else if (ch === 5) {
      // under: sinking slowly, the grey warming; wide, close, looking up
      const warm = smooth(0, 0.8, u);
      if (rk === 0) cam(w / 2, h / 2, 1, () => under({ warm, mode: 'sink', y: lerp(0.4, 0.62, u) }));
      else if (rk === 1) lookUp({ warm, far: 0.2 });
      else if (rk === 2) cam(w / 2, h * 0.5, 2.6, () => under({ warm, mode: 'sink', y: lerp(0.4, 0.62, u) }));
      else cam(w * 0.3, h * 0.5, 1.6, () => under({ warm, mode: 'sink', x: 0.7, y: 0.7, s: 0.035 }));
    } else if (ch === 6) {
      // the current: spun round, swimming for a surface that keeps getting further away
      const sw = 0.5 + 0.5 * u;
      if (rk === 0) cam(w / 2, h / 2, 1.1, () => under({ warm: 0.8, mode: 'fight', swirl: sw, heat: 0.7 }));
      else if (rk === 1) lookUp({ warm: 0.8, far: u, spin: Math.sin(t * 0.7) * 0.4 });
      else if (rk === 2) cam(w / 2, h * 0.5, 2.6, () => under({ warm: 0.8, mode: 'fight', swirl: sw, heat: 0.7 }));
      else cam(w / 2, h / 2, 0.9, () => under({ warm: 0.8, mode: 'fight', swirl: sw * 1.4, heat: 0.7, s: 0.03 }));
    } else if (ch === 7) {
      // letting go: the swirl slows, arms open, the red blooms
      const sw = 1 - smooth(0, 0.7, u);
      if (rk === 0) cam(w / 2, h / 2, 1, () => under({ mode: 'drift', swirl: sw, heat: 0.9 }));
      else if (rk === 1) cam(w / 2, h * 0.48, 2.4, () => under({ mode: 'drift', swirl: sw, heat: 0.9 }));
      else if (rk === 2) lookUp({ warm: 1, far: 0.5 * (1 - u) });
      else cam(w * 0.5, h * 0.62, 1.4, () => under({ mode: 'drift', swirl: sw, heat: 0.9, y: 0.66 }));
    } else if (ch === 8) {
      // climax: dancing in the red; wide, close, spinning POV, ink bursts
      const r5 = k % 5;
      if (r5 === 0) cam(w / 2, h / 2, 1, () => under({ mode: 'dance', heat: 1.2 }));
      else if (r5 === 1) cam(w / 2, h * 0.5, 2.8, () => under({ mode: 'dance', heat: 1.2 }));
      else if (r5 === 2) whirl();
      else if (r5 === 3) cam(w * 0.5, h * 0.66, 1.6, () => under({ mode: 'dance', heat: 1.3, s: 0.07, y: 0.75 }));
      else {
        whirl();
        ctx.save();
        ctx.globalAlpha = 0.85;
        under({ mode: 'dance', heat: 1.3, s: 0.04 });
        ctx.restore();
      }
      // a red bloom on every downbeat, off-centre
      const bi = Math.floor(bar / 4);
      wash(w * (0.2 + rnd(bi, 300) * 0.6), h * (0.2 + rnd(bi, 301) * 0.6), m * 0.25 * (1.4 - down), m * 0.2 * (1.4 - down), RED, 0.35 * down);
    } else if (ch === 9) {
      // surfacing at dusk, walking out of the sea toward the camp
      const rise = smooth(0, 0.5, u);
      paper(0.5);
      if (rk === 0) cam(w / 2, h / 2, 1, () => {
        shore({ warm: 1, gate: 1, who: 'none' });
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h * lerp(0.62, 0.8, rise));
        ctx.clip();
        stepper(w * lerp(0.74, 0.56, rise), h * 0.8, m * 0.045, INK);
        ctx.restore();
      });
      else if (rk === 1) lookUp({ warm: 1, far: 0, spin: 0 });
      else if (rk === 2) cam(w * 0.62, h * 0.45, 3, () => shore({ warm: 1, gate: 1, who: 'none' }));
      else fromSea({ warm: 1, who: 'walk', gate: 1 });
    } else {
      // coda: on the tailgate at dusk; the seal signs it
      paper(0.5);
      if (rk === 0 || u > 0.7) cam(w / 2, h / 2, 1, () => shore({ warm: 1, gate: 1, who: 'sit' }), 0.5);
      else if (rk === 1) cam(w * 0.1, h * 0.72, 2.8, () => shore({ warm: 1, gate: 1, who: 'sit' }), 0.5);
      else if (rk === 2) moonOnWater(1);
      else fromSea({ warm: 1, who: 'sit', gate: 1 });
      const sa = smooth(0.7, 0.78, u);
      if (sa > 0) seal(w * 0.86, h * 0.16, m * 0.07 * (1 + 0.3 * (1 - sa)), sa);
    }

    // ======== editing ========
    // a fresh ink drop on each downbeat, small, off to one side
    if (ch > 0 && ch !== 8) {
      const bi = Math.floor(bar / 4);
      wash(w * (0.1 + rnd(bi, 310) * 0.8), h * (0.1 + rnd(bi, 311) * 0.3), m * 0.04 * (1.6 - down), m * 0.04 * (1.6 - down), ch >= 5 && ch <= 9 ? RED : INK, 0.18 * down * punch);
    }
    // each new phrase opens with a sweep of the loaded brush across the frame
    const into = f.pu * 16;
    if (ch > 0 && into < 1) {
      const x = lerp(-0.4, 1.4, into) * w, col = ch >= 5 && ch <= 9 ? (f.ph % 2 ? RED : INK) : INK;
      ctx.save();
      ctx.globalAlpha = 0.85;
      brush(x - m * 0.3, -h * 0.1, x + m * 0.1, h * 1.1, m * 0.55, col, 0.9, 400 + (f.ph % 7), m * 0.12);
      ctx.restore();
    }
    // a soft flash of paper on the cut
    if (ch > 0 && run.hit > 0.05) {
      ctx.fillStyle = mix(PAPER, PAPER, 0, 0.35 * run.hit);
      ctx.fillRect(0, 0, w, h);
    }
  },
};
