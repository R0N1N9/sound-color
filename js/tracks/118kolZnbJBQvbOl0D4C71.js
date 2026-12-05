// Daydream In Blue — drifting, wistful, half-asleep in the afternoon.
// STYLE: cyanotype blueprint. Prussian blue paper, white lines drawn as if
// exposed by the sun, construction marks and dimension arrows, slightly soft.
// STORY (over the whole song): the ronin lies back on the hood of the SUV and
// lets their mind drift. A cloud becomes a compass line, the line a plan: a
// house drawn wall by wall, then someone in it. Doubt arrives as an eraser
// sweeping lines away; the ronin sits up and draws faster instead: a road, the
// SUV driving it, the two figures dancing in the plan, until the whole sky is
// measured and the ronin photographs it (the climax). Then the sun moves, the
// print fades back to blue, and it was enough.
// Each chapter cuts between framings on the music (every 8 beats, every 4 at
// the climax): wide on the hood, close on the hat, first-person up at the sky
// over the brim and folded hands, first-person hands on a drafted wheel, and
// inserts (the compass, the eraser, the plan from above).
import { rnd, clamp, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.73, 0.86, 0.94];
const CAD = [8, 8, 8, 8, 8, 8, 8, 4, 4, 8, 8];
const SHOTS = [
  ['title'],
  ['hood', 'hat', 'sky', 'hood'],
  ['compass', 'sky', 'hood', 'compass'],
  ['house', 'plan', 'hood', 'house'],
  ['two', 'hat', 'sky', 'two'],
  ['erase', 'hat', 'plan', 'erase'],
  ['drive', 'wheel', 'route', 'drive'],
  ['dance', 'two', 'hat', 'dance'],
  ['all', 'shoot', 'sky', 'dance', 'drive', 'all', 'shoot', 'wheel'],
  ['hood', 'sky', 'hat', 'hood'],
  ['hood'],
];
const PAPER = '#173e74', DEEP = '#0d2a55', LINE = '#e9f1ff';

