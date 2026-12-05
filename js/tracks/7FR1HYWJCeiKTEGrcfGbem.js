// Gaia — easy, confident drifting through the city; self-made.
// STYLE: a two-ink risograph: yellow paper, black ink, nothing else. The city
// is built out of words (our own, not the song's) that slide, overprint and
// sit a little off-register; the second ink jumps on the beat.
// STORY: the ronin drives the SUV through a city made of type, stops to
// photograph it, finds the signs turning against them and takes the back
// streets; night flips the page; they climb a building of letters and dance on
// the roof while the whole city blinks in time; then sit, quiet, above it.
//   0 the words come in (title)   1 the street of words          2 every sign agrees
//   3 a photograph of the city    4 the signs say no             5 back streets, faster
//   6 night: the page flips       7 up the building of letters   8 the roof edge
//   9 the city dances with you (climax)   10 the moon, sitting    11 one word left
import { rnd, suv, walker, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.75, 0.87, 0.95];
const CADENCE = [16, 16, 16, 16, 8, 8, 16, 8, 8, 8, 16, 16];
const Y = '#ffde00', K = '#111111';
const WORDS = ['DRIFT', 'NO HURRY', 'OWN WAY', 'SELF MADE', 'EASY', 'LATE', 'OPEN ROAD', 'KEEP IT', 'LEFT LANE', 'SLOW', 'NIGHT', 'MINE'];
const SIGNS = ['NO RUSH', 'THIS WAY', 'YOURS', 'KEEP GOING', 'ALL CLEAR', 'EASY NOW'];
const NOES = ['NO ENTRY', 'DETOUR', 'NOT YOU', 'CLOSED', 'WRONG WAY', 'STOP'];
const FONT = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';

