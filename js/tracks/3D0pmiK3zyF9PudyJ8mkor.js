// Ma Belle — tender romance; looking at someone and wanting to keep the moment.
// STYLE: loose watercolour on cold-press paper: washes that bleed, dry with
// darker edges, and boil a little from frame to frame. Pink fog.
// STORY: on the road through pink hills the ronin sees someone at the top of
// a hill, pulls over and climbs; they meet, lose each other in the fog, find
// each other and dance; the ronin takes their picture and the picture becomes
// the sky; dusk by the SUV, then stars.
//   0 the hill in pink fog (title)   1 driving through the hills    2 someone on the hilltop; pull over
//   3 the climb                      4 face to face                 5 the fog comes in; lost
//   6 found; dancing on the crest    7 the photograph               8 the photo becomes the sky (climax)
//   9 dusk against the SUV           10 stars (coda)
// Every chapter cuts between framings on the music (every 8 beats, 4 at the climax).
import { rnd, mix, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86, 0.95];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const ROSE = '#e8a5a0', BLUSH = '#f4dcd6', PAPER = '#f7efe9', RUST = '#935b45', PLUM = '#5b3a4a', INK = '#3a261b';
const SKIN = '#e2b08f';

export default {
  kind: '2d',
  look: { fg: '#3a261b', accent: '#c2614e', scrim: '#f7efe9' },
  style: { fps: 10, overlay: 'watercolor', type: 'hand', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Another morning, another road through the hills.' },
    { at: 0.145, until: 0.235, text: 'Someone is standing at the top. You pull over.' },
    { at: 0.245, until: 0.335, text: 'You climb without quite knowing why.' },
    { at: 0.345, until: 0.435, text: 'Close up, they are easy to be quiet with.' },
    { at: 0.445, until: 0.535, text: 'The fog comes in, and for a moment they are gone.' },
    { at: 0.545, until: 0.635, text: 'A hand in the white. You dance it off together.' },
    { at: 0.645, until: 0.735, text: 'You want to keep this. So you try.' },
    { at: 0.745, until: 0.855, text: 'Some pictures are bigger than the frame.' },
    { at: 0.865, until: 0.945, text: 'Evening. Nowhere else you would rather be.' },
    { at: 0.953, until: 0.995, text: 'The hill keeps the picture.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar, beat, down } = f;
    const E = 0.55 + 0.45 * (f.energy ?? 0.6);
    const m = Math.min(w, h), k = Math.floor(t * 10);
    const { i: ch, u } = cut(p, MARKS);
    const sh = every(f, CADENCE[ch]);
    const hop = Math.abs(Math.sin(Math.PI * bar)); // 0 on each beat, 1 between
    const n = f.n ?? Math.floor(bar);

    // a wash: soft pigment pooled in layers, its edge drying darker; it boils a little each frame
    const wash = (x, y, r, color, seed, alpha = 0.18, layers = 5) => {
      for (let q = 0; q < layers; q++) {
        const jx = (rnd(seed + q, 1) - 0.5) * r * 0.5 + (rnd(seed + q, k) - 0.5) * r * 0.03;
        const jy = (rnd(seed + q, 2) - 0.5) * r * 0.35 + (rnd(seed + q, k + 9) - 0.5) * r * 0.03;
        const rr = r * (0.6 + 0.5 * rnd(seed + q, 3));
        const g = ctx.createRadialGradient(x + jx, y + jy, rr * 0.1, x + jx, y + jy, rr);
        g.addColorStop(0, mix(color, color, 0, alpha));
        g.addColorStop(0.8, mix(color, color, 0, alpha * 0.8));
        g.addColorStop(1, mix(color, color, 0, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x + jx, y + jy, rr, rr * (0.6 + 0.3 * rnd(seed + q, 4)), rnd(seed + q, 5) * TAU, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = mix(color, INK, 0.25, alpha * 0.6);
        ctx.lineWidth = Math.max(1, rr * 0.012);
        ctx.stroke();
      }
    };
    const sky = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    // a hill: one wet stroke of colour, wobbly at the top edge
    const hill = (topY, color, seed, cx = 0.5, width = 1.3) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-10, h + 10);
      for (let x = -10; x <= w + 10; x += w / 40) {
        const d = (x / w - cx) / width;
        const y = topY + (h - topY) * d * d * 2.2 + Math.sin(x * 0.02 + seed) * m * 0.006 + (rnd(Math.floor(x), seed + k % 3) - 0.5) * 2;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 10, h + 10);
      ctx.fill();
      ctx.strokeStyle = mix(color, INK, 0.35, 0.5);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };
    // the one they came to see: hair down, long coat, no sword
    const belle = (x, y, s, color, sway = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-0.75 * s, 0);
      ctx.quadraticCurveTo(-0.45 * s, -1.4 * s, -0.28 * s, -2.4 * s);
      ctx.lineTo(0.28 * s, -2.4 * s);
      ctx.quadraticCurveTo(0.5 * s, -1.4 * s, 0.85 * s, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -2.75 * s, 0.38 * s, 0, TAU);
      ctx.fill();
      ctx.beginPath(); // hair, lifted by the wind
      ctx.moveTo(-0.3 * s, -2.9 * s);
      ctx.quadraticCurveTo(-1.1 * s, -2.6 * s - sway * s * 4, -0.9 * s, -1.9 * s);
      ctx.lineTo(-0.2 * s, -2.5 * s);
      ctx.fill();
      ctx.restore();
    };
    const bsway = (amt = 1) => (Math.sin(bar * Math.PI) * 0.05 + Math.sin(t * 0.8) * 0.02) * amt;
    // sitting on the grass, knees up
    const seated = (x, y, s, color, hat) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 0.35 * s, y);
      ctx.lineTo(x - 0.25 * s, y - 1.7 * s);
      ctx.lineTo(x + 0.25 * s, y - 1.7 * s);
      ctx.lineTo(x + 1.1 * s, y - 0.7 * s);
      ctx.lineTo(x + 1.3 * s, y);
      ctx.fill();
      if (hat) {
        ctx.beginPath();
        ctx.moveTo(x - 0.9 * s, y - 1.65 * s);
        ctx.lineTo(x, y - 2.3 * s);
        ctx.lineTo(x + 0.9 * s, y - 1.65 * s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y - 2.05 * s, 0.36 * s, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 0.25 * s, y - 2.2 * s);
        ctx.quadraticCurveTo(x - 0.75 * s, y - 1.6 * s, x - 0.45 * s, y - 1.1 * s);
        ctx.lineTo(x - 0.1 * s, y - 1.8 * s);
        ctx.fill();
      }
    };
    // a hand seen from its back: knuckles, four fingers and a thumb, flat colour with an ink line
    const hand = (x, y, s, rot, flip = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(flip, 1);
      ctx.strokeStyle = mix(INK, INK, 0, 0.75);
      ctx.lineWidth = Math.max(1.2, s * 0.05);
      ctx.fillStyle = mix(PLUM, INK, 0.4);
      ctx.beginPath();
      ctx.roundRect(-0.62 * s, 0.55 * s, 1.24 * s, 1.6 * s, 0.2 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = SKIN;
      for (let q = 0; q < 4; q++) {
        const fl = s * (0.78 - Math.abs(q - 1.3) * 0.12);
        ctx.beginPath();
        ctx.roundRect(-0.5 * s + q * 0.26 * s, -fl, 0.22 * s, fl + 0.2 * s, 0.11 * s);
        ctx.fill();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(-0.55 * s, -0.12 * s, 1.08 * s, 0.85 * s, 0.3 * s);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0.62 * s, 0.1 * s, 0.16 * s, 0.4 * s, -0.6, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      for (let q = 0; q < 4; q++) { ctx.moveTo(-0.44 * s + q * 0.26 * s, 0.02 * s); ctx.lineTo(-0.34 * s + q * 0.26 * s, 0.02 * s); }
      ctx.stroke();
      ctx.restore();
    };
    const fog = (amt, seed, speed = 0.012) => {
      for (let q = 0; q < 9; q++) {
        const x = ((rnd(q, seed) * 1.6 + t * speed * (1 + rnd(q, 2))) % 1.6 - 0.3) * w;
        wash(x, h * (0.45 + rnd(q, 3) * 0.4), m * (0.25 + rnd(q, 4) * 0.25), '#fbe6e4', seed + q * 13, 0.13 * amt, 3);
      }
    };
    // petals: one lets go on every beat and drifts down for four beats; storm multiplies them
    const petals = (storm = 1, color = '#d9665a', up = false) => {
      const count = Math.round(5 * storm);
      for (let q = 0; q < count; q++) {
        const idx = n - Math.floor(q / storm), sub = q % Math.max(1, Math.round(storm));
        const age = (bar - idx) / 4;
        if (age < 0 || age > 1) continue;
        const x = (rnd(idx, 11 + sub) * 1.1 - 0.05) * w + Math.sin(age * 6 + idx) * m * 0.04 + age * m * 0.15;
        const y = up ? h * (1 - age * 1.1) : h * (-0.05 + age * 1.05) * (0.6 + 0.5 * rnd(idx, 13 + sub));
        const r = m * (0.008 + 0.01 * rnd(idx, 14 + sub)) * (1 + 0.6 * Math.max(0, 1 - age * 8));
        ctx.fillStyle = mix(color, color, 0, 0.6 * (1 - age));
        ctx.beginPath();
        ctx.ellipse(x, y, r * 1.5, r, age * 5 + idx, 0, TAU);
        ctx.fill();
      }
    };
    // a framing: zoom on a point of the painted world, pushing in slowly through the shot, sliding in on the cut
    const cam = (z, fx, fy, fn, whip = 1) => {
      const zz = Math.max(1, z) * (1 + 0.05 * sh.u) * (1 + 0.06 * sh.hit);
      const half = 0.5 / zz;
      const cx = clamp(fx + Math.sin(t * 0.17) * 0.006, half, 1 - half), cy = clamp(fy + Math.cos(t * 0.13) * 0.004, half, 1 - half);
      ctx.save();
      ctx.translate(w / 2 + whip * (sh.i % 2 ? 1 : -1) * sh.hit * w * 0.025, h / 2 + Math.sin(bar * Math.PI) * m * 0.002);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w, -cy * h);
      fn();
      ctx.restore();
    };
    const view = (list) => list[((sh.i % list.length) + list.length) % list.length];

    // ---- the worlds ----
    const TOPX = 0.62, TOPY = 0.52;
    const slopeY = (x) => { const d = (x / w - 0.62) / 0.9; return h * TOPY + (h - h * TOPY) * d * d * 2.2; };
    const hills = ({ climb = -1, parked = false, belleOn = true, fogAmt = 1 }) => {
      sky(BLUSH, '#f1c9c4');
      wash(w * 0.72, h * 0.28, m * 0.18, '#f6b9a6', 7, 0.22);
      hill(h * 0.62, mix(ROSE, PLUM, 0.15), 3, 0.25, 1.6);
      hill(h * 0.52, mix('#c98e86', PLUM, 0.1), 1, 0.62, 0.9);
      fog(fogAmt, 20);
      if (parked) suv(ctx, w * 0.13, h * 0.66, m * 0.02, mix(PLUM, INK, 0.6), { glass: '#f3c7c0', dir: 1 });
      if (belleOn) belle(w * TOPX, h * TOPY + 2, m * 0.022, mix(RUST, INK, 0.2), bsway());
      if (climb >= 0) {
        // one step per beat: a little lift between beats
        const x = lerp(w * 0.2, w * TOPX - m * 0.09, climb);
        walker(ctx, x, slopeY(x) + 2 - hop * m * 0.006, m * 0.024, INK);
      }
      fog(0.6 * fogAmt, 40);
    };
    const farHills = (sp, y0 = 0.55) => {
      for (const [L, col, yy, s] of [[0, mix(ROSE, PLUM, 0.08), y0, sp * 0.3], [1, mix('#c98e86', PLUM, 0.25), y0 + 0.11, sp]]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-10, h + 10);
        for (let x = -10; x <= w + 10; x += w / 48) {
          const X = x / w + t * s;
          ctx.lineTo(x, h * yy + Math.sin(X * 6 + L * 2) * m * 0.05 + Math.sin(X * 13 + L) * m * 0.02);
        }
        ctx.lineTo(w + 10, h + 10);
        ctx.fill();
        ctx.strokeStyle = mix(col, INK, 0.3, 0.5);
        ctx.stroke();
      }
    };
    const drive = () => {
      sky('#f6d3cc', '#f0bfb6');
      wash(w * 0.75, h * 0.25, m * 0.15, '#f6b9a6', 7, 0.22);
      farHills(0.05);
      ctx.fillStyle = mix(PLUM, INK, 0.25);
      ctx.fillRect(-10, h * 0.8, w + 20, h * 0.25);
      ctx.fillStyle = mix(PAPER, ROSE, 0.2, 0.8);
      for (let x = -((t * m * 0.9) % (m * 0.2)); x < w; x += m * 0.2) ctx.fillRect(x, h * 0.88, m * 0.09, m * 0.01);
      // a fence post goes by on every beat
      for (let q = 0; q < 6; q++) {
        const idx = n - q, x = w * 1.1 - (bar - idx) * w * 0.3;
        ctx.fillStyle = mix(PLUM, INK, 0.5);
        ctx.fillRect(x, h * 0.72, m * 0.012, h * 0.09);
      }
      const bob = hop * m * 0.004;
      suv(ctx, w * 0.48, h * 0.84 - bob, m * 0.05, mix(PLUM, INK, 0.6), { glass: '#f3c7c0', spin: bar * 2 });
      fog(0.5, 33, 0.05);
    };
    // through the windscreen: hills, the road running in, the wheel, own hands
    const povWheel = (moving) => {
      sky('#f6d3cc', '#f0bfb6');
      farHills(moving ? 0.03 : 0, 0.42);
      if (!moving) belle(w * 0.62, h * 0.44, m * 0.02, mix(RUST, INK, 0.2), bsway());
      ctx.fillStyle = mix(PLUM, INK, 0.25);
      ctx.beginPath();
      ctx.moveTo(w * 0.47, h * 0.58); ctx.lineTo(w * 0.53, h * 0.58); ctx.lineTo(w * 0.95, h); ctx.lineTo(w * 0.05, h); ctx.fill();
      if (moving) for (let q = 0; q < 4; q++) {
        const z = ((bar / 2 + q / 4) % 1), s = z * z;
        ctx.fillStyle = mix(PAPER, ROSE, 0.2, 0.8);
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + s * 5), h * 0.58 + h * 0.42 * s, m * 0.008 * (1 + s * 5), h * 0.03 * (0.3 + s));
      }
      fog(0.4, 70, moving ? 0.08 : 0.01);
      const frame = mix(PLUM, INK, 0.7);
      ctx.fillStyle = frame;
      ctx.beginPath();
      ctx.moveTo(-10, -10); ctx.lineTo(w + 10, -10); ctx.lineTo(w + 10, h * 0.7); ctx.lineTo(w * 0.92, h * 0.1);
      ctx.lineTo(w * 0.08, h * 0.1); ctx.lineTo(-10, h * 0.7); ctx.fill();
      ctx.fillRect(-10, h * 0.72, w + 20, h * 0.3);
      ctx.fillStyle = mix(ROSE, PLUM, 0.4);
      ctx.fillRect(w * 0.62, h * 0.78, m * 0.12, m * 0.04);
      const steer = moving ? Math.sin(t * 0.6) * 0.07 + Math.sin(bar * Math.PI) * 0.015 : 0;
      ctx.save();
      ctx.translate(w * 0.38, h * 0.98);
      ctx.rotate(steer);
      ctx.strokeStyle = mix(INK, INK, 0);
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.28, Math.PI * 1.03, Math.PI * 1.97);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-m * 0.27, 0); ctx.lineTo(m * 0.27, 0); ctx.stroke();
      for (const sd of [-1, 1]) {
        const a = -Math.PI / 2 + sd * 0.95;
        hand(Math.cos(a) * m * 0.28, Math.sin(a) * m * 0.28, m * 0.07, sd * 0.6, sd);
      }
      ctx.restore();
    };
    // looking down at own boots: one step per beat on the grass
    const povFeet = ({ fogAmt = 0, dance = false, ground = mix(ROSE, PLUM, 0.3) }) => {
      ctx.fillStyle = ground;
      ctx.fillRect(-10, -10, w + 20, h + 20);
      const scroll = dance ? 0 : (bar * h * 0.18) % (h * 0.12);
      ctx.strokeStyle = mix(ground, INK, 0.35, 0.55);
      ctx.lineWidth = 1.4;
      for (let q = 0; q < 70; q++) {
        const gx = rnd(q, 1) * w, gy = ((rnd(q, 2) * h * 1.12 + scroll) % (h * 1.12)) - h * 0.06;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + Math.sin(t + q) * m * 0.01, gy - m * 0.03);
        ctx.stroke();
      }
      petals(1.2, '#d9665a');
      for (const sd of [-1, 1]) {
        let bx = w * 0.5 + sd * m * 0.13, by;
        if (dance) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (sd > 0 ? 0 : Math.PI / 2)));
          bx += Math.sin(bar * Math.PI / 2) * m * 0.06;
          by = h * 0.72 - lift * m * 0.05;
        } else {
          const fwd = (n + (sd > 0 ? 1 : 0)) % 2 === 0, s = smooth(0, 0.45, bar - n);
          by = lerp(fwd ? h * 0.8 : h * 0.58, fwd ? h * 0.58 : h * 0.8, s);
        }
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.roundRect(bx - m * 0.06, by, m * 0.12, h, m * 0.04);
        ctx.fill();
        ctx.fillStyle = mix(RUST, INK, 0.6);
        ctx.beginPath();
        ctx.ellipse(bx, by, m * 0.075, m * 0.05, 0, Math.PI, TAU);
        ctx.fill();
      }
      if (fogAmt) fog(fogAmt, 90, 0.04);
    };
    const crest = ({ lean = 0, fogAmt = 0.7, spin = 0.25 }) => {
      sky('#f6dad3', '#eab7b0');
      wash(w * 0.5, h * 0.35, m * 0.4, '#f7c6b8', 70, 0.16);
      hill(h * 0.78, mix(ROSE, PLUM, 0.25), 5, 0.5, 2);
      for (let q = 0; q < 7; q++) {
        const a = t * spin + (q / 7) * TAU;
        wash(w * 0.5 + Math.cos(a) * m * 0.55, h * 0.55 + Math.sin(a) * m * 0.18, m * 0.2, '#fdf0ee', 90 + q * 5, 0.12 * fogAmt, 3);
      }
      walker(ctx, w * (0.4 + 0.03 * lean), h * 0.8 - hop * m * 0.004, m * 0.11, INK);
      belle(w * (0.6 - 0.03 * lean), h * 0.8, m * 0.105, mix(RUST, INK, 0.25), bsway());
    };
    const lost = (find) => {
      sky('#f7e7e3', '#f1d3cd');
      hill(h * 0.74, mix(ROSE, PLUM, 0.12), 5, 0.5, 2);
      // they show for a moment on each downbeat, nearer as the chapter goes on
      const bx = lerp(w * 0.8, w * 0.6, find), bs = m * lerp(0.035, 0.07, find);
      belle(bx, h * 0.76, bs, mix(RUST, INK, 0.3, clamp(0.15 + 0.55 * down + find * 0.4)), bsway());
      const face = Math.floor(bar / 4) % 2 ? -1 : 1;
      ctx.save();
      ctx.translate(w * 0.36 + Math.sin(bar * Math.PI / 4) * m * 0.04, h * 0.78 - hop * m * 0.005);
      ctx.scale(face, 1);
      walker(ctx, 0, 0, m * 0.06, INK);
      ctx.restore();
      fog(2.2 - find, 110, 0.03);
      fog(1.6 - find, 140, 0.05);
    };
    const dance = (pov) => {
      sky('#f6dad3', '#eab7b0');
      wash(w * 0.5, h * 0.35, m * 0.4, '#f7c6b8', 70, 0.16);
      hill(h * 0.78, mix(ROSE, PLUM, 0.25), 5, 0.5, 2);
      for (let q = 0; q < 5; q++) {
        const a = t * 0.6 + (q / 5) * TAU;
        wash(w * 0.5 + Math.cos(a) * m * 0.6, h * 0.5 + Math.sin(a) * m * 0.2, m * 0.18, '#fdf0ee', 95 + q * 5, 0.08, 2);
      }
      if (pov) {
        belle(w * 0.5 + Math.sin(bar * Math.PI / 2) * m * 0.05, h * 1.15, m * 0.2, mix(RUST, INK, 0.25), Math.sin(bar * Math.PI) * 0.07);
        petals(2, '#d9665a', true);
        for (const sd of [-1, 1]) {
          const up = Math.abs(Math.sin(bar * Math.PI + (sd > 0 ? 0 : 1))) * m * 0.06;
          hand(w * 0.5 + sd * m * 0.4, h * 0.88 - up, m * 0.12, sd * -0.3, sd);
        }
      } else {
        dancer(ctx, w * 0.42, h * 0.8, m * 0.09, INK, bar);
        belle(w * 0.58, h * 0.8 - hop * m * 0.02, m * 0.09, mix(RUST, INK, 0.25), -Math.sin(bar * Math.PI) * 0.12);
        petals(2, '#d9665a', true);
      }
    };
    const photoWide = (flash) => {
      sky('#f8e2db', '#efc2b8');
      hill(h * 0.74, mix(ROSE, PLUM, 0.2), 6, 0.55, 1.8);
      fog(0.8, 60);
      belle(w * 0.68, h * 0.75, m * 0.075, mix(RUST, INK, 0.25), bsway(1.2));
      shooter(ctx, w * 0.3, h * 0.79 - hop * m * 0.003, m * 0.08, INK, { dir: 1, flash });
      const r = m * 0.2;
      ctx.strokeStyle = mix(INK, INK, 0, 0.45 + 0.4 * beat);
      ctx.lineWidth = 1.4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(w * 0.68 + sx * r, h * 0.55 + sy * (r * 0.75 - m * 0.03));
        ctx.lineTo(w * 0.68 + sx * r, h * 0.55 + sy * r * 0.75);
        ctx.lineTo(w * 0.68 + sx * (r - m * 0.03), h * 0.55 + sy * r * 0.75);
        ctx.stroke();
      }
    };
    const cameraBack = () => {
      sky('#f8e2db', '#efc2b8');
      hill(h * 0.8, mix(ROSE, PLUM, 0.2), 6, 0.55, 1.8);
      fog(0.7, 61);
      belle(w * 0.52, h * 0.86, m * 0.11, mix(RUST, INK, 0.25), bsway(1.2));
      const cw = m * 0.46, chh = m * 0.3, cx = w * 0.5, cy = h * 0.64 + hop * m * 0.004;
      ctx.fillStyle = mix(INK, PLUM, 0.2);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - cw / 2, cy - chh / 2, cw, chh, m * 0.03);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f1c9c4';
      ctx.fillRect(cx - cw * 0.3, cy - chh * 0.32, cw * 0.48, chh * 0.5);
      belle(cx - cw * 0.06, cy + chh * 0.17, chh * 0.1, mix(RUST, INK, 0.3), bsway());
      ctx.fillStyle = mix('#d9665a', PAPER, 0.3, 0.4 + 0.6 * beat); // the focus light blinks with the beat
      ctx.beginPath();
      ctx.arc(cx + cw * 0.32, cy - chh * 0.2, m * 0.012, 0, TAU);
      ctx.fill();
      hand(cx - cw / 2 + m * 0.02, cy + chh * 0.2, m * 0.1, 0.75, -1);
      hand(cx + cw / 2 - m * 0.02, cy + chh * 0.2, m * 0.1, -0.75, 1);
    };
    const finder = (zoom, flash) => {
      sky('#f8e2db', '#efc2b8');
      hill(h * 0.8, mix(ROSE, PLUM, 0.2), 6, 0.55, 1.8);
      fog(0.7, 61);
      belle(w * 0.52, h * (0.86 + 0.26 * (zoom - 1)), m * 0.11 * zoom, mix(RUST, INK, 0.25), bsway(1.3));
      const fw = w * 0.8, fh = h * 0.76, fx = (w - fw) / 2, fy = (h - fh) / 2;
      ctx.fillStyle = mix(INK, INK, 0, 0.88);
      ctx.beginPath();
      ctx.rect(-10, -10, w + 20, h + 20);
      ctx.roundRect(fx, fy, fw, fh, m * 0.04);
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,248,240,0.75)';
      ctx.lineWidth = 1.5;
      const c = m * 0.05;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x0 = fx + m * 0.03 + sx * (fw - m * 0.06), y0 = fy + m * 0.03 + sy * (fh - m * 0.06);
        ctx.beginPath();
        ctx.moveTo(x0, y0 + (sy ? -c : c));
        ctx.lineTo(x0, y0);
        ctx.lineTo(x0 + (sx ? -c : c), y0);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, m * (0.05 + 0.012 * (1 - beat)), 0, TAU); // the focus ring breathes on the beat
      ctx.stroke();
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,250,246,${Math.min(0.45, flash)})`;
        ctx.fillRect(-10, -10, w + 20, h + 20);
      }
    };
    const print = (grow, figures = true) => {
      sky('#f3c7c0', '#f6e0d9');
      const pw = lerp(m * 0.36, w * 1.3, grow), ph = pw * 1.15;
      const px = w * 0.5, py = lerp(h * 0.42, h * 0.38, grow);
      ctx.fillStyle = PAPER;
      ctx.fillRect(px - pw / 2 - m * 0.015, py - ph / 2 - m * 0.015, pw + m * 0.03, ph + m * 0.1 * (1 - grow) + m * 0.03);
      ctx.save();
      ctx.beginPath();
      ctx.rect(px - pw / 2, py - ph / 2, pw, ph);
      ctx.clip();
      const g = ctx.createLinearGradient(0, py - ph / 2, 0, py + ph / 2);
      g.addColorStop(0, '#e98f8a');
      g.addColorStop(1, '#f9d7c4');
      ctx.fillStyle = g;
      ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph);
      for (let q = 0; q < 8; q++) {
        const drift = Math.sin(t * 0.3 + q) * pw * 0.02;
        wash(px + (rnd(q, 1) - 0.4) * pw * 0.5 + drift, py + (rnd(q, 2) - 0.5) * ph * 0.4, pw * (0.12 + 0.1 * rnd(q, 3)) * (1 + 0.08 * beat), q % 2 ? '#fff1ec' : '#d67a72', 300 + q * 7, 0.25 * (0.4 + grow), 3);
      }
      belle(px + pw * 0.08, py + ph * 0.42, pw * 0.13, mix(RUST, PLUM, 0.4, 0.55 * (1 - grow * 0.6)), bsway());
      ctx.restore();
      hill(h * lerp(0.95, 0.8, grow), mix(ROSE, PLUM, 0.4), 8, 0.5, 1.6);
      if (figures && grow > 0.3) {
        ctx.globalAlpha = smooth(0.3, 0.6, grow);
        walker(ctx, w * 0.24, h * 0.83 + 2 - hop * m * 0.004, m * 0.026, INK);
        belle(w * 0.3, h * 0.83 + 2, m * 0.025, mix(RUST, INK, 0.3), bsway());
        ctx.globalAlpha = 1;
      }
      petals(2 + 2 * grow, '#d9665a', grow > 0.5);
    };
    const tailgate = (late) => {
      sky(mix('#c86a78', '#4a3150', late), mix('#f3b49a', '#d78a7a', late));
      wash(w * 0.3, h * 0.5, m * 0.16, '#ffd3a8', 501, 0.4);
      for (let q = 0; q < 5; q++) wash(w * (0.1 + q * 0.2) + Math.sin(t * 0.1 + q) * m * 0.02, h * (0.22 + rnd(q, 3) * 0.12), m * 0.16, '#f0a3a0', 530 + q * 9, 0.18, 3);
      hill(h * 0.56, mix(PLUM, INK, 0.3), 9, 0.4, 1.5);
      seated(w * 0.6, h * 0.6, m * 0.05, mix(RUST, INK, 0.3), false);
      fog(0.4, 81);
      const frame = mix(PLUM, INK, 0.7);
      ctx.fillStyle = frame;
      ctx.beginPath();
      ctx.moveTo(-10, -10); ctx.lineTo(w + 10, -10); ctx.lineTo(w + 10, h + 10);
      ctx.lineTo(w * 0.9, h + 10); ctx.lineTo(w * 0.92, h * 0.17); ctx.quadraticCurveTo(w * 0.5, h * 0.11, w * 0.08, h * 0.17);
      ctx.lineTo(w * 0.1, h + 10); ctx.lineTo(-10, h + 10); ctx.fill();
      ctx.fillStyle = mix(RUST, PAPER, 0.25);
      ctx.fillRect(w * 0.1, h * 0.72, w * 0.8, h * 0.3);
      ctx.fillStyle = mix(RUST, INK, 0.55);
      ctx.fillRect(w * 0.1, h * 0.72, w * 0.8, m * 0.012);
      // own boots swinging over the bumper, in time
      for (const sd of [-1, 1]) {
        const sw = Math.sin(bar * Math.PI / 2 + sd) * m * 0.015, bx = w * 0.5 + sd * m * 0.13;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.roundRect(bx - m * 0.06, h * 0.7, m * 0.12, h * 0.32, m * 0.04);
        ctx.fill();
        ctx.fillStyle = mix(RUST, INK, 0.6);
        ctx.beginPath();
        ctx.ellipse(bx + sw, h * 0.7, m * 0.075, m * 0.05, 0, Math.PI, TAU);
        ctx.fill();
      }
    };
    const dusk = (late, stars = 0) => {
      sky(mix('#c86a78', '#4a3150', late), mix('#f3b49a', '#d78a7a', late));
      wash(w * 0.25, h * 0.45, m * 0.14, '#ffd3a8', 500, 0.35 * (1 - late * 0.6));
      for (let q = 0; q < 6; q++) wash(w * (0.1 + q * 0.17) + Math.sin(t * 0.08 + q) * m * 0.03, h * (0.2 + rnd(q, 3) * 0.15), m * 0.16, mix('#f0a3a0', '#7a4a6a', late), 520 + q * 9, 0.18, 3);
      const sc = Math.floor(stars * 30);
      for (let q = 0; q < sc; q++) {
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + q) * (q % 4 === n % 4 ? beat : 0.3);
        ctx.fillStyle = `rgba(255,248,230,${0.4 + 0.6 * tw})`;
        ctx.beginPath();
        ctx.arc(rnd(q, 70) * w, rnd(q, 71) * h * 0.55, m * (0.003 + 0.003 * rnd(q, 72)), 0, TAU);
        ctx.fill();
      }
      if (late > 0.5) {
        ctx.fillStyle = `rgba(255,248,230,${smooth(0.5, 0.9, late) * (0.7 + 0.3 * beat)})`;
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.18, m * 0.007, 0, TAU);
        ctx.fill();
      }
      hill(h * 0.72, mix(PLUM, INK, 0.35 + 0.3 * late), 9, 0.55, 1.5);
      const base = h * 0.73;
      suv(ctx, w * 0.6, base, m * 0.06, mix(PLUM, INK, 0.75), { glass: mix('#f3b49a', PLUM, 0.5 + 0.3 * late), dir: -1, open: 1, lights: stars > 0 ? 0.4 : 0 });
      const sway = Math.sin(bar * Math.PI * 0.5) * m * 0.003;
      seated(w * 0.36 + sway, base, m * 0.065, INK, true);
      seated(w * 0.44 - sway, base, m * 0.062, mix(RUST, INK, 0.3), false);
      fog(0.5 * (1 - late), 80);
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    // ---- the chapters, each cut into framings on the music ----
    if (ch === 0) cam(lerp(1.25, 1.05, u), 0.55, 0.55, () => hills({ belleOn: true }));
    if (ch === 1) view([
      () => cam(1.05, 0.5, 0.6, drive),
      () => cam(1.05, 0.5, 0.5, () => povWheel(true)),
      () => cam(2.3, 0.48, 0.76, drive),
      () => cam(1.6, 0.25, 0.5, drive),
    ])();
    if (ch === 2) view([
      () => cam(1.1, 0.5, 0.55, () => hills({ parked: true })),
      () => cam(1.05, 0.5, 0.5, () => povWheel(false)),
      () => cam(3.2, TOPX, TOPY - 0.06, () => hills({ parked: true })),
      () => cam(2.6, 0.16, 0.6, () => { hills({ parked: true }); walker(ctx, w * 0.2, h * 0.665 - hop * m * 0.002, m * 0.01, INK); }),
    ])();
    if (ch === 3) {
      const climb = smooth(0, 1, u);
      const x = lerp(w * 0.2, w * TOPX - m * 0.09, climb);
      view([
        () => cam(1.1, 0.5, 0.55, () => hills({ climb, parked: true })),
        () => cam(1.05, 0.5, 0.5, () => povFeet({})),
        () => cam(2.6, x / w, slopeY(x) / h - 0.05, () => hills({ climb, parked: true })),
        () => cam(3.4, TOPX, TOPY - 0.06, () => hills({ climb, parked: true })),
      ])();
    }
    if (ch === 4) {
      const lean = smooth(0, 1, u);
      view([
        () => cam(1.05, 0.5, 0.6, () => crest({ lean })),
        () => cam(2.2, 0.6, 0.45, () => crest({ lean })),
        () => cam(2.2, 0.4, 0.45, () => crest({ lean })),
        () => cam(1.6, 0.5, 0.55, () => { crest({ lean }); petals(2); }),
      ])();
    }
    if (ch === 5) {
      const find = smooth(0.55, 1, u);
      view([
        () => cam(1.05, 0.5, 0.6, () => lost(find)),
        () => cam(1.05, 0.5, 0.5, () => povFeet({ fogAmt: 2.4 - find * 1.5 })),
        () => cam(2.4, 0.36, 0.62, () => lost(find)),
        () => cam(2.2, lerp(0.8, 0.6, find), 0.66, () => lost(find)),
      ])();
    }
    if (ch === 6) view([
      () => cam(1.1, 0.5, 0.6, () => dance(false)),
      () => cam(1.05, 0.5, 0.5, () => dance(true)),
      () => cam(2.3, 0.45, 0.55, () => dance(false)),
      () => cam(1.05, 0.5, 0.5, () => povFeet({ dance: true })),
    ])();
    if (ch === 7) {
      // the shutter goes on a downbeat every other bar
      const fire = Math.floor(bar / 4) % 2 ? down * 0.45 : 0;
      view([
        () => cam(1.05, 0.5, 0.6, () => photoWide(fire)),
        () => cam(1.05, 0.5, 0.5, cameraBack),
        () => cam(1, 0.5, 0.5, () => finder(1.5, fire), 0),
        () => cam(2.6, 0.68, 0.55, () => photoWide(0)),
      ])();
    }
    if (ch === 8) {
      const grow = smooth(0, 0.85, u);
      view([
        () => cam(1.05, 0.5, 0.5, () => print(grow)),
        () => cam(1.05, 0.5, 0.5, () => finder(1.9, down * 0.4), 0),
        () => cam(1.8, 0.5, 0.38, () => print(grow, false)),
        () => cam(1.25, 0.5, 0.6, () => { dance(false); petals(4); }),
      ])();
    }
    if (ch === 9) {
      const late = u * 0.7;
      view([
        () => cam(1.05, 0.5, 0.5, () => tailgate(late)),
        () => cam(1.05, 0.5, 0.55, () => dusk(late)),
        () => cam(2.4, 0.4, 0.6, () => dusk(late)),
        () => cam(2.2, 0.78, 0.22, () => dusk(late)),
      ])();
    }
    if (ch === 10) {
      const late = 0.7 + 0.3 * u;
      view([
        () => cam(lerp(1.5, 1.02, u), 0.45, 0.6, () => dusk(late, u)),
        () => cam(1.05, 0.5, 0.5, () => tailgate(late)),
      ])();
    }

    // beat accents: a petal on every beat over the wide world, a rose bloom on each downbeat
    if (ch >= 4 && ch <= 9) petals(ch === 8 ? 3 : 1);
    if (ch === 8) {
      // at the climax every beat throws a ring of petals out from the middle of the picture
      const age = bar - n, R = m * (0.08 + age * 0.7 * E);
      for (let q = 0; q < 14; q++) {
        const a = (q / 14) * TAU + n * 0.7;
        ctx.fillStyle = mix(q % 3 ? '#d9665a' : '#fff1ec', '#d9665a', 0, 0.85 * Math.sqrt(1 - age));
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + Math.cos(a) * R * 1.4, h * 0.42 + Math.sin(a) * R, m * 0.022, m * 0.012, a, 0, TAU);
        ctx.fill();
      }
    }
    if (down > 0.02) {
      const bx = rnd(Math.floor(bar / 4), 5) * w, by = rnd(Math.floor(bar / 4), 6) * h;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, m * 0.8);
      g.addColorStop(0, `rgba(232,140,130,${0.16 * down * E * (ch === 8 ? 1.6 : 1)})`);
      g.addColorStop(1, 'rgba(232,140,130,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // a wet bloom of bare paper at each phrase change: the page breathes between sections
    const pb = f.pu * 16;
    if (pb < 1 && ch > 0) {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, m * (0.3 + pb * 0.9));
      g.addColorStop(0, `rgba(247,239,233,${0.42 * (1 - pb)})`);
      g.addColorStop(1, 'rgba(247,239,233,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
