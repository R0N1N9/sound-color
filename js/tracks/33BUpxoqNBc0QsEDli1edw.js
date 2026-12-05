// Crème De La Crème — Mayinbito. Pride earned the hard way: the best of the
// best, made from whatever was at hand.
// STYLE: an ink-wash cartoon. Bold wobbling brush outlines, grey washes that
// pool and bleed on warm paper, one touch of gold. Cuts are wiped on with a
// loaded brush; a splash of ink lands on every bar.
// STORY: the ronin pulls up at a bare wall with a bucket and a brush and
// paints through the night. The rain takes half of it; they start again,
// better. At dawn the crown goes on in gold and the street comes out; there is
// a party in front of the wall, and the ronin dances and takes the pictures.
// Then they drive off and watch it shrink in the mirror; the skyline wears it.
//   0 the bare wall under a streetlight (title)  1 the SUV pulls up; the bucket
//   2 first person: the first strokes             3 all night: ladder, towers rising
//   4 the rain washes half of it away             5 again, better: neighbours at the windows
//   6 dawn: the gold crown; the street comes out  7 the ronin dances in front of it
//   8 the block party (climax)                    9 first person at the wheel; the city wears the crown
import { rnd, smooth, lerp, cut, every, walker, suv, dancer, shooter, clamp, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.73, 0.87];
const STEP = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const PAPER = '#efe6d6', INK = '#1d1915', GOLD = '#d1a23c';

