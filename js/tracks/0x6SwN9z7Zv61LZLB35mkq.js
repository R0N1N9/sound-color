// Skyscrapers — OK Go. Something built high between two people starts to
// come down, and it is sad and grand at the same time.
// STYLE: isometric pixel art, chunky pixels, a prism in a grey sky.
// STORY: the ronin drives into a little city, watches it rise floor by floor,
// watches the top floors give way, photographs what is left at dusk, and
// drives out with the light fanning behind.
//   0 an empty lot, a prism in the sky (title)   1 POV: driving in through the windscreen
//   2 the towers rise on the beat                3 the top floors slide and fall
//   4 POV: the viewfinder on the roof, a flash   5 the SUV leaves, the city behind in colour
import { rnd, clamp, mix, walker, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const SKY = '#848874', SKY2 = '#d4d9bf', INK = '#2a2b24';
const LOTS = [];
for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 6; gy++) {
  if (gy === 3) continue; // the road runs through here
  const i = gx * 6 + gy;
  LOTS.push({ gx, gy, h: 2 + Math.floor(rnd(i, 1) * 8), hue: Math.floor(rnd(i, 2) * 6), delay: rnd(i, 3) });
}
LOTS.sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
const HUES = ['#e8504a', '#f0a03a', '#f2d24a', '#5fbf6a', '#4a8fd8', '#9a6ad0'];

