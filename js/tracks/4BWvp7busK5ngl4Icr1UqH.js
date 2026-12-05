// Amore — a soft, sad love: something precious folding in on itself, held
// anyway, unfolded again.
// STYLE: a silhouette shadow-puppet play: black cut-paper figures with
// lace holes, rods running up out of frame, jointed limbs that swing stiffly,
// all against a lamp-lit blue-grey screen. Ink seeps into the paper.
// STORY: the ronin's SUV puppet rolls onto the little stage. Two puppets
// share a paper heart and dance with it; the ronin keeps one photograph. The
// heart folds shut, the other puppet slides away, and ink spreads through the
// screen. Sitting by the SUV in the blot, the ronin works at the fold until
// the heart opens again, bigger than the screen for a moment, then small
// enough to carry. The SUV drives off with it in the window; the lamp dims.
//   0 the screen lit, a paper heart on a rod (title)   1 the SUV puppet rolls on
//   2 two puppets meet, the heart between them          3 they dance with it
//   4 POV through the viewfinder: one frame             5 the heart folds; the other slides away
//   6 ink spreads; alone by the SUV                     7 working at the fold
//   8 the heart opens, huge (climax)                    9 small again, carried off in the SUV
//  10 the lamp dims on an empty screen
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.42, 0.51, 0.61, 0.7, 0.85, 0.94];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const BLACK = '#0b0c0e', RED = '#d24b4b';