export default {
  kind: '2d',
  look: { fg: '#1d1915', accent: '#d1a23c', scrim: '#efe6d6' },
  style: { fps: 8, overlay: 'paper', grade: 'sepia(0.15) contrast(1.05)', type: 'hand', kick: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Start with a wall and whatever is in the bucket.' },
    { at: 0.14, until: 0.235, text: 'Nobody hands you the good stuff. You make it.' },
    { at: 0.24, until: 0.335, text: 'All night, one stroke at a time.' },
    { at: 0.34, until: 0.435, text: 'The rain takes half of it.' },
    { at: 0.44, until: 0.535, text: 'So you go again, and this time it is better.' },
    { at: 0.54, until: 0.635, text: 'By morning the whole street comes out to look.' },
    { at: 0.64, until: 0.725, text: 'You earned this part. Dance.' },
    { at: 0.73, until: 0.865, text: 'The best of the best, out of almost nothing.' },
    { at: 0.87, until: 0.98, text: 'Leave it behind. It stays up without you.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const { i: ch, u } = cut(p, MARKS);
    const step = STEP[ch], run = every(f, step), k = run.i, since = bar - k * step;
    const E = 0.6 + 0.4 * (f.energy ?? 0.7);
    const I = (0.4 + 0.6 * smooth(0.1, 0.78, p)) * (1 - 0.5 * smooth(0.88, 0.98, p));
    const bob = Math.abs(Math.sin(Math.PI * bar));
    const fr = k % 4;
    const m = Math.min(w, h), kk = Math.floor(t * 8);
    const j = (n, a = 1) => (rnd(n, kk) - 0.5) * m * 0.004 * a; // the line boils, frame to frame

    const wash = (cx, cy, rx, ry, color, alpha, seed) => {
      ctx.fillStyle = color;
      for (let n = 0; n < 4; n++) {
        ctx.globalAlpha = alpha * (0.35 + 0.2 * n);
        ctx.beginPath();
        ctx.ellipse(cx + (rnd(seed, n) - 0.5) * rx * 0.3, cy + (rnd(seed, n + 9) - 0.5) * ry * 0.3, Math.max(0.1, rx * (1 - n * 0.15)), Math.max(0.1, ry * (1 - n * 0.15)), (rnd(seed, n + 3) - 0.5) * 0.4, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const brush = (pts, width, color = INK, seed = 0) => {
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let n = 1; n < pts.length; n++) {
        const press = 0.5 + 0.5 * Math.sin((n / pts.length) * Math.PI);
        ctx.lineWidth = width * (0.4 + press) * m * 0.001;
        ctx.beginPath();
        ctx.moveTo(pts[n - 1][0] + j(seed + n), pts[n - 1][1] + j(seed + n + 50));
        ctx.lineTo(pts[n][0] + j(seed + n + 1), pts[n][1] + j(seed + n + 51));
        ctx.stroke();
      }
    };
    const box = (x0, y0, x1, y1, width, seed) => brush([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], width, INK, seed);
    // the mural: a skyline and a crown, revealed stroke by stroke (amount 0..1)
    const mural = (cx, cy, s, amount, seed = 0, shine = 0) => {
      const towers = [[-0.9, 0.5], [-0.62, 0.8], [-0.35, 0.6], [-0.1, 1], [0.15, 0.7], [0.4, 0.9], [0.66, 0.55], [0.88, 0.75]];
      towers.forEach(([tx, th], n) => {
        const grow = clamp((amount * 1.2 - n / towers.length) * towers.length);
        if (grow <= 0) return;
        const hh = th * grow;
        wash(cx + tx * s, cy - hh * s * 0.5, s * 0.1, hh * s * 0.5, '#5a5048', 0.5, seed + n);
        box(cx + (tx - 0.1) * s, cy - hh * s, cx + (tx + 0.1) * s, cy, 6, seed + n * 10);
      });
      if (amount > 0.8) {
        const a = smooth(0.8, 1, amount), cyy = cy - s * 1.35 - shine * s * 0.04;
        ctx.globalAlpha = a;
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.4, cyy + s * 0.2);
        [[-0.4, -0.15], [-0.2, 0.05], [0, -0.22], [0.2, 0.05], [0.4, -0.15], [0.4, 0.2]].forEach(([px, py]) => ctx.lineTo(cx + px * s, cyy + py * s));
        ctx.fill();
        ctx.globalAlpha = 1;
        brush([[cx - s * 0.4, cyy + s * 0.2], [cx - s * 0.4, cyy - s * 0.15], [cx - s * 0.2, cyy + s * 0.05], [cx, cyy - s * 0.22], [cx + s * 0.2, cyy + s * 0.05], [cx + s * 0.4, cyy - s * 0.15], [cx + s * 0.4, cyy + s * 0.2], [cx - s * 0.4, cyy + s * 0.2]], 5, INK, seed + 99);
        if (shine > 0) { // rays off the crown on the beat
          ctx.globalAlpha = shine * 0.8;
          for (let n = 0; n < 7; n++) { const a2 = -Math.PI / 2 + (n - 3) * 0.35; brush([[cx + Math.cos(a2) * s * 0.5, cyy + Math.sin(a2) * s * 0.4], [cx + Math.cos(a2) * s * (0.7 + 0.2 * shine), cyy + Math.sin(a2) * s * (0.6 + 0.2 * shine)]], 3, GOLD, 400 + n); }
          ctx.globalAlpha = 1;
        }
      }
    };
    const wall = (x0, y0, x1, y1, seed) => {
      wash((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.55, (y1 - y0) * 0.6, '#a8988a', 0.35, seed);
      for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) {
        if (rnd(r * 7 + c, seed) < 0.6) continue;
        const bx = x0 + ((c + (r % 2) * 0.5) / 7) * (x1 - x0), by = y0 + (r / 9) * (y1 - y0);
        brush([[bx, by], [bx + (x1 - x0) / 9, by]], 1.5, '#6d6158', seed + r * 7 + c);
      }
      box(x0, y0, x1, y1, 4, seed + 300);
    };
    const night = (a) => { ctx.fillStyle = '#2a2622'; ctx.globalAlpha = a; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1; };
    const streetlight = (lx, gy, on) => {
      brush([[lx, gy], [lx, h * 0.08], [lx - w * 0.1, h * 0.08]], 5, INK, 30);
      ctx.fillStyle = GOLD;
      ctx.globalAlpha = on * (0.1 + 0.08 * beat);
      ctx.beginPath(); ctx.moveTo(lx - w * 0.1, h * 0.09); ctx.lineTo(lx - w * 0.35, gy); ctx.lineTo(lx + w * 0.08, gy); ctx.fill();
      ctx.globalAlpha = 1;
    };
    const crowd = (n0, y, s, color = '#3a332c') => {
      for (let n = 0; n < n0; n++) {
        const cx = (n / (n0 - 1)) * w * 1.04 - w * 0.02, b2 = Math.abs(Math.sin(bar * Math.PI + n * 0.7)) * m * 0.014 * (0.6 + I);
        wash(cx, y - b2, m * 0.028 * s, m * 0.03 * s, n % 3 ? '#4a423a' : '#6d6158', 0.85, 90 + n);
        wash(cx, y + m * 0.07 * s - b2, m * 0.045 * s, m * 0.06 * s, color, 0.7, 110 + n);
        if (n % 4 === 1 && ch >= 7) brush([[cx + m * 0.02, y], [cx + m * 0.05, y - m * (0.06 + 0.03 * bob)]], 5, INK, 130 + n); // hands up
      }
    };
    // how much of the mural there is, chapter by chapter
    const amount = [0, 0, lerp(0, 0.3, u), lerp(0.3, 0.75, u), 0.75, lerp(0.35, 0.85, u), lerp(0.85, 1, smooth(0, 0.6, u)), 1, 1, 1][ch];
    const shine = ch >= 6 ? beat * I * E : 0;

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // the camera breathes on the beat, harder as the song builds
    const nod = beat * m * 0.006 * I * E;
    ctx.translate(0, nod);
    // and drifts through every framing: a slow push and a pan, a new direction each cut
    const drift = run.u, zx = 1 + 0.07 * drift, pan = (k % 2 ? 1 : -1) * w * 0.03 * (drift - 0.5);
    ctx.translate(w / 2 + pan, h * 0.6);
    ctx.scale(zx, zx);
    ctx.translate(-w / 2, -h * 0.6);

    if (ch === 0) {
      // a slow push in toward the wall
      ctx.translate(w / 2, h / 2); ctx.scale(1 + 0.1 * u, 1 + 0.1 * u); ctx.translate(-w / 2, -h / 2);
      wall(w * 0.15, h * 0.18, w * 0.85, h * 0.8, 1);
      brush([[w * 0.06, h * 0.82], [w * 0.94, h * 0.82]], 5, INK, 20);
      streetlight(w * 0.9, h * 0.82, 1);
      wash(w * 0.24, h * 0.78, m * 0.03, m * 0.03, '#3a332c', 0.5, 40);
      box(w * 0.22, h * 0.74, w * 0.26, h * 0.82, 4, 41);
      // a moth around the lamp, one loop a beat
      wash(w * 0.8 + Math.cos(bar * Math.PI) * m * 0.03, h * 0.12 + Math.sin(bar * Math.PI) * m * 0.02, m * 0.006, m * 0.004, INK, 0.9, 42);
    }

    if (ch === 1) {
      const arrive = smooth(0, 0.5, u);
      if (fr === 0 || fr === 2) {
        night(0.35);
        wall(w * 0.3, h * 0.18, w * 0.98, h * 0.8, 1);
        brush([[0, h * 0.82], [w, h * 0.82]], 5, INK, 20);
        streetlight(w * 0.2, h * 0.82, 1);
        suv(ctx, lerp(-w * 0.2, w * 0.2, arrive), h * 0.82, m * 0.03, INK, { glass: GOLD, lights: 1 - arrive * 0.5, spin: (1 - arrive) * bar * 2, open: smooth(0.6, 0.8, u) });
        if (u > 0.6) walker(ctx, w * 0.36 + bob * m * 0.003, h * 0.82, m * 0.03, INK);
      } else if (fr === 1) {
        // close: the bucket set down on the beat, the brush in it, a ripple
        brush([[0, h * 0.8], [w, h * 0.8]], 5, INK, 22);
        const drop = Math.exp(-6 * (since % 4)) * m * 0.03;
        wash(w * 0.5, h * 0.62 - drop, m * 0.12, m * 0.16, '#3a332c', 0.55, 43);
        box(w * 0.4, h * 0.48 - drop, w * 0.6, h * 0.79 - drop, 8, 44);
        brush([[w * 0.52, h * 0.5 - drop], [w * 0.62, h * 0.22 - drop]], 9, INK, 45);
        wash(w * 0.5, h * 0.5 - drop, m * 0.08 * (1 + beat * 0.3), m * 0.015, '#5a5048', 0.7, 46);
      } else {
        // first person: the bare wall, close, our hand flat on it
        wall(-w * 0.05, -h * 0.05, w * 1.05, h * 1.05, 2);
        const hx = w * lerp(0.3, 0.7, run.u), hy = h * (0.5 + 0.1 * Math.sin(run.u * 5)) + bob * m * 0.01;
        wash(hx, hy, m * 0.08, m * 0.1, '#8a6a52', 0.8, 47);
        brush([[w * 1.02, h * 1.05], [hx + m * 0.05, hy + m * 0.1]], 26, '#2c2622', 48);
      }
    }

    if (ch === 2 || ch === 3 || ch === 5) {
      const dark = ch === 3 ? 0.4 + 0.2 * Math.sin(u * Math.PI) : ch === 5 ? 0.15 : 0.3;
      if (fr === 0 || (ch === 2 && fr === 2)) {
        // through our own eyes: the brush lands a stroke on every beat
        wall(-w * 0.05, -h * 0.05, w * 1.05, h * 1.05, 2);
        mural(w * 0.5, h * 0.9, m * 0.45, amount, 7);
        const dab = Math.floor(bar), hop = smooth(0, 0.35, bar % 1);
        const hx = lerp(w * (0.2 + rnd(dab, 3) * 0.6), w * (0.2 + rnd(dab + 1, 3) * 0.6), hop), hy = h * lerp(0.3 + rnd(dab, 4) * 0.4, 0.3 + rnd(dab + 1, 4) * 0.4, hop);
        wash(hx, hy, m * 0.05, m * 0.035, '#8a6a52', 0.8, 60);
        brush([[hx, hy], [hx - m * 0.14, hy - m * 0.06]], 9, INK, 61);
        brush([[w * 1.02, h * 1.05], [hx + m * 0.04, hy + m * 0.02]], 26, '#2c2622', 62);
        wash(hx - m * 0.14, hy - m * 0.06, m * 0.02 * (1 + beat), m * 0.02 * (1 + beat), INK, 0.6 * beat, 63 + dab); // the stroke landing
        night(dark * 0.6);
      } else if (fr === 1) {
        // wide: the ronin small on a ladder against the growing mural; the moon crossing
        night(dark);
        wash(w * lerp(0.1, 0.9, u), h * 0.08, m * 0.03, m * 0.03, '#f6efe0', 0.9, 70);
        wall(w * 0.1, h * 0.15, w * 0.9, h * 0.8, 3);
        mural(w * 0.5, h * 0.76, m * 0.45, amount, 7);
        brush([[w * 0.06, h * 0.8], [w * 0.94, h * 0.8]], 5, INK, 21);
        const lx = w * (0.25 + 0.5 * ((Math.floor(bar / 8) * 0.37) % 1));
        brush([[lx - m * 0.03, h * 0.8], [lx, h * 0.4]], 4, INK, 71);
        brush([[lx + m * 0.03, h * 0.8], [lx + m * 0.01, h * 0.4]], 4, INK, 72);
        walker(ctx, lx + m * 0.01, h * 0.5 - bob * m * 0.006, m * 0.028, INK);
        if (ch === 5) for (let n = 0; n < 3; n++) { // the neighbours lean out
          const wx = w * (0.2 + n * 0.3), wy = h * 0.07;
          box(wx - m * 0.05, wy - m * 0.04, wx + m * 0.05, wy + m * 0.05, 3, 70 + n);
          const up = smooth(0.15 + n * 0.2, 0.3 + n * 0.2, u);
          wash(wx, wy + m * 0.04 - up * m * 0.04 - (up > 0.9 ? bob * m * 0.006 : 0), m * 0.025, m * 0.025, '#5a5048', 0.7, 80 + n);
        }
        suv(ctx, w * 0.92, h * 0.8, m * 0.02, INK, { glass: GOLD, open: 1 });
      } else if (fr === 2) {
        // detail: paint running, one drip falling every beat
        wall(-w * 0.05, -h * 0.05, w * 1.05, h * 1.05, 5);
        brush([[w * 0.1, h * 0.3], [w * 0.5, h * 0.25], [w * 0.9, h * 0.32]], 30, '#3a332c', 64);
        for (let n = 0; n < 6; n++) {
          const dx = w * (0.18 + n * 0.13), len = (((bar + n * 0.5) % 2) / 2) * h * 0.5;
          brush([[dx, h * 0.3], [dx, h * 0.3 + len]], 5, '#3a332c', 65 + n);
          wash(dx, h * 0.32 + len, m * 0.01, m * 0.014, '#3a332c', 0.8, 66 + n);
        }
        night(dark * 0.5);
      } else {
        // the ronin close, hat brim and brush, wiping their brow on the bar
        night(dark * 0.8);
        wall(-w * 0.05, -h * 0.05, w * 1.05, h * 1.05, 6);
        walker(ctx, w * 0.6, h * 1.45, m * 0.3, INK);
        const lift = down * m * 0.04;
        brush([[w * 0.75, h * 0.85], [w * 0.88, h * 0.45 - lift]], 16, INK, 67);
        brush([[w * 0.88, h * 0.45 - lift], [w * 0.95, h * 0.25 - lift]], 8, '#5a4a3a', 68);
      }
    }

    if (ch === 4) {
      // rain: grey streaks every beat, the mural washing down the wall
      const washAway = smooth(0, 0.8, u);
      night(0.5);
      if (fr % 2 === 0) {
        wall(w * 0.1, h * 0.15, w * 0.9, h * 0.8, 3);
        mural(w * 0.5, h * 0.76, m * 0.45, amount, 7);
        for (let n = 0; n < 9; n++) { // the paint running away in long grey tears
          const dx = w * (0.15 + n * 0.09), len = washAway * h * (0.2 + rnd(n, 5) * 0.4);
          ctx.globalAlpha = 0.65;
          brush([[dx, h * 0.3], [dx + j(n), h * 0.3 + len]], 14, '#a8988a', 200 + n);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = PAPER;
        ctx.globalAlpha = 0.5 * washAway;
        ctx.fillRect(w * 0.1, h * 0.15, w * 0.8, h * 0.6);
        ctx.globalAlpha = 1;
        walker(ctx, w * 0.82, h * 0.8, m * 0.03, INK);
        brush([[w * 0.06, h * 0.8], [w * 0.94, h * 0.8]], 5, INK, 21);
      } else if (fr === 1) {
        // the ronin under the open tailgate, watching it go
        brush([[0, h * 0.82], [w, h * 0.82]], 5, INK, 23);
        suv(ctx, w * 0.6, h * 0.82, m * 0.05, INK, { glass: '#5a5048', open: 1 });
        ctx.save(); ctx.translate(w * 0.3, h * 0.82); ctx.scale(1, 0.62); walker(ctx, 0, 0, m * 0.05, INK); ctx.restore();
      } else {
        // a puddle: the crown's reflection breaking up, a ring every beat
        wash(w * 0.5, h * 0.65, w * 0.4, h * 0.14, '#5a5048', 0.6, 210);
        wash(w * lerp(0.35, 0.65, run.u), h * 0.62, m * 0.12, m * 0.03, GOLD, 0.5, 211); // what is left of the crown, wobbling in the water
        walker(ctx, w * lerp(0.8, 0.2, run.u), h * 0.6, -m * 0.06, '#3a332c'); // the ronin's reflection, pacing
        for (let n = 0; n < 3; n++) { const r = ((bar + n) % 3) / 3; ctx.globalAlpha = 1 - r; brush(Array.from({ length: 13 }, (_, q) => [w * 0.5 + Math.cos(q / 12 * TAU) * w * 0.35 * r, h * 0.65 + Math.sin(q / 12 * TAU) * h * 0.12 * r]), 3, INK, 220 + n); }
        ctx.globalAlpha = 1;
      }
      // the rain itself, heavier on the beat
      ctx.strokeStyle = '#6d6158';
      ctx.lineWidth = Math.max(1, m * 0.002);
      for (let n = 0; n < 70; n++) {
        const ry = ((rnd(n, 1) + t * 1.2) % 1) * h, rx = rnd(n, 2) * w;
        ctx.globalAlpha = 0.5 + 0.4 * beat;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - m * 0.01, ry + m * 0.05); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (ch === 6 || ch === 7 || ch === 8) {
      const view = fr;
      const dawn = ch === 6 ? smooth(0, 0.7, u) : 1;
      if (view === 0) {
        // the wall finished, the crown in gold, the street gathering in front of it
        wall(w * 0.05, h * 0.06, w * 0.95, h * 0.66, 4);
        mural(w * 0.5, h * 0.62, m * 0.42, amount, 7, shine);
        if (ch >= 7) dancer(ctx, w * 0.5, h * 0.86, m * 0.06, INK, bar);
        else walker(ctx, w * 0.5, h * 0.86, m * 0.05, INK);
        crowd(ch === 6 ? Math.max(2, Math.floor(4 + u * 10)) : 16, h * 0.9, 1);
      } else if (view === 1) {
        // first person: our feet on the pavement, stepping on the beat, paint on our shoes
        brush([[0, h * 0.2], [w, h * 0.2]], 4, INK, 140);
        for (let n = 0; n < 8; n++) brush([[rnd(n, 3) * w, h * (0.3 + rnd(n, 4) * 0.6)], [rnd(n, 3) * w + m * 0.06, h * (0.3 + rnd(n, 4) * 0.6)]], 2, '#6d6158', 141 + n);
        const st = Math.floor(bar) % 2;
        for (const sd of [-1, 1]) {
          const up = (sd < 0) === (st === 0) ? bob * m * 0.06 : 0;
          wash(w * 0.5 + sd * m * 0.17, h * 0.8 - up, m * 0.1, m * 0.17, INK, 0.95, 150 + sd);
          wash(w * 0.5 + sd * m * 0.17, h * 0.72 - up, m * 0.035, m * 0.025, GOLD, 0.9, 152 + sd);
          brush([[w * 0.5 + sd * m * 0.17, h * 0.66 - up], [w * 0.5 + sd * m * 0.15, -h * 0.05]], 40, '#2c2622', 154 + sd); // our legs
        }
        if (ch >= 7) crowd(10, h * 0.28, 0.6);
      } else if (view === 2) {
        // the crowd close, heads bobbing, hands up, the gold catching them
        wash(w * 0.5, h * 0.2, w * 0.5, h * 0.25, GOLD, 0.15 + 0.15 * shine, 160);
        crowd(9, h * 0.55, 2.2);
        if (ch === 8) shooter(ctx, w * 0.12, h * 1.02, m * 0.07, INK, { dir: 1, flash: Math.exp(-6 * ((bar / 4) % 1)) * 0.8 });
      } else {
        // the crown, close: gold, rays on the beat
        wall(-w * 0.3, -h * 0.2, w * 1.3, h * 1.3, 8);
        mural(w * 0.5, h * 1.8, m * 1.05, amount, 7, shine * 1.4);
        if (ch === 8) dancer(ctx, w * 0.82, h * 1.0, m * 0.08, INK, bar + 1);
      }
      ctx.fillStyle = '#2a2622';
      ctx.globalAlpha = 0.35 * (1 - dawn);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      if (ch === 8) { // confetti of ink and gold, a fresh burst every beat
        for (let n = 0; n < 24; n++) {
          const life = ((bar + n * 0.13) % 2) / 2;
          wash(rnd(n, 31) * w + Math.sin(life * 6 + n) * m * 0.02, h * (life * 1.1 - 0.05), m * 0.006, m * 0.01, n % 3 ? INK : GOLD, 0.8 * (1 - life * 0.5), 300 + n);
        }
      }
    }

    if (ch === 9) {
      if (fr % 2 === 0) {
        // first person at the wheel: the street ahead, the mural shrinking in the mirror
        wash(w * 0.5, h * 0.35, w * 0.5, h * 0.3, '#c8bba8', 0.5, 120);
        for (let n = 0; n < 6; n++) {
          const z = ((n + bar / 2) / 6) % 1, sx = w * (0.5 + (n % 2 ? 1 : -1) * (0.08 + z * z * 0.6));
          box(sx - m * 0.03 * (1 + z * 3), h * (0.42 - z * z * 0.3), sx + m * 0.03 * (1 + z * 3), h * 0.5, 3, 130 + n);
        }
        brush([[w * 0.5, h * 0.5], [w * 0.1, h * 0.95]], 4, INK, 140);
        brush([[w * 0.5, h * 0.5], [w * 0.9, h * 0.95]], 4, INK, 141);
        wash(w * 0.5, h * 1.0, w * 0.6, h * 0.22, '#2c2622', 0.9, 150);
        brush([[w * 0.28, h * 1.05], [w * 0.36, h * 0.82], [w * 0.5, h * 0.78], [w * 0.64, h * 0.82], [w * 0.72, h * 1.05]], 14, INK, 151);
        for (const sd of [-1, 1]) wash(w * 0.5 + sd * w * 0.16, h * 0.84 - (sd > 0 ? beat * m * 0.01 : 0), m * 0.035, m * 0.025, '#8a6a52', 0.9, 155 + sd);
        const mx = w * 0.5, my = h * 0.1, mw = m * 0.2, mh = m * 0.07;
        ctx.fillStyle = PAPER;
        ctx.fillRect(mx - mw, my - mh, mw * 2, mh * 2);
        ctx.save();
        ctx.beginPath(); ctx.rect(mx - mw, my - mh, mw * 2, mh * 2); ctx.clip();
        mural(mx, my + mh * 0.8, m * lerp(0.08, 0.03, u), 1, 7);
        ctx.restore();
        box(mx - mw, my - mh, mx + mw, my + mh, 5, 160);
      } else {
        // night over the city; the mural lit; the crown floats over the skyline
        night(0.85);
        for (let n = 0; n < 14; n++) {
          const bx = (n / 14) * w, bh = h * (0.2 + rnd(n, 2) * 0.35);
          wash(bx + w * 0.035, h * 0.8 - bh / 2, w * 0.04, bh / 2, '#120f0d', 0.9, 170 + n);
          for (let q = 0; q < 4; q++) if (rnd(n * 4 + q, 3) < 0.4) { ctx.fillStyle = (Math.floor(bar) + n + q) % 6 ? GOLD : '#fff2c0'; ctx.fillRect(bx + w * 0.02 + rnd(q, n) * w * 0.03, h * 0.8 - bh + rnd(q, n + 1) * bh * 0.8, 3, 3); }
        }
        ctx.save();
        ctx.globalAlpha = 0.9;
        mural(w * 0.5, h * 0.8, m * 0.5, 1, 7, beat * 0.6);
        ctx.restore();
        const glow = ctx.createRadialGradient(w * 0.5, h * 0.12, 0, w * 0.5, h * 0.12, m * 0.4);
        glow.addColorStop(0, `rgba(209,162,60,${0.25 + 0.15 * beat})`);
        glow.addColorStop(1, 'rgba(209,162,60,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        brush([[0, h * 0.86], [w, h * 0.86]], 4, '#efe6d6', 180);
        suv(ctx, lerp(w * 0.7, w * 1.15, run.u), h * 0.86, m * 0.03, '#0b0908', { glass: GOLD, lights: 0.8, spin: bar * 2 });
      }
    }
    ctx.restore();

    // a splash of ink lands somewhere on every bar, and soaks away
    if (ch >= 0) {
      const bi = Math.floor(bar / 4), age = (bar % 4) / 4;
      wash(w * (0.08 + rnd(bi, 91) * 0.84), h * (0.1 + rnd(bi, 92) * 0.8), m * 0.03 * (1 + age * 0.6) * (0.6 + I), m * 0.025 * (1 + age * 0.6) * (0.6 + I), rnd(bi, 93) > 0.75 && ch >= 6 ? GOLD : INK, 0.35 * (1 - age) * E, 500 + bi);
    }
    // each cut is wiped on with a loaded brush, left to right
    if (ch > 0 && since < 0.9) {
      const sx = (since / 0.9) * w * 1.5 - w * 0.25;
      ctx.fillStyle = INK;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let n = 0; n <= 12; n++) ctx.lineTo(sx + Math.sin(n * 1.7 + k) * m * 0.03, (n / 12) * h);
      for (let n = 12; n >= 0; n--) ctx.lineTo(sx - w * 0.22 + Math.sin(n * 2.3 + k) * m * 0.03, (n / 12) * h);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = PAPER; // ahead of the stroke, the new frame is still a faint underdrawing
      ctx.globalAlpha = 0.6;
      ctx.fillRect(sx + m * 0.03, 0, w, h);
      ctx.globalAlpha = 1;
    }
  },
};
