// BDMN — Minz. Jaga Jaga 5 of 20: it breaks. Dread; hunted by something that knows you.
// STYLE: a rough linocut print. Two inks, black and deep blue, on pale paper. Every shape is a
// carved block with jagged edges, rows of gouge nicks following the forms, flecks where the ink
// did not take, and a ragged unprinted margin. Hard, angular, expressionist; the houses lean.
// STORY: after nights without sleep the shadows take a shape: his own silhouette with white
// eyes. First one at the end of a street, then one in every doorway and window. His outline
// comes apart in two and his hat falls and is left lying in the street. He runs; they keep pace
// on the rooftops and in the glass. A dead end. They close around him in a ring, a step nearer
// on every beat, until the frame is almost all black and eyes. On his knees, hatless, two
// outlines. They do not strike. They stay.
//   0 a leaning street at night, he stands awake (title)   1 walking, sleepless, the shadows lengthen
//   2 the first one, at the end of the street              3 one in every doorway; he splits, the hat falls
//   4 he runs                                               5 they keep pace on the rooftops
//   6 they are in every window and puddle                   7 the street runs out: a dead end
//   8 the ring closes, beat by beat (climax)                9 on his knees inside the ring; they stay
import { rnd, mix, soul, hat as hatShape, demon, TAU, smooth, lerp, clamp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.52, 0.62, 0.72, 0.88];
const RUN = [4, 6, 6, 4, 4, 4, 4, 4, 4, 8];
const FRAMES = [
  ['wide', 'low', 'close', 'wide'],
  ['wide', 'feet', 'pov', 'close', 'low'],
  ['pov', 'wide', 'far', 'close', 'eyes'],
  ['wide', 'doors', 'close', 'hat', 'wide', 'pov', 'eyes', 'close'],
  ['wide', 'feet', 'back', 'close', 'eyes', 'low'],
  ['roofs', 'close', 'back', 'roofs', 'feet', 'low'],
  ['glass', 'puddle', 'close', 'glass', 'back', 'eyes'],
  ['pov', 'wide', 'pov', 'close', 'back', 'wide', 'back', 'close'],
  ['ring', 'ringpov', 'close', 'ring', 'eyes', 'ringpov'],
  ['ring', 'close', 'hat', 'ringpov', 'ring'],
];
const INK = '#0a1925', BLUE = '#223a49', PAPER = '#cfd8dc';
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#dfe6e9', accent: '#8fb0c2', scrim: '#0a1925' },
  style: { fps: 10, overlay: 'photocopy', grade: 'contrast(1.08)', type: 'serif', kick: 0.6 },
  acts: [
    act(1, 'Night after night without sleep. The streets begin to lean.'),
    act(2, 'At the end of the street, a shape. It has your outline.'),
    act(3, 'Then one in every doorway. Something in you comes apart.'),
    act(4, 'You run. The hat stays where it fell.'),
    act(5, 'They keep pace on the rooftops.'),
    act(6, 'Every window gives back the wrong face.'),
    act(7, 'The street runs out.'),
    act(8, 'They close in. One step nearer on every beat.'),
    act(9, 'They do not strike. They stay.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const down = f.down ?? 0, len = f.len ?? 183, bpm = f.bpm ?? 94;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const run = every(f, RUN[ch]);
    const beatAt = (k) => (MARKS[k] * len * bpm) / 60;
    const startBeat = beatAt(ch);
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const FR = FRAMES[ch], view = FR[li % FR.length];
    const chBeats = Math.max(0, bar - startBeat);
    const chSec = (chBeats * 60) / bpm;
    const bob = bounce(f), fb = bar - Math.floor(bar);
    const boil = Math.floor(bar * 2) % 4; // the block is recut a little, twice a beat
    const step = Math.floor(bar) + smooth(0, 0.45, fb); // lands on each beat

    // the man's state: the outline comes apart over the first third; the hat falls in chapter 3
    const split = 0.9 * smooth(0.06, 0.34, p);
    const hatBeat = (Math.floor(beatAt(3) / RUN[3]) + 3) * RUN[3]; // the start of chapter 3's 'hat' shot
    const hatOn = bar < hatBeat + 0.25;
    const hatK = clamp((bar - hatBeat - 0.25) / 3);

    // ---------- the cutter's tools ----------
    const jag = (pts, col, seed = 1, amp = m * 0.007) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
        const n = Math.min(14, Math.max(1, Math.round(d / (m * 0.06))));
        for (let k = 0; k < n; k++) {
          const o = k ? (rnd(seed * 17 + i * 5 + k, 3) - 0.5) * 2 * amp : 0;
          ctx.lineTo(a[0] + (dx * k) / n - (dy / d) * o, a[1] + (dy * k) / n + (dx / d) * o);
        }
      }
      ctx.closePath();
      ctx.fill();
    };
    const blob = (cx, cy, rx, ry, col, seed = 1, n = 18, amp = 0.14) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, r = 1 + (rnd(i, seed) - 0.5) * 2 * amp;
        ctx.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
      }
      ctx.closePath();
      ctx.fill();
    };
    // one gouge: a thin wedge from (x, y) along angle a
    const nick = (x, y, a, l, wd) => {
      const c = Math.cos(a), s = Math.sin(a);
      ctx.moveTo(x - s * wd, y + c * wd);
      ctx.lineTo(x + c * l, y + s * l);
      ctx.lineTo(x + s * wd, y - c * wd);
    };
    // a row of gouges along a line, each cut at angle a (jittered)
    const row = (x0, y0, x1, y1, n, a, l, col, seed = 0, wd = l * 0.16) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const k = (i + 0.2 + 0.6 * rnd(i, seed + boil)) / n;
        nick(lerp(x0, x1, k), lerp(y0, y1, k), a + (rnd(i, seed + 1) - 0.5) * 0.35, l * (0.6 + 0.8 * rnd(i, seed + 2)), wd);
      }
      ctx.fill();
    };
    const blink = (i) => (rnd(i, Math.floor(t * 1.3 + rnd(i, 3) * 9)) < 0.1 ? 0.15 : 1);
    // a pair of blank carved eyes
    const eyes = (x, y, r, open = 1, ray = 0, seed = 0) => {
      ctx.fillStyle = PAPER;
      for (const sd of [-1, 1]) {
        const ex = x + sd * r * 1.25;
        ctx.beginPath();
        ctx.moveTo(ex - sd * r, y + r * 0.22);
        ctx.quadraticCurveTo(ex, y - r * 1.0 * open, ex + sd * r, y - r * 0.2);
        ctx.quadraticCurveTo(ex, y + r * 0.9 * open, ex - sd * r, y + r * 0.22);
        ctx.fill();
      }
      if (ray) {
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU + rnd(i, seed + boil) * 0.3;
          nick(x + Math.cos(a) * r * 3.1, y + Math.sin(a) * r * 2.1, a, r * (0.5 + rnd(i, seed) * 0.9) * ray, r * 0.09);
        }
        ctx.fill();
      }
    };

    // the man: kit.soul in black ink, with a carved-away rim, gouges down the cloak, legs when he runs
    const man = (x, y, s, o = {}) => {
      const { runs = 0, kneel = 0, dir = 1, rim = PAPER } = o;
      ctx.save();
      ctx.translate(x, y - runs * 0.45 * s - (runs ? (1 - bob) * 0.12 * s : 0));
      ctx.scale(dir, 1);
      if (runs) {
        ctx.rotate(0.2 * runs);
        const sw = Math.sin(bar * Math.PI) * 0.75;
        for (const pass of [0, 1]) { // legs and the cloak streaming behind: paper first, then ink
          ctx.strokeStyle = pass ? INK : rim;
          ctx.lineWidth = s * (pass ? 0.2 : 0.38);
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (const sd of [-1, 1]) {
            ctx.moveTo(sd * 0.12 * s, -0.1 * s);
            ctx.lineTo(sd * sw * 0.55 * s, 0.28 * s);
            ctx.lineTo(sd * sw * 0.95 * s - 0.15 * s, 0.62 * s);
          }
          ctx.stroke();
          const g = pass ? 0 : 0.1 * s;
          jag([[-0.3 * s, -2.3 * s - g], [-2.0 * s - 0.3 * s * beat - g, -1.25 * s + sw * 0.2 * s], [-1.2 * s, -0.9 * s], [-1.7 * s - g, -0.35 * s + sw * 0.15 * s + g], [-0.5 * s, -0.2 * s + g]], pass ? INK : rim, 31 + boil, s * 0.06);
        }
      }
      if (kneel) { ctx.scale(1, 1 - 0.36 * kneel); ctx.rotate(0.07 * kneel); }
      const hv = hatOn ? 1 : 0, g = s * 0.1;
      for (const [ox, oy] of [[-g, 0], [g, 0], [0, -g], [0, g * 0.6]]) soul(ctx, ox, oy, s, rim, { hat: hv });
      soul(ctx, 0, 0, s, INK, { hat: hv, split, at: t, ghost: PAPER });
      // gouges following the cloak, and across the hat
      row(-0.34 * s, -2.3 * s, -0.56 * s, -0.25 * s, 5, 0.25, 0.3 * s, rim, 41, 0.035 * s);
      row(0.28 * s, -1.9 * s, 0.5 * s, -0.25 * s, 3, Math.PI - 0.5, 0.22 * s, rim, 43, 0.03 * s);
      if (hatOn) row(-0.6 * s, -2.8 * s, 0.5 * s, -2.8 * s, 4, -1.2, 0.22 * s, rim, 47, 0.03 * s);
      ctx.restore();
    };
    // a demon: kit.demon in ink, optionally with a carved rim so it reads against ink
    const fiend = (x, y, s, o = {}) => {
      const { rim = null, open = 1, reach = 0, dir = 1, back = 0, col = INK, seed = 0 } = o;
      const at = t + seed * 1.7;
      if (rim) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1]]) demon(ctx, x + ox * s * 0.1, y + oy * s * 0.1, s, rim, { eyes: rim, open, reach, dir, at });
      demon(ctx, x, y, s, col, { eyes: back ? col : PAPER, open, reach, dir, at });
      if (s > m * 0.03) row(x - dir * 0.5 * s, y - 2.5 * s, x - dir * 0.62 * s, y - 0.3 * s, 4, dir > 0 ? 0.2 : Math.PI - 0.2, 0.3 * s, rim || BLUE, 51 + seed, 0.035 * s);
    };

    // the night sky: black ink, a carved moon, rings of gouges that turn a notch on each beat
    const sky = (mx, my, mr = m * 0.06) => {
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      for (let r = 1; r <= 6; r++) {
        const R = mr * (1.1 + r * 1.25), n = 7 + r * 5, off = Math.floor(bar) * 0.07 * (r % 2 ? 1 : -1);
        for (let i = 0; i < n; i++) {
          if (rnd(i + r * 40, 5 + boil) < 0.2) continue;
          const a = (i / n) * TAU + off;
          nick(mx + Math.cos(a) * R, my + Math.sin(a) * R * 0.8, a + Math.PI / 2 + 0.15, mr * (0.5 + 0.5 * rnd(i, r)), mr * 0.07);
        }
      }
      ctx.fill();
      blob(mx, my, mr, mr, PAPER, 9, 14, 0.07);
      blob(mx + mr * 0.35, my - mr * 0.2, mr * 0.8, mr * 0.8, INK, 10, 12, 0.06); // a thin, tired moon
    };

    // a row of leaning houses, side on. Returns nothing; all positions are pure functions of i.
    const bw = w * 0.17;
    const houseH = (i, seed, H) => H * (0.55 + 0.45 * rnd(i, seed + 1));
    const houses = (scroll, gy, H, col, seed, o = {}) => {
      const { haunt = 0, lean = 1, detail = 1, glass = 0, manX = 0, mirror = 0 } = o;
      const i0 = Math.floor((scroll - w * 0.5) / bw);
      for (let i = i0; i < i0 + 13; i++) {
        const x = i * bw - scroll, hh = houseH(i, seed, H), wd = bw * (0.9 + 0.3 * rnd(i, seed + 3));
        const dx = (rnd(i, seed + 2) - 0.5) * 0.5 * lean * (1 + 0.25 * beat) * hh;
        const at = (fx, fy) => [x + wd * fx + dx * fy, gy - hh * fy];
        const apex = 0.25 + 0.5 * rnd(i, seed + 4);
        jag([[x, gy], at(0, 1), [x + wd * apex + dx * 1.15, gy - hh - wd * (0.15 + 0.3 * rnd(i, seed + 5))], at(1, 0.94), [x + wd, gy]], col, seed + i, m * 0.006);
        if (!detail) { row(...at(0.06, 0.95), ...at(0.06, 0.1), 4, 0, wd * 0.14, INK, seed + i); continue; }
        const other = col === INK ? BLUE : INK;
        row(...at(0.03, 0.97), ...at(0.03, 0.05), 7, 0.1, wd * 0.16, PAPER, seed + i * 3); // down the lit edge
        row(...at(0.1, 0.99), ...at(apex, 1.06), 3, 1.3, wd * 0.1, PAPER, seed + i * 5);
        row(...at(0.95, 0.9), ...at(0.95, 0.1), 5, Math.PI, wd * 0.12, other, seed + i * 7);
        for (let k = 0; k < 2; k++) for (let c = 0; c < 2; c++) { // windows: cut away where lit, a head where haunted
          const id = i * 7 + k * 3 + c, hau = rnd(id, seed + 6) < haunt;
          if (!hau && rnd(id, seed + 7) > 0.3) continue;
          const fx = 0.2 + 0.42 * c, fy = (glass ? 0.62 : 0.42) + 0.26 * k;
          if (fy > 0.9) continue;
          const a = at(fx, fy), b = at(fx + 0.2, fy), ww = b[0] - a[0], wh = hh * 0.13;
          jag([a, b, [b[0] + dx * 0.13, b[1] - wh], [a[0] + dx * 0.13, a[1] - wh]], PAPER, id, m * 0.003);
          if (hau) {
            blob(a[0] + ww * 0.5, a[1] - wh * 0.3, ww * 0.3, wh * 0.52, INK, id, 9, 0.1);
            const o2 = blink(id);
            ctx.fillStyle = PAPER;
            for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(a[0] + ww * (0.5 + e * 0.11), a[1] - wh * 0.42, ww * 0.055, wh * 0.11 * o2, 0, 0, TAU); ctx.fill(); }
          }
        }
        if (glass) { // a shop window; what runs in it is not him
          const a = at(0.1, 0.5), b = at(0.9, 0.5), c = at(0.9, 0.08), d = at(0.1, 0.08);
          jag([a, b, c, d], PAPER, i + 77, m * 0.004);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.lineTo(...d);
          ctx.clip();
          row(a[0], a[1], d[0] + wd * 0.5, d[1], 5, 1.1, hh * 0.3, BLUE, i + 78, hh * 0.012);
          fiend(manX - m * 0.01, gy - (1 - bob) * m * 0.012, mirror, { open: 1, dir: 1, seed: 2 });
          ctx.restore();
          continue;
        }
        // the doorway, carved away; something stands in it
        const dw = wd * 0.26, dh = H * 0.36, dxx = x + wd * (0.3 + 0.3 * rnd(i, seed + 8));
        jag([[dxx, gy], [dxx + dw * 0.05, gy - dh], [dxx + dw * 0.55, gy - dh * 1.14], [dxx + dw, gy - dh], [dxx + dw, gy]], PAPER, i + 60, m * 0.003);
        if (rnd(i, seed + 9) < haunt * 1.15) fiend(dxx + dw * 0.45, gy, dh / 3.9, { open: blink(i + 300), dir: rnd(i, 4) < 0.5 ? 1 : -1, seed: i });
      }
    };
    // paper ground with ink hatching that slides past
    const ground = (gy, scroll, col = PAPER, hatch = INK) => {
      ctx.fillStyle = col;
      ctx.fillRect(-w, gy, w * 3, h * 2);
      ctx.fillStyle = hatch;
      ctx.beginPath();
      for (let r = 0; r < 5; r++) {
        const y = gy + (h - gy) * (0.08 + 0.2 * r), gap = w * (0.09 + 0.03 * r), sc = scroll * (1 + r * 0.25);
        const i0 = Math.floor((sc - w * 0.6) / gap);
        for (let i = i0; i < i0 + 2.4 * w / gap; i++) {
          if (rnd(i, r + 20) < 0.3) continue;
          nick(i * gap - sc + rnd(i, r) * gap * 0.5, y + (rnd(i, r + 9) - 0.5) * m * 0.02, Math.PI + (rnd(i, r + 2) - 0.5) * 0.2, gap * (0.3 + 0.5 * rnd(i, r + 4)), m * 0.004 * (1 + r * 0.3));
        }
      }
      ctx.fill();
      row(-w * 0.5, gy + m * 0.004, w * 1.5, gy + m * 0.004, 26, Math.PI / 2, m * 0.02, hatch, 71 + Math.floor(scroll / (w * 0.2)), m * 0.004);
    };

    // ---------- shot: the street, side on ----------
    const GY = h * 0.76, S = m * 0.05;
    const streetShot = () => {
      const speed = [0, 0.03, 0, 0, 0.1, 0.11, 0.1, 0.07, 0, 0][ch];
      let scroll = step * speed * w;
      if (ch === 7) scroll = (Math.floor(beatAt(7)) + 10 * smooth(0, 0.42, u)) * speed * w;
      const running = ch >= 4 && ch <= 6 ? 1 : ch === 7 ? 1 - smooth(0.3, 0.42, u) : 0;
      let mx = w * [0.42, 0.42, 0.3, 0.45, 0.44, 0.42, 0.42, 0.5, 0.5, 0.5][ch];
      let dir = 1;
      if (ch === 3) dir = Math.floor(bar / 2) % 2 ? -1 : 1; // looking one way, then the other
      if (ch === 7) { mx = w * lerp(0.36, 0.56, smooth(0, 0.45, u)); if (u > 0.45) dir = -1; }
      const lean = [0.5, 0.6 + 0.5 * u, 1, 1.2, 1.5, 1.6, 1.5, 1.7, 1, 1][ch];
      const haunt = [0, 0, 0, smooth(0, 0.8, u) * 0.95, 0.55, 0.5, 0.4, 0.8, 1, 1][ch];
      const tilt = ch >= 4 ? (run.i % 2 ? 0.055 : -0.055) : ch === 3 ? 0.025 * (run.i % 2 ? 1 : -1) : 0;
      const headY = GY - 2.7 * S;
      let cam = { z: 1.02 + 0.05 * run.u, x: 0.5, y: 0.5, r: tilt };
      if (view === 'close') cam = { z: 2.5 + 0.25 * run.u, x: mx / w + 0.02, y: headY / h + 0.03, r: -tilt * 0.8 + 0.03 };
      if (view === 'low') cam = { z: 1.7, x: mx / w + 0.06, y: (GY - 4.2 * S) / h - 0.05 * run.u, r: -0.1 };
      if (view === 'doors') cam = { z: 2.1, x: lerp(0.2, 0.8, run.u), y: (GY - h * 0.1) / h, r: 0.03 };
      if (view === 'far') cam = { z: 2.2 + 1.2 * smooth(0, 1, run.u), x: 0.86, y: (GY - h * 0.07) / h, r: 0 };
      if (view === 'roofs') cam = { z: 1.2, x: 0.5, y: 0.4, r: 0.05 * (run.i % 2 ? 1 : -1) };
      if (view === 'glass') cam = { z: 1.55 + 0.1 * run.u, x: mx / w + 0.03, y: (GY - h * 0.15) / h, r: tilt * 0.6 };
      cam.x += (Math.sin(t * 0.9) * 0.006 + (running ? (rnd(Math.floor(bar * 2), 5) - 0.5) * 0.012 : 0)) / cam.z;
      cam.y += ((1 - bob) * 0.008 * (0.4 + running)) / cam.z;
      const punch = 1 + 0.035 * down;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(cam.z * punch, cam.z * punch);
      ctx.rotate(cam.r);
      ctx.translate(-cam.x * w, -cam.y * h);

      sky(w * 0.76 - scroll * 0.02 % (w * 0.3), h * 0.16);
      houses(scroll * 0.55 + w * 0.07, GY, h * 0.62, BLUE, 100, { lean: lean * 0.8, detail: 0 });
      const glass = ch === 6 ? 1 : 0;
      houses(scroll, GY, h * 0.5, INK, 200, { haunt, lean, glass, manX: mx, mirror: S * 1.05 });
      ground(GY, scroll);

      // his shadow, longer every sleepless night, then with a will of its own
      const sl = S * (2 + 5 * smooth(0.02, 0.3, p)) * (ch >= 4 ? 0.7 : 1);
      jag([[mx - S * 0.6, GY + S * 0.1], [mx + S * 0.6, GY + S * 0.1], [mx - sl * 0.75, GY + sl * 0.26 + S * 0.25], [mx - sl, GY + sl * 0.22]], BLUE, 5 + boil, S * 0.08);
      if (ch === 1 && u > 0.5) { ctx.fillStyle = PAPER; for (const e of [0, 1]) { ctx.beginPath(); ctx.ellipse(mx - sl * (0.8 + e * 0.07), GY + sl * 0.215 + S * 0.1, S * 0.06, S * 0.035 * blink(7), -0.2, 0, TAU); ctx.fill(); } }

      if (ch === 2) { // the first one, far down the street
        const dxx = w * (0.9 - 0.035 * Math.min(4, li) - 0.01 * Math.floor(chBeats / 2));
        blob(dxx, GY - S * 1.3, S * 1.5, S * 2.3, PAPER, 21 + boil, 14, 0.16);
        fiend(dxx, GY, S * 0.72, { open: clamp(chBeats / 6) * blink(1), dir: -1, seed: 1 });
      }
      if (ch === 4 || ch === 7) { // on the ground behind him, closing
        const n = ch === 7 ? 7 : 3;
        for (let k = 0; k < n; k++) {
          const lag = ch === 7 ? lerp(0.75, 0.15 + 0.065 * k, smooth(0.08, 0.75, u)) : 0.42 + 0.07 * k - 0.05 * u;
          fiend(mx - w * lag - (1 - (k % 2 ? bob : 1 - bob)) * 0, GY + (k % 3) * S * 0.25 - (k % 2 ? bob : 1 - bob) * S * 0.25, S * (1.05 + 0.12 * (k % 3)), { rim: BLUE, open: 1, reach: ch === 7 ? 0.25 * u : 0.3, dir: 1, seed: k + 3 });
        }
      }
      if (ch === 5 || ch === 4 && u > 0.6) { // keeping pace along the roofs
        for (let k = 0; k < 5; k++) {
          const sx = mx + w * (-0.36 + 0.2 * k) + Math.sin(bar * 0.4 + k) * w * 0.02;
          const i = Math.floor((sx + scroll) / bw), ry = GY - houseH(i, 200, h * 0.5) - h * 0.012;
          const hop = (k % 2 ? bob : 1 - bob) * S * 0.5;
          fiend(sx, ry - hop, S * 0.95, { rim: BLUE, open: 1, reach: 0.2, dir: 1, seed: k + 11 });
        }
      }
      if (ch === 7) { // the wall where the street ends
        const wx = w * 0.72;
        jag([[wx, GY], [wx - w * 0.05, -h * 0.5], [w * 1.9, -h * 0.5], [w * 1.9, GY]], BLUE, 91, m * 0.012);
        for (let r = 0; r < 9; r++) row(wx + w * 0.01, GY - h * (0.02 + r * 0.11), w * 1.5, GY - h * (0.03 + r * 0.11), 9, (r % 2 ? 0.05 : -0.05), w * 0.045, r % 3 ? INK : PAPER, 92 + r, m * 0.004);
        row(wx - w * 0.004, GY, wx - w * 0.05, -h * 0.4, 16, 0, w * 0.025, PAPER, 99, m * 0.004);
      }

      // the hat: falling in chapter 3, then left where it fell
      if (ch === 3 && !hatOn) {
        const k = hatK, land = 1 - Math.abs(Math.cos(clamp(k * 1.25) * Math.PI * 1.5)) * (1 - clamp(k * 1.25)) ;
        const hx = mx - S * (0.3 + 2.6 * k), hy = lerp(headY, GY, clamp(k * 1.6) ** 2 * land);
        const rot = k < 1 ? -k * 7 : 0.12;
        hatShape(ctx, hx, hy + S * 0.12, S * 1.12, PAPER, rot);
        hatShape(ctx, hx, hy, S, INK, rot);
      }
      man(mx, GY - (ch === 1 ? (1 - bob) * S * 0.1 : 0), S, { runs: running, dir });
      ctx.restore();
    };

    // ---------- shot: first person, down the street (or back up it) ----------
    const alley = (o = {}) => {
      const { scroll = 0, wall = 0, fiends = [], doors = 0, sway = 0, lean = 1, brim = 0, shoulder = 0 } = o;
      const vx = w * (0.5 + sway), vy = h * 0.4 + (1 - bob) * h * 0.012;
      const RW = w * 0.5, GH = h * 0.62;
      sky(vx + w * 0.17, h * 0.13, m * 0.05);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, vy, w, h);
      const fl = Math.floor(scroll), fr = scroll - fl;
      ctx.fillStyle = INK; // the paving, gouged toward the vanishing point
      ctx.beginPath();
      for (let k = 1; k <= 8; k++) for (let j = -3; j <= 3; j++) {
        const z = k - fr + 0.1 + 0.5 * rnd((k + fl) * 9 + j, 1);
        if (z < 0.45 || (wall && z > wall)) continue;
        const x = vx + ((j + (rnd(k + fl, j + 5) - 0.5) * 0.6) / 3.3) * RW / z, y = vy + GH / z;
        nick(x, y, Math.atan2(vy - y, vx - x), (h * 0.1) / z, (m * 0.006) / z);
      }
      ctx.fill();
      if (wall) {
        const z = wall, x0 = vx - (RW / z) * 1.5, x1 = vx + (RW / z) * 1.5, y1 = vy + GH / z, y0 = vy - (GH * 3.4) / z;
        jag([[x0, y1], [x0 + (x1 - x0) * 0.03, y0], [x1, y0], [x1, y1]], BLUE, 81, m * 0.01);
        for (let r = 0; r < 10; r++) row(x0, lerp(y1, y0, (r + 0.5) / 10), x1, lerp(y1, y0, (r + 0.5) / 10), 12, r % 2 ? 0.06 : -0.06, (x1 - x0) * 0.05, r % 3 === 1 ? PAPER : INK, 82 + r, ((x1 - x0) * 0.006));
      }
      for (let k = 8; k >= 1; k--) {
        const idx = k + fl, zn = Math.max(0.3, k - fr), zf0 = k - fr + 1;
        if (wall && zn >= wall) continue;
        const zf = wall ? Math.min(zf0, wall) : zf0;
        for (const sd of [-1, 1]) {
          const H = 1.2 + 1.3 * rnd(idx, sd + 5), ln = (rnd(idx, sd + 8) - 0.25) * 0.3 * lean * (1 + 0.25 * beat);
          const X = (z, fy) => vx + (sd * RW) / z - (sd * ln * GH * fy) / z, Y = (z, fy) => vy + (GH * (1 - fy)) / z;
          const col = (idx + (sd > 0 ? 1 : 0)) % 2 ? INK : BLUE;
          jag([[X(zn, 0), Y(zn, 0)], [X(zn, H), Y(zn, H)], [X(zf, H * 0.93), Y(zf, H * 0.93)], [X(zf, 0), Y(zf, 0)]], col, idx * 2 + sd, m * 0.006);
          row(X(zn, H * 0.97), Y(zn, H * 0.97), X(zn, 0.1), Y(zn, 0.1), 8, sd > 0 ? Math.PI : 0, (-sd * (X(zn, 0) - X(zf, 0))) * -0.16 * sd * sd + Math.abs(X(zn, 0) - X(zf, 0)) * 0.0, PAPER, idx + sd);
          row(X(zn, H * 0.97), Y(zn, H * 0.97), X(zn, 0.1), Y(zn, 0.1), 8, sd > 0 ? Math.PI : 0, Math.abs(X(zn, 0) - X(zf, 0)) * 0.16, PAPER, idx + sd);
          row(X(zn, H), Y(zn, H), X(zf, H * 0.93), Y(zf, H * 0.93), 5, Math.PI / 2, (GH * 0.16) / zn, col === INK ? BLUE : PAPER, idx + sd + 3);
          if (k - fr < 0.55 || zf !== zf0) continue;
          const za = k - fr + 0.3, zb = k - fr + 0.68, zm = (za + zb) / 2;
          // a doorway cut out of the wall, and an upper window
          jag([[X(za, 0), Y(za, 0)], [X(za, 1.3), Y(za, 1.3)], [X(zb, 1.3), Y(zb, 1.3)], [X(zb, 0), Y(zb, 0)]], PAPER, idx + 30, m * 0.002);
          if (rnd(idx, sd + 11) < doors) fiend(vx + (sd * RW * 0.99) / zm, vy + GH / zm, (GH / zm) * 0.3, { open: blink(idx + sd), dir: -sd, seed: idx });
          if (H > 1.9) {
            jag([[X(za, 1.6), Y(za, 1.6)], [X(za, 2.0), Y(za, 2.0)], [X(zb, 2.0), Y(zb, 2.0)], [X(zb, 1.6), Y(zb, 1.6)]], PAPER, idx + 40, m * 0.002);
            if (rnd(idx, sd + 12) < doors) { const ex = (X(za, 1.8) + X(zb, 1.8)) / 2, ey = (Y(za, 1.8) + Y(zb, 1.8)) / 2, r = (GH / zm) * 0.07; blob(ex, ey + r, r * 1.6, r * 2.2, INK, idx, 8, 0.1); ctx.fillStyle = PAPER; for (const e of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ex + e * r * 0.55, ey + r * 0.4, r * 0.28, r * 0.42, 0, 0, TAU); ctx.fill(); } }
          }
        }
      }
      for (const d of [...fiends].sort((a, b) => b.z - a.z)) {
        const y = vy + GH / d.z, s = (GH / d.z) * 0.31, x = vx + (d.lat * RW * 0.8) / d.z;
        jag([[x - s, y], [x + s, y], [x + s * 2.6, y + s * 0.9], [x + s * 0.4, y + s * 0.8]], BLUE, 61 + boil, s * 0.08);
        if (d.halo) blob(x, y - s * 1.7, s * 1.9, s * 2.6, PAPER, 62 + boil, 14, 0.16);
        fiend(x, y - (d.hop || 0) * s * 0.3, s, { rim: d.z < 5 && !d.halo ? BLUE : null, open: d.open ?? 1, reach: d.reach || 0, dir: d.lat > 0 ? -1 : 1, seed: d.seed || 0 });
      }
      if (brim) { // the underside of his own hat across the top of what he sees
        const by = h * 0.1 + (1 - bob) * h * 0.012;
        jag([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, by + h * 0.05], [w * 0.5, by - h * 0.02], [-w * 0.1, by + h * 0.05]], BLUE, 13, m * 0.008);
        row(-w * 0.05, by + h * 0.05, w * 0.5, by - h * 0.02, 16, 1.45, h * 0.035, PAPER, 12, m * 0.005);
        row(w * 0.5, by - h * 0.02, w * 1.05, by + h * 0.05, 16, 1.7, h * 0.035, PAPER, 11, m * 0.005);
        row(w * 0.05, by + h * 0.02, w * 0.5, by - h * 0.035, 9, -1.4, h * 0.05, PAPER, 14, m * 0.004);
        row(w * 0.5, by - h * 0.035, w * 0.95, by + h * 0.02, 9, -1.7, h * 0.05, PAPER, 15, m * 0.004);
      }
      if (shoulder) { // looking back over his own shoulder
        const b = (1 - bob) * m * 0.03;
        const sh = (g) => [[w * 0.58 - g, h * 1.1], [w * 0.66 - g, h * 0.66 + b - g], [w * 0.78, h * 0.5 + b - g], [w * 0.93, h * 0.47 + b - g], [w * 1.1, h * 0.55 + b - g], [w * 1.1, h * 1.1]];
        jag(sh(m * 0.018), PAPER, 16, m * 0.01);
        jag(sh(0), INK, 16, m * 0.01);
        row(w * 0.7, h * 0.66 + b, w * 0.63, h * 0.98, 6, 0.2, m * 0.07, PAPER, 17, m * 0.006);
        row(w * 0.8, h * 0.56 + b, w * 1.0, h * 0.62 + b, 5, 1.2, m * 0.06, BLUE, 18, m * 0.006);
        if (split > 0.3) { ctx.strokeStyle = PAPER; ctx.lineWidth = m * 0.006; ctx.beginPath(); const q = sh(m * (0.05 + 0.02 * Math.sin(t * 3.1))); q.slice(0, 5).forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x - m * 0.03, y)); ctx.stroke(); }
      }
    };

    // ---------- inserts ----------
    const lowGround = (scroll) => { // a camera on the paving stones
      const gy = h * 0.34;
      sky(w * 0.2, h * 0.02, m * 0.05);
      houses(scroll * 0.5, gy, h * 0.6, BLUE, 300, { lean: 0.8, detail: 0 });
      ground(gy, scroll);
      return gy;
    };
    const feetShot = () => {
      const fast = ch >= 4, scroll = step * w * (fast ? 0.3 : 0.12);
      const gy = lowGround(scroll), fy = h * 0.74;
      if (fast) for (let k = 0; k < 4; k++) eyes(w * (0.07 + 0.1 * k) + Math.sin(bar + k) * w * 0.01, gy - h * (0.07 + 0.05 * (k % 2)) - (k % 2 ? bob : 1 - bob) * h * 0.02, m * 0.014, blink(k + 20));
      const ph = bar * Math.PI, amp = fast ? 0.2 : 0.1;
      for (const pass of [0, 1]) {
        const g = pass ? 0 : m * 0.02, col = pass ? INK : PAPER;
        const flap = Math.sin(ph) * h * 0.03;
        jag([[w * 0.3 - g, -h * 0.1], [w * 0.74 + g, -h * 0.1], [w * 0.7 + g, h * 0.3 + g - flap], [w * 0.56, h * 0.36 + g], [w * 0.42, h * 0.3 + g], [w * (fast ? 0.14 : 0.3) - g, h * 0.38 + flap + g]], col, 23 + boil, m * 0.012);
        for (const sd of [0, 1]) {
          const a = ph + sd * Math.PI, fx = w * 0.52 + Math.sin(a) * w * amp, lift = Math.max(0, Math.cos(a)) * h * (fast ? 0.16 : 0.07);
          const kx = w * 0.52 + Math.sin(a) * w * amp * 0.4 + w * 0.03, ky = h * 0.5 - lift * 0.5;
          ctx.strokeStyle = col;
          ctx.lineWidth = m * 0.075 + g * 2;
          ctx.lineJoin = 'bevel';
          ctx.beginPath();
          ctx.moveTo(w * 0.52 + (sd ? 1 : -1) * w * 0.03, h * 0.2);
          ctx.lineTo(kx, ky);
          ctx.lineTo(fx, fy - lift - m * 0.04);
          ctx.stroke();
          jag([[fx - m * 0.05 - g, fy - lift - m * 0.07 - g], [fx + m * 0.06, fy - lift - m * 0.075 - g], [fx + m * 0.15 + g, fy - lift + g * 0.5], [fx - m * 0.05 - g, fy - lift + g * 0.5]], col, 24 + sd, m * 0.004);
        }
      }
      row(w * 0.5, h * 0.22, w * 0.55, h * 0.36, 4, Math.PI / 2 + 0.2, m * 0.05, PAPER, 25, m * 0.005);
      blob(w * 0.52, fy + m * 0.015, w * 0.16, m * 0.018, BLUE, 26 + boil, 12, 0.2);
      row(w * 0.3, fy, w * 0.44, fy - h * 0.04, 4, Math.PI + 0.3, w * 0.05 * (0.5 + beat), INK, 27 + Math.floor(bar), m * 0.004); // grit kicked back
    };
    const eyesShot = () => {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      if (ch === 2) { // the first pair, opening
        eyes(w * 0.5 + Math.sin(t * 0.7) * w * 0.01, h * 0.46, m * 0.13, 0.15 + 0.85 * smooth(0, 0.5, run.u), 1 + beat, 3);
        return;
      }
      const n = ch === 3 ? 6 + Math.floor(run.u * 10) : ch === 8 ? 16 + Math.floor(u * 14) : 9;
      for (let i = 0; i < n; i++) {
        const big = i < 3;
        const x = w * (0.08 + 0.84 * rnd(i, 61 + run.i)), y = h * (0.12 + 0.72 * rnd(i, 62 + run.i));
        const r = m * (big ? 0.07 : 0.018 + 0.03 * rnd(i, 63)) * (1 + 0.08 * beat);
        eyes(x + Math.sin(t + i) * w * 0.006, y, r, blink(i + run.i * 7), big ? 0.8 + beat : 0, i);
      }
      for (let r = 0; r < 4; r++) row(0, h * (0.1 + 0.27 * r), w, h * (0.16 + 0.27 * r), 14, 0.2, w * 0.05, BLUE, 64 + r + run.i, m * 0.004);
    };
    const hatInsert = () => {
      const gy = lowGround(0);
      const coda = ch === 9, k = coda ? 1 : clamp(run.u * 1.5), s = m * 0.23;
      const fall = clamp(k * 1.5), bnc = k > 0.66 ? Math.abs(Math.sin((k - 0.66) * 9)) * (1 - k) * h * 0.4 : 0;
      const x = w * lerp(0.74, 0.46, k), y = lerp(-h * 0.1, h * 0.76, fall * fall) - bnc;
      const rot = k < 1 ? (1 - k) * -6 + 0.14 : 0.14 + Math.sin(bar * Math.PI) * 0.02;
      jag([[x - s * 1.1, h * 0.77], [x + s * 1.1, h * 0.77], [x - s * 1.2, h * 0.9], [x - s * 2.8, h * 0.88]], BLUE, 33 + boil, m * 0.01);
      hatShape(ctx, x, y + s * 0.07, s * 1.1, PAPER, rot);
      hatShape(ctx, x, y, s, INK, rot);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      row(-s * 0.7, -s * 0.06, -s * 0.05, -s * 0.5, 5, 0.9, s * 0.2, PAPER, 34, s * 0.018);
      row(s * 0.1, -s * 0.45, s * 0.7, -s * 0.08, 4, 2.3, s * 0.16, BLUE, 35, s * 0.018);
      ctx.restore();
      if (!coda) { // he is already turning away, two outlines
        man(w * 0.2 - k * w * 0.03, gy + h * 0.1, m * 0.075, { dir: -1 });
        for (let i = 0; i < 5; i++) eyes(w * (0.4 + 0.12 * i), gy - h * (0.08 + 0.06 * (i % 2)), m * 0.012, blink(i + 40));
      } else row(w * 0.1, h * 0.6, w * 0.9, h * 0.66, 7, 0.1, w * 0.08 * (0.6 + 0.4 * bob), INK, 36 + Math.floor(bar / 2), m * 0.004); // only the wind
    };
    const puddleShot = () => {
      const scroll = step * w * 0.18;
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ground(-h * 0.1, scroll);
      const cx = w * 0.5, cy = h * 0.62;
      blob(cx, cy, w * 0.4, h * 0.3, BLUE, 44, 20, 0.1);
      blob(cx, cy + h * 0.01, w * 0.37, h * 0.26, INK, 45, 20, 0.1);
      // above, his legs go by; below, in the water, it is not him
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, w * 0.36, h * 0.25, 0, 0, TAU);
      ctx.clip();
      ctx.translate(cx + Math.sin(bar * Math.PI) * w * 0.02, h * 0.3);
      ctx.scale(1, -1);
      fiend(0, h * 0.07, m * 0.14, { rim: PAPER, open: 1, reach: 0.3, seed: 4 });
      ctx.restore();
      for (let r = 0; r < 3; r++) { // rings spreading from each footfall
        const k = (fb + r / 3) % 1;
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; nick(cx + Math.cos(a) * w * 0.34 * k, h * 0.42 + h * 0.16 * k + Math.sin(a) * h * 0.1 * k, a + Math.PI / 2, w * 0.03 * (1 - k), m * 0.004); }
        ctx.fill();
      }
      const ph = bar * Math.PI;
      jag([[w * 0.3, -h * 0.1], [w * 0.7, -h * 0.1], [w * 0.64, h * 0.12 - Math.sin(ph) * h * 0.02], [w * 0.36, h * 0.16 + Math.sin(ph) * h * 0.02]], INK, 46 + boil, m * 0.012);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.06;
      ctx.beginPath();
      for (const sd of [0, 1]) { const a = ph + sd * Math.PI; ctx.moveTo(w * 0.5, h * 0.1); ctx.lineTo(w * 0.5 + Math.sin(a) * w * 0.12, h * 0.33 - Math.max(0, Math.cos(a)) * h * 0.08); }
      ctx.stroke();
    };

    // ---------- shot: the ring, in the dead end ----------
    const ringR = ch === 8 ? lerp(1, 0.3, clamp((Math.floor(chBeats) + smooth(0, 0.35, chBeats % 1)) / 42)) : 0.44 + 0.012 * bob;
    const dark = ch === 8 ? smooth(0.15, 0.95, u) : 0.55;
    const ringShot = () => {
      const cx = w * 0.5, cy = h * 0.66, s0 = m * 0.055;
      const tight = li % FR.length === 3;
      const z = (tight ? 1.35 : 1.03) + 0.05 * run.u + 0.03 * down + (ch === 8 ? 0.3 * smooth(0.5, 1, u) : 0.45);
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(z, z);
      ctx.rotate(tight ? 0.08 : ch === 8 ? Math.sin(bar * Math.PI * 0.25) * 0.02 : 0);
      ctx.translate(-cx, -cy);
      const wallCol = mix(BLUE, INK, dark);
      jag([[w * 0.14, -h * 0.3], [w * 0.86, -h * 0.3], [w * 0.78, h * 0.5], [w * 0.22, h * 0.5]], wallCol, 71, m * 0.01);
      for (let r = 0; r < 6; r++) row(w * 0.2, h * (0.02 + r * 0.085), w * 0.8, h * (0.03 + r * 0.085), 10, r % 2 ? 0.06 : -0.06, w * 0.04, r % 2 ? INK : mix(PAPER, INK, dark), 72 + r, m * 0.004);
      jag([[-w * 0.4, h * 1.4], [-w * 0.4, -h * 0.4], [w * 0.2, -h * 0.4], [w * 0.25, h * 0.52], [w * 0.05, h * 1.4]], INK, 73, m * 0.012);
      jag([[w * 1.4, h * 1.4], [w * 1.4, -h * 0.4], [w * 0.82, -h * 0.4], [w * 0.74, h * 0.52], [w * 0.95, h * 1.4]], INK, 74, m * 0.012);
      row(w * 0.21, -h * 0.1, w * 0.25, h * 0.5, 9, Math.PI, w * 0.03, mix(PAPER, INK, dark * 0.8), 75, m * 0.004);
      row(w * 0.8, -h * 0.1, w * 0.745, h * 0.5, 9, 0, w * 0.03, mix(PAPER, INK, dark * 0.8), 76, m * 0.004);
      jag([[w * 0.25, h * 0.5], [w * 0.74, h * 0.5], [w * 0.98, h * 1.4], [w * 0.02, h * 1.4]], mix(BLUE, INK, dark * 0.85), 77, m * 0.008);
      // the last of the light, the paper they have not yet covered
      const rx = ringR * w * 0.4, ry = rx * 0.42;
      blob(cx, cy, rx * 0.96 + s0, ry * 0.96 + s0 * 0.5, PAPER, 78 + boil, 22, 0.1);
      ctx.fillStyle = INK;
      ctx.beginPath();
      for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + Math.floor(bar) * 0.11; nick(cx + Math.cos(a) * rx * 0.95, cy + Math.sin(a) * ry * 0.95, a + Math.PI, rx * 0.22 * (0.5 + rnd(i, 79)), m * 0.004); }
      ctx.fill();
      // eyes in the dark beyond the ring: more of them as it closes
      const extra = Math.floor((ch === 8 ? smooth(0.2, 1, u) : 0.75) * 34);
      for (let i = 0; i < extra; i++) {
        const sd = i % 2 ? 1 : -1, k = rnd(i, 80);
        const x = cx + sd * w * (0.3 + 0.2 * rnd(i, 81)) * (0.55 + 0.6 * k), y = h * (0.05 + 0.9 * rnd(i, 82));
        if (Math.hypot((x - cx) / (rx + s0 * 3), (y - cy + s0 * 2) / (ry + s0 * 4)) < 1) continue;
        eyes(x, y, m * (0.007 + 0.008 * rnd(i, 83)), blink(i + 50));
      }
      const N = 16, ds = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + 0.196, d = 1 + 0.3 * Math.sin(a);
        if (Math.sin(a) > 0.9) continue; // the gap we watch him through
        ds.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, s: s0 * d * 1.12, a, i });
      }
      ds.sort((a, b) => a.y - b.y);
      const kneel = ch === 9 ? 1 : smooth(0.86, 1, u);
      let drawn = false;
      const hero = () => { man(cx, cy + s0 * 0.5, s0 * 1.45, { kneel, dir: ch === 8 && kneel < 0.5 && Math.floor(bar / 2) % 2 ? -1 : 1 }); drawn = true; };
      for (const d of ds) {
        if (!drawn && d.y > cy + s0 * 0.5) hero();
        const stepHop = ch === 8 ? Math.sin(Math.min(1, fb * 2.2) * Math.PI) * d.s * 0.18 * (d.i % 2 ? 1 : 0.6) : 0;
        const front = Math.sin(d.a) > 0.3;
        fiend(d.x, d.y - stepHop, d.s, { rim: front ? BLUE : null, back: front, open: ch === 9 ? blink(d.i + 70) : 0.7 + 0.5 * beat, reach: ch === 8 ? 0.12 * u : 0, dir: d.x < cx ? 1 : -1, seed: d.i });
      }
      if (!drawn) hero();
      ctx.restore();
    };
    const ringPov = () => { // through his eyes: they stand all around, nearer on every beat
      const close = ch === 8 ? 1 - (ringR - 0.3) / 0.7 : 0.92;
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      const pan = Math.sin(run.u * Math.PI - Math.PI / 2) * w * 0.05;
      jag([[-w * 0.1, h * 1.1], [w * 0.14, h * (0.7 + 0.12 * close)], [w * 0.86, h * (0.7 + 0.12 * close)], [w * 1.1, h * 1.1]], mix(PAPER, BLUE, close * 0.7), 85 + boil, m * 0.01);
      for (let r = 0; r < 3; r++) row(0, h * (0.1 + 0.2 * r), w, h * (0.14 + 0.2 * r), 12, 0.15, w * 0.05, BLUE, 86 + r + Math.floor(bar), m * 0.004);
      for (let i = 0; i < 8; i++) fiend(w * (0.03 + i * 0.135) + pan * 0.6, h * (0.78 + 0.06 * close), m * (0.07 + 0.05 * close), { col: BLUE, open: blink(i + 80), seed: i + 20, dir: i < 4 ? 1 : -1 });
      for (let i = 0; i < 7; i++) {
        const hop = ch === 8 ? Math.sin(Math.min(1, fb * 2.2) * Math.PI) * m * 0.02 * (i % 2 ? 1 : 0.5) : 0;
        fiend(w * (0.08 + i * 0.14) + pan, h * (0.9 + 0.16 * close) - hop, m * (0.11 + 0.1 * close) * (1 + 0.12 * rnd(i, 87)), { rim: BLUE, open: ch === 9 ? blink(i + 90) : 0.8 + 0.5 * beat, reach: 0, seed: i + 30, dir: i < 3 ? 1 : -1 });
      }
    };

    // ---------- the cut ----------
    if (view === 'ring') ringShot();
    else if (view === 'ringpov') ringPov();
    else if (view === 'eyes') eyesShot();
    else if (view === 'feet') feetShot();
    else if (view === 'hat') hatInsert();
    else if (view === 'puddle') puddleShot();
    else if (view === 'pov' || view === 'back') {
      const sway = Math.sin(t * 0.8) * 0.02 + (ch >= 4 ? (rnd(Math.floor(bar * 2), 7) - 0.5) * 0.03 : 0);
      if (ch === 1) alley({ scroll: step * 0.3, sway, lean: 0.8 + 0.6 * u, brim: 1 });
      if (ch === 2) alley({ scroll: 0, sway, lean: 1.1, brim: 1, fiends: [{ lat: 0.1, z: 4.8 - 0.6 * Math.min(3, li) - 0.3 * Math.floor(chBeats / 2 % 3), halo: 1, open: blink(2), seed: 1 }] });
      if (ch === 3) alley({ scroll: 0, sway: sway + Math.sin(run.u * Math.PI * 2) * 0.05, lean: 1.4, doors: 1, brim: hatOn ? 1 : 0, fiends: [{ lat: 0.1, z: 4.2, seed: 1 }, { lat: -0.5, z: 6, seed: 2 }, { lat: 0.6, z: 5.2, seed: 3 }] });
      if (ch >= 4 && ch <= 6) { // looking back while running: they come on, in step
        const fs = [];
        for (let k = 0; k < 6; k++) fs.push({ lat: -0.8 + 0.33 * k + Math.sin(bar * 0.5 + k) * 0.08, z: 2.1 + (k * 1.7) % 3.1 - 0.5 * run.u + 0.25 * beat, hop: k % 2 ? bob : 1 - bob, reach: 0.4, seed: k });
        alley({ scroll: -step * 0.9, sway, lean: 1.6, doors: 0.7, fiends: fs, shoulder: 1 });
      }
      if (ch === 7 && view === 'pov') alley({ scroll: step * 0.9 * (1 - smooth(0.25, 0.45, u)), sway, lean: 1.8, wall: lerp(7, 2.1, smooth(0, 0.45, u)) - 0.15 * (1 - bob) });
      if (ch === 7 && view === 'back') { // turning round: the street behind is full
        const fs = [];
        for (let k = 0; k < 9; k++) fs.push({ lat: -0.9 + 0.225 * k, z: lerp(6, 1.7, smooth(0, 1, u)) + (k * 1.3) % 2.2 - 0.12 * Math.floor(chBeats % 4), hop: k % 2 ? bob : 1 - bob, reach: 0.2, seed: k });
        alley({ scroll: 0, sway: sway * 0.5, lean: 1.8, doors: 1, fiends: fs, shoulder: u < 0.5 ? 1 : 0 });
      }
    } else streetShot();
    if (view === 'close' && ch >= 8) { // his face-height shot inside the ring: only him and eyes
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      blob(w * 0.5, h * 0.62, w * (0.3 - 0.12 * dark), h * (0.5 - 0.15 * dark), mix(PAPER, BLUE, 0.15), 88 + boil, 20, 0.13);
      const n = 10 + Math.floor(dark * 10);
      for (let i = 0; i < n; i++) {
        const sd = i % 2 ? 1 : -1, x = w * (0.5 + sd * (0.26 + 0.2 * rnd(i, 89))) , y = h * (0.1 + 0.8 * rnd(i, 90));
        eyes(x, y, m * (0.02 + 0.02 * rnd(i, 91)) * (1 + 0.1 * beat), blink(i + 95), i < 2 ? 0.7 : 0, i);
      }
      const kn = ch === 9 ? 1 : 0;
      man(w * 0.5 + Math.sin(bar * Math.PI) * m * 0.006 * (1 - kn), h * (1.04 - 0.08 * kn), m * 0.2, { kneel: kn, dir: ch === 8 && Math.floor(bar) % 2 ? -1 : 1 });
    }

    // ---------- the print itself: flecks where the ink did not take, a ragged margin ----------
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = w * rnd(i, 200 + boil), y = h * rnd(i, 210 + boil);
      nick(x, y, rnd(i, 220) * TAU, m * (0.004 + 0.012 * rnd(i, 230)), m * 0.0025);
    }
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    for (let i = 0; i < 50; i++) nick(w * rnd(i, 240 + boil), h * rnd(i, 250 + boil), rnd(i, 260) * TAU, m * (0.004 + 0.008 * rnd(i, 270)), m * 0.002);
    ctx.fill();
    const e = m * 0.022, j = m * 0.006;
    jag([[0, 0], [w, 0], [w, e], [0, e * 0.8]], PAPER, 301 + boil, j);
    jag([[0, h], [0, h - e], [w, h - e * 0.8], [w, h]], PAPER, 302 + boil, j);
    jag([[0, 0], [e, 0], [e * 0.8, h], [0, h]], PAPER, 303 + boil, j);
    jag([[w, 0], [w, h], [w - e, h], [w - e * 0.8, 0]], PAPER, 304 + boil, j);
    row(e, e * 0.6, w - e, e * 0.6, 14, 0.1, m * 0.03, INK, 305 + boil, m * 0.003); // chatter left by the gouge
    row(e, h - e * 0.5, w - e, h - e * 0.5, 14, Math.PI - 0.1, m * 0.03, BLUE, 306 + boil, m * 0.003);

    // a fresh sheet pulled as each chapter opens; a slip of the block on every cut
    const open = Math.exp(-chSec * 4);
    if (ch > 0 && open > 0.02) {
      ctx.fillStyle = PAPER;
      ctx.globalAlpha = 0.55 * open;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (run.hit > 0.08 && chBeats > 1) {
      ctx.fillStyle = INK;
      ctx.globalAlpha = run.hit * 0.7;
      const y = (1 - run.hit) * h * 1.3 - h * 0.15;
      jag([[0, y], [w, y - h * 0.04], [w, y + h * 0.05], [0, y + h * 0.07]], INK, 310 + run.i, m * 0.01);
      ctx.globalAlpha = 1;
    }
  },
};
