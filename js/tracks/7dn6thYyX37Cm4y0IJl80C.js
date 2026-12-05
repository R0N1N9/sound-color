// Night Out — Nariaki. Fast, bright, restless city-night energy: the pull of
// going out and staying out, everything streaking past.
// STYLE: ukiyo-e night print: flat colour fields with bold ink outlines,
// bokashi-graded skies, wave-patterned water, a yellow moon, a red seal;
// rain as long straight ink strokes, fireworks as stamped chrysanthemums.
// STORY: the ronin drives out under the moon, across the lantern bridge and into
// the city, parks and follows the drums into the festival street, dances, keeps
// dancing when the rain comes, photographs the fireworks from the bridge, and at
// the top of the night is in the middle of all of it at once. Then the slow drive
// home at dawn, and a sit by the river beside the SUV.
//   0 rooftops under the moon (title)  1 setting out     2 the lantern bridge
//   3 the city rushing past            4 following the drums on foot
//   5 dancing in the street            6 the rain comes, nobody leaves
//   7 fireworks, one frame of it       8 everything at once (climax)
//   9 the drive home at dawn           10 by the river
// First-person shots: the wheel (1, 2, 3, 9), own feet on the street (4, 5, 6, 8),
// the viewfinder (7).
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.32, 0.41, 0.51, 0.61, 0.71, 0.84, 0.92];
const SHOTS = [
  ['roofs'],
  ['roofs', 'wheel', 'bridge'],
  ['bridge', 'lanterns', 'wheel'],
  ['wheel', 'bridge', 'lanterns'],
  ['walk', 'feet', 'street'],
  ['street', 'close', 'feet'],
  ['street', 'close', 'feet', 'walk'],
  ['fireworks', 'shoot', 'finder'],
  ['street', 'fireworks', 'close', 'feet', 'shoot'],
  ['wheel', 'bridge'],
  ['dawn', 'sit'],
];
const CADENCE = [16, 16, 16, 16, 8, 8, 8, 8, 4, 16, 16];
const PRUSSIAN = '#1f3a5f', INDIGO = '#16213a', PAPER = '#efe3c8', VERMILION = '#c8442c', MOON = '#ffde00', INK = '#1a1714';

