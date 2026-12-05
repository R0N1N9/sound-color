// Otro Atardecer — bittersweet: another sunset, wishing it were shared again.
// STYLE: a sunset serigraph. Flat bands of ink laid one colour at a time, each
// pass a little off register (and slipping again on every beat), the paper
// showing between. Phrase changes are pulled like a squeegee across the print.
// STORY: one long golden hour on the coast. The ronin and someone they love
// drive the coast road, park on the sand with the tailgate up, dance slowly,
// and the ronin photographs them. Then a quiet falls between them, and the
// other walks away down the shoreline. The ronin runs after the light, can't
// catch it, and dances alone as the sun touches the sea; keeps one photograph
// of the last sliver, and drives home in the dusk with the print on the dash.
//   0 bands of sky over the sea (title)   1 the coast road (POV hands on the wheel)
//   2 parked on the sand, tailgate up     3 a slow dance on the sand
//   4 the ronin photographs them          5 a quiet between them
//   6 one walks away down the shoreline   7 running after the light
//   8 CLIMAX: dancing alone, sun on the sea   9 through the viewfinder: the last sliver
//  10 driving home at dusk, the print on the dash
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.8, 0.9];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const PAPER = '#f6e6cf', INK = '#2a1420', LOVE = '#7a2a44';
const SKY = ['#fbbf64', '#f67541', '#d87167', '#cc331a', '#7a2a44', '#2a1420'];
const SEA = ['#aac9d2', '#6f8fa3', '#3d4f68', '#22293f'];

