// Sunshine — Atmosphere. A day off with nothing planned and the sun out:
// gratitude for small, ordinary good things.
// STYLE: a child's crayon drawing on paper, every line redrawn a little
// differently each frame, fills scribbled in.
// STORY: the ronin wakes in the SUV with the sun in the window, drives to the
// park with the windows down, eats in the grass, dances barefoot, and falls
// asleep under the tree beside the SUV as the moon comes up.
//   0 the sun climbs over a hill (title)       1 waking in the SUV, sun at the window
//   2 POV: driving, hands on the wheel           3 a picnic in the long grass
//   4 POV: looking down at bare feet dancing     5 asleep under the tree, moon up
import { rnd, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAPER = '#fbf6ea';
const C = { sun: '#f6b81a', sky: '#7ec4ea', grass: '#4c9c3c', dark: '#2d452b', tree: '#7a5230', car: '#d2453a', skin: '#e8b48a', ink: '#2a2420', blanket: '#e05a8a', night: '#2a3466' };

export default {
  kind: '2d',
  look: { fg: '#2a2420', accent: '#f6b81a', scrim: '#fbf6ea' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(1.15)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nothing on the calendar. Just this light.' },
    { at: 0.32, until: 0.47, text: 'Windows down. Nowhere in particular.' },
    { at: 0.48, until: 0.63, text: 'Small things, every one of them good.' },
    { at: 0.64, until: 0.81, text: 'Shoes off. Let the grass keep time.' },
    { at: 0.84, until: 0.97, text: 'The day folds up warm. Do it again tomorrow.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8), { i: shot, u } = cut(p, MARKS);
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.006 * a;

    // crayon line: drawn twice, never quite on top of itself
    const line = (pts, color, width = 0.006, seed = 0, close = false) => {
      ctx.strokeStyle = color;
      ctx.lineCap = ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = m * width * (pass ? 0.6 : 1);
        ctx.globalAlpha = pass ? 0.55 : 0.9;
        ctx.beginPath();
        pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + j(seed + n * 3 + pass), y + j(seed + n * 3 + 1 + pass)));
        if (close) ctx.closePath();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    // scribbled fill: zigzags clipped to the shape, with paper showing through
    const fill = (pts, color, seed = 0, dense = 1) => {
      ctx.save();
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.clip();
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const step = m * 0.012 / dense, tilt = 0.6 + rnd(seed, 1) * 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = m * 0.009;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let y = y0 - (x1 - x0) * tilt, n = 0; y < y1 + step; y += step, n++) {
        ctx.moveTo(x0 - 4, y + j(seed + n));
        ctx.lineTo(x1 + 4, y + (x1 - x0) * tilt + j(seed + n + 50));
      }
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    };
    const blob = (cx, cy, rx, ry, color, seed, outline = true) => {
      const pts = [];
      for (let a = 0; a < 14; a++) {
        const r = 1 + (rnd(seed + a, 7) - 0.5) * 0.15;
        pts.push([cx + Math.cos((a / 14) * TAU) * rx * r, cy + Math.sin((a / 14) * TAU) * ry * r]);
      }
      fill(pts, color, seed);
      if (outline) line(pts, color, 0.005, seed, true);
    };
    const sun = (x, y, r, face = true) => {
      blob(x, y, r, r, C.sun, 11);
      for (let n = 0; n < 12; n++) {
        const a = (n / 12) * TAU + t * 0.2, r0 = r * 1.25, r1 = r * (1.7 + 0.2 * beat);
        line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], C.sun, 0.007, 20 + n);
      }
      if (face) {
        for (const s of [-1, 1]) line([[x + s * r * 0.35, y - r * 0.15], [x + s * r * 0.35, y - r * 0.05]], C.ink, 0.006, 40 + s);
        line([[x - r * 0.4, y + r * 0.2], [x, y + r * 0.42], [x + r * 0.4, y + r * 0.2]], C.ink, 0.005, 44);
      }
    };
    const hill = (y, color, seed) => {
      const pts = [[0, h]];
      for (let n = 0; n <= 10; n++) pts.push([(n / 10) * w, y - Math.sin(n * 0.7 + seed) * h * 0.04]);
      pts.push([w, h]);
      fill(pts, color, seed, 0.8);
    };
    const ronin = (x, y, s, { sit = 0, lie = 0, bounce = 0, arms = 0 } = {}) => {
      ctx.save();
      ctx.translate(x, y - bounce * s * 0.5);
      if (lie) ctx.rotate(-Math.PI / 2);
      const bh = s * (sit ? 1.6 : 2.6);
      fill([[-s * 0.65, 0], [s * 0.65, 0], [s * 0.25, -bh], [-s * 0.25, -bh]], C.ink, 60);
      line([[-s * 0.65, 0], [s * 0.65, 0], [s * 0.25, -bh], [-s * 0.25, -bh]], C.ink, 0.004, 61, true);
      fill([[-s * 1.0, -bh + s * 0.05], [0, -bh - s * 0.7], [s * 1.0, -bh + s * 0.05]], C.sun, 62, 1.2);
      line([[-s * 1.0, -bh + s * 0.05], [0, -bh - s * 0.7], [s * 1.0, -bh + s * 0.05]], C.tree, 0.004, 63, true);
      line([[-s * 0.7, -bh * 0.55], [s * 1.3, -bh * 0.35]], '#8a8a8a', 0.005, 64);
      if (arms) {
        for (const d of [-1, 1]) {
          const lift = 0.5 + 0.5 * Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI));
          line([[d * s * 0.3, -bh * 0.75], [d * s * 1.1, -bh * (0.75 + 0.5 * lift)]], C.ink, 0.006, 65 + d);
        }
      }
      ctx.restore();
    };
    const car = (x, y, s, open = 0) => {
      const body = [[x - s * 4.5, y - s * 0.9], [x - s * 4.5, y - s * 3.6], [x + s * 1.2, y - s * 3.6], [x + s * 2.3, y - s * 2.3], [x + s * 4.5, y - s * 2.1], [x + s * 4.5, y - s * 0.9]];
      fill(body, C.car, 70);
      line(body, '#8a2a22', 0.005, 71, true);
      fill([[x - s * 3.8, y - s * 3.3], [x + s * 1.0, y - s * 3.3], [x + s * 1.8, y - s * 2.4], [x - s * 3.8, y - s * 2.4]], C.sky, 72);
      line([[x - s * 3.8, y - s * 4.0], [x + s * 0.8, y - s * 4.0]], C.ink, 0.006, 73);
      for (const wx of [-2.8, 2.8]) blob(x + s * wx, y - s * 0.9, s * 0.9, s * 0.9, C.ink, 74 + wx);
      if (open) line([[x - s * 4.4, y - s * 3.5], [x - s * 6.2, y - s * 4.3]], '#8a2a22', 0.007, 76);
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      sun(w * 0.62, lerp(h * 0.75, h * 0.32, smooth(0, 1, u)), m * 0.08);
      hill(h * 0.72, C.grass, 1);
      line([[w * 0.06, h * 0.12], [w * 0.1, h * 0.1], [w * 0.14, h * 0.12]], C.ink, 0.004, 3);
    }

    if (shot === 1) {
      // inside the SUV, looking at the ronin waking up as the sun reaches the window
      fill([[0, 0], [w, 0], [w, h], [0, h]], '#f0e4c8', 1, 0.4);
      const win = [[w * 0.45, h * 0.12], [w * 0.92, h * 0.12], [w * 0.92, h * 0.55], [w * 0.45, h * 0.55]];
      fill(win, C.sky, 2);
      line(win, C.ink, 0.008, 3, true);
      ctx.save();
      ctx.beginPath();
      win.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.clip();
      sun(w * 0.8, lerp(h * 0.6, h * 0.3, u), m * 0.07);
      ctx.restore();
      // sleeping bag and the ronin sitting up out of it
      blob(w * 0.32, h * 0.8, w * 0.28, h * 0.08, '#4a7ac8', 4);
      ronin(w * 0.3, h * 0.78, m * 0.07, { sit: 1, bounce: smooth(0.2, 0.6, u) * 0.6 });
      line([[0, h * 0.9], [w, h * 0.88]], C.ink, 0.006, 5);
    }

    if (shot === 2) {
      // POV, driving: sky, a road, trees going by, two hands on the wheel
      fill([[0, 0], [w, 0], [w, h * 0.55], [0, h * 0.55]], C.sky, 1, 0.6);
      sun(w * 0.8, h * 0.18, m * 0.06);
      hill(h * 0.55, C.grass, 2);
      fill([[w * 0.46, h * 0.55], [w * 0.54, h * 0.55], [w * 0.95, h], [w * 0.05, h]], '#8a8a8a', 3);
      for (let n = 0; n < 6; n++) {
        const z = (n / 6 + t * 0.5) % 1, s = 0.2 + z * z * 2.4;
        for (const side of [-1, 1]) {
          const x = w * 0.5 + side * (w * 0.08 + z * z * w * 0.6), y = h * 0.55 + z * z * h * 0.4;
          line([[x, y], [x, y - m * 0.08 * s]], C.tree, 0.008, 10 + n + side);
          blob(x, y - m * 0.11 * s, m * 0.05 * s, m * 0.05 * s, C.dark, 20 + n + side);
        }
      }
      // the window frame and the wheel
      fill([[0, h * 0.78], [w, h * 0.74], [w, h], [0, h]], C.car, 30);
      const wx = w * 0.42, wy = h * 0.98, r = m * 0.24;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(Math.sin(t * 0.8) * 0.12);
      const rim = [];
      for (let a = 0; a <= 16; a++) rim.push([Math.cos(Math.PI + (a / 16) * Math.PI) * r, Math.sin(Math.PI + (a / 16) * Math.PI) * r]);
      line(rim, C.ink, 0.022, 31);
      for (const s of [-1, 1]) blob(s * r * 0.72, -r * 0.7, m * 0.04, m * 0.035, C.skin, 32 + s);
      ctx.restore();
      line([[w * 0.03, h * 0.05], [w * 0.03, h * 0.75]], C.car, 0.02, 33);
    }

    if (shot === 3) {
      // picnic: a blanket in long grass under one tree, sunspots drifting
      fill([[0, 0], [w, 0], [w, h], [0, h]], '#cde8f4', 1, 0.3);
      sun(w * 0.15, h * 0.18, m * 0.06);
      hill(h * 0.6, C.grass, 3);
      line([[w * 0.72, h * 0.62], [w * 0.72, h * 0.3]], C.tree, 0.03, 4);
      blob(w * 0.72, h * 0.24, m * 0.22, m * 0.14, C.dark, 5);
      fill([[w * 0.3, h * 0.82], [w * 0.62, h * 0.82], [w * 0.56, h * 0.68], [w * 0.36, h * 0.68]], C.blanket, 6);
      blob(w * 0.44, h * 0.73, m * 0.03, m * 0.02, '#f2d24a', 7);
      blob(w * 0.52, h * 0.74, m * 0.025, m * 0.025, C.car, 8);
      ronin(w * 0.38, h * 0.76, m * 0.06, { sit: 1 });
      car(w * 0.12, h * 0.66, m * 0.018);
      for (let n = 0; n < 12; n++) {
        const x = (rnd(n, 1) * w + t * m * 0.02 * (1 + rnd(n, 2))) % w, y = h * (0.3 + 0.5 * rnd(n, 3)) + Math.sin(t + n) * m * 0.02;
        blob(x, y, m * 0.008, m * 0.008, '#f8e070', 80 + n, false);
      }
      for (let n = 0; n < 40; n++) {
        const x = rnd(n, 5) * w, y = h * (0.62 + 0.38 * rnd(n, 6)), s = Math.sin(t * 2 + n) * m * 0.01;
        line([[x, y], [x + s, y - m * 0.05]], C.dark, 0.004, 100 + n);
      }
    }

    if (shot === 4) {
      // POV, dancing: looking down at two bare feet stepping in the grass
      fill([[0, 0], [w, 0], [w, h], [0, h]], C.grass, 1, 0.9);
      for (let n = 0; n < 70; n++) {
        const x = rnd(n, 5) * w, y = rnd(n, 6) * h, s = Math.sin(t * 3 + n) * m * 0.01;
        line([[x, y], [x + s, y - m * 0.04]], C.dark, 0.004, 100 + n);
      }
      for (let n = 0; n < 6; n++) blob(rnd(n, 9) * w, rnd(n, 10) * h, m * 0.012, m * 0.012, ['#f2d24a', '#ffffff', C.blanket][n % 3], 140 + n);
      // the cloak hem at the top of frame, swinging
      const sw = Math.sin(bar * Math.PI) * w * 0.04;
      fill([[0, 0], [w, 0], [w * 0.8 + sw, h * 0.18], [w * 0.2 + sw, h * 0.2]], C.ink, 150);
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const fx = w * 0.5 + s * w * 0.11 + sw * 0.5, fy = h * 0.62 - lift * h * 0.08, sc = 1 + lift * 0.15;
        line([[fx, h * 0.2], [fx, fy - m * 0.08]], C.skin, 0.05, 160 + s);
        blob(fx, fy, m * 0.06 * sc, m * 0.1 * sc, C.skin, 170 + s);
        for (let toe = 0; toe < 5; toe++) blob(fx - m * 0.04 * sc + toe * m * 0.02 * sc, fy - m * 0.1 * sc, m * 0.011, m * 0.011, C.skin, 180 + s * 10 + toe, false);
      }
    }

    if (shot === 5) {
      // evening: asleep under the tree by the SUV, a crayon moon
      fill([[0, 0], [w, 0], [w, h], [0, h]], C.night, 1, 0.7);
      const moonX = w * 0.78, moonY = lerp(h * 0.5, h * 0.2, u);
      blob(moonX, moonY, m * 0.06, m * 0.06, '#f4eec0', 2);
      for (let n = 0; n < 14; n++) line([[rnd(n, 3) * w, rnd(n, 4) * h * 0.5], [rnd(n, 3) * w + m * 0.01, rnd(n, 4) * h * 0.5]], '#f4eec0', 0.006, 3 + n);
      hill(h * 0.68, C.dark, 4);
      line([[w * 0.5, h * 0.7], [w * 0.5, h * 0.36]], C.tree, 0.03, 5);
      blob(w * 0.5, h * 0.3, m * 0.24, m * 0.15, '#1e3220', 6);
      car(w * 0.24, h * 0.76, m * 0.022, 1);
      ronin(w * 0.6, h * 0.76, m * 0.05, { lie: 1 });
      const z = (t * 0.6) % 1;
      ctx.fillStyle = '#f4eec0';
      ctx.font = `${m * (0.03 + z * 0.02)}px "Comic Sans MS", "Chalkboard SE", cursive`;
      ctx.globalAlpha = 1 - z;
      ctx.fillText('z', w * 0.64 + z * m * 0.05, h * 0.66 - z * m * 0.12);
      ctx.globalAlpha = 1;
    }
  },
};
