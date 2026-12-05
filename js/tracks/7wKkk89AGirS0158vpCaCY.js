// Inheritance — Lord Of The Isles, Ellen Renton. What we are handed, damaged or whole,
// and what we choose to add to it. A quiet spoken piece over a slow pulse.
// STYLE: a pressed-flower herbarium: specimens taped to foxed paper, typed labels,
// pencil-and-wash field sketches pasted in beside them.
// STORY: the ronin drives a long road, stops the SUV for a flower on the verge,
// photographs it, presses it, then opens an old book of other people's flowers: one page
// arrives damaged, older hands fan out behind it, the ronin mends the tear, the generations
// flicker past, and the new flower is taped beside the oldest. Then the road again.
//   0 an old specimen page (title)            1 field sketch: driving the long road
//   2 the SUV on the verge, kneeling           3 through the viewfinder: the flower
//   4 pressed: the book closes on it           5 opening the old book, page by page
//   6 one page arrives damaged                 7 pages of older hands, fanned
//   8 mending the tear, by hand                9 every generation at once (climax)
//  10 the new flower beside the oldest        11 back on the road, the book on the seat
import { rnd, clamp, mix, walker, suv, shooter, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.12, 0.2, 0.28, 0.36, 0.45, 0.54, 0.63, 0.72, 0.84, 0.93];
const HEAT = [0.3, 0.35, 0.4, 0.45, 0.45, 0.5, 0.55, 0.6, 0.65, 1, 0.6, 0.4];
const RUN = [8, 8, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const FRAMES = [
  ['page', 'label'],
  ['sketch', 'wheel', 'map'],
  ['verge', 'kneel', 'grass'],
  ['finder', 'shoot', 'contact'],
  ['laid', 'press', 'label'],
  ['turn', 'old', 'label'],
  ['damaged', 'tear', 'label'],
  ['fan', 'older', 'hands'],
  ['mend', 'taped', 'mend'],
  ['flip', 'bloom', 'flip', 'shelf'],
  ['pair', 'fresh', 'label'],
  ['road', 'seat', 'road'],
];
const PAPER = '#e8dfc9', INK = '#3a3128';
const PETALS = ['#8a5a8f', '#c96a4a', '#4a6a8a', '#b04a3a', '#d9c27a', '#7a4a6a', '#6a8a4a', '#c07a9a'];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#2e261e', accent: '#8f4a34', scrim: '#e8dfc9' },
  style: { fps: 8, overlay: 'paper', grade: 'sepia(0.12)', type: 'hand', kick: 0.4 },
  acts: [
    act(1, 'A long road, and no hurry on it.'),
    act(2, 'You stop for the small things on the verge.'),
    act(3, 'Keep a record. Light fades; paper holds.'),
    act(4, 'Flatten it gently. It will outlast the summer.'),
    act(5, 'Someone kept a book of these before you.'),
    act(6, 'Some of what you were handed arrives broken.'),
    act(7, 'Every page was someone else’s before it was yours.'),
    act(8, 'You cannot unbreak it. You can tape it whole.'),
    act(9, 'All of them, still here, still in bloom.'),
    act(10, 'Press your own beside theirs.'),
    act(11, 'And go on, with the book on the seat beside you.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const down = f.down ?? 0, energy = f.energy ?? 0.4, len = f.len ?? 376, bpm = f.bpm ?? 83.5;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS), k = Math.floor(t * 8);
    const heat = HEAT[ch] * (0.6 + 0.4 * energy);
    const run = every(f, RUN[ch]);
    const startBeat = (MARKS[ch] * len * bpm) / 60;
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const view = FRAMES[ch][li % FRAMES[ch].length];
    const chBeats = Math.max(0, bar - startBeat), chSec = (chBeats * 60) / bpm;
    const bob = bounce(f);
    // the specimens nod on every beat, as if someone breathed on the page
    const sway = Math.sin(bar * Math.PI) * 0.05 * (0.5 + heat) + Math.sin(t * 1.3) * 0.02;

    // ---------- drawing helpers ----------
    const page = (x, y, pw, ph, tone, seed) => {
      ctx.fillStyle = mix(PAPER, '#b89a6a', tone);
      ctx.fillRect(x, y, pw, ph);
      for (let n = 0; n < 18; n++) {
        ctx.fillStyle = `rgb(140 100 50 / ${0.05 + 0.08 * rnd(n, seed)})`;
        ctx.beginPath();
        ctx.arc(x + pw * rnd(n, seed + 1), y + ph * rnd(n, seed + 2), m * (0.004 + 0.012 * rnd(n, seed + 3)), 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgb(90 70 40 / 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, pw, ph);
    };
    const tape = (x, y, len2, ang, a = 0.6) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = `rgb(240 230 190 / ${a})`;
      ctx.fillRect(-len2 / 2, -m * 0.01, len2, m * 0.02);
      ctx.restore();
    };
    // a pressed flower: a wandering stem, flat leaves, petals gone thin with age; grow 0..1
    const flower = (x, y, s, petal, seed, fade, grow = 1) => {
      if (grow <= 0) return;
      const col = (c) => mix(c, PAPER, fade);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway * (rnd(seed, 9) - 0.3) * 2);
      ctx.scale(grow, grow);
      ctx.strokeStyle = col('#5b6b3a');
      ctx.lineWidth = s * 0.03;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 0.12 * (rnd(seed, 1) - 0.5), -s * 0.4, s * 0.2 * (rnd(seed, 2) - 0.5), -s * 0.7, 0, -s);
      ctx.stroke();
      for (let n = 0; n < 4; n++) {
        const ly = -s * (0.18 + n * 0.17), side = n % 2 ? 1 : -1;
        ctx.fillStyle = col(n % 2 ? '#6f7d45' : '#56663a');
        ctx.beginPath();
        ctx.ellipse(side * s * 0.1, ly, s * 0.12, s * 0.04, side * 0.6, 0, TAU);
        ctx.fill();
      }
      const np = 5 + Math.floor(rnd(seed, 3) * 3);
      for (let n = 0; n < np; n++) {
        ctx.save();
        ctx.translate(0, -s);
        ctx.rotate((n / np) * TAU + rnd(seed, 4));
        ctx.fillStyle = col(petal);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.09, s * 0.05, s * 0.1, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = col('#c79a32');
      ctx.beginPath();
      ctx.arc(0, -s, s * 0.035, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    // a typed label; the letters arrive one per beat when typed is given
    const label = (x, y, lines, seed, typed = 999, scale = 1) => {
      const lw = m * 0.26 * scale, lh = m * 0.075 * scale;
      ctx.fillStyle = '#f2ecdc';
      ctx.fillRect(x, y, lw, lh);
      ctx.strokeStyle = 'rgb(60 50 40 / 0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, lw, lh);
      ctx.fillStyle = INK;
      ctx.font = `${m * 0.017 * scale}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'left';
      let left = typed;
      lines.forEach((l, n) => {
        const s = l.slice(0, Math.max(0, left));
        left -= l.length;
        ctx.fillText(s, x + m * 0.012 * scale, y + m * (0.025 + n * 0.022) * scale + (rnd(seed + n, k) - 0.5));
      });
    };
    const pencil = (pts, wdt = 1.2) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = wdt;
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.stroke();
    };
    // a pencil-and-wash landscape pasted onto the page; scroll moves the hills for driving
    const sketch = (sx, sy, sw, sh, scroll, sky = '#a9c0c8') => {
      ctx.fillStyle = mix(sky, PAPER, 0.45);
      ctx.fillRect(sx, sy, sw, sh * 0.62);
      ctx.fillStyle = mix('#b7a66d', PAPER, 0.4);
      ctx.fillRect(sx, sy + sh * 0.62, sw, sh * 0.38);
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      const hills = [];
      for (let x = 0; x <= sw; x += sw / 30) {
        const wx = x + scroll * 0.3;
        hills.push([sx + x, sy + sh * (0.45 - 0.12 * Math.sin(wx / sw * 5) * (0.6 + 0.4 * Math.sin(wx / sw * 13)))]);
      }
      pencil(hills);
      pencil([[sx, sy + sh * 0.7], [sx + sw, sy + sh * 0.68]]);
      // fence posts along the verge go by in steps, one per beat
      for (let n = 0; n < 12; n++) {
        const fx = sx + ((((n / 12) * sw * 1.2 - scroll) % (sw * 1.2)) + sw * 1.2) % (sw * 1.2) - sw * 0.1;
        pencil([[fx, sy + sh * 0.66], [fx, sy + sh * 0.6]], 1);
      }
      ctx.restore();
    };
    // a pencilled hand, palm down; curl 0..1 closes the fingers
    const handDrawn = (x, y, s, ang, curl = 0.3, side = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.scale(side, 1);
      ctx.fillStyle = mix('#d9b48a', PAPER, 0.3);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath(); // the sleeve and wrist come in from below
      ctx.moveTo(-s * 0.35, s * 1.6);
      ctx.lineTo(-s * 0.3, s * 0.3);
      ctx.lineTo(s * 0.3, s * 0.3);
      ctx.lineTo(s * 0.4, s * 1.6);
      ctx.fillStyle = mix('#4a4038', PAPER, 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = mix('#d9b48a', PAPER, 0.3);
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.4, s * 0.45, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      for (let n = 0; n < 4; n++) {
        const fx = (n - 1.5) * s * 0.19, fl = s * [0.5, 0.6, 0.58, 0.45][n] * (1 - curl * 0.5);
        ctx.lineWidth = s * 0.16;
        ctx.strokeStyle = INK;
        ctx.beginPath();
        ctx.moveTo(fx, -s * 0.3);
        ctx.lineTo(fx * 1.1, -s * 0.3 - fl);
        ctx.stroke();
        ctx.lineWidth = s * 0.12;
        ctx.strokeStyle = mix('#d9b48a', PAPER, 0.3);
        ctx.stroke();
      }
      ctx.lineWidth = s * 0.16;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-s * 0.35, -s * 0.05);
      ctx.lineTo(-s * 0.7, -s * 0.35);
      ctx.stroke();
      ctx.lineWidth = s * 0.12;
      ctx.strokeStyle = mix('#d9b48a', PAPER, 0.3);
      ctx.stroke();
      ctx.restore();
    };

    // a camera that drifts over the desk and settles a little on each bar
    const camZ = 1 + 0.02 * run.u + 0.015 * down * heat, camX = Math.sin(t * 0.21) * m * 0.01, camY = Math.cos(t * 0.17) * m * 0.008;
    ctx.fillStyle = '#2a2219';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2 + camX, h / 2 + camY);
    ctx.scale(camZ, camZ);
    ctx.translate(-w / 2, -h / 2);

    if (view === 'page' || (view === 'label' && ch === 0)) {
      const z = view === 'label' ? 1.8 : 1;
      ctx.save();
      if (z > 1) { ctx.translate(-w * 0.55, -h * 0.75); ctx.scale(z, z); }
      page(w * 0.2, h * 0.06, w * 0.6, h * 0.88, 0.15, 1);
      flower(w * 0.5, h * 0.78, m * 0.5, PETALS[0], 11, 0.45);
      tape(w * 0.5, h * 0.62, m * 0.12, 0.3);
      label(w * 0.56, h * 0.76, ['No. 1', 'hand unknown', 'date faded'], 3, chBeats * 2);
      ctx.restore();
    }

    if (view === 'sketch' || view === 'verge' || view === 'road') {
      // a field sketch pasted onto the page: pencil lines, a thin wash of sky
      page(w * 0.08, h * 0.06, w * 0.84, h * 0.88, 0.05, 2);
      const sx = w * 0.14, sy = h * 0.12, sw = w * 0.72, sh = h * 0.66;
      const driving = view !== 'verge';
      const scroll = driving ? (Math.floor(bar) + smooth(0, 0.6, bar % 1)) * sw * 0.08 : 0;
      sketch(sx, sy, sw, sh, scroll, view === 'road' ? '#e0b8a0' : '#a9c0c8');
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      if (view === 'verge') {
        suv(ctx, sx + sw * 0.3, sy + sh * 0.7, m * 0.03, INK, { glass: mix('#a9c0c8', PAPER, 0.3), open: smooth(0.3, 0.6, u) });
        for (let n = 0; n < 12; n++) flower(sx + sw * (0.55 + 0.35 * rnd(n, 5)), sy + sh * (0.9 + 0.08 * rnd(n, 6)), m * 0.07, n % 3 ? '#c96a4a' : '#e0c04a', 40 + n, 0.2);
        // the ronin walks from the car to the flowers, a step per beat, then crouches
        const walk = smooth(0, 0.5, u);
        ctx.save();
        ctx.translate(sx + sw * lerp(0.36, 0.62, walk), sy + sh * lerp(0.72, 0.92, walk) - (walk < 1 ? (1 - bob) * m * 0.005 : 0));
        ctx.rotate(walk >= 1 ? 0.35 : 0);
        walker(ctx, 0, 0, m * 0.035, INK);
        ctx.restore();
      } else {
        const bump = (1 - bob) * m * 0.003;
        suv(ctx, sx + sw * (view === 'road' ? lerp(0.3, 0.7, u) : 0.42), sy + sh * 0.7 - bump, m * 0.03, INK, { glass: mix('#a9c0c8', PAPER, 0.3), spin: bar * 2 });
        for (let n = 0; n < 5; n++) { // pencil dust behind the wheels
          const a = ((bar * 0.5 + n / 5) % 1);
          ctx.fillStyle = `rgb(90 70 40 / ${0.3 * (1 - a)})`;
          ctx.beginPath();
          ctx.arc(sx + sw * (view === 'road' ? lerp(0.3, 0.7, u) : 0.42) - m * 0.15 - a * m * 0.12, sy + sh * 0.68 - a * m * 0.03, m * 0.01 * (1 + a * 2), 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
      tape(sx, sy, m * 0.1, -0.7);
      tape(sx + sw, sy + sh, m * 0.1, -0.7);
      const words = view === 'verge' ? ['Verge, km 412', 'stopped the car', 'for this one'] : view === 'road' ? ['Leaving, km 0', 'book on the seat', 'going on'] : ['North road', 'km 380 . . .', 'no hurry'];
      label(w * 0.62, h * 0.8, words, 7, chBeats * 1.5);
    }

    if (view === 'wheel' || view === 'seat') {
      // first person, pencilled: the dash, the wheel, both hands, the road coming at us
      page(w * 0.06, h * 0.05, w * 0.88, h * 0.9, 0.04, 5);
      const sx = w * 0.1, sy = h * 0.09, sw = w * 0.8, sh = h * 0.82;
      ctx.fillStyle = mix(view === 'seat' ? '#e0b8a0' : '#a9c0c8', PAPER, 0.5);
      ctx.fillRect(sx, sy, sw, sh * 0.45);
      ctx.fillStyle = mix('#b7a66d', PAPER, 0.45);
      ctx.fillRect(sx, sy + sh * 0.45, sw, sh * 0.55);
      pencil([[sx + sw * 0.5, sy + sh * 0.45], [sx + sw * 0.15, sy + sh]]);
      pencil([[sx + sw * 0.5, sy + sh * 0.45], [sx + sw * 0.85, sy + sh]]);
      for (let n = 0; n < 4; n++) { // the centre line, a dash arriving on each beat
        const d = ((n + (bar % 1)) / 4) ** 2;
        const y = sy + sh * (0.45 + 0.55 * d);
        pencil([[sx + sw * 0.5, y], [sx + sw * 0.5, y + sh * 0.05 * d]], 1 + 3 * d);
      }
      ctx.fillStyle = mix('#4a4038', PAPER, 0.15);
      ctx.beginPath();
      ctx.moveTo(sx, sy + sh * 0.72);
      ctx.quadraticCurveTo(sx + sw * 0.5, sy + sh * 0.62, sx + sw, sy + sh * 0.72);
      ctx.lineTo(sx + sw, sy + sh);
      ctx.lineTo(sx, sy + sh);
      ctx.fill();
      if (view === 'seat') { // the old book on the passenger seat, a flower peeking out
        ctx.fillStyle = '#6a3a2a';
        ctx.save();
        ctx.translate(sx + sw * 0.78, sy + sh * 0.86);
        ctx.rotate(-0.15);
        ctx.fillRect(-m * 0.12, -m * 0.06, m * 0.24, m * 0.12);
        ctx.restore();
        flower(sx + sw * 0.82, sy + sh * 0.83, m * 0.08, '#c96a4a', 77, 0.1);
      }
      const turn = Math.sin(t * 0.4) * 0.08;
      ctx.save();
      ctx.translate(sx + sw * 0.4, sy + sh * 1.02);
      ctx.rotate(turn);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.32, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.lineWidth = m * 0.02;
      ctx.strokeStyle = mix('#4a4038', PAPER, 0.4);
      ctx.stroke();
      handDrawn(-m * 0.26, -m * 0.2 - (1 - bob) * m * 0.004, m * 0.09, -0.5, 0.6, 1);
      handDrawn(m * 0.26, -m * 0.2, m * 0.09, 0.5, 0.6, -1);
      ctx.restore();
    }

    if (view === 'map') {
      // the route, inked on a map; a dot moves a step per beat along it
      page(w * 0.1, h * 0.06, w * 0.8, h * 0.88, 0.1, 6);
      const route = (s) => [w * (0.18 + 0.64 * s), h * (0.7 - 0.35 * s + 0.08 * Math.sin(s * 9))];
      ctx.strokeStyle = INK;
      ctx.setLineDash([m * 0.012, m * 0.008]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let s = 0; s <= 1; s += 0.02) ctx.lineTo(...route(s));
      ctx.stroke();
      ctx.setLineDash([]);
      const at = route(clamp((Math.floor(chBeats) + smooth(0, 0.5, chBeats % 1)) / 60));
      ctx.fillStyle = '#8f4a34';
      ctx.beginPath();
      ctx.arc(at[0], at[1], m * (0.012 + 0.006 * beat), 0, TAU);
      ctx.fill();
      for (let n = 0; n < 5; n++) flower(...route(0.15 + n * 0.18), m * 0.05, PETALS[n], 90 + n, 0.3);
      label(w * 0.6, h * 0.78, ['North road', 'stops: many', 'flowers: one'], 21, chBeats * 2);
    }

    if (view === 'kneel' || view === 'grass' || view === 'shoot') {
      // closer field sketches: the ronin kneeling, the grass at eye level, the camera raised
      page(w * 0.08, h * 0.06, w * 0.84, h * 0.88, 0.06, 8);
      const sx = w * 0.14, sy = h * 0.12, sw = w * 0.72, sh = h * 0.7;
      ctx.fillStyle = mix('#a9c0c8', PAPER, 0.5);
      ctx.fillRect(sx, sy, sw, sh * 0.5);
      ctx.fillStyle = mix('#b7a66d', PAPER, 0.4);
      ctx.fillRect(sx, sy + sh * 0.5, sw, sh * 0.5);
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      if (view === 'grass') {
        for (let n = 0; n < 9; n++) flower(sx + sw * (0.08 + n * 0.11), sy + sh * (1.02 + 0.05 * rnd(n, 3)), m * (0.3 + 0.15 * rnd(n, 4)), n === 4 ? '#c96a4a' : '#e0c04a', 60 + n, n === 4 ? 0 : 0.35);
      } else {
        for (let n = 0; n < 6; n++) flower(sx + sw * (0.5 + 0.08 * n), sy + sh * 0.98, m * 0.16, n % 2 ? '#e0c04a' : '#c96a4a', 50 + n, 0.25);
        if (view === 'kneel') {
          ctx.save();
          ctx.translate(sx + sw * 0.35, sy + sh * 0.98);
          ctx.rotate(0.3 + 0.04 * (1 - bob));
          ctx.scale(1, 0.8);
          walker(ctx, 0, 0, m * 0.09, INK);
          ctx.restore();
        } else {
          shooter(ctx, sx + sw * 0.3, sy + sh * 0.98, m * 0.09, INK, { dir: 1, flash: down * 0.7 });
        }
      }
      ctx.restore();
      tape(sx, sy, m * 0.1, -0.7);
      tape(sx + sw, sy + sh, m * 0.1, -0.7);
    }

    if (view === 'finder') {
      // first person: the ronin's eye at the viewfinder, the flower coming into focus each bar
      ctx.fillStyle = '#0d0b09';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const vx = w * 0.18, vy = h * 0.14, vw = w * 0.64, vh = h * 0.72;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(vx, vy, vw, vh, m * 0.03);
      ctx.clip();
      const focus = smooth(0, 2.5, bar % 4); // focus pulls in, then the shutter on the bar
      ctx.fillStyle = mix('#7f8f5a', '#a8b07a', 0.5);
      ctx.fillRect(vx, vy, vw, vh);
      ctx.filter = `blur(${(1 - focus) * 6}px)`;
      for (let n = 0; n < 9; n++) flower(vx + vw * rnd(n, 21), vy + vh * (1.1 + 0.2 * rnd(n, 22)), m * 0.35, '#d9c27a', 60 + n, 0.55);
      ctx.filter = `blur(${(1 - focus) * 3}px)`;
      flower(vx + vw * 0.5, vy + vh * 1.15, m * 0.95, '#c96a4a', 77, 0);
      ctx.filter = 'none';
      ctx.fillStyle = `rgb(255 255 255 / ${0.45 * down})`; // the shutter, once a bar
      ctx.fillRect(vx, vy, vw, vh);
      ctx.restore();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.7)';
      ctx.lineWidth = 1.5;
      const c = m * 0.04;
      for (const [ex, ey] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = vx + vw * ex + (ex ? -m * 0.03 : m * 0.03), y = vy + vh * ey + (ey ? -m * 0.03 : m * 0.03);
        ctx.beginPath();
        ctx.moveTo(x, y + (ey ? -c : c));
        ctx.lineTo(x, y);
        ctx.lineTo(x + (ex ? -c : c), y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgb(255 255 255 / 0.75)';
      ctx.font = `${m * 0.02}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'left';
      ctx.fillText(`f/2.8  1/250  ${focus > 0.95 ? '●' : '○'}  ${String(1 + Math.floor(bar / 4) % 36).padStart(2, '0')}`, vx + m * 0.03, vy + vh + m * 0.04);
    }

    if (view === 'contact') {
      // a contact sheet: the frames just taken, a new one printing each bar
      page(w * 0.06, h * 0.06, w * 0.88, h * 0.88, 0.04, 9);
      const shown = 1 + Math.floor(chBeats / 4);
      for (let n = 0; n < 12; n++) {
        const cx = w * (0.1 + (n % 4) * 0.205), cy = h * (0.12 + Math.floor(n / 4) * 0.27);
        ctx.fillStyle = '#1a1612';
        ctx.fillRect(cx, cy, w * 0.19, h * 0.24);
        if (n >= shown) continue;
        const dev = n === shown - 1 ? smooth(0, 3, chBeats % 4) : 1; // the newest one develops
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx + 3, cy + 3, w * 0.19 - 6, h * 0.24 - 6);
        ctx.clip();
        ctx.globalAlpha = dev;
        ctx.fillStyle = mix('#7f8f5a', '#c8c0a0', 0.3);
        ctx.fillRect(cx, cy, w * 0.19, h * 0.24);
        flower(cx + w * (0.06 + 0.07 * rnd(n, 2)), cy + h * 0.3, m * 0.22, '#c96a4a', 77 + (n % 3), 0.2);
        ctx.restore();
      }
    }

    if (view === 'laid' || view === 'press') {
      // the fresh flower laid on blotting paper; the cover comes down on the bar
      page(w * 0.12, h * 0.08, w * 0.76, h * 0.84, 0.02, 10);
      flower(w * 0.5, h * 0.84, m * 0.55, '#c96a4a', 77, 0);
      if (view === 'press') {
        const shut = smooth(0, 0.8, (bar % 4) / 4); // the board lowers across each bar, and lands on the next
        ctx.save();
        ctx.translate(w * 0.12, h * 0.5);
        ctx.scale(1 - shut * 0.98, 1);
        ctx.fillStyle = '#6a3a2a';
        ctx.fillRect(0, -h * 0.43, w * 0.76, h * 0.86);
        ctx.strokeStyle = '#3a2018';
        ctx.lineWidth = 3;
        ctx.strokeRect(0, -h * 0.43, w * 0.76, h * 0.86);
        ctx.restore();
        ctx.fillStyle = `rgb(60 40 20 / ${0.25 * down})`;
        ctx.fillRect(0, 0, w, h);
      } else {
        // the ronin's hands lay it flat
        handDrawn(w * 0.3, h * 0.72 + (1 - bob) * m * 0.004, m * 0.09, 0.9, 0.1, 1);
        handDrawn(w * 0.7, h * 0.6, m * 0.09, -0.9, 0.1, -1);
      }
    }

    if (view === 'label' && ch !== 0) {
      // a label close up, typed a letter per beat
      page(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2, 0.1, 12);
      const words = ch === 4 ? ['No. 112', 'verge, km 412', 'pressed today'] : ch === 5 ? ['No. 64', 'hand: careful', 'a wet spring'] : ch === 6 ? ['No. 7', 'grandmother?', 'pressed in rain'] : ['No. 1  /  No. 112', 'same page', 'new hand'];
      flower(w * 0.25, h * 1.05, m * 0.8, ch === 10 ? '#c96a4a' : PETALS[ch % 8], 30 + ch, ch === 10 ? 0 : 0.5);
      label(w * 0.4, h * 0.3, words, 13 + ch, (chBeats % 16) * 3, 2.1);
      tape(w * 0.4, h * 0.3, m * 0.2, -0.4);
    }

    if (view === 'turn' || view === 'old') {
      // the old book open on the desk; a page turns over on every bar
      const gen = Math.floor(chBeats / 4);
      const lp = w * 0.1, rp = w * 0.5, py = h * 0.08, pw = w * 0.4, ph = h * 0.84;
      page(lp, py, pw, ph, 0.3, 30 + gen);
      page(rp, py, pw, ph, 0.3, 31 + gen);
      flower(lp + pw * 0.5, py + ph * 0.85, m * 0.42, PETALS[(gen * 2) % 8], 100 + gen * 2, 0.5);
      flower(rp + pw * 0.5, py + ph * 0.85, m * 0.42, PETALS[(gen * 2 + 1) % 8], 101 + gen * 2, 0.45);
      label(rp + pw * 0.35, py + ph * 0.06, [`No. ${64 - gen * 2}`, 'hand: careful', 'a wet spring'], 40 + gen);
      if (view === 'turn') {
        const flip = smooth(0, 1.2, chBeats % 4); // the page lifts and falls over in the bar
        if (flip < 1) {
          ctx.save();
          ctx.translate(rp, 0);
          ctx.scale(Math.cos(flip * Math.PI), 1);
          ctx.fillStyle = mix(PAPER, '#8a6a4a', 0.2 + 0.3 * flip);
          ctx.fillRect(0, py, pw, ph);
          ctx.strokeStyle = 'rgb(90 70 40 / 0.4)';
          ctx.strokeRect(0, py, pw, ph);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = 'rgb(40 30 20 / 0.35)';
        ctx.fillRect(rp - 2, py, 4, ph);
      }
    }

    if (view === 'damaged' || view === 'tear') {
      // the old page arrives as a damaged scan: bands slide sideways, harder on the beat
      const z = view === 'tear' ? 1.7 : 1;
      ctx.save();
      if (z > 1) { ctx.translate(-w * 0.35, -h * 0.35); ctx.scale(z, z); }
      page(w * 0.1, h * 0.06, w * 0.8, h * 0.88, 0.25, 3);
      flower(w * 0.35, h * 0.85, m * 0.55, '#7a4a6a', 12, 0.5);
      flower(w * 0.62, h * 0.88, m * 0.48, '#4a6a8a', 13, 0.55);
      // the tear itself, a ragged dark line down the page
      ctx.strokeStyle = '#2a2219';
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      for (let n = 0; n <= 20; n++) ctx.lineTo(w * (0.5 + 0.03 * (rnd(n, 70) - 0.5)), h * (0.06 + 0.88 * n / 20));
      ctx.stroke();
      label(w * 0.6, h * 0.1, ['No. 7', 'grandmother?', 'pressed in rain'], 9);
      ctx.restore();
      const C = ctx.canvas, sxr = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const amt = (0.25 + 0.75 * beat) * (1 - 0.6 * smooth(0.6, 1, u));
      for (let n = 0; n < 14; n++) {
        const y = (n / 14) * h, hh = h / 14, dx = (rnd(n, k) - 0.5) * m * 0.25 * amt * (n % 3 ? 0.4 : 1);
        if (Math.abs(dx) < 1) continue;
        ctx.drawImage(C, 0, y * sxr, C.width, hh * sxr, dx * sxr, y * sxr, C.width, hh * sxr);
      }
      ctx.restore();
    }

    if (view === 'fan' || view === 'older') {
      // pages fanned out: older hands, older flowers, fainter each time; one more slides in each bar
      const many = view === 'fan' ? 3 + Math.min(3, Math.floor(chBeats / 8)) : 1;
      for (let n = 0; n < many; n++) {
        ctx.save();
        const spread = view === 'older' ? 0 : (n - (many - 1) / 2) / Math.max(1, many - 1);
        ctx.translate(w * (0.5 + spread * 0.42), h * 0.5);
        ctx.rotate(spread * 0.3 + (n === many - 1 ? Math.sin(bar * Math.PI) * 0.02 : 0));
        const sc = view === 'older' ? 1.6 : 1;
        ctx.scale(sc, sc);
        page(-w * 0.17, -h * 0.4, w * 0.34, h * 0.8, 0.45 - n * 0.07, 20 + n);
        flower(0, h * 0.3, m * 0.42, PETALS[(n + 2) % 8], 30 + n, 0.65 - n * 0.1);
        ctx.fillStyle = INK; // a different hand writes each name
        ctx.font = `italic ${m * (0.018 + 0.004 * (n % 2))}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(['for M.', 'kept by A.', 'from the hill', 'J.R. 1931', 'in rain', 'ours'][n], 0, -h * 0.32);
        ctx.restore();
      }
      label(w * 0.62, h * 0.82, ['many hands', 'one book', 'still adding'], 13, chBeats * 2);
    }

    if (view === 'hands') {
      // first person: the ronin's own hands turning the brittle pages, a page per bar
      page(w * 0.1, h * 0.08, w * 0.8, h * 0.84, 0.35, 50 + Math.floor(chBeats / 4));
      flower(w * 0.4, h * 0.8, m * 0.45, PETALS[Math.floor(chBeats / 4) % 8], 120 + Math.floor(chBeats / 4), 0.55);
      const lift = smooth(0, 1, (bar % 4) / 4);
      handDrawn(w * (0.78 - 0.3 * lift), h * (0.5 - 0.1 * Math.sin(lift * Math.PI)), m * 0.11, -0.6 - lift * 0.4, 0.4, -1);
      handDrawn(w * 0.2, h * 0.85, m * 0.11, 0.5, 0.2, 1);
    }

    if (view === 'mend' || view === 'taped') {
      // mending: strips of tape across the tear, one more on every bar
      const z = view === 'taped' ? 1.5 : 1;
      ctx.save();
      if (z > 1) { ctx.translate(-w * 0.25, -h * 0.3); ctx.scale(z, z); }
      page(w * 0.1, h * 0.06, w * 0.8, h * 0.88, 0.25, 3);
      flower(w * 0.35, h * 0.85, m * 0.55, '#7a4a6a', 12, 0.5);
      flower(w * 0.62, h * 0.88, m * 0.48, '#4a6a8a', 13, 0.55);
      ctx.strokeStyle = '#2a2219';
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      for (let n = 0; n <= 20; n++) ctx.lineTo(w * (0.5 + 0.03 * (rnd(n, 70) - 0.5)), h * (0.06 + 0.88 * n / 20));
      ctx.stroke();
      const strips = Math.min(10, 1 + Math.floor(chBeats / 4));
      for (let n = 0; n < strips; n++) {
        const fresh = n === strips - 1 ? smooth(0, 1, (bar % 4) / 1.5) : 1;
        tape(w * 0.5, h * (0.1 + n * 0.085), m * 0.14 * fresh, 0.08 * (rnd(n, 71) - 0.5), 0.75);
      }
      ctx.restore();
      if (view === 'mend') {
        // the ronin's hands pressing the newest strip down on the beat
        const y = h * (0.1 + (strips - 1) * 0.085);
        handDrawn(w * 0.62, y + m * 0.08 + (1 - bob) * -m * 0.01, m * 0.1, -1.2, 0.2, -1);
        handDrawn(w * 0.36, y + m * 0.12, m * 0.1, 1.1, 0.3, 1);
      }
    }

    if (view === 'flip') {
      // every generation at once: a new page flips over on every beat, its flower bright again
      const n = Math.floor(bar), flip = smooth(0, 0.7, bar % 1);
      page(w * 0.14, h * 0.07, w * 0.72, h * 0.86, 0.15, 60 + n);
      const hue = PETALS[n % 8];
      flower(w * 0.5, h * 0.86, m * 0.6, hue, 200 + n, 0.1 * (1 - heat));
      label(w * 0.58, h * 0.1, [`No. ${1 + (n % 112)}`, ['hand unknown', 'kept by A.', 'J.R. 1931', 'for M.', 'ours'][n % 5], 'still here'], 60 + n);
      if (flip < 1) {
        ctx.save();
        ctx.translate(w * 0.14, 0);
        ctx.scale(Math.cos(flip * Math.PI) * 0.5 + 0.5, 1);
        page(0, h * 0.07, w * 0.72, h * 0.86, 0.25, 59 + n);
        flower(w * 0.36, h * 0.86, m * 0.6, PETALS[(n + 7) % 8], 199 + n, 0.3);
        ctx.restore();
      }
    }

    if (view === 'bloom' || view === 'shelf') {
      // a big sheet filling with flowers, one more pressed on each beat, all nodding together
      page(-w * 0.05, h * 0.03, w * 1.1, h * 0.94, 0.08, 70);
      const count = Math.min(40, 1 + Math.floor(chBeats));
      for (let n = 0; n < count; n++) {
        const grow = n === count - 1 ? smooth(0, 0.5, bar % 1) : 1;
        const x = w * (0.05 + 0.9 * rnd(n, 80)), y = h * (0.35 + 0.6 * rnd(n, 81));
        flower(x, y, m * (0.12 + 0.12 * rnd(n, 82)), PETALS[n % 8], 300 + n, 0.15 * rnd(n, 83), grow);
      }
      if (view === 'shelf') { // the ronin in the middle of it, drawn small, reading the book
        ctx.save();
        ctx.translate(w * 0.5, h * 0.92);
        walker(ctx, 0, -(1 - bob) * m * 0.004, m * 0.05, INK);
        ctx.restore();
      }
    }

    if (view === 'pair' || view === 'fresh') {
      // the oldest flower and the new one, side by side; a small ink drawing of the road below
      const z = view === 'fresh' ? 1.6 : 1;
      ctx.save();
      if (z > 1) { ctx.translate(-w * 0.49, -h * 0.05); ctx.scale(z, z); }
      page(w * 0.08, h * 0.06, w * 0.84, h * 0.88, 0.12, 4);
      flower(w * 0.34, h * 0.68, m * 0.5, PETALS[0], 11, 0.45);
      const fresh = smooth(0, 0.25, u);
      ctx.globalAlpha = fresh;
      flower(w * 0.62, h * 0.68, m * 0.5, '#c96a4a', 77, 0);
      tape(w * 0.62, h * 0.52 - (1 - Math.min(1, chBeats / 4)) * m * 0.1, m * 0.12, -0.25);
      ctx.globalAlpha = 1;
      tape(w * 0.34, h * 0.52, m * 0.12, 0.3);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.86);
      ctx.lineTo(w * 0.85, h * 0.86);
      ctx.stroke();
      suv(ctx, w * 0.7, h * 0.86, m * 0.014, INK, { dir: -1, open: 1 });
      walker(ctx, w * 0.75, h * 0.86 - (1 - bob) * m * 0.002, m * 0.016, INK);
      label(w * 0.12, h * 0.1, ['No. 1  /  No. 112', 'same page', 'new hand'], 17, chBeats * 2);
      ctx.restore();
    }
    ctx.restore();

    // between chapters the page darkens and lifts like a turned leaf
    const open = ch > 0 ? Math.exp(-chSec * 2.5) : 0;
    if (open > 0.02) {
      ctx.fillStyle = `rgb(42 34 25 / ${0.5 * open})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (run.hit > 0.1 && chBeats > 1) {
      // a cut is the shadow of a page passing over
      ctx.fillStyle = `rgb(42 34 25 / ${0.35 * run.hit})`;
      ctx.fillRect(0, 0, w * (1 - run.hit), h);
    }
  },
};
