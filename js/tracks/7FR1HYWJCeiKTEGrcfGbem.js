// Gaia — easy, confident drifting through the city at night; self-made.
// STYLE: a two-ink risograph: yellow paper, black ink, nothing else. The city
// is built out of words (our own, not the song's) that slide, overprint and
// sit a little off-register.
// STORY: the ronin drives the SUV through a city made of type and ends up on
// a rooftop above it, swaying, in no hurry at all.
//   0 the words come in (title)            1 the SUV rolls through a street of words
//   2 overhead signs rush past             3 night: the page flips, the city in yellow
//   4 parked; up the building of letters   5 the rooftop, the moon, an easy sway
import { rnd, suv, walker, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];
const Y = '#ffde00', K = '#111111';
const WORDS = ['DRIFT', 'NO HURRY', 'OWN WAY', 'SELF MADE', 'EASY', 'LATE', 'OPEN ROAD', 'KEEP IT', 'LEFT LANE', 'SLOW', 'NIGHT', 'MINE'];
const SIGNS = ['NO RUSH', 'THIS WAY', 'YOURS', 'KEEP GOING', 'ALL CLEAR', 'EASY NOW'];
const FONT = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';

export default {
  kind: '2d',
  look: { fg: '#111111', accent: '#111111', scrim: '#ffde00' },
  style: { fps: 12, overlay: 'riso', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nobody gave you this road. You paved it.' },
    { at: 0.32, until: 0.49, text: 'Every sign agrees with you tonight.' },
    { at: 0.5, until: 0.65, text: 'The city lights up in your colours.' },
    { at: 0.66, until: 0.81, text: 'Take the long way up. There is time.' },
    { at: 0.84, until: 0.97, text: 'Up here it is quiet, and it is all yours.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const { i: shot, u } = cut(p, MARKS);
    const night = shot >= 3;
    const PAPER = night ? K : Y, INK = night ? Y : K;
    // the drum's misregistration: the second pass of ink lands a little off, and jumps on the beat
    const off = m * (0.004 + 0.004 * beat);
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

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      // the words slide in from both sides and stack into a block
      for (let n = 0; n < 6; n++) {
        const from = n % 2 ? 1 : -1, arrive = smooth(n * 0.12, n * 0.12 + 0.35, u);
        type(WORDS[n], w * 0.55 + from * (1 - arrive) * w, h * (0.2 + n * 0.12), m * 0.11, { align: 'center' });
      }
    }

    if (shot === 1 || shot === 3) {
      // side on: buildings are words stood on end; the road is one word repeated
      const speed = m * 0.5 * (shot === 3 ? 0.8 : 1), road = h * 0.78;
      for (const [L, depth] of [[0, 0.45], [1, 1]]) {
        const span = w * 0.16 * (L ? 1.4 : 1), scroll = (t * speed * depth) % span;
        const first = Math.floor((t * speed * depth) / span);
        for (let n = -1; n < w / span + 2; n++) {
          const idx = first + n, word = WORDS[((idx % WORDS.length) + WORDS.length) % WORDS.length];
          const size = m * (L ? 0.11 : 0.07) * (0.8 + 0.5 * rnd(idx, L));
          const x = n * span - scroll + span * 0.5;
          ctx.globalAlpha = L ? 1 : 0.45;
          type(word, x, road - (L ? 0 : m * 0.05), size, { rot: -Math.PI / 2, ghost: !!L });
          // lit windows: little squares where the counters of letters are
          if (night && L) {
            ctx.fillStyle = Y;
            for (let q = 0; q < 6; q++) if (rnd(idx * 7 + q, Math.floor(bar / 2)) < 0.5) ctx.fillRect(x + size * 0.15, road - size * (0.8 + q * 0.6), size * 0.18, size * 0.18);
          }
        }
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK;
      ctx.fillRect(0, road, w, h - road);
      // the dashes are the word ROAD, over and over
      const ds = m * 0.035, dspan = ds * 4, dscroll = (t * speed * 1.4) % dspan;
      ctx.save();
      ctx.fillStyle = PAPER;
      ctx.font = `600 ${ds}px ${FONT}`;
      for (let x = -dscroll; x < w + dspan; x += dspan) ctx.fillText('ROAD', x, road + h * 0.1);
      ctx.restore();
      // the SUV, black on yellow (yellow on black at night), lamps on, wheels turning
      const bob = Math.abs(Math.sin(bar * Math.PI)) * m * 0.003;
      suv(ctx, w * (shot === 3 ? lerp(0.15, 0.85, u) : 0.45), road - bob, m * 0.045, INK, { glass: PAPER, lights: night ? 1 : 0.6, spin: t * 10, lamp: night ? '#ffffff' : '#ffffff' });
    }

    if (shot === 2) {
      // from behind the wheel: the road runs to a point, the signs come at you and pass overhead
      const vx = w * 0.5, vy = h * 0.42;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(vx - m * 0.01, vy);
      ctx.lineTo(vx + m * 0.01, vy);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      for (let n = 0; n < 14; n++) {
        const z = ((t * 0.9 + n / 14) % 1), s = z * z;
        ctx.fillStyle = PAPER;
        ctx.fillRect(vx - m * 0.004 * (1 + s * 6), vy + (h - vy) * s, m * 0.008 * (1 + s * 6), (h - vy) * 0.02 * (1 + s * 4));
      }
      for (let n = 0; n < 5; n++) {
        const z = (t * 0.32 + n / 5) % 1, s = 0.08 + z * z * 3;
        const idx = Math.floor(t * 0.32 + n / 5) * 5 + n, side = idx % 2 ? 1 : -1;
        const sx = vx + side * s * m * 0.6, sy = vy - s * m * 0.42, sw = s * m * 0.5, sh = s * m * 0.16;
        if (sy + sh < 0) continue;
        ctx.fillStyle = INK;
        ctx.fillRect(sx - sw / 2, sy - sh / 2, sw, sh);
        ctx.fillRect(sx - s * m * 0.008, sy + sh / 2, s * m * 0.016, (vy - sy) + s * m * 0.4);
        type(SIGNS[((idx % SIGNS.length) + SIGNS.length) % SIGNS.length], sx, sy + sh * 0.25, sh * 0.6, { align: 'center', color: PAPER, ghost: false });
      }
      // the cabin around you: roof edge, pillars, the mirror with the road behind in it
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
      ctx.fillStyle = INK; // the road shrinking away behind, in the glass
      ctx.beginPath();
      ctx.moveTo(mx - mw * 0.3, my + mh - m * 0.008); ctx.lineTo(mx, my + mh * 0.35); ctx.lineTo(mx + mw * 0.3, my + mh - m * 0.008); ctx.fill();
      // the dash, the wheel, two hands at ten and two, steering with the beat
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      type('SELF MADE', w * 0.7, h * 0.8, m * 0.03, { color: PAPER, ghost: false });
      const wx = w * 0.36, wy = h * 0.92, wr = m * 0.25, steer = Math.sin(t * 0.7) * 0.06 + (beat - 0.5) * 0.02;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(steer);
      for (const [lw, c] of [[m * 0.05, PAPER], [m * 0.032, INK]]) {
        // the rim, printed black over a yellow edge so it reads against the dark road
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
      for (const a of [Math.PI * 1.22, Math.PI * 1.78]) {
        // a fist round the rim: sleeve, back of hand, three finger creases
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
        ctx.roundRect(-hs * 0.75, -hs * 0.6, hs * 1.5, hs * 1.3, hs * 0.45);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        for (let n = 1; n < 4; n++) { ctx.moveTo(-hs * 0.75 + n * hs * 0.375, -hs * 0.6); ctx.lineTo(-hs * 0.75 + n * hs * 0.375, -hs * 0.1); }
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    if (shot === 4) {
      // the building, side on: parked at its foot, the ronin climbs a stair made of a word on its side
      const climb = smooth(0.05, 0.95, u), floor = m * 0.075;
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.3, h * 0.08, w * 0.4, h);
      for (let n = 0; n < 12; n++) {
        const y = h * 0.9 - n * floor;
        type(WORDS[(n + 3) % WORDS.length], w * 0.33, y, floor * 0.7, { color: PAPER, ghost: false });
      }
      // the fire escape: a zigzag of letters Z down the side
      for (let n = 0; n < 11; n++) type('Z', w * 0.72, h * 0.9 - n * floor, floor * 0.95, { ghost: true });
      const fy = h * 0.9 - climb * 10.5 * floor, fx = w * 0.735 + (Math.floor(climb * 10.5) % 2 ? m * 0.03 : 0);
      walker(ctx, fx, fy, m * 0.04, INK);
      suv(ctx, w * 0.15, h * 0.9, m * 0.04, INK, { glass: PAPER });
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.9, w, h * 0.1);
    }

    if (shot === 5 && u < 0.4) {
      // the ronin's own eyes at the roof edge: boots on the parapet, the street of words far below, swaying
      const sway = Math.sin(bar * Math.PI) * m * 0.02;
      for (let n = 0; n < 16; n++) {
        const x = w * (0.04 + (n / 16) * 0.92), size = m * (0.035 + 0.03 * rnd(n, 7));
        ctx.globalAlpha = 0.45 + 0.55 * rnd(n, 8);
        type(WORDS[(n + 5) % WORDS.length], x, h * (0.16 + 0.2 * rnd(n, 9)), size, { align: 'center' });
      }
      ctx.globalAlpha = 1;
      // the street: a thin yellow strip, cars as dots running along it
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.42, w, m * 0.035);
      for (let n = 0; n < 8; n++) {
        ctx.fillStyle = K;
        ctx.fillRect(((t * 0.06 + n / 8) % 1) * w, h * 0.42 + m * 0.01, m * 0.02, m * 0.015);
      }
      // the parapet, in yellow, and two boots on it nudging to the beat
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.56, w, h * 0.44);
      for (const sd of [-1, 1]) {
        const bx = w * 0.5 + sd * m * 0.12 + sway, by = h * 0.54;
        ctx.fillStyle = K;
        ctx.beginPath();
        ctx.roundRect(bx - m * 0.06, by - m * 0.02, m * 0.12, m * 0.3, m * 0.05); // boot, toe up the frame
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(bx, by, m * 0.075, m * 0.055, 0, 0, TAU); // the toe cap, wider than the shin
        ctx.fill();
        ctx.strokeStyle = Y;
        ctx.lineWidth = m * 0.005;
        ctx.beginPath();
        ctx.ellipse(bx, by + m * 0.005, m * 0.05, m * 0.03, 0, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.fillRect(bx - m * 0.05, by + m * 0.18, m * 0.1, h); // shin out of frame
        ctx.strokeStyle = Y;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath(); // laces
        for (let q = 0; q < 3; q++) { ctx.moveTo(bx - m * 0.025, by + m * (0.1 + q * 0.03)); ctx.lineTo(bx + m * 0.025, by + m * (0.1 + q * 0.03)); }
        ctx.stroke();
      }
      ctx.fillStyle = K;
      ctx.beginPath(); // the scabbard tip at the edge
      ctx.moveTo(w * 0.76, h); ctx.lineTo(w * 0.8, h * 0.64); ctx.lineTo(w * 0.84, h); ctx.fill();
    }

    if (shot === 5 && u >= 0.4) {
      // the rooftop: a city of words below, the moon a big yellow O, the ronin swaying at the edge
      const moonR = m * lerp(0.16, 0.19, u);
      ctx.fillStyle = Y;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.28, moonR, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,222,0,0.3)';
      ctx.beginPath();
      ctx.arc(w * 0.72 + off * 2, h * 0.28 - off, moonR, 0, TAU);
      ctx.fill();
      for (let n = 0; n < 22; n++) {
        const x = w * (n / 22), size = m * (0.05 + 0.05 * rnd(n, 2));
        if (x > w * 0.3 && x < w * 0.55) continue; // a clear patch of sky behind the dancer
        ctx.globalAlpha = 0.5 + 0.5 * rnd(n, 3);
        type(WORDS[n % WORDS.length], x, h * (0.7 + 0.08 * rnd(n, 4)), size, { rot: -Math.PI / 2 });
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = Y;
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      type('MINE', w * 0.04, h * 0.96, m * 0.16, { color: K });
      dancer(ctx, w * 0.42, h * 0.74, m * 0.085, Y, bar / 2);
    }
  },
};