export default {
  kind: '2d',
  look: { fg: '#f6ecd6', accent: '#ffde00', scrim: '#16213a' },
  style: { fps: 12, overlay: 'paper', grade: 'contrast(1.05)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.125, text: 'The night has somewhere to be. So do you.' },
    { at: 0.13, until: 0.215, text: 'Over the bridge, the lanterns come on one by one.' },
    { at: 0.22, until: 0.315, text: 'Every light leans toward you, then it is gone.' },
    { at: 0.32, until: 0.405, text: 'Park anywhere. Follow the drums.' },
    { at: 0.41, until: 0.505, text: 'Out of the car and into the noise.' },
    { at: 0.51, until: 0.605, text: 'Rain comes. Nobody goes home.' },
    { at: 0.61, until: 0.705, text: 'Keep one frame of it before morning.' },
    { at: 0.71, until: 0.835, text: 'Everything at once, and you in the middle.' },
    { at: 0.84, until: 0.915, text: 'Home slow. The city still humming behind you.' },
    { at: 0.92, until: 0.99, text: 'Sit by the water. Let the night wind down.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, energy } = f;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS), lw = Math.max(1.2, m * 0.004);
    const e = every(f, CADENCE[ch]);
    const list = SHOTS[ch], shot = list[e.i % list.length];
    const amp = (0.6 + 0.4 * energy) * (ch === 8 ? 1.3 : ch >= 4 && ch <= 7 ? 1.1 : ch >= 9 ? 0.6 : 0.85);
    const bob = Math.abs(Math.sin(bar * Math.PI));
    const dawn = ch >= 9 ? smooth(0.84, 0.95, p) : 0;
    const rain = ch === 6 ? smooth(0, 0.08, u) : ch === 7 ? 1 - smooth(0, 0.3, u) : 0;

    const shape = (pts, fill) => {
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    // bokashi: a graded band of colour at the top of the sky
    const sky = (top, low) => {
      ctx.fillStyle = low;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.45);
      g.addColorStop(0, top);
      g.addColorStop(1, mix(top, top, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 1.45);
    };
    const night = () => sky(mix(INDIGO, VERMILION, dawn * 0.6), mix(PRUSSIAN, PAPER, dawn * 0.8));
    const moon = (x, y, r) => {
      ctx.fillStyle = mix(MOON, PAPER, 0.5, 0.25 + 0.1 * beat * amp);
      ctx.beginPath();
      ctx.arc(x, y, r * (1.35 + 0.05 * beat), 0, TAU);
      ctx.fill();
      ctx.fillStyle = MOON;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    const clouds = (y, seed) => {
      for (let k = 0; k < 3; k++) {
        const cx = ((rnd(k, seed) * w + t * m * 0.02) % (w * 1.4)) - w * 0.2, cw = m * (0.25 + rnd(k, seed + 1) * 0.2);
        ctx.fillStyle = mix(PAPER, PRUSSIAN, 0.35, 0.85);
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.8;
        ctx.beginPath();
        ctx.roundRect(cx, y + k * m * 0.035, cw, m * 0.025, m * 0.0125);
        ctx.fill();
        ctx.stroke();
      }
    };
    // seigaiha water: overlapping rows of concentric arcs
    const water = (top, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(-w, top, w * 3, h * 2);
      const r = m * 0.035, drift = (t * m * 0.03) % (r * 2);
      ctx.strokeStyle = mix(PAPER, color, 0.55);
      ctx.lineWidth = lw * 0.6;
      for (let row = 0; top + row * r * 0.55 < h + r; row++) for (let x = -r * 2 + (row % 2) * r - drift; x < w + r * 2; x += r * 2) {
        for (let k = 1; k <= 3; k++) {
          ctx.beginPath();
          ctx.arc(x, top + row * r * 0.55 + r, r * (k / 3), Math.PI, TAU);
          ctx.stroke();
        }
      }
    };
    const roofs = (base, n, seed, fill, scroll = 0) => {
      const span = w * 1.1 / n, off = ((scroll % span) + span) % span;
      for (let k = -1; k <= n; k++) {
        const idx = k + Math.floor(scroll / span);
        const x = k * span - w * 0.05 - off, rw = span * 1.05, rh = m * (0.08 + rnd(idx, seed) * 0.12);
        shape([[x, h * 2], [x, base - rh], [x + rw, base - rh], [x + rw, h * 2]], mix(fill, INK, 0.25));
        shape([[x - rw * 0.12, base - rh], [x + rw * 0.15, base - rh - m * 0.05], [x + rw * 0.85, base - rh - m * 0.05], [x + rw * 1.12, base - rh]], fill);
        if (rnd(idx, seed + 3) < 0.6) {
          // windows answer the beat, a few at a time
          const on = (f.n + idx) % 3 === 0 ? beat : 0;
          ctx.fillStyle = mix(MOON, VERMILION, 0.3, (0.55 + 0.45 * on) * (1 - dawn * 0.7));
          ctx.fillRect(x + rw * 0.3, base - rh * 0.6, rw * 0.15, rh * 0.25);
        }
      }
    };
    const lantern = (x, y, s, on = 1) => {
      ctx.fillStyle = mix(MOON, VERMILION, 0.4, 0.25 * on);
      ctx.beginPath();
      ctx.arc(x, y, s * 2.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(VERMILION, MOON, 0.25 * on);
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.8, s, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.7;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(x - s * 0.5, y - s * 1.1, s, s * 0.22);
      ctx.fillRect(x - s * 0.5, y + s * 0.9, s, s * 0.22);
    };
    const bridge = (y, span) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.02;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - span, y + m * 0.08);
      ctx.quadraticCurveTo(w * 0.5, y - m * 0.12, w * 0.5 + span, y + m * 0.08);
      ctx.stroke();
      ctx.strokeStyle = VERMILION;
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - span, y + m * 0.02);
      ctx.quadraticCurveTo(w * 0.5, y - m * 0.18, w * 0.5 + span, y + m * 0.02);
      ctx.stroke();
      for (let k = 0; k <= 10; k++) {
        const q = k / 10, bx = w * 0.5 - span + q * span * 2, by = y + m * 0.08 - Math.sin(q * Math.PI) * m * 0.1;
        ctx.fillStyle = INK;
        ctx.fillRect(bx - lw, by - m * 0.07, lw * 2, m * 0.07);
      }
    };
    const archY = (x, y, span) => { const q = (x - (w * 0.5 - span)) / (span * 2); return y + m * 0.08 - Math.sin(Math.max(0, Math.min(1, q)) * Math.PI) * m * 0.1; };
    const seal = () => {
      const s = 1 + 0.12 * down * amp;
      ctx.fillStyle = VERMILION;
      ctx.fillRect(w * 0.9, h * 0.1, m * 0.04 * s, m * 0.055 * s);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = lw * 0.6;
      ctx.strokeRect(w * 0.9 + m * 0.006, h * 0.1 + m * 0.006, m * 0.028 * s, m * 0.043 * s);
    };
    // fireworks as stamped chrysanthemums: one bursts on every downbeat
    const fireworks = (cx, cy, size, n = 3) => {
      for (let k = 0; k < n; k++) {
        const b0 = Math.floor(bar / 4) - k, age = (bar - b0 * 4) / 4;
        if (age > 1.6) continue;
        const x = cx + (rnd(b0, 1) - 0.5) * w * 0.7, y = cy + (rnd(b0, 2) - 0.5) * h * 0.25;
        const r = size * (0.4 + 0.6 * smooth(0, 0.5, age)) * (0.7 + 0.5 * rnd(b0, 3));
        const col = [MOON, VERMILION, PAPER, '#7fc4c0'][Math.floor(rnd(b0, 4) * 4)];
        const fade = 1 - smooth(0.5, 1.6, age);
        ctx.strokeStyle = mix(col, col, 0, fade);
        ctx.lineWidth = lw * 1.2;
        for (let s = 0; s < 18; s++) {
          const a = (s / 18) * TAU + rnd(b0, 5);
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3 + age * m * 0.03);
          ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r + age * age * m * 0.06);
          ctx.stroke();
          ctx.fillStyle = mix(col, PAPER, 0.3, fade);
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r + age * age * m * 0.06, lw * 1.3, 0, TAU);
          ctx.fill();
        }
      }
    };
    const rainfall = (a) => {
      if (a <= 0) return;
      ctx.strokeStyle = mix(PAPER, PRUSSIAN, 0.3, 0.55 * a);
      ctx.lineWidth = lw * 0.6;
      for (let k = 0; k < 90; k++) {
        const x = ((rnd(k, 70) + t * 0.15) % 1) * w * 1.2 - w * 0.1, y = ((rnd(k, 71) + t * 1.6) % 1) * h * 1.3 - h * 0.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * 0.03, y + m * 0.16);
        ctx.stroke();
      }
    };
    // the festival crowd, swaying on the beat; heads bob, arms up on the downbeat
    const crowd = (y, s, n, seed, col) => {
      for (let k = 0; k < n; k++) {
        const cx = (k + 0.5) * (w / n) + (rnd(k, seed) - 0.5) * w / n * 0.6, sway = Math.sin(bar * Math.PI + k) * m * 0.008;
        ctx.save();
        ctx.translate(cx + sway, y - bob * s * 0.15 * ((k % 2) ? 1 : 0.5));
        ctx.rotate(Math.sin(bar * Math.PI + k) * 0.1);
        walker(ctx, 0, 0, s * (0.85 + 0.3 * rnd(k, seed + 1)), col);
        if (down > 0.5 && k % 3 === 0) {
          ctx.strokeStyle = col;
          ctx.lineWidth = s * 0.16;
          ctx.beginPath();
          ctx.moveTo(0, -2.2 * s);
          ctx.lineTo(s * 0.5, -3.6 * s);
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    // camera: every cut slides in hard from the side; the frame hits on the beat
    ctx.save();
    const dir = e.i % 2 ? 1 : -1;
    const z = 1 + 0.012 * beat * amp + 0.02 * down * amp * (ch >= 4 && ch <= 8 ? 1 : 0.3);
    ctx.translate(dir * w * 0.1 * e.hit * (ch ? 1 : 0), 0);
    ctx.translate(w / 2, h / 2);
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);

    if (shot === 'roofs') {
      // rooftops under the moon; the SUV threads the lane below, headlights out
      night();
      moon(w * 0.68, h * (0.3 - 0.04 * u), m * 0.12);
      clouds(h * 0.36, 1);
      const scroll = ch ? t * m * 0.15 : t * m * 0.02;
      roofs(h * 0.72, 7, 2, mix(PRUSSIAN, INK, 0.3), scroll * 0.4);
      ctx.fillStyle = mix(INK, PRUSSIAN, 0.3);
      ctx.fillRect(-w, h * 0.86, w * 3, h);
      if (ch) {
        const x = lerp(w * 0.15, w * 0.85, e.u);
        suv(ctx, x, h * 0.9 - bob * m * 0.004, m * 0.03, INK, { glass: mix(MOON, PRUSSIAN, 0.5), lights: 0.8 + 0.2 * beat, spin: t * 10, lamp: MOON });
      }
      if (!ch) roofs(h * 0.96, 5, 9, mix(PRUSSIAN, INK, 0.55), scroll);
      else {
        // a low wall along the lane, posts passing in time
        ctx.fillStyle = mix(PRUSSIAN, INK, 0.55);
        ctx.fillRect(-w, h * 0.93, w * 3, h);
        for (let k = -1; k < 10; k++) {
          const x = k * w / 8 - ((scroll * 0.8) % (w / 8));
          ctx.fillStyle = INK;
          ctx.fillRect(x, h * 0.91, lw * 3, h * 0.1);
        }
      }
      seal();
    }

    if (shot === 'bridge') {
      night();
      moon(w * 0.78, h * 0.2, m * 0.08);
      clouds(h * 0.3, 7);
      roofs(h * 0.58, 9, 5, mix(PRUSSIAN, INK, 0.45), t * m * 0.01);
      water(h * 0.66, mix(PRUSSIAN, PAPER, dawn * 0.3));
      const by = h * 0.62, span = w * 0.42;
      bridge(by, span);
      // lanterns come on one per beat through the chapter, then all pulse together
      const lit = ch === 2 ? Math.floor(u * 40) : 99;
      for (let k = 0; k < 6; k++) {
        const lx = w * 0.5 - span + (k + 0.5) * (span * 2 / 6);
        const on = k < lit ? 0.7 + 0.3 * beat : 0.1;
        lantern(lx, archY(lx, by, span) - m * 0.1 + Math.sin(t * 2 + k) * m * 0.004, m * 0.016, on * (1 - dawn * 0.6));
      }
      const x = lerp(w * 0.1, w * 0.9, e.u), y = archY(x, by, span) - m * 0.006 - bob * m * 0.003;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(archY(x + 2, by, span) - archY(x - 2, by, span), 4));
      ctx.strokeStyle = MOON;
      ctx.lineWidth = m * 0.004;
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(m * 0.05, -m * 0.014 - k * m * 0.004);
        ctx.lineTo(m * (0.2 + k * 0.06), -m * 0.018 - k * m * 0.01);
        ctx.stroke();
      }
      suv(ctx, 0, 0, m * 0.018, INK, { glass: mix(MOON, PRUSSIAN, 0.5), lights: 1 - dawn * 0.5, spin: t * 10 });
      ctx.restore();
      seal();
    }

    if (shot === 'lanterns') {
      // insert: a street of lanterns rushing past the side window, lighting on the beat
      sky(INDIGO, PRUSSIAN);
      const sp = t * m * 0.9;
      for (let k = -1; k < 8; k++) {
        const span = w / 5, x = k * span - (sp % span), idx = k + Math.floor(sp / span);
        const on = (idx + f.n) % 2 === 0 ? 0.6 + 0.4 * beat : 0.35;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x - span * 0.5, h * 0.12);
        ctx.quadraticCurveTo(x, h * 0.2, x + span * 0.5, h * 0.12);
        ctx.stroke();
        lantern(x, h * 0.34 + Math.sin(idx) * m * 0.02, m * 0.07, on);
      }
      // motion streaks of the lights below
      ctx.strokeStyle = mix(MOON, VERMILION, 0.3, 0.8);
      ctx.lineWidth = lw * 1.5;
      for (let k = 0; k < 12; k++) {
        const y = h * (0.62 + rnd(k, 3) * 0.3), x = ((rnd(k, 4) - t * 0.8) % 1 + 1) % 1 * w * 1.4 - w * 0.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + m * 0.3, y);
        ctx.stroke();
      }
      // the window frame
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 1.06);
      ctx.fillRect(-w, h * 0.94, w * 3, h);
    }

    if (shot === 'wheel') {
      // first person in the driver's seat: the street rushes at the windscreen
      night();
      moon(w * 0.62, h * 0.22, m * 0.06);
      const vx = w * 0.5 + Math.sin(t * 0.5) * m * 0.04, vy = h * 0.42;
      shape([[vx - m * 0.01, vy], [vx + m * 0.01, vy], [w * 0.9, h], [w * 0.1, h]], mix(INK, PRUSSIAN, 0.4));
      const speed = ch === 9 ? 0.35 : 0.9;
      for (const side of [-1, 1]) {
        shape([[vx + side * m * 0.02, vy - m * 0.02], [vx + side * m * 0.02, vy + m * 0.01], [vx + side * w * 0.8, h * 0.9], [vx + side * w * 0.8, h * 0.05]], mix(PRUSSIAN, INK, 0.5 - dawn * 0.3));
        for (let k = 0; k < 9; k++) {
          const zz = ((k / 9 + t * speed) % 1), q = zz * zz;
          lantern(vx + side * lerp(m * 0.03, w * 0.55, q), lerp(vy - m * 0.02, h * 0.08, q), m * lerp(0.003, 0.04, q), (0.6 + 0.4 * beat) * (1 - dawn * 0.7));
        }
      }
      ctx.strokeStyle = MOON;
      ctx.lineWidth = lw;
      for (let k = 0; k < 14; k++) {
        const zz = (rnd(k, 3) + t * 1.4 * speed) % 1, side = k % 2 ? 1 : -1, a = vx + side * lerp(m * 0.02, w * 0.6, zz * zz);
        ctx.beginPath();
        ctx.moveTo(a, lerp(vy, h * 0.2, zz * zz * rnd(k, 4)));
        ctx.lineTo(a + side * m * 0.08 * zz, lerp(vy, h * 0.2, zz * zz * rnd(k, 4)) - m * 0.01 * zz);
        ctx.stroke();
      }
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 1.07);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.85); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.85); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-w, h * 0.8); ctx.quadraticCurveTo(w * 0.5, h * 0.74, w * 2, h * 0.8); ctx.lineTo(w * 2, h * 2); ctx.lineTo(-w, h * 2); ctx.fill();
      const turn = Math.sin(t * 0.8) * 0.15;
      ctx.save();
      ctx.translate(w * 0.38, h * 0.93 - bob * m * 0.004);
      ctx.rotate(turn);
      ctx.strokeStyle = '#2a2420';
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = mix(PAPER, VERMILION, 0.2);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        // a hand drums the wheel on every beat
        ctx.ellipse(sx * m * 0.21, -m * 0.16 - (sx > 0 ? (1 - bob) * m * 0.012 : 0), m * 0.025, m * 0.035, sx * 0.6, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      ctx.restore();
    }

    const streetBack = () => {
      sky(INDIGO, mix(PRUSSIAN, VERMILION, 0.15));
      if (ch >= 7) fireworks(w * 0.5, h * 0.18, m * 0.14, 2);
      roofs(h * 0.5, 6, 11, mix(PRUSSIAN, INK, 0.2), shot === 'walk' ? t * m * 0.08 : 0);
      for (let row = 0; row < 2; row++) for (let k = 0; k < 12; k++) {
        const lx = (k + 0.5 + row * 0.5) * (w / 12) - (shot === 'walk' ? (t * m * 0.12) % (w / 12) : 0), ly = h * (0.2 + row * 0.08) + Math.sin(k * 0.9 + t) * m * 0.006;
        lantern(lx, ly, m * 0.018, rnd(k + row * 20, f.n) < 0.75 ? 0.6 + 0.4 * beat : 0.3);
      }
      const lit = ctx.createLinearGradient(0, h * 0.5, 0, h);
      lit.addColorStop(0, mix(PAPER, VERMILION, 0.35 + 0.1 * rain));
      lit.addColorStop(1, mix(PAPER, rain ? PRUSSIAN : MOON, 0.25 + 0.2 * rain));
      ctx.fillStyle = lit;
      ctx.fillRect(-w, h * 0.52, w * 3, h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(-w, h * 0.52); ctx.lineTo(w * 2, h * 0.52); ctx.stroke();
      if (rain > 0) {
        // puddles holding the lanterns
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = mix(PRUSSIAN, PAPER, 0.2, 0.5 * rain);
          ctx.beginPath();
          ctx.ellipse(w * (0.1 + k * 0.17), h * (0.62 + 0.3 * rnd(k, 8)), m * 0.08, m * 0.015, 0, 0, TAU);
          ctx.fill();
        }
      }
    };

    if (shot === 'walk') {
      // on foot: past the shopfronts toward the drums, one step per beat; the SUV left behind
      streetBack();
      crowd(h * 0.72, m * 0.03, 7, 3, mix(INK, PRUSSIAN, 0.4));
      if (ch === 4) suv(ctx, w * 0.15 - e.u * w * 0.3, h * 0.92, m * 0.03, INK, { glass: PRUSSIAN, dir: 1 });
      const x = w * 0.55, y = h * 0.9 - bob * m * 0.012;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(bar * Math.PI) * 0.06);
      walker(ctx, 0, 0, m * 0.06, INK);
      ctx.restore();
    }

    if (shot === 'street') {
      // the festival street: the ronin dancing in the middle of the crowd
      streetBack();
      crowd(h * 0.8, m * 0.04, 9, 1, mix(INK, PRUSSIAN, 0.3));
      ctx.fillStyle = mix(PAPER, MOON, 0.4, 0.5);
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.83, m * 0.14, m * 0.025, 0, 0, TAU);
      ctx.fill();
      dancer(ctx, w * 0.5, h * 0.84, m * 0.065, INK, bar / 2);
      // confetti on the downbeat
      for (let k = 0; k < 40; k++) {
        const age = (bar % 4) / 4, x = w * rnd(k, Math.floor(bar / 4)), y = h * 0.1 + age * h * 0.9 * (0.5 + rnd(k, 3));
        ctx.fillStyle = [VERMILION, MOON, PAPER][k % 3];
        ctx.fillRect(x + Math.sin(t * 3 + k) * m * 0.02, y, m * 0.01, m * 0.006);
      }
    }

    if (shot === 'close') {
      // close on the dancer: lantern bokeh behind, the hat snapping round on the downbeat
      sky(mix(INDIGO, VERMILION, 0.2), mix(PRUSSIAN, VERMILION, 0.35));
      for (let k = 0; k < 14; k++) {
        const on = (k + f.n) % 3 === 0 ? beat : 0;
        ctx.fillStyle = mix(MOON, VERMILION, rnd(k, 2), 0.35 + 0.4 * on);
        ctx.beginPath();
        ctx.arc(w * rnd(k, 1) + Math.sin(t * 0.7 + k) * m * 0.03, h * 0.45 * rnd(k, 3), m * (0.04 + 0.05 * rnd(k, 4)), 0, TAU);
        ctx.fill();
      }
      if (ch >= 7) fireworks(w * 0.5, h * 0.25, m * 0.2, 2);
      dancer(ctx, w * 0.5, h * 1.12, m * 0.16, INK, bar / 2);
    }

    if (shot === 'feet') {
      // first person: own feet on the stones, stepping on every beat; the lanterns in the wet street
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, mix(PRUSSIAN, INK, 0.3));
      g.addColorStop(1, mix(PAPER, VERMILION, 0.3));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      // paving stones in perspective, sliding back under you as you move
      ctx.strokeStyle = mix(INK, PRUSSIAN, 0.3);
      ctx.lineWidth = lw;
      const sp = (t * 0.6) % 1, vx = w * 0.5, vy = -h * 0.6;
      for (let r = 0; r < 9; r++) {
        const q = (r + sp) / 9, y = lerp(0, h, q * q);
        ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w * 2, y); ctx.stroke();
      }
      for (let c = -6; c <= 6; c++) {
        ctx.beginPath(); ctx.moveTo(vx + c * w * 0.03, vy); ctx.lineTo(vx + c * w * 0.22, h); ctx.stroke();
      }
      // lantern reflections
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = mix(MOON, VERMILION, 0.4, 0.3 + 0.3 * beat);
        ctx.beginPath();
        ctx.ellipse(w * (0.1 + 0.16 * k), h * (0.2 + 0.2 * rnd(k, 5)) + ((t * m * 0.2) % (h * 0.4)), m * 0.03, m * 0.06, 0, 0, TAU);
        ctx.fill();
      }
      // two sandals, one lands on each beat
      const step = Math.sin(bar * Math.PI);
      for (const sx of [-1, 1]) {
        const lift = Math.max(0, sx * step) * amp;
        const x = w * 0.5 + sx * m * 0.12, y = h * 0.75 - lift * m * 0.08;
        ctx.fillStyle = INK;
        ctx.beginPath(); // shin up out of frame
        ctx.moveTo(x - m * 0.04, y); ctx.lineTo(x + m * 0.04, y); ctx.lineTo(x + sx * m * 0.05 + m * 0.07, h * 1.1); ctx.lineTo(x + sx * m * 0.05 - m * 0.07, h * 1.1);
        ctx.fill();
        shape([[x - m * 0.05, y - m * 0.12], [x + m * 0.05, y - m * 0.12], [x + m * 0.055, y + m * 0.04], [x - m * 0.055, y + m * 0.04]], mix(INK, PRUSSIAN, 0.2));
        ctx.fillStyle = VERMILION;
        ctx.fillRect(x - m * 0.045, y - m * 0.06, m * 0.09, m * 0.012);
      }
      if (ch >= 7) fireworks(w * 0.5, h * 0.12, m * 0.12, 1);
    }

    if (shot === 'fireworks' || shot === 'shoot' || shot === 'finder') {
      // the river at night, fireworks over it, the ronin on the bridge crest with the camera
      sky(INDIGO, PRUSSIAN);
      moon(w * 0.15, h * 0.18, m * 0.06);
      fireworks(w * 0.5, h * 0.28, m * (shot === 'finder' ? 0.3 : 0.2), 3);
      roofs(h * 0.58, 9, 5, mix(PRUSSIAN, INK, 0.45));
      water(h * 0.66, PRUSSIAN);
      // reflections of the bursts in the water
      const age = (bar % 4) / 4;
      ctx.fillStyle = mix(MOON, PAPER, 0.4, 0.4 * (1 - age));
      for (let k = 0; k < 8; k++) ctx.fillRect(w * (0.2 + 0.6 * rnd(k, Math.floor(bar / 4))), h * (0.7 + k * 0.03), m * 0.1 * (1 - age), lw);
      const by = h * 0.62, span = w * 0.42;
      if (shot !== 'finder') {
        bridge(by, span);
        for (let k = 0; k < 6; k++) {
          const lx = w * 0.5 - span + (k + 0.5) * (span * 2 / 6);
          lantern(lx, archY(lx, by, span) - m * 0.1, m * 0.016, 0.7 + 0.3 * beat);
        }
      }
      if (shot === 'shoot') {
        // closer on the crest: raising the camera to the bursts; a soft flash on the downbeat
        shooter(ctx, w * 0.5, archY(w * 0.5, by, span) - m * 0.004, m * 0.05, INK, { dir: -1, flash: down * 0.7 });
      } else if (shot === 'fireworks') {
        crowd(archY(w * 0.5, by, span), m * 0.015, 12, 4, INK);
        dancer(ctx, w * 0.5, archY(w * 0.5, by, span) - m * 0.004, m * 0.025, INK, bar / 2);
      } else {
        // through the viewfinder
        ctx.fillStyle = mix(INK, INK, 0, 0.82);
        ctx.beginPath();
        ctx.rect(-w, -h, w * 3, h * 3);
        ctx.rect(w * 0.12, h * 0.1, w * 0.76, h * 0.74);
        ctx.fill('evenodd');
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = lw;
        ctx.strokeRect(w * 0.12, h * 0.1, w * 0.76, h * 0.74);
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * 0.47); ctx.lineTo(w * 0.53, h * 0.47);
        ctx.moveTo(w * 0.5, h * 0.44); ctx.lineTo(w * 0.5, h * 0.5);
        ctx.stroke();
        const sh = Math.pow(down, 4);
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.37 * sh);
        ctx.fillRect(w * 0.12, h * (0.84 - 0.37 * sh), w * 0.76, h * 0.37 * sh);
      }
      seal();
    }

    if (shot === 'dawn' || shot === 'sit') {
      // dawn: pink bokashi, the moon going down, sitting beside the SUV on the bank
      sky(mix(VERMILION, PAPER, 0.4), PAPER);
      moon(w * 0.25, h * lerp(0.36, 0.46, u), m * 0.07);
      roofs(h * 0.56, 8, 21, mix(PRUSSIAN, PAPER, 0.35));
      water(h * 0.66, mix(PRUSSIAN, PAPER, 0.3));
      // birds crossing, wings in time
      for (let k = 0; k < 5; k++) {
        const bx = ((rnd(k, 44) + t * 0.05) % 1.2 - 0.1) * w, byy = h * (0.12 + 0.18 * rnd(k, 45)), fl = (Math.sin(bar * Math.PI + k) * 0.5 + 0.5) * m * 0.015;
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(bx - m * 0.018, byy - fl); ctx.lineTo(bx, byy); ctx.lineTo(bx + m * 0.018, byy - fl);
        ctx.stroke();
      }
      if (shot === 'dawn') {
        shape([[-w, h * 0.86], [w * 2, h * 0.8], [w * 2, h * 2], [-w, h * 2]], mix(INK, PRUSSIAN, 0.3));
        suv(ctx, w * 0.62, h * 0.82, m * 0.03, INK, { glass: mix(VERMILION, PAPER, 0.5), open: 1, dir: -1 });
        ctx.save();
        ctx.translate(w * 0.8, h * 0.815);
        ctx.scale(1, 0.72);
        ctx.rotate(0.03 * Math.sin(bar * Math.PI * 0.5));
        walker(ctx, 0, 0, m * 0.035, INK);
        ctx.restore();
      } else {
        // closer: sitting on the bank, a foot still tapping, the camera in the lap
        const push = 1 + 0.15 * e.u;
        ctx.translate(w * 0.6, h);
        ctx.scale(push, push);
        ctx.translate(-w * 0.6, -h);
        shape([[-w, h * 0.9], [w * 2, h * 0.85], [w * 2, h * 2], [-w, h * 2]], mix(INK, PRUSSIAN, 0.3));
        suv(ctx, w * 0.3, h * 0.9, m * 0.06, INK, { glass: mix(VERMILION, PAPER, 0.5), open: 1, dir: -1 });
        ctx.save();
        ctx.translate(w * 0.68, h * 0.89);
        ctx.scale(1, 0.72);
        walker(ctx, 0, 0, m * 0.08, INK);
        ctx.restore();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(w * 0.68 + m * 0.14, h * 0.89 - bob * m * 0.012, m * 0.03, m * 0.014, 0, 0, TAU);
        ctx.fill();
      }
      seal();
    }

    rainfall(rain);
    ctx.restore();

    // a drum hit on the downbeat in the street: a soft warm wash, never more than half
    if (ch >= 4 && ch <= 8) {
      ctx.fillStyle = mix(MOON, VERMILION, 0.3, (ch === 8 ? 0.22 : 0.12) * down * down);
      ctx.fillRect(0, 0, w, h);
    }
    // phrase turns: a woodblock wipe, a band of ink sweeping across
    if (f.pu < 0.06 && ch >= 1) {
      const q = f.pu / 0.06;
      ctx.fillStyle = mix(INK, INK, 0, 0.85);
      ctx.fillRect(lerp(-w * 0.3, w * 1.1, q), 0, w * 0.16, h);
      ctx.fillStyle = VERMILION;
      ctx.fillRect(lerp(-w * 0.3, w * 1.1, q) + w * 0.16, 0, w * 0.015, h);
    }
  },
};
