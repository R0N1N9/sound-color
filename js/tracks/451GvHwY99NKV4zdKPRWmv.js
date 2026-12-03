// Banana Pancakes — Jack Johnson. A rainy morning as an excuse to slow down,
// stay in, and pretend the world can wait.
// STYLE: Saul-Bass-style flat cut shapes: yellow, black and brown paper,
// angular hand-cut edges, hard diagonals, bars sliding like a title sequence.
// STORY: the SUV camped under one wide tree as the rain starts; pancakes on
// the camp stove; the ronin watching the rain from the open tailgate; a small
// dance in the dry square under it; the rain stops and the sun comes back.
//   0 bars slide in, one raindrop (title)   1 the camp under the tree, rain starting
//   2 close on the pan, a pancake flipping  3 POV: out of the open tailgate at the rain, feet dangling
//   4 a small dance under the tailgate      5 the rain stops; sun; sitting beside the SUV
import { rnd, mix, suv, dancer, walker, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const Y = '#ffd401', K = '#211c08', B = '#504413', W = '#f6f0dc', O = '#c5a60e';

export default {
  kind: '2d',
  look: { fg: '#211c08', accent: '#211c08', scrim: '#ffd401' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.05)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Rain on the roof. Nowhere to be.' },
    { at: 0.32, until: 0.47, text: 'Make something slow. Let the clock wait.' },
    { at: 0.48, until: 0.63, text: 'The world can knock. Pretend you did not hear.' },
    { at: 0.64, until: 0.81, text: 'Turn a lazy day into a small celebration.' },
    { at: 0.84, until: 0.97, text: 'Tomorrow can have the next morning. Not this one.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    // hand-cut paper: every corner nudged a little, the same way every frame
    const shape = (pts, fill, seed = 0) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + (rnd(seed + n, 1) - 0.5) * m * 0.008, y + (rnd(seed + n, 2) - 0.5) * m * 0.008));
      ctx.closePath();
      ctx.fill();
    };
    const disc = (x, y, r, fill, sides = 18, seed = 0) => {
      const pts = [];
      for (let n = 0; n < sides; n++) pts.push([x + Math.cos((n / sides) * TAU) * r, y + Math.sin((n / sides) * TAU) * r]);
      shape(pts, fill, seed);
    };
    // rain as black slashes, falling hard on the beat
    const rain = (amount, color = K, area = [0, 0, w, h]) => {
      const [x0, y0, x1, y1] = area;
      for (let n = 0; n < 90 * amount; n++) {
        const sp = 0.8 + rnd(n, 1) * 0.6;
        const x = x0 + ((rnd(n, 2) * (x1 - x0) + t * m * 0.08) % (x1 - x0));
        const y = y0 + ((rnd(n, 3) * (y1 - y0) + t * sp * h * 0.9) % (y1 - y0));
        shape([[x, y], [x + m * 0.006, y], [x - m * 0.012, y + m * 0.06], [x - m * 0.018, y + m * 0.06]], color, n * 3);
      }
    };
    const tree = (x, y, s) => {
      shape([[x - s * 0.06, y], [x + s * 0.06, y], [x + s * 0.03, y - s * 0.55], [x - s * 0.03, y - s * 0.55]], K, 10);
      shape([[x - s * 0.7, y - s * 0.5], [x - s * 0.2, y - s * 0.9], [x + s * 0.35, y - s * 0.95], [x + s * 0.8, y - s * 0.55], [x + s * 0.3, y - s * 0.42], [x - s * 0.3, y - s * 0.44]], K, 20);
      shape([[x - s * 0.02, y - s * 0.55], [x - s * 0.35, y - s * 0.75], [x - s * 0.3, y - s * 0.73]], K, 30);
    };

    ctx.fillStyle = Y;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      // the title bars slide in on hard diagonals; one drop falls
      for (let n = 0; n < 5; n++) {
        const go = smooth(n * 0.1, n * 0.1 + 0.4, u), y = h * (0.15 + n * 0.17);
        shape([[-w * 0.3 + go * w * 0.4 - n * 20, y], [w * 0.2 + go * w * 0.6, y - h * 0.04], [w * 0.2 + go * w * 0.6, y + h * 0.04], [-w * 0.3 + go * w * 0.4 - n * 20, y + h * 0.08]], n % 2 ? K : B, n * 40);
      }
      const dy = lerp(-h * 0.1, h * 1.1, (u * 1.6) % 1);
      shape([[w * 0.7, dy - m * 0.05], [w * 0.7 + m * 0.025, dy + m * 0.01], [w * 0.7, dy + m * 0.03], [w * 0.7 - m * 0.025, dy + m * 0.01]], K, 99);
    }

    if (shot === 1) {
      shape([[0, h * 0.72], [w, h * 0.66], [w, h], [0, h]], B, 1);
      tree(w * 0.62, h * 0.7, m * 0.9);
      suv(ctx, w * 0.42, h * 0.72, m * 0.035, K, { dir: 1, glass: Y, open: 1 });
      walker(ctx, w * 0.28, h * 0.72, m * 0.03, K);
      rain(smooth(0, 0.7, u));
    }

    if (shot === 2) {
      // the stove, the pan, a pancake turning over
      disc(w * 0.5, h * 0.62, m * 0.36, K, 24, 1);
      disc(w * 0.5, h * 0.62, m * 0.28, '#3a3010', 24, 2);
      shape([[w * 0.5 + m * 0.34, h * 0.6], [w * 0.95, h * 0.5], [w * 0.97, h * 0.56], [w * 0.5 + m * 0.34, h * 0.66]], K, 3);
      const flip = (bar / 4) % 1, up = Math.sin(Math.min(1, flip * 2) * Math.PI);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.62 - up * h * 0.3);
      ctx.scale(1, Math.cos(Math.min(1, flip * 2) * Math.PI));
      disc(0, 0, m * 0.18, flip < 0.5 ? O : '#e8c040', 16, 4);
      disc(-m * 0.05, -m * 0.03, m * 0.04, '#a88a10', 8, 5);
      ctx.restore();
      // steam, in three cut ribbons
      for (let n = 0; n < 3; n++) {
        const x = w * (0.4 + n * 0.1), s = Math.sin(t * 2 + n) * m * 0.03;
        shape([[x, h * 0.3], [x + m * 0.02, h * 0.3], [x + s + m * 0.02, h * 0.12], [x + s, h * 0.12]], W, 50 + n);
      }
      shape([[0, 0], [w, 0], [w, h * 0.06], [0, h * 0.1]], K, 60);
    }

    if (shot === 3) {
      // POV: sitting in the open tailgate, looking out at the rain; feet dangling below
      shape([[0, h * 0.7], [w, h * 0.66], [w, h], [0, h]], B, 1);
      tree(w * 0.75, h * 0.68, m * 0.7);
      rain(1, K, [0, 0, w, h * 0.85]);
      // the frame of the hatch: roof above, the bumper below
      shape([[0, 0], [w, 0], [w, h * 0.12], [0, h * 0.16]], K, 2);
      shape([[0, 0], [w * 0.07, 0], [w * 0.05, h], [0, h]], K, 3);
      shape([[w, 0], [w * 0.93, 0], [w * 0.95, h], [w, h]], K, 4);
      shape([[0, h * 0.82], [w, h * 0.8], [w, h], [0, h]], K, 5);
      // two feet swinging, one then the other
      for (const s of [-1, 1]) {
        const sw = Math.sin(bar * Math.PI * 0.5 + (s > 0 ? 0 : Math.PI)) * m * 0.04;
        const fx = w * 0.5 + s * m * 0.1;
        shape([[fx - m * 0.03, h * 0.8], [fx + m * 0.03, h * 0.8], [fx + m * 0.03 + sw, h * 0.92], [fx - m * 0.05 + sw, h * 0.95], [fx - m * 0.05 + sw, h * 0.9]], Y, 10 + s);
      }
      // a mug held on the knee
      shape([[w * 0.62, h * 0.72], [w * 0.68, h * 0.72], [w * 0.675, h * 0.81], [w * 0.625, h * 0.81]], W, 20);
    }

    if (shot === 4) {
      // a dry square under the raised tailgate; the ronin dancing in it; rain all round
      rain(1);
      shape([[w * 0.2, h * 0.24], [w * 0.8, h * 0.18], [w * 0.82, h * 0.26], [w * 0.2, h * 0.3]], K, 1);
      shape([[w * 0.24, h * 0.3], [w * 0.78, h * 0.27], [w * 0.8, h * 0.86], [w * 0.24, h * 0.86]], Y, 2);
      shape([[0, h * 0.86], [w, h * 0.84], [w, h], [0, h]], B, 3);
      dancer(ctx, w * 0.5, h * 0.86, m * 0.09, K, bar / 2);
      for (let n = 0; n < 4; n++) {
        const x = w * (0.32 + n * 0.12), lit = Math.floor(bar) % 4 === n;
        disc(x, h * 0.34, m * 0.012, lit ? W : B, 8, 40 + n);
      }
    }

    if (shot === 5) {
      // the rain lets up, a huge sun, sitting beside the SUV; bars slide away
      disc(w * 0.72, lerp(h * 0.7, h * 0.36, smooth(0, 0.8, u)), m * 0.3, W, 28, 1);
      shape([[0, h * 0.72], [w, h * 0.66], [w, h], [0, h]], B, 2);
      tree(w * 0.2, h * 0.72, m * 0.8);
      suv(ctx, w * 0.5, h * 0.72, m * 0.035, K, { dir: -1, glass: Y, open: 1 });
      // sitting: a short walker beside the wheel
      ctx.save();
      ctx.translate(w * 0.72, h * 0.72);
      ctx.scale(1, 0.7);
      walker(ctx, 0, 0, m * 0.03, K);
      ctx.restore();
      rain(1 - smooth(0, 0.5, u));
      for (let n = 0; n < 3; n++) {
        const go = smooth(0.6 + n * 0.08, 0.9 + n * 0.05, u), y = h * (0.82 + n * 0.06);
        shape([[w * (1 - go) * 1.2, y], [w * 1.2, y - h * 0.02], [w * 1.2, y + h * 0.03], [w * (1 - go) * 1.2, y + h * 0.04]], K, 70 + n);
      }
    }
  },
};
