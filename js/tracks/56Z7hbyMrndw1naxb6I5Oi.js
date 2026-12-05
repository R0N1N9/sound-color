// Reckoner — letting go, and being given it back.
// STYLE: paint on glass. Wet daubs laid down again every frame, colours
// bleeding into each other, lit from underneath.
// STORY: someone who has lived out of a car, gathering a colour from every place,
// carries them all to the water, throws them in one by one, is left with nothing,
// and then the tide brings it all back, brighter, and they dance in it.
//   0 the walk to the water (title)     1 the weight on their back
//   2 where the colours came from: the road, the camera, a dance
//   3 the edge of the water              4 thrown, one at a time
//   5 the last one, held too long        6 drained to bone: their own empty hands
//   7 far out, something answers         8 the tide returns it, round their own feet
//   9 dancing in it (climax)             10 standing in it, at peace, the car behind
// Within each chapter the view cuts on the music; a phrase change is a broad wet
// stroke dragged across the glass.
import { rnd, clamp, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

const WAX = ['#e63b2e', '#f28a1e', '#f2c230', '#3fae5a', '#2f8fd0', '#d94fa0'];
const BONE = '#e9e4d4', DEEP = '#07080d', SKIN = '#f4efe2';
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.5, 0.59, 0.68, 0.78, 0.89];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 16];