export default {
  kind: '2d',
  look: { fg: '#f4f6ea', accent: '#f2d24a', scrim: '#2a2b24' },
  style: { pixel: 3, fps: 10, overlay: '', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'We came in with nothing but the plan.' },
    { at: 0.32, until: 0.47, text: 'Floor by floor, it got taller than us.' },
    { at: 0.48, until: 0.63, text: 'Then the top gave way, the way tall things do.' },
    { at: 0.64, until: 0.81, text: 'Still. Look how high it went.' },
    { at: 0.84, until: 0.97, text: 'Keep the picture. Build again somewhere.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    // sky and the prism, throwing the spectrum
    const sky = (dusk = 0) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, mix(SKY, '#3a2f45', dusk));
      g.addColorStop(1, mix(SKY2, '#e8a070', dusk));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const prism = (px, py, len, alpha = 0.5) => {
      for (let k = 0; k < 18; k++) {
        const a = t * 0.15 + (k / 18) * TAU;
        ctx.strokeStyle = mix(HUES[k % 6], HUES[k % 6], 0, alpha * (0.6 + 0.4 * beat));
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px, py - m * 0.025);
      ctx.lineTo(px + m * 0.02, py + m * 0.015);
      ctx.lineTo(px - m * 0.02, py + m * 0.015);
      ctx.fill();
    };

    // isometric projection around (ox, oy) with tile size T
    let ox = w * 0.5, oy = h * 0.42, T = m * 0.07;
    const P = (x, y, z) => [ox + (x - y) * T, oy + (x + y) * T * 0.5 - z * T];
    const face = (pts, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y, z], n) => { const [sx, sy] = P(x, y, z); ctx[n ? 'lineTo' : 'moveTo'](sx, sy); });
      ctx.closePath();
      ctx.fill();
    };
    const box = (x, y, z0, bw, bd, bh, base) => {
      const z1 = z0 + bh;
      face([[x, y + bd, z0], [x + bw, y + bd, z0], [x + bw, y + bd, z1], [x, y + bd, z1]], mix(base, '#000000', 0.35));
      face([[x + bw, y, z0], [x + bw, y + bd, z0], [x + bw, y + bd, z1], [x + bw, y, z1]], mix(base, '#000000', 0.15));
      face([[x, y, z1], [x + bw, y, z1], [x + bw, y + bd, z1], [x, y + bd, z1]], mix(base, '#ffffff', 0.25));
    };
    const ground = () => {
      face([[-1, -1, 0], [7, -1, 0], [7, 7, 0], [-1, 7, 0]], '#5e695e');
      face([[-1, 2.9, 0.01], [7, 2.9, 0.01], [7, 3.9, 0.01], [-1, 3.9, 0.01]], '#47463a');
      for (let x = -1; x < 7; x += 0.6) face([[x, 3.37, 0.02], [x + 0.3, 3.37, 0.02], [x + 0.3, 3.43, 0.02], [x, 3.43, 0.02]], '#d4d9bf');
    };
    const tower = (L, floors) => {
      const base = mix('#a3a78d', HUES[L.hue], 0.18);
      box(L.gx + 0.1, L.gy + 0.1, 0, 0.8, 0.8, floors, base);
      // windows, a lit pixel per floor on both faces, blinking with the beat
      for (let f = 0; f < floors; f++) {
        const lit = rnd(L.gx * 31 + L.gy * 7 + f, Math.floor(bar)) < 0.6;
        const [sx, sy] = P(L.gx + 0.9, L.gy + 0.5, f + 0.5);
        ctx.fillStyle = lit ? '#f8e9a0' : '#3a3c34';
        ctx.fillRect(sx - T * 0.08, sy - T * 0.1, T * 0.16, T * 0.2);
        const [lx, ly] = P(L.gx + 0.5, L.gy + 0.9, f + 0.5);
        ctx.fillStyle = lit ? '#e0d090' : '#2e3029';
        ctx.fillRect(lx - T * 0.08, ly - T * 0.1, T * 0.16, T * 0.2);
      }
    };
    const car = (x, lights = 1) => {
      box(x, 3.1, 0.15, 1.0, 0.55, 0.35, '#2a2b24');
      box(x + 0.05, 3.15, 0.5, 0.6, 0.45, 0.28, '#3e4a52');
      box(x + 0.1, 3.18, 0.78, 0.45, 0.4, 0.06, '#2a2b24');
      for (const wx of [0.15, 0.75]) {
        const [sx, sy] = P(x + wx, 3.65, 0.12);
        ctx.fillStyle = '#111';
        ctx.fillRect(sx - T * 0.12, sy - T * 0.12, T * 0.24, T * 0.24);
      }
      if (lights) {
        const [hx, hy] = P(x + 1.0, 3.3, 0.35);
        ctx.fillStyle = '#fff2b0';
        ctx.fillRect(hx - T * 0.06, hy - T * 0.06, T * 0.12, T * 0.12);
      }
    };

    if (shot === 0) {
      sky();
      prism(w * 0.72, h * 0.2, m * (0.3 + 0.6 * u));
      ground();
      for (const L of LOTS) if (L.delay < 0.15) box(L.gx + 0.2, L.gy + 0.2, 0, 0.6, 0.6, 0.15, '#767058');
    }

    if (shot === 1) {
      // through the windscreen: the dash, the wheel, two hands, the city coming up the road
      sky();
      prism(w * 0.5, h * 0.18, m * 0.5, 0.35);
      const hz = h * 0.52;
      ctx.fillStyle = '#5e695e';
      ctx.fillRect(0, hz, w, h - hz);
      ctx.fillStyle = '#47463a';
      ctx.beginPath();
      ctx.moveTo(w * 0.47, hz);
      ctx.lineTo(w * 0.53, hz);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      for (let n = 0; n < 8; n++) {
        const z = ((n / 8 + t * 0.6) % 1), y = hz + (h - hz) * z * z;
        ctx.fillStyle = '#d4d9bf';
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + z * 6), y, m * 0.008 * (1 + z * 6), m * 0.01 * (1 + z * 5));
      }
      // little towers on the horizon, getting bigger as we drive
      for (let n = 0; n < 14; n++) {
        const side = n % 2 ? 1 : -1, d = (n / 14 + t * 0.06) % 1, s = (0.02 + d * d * 0.25) * m;
        const x = w * 0.5 + side * (m * 0.08 + d * d * w * 0.55), hh = s * (2 + rnd(n, 4) * 3);
        ctx.fillStyle = mix('#a3a78d', HUES[n % 6], 0.15);
        ctx.fillRect(x - s / 2, hz - hh + d * d * h * 0.2, s, hh);
        ctx.fillStyle = mix('#a3a78d', '#000000', 0.3);
        ctx.fillRect(x + (side > 0 ? -s / 2 : s / 2 - s * 0.2), hz - hh + d * d * h * 0.2, s * 0.2, hh);
      }
      // dashboard and wheel
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillRect(0, 0, w, h * 0.06);
      ctx.fillRect(0, 0, w * 0.05, h);
      ctx.fillRect(w * 0.95, 0, w * 0.05, h);
      ctx.fillStyle = '#d0a000';
      ctx.fillRect(w * 0.62, h * 0.82, m * 0.03, m * 0.012);
      ctx.fillStyle = '#7fd08a';
      ctx.fillRect(w * 0.66, h * 0.82, m * 0.012 * (1 + beat * 2), m * 0.012);
      // the rear-view mirror
      ctx.fillStyle = '#1a1b16';
      ctx.fillRect(w * 0.44, h * 0.07, w * 0.12, h * 0.06);
      ctx.fillStyle = mix(SKY, SKY2, 0.4);
      ctx.fillRect(w * 0.45, h * 0.08, w * 0.1, h * 0.04);
      const wx = w * 0.4, wy = h * 0.95, wr = m * 0.22, turn = Math.sin(t * 0.7) * 0.15;
      ctx.strokeStyle = '#1a1b16';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, Math.PI + 0.2 + turn, TAU - 0.2 + turn);
      ctx.stroke();
      for (const s of [-1, 1]) {
        const a = -Math.PI / 2 + s * 0.95 + turn;
        ctx.fillStyle = '#c99a72';
        ctx.fillRect(wx + Math.cos(a) * wr - m * 0.03, wy + Math.sin(a) * wr - m * 0.025, m * 0.06, m * 0.05);
      }
    }

    if (shot === 2 || shot === 3) {
      sky(shot === 3 ? 0.2 : 0);
      prism(w * 0.72, h * 0.16, m * 0.9, shot === 3 ? 0.3 : 0.5);
      ground();
      const fall = [];
      for (const L of LOTS) {
        let floors;
        if (shot === 2) {
          floors = Math.floor(L.h * smooth(L.delay * 0.5, L.delay * 0.5 + 0.5, u + 0.05 * beat));
        } else {
          const lose = Math.floor(L.h * 0.65 * smooth(L.delay * 0.6, L.delay * 0.6 + 0.25, u));
          floors = L.h - lose;
          const since = u - (L.delay * 0.6 + 0.12);
          if (lose > 0 && since > 0 && since < 0.35) fall.push({ L, z: L.h - since * 30, n: lose });
        }
        if (floors > 0) tower(L, floors);
      }
      // the top floors tumbling down
      for (const { L, z, n } of fall) {
        for (let k = 0; k < Math.min(n, 4); k++) {
          const zz = z - k * 1.2;
          if (zz < 0) continue;
          box(L.gx + 0.2 + rnd(k, L.gx) * 0.3, L.gy + 0.2, zz, 0.4, 0.4, 0.4, '#a3a78d');
        }
      }
      car(lerp(-2, 6, shot === 2 ? u : 1), 1);
      const [rx, ry] = P(shot === 2 ? lerp(-2, 6, u) - 0.4 : 5.6, 3.4, 0);
      if (shot === 3) walker(ctx, rx, ry, m * 0.01, INK);
    }

    if (shot === 4) {
      // through the camera: the skyline at dusk, brackets, a flash
      sky(0.85);
      prism(w * 0.75, h * 0.25, m * 0.6, 0.25);
      T = m * 0.12;
      ox = w * 0.42;
      oy = h * 0.42;
      ground();
      for (const L of LOTS) {
        const lose = Math.floor(L.h * 0.65 * smooth(L.delay * 0.6, L.delay * 0.6 + 0.25, 1));
        const floors = L.h - lose;
        if (floors > 0) tower(L, floors);
      }
      const click = (bar / 4) % 1, flash = Math.exp(-click * 12);
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h * 0.08);
      ctx.fillRect(0, h * 0.92, w, h * 0.08);
      ctx.strokeStyle = '#f4f6ea';
      ctx.lineWidth = m * 0.005;
      const r = m * 0.04;
      for (const [x, y, sx, sy] of [[w * 0.12, h * 0.16, 1, 1], [w * 0.88, h * 0.16, -1, 1], [w * 0.88, h * 0.84, -1, -1], [w * 0.12, h * 0.84, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * r);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * r, y);
        ctx.stroke();
      }
      ctx.strokeRect(w * 0.5 - m * 0.02, h * 0.5 - m * 0.02, m * 0.04, m * 0.04);
      ctx.fillStyle = '#f4f6ea';
      ctx.font = `${m * 0.028}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`F2.8  1/60  ${String(Math.floor(bar / 4) % 36 + 1).padStart(2, '0')}`, w * 0.13, h * 0.89);
      if (flash > 0.4) {
        ctx.fillStyle = `rgba(255,255,255,${(flash - 0.4) * 1.2})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 5) {
      sky(0.5);
      prism(w * 0.3, h * 0.2, m * 1.4, 0.55);
      T = m * 0.055;
      ox = w * 0.38;
      oy = h * 0.32;
      ground();
      for (const L of LOTS) {
        const floors = L.h - Math.floor(L.h * 0.65 * 1) + Math.floor(smooth(0.3, 1, u) * L.delay * 3);
        if (floors > 0) tower(L, floors);
      }
      car(lerp(4, 11, u), 1);
      // the road ahead runs out of the frame
      const [ex, ey] = P(lerp(4, 11, u) + 1.4, 3.4, 0);
      ctx.fillStyle = mix('#f2d24a', '#f2d24a', 0, 0.35 * (0.5 + 0.5 * beat));
      ctx.fillRect(ex, ey - T * 0.15, T * 0.6, T * 0.1);
    }

    // a pixel frame counter, like a handheld game
    ctx.fillStyle = shot === 1 ? '#7fd08a' : INK;
    ctx.font = `${m * 0.02}px ui-monospace, Menlo, monospace`;
    ctx.fillText(`FLOOR ${String(Math.floor(bar) % 99).padStart(2, '0')}`, w * 0.04, h * 0.14);
  },
};
