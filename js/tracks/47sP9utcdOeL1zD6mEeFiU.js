// I Love You (Acoustic) — devotion at the moment of losing someone; running,
// aching, and grand.
// STYLE: chalk and charcoal on a slate board, redrawn eight times a second,
// half-wiped smudges left behind. Each new angle is chalked onto the board.
// STORY: two chalk figures share a circle, a road and a dance by the tailgate.
// Then the other starts to run and is erased a step at a time. The ronin runs
// on anyway, through the strings, the photographs flying loose; stops at the
// SUV, keeps the outline, and drives on under it.
//   0 a horizon is drawn (title)       1 together inside one chalk circle
//   2 the road: SUV, windscreen, a photograph   3 dancing by the open tailgate
//   4 the chase begins                 5 the eraser takes them, stride by stride
//   6 through the ronin's eyes: own feet and fists, running on
//   7 the storm of strings: running, the photographs flying loose
//   8 knees up against the SUV, the outline above   9 driving on under the outline
import { rnd, clamp, suv, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.82, 0.91];
const HEAT = [0.3, 0.35, 0.45, 0.5, 0.65, 0.7, 0.85, 1, 0.45, 0.35];
const RUN = [16, 16, 8, 8, 8, 8, 8, 8, 16, 16];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#ecebe4', accent: '#f4f1e6', scrim: '#141917' },
  style: { fps: 8, overlay: 'chalk', type: 'hand', kick: 0.6 },
  acts: [
    act(1, 'For a while, you were the whole map.'),
    act(2, 'Every road, every picture, had two in it.'),
    act(3, 'You danced by the tailgate until the sky went pale.'),
    act(4, 'Then they started to run, and so did you.'),
    act(5, 'Every step, a little less of them is left.'),
    act(6, 'You run anyway. You do not know how to stop.'),
    act(7, 'Love does not stop because they did.'),
    act(8, 'Keep their outline.'),
    act(9, 'Keep going.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
    const run = every(f, RUN[ch]);
    const fr = run.i, since = bar - fr * RUN[ch];
    const bob = bounce(f);

    // the slate, with the ghosts of old lessons wiped across it; they drift
    // a different stretch of the board for every angle: some patches darker, some wiped grey
    const tone = ch === 0 ? 0 : Math.round((rnd(fr, ch + 7) - 0.35) * 32);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, `rgb(${32 + tone} ${40 + tone} ${38 + tone})`);
    g.addColorStop(1, `rgb(${22 + tone} ${28 + tone} ${26 + tone})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    if (ch > 0) {
      const wx = rnd(fr, ch + 3) * w, wy = rnd(fr, ch + 4) * h, wr = m * (0.5 + 0.4 * rnd(fr, ch + 5));
      const wg = ctx.createRadialGradient(wx, wy, 0, wx, wy, wr);
      wg.addColorStop(0, `rgb(225 225 215 / ${0.1 + 0.06 * rnd(fr, ch + 6)})`);
      wg.addColorStop(1, 'rgb(225 225 215 / 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, w, h);
    }
    // each new angle finds the board wiped differently
    for (let n = 0; n < 9; n++) {
      const sd = n + fr * 9 + ch * 101;
      const x = rnd(sd, 31) * w + Math.sin(t * 0.3 + n) * m * 0.08, y = rnd(sd, 32) * h + Math.cos(t * 0.23 + n) * m * 0.05, r = m * (0.15 + rnd(sd, 33) * 0.35);
      const s = ctx.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgb(230 230 220 / ${0.06 + 0.05 * beat * (0.4 + heat) + 0.03 * down})`);
      s.addColorStop(1, 'rgb(230 230 220 / 0)');
      ctx.fillStyle = s;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // the board itself leans in on the beat
    ctx.save();
    const zoom = 1 + 0.03 * beat * heat + 0.05 * run.u * heat;
    ctx.translate(w / 2, h / 2 + (1 - bob) * m * 0.005 * heat);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);
    // each new angle is chalked on from the left, fast
    const reveal = ch > 0 ? smooth(0, 0.9, since) : 1;
    if (reveal < 1) {
      ctx.beginPath();
      ctx.rect(-w, -h, w * (1 + 1.1 * reveal), h * 3);
      ctx.clip();
    }

    // a chalk line: several dry passes, each a little off, redrawn every frame
    const line = (x0, y0, x1, y1, wd = 1, seed = 0, a = 0.85) => {
      ctx.lineCap = 'round';
      for (let pass = 0; pass < 3; pass++) {
        const j = (q) => (rnd(seed * 13 + pass * 5 + q, k) - 0.5) * m * 0.004;
        ctx.strokeStyle = `rgb(238 236 226 / ${a * (0.55 - pass * 0.12)})`;
        ctx.lineWidth = Math.max(1, m * 0.0035 * wd * (1 - pass * 0.25));
        ctx.beginPath();
        ctx.moveTo(x0 + j(1), y0 + j(2));
        ctx.lineTo(x1 + j(3), y1 + j(4));
        ctx.stroke();
      }
    };
    const poly = (pts, wd, seed, a) => { for (let n = 1; n < pts.length; n++) line(...pts[n - 1], ...pts[n], wd, seed + n, a); };
    const circle = (cx, cy, r, wd, seed, a = 0.85, from = 0, to = TAU) => {
      const N = Math.max(8, Math.ceil(((to - from) / TAU) * 40));
      const pts = [];
      for (let n = 0; n <= N; n++) {
        const an = from + ((to - from) * n) / N;
        pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
      }
      poly(pts, wd, seed, a);
    };
    // a long breath of strings: a big slow arc of fine lines
    const bow = (x0, y0, x1, y1, bend, seed, a = 0.35) => {
      for (let s = 0; s < 4; s++) {
        const pts = [];
        for (let n = 0; n <= 16; n++) {
          const q = n / 16, mx = lerp(x0, x1, q), my = lerp(y0, y1, q) - Math.sin(q * Math.PI) * bend * (1 + 0.15 * down * heat) + s * m * 0.008;
          pts.push([mx, my]);
        }
        poly(pts, 0.6, seed + s * 20, a);
      }
    };
    const smudge = (x, y, rw, rh, a = 0.12) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, rh / rw);
      const s = ctx.createRadialGradient(0, 0, 0, 0, 0, rw);
      s.addColorStop(0, `rgb(225 225 215 / ${a})`);
      s.addColorStop(1, 'rgb(225 225 215 / 0)');
      ctx.fillStyle = s;
      ctx.fillRect(-rw, -rw, rw * 2, rw * 2);
      ctx.restore();
    };
    // chalk dust kicked up from a point on each beat
    const puff = (x, y, s, n0 = 0) => {
      const age = bar % 1;
      for (let n = 0; n < 10; n++) {
        const a = Math.PI + rnd(n + n0, 1) * Math.PI, r = s * age * (0.5 + rnd(n + n0, 2));
        ctx.fillStyle = `rgb(235 233 222 / ${0.55 * (1 - age)})`;
        ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5, m * 0.004, m * 0.004);
      }
    };

    // the ronin in chalk: hat, cloak, running legs. phase drives the stride; run 0 stands
    const ronin = (x, y, s, phase, run = 1, seed = 1, a = 0.9) => {
      const st = Math.sin(phase) * run, bob2 = Math.abs(Math.cos(phase)) * s * 0.12 * run;
      const hy = y - s * 2.6 - bob2, lean = s * 0.35 * run;
      poly([[x + lean - s * 0.9, hy - s * 0.05], [x + lean, hy - s * 0.65], [x + lean + s * 0.9, hy - s * 0.05], [x + lean - s * 0.9, hy - s * 0.05]], 1.2, seed, a);
      const hip = [x, y - s * 1.25 - bob2];
      line(x + lean, hy, ...hip, 1.4, seed + 4, a);
      for (let c = 0; c < 3; c++) line(x + lean, hy + s * 0.2, x + lean - s * (1 + c * 0.35) * (0.4 + run), hy + s * (0.8 + c * 0.4) + Math.sin(t * 6 + c) * s * 0.1, 0.8, seed + 10 + c, a * 0.8);
      for (const d of [1, -1]) {
        const sw = st * d;
        const knee = [hip[0] + sw * s * 0.55, hip[1] + s * 0.6], foot = [knee[0] + (sw > 0 ? s * 0.1 : -s * 0.45), y - (sw > 0 ? 0 : s * 0.15 * run)];
        poly([hip, knee, foot], 1.2, seed + 20 + d * 3, a);
        const sh = [x + lean * 0.8, hy + s * 0.5];
        poly([sh, [sh[0] - sw * s * 0.5, sh[1] + s * 0.5], [sh[0] - sw * s * 0.8, sh[1] + s * 0.25]], 1, seed + 30 + d * 3, a);
      }
    };
    // the one they love: a round head and long hair, a simpler hand
    const other = (x, y, s, phase, run = 1, seed = 50, a = 0.9) => {
      const st = Math.sin(phase) * run, bob2 = Math.abs(Math.cos(phase)) * s * 0.12 * run;
      const hy = y - s * 2.5 - bob2;
      circle(x, hy, s * 0.35, 1.1, seed, a);
      for (let c = 0; c < 4; c++) line(x - s * 0.2, hy - s * 0.15, x - s * (0.6 + c * 0.2) * (0.5 + run * 0.6), hy + s * (0.4 + c * 0.15), 0.7, seed + 5 + c, a * 0.8);
      const hip = [x, y - s * 1.2 - bob2];
      line(x, hy + s * 0.35, ...hip, 1.3, seed + 12, a);
      poly([[hip[0] - s * 0.5, y - s * 0.02], hip, [hip[0] + s * 0.5, y - s * 0.02]], 0.9, seed + 15, a * 0.5);
      for (const d of [1, -1]) {
        const sw = st * d;
        poly([hip, [hip[0] + sw * s * 0.5, hip[1] + s * 0.6], [hip[0] + sw * s * 0.7, y]], 1.1, seed + 20 + d * 3, a);
        poly([[x, hy + s * 0.7], [x - sw * s * 0.6, hy + s * 1.3]], 1, seed + 30 + d * 3, a);
      }
    };
    // first person: a chalk fist, knuckles and thumb
    const fist = (x, y, s, d, seed) => {
      poly([[x - s * 0.5, y - s * 0.4], [x + s * 0.5, y - s * 0.45], [x + s * 0.55, y + s * 0.35], [x - s * 0.45, y + s * 0.45], [x - s * 0.5, y - s * 0.4]], 1.3, seed);
      for (let n = 0; n < 4; n++) circle(x - s * 0.38 + n * s * 0.26, y - s * 0.42, s * 0.13, 0.8, seed + 7 + n, 0.8, Math.PI, TAU);
      line(x - d * s * 0.45, y + s * 0.05, x + d * s * 0.2, y + s * 0.15, 1, seed + 20);
    };
    // first person: a bare foot in a sandal, pointing up the board (forward)
    const foot = (x, y, s, seed) => {
      const pts = [];
      for (let n = 0; n <= 24; n++) {
        const an = (n / 24) * TAU, wd = an < Math.PI ? 0.42 : 0.34;
        pts.push([x + Math.cos(an) * s * wd, y + Math.sin(an) * s * 0.85]);
      }
      poly(pts, 1.2, seed);
      [0.13, 0.1, 0.085, 0.07, 0.06].forEach((r, n) => circle(x - s * 0.28 + n * s * 0.14, y - s * 0.95 + Math.abs(n - 1) * s * 0.04, s * r, 0.8, seed + 30 + n, 0.85));
      line(x - s * 0.45, y - s * 0.1, x + s * 0.45, y - s * 0.25, 1.4, seed + 40);
    };
    // first person: an open hand, fingers hanging
    const hand = (x, y, s, d, seed, a = 0.85) => {
      poly([[x - s * 0.45, y - s * 0.5], [x + s * 0.45, y - s * 0.5], [x + s * 0.5, y + s * 0.3], [x - s * 0.5, y + s * 0.3], [x - s * 0.45, y - s * 0.5]], 1.2, seed, a);
      for (let n = 0; n < 4; n++) {
        const fx = x - s * 0.36 + n * s * 0.24, len = s * (0.75 + (n === 1 || n === 2 ? 0.15 : 0) - (n === 3 ? 0.12 : 0));
        line(fx - s * 0.08, y + s * 0.3, fx - s * 0.07, y + s * 0.3 + len, 0.9, seed + 3 + n, a);
        line(fx + s * 0.08, y + s * 0.3, fx + s * 0.07, y + s * 0.3 + len, 0.9, seed + 13 + n, a);
        circle(fx, y + s * 0.3 + len, s * 0.075, 0.9, seed + 23 + n, a, 0, Math.PI);
      }
      poly([[x + d * s * 0.5, y - s * 0.1], [x + d * s * 0.8, y + s * 0.2], [x + d * s * 0.85, y + s * 0.45]], 1.1, seed + 9, a);
    };
    // a photograph: a white-edged card with the two of them in it
    const photo = (x, y, s, rot, seed, gone = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      poly([[-s, -s * 0.75], [s, -s * 0.75], [s, s * 0.75], [-s, s * 0.75], [-s, -s * 0.75]], 1, seed, 0.8);
      ronin(-s * 0.3, s * 0.55, s * 0.18, 0, 0, seed + 3, 0.7);
      if (gone < 1) other(s * 0.3, s * 0.55, s * 0.17, 0, 0, seed + 60, 0.7 * (1 - gone));
      ctx.restore();
    };
    const stars = (n0, count, top) => {
      for (let n = 0; n < count; n++) {
        ctx.fillStyle = `rgb(240 238 228 / ${0.3 + 0.5 * rnd(n, k % 3) * (0.6 + 0.4 * beat)})`;
        ctx.fillRect(rnd(n + n0, 7) * w, rnd(n + n0, 8) * h * top, m * 0.003, m * 0.003);
      }
    };
    const chalkSuv = (x, y, s, opts) => {
      suv(ctx, x, y, s, 'rgb(232 230 220 / 0.82)', { glass: '#1c2321', ...opts });
      ctx.fillStyle = 'rgb(28 35 33 / 0.5)';
      for (let n = 0; n < 160; n++) ctx.fillRect(x + (rnd(n, 1) - 0.5) * s * 9.5, y - rnd(n, 2) * s * 4.4, m * 0.004, m * 0.002);
    };

    const gy = h * 0.8;
    const stride = bar * Math.PI; // one step a beat
    const sway = bar * Math.PI * 0.5; // half time, for the gentle chapters

    if (ch === 0) {
      const rev = smooth(0, 0.6, u);
      line(w * 0.05, gy, w * (0.05 + 0.9 * rev), gy, 1.5, 1);
      bow(-w * 0.1, h * 0.3, w * 1.1, h * 0.35, m * 0.15 * Math.sin(t * 0.5), 300, 0.2 * rev);
      if (u > 0.35) {
        ronin(w * 0.72, gy, m * 0.035, Math.sin(sway) * 0.2, 0.15, 3, smooth(0.35, 0.7, u));
        other(w * 0.78, gy, m * 0.035, Math.sin(sway + 1) * 0.2, 0.15, 60, smooth(0.45, 0.8, u));
      }
    }

    if (ch === 1) {
      const c = fr % 3;
      if (c === 0) {
        // side by side, a ring drawn around them by a slow hand
        line(0, gy, w, gy, 1.5, 1);
        const cx = w * 0.55, r = m * 0.34;
        circle(cx, gy - r * 0.55, r * (1 + 0.02 * beat), 1.4, 70, 0.7, -Math.PI / 2, -Math.PI / 2 + TAU * smooth(0, 0.7, run.u + 0.3));
        ronin(cx - m * 0.08, gy, m * 0.09, Math.sin(sway) * 0.2, 0.15, 3);
        other(cx + m * 0.08, gy, m * 0.09, Math.sin(sway + 1) * 0.2, 0.15, 60);
        line(cx - m * 0.02, gy - m * 0.17, cx + m * 0.02, gy - m * 0.17, 1.2, 90);
      } else if (c === 1) {
        // close: two hands, one holding the other, swinging gently in time
        const sw = Math.sin(sway) * m * 0.03;
        hand(w * 0.42, h * 0.45 + sw, m * 0.3, 1, 200);
        hand(w * 0.58, h * 0.5 - sw, m * 0.27, -1, 240, 0.7);
        line(0, h * 0.95, w, h * 0.95, 1, 2, 0.4);
      } else {
        // close: hat and head leaning together, the circle closing round them
        line(0, h * 1.05, w, h * 1.05, 1.5, 1);
        const lean = Math.sin(sway) * m * 0.02;
        ronin(w * 0.42 + lean, h * 1.35, m * 0.22, 0, 0, 3);
        other(w * 0.6 + lean, h * 1.35, m * 0.21, 0, 0, 60);
        circle(w * 0.5, h * 0.45, m * 0.48, 1.2, 75, 0.5, Math.PI, Math.PI + Math.PI * smooth(0, 1, run.u));
      }
    }

    if (ch === 2) {
      const c = fr % 3;
      if (c === 0) {
        // the SUV on the board, two shapes inside, the road marks sliding back one a beat
        line(0, gy, w, gy, 1.5, 1);
        for (let n = 0; n < 6; n++) {
          const x = w - (((n / 6 + bar * 0.05) % 1) * w * 1.2) + w * 0.1;
          line(x, gy + m * 0.03, x - m * 0.08, gy + m * 0.03, 0.8, 200 + n, 0.5);
        }
        chalkSuv(w * 0.5, gy - (1 - bob) * m * 0.004, m * 0.04, { spin: bar * Math.PI * 0.5 });
        circle(w * 0.52, gy - m * 0.13, m * 0.018, 0.8, 80, 0.8); // their head in the window
        line(w * 0.5, gy - m * 0.145, w * 0.47 - m * 0.02 * Math.sin(t * 4), gy - m * 0.12, 0.6, 81, 0.6); // hair in the wind
        line(w * 0.6, gy - m * 0.12, w * 0.6, gy - m * 0.15, 1, 82, 0.6);
      } else if (c === 1) {
        // the windscreen: the road coming at us, their head and hair in the passenger seat
        const hz = h * 0.42;
        line(0, hz, w, hz, 1.2, 1, 0.6);
        line(w * 0.5, hz, w * 0.1, h * 0.75, 1, 520, 0.4);
        line(w * 0.5, hz, w * 0.9, h * 0.75, 1, 521, 0.4);
        for (let n = 0; n < 6; n++) {
          const q = ((n + (bar % 1)) / 6) ** 2;
          line(w * 0.5, hz + q * h * 0.33, w * 0.5, hz + (q + 0.03) * h * 0.33, 1, 530 + n, 0.6);
        }
        line(0, h * 0.75, w, h * 0.75, 1.5, 540);
        circle(w * 0.3, h * 0.95, m * 0.2, 1.4, 545, 0.8, Math.PI * 1.1, Math.PI * 1.9); // wheel
        circle(w * 0.78, h * 0.55, m * 0.07, 1.2, 550);
        for (let c2 = 0; c2 < 5; c2++) line(w * 0.78 + m * 0.05, h * 0.52, w * 0.78 + m * (0.15 + c2 * 0.03), h * (0.5 + c2 * 0.03) + Math.sin(t * 6 + c2) * m * 0.015, 0.8, 560 + c2, 0.7);
        line(w * 0.78, h * 0.62, w * 0.78, h * 0.75, 1.2, 570);
      } else {
        // the ronin takes their picture; the chalk flash goes on each bar
        line(0, gy, w, gy, 1.5, 1);
        ronin(w * 0.3, gy, m * 0.08, 0, 0, 3);
        poly([[w * 0.3 + m * 0.05, gy - m * 0.16], [w * 0.3 + m * 0.11, gy - m * 0.2]], 1.2, 600);
        poly([[w * 0.3 + m * 0.1, gy - m * 0.23], [w * 0.3 + m * 0.16, gy - m * 0.23], [w * 0.3 + m * 0.16, gy - m * 0.18], [w * 0.3 + m * 0.1, gy - m * 0.18], [w * 0.3 + m * 0.1, gy - m * 0.23]], 1.2, 601);
        other(w * 0.7, gy, m * 0.08, Math.sin(sway) * 0.3, 0.3, 60);
        if (down > 0.2) smudge(w * 0.3 + m * 0.16, gy - m * 0.2, m * 0.35 * down, m * 0.35 * down, 0.35 * down);
        photo(w * 0.86, h * 0.25, m * 0.08, 0.1, 620);
      }
    }

    if (ch === 3) {
      const c = fr % 3;
      if (c === 0) {
        // night, tailgate up: the two of them dancing beside it, a hop on each beat
        // the sky going pale behind them, a little more every bar
        const dawn = ctx.createLinearGradient(0, gy - h * 0.5, 0, gy);
        dawn.addColorStop(0, 'rgb(230 230 220 / 0)');
        dawn.addColorStop(1, `rgb(230 230 220 / ${0.06 + 0.14 * u + 0.05 * down})`);
        ctx.fillStyle = dawn;
        ctx.fillRect(0, gy - h * 0.5, w, h * 0.5);
        stars(0, 40, 0.5);
        line(0, gy, w, gy, 1.5, 1);
        chalkSuv(w * 0.22, gy, m * 0.045, { open: 1 });
        // a string of lights from the lifted gate to a stick, lit in turn on the beat
        const lx0 = w * 0.22 - m * 0.28, ly0 = gy - m * 0.24, lx1 = w * 0.92, ly1 = gy - m * 0.3;
        for (let n = 0; n <= 10; n++) {
          const q = n / 10, x = lerp(lx0, lx1, q), y = lerp(ly0, ly1, q) + Math.sin(q * Math.PI) * m * 0.08;
          const on = (n + Math.floor(bar)) % 3 === 0;
          circle(x, y, m * (on ? 0.012 : 0.006), 0.8, 880 + n, on ? 0.95 : 0.5);
          if (on) smudge(x, y, m * 0.05, m * 0.05, 0.25 * (0.5 + beat));
        }
        line(lx1, ly1, lx1, gy, 1, 899, 0.7);
        const hop = (1 - bob) * m * 0.03;
        ronin(w * 0.52, gy - hop, m * 0.12, Math.sin(sway) * 0.7, 0.6, 3);
        other(w * 0.7, gy - hop, m * 0.115, Math.sin(sway + Math.PI) * 0.7, 0.6, 60);
        puff(w * 0.6, gy, m * 0.15);
      } else if (c === 1) {
        // close: they turn each other round, swapping places every bar
        line(0, h * 0.95, w, h * 0.95, 1.5, 1);
        const spin = (bar / 4) * Math.PI, cx = w * 0.5;
        const xa = cx + Math.cos(spin) * m * 0.18, xb = cx - Math.cos(spin) * m * 0.18;
        ronin(xa, h * 0.95, m * 0.16, Math.sin(sway) * 0.4, 0.3, 3, 0.7 + 0.2 * Math.sin(spin));
        other(xb, h * 0.95, m * 0.15, Math.sin(sway + 1) * 0.4, 0.3, 60, 0.7 - 0.2 * Math.sin(spin));
        line(xa, h * 0.95 - m * 0.3, xb, h * 0.95 - m * 0.3, 1, 90, 0.6);
      } else {
        // first person, looking down: their own feet stepping, the other's feet facing them
        line(0, h * 0.25, w, h * 0.25, 1, 1, 0.4);
        for (const d of [-1, 1]) {
          const step = (Math.floor(bar) % 2 ? 1 : -1) === d ? 1 - bob : 0;
          foot(w * 0.5 + d * m * 0.14, h * 0.8 - step * m * 0.06, m * 0.17, 700 + d * 20);
          const ox = w * 0.5 + d * m * 0.1, oy = h * 0.42 + (step ? 0 : (1 - bob) * m * 0.03);
          ctx.save(); ctx.translate(ox, oy); ctx.rotate(Math.PI); foot(0, 0, m * 0.1, 760 + d * 20); ctx.restore();
        }
        puff(w * 0.5, h * 0.9, m * 0.2);
      }
    }

    if (ch === 4 || ch === 5) {
      const c = fr % 3;
      const scroll = (t * m * 0.6) % (w * 0.25);
      if (c === 0) {
        // running: the ground marks slide back, the strings pass overhead like slow breaths
        line(0, gy, w, gy, 1.5, 1);
        for (let n = 0; n < 6; n++) {
          const x = w - ((n * w * 0.25 + scroll) % (w * 1.25)) + w * 0.1;
          line(x, gy + m * 0.03, x - m * 0.08, gy + m * 0.03, 0.8, 200 + n, 0.5);
        }
        bow(-w * 0.1, h * 0.25, w * 1.1, h * 0.45, -m * 0.25 * Math.sin(t * 0.5), 300);
        bow(-w * 0.1, h * 0.5, w * 1.1, h * 0.2, m * 0.2 * Math.cos(t * 0.4), 340, 0.25);
        const gap = ch === 4 ? lerp(0.12, 0.3, u) : 0.3 + 0.1 * u;
        const ox = w * (0.42 + gap);
        ronin(w * 0.32, gy, m * 0.075, stride, 1, 3);
        puff(w * 0.32, gy, m * 0.08);
        if (ch === 4) other(ox, gy, m * 0.07, stride + 1, 1, 60);
        else {
          const left = 1 - smooth(0.05, 0.85, Math.floor(u * 10) / 10);
          ctx.save();
          ctx.beginPath();
          ctx.rect(ox - m * 0.09, 0, m * 0.18 * left, h);
          ctx.clip();
          other(ox, gy, m * 0.07, stride + 1, 1, 60, 0.9 * (0.3 + 0.7 * left));
          ctx.restore();
          const ex = ox - m * 0.09 + m * 0.18 * left;
          smudge(ex + m * 0.06, gy - m * 0.12, m * 0.14, m * 0.2, 0.18);
          line(w * 0.32 + m * 0.04, gy - m * 0.16, w * 0.32 + m * (0.16 + 0.04 * Math.sin(t * 3)), gy - m * 0.2, 1.2, 99);
        }
      } else if (c === 1) {
        // close on the one ahead, hair streaming; in the erasing chapter the eraser bites a beat at a time
        line(0, h * 0.95, w, h * 0.95, 1.5, 1);
        const left = ch === 5 ? 1 - smooth(0, 1, (Math.floor(since) + 1) / RUN[ch]) * (0.4 + 0.6 * u) : 1;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w * (0.2 + 0.8 * left), h);
        ctx.clip();
        other(w * 0.55, h * 0.95, m * 0.2, stride + 1, 1, 60, 0.9 * (0.3 + 0.7 * left));
        ctx.restore();
        if (ch === 5) {
          smudge(w * (0.2 + 0.8 * left) + m * 0.1, h * 0.5, m * 0.25, m * 0.45, 0.2);
          // the ronin's own hand reaches in after them
          const reach = 0.5 + 0.5 * Math.sin(stride * 0.5);
          line(-m * 0.05, h * 0.75, w * (0.08 + 0.1 * reach), h * 0.55, 2.2, 97, 0.8);
          hand(w * (0.12 + 0.1 * reach), h * 0.5, m * 0.12, 1, 860, 0.8);
        }
      } else {
        // close on the ronin, the arm reaching forward on every other step
        line(0, h * 0.95, w, h * 0.95, 1.5, 1);
        bow(-w * 0.1, h * 0.2, w * 1.1, h * 0.3, m * 0.25 * Math.sin(t * 0.6), 400, 0.3);
        ronin(w * 0.42, h * 0.95, m * 0.18, stride, 1, 3);
        const reach = 0.5 + 0.5 * Math.sin(stride * 0.5);
        line(w * 0.42 + m * 0.1, h * 0.95 - m * 0.4, w * 0.42 + m * (0.25 + 0.2 * reach), h * 0.95 - m * 0.45, 1.4, 98);
        puff(w * 0.42, h * 0.95, m * 0.2);
      }
    }

    if (ch === 6 || (ch === 7 && fr % 4 === 1)) {
      // through their own eyes: the board rushes underfoot, fists pump at the edges
      const hz = h * 0.3;
      line(0, hz, w, hz, 1.2, 1, 0.6);
      bow(-w * 0.1, h * 0.06, w * 1.1, h * 0.2, m * 0.15 * Math.sin(t * 0.6), 400, 0.35);
      bow(-w * 0.1, h * 0.22, w * 1.1, h * 0.04, -m * 0.12, 440, 0.25);
      for (let n = 0; n < 9; n++) {
        const z = ((n - bar * 1.5) % 9 + 9) % 9 + 0.7, y = hz + (h * 0.55) / z;
        if (y < h) line(0, y, w, y, 0.8 + 0.6 / z, 500 + n, 0.25 + 0.4 / z);
      }
      if (ch === 6 && fr % 2) other(w * 0.5, hz, m * 0.03, stride + 1, 1, 60, 0.6 * (1 - u)); // far ahead, fading
      line(w * 0.5, hz, w * 0.1, h, 1, 520, 0.4);
      line(w * 0.5, hz, w * 0.9, h, 1, 521, 0.4);
      const sw = Math.sin(stride);
      for (const d of [-1, 1]) {
        const ff = sw * d, q = (ff + 1) / 2;
        const fx = w * 0.5 + d * m * 0.15, fy = lerp(h * 0.8, h * 0.52, q), fs = m * lerp(0.17, 0.11, q);
        poly([[w * 0.5 + d * m * 0.08, h + 4], [fx - d * fs * 0.3, fy + fs * 0.7]], 1.3, 600 + d * 5, 0.7);
        poly([[w * 0.5 + d * m * 0.3, h + 4], [fx + d * fs * 0.4, fy + fs * 0.6]], 1.3, 610 + d * 5, 0.7);
        foot(fx, fy, fs, 620 + d * 50);
        const g2 = (-ff + 1) / 2, hx = w * 0.5 + d * w * 0.33, hy = lerp(h * 0.86, h * 0.58, g2), hs = m * lerp(0.15, 0.11, g2);
        line(w * 0.5 + d * w * 0.56, h + 10, hx + d * hs * 0.3, hy + hs * 0.4, 2.2, 700 + d * 5, 0.7);
        fist(hx, hy, hs, d, 720 + d * 40);
      }
      puff(w * 0.5, h * 0.95, m * 0.25);
    } else if (ch === 7) {
      const c = fr % 4;
      if (c === 0 || c === 2) {
        // the storm of strings: close and low, the runner fills the board; photographs tear loose
        const sx = w * (c ? 0.55 : 0.4), sy = h * 0.86, s = m * 0.16;
        bow(-w * 0.1, h * 0.15, w * 1.1, h * 0.35, m * 0.3 * Math.sin(t * 0.6), 400, 0.45);
        bow(-w * 0.1, h * 0.55, w * 1.1, h * 0.1, -m * 0.25, 440, 0.35);
        bow(-w * 0.1, h * 0.05, w * 1.1, h * 0.6, m * 0.15, 480, 0.3);
        ronin(sx, sy, s, stride, 1, 3);
        for (let n = 0; n < 5; n++) {
          const life = (bar / 4 + n / 5) % 1;
          photo(sx - s * 1.5 - life * w * 0.6, sy - s * 2.5 - life * h * 0.5 + Math.sin(life * 6 + n) * m * 0.05, m * 0.05, life * 4 + n, 640 + n * 10, life);
        }
        for (let n = 0; n < 40; n++) {
          const life = ((t * 1.3 + rnd(n, 1)) % 1);
          ctx.fillStyle = `rgb(235 233 222 / ${0.6 * (1 - life)})`;
          ctx.fillRect(sx - s * 1.5 - life * m * 0.5 * rnd(n, 2), sy - s * 0.2 - life * m * 0.3 * rnd(n, 3), m * 0.004, m * 0.004);
        }
      } else {
        // the circle, drawn huge round the runner in one stroke each bar, the outline running inside it
        line(0, gy, w, gy, 1.5, 1);
        const cx = w * 0.5, r = m * 0.42;
        circle(cx, gy - r * 0.6, r * (1 + 0.04 * beat), 1.8, 70, 0.8, -Math.PI / 2, -Math.PI / 2 + TAU * smooth(0, 0.8, (bar % 4) / 4));
        ronin(cx - m * 0.06, gy, m * 0.1, stride, 1, 3);
        other(cx + m * 0.1, gy - m * 0.02, m * 0.09, stride + 1, 1, 60, 0.25 + 0.2 * down);
        puff(cx - m * 0.06, gy, m * 0.12);
      }
    }

    if (ch === 8) {
      const c = fr % 2;
      if (c === 0) {
        // through their eyes: back against the wheel, knees up, hands hanging loose;
        // above the knees their outline in the stars, breathing with the beat
        stars(0, 60, 0.6);
        const ox = w * 0.5, oy = h * 0.34, os = m * 0.07, gone = 0.45 + 0.15 * Math.sin(t * 0.7) + 0.1 * beat;
        other(ox, oy, os, 0, 0, 60, gone);
        circle(ox, oy - os * 1.3, os * 2.2 * (1 + 0.03 * beat), 0.6, 77, gone * 0.5);
        line(0, h * 0.5, w, h * 0.49, 1.2, 1, 0.5);
        for (const d of [-1, 1]) {
          const kx = w * 0.5 + d * m * 0.34, ky = h * 0.6;
          circle(kx, ky + m * 0.12, m * 0.18, 1.6, 800 + d * 9, 0.85, Math.PI * 1.05, Math.PI * 1.95);
          line(kx - m * 0.18, ky + m * 0.15, kx - m * 0.24 - d * m * 0.04, h + 4, 1.4, 820 + d * 9);
          line(kx + m * 0.18, ky + m * 0.15, kx + m * 0.24 - d * m * 0.04, h + 4, 1.4, 830 + d * 9);
          hand(kx + d * m * 0.02, ky - m * 0.02 + Math.sin(sway + d) * m * 0.006, m * 0.12, -d, 840 + d * 30);
        }
      } else {
        // a photograph held up against the sky: the ronin in it, the other a faint outline
        stars(20, 40, 0.5);
        photo(w * 0.5, h * 0.45, m * 0.28 * (1 + 0.01 * beat), Math.sin(sway) * 0.03, 900, 0.7);
        for (const d of [-1, 1]) line(w * 0.5 + d * m * 0.28, h * 0.5, w * 0.5 + d * m * 0.4, h + 5, 2, 920 + d, 0.6);
      }
    }

    if (ch === 9) {
      const c = fr % 2, ox = w * 0.66, oy = h * 0.38, os = m * 0.08;
      stars(0, 50, 0.6);
      const gone = 0.45 + 0.15 * Math.sin(t * 0.7);
      other(ox, oy, os, 0, 0, 60, gone);
      circle(ox, oy - os * 1.3, os * 2.2, 0.6, 77, gone * 0.5);
      line(0, gy, w, gy, 1.5, 1);
      if (c === 0) {
        // night on the board, the ronin sitting against the SUV, looking up
        chalkSuv(w * 0.36, gy, m * 0.03, {});
        const sx = w * 0.53, s = m * 0.05;
        poly([[sx - s * 0.9, gy - s * 1.85], [sx, gy - s * 2.45], [sx + s * 0.9, gy - s * 1.85], [sx - s * 0.9, gy - s * 1.85]], 1.2, 5);
        poly([[sx, gy - s * 1.8], [sx - s * 0.1, gy - s * 0.4], [sx + s * 0.7, gy - s * 0.9], [sx + s * 0.9, gy]], 1.2, 9);
        line(sx, gy - s * 1.3, sx + s * 0.6, gy - s * 0.9 - (1 - bob) * s * 0.1, 1, 12); // a hand tapping a knee
        line(sx + s * 0.1, gy - s * 1.9, ox - os * 0.4, oy - os * 1.6, 0.4, 13, 0.2);
      } else {
        // driving on: the SUV rolls along under the outline, headlights on, slower and slower
        const go = run.u;
        for (let n = 0; n < 6; n++) {
          const x = w - (((n / 6 + bar * 0.03) % 1) * w * 1.2) + w * 0.1;
          line(x, gy + m * 0.03, x - m * 0.08, gy + m * 0.03, 0.8, 200 + n, 0.4);
        }
        chalkSuv(w * lerp(0.25, 0.45, go), gy, m * 0.03, { lights: 0.8, spin: bar * Math.PI * 0.5 });
      }
    }
    ctx.restore();

    // the chalk edge of each new angle: a bright smear right where it is being drawn
    if (reveal < 1) smudge(w * 1.1 * reveal, h * 0.5, m * 0.12, h * 0.6, 0.22 * (1 - reveal));
    // a new phrase in the loud chapters: a puff of chalk dust over the whole board, soft
    if (f.pu * 16 < 1 && heat > 0.6) {
      ctx.fillStyle = `rgb(235 233 222 / ${Math.min(0.3, 0.3 * down * heat)})`;
      ctx.fillRect(0, 0, w, h);
    }
    // the first beat of each chapter wipes from slate
    const wipe = 1 - smooth(0, 0.05, u);
    if (ch > 0 && wipe > 0) {
      ctx.fillStyle = `rgb(26 32 30 / ${wipe})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
