// Silver and Gold — City and Colour. A gentle, wintry certainty that riches
// are not the point; what you keep is warmth, quiet and the people near you.
// STYLE: a steel engraving come to life — cream paper, everything built of
// crosshatched lines, tone made by line density; only firelight and starlight
// are allowed colour. Drawn on eights.
// STORY: the ronin walks a snowy town past windows full of treasure, leaves
// it for a camp by the SUV, lights a fire, and photographs the night sky.
//   0 the town in snow (title)                 1 past a window full of treasure
//   2 out past the last lamp, to the camp      3 the fire, sitting by the SUV
//   4 POV through the viewfinder: the stars    5 wide: the camp, small and warm in the snow
import { rnd, clamp, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const INK = '#2b211b', PAPER = '#efe6d2', GOLD = '#c99a3a', SILVER = '#aeb7c4';

export default {
  kind: '2d',
  look: { fg: '#2b211b', accent: '#9a6c1e', scrim: '#efe6d2' },
  style: { fps: 8, overlay: 'paper', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Every window in town is selling something that shines.' },
    { at: 0.32, until: 0.47, text: 'Walk on past the last lamp. None of it was the point.' },
    { at: 0.48, until: 0.63, text: 'A small fire, a cold night, and enough.' },
    { at: 0.64, until: 0.81, text: 'One picture of the sky. Worth more than it looks.' },
    { at: 0.84, until: 0.97, text: 'Keep the warm things close. Let the rest glitter.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const lw = Math.max(0.7, m * 0.0016);

    // tone by hatching: fill a path with lines at an angle; more passes = darker
    const hatch = (path, tone, ang = 0.8, seed = 0, box = [0, 0, w, h]) => {
      ctx.save();
      path();
      ctx.clip();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      const gap = m * 0.012;
      const passes = Math.ceil(tone * 3);
      for (let pass = 0; pass < passes; pass++) {
        const a = ang + pass * 0.9, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(box[2], box[3]) / 2 + 2;
        const ox = box[0] + box[2] / 2, oy = box[1] + box[3] / 2;
        ctx.beginPath();
        for (let d = -R; d < R; d += gap / (pass === passes - 1 ? Math.max(0.35, tone * 3 - pass) : 1)) {
          const j = (rnd(Math.floor(d), seed + pass + k) - 0.5) * lw; // the burin wobbles
          ctx.moveTo(ox + ca * -R - sa * (d + j), oy + sa * -R + ca * (d + j));
          ctx.lineTo(ox + ca * R - sa * d, oy + sa * R + ca * d);
        }
        ctx.stroke();
      }
      ctx.restore();
    };
    const rect = (x, y, rw, rh) => () => { ctx.beginPath(); ctx.rect(x, y, rw, rh); };
    const outline = (fn) => { ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.8; fn(); ctx.stroke(); };
    const snow = (n, fall = 1, col = INK) => {
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const x = (rnd(i, 1) * w + Math.sin(t * 0.7 + i) * m * 0.01) % w;
        const y = ((rnd(i, 2) * h + t * m * 0.03 * fall * (0.5 + rnd(i, 3))) % h);
        ctx.fillRect(x, y, lw * 2.2, lw * 2.2);
      }
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0 || shot === 1) {
      // a street of narrow houses, snow on the roofs, one window lit gold
      const close = shot === 1, push = close ? 1.9 : 1, pan = close ? lerp(0.1, 0.32, u) : 0.05 * u;
      ctx.save();
      ctx.translate(w / 2, h * 0.7);
      ctx.scale(push, push);
      ctx.translate(-w / 2 - pan * w, -h * 0.7);
      hatch(rect(0, 0, w * 1.6, h * 0.62), 0.25, 0.2, 1, [0, 0, w * 1.6, h * 0.62]); // sky
      for (let n = 0; n < 9; n++) {
        const x = n * w * 0.17 - w * 0.05, hw = w * 0.15, top = h * (0.28 + rnd(n, 4) * 0.12);
        const house = () => { ctx.beginPath(); ctx.moveTo(x, h * 0.72); ctx.lineTo(x, top); ctx.lineTo(x + hw / 2, top - h * 0.08); ctx.lineTo(x + hw, top); ctx.lineTo(x + hw, h * 0.72); ctx.closePath(); };
        ctx.fillStyle = PAPER;
        house();
        ctx.fill();
        hatch(house, 0.45 + 0.3 * rnd(n, 5), 0.8 + n * 0.2, n, [x, top - h * 0.08, hw, h * 0.8 - top]);
        outline(house);
        // snow on the roof: paper left bare
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.moveTo(x - 2, top + 3); ctx.lineTo(x + hw / 2, top - h * 0.08 - 2); ctx.lineTo(x + hw + 2, top + 3); ctx.lineTo(x + hw / 2, top - h * 0.06); ctx.fill();
        // the shop window: treasure, the only colour in town
        const shop = n === 3;
        const wx = x + hw * 0.18, wy = h * 0.5, ww = hw * 0.64, wh = h * 0.16;
        ctx.fillStyle = shop ? '#f3dfa6' : PAPER;
        ctx.fillRect(wx, wy, ww, wh);
        outline(() => { ctx.beginPath(); ctx.rect(wx, wy, ww, wh); });
        if (shop) for (let c = 0; c < 14; c++) {
          ctx.fillStyle = c % 3 ? GOLD : SILVER;
          ctx.beginPath();
          ctx.arc(wx + ww * (0.1 + rnd(c, 6) * 0.8), wy + wh * (0.35 + rnd(c, 7) * 0.55), m * (0.006 + rnd(c, 8) * 0.01) * (1 + 0.2 * beat), 0, TAU);
          ctx.fill();
        }
      }
      // the street, bare paper with ruts
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      for (let r = 0; r < 6; r++) {
        ctx.beginPath(); ctx.moveTo(0, h * (0.76 + r * 0.04)); ctx.lineTo(w * 1.6, h * (0.75 + r * 0.045)); ctx.stroke();
      }
      const wx = close ? w * (0.36 + 0.32 + u * 0.25) : w * (0.1 + u * 0.1);
      walker(ctx, wx, h * 0.74, m * 0.04, INK);
      ctx.restore();
      snow(140, 1);
    }

    if (shot === 2) {
      // the road out: one last lamp, hills, pines and a far camp light
      hatch(rect(0, 0, w, h * 0.6), 0.55, 0.3, 11, [0, 0, w, h * 0.6]);
      const hill = () => { ctx.beginPath(); ctx.moveTo(0, h * 0.62); ctx.quadraticCurveTo(w * 0.5, h * 0.48, w, h * 0.6); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); };
      ctx.fillStyle = PAPER; hill(); ctx.fill();
      hatch(hill, 0.12, -0.3, 12);
      outline(hill);
      for (let n = 0; n < 12; n++) {
        const x = w * (0.55 + rnd(n, 9) * 0.45), y = h * (0.55 + rnd(n, 10) * 0.04), s = m * (0.04 + rnd(n, 11) * 0.04);
        const pine = () => { ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x - s * 0.6, y); ctx.closePath(); };
        ctx.fillStyle = PAPER; pine(); ctx.fill(); hatch(pine, 0.8, 1.2, n + 20, [x - s, y - s * 2, s * 2, s * 2]); outline(pine);
      }
      // the last lamp
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.2, h * 0.32, lw * 3, h * 0.33);
      ctx.fillStyle = `rgba(201,154,58,${0.25 + 0.1 * beat})`;
      ctx.beginPath(); ctx.arc(w * 0.2, h * 0.32, m * 0.07, 0, TAU); ctx.fill();
      // the SUV waiting far up the hill, a speck of fire beside it
      suv(ctx, w * 0.78, h * 0.565, m * 0.012, INK, { dir: -1, open: 1 });
      ctx.fillStyle = GOLD; ctx.fillRect(w * 0.725, h * 0.555, m * 0.006, m * 0.006);
      walker(ctx, w * lerp(0.25, 0.55, u), h * lerp(0.66, 0.58, u), m * lerp(0.035, 0.022, u), INK);
      snow(90, 0.8);
    }

    if (shot === 3) {
      // the camp: SUV, tailgate up, a fire, the ronin sitting close
      hatch(rect(0, 0, w, h), 0.85, 0.5, 30);
      const gx = h * 0.76;
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, gx, w, h - gx);
      hatch(rect(0, gx, w, h - gx), 0.1, -0.2, 31, [0, gx, w, h - gx]);
      // firelight lifts the hatching around the fire
      const fx = w * 0.56, glowR = m * (0.34 + 0.03 * Math.sin(t * 5));
      const g = ctx.createRadialGradient(fx, gx, 0, fx, gx, glowR);
      g.addColorStop(0, 'rgba(243,214,150,0.95)');
      g.addColorStop(1, 'rgba(239,230,210,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      suv(ctx, w * 0.3, gx, m * 0.05, INK, { dir: 1, open: 1, glass: '#c8b48a' });
      // flames: gold strokes, the second colour in the film
      for (let f = 0; f < 9; f++) {
        const fh = m * (0.05 + 0.06 * rnd(f, k)) * (1 + 0.2 * beat);
        ctx.strokeStyle = f % 2 ? GOLD : '#a24a1a';
        ctx.lineWidth = lw * 3;
        ctx.beginPath();
        ctx.moveTo(fx + (f - 4) * m * 0.008, gx);
        ctx.quadraticCurveTo(fx + (f - 4) * m * 0.004 + Math.sin(t * 6 + f) * m * 0.01, gx - fh * 0.6, fx + (f - 4) * m * 0.002, gx - fh);
        ctx.stroke();
      }
      // sparks rising
      ctx.fillStyle = GOLD;
      for (let s = 0; s < 18; s++) {
        const life = (t * 0.4 + rnd(s, 3)) % 1;
        ctx.fillRect(fx + Math.sin(t + s) * m * 0.05 * life, gx - life * h * 0.5, lw * 2.5, lw * 2.5);
      }
      ctx.save();
      ctx.translate(w * 0.47, gx);
      ctx.scale(1, 0.75); // sitting
      walker(ctx, 0, 0, m * 0.045, INK);
      ctx.restore();
    }

    if (shot === 4) {
      // through the ronin's own viewfinder: the night sky, framing, focusing, the shutter
      const breathe = Math.sin(t * 0.9) * m * 0.006;
      ctx.fillStyle = '#1d1712';
      ctx.fillRect(0, 0, w, h);
      hatch(rect(0, 0, w, h), 1, 0.4, 40);
      // the treeline
      for (let n = 0; n < 22; n++) {
        const x = (n / 21) * w, s = m * (0.06 + rnd(n, 12) * 0.08);
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.moveTo(x, h * 0.8 - s * 2 + breathe); ctx.lineTo(x + s * 0.6, h * 0.82); ctx.lineTo(x - s * 0.6, h * 0.82); ctx.fill();
      }
      ctx.fillRect(0, h * 0.82, w, h);
      // stars: silver, one gold — the only light the camera wants
      const focus = smooth(0, 0.5, u);
      for (let s = 0; s < 120; s++) {
        const x = rnd(s, 13) * w, y = rnd(s, 14) * h * 0.7 + breathe, r = (lw * (1 + rnd(s, 15) * 2.2)) * lerp(3, 1, focus);
        ctx.fillStyle = s === 7 ? GOLD : SILVER;
        ctx.globalAlpha = lerp(0.35, 1, focus) * (0.6 + 0.4 * Math.sin(t * 2 + s));
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // viewfinder furniture: brackets, centre mark, a meter
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = lw * 2;
      const bx = w * 0.12, by = h * 0.14, bw = w * 0.76, bh = h * 0.72, c = m * 0.05;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = bx + sx * bw, y = by + sy * bh;
        ctx.beginPath(); ctx.moveTo(x + (sx ? -c : c), y); ctx.lineTo(x, y); ctx.lineTo(x, y + (sy ? -c : c)); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(w / 2, h / 2, m * 0.03, 0, TAU); ctx.stroke();
      for (let n = 0; n < 9; n++) ctx.fillRect(w * 0.9, h * (0.3 + n * 0.045), m * (n === 4 ? 0.025 : 0.012), lw * 1.5);
      // the shutter: a flash of bare paper, then the frame is kept
      const shut = u > 0.7 && u < 0.76 ? 1 : 0;
      if (shut) { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h); }
    }

    if (shot === 5) {
      // wide and high: a little warm camp in a field of snow under a silver sky
      hatch(rect(0, 0, w, h * 0.62), 0.7, 0.25, 50, [0, 0, w, h * 0.62]);
      for (let s = 0; s < 90; s++) {
        ctx.fillStyle = s % 11 ? SILVER : GOLD;
        ctx.fillRect(rnd(s, 16) * w, rnd(s, 17) * h * 0.55, lw * 2.4, lw * 2.4);
      }
      const field = () => { ctx.beginPath(); ctx.moveTo(0, h * 0.64); ctx.quadraticCurveTo(w * 0.3, h * 0.56, w * 0.6, h * 0.62); ctx.quadraticCurveTo(w * 0.85, h * 0.66, w, h * 0.6); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); };
      ctx.fillStyle = PAPER; field(); ctx.fill(); hatch(field, 0.08, -0.4, 51); outline(field);
      const cx = w * 0.5, cy = h * 0.66 + lerp(0, -h * 0.01, u);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * 0.12);
      g.addColorStop(0, 'rgba(243,200,110,0.9)');
      g.addColorStop(1, 'rgba(243,200,110,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - m * 0.2, cy - m * 0.2, m * 0.4, m * 0.4);
      suv(ctx, cx - m * 0.06, cy, m * 0.014, INK, { open: 1 });
      ctx.fillStyle = GOLD;
      ctx.fillRect(cx + m * 0.012, cy - m * 0.008, m * 0.006, m * 0.008);
      shooter(ctx, cx + m * 0.045, cy, m * 0.011, INK, { dir: -1 });
      snow(70, 0.5);
    }
  },
};