export default {
  kind: '2d',
  look: { fg: '#fff4e6', accent: '#fbbf64', scrim: '#3a1626' },
  style: { fps: 12, overlay: 'riso', grade: 'saturate(1.1)', type: 'sans', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'The coast road, the same hour as always.' },
    { at: 0.14, until: 0.225, text: 'Park on the sand. Lift the tailgate. Stay a while.' },
    { at: 0.23, until: 0.315, text: 'For a while it was easy. Slow steps in the sand.' },
    { at: 0.32, until: 0.405, text: 'Hold still. One for later.' },
    { at: 0.41, until: 0.495, text: 'Then a quiet that neither of you names.' },
    { at: 0.5, until: 0.585, text: 'One of you walks the shoreline alone.' },
    { at: 0.59, until: 0.675, text: 'Run after the light. It keeps going down.' },
    { at: 0.68, until: 0.795, text: 'Dance anyway, while the sun touches the water.' },
    { at: 0.8, until: 0.895, text: 'Another sunset. Keep a picture of this one.' },
    { at: 0.9, until: 0.985, text: 'Home in the blue hour, the print on the dash.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar, beat, down, ph, pu } = f;
    const E0 = f.energy ?? 0.6;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const E = every(f, CAD[ch]), ang = E.i;
    const bob = Math.abs(Math.sin(Math.PI * bar));

    // how low the sun is: the whole film is one long setting, then the blue hour
    const set = 0.62 * smooth(0, 0.74, p) + 0.38 * smooth(0.78, 0.9, p), dusk = smooth(0.84, 1, p);
    // each ink pass off register, slipping again on every beat and more on the bar
    const slip = m * (0.004 + 0.006 * beat * E0 + 0.008 * down * E0);
    const reg = (n) => [(rnd(n, 7 + f.n * 0.13) - 0.5) * slip, (rnd(n, 8 + f.n * 0.17) - 0.5) * slip * 0.7];
    const band = (y0, y1, col, n) => {
      const [dx, dy] = reg(n);
      ctx.fillStyle = col;
      ctx.fillRect(-10 + dx, y0 + dy, w + 20, y1 - y0 + 1);
    };
    const dark = mix(INK, '#000000', 0.2), love = mix(dark, LOVE, 0.45);

    // the whole print: sky bands, a striped sun cut by the horizon, the sea and its path of light
    let sunY = 0;
    const world = (hor, sx, R) => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 6; n++) {
        const d = (1 - n / 5) * (0.35 + 0.65 * set) + set * 0.3 + dusk * 0.7;
        band((hor * n) / 6, (hor * (n + 1)) / 6, SKY[clamp(Math.round(d * 5), 0, 5)], n);
      }
      if (dusk > 0) {
        ctx.fillStyle = mix('#1c2250', '#2a1420', 0.3, dusk * 0.7);
        ctx.fillRect(0, 0, w, hor);
        for (let k = 0; k < 40; k++) {
          ctx.fillStyle = `rgb(255 244 230 / ${dusk * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + k)))})`;
          ctx.fillRect(rnd(k, 3) * w, rnd(k, 4) * hor * 0.7, 2, 2);
        }
      }
      const [ox, oy] = reg(20);
      const cy = hor - R * 1.5 + set * R * 2.6;
      sunY = cy;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, hor);
      ctx.clip();
      ctx.fillStyle = mix('#fff1b8', '#ffb070', set * 0.5);
      ctx.beginPath();
      ctx.arc(sx + ox, cy + oy, R * (1 + 0.025 * beat), 0, TAU);
      ctx.fill();
      // the stripes through a printed sun creep upward a notch each beat
      ctx.fillStyle = SKY[1 + Math.round(set * 2)];
      const creep = (bar % 1) * R * 0.04;
      for (let n = 1; n < 5; n++) ctx.fillRect(0, cy + R * (0.1 + n * 0.22) - creep, w, R * 0.06 * n);
      ctx.restore();
      for (let n = 0; n < 4; n++) band(hor + ((h - hor) * n) / 4, hor + ((h - hor) * (n + 1)) / 4, mix(SEA[n], INK, set * 0.4 + dusk * 0.3), 30 + n);
      // the path of light: bars that swell on each beat
      ctx.fillStyle = mix('#fff1b8', SEA[0], 0.3, (0.8 - set * 0.4) * (1 - dusk));
      for (let n = 0; n < 7; n++) {
        const y = hor + (h - hor) * (n / 9) * 0.7, ww = R * (1.4 - n * 0.12) * (0.75 + 0.2 * Math.sin(t * 2 + n) + 0.15 * beat);
        ctx.fillRect(sx - ww / 2, y + 2, ww, m * 0.006);
      }
      return cy;
    };
    const sand = (y) => {
      band(y, h, mix('#c4a563', INK, set * 0.5 + dusk * 0.3), 40);
      band(y, y + m * 0.012, mix('#e7d2a0', INK, set * 0.4), 41);
      // the wash: a pale lip of foam that runs up the sand on every bar
      const lap = (1 - Math.abs(((bar / 4) % 1) * 2 - 1)) * m * 0.02;
      ctx.fillStyle = mix('#f6f0e0', SEA[0], 0.3, 0.7);
      ctx.fillRect(0, y - m * 0.004 + lap * 0.3, w, m * 0.006 + lap * 0.2);
    };
    const palm = (x, y, s, col) => {
      const lean = (bob - 0.5) * 0.06 + Math.sin(t * 0.8 + x) * 0.03;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      const tx = x + s * (0.1 + lean), ty = y - s;
      ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.6, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.55 + lean * 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 - s * 0.1, tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.5 + s * 0.15);
        ctx.lineWidth = s * 0.05;
        ctx.stroke();
      }
    };
    // a figure walking or running: steps once per beat, legs under the cloak
    const strider = (x, y, s, col, run = 0, dir = 1) => {
      const ph2 = bar * Math.PI, b = Math.abs(Math.sin(ph2));
      ctx.save();
      ctx.translate(x, y - b * s * (0.15 + run * 0.25));
      ctx.scale(dir, 1);
      ctx.rotate(0.05 + run * 0.15);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, s * 0.22);
      ctx.lineCap = 'round';
      const sw = Math.sin(ph2) * s * (0.45 + run * 0.35);
      for (const k of [1, -1]) {
        ctx.beginPath();
        ctx.moveTo(0, -0.5 * s);
        ctx.lineTo(k * sw, 0);
        ctx.stroke();
      }
      walker(ctx, 0, -0.35 * s, s * 0.92, col);
      ctx.restore();
    };
    const prints = (x0, y0, x1, y1, n, upto = 1, col = mix('#8b6a3a', INK, 0.5)) => {
      ctx.fillStyle = col;
      for (let k = 0; k < n; k++) {
        const q = k / n;
        if (q > upto) break;
        ctx.fillRect(lerp(x0, x1, q) + (k % 2) * m * 0.008, lerp(y0, y1, q), m * 0.007, m * 0.0035);
      }
    };
    const heart = (hx, hy, hs, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(hx, hy + hs);
      ctx.bezierCurveTo(hx - hs * 1.6, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.4, hx, hy - hs * 0.5);
      ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.4, hx + hs * 1.6, hy - hs * 0.2, hx, hy + hs);
      ctx.fill();
    };
    // first person: the dash, the wheel, both hands, a finger tapping each beat
    const cab = (glow, extra) => {
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, w, h * 0.1);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(w * 0.03, h * 0.66); ctx.lineTo(0, h * 0.66); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w * 0.97, h * 0.66); ctx.lineTo(w, h * 0.66); ctx.fill();
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72); ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.72); ctx.lineTo(w, h * 0.75); ctx.lineTo(0, h * 0.75); ctx.fill();
      if (extra) extra();
      const steer = Math.sin(t * 0.6) * 0.08, wx = w * 0.36, wy = h * 0.98;
      ctx.strokeStyle = mix(dark, '#000000', 0.4);
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.ellipse(wx, wy, m * 0.3, m * 0.2, steer, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      // hands: a gloved fist with knuckles over the rim, the sleeve running out of frame
      for (const sd of [-1, 1]) {
        const a = Math.PI * 1.5 + sd * 0.62 + steer;
        const hx = wx + Math.cos(a) * m * 0.3, hy = wy + Math.sin(a) * m * 0.2;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(hx - m * 0.03, hy + m * 0.02);
        ctx.lineTo(hx + sd * m * 0.12, h * 1.02);
        ctx.lineTo(hx + sd * m * 0.24, h * 1.02);
        ctx.lineTo(hx + m * 0.04, hy + m * 0.03);
        ctx.fill();
        ctx.fillStyle = mix('#b07a58', dark, 0.25 + 0.3 * set);
        ctx.beginPath();
        ctx.ellipse(hx, hy, m * 0.042, m * 0.03, sd * 0.4 + steer, 0, TAU);
        ctx.fill();
        // the knuckles, the drumming finger lifts and lands on each beat
        ctx.fillStyle = mix('#c99070', dark, 0.2 + 0.3 * set);
        for (let k = 0; k < 4; k++) {
          const lift = sd > 0 && k === 3 ? (1 - beat) * m * 0.012 * bob : 0;
          ctx.beginPath();
          ctx.ellipse(hx - m * 0.027 + k * m * 0.018, hy - m * 0.022 - lift, m * 0.01, m * 0.009, 0, 0, TAU);
          ctx.fill();
        }
      }
      if (glow) {
        ctx.fillStyle = glow;
        ctx.fillRect(w * 0.6, h * 0.8, m * 0.05, m * 0.012);
      }
    };
    // the frame of a viewfinder over whatever is behind it
    const finder = (fx, fy, fw, fh, focusX, focusY) => {
      ctx.fillStyle = 'rgb(10 6 8 / 0.82)';
      ctx.fillRect(0, 0, w, fy);
      ctx.fillRect(0, fy + fh, w, h - fy - fh);
      ctx.fillRect(0, fy, fx, fh);
      ctx.fillRect(fx + fw, fy, w - fx - fw, fh);
      ctx.strokeStyle = '#fff4e6';
      ctx.lineWidth = Math.max(1.5, m * 0.003);
      const c = m * 0.05;
      for (const [x, y, dx, dy] of [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx + fw, fy + fh, -1, -1], [fx, fy + fh, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * c, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * c);
        ctx.stroke();
      }
      // the focus box hunts, then locks on each beat
      const hunt = (1 - beat) * m * 0.012;
      ctx.strokeRect(focusX - m * 0.03 - hunt, focusY - m * 0.03 - hunt, m * 0.06 + hunt * 2, m * 0.06 + hunt * 2);
      ctx.fillStyle = '#fff4e6';
      const tick = f.n % 9;
      for (let n = 0; n < 9; n++) ctx.fillRect(fx + fw * 0.3 + n * fw * 0.045, fy + fh + m * 0.02, m * 0.004, n === tick ? m * 0.024 : m * 0.012);
    };
    const shutter = (k) => {
      if (k <= 0) return;
      ctx.fillStyle = `rgb(0 0 0 / ${k})`;
      ctx.fillRect(0, 0, w, h * 0.5 * k);
      ctx.fillRect(0, h - h * 0.5 * k, w, h * 0.5 * k);
    };
    const print = (x, y, s, rot, a = 1) => {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = PAPER;
      ctx.fillRect(-s, -s * 0.8, s * 2, s * 1.8);
      ctx.fillStyle = SKY[1];
      ctx.fillRect(-s * 0.85, -s * 0.65, s * 1.7, s * 0.75);
      ctx.fillStyle = SEA[2];
      ctx.fillRect(-s * 0.85, s * 0.1, s * 1.7, s * 0.65);
      ctx.fillStyle = '#fff1b8';
      ctx.beginPath();
      ctx.arc(0, s * 0.1, s * 0.25, Math.PI, TAU);
      ctx.fill();
      ctx.restore();
    };
    const cups = (x, y, s, tipped) => {
      for (const [k, col] of [[0, dark], [1, love]]) {
        ctx.save();
        ctx.translate(x + k * s * 2.6, y);
        if (k && tipped) ctx.rotate(1.35);
        ctx.fillStyle = col;
        ctx.fillRect(-s * 0.6, -s * 1.6, s * 1.2, s * 1.6);
        ctx.restore();
        if (!(k && tipped)) {
          ctx.strokeStyle = 'rgb(255 240 220 / 0.35)';
          ctx.lineWidth = s * 0.15;
          ctx.beginPath();
          for (let n = 0; n < 10; n++) ctx.lineTo(x + k * s * 2.6 + Math.sin(n * 0.8 + t * 2 + k) * s * 0.3, y - s * 1.8 - n * s * 0.4);
          ctx.stroke();
        }
      }
    };

    // ---- the chapters ----
    if (ch === 0) {
      // title: the print being laid down; a slow push in, two framings
      const z = ang % 2;
      const hor = h * (z ? 0.64 : 0.6);
      world(hor, w * 0.5, m * (z ? 0.18 : 0.13) * (1 + u * 0.1));
      sand(h * 0.9);
      palm(w * 0.08, h, m * 0.55, dark);
      palm(w * 0.94, h, m * 0.42, dark);
    }

    if (ch === 1) {
      const a = ang % 4;
      if (a === 0) {
        // side on along the coast road, palms sliding past
        world(h * 0.6, w * 0.7, m * 0.13);
        band(h * 0.8, h, dark, 50);
        band(h * 0.8, h * 0.81, mix('#fbbf64', dark, 0.4), 51);
        for (let n = 0; n < 8; n++) {
          const gap = w * 0.38, x = ((n * gap - t * m * 0.35) % (gap * 8) + gap * 8) % (gap * 8) - gap;
          palm(x, h * 0.8, m * (0.32 + 0.1 * rnd(n, 2)), dark);
        }
        suv(ctx, w * 0.42, h * 0.8 - bob * m * 0.004, m * 0.03, dark, { glass: SKY[1], lights: 1, spin: t * 8, lamp: '#fff1b8' });
        walker(ctx, w * 0.41, h * 0.8 - m * 0.08, m * 0.012, love);
      } else if (a === 1) {
        // the driver's seat: the sea out to the right, the road curving ahead
        world(h * 0.5, w * 0.62, m * 0.1);
        band(h * 0.5, h, mix('#c4a563', INK, 0.55), 52);
        ctx.fillStyle = mix('#3d2a30', dark, 0.3);
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * 0.5); ctx.lineTo(w * 0.53, h * 0.5); ctx.lineTo(w * 0.9, h * 0.75); ctx.lineTo(w * 0.1, h * 0.75); ctx.fill();
        ctx.fillStyle = mix('#fbbf64', dark, 0.3);
        for (let n = 0; n < 6; n++) {
          const q = (n / 6 + bar / 4) % 1, z = q * q;
          ctx.fillRect(w * 0.5 - m * 0.003 - z * m * 0.01, h * 0.5 + z * h * 0.25, m * 0.006 + z * m * 0.02, z * h * 0.03);
        }
        for (let n = 0; n < 4; n++) {
          const q = (n / 4 + t * 0.12) % 1, z = 0.2 + q * q * 2.4;
          palm(w * 0.5 - z * w * 0.2, h * 0.5 + z * h * 0.1, m * 0.25 * z, dark);
        }
        cab(SKY[0], () => walker(ctx, w * 0.86, h * 0.78, m * 0.05, love));
      } else if (a === 2) {
        // high and wide: a tiny SUV on the cliff road above a huge sea
        world(h * 0.38, w * 0.3, m * 0.09);
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(w, h * 0.45);
        for (let x = w; x >= 0; x -= w / 20) ctx.lineTo(x, h * 0.62 + Math.sin(x * 0.01 + 1) * h * 0.05 + (w - x) / w * h * 0.12);
        ctx.lineTo(0, h); ctx.lineTo(w, h); ctx.fill();
        ctx.strokeStyle = mix('#fbbf64', dark, 0.5);
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        for (let x = w; x >= 0; x -= w / 20) ctx.lineTo(x, h * 0.6 + Math.sin(x * 0.01 + 1) * h * 0.05 + (w - x) / w * h * 0.12);
        ctx.stroke();
        const cx = ((u * 3 + E.u) % 1) * w * 1.1 - w * 0.05;
        suv(ctx, w - cx, h * 0.6 + Math.sin((w - cx) * 0.01 + 1) * h * 0.05 + cx / w * h * 0.12, m * 0.01, dark, { dir: -1, lights: 1 });
      } else {
        // the wing mirror: the sun behind them, the road sliding away in the glass
        world(h * 0.66, w * 0.3, m * 0.2);
        ctx.fillStyle = dark;
        ctx.fillRect(w * 0.55, 0, w * 0.45, h);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(w * 0.68, h * 0.5, m * 0.2, m * 0.13, -0.05, 0, TAU);
        ctx.clip();
        ctx.fillStyle = SKY[2];
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fff1b8';
        ctx.beginPath();
        ctx.arc(w * 0.66, h * 0.5 + set * m * 0.05, m * 0.05, 0, TAU);
        ctx.fill();
        ctx.fillStyle = SEA[2];
        ctx.fillRect(0, h * 0.53, w, h);
        for (let n = 0; n < 4; n++) {
          const x = w * 0.5 + ((n * 0.25 + t * 0.15) % 1) * w * 0.4;
          palm(x, h * 0.6, m * 0.15, dark);
        }
        ctx.restore();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = m * 0.02;
        ctx.beginPath();
        ctx.ellipse(w * 0.68, h * 0.5, m * 0.2, m * 0.13, -0.05, 0, TAU);
        ctx.stroke();
      }
    }

    if (ch === 2) {
      const a = ang % 4, open = smooth(0, 0.3, u);
      if (a === 0) {
        world(h * 0.6, w * 0.55, m * 0.13);
        sand(h * 0.74);
        suv(ctx, w * 0.4, h * 0.82, m * 0.05, dark, { dir: -1, open: open, glass: SKY[2] });
        strider(w * 0.62 - u * w * 0.05, h * 0.84, m * 0.04, love, 0, -1);
        walker(ctx, w * 0.28, h * 0.84, m * 0.04, dark);
      } else if (a === 1) {
        // out of the open tailgate: the gate above, the bumper below, four feet swinging
        world(h * 0.55, w * 0.5, m * 0.16);
        sand(h * 0.7);
        ctx.fillStyle = dark;
        ctx.fillRect(0, 0, w, h * 0.16);
        ctx.fillRect(0, 0, w * 0.08, h);
        ctx.fillRect(w * 0.92, 0, w * 0.08, h);
        ctx.fillRect(0, h * 0.8, w, h * 0.2);
        for (let k = 0; k < 4; k++) {
          const sw = Math.sin(bar * Math.PI + (k > 1 ? 1.4 : 0) + (k % 2) * Math.PI) * m * 0.03;
          ctx.fillStyle = k > 1 ? love : INK;
          ctx.beginPath();
          ctx.ellipse(w * (0.32 + k * 0.11) + sw, h * 0.86, m * 0.025, m * 0.06, sw * 0.01, 0, TAU);
          ctx.fill();
        }
      } else if (a === 2) {
        // close: the two of them sitting on the tailgate, shoulder to shoulder
        world(h * 0.62, w * 0.75, m * 0.2);
        sand(h * 0.8);
        suv(ctx, w * 0.62, h * 0.98, m * 0.12, dark, { dir: -1, open: 1, glass: mix(SKY[1], dark, 0.5) });
        ctx.save();
        ctx.translate(0, -bob * m * 0.004);
        walker(ctx, w * 0.3, h * 0.8, m * 0.065, dark);
        walker(ctx, w * 0.39, h * 0.8 + (1 - bob) * m * 0.004, m * 0.065, love);
        ctx.restore();
      } else {
        world(h * 0.45, w * 0.5, m * 0.12);
        band(h * 0.58, h, mix('#3a2420', dark, 0.2), 55);
        cups(w * 0.42, h * 0.72, m * 0.04, false);
      }
    }

    if (ch === 3) {
      const a = ang % 4, y = h * 0.84;
      if (a === 0) {
        world(h * 0.6, w * 0.5, m * 0.13);
        sand(h * 0.74);
        suv(ctx, w * 0.16, h * 0.76, m * 0.025, dark, { glass: SKY[2], open: 1 });
        dancer(ctx, w * 0.47, y, m * 0.05, dark, bar / 2);
        dancer(ctx, w * 0.57, y, m * 0.05, love, bar / 2 + 0.5);
        prints(w * 0.38, y + m * 0.03, w * 0.66, y + m * 0.02, 18, 1);
      } else if (a === 1) {
        // their feet in the sand, close and low: one step on every beat
        world(h * 0.32, w * 0.5, m * 0.08);
        sand(h * 0.36);
        for (let k = 0; k < 4; k++) {
          const mine = k < 2, side = k % 2 ? 1 : -1;
          const st = Math.sin(bar * Math.PI * 0.5 + (mine ? 0 : Math.PI)) * m * 0.1;
          const lift = side > 0 === (f.n % 2 === 0) ? (1 - beat) * 0 + beat * m * 0.03 : 0;
          ctx.fillStyle = mine ? INK : love;
          const x = w * 0.5 + st + side * m * 0.08, yy = mine ? h * 0.82 : h * 0.6;
          ctx.beginPath();
          ctx.ellipse(x, yy - lift, m * (mine ? 0.06 : 0.045), m * (mine ? 0.13 : 0.09), 0, 0, TAU);
          ctx.fill();
        }
      } else if (a === 2) {
        // the reverse: both of them against a huge sun
        world(h * 0.72, w * 0.5, m * 0.3);
        sand(h * 0.84);
        dancer(ctx, w * 0.44, h * 0.95, m * 0.1, dark, bar / 2);
        dancer(ctx, w * 0.58, h * 0.95, m * 0.1, love, bar / 2 + 0.5);
      } else {
        // their hands joined, swinging to the step
        world(h * 0.7, w * 0.3, m * 0.25);
        const sw = Math.sin(bar * Math.PI * 0.5) * m * 0.05;
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(-10, h * 0.6); ctx.quadraticCurveTo(w * 0.3, h * 0.55 + sw, w * 0.47, h * 0.5 + sw); ctx.lineTo(w * 0.47, h * 0.6 + sw); ctx.quadraticCurveTo(w * 0.3, h * 0.7, -10, h * 0.8); ctx.fill();
        ctx.fillStyle = love;
        ctx.beginPath();
        ctx.moveTo(w + 10, h * 0.6); ctx.quadraticCurveTo(w * 0.7, h * 0.55 + sw, w * 0.53, h * 0.5 + sw); ctx.lineTo(w * 0.53, h * 0.6 + sw); ctx.quadraticCurveTo(w * 0.7, h * 0.7, w + 10, h * 0.8); ctx.fill();
        ctx.fillStyle = mix('#b07a58', dark, 0.3);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.55 + sw, m * 0.06, 0, TAU);
        ctx.fill();
      }
    }

    if (ch === 4) {
      const a = ang % 3, pose = Math.floor(bar / 4) % 3;
      if (a === 0) {
        world(h * 0.6, w * 0.6, m * 0.13);
        sand(h * 0.76);
        shooter(ctx, w * 0.3, h * 0.88, m * 0.055, dark, { dir: 1, flash: down * 0.6 });
        ctx.save();
        ctx.translate(w * 0.68, h * 0.86);
        ctx.rotate([0, 0.12, -0.1][pose]);
        walker(ctx, 0, 0, m * 0.05, love);
        ctx.restore();
      } else if (a === 1) {
        // through the viewfinder: the one they love, the sun behind them, a new pose each bar
        world(h * 0.62, w * 0.55, m * 0.2);
        sand(h * 0.78);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.95);
        ctx.rotate([0, 0.12, -0.1][pose]);
        walker(ctx, 0, 0, m * 0.11, love);
        if (pose === 2) heart(m * 0.12, -m * 0.35, m * 0.03, SKY[3]);
        ctx.restore();
        finder(w * 0.16, h * 0.12, w * 0.68, h * 0.7, w * 0.5, h * 0.6);
        shutter(down * 0.8 * (Math.floor(bar / 4) % 2));
      } else {
        // the print, developing on the tailgate
        world(h * 0.4, w * 0.5, m * 0.1);
        band(h * 0.5, h, mix('#3a2420', dark, 0.2), 56);
        print(w * 0.5, h * 0.7, m * 0.13, Math.sin(t * 0.4) * 0.05, 0.4 + 0.6 * E.u);
        walker(ctx, w * 0.5, h * 0.78, m * 0.025, mix(love, PAPER, 1 - E.u));
      }
    }

    if (ch === 5) {
      // the quiet: same tailgate, a gap between them that grows
      const a = ang % 4, gap = smooth(0, 1, u);
      if (a === 0) {
        world(h * 0.62, w * 0.6, m * 0.15);
        sand(h * 0.8);
        suv(ctx, w * 0.55, h * 0.98, m * 0.1, dark, { dir: -1, open: 1, glass: mix(SKY[2], dark, 0.5) });
        walker(ctx, w * 0.3, h * 0.8, m * 0.06, dark);
        walker(ctx, lerp(w * 0.39, w * 0.62, gap), h * 0.8, m * 0.06, love);
      } else if (a === 1) {
        // close on them: looking out to sea, not back
        world(h * 0.66, w * 0.3, m * 0.2);
        sand(h * 0.85);
        ctx.save();
        ctx.translate(w * 0.6, h * 1.1);
        ctx.rotate(Math.sin(t * 0.5) * 0.02);
        walker(ctx, 0, 0, m * 0.15, love);
        ctx.restore();
      } else if (a === 2) {
        // over the ronin's shoulder: their back, and all that sea
        world(h * 0.6, w * 0.6, m * 0.14);
        sand(h * 0.78);
        walker(ctx, w * 0.66, h * 0.86, m * 0.05, love);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(w * 0.12, h * 0.9, m * 0.25, m * 0.32, 0.2, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-m * 0.05, h * 0.62); ctx.lineTo(w * 0.12, h * 0.52); ctx.lineTo(w * 0.12 + m * 0.3, h * 0.62); ctx.fill();
      } else {
        world(h * 0.45, w * 0.5, m * 0.12);
        band(h * 0.58, h, mix('#3a2420', dark, 0.2), 57);
        cups(w * 0.42, h * 0.72, m * 0.04, true);
        // sand blowing over the gate on each beat
        ctx.fillStyle = mix('#e7d2a0', INK, 0.3);
        for (let k = 0; k < 20; k++) ctx.fillRect(((rnd(k, 1) + bar * 0.2) % 1) * w, h * (0.58 + rnd(k, 2) * 0.4), m * 0.006, m * 0.002);
      }
    }

    if (ch === 6) {
      // the shoreline: one figure walks off, a step a beat; the ronin left standing
      const a = ang % 4, go = smooth(0, 1, u);
      if (a === 0) {
        world(h * 0.6, w * 0.5, m * 0.13);
        sand(h * 0.72);
        walker(ctx, w * 0.3, h * 0.88, m * 0.055, dark);
        strider(lerp(w * 0.55, w * 0.92, go), lerp(h * 0.8, h * 0.74, go), m * lerp(0.04, 0.015, go), love);
        prints(w * 0.55, h * 0.81, w * 0.92, h * 0.745, 18, go);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h * 0.6 + 1);
        ctx.clip();
        heart(w * 0.5, h * 0.6 + go * m * 0.05, m * 0.018, SKY[3]);
        ctx.restore();
      } else if (a === 1) {
        // following them close, their back, step by step
        world(h * 0.55, w * 0.7, m * 0.12);
        sand(h * 0.7);
        strider(w * 0.5, h * 1.02, m * 0.14, love);
      } else if (a === 2) {
        // the ronin, close, the sun behind; a hat tilting down on the bar
        world(h * 0.7, w * 0.7, m * 0.22);
        sand(h * 0.88);
        ctx.save();
        ctx.translate(w * 0.38, h * 1.15);
        ctx.rotate(-0.04 - down * 0.04);
        walker(ctx, 0, 0, m * 0.17, dark);
        ctx.restore();
      } else {
        // footprints: two lines, then one, the wash filling them in
        world(h * 0.2, w * 0.5, m * 0.05);
        sand(h * 0.24);
        prints(w * 0.1, h * 0.95, w * 0.9, h * 0.35, 22, 1, mix('#8b6a3a', INK, 0.4));
        prints(w * 0.16, h * 0.95, w * 0.5, h * 0.62, 12, 1 - go, LOVE);
        ctx.fillStyle = mix('#f6f0e0', SEA[0], 0.3, 0.5);
        const wash = (1 - Math.abs(((bar / 4) % 1) * 2 - 1));
        ctx.fillRect(0, h * 0.24, w * (0.3 + wash * 0.4), h * 0.76);
      }
    }

    if (ch === 7) {
      // running after the light: faster cutting in the back half of the chapter
      const RE = u > 0.5 ? every(f, 4) : E, a = (RE.i + 1) % 4;
      if (a === 0) {
        world(h * 0.6, w * 0.7, m * 0.13);
        sand(h * 0.72);
        strider(w * 0.4, h * 0.88, m * 0.05, dark, 1);
        walker(ctx, w * 0.9, h * 0.74, m * 0.012, love);
      } else if (a === 1) {
        // own feet running on the wet sand, the camera jolting on every step
        ctx.save();
        ctx.translate(0, -bob * m * 0.02);
        world(h * 0.25, w * 0.5, m * 0.06);
        sand(h * 0.3);
        ctx.fillStyle = mix('#aac9d2', '#c4a563', 0.6, 0.6);
        ctx.fillRect(0, h * 0.3, w * 0.35, h * 0.7);
        const st = Math.sin(bar * Math.PI);
        for (const sd of [-1, 1]) {
          const fwd = sd * st;
          ctx.strokeStyle = INK;
          ctx.lineWidth = m * 0.075;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + sd * m * 0.1, h * (0.72 - fwd * 0.18));
          ctx.lineTo(w * 0.5 + sd * m * 0.05, 0);
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + sd * m * 0.1, h * (0.78 - fwd * 0.18), m * 0.06, m * (0.12 - fwd * 0.03), sd * 0.1, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = INK; // the cloak's hem flapping into view
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(w, -10); ctx.lineTo(w, h * 0.08 + bob * h * 0.05); ctx.lineTo(0, h * 0.12 + (1 - bob) * h * 0.05); ctx.fill();
        ctx.restore();
      } else if (a === 2) {
        // the sun dropping, close and huge, every beat a notch lower
        const hor = h * 0.65;
        world(hor, w * 0.5, m * 0.34);
        sand(h * 0.95);
        walker(ctx, w * 0.75, h * 0.66, m * 0.015, love);
      } else {
        // wide: a tiny runner, the other already far off, the gap not closing
        world(h * 0.5, w * 0.82, m * 0.08);
        sand(h * 0.62);
        strider(w * 0.2 + u * w * 0.1, h * 0.7, m * 0.02, dark, 1);
        walker(ctx, w * 0.82, h * 0.64, m * 0.01, love);
        prints(w * 0.05, h * 0.71, w * 0.2 + u * w * 0.1, h * 0.705, 14, 1);
      }
    }

    if (ch === 8) {
      // CLIMAX: alone at the water's edge, the sun touching the sea; cuts every four beats
      const a = ang % 4;
      if (a === 0) {
        world(h * 0.7, w * 0.5, m * 0.32);
        sand(h * 0.86);
        dancer(ctx, w * 0.5, h * 0.97, m * 0.11, dark, bar);
      } else if (a === 1) {
        // own feet dancing in the shallows, splashes on every beat
        world(h * 0.22, w * 0.5, m * 0.07);
        band(h * 0.26, h, mix(SEA[1], '#c4a563', 0.5), 60);
        const st = Math.sin(bar * Math.PI);
        for (const sd of [-1, 1]) {
          const x = w * 0.5 + sd * m * 0.11 + st * m * 0.06, y = h * 0.72 - (sd * st > 0 ? beat * m * 0.05 : 0);
          ctx.strokeStyle = INK;
          ctx.lineWidth = m * 0.075;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x, y - m * 0.06);
          ctx.lineTo(w * 0.5 + sd * m * 0.05, -10);
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(x, y, m * 0.06, m * 0.12, sd * 0.15 + st * 0.2, 0, TAU);
          ctx.fill();
          ctx.fillStyle = `rgb(255 244 230 / ${beat})`;
          for (let k = 0; k < 6; k++) {
            const aa = -Math.PI * (0.15 + 0.7 * rnd(k + f.n * 6, 3));
            ctx.fillRect(x + Math.cos(aa) * m * 0.12 * (1.2 - beat), y + m * 0.1 + Math.sin(aa) * m * 0.12 * (1.2 - beat), m * 0.01, m * 0.01);
          }
        }
      } else if (a === 2) {
        // low reverse: the dancer from the sea, the SUV left on the dune
        world(h * 0.55, w * 0.3, m * 0.14);
        sand(h * 0.62);
        suv(ctx, w * 0.82, h * 0.64, m * 0.02, dark, { dir: -1, open: 1 });
        dancer(ctx, w * 0.5, h * 0.9, m * 0.08, dark, bar);
        band(h * 0.9, h, mix(SEA[1], INK, 0.3), 61);
      } else {
        // close on the hat spinning, the stripes of the sun behind
        world(h * 0.92, w * 0.5, m * 0.42);
        const spin = Math.cos(bar * Math.PI * 0.5);
        ctx.save();
        ctx.translate(w * 0.5, h * 1.4 - bob * m * 0.03);
        ctx.scale(Math.abs(spin) < 0.25 ? 0.25 * Math.sign(spin || 1) : spin, 1);
        walker(ctx, 0, 0, m * 0.3, dark);
        ctx.restore();
      }
      // a soft warm bloom on each bar's downbeat
      ctx.fillStyle = `rgb(255 225 160 / ${0.28 * down * E0})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (ch === 9) {
      // the last sliver: the ronin raises the camera; the shutter falls on the bar
      const a = ang % 3;
      if (a === 0) {
        world(h * 0.6, w * 0.55, m * 0.15);
        sand(h * 0.78);
        palm(w * 0.9, h * 0.8, m * 0.5, dark);
        suv(ctx, w * 0.75, h * 0.8, m * 0.03, dark, { dir: -1, glass: SKY[3], open: 1 });
        shooter(ctx, w * 0.32, h * 0.9, m * 0.06, dark, { dir: 1 });
      } else if (a === 1) {
        const cy = world(h * 0.6, w * 0.5, m * 0.15);
        sand(h * 0.78);
        finder(w * 0.16, h * 0.14, w * 0.68, h * 0.68, w * 0.5, Math.min(cy, h * 0.58));
        shutter(down * 0.85 * ((f.n >> 2) % 2));
      } else {
        // the kept frame, held up against the real thing
        world(h * 0.62, w * 0.5, m * 0.15);
        sand(h * 0.8);
        print(w * 0.5, h * 0.45, m * 0.16, Math.sin(t * 0.5) * 0.04);
        ctx.fillStyle = mix('#b07a58', dark, 0.5);
        ctx.beginPath();
        ctx.ellipse(w * 0.36, h * 0.62, m * 0.05, m * 0.07, 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.3, h * 0.66, m * 0.12, h);
      }
    }

    if (ch === 10) {
      // home through the blue hour: the print on the dash, the headlights on
      const a = ang % 3;
      if (a === 0) {
        world(h * 0.5, w * 0.4, m * 0.08);
        band(h * 0.5, h, mix('#2a2030', dark, 0.4), 62);
        ctx.fillStyle = mix('#fff1b8', dark, 0.5);
        for (let n = 0; n < 6; n++) {
          const q = (n / 6 + bar / 4) % 1, z = q * q;
          ctx.fillRect(w * 0.5 - m * 0.003 - z * m * 0.01, h * 0.5 + z * h * 0.25, m * 0.006 + z * m * 0.02, z * h * 0.03);
        }
        cab('#7dd0ff', () => print(w * 0.7, h * 0.69, m * 0.05, -0.1 + Math.sin(bar * Math.PI) * 0.02));
      } else if (a === 1) {
        world(h * 0.62, w * 0.7, m * 0.1);
        band(h * 0.8, h, dark, 63);
        for (let n = 0; n < 8; n++) {
          const gap = w * 0.38, x = ((n * gap - t * m * 0.25) % (gap * 8) + gap * 8) % (gap * 8) - gap;
          palm(x, h * 0.8, m * (0.32 + 0.1 * rnd(n, 2)), dark);
        }
        suv(ctx, w * 0.5, h * 0.8 - bob * m * 0.003, m * 0.03, dark, { lights: 1, spin: t * 8, lamp: '#fff1b8', glass: '#3d4f68' });
      } else {
        // wide: the coast road, one pair of tail lights going small
        world(h * 0.55, w * 0.5, m * 0.08);
        band(h * 0.66, h, dark, 64);
        const go = E.u;
        ctx.fillStyle = '#e0352b';
        for (const sd of [-1, 1]) ctx.fillRect(w * 0.5 + sd * m * lerp(0.03, 0.006, go), lerp(h * 0.85, h * 0.68, go), m * 0.008, m * 0.006);
      }
    }

    // phrase changes: a squeegee pass of fresh ink wipes across the print
    const pb = pu * 16;
    if (pb < 0.9 && f.ph > 0) {
      const x = lerp(-w * 0.45, w * 1.05, pb / 0.9);
      ctx.fillStyle = mix(SKY[(f.ph * 2) % 5], PAPER, 0.15, 0.85);
      ctx.fillRect(x, 0, w * 0.4, h);
      ctx.fillStyle = mix(SKY[(f.ph * 2 + 2) % 5], PAPER, 0.1, 0.6);
      ctx.fillRect(x - w * 0.05, 0, w * 0.04, h);
    }
  },
};
