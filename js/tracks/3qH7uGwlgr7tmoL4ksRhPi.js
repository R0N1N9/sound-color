// Jaga Jaga — Victony, Babyboy AV. A life already out of place: messed up, in disorder.
// STYLE: cut-paper collage printed out of register. Every shape is a torn or scissor-cut
// piece of paper with a white paper edge and a small drop shadow, inked flat in black,
// cyan-blue, slate blue and plum on off-white stock; each ink layer sits a few pixels off
// the one under it, like a cheap two-colour print, and the registration slips further as
// the film heats up.
// STORY: an ordinary room where the cup, the chair, the door, the window and the floor
// each slip a little further out of place on every bar, and he keeps setting them straight.
// It spills outdoors: the street, the SUV parked crooked, bills and letters blowing about.
// The slipping gets faster than he can fix, the whole collage comes apart into loose paper
// around him, and when the pieces settle, not quite right, a small bottle of pills stands
// on the table: the thing he hopes will help. The film ends on that bottle.
//   0 the room is pasted down, piece by piece (title)   1 the cup slips, the chair tips
//   2 cup, chair, door, window: one after another        3 the floor itself tilts
//   4 out the door, a crooked street                     5 the SUV parked crooked; he shoves it straight
//   6 bills and letters in the wind                      7 room and street slip faster than he can fix
//   8 the collage comes apart around him (climax)        9 it settles, not quite right; the bottle
import { rnd, mix, soul, suv, TAU, smooth, lerp, clamp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.43, 0.53, 0.63, 0.72, 0.88];
const HEAT = [0.2, 0.35, 0.5, 0.62, 0.55, 0.6, 0.78, 0.92, 1, 0.22];
const RUN = [8, 8, 8, 8, 8, 8, 4, 4, 4, 8];
const HOLD = [4, 4, 4, 4, 4, 4, 4, 2, 2, 4]; // beats he spends on each thing
const MAG = [0, 0.85, 0.95, 1.05, 0.9, 1, 1, 1.25, 1, 0]; // how far things slip
const RESID = [0, 0, 0, 0.08, 0.05, 0.05, 0.2, 0.5, 0.5, 0]; // how much stays wrong after he fixes it
const FRAMES = [
  ['wide', 'high', 'close'],
  ['wide', 'insert', 'close', 'pov'],
  ['wide', 'close', 'insert', 'low', 'pov'],
  ['low', 'pov', 'wide', 'insert', 'close'],
  ['wide', 'close', 'low', 'high'],
  ['wide', 'insert', 'pov', 'close', 'low'],
  ['wide', 'pov', 'close', 'high', 'low'],
  ['wide', 'insert', 'close', 'low', 'pov', 'high'],
  ['wide', 'close', 'spin', 'pov', 'high', 'low'],
  ['wide', 'close', 'table'],
];
// the things he goes between in each chapter:
// 0 cup 1 chair 2 door 3 window | 15 lamp post 16 mailbox 17 SUV
const ROUND = [[0], [0, 1], [0, 1, 2, 3], [3, 0, 2, 1], [16, 15, 17], [17, 15], [16, 17, 15], [0, 3, 1, 2], [0], [0]];
const SCENE = ['room', 'room', 'room', 'room', 'street', 'street', 'street', 'both', 'both', 'room'];
// the order the room is pasted down in the title
const ORDER = { 7: 0, 8: 1, 3: 2, 20: 3, 2: 3.6, 5: 4.6, 1: 5.6, 0: 6.6, 4: 7.6, 6: 8.6 };