export default {
  kind: '2d',
  look: { fg: '#eef4ff', accent: '#ffffff', scrim: '#0b2347' },
  style: { fps: 10, overlay: 'grain', grade: 'contrast(1.05)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Nowhere to be. Let the afternoon do the thinking.' },
    { at: 0.14, until: 0.235, text: 'A cloud becomes a line. The line becomes a plan.' },
    { at: 0.24, until: 0.335, text: 'Walls, a roof, a door. Plans you will never build.' },
    { at: 0.34, until: 0.435, text: 'Someone in the plans, too. Just a few lines.' },
    { at: 0.44, until: 0.535, text: 'Then the doubt, rubbing the edges out.' },
    { at: 0.54, until: 0.635, text: 'So draw faster. Draw the road there.' },
    { at: 0.64, until: 0.725, text: 'Two sets of lines, keeping time.' },
    { at: 0.73, until: 0.855, text: 'The whole sky, measured and drifting.' },
    { at: 0.86, until: 0.935, text: 'The sun moves. The drawing fades.' },
    { at: 0.94, until: 0.995, text: 'That was enough.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), { i: ch } = cut(p, MARKS);
    const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad;
    const list = SHOTS[ch], shot = list[(run.i + ch) % list.length];
    const chStart = (MARKS[ch] * f.len * f.bpm) / 60, sinceCh = bar - chStart;
    const I = 0.35 + 0.45 * smooth(0.05, 0.7, p) + 0.2 * smooth(0.7, 0.75, p) - 0.45 * smooth(0.85, 0.95, p);
    const k = Math.floor(t * 10);
    const wob = (n) => (rnd(n, k) - 0.5) * m * 0.0025;
    // how many beats of drawing have exposed so far in this framing (lines land on the beat)
    const drawn = Math.floor(since) + smooth(0, 0.35, since % 1);

    // the paper: deep blue, uneven where the chemistry pooled; a soft exposure pulse on each bar
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    for (let n = 0; n < 9; n++) {
      const x = (rnd(n, 1) + Math.sin(t * 0.05 + n) * 0.05) * w, y = rnd(n, 2) * h;
      const g = ctx.createRadialGradient(x, y, 0, x, y, m * (0.2 + rnd(n, 3) * 0.4));
      g.addColorStop(0, rnd(n, 4) > 0.5 ? 'rgb(255 255 255 / 0.05)' : 'rgb(0 10 40 / 0.18)');
      g.addColorStop(1, 'rgb(0 0 0 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // inserts are printed the other way round: pale paper, blue lines, like a proof
    const neg = ['compass', 'plan', 'route', 'erase'].includes(shot);
    if (neg) {
      ctx.fillStyle = 'rgb(214 225 241 / 0.93)';
      ctx.fillRect(0, 0, w, h);
    }
    if (ch === 5) {
      ctx.fillStyle = `rgb(5 15 40 / ${0.25 * smooth(0, 8, sinceCh)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // the camera: creeping in through each framing, a nudge on the downbeat
    ctx.save();
    const zoom = 1.03 + 0.06 * run.u + 0.025 * down * I + 0.006 * beat * I;
    ctx.translate(w / 2 + (run.u - 0.5) * m * 0.06 * (run.i % 2 ? 1 : -1) + Math.sin(t * 0.3) * m * 0.006, h / 2 + Math.cos(t * 0.23) * m * 0.006);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // faint drafting grid, drifting
    ctx.strokeStyle = neg ? 'rgb(13 42 85 / 0.08)' : 'rgb(233 241 255 / 0.07)';
    ctx.lineWidth = 1;
    const gs = m * 0.05, go = (t * m * 0.004) % gs;
    for (let x = -gs + go; x < w + gs; x += gs) { ctx.beginPath(); ctx.moveTo(x, -h * 0.1); ctx.lineTo(x, h * 1.1); ctx.stroke(); }
    for (let y = -gs; y < h + gs; y += gs) { ctx.beginPath(); ctx.moveTo(-w * 0.1, y); ctx.lineTo(w * 1.1, y); ctx.stroke(); }

    // how strongly the white lines have exposed
    const expose = ch === 0 ? smooth(0, 16, bar) : ch === 9 ? 1 - smooth(0.86, 0.94, p) * 0.55 : ch === 10 ? 0.45 + 0.1 * Math.sin(t * 0.5) : 1;
    const ink = (a = 1) => (neg ? `rgb(13 42 85 / ${clamp(a * expose)})` : `rgb(233 241 255 / ${clamp(a * expose)})`);
    const line = (pts, lw = 1.6, a = 0.9, n = 0) => {
      ctx.strokeStyle = ink(a);
      ctx.lineWidth = lw;
      ctx.beginPath();
      pts.forEach(([x, y], j) => ctx[j ? 'lineTo' : 'moveTo'](x + wob(n + j), y + wob(n + j + 50)));
      ctx.stroke();
    };
    const seg = (a, b, q) => [[a[0], a[1]], [lerp(a[0], b[0], clamp(q)), lerp(a[1], b[1], clamp(q))]];
    // a dimension arrow between two points, with a tick label that counts on the beat
    const dim = (x0, y0, x1, y1, n) => {
      line([[x0, y0], [x1, y1]], 1, 0.55, n);
      const a = Math.atan2(y1 - y0, x1 - x0), s = m * 0.012;
      for (const [x, y, d] of [[x0, y0, 1], [x1, y1, -1]]) {
        line([[x + Math.cos(a + 0.4) * s * d, y + Math.sin(a + 0.4) * s * d], [x, y], [x + Math.cos(a - 0.4) * s * d, y + Math.sin(a - 0.4) * s * d]], 1, 0.55, n + 9);
      }
      ctx.fillStyle = ink(0.5 + 0.3 * beat);
      ctx.font = `${m * 0.016}px "Shippori Mincho", Georgia, serif`;
      ctx.fillText(`${(rnd(n, Math.floor(bar / 2)) * 9 + 1).toFixed(1)}`, (x0 + x1) / 2 + m * 0.01, (y0 + y1) / 2 - m * 0.01);
    };
    // a cloud drafted with a compass: overlapping arcs and a centre cross
    const cloud = (cx, cy, r, n) => {
      ctx.strokeStyle = ink(0.75);
      ctx.lineWidth = 1.4;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(cx + (j - 1.5) * r * 0.7 + wob(n + j), cy - Math.sin((j / 3) * Math.PI) * r * 0.35, r * (0.55 + 0.2 * Math.sin(j * 2)), Math.PI, TAU);
        ctx.stroke();
      }
      line([[cx - r * 1.6, cy], [cx + r * 1.6, cy]], 1.2, 0.6, n + 20);
      line([[cx - r * 0.12, cy - r * 0.12], [cx + r * 0.12, cy + r * 0.12]], 1, 0.45, n + 30);
      line([[cx + r * 0.12, cy - r * 0.12], [cx - r * 0.12, cy + r * 0.12]], 1, 0.45, n + 31);
    };
    const drift = (n, spd = 1) => ((rnd(n, 1) * w * 1.4 + t * m * 0.03 * spd * (0.5 + rnd(n, 2))) % (w * 1.4)) - w * 0.2;
    const sky = (count, base) => { for (let n = 0; n < count; n++) cloud(drift(base + n), h * (0.12 + rnd(base + n, 3) * 0.35), m * (0.04 + rnd(base + n, 4) * 0.05), base + n * 10); };
    const fig = (x, y, s, a = 1) => { ctx.save(); ctx.globalAlpha = a * expose; walker(ctx, x, y, s, neg ? DEEP : LINE); ctx.restore(); };
    const ground = h * 0.78;

    if (shot === 'title') {
      // the sheet: border, title block, the first ruled lines arriving one per beat
      ctx.strokeStyle = ink(0.6);
      ctx.lineWidth = 2;
      ctx.strokeRect(m * 0.05, m * 0.05, w - m * 0.1, h - m * 0.1);
      line(seg([w * 0.1, ground], [w * 0.9, ground], bar / 12), 2, 0.9, 1);
      cloud(w * 0.7, h * 0.3, m * 0.08 * smooth(4, 14, bar), 40);
      for (let n = 0; n < Math.min(6, Math.floor(bar / 2)); n++) line([[w * 0.1, h * (0.2 + n * 0.08)], [w * (0.3 + rnd(n, 3) * 0.2), h * (0.2 + n * 0.08)]], 1, 0.35, 200 + n);
      ctx.strokeRect(w - m * 0.32, h - m * 0.16, m * 0.27, m * 0.11);
      ctx.fillStyle = ink(0.6);
      ctx.font = `${m * 0.018}px "Shippori Mincho", Georgia, serif`;
      ctx.fillText('SHEET 01 — AFTERNOON', w - m * 0.3, h - m * 0.1);
    }

    if (shot === 'hood') {
      // on the hood: SUV side-on, the ronin reclined on it, gazing up; sitting up while the doubt lasts
      const s = ch >= 9 ? m * 0.05 : m * 0.065, cx = w * (ch >= 9 ? 0.48 : 0.4);
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 2);
      sky(ch === 1 ? 3 : 5, 60);
      ctx.save();
      ctx.globalAlpha = Math.max(0.6, expose);
      suv(ctx, cx, ground, s, DEEP, { glass: '#25508f' });
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      suv(ctx, cx + 1, ground - 1, s, 'rgb(233 241 255 / 0.12)');
      ctx.restore();
      const hx = cx + s * 2.6, hy = ground - s * 2.35 - Math.abs(Math.sin(bar * Math.PI)) * s * 0.04;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-1.35 + Math.sin(bar * Math.PI) * 0.03);
      walker(ctx, 0, 0, s * 0.42, LINE);
      ctx.restore();
      dim(cx - s * 4.5, ground + m * 0.04, cx + s * 4.5, ground + m * 0.04, 3);
      // thought rings drifting up from the hat, a new one on every beat
      for (let j = 0; j < 5; j++) {
        const q = (bar % 1) + j;
        ctx.strokeStyle = ink(0.55 - q * 0.1);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(hx + q * m * 0.03 + Math.sin(t + j) * m * 0.01, hy - m * 0.06 * (q + 0.6), m * (0.006 + q * 0.004), 0, TAU);
        ctx.stroke();
      }
      if (ch === 10) {
        ctx.strokeStyle = ink(0.6);
        ctx.strokeRect(w - m * 0.32, h - m * 0.16, m * 0.27, m * 0.11);
        ctx.fillStyle = ink(0.6);
        ctx.font = `${m * 0.018}px "Shippori Mincho", Georgia, serif`;
        ctx.fillText('SHEET 02 — ENOUGH', w - m * 0.3, h - m * 0.1);
      }
    }

    if (shot === 'hat') {
      // close: the hat tipped over the face, rising on each breath, a pencil turning in the fingers
      const s = m * 0.24, x = w * 0.5, y = h * 0.62;
      line([[-w * 0.1, y + s * 0.4], [w * 1.1, y + s * 0.35]], 2, 0.6, 30);
      sky(3, 120);
      const breath = Math.abs(Math.sin(bar * Math.PI * 0.5)) * s * 0.05;
      ctx.strokeStyle = ink(0.9);
      ctx.lineWidth = 2;
      ctx.beginPath(); // the hat brim, edge-on
      ctx.ellipse(x, y - breath, s * 1.3, s * 0.22, -0.08, 0, TAU);
      ctx.stroke();
      line([[x - s * 0.9, y - breath], [x, y - s * 0.7 - breath], [x + s * 0.9, y - breath]], 2, 0.9, 31);
      dim(x - s * 1.3, y + s * 0.55, x + s * 1.3, y + s * 0.55, 32);
      if (ch === 5) {
        // the doubt: the ronin sits up, the hat tilts back, dashed
        ctx.save();
        ctx.setLineDash([m * 0.012, m * 0.01]);
        line([[x - s * 0.5, y + s * 0.1], [x - s * 0.2, y - s * 0.4], [x + s * 0.3, y - s * 0.5]], 1.4, 0.6, 35);
        ctx.restore();
      }
      // the pencil, flipping end over end on each bar
      const a = (bar / 4) * Math.PI + Math.sin(bar * Math.PI) * 0.2;
      const px = x + s * 1.6, py = y - s * 0.2;
      line([[px - Math.cos(a) * s * 0.5, py - Math.sin(a) * s * 0.5], [px + Math.cos(a) * s * 0.5, py + Math.sin(a) * s * 0.5]], 3, 0.9, 33);
      line([[px - Math.cos(a) * s * 0.5, py - Math.sin(a) * s * 0.5], [px - Math.cos(a) * s * 0.65 + Math.sin(a) * s * 0.04, py - Math.sin(a) * s * 0.65]], 1.4, 0.9, 34);
    }

    if (shot === 'sky') {
      // first person: lying on the hood, the brim across the top, folded hands at the bottom; clouds drift
      sky(ch === 8 ? 12 : 8, 80);
      if (ch >= 3 && ch <= 8) {
        // the plans, ghosted into the sky
        ctx.save();
        ctx.globalAlpha = 0.45;
        const hx = drift(500, 0.5), hy = h * 0.5;
        line([[hx - m * 0.1, hy], [hx - m * 0.1, hy - m * 0.1], [hx, hy - m * 0.17], [hx + m * 0.1, hy - m * 0.1], [hx + m * 0.1, hy]], 1.4, 0.8, 90);
        ctx.restore();
      }
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.moveTo(-10, h + 10);
      ctx.lineTo(-10, h * 0.8);
      ctx.quadraticCurveTo(w * 0.5, h * 0.72, w + 10, h * 0.8);
      ctx.lineTo(w + 10, h + 10);
      ctx.fill();
      line([[-10, h * 0.8], [w * 0.5, h * 0.76], [w + 10, h * 0.8]], 2, 0.8, 14);
      const breathe = Math.abs(Math.sin(bar * Math.PI * 0.5)) * m * 0.01;
      for (const d of [-1, 1]) {
        ctx.strokeStyle = ink(0.9);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * m * 0.07, h * 0.8 - breathe, m * 0.1, m * 0.045, d * 0.25, Math.PI, TAU);
        ctx.stroke();
        for (let n = 0; n < 4; n++) {
          const tap = Math.floor(bar) % 4 === n && d > 0 ? m * 0.012 * beat : 0;
          line([[w * 0.5 + d * m * (0.01 + n * 0.03), h * 0.76 - breathe - tap], [w * 0.5 + d * m * (0.02 + n * 0.03), h * 0.8 - breathe]], 1.6, 0.8, 16 + n);
        }
      }
      ctx.fillStyle = 'rgb(10 30 70 / 0.85)';
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(w + 10, -10);
      ctx.lineTo(w + 10, h * 0.1);
      ctx.quadraticCurveTo(w * 0.5, h * 0.24, -10, h * 0.1);
      ctx.fill();
      line([[-10, h * 0.1], [w * 0.5, h * 0.17], [w + 10, h * 0.1]], 2, 0.7, 18);
    }

    if (shot === 'compass') {
      // insert: the compass draws the cloud, one arc per beat
      const cx = w * 0.45, cy = h * 0.58, r = m * 0.28;
      const a = -Math.PI + Math.min(4, drawn) * 0.35 * Math.PI + (since % 1) * 0.05;
      for (let j = 0; j < Math.min(4, Math.floor(since) + 1); j++) {
        ctx.strokeStyle = ink(0.8);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx + (j - 1.5) * r * 0.5, cy - Math.sin((j / 3) * Math.PI) * r * 0.25, r * 0.45, Math.PI, j === Math.floor(since) ? Math.PI + smooth(0, 0.5, since % 1) * Math.PI : TAU);
        ctx.stroke();
      }
      // the compass legs, pivot at the top
      const jx = cx + (Math.min(3, Math.floor(since)) - 1.5) * r * 0.5, jy = cy - r * 0.2;
      const tip = [jx + Math.cos(a) * r * 0.45, jy + Math.sin(a) * r * 0.45], top = [(jx + tip[0]) / 2, jy - r * 0.7];
      line([top, [jx, jy]], 3, 0.95, 40);
      line([top, tip], 3, 0.95, 41);
      ctx.strokeStyle = ink(0.95);
      ctx.beginPath();
      ctx.arc(top[0], top[1], m * 0.015, 0, TAU);
      ctx.stroke();
      dim(w * 0.1, h * 0.88, w * 0.8, h * 0.88, 42);
      line([[w * 0.1, h * 0.2], [w * 0.1 + drawn * w * 0.04, h * 0.2]], 1, 0.4, 43);
    }

    if (shot === 'house' || shot === 'all') {
      // the house elevation: a wall, a wall, the roof, windows, a door, one stroke per beat
      const all = shot === 'all', q = ch === 3 && !all ? drawn / 6 : 1.2;
      const x0 = w * 0.3, x1 = w * 0.7, y0 = ground, y1 = h * 0.42;
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 4);
      line(seg([x0, y0], [x0, y1], q * 3), 2, 0.95, 5);
      line(seg([x1, y0], [x1, y1], q * 3 - 0.5), 2, 0.95, 6);
      line(seg([x0, y1], [(x0 + x1) / 2, h * 0.24], q * 3 - 1), 2, 0.95, 7);
      line(seg([x1, y1], [(x0 + x1) / 2, h * 0.24], q * 3 - 1.3), 2, 0.95, 8);
      if (q > 0.6) {
        ctx.save();
        ctx.globalAlpha = smooth(0.6, 1, q);
        for (const wx of [0.36, 0.56]) {
          ctx.strokeStyle = ink(0.85);
          ctx.lineWidth = 1.6;
          ctx.strokeRect(w * wx, h * 0.5, w * 0.08, h * 0.1);
          line([[w * (wx + 0.04), h * 0.5], [w * (wx + 0.04), h * 0.6]], 1, 0.6, 9);
          // a lamp comes on in each window on alternate beats
          if (Math.floor(bar) % 2 === (wx > 0.5 ? 1 : 0)) { ctx.fillStyle = ink(0.12 + 0.15 * beat); ctx.fillRect(w * wx, h * 0.5, w * 0.08, h * 0.1); }
        }
        ctx.strokeRect(w * 0.475, h * 0.64, w * 0.05, ground - h * 0.64);
        ctx.restore();
      }
      dim(x0, ground + m * 0.04, x1, ground + m * 0.04, 10);
      dim(x1 + m * 0.04, y0, x1 + m * 0.04, y1, 11);
      if (all) {
        // the climax sheet: every drawing at once, clouds racing, the two figures, the SUV parked
        sky(10, 140);
        suv(ctx, w * 0.14, ground, m * 0.022, LINE, { spin: bar * Math.PI });
        dancer(ctx, w * 0.8, ground, m * 0.035, LINE, bar);
        dancer(ctx, w * 0.88, ground, m * 0.033, LINE, bar + 0.5);
        const a = bar * Math.PI * 0.5, cx = w * 0.5, cy = h * 0.45, r = m * 0.42;
        line([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1, 0.4, 15);
        ctx.strokeStyle = ink(0.3);
        ctx.beginPath();
        ctx.arc(cx, cy, r, a - 1.2, a);
        ctx.stroke();
      } else {
        // the dreamer, small, at the edge of their own plan, pencil tapping in time
        fig(w * 0.84, ground, m * 0.03);
        line([[w * 0.86, ground - m * 0.05], [w * 0.88, ground - m * 0.08 + beat * m * 0.01]], 1.4, 0.9, 12);
        sky(2, 160);
      }
    }

    if (shot === 'plan') {
      // from above: the floor plan, a room per bar; while the doubt lasts, rooms rubbed out
      const rooms = [[0.25, 0.2, 0.2, 0.25], [0.45, 0.2, 0.3, 0.25], [0.25, 0.45, 0.3, 0.35], [0.55, 0.45, 0.2, 0.35]];
      const nShow = ch === 5 ? 4 - Math.min(3, Math.floor(since / 2)) : Math.min(4, 1 + Math.floor(since / 2));
      rooms.forEach(([x, y, rw, rh], n) => {
        if (n >= nShow) return;
        ctx.strokeStyle = ink(0.85);
        ctx.lineWidth = 2;
        ctx.strokeRect(w * x, h * y, w * rw, h * rh);
        ctx.beginPath();
        ctx.arc(w * (x + rw * 0.5), h * (y + rh), m * 0.05, Math.PI, Math.PI * 1.5);
        ctx.stroke();
      });
      dim(w * 0.25, h * 0.14, w * 0.75, h * 0.14, 20);
      dim(w * 0.2, h * 0.2, w * 0.2, h * 0.8, 21);
      // the two tiny figures from above (hat circles), walking room to room on the beat
      for (let n = 0; n < (ch >= 4 ? 2 : 1); n++) {
        const step = Math.floor(bar + n * 2) % 8, a = (step / 8) * TAU;
        const x = w * (0.5 + Math.cos(a) * 0.14), y = h * (0.5 + Math.sin(a) * 0.18);
        ctx.strokeStyle = ink(0.9);
        ctx.beginPath();
        ctx.arc(x, y, m * 0.025, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, m * 0.006, 0, TAU);
        ctx.stroke();
      }
    }

    if (shot === 'two') {
      // a second figure drafted in: dashed construction first, then solid, one stage per beat
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 12);
      sky(3, 170);
      fig(w * 0.4, ground - Math.abs(Math.sin(bar * Math.PI)) * m * 0.006, m * 0.07);
      const solid = ch === 4 ? smooth(1, 6, since) : 1;
      ctx.save();
      ctx.setLineDash([m * 0.012, m * 0.01]);
      ctx.strokeStyle = ink(0.7 * (1 - solid));
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(w * 0.6, ground - m * 0.13, m * 0.05, 0, TAU);
      ctx.stroke();
      ctx.strokeRect(w * 0.575, ground - m * 0.09, m * 0.05, m * 0.09);
      ctx.restore();
      fig(w * 0.6, ground - Math.abs(Math.sin(bar * Math.PI + 1)) * m * 0.006, m * 0.065, solid);
      dim(w * 0.4, ground + m * 0.05, w * 0.6, ground + m * 0.05, 13);
      // a drafted arc linking them, drawn a little further on each beat
      ctx.strokeStyle = ink(0.4 + 0.4 * beat);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(w * 0.5, ground - m * 0.2, w * 0.1, Math.PI * 1.1, Math.PI * (1.1 + 0.8 * clamp(drawn / 4)));
      ctx.stroke();
    }

    if (shot === 'erase') {
      // the eraser sweeps across the plan, taking lines with it, a stroke per beat
      const x0 = w * 0.3, x1 = w * 0.7, y1 = h * 0.42;
      const ex = lerp(w * 1.05, -w * 0.05, clamp(since / cad));
      ctx.save();
      ctx.beginPath();
      ctx.rect(ex, -h, w * 2, h * 3);
      ctx.clip();
      line([[x0, ground], [x0, y1], [(x0 + x1) / 2, h * 0.24], [x1, y1], [x1, ground]], 2, 0.9, 50);
      fig(w * 0.55, ground, m * 0.06, 0.8);
      fig(w * 0.42, ground, m * 0.065);
      ctx.restore();
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 51);
      // smudge left behind
      ctx.fillStyle = 'rgb(200 220 255 / 0.06)';
      ctx.fillRect(ex, h * 0.2, w - ex, h * 0.55);
      // the eraser, scrubbing back and forth on each beat
      const scrub = Math.sin(bar * Math.PI * 2) * m * 0.02;
      ctx.save();
      ctx.translate(ex + scrub, h * 0.5);
      ctx.rotate(-0.4);
      ctx.fillStyle = DEEP;
      ctx.fillRect(-m * 0.06, -m * 0.14, m * 0.12, m * 0.28);
      ctx.strokeStyle = ink(0.9);
      ctx.lineWidth = 2;
      ctx.strokeRect(-m * 0.06, -m * 0.14, m * 0.12, m * 0.28);
      line([[-m * 0.06, -m * 0.04], [m * 0.06, -m * 0.04]], 1.4, 0.8, 52);
      ctx.restore();
      for (let n = 0; n < 6; n++) {
        const q = (bar % 1) + n * 0.3;
        ctx.fillStyle = ink(0.6 - q * 0.3);
        ctx.fillRect(ex + q * m * 0.1 * (rnd(n, 1) + 0.5), h * 0.5 + q * m * 0.15 * (rnd(n, 2) + 0.4), 3, 3);
      }
    }

    if (shot === 'drive') {
      // the SUV, redrawn as a plan, driving the drafted road; wheels turn with the beat
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 60);
      for (let n = 0; n < 9; n++) {
        const L = w * 1.2, x = ((((n / 9) * L - bar * m * 0.08) % L) + L) % L - w * 0.1;
        line([[x, ground + m * 0.05], [x + m * 0.05, ground + m * 0.05]], 2, 0.6, 61 + n);
      }
      sky(4, 190);
      const bump = Math.abs(Math.sin(bar * Math.PI)) * m * 0.006;
      const cx = w * 0.45;
      ctx.save();
      ctx.globalAlpha = expose;
      suv(ctx, cx, ground - bump, m * 0.05, DEEP, { glass: '#25508f', spin: bar * Math.PI, lights: 0.6 + 0.4 * beat, lamp: '#e9f1ff' });
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      suv(ctx, cx + 1, ground - 1 - bump, m * 0.05, 'rgb(233 241 255 / 0.15)', { glass: 'rgb(233 241 255 / 0.2)', spin: bar * Math.PI });
      ctx.restore();
      dim(cx - m * 0.22, ground - m * 0.26, cx + m * 0.22, ground - m * 0.26, 62);
      // speed lines behind, on the beat
      for (let n = 0; n < 4; n++) line([[cx - m * (0.28 + n * 0.05 + 0.04 * beat), ground - m * (0.04 + n * 0.04)], [cx - m * (0.36 + n * 0.07 + 0.1 * beat), ground - m * (0.04 + n * 0.04)]], 1.2, 0.5, 63 + n);
      // the house far off, on the horizon
      line([[w * 0.88, ground], [w * 0.88, ground - m * 0.05], [w * 0.91, ground - m * 0.08], [w * 0.94, ground - m * 0.05], [w * 0.94, ground]], 1.4, 0.8, 68);
    }

    if (shot === 'wheel') {
      // first person: hands on a drafted steering wheel, the road's centre lines rushing in on the beat
      line([[w * 0.5, h * 0.35], [-w * 0.1, h * 0.95]], 2, 0.7, 70);
      line([[w * 0.5, h * 0.35], [w * 1.1, h * 0.95]], 2, 0.7, 71);
      line([[-w * 0.1, h * 0.35], [w * 1.1, h * 0.35]], 1.2, 0.5, 72);
      for (let n = 0; n < 6; n++) {
        const q = ((n + bar % 1) / 6) ** 2;
        line([[w * 0.5, h * (0.35 + q * 0.6)], [w * 0.5, h * (0.35 + q * 0.6 + q * 0.08)]], 1 + q * 5, 0.8, 73 + n);
      }
      line([[w * 0.84, h * 0.34], [w * 0.84, h * 0.28], [w * 0.86, h * 0.26], [w * 0.88, h * 0.28], [w * 0.88, h * 0.34]], 1.2, 0.8, 80);
      sky(3, 210);
      const steer = Math.sin(bar * Math.PI * 0.25) * 0.15;
      ctx.save();
      ctx.translate(w * 0.5, h * 1.05);
      ctx.rotate(steer);
      ctx.strokeStyle = ink(0.95);
      ctx.lineWidth = m * 0.025;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.36, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.lineWidth = 2;
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(d * m * 0.3, -m * 0.2, m * 0.05, m * 0.035, d * 0.6, 0, TAU);
        ctx.stroke();
        // fingers tap on the beat
        line([[d * m * 0.3, -m * 0.24], [d * m * 0.3, -m * (0.27 + 0.02 * beat)]], 2, 0.9, 81 + d);
      }
      ctx.restore();
    }

    if (shot === 'route') {
      // from above: the route line drawn from the SUV to the house, one dash per beat
      const pts = [];
      for (let n = 0; n <= 16; n++) pts.push([w * (0.12 + n * 0.048), h * (0.7 - Math.sin(n * 0.5) * 0.18 - n * 0.012)]);
      const shown = Math.min(16, Math.floor(drawn * 2));
      for (let n = 0; n < shown; n++) line([pts[n], pts[n + 1]], 2, n % 2 ? 0.4 : 0.9, 90 + n);
      ctx.strokeStyle = ink(0.9);
      ctx.strokeRect(w * 0.08, h * 0.68, m * 0.06, m * 0.035);
      const [hx, hy] = pts[16];
      line([[hx - m * 0.04, hy], [hx - m * 0.04, hy - m * 0.04], [hx, hy - m * 0.07], [hx + m * 0.04, hy - m * 0.04], [hx + m * 0.04, hy]], 1.6, 0.9, 110);
      const [cx, cy] = pts[Math.max(0, shown)];
      ctx.beginPath();
      ctx.arc(cx, cy, m * (0.015 + 0.01 * beat), 0, TAU);
      ctx.stroke();
      for (let n = 0; n < 5; n++) cloud(drift(230 + n, 0.6), h * (0.15 + n * 0.17), m * 0.03, 230 + n * 10);
      dim(w * 0.12, h * 0.9, hx, h * 0.9, 111);
    }

    if (shot === 'dance') {
      // the two drafted figures dancing on the plan's ground line, the dimension between them counting the beat
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 120);
      sky(ch === 8 ? 8 : 4, 250);
      const close = ch === 8 ? 0.06 : 0.1;
      dancer(ctx, w * (0.5 - close), ground, m * 0.06, LINE, bar);
      dancer(ctx, w * (0.5 + close), ground, m * 0.057, LINE, bar + 1);
      dim(w * (0.5 - close), ground + m * 0.05, w * (0.5 + close), ground + m * 0.05, 121);
      // the house behind them, drawn
      ctx.save();
      ctx.globalAlpha = 0.35;
      line([[w * 0.15, ground], [w * 0.15, h * 0.5], [w * 0.25, h * 0.4], [w * 0.35, h * 0.5], [w * 0.35, ground]], 1.6, 0.9, 122);
      ctx.restore();
      // footprints, one per beat
      for (let n = 0; n < 6; n++) {
        const k = Math.floor(bar) - n;
        ctx.fillStyle = ink(0.4 - n * 0.06);
        ctx.fillRect(w * (0.3 + rnd(k, 1) * 0.4), ground + m * 0.015, m * 0.012, m * 0.006);
      }
    }

    if (shot === 'shoot') {
      // the ronin stands on the hood and photographs the measured sky; the shutter fires on each bar
      line([[-w * 0.1, ground], [w * 1.1, ground]], 2, 0.85, 130);
      sky(10, 270);
      ctx.save();
      ctx.globalAlpha = expose;
      suv(ctx, w * 0.35, ground, m * 0.045, DEEP, { glass: '#25508f' });
      ctx.restore();
      const flash = Math.exp(-((bar / 4) % 1) * 10) * 0.5;
      ctx.save();
      ctx.translate(w * 0.47, ground - m * 0.045 * 2.3);
      shooter(ctx, 0, 0, m * 0.04, LINE, { dir: 1, flash });
      ctx.restore();
      // the frame being taken, outlined in the sky
      ctx.strokeStyle = ink(0.5 + 0.5 * flash);
      ctx.lineWidth = 1.4;
      ctx.strokeRect(w * 0.55, h * 0.12, w * 0.32, h * 0.3);
    }

    ctx.restore();

    // editing: on every cut a band of sunlight sweeps the print (an exposure wipe); a soft
    // exposure flash marks each new chapter and the climax downbeats (never more than once a bar)
    if (since < 0.8 && bar > 1) {
      const q = since / 0.8, x = lerp(-w * 0.4, w * 1.2, q);
      const g = ctx.createLinearGradient(x, 0, x + w * 0.3, 0);
      g.addColorStop(0, 'rgb(233 241 255 / 0)');
      g.addColorStop(0.5, `rgb(233 241 255 / ${0.22 * (0.5 + 0.5 * I)})`);
      g.addColorStop(1, 'rgb(233 241 255 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const fl = (ch > 0 && sinceCh >= 0 && sinceCh < 1 ? 0.3 * (1 - sinceCh) : 0) + (ch === 8 ? 0.12 * down : 0);
    if (fl > 0.01) {
      ctx.fillStyle = `rgb(220 235 255 / ${Math.min(0.4, fl)})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