export default {
  kind: '2d',
  look: { fg: '#f4efe2', accent: '#f2c230', scrim: '#000000' },
  style: { fps: 12, overlay: 'glass', grade: 'saturate(1.15)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Everything you gathered, you carried this far.' },
    { at: 0.145, until: 0.225, text: 'Every road they lived on left a colour behind.' },
    { at: 0.235, until: 0.315, text: 'At the edge, the weight felt like a question.' },
    { at: 0.325, until: 0.415, text: 'Give it to the water. One colour at a time.' },
    { at: 0.425, until: 0.495, text: 'The last one was the hardest to open your hand for.' },
    { at: 0.505, until: 0.585, text: 'And then there is nothing left to hold.' },
    { at: 0.595, until: 0.675, text: 'Then, far out, something answered.' },
    { at: 0.685, until: 0.775, text: 'What you let go of comes back on its own.' },
    { at: 0.785, until: 0.885, text: 'Brighter than it left.' },
    { at: 0.895, until: 0.97, text: 'It was never yours to keep. Only to stand in.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const m = Math.min(w, h), k = Math.floor(t * 12);
    const en = 0.6 + 0.6 * (f.energy ?? 0.6);
    const down = f.down ?? 0;
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch];
    const E = every(f, cad);
    const b = bar - E.i * cad; // beats since the last cut
    const v = (E.i + ch) % 4; // which framing
    const len = f.len || 290, bpm = f.bpm || 104;
    const inCh = Math.max(0, (p - MARKS[ch]) * len * bpm / 60); // beats into this chapter
    const step = Math.abs(Math.sin(bar * Math.PI)); // one step on each beat
    const climax = ch === 8 || ch === 9;

    // a daub: a few wet, see-through lobes that never land in quite the same place
    const daub = (x, y, r, col, seed, a = 0.5) => {
      for (let n = 0; n < 4; n++) {
        const ox = (rnd(seed + n, k) - 0.5) * r * 0.5, oy = (rnd(seed + n, k + 7) - 0.5) * r * 0.5;
        ctx.fillStyle = mix(col, col, 0, a * (0.5 + 0.5 * rnd(seed, n)));
        ctx.beginPath();
        ctx.ellipse(x + ox, y + oy, r * (0.7 + 0.5 * rnd(seed + n, 3)), r * (0.55 + 0.4 * rnd(seed + n, 4)), rnd(seed + n, k) * 3, 0, TAU);
        ctx.fill();
      }
    };
    const stroke = (x1, y1, x2, y2, r, col, seed, a = 0.4) => {
      const n = Math.max(3, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / (r * 0.9)));
      for (let s = 0; s <= n; s++) daub(lerp(x1, x2, s / n), lerp(y1, y2, s / n) + Math.sin(s * 1.3 + seed) * r * 0.2, r, col, seed + s * 5, a);
    };
    const wash = (top, bottom, y0, y1, seed) => {
      for (let n = 0; n < 9; n++) {
        const y = lerp(y0, y1, n / 8);
        stroke(-w * 0.05, y, w * 1.05, y + (rnd(n, seed) - 0.5) * m * 0.03, (y1 - y0) / 9, mix(top, bottom, n / 8), seed + n * 40, 0.55);
      }
    };
    // ripples: one goes out on each beat
    const rings = (x, y, R, col, seed, a = 0.7) => {
      for (let j = 0; j < 4; j++) {
        const q = ((bar % 1) + j) / 4;
        ctx.strokeStyle = mix(col, col, 0, (1 - q) * a);
        ctx.lineWidth = m * 0.012 * (1 - q) + 1.5;
        ctx.beginPath();
        ctx.ellipse(x + (rnd(seed + j, k) - 0.5) * 3, y, R * q + 3, R * q * 0.28 + 1, 0, 0, TAU);
        ctx.stroke();
      }
    };
    const palm = (x, y, s, dir, col, seed) => {
      stroke(x, y + s * 1.4, x + dir * s * 0.1, y + s * 0.3, s * 0.42, col, seed, 0.8);
      daub(x, y, s * 0.55, col, seed + 3, 0.9);
      daub(x, y - s * 0.2, s * 0.5, col, seed + 4, 0.9);
      [-0.36, -0.12, 0.12, 0.36].forEach((fx, n) => {
        const ln = s * [0.8, 1.0, 0.95, 0.7][dir < 0 ? 3 - n : n];
        const bx = x + fx * s, by = y - s * 0.55;
        stroke(bx, by, bx + fx * s * 0.35, by - ln, s * 0.1, col, seed + 10 + n * 7, 0.9);
      });
      stroke(x - dir * s * 0.45, y + s * 0.1, x - dir * s * 1.0, y - s * 0.35, s * 0.12, col, seed + 60, 0.9);
    };
    const foot = (x, y, s, dir, col, seed) => {
      stroke(x, y + s * 0.8, x + dir * s * 0.05, y - s * 0.45, s * 0.26, col, seed, 0.9);
      daub(x + dir * s * 0.03, y - s * 0.6, s * 0.3, col, seed + 2, 0.9);
      [0, 1, 2, 3, 4].forEach((n) => {
        const tx = x + dir * s * (-0.3 + n * 0.15), ty = y - s * (1.1 - n * 0.07);
        daub(tx, ty, s * (n === 0 ? 0.1 : 0.072 - n * 0.006), col, seed + 20 + n, 1);
      });
    };
    // dusk over dark water, the horizon at hor
    const dusk = (hor, sky = ['#141a2e', '#3a2a3e'], sea = ['#0b1020', '#05060b']) => {
      if (hor > m * 0.05) wash(sky[0], sky[1], 0, hor, 10);
      wash(sea[0], sea[1], hor, h, 500);
      stroke(0, hor, w, hor, m * 0.012, '#8c7a8e', 900, 0.35 + 0.15 * beat);
    };
    // the burden: the colours still owned, stacked and trailing behind the figure
    const burden = (fx, fy, s, count) => {
      for (let n = 0; n < count; n++) {
        const c = WAX[n];
        const a = n * 1.05 + Math.sin(t * 0.8 + n) * 0.2;
        const bx = fx - s * (1.6 + n * 0.75) + Math.cos(a) * s * 0.4;
        const by = fy - s * (3.6 + 1.2 * Math.sin(n * 2.1)) - beat * s * 0.18 * en;
        daub(bx, by, s * (1.1 + 0.3 * rnd(n, 1)), c, n * 30, 0.6);
        stroke(bx, by, fx - s * 0.2, fy - s * 2.2, s * 0.09, c, n * 30 + 400, 0.35);
      }
    };
    const figure = (x, y, s, rot = 0, col = SKIN) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    // how many colours have been thrown by now
    const thrown = ch < 4 ? 0 : ch === 4 ? Math.min(5, Math.floor(inCh / 8)) : ch === 5 ? 5 + (u > 0.85 ? 1 : 0) : 6;

    // the glass shivers with the bar, and drifts in slowly through every shot
    ctx.save();
    const zoom = 1 + 0.08 * (b / cad) + 0.012 * down * en;
    ctx.translate(w / 2 + Math.sin(t * 0.3) * m * 0.03, h / 2 + down * m * 0.006 * en + Math.sin(t * 0.23) * m * 0.01);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = ch === 6 ? BONE : DEEP;
    ctx.fillRect(-w, -h, w * 3, h * 3);

    if (ch === 0 || ch === 1) {
      const hor = h * 0.62;
      if (ch === 0 || v === 0 || v === 3) {
        // dusk over dark water; the figure walks in from the left under a cloud of colour
        const close = ch === 1 && v === 3;
        dusk(hor);
        if (!close) suv(ctx, w * 0.8 + (rnd(k, 3) - 0.5) * 2, h * 0.8, m * 0.04, '#2b3050', { glass: '#5b4a66', dir: -1 });
        const s = close ? m * 0.085 : m * 0.04;
        const walk = ch === 0 ? u : (b / cad);
        const fx = close ? w * (0.4 + 0.12 * walk) : w * (0.12 + 0.3 * walk), fy = close ? h * 0.86 : h * 0.8;
        burden(fx, fy, s, 6);
        figure(fx, fy - step * s * 0.12, s, 0.14 + 0.03 * step);
      } else if (v === 1) {
        // through their eyes: their own feet on the sand, a step on every beat
        wash('#2a2236', '#1a1626', 0, h, 300);
        for (let n = 0; n < 8; n++) daub(w * (0.2 + rnd(n, 9) * 0.6), ((n * 0.13 + bar * 0.06) % 1) * h, m * 0.02, '#3a3048', n + 70, 0.6); // prints passing under
        const lead = Math.floor(bar) % 2;
        foot(w * 0.42, h * (0.8 - (lead ? step * 0.12 : 0)), m * 0.2, -1, '#f0e6d2', 100);
        foot(w * 0.58, h * (0.78 - (lead ? 0 : step * 0.12)), m * 0.2, 1, '#f0e6d2', 200);
        // the colours' shadows falling over the ground ahead
        WAX.forEach((c, n) => daub(w * (0.1 + n * 0.16), h * 0.12 + Math.sin(t + n) * m * 0.02, m * 0.08, c, n * 30, 0.25 + 0.1 * beat));
      } else {
        // close and low: the bent back, the colours pressing down
        dusk(h * 0.8);
        const s = m * 0.12, fx = w * 0.62, fy = h * 1.05;
        burden(fx, fy, s, 6);
        figure(fx, fy - step * s * 0.06, s, 0.2 + 0.04 * step);
      }
    }

    if (ch === 2) {
      // where the colours came from: a car on a long road, a camera, a dance
      if (v === 0) {
        // the car on the road at sunset, the colours riding on the roof
        dusk(h * 0.55, ['#3a2a3e', '#a0503e'], ['#1a1420', '#0b0a12']);
        const scroll = (t * m * 0.3) % (m * 0.4);
        for (let n = 0; n < 8; n++) stroke(n * m * 0.4 - scroll, h * 0.8, n * m * 0.4 - scroll + m * 0.15, h * 0.8, m * 0.008, '#c9a070', n + 20, 0.7);
        const bump = step * m * 0.004;
        suv(ctx, w * 0.45, h * 0.78 - bump, m * 0.045, '#20243a', { glass: '#5b4a66', lights: 1, spin: t * 10 });
        WAX.forEach((c, n) => daub(w * 0.45 - m * 0.045 * (2.5 - n * 0.5) - n * m * 0.04 - ((t * 2 + n) % 1) * m * 0.15, h * 0.78 - m * 0.045 * 4.8 - n * m * 0.012 - bump, m * 0.035, c, n * 30, 0.6));
      } else if (v === 1) {
        // a photograph taken somewhere; the flash catches a colour and keeps it
        dusk(h * 0.65, ['#1c2440', '#3a5a6e'], ['#0b1020', '#05060b']);
        const ci = (E.i % 6);
        daub(w * 0.72, h * 0.42, m * (0.08 + 0.03 * beat), WAX[ci], ci * 30, 0.75);
        rings(w * 0.72, h * 0.42, m * 0.25, WAX[ci], ci, 0.4);
        shooter(ctx, w * 0.35, h * 0.78, m * 0.055, SKIN, { dir: 1, flash: Math.exp(-6 * (bar % 4)) * 0.7 });
      } else if (v === 2) {
        // a night of dancing: the colour came off them in handfuls
        dusk(h * 0.7, ['#20142a', '#3a1c3a'], ['#120a16', '#05060b']);
        for (let n = 0; n < 6; n++) {
          const a = n * 1.05 + bar * 0.5;
          daub(w * 0.5 + Math.cos(a) * m * 0.3, h * 0.55 + Math.sin(a) * m * 0.15, m * 0.05, WAX[n], n * 30, 0.5 + 0.3 * beat);
        }
        dancer(ctx, w * 0.5, h * 0.82, m * 0.06, SKIN, bar);
      } else {
        // through the windscreen: the road ahead, the colours swinging from the mirror
        wash('#3a2a3e', '#a0503e', 0, h * 0.5, 10);
        wash('#2a1e26', '#140e14', h * 0.5, h, 500);
        for (let n = 0; n < 6; n++) {
          const q = ((bar % 1) + n) / 6;
          daub(w * 0.5, h * (0.52 + q * q * 0.5), m * 0.006 * (1 + q * 6), '#e9d8a0', n + 40, 0.8);
        }
        stroke(-w * 0.05, h * 0.95, w * 1.05, h * 0.93, m * 0.12, '#0e0c14', 60, 0.95); // the dash
        stroke(-w * 0.02, -h * 0.05, w * 0.1, h * 0.9, m * 0.07, '#0e0c14', 62, 0.95); // the pillars and roof
        stroke(w * 1.02, -h * 0.05, w * 0.9, h * 0.9, m * 0.07, '#0e0c14', 64, 0.95);
        stroke(-w * 0.05, -h * 0.02, w * 1.05, -h * 0.02, m * 0.08, '#0e0c14', 66, 0.95);
        ctx.strokeStyle = mix('#0e0c14', '#0e0c14', 0, 0.95);
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 1.08, m * 0.33, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        const sw = Math.sin(bar * Math.PI * 0.5) * 0.4;
        stroke(w * 0.62, 0, w * 0.62 + Math.sin(sw) * m * 0.12, m * 0.2, m * 0.004, BONE, 70, 0.6);
        WAX.forEach((c, n) => daub(w * 0.62 + Math.sin(sw) * m * 0.12 + (n - 2.5) * m * 0.02, m * 0.2 + Math.cos(sw) * m * 0.02 + (n % 2) * m * 0.02, m * 0.02, c, n * 30, 0.8));
      }
    }

    if (ch === 3) {
      const hor = h * 0.5;
      if (v === 0 || v === 2) {
        // at the waterline, the colours hovering over their shoulders
        dusk(hor);
        const s = m * (v === 2 ? 0.08 : 0.05), fx = w * (v === 2 ? 0.55 : 0.3), fy = h * 0.86;
        burden(fx, fy, s, 6);
        figure(fx, fy, s, 0.05 * step);
        rings(fx + s * 2, fy + s * 0.2, m * 0.3, BONE, 9, 0.3);
      } else if (v === 1) {
        // through their eyes: one colour in an open hand over the water
        dusk(h * 0.35);
        palm(w * 0.5, h * 0.82, m * 0.2, 1, '#5a4e40', 300);
        const ci = E.i % 6;
        daub(w * 0.5, h * 0.64 - beat * m * 0.02, m * 0.09, WAX[ci], ci * 30, 0.85);
      } else {
        // from the water, looking back at them: small against the sky, the car behind
        dusk(h * 0.72, ['#141a2e', '#4a2e40'], ['#0b1020', '#05060b']);
        suv(ctx, w * 0.25, h * 0.72, m * 0.03, '#1a1e30', { glass: '#5b4a66', dir: 1 });
        const s = m * 0.045;
        burden(w * 0.55, h * 0.74, s, 6);
        figure(w * 0.55, h * 0.74, s, 0);
        rings(w * 0.5, h * 0.95, m * 0.6, BONE, 3, 0.4);
      }
    }

    if (ch === 4 || ch === 5) {
      // each colour leaves the hand, arcs out, lands, and spreads; one throw every eight beats
      const hor = h * 0.4;
      const nth = Math.floor(inCh / 8), cur = Math.min(4, nth); // the colour in hand now (the last one waits for chapter 5)
      const q = ch === 4 ? (nth > 4 ? 1 : (inCh / 8) % 1) : smooth(0.75, 0.95, u); // how far through its throw
      const fx = w * 0.16, fy = h * 0.84, s = m * 0.06;
      const landed = (n) => n < thrown || (n === cur && ch === 4 && q > 0.4) || (n === 5 && ch === 5 && q > 0.4);
      if (v === 0 || v === 3 || ch === 5 && v === 2) {
        dusk(hor, ['#141a2e', '#2a2238'], ['#0a0e1c', '#04050a']);
        WAX.forEach((c, n) => {
          const lx = w * (0.4 + 0.1 * n + 0.04 * rnd(n, 3)), ly = h * (0.52 + 0.3 * rnd(n, 4));
          if (landed(n)) {
            const grow = 0.6 + 0.4 * beat;
            daub(lx, ly, m * 0.05 * (1 + grow), c, n * 30, 0.4);
            rings(lx, ly, m * 0.2 * (1 + grow), c, n * 11);
          } else if ((n === cur && ch === 4) || (n === 5 && ch === 5)) {
            const a = clamp(q / 0.4);
            if (a > 0) daub(lerp(fx, lx, a), lerp(fy - s * 3, ly, a) - Math.sin(a * Math.PI) * h * 0.3, s * 0.8, c, n * 30, 0.75);
            else daub(fx - s * 0.4, fy - s * 3.2 - beat * s * 0.2, s * 0.9, c, n * 30, 0.7);
          } else daub(fx - s * (1 + n * 0.5), fy - s * (3.4 + 0.7 * (n % 2)), s * 0.9, c, n * 30, 0.6);
        });
        const wind = ch === 5 && q === 0 ? Math.sin(t * 1.5) * 0.08 : 0; // rocking with the last one
        figure(fx, fy, s, -0.1 + 0.25 * Math.sin(clamp(q * 2.5) * Math.PI) + wind);
      } else if (v === 1) {
        // close on the water where the newest colour went in
        dusk(-h * 0.1, ['#141a2e', '#2a2238'], ['#0a0e1c', '#04050a']);
        const n = ch === 5 ? 4 : Math.max(0, cur - 1 + (q > 0.4 ? 1 : 0));
        if (thrown > 0 || q > 0.4) {
          daub(w * 0.5, h * 0.55, m * 0.1 * (1 + beat * 0.3), WAX[n], n * 30, 0.5);
          rings(w * 0.5, h * 0.55, m * 0.9, WAX[n], n * 11, 0.8);
          for (let d = 0; d < 20; d++) {
            const a = rnd(d, n + 5) * TAU, r = m * 0.3 * (0.3 + rnd(d, n + 9)) * (0.6 + 0.4 * ((bar % 2) / 2));
            daub(w * 0.5 + Math.cos(a) * r * 1.6, h * 0.55 + Math.sin(a) * r * 0.5, m * 0.012, WAX[n], d + n * 50, 0.7);
          }
        } else rings(w * 0.5, h * 0.55, m * 0.6, BONE, 2, 0.3);
      } else {
        // through their eyes: the hand, and the colour in it, held out over the water
        dusk(h * 0.3, ['#141a2e', '#2a2238'], ['#0a0e1c', '#04050a']);
        const n = ch === 5 ? 5 : cur;
        const toss = ch === 5 ? 0 : clamp(q / 0.3);
        palm(w * 0.52, h * (0.85 + toss * 0.2), m * 0.2, 1, '#5a4e40', 300);
        if (toss < 1) daub(w * 0.52, h * (0.66 - toss * 0.5) - beat * m * 0.02, m * 0.1, WAX[n], n * 30, 0.85);
        else rings(w * 0.6, h * 0.4, m * 0.5, WAX[n], n * 11, 0.6);
        if (ch === 5) palm(w * 0.4, h * 0.88, m * 0.2, -1, '#5a4e40', 600); // both hands round the last one
      }
    }

    if (ch === 6) {
      // drained to bone: everything pale
      wash('#f2eee2', '#d9d3c2', 0, h, 10);
      for (let n = 0; n < 6; n++) rings(w * (0.15 + 0.14 * n), h * (0.2 + 0.25 * rnd(n, 4)), m * 0.3, '#b9b2a0', n * 11, 0.5);
      if (v === 0 || v === 2) {
        // through their eyes: two open hands with nothing left in them
        const s = m * 0.2, open = 0.03 + 0.03 * Math.sin(bar * Math.PI * 0.5);
        palm(w * (0.36 - open), h * 0.78 - beat * m * 0.01, s, -1, '#5a4e40', 300);
        palm(w * (0.64 + open), h * 0.78 - beat * m * 0.01, s, 1, '#5a4e40', 600);
        daub(w * (0.64 + open), h * 0.76, s * 0.25, WAX[4], 900, 0.5 * (1 - smooth(0, 0.6, u)));
      } else if (v === 1) {
        // small on a pale shore, standing straight for the first time
        stroke(-w * 0.05, h * 0.6, w * 1.05, h * 0.6, m * 0.006, '#b9b2a0', 4, 0.6);
        figure(w * 0.5, h * 0.62, m * 0.05, Math.sin(t * 0.5) * 0.03, '#5a4e40');
        rings(w * 0.5, h * 0.63, m * 0.4, '#8a8270', 6, 0.5);
      } else {
        // the car where it was left, pale too, its back open and empty
        stroke(-w * 0.05, h * 0.7, w * 1.05, h * 0.7, m * 0.006, '#b9b2a0', 4, 0.6);
        suv(ctx, w * 0.45, h * 0.72, m * 0.06, '#8a8270', { glass: '#d9d3c2', open: 1 });
        figure(w * 0.73, h * 0.72, m * 0.05, 0, '#5a4e40');
      }
    }

    if (ch === 7) {
      // far out on the black water, a single point of colour rises and pulses with the beat
      const glow = smooth(0, 1, u);
      const hor = h * 0.5;
      if (v === 0 || v === 2) {
        dusk(hor, ['#0d1224', '#1c1a30'], ['#080b16', '#030408']);
        const n = E.i % 6;
        const px = w * (0.62 + 0.06 * Math.sin(t * 0.35));
        daub(px, hor + m * 0.02, m * (0.02 + 0.04 * glow) * (1 + 0.5 * beat * en), WAX[n], n * 30, 0.9);
        rings(px, hor + m * 0.03, m * 0.5 * (0.3 + glow), WAX[n], n, 0.6);
        figure(w * (0.25 + 0.02 * Math.sin(t * 0.5)), h * 0.9, m * (v === 2 ? 0.1 : 0.05), -0.03 + Math.sin(t * 0.7) * 0.05, BONE);
      } else if (v === 1) {
        // the point, close: a colour turning in the dark water
        dusk(-h * 0.1, ['#0d1224', '#1c1a30'], ['#080b16', '#030408']);
        for (let n = 0; n < 6; n++) {
          const a = n * 1.05 + t * 0.6;
          daub(w * 0.5 + Math.cos(a) * m * 0.18 * (0.4 + glow), h * 0.5 + Math.sin(a) * m * 0.07 * (0.4 + glow), m * 0.05 * (0.7 + glow) * (1 + 0.3 * beat), WAX[n], n * 30, 0.6);
        }
        rings(w * 0.5, h * 0.55, m * 0.8, BONE, 7, 0.3);
      } else {
        // through their eyes: they look up; the hands lift a little, open
        dusk(h * 0.55, ['#0d1224', '#1c1a30'], ['#080b16', '#030408']);
        daub(w * 0.5, h * 0.55, m * 0.03 * (0.5 + glow) * (1 + 0.5 * beat), WAX[E.i % 6], 30, 0.9);
        palm(w * 0.3, h * (0.95 - 0.05 * glow), m * 0.18, -1, '#3a3428', 300);
        palm(w * 0.7, h * (0.95 - 0.05 * glow), m * 0.18, 1, '#3a3428', 600);
      }
    }

    if (ch === 8) {
      // the tide brings it back: colour rolls in, a new band landing on every beat
      const reach = 0.3 + 0.7 * smooth(0, 0.8, u);
      if (v === 0 || v === 2) {
        // through their eyes: bare feet in the shallows as the colour rolls in
        wash('#0a0e1c', '#04050a', 0, h, 500);
        for (let n = 0; n < 12; n++) {
          const q = reach * 1.3 - n * 0.08 + ((bar % 1) * 0.08);
          if (q <= 0) continue;
          const y = lerp(-h * 0.05, h * 1.05, clamp(q) ** 1.3);
          const r = m * lerp(0.03, 0.08, clamp(q));
          stroke(-w * 0.05, y + Math.sin(t + n) * r * 0.3, w * 1.05, y - Math.sin(t * 0.7 + n) * r * 0.3, r, WAX[n % 6], n * 70, 0.45);
        }
        const s = m * 0.24;
        foot(w * 0.42, h * 0.74, s, -1, '#f0e6d2', 100);
        foot(w * 0.58, h * 0.72, s, 1, '#f0e6d2', 200);
        rings(w * 0.42, h * 0.8, m * 0.22, BONE, 3, 0.5);
        rings(w * 0.58, h * 0.78, m * 0.22, BONE, 4, 0.5);
        stroke(-w * 0.05, h * 1.02, w * 1.05, h * 1.0, m * 0.05, '#1a1a26', 950, 0.9);
      } else if (v === 1) {
        // wide: bands of colour come up the beach toward the small figure
        dusk(h * 0.4, ['#141a2e', '#2a2238'], ['#0a0e1c', '#04050a']);
        for (let n = 0; n < 6; n++) {
          const y = h * (0.45 + ((n / 6 + (bar % 4) / 4 * 0.17) % 1) * 0.5);
          stroke(-w * 0.05, y, w * 1.05, y + Math.sin(t + n) * m * 0.02, m * 0.03, WAX[n], n * 70, 0.5);
        }
        figure(w * 0.5, h * 0.88, m * 0.06, Math.sin(t * 0.8) * 0.04, SKIN);
      } else {
        // close on a wave breaking into colour, one per bar
        dusk(h * 0.3, ['#141a2e', '#2a2238'], ['#0a0e1c', '#04050a']);
        const n = Math.floor(bar / 4) % 6, q = (bar % 4) / 4;
        stroke(-w * 0.05, h * (0.8 - q * 0.3), w * 1.05, h * (0.7 - q * 0.3), m * 0.12, WAX[n], n * 70, 0.6);
        for (let d = 0; d < 30; d++) {
          const a = rnd(d, n) * Math.PI, r = m * 0.5 * q * (0.3 + rnd(d, n + 3));
          daub(w * rnd(d, n + 6), h * (0.7 - q * 0.3) - Math.sin(a) * r, m * 0.012, WAX[(n + d) % 6], d, 0.7 * (1 - q));
        }
      }
      ctx.fillStyle = mix('#ffffff', WAX[2], 0.4, 0.12 * down * reach);
      ctx.fillRect(-w, -h, w * 3, h * 3);
    }

    if (ch === 9) {
      // dancing in it: every colour around them, splashing up on each beat
      if (v === 0 || v === 3) {
        dusk(h * 0.45, ['#1a1e3a', '#4a2e4a'], ['#0a0e1c', '#04050a']);
        const fx = w * 0.5, fy = h * 0.84;
        WAX.forEach((c, n) => {
          const R = m * (0.12 + n * 0.08) * (1 + 0.05 * beat);
          ctx.strokeStyle = mix(c, c, 0, 0.6);
          ctx.lineWidth = m * 0.016;
          ctx.beginPath();
          ctx.ellipse(fx, fy, R, R * 0.22, 0, 0, TAU);
          ctx.stroke();
        });
        for (let d = 0; d < 24; d++) {
          const a = rnd(d, Math.floor(bar)) * Math.PI, r = m * (0.1 + 0.3 * rnd(d, 4)) * (1 - beat);
          daub(fx + Math.cos(a) * r * 1.5, fy - Math.sin(a) * r * 0.9 - (1 - beat) * m * 0.05, m * 0.012, WAX[d % 6], d, 0.8 * beat + 0.1);
        }
        dancer(ctx, fx, fy, m * (v === 3 ? 0.09 : 0.06), SKIN, bar);
      } else if (v === 1) {
        // through their eyes: feet splashing, colour thrown up on every step
        wash('#0a0e1c', '#04050a', 0, h, 500);
        for (let n = 0; n < 10; n++) stroke(-w * 0.05, h * (n / 10), w * 1.05, h * (n / 10) + Math.sin(t + n) * m * 0.03, m * 0.06, WAX[n % 6], n * 70, 0.4);
        const lead = Math.floor(bar) % 2;
        foot(w * 0.42, h * (0.78 - (lead ? step * 0.15 : 0)), m * 0.24, -1, '#f0e6d2', 100);
        foot(w * 0.58, h * (0.76 - (lead ? 0 : step * 0.15)), m * 0.24, 1, '#f0e6d2', 200);
        for (let d = 0; d < 20; d++) {
          const x = w * (lead ? 0.58 : 0.42) + (rnd(d, Math.floor(bar)) - 0.5) * m * 0.4;
          daub(x, h * 0.7 - (1 - beat) * m * 0.3 * rnd(d, 5), m * 0.014, WAX[d % 6], d, 0.8 * (0.3 + beat));
        }
      } else {
        // the sky answers: colour bursting upward from the water on each bar
        dusk(h * 0.7, ['#1a1e3a', '#5a3050'], ['#0a0e1c', '#04050a']);
        for (let n = 0; n < 6; n++) {
          const q = ((bar / 4) % 1);
          const x = w * (0.12 + n * 0.15), y = h * 0.7 - q * h * (0.4 + 0.3 * rnd(n, Math.floor(bar / 4)));
          daub(x, y, m * (0.03 + 0.04 * (1 - q)), WAX[n], n * 30, 0.7 * (1 - q * 0.6));
          rings(x, h * 0.72, m * 0.2, WAX[n], n, 0.5);
        }
        dancer(ctx, w * 0.5, h * 0.75, m * 0.035, SKIN, bar);
      }
    }

    if (ch === 10) {
      // the shore at night, every colour lying calm around a figure and its reflection
      const shore = h * 0.6, back = 1 + 0.15 * u;
      wash('#0d1224', '#1c1a30', 0, shore, 10);
      wash('#080b16', '#030408', shore, h, 500);
      if (v === 1) {
        // the car behind them, its back open, a lamp in it
        suv(ctx, w * 0.75, shore + m * 0.02, m * 0.035, '#2b3050', { glass: '#5b4a66', open: 1, dir: -1, lights: 0.3 });
      }
      const fx = v === 1 ? w * 0.4 : w * 0.5, s = (m * 0.05) / back;
      WAX.forEach((c, n) => {
        const R = m * (0.16 + n * 0.11) * back * (1 + 0.02 * beat);
        ctx.strokeStyle = mix(c, c, 0, 0.55 - n * 0.04);
        ctx.lineWidth = m * 0.014;
        ctx.beginPath();
        ctx.ellipse(fx + (rnd(n, k) - 0.5) * 3, shore + m * 0.03, R + Math.sin(t * 0.6 + n) * m * 0.01, R * 0.2, 0, 0, TAU);
        ctx.stroke();
        daub(fx + Math.cos(n * 2.4 + t * 0.15) * R, shore + m * 0.03 + Math.sin(n * 2.4 + t * 0.15) * R * 0.2, m * 0.02, c, n * 20, 0.6);
      });
      for (let n = 0; n < 40; n++) daub(rnd(n, 1) * w, rnd(n, 2) * shore * 0.8, m * 0.003, BONE, n, 0.4 + 0.4 * (n % 4 === Math.floor(bar) % 4 ? beat : 0));
      walker(ctx, fx, shore + m * 0.03, s, SKIN);
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.translate(fx, shore + m * 0.03);
      ctx.scale(1, -0.8);
      walker(ctx, Math.sin(k * 0.5) * 1.5, 0, s, SKIN);
      ctx.restore();
    }

    // a phrase change: one broad wet stroke dragged across the glass
    const sincePh = bar % 16;
    if (ch > 0 && sincePh < 1.2) {
      const xe = lerp(-0.1, 1.3, sincePh / 1.2) * w;
      stroke(xe - w * 0.6, h * 0.5, xe, h * 0.5 + m * 0.05, h * 0.38, ch === 6 ? '#cfc8b4' : '#11131f', 777 + f.ph, 0.6);
    }
    ctx.restore();
  },
};
