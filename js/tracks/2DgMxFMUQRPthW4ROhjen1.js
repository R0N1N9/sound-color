// SWEET — brash, sunny, bouncing confidence; a crew that knows it looks good.
// STYLE: spray paint on a white wall: soft over-sprayed edges, drips that run
// down as the paint sits, colours popping one per eight beats. Drawn on twelves.
// STORY: the ronin pulls up to a blank wall and paints the SUV on it, a colour
// landing every few bars. The city rolls grey over half of it; they paint it
// back louder, dance in front of it, draw a crowd, and end up dancing on the
// hood of the real car, then sit on it as the sun goes down.
//   0 a blank wall, one tag (title)             1 arrival: the SUV pulls up, trunk of cans
//   2 the outline: the SUV sprayed on the wall  3 a colour lands every eight beats
//   4 a grey roller swallows half of it         5 painting it back, faster and louder
//   6 dancing in front of the mural             7 the street stops to watch
//   8 CLIMAX: dancing on the hood, paint flying 9 sunset on the hood, then driving off
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut, every, bounce, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.86];
// beats per framing in each chapter: roomy at first, tight at the climax
const CAD = [16, 8, 8, 8, 8, 4, 8, 8, 4, 8];
const PAINT = ['#2e7dd7', '#ff7a1a', '#ff4fa0', '#ffd23a', '#2bc4a8', '#8a4fff'];
const INK = '#111', WALL = '#f2f1ec', PAVE = '#c9c4b8';

