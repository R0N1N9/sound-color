// Something Good — hope that something good is on its way, even if it
// cannot last; patient, bright, a little bittersweet.
// STYLE: oil pastel on toned paper. Thick waxy strokes laid side by side,
// colours scumbled over each other, paper showing through the gaps.
// STORY: the ronin drives along a braided river delta at dusk. Channels split
// and rejoin under the road. They climb a hill and photograph the delta as
// every channel catches the light at once, then sit on the tailgate.
//   0 strokes of water (title)         1 the SUV on the river road
//   2 the channels split under a bridge 3 from the driver's seat: they rejoin, wider, through the windscreen
//   4 the photograph from the hill     5 tailgate, the delta glowing below
import { rnd, clamp, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const TEAL = '#4f8b8c', VIOLET = '#6b5a8e', SILVER = '#c9d3d6', SKY = '#e8b98a', DUSK = '#b0617a', LAND = '#3e4850', PAPER = '#d9cdb6';

export default {
  kind: '2d',
  look: { fg: '#fff8ec', accent: '#e8b98a', scrim: '#2b3138' },
  style: { fps: 12, overlay: 'paper', grade: 'saturate(1.1)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Something good is up ahead. You can feel it in the road.' },
    { at: 0.32, until: 0.47, text: 'Everything splits. Every path is still the river.' },
    { at: 0.48, until: 0.63, text: 'And then it all comes back together, wider.' },
    { at: 0.64, until: 0.81, text: 'Keep the good part while it is here.' },
    { at: 0.84, until: 0.97, text: 'It will not last. That is not the point.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const k = Math.floor(t * 12);

    // one waxy stroke: a fat rounded line, drawn twice with slight offset and broken edges
    const stroke = (x0, y0, x1, y1, wd, col, n, a = 0.85) => {
      ctx.lineCap = 'round';
      for (let j = 0; j < 3; j++) {
        ctx.strokeStyle = mix(col, j === 2 ? '#ffffff' : col, j === 2 ? 0.25 : 0, a * (j === 2 ? 0.4 : 0.7));
        ctx.lineWidth = wd * (j === 2 ? 0.35 : 1 - j * 0.3);
        const jx = (rnd(n + j, k % 3) - 0.5) * wd * 0.4, jy = (rnd(n + j + 7, k % 3) - 0.5) * wd * 0.4;
        ctx.beginPath();
        ctx.moveTo(x0 + jx, y0 + jy);
        ctx.lineTo(x1 + jx, y1 + jy);
        ctx.stroke();
      }
    };
    // fill a band with parallel strokes in a direction
    // fill an area with short pastel dabs at a loose angle, paper showing between them
    const hatch = (x, y, bw, bh, col, n, ang = -0.15, dens = 1) => {
      const count = Math.floor((bw * bh) / (m * m) * 260 * dens);
      for (let j = 0; j < count; j++) {
        const cx = x + rnd(n + j, 1) * bw, cy = y + rnd(n + j, 2) * bh;
        const a = ang + (rnd(n + j, 3) - 0.5) * 0.7, len = m * (0.03 + rnd(n + j, 4) * 0.05);
        const c = mix(col, rnd(n + j, 5) > 0.5 ? '#ffffff' : '#000000', 0.12 * rnd(n + j, 6));
        stroke(cx - Math.cos(a) * len / 2, cy - Math.sin(a) * len / 2, cx + Math.cos(a) * len / 2, cy + Math.sin(a) * len / 2, m * 0.016, c, n + j, 0.8);
      }
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    // sky strokes: peach to dusk pink
    const skyH = shot === 2 || shot === 3 ? h * 0.2 : h * 0.5;
    for (let j = 0; j < 5; j++) hatch(0, (j / 5) * skyH, w, skyH / 5 + m * 0.02, mix(DUSK, SKY, j / 4), 2000 + j * 300, 0.12 * (j % 2 ? 1 : -1), 1.3);

    // a channel of the delta: a wavering band of teal/violet/silver strokes
    const channel = (pts, wd, n) => {
      const cols = [TEAL, VIOLET, SILVER];
      for (let s = 0; s < pts.length - 1; s++) {
        const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
        for (let c = 0; c < 3; c++) {
          const off = (c - 1) * wd * 0.3;
          stroke(x0, y0 + off, x1, y1 + off, wd * (c === 2 ? 0.35 : 0.6), cols[(c + s + n) % 3], n + s * 7 + c, 0.85);
        }
      }
    };
    // a braided channel path: sine-wavy, splits by phase
    const braid = (y, amp, phase, n, wd, x0 = -0.05, x1 = 1.05) => {
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const x = lerp(x0, x1, s / 10) * w;
        pts.push([x, y + Math.sin(s * 0.9 + phase + t * 0.25) * amp]);
      }
      channel(pts, wd, n);
    };

    if (shot === 0) {
      // the first strokes: water laid in across the paper
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      const run = smooth(0, 0.9, u);
      for (let n = 0; n < 7; n++) braid(h * (0.3 + n * 0.08), m * 0.03, n * 1.3, n * 40, m * 0.035, -0.05, -0.05 + 1.1 * clamp(run * 1.4 - n * 0.06));
    }

    if (shot === 1) {
      // the SUV on a river road, delta strokes below, dusk above
      hatch(0, h * 0.5, w, h * 0.5, LAND, 1, 0.03);
      for (let n = 0; n < 3; n++) braid(h * (0.72 + n * 0.08), m * 0.015, n, 100 + n * 30, m * 0.03);
      stroke(-10, h * 0.62, w + 10, h * 0.6, m * 0.035, '#2b3138', 200);
      const x = lerp(w * 0.2, w * 0.7, u);
      suv(ctx, x, h * 0.615, m * 0.04, '#1e2328', { glass: SKY, lights: 1, spin: t * 6, lamp: '#ffe2b0' });
    }

    if (shot === 2 || shot === 3) {
      const pov = shot === 3;
      // from above the bridge: channels braid; shot 3 they converge into one wide band
      hatch(0, skyH, w, h - skyH, LAND, 2, 0.02, 0.8);
      const join = shot === 3 ? smooth(0, 0.9, u) : 0, split = shot === 2 ? smooth(0, 0.7, u) : 1;
      const N = 6;
      for (let n = 0; n < N; n++) {
        const spread = (n - (N - 1) / 2) * m * 0.075 * split * (1 - join);
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const x = (s / 12) * w * 1.1 - w * 0.05;
          const fan = Math.sin((s / 12) * Math.PI);
          pts.push([x, h * 0.6 + spread * fan + Math.sin(s * 1.1 + n * 1.7 + t * 0.4) * m * 0.02 * fan]);
        }
        channel(pts, m * lerp(0.03, 0.05, join), 300 + n * 20);
      }
      if (join > 0.5) {
        // the wide river catches the light
        stroke(-10, h * 0.6, w + 10, h * 0.6, m * 0.1 * smooth(0.5, 1, join), SILVER, 400, 0.5);
      }
      if (!pov) {
        // the bridge and the SUV crossing it
        stroke(w * 0.42, skyH, w * 0.48, h, m * 0.045, '#2b3138', 450);
        suv(ctx, w * 0.45, lerp(h * 0.4, h * 0.85, u) + m * 0.02, m * 0.018, '#14181c', { glass: SKY, lights: 1, dir: 1 });
      } else {
        // first person: the dash, the wheel and their own hands, the river through the glass
        const D = '#1a1d21', sway = Math.sin(t * 0.7) * m * 0.006;
        ctx.fillStyle = D;
        ctx.fillRect(0, 0, w, h * 0.07);
        ctx.fillRect(0, 0, w * 0.05, h);
        ctx.fillRect(w * 0.95, 0, w * 0.05, h);
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, h * 0.74);
        ctx.quadraticCurveTo(w * 0.5, h * 0.68, w, h * 0.74);
        ctx.lineTo(w, h);
        ctx.fill();
        hatch(0, h * 0.74, w, h * 0.26, '#25292e', 460, 0.0, 0.7);
        // mirror with the road behind in it
        ctx.fillStyle = '#121417';
        ctx.fillRect(w * 0.42, h * 0.07, w * 0.16, h * 0.07);
        stroke(w * 0.43, h * 0.11, w * 0.57, h * 0.105, m * 0.02, SKY, 470, 0.7);
        // the wheel, two hands on it
        ctx.strokeStyle = '#0e1012';
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(w * 0.34 + sway, h * 1.02, m * 0.26, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        for (const d of [-1, 1]) {
          ctx.fillStyle = '#5a4436';
          ctx.beginPath();
          ctx.ellipse(w * 0.34 + sway + d * m * 0.2, h * 0.86, m * 0.035, m * 0.025, d * 0.6, 0, TAU);
          ctx.fill();
        }
      }
    }

    if (shot === 4) {
      // on the hill: the ronin photographs the delta, flash on the beat bar
      hatch(0, h * 0.5, w, h * 0.5, LAND, 3, 0.02);
      for (let n = 0; n < 6; n++) braid(h * (0.58 + n * 0.055), m * 0.02, n * 1.4, 500 + n * 30, m * 0.025);
      // the hill in the foreground
      ctx.fillStyle = '#2b3138';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.25, h * 0.66, w * 0.55, h);
      ctx.fill();
      hatch(0, h * 0.72, w * 0.5, h * 0.3, '#22272c', 4, -0.4, 1.4);
      const flash = Math.exp(-((bar / 4) % 1) * 12);
      shooter(ctx, w * 0.27, h * 0.75, m * 0.06, '#15181b', { dir: 1, flash });
      suv(ctx, w * 0.1, h * 0.86, m * 0.035, '#15181b', { glass: SKY });
      if (flash > 0.6) {
        ctx.fillStyle = `rgb(255 250 235 / ${(flash - 0.6) * 0.8})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 5) {
      // tailgate up, sitting on the back; the delta glows below in the last light
      hatch(0, h * 0.5, w, h * 0.5, mix(LAND, DUSK, 0.2), 5, 0.02);
      const glowAmt = 0.6 + 0.4 * Math.sin(t * 0.5);
      for (let n = 0; n < 7; n++) braid(h * (0.56 + n * 0.05), m * 0.02, n * 1.2, 600 + n * 30, m * 0.025);
      stroke(0, h * 0.6, w, h * 0.62, m * 0.06 * glowAmt, SKY, 700, 0.35);
      ctx.fillStyle = '#1d2226';
      ctx.fillRect(0, h * 0.84, w, h * 0.16);
      suv(ctx, w * 0.55, h * 0.86, m * 0.06, '#121518', { glass: DUSK, dir: -1, open: 1 });
      // sitting on the bumper under the raised gate, swinging a leg
      ctx.save();
      ctx.translate(w * 0.55 + m * 0.06 * 4.3, h * 0.86 - m * 0.06 * 0.9);
      walker(ctx, 0, 0, m * 0.035, '#121518');
      ctx.strokeStyle = '#121518';
      ctx.lineWidth = m * 0.008;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -m * 0.01);
      ctx.lineTo(m * 0.03 + Math.sin(bar * Math.PI * 0.5) * m * 0.01, m * 0.035);
      ctx.stroke();
      ctx.restore();
    }
  },
};
