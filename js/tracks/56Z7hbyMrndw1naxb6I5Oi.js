// Reckoner — letting go, and being given it back.
// STYLE: paint on glass. Wet daubs laid down again every frame, colours
// bleeding into each other, lit from underneath.
// STORY: someone carries every colour they own to the water, throws them in
// one by one, is left with nothing, and then the tide brings it all back.
//   0 the walk to the water (title)   1 the weight on their back
//   2 thrown, one at a time           3 drained to bone: their own empty hands
//   4 the tide returns it, round their own feet   5 standing in it, at peace
import { rnd, clamp, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const WAX = ['#e63b2e', '#f28a1e', '#f2c230', '#3fae5a', '#2f8fd0', '#d94fa0'];
const BONE = '#e9e4d4', DEEP = '#07080d';
const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.83];

export default {
  kind: '2d',
  look: { fg: '#f4efe2', accent: '#f2c230', scrim: '#000000' },
  style: { fps: 12, overlay: 'glass', grade: 'saturate(1.15)', type: 'serif' },
  acts: [
    { at: 0.17, until: 0.31, text: 'Everything you gathered, you carried this far.' },
    { at: 0.33, until: 0.49, text: 'Give it to the water. One colour at a time.' },
    { at: 0.51, until: 0.65, text: 'And then there is nothing left to hold.' },
    { at: 0.67, until: 0.82, text: 'What you let go of comes back on its own.' },
    { at: 0.85, until: 0.97, text: 'It was never yours to keep. Only to stand in.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const { i: shot, u } = cut(p, MARKS);
    // a daub: a few wet, see-through lobes that never land in quite the same place
    const daub = (x, y, r, col, seed, a = 0.5) => {
      for (let n = 0; n < 4; n++) {
        const ox = (rnd(seed + n, k) - 0.5) * r * 0.5, oy = (rnd(seed + n, k + 7) - 0.5) * r * 0.5;
        ctx.fillStyle = mix(col, col, 0, a * (0.5 + 0.5 * rnd(seed, n)));
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, r * (0.7 + 0.5 * rnd(seed + n, 3)), r * (0.55 + 0.4 * rnd(seed + n, 4)), rnd(seed + n, k) * 3, 0, TAU);
        ctx.fill();
      }
    };
    // a brushstroke: a string of daubs
    const stroke = (x1, y1, x2, y2, r, col, seed, a = 0.4) => {
      const n = Math.max(3, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (r * 0.9)));
      for (let s = 0; s <= n; s++) daub(lerp(x1, x2, s / n), lerp(y1, y2, s / n) + Math.sin(s * 1.3 + seed) * r * 0.2, r, col, seed + s * 5, a);
    };
    // the ground of the painting: broad horizontal strokes
    const wash = (top, bottom, y0, y1, seed) => {
      for (let n = 0; n < 9; n++) {
        const y = lerp(y0, y1, n / 8);
        stroke(-w * 0.05, y, w * 1.05, y + (rnd(n, seed) - 0.5) * m * 0.03, (y1 - y0) / 9, mix(top, bottom, n / 8), seed + n * 40, 0.55);
      }
    };
    const rings = (x, y, R, col, seed, a = 0.7) => {
      for (let j = 0; j < 4; j++) {
        const q = (t * 0.12 + j / 4 + rnd(seed, 2)) % 1;
        ctx.strokeStyle = mix(col, col, 0, (1 - q) * a);
        ctx.lineWidth = m * 0.012 * (1 - q) + 1.5;
        ctx.beginPath();
        ctx.ellipse(x + (rnd(seed + j, k) - 0.5) * 3, y, R * q + 3, R * q * 0.28 + 1, 0, 0, TAU);
        ctx.stroke();
      }
    };

    // through their own eyes: an open hand, palm up, fingers toward the horizon (dir -1 left, 1 right)
    const palm = (x, y, s, dir, col, seed) => {
      stroke(x, y + s * 1.4, x + dir * s * 0.1, y + s * 0.3, s * 0.42, col, seed, 0.8);            // wrist
      daub(x, y, s * 0.55, col, seed + 3, 0.9);
      daub(x, y - s * 0.2, s * 0.5, col, seed + 4, 0.9);
      [-0.36, -0.12, 0.12, 0.36].forEach((fx, n) => {
        const len = s * [0.8, 1.0, 0.95, 0.7][dir < 0 ? 3 - n : n];
        const bx = x + fx * s, by = y - s * 0.55;
        stroke(bx, by, bx + fx * s * 0.35, by - len, s * 0.1, col, seed + 10 + n * 7, 0.9);
      });
      stroke(x - dir * s * 0.45, y + s * 0.1, x - dir * s * 1.0, y - s * 0.35, s * 0.12, col, seed + 60, 0.9); // thumb, inside
    };
    // a bare foot seen from above, toes up the frame
    const foot = (x, y, s, dir, col, seed) => {
      stroke(x, y + s * 0.8, x + dir * s * 0.05, y - s * 0.45, s * 0.26, col, seed, 0.9);
      daub(x + dir * s * 0.03, y - s * 0.6, s * 0.3, col, seed + 2, 0.9);
      [0, 1, 2, 3, 4].forEach((n) => {
        const tx = x + dir * s * (-0.3 + n * 0.15), ty = y - s * (1.1 - n * 0.07);
        daub(tx, ty, s * (n === 0 ? 0.1 : 0.072 - n * 0.006), col, seed + 20 + n, 1);
      });
    };

    ctx.fillStyle = shot === 3 ? BONE : DEEP;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0 || shot === 1) {
      // dusk over dark water; the figure walks in from the left under a cloud of colour
      const hor = h * 0.62, close = shot === 1;
      wash('#141a2e', '#3a2a3e', 0, hor, 10);
      wash('#0b1020', '#05060b', hor, h, 500);
      stroke(0, hor, w, hor, m * 0.012, '#8c7a8e', 900, 0.35);
      // parked where the road ran out; the rest is on foot
      if (!close) suv(ctx, w * 0.8 + (rnd(k, 3) - 0.5) * 2, h * 0.8, m * 0.04, '#2b3050', { glass: '#5b4a66', dir: -1 });
      const s = close ? m * 0.085 : m * 0.04;
      const fx = close ? w * (0.4 + 0.12 * u) : w * (0.12 + 0.3 * u), fy = close ? h * 0.86 : h * 0.8;
      // the burden: every colour, stacked and trailing behind
      WAX.forEach((c, n) => {
        const a = n * 1.05 + Math.sin(t * 0.8 + n) * 0.2;
        const bx = fx - s * (1.6 + n * 0.75) + Math.cos(a) * s * 0.4;
        const by = fy - s * (3.6 + 1.2 * Math.sin(n * 2.1)) - beat * s * 0.1;
        daub(bx, by, s * (1.1 + 0.3 * rnd(n, 1)), c, n * 30, 0.6);
        stroke(bx, by, fx - s * 0.2, fy - s * 2.2, s * 0.09, c, n * 30 + 400, 0.35);
      });
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(0.14); // bent under it
      walker(ctx, 0, Math.sin(k * 0.8) * s * 0.05, s, '#f4efe2');
      ctx.restore();
    }

    if (shot === 2) {
      // from the shore: each colour leaves the hand, arcs out, lands, and spreads
      const hor = h * 0.4;
      wash('#141a2e', '#2a2238', 0, hor, 10);
      wash('#0a0e1c', '#04050a', hor, h, 500);
      const fx = w * 0.16, fy = h * 0.84, s = m * 0.06;
      WAX.forEach((c, n) => {
        const q = clamp(u * 7.2 - n);        // this colour's own throw
        const lx = w * (0.4 + 0.1 * n + 0.04 * rnd(n, 3)), ly = h * (0.52 + 0.3 * rnd(n, 4));
        if (q <= 0) {                        // still held
          daub(fx - s * (1 + n * 0.5), fy - s * (3.4 + 0.7 * (n % 2)), s * 0.9, c, n * 30, 0.6);
        } else if (q < 0.4) {                // in the air
          const a = q / 0.4;
          daub(lerp(fx, lx, a), lerp(fy - s * 3, ly, a) - Math.sin(a * Math.PI) * h * 0.3, s * 0.8, c, n * 30, 0.75);
        } else {                             // in the water
          const grow = smooth(0.4, 1, q) + (u * 7.2 - n - 1) * 0.08;
          daub(lx, ly, m * 0.05 * (1 + grow), c, n * 30, 0.4);
          rings(lx, ly, m * 0.2 * (1 + grow), c, n * 11);
          for (let d = 0; d < 14; d++) {
            const a = rnd(d, n + 5) * TAU, r = m * 0.12 * grow * (0.3 + rnd(d, n + 9));
            daub(lx + Math.cos(a) * r * 1.6, ly + Math.sin(a) * r * 0.5, m * 0.008, c, d + n * 50, 0.7);
          }
        }
      });
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-0.1 + 0.2 * Math.sin(u * 7.2 * TAU) * (u < 0.86 ? 1 : 0));
      walker(ctx, 0, 0, s, '#f4efe2');
      ctx.restore();
    }

    if (shot === 3) {
      // through their eyes: everything pale; two open hands with nothing left in them
      wash('#f2eee2', '#d9d3c2', 0, h, 10);
      for (let n = 0; n < 6; n++) rings(w * (0.15 + 0.14 * n), h * (0.2 + 0.25 * rnd(n, 4)), m * 0.3, '#b9b2a0', n * 11, 0.5);
      const s = m * 0.2, open = smooth(0, 0.5, u) * 0.06;
      palm(w * (0.36 - open), h * 0.78, s, -1, '#5a4e40', 300);
      palm(w * (0.64 + open), h * 0.78, s, 1, '#5a4e40', 600);
      // the last trace of colour, a smear on one palm, fading
      daub(w * (0.64 + open), h * 0.76, s * 0.25, WAX[4], 900, 0.5 * (1 - smooth(0.2, 0.9, u)));
    }

    if (shot === 4) {
      // through their eyes again: looking down at bare feet in the shallows as the colour rolls in
      wash('#0a0e1c', '#04050a', 0, h, 500);
      const reach = smooth(0, 0.9, u);
      for (let n = 0; n < 12; n++) {
        const q = reach * 1.3 - n * 0.08;
        if (q <= 0) continue;
        const y = lerp(-h * 0.05, h * 1.05, clamp(q) ** 1.3);
        const r = m * lerp(0.03, 0.08, clamp(q));
        stroke(-w * 0.05, y + Math.sin(t + n) * r * 0.3, w * 1.05, y - Math.sin(t * 0.7 + n) * r * 0.3, r, WAX[n % 6], n * 70, 0.45);
      }
      const s = m * 0.24;
      foot(w * 0.42, h * 0.74, s, -1, '#f0e6d2', 100);
      foot(w * 0.58, h * 0.72, s, 1, '#f0e6d2', 200);
      // the water closing round the ankles
      rings(w * 0.42, h * 0.8, m * 0.22, BONE, 3, 0.5);
      rings(w * 0.58, h * 0.78, m * 0.22, BONE, 4, 0.5);
      // the hem of the cloak along the bottom of the view
      stroke(-w * 0.05, h * 1.02, w * 1.05, h * 1.0, m * 0.05, '#1a1a26', 950, 0.9);
      ctx.fillStyle = mix('#ffffff', WAX[2], 0.4, 0.1 * beat * reach);
      ctx.fillRect(0, 0, w, h);
    }

    if (shot === 5) {
      // the shore at night, every colour lying calm around a figure and its reflection
      const shore = h * 0.6, back = 1 + 0.15 * u;
      wash('#0d1224', '#1c1a30', 0, shore, 10);
      wash('#080b16', '#030408', shore, h, 500);
      const fx = w * 0.5, s = (m * 0.05) / back;
      WAX.forEach((c, n) => {
        const R = m * (0.16 + n * 0.11) * back;
        ctx.strokeStyle = mix(c, c, 0, 0.55 - n * 0.04);
        ctx.lineWidth = m * 0.014;
        ctx.beginPath();
        ctx.ellipse(fx + (rnd(n, k) - 0.5) * 3, shore + m * 0.03, R + Math.sin(t * 0.6 + n) * m * 0.01, R * 0.2, 0, 0, TAU);
        ctx.stroke();
        daub(fx + Math.cos(n * 2.4 + t * 0.05) * R, shore + m * 0.03 + Math.sin(n * 2.4 + t * 0.05) * R * 0.2, m * 0.02, c, n * 20, 0.6);
      });
      for (let n = 0; n < 40; n++) daub(rnd(n, 1) * w, rnd(n, 2) * shore * 0.8, m * 0.003, BONE, n, 0.6);
      walker(ctx, fx, shore + m * 0.03, s, '#f4efe2');
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.translate(fx, shore + m * 0.03);
      ctx.scale(1, -0.8);
      walker(ctx, Math.sin(k * 0.5) * 1.5, 0, s, '#f4efe2');
      ctx.restore();
    }
  },
};