export default {
  kind: '2d',
  look: { fg: '#ffffff', accent: '#ffd23a', scrim: '#1d2a30' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.2) contrast(1.05)', type: 'caps' },
  acts: [
    { at: 0.05, until: 0.125, text: 'Sunday. A blank wall and a trunk full of paint.' },
    { at: 0.13, until: 0.215, text: 'Outline first. Your car, your shape.' },
    { at: 0.22, until: 0.315, text: 'Every few bars, another colour.' },
    { at: 0.32, until: 0.415, text: 'Somebody always wants it grey again.' },
    { at: 0.42, until: 0.515, text: 'So you paint it back. Louder.' },
    { at: 0.52, until: 0.615, text: 'You made this. Now move in front of it.' },
    { at: 0.62, until: 0.715, text: 'The street slows down to watch.' },
    { at: 0.72, until: 0.855, text: 'Up on the hood. Nothing left to prove.' },
    { at: 0.86, until: 0.98, text: 'Sun going down, windows open, the wall still loud.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const en = f.energy ?? 1;
    const { i: ch, u } = cut(p, MARKS);
    const bpm = f.bpm || 92, len = f.len || 274;
    const cb = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60); // beats into this chapter
    const e = every(f, CAD[ch]);
    const v = e.i; // framing counter
    const gy = h * 0.84; // where the wall meets the pavement

    // ---------- painting tools ----------
    const spray = (x, y, r, color, amt, seed, drip = 1) => {
      if (amt <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, 0.95 * amt));
      g.addColorStop(0.75, mix(color, color, 0, 0.85 * amt));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(color, color, 0, 0.6 * amt);
      for (let n = 0; n < 30; n++) {
        const a = rnd(n, seed) * TAU, d = r * (0.9 + rnd(n, seed + 1) * 0.5);
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.5, 1.5);
      }
      ctx.strokeStyle = mix(color, color, 0, 0.85 * amt);
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(1.5, r * 0.06);
      for (let n = 0; n < 4; n++) {
        const dx = (rnd(n, seed + 2) - 0.5) * r * 1.2, dl = r * (0.3 + rnd(n, seed + 3) * 1.2) * drip * amt;
        ctx.beginPath();
        ctx.moveTo(x + dx, y + r * 0.6);
        ctx.lineTo(x + dx, y + r * 0.6 + dl);
        ctx.stroke();
      }
    };
    const tag = (pts, upto, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const n = Math.max(2, Math.floor(pts.length * upto));
      pts.slice(0, n).forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
      ctx.stroke();
    };
    const loops = (cx, cy, s) => Array.from({ length: 60 }, (_, i) => {
      const a = i / 59;
      return [cx + (a - 0.5) * s * 4 + Math.cos(a * 18) * s * 0.4, cy + Math.sin(a * 18) * s * 0.5 - Math.sin(a * 3) * s * 0.3];
    });
    const wall = () => {
      ctx.fillStyle = WALL;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.06)';
      ctx.lineWidth = 1;
      const bh = m * 0.07;
      for (let r = 0; r * bh < gy; r++) {
        ctx.beginPath();
        ctx.moveTo(-w, r * bh);
        ctx.lineTo(w * 2, r * bh);
        ctx.stroke();
        for (let c = (r % 2) * 0.5 - 8; c * bh * 2 < w * 2; c++) {
          ctx.beginPath();
          ctx.moveTo(c * bh * 2, r * bh);
          ctx.lineTo(c * bh * 2, (r + 1) * bh);
          ctx.stroke();
        }
      }
      ctx.fillStyle = PAVE;
      ctx.fillRect(-w, gy, w * 3, h * 2);
      ctx.fillStyle = 'rgb(0 0 0 / 0.08)';
      ctx.fillRect(-w, gy, w * 3, m * 0.01);
    };

    // ---------- what is on the wall, worked out from where we are in the song ----------
    const S = { outline: 0, colours: 0, grey: 0, back: 0, sun: 0 };
    if (ch === 0) S.tag = smooth(0.45, 0.95, u);
    else S.tag = 1;
    if (ch === 2) S.outline = smooth(0, 0.85, u);
    else if (ch > 2) S.outline = 1;
    if (ch === 3) S.colours = Math.floor(cb / 8) + smooth(0, 0.5, cb % 8);
    else if (ch > 3) S.colours = 6;
    if (ch === 4) S.grey = Math.min(1, (Math.floor(cb) + smooth(0, 0.6, cb % 1)) / 34);
    else if (ch > 4) S.grey = 1;
    if (ch === 5) S.back = Math.floor(cb / 4) + smooth(0, 0.4, cb % 4);
    else if (ch > 5) S.back = 12;
    if (ch === 9) S.sun = smooth(0, 0.6, u);
    const loud = ch >= 6 ? 1 : 0;
    const pump = 1 + 0.06 * beat * en * (ch >= 5 ? 1.6 : 1);

    const mural = () => {
      tag(loops(w * 0.5, h * 0.24, m * 0.08), S.tag, INK, m * 0.012);
      PAINT.forEach((c, n) => {
        const amt = clamp(S.colours - n);
        spray(w * (0.12 + n * 0.15), h * (0.3 + 0.16 * Math.sin(n * 2.1)), m * (0.12 + 0.05 * rnd(n, 50)) * (n === Math.floor(S.colours) - 1 ? pump : 1 + (pump - 1) * loud), c, amt, n * 20 + 100);
      });
      // the city's grey roller, coming in from the right one stroke per beat
      if (S.grey > 0) {
        const gx = w * (1.05 - 0.7 * S.grey);
        ctx.fillStyle = '#a3a39e';
        ctx.fillRect(gx, -h, w * 2, gy + h);
        ctx.fillStyle = 'rgb(0 0 0 / 0.07)';
        for (let n = 0; n < 9; n++) ctx.fillRect(gx + n * m * 0.05, -h, m * 0.012, gy + h);
      }
      // painted back, bigger: a blob slams on every four beats
      for (let n = 0; n < 12; n++) {
        const amt = clamp(S.back - n);
        if (amt <= 0) break;
        const x = w * (0.35 + rnd(n, 61) * 0.6), y = h * (0.12 + rnd(n, 62) * 0.55);
        spray(x, y, m * (0.09 + rnd(n, 63) * 0.1) * (n === Math.floor(S.back) - 1 ? pump * 1.08 : 1 + (pump - 1) * loud), PAINT[(n + 2) % 6], amt, 300 + n * 9);
      }
      // the SUV, sprayed in outline
      if (S.outline > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.15, -h, w * 0.7 * S.outline, h * 3);
        ctx.clip();
        suv(ctx, w * 0.5, h * 0.66, m * 0.05, INK, { glass: S.colours > 0 ? '#2e7dd7' : WALL });
        ctx.restore();
      }
      if (S.back >= 12) {
        // the finishing touch: a sun sprayed over it all
        spray(w * 0.84, h * 0.14, m * 0.07 * pump, '#ffd23a', 1, 900, 0.3);
      }
    };

    // ---------- the ronin, in a few poses ----------
    const hop = bounce(f); // 0 on the beat, 1 between
    const sprayer = (x, y, s, dir, color) => {
      const bob = (1 - hop) * s * 0.08 * en;
      walker(ctx, x, y + bob, s, INK);
      const ax = x + dir * 1.2 * s, ay = y - 2.6 * s + Math.sin(bar * Math.PI) * s * 0.3;
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(1, s * 0.16);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + dir * 0.25 * s, y - 2.1 * s + bob);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(ax - s * 0.14, ay - s * 0.4, s * 0.28, s * 0.55);
      // mist puffs out on each beat
      for (let n = 0; n < 26; n++) {
        const d = rnd(n, k) * s * (1.2 + 1.6 * beat);
        const a = (rnd(n, k + 3) - 0.5) * 1.4 + (dir > 0 ? -0.5 : Math.PI + 0.5);
        ctx.fillStyle = mix(color, color, 0, 0.55 * (1 - d / (s * 2.8)));
        ctx.fillRect(ax + Math.cos(a) * d, ay - s * 0.4 + Math.sin(a) * d, 2, 2);
      }
    };
    const stander = (x, y, s, look = 0) => {
      const bob = (1 - hop) * s * 0.05;
      ctx.save();
      ctx.translate(x, y + bob);
      ctx.rotate(look * 0.06);
      walker(ctx, 0, 0, s, INK);
      ctx.restore();
    };
    const crowd = (n0, arms) => {
      for (let n = 0; n < n0; n++) {
        const x = w * (0.04 + n * 0.093) + rnd(n, 80) * m * 0.03, s = m * (0.04 + rnd(n, 81) * 0.012);
        const nod = Math.abs(Math.sin(bar * Math.PI + n * 0.7)) * s * 0.3 * en;
        walker(ctx, x, h + s * 0.6 - nod, s, mix('#1d2a30', '#1d2a30', 0, 0.92));
        if (arms) {
          ctx.strokeStyle = '#1d2a30';
          ctx.lineWidth = s * 0.16;
          ctx.beginPath();
          ctx.moveTo(x, h - s * 1.4 - nod);
          ctx.lineTo(x + (n % 2 ? 1 : -1) * s * 0.5, h - s * 3.6 - nod - beat * s * 0.6);
          ctx.stroke();
          // a phone screen lifted, catching the colour
          if (n % 3 === 0) {
            ctx.fillStyle = PAINT[(n + f.n) % 6];
            ctx.fillRect(x + (n % 2 ? 1 : -1) * s * 0.5 - s * 0.15, h - s * 4 - nod - beat * s * 0.6, s * 0.3, s * 0.45);
          }
        }
      }
    };
    const confetti = (amt) => {
      for (let n = 0; n < 70 * amt; n++) {
        const life = ((bar - Math.floor(bar)) + rnd(n, 91)) % 1;
        const x = rnd(n, 92) * w + Math.sin(t * 2 + n) * m * 0.02;
        const y = h * (0.9 - life * 0.9) + rnd(n, 93) * h * 0.1;
        ctx.fillStyle = PAINT[n % 6];
        ctx.fillRect(x, y, m * 0.012, m * 0.012);
      }
    };

    // ---------- camera: a framing is a zoom onto a point, plus a beat bob ----------
    const cam = (z, cx, cy, draw) => {
      ctx.save();
      const drift = Math.sin(t * 0.4) * m * 0.025;
      const bob = beat * m * 0.006 * en;
      ctx.translate(w / 2 + drift, h / 2 + bob);
      z *= 1 + 0.03 * Math.sin(t * 0.33);
      ctx.scale(z, z);
      ctx.translate(-cx, -cy);
      draw();
      ctx.restore();
    };
    const RX = w * 0.66, RY = h * 0.93, RS = m * 0.06; // the ronin's mark in front of the wall
    const CARX = w * 0.15, CARS = m * 0.034;

    // POV through the windscreen, the wall ahead
    const windscreen = (near, drive) => {
      cam(lerp(0.7, 1.15, near), w / 2, h * 0.55 + Math.sin(bar * Math.PI) * m * 0.004 * drive, () => { wall(); mural(); });
      if (S.sun > 0) { ctx.fillStyle = `rgb(255 130 60 / ${0.22 * S.sun})`; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = '#16191b';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h);
      ctx.lineTo(w * 0.9, h); ctx.lineTo(w * 0.82, h * 0.12); ctx.lineTo(w * 0.18, h * 0.12); ctx.lineTo(w * 0.1, h);
      ctx.lineTo(0, h); ctx.fill();
      ctx.fillRect(0, h * 0.78, w, h);
      // the wheel and two hands
      ctx.strokeStyle = '#2a2f33';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(w * 0.36, h * 1.05, m * 0.3, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      const sw = Math.sin(t * 0.8) * m * 0.01 * drive;
      ctx.fillStyle = '#6b4a35';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * 0.36 + s * m * 0.24 + sw, h * 0.86 - (s > 0 ? beat * m * 0.012 : 0), m * 0.045, m * 0.035, 0, 0, TAU);
        ctx.fill();
      }
      // a bobble-head on the dash, nodding on every beat
      const nod = Math.sin(bar * Math.PI) * 0.35 * en;
      ctx.fillStyle = '#ffd23a';
      ctx.fillRect(w * 0.66, h * 0.74, m * 0.03, m * 0.05);
      ctx.save();
      ctx.translate(w * 0.675, h * 0.74);
      ctx.rotate(nod);
      ctx.fillStyle = '#ff4fa0';
      ctx.beginPath(); ctx.arc(0, -m * 0.04, m * 0.035, 0, TAU); ctx.fill();
      ctx.restore();
      // an air freshener that swings on the beat
      const sway = Math.sin(bar * Math.PI) * 0.4;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.12);
      ctx.rotate(sway);
      ctx.strokeStyle = '#333'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, m * 0.08); ctx.stroke();
      ctx.fillStyle = '#ffd23a';
      ctx.beginPath(); ctx.moveTo(0, m * 0.08); ctx.lineTo(m * 0.03, m * 0.13); ctx.lineTo(0, m * 0.18); ctx.lineTo(-m * 0.03, m * 0.13); ctx.fill();
      ctx.restore();
    };
    // POV: own hand, the can, spraying onto the wall
    const handSpray = (color, cx, cy) => {
      cam(1.6, cx, cy, () => { wall(); mural(); });
      const nx = w * 0.45 + Math.sin(bar * Math.PI * 0.5) * m * 0.12, ny = h * 0.45 + Math.cos(bar * Math.PI * 0.25) * m * 0.06;
      for (let n = 0; n < 60; n++) {
        const a = rnd(n, k) * TAU, d = rnd(n, k + 1) * m * (0.08 + 0.08 * beat);
        ctx.fillStyle = mix(color, color, 0, 0.5 * (1 - d / (m * 0.16)));
        ctx.fillRect(nx + Math.cos(a) * d, ny + Math.sin(a) * d, 2.5, 2.5);
      }
      const hx = nx + m * 0.16, hy = ny + m * 0.22 + beat * m * 0.01;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(-0.5 + Math.sin(bar * Math.PI) * 0.06);
      ctx.fillStyle = color;
      ctx.fillRect(-m * 0.05, -m * 0.2, m * 0.1, m * 0.28);
      ctx.fillStyle = '#ddd';
      ctx.fillRect(-m * 0.03, -m * 0.24, m * 0.06, m * 0.04);
      ctx.fillStyle = '#222';
      ctx.fillRect(-m * 0.012, -m * 0.265, m * 0.024, m * 0.025);
      ctx.fillStyle = '#6b4a35';
      ctx.beginPath();
      ctx.ellipse(0, -m * 0.02, m * 0.085, m * 0.07, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(-m * 0.07, 0, m * 0.14, m * 0.5);
      ctx.restore();
    };
    // POV: looking down at own feet stepping (on pavement or on the white hood)
    const feet = (hood) => {
      if (hood) {
        cam(1.1, w / 2, h * 0.4, () => { wall(); mural(); });
        ctx.fillStyle = '#fafafa';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.5);
        ctx.quadraticCurveTo(w / 2, h * 0.42 - beat * m * 0.01, w, h * 0.5);
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
        ctx.strokeStyle = '#364f57';
        ctx.lineWidth = m * 0.006;
        ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.45); ctx.lineTo(w * 0.5, h); ctx.stroke();
      } else {
        ctx.fillStyle = PAVE;
        ctx.fillRect(0, 0, w, h);
        // paint spatter on the ground, and the base of the wall at the top
        cam(1, w / 2, h / 2, () => {
          ctx.fillStyle = WALL;
          ctx.fillRect(0, 0, w, h * 0.22);
          for (let n = 0; n < 40; n++) {
            ctx.fillStyle = mix(PAINT[n % 6], PAINT[n % 6], 0, 0.7);
            ctx.beginPath();
            ctx.arc(rnd(n, 70) * w, h * (0.3 + rnd(n, 71) * 0.7), m * (0.004 + rnd(n, 72) * 0.01), 0, TAU);
            ctx.fill();
          }
        });
      }
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const fx = w * (0.5 + s * 0.12) + Math.sin(bar * Math.PI * 0.5) * m * 0.03, fy = h * (0.8 - lift * 0.07);
        ctx.fillStyle = 'rgb(0 0 0 / 0.14)';
        ctx.beginPath();
        ctx.ellipse(fx, h * 0.86, m * 0.07, m * 0.02, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(fx, fy, m * 0.06, m * 0.1, s * 0.15, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2e7dd7';
        ctx.fillRect(fx - m * 0.05, fy + m * 0.06, m * 0.1, m * 0.025);
      }
    };
    // reverse angle: from the wall, looking out at the street, the ronin toward us
    const reverse = (who) => {
      ctx.fillStyle = '#8fc6e8';
      ctx.fillRect(0, 0, w, h);
      if (S.sun > 0) { ctx.fillStyle = `rgb(255 140 70 / ${0.6 * S.sun})`; ctx.fillRect(0, 0, w, h); }
      // buildings across the street, sliding a little with the drift
      const pan = Math.sin(t * 0.3) * m * 0.03;
      for (let n = 0; n < 9; n++) {
        const bx = n * w * 0.13 - w * 0.05 + pan, bh = h * (0.25 + rnd(n, 40) * 0.3);
        ctx.fillStyle = ['#e9c8a8', '#d9a68a', '#cdd5d6'][n % 3];
        ctx.fillRect(bx, h * 0.62 - bh, w * 0.12, bh);
        ctx.fillStyle = 'rgb(0 0 0 / 0.15)';
        for (let r = 0; r < 4; r++) ctx.fillRect(bx + w * 0.02, h * 0.62 - bh + h * 0.04 + r * h * 0.06, w * 0.03, h * 0.03);
      }
      ctx.fillStyle = '#7b7d7d';
      ctx.fillRect(0, h * 0.62, w, h);
      ctx.fillStyle = '#eee';
      for (let n = 0; n < 8; n++) ctx.fillRect(n * w * 0.15 + pan, h * 0.75, w * 0.07, h * 0.012);
      suv(ctx, w * 0.25 + pan, h * 0.82, m * 0.045, '#fafafa', { glass: '#364f57', dir: -1 });
      if (who === 'spray') {
        const col = PAINT[Math.max(0, Math.floor(S.colours) - 1) % 6];
        walker(ctx, w * 0.62, h * 1.25 + (1 - hop) * m * 0.01, m * 0.13, INK);
        // the mist blows toward the lens
        for (let n = 0; n < 90; n++) {
          const d = rnd(n, k) * m * (0.25 + 0.2 * beat);
          const a = rnd(n, k + 7) * TAU;
          ctx.fillStyle = mix(col, col, 0, 0.5 * (1 - d / (m * 0.45)));
          ctx.fillRect(w * 0.48 + Math.cos(a) * d * 1.5, h * 0.42 + Math.sin(a) * d, 4, 4);
        }
      } else if (who === 'look') {
        stander(w * 0.6, h * 1.3, m * 0.14, Math.sin(t * 0.5));
      } else if (who === 'dance') {
        dancer(ctx, w * 0.55, h * 1.12, m * 0.11, INK, bar);
      } else if (who === 'crowd') {
        if (ch >= 8) dancer(ctx, w * 0.25 + pan, h * 0.82 - m * 0.045 * 2.3, m * 0.05, INK, bar);
        else dancer(ctx, w * 0.5, h * 0.62, m * 0.05, INK, bar);
        crowd(11, true);
      }
    };

    // ---------- the chapters ----------
    const colourNow = PAINT[Math.max(0, Math.floor(S.colours + 0.5) - 1) % 6];
    if (ch === 0) {
      // the blank wall, a tag being written; then close on the tag
      // the ronin walks in, a step a beat, and writes one tag
      const arrive = smooth(0, 0.42, u), rx = lerp(-w * 0.1, w * 0.56, arrive);
      const who = () => (arrive < 1 ? stander(rx, RY - (1 - hop) * RS * 0.12, RS, Math.sin(bar * Math.PI)) : sprayer(w * 0.56, RY, RS, -1, INK));
      if (v % 2 === 0 || arrive < 1) cam(lerp(1, 1.12, u), w * 0.5, h * 0.5, () => { wall(); mural(); who(); });
      else cam(2.2, w * 0.5 + Math.sin(t * 0.6) * m * 0.03, h * 0.3, () => { wall(); mural(); who(); });
    }
    if (ch === 1) {
      const park = smooth(0, 0.5, u), gate = smooth(0.5, 0.7, u);
      const cx = lerp(-w * 0.3, CARX, park);
      const kind = v % 3;
      if (kind === 0) {
        cam(1, w * 0.5, h * 0.5, () => {
          wall(); mural();
          suv(ctx, cx, h * 0.97, CARS * 1.04 * 1.2, '#364f57', { open: gate });
          suv(ctx, cx, h * 0.96, CARS * 1.2, '#fafafa', { glass: '#364f57', spin: -bar * Math.PI * (1 - park), open: gate });
          if (park >= 1) stander(cx + m * 0.25 + smooth(0.6, 1, u) * m * 0.2, RY, RS);
        });
      } else if (kind === 1) windscreen(park, 1 - park * 0.7);
      else {
        // close on the open tailgate: a row of cans that rattle on the beat
        cam(1, w / 2, h / 2, () => {
          ctx.fillStyle = '#26323a';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#fafafa';
          ctx.fillRect(0, h * 0.7, w, h);
          ctx.fillRect(0, 0, w, h * 0.08 + (1 - gate) * h * 0.6);
          PAINT.forEach((c, n) => {
            const jump = n === f.n % 6 ? beat * m * 0.04 * en : 0;
            const x = w * (0.18 + n * 0.13), y = h * 0.7 - jump;
            ctx.fillStyle = c;
            ctx.fillRect(x - m * 0.04, y - m * 0.2, m * 0.08, m * 0.2);
            ctx.fillStyle = '#ddd';
            ctx.fillRect(x - m * 0.025, y - m * 0.235, m * 0.05, m * 0.035);
          });
          // a hand reaching in to choose
          const hx = w * (0.18 + (f.n % 6) * 0.13), hy = h * (0.25 + 0.1 * Math.sin(bar * Math.PI));
          ctx.fillStyle = '#6b4a35';
          ctx.beginPath(); ctx.ellipse(hx, hy, m * 0.06, m * 0.05, 0, 0, TAU); ctx.fill();
          ctx.fillRect(hx - m * 0.05, hy - h, m * 0.1, h);
        });
      }
    }
    if (ch === 2) {
      const kind = v % 3;
      if (kind === 0) handSpray(INK, w * (0.2 + 0.6 * S.outline), h * 0.55);
      else if (kind === 1) cam(1, w / 2, h / 2, () => { wall(); mural(); suv(ctx, CARX, h * 0.96, CARS * 1.2, '#fafafa', { glass: '#364f57', open: 1 }); sprayer(w * (0.2 + 0.6 * S.outline), RY, RS, -1, INK); });
      else cam(2.4, w * (0.15 + 0.7 * S.outline), h * 0.6, () => { wall(); mural(); sprayer(w * (0.15 + 0.7 * S.outline) + RS * 1.4, RY - h * 0.15, RS, -1, INK); });
    }
    if (ch === 3) {
      const kind = v % 4;
      const nb = Math.max(0, Math.floor(S.colours + 0.5) - 1);
      const bx = w * (0.12 + nb * 0.15), by = h * (0.3 + 0.16 * Math.sin(nb * 2.1));
      if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); sprayer(bx + RS * 1.3, RY, RS, -1, colourNow); });
      else if (kind === 1) cam(2.0, bx + m * 0.05, by + h * 0.25, () => { wall(); mural(); sprayer(bx + RS * 1.3, RY, RS, -1, colourNow); });
      else if (kind === 2) cam(3.2, bx, by + m * 0.12 + u * m * 0.05, () => { wall(); mural(); });
      else reverse('spray');
    }
    if (ch === 4) {
      const kind = v % 4;
      const edge = w * (1.05 - 0.7 * S.grey);
      const roller = () => {
        // the long-poled roller coming down from the right, one stroke a beat
        const ry = h * (0.15 + 0.55 * Math.abs(Math.sin(bar * Math.PI * 0.5)));
        ctx.fillStyle = '#7d7d78';
        ctx.fillRect(edge - m * 0.02, ry - m * 0.12, m * 0.05, m * 0.24);
        ctx.strokeStyle = '#555';
        ctx.lineWidth = m * 0.01;
        ctx.beginPath(); ctx.moveTo(edge + m * 0.01, ry); ctx.lineTo(w * 1.3, h * 1.2); ctx.stroke();
      };
      if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); roller(); stander(RX * 0.6, RY, RS, -1); });
      else if (kind === 1) cam(3, edge, h * 0.4, () => { wall(); mural(); roller(); });
      else if (kind === 2) reverse('look');
      else cam(2.3, RX * 0.6, RY - h * 0.2, () => { wall(); mural(); roller(); stander(RX * 0.6, RY, RS, Math.sin(t)); });
    }
    if (ch === 5) {
      const kind = v % 4;
      const nb = Math.max(0, Math.floor(S.back + 0.5) - 1);
      const bx = w * (0.35 + rnd(nb, 61) * 0.6), by = h * (0.12 + rnd(nb, 62) * 0.55), col = PAINT[(nb + 2) % 6];
      if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); sprayer(clamp(bx, w * 0.2, w * 0.85) - RS * 1.3, RY, RS, 1, col); });
      else if (kind === 1) handSpray(col, bx, by);
      else if (kind === 2) cam(2.2, clamp(bx, w * 0.2, w * 0.85), RY - h * 0.25, () => { wall(); mural(); sprayer(clamp(bx, w * 0.2, w * 0.85) - RS * 1.3, RY, RS, 1, col); });
      else cam(3.4, bx, by + m * 0.1, () => { wall(); mural(); });
    }
    if (ch === 6) {
      const kind = v % 4;
      if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); suv(ctx, CARX, h * 0.96, CARS * 1.2, '#fafafa', { glass: '#364f57', open: 1 }); dancer(ctx, w * 0.55, RY, RS * 1.1, INK, bar); });
      else if (kind === 1) cam(2.2, w * 0.55, RY - h * 0.2, () => { wall(); mural(); dancer(ctx, w * 0.55, RY, RS * 1.1, INK, bar); });
      else if (kind === 2) feet(false);
      else reverse('dance');
    }
    if (ch === 7) {
      const kind = v % 4;
      if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); dancer(ctx, w * 0.5, RY, RS * 1.1, INK, bar); crowd(Math.min(11, 3 + Math.floor(cb / 4)), false); });
      else if (kind === 1) reverse('crowd');
      else if (kind === 2) cam(2.4, w * 0.5, RY - h * 0.22, () => { wall(); mural(); dancer(ctx, w * 0.5, RY, RS * 1.1, INK, bar); });
      else feet(false);
    }
    if (ch === 8 || ch === 9) {
      const SX = w * 0.42, SY = h * 0.92, SS = m * 0.05;
      const drive = ch === 9 ? smooth(0.62, 1, u) : 0;
      const car = () => {
        const x = SX + drive * w * 0.9;
        suv(ctx, x, SY + SS * 0.08, SS * 1.04, '#364f57');
        suv(ctx, x, SY, SS, '#fafafa', { glass: '#364f57', spin: -bar * Math.PI * drive, lights: drive });
      };
      if (ch === 8) {
        const kind = v % 4;
        if (kind === 0) cam(1, w / 2, h / 2, () => { wall(); mural(); car(); dancer(ctx, SX + SS * 3, SY - SS * 2.3, m * 0.05, INK, bar); crowd(11, true); });
        else if (kind === 1) feet(true);
        else if (kind === 2) cam(2.3, SX + SS * 3, SY - SS * 4, () => { wall(); mural(); car(); dancer(ctx, SX + SS * 3, SY - SS * 2.3, m * 0.05, INK, bar); });
        else reverse('crowd');
        confetti(0.5 + 0.5 * beat);
      } else {
        const kind = drive > 0 ? 0 : v % 3;
        if (kind === 0) cam(lerp(1, 0.92, u), w / 2, h / 2, () => {
          wall(); mural(); car();
          if (drive <= 0) {
            ctx.save(); ctx.translate(SX + SS * 2.6, SY - SS * 2.3); ctx.scale(1, 0.75);
            walker(ctx, 0, (1 - hop) * SS * 0.05, m * 0.05, INK); ctx.restore();
          }
        });
        else if (kind === 1) cam(2.4, SX + SS * 2.6, SY - SS * 3.6, () => {
          wall(); mural(); car();
          ctx.save(); ctx.translate(SX + SS * 2.6, SY - SS * 2.3); ctx.rotate(Math.sin(bar * Math.PI) * 0.05); ctx.scale(1, 0.75);
          walker(ctx, 0, 0, m * 0.05, INK); ctx.restore();
        });
        else windscreen(0.2, 0.3);
        // sunset wash
        ctx.fillStyle = `rgb(255 130 60 / ${0.25 * S.sun})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // ---------- editing: a spray swipe across the frame on each new phrase ----------
    const pu = f.pu ?? 0;
    if (ch > 0 && pu < 0.09) {
      const s = pu / 0.09, col = PAINT[(f.ph ?? 0) % 6];
      const x = lerp(-w * 0.6, w * 1.1, s);
      ctx.fillStyle = mix(col, col, 0, 0.85);
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + w * 0.5, 0); ctx.lineTo(x + w * 0.35, h); ctx.lineTo(x - w * 0.15, h);
      ctx.fill();
      for (let n = 0; n < 60; n++) {
        ctx.fillRect(x + w * 0.5 + rnd(n, 95) * m * 0.12 - rnd(n, 96) * h * 0.15, rnd(n, 97) * h, 3, 3);
      }
    }
    // a soft sun-flash on the downbeat once things get loud
    if (ch >= 5 && ch <= 8) {
      ctx.fillStyle = `rgb(255 245 220 / ${0.12 * down * en})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