export default {
  kind: '2d',
  look: { fg: '#eef0f2', accent: '#9fb3c8', scrim: '#2a3340' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(0.8)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'A long road to a very small theatre.' },
    { at: 0.145, until: 0.235, text: 'Something small and paper, held between two people.' },
    { at: 0.245, until: 0.325, text: 'For a while it keeps time for both of you.' },
    { at: 0.335, until: 0.415, text: 'You keep it the only way you know: one frame.' },
    { at: 0.425, until: 0.505, text: 'It folds in on itself. Nobody pulls it closed.' },
    { at: 0.515, until: 0.605, text: 'Sit with the stain until it is just a colour.' },
    { at: 0.615, until: 0.695, text: 'Then your own hands, working at the fold.' },
    { at: 0.705, until: 0.845, text: 'Open it. All of it, one more time.' },
    { at: 0.855, until: 0.935, text: 'Smaller now. Still yours to carry.' },
    { at: 0.945, until: 0.995, text: 'The lamp goes down. The shape stays on the paper.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = f.energy ?? 0.8;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const run = every(f, CADENCE[ch]);
    const k = (run.i + ch) % 4;
    const floor = h * 0.8;

    // ink and lamp through the story
    const blot = ch === 5 ? smooth(0.3, 1, u) * 0.6 : ch === 6 ? 0.6 + 0.4 * smooth(0, 0.6, u) : ch === 7 ? 1 : ch === 8 ? 1 - smooth(0, 0.6, u) : 0;
    const lamp = ch === 10 ? 1 - 0.6 * smooth(0, 1, u) : ch === 8 ? 1.1 + 0.15 * beat * E : 1;

    // ---------- pieces of the play ----------
    const screen = () => {
      const flick = 0.04 * Math.sin(t * 13) * (ch === 7 ? 1 : 0.3);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75);
      g.addColorStop(0, mix('#5d6c80', mix('#cfd8e2', '#a9b8c9', 0.3 * Math.sin(t * 0.7) + 0.3), clamp(lamp + flick)));
      g.addColorStop(1, mix('#1d2430', '#5d6c80', clamp(lamp)));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      if (blot > 0) {
        for (let n = 0; n < 24; n++) {
          const a = (n / 24) * TAU + rnd(n, 1) + t * 0.02, r = m * (0.1 + blot * (0.6 + 0.4 * rnd(n, 2)) + 0.02 * Math.sin(t * 0.8 + n));
          ctx.fillStyle = `rgba(16,28,52,${0.18 + 0.1 * rnd(n, 3)})`;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + Math.cos(a) * r * 0.4, h * 0.48 + Math.sin(a) * r * 0.3, r * 0.6, r * 0.45, a, 0, TAU);
          ctx.fill();
        }
      }
    };
    const rod = (x, y) => {
      ctx.strokeStyle = 'rgba(11,12,14,0.55)';
      ctx.lineWidth = Math.max(1, m * 0.0025);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + m * 0.03 + Math.sin(t * 0.9) * m * 0.01, -h);
      ctx.stroke();
    };
    // a jointed puppet: stiff hop on each beat, an arm that swings
    const puppet = (x, y, s, { dir = 1, arm = 0, hop = 0, lean = 0 } = {}) => {
      ctx.save();
      ctx.translate(x, y - hop * s * 0.35);
      ctx.scale(dir, 1);
      ctx.rotate(lean);
      walker(ctx, 0, 0, s, BLACK);
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = s * 0.16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * 0.25, -2.0 * s);
      ctx.lineTo(s * 0.25 + Math.cos(arm) * s * 1.1, -2.0 * s + Math.sin(arm) * s * 1.1);
      ctx.stroke();
      ctx.fillStyle = mix('#cfd8e2', '#5d6c80', 0.3);
      for (let n = 0; n < 5; n++) {
        ctx.beginPath();
        ctx.arc((n % 2 ? 0.12 : -0.12) * s, -(0.5 + n * 0.38) * s, s * 0.06, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      rod(x, y - hop * s * 0.35 - s * 2.6);
    };
    // the paper heart; fold 0..1 closes it like a book
    const heart = (x, y, s, fold, color = RED) => {
      ctx.save();
      ctx.translate(x, y);
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d * (1 - fold * (d > 0 ? 1 : 0.2)), 1);
        ctx.fillStyle = d > 0 ? color : mix(color, '#000000', 0.2);
        ctx.beginPath();
        ctx.moveTo(0, s * 0.9);
        ctx.bezierCurveTo(s * 1.2, s * 0.1, s * 0.8, -s * 0.9, 0, -s * 0.35);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const stageEdge = () => {
      ctx.fillStyle = BLACK;
      ctx.fillRect(-w, floor, w * 3, h);
      for (let n = -10; n < 40; n++) {
        ctx.beginPath();
        ctx.moveTo((n / 30) * w, floor);
        ctx.lineTo(((n + 0.5) / 30) * w, floor - m * 0.012);
        ctx.lineTo(((n + 1) / 30) * w, floor);
        ctx.fill();
      }
    };
    // a camera on the stage: zoom toward (fx, fy), drifting, nodding on the beat
    const view = (z, fx, fy) => {
      ctx.translate(w / 2, h / 2 + beat * E * m * 0.005);
      const zz = z * (1 + 0.03 * Math.sin(t * 0.5) + 0.06 * run.u);
      ctx.scale(zz, zz);
      ctx.translate(-fx - Math.sin(t * 0.45) * m * 0.05, -fy - Math.cos(t * 0.33) * m * 0.02);
    };
    // the reverse angle: backstage, the lamp glaring through, the play seen from behind
    const backstage = (draw) => {
      ctx.fillStyle = '#1a1510';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, m * 0.9);
      g.addColorStop(0, `rgba(255,226,170,${0.55 * lamp})`);
      g.addColorStop(1, 'rgba(255,226,170,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      draw();
      ctx.restore();
      // from behind, the paper reads warm and dim, the lamp glaring through it
      ctx.fillStyle = 'rgba(48,32,18,0.55)';
      ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(w * 0.5, h * 0.8, 0, w * 0.5, h * 0.8, m * 0.6);
      g2.addColorStop(0, `rgba(255,214,140,${0.35 * lamp})`);
      g2.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);
      // the lamp itself in the foreground, its glass ticking on the beat
      ctx.fillStyle = '#0b0906';
      ctx.fillRect(w * 0.46, h * 0.88, w * 0.08, h * 0.12);
      ctx.fillStyle = `rgba(255,214,140,${0.7 + 0.3 * beat})`;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.86, m * (0.04 + 0.005 * beat), 0, TAU);
      ctx.fill();
    };
    const finder = (shutter) => {
      const fx = w * 0.16, fy = h * 0.14, fw = w * 0.68, fh = h * 0.64;
      ctx.fillStyle = 'rgba(8,9,11,0.9)';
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
      ctx.arc(w * 0.5, fy + fh / 2, m * (0.04 + 0.01 * beat), 0, TAU);
      ctx.stroke();
      if (shutter > 0) {
        ctx.fillStyle = `rgba(8,9,11,${0.9 * shutter})`;
        ctx.fillRect(fx, fy, fw, fh * shutter * 0.5);
        ctx.fillRect(fx, fy + fh * (1 - shutter * 0.5), fw, fh * shutter * 0.5);
      }
    };
    // huge shadow hands of the ronin working the fold
    const hands = (x, y, s, pull) => {
      ctx.fillStyle = 'rgba(11,12,14,0.85)';
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.translate(x + d * s * (0.6 + pull * 0.5), y);
        ctx.scale(d, 1);
        ctx.beginPath();
        ctx.ellipse(s * 0.5, s * 0.25, s * 0.45, s * 0.3, 0.3, 0, TAU);
        ctx.fill();
        for (let n = 0; n < 4; n++) {
          ctx.beginPath();
          ctx.ellipse(s * (0.05 + n * 0.02), s * (0.0 + n * 0.14), s * 0.25, s * 0.06, -0.2 + n * 0.1, 0, TAU);
          ctx.fill();
        }
        ctx.fillRect(s * 0.6, s * 0.2, s * 2, s * 0.5);
        ctx.restore();
      }
    };

    const hop = Math.abs(Math.sin(Math.PI * bar)) * E; // jointed puppets bounce between beats
    const step = Math.sin(Math.PI * bar);
    const shutter = Math.exp(-((bar % 4) * 6));

    ctx.save();
    if (ch === 0) {
      view(1 + 0.15 * u, w * 0.5, h * 0.5);
      screen();
      const bob = Math.sin(t * 1.2) * m * 0.01;
      heart(w * 0.5, h * 0.42 + bob, m * 0.08 * (1 + 0.04 * beat), 0);
      rod(w * 0.5, h * 0.42 + bob - m * 0.03);
      stageEdge();
    }

    if (ch === 1) {
      // the SUV puppet rattles on from the left and parks; the ronin climbs out
      const go = smooth(0, 0.6, u), sx = w * lerp(-0.2, 0.32, go);
      const drawIt = () => {
        screen();
        // cut-paper hills scrolling behind it
        ctx.fillStyle = 'rgba(11,12,14,0.35)';
        ctx.beginPath();
        ctx.moveTo(-w, floor);
        for (let x = -w; x <= w * 2; x += m * 0.04) ctx.lineTo(x, floor - m * (0.12 + 0.06 * Math.sin(x * 0.01 + go * 6)));
        ctx.lineTo(w * 2, floor);
        ctx.fill();
        const rattle = go < 0.99 ? hop * m * 0.006 : 0;
        suv(ctx, sx, floor - rattle, m * 0.055, BLACK, { dir: 1, glass: '#cfd8e2', spin: bar * 1.2 });
        rod(sx, floor - m * 0.2);
        if (go > 0.98) puppet(sx + m * 0.32, floor, m * 0.06, { arm: -0.5 + step * 0.3, hop: hop * 0.4 });
        stageEdge();
      };
      if (k === 3) backstage(drawIt);
      else {
        view([1, 2.2, 1.6][k], k === 1 ? sx : w * 0.5, k === 1 ? floor - m * 0.12 : h * 0.55);
        drawIt();
      }
    }

    if (ch === 2 || ch === 3) {
      // they meet with the heart between them; then dance it back and forth
      const meet = ch === 2 ? smooth(0, 0.6, u) : 1;
      const dance = ch === 3;
      const ax = w * lerp(0.15, 0.4, meet) + (dance ? step * m * 0.03 : 0), bx = w * lerp(0.85, 0.62, meet) + (dance ? step * m * 0.03 : 0);
      const hy = h * lerp(0.4, 0.5, meet) - (dance ? hop * m * 0.04 : 0);
      const drawIt = () => {
        screen();
        puppet(ax, floor, m * 0.07, { arm: dance ? -1 + step * 0.8 : -0.4 + step * 0.3, hop: dance ? hop : hop * 0.3 });
        puppet(bx, floor, m * 0.065, { dir: -1, arm: dance ? -1 - step * 0.8 : -0.4 - step * 0.3, hop: dance ? hop : hop * 0.3 });
        heart((ax + bx) / 2, hy, m * 0.05 * (1 + 0.08 * beat), 0);
        rod((ax + bx) / 2, hy - m * 0.03);
        stageEdge();
      };
      if (k === 3) backstage(drawIt);
      else {
        const z = [1, 2.4, 3.2][k];
        view(z, k === 1 ? bx : (ax + bx) / 2, k === 1 ? floor - m * 0.12 : k === 2 ? hy : h * 0.55);
        drawIt();
      }
    }

    if (ch === 4) {
      // through the ronin's viewfinder, against the ronin raising the camera
      const drawIt = () => {
        screen();
        puppet(w * 0.36, floor, m * 0.07, { arm: -1.4 });
        puppet(w * 0.62, floor, m * 0.065, { dir: -1, arm: -1.2 + step * 0.3, hop: hop * 0.6 });
        heart(w * 0.53, h * 0.47 - hop * m * 0.02, m * 0.05, 0);
        stageEdge();
      };
      if (k % 2 === 0) {
        view(1.7, w * 0.58, h * 0.6);
        drawIt();
        ctx.restore();
        ctx.save();
        finder(shutter);
      } else {
        view(k === 1 ? 2.4 : 1.2, k === 1 ? w * 0.38 : w * 0.5, k === 1 ? floor - m * 0.14 : h * 0.55);
        drawIt();
        // the camera's flash blooms off the screen on the bar
        const g = ctx.createRadialGradient(w * 0.42, floor - m * 0.17, 0, w * 0.42, floor - m * 0.17, m * 0.3 * shutter + 1);
        g.addColorStop(0, `rgba(255,255,255,${0.8 * shutter})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (ch === 5) {
      // the heart folds shut; the other puppet lowers its arm and slides away
      const fold = smooth(0.1, 0.7, u), away = smooth(0.4, 1, u);
      const bx = w * lerp(0.62, 1.05, away);
      const drawIt = () => {
        screen();
        puppet(w * 0.38, floor, m * 0.07, { arm: -0.3, hop: hop * 0.2 });
        puppet(bx, floor, m * 0.065, { dir: -1, arm: lerp(-1.2, 0.8, fold), hop: hop * 0.3 });
        heart(w * 0.5, h * 0.48, m * 0.05 * (1 - 0.3 * fold), fold);
        rod(w * 0.5, h * 0.46);
        stageEdge();
      };
      if (k === 3) backstage(drawIt);
      else {
        view([1, 3, 2.2][k], k === 1 ? w * 0.5 : k === 2 ? bx : w * 0.5, k === 1 ? h * 0.48 : k === 2 ? floor - m * 0.12 : h * 0.55);
        drawIt();
      }
    }

    if (ch === 6 || ch === 7 || ch === 9) {
      // by the SUV in the blot; working the fold; then carried off
      const go = ch === 9 ? smooth(0.35, 1.25, u) : 0;
      const sx = ch === 9 ? w * lerp(0.42, -0.4, go) : w * 0.42;
      const pull = ch === 7 ? 0.5 + 0.5 * Math.sin(bar * Math.PI / 4) : 0;
      const drawIt = () => {
        screen();
        // drops of ink falling on the beat
        if (ch === 6) {
          for (let n = 0; n < 6; n++) {
            const life = ((bar + n * 0.66) / 4) % 1;
            ctx.fillStyle = `rgba(16,28,52,${0.6 * (1 - life)})`;
            ctx.beginPath();
            ctx.arc(w * (0.15 + 0.14 * n), h * 0.05 + life * h * 0.7, m * (0.008 + life * 0.02), 0, TAU);
            ctx.fill();
          }
        }
        suv(ctx, sx, floor - (go > 0 ? hop * m * 0.006 : 0), m * 0.055, BLACK, { dir: ch === 9 ? -1 : 1, glass: '#cfd8e2', spin: go > 0 ? bar * 1.4 : 0, open: ch === 9 ? 0 : 1 });
        rod(sx, floor - m * 0.2);
        if (ch !== 9 || go < 0.02) {
          ctx.save();
          ctx.translate(w * 0.62, floor);
          ctx.scale(1, 0.75);
          ctx.rotate(ch === 7 ? Math.sin(bar * Math.PI / 2) * 0.05 : Math.sin(t * 0.6) * 0.02);
          walker(ctx, 0, 0, m * 0.06, BLACK);
          ctx.restore();
          rod(w * 0.62, floor - m * 0.12);
          heart(w * 0.66, floor - m * 0.11, m * (ch === 9 ? 0.03 : 0.025), ch === 9 ? 1 - smooth(0, 0.3, u) : ch === 7 ? 1 - pull * 0.35 : 1);
        } else heart(sx - m * 0.05, floor - m * 0.15, m * 0.02, 0);
        stageEdge();
      };
      if (ch === 7 && k === 2) {
        // close on the fold: the ronin's own shadow-hands working it open a little at a time
        view(1, w / 2, h / 2);
        screen();
        heart(w * 0.5, h * 0.45, m * 0.12, 1 - pull * 0.4);
        hands(w * 0.5, h * 0.5, m * 0.18, pull);
      } else if (k === 3) backstage(drawIt);
      else {
        const z = [1, 2.5, 1.8][k];
        view(z, ch === 9 && go > 0 ? sx : k === 1 ? w * 0.64 : k === 2 ? sx : w * 0.5, k === 1 ? floor - m * 0.1 : k === 2 ? floor - m * 0.1 : h * 0.55);
        drawIt();
      }
    }

    if (ch === 8) {
      // the heart opens, huge; the old frames flicker past on the downbeat
      const open = smooth(0, 0.5, u), kk = run.i % 5;
      const size = m * lerp(0.05, 0.35, open) * (1 + 0.08 * beat * E);
      if (kk === 4) {
        backstage(() => {
          screen();
          heart(w * 0.5, h * 0.45, size, 1 - open);
          puppet(w * 0.36, floor, m * 0.07, { arm: -1.4 + step * 0.5, hop });
          stageEdge();
        });
      } else if (kk === 2) {
        // POV: the ronin's hands holding it wide open
        view(1, w / 2, h / 2);
        screen();
        heart(w * 0.5, h * 0.45, m * 0.22 * (1 + 0.1 * beat), 0);
        hands(w * 0.5, h * 0.52, m * 0.2, 1 + 0.2 * beat);
      } else {
        const z = [1, 2.2, 0, 1.5][kk];
        view(z, kk === 1 ? w * 0.36 : w * 0.5, kk === 1 ? floor - m * 0.14 : h * 0.5);
        if (kk === 3) ctx.rotate(Math.sin(t * 0.6) * 0.03);
        screen();
        // cut-paper rays wheeling round the heart, a notch per beat
        ctx.fillStyle = `rgba(210,75,75,${0.15 + 0.15 * beat})`;
        for (let n = 0; n < 10; n++) {
          const a = (n / 10) * TAU + f.n * 0.1 + t * 0.05;
          ctx.beginPath();
          ctx.moveTo(w * 0.5, h * 0.45);
          ctx.lineTo(w * 0.5 + Math.cos(a) * m, h * 0.45 + Math.sin(a) * m);
          ctx.lineTo(w * 0.5 + Math.cos(a + 0.15) * m, h * 0.45 + Math.sin(a + 0.15) * m);
          ctx.fill();
        }
        heart(w * 0.5, h * 0.45, size, 1 - open);
        puppet(w * 0.36, floor, m * 0.07, { arm: -1.4 + step * 0.5, hop });
        // the other puppet's shadow, a memory, flickering in on the downbeat
        if (down > 0.3) {
          ctx.globalAlpha = 0.5 * down;
          puppet(w * 0.64, floor, m * 0.065, { dir: -1, arm: -1.2 });
          ctx.globalAlpha = 1;
        }
        stageEdge();
      }
      ctx.restore();
      ctx.save();
      if (run.hit > 0.05) {
        ctx.fillStyle = `rgba(238,240,242,${0.35 * run.hit})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (ch === 10) {
      // the empty screen, the lamp going down, the heart's shadow left on the paper
      view(lerp(1.3, 1, u), w * 0.5, h * 0.5);
      screen();
      heart(w * 0.5, h * 0.45, m * 0.06 * (1 + 0.05 * beat), 0, mix('#d24b4b', '#3a2a30', smooth(0.3, 1, u)));
      rod(w * 0.5, h * 0.43);
      stageEdge();
    }
    ctx.restore();

    // a paper wipe on each framing change outside the climax
    if (ch !== 8 && ch !== 0 && run.hit > 0.2) {
      ctx.fillStyle = `rgba(11,12,14,${0.45 * run.hit})`;
      ctx.fillRect(w * (1 - (1 - run.hit) * 1.3), 0, w, h);
    }
    // the frame of the little theatre, and its curtain fringe nodding on the beat
    ctx.fillStyle = BLACK;
    ctx.fillRect(0, 0, w, m * 0.025);
    ctx.fillRect(0, 0, m * 0.025, h);
    ctx.fillRect(w - m * 0.025, 0, m * 0.025, h);
    for (let n = 0; n < 40; n++) {
      const x = (n / 40) * w;
      ctx.beginPath();
      ctx.moveTo(x, m * 0.025);
      ctx.lineTo(x + w / 80, m * (0.04 + 0.008 * Math.abs(Math.sin(Math.PI * bar + n * 0.3))));
      ctx.lineTo(x + w / 40, m * 0.025);
      ctx.fill();
    }
  },
};