export default {
  kind: '2d',
  look: { fg: '#111111', accent: '#111111', scrim: '#ffde00' },
  style: { fps: 12, overlay: 'riso', type: 'mono', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.125, text: 'Nobody gave you this road. You paved it.' },
    { at: 0.135, until: 0.215, text: 'Every sign agrees with you today.' },
    { at: 0.225, until: 0.305, text: 'You stop to take a picture of what you built.' },
    { at: 0.315, until: 0.395, text: 'Then the signs start saying no.' },
    { at: 0.405, until: 0.485, text: 'Fine. The back streets know you.' },
    { at: 0.495, until: 0.575, text: 'Night. The city lights up in your colours.' },
    { at: 0.585, until: 0.665, text: 'Take the long way up. There is time.' },
    { at: 0.675, until: 0.745, text: 'All of it, spelled out below you.' },
    { at: 0.755, until: 0.865, text: 'Move, and the whole city moves with you.' },
    { at: 0.875, until: 0.945, text: 'Up here it is quiet, and it is all yours.' },
    { at: 0.955, until: 0.995, text: 'Your own way. Every time.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = 0.55 + 0.45 * (f.energy ?? 0.6);
    const m = Math.min(w, h);
    const n = f.n ?? Math.floor(bar);
    const { i: ch, u } = cut(p, MARKS);
    const sh = every(f, ch === 9 && u > 0.5 ? 4 : CADENCE[ch]);
    const hop = Math.abs(Math.sin(Math.PI * bar));
    const night = ch >= 6 && ch <= 10;
    const PAPER = night ? K : Y, INK = night ? Y : K;
    // the drum's misregistration: the second pass of ink lands a little off, and jumps on the beat
    const off = m * (0.004 + 0.006 * beat * E);
    const type = (text, x, y, size, { align = 'left', rot = 0, color = INK, ghost = true } = {}) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.font = `600 ${size}px ${FONT}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'alphabetic';
      if (ghost) {
        ctx.fillStyle = night ? 'rgba(255,222,0,0.35)' : 'rgba(17,17,17,0.28)';
        ctx.fillText(text, off, -off * 0.6);
      }
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];
    // a framing: zoom on a point of the page, pushing slowly through the shot, sliding in on the cut
    const cam = (z, fx, fy, fn) => {
      const zz = Math.max(1, z) * (1 + 0.05 * sh.u) * (1 + 0.06 * sh.hit);
      const half = 0.5 / zz;
      const cx = clamp(fx, half, 1 - half), cy = clamp(fy, half, 1 - half);
      ctx.save();
      ctx.translate(w / 2 + (sh.i % 2 ? 1 : -1) * sh.hit * w * 0.025, h / 2 + hop * m * 0.002);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w, -cy * h);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      fn();
      ctx.restore();
    };
    const view = (list) => pick(list, sh.i);

    // ---- the worlds ----
    // side on: buildings are words stood on end; the road is one word repeated
    const street = ({ speed = 1, x = 0.45, lamps = 0.6 }) => {
      const sp = m * 0.5 * speed, road = h * 0.78;
      for (const [L, depth] of [[0, 0.45], [1, 1]]) {
        const span = w * 0.16 * (L ? 1.4 : 1), dist = t * sp * depth, scroll = dist % span;
        const first = Math.floor(dist / span);
        for (let q = -1; q < w / span + 2; q++) {
          const idx = first + q, word = pick(WORDS, idx);
          const size = m * (L ? 0.11 : 0.07) * (0.8 + 0.5 * rnd(idx, L));
          const xx = q * span - scroll + span * 0.5;
          ctx.globalAlpha = L ? 1 : 0.45;
          type(word, xx, road - (L ? 0 : m * 0.05), size, { rot: -Math.PI / 2, ghost: !!L });
          if (night && L) {
            // lit windows, switching on the beat
            ctx.fillStyle = Y;
            for (let r = 0; r < 6; r++) if (rnd(idx * 7 + r, n) < 0.5) ctx.fillRect(xx + size * 0.15, road - size * (0.8 + r * 0.6), size * 0.18, size * 0.18);
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK;
      ctx.fillRect(0, road, w, h - road);
      const ds = m * 0.035, dspan = ds * 4, dscroll = (t * sp * 1.4) % dspan;
      ctx.save();
      ctx.fillStyle = PAPER;
      ctx.font = `600 ${ds}px ${FONT}`;
      for (let xx = -dscroll; xx < w + dspan; xx += dspan) ctx.fillText('ROAD', xx, road + h * 0.1);
      ctx.restore();
      suv(ctx, w * x, road - hop * m * 0.004 * E, m * 0.045, INK, { glass: PAPER, lights: night ? 1 : lamps, spin: t * 10 * speed, lamp: '#ffffff' });
    };
    // from behind the wheel: the road to a point, signs coming at you, two per bar, passing overhead
    const pov = ({ signs = SIGNS, speed = 1, wheel = true }) => {
      const vx = w * 0.5, vy = h * 0.42;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(vx - m * 0.01, vy);
      ctx.lineTo(vx + m * 0.01, vy);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      for (let q = 0; q < 14; q++) {
        const z = ((t * 0.9 * speed + q / 14) % 1), s = z * z;
        ctx.fillStyle = PAPER;
        ctx.fillRect(vx - m * 0.004 * (1 + s * 6), vy + (h - vy) * s, m * 0.008 * (1 + s * 6), (h - vy) * 0.02 * (1 + s * 4));
      }
      const rate = speed > 1.2 ? 1 : 2; // one sign every `rate` beats
      for (let q = 3; q >= 0; q--) {
        const idx = Math.floor(bar / rate) - q, zz = (bar / rate - idx) / 4;
        const s = 0.08 + zz * zz * 3, side = idx % 2 ? 1 : -1;
        const sx = vx + side * s * m * 0.6, sy = vy - s * m * 0.42, sw = s * m * 0.5, sh2 = s * m * 0.16;
        if (sy + sh2 < -h * 0.2) continue;
        ctx.fillStyle = INK;
        ctx.fillRect(sx - sw / 2, sy - sh2 / 2, sw, sh2);
        ctx.fillRect(sx - s * m * 0.008, sy + sh2 / 2, s * m * 0.016, (vy - sy) + s * m * 0.4);
        type(pick(signs, idx), sx, sy + sh2 * 0.25, sh2 * 0.6, { align: 'center', color: PAPER, ghost: false });
      }
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.7); ctx.lineTo(w * 0.93, h * 0.08);
      ctx.lineTo(w * 0.07, h * 0.08); ctx.lineTo(0, h * 0.7); ctx.fill();
      const mw = m * 0.3, mh = m * 0.08, mx = w * 0.56, my = h * 0.13;
      ctx.fillRect(mx - m * 0.006, h * 0.06, m * 0.012, my - h * 0.06);
      ctx.beginPath();
      ctx.roundRect(mx - mw / 2, my, mw, mh, mh * 0.4);
      ctx.fill();
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.roundRect(mx - mw / 2 + m * 0.008, my + m * 0.008, mw - m * 0.016, mh - m * 0.016, mh * 0.3);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(mx - mw * 0.3, my + mh - m * 0.008); ctx.lineTo(mx, my + mh * 0.35); ctx.lineTo(mx + mw * 0.3, my + mh - m * 0.008); ctx.fill();
      type(pick(WORDS, Math.floor(bar / 4)), mx, my + mh * 0.62, mh * 0.35, { align: 'center', ghost: false });
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      type('SELF MADE', w * 0.7, h * 0.8, m * 0.03, { color: PAPER, ghost: false });
      if (!wheel) return;
      const wx = w * 0.36, wy = h * 0.92, wr = m * 0.25, steer = Math.sin(t * 0.7) * 0.06 * speed + Math.sin(bar * Math.PI) * 0.025;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(steer);
      for (const [lw, c] of [[m * 0.05, PAPER], [m * 0.032, INK]]) {
        ctx.lineWidth = lw;
        ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.arc(0, 0, wr, Math.PI * 1.02, Math.PI * 1.98);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-wr * 0.97, 0); ctx.lineTo(-wr * 0.2, 0); ctx.moveTo(wr * 0.2, 0); ctx.lineTo(wr * 0.97, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, wr * 0.2, Math.PI, TAU);
        ctx.stroke();
      }
      for (const [a, tap] of [[Math.PI * 1.22, 0], [Math.PI * 1.78, 1]]) {
        // a fist round the rim; the right hand's fingers tap the beat
        const hx = Math.cos(a) * wr, hy = Math.sin(a) * wr, hs = m * 0.065;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = INK;
        ctx.fillRect(-hs * 0.55, hs * 0.5, hs * 1.1, hs * 2.2);
        ctx.fillStyle = PAPER;
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.roundRect(-hs * 0.75, -hs * 0.6 - (tap ? beat * hs * 0.25 : 0), hs * 1.5, hs * 1.3, hs * 0.45);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        for (let r = 1; r < 4; r++) { ctx.moveTo(-hs * 0.75 + r * hs * 0.375, -hs * 0.6); ctx.lineTo(-hs * 0.75 + r * hs * 0.375, -hs * 0.1); }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    };
    // parked on a street of words; the ronin raises the camera
    const skyline = (count, seed = 0) => {
      for (let q = 0; q < count; q++) {
        const x = w * (q / count) + w * 0.02, size = m * (0.07 + 0.06 * rnd(q, 2 + seed));
        type(pick(WORDS, q + seed), x, h * 0.78, size, { rot: -Math.PI / 2 });
      }
    };
    const photoStop = (flash) => {
      ctx.save();
      ctx.translate(0, -h * 0.16);
      skyline(9, 3);
      ctx.restore();
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.62, w, m * 0.012);
      ctx.fillRect(0, h * 0.88, w, h * 0.12);
      suv(ctx, w * 0.22, h * 0.88, m * 0.04, INK, { glass: PAPER });
      shooter(ctx, w * 0.66, h * 0.88 - hop * m * 0.003, m * 0.055, INK, { dir: -1, flash });
    };
    // through the viewfinder: the skyline in a frame; one word comes into focus on each beat
    const finder = (fire) => {
      skyline(7, 5 + Math.floor(bar / 8));
      const focus = n % 7;
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.006;
      ctx.strokeRect(w * ((focus + 0.1) / 7), h * 0.3, w * 0.1, h * 0.5);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(w * 0.12, h * 0.12, w * 0.76, h * 0.7);
      ctx.fill('evenodd');
      type(`1/${[60, 125, 250, 500][n % 4]}  F8`, w * 0.12, h * 0.92, m * 0.045, { color: PAPER, ghost: false });
      type(`${(Math.floor(bar / 16) % 36) + 1}`, w * 0.88, h * 0.92, m * 0.045, { color: PAPER, align: 'right', ghost: false });
      if (fire > 0.02) {
        ctx.fillStyle = night ? `rgba(255,222,0,${0.45 * fire})` : `rgba(255,255,255,${0.45 * fire})`;
        ctx.fillRect(0, 0, w, h);
      }
    };
    // a wall of words that say no: one more slams down on every beat, rebuilt each phrase
    const wall = () => {
      street({ speed: 0, x: 0.22, lamps: 1 });
      const stack = Math.floor(f.pu * 16) + 1, rows = Math.min(10, stack);
      const shudder = stack > 10 ? Math.sin(bar * Math.PI * 2) * beat * m * 0.012 : 0;
      for (let r = 0; r < rows; r++) {
        const land = r === rows - 1 && stack <= 10 ? smooth(0, 0.3, bar - n) : 1;
        const y = h * 0.78 - r * m * 0.075 - (1 - land) * h * 0.4;
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.5 + shudder * (r % 2 ? 1 : -1), y - m * 0.07, w * 0.5, m * 0.07);
        type(pick(NOES, r + f.ph), w * 0.52 + shudder * (r % 2 ? 1 : -1), y - m * 0.015, m * 0.055, { color: PAPER, ghost: false });
      }
    };
    // the building, side on: a stair made of letters Z up its side
    const building = (climb) => {
      const floor = m * 0.075;
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.3, h * 0.08, w * 0.4, h);
      for (let q = 0; q < 12; q++) {
        type(pick(WORDS, q + 3), w * 0.33, h * 0.9 - q * floor, floor * 0.7, { color: PAPER, ghost: false });
        if (rnd(q, n) < 0.3) { ctx.fillStyle = PAPER; ctx.fillRect(w * 0.62, h * 0.86 - q * floor, floor * 0.3, floor * 0.3); }
      }
      for (let q = 0; q < 11; q++) type('Z', w * 0.72, h * 0.9 - q * floor, floor * 0.95, { ghost: true });
      // one landing per two beats
      const step = Math.floor(climb * 10.5 * 2) / 2;
      const fy = h * 0.9 - step * floor - hop * m * 0.006, fx = w * 0.735 + (Math.floor(step) % 2 ? m * 0.03 : 0);
      walker(ctx, fx, fy, m * 0.04, INK);
      suv(ctx, w * 0.15, h * 0.9, m * 0.04, INK, { glass: PAPER, lights: 0.4 });
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.9, w, h * 0.1);
    };
    // looking up the fire escape: Zs rushing down past you, the sky a strip of paper at the top
    const lookUp = () => {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, 0); ctx.lineTo(w * 0.58, 0); ctx.lineTo(w * 0.53, h * 0.3); ctx.lineTo(w * 0.47, h * 0.3); ctx.fill();
      for (let q = 0; q < 8; q++) {
        const z = ((bar / 2 + q / 8) % 1), s = 0.2 + z * z * 2.5;
        type('Z', w * 0.5 + (q % 2 ? 1 : -1) * s * m * 0.25, h * 0.3 + z * z * h * 0.9, m * 0.12 * s, { align: 'center', color: PAPER, ghost: false });
      }
    };
    const moon = (scale = 1) => {
      const r = m * 0.17 * scale * (1 + 0.03 * beat);
      ctx.fillStyle = Y;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.28, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,222,0,0.3)';
      ctx.beginPath();
      ctx.arc(w * 0.72 + off * 2, h * 0.28 - off, r, 0, TAU);
      ctx.fill();
    };
    // the rooftop: a city of words below, blinking in time; dance > 0 sets them jumping
    const roof = ({ who = 'dance', dance = 0 }) => {
      moon();
      for (let q = 0; q < 22; q++) {
        const x = w * (q / 22), size = m * (0.05 + 0.05 * rnd(q, 2));
        if (x > w * 0.3 && x < w * 0.55) continue;
        const jump = dance * (q % 4 === n % 4 ? beat : 0) * m * 0.05;
        ctx.globalAlpha = 0.5 + 0.5 * (dance ? (rnd(q, n) < 0.5 ? 1 : 0.3) : rnd(q, 3));
        type(pick(WORDS, q), x, h * (0.7 + 0.08 * rnd(q, 4)) - jump, size, { rot: -Math.PI / 2 });
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      type('MINE', w * 0.04, h * 0.96, m * 0.16, { color: K });
      if (who === 'dance') dancer(ctx, w * 0.42, h * 0.74, m * 0.085, Y, bar);
      if (who === 'stand') walker(ctx, w * 0.42, h * 0.74 - hop * m * 0.003, m * 0.085, Y);
      if (who === 'sit') {
        // sitting on the edge, legs over, swinging slowly
        walker(ctx, w * 0.42, h * 0.74 + m * 0.03, m * 0.07, Y);
        ctx.fillStyle = Y;
        ctx.fillRect(w * 0.42 - m * 0.04 + Math.sin(bar * Math.PI / 2) * m * 0.01, h * 0.74, m * 0.03, m * 0.1);
      }
    };
    // own boots on the parapet, the street of words far below
    const boots = (dance) => {
      for (let q = 0; q < 16; q++) {
        const x = w * (0.04 + (q / 16) * 0.92), size = m * (0.035 + 0.03 * rnd(q, 7));
        ctx.globalAlpha = 0.45 + 0.55 * (rnd(q, dance ? n : 8));
        type(pick(WORDS, q + 5), x, h * (0.16 + 0.2 * rnd(q, 9)), size, { align: 'center' });
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.42, w, m * 0.035);
      for (let q = 0; q < 8; q++) {
        ctx.fillStyle = K;
        ctx.fillRect(((t * 0.06 + q / 8) % 1) * w, h * 0.42 + m * 0.01, m * 0.02, m * 0.015);
      }
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.56, w, h * 0.44);
      for (const sd of [-1, 1]) {
        const lift = dance ? Math.max(0, Math.sin(bar * Math.PI + (sd > 0 ? 0 : Math.PI / 2))) * m * 0.05 : 0;
        const bx = w * 0.5 + sd * m * 0.12 + Math.sin(bar * Math.PI / (dance ? 1 : 2)) * m * 0.02, by = h * 0.54 - lift;
        ctx.fillStyle = K;
        ctx.beginPath();
        ctx.roundRect(bx - m * 0.06, by - m * 0.02, m * 0.12, m * 0.3, m * 0.05);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bx, by, m * 0.075, m * 0.055, 0, 0, TAU);
        ctx.fill();
        ctx.fillRect(bx - m * 0.05, by + m * 0.18, m * 0.1, h);
        ctx.strokeStyle = Y;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        for (let q = 0; q < 3; q++) { ctx.moveTo(bx - m * 0.025, by + m * (0.1 + q * 0.03)); ctx.lineTo(bx + m * 0.025, by + m * (0.1 + q * 0.03)); }
        ctx.stroke();
      }
      ctx.fillStyle = K;
      ctx.beginPath();
      ctx.moveTo(w * 0.76, h); ctx.lineTo(w * 0.8, h * 0.64); ctx.lineTo(w * 0.84, h); ctx.fill();
    };
    // the words slide in from both sides and stack into a block (and slide away again at the end)
    const block = (arrive, leave = 0) => {
      for (let q = 0; q < 6; q++) {
        const from = q % 2 ? 1 : -1, a = smooth(q * 0.12, q * 0.12 + 0.35, arrive), l = smooth(q * 0.1, q * 0.1 + 0.3, leave);
        const word = WORDS[q];
        if (leave > 0 && q === 5) continue;
        type(word, w * 0.55 + from * ((1 - a) + l) * w, h * (0.2 + q * 0.12) - (q === n % 6 ? beat * m * 0.015 : 0), m * 0.11, { align: 'center' });
      }
      if (leave > 0) type('MINE', w * 0.5, h * 0.6, m * lerp(0.11, 0.3, smooth(0.3, 1, leave)), { align: 'center' });
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (ch === 0) cam(lerp(1, 1.15, u), 0.55, 0.5, () => block(u * 1.6));
    if (ch === 1) view([
      () => cam(1, 0.5, 0.5, () => street({})),
      () => cam(2.2, 0.45, 0.72, () => street({})),
      () => cam(1, 0.5, 0.5, () => pov({})),
      () => cam(1.6, 0.6, 0.4, () => street({})),
    ])();
    if (ch === 2) view([
      () => cam(1, 0.5, 0.5, () => pov({})),
      () => cam(1.9, 0.5, 0.3, () => pov({ wheel: false })),
      () => cam(1.2, 0.5, 0.6, () => street({ speed: 1.2 })),
      () => cam(3, 0.56, 0.16, () => pov({})),
    ])();
    if (ch === 3) {
      const fire = down * (Math.floor(bar / 4) % 2 ? 0.5 : 0);
      view([
        () => cam(1.05, 0.5, 0.55, () => photoStop(fire)),
        () => cam(1, 0.5, 0.5, () => finder(fire)),
        () => cam(2.4, 0.64, 0.72, () => photoStop(fire)),
        () => cam(2.2, 0.3, 0.6, () => photoStop(fire)),
      ])();
    }
    if (ch === 4) {
      view([
        () => cam(1, 0.5, 0.5, () => pov({ signs: NOES, speed: 0.6 })),
        () => cam(1.05, 0.55, 0.55, () => wall()),
        () => cam(2, 0.3, 0.6, () => wall()),
        () => cam(2.2, 0.5, 0.3, () => pov({ signs: NOES, speed: 0.6, wheel: false })),
      ])();
    }
    if (ch === 5) view([
      () => cam(1, 0.5, 0.5, () => street({ speed: 2.2, x: 0.35 })),
      () => cam(1, 0.5, 0.5, () => pov({ speed: 1.8 })),
      () => cam(2.4, 0.35, 0.7, () => street({ speed: 2.2, x: 0.35 })),
      () => cam(1.8, 0.5, 0.3, () => pov({ speed: 1.8, wheel: false })),
    ])();
    if (ch === 6) view([
      () => cam(1, 0.5, 0.5, () => street({ x: lerp(0.15, 0.85, sh.u) })),
      () => cam(1, 0.5, 0.5, () => pov({ speed: 1.2 })),
      () => cam(2.3, 0.45, 0.6, () => street({ x: 0.45 })),
      () => cam(1.8, 0.7, 0.35, () => street({ x: 0.2 })),
    ])();
    if (ch === 7) {
      const climb = smooth(0.02, 0.98, u);
      const fy = (0.9 - climb * 10.5 * 0.075 * m / h);
      view([
        () => cam(1.05, 0.5, 0.5, () => building(climb)),
        () => cam(2.4, 0.74, fy - 0.05, () => building(climb)),
        () => cam(1, 0.5, 0.5, lookUp),
        () => cam(2.2, 0.2, 0.82, () => building(climb)),
      ])();
    }
    if (ch === 8) view([
      () => cam(1, 0.5, 0.5, () => boots(false)),
      () => cam(1.05, 0.5, 0.5, () => roof({ who: 'stand' })),
      () => cam(2.2, 0.42, 0.55, () => roof({ who: 'stand' })),
      () => cam(1.8, 0.72, 0.3, () => roof({ who: 'stand' })),
    ])();
    if (ch === 9) view([
      () => cam(1.05, 0.5, 0.5, () => roof({ dance: 1 })),
      () => cam(1, 0.5, 0.5, () => boots(true)),
      () => cam(2.3, 0.42, 0.6, () => roof({ dance: 1 })),
      () => cam(1.5, 0.3, 0.75, () => roof({ dance: 1 })),
    ])();
    if (ch === 10) view([
      () => cam(1.05, 0.5, 0.5, () => roof({ who: 'sit' })),
      () => cam(1, 0.5, 0.5, () => boots(false)),
      () => cam(2, 0.6, 0.4, () => roof({ who: 'sit' })),
    ])();
    if (ch === 11) cam(1.05, 0.5, 0.5, () => block(1, u * 1.3));

    // a word stamped big and faint across the page on each downbeat, harder in the climax
    if (ch > 0 && down > 0.05) {
      ctx.globalAlpha = Math.min(0.5, 0.16 * down * E * (ch === 9 ? 2 : 1));
      type(pick(WORDS, Math.floor(bar / 4)), w * 0.5, h * 0.62, m * 0.38, { align: 'center', ghost: false });
      ctx.globalAlpha = 1;
    }
    // the drum turns at each phrase: a bar of ink rolls across the page
    const pb = f.pu * 16;
    if (pb < 1.2 && ch > 0) {
      const x = lerp(-w * 0.4, w * 1.1, pb / 1.2);
      ctx.fillStyle = INK;
      ctx.fillRect(x, 0, w * 0.3, h);
      ctx.fillStyle = night ? 'rgba(255,222,0,0.35)' : 'rgba(17,17,17,0.28)';
      ctx.fillRect(x - w * 0.05 + off * 3, 0, w * 0.05, h);
    }
  },
};
