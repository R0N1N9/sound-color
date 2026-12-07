// Can't Relate — OMAH LAY. The numbness: everyone is near and nothing gets through.
// STYLE: bare ink line on a white page. Off-white paper, one wobbly black line of uneven
// weight that boils (re-drawn a few times a second), a single plum-grey accent, and a lot
// of empty white. Everyone else is a loose line figure; he is the only solid black shape.
// STORY: friends and family talk, laugh and dance around him and their speech bubbles hold
// only scribble. He copies a smile and lifts a hand a beat late. A pane of glass stands
// between him and them; through his eyes their faces are blank ovals. Then the room and
// the people un-draw themselves on the beat until he is the only mark on the page, very
// small. Night: he lies down and his eyes stay open.
//   0 a blank page, one line, him (title)          1 the room and the people draw themselves in
//   2 they talk; the bubbles hold scribble          3 he copies a smile, lifts a hand late
//   4 they dance; he stands still                   5 a pane of glass on either side of him
//   6 through his eyes: blank ovals                 7 the furniture un-draws, piece by piece
//   8 the people un-draw, one by one                9 the only mark on a white page (climax)
//  10 night; lying down, eyes open (coda)
import { rnd, mix, soul, hat, TAU, smooth, lerp, clamp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.63, 0.73, 0.82, 0.9];
const RUN = [8, 8, 8, 8, 4, 8, 8, 8, 4, 8, 8];
// framings per chapter, cycled on the music
const FRAMES = [
  ['wide', 'close'],
  ['wide', 'right', 'left', 'close', 'wide'],
  ['wide', 'bubble', 'pov', 'left', 'close'],
  ['wide', 'close', 'pov', 'hand', 'right'],
  ['wide', 'left', 'low', 'right', 'pov', 'close', 'wide', 'right', 'low'],
  ['wide', 'pane', 'close', 'pov', 'hand'],
  ['pov', 'close', 'pov2', 'wide', 'pov'],
  ['wide', 'right', 'close', 'left', 'low'],
  ['wide', 'left', 'pov', 'right', 'close', 'wide', 'low', 'pov', 'wide'],
  ['far', 'pov', 'tiny', 'far'],
  ['night', 'eyes', 'ceiling', 'night', 'eyes'],
];
const PAPER = '#f4f4f4', SHADE = '#e6e6e6', INK = '#0b0a0c', ACC = '#423b46', GHOST = '#dedde0', GLASS = '#9a969d', NIGHT_HATCH = '#8d898f';
// the people: where they stand (fraction of width), how tall, what marks them out
const FIG = [
  { x: 0.2, s: 0.92, kind: 1 }, { x: 0.3, s: 1.02, kind: 0 }, { x: 0.385, s: 0.62, kind: 2 },
  { x: 0.625, s: 0.98, kind: 2 }, { x: 0.73, s: 0.9, kind: 4 }, { x: 0.85, s: 1.05, kind: 0 },
];
const FIG_OUT = [0, 2, 5, 4, 3, 1]; // the order they are erased in: the child goes last
const FURN_OUT = [7, 4, 2, 0, 1, 3, 6, 5];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#18151b', accent: ACC, scrim: PAPER },
  style: { fps: 10, overlay: 'paper', grade: 'contrast(1.04)', type: 'hand', kick: 0.3 },
  acts: [
    act(1, 'Everyone you love is in the room.'),
    act(2, 'They talk to you. It arrives as noise.'),
    act(3, 'You copy a smile. Your hand goes up a beat late.'),
    act(4, 'They dance. You stand where you were left.'),
    act(5, 'There is glass between you and all of them.'),
    act(6, 'From in here, their faces are empty ovals.'),
    act(7, 'The room starts to come off the page.'),
    act(8, 'One by one, the people go too.'),
    act(9, 'Then only you, small, on all that white.'),
    act(10, 'Night. You lie down. Your eyes stay open.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const beat = f.beat ?? 0, down = f.down ?? 0, len = f.len ?? 183, bpm = f.bpm ?? 136;
    const n = f.n ?? Math.floor(bar);
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const run = every(f, RUN[ch]);
    const startBeat = (MARKS[ch] * len * bpm) / 60;
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const FR = FRAMES[ch], view = FR[li % FR.length];
    const chBeats = Math.max(0, bar - startBeat);
    const sb = Math.floor(chBeats) + smooth(0, 0.5, chBeats % 1); // time that steps on the beat
    const boil = Math.floor(t * 5); // the line is re-drawn five times a second
    const U = m * 0.07, floor = h * 0.76, manX = w * 0.5;
    const paneDx = Math.max(w * 0.075, U * 1.3);
    const ghostA = ch === 7 || ch === 8 ? 1 : ch === 9 ? 1 - smooth(0, 0.45, u) : 0;

    // ---------- the ink line ----------
    // a hand-drawn stroke through pts: wobbles, changes weight along its length, and can
    // be drawn only part of the way (frac) so that lines draw and un-draw themselves
    const ink = (pts, wt, id, frac = 1, col = INK) => {
      if (frac <= 0 && ghostA <= 0) return;
      const Q = [], seg = m * 0.03, jit = m * 0.0036;
      for (let a = 0; a < pts.length - 1; a++) {
        const [x0, y0] = pts[a], [x1, y1] = pts[a + 1];
        const k = clamp(Math.ceil(Math.hypot(x1 - x0, y1 - y0) / seg), 1, 10);
        for (let j = 0; j < k; j++) Q.push([lerp(x0, x1, j / k), lerp(y0, y1, j / k)]);
      }
      Q.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
      const N = Q.length - 1;
      for (let k = 0; k <= N; k++) {
        Q[k][0] += (rnd(id * 13.7 + k, boil) - 0.5) * jit * 2;
        Q[k][1] += (rnd(id * 5.3 + k, boil + 4) - 0.5) * jit * 2;
      }
      ctx.lineCap = 'round';
      if (frac < 1 && ghostA > 0) { // what the eraser left behind
        ctx.strokeStyle = GHOST;
        ctx.globalAlpha = ghostA * (0.55 + 0.45 * beat);
        ctx.lineWidth = wt * 0.7;
        ctx.beginPath();
        Q.forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x, y));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (frac <= 0) return;
      ctx.strokeStyle = col;
      const upto = clamp(frac) * N;
      for (let k = 0; k < upto; k++) {
        const part = Math.min(1, upto - k);
        const taper = 0.45 + 0.55 * Math.min(1, (k + 0.5) / 1.5, (N - k - 0.5) / 1.5);
        ctx.lineWidth = Math.max(0.6, wt * (0.5 + 1.0 * rnd(id * 7.3 + (k >> 1), boil + 9)) * taper);
        ctx.beginPath();
        ctx.moveTo(Q[k][0], Q[k][1]);
        ctx.lineTo(lerp(Q[k][0], Q[k + 1][0], part), lerp(Q[k][1], Q[k + 1][1], part));
        ctx.stroke();
      }
    };
    // a loop drawn by hand: it overshoots and does not quite close
    const oval = (cx, cy, rx, ry, id, rot = 0) => {
      const pts = [], a0 = rnd(id, 3) * TAU;
      for (let k = 0; k <= 12; k++) {
        const a = a0 + (k / 12) * TAU * 1.06, g = 1 + 0.07 * (k / 12);
        const x = Math.cos(a) * rx * g, y = Math.sin(a) * ry * g;
        pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
      }
      return pts;
    };
    // several strokes as one drawing: frac draws them in order, and un-draws from the last
    const group = (lines, wt, id, frac, col) => {
      const N = lines.length;
      lines.forEach((L, k) => ink(L, wt, id * 10 + k, clamp(frac * N - k), col));
    };

    // ---------- what is on the page, and how much of it ----------
    const floorFrac = ch === 0 ? clamp((sb - 2) / 8) : ch < 8 ? 1 : ch === 8 ? 1 - clamp((sb - 33) / 3) : 0;
    const glassFrac = ch < 5 ? 0 : ch === 5 ? clamp((sb - 1) / 6) : ch < 8 ? 1 : ch === 8 ? 1 - clamp((sb - 30) / 3) : 0;
    const furnFrac = (k) => (ch < 1 ? 0 : ch === 1 ? clamp((sb - k * 1.5) / 3) : ch < 7 ? 1 : ch === 7 ? 1 - clamp((sb - 2 - FURN_OUT[k] * 4.5) / 4) : 0);
    const figFrac = (j) => (ch < 1 ? 0 : ch === 1 ? clamp((sb - 12 - j * 3) / 3) : ch < 8 ? 1 : ch === 8 ? 1 - clamp((sb - 1 - FIG_OUT[j] * 5) / 4) : 0);
    const turned = ch === 3 && run.u > 0.5; // they have already looked away
    const modeOf = (j) => {
      if (ch === 1) return j % 2 ? 'idle' : 'wave';
      if (ch === 2) return j % 3 ? 'talk' : 'laugh';
      if (ch === 3) return turned ? (j % 2 ? 'laugh' : 'talk') : 'wave';
      if (ch === 4) return 'dance';
      if (ch === 5) return j === 2 || j === 3 ? 'reach' : 'talk';
      if (ch === 6) return j === 3 ? 'reach' : j % 2 ? 'laugh' : 'talk';
      if (ch === 7) return j % 2 ? 'dance' : 'talk';
      return j % 2 ? 'dance' : 'laugh';
    };
    const talking = ch === 2 || ch === 3 || (ch >= 5 && ch <= 8);
    const speaker = (j) => talking && (j === Math.floor(bar / 2) % 6 || j === (Math.floor(bar / 2) * 5 + 3) % 6);
    // he is always a beat behind: the hand goes up after they have stopped waving
    const late = smooth(0.5, 0.68, run.u) * (1 - smooth(0.9, 1, run.u));
    const lift = ch === 3 ? late : ch === 5 ? 0.62 * smooth(0.3, 0.5, u) : ch === 6 || ch === 7 ? 0.62 : ch === 8 ? 0.62 * (1 - smooth(0.6, 0.9, u)) : 0;

    // a speech bubble with nothing in it but scribble, a new scribble every beat
    const bubble = (x, y, r, id, frac, tx, ty) => {
      const pop = 1 + 0.08 * beat;
      const lines = [
        oval(x, y, r * 1.35 * pop, r * pop, id),
        [[x + (tx - x) * 0.25 - r * 0.2, y + r * 0.9], [lerp(x, tx, 0.75), lerp(y, ty, 0.75)], [x + (tx - x) * 0.25 + r * 0.25, y + r * 0.85]],
      ];
      group(lines, r * 0.085, id, frac);
      for (let row = 0; row < 2; row++) {
        const pts = [];
        for (let k = 0; k < 9; k++) pts.push([x - r * 0.95 + (k / 8) * r * 1.9, y + (row - 0.5) * r * 0.7 + (rnd(k + id + row * 31, n) - 0.5) * r * 0.62]);
        ink(pts, r * 0.07, id * 3 + row + n, frac, ACC);
      }
    };

    // a line person, feet at (x, y), as tall as the man at s = U
    const person = (x, y, s, id, { mode = 'idle', frac = 1, dir = 1, kind = 0, reachTo = x } = {}) => {
      if (frac <= 0 && ghostA <= 0) return;
      const off = (id % 2) * 0.5, bb = Math.abs(Math.sin(Math.PI * (bar + off)));
      const sw = Math.sin(Math.PI * (bar + off) + id), step = Math.floor(bar + off) % 2;
      const amp = { idle: 0.04, wave: 0.05, talk: 0.06, laugh: 0.09, dance: 0.2, reach: 0.03 }[mode];
      const hop = s * { idle: 0.04, wave: 0.07, talk: 0.06, laugh: 0.15, dance: 0.32, reach: 0.03 }[mode] * bb;
      const Y = y - hop, dance = mode === 'dance';
      const hip = [x + sw * amp * s * 2, Y - 1.3 * s];
      const sh = [x - sw * amp * s * 1.5 + (mode === 'laugh' ? -dir * 0.14 * s * bb : mode === 'reach' ? dir * 0.18 * s : 0), Y - 2.4 * s];
      const hd = [sh[0] - sw * amp * s + (mode === 'laugh' ? -dir * 0.1 * s : dir * 0.04 * s), sh[1] - 0.5 * s];
      const L = [];
      for (const d of [-1, 1]) { // legs
        const kick = dance && (d > 0) === !!step;
        const foot = [x + d * 0.36 * s + (kick ? d * 0.3 * s * bb : 0), y - (dance ? hop * 0.7 : 0) - (kick ? 0.32 * s * bb : 0)];
        L.push([hip, [(hip[0] + foot[0]) / 2 + d * 0.1 * s, (hip[1] + foot[1]) / 2], foot, [foot[0] + dir * 0.2 * s, foot[1]]]);
      }
      L.push([sh, [(sh[0] + hip[0]) / 2 - dir * 0.07 * s, (sh[1] + hip[1]) / 2], hip]); // spine
      if (kind === 1) L.push([[hip[0] - 0.12 * s, hip[1] - 0.3 * s], [hip[0] - 0.55 * s, hip[1] + 0.6 * s], [hip[0] + 0.55 * s, hip[1] + 0.6 * s], [hip[0] + 0.12 * s, hip[1] - 0.3 * s]]);
      let farHand = null;
      for (const d of [-1, 1]) { // arms
        const near = d === dir;
        let el = [sh[0] + d * 0.3 * s, sh[1] + 0.5 * s], hn = [sh[0] + d * 0.4 * s + sw * 0.1 * s, sh[1] + 1.0 * s];
        if (mode === 'talk' && near) { el = [sh[0] + d * 0.45 * s, sh[1] + 0.4 * s]; hn = [sh[0] + d * 0.85 * s, sh[1] + 0.1 * s - 0.45 * s * (1 - bb)]; }
        if (mode === 'wave' && near) { el = [sh[0] + d * 0.5 * s, sh[1] - 0.2 * s]; hn = [sh[0] + d * (0.6 + 0.3 * sw) * s, sh[1] - 0.95 * s]; }
        if (mode === 'laugh') { el = [sh[0] + d * 0.45 * s, sh[1] + 0.5 * s]; hn = [sh[0] + d * 0.15 * s, sh[1] + 0.85 * s - 0.12 * s * bb]; }
        if (dance) { const up = (d > 0) === !!step ? 1 : 0.25; el = [sh[0] + d * 0.55 * s, sh[1] - 0.1 * s * up]; hn = [sh[0] + d * (0.75 + 0.2 * bb) * s, sh[1] - (0.15 + 0.95 * up) * s]; }
        if (mode === 'reach' && near) { el = [lerp(sh[0], reachTo, 0.5), sh[1] + 0.22 * s]; hn = [reachTo - d * 0.06 * s * bb, sh[1] + 0.05 * s]; }
        if (!near) farHand = hn;
        L.push([sh, el, hn]);
      }
      if (kind === 4 && !dance) L.push([farHand, [farHand[0] - dir * 0.1 * s, y]]); // a walking stick
      L.push(oval(hd[0], hd[1], 0.3 * s, 0.36 * s, id + 0.5, sw * amp));
      if (kind === 2) { // a scribble of hair
        const pts = [];
        for (let k = 0; k < 7; k++) pts.push([hd[0] - 0.32 * s + k * 0.107 * s, hd[1] - (k % 2 ? 0.5 : 0.3) * s]);
        L.push(pts);
      }
      if (mode === 'laugh') L.push([[hd[0] - dir * 0.45 * s, hd[1] - 0.5 * s], [hd[0] - dir * (0.6 + 0.15 * (1 - bb)) * s, hd[1] - (0.7 + 0.15 * (1 - bb)) * s]]);
      // the smile they offer him
      L.push([[hd[0] + dir * 0.02 * s - 0.13 * s, hd[1] + 0.08 * s], [hd[0] + dir * 0.04 * s, hd[1] + 0.2 * s], [hd[0] + dir * 0.02 * s + 0.15 * s, hd[1] + 0.06 * s]]);
      for (const e of [-1, 1]) L.push([[hd[0] + dir * 0.04 * s + e * 0.1 * s, hd[1] - 0.1 * s], [hd[0] + dir * 0.04 * s + e * 0.1 * s, hd[1] - 0.04 * s]]);
      group(L, s * 0.085, id, frac);
    };

    // the man: the one solid black shape, with a loose inked edge so he belongs to the page
    const man = (x, y, s, { arm = 0, smile = -1 } = {}) => {
      const br = Math.sin(t * 1.1) * s * 0.006;
      soul(ctx, x, y, s, INK, { hat: 1, split: 0 });
      ink([[x - 0.3 * s, y - 2.5 * s], [x - 0.62 * s, y + br], [x + 0.62 * s, y + br], [x + 0.3 * s, y - 2.5 * s]], s * 0.07, 501);
      ink([[x - 0.95 * s, y - 2.72 * s], [x, y - 3.4 * s], [x + 0.95 * s, y - 2.72 * s], [x - 0.95 * s, y - 2.72 * s]], s * 0.07, 502);
      if (arm > 0.02) {
        const a = arm * 2.3, sx = x + 0.22 * s, sy = y - 2.25 * s;
        ink([[sx, sy], [sx + 0.5 * s * Math.sin(a * 0.8), sy + 0.5 * s * Math.cos(a * 0.8)], [sx + 1.0 * s * Math.sin(a), sy + 1.0 * s * Math.cos(a)]], s * 0.17, 503);
      }
      if (smile >= 0) { // a mouth on the silhouette: it bends when theirs have gone, then drops
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = s * 0.035;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 0.15 * s, y - 2.74 * s);
        ctx.quadraticCurveTo(x, y - 2.74 * s + 0.2 * s * smile, x + 0.15 * s, y - 2.74 * s);
        ctx.stroke();
      }
    };

    // ---------- the page ----------
    ctx.globalAlpha = 1;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    const edge = ctx.createRadialGradient(w / 2, h / 2, m * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.62);
    edge.addColorStop(0, 'rgb(230 230 230 / 0)');
    edge.addColorStop(1, 'rgb(214 213 216 / 0.9)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = SHADE; // fibres in the paper; they shift a little when the sheet changes
    ctx.lineWidth = Math.max(1, m * 0.003);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < 46; k++) {
      const x = rnd(k, 11 + run.i) * w, y = rnd(k, 12 + run.i) * h, a = rnd(k, 13) * TAU, l = m * (0.01 + 0.03 * rnd(k, 14));
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    }
    ctx.stroke();

    const pov = view === 'pov' || view === 'pov2';
    const bob = Math.abs(Math.sin(Math.PI * bar));

    // ---------- coda: night, lying down, eyes open ----------
    if (ch === 10) {
      const dusk = smooth(0, 0.12, u), bodyY = floor + 1.15 * U, cx = w * 0.5 + 1.7 * U;
      const hx = cx - 2.82 * U, hy = bodyY - 0.62 * U;
      ctx.fillStyle = mix(PAPER, ACC, 0.42 * dusk);
      ctx.fillRect(0, 0, w, h);
      const hatch = (k0) => { // the dark is inked in, stroke beside stroke
        for (let k = 0; k < 44; k++) {
          const x0 = w * (-0.1 + (1.5 * k) / 44) + (rnd(k, 3) - 0.5) * m * 0.02;
          ink([[x0, -h * 0.05], [x0 - h * 0.3, h * 1.05]], m * 0.017, k0 + k, clamp(dusk * 1.6 - rnd(k, 5) * 0.6), NIGHT_HATCH);
        }
      };
      if (view === 'ceiling') {
        // through his eyes: the ceiling, the window's light across it, and lids that will not stay shut
        hatch(900);
        const slide = Math.sin(t * 0.3) * m * 0.02;
        ctx.fillStyle = 'rgb(244 244 244 / 0.72)';
        ctx.beginPath();
        for (const [fx, fy] of [[0.5, 0.2], [0.86, 0.12], [0.94, 0.5], [0.56, 0.52]]) ctx.lineTo(w * fx + slide + (rnd(fx * 9, boil) - 0.5) * m * 0.01, h * fy);
        ctx.fill();
        ink([[w * 0.68 + slide, h * 0.16], [w * 0.75 + slide, h * 0.51]], m * 0.012, 940, 1, ACC);
        ink([[w * 0.53 + slide, h * 0.36], [w * 0.9 + slide, h * 0.31]], m * 0.012, 941, 1, ACC);
        group([[[w * 0.3, -h * 0.02], [w * 0.3, h * 0.3]], oval(w * 0.3, h * 0.38, m * 0.1, m * 0.07, 942)], m * 0.008, 943, 1);
        for (let k = 0; k < 3; k++) { // the clock, heard and not seen: a tick on every beat
          const a = -0.6 + k * 0.6, r0 = m * (0.05 + 0.05 * (1 - beat)), r1 = r0 + m * 0.035;
          ink([[w * 0.12 + Math.cos(a) * r0, h * 0.72 - Math.sin(a) * r0], [w * 0.12 + Math.cos(a) * r1, h * 0.72 - Math.sin(a) * r1]], m * 0.007, 950 + k + n, 0.3 + 0.7 * beat, PAPER);
        }
        const lid = 0.3 * smooth(0, 1, (bar % 4) / 4) * (1 - beat * ((n % 4) === 0 ? 1 : 0)); // closing, then open again on the bar
        ctx.fillStyle = INK;
        for (const top of [1, 0]) {
          const y0 = top ? 0 : h, d = (top ? 1 : -1) * h * (0.08 + lid);
          ctx.beginPath();
          ctx.moveTo(0, y0);
          ctx.lineTo(0, y0 + d * 0.35);
          ctx.quadraticCurveTo(w / 2, y0 + d * 1.5, w, y0 + d * 0.35);
          ctx.lineTo(w, y0);
          ctx.fill();
        }
      } else {
        const z = view === 'eyes' ? 4.4 - 0.4 * run.u : 1.2 + 0.06 * run.u;
        const fx = view === 'eyes' ? hx + 0.4 * U : w * 0.5, fy = view === 'eyes' ? hy - 0.1 * U : h * 0.5;
        hatch(900);
        ctx.save();
        ctx.translate(w / 2, h / 2 + (1 - bob) * m * 0.003);
        ctx.scale(z, z);
        ctx.translate(-fx, -fy);
        const wx = w * 0.5 + 4.6 * U; // the window, and the light it lays on the floor
        const win = [[wx - 1.3 * U, floor - 9.4 * U], [wx + 1.3 * U, floor - 9.4 * U], [wx + 1.3 * U, floor - 5.4 * U], [wx - 1.3 * U, floor - 5.4 * U]];
        ctx.fillStyle = mix(PAPER, ACC, 0.42 * (1 - dusk));
        ctx.globalAlpha = dusk;
        ctx.beginPath();
        win.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.fill();
        ctx.globalAlpha = 0.55 * dusk;
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        for (const [x, y] of [[cx - 1.2 * U, floor + 0.35 * U], [cx + 1.4 * U, floor + 0.35 * U], [cx - 0.6 * U, floor + 2.3 * U], [cx - 5.4 * U, floor + 2.3 * U]]) ctx.lineTo(x, y);
        ctx.fill();
        ctx.globalAlpha = 1;
        group([[...win, win[0]], [[wx, floor - 9.4 * U], [wx, floor - 5.4 * U]], [[wx - 1.3 * U, floor - 7.4 * U], [wx + 1.3 * U, floor - 7.4 * U]]], U * 0.085, 960, 1);
        ink(oval(wx + 0.6 * U, floor - 8.5 * U, 0.34 * U, 0.34 * U, 961), U * 0.07, 962, 1, ACC); // the moon
        ink([[-w * 0.1, floor], [w * 0.2, floor], [w * 0.5, floor], [w * 0.8, floor], [w * 1.1, floor]], U * 0.1, 963);
        // a clock on the wall, its hand moving a notch on every beat
        const kx = w * 0.5 - 4.2 * U, ky = floor - 7.6 * U, ka = (n / 12) * TAU;
        group([oval(kx, ky, 0.75 * U, 0.75 * U, 964), [[kx, ky], [kx + Math.sin(ka) * 0.55 * U, ky - Math.cos(ka) * 0.55 * U]], [[kx, ky], [kx - 0.3 * U, ky - 0.2 * U]]], U * 0.085, 965, 1);
        for (let k = 0; k < 3; k++) {
          const a = 0.5 + k * 0.5, r0 = U * (1.0 + 0.5 * (1 - beat));
          ink([[kx + Math.cos(a) * r0, ky - Math.sin(a) * r0], [kx + Math.cos(a) * (r0 + 0.4 * U), ky - Math.sin(a) * (r0 + 0.4 * U)]], U * 0.06, 970 + k + n, beat, PAPER);
        }
        // him, on his back; the hat and the sword put down beside him
        ctx.save();
        ctx.translate(cx, bodyY - 0.62 * U);
        ctx.rotate(-Math.PI / 2);
        ctx.scale(1, 1 + 0.012 * Math.sin(t * 1.3));
        soul(ctx, 0, 0, U, INK, { hat: 0, split: 0, sword: false });
        ctx.restore();
        ink([[cx - 2.5 * U, hy - 0.3 * U], [cx, bodyY - 1.24 * U]], U * 0.07, 980);
        ink([[cx - 2.5 * U, bodyY - 0.32 * U], [cx, bodyY]], U * 0.07, 981);
        hat(ctx, cx - 4.35 * U, bodyY, U, INK, -0.12);
        ink([[cx - 2.2 * U, bodyY + 0.42 * U], [cx + 0.9 * U, bodyY + 0.5 * U]], U * 0.12, 982);
        // the eyes: open, and looking about on the beat
        const dx = (rnd(Math.floor(bar / 2), 7) - 0.5) * 0.05 * U;
        ctx.fillStyle = '#ffffff';
        for (const ex of [-0.12, 0.1]) {
          ctx.beginPath();
          ctx.arc(hx + ex * U + dx, hy - 0.14 * U, U * (0.07 + 0.008 * beat), 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      return;
    }

    // ---------- first person: through his eyes, under the brim of the hat ----------
    if (pov) {
      ctx.save();
      ctx.translate(Math.sin(t * 0.5) * m * 0.004, (1 - bob) * m * 0.002);
      if (view === 'pov2') {
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(1.75 + 0.1 * run.u, 1.75 + 0.1 * run.u);
        ctx.translate(-w * 0.63, -h * 0.46);
      }
      const HEADS = [[1, 0.15, 0.42, 0.12], [2, 0.37, 0.6, 0.085], [3, 0.63, 0.44, 0.115], [5, 0.86, 0.4, 0.13]];
      for (const [j, fx, fy, fr] of HEADS) {
        const frac = figFrac(j), mode = modeOf(j), r = m * fr;
        const off = (j % 2) * 0.5, bb = Math.abs(Math.sin(Math.PI * (bar + off))), sw = Math.sin(Math.PI * (bar + off) + j);
        const big = mode === 'dance' ? 1 : mode === 'laugh' ? 0.6 : 0.3, side = fx < 0.5 ? 1 : -1;
        const cx = w * fx + sw * r * 0.25 * big, cy = h * fy - bb * r * 0.4 * big;
        const L = [];
        for (const d of [-1, 1]) L.push([[cx + d * 0.25 * r, cy + 1.2 * r], [cx + d * 0.3 * r, cy + 1.65 * r], [cx + d * 1.5 * r, cy + 2.2 * r], [cx + d * 1.9 * r, h * 1.08]]);
        L.push(oval(cx, cy, 0.82 * r, 1.12 * r, 600 + j, sw * 0.08 * big)); // a face with nothing in it
        if (mode === 'reach') { // a palm flat against the glass
          const px = cx + side * 1.9 * r, py = cy + 1.5 * r - (1 - bb) * r * 0.06;
          L.push([[cx + side * 1.5 * r, cy + 2.2 * r], [px, py + 0.6 * r]]);
          L.push(oval(px, py, 0.36 * r, 0.42 * r, 610 + j));
          for (let k = 0; k < 4; k++) L.push([[px + (k - 1.5) * 0.19 * r, py - 0.36 * r], [px + (k - 1.5) * 0.24 * r, py - 0.95 * r]]);
        } else {
          const up = mode === 'dance' ? 0.4 + 0.6 * (1 - bb) : mode === 'wave' || mode === 'talk' ? 0.55 + 0.25 * (1 - bb) : 0.1;
          L.push([[cx + side * 1.5 * r, cy + 2.2 * r], [cx + side * 2.0 * r, cy + (1.9 - 1.4 * up) * r], [cx + side * (1.7 + 0.4 * sw) * r, cy + (1.6 - 2.3 * up) * r]]);
          if (mode === 'dance') L.push([[cx - side * 1.5 * r, cy + 2.2 * r], [cx - side * 2.0 * r, cy + (0.5 + 1.4 * up) * r], [cx - side * 1.8 * r, cy + (-0.7 + 2.3 * up) * r]]);
        }
        group(L, r * 0.075, 620 + j, frac);
        if (speaker(j) || (talking && j === 3 && ch !== 3)) bubble(cx + side * 1.2 * r, cy - 1.75 * r, r * 0.62, 640 + j, frac, cx + side * 0.4 * r, cy - 1.0 * r);
        if (mode === 'reach' && frac > 0.6 && glassFrac > 0.5) { // knocking: it does not carry
          for (let k = 0; k < 3; k++) {
            const a = -0.5 + k * 0.5 + (side > 0 ? 0 : Math.PI - 0.0), r0 = r * (0.7 + 0.5 * (1 - beat));
            const px = cx + side * 1.9 * r, py = cy + 1.2 * r;
            ink([[px + Math.cos(a) * r0, py - Math.sin(a) * r0 * side], [px + Math.cos(a) * (r0 + 0.3 * r), py - Math.sin(a) * (r0 + 0.3 * r) * side]], r * 0.06, 660 + k + n, beat, ACC);
          }
        }
      }
      // the glass: a few strokes of reflection sliding across it
      if (glassFrac > 0) for (let k = 0; k < 4; k++) {
        const x0 = (((k / 4 + bar / 32) % 1) * 1.5 - 0.1) * w, x1 = x0 + m * (0.04 + 0.05 * rnd(k, 2));
        ink([[x0, h * (0.12 + 0.1 * rnd(k, 4))], [x0 - h * 0.14, h * (0.5 + 0.3 * rnd(k, 5))]], m * (0.008 + 0.012 * rnd(k, 6)), 680 + k, glassFrac, GLASS);
        if (k % 2) ink([[x1, h * 0.2], [x1 - h * 0.06, h * 0.42]], m * 0.006, 690 + k, glassFrac, GLASS);
      }
      ctx.restore();
      // his own hand, solid black, coming up late and meeting only glass
      const lf = ch === 9 ? 0.62 * (1 - smooth(0, 0.7, run.u)) : ch === 4 ? 0.25 * late : lift;
      if (lf > 0.01) {
        const px = w * 0.56, py = h * (1.3 - 0.95 * lf) + Math.sin(t * 1.4) * m * 0.004, r = m * 0.085;
        ctx.fillStyle = ctx.strokeStyle = INK;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - r * 0.75, h * 1.05);
        ctx.lineTo(px - r * 0.7, py);
        ctx.lineTo(px + r * 0.7, py);
        ctx.lineTo(px + r * 1.0, h * 1.05);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(px, py, r * 0.95, r * 1.05, 0, 0, TAU);
        ctx.fill();
        ctx.lineWidth = r * 0.36;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(px + (k - 1.5) * r * 0.42, py - r * 0.6);
          ctx.lineTo(px + (k - 1.5) * r * 0.5 + (rnd(k, boil) - 0.5) * r * 0.05, py - r * (1.75 + (k === 1 || k === 2 ? 0.25 : 0)));
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(px - r * 0.7, py);
        ctx.lineTo(px - r * 1.5, py - r * 0.55);
        ctx.stroke();
        ink(oval(px, py - r * 0.4, r * 1.7, r * 1.9, 699), m * 0.005, 698, glassFrac * smooth(0.5, 0.62, lf), GLASS);
      }
      // the underside of the straw hat along the top of what he sees
      const dip = h * (0.015 * (1 - bob)) * 0.4 + (rnd(1, boil) - 0.5) * m * 0.004;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-w * 0.05, 0);
      ctx.lineTo(-w * 0.05, h * 0.01 + dip);
      ctx.quadraticCurveTo(w * 0.5, h * 0.3 + dip, w * 1.05, h * 0.01 + dip);
      ctx.lineTo(w * 1.05, 0);
      ctx.fill();
      ink([[-w * 0.02, h * 0.03 + dip], [w * 0.25, h * 0.122 + dip], [w * 0.5, h * 0.158 + dip], [w * 0.75, h * 0.122 + dip], [w * 1.02, h * 0.03 + dip]], m * 0.008, 697);
      return;
    }

    // ---------- third person: the camera ----------
    const headY = (floor - 2.8 * U) / h;
    const spk = [0, 1, 3, 4, 5][run.i % 5], spkF = FIG[spk];
    const bubAt = (j) => { // where figure j's bubble sits
      const F = FIG[j], s = U * F.s, dir = F.x < 0.5 ? -1 : 1;
      return [w * F.x + dir * 0.5 * s, floor - 3.2 * s - 1.0 * U, dir];
    };
    let cam = { z: 1 + 0.04 * run.u, x: 0.5, y: 0.5, r: 0 };
    if (view === 'close') cam = { z: 2.5 + 0.2 * run.u, x: 0.5, y: headY + 0.045, r: 0 };
    if (view === 'left') cam = { z: 1.85, x: lerp(0.27, 0.31, run.u), y: 0.58, r: 0 };
    if (view === 'right') cam = { z: 1.85, x: lerp(0.76, 0.72, run.u), y: 0.58, r: 0 };
    if (view === 'bubble') cam = { z: 2.5, x: bubAt(spk)[0] / w, y: (bubAt(spk)[1] + 0.9 * U) / h, r: 0 };
    if (view === 'hand') cam = { z: 3.1, x: (manX + 0.75 * U) / w, y: (floor - 2.3 * U) / h, r: 0 };
    if (view === 'low') cam = { z: 1.7, x: 0.5, y: lerp(0.64, 0.6, run.u), r: -0.07 };
    if (view === 'pane') cam = { z: 2.4, x: (manX + paneDx + 0.4 * U) / w, y: (floor - 2.2 * U) / h, r: 0.03 };
    if (view === 'far') cam = { z: 0.5 - 0.1 * run.u, x: 0.5, y: 0.56, r: 0 };
    if (view === 'tiny') cam = { z: 0.26 - 0.04 * run.u, x: 0.36, y: 0.76, r: 0 };
    const open = Math.exp(-((chBeats * 60) / bpm) * 3.5);
    cam.x += (Math.sin(t * 0.37) * 0.008 + run.hit * 0.006 * (run.i % 2 ? 1 : -1)) / cam.z;
    cam.y += (Math.cos(t * 0.29) * 0.006 + (1 - bob) * 0.004 - open * 0.02) / cam.z;
    const punch = 1 + 0.02 * down;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.z * punch, cam.z * punch);
    ctx.rotate(cam.r);
    ctx.translate(-cam.x * w, -cam.y * h);

    // the floor: the first line on the page, and the last to go
    ink([[-w * 0.15, floor], [w * 0.1, floor], [w * 0.35, floor], [w * 0.6, floor], [w * 0.85, floor], [w * 1.15, floor]], U * 0.1, 400, floorFrac);

    // the furniture, each piece a few lines
    const at = (fx, lift0 = 0) => (dx, dy) => [w * fx + dx * U, floor - (dy + lift0) * U];
    const wtF = U * 0.075;
    {
      const P = at(0.5), swing = Math.sin((Math.PI * bar) / 2) * 0.3; // the lamp, swinging on the bar
      group([[P(0, 12), P(swing * 0.5, 9.5), P(swing, 7.4)], [P(swing - 0.3, 7.4), P(swing + 0.3, 7.4), P(swing + 0.75, 6.5), P(swing - 0.75, 6.5), P(swing - 0.3, 7.4)]], wtF, 410, furnFrac(0));
    }
    {
      const P = at(0.785, 0.3);
      group([[P(-1.4, 1.4), P(1.4, 1.4)], [P(-1.15, 1.4), P(-1.25, 0)], [P(1.15, 1.4), P(1.25, 0)],
        [P(0.2, 1.4), P(0.2, 1.95), P(0.28, 2.15), P(0.28, 2.4), P(0.4, 2.4), P(0.4, 2.15), P(0.48, 1.95), P(0.48, 1.4)],
        [P(-0.7, 1.82), P(-0.64, 1.4), P(-0.36, 1.4), P(-0.3, 1.82)]], wtF, 420, furnFrac(1));
    }
    {
      const P = at(0.075);
      group([[P(-0.5, 2.5), P(-0.45, 0)], [P(-0.47, 1.2), P(0.5, 1.2), P(0.56, 0)], [P(-0.48, 2.1), P(-0.1, 2.05)]], wtF, 430, furnFrac(2));
    }
    {
      const P = at(0.87);
      group([[P(-1.2, 9.4), P(1.2, 9.4), P(1.2, 6.3), P(-1.2, 6.3), P(-1.2, 9.4)], [P(0, 9.4), P(0, 6.3)], [P(-1.2, 7.85), P(1.2, 7.85)]], wtF, 440, furnFrac(3));
    }
    {
      const P = at(0.15);
      group([[P(-1.1, 8.6), P(1.1, 8.6), P(1.1, 6.8), P(-1.1, 6.8), P(-1.1, 8.6)], [P(-0.9, 7.0), P(-0.3, 7.9), P(0.1, 7.3), P(0.5, 8.1), P(0.9, 7.0)]], wtF, 450, furnFrac(4));
    }
    {
      const P = at(0.255, 0.3);
      group([[P(-1.9, 0), P(-1.9, 1.5), P(-1.4, 1.5), P(-1.4, 2.4), P(1.4, 2.4), P(1.4, 1.5), P(1.9, 1.5), P(1.9, 0)], [P(-1.4, 1.1), P(1.4, 1.1)]], wtF, 460, furnFrac(5));
    }
    ink(oval(manX, floor + 0.5 * U, 2.9 * U, 0.42 * U, 470), wtF, 471, furnFrac(6), ACC); // the rug he stands on
    {
      const P = at(0.665), ka = (n / 12) * TAU; // a clock; its hand moves a notch on every beat
      group([oval(...P(0, 8.3), 0.7 * U, 0.7 * U, 480), [P(0, 8.3), P(Math.sin(ka) * 0.5, 8.3 + Math.cos(ka) * 0.5)], [P(0, 8.3), P(-0.28, 8.5)]], wtF, 481, furnFrac(7));
    }

    // the people, busy on the beat
    FIG.forEach((F, j) => {
      const frac = figFrac(j), s = U * F.s, x = w * F.x;
      let dir = F.x < 0.5 ? 1 : -1;
      if (turned || ch === 7 || ch === 8) dir = j % 2 ? 1 : -1; // turned to one another
      const reachTo = j === 2 ? manX - paneDx - 0.12 * U : manX + paneDx + 0.12 * U;
      person(x + (ch === 4 ? Math.sin((Math.PI * bar) / 4 + j) * U * 0.25 : 0), floor, s, 100 + j * 7, { mode: modeOf(j), frac, dir, kind: F.kind, reachTo });
      if (speaker(j) || (view === 'bubble' && j === spk && talking)) {
        const [bx, by, bd] = bubAt(j);
        bubble(bx, by, U * 0.62, 300 + j, frac * clamp(((bar / 2) % 1) * 5 + (view === 'bubble' ? 1 : 0)), x + bd * 0.1 * s, floor - 2.95 * s);
      }
    });
    void spkF;

    // the glass: a pane on either side of him, a few strokes of reflection sliding up it
    if (glassFrac > 0 || ghostA > 0) for (const d of [-1, 1]) {
      const X = manX + d * paneDx;
      group([[[X, floor + 0.1 * U], [X, floor - 4.5 * U], [X + d * 0.55 * U, floor - 4.9 * U], [X + d * 0.55 * U, floor - 0.3 * U], [X, floor + 0.1 * U]]], U * 0.05, 520 + d, glassFrac, ACC);
      for (let k = 0; k < 3; k++) {
        const yk = ((k / 3 + bar / 8 + (d > 0 ? 0.15 : 0)) % 1) * 3.4;
        ink([[X + d * 0.08 * U, floor - (yk + 0.4) * U], [X + d * 0.47 * U, floor - (yk + 1.05) * U]], U * (0.1 - 0.02 * k), 530 + k + d * 5, glassFrac * smooth(0, 0.1, yk / 3.4) * smooth(1, 0.9, yk / 3.4), GLASS);
      }
      // where a hand meets it, small marks jump on the beat
      if (glassFrac > 0.9 && (ch === 5 || ch === 6) && (d > 0 || ch === 5)) for (let k = 0; k < 3; k++) {
        const a = -0.6 + k * 0.6, r0 = U * (0.25 + 0.3 * (1 - beat)), px = X + d * 0.3 * U, py = floor - 2.3 * U;
        ink([[px + d * Math.cos(a) * r0, py - Math.sin(a) * r0], [px + d * Math.cos(a) * (r0 + 0.22 * U), py - Math.sin(a) * (r0 + 0.22 * U)]], U * 0.05, 540 + k + n, beat, ACC);
      }
    }

    // him. He barely moves.
    const grow = ch === 0 ? smooth(0, 0.3, u) : 1;
    if (ch === 9) { // nothing left under him but a scribble of shadow, redone on every beat
      const pts = [];
      for (let k = 0; k < 7; k++) pts.push([manX - 0.9 * U + k * 0.3 * U, floor + (k % 2 ? 0.22 : 0.02) * U + (rnd(k, n) - 0.5) * 0.12 * U]);
      ink(pts, U * 0.06, 590 + n, 0.4 + 0.6 * beat, GLASS);
    }
    man(manX, floor, U * grow, { arm: lift, smile: ch === 3 ? late : -1 });

    ctx.restore();
  },
};
