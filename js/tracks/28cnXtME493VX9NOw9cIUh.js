// Hurt — one string in the dark, the people who leave, and what is left.
//   1 a single string   2 a mound builds; the others fade one by one   3 the hammering rises to white   4 after: almost nothing, and it is yours
// Shot 3 is through the ronin's eyes: their own open hands, the dust running through
// the fingers. The last shot looks out from the open tailgate of the SUV, boots hanging over the edge.
import { rnd, clamp, mix, walker, suv, smooth, lerp, cut, TAU } from '../kit.js';

const MARKS = [0, 0.34, 0.58, 0.78, 0.91];

export default {
  kind: '2d',
  look: { fg: '#d9d6cf', accent: '#a9a7a1', scrim: '#000000' },
  acts: [
    { at: 0.16, text: 'Say the true thing, even when it is quiet.' },
    { at: 0.34, text: 'What you gathered. Who stood beside it.' },
    { at: 0.58, text: 'It gets loud before it gets honest.' },
    { at: 0.8, until: 0.97, text: 'What remains is small, and it is yours.' },
  ],
  draw(ctx, w, h, { t, p, beat, px, py }) {
    const m = Math.min(w, h);
    const build = smooth(0.12, 0.55, p);
    const swell = smooth(0.5, 0.76, p);
    const flash = smooth(0.74, 0.78, p) * (1 - smooth(0.78, 0.86, p));
    const after = smooth(0.78, 0.9, p);
    const { i: shot, u } = cut(p, MARKS);

    ctx.fillStyle = '#040605';
    ctx.fillRect(0, 0, w, h);
    // low light from one side, like a face half seen
    const g = ctx.createRadialGradient(w * 0.84, h * 0.16, 0, w * 0.84, h * 0.16, m * 1.0);
    g.addColorStop(0, `rgb(145 144 141 / ${0.14 + 0.1 * after})`);
    g.addColorStop(1, 'rgb(145 144 141 / 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // the piano hammering one note, more of them and louder
    const pulse = Math.pow(beat, 0.6);
    for (let i = 0; i < 46; i++) {
      if (i / 46 > swell * 1.1) break;
      const a = pulse * (0.04 + 0.3 * rnd(i, 3) * swell) * (1 - after);
      ctx.fillStyle = `rgb(217 214 207 / ${a})`;
      const bw = 1 + rnd(i, 2) * (3 + 26 * swell * swell);
      ctx.fillRect(w * rnd(i, 1) - bw / 2, 0, bw, h * (0.3 + 0.7 * rnd(i, 4) * (0.4 + swell)));
    }

    if (shot === 2) {
      hands(ctx, w, h, m, t, u, beat, swell);
    } else if (shot === 4) {
      tailgate(ctx, w, h, m, t, u, beat);
    } else {
    // the string, plucked on every beat
    const sy = h * 0.3, x0 = w * 0.3, x1 = w;
    for (let ghost = 0; ghost < 3; ghost++) {
      ctx.strokeStyle = `rgb(217 214 207 / ${0.8 - ghost * 0.28})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let s = 0; s <= 60; s++) {
        const u = s / 60;
        const amp = m * (0.012 + 0.03 * swell * (1 - after)) * beat * Math.sin(u * Math.PI) * Math.sin(t * 55 + ghost * 2.1);
        ctx.lineTo(x0 + (x1 - x0) * u, sy + amp);
      }
      ctx.stroke();
    }

    const ground = h * 0.82, cx = w * 0.72, W = m * 0.46, H = m * 0.34;
    // the ones who stood here, leaving one at a time
    for (let i = 0; i < 7; i++) {
      const gone = smooth(0.3 + i * 0.045, 0.36 + i * 0.045, p);
      const here = smooth(0.14, 0.24, p) * (1 - gone);
      if (here <= 0) continue;
      const x = cx + (i - 3) * W * 0.26 + (i > 2 ? W * 0.5 : -W * 0.5);
      ctx.save();
      ctx.globalAlpha = here * 0.55;
      walker(ctx, x + gone * 30 * (i % 2 ? 1 : -1), ground, m * (0.02 + 0.004 * rnd(i, 1)), '#91908d');
      ctx.restore();
    }

    // the mound; dust moves away from the pointer, and at the end from everything
    const mx = w * (0.5 + px * 0.5), my = h * (0.5 + py * 0.5);
    const N = 2200;
    for (let i = 0; i < N; i++) {
      const fall = clamp((build * 1.05 - i / N) * 10);
      if (fall <= 0) continue;
      const gx = (rnd(i) + rnd(i, 1) + rnd(i, 2) - 1.5) / 1.5;
      const top = H * Math.exp(-Math.pow(gx * 2.1, 2));
      const hh = rnd(i, 3) * top;
      const drift = after * (0.25 + hh / H) * (0.5 + rnd(i, 5));
      let x = cx + gx * W + drift * w * 0.8 + Math.sin(t * 2 + i) * drift * 20;
      let y = (ground - hh) * (fall * fall) - 30 * (1 - fall) - drift * m * 0.4 * rnd(i, 6);
      const dx = x - mx, dy = y - my, d = Math.hypot(dx, dy) + 1;
      const push = Math.max(0, 1 - d / (m * 0.14)) * m * 0.05;
      x += (dx / d) * push;
      y += (dy / d) * push;
      const keep = rnd(i, 10) > 0.985 ? 1 : 1 - clamp(drift * 1.3);  // a few grains stay
      ctx.fillStyle = mix('#91908d', '#e9e6df', rnd(i, 8), (0.35 + 0.6 * rnd(i, 7)) * keep);
      const s = 1.3 + rnd(i, 9) * 1.7;
      ctx.fillRect(x, y, s, s);
    }

    ctx.fillStyle = `rgb(217 214 207 / ${0.25 + 0.5 * after})`;
    ctx.fillRect(w * 0.3, ground, w, 1);
    if (shot === 3) suv(ctx, cx - W * 0.2 - m * 0.028 * 7.5, ground - 1, m * 0.028, '#2c2d2b', { dir: -1, glass: '#141615', open: 1 });
    walker(ctx, cx - W * 0.2, ground - 1, m * 0.028, mix('#91908d', '#e9e6df', after));
    }

    if (flash > 0) {
      ctx.fillStyle = `rgb(240 238 232 / ${flash * 0.92})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};

// One open hand seen from behind the eyes, palm up, fingers away from you.
function hand(ctx, x, y, s, side, curl) {
  // sleeve from the bottom edge to the wrist
  ctx.fillStyle = '#171817';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55 + side * s * 0.5, y + s * 2.4);
  ctx.lineTo(x + s * 0.55 + side * s * 0.5, y + s * 2.4);
  ctx.lineTo(x + s * 0.42, y + s * 0.55);
  ctx.lineTo(x - s * 0.42, y + s * 0.55);
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = '#8f8c86';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.46, s * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.19;
  // four fingers fanned away, then the thumb from the inner side
  for (let n = 0; n < 4; n++) {
    const a = -Math.PI / 2 + (n - 1.5) * 0.2 * side, len = s * (n === 0 || n === 3 ? 0.62 : 0.78) * (1 - curl * 0.35);
    const bx = x + (n - 1.5) * s * 0.21 * side, by = y - s * 0.38;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.lineWidth = s * 0.21;
  ctx.beginPath();
  // palms up, so the thumbs point outward
  ctx.moveTo(x + side * s * 0.35, y + s * 0.1);
  ctx.lineTo(x + side * s * (0.8 - curl * 0.2), y - s * 0.35);
  ctx.stroke();
  // shadow across the cupped palm
  ctx.fillStyle = 'rgb(0 0 0 / 0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.08, s * 0.3, s * 0.32, 0, 0, TAU);
  ctx.fill();
}

// First person: looking down at your own two hands; what you gathered runs through them.
function hands(ctx, w, h, m, t, u, beat, swell) {
  const s = m * 0.13, y = h * 0.68, open = smooth(0.2, 0.8, u);
  const xs = [w * 0.5 - s * 1.05, w * 0.5 + s * 1.05];
  // grains still pouring down from above, and slipping away below
  for (let i = 0; i < 520; i++) {
    const lane = xs[i % 2] + (rnd(i, 1) - 0.5) * s * 1.6 * (0.6 + open);
    const fy = ((rnd(i, 2) + t * (0.25 + rnd(i, 3) * 0.3)) % 1) * h;
    const a = (0.3 + 0.6 * rnd(i, 4)) * (fy > y + s * 0.4 ? 0.5 + open * 0.5 : 1);
    ctx.fillStyle = `rgb(217 214 207 / ${a})`;
    ctx.fillRect(lane, fy, 1.5, 1.5 + beat * 2 * swell);
  }
  xs.forEach((x, n) => hand(ctx, x, y, s, n ? 1 : -1, 1 - open));
  // what is left in each palm, thinning as the fingers spread
  for (let i = 0; i < 160; i++) {
    if (rnd(i, 9) < open * 0.8) continue;
    const x = xs[i % 2] + (rnd(i, 5) - 0.5) * s * 0.55, yy = y + (rnd(i, 6) - 0.5) * s * 0.6;
    ctx.fillStyle = mix('#c8c4bc', '#f0ede6', rnd(i, 7));
    ctx.fillRect(x, yy, 1.8, 1.8);
  }
}

// First person from the open tailgate: lid above, cargo floor below, boots over the edge, the empty ground.
function tailgate(ctx, w, h, m, t, u, beat) {
  ctx.fillStyle = '#060807';
  ctx.fillRect(0, 0, w, h);
  const gy = h * 0.6;
  const g = ctx.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, '#0b0d0c');
  g.addColorStop(1, '#3a3b38');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, gy);
  ctx.fillStyle = '#1c1e1c';
  ctx.fillRect(0, gy, w, h - gy);
  ctx.fillStyle = 'rgb(217 214 207 / 0.5)';
  ctx.fillRect(0, gy, w, 1);
  // the few grains that stayed, catching the light
  for (let i = 0; i < 40; i++) {
    const x = w * rnd(i, 21), y = gy + (h - gy) * Math.pow(rnd(i, 22), 2) * 0.5;
    ctx.fillStyle = `rgb(233 230 223 / ${0.3 + 0.6 * Math.abs(Math.sin(t * 0.8 + i))})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // the lid overhead and the pillars either side, the frame you are sitting in
  ctx.fillStyle = '#020302';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.12); ctx.lineTo(w * 0.86, h * 0.17); ctx.lineTo(w * 0.14, h * 0.17); ctx.lineTo(0, h * 0.12);
  ctx.fill();
  ctx.fillRect(0, 0, w * 0.07, h);
  ctx.fillRect(w * 0.93, 0, w * 0.07, h);
  // cargo floor edge
  ctx.fillStyle = '#121312';
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
  ctx.fillStyle = 'rgb(145 144 141 / 0.4)';
  ctx.fillRect(w * 0.07, h * 0.88, w * 0.86, 2);
  // two legs over the edge: thighs toward you, knees, then boots out on the dust
  for (const side of [-1, 1]) {
    const sw = Math.sin(t * 0.9 + side) * m * 0.008;
    const tx = w * 0.5 + side * m * 0.13, kx = w * 0.5 + side * m * 0.12, fx = w * 0.5 + side * m * 0.15 + sw;
    const ky = h * 0.8, fy = h * 0.66;
    ctx.fillStyle = '#3c3d3a';
    ctx.beginPath(); // shin, dropping from the knee to the boot
    ctx.moveTo(kx - m * 0.05, ky); ctx.lineTo(kx + m * 0.05, ky); ctx.lineTo(fx + m * 0.035, fy); ctx.lineTo(fx - m * 0.035, fy);
    ctx.fill();
    ctx.fillStyle = '#4a4b47';
    ctx.beginPath(); // thigh, wide and close
    ctx.moveTo(tx - m * 0.1, h); ctx.lineTo(tx + m * 0.1, h); ctx.lineTo(kx + m * 0.065, ky); ctx.lineTo(kx - m * 0.065, ky);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(kx, ky, m * 0.066, m * 0.035, 0, 0, TAU); // the knee
    ctx.fill();
    // boot: heel near, toe pointing away, a pale line of sole
    ctx.fillStyle = '#0d0e0d';
    ctx.beginPath();
    ctx.moveTo(fx - m * 0.036, fy + m * 0.01);
    ctx.lineTo(fx + m * 0.036, fy + m * 0.01);
    ctx.lineTo(fx + m * 0.03 + side * m * 0.008, fy - m * 0.07);
    ctx.quadraticCurveTo(fx + side * m * 0.01, fy - m * 0.1, fx - m * 0.03 + side * m * 0.008, fy - m * 0.07);
    ctx.fill();
    ctx.fillStyle = 'rgb(217 214 207 / 0.35)';
    ctx.fillRect(fx - m * 0.036, fy + m * 0.01, m * 0.072, 1.5);
  }
  ctx.fillStyle = 'rgb(217 214 207 / 0.06)';
  ctx.fillRect(0, 0, w, h * (0.04 + 0.02 * beat));
  void u; void lerp;
}
