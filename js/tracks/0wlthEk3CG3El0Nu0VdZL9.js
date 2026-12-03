// everything's worth it — quiet gratitude: a calm morning after a long road,
// and the feeling that every hard mile was worth this.
// STYLE: a lo-fi anime cel. Flat colour, one shadow tone, soft dark outlines,
// puffy clouds, everything breathing gently on twos.
// STORY: the ronin wakes in the back of the SUV, sits on the tailgate with a
// coffee, walks up a green hill, photographs the valley, and dances a little
// at the top with the SUV parked far below.
//   0 through the back window from inside: sky, sun, hills (title, first person)
//   1 waking up in the back of the SUV        2 the tailgate, a coffee, steam
//   3 looking down: own feet on the hill path (first person)
//   4 the top: photographing the valley       5 a small dance, the SUV far below
import { rnd, walker, dancer, shooter, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];
const RED = '#b53d2b', RED2 = '#8e2f22', SKY = '#9fd0e4', SKY2 = '#cfeaf0', SUN = '#ffd85a';
const HILL = '#7fbf6a', HILL2 = '#5e9e55', FAR = '#a9d49a', LINE = '#2b1d1a', SKIN = '#e9b48c', CLOTH = '#2f3a4a';

export default {
  kind: '2d',
  look: { fg: '#2b1d1a', accent: '#b53d2b', scrim: '#cfeaf0' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.08)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Morning comes in through the back window.' },
    { at: 0.32, until: 0.49, text: 'Nothing has to happen yet. Coffee first.' },
    { at: 0.5, until: 0.65, text: 'One foot, then the other. The path knows the way.' },
    { at: 0.66, until: 0.81, text: 'Every hard mile was leading up to this.' },
    { at: 0.84, until: 0.97, text: 'So it was worth it. All of it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    const lw = Math.max(1.5, m * 0.004);
    const breathe = Math.sin(t * 1.2) * 0.5 + 0.5;
    const ink = (fill) => {
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    // a puffy cloud: outlines first, fills on top, so only the outside edge shows
    const cloud = (x, y, s) => {
      const puffs = [[0, 0, 1], [-1, 0.25, 0.7], [1, 0.2, 0.75], [-0.45, -0.45, 0.7], [0.5, -0.4, 0.65]];
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw * 2;
      for (const [a, b, r] of puffs) { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = '#ffffff';
      for (const [a, b, r] of puffs) { ctx.beginPath(); ctx.arc(x + a * s, y + b * s, r * s, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#dcebf2';
      ctx.beginPath(); ctx.arc(x + 0.2 * s, y + 0.35 * s, 0.75 * s, 0, Math.PI); ctx.fill();
    };
    const hills = (top, y0, drift) => {
      for (const [col, off, amp, f] of [[FAR, 0, 0.05, 1.3], [HILL, 0.08, 0.06, 0.9], [HILL2, 0.17, 0.05, 1.7]]) {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += w / 40) ctx.lineTo(x, y0 + h * off - h * amp * (1 + 0.04 * breathe) * Math.sin(x / w * f * Math.PI + drift + off * 9));
        ctx.lineTo(w, h);
        ctx.closePath();
        ink(col);
      }
      if (top) {
        ctx.fillStyle = SUN;
        ctx.beginPath();
        ctx.arc(top[0], top[1], m * 0.07 * (1 + 0.03 * breathe), 0, TAU);
        ctx.fill();
      }
    };
    const sky = () => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, SKY);
      g.addColorStop(1, SKY2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };

    if (shot === 0) {
      // first person, lying in the back: the rear window cut out of the red curtains
      sky();
      ctx.fillStyle = SUN;
      ctx.beginPath();
      ctx.arc(w * 0.62, h * 0.38, m * 0.08 * (1 + 0.04 * breathe), 0, TAU);
      ctx.fill();
      cloud(w * 0.35 + t * m * 0.01, h * 0.28, m * 0.05);
      hills(null, h * 0.62, t * 0.05);
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.roundRect(w * 0.2, h * 0.16, w * 0.6, h * 0.58, m * 0.05);
      ctx.fill('evenodd');
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw * 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.2, h * 0.16, w * 0.6, h * 0.58, m * 0.05);
      ctx.stroke();
      // curtain folds, pulled aside, swaying a little
      ctx.fillStyle = RED2;
      for (const s of [0, 1]) for (let f = 0; f < 4; f++) {
        const x = s ? w * (0.82 + f * 0.035) : w * (0.18 - f * 0.035);
        ctx.fillRect(x + Math.sin(t + f) * m * 0.003, 0, m * 0.008, h * 0.8);
      }
      // the sleeping-bag edge and two feet at the bottom of the frame
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.05, w * 0.45, h * 0.2, 0, 0, TAU);
      ink(CLOTH);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * (0.5 + s * 0.06), h * 0.88, m * 0.035, m * 0.05, 0, 0, TAU);
        ink(SKIN);
      }
    }

    if (shot === 1) {
      // inside the SUV from the side door: the ronin stretches awake, light across the bag
      ctx.fillStyle = RED;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = SKY2;
      ctx.beginPath();
      ctx.roundRect(w * 0.12, h * 0.12, w * 0.3, h * 0.3, m * 0.03);
      ctx.roundRect(w * 0.5, h * 0.12, w * 0.36, h * 0.3, m * 0.03);
      ctx.fill();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,140,0.35)';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.42);
      ctx.lineTo(w * 0.86, h * 0.42);
      ctx.lineTo(w * 0.7, h * 0.85);
      ctx.lineTo(w * 0.25, h * 0.85);
      ctx.fill();
      ctx.beginPath();
      ctx.rect(0, h * 0.72, w, h * 0.28);
      ink(RED2);
      ctx.beginPath();
      ctx.roundRect(w * 0.15, h * 0.6, w * 0.6, h * 0.14, m * 0.05);
      ink(CLOTH);
      // sitting up out of the bag as the shot goes on
      const up = smooth(0.2, 0.7, u);
      ctx.save();
      ctx.translate(w * 0.24, h * 0.66);
      ctx.rotate(lerp(-Math.PI / 2, 0, up));
      walker(ctx, 0, 0, m * 0.06, LINE);
      ctx.restore();
      if (up > 0.9) {
        // the stretch
        ctx.strokeStyle = LINE;
        ctx.lineWidth = m * 0.012;
        ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(w * 0.24 + s * m * 0.02, h * 0.66 - m * 0.13);
          ctx.lineTo(w * 0.24 + s * m * 0.06, h * 0.66 - m * 0.24);
          ctx.stroke();
        }
      }
    }

    if (shot === 2) {
      // outside: the SUV with its tailgate up, the ronin perched with a cup, steam curling
      sky();
      cloud(w * 0.2 + t * m * 0.008, h * 0.2, m * 0.06);
      cloud(w * 0.75 - t * m * 0.006, h * 0.14, m * 0.045);
      hills([w * 0.85, h * 0.3], h * 0.6, 0.6);
      const gx = w * 0.42, gy = h * 0.86;
      suv(ctx, gx, gy, m * 0.06, '#e8e2d4', { dir: -1, glass: SKY, open: 1 });
      walker(ctx, gx + m * 0.29, gy - m * 0.075, m * 0.04, LINE);
      ctx.beginPath();
      ctx.roundRect(gx + m * 0.31, gy - m * 0.13, m * 0.022, m * 0.026, m * 0.004);
      ink('#ffffff');
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = lw;
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        for (let k = 0; k < 14; k++) {
          const yy = gy - m * 0.14 - k * m * 0.008, xx = gx + m * 0.32 + s * m * 0.006 + Math.sin(t * 2 + k * 0.6 + s) * m * 0.006;
          k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
        }
        ctx.stroke();
      }
    }

    if (shot === 3) {
      // first person, looking down: own boots stepping up a dirt path through the grass
      ctx.fillStyle = HILL;
      ctx.fillRect(0, 0, w, h);
      const scroll = t * m * 0.25;
      ctx.strokeStyle = HILL2;
      ctx.lineWidth = lw;
      for (let i = 0; i < 90; i++) {
        const x = rnd(i, 1) * w, y = (rnd(i, 2) * h * 1.2 + scroll) % (h * 1.2) - h * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(t * 2 + i) * m * 0.01, y - m * 0.03);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h);
      ctx.bezierCurveTo(w * 0.4, h * 0.6, w * 0.55, h * 0.4, w * 0.48, 0);
      ctx.lineTo(w * 0.62, 0);
      ctx.bezierCurveTo(w * 0.7, h * 0.4, w * 0.6, h * 0.6, w * 0.72, h);
      ink('#c9a77a');
      for (let i = 0; i < 12; i++) {
        const y = (i * h * 0.12 + scroll * 0.9) % (h * 1.2) - h * 0.1;
        ctx.beginPath();
        ctx.ellipse(w * (0.48 + rnd(i, 3) * 0.14), y, m * 0.012, m * 0.007, 0, 0, TAU);
        ink('#a8865a');
      }
      // the boots, alternating on the beat
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const x = w * (0.5 + s * 0.09), y = h * 0.7 - lift * h * 0.12;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.07, h * 1.05);
        ctx.lineTo(x - m * 0.05, y);
        ctx.lineTo(x + m * 0.05, y);
        ctx.lineTo(x + m * 0.07, h * 1.05);
        ink(CLOTH);
        ctx.beginPath();
        ctx.ellipse(x, y - m * 0.05, m * 0.065, m * 0.09, 0, 0, TAU);
        ink('#3b2a20');
      }
    }

    if (shot === 4) {
      // the top of the hill: the ronin raises the camera to the valley; one flash
      sky();
      cloud(w * 0.3 + t * m * 0.01, h * 0.22, m * 0.07);
      hills([w * 0.2, h * 0.32], h * 0.68, 1.4);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h);
      ctx.quadraticCurveTo(w * 0.78, h * 0.6, w * 1.05, h * 0.7);
      ctx.lineTo(w * 1.05, h);
      ink(HILL2);
      const flash = Math.exp(-((bar / 4) % 1) * 12);
      shooter(ctx, w * 0.8, h * 0.72, m * 0.07, LINE, { dir: -1, flash });
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = lw;
      for (let s = 0; s < 6; s++) {
        const a = s * 1.05 + t;
        ctx.beginPath();
        ctx.moveTo(w * 0.2 + Math.cos(a) * m * 0.09, h * 0.32 + Math.sin(a) * m * 0.09);
        ctx.lineTo(w * 0.2 + Math.cos(a) * m * 0.12, h * 0.32 + Math.sin(a) * m * 0.12);
        ctx.stroke();
      }
    }

    if (shot === 5) {
      // wide: a little dance at the top, the SUV parked far below, birds going over
      sky();
      cloud(w * 0.6 + t * m * 0.006, h * 0.18, m * 0.05);
      hills([w * 0.15, h * 0.2], h * 0.72, 2.2);
      suv(ctx, w * 0.22, h * 0.84, m * 0.014, '#e8e2d4', { glass: SKY });
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h);
      ctx.quadraticCurveTo(w * 0.62, h * 0.52, w * 0.82, h);
      ink(HILL);
      dancer(ctx, w * 0.62, h * 0.635, m * 0.045, LINE, bar / 2);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      for (let i = 0; i < 4; i++) {
        const x = ((t * m * 0.05 + i * w * 0.12) % (w * 1.2)) - w * 0.1, y = h * (0.3 + 0.05 * i), fl = Math.sin(t * 6 + i) * m * 0.008;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.015, y + fl);
        ctx.quadraticCurveTo(x - m * 0.007, y - m * 0.006, x, y);
        ctx.quadraticCurveTo(x + m * 0.007, y - m * 0.006, x + m * 0.015, y + fl);
        ctx.stroke();
      }
    }
  },
};
