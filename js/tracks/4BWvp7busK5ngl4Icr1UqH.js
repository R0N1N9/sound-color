// Amore — a soft, sad love: something precious folding in on itself, held
// anyway, unfolded again.
// STYLE: a silhouette shadow-puppet play: black cut-paper figures with
// lace holes, rods running up out of frame, jointed limbs that swing stiffly,
// all against a lamp-lit blue-grey screen. Ink seeps into the paper.
// STORY: two puppets share a paper heart; the ronin photographs them; the
// heart folds shut and ink spreads through the screen; the ronin sits by the
// SUV in the dark, unfolds the heart again, and drives off with it.
//   0 the screen lit, a paper heart on a rod (title)   1 two puppets meet, the heart between them
//   2 POV through the viewfinder: one frame of them        3 the heart folds; ink spreads
//   4 by the SUV in the blot, alone                         5 unfolded again, the SUV drives off
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const BLACK = '#0b0c0e';

export default {
  kind: '2d',
  look: { fg: '#eef0f2', accent: '#9fb3c8', scrim: '#2a3340' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(0.8)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Something small and paper, held between two people.' },
    { at: 0.32, until: 0.47, text: 'You keep it the only way you know: one frame.' },
    { at: 0.48, until: 0.63, text: 'It folds in on itself. Nobody pulls it closed.' },
    { at: 0.64, until: 0.81, text: 'Sit with the stain until it is just a colour.' },
    { at: 0.84, until: 0.97, text: 'Open it again. Smaller now, still yours to carry.' },
  ],
  draw(ctx, w, h, { t, p, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    const k = Math.floor(t * 10);

    // the screen, lit from behind by a lamp that breathes
    const blot = shot === 3 ? smooth(0, 1, u) : shot === 4 ? 1 : shot === 5 ? 1 - smooth(0, 0.7, u) : 0;
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
    g.addColorStop(0, mix('#cfd8e2', '#a9b8c9', 0.3 * Math.sin(t * 0.7) + 0.3));
    g.addColorStop(1, '#5d6c80');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // ink seeping through the paper from the centre outward
    if (blot > 0) {
      for (let n = 0; n < 24; n++) {
        const a = (n / 24) * TAU + rnd(n, 1), r = m * (0.1 + blot * (0.6 + 0.4 * rnd(n, 2)));
        ctx.fillStyle = `rgba(16,28,52,${0.18 + 0.1 * rnd(n, 3)})`;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + Math.cos(a) * r * 0.4, h * 0.48 + Math.sin(a) * r * 0.3, r * 0.6, r * 0.45, a, 0, TAU);
        ctx.fill();
      }
    }

    // a rod rising from a puppet to the top of the screen
    const rod = (x, y) => {
      ctx.strokeStyle = 'rgba(11,12,14,0.55)';
      ctx.lineWidth = Math.max(1, m * 0.0025);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + m * 0.03, -10);
      ctx.stroke();
    };
    // a jointed puppet: the ronin's silhouette with lace holes and a swinging arm
    const puppet = (x, y, s, { dir = 1, arm = 0 } = {}) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      walker(ctx, 0, 0, s, BLACK);
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = s * 0.16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.25, -2.0 * s);
      ctx.lineTo(s * 0.25 + Math.cos(arm) * s * 1.1, -2.0 * s + Math.sin(arm) * s * 1.1);
      ctx.stroke();
      // lace: little holes punched in the cloak
      ctx.fillStyle = mix('#cfd8e2', '#5d6c80', 0.3);
      for (let n = 0; n < 5; n++) {
        ctx.beginPath();
        ctx.arc((n % 2 ? 0.12 : -0.12) * s, -(0.5 + n * 0.38) * s, s * 0.06, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      rod(x, y - s * 2.6);
    };
    // the paper heart; fold 0..1 closes it like a book
    const heart = (x, y, s, fold) => {
      ctx.save();
      ctx.translate(x, y);
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d * (1 - fold * (d > 0 ? 1 : 0.2)), 1);
        ctx.fillStyle = d > 0 ? '#d24b4b' : '#b23a3a';
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(s * 1.2, s * 0.1, s * 0.8, -s * 0.9, 0, -s * 0.35);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const floor = h * 0.8;
    // the stage edge: a black strip at the bottom of the screen
    const stageEdge = () => {
      ctx.fillStyle = BLACK;
      ctx.fillRect(0, floor, w, h - floor);
      for (let n = 0; n < 30; n++) {
        ctx.beginPath();
        ctx.moveTo((n / 30) * w, floor);
        ctx.lineTo(((n + 0.5) / 30) * w, floor - m * 0.012);
        ctx.lineTo(((n + 1) / 30) * w, floor);
        ctx.fill();
      }
    };

    if (shot === 0) {
      const bob = Math.sin(t * 1.2) * m * 0.01;
      heart(w * 0.5, h * 0.42 + bob, m * 0.08, 0);
      rod(w * 0.5, h * 0.42 + bob - m * 0.03);
      stageEdge();
    }

    if (shot === 1) {
      const step = Math.sin(k * 0.6) * 0.3;
      const meet = smooth(0, 0.6, u);
      puppet(w * lerp(0.15, 0.4, meet), floor, m * 0.07, { arm: -0.4 + step });
      puppet(w * lerp(0.85, 0.62, meet), floor, m * 0.065, { dir: -1, arm: -0.4 - step });
      heart(w * 0.51, h * lerp(0.4, 0.5, meet) + Math.sin(t) * m * 0.006, m * 0.05, 0);
      stageEdge();
    }

    if (shot === 2) {
      // through the ronin's viewfinder: the other puppet holding the heart, framed
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(1.6, 1.6);
      ctx.translate(-w * 0.5, -h * 0.5);
      puppet(w * 0.54, floor, m * 0.065, { dir: -1, arm: -1.2 });
      heart(w * 0.45, h * 0.47, m * 0.05, 0);
      stageEdge();
      ctx.restore();
      // the finder: dark mask with a bright rectangle, brackets, focus ring
      const fx = w * 0.18, fy = h * 0.16, fw = w * 0.64, fh = h * 0.6;
      ctx.fillStyle = 'rgba(8,9,11,0.88)';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(fx, fy, fw, fh);
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      const c = m * 0.04;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = fx + sx * fw, y = fy + sy * fh, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(x, y + dy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + dx * c, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w * 0.5, fy + fh / 2, m * 0.04, 0, TAU);
      ctx.stroke();
      const click = (bar / 4) % 1;
      if (click < 0.08) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(fx, fy, fw, fh);
      }
    }

    if (shot === 3) {
      // the heart folds shut; the other puppet lowers its arm and slides away
      const fold = smooth(0.1, 0.7, u);
      puppet(w * 0.38, floor, m * 0.07, { arm: -0.3 });
      puppet(w * lerp(0.62, 0.95, smooth(0.4, 1, u)), floor, m * 0.065, { dir: -1, arm: lerp(-1.2, 0.8, fold) });
      heart(w * 0.5, h * 0.48, m * 0.05 * (1 - 0.3 * fold), fold);
      stageEdge();
    }

    if (shot === 4) {
      // in the blot: the SUV puppet, the ronin sitting on its bumper, the folded heart in hand
      suv(ctx, w * 0.42, floor, m * 0.055, BLACK, { dir: 1 });
      rod(w * 0.42, floor - m * 0.2);
      ctx.save();
      ctx.translate(w * 0.62, floor);
      ctx.scale(1, 0.75);
      walker(ctx, 0, 0, m * 0.06, BLACK);
      ctx.restore();
      rod(w * 0.62, floor - m * 0.12);
      heart(w * 0.66, floor - m * 0.11, m * 0.025, 1);
      stageEdge();
    }

    if (shot === 5) {
      // unfolding it again; then the SUV rolls off stage left with the heart in the window
      const open = smooth(0, 0.4, u), go = smooth(0.45, 1, u);
      if (go < 0.02) {
        puppet(w * 0.5, floor, m * 0.07, { arm: -1.1 });
        heart(w * 0.56, h * 0.5, m * 0.045, 1 - open);
      }
      const sx = w * lerp(0.4, -0.3, go);
      suv(ctx, sx, floor + Math.abs(Math.sin(k * 0.8)) * m * 0.003 * (go > 0 ? 1 : 0), m * 0.055, BLACK, { dir: -1, glass: '#cfd8e2', spin: k * 0.7 });
      rod(sx, floor - m * 0.2);
      if (go > 0) heart(sx - m * 0.05, floor - m * 0.15, m * 0.02, 0);
      stageEdge();
    }

    // the frame of the little theatre
    ctx.fillStyle = BLACK;
    ctx.fillRect(0, 0, w, m * 0.025);
    ctx.fillRect(0, 0, m * 0.025, h);
    ctx.fillRect(w - m * 0.025, 0, m * 0.025, h);
  },
};
