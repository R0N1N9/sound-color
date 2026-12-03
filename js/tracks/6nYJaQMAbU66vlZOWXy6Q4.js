// Fais rien (Petit Biscuit Remix) — the pleasure of doing nothing at all.
// STYLE: French New Wave black and white. Handheld, jump cuts inside a shot,
// a hard sun, the sea flat and bright, an intertitle card between scenes.
// STORY: the ronin parks the SUV in a seaside town with nowhere to be,
// drinks a coffee too slowly, wanders the sea wall, dances for no one on the
// promenade, and ends lying on the hood watching the water.
//   0 the town from the hill (title)     1 behind the wheel (POV), then the SUV pulls up
//   2 a café table, the cup, the street   3 the sea wall, walking, jump cuts
//   4 the promenade: a dance for no one   5 on the hood, the sea, the end card
import { rnd, walker, suv, dancer, smooth, lerp, cut, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const W = '#f2f0ea', G1 = '#b8b6b0', G2 = '#76746f', G3 = '#3a3936', K = '#0d0d0c';

export default {
  kind: '2d',
  look: { fg: '#f4f2ec', accent: '#ffffff', scrim: '#161615' },
  style: { fps: 12, overlay: 'grain', grade: 'grayscale(1) contrast(1.15)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'No plan today. That is the plan.' },
    { at: 0.32, until: 0.47, text: 'Let the coffee go cold. Watch who walks by.' },
    { at: 0.48, until: 0.63, text: 'Walk somewhere. Forget why. Keep walking.' },
    { at: 0.64, until: 0.81, text: 'Nobody is watching. Dance anyway.' },
    { at: 0.84, until: 0.97, text: 'An afternoon spent on nothing is not wasted.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    // handheld: the frame drifts a little, and jumps every few seconds
    const jump = Math.floor(t / 2.6);
    ctx.save();
    ctx.translate(Math.sin(t * 0.7) * m * 0.006 + (rnd(jump, 3) - 0.5) * m * 0.02, Math.cos(t * 0.9) * m * 0.004);

    const sky = (top = W, low = G1) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, low);
      ctx.fillStyle = g;
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
    };
    const sea = (y, glitter = 1) => {
      ctx.fillStyle = G2;
      ctx.fillRect(-w * 0.1, y, w * 1.2, h);
      for (let n = 0; n < 60; n++) {
        const x = ((rnd(n, 1) * w * 1.2 + t * m * 0.02 * (0.5 + rnd(n, 2))) % (w * 1.2)) - w * 0.1;
        const yy = y + (rnd(n, 4) ** 2) * (h - y);
        ctx.fillStyle = `rgba(255,255,255,${(0.3 + 0.7 * rnd(n, Math.floor(t * 3))) * glitter * 0.8})`;
        ctx.fillRect(x, yy, m * (0.01 + 0.03 * rnd(n, 5)), 1.5);
      }
    };

    if (shot === 0) {
      // the town from the hill: rooftops, the sea beyond, a hard sun
      sky(W, '#dcdad4');
      sea(h * 0.42);
      ctx.fillStyle = W;
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.18, m * 0.06, 0, TAU);
      ctx.fill();
      for (let n = 0; n < 26; n++) {
        const x = n * w * 0.045 - w * 0.05, bh = h * (0.12 + 0.18 * rnd(n, 7)), y = h * (0.62 + 0.1 * rnd(n, 8));
        ctx.fillStyle = n % 3 ? G3 : K;
        ctx.fillRect(x, y - bh * 0.4, w * 0.05, h);
        ctx.beginPath();
        ctx.moveTo(x - w * 0.004, y - bh * 0.4);
        ctx.lineTo(x + w * 0.025, y - bh * 0.4 - h * 0.05);
        ctx.lineTo(x + w * 0.054, y - bh * 0.4);
        ctx.fill();
        ctx.fillStyle = W;
        if (rnd(n, 9) > 0.4) ctx.fillRect(x + w * 0.015, y - bh * 0.25, w * 0.008, h * 0.02);
      }
    }

    if (shot === 1 && u < 0.45) {
      // through the ronin's own eyes: the windscreen, the wheel, the sea coming up
      sky();
      const near = u / 0.45;
      sea(h * lerp(0.5, 0.46, near), 1.2);
      ctx.fillStyle = G1;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - w * 0.06, h * 0.5);
      ctx.lineTo(w * 0.5 + w * 0.06, h * 0.5);
      ctx.lineTo(w * 1.1, h);
      ctx.lineTo(-w * 0.1, h);
      ctx.fill();
      for (let n = 0; n < 4; n++) {
        const z = ((n / 4 + t * 0.6) % 1) ** 2;
        ctx.fillStyle = K;
        ctx.fillRect(w * 0.5 - w * 0.06 - z * w * 0.55, h * (0.5 + z * 0.5) - h * 0.3 * z, m * (0.004 + z * 0.012), h * 0.3 * z);
      }
      // dash, pillars, mirror, wheel and two hands
      ctx.fillStyle = K;
      ctx.fillRect(-w * 0.1, h * 0.74, w * 1.2, h);
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, -h * 0.1);
      ctx.lineTo(w * 0.1, -h * 0.1);
      ctx.lineTo(-w * 0.02, h * 0.74);
      ctx.lineTo(-w * 0.1, h * 0.74);
      ctx.moveTo(w * 1.1, -h * 0.1);
      ctx.lineTo(w * 0.9, -h * 0.1);
      ctx.lineTo(w * 1.02, h * 0.74);
      ctx.lineTo(w * 1.1, h * 0.74);
      ctx.fill();
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 0.12);
      ctx.fillRect(w * 0.44, h * 0.02, w * 0.12, h * 0.07);
      ctx.fillStyle = G2;
      ctx.fillRect(w * 0.45, h * 0.03, w * 0.1, h * 0.05);
      const turn = Math.sin(t * 0.8) * 0.08;
      ctx.save();
      ctx.translate(w * 0.36, h * 1.02);
      ctx.rotate(turn);
      ctx.strokeStyle = G3;
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.32, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = G1;
      for (const a of [Math.PI * 1.22, Math.PI * 1.78]) {
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * m * 0.32, Math.sin(a) * m * 0.32, m * 0.035, m * 0.05, a, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    if (shot === 1 && u >= 0.45) {
      // the front: the SUV rolls in and stops, a lamppost, the sea behind
      sky();
      sea(h * 0.5);
      ctx.fillStyle = G1;
      ctx.fillRect(-w * 0.1, h * 0.66, w * 1.2, h);
      ctx.fillStyle = K;
      ctx.fillRect(-w * 0.1, h * 0.66, w * 1.2, h * 0.008);
      for (let n = 0; n < 4; n++) {
        const x = w * (0.1 + n * 0.3);
        ctx.fillRect(x, h * 0.28, m * 0.008, h * 0.38);
        ctx.beginPath();
        ctx.arc(x + m * 0.004, h * 0.28, m * 0.018, 0, TAU);
        ctx.fill();
      }
      const stop = smooth(0.45, 0.8, u);
      suv(ctx, lerp(-w * 0.2, w * 0.48, stop), h * 0.82, m * 0.05, K, { glass: G2, spin: stop * 30 });
      if (u > 0.85) walker(ctx, w * 0.48 + m * 0.3, h * 0.82, m * 0.05, K);
    }

    if (shot === 2) {
      // a café table, close: the cup, a hand, the street out of focus behind
      sky(G1, G2);
      for (let n = 0; n < 7; n++) {
        const x = (n * w * 0.18 + t * m * 0.03 * (n % 2 ? 1 : -1)) % (w * 1.3) - w * 0.15;
        ctx.fillStyle = `rgba(13,13,12,${0.25 + 0.2 * rnd(n, 2)})`;
        ctx.beginPath();
        ctx.ellipse(x, h * 0.5, m * 0.05, m * 0.16, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = W;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.82, w * 0.42, h * 0.16, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = G1;
      ctx.beginPath();
      ctx.ellipse(w * 0.46, h * 0.78, m * 0.11, m * 0.035, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = W;
      ctx.fillRect(w * 0.46 - m * 0.05, h * 0.66, m * 0.1, m * 0.1);
      ctx.fillStyle = K;
      ctx.beginPath();
      ctx.ellipse(w * 0.46, h * 0.66, m * 0.05, m * 0.014, 0, 0, TAU);
      ctx.fill();
      // steam that gives up as the coffee cools
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - u)})`;
      ctx.lineWidth = m * 0.004;
      for (let n = 0; n < 3; n++) {
        ctx.beginPath();
        for (let k = 0; k < 20; k++) {
          const yy = h * 0.64 - k * m * 0.01;
          ctx.lineTo(w * 0.45 + n * m * 0.015 + Math.sin(t * 2 + k * 0.4 + n) * m * 0.008, yy);
        }
        ctx.stroke();
      }
      // the ronin, side on, leaning back with nowhere to be
      ctx.save();
      ctx.translate(w * 0.76, h * 0.86);
      ctx.rotate(-0.12);
      walker(ctx, 0, 0, m * 0.11, K);
      ctx.restore();
    }

    if (shot === 3) {
      // the sea wall, a long flat line; the ronin walks it in jump cuts
      sky();
      sea(h * 0.55, 1.2);
      ctx.fillStyle = G3;
      ctx.fillRect(-w * 0.1, h * 0.7, w * 1.2, h * 0.05);
      ctx.fillStyle = K;
      ctx.fillRect(-w * 0.1, h * 0.75, w * 1.2, h);
      const beatX = Math.floor(u * 7) / 7; // jump cuts: the walker skips ahead
      walker(ctx, w * (0.12 + 0.76 * beatX), h * 0.7 + Math.abs(Math.sin(t * 5)) * m * 0.004, m * 0.045, K);
      for (let n = 0; n < 5; n++) {
        const gx = ((n * 0.23 + t * 0.03) % 1.2 - 0.1) * w, gy = h * (0.2 + 0.1 * Math.sin(t * 1.3 + n));
        ctx.strokeStyle = K;
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.moveTo(gx - m * 0.02, gy);
        ctx.quadraticCurveTo(gx - m * 0.01, gy - m * 0.012 * Math.abs(Math.sin(t * 6 + n)), gx, gy);
        ctx.quadraticCurveTo(gx + m * 0.01, gy - m * 0.012 * Math.abs(Math.sin(t * 6 + n)), gx + m * 0.02, gy);
        ctx.stroke();
      }
    }

    if (shot === 4) {
      // the promenade at an angle, tiles running away, a dance for no one
      sky(W, G1);
      ctx.fillStyle = G1;
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, h);
      ctx.lineTo(w * 0.4, h * 0.45);
      ctx.lineTo(w * 0.62, h * 0.45);
      ctx.lineTo(w * 1.1, h);
      ctx.fill();
      ctx.strokeStyle = G2;
      ctx.lineWidth = 1.5;
      for (let n = 0; n < 10; n++) {
        const yy = h * 0.45 + (h * 0.55) * (n / 10) ** 1.6;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      ctx.fillStyle = G3;
      ctx.fillRect(-w * 0.1, h * 0.36, w * 0.5, h * 0.1);
      ctx.fillRect(w * 0.62, h * 0.36, w * 0.5, h * 0.1);
      dancer(ctx, w * 0.5, h * 0.84, m * 0.09, K, bar / 2);
      // a pigeon, unimpressed
      ctx.fillStyle = K;
      ctx.beginPath();
      ctx.ellipse(w * 0.78, h * 0.86, m * 0.02, m * 0.012, 0, 0, TAU);
      ctx.arc(w * 0.795, h * 0.845, m * 0.007, 0, TAU);
      ctx.fill();
    }

    if (shot === 5) {
      // on the hood of the SUV, feet up, the sea all the way out; then FIN
      sky();
      sea(h * 0.46, 1.4);
      ctx.fillStyle = G3;
      ctx.fillRect(-w * 0.1, h * 0.78, w * 1.2, h);
      suv(ctx, w * 0.42, h * 0.9, m * 0.07, K, { glass: G2 });
      ctx.save();
      ctx.translate(w * 0.42 + m * 0.07 * 4.3, h * 0.9 - m * 0.07 * 2.35);
      ctx.rotate(-1.5); // lying back on the bonnet, feet at the grille, hat over the eyes
      walker(ctx, 0, 0, m * 0.05, G1);
      ctx.restore();
      const fin = smooth(0.78, 0.9, u);
      if (fin > 0) {
        ctx.fillStyle = `rgba(13,13,12,${fin})`;
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
        ctx.fillStyle = `rgba(242,240,234,${fin})`;
        ctx.font = `italic 600 ${m * 0.09}px "Shippori Mincho", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('Fin', w * 0.5, h * 0.48);
      }
    }
    ctx.restore();

    // an intertitle card flashes between scenes, the way the old films did
    const edge = MARKS.findIndex((mk) => Math.abs(p - mk) < 0.006 && mk > 0);
    if (edge > 0) {
      ctx.fillStyle = K;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = W;
      ctx.font = `600 ${m * 0.05}px "Shippori Mincho", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(['', 'I', 'II', 'III', 'IV', 'V'][edge], w * 0.5, h * 0.52);
    }
    void beat;
  },
};