const K = '#141216', CY = '#349fcb', SL = '#5872a5', PL = '#381a30';
const STOCK = '#e7dfce', PAPER = '#f7f2e7', SHADOW = '#2a1830';
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#1a141c', accent: '#349fcb', scrim: '#f1ebdd' },
  style: { fps: 12, overlay: 'riso', grade: 'contrast(1.04)', type: 'caps', kick: 0.6 },
  acts: [
    act(1, 'Everything has a place. Nothing stays in it.'),
    act(2, 'Straighten one thing and another slips.'),
    act(3, 'Even the floor will not hold still.'),
    act(4, 'It follows you out the door.'),
    act(5, 'Parked crooked. Of course it is.'),
    act(6, 'Bills, letters, all of it in the wind.'),
    act(7, 'It slips faster than you can fix it.'),
    act(8, 'Then the whole thing comes loose at once.'),
    act(9, 'It settles, not quite right. One small bottle you hope will help.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const down = f.down ?? 0, energy = f.energy ?? 0.7, len = f.len ?? 226, bpm = f.bpm ?? 103.5;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * energy);
    const run = every(f, RUN[ch]);
    const startBeat = (MARKS[ch] * len * bpm) / 60;
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const FR = FRAMES[ch];
    let view = FR[li % FR.length];
    if (ch === 9 && u > 0.6) view = 'bottle';
    const chBeats = Math.max(0, bar - startBeat);
    const chSec = (chBeats * 60) / bpm;
    const bob = bounce(f);
    const nb = Math.floor(bar);
    const FY = h * 0.76; // the floor line
    const scene = SCENE[ch];

    // ---------- the print: how far the inks sit off each other ----------
    const regA = rnd(Math.floor(bar / 4), 5) * TAU;
    const regM = m * (0.006 + 0.013 * heat * heat) * (1 + 0.6 * beat);
    const rx = Math.cos(regA) * regM, ry = Math.sin(regA) * regM;
    const sh = m * 0.007, ed = m * 0.0045;

    // ---------- paper helpers ----------
    const path = (pts, ox = 0, oy = 0) => {
      ctx.beginPath();
      for (let k = 0; k < pts.length; k++) ctx[k ? 'lineTo' : 'moveTo'](pts[k][0] + ox, pts[k][1] + oy);
      ctx.closePath();
    };
    // one piece of paper: shadow, white edge, then two inks out of register
    const piece = (pts, ink, { under = CY, edge = 1, lift = 1, shd = 1 } = {}) => {
      if (shd) {
        ctx.globalAlpha = 0.26;
        ctx.fillStyle = SHADOW;
        path(pts, sh * lift, sh * 1.4 * lift);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = ctx.strokeStyle = PAPER;
      ctx.lineJoin = 'round';
      ctx.lineWidth = ed * 2 * edge;
      path(pts);
      ctx.fill();
      if (edge) ctx.stroke();
      if (!ink) { // bare paper: a faint cut line so it reads against the stock
        ctx.strokeStyle = 'rgb(40 24 48 / 0.28)';
        ctx.lineWidth = Math.max(0.6, m * 0.0016);
        ctx.stroke();
        return;
      }
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = under;
      path(pts, rx, ry);
      ctx.fill();
      ctx.fillStyle = ink;
      path(pts, -rx * 0.4, -ry * 0.4);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    };
    // ink printed straight onto whatever is under it, no paper of its own
    const flat = (pts, ink, alpha = 1) => {
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = ink;
      path(pts, rx * 0.7, ry * 0.7);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
    const quad = (ox, oy, bw, bh, seed, j = 0.07) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], k) => [
      ox + (sx * bw / 2) * (1 + (rnd(seed, k) - 0.5) * j * 2),
      oy + (sy * bh / 2) * (1 + (rnd(seed, k + 7) - 0.5) * j * 2),
    ]);
    const torn = (pts, seed, amp, step) => {
      const out = [];
      let c = 0;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(L / step));
        for (let q = 0; q < n; q++) {
          const tt = q / n, j = q ? (rnd(seed, c) - 0.5) * amp : 0;
          out.push([a[0] + dx * tt - (dy / L) * j, a[1] + dy * tt + (dx / L) * j]);
          c++;
        }
      }
      return out;
    };
    const disc = (ox, oy, r, seed, n = 13, j = 0.14) => {
      const out = [];
      for (let k = 0; k < n; k++) {
        const a = (k / n) * TAU, rr = r * (1 + (rnd(seed, k) - 0.5) * j * 2);
        out.push([ox + Math.cos(a) * rr, oy + Math.sin(a) * rr]);
      }
      return out;
    };
    const tf = (pts, T, sc = 1) => {
      const c = Math.cos(T.r) * sc, s = Math.sin(T.r) * sc;
      return pts.map(([x, y]) => [T.x + x * c - y * s, T.y + x * s + y * c]);
    };
    const strip = (x0, y0, x1, y1, wd) => {
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * wd / 2, ny = (dx / L) * wd / 2;
      return [[x0 + nx, y0 + ny], [x1 + nx * 0.7, y1 + ny * 0.7], [x1 - nx * 0.7, y1 - ny * 0.7], [x0 - nx, y0 - ny]];
    };

    // ---------- the slipping ----------
    const ids = ROUND[ch], N = ids.length, hold = HOLD[ch], C = N * hold;
    const ci = Math.floor(chBeats / hold) % N, cu = (chBeats / hold) % 1;
    const curId = ids[ci], prevId = chBeats < hold ? curId : ids[(ci - 1 + N) % N];
    const moveEnd = hold === 2 ? 0.4 : 0.5;
    // a value that jumps to somewhere new on every bar
    const drift = (k) => {
      const B = Math.floor(bar / 4), fr = bar / 4 - B;
      return (lerp(rnd(k, B - 1), rnd(k, B), smooth(0, 0.2, fr)) - 0.5) * 2;
    };
    // how far out of place a thing is: it slips a step further each beat until he gets to it
    const slipOf = (id) => {
      if (ch === 0) return 0;
      if (ch === 9) return 0.3 * (0.4 + 0.6 * rnd(id, 41)) + 0.012 * beat;
      const idx = ids.indexOf(id);
      if (idx < 0 || ch === 8) return (0.3 + 0.35 * Math.abs(drift(id + 30))) * heat;
      const q = (((chBeats - hold * (idx + 1)) % C) + C) % C;
      const steps = Math.floor(q) + smooth(0, 0.3, q % 1);
      const r = RESID[ch];
      let v = r + (1 - r) * (steps / C);
      if (q > C - 1) v = lerp(v, r, smooth(0.1, 0.5, q - (C - 1)));
      return v * MAG[ch];
    };
    // the collage coming apart (0 pasted down, 1 loose in the air)
    let SC = 0;
    if (ch === 7) SC = 0.05 * u + 0.02 * beat * u;
    if (ch === 8) SC = clamp(smooth(0, 0.3, u) * (0.93 + 0.07 * beat));
    if (ch === 9) SC = 1 - smooth(0, 0.28, u);
    const swirl = (nb + smooth(0, 0.45, bar - nb)) * 0.21;
    const at = (id, hx, hy, r = 0) => {
      let x = hx, y = hy;
      if (ch === 0) { // pasted down one piece at a time
        const a = smooth(0, 1, (chBeats - (ORDER[id] ?? 0) * 1.3) / 1.1);
        y -= (1 - a) * h * 1.25;
        r += (1 - a) * (rnd(id, 3) - 0.5) * 1.8;
      }
      const street = id >= 10 && id < 20;
      const s = street && ch === 9 ? 1 : SC;
      if (s > 0.001) {
        const out = street && ch === 9 ? 1 + 5 * smooth(0, 0.26, u) : 1; // the street blows away for good
        const a = rnd(id, 91) * TAU + swirl * (rnd(id, 93) < 0.5 ? 1 : -0.7);
        const R = m * (0.26 + 0.34 * rnd(id, 92)) * out;
        x = lerp(x, w * 0.5 + Math.cos(a) * R * 1.5, s);
        y = lerp(y, h * 0.48 + Math.sin(a) * R * 0.85, s);
        r += s * ((rnd(id, 94) - 0.5) * 5 + swirl * 2.4 * (rnd(id, 95) - 0.5));
      }
      r += (rnd(id, nb) - 0.5) * 0.05 * beat * heat;
      return { x, y, r };
    };
    const big = 1 - 0.72 * (ch === 9 ? Math.max(SC, 0) : SC); // the big sheets shrink as they fly, so he stays in view

    // where things live (for the camera and for where he stands)
    const HOME = {
      0: [w * 0.52, FY - m * 0.25], 1: [w * 0.3, FY - m * 0.16], 2: [w * 0.87, FY - m * 0.25], 3: [w * 0.17, h * 0.36],
      15: [w * 0.45, FY - m * 0.3], 16: [w * 0.68, FY - m * 0.16], 17: [w * 0.2, FY - m * 0.1],
    };
    const STAND = {
      0: w * 0.52 + m * 0.28, 1: w * 0.3 - m * 0.17, 2: w * 0.87 - m * 0.22, 3: w * 0.17 + m * 0.03,
      15: w * 0.45 - m * 0.12, 16: w * 0.68 + m * 0.13, 17: w * 0.2 + m * 0.3,
    };
    const reach = {}; // where his hand goes for each thing, filled in as they are drawn

    // the man
    const ms = m * (ch === 8 ? 0.075 + 0.04 * smooth(0, 0.15, u) : ch === 9 ? 0.075 + 0.04 * (1 - smooth(0, 0.25, u)) : 0.075);
    let mx = lerp(STAND[prevId], STAND[curId], smooth(0, moveEnd, cu));
    let moving = N > 1 && cu < moveEnd && chBeats >= hold;
    let mdir = Math.sign(STAND[curId] - STAND[prevId]) || 1;
    if (ch === 8) { mx = w * 0.5 + m * 0.03 * Math.sin(bar * Math.PI / 2); moving = false; }
    if (ch === 9) { mx = lerp(w * 0.5, w * 0.52 - m * 0.3, smooth(0.04, 0.28, u)); moving = u > 0.04 && u < 0.28; mdir = -1; }
    if (ch === 4 && chBeats < 4) { mx = lerp(-m * 0.1, mx, smooth(0, 4, chBeats)); moving = true; mdir = 1; }
    const floorRot = ch === 3 ? drift(8) * 0.075 : drift(8) * 0.02 * heat;
    const my = FY + m * 0.03 - (moving ? bob * m * 0.022 : (1 - bob) * m * 0.004 * (0.5 + heat));
    const bottle = [w * 0.52 + m * 0.085, FY - m * 0.218];

    // ---------- camera ----------
    const home = ch === 8 ? [w * 0.5, h * 0.5] : HOME[curId];
    let cam = { z: 0.94 + 0.04 * run.u, x: w * 0.5, y: h * 0.5, r: 0 };
    if (view === 'close') cam = { z: 2.0 + 0.25 * run.u, x: mx, y: FY - m * 0.14, r: 0 };
    if (view === 'insert') cam = { z: 2.3 + 0.15 * run.u, x: home[0] + m * 0.03 * (run.u - 0.5), y: home[1], r: 0.03 };
    if (view === 'pov') cam = { z: 1.9, x: home[0], y: home[1] + (1 - bob) * m * 0.012, r: Math.sin(bar * Math.PI / 2) * 0.03 };
    if (view === 'low') cam = { z: 1.45, x: lerp(mx, w * 0.5, 0.5), y: FY - m * 0.1, r: -0.08 };
    if (view === 'high') cam = { z: 1.22 + 0.06 * run.u, x: w * 0.5, y: h * 0.42, r: 0.06 };
    if (view === 'spin') cam = { z: 1.35, x: w * 0.5, y: h * 0.5, r: (run.u - 0.5) * 0.7 };
    if (view === 'table') cam = { z: 1.8 + 0.2 * run.u, x: w * 0.5, y: FY - m * 0.18, r: 0 };
    if (view === 'bottle') {
      const k = smooth(0.6, 1, u);
      cam = { z: lerp(2.6, 4.2, k), x: bottle[0] - m * 0.03 * (1 - k), y: bottle[1] - m * 0.045, r: 0 };
    }
    cam.r += drift(50) * 0.05 * heat * (view === 'bottle' ? 0.2 : 1);
    cam.x += Math.sin(t * 0.37) * m * 0.01 / cam.z;
    cam.y += Math.cos(t * 0.29) * m * 0.008 / cam.z;
    const punch = 1 + 0.035 * down * heat;

    // ---------- the stock ----------
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = STOCK;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgb(60 40 50 / 0.1)'; // paper fibres
    ctx.lineWidth = Math.max(0.6, m * 0.0015);
    ctx.beginPath();
    for (let k = 0; k < 70; k++) {
      const x = rnd(k, 11) * w, y = rnd(k, 12) * h, a = rnd(k, 13) * TAU, L = m * (0.01 + 0.025 * rnd(k, 14));
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.z * punch, cam.z * punch);
    ctx.rotate(cam.r);
    ctx.translate(-cam.x, -cam.y);

    // ---------- the street ----------
    const drawStreet = () => {
      let T = at(19, w * 0.5, h * 0.36, drift(19) * 0.03 * heat);
      piece(tf(torn(quad(0, 0, w * 1.06, h * 0.84, 60, 0.02), 61, m * 0.014, m * 0.05), T, big), mix(CY, PAPER, 0.86), { under: mix(SL, PAPER, 0.9) });
      // the sun, with a ring of halftone dots, sinking a notch on each bar
      T = at(10, w * 0.76, h * 0.2 + Math.abs(drift(10)) * m * 0.08 * heat, bar * 0.1);
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * TAU + nb * 0.2;
        flat(disc(T.x + Math.cos(a) * m * 0.13, T.y + Math.sin(a) * m * 0.13, m * (0.008 + 0.005 * beat), k, 6, 0), SL, 0.8);
      }
      piece(tf(disc(0, 0, m * 0.085, 62), T), CY, { under: PL });
      // two clouds, torn from bare paper, pushed along by the beat
      for (let k = 0; k < 2; k++) {
        T = at(21 + k, ((0.2 + k * 0.45 + swirl * 0.03) % 1.2 - 0.1) * w, h * (0.14 + k * 0.1), 0.05 * drift(21 + k));
        piece(tf(torn(quad(0, 0, m * 0.26, m * 0.06, 63 + k, 0.2), 65 + k, m * 0.016, m * 0.03), T), null);
      }
      // houses, each leaning its own way
      const H = [[0.07, 0.25, 0.34, K, PL], [0.33, 0.2, 0.47, SL, K], [0.585, 0.24, 0.3, PL, CY], [0.93, 0.23, 0.42, K, SL]];
      H.forEach(([hx, ww, hh, ink, roof], k) => {
        const id = 11 + k;
        T = at(id, w * hx, FY + m * 0.01, drift(id) * 0.2 * heat);
        ww *= m; hh *= m;
        piece(tf(quad(0, -hh / 2, ww, hh, 70 + k), T), ink, { under: k % 2 ? PL : CY });
        const TR = { x: T.x, y: T.y, r: T.r + drift(id + 40) * 0.12 * heat };
        piece(tf([[-ww * 0.62, -hh * 0.98], [ww * 0.04, -hh - ww * 0.42], [ww * 0.62, -hh * 0.98]], TR), roof, { under: SL });
        for (let q = 0; q < 4; q++) {
          const lit = rnd(id * 9 + q, Math.floor(bar / 2)) < 0.5;
          piece(tf(quad((q % 2 - 0.5) * ww * 0.46, -hh * (0.72 - 0.3 * Math.floor(q / 2)), ww * 0.2, ww * 0.22, 80 + k * 4 + q), T), lit ? mix(CY, PAPER, 0.3) : null, { shd: 0, edge: 0.6, under: mix(SL, PAPER, 0.4) });
        }
      });
      // the road
      T = at(18, w * 0.5, FY + h * 0.17, drift(18) * 0.025 * heat);
      piece(tf(torn(quad(0, 0, w * 1.1, h * 0.36, 66, 0.02), 67, m * 0.014, m * 0.05), T, big), K, { under: CY });
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = PAPER;
        path(tf(quad((k - 3) * w * 0.15, h * 0.03, w * 0.07, m * 0.014, 90 + k, 0.15), T, big));
        ctx.fill();
      }
      // lamp post
      let sv = slipOf(15);
      T = at(15, w * 0.45, FY + m * 0.02, sv * 0.5);
      piece(tf(quad(0, -m * 0.27, m * 0.02, m * 0.54, 100), T), K);
      piece(tf(quad(m * 0.05, -m * 0.53, m * 0.12, m * 0.018, 101), T), K, { shd: 0 });
      piece(tf(disc(m * 0.1, -m * 0.495, m * (0.028 + 0.006 * beat), 102, 9), T), CY, { under: PL });
      reach[15] = tf([[0, -m * 0.2]], T)[0];
      // mailbox, spilling letters
      sv = slipOf(16);
      T = at(16, w * 0.68, FY + m * 0.02, -sv * 0.75);
      piece(tf(quad(0, -m * 0.07, m * 0.018, m * 0.15, 103), T), K);
      piece(tf(quad(0, -m * 0.18, m * 0.12, m * 0.08, 104), T), CY, { under: PL });
      flat(tf(quad(0, -m * 0.19, m * 0.07, m * 0.01, 105), T), K);
      piece(tf(quad(m * 0.065, -m * 0.235, m * 0.012, m * 0.06, 106), T), PL, { shd: 0, edge: 0.5 });
      reach[16] = tf([[0, -m * 0.2]], T)[0];
      // the SUV, nose up on the kerb; it creeps further every beat
      sv = slipOf(17);
      T = at(17, w * 0.2, FY + m * 0.045, -(0.05 + sv * 0.3));
      const sU = m * 0.043;
      ctx.save();
      ctx.translate(T.x - sv * m * 0.03, T.y);
      ctx.rotate(T.r);
      ctx.globalAlpha = 0.26;
      suv(ctx, sh, sh * 1.4, sU, SHADOW);
      ctx.globalAlpha = 1;
      for (let k = 0; k < 6; k++) suv(ctx, Math.cos(k * TAU / 6) * ed * 1.3, Math.sin(k * TAU / 6) * ed * 1.3, sU, PAPER);
      ctx.globalCompositeOperation = 'multiply';
      suv(ctx, rx * 1.3, ry * 1.3, sU, CY);
      suv(ctx, -rx * 0.4, -ry * 0.4, sU, K, { glass: PAPER, spin: sv * 2 });
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      piece(tf(quad(m * 0.02, -m * 0.105, m * 0.075, m * 0.035, 107, 0.12), { x: T.x - sv * m * 0.03, y: T.y, r: T.r }), mix(CY, PAPER, 0.25), { shd: 0, edge: 0.4, under: SL });
      reach[17] = tf([[m * 0.19, -m * 0.09]], T)[0];
    };

    // ---------- the room ----------
    const drawRoom = () => {
      // the wall, a torn sheet of pale slate with printed stripes; in chapter 7 it slides off the street behind
      const off = ch === 7 ? smooth(0, 1, u) : 0;
      let T = at(7, w * (0.5 - 0.3 * off), h * 0.36, drift(7) * 0.02 * heat - 0.1 * off);
      piece(tf(torn(quad(0, 0, w * 1.06, h * 0.84, 20, 0.02), 21, m * 0.016, m * 0.05), T, big), mix(SL, PAPER, 0.88), { under: mix(CY, PAPER, 0.88) });
      for (let k = 0; k < 9; k++) flat(tf(quad((k - 4) * w * 0.118, 0, m * 0.012, h * 0.76, 22 + k, 0.1), T, big), mix(CY, PAPER, 0.5), 0.8);
      // the floor
      T = at(8, w * 0.5, FY + h * 0.17, floorRot);
      piece(tf(torn(quad(0, 0, w * 1.1, h * 0.36, 32, 0.02), 33, m * 0.016, m * 0.05), T, big), PL, { under: SL });
      for (let k = 0; k < 6; k++) flat(tf(quad((k - 2.5) * w * 0.18, -h * 0.05 + (k % 2) * h * 0.09, w * 0.1, m * 0.008, 34 + k, 0.2), T, big), mix(SL, PAPER, 0.2), 0.9);
      // window: the frame stays, almost; the panes show a cyan day
      let sv = slipOf(3);
      T = at(3, w * 0.17, h * 0.33 + sv * m * 0.14, sv * 0.42);
      piece(tf(quad(0, 0, m * 0.27, m * 0.31, 40), T), K);
      for (let q = 0; q < 4; q++) piece(tf(quad((q % 2 - 0.5) * m * 0.125, (Math.floor(q / 2) - 0.5) * m * 0.145, m * 0.1, m * 0.12, 41 + q), T), mix(CY, PAPER, 0.2), { under: SL, shd: 0, edge: 0.5 });
      reach[3] = tf([[m * 0.05, m * 0.14]], T)[0];
      // a picture that never hangs straight
      T = at(4, w * 0.67, h * 0.27, drift(4) * 0.5 * heat + 0.06);
      piece(tf(quad(0, 0, m * 0.18, m * 0.14, 46), T), PL, { under: CY });
      piece(tf(quad(0, 0, m * 0.135, m * 0.095, 47), T), null, { shd: 0, edge: 0 });
      flat(tf([[-m * 0.06, m * 0.04], [-m * 0.01, -m * 0.03], [m * 0.02, m * 0.01], [m * 0.04, -m * 0.012], [m * 0.062, m * 0.04]], T), CY);
      // door: the black frame holds, the slab slides out of it
      sv = slipOf(2);
      T = at(20, w * 0.87, FY + m * 0.02, 0.01);
      piece(tf(quad(0, -m * 0.25, m * 0.25, m * 0.52, 50, 0.03), T), K);
      T = at(2, w * 0.87 + sv * m * 0.07, FY + m * 0.02, sv * 0.24);
      piece(tf(quad(0, -m * 0.24, m * 0.2, m * 0.47, 51, 0.04), T), SL, { under: PL, lift: 1 + sv * 2 });
      flat(tf(quad(0, -m * 0.34, m * 0.13, m * 0.16, 52), T), mix(PL, PAPER, 0.5), 0.5);
      piece(tf(disc(-m * 0.065, -m * 0.22, m * 0.016, 53, 8), T), null, { shd: 0 });
      reach[2] = tf([[-m * 0.065, -m * 0.22]], T)[0];
      // the lamp, swinging with the bar
      T = at(6, w * 0.44, -h * 0.03, Math.sin(bar * Math.PI / 2) * 0.1 * (0.5 + heat));
      const ly = h * 0.26;
      flat(tf([[-m * 0.06, ly + m * 0.07], [m * 0.06, ly + m * 0.07], [m * 0.24, h * 0.86], [-m * 0.24, h * 0.86]], T), CY, 0.14 + 0.05 * beat);
      flat(tf(quad(0, ly / 2, m * 0.006, ly, 54, 0), T), K);
      piece(tf([[-m * 0.028, ly], [m * 0.028, ly], [m * 0.075, ly + m * 0.075], [-m * 0.075, ly + m * 0.075]], T), K);
      // chair, tipping over backwards
      sv = slipOf(1);
      T = at(1, w * 0.3 - m * 0.05, FY + m * 0.03, -sv * 0.95);
      piece(tf(quad(0, -m * 0.075, m * 0.022, m * 0.15, 55), T), SL, { under: PL });
      piece(tf(quad(m * 0.1, -m * 0.075, m * 0.022, m * 0.15, 56), T), SL, { under: PL });
      piece(tf(quad(-m * 0.004, -m * 0.26, m * 0.03, m * 0.22, 57), T), SL, { under: PL });
      piece(tf(quad(m * 0.05, -m * 0.155, m * 0.14, m * 0.032, 58), T), SL, { under: PL });
      reach[1] = tf([[0, -m * 0.34]], T)[0];
      // table
      T = at(5, w * 0.52, FY + m * 0.03, drift(5) * 0.05 * heat);
      piece(tf(quad(-m * 0.14, -m * 0.105, m * 0.026, m * 0.21, 110), T), K);
      piece(tf(quad(m * 0.14, -m * 0.105, m * 0.026, m * 0.21, 111), T), K);
      piece(tf(quad(0, -m * 0.23, m * 0.38, m * 0.036, 112, 0.04), T), K);
      // cup, sliding for the edge, steam and all
      sv = slipOf(0);
      const cx0 = ch === 9 ? -m * 0.1 : -m * 0.06;
      T = at(0, w * 0.52 + cx0 + sv * m * 0.2, FY - m * 0.218, sv * 0.7);
      for (let k = 0; k < 2; k++) {
        const life = (bar * 0.5 + k * 0.5) % 1;
        ctx.globalAlpha = 1 - life;
        piece(tf(quad((k - 0.5) * m * 0.02 + Math.sin(life * 5 + k) * m * 0.008, -m * (0.085 + 0.07 * life), m * 0.01, m * 0.035, 113 + k, 0.3), T), null, { shd: 0, edge: 0 });
        ctx.globalAlpha = 1;
      }
      piece(tf(disc(m * 0.034, -m * 0.034, m * 0.02, 115, 8), T), CY, { under: PL, shd: 0 });
      piece(tf([[-m * 0.034, -m * 0.068], [m * 0.034, -m * 0.066], [m * 0.024, 0], [-m * 0.025, 0]], T), CY, { under: PL });
      flat(tf(quad(0, -m * 0.04, m * 0.058, m * 0.012, 116), T), K, 0.9);
      reach[0] = tf([[m * 0.02, -m * 0.05]], T)[0];
      // the bottle of pills, set down in the coda
      if (ch === 9 && u > 0.28) {
        const a = smooth(0.28, 0.4, u), land = Math.exp(-Math.max(0, u - 0.4) * 40);
        const B = { x: bottle[0], y: bottle[1] - (1 - a) * m * 0.3, r: 0.07 - (1 - a) * 0.5 + 0.012 * beat };
        const bs = 1 + 0.06 * land * a;
        piece(tf(quad(0, -m * 0.048, m * 0.062, m * 0.096, 120, 0.03), B, bs), null, { lift: 1 + (1 - a) * 4 });
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = PL;
        path(tf(quad(0, -m * 0.044, m * 0.062, m * 0.044, 121, 0.03), B, bs), rx * 1.2 + m * 0.003, ry * 1.2 + m * 0.002);
        ctx.fill();
        ctx.fillStyle = CY;
        path(tf(quad(0, -m * 0.044, m * 0.062, m * 0.044, 121, 0.03), B, bs));
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = PAPER;
        for (let k = 0; k < 2; k++) { path(tf(quad(-m * 0.004 * k, -m * (0.052 - k * 0.014), m * (0.04 - 0.012 * k), m * 0.006, 122 + k, 0), B, bs)); ctx.fill(); }
        piece(tf(quad(0, -m * 0.108, m * 0.046, m * 0.026, 124, 0.04), B, bs), K, { shd: 0, edge: 0.6 });
        reach[9] = [B.x - m * 0.02, B.y - m * 0.06];
      }
    };

    // ---------- bills and letters ----------
    const letter = (T, sc, i) => {
      const lw = m * 0.09 * sc, lh = m * 0.058 * sc;
      piece(tf(quad(0, 0, lw, lh, 200 + i, 0.05), T), null, { lift: 1.5 });
      if (i % 2) { // an envelope: flap and a stamp
        ctx.strokeStyle = K;
        ctx.lineWidth = Math.max(0.7, m * 0.003 * sc);
        ctx.beginPath();
        const q = tf([[-lw / 2, -lh / 2], [0, lh * 0.08], [lw / 2, -lh / 2]], T);
        ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]);
        ctx.stroke();
        flat(tf(quad(lw * 0.32, lh * 0.22, lw * 0.16, lh * 0.3, 230 + i), T), i % 4 === 1 ? CY : PL);
      } else { // a bill: printed lines and a total
        for (let k = 0; k < 3; k++) flat(tf(quad(-lw * 0.08, (k - 1.2) * lh * 0.24, lw * (0.7 - k * 0.12), lh * 0.08, 240 + i + k, 0), T), k ? SL : K);
        flat(tf(quad(lw * 0.26, lh * 0.3, lw * 0.3, lh * 0.16, 250 + i), T), CY);
      }
    };
    const drawLetters = (count) => {
      for (let i = 0; i < count; i++) {
        const gust = (nb + smooth(0, 0.6, bar - nb)) * 0.05 * (0.6 + rnd(i, 1)) + rnd(i, 2);
        const life = gust % 1;
        const T = {
          x: (life * 1.3 - 0.15) * w,
          y: h * (0.14 + 0.64 * rnd(i, 3)) + Math.sin(bar * Math.PI * 0.5 + i * 1.7) * m * 0.05,
          r: bar * (rnd(i, 4) - 0.5) * 1.8 + i,
        };
        letter(T, 0.8 + 0.5 * rnd(i, 5), i);
      }
    };
    // loose scraps of the four inks, for when it all comes apart
    const drawScraps = (count) => {
      const inks = [K, CY, SL, PL, null];
      for (let i = 0; i < count; i++) {
        const a = rnd(i, 61) * TAU + swirl * (i % 2 ? 1.3 : -0.9), R = m * (0.12 + 0.7 * rnd(i, 62)) * (0.3 + 0.7 * SC);
        const T = { x: w * 0.5 + Math.cos(a) * R * 1.5, y: h * 0.48 + Math.sin(a) * R * 0.85, r: swirl * 3 * (rnd(i, 63) - 0.5) + i };
        const sz = m * (0.02 + 0.07 * rnd(i, 64)) * smooth(0.05, 0.5, SC);
        if (sz < 0.5) continue;
        const shape = i % 3 === 0 ? [[-sz, sz * 0.5], [sz * 0.2, -sz * 0.8], [sz, sz * 0.6]] : torn(quad(0, 0, sz * 2.2, sz * (0.5 + rnd(i, 65)), 300 + i, 0.2), 340 + i, sz * 0.25, sz * 0.7);
        piece(tf(shape, T), inks[i % 5], { under: inks[(i + 1) % 4], lift: 2 });
      }
    };

    // ---------- the man: the kit's ronin, cut from black paper, hat from plum ----------
    const man = (x, y, s, lean, arms) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lean);
      ctx.globalAlpha = 0.26;
      soul(ctx, sh * 1.5, sh * 2, s, SHADOW, { hat: 1, split: 0, sword: false });
      ctx.globalAlpha = 1;
      for (let k = 0; k < 8; k++) soul(ctx, Math.cos(k * TAU / 8) * ed * 1.4, Math.sin(k * TAU / 8) * ed * 1.4, s, PAPER, { hat: 1, split: 0 });
      ctx.globalCompositeOperation = 'multiply';
      soul(ctx, rx * 1.3, ry * 1.3, s, CY, { hat: 1, split: 0 });
      soul(ctx, -rx * 0.4, -ry * 0.4, s, K, { hat: 1, split: 0 });
      ctx.globalCompositeOperation = 'source-over';
      // a torn slate sash and the plum hat, pasted on top
      piece(torn([[-0.36 * s, -2.2 * s], [0.42 * s, -1.75 * s], [0.47 * s, -1.4 * s], [-0.42 * s, -1.85 * s]], 400, s * 0.06, s * 0.25), SL, { under: CY, shd: 0, edge: 0.5 });
      piece([[-1.02 * s, -2.7 * s], [0.03 * s, -3.46 * s], [1.0 * s, -2.72 * s], [0.3 * s, -2.62 * s], [-0.4 * s, -2.6 * s]], PL, { under: CY, edge: 0.7 });
      ctx.restore();
      for (const [sx, tx, ty, amt] of arms) { // arms: strips of the same black paper
        if (amt < 0.02) continue;
        const ax = x + sx * 0.3 * s, ay = y - 2.2 * s;
        let dx = tx - ax, dy = ty - ay;
        const L = Math.hypot(dx, dy) || 1, mxL = Math.min(L, s * 2.6) * amt;
        dx = (dx / L) * mxL; dy = (dy / L) * mxL;
        piece(strip(ax, ay, ax + dx, ay + dy, s * 0.26), K, { edge: 0.6, shd: 0 });
        piece(disc(ax + dx, ay + dy, s * 0.15, 410, 7), null, { shd: 0 });
      }
    };

    if (scene === 'street' || scene === 'both') if (!(ch === 9 && u > 0.3)) drawStreet();
    if (scene === 'room' || scene === 'both') drawRoom();
    if (ch === 9 && u < 0.3) drawStreet(); // the street pieces blow out of frame as the room settles
    if (ch === 9) { // a few letters left lying where they fell
      for (let i = 0; i < 4; i++) {
        const a = smooth(0.05 + i * 0.04, 0.3 + i * 0.03, u);
        letter({ x: w * [0.12, 0.38, 0.7, 0.9][i], y: lerp(-h * 0.2, FY + m * (0.09 + 0.03 * (i % 2)), a), r: i * 1.3 + (1 - a) * 4 }, 1, i);
      }
    }
    if (ch >= 7 && ch <= 9 && SC > 0.04) drawScraps(ch === 7 ? 0 : 34);

    // paper in the air (behind him when it all comes apart, so he stays in sight)
    const nLetters = [0, 0, 0, 1, 4, 7, 24, 14, 22, 0][ch];
    if (nLetters && ch === 8) drawLetters(nLetters);

    // him
    if (view !== 'pov' && !(ch === 0 && chBeats < 12)) {
      const arms = [];
      const fixing = smooth(moveEnd, moveEnd + 0.18, cu) * (1 - smooth(0.92, 1, cu));
      const target = reach[curId];
      let lean = moving ? mdir * 0.13 : Math.sin(bar * Math.PI) * 0.03 * (0.4 + heat);
      if (ch === 3) lean -= floorRot * 2.2;
      let drop = 0;
      if (ch === 0) drop = (1 - smooth(12, 13.2, chBeats)) * h * 1.2;
      if (ch >= 1 && ch <= 7 && target && N > 0 && ch !== 6) arms.push([Math.sign(target[0] - mx) || 1, target[0], target[1], fixing]);
      if (ch === 6) { // snatching at letters
        arms.push([mdir, mx + mdir * ms * 2, my - ms * (4 + 0.6 * bob), 0.9]);
        arms.push([-mdir, target[0], target[1], fixing * 0.8]);
      }
      if (ch === 7) arms.push([-(Math.sign(target[0] - mx) || 1), mx - (Math.sign(target[0] - mx) || 1) * ms * 2, my - ms * (3.6 + 0.8 * beat), 0.8]);
      if (ch === 8) {
        lean = Math.sin(bar * Math.PI / 2) * 0.16;
        for (const sx of [-1, 1]) arms.push([sx, mx + sx * ms * (1.6 + 0.5 * Math.sin(bar * Math.PI + sx)), my - ms * (3.9 + 0.7 * (sx > 0 ? bob : 1 - bob)), 0.95]);
      }
      if (ch === 9 && reach[9]) arms.push([1, reach[9][0], reach[9][1], smooth(0.28, 0.34, u) * (1 - smooth(0.42, 0.5, u))]);
      if (ch === 8 || (ch === 9 && SC > 0.05)) { // a clearing of bare paper and a cyan ring keep him in sight
        const hr = ms * (3.1 + 0.35 * beat) * smooth(0.05, 0.5, SC);
        piece(disc(mx, my - ms * 1.7, hr, 420 + (nb % 3), 16, 0.1), null, { lift: 2 });
        flat(disc(mx, my - ms * 1.7, hr * 0.86, 424, 16, 0.06), CY, 0.55 + 0.3 * beat);
        ctx.fillStyle = PAPER;
        path(disc(mx, my - ms * 1.7, hr * 0.7, 425, 16, 0.06));
        ctx.fill();
      }
      man(mx, my - drop, ms, lean, arms);
    }

    if (nLetters && ch !== 8) drawLetters(nLetters);
    ctx.restore();

    // ---------- first person: his own hands, and the brim of the hat ----------
    if (view === 'pov') {
      if (ch === 6 || ch === 8) { // paper flying straight at him
        for (let i = 0; i < 5; i++) {
          const life = (bar * 0.25 + i / 5) % 1, a = rnd(i, Math.floor(bar * 0.25 + i / 5) + 70) * TAU;
          letter({ x: w * 0.5 + Math.cos(a) * m * 0.5 * life, y: h * 0.45 + Math.sin(a) * m * 0.3 * life, r: a + life * 3 }, 0.6 + 4.5 * life * life, i);
        }
      }
      const g = clamp(smooth(moveEnd, moveEnd + 0.2, cu) * 0.7 + 0.3 * beat);
      const hs = m * 0.12;
      const mitt = [[-0.5, 1.3], [-0.56, 0.1], [-0.36, -0.75], [0.1, -0.96], [0.45, -0.6], [0.5, 0.15], [0.86, -0.2], [1.06, 0.08], [0.62, 0.8], [0.5, 1.3]];
      for (const sx of [-1, 1]) {
        const T = { x: w * 0.5 + sx * m * (0.34 - 0.13 * g), y: h * (0.9 - 0.2 * g) + bob * m * 0.012 * sx, r: sx * (0.35 - 0.2 * g) };
        const flip = (pts) => pts.map(([x, y]) => [-sx * x * hs, y * hs]);
        piece(tf(flip([[-0.62, 0.9], [0.6, 0.9], [0.9, 5], [-0.9, 5]]), T), PL, { under: SL, lift: 2 });
        piece(tf(torn(flip(mitt), 500 + sx, hs * 0.05, hs * 0.4), T), K, { lift: 2.5 });
      }
      const by = (1 - bob) * m * 0.01;
      piece(torn([[-w * 0.05, -h * 0.1], [w * 1.05, -h * 0.1], [w * 1.05, h * 0.02 + by], [w * 0.5, h * 0.105 + by], [-w * 0.05, h * 0.02 + by]], 510, m * 0.008, m * 0.06), PL, { under: CY, lift: 2 });
    }

    // ---------- printer's marks in the margin, drifting with the registration ----------
    const cm = m * 0.035, cxm = m * 0.06, cym = m * 0.06;
    ctx.lineWidth = Math.max(0.8, m * 0.0022);
    for (const [col, ox, oy] of [[CY, rx * 2, ry * 2], [K, 0, 0]]) {
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(cxm + ox, cym + oy, cm * 0.5, 0, TAU);
      ctx.moveTo(cxm + ox - cm, cym + oy); ctx.lineTo(cxm + ox + cm, cym + oy);
      ctx.moveTo(cxm + ox, cym + oy - cm); ctx.lineTo(cxm + ox, cym + oy + cm);
      ctx.stroke();
    }
    [K, CY, SL, PL].forEach((col, k) => {
      ctx.fillStyle = col;
      ctx.fillRect(w - m * (0.05 + 0.03 * (k + 1)), m * 0.035 + (k === nb % 4 ? -m * 0.008 * beat : 0), m * 0.024, m * 0.024);
    });

    // a wash of cyan as each chapter opens, and a torn strip of paper across every cut
    const open = Math.exp(-chSec * 3);
    if (ch > 0 && open > 0.02) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = CY;
      ctx.globalAlpha = 0.5 * open;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    if (run.hit > 0.05 && chBeats > 1 && view !== 'bottle') {
      const x = (1 - run.hit) * w * 1.4 - w * 0.2;
      ctx.globalAlpha = Math.min(1, run.hit * 1.5);
      piece(torn([[x, -h * 0.05], [x + m * 0.09, -h * 0.05], [x + m * 0.13, h * 1.05], [x + m * 0.02, h * 1.05]], 520 + run.i % 7, m * 0.02, m * 0.06), run.i % 2 ? CY : PL, { under: SL });
      ctx.globalAlpha = 1;
    }
  },
};
