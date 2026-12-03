// Otro Atardecer — bittersweet: another sunset, wishing it were shared again.
// STYLE: a sunset serigraph. Flat bands of ink laid one colour at a time, each
// pass a little off register, the paper showing between.
// STORY: the coast road at golden hour; two people dance slowly on the sand,
// watch the sun go from the tailgate, then one of them walks away along the
// shore. The ronin keeps a photograph of the last of the light.
//   0 bands of sky over the sea (title)   1 the SUV along the coast road
//   2 two figures dance on the sand       3 the tailgate, the sun sinking
//   4 one walks away down the shoreline   5 alone, then through the viewfinder: the last sliver
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAPER = '#f6e6cf', INK = '#2a1420';
const SKY = ['#fbbf64', '#f67541', '#d87167', '#cc331a', '#7a2a44', '#2a1420'];

export default {
  kind: '2d',
  look: { fg: '#fff4e6', accent: '#fbbf64', scrim: '#3a1626' },
  style: { fps: 12, overlay: 'riso', grade: 'saturate(1.1)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The coast road, the same hour as always.' },
    { at: 0.32, until: 0.47, text: 'For a while it was easy. Slow steps in the sand.' },
    { at: 0.48, until: 0.63, text: 'Watch it go down together. Pretend it lasts.' },
    { at: 0.64, until: 0.81, text: 'Then one of you walks the shoreline alone.' },
    { at: 0.84, until: 0.97, text: 'Another sunset. Keep a picture of this one.' },
  ],
  draw(ctx, w, h, { t, p, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    // each ink pass sits slightly off register, like a hand-pulled print
    const reg = (n) => [(rnd(n, 7) - 0.5) * m * 0.008, (rnd(n, 8) - 0.5) * m * 0.006];
    const band = (y0, y1, col, n) => {
      const [dx, dy] = reg(n);
      ctx.fillStyle = col;
      ctx.fillRect(-10 + dx, y0 + dy, w + 20, y1 - y0 + 1);
    };

    // how low the sun is: the whole film is one long setting
    const set = [0.15, 0.3, 0.45, lerp(0.55, 0.8, u), 0.88, lerp(0.92, 1.05, u)][shot];
    const hor = h * (shot === 3 ? 0.66 : 0.6);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    // the sky: flat bands that darken from the top as the sun goes
    for (let n = 0; n < 6; n++) {
      const k = Math.min(5, n + Math.floor(set * 3));
      band((hor * n) / 6, (hor * (n + 1)) / 6, SKY[5 - Math.min(5, Math.max(0, 5 - k + Math.floor(set * 2)))], n);
    }
    // sun: a flat disc pulled in one pass, cut by the horizon
    const [sx, sy] = reg(20);
    const R = m * (shot === 3 ? 0.2 : 0.13);
    const cy = hor - R * 1.4 + set * R * 2.4;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, hor);
    ctx.clip();
    ctx.fillStyle = '#fff1b8';
    ctx.beginPath();
    ctx.arc(w * (shot === 1 ? 0.7 : 0.5) + sx, cy + sy, R, 0, TAU);
    ctx.fill();
    // the stripes that cut through a printed sun
    ctx.fillStyle = SKY[1];
    for (let n = 1; n < 5; n++) ctx.fillRect(0, cy + R * (0.1 + n * 0.22), w, R * 0.06 * n);
    ctx.restore();
    // the sea: bands of blue going dark, a path of light under the sun
    const SEA = ['#aac9d2', '#6f8fa3', '#3d4f68', '#22293f'];
    for (let n = 0; n < 4; n++) band(hor + ((h - hor) * n) / 4, hor + ((h - hor) * (n + 1)) / 4, mix(SEA[n], INK, set * 0.4), 30 + n);
    ctx.fillStyle = mix('#fff1b8', SEA[0], 0.3, 0.8 - set * 0.4);
    for (let n = 0; n < 7; n++) {
      const y = hor + (h - hor) * (n / 9) * 0.7, ww = R * (1.4 - n * 0.12) * (0.8 + 0.2 * Math.sin(t * 2 + n));
      ctx.fillRect(w * (shot === 1 ? 0.7 : 0.5) - ww / 2, y + 2, ww, m * 0.006);
    }

    const sand = (y) => {
      band(y, h, mix('#c4a563', INK, set * 0.5), 40);
      band(y, y + m * 0.012, mix('#e7d2a0', INK, set * 0.4), 41);
    };
    const palm = (x, y, s, col) => {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = s * 0.06;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s * 0.2, y - s * 0.6, x + s * 0.1, y - s);
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 1.2 + k) * 0.05;
        ctx.beginPath();
        ctx.moveTo(x + s * 0.1, y - s);
        ctx.quadraticCurveTo(x + s * 0.1 + Math.cos(a) * s * 0.3, y - s + Math.sin(a) * s * 0.3 - s * 0.1, x + s * 0.1 + Math.cos(a) * s * 0.5, y - s + Math.sin(a) * s * 0.5 + s * 0.15);
        ctx.lineWidth = s * 0.05;
        ctx.stroke();
      }
    };
    const dark = mix(INK, '#000000', 0.2);

    if (shot === 0) {
      palm(w * 0.08, h, m * 0.55, dark);
      palm(w * 0.94, h, m * 0.42, dark);
    }

    if (shot === 1) {
      // side on along the coast road, palms sliding past
      band(h * 0.8, h, dark, 50);
      band(h * 0.8, h * 0.81, mix('#fbbf64', dark, 0.4), 51);
      for (let n = 0; n < 8; n++) {
        const gap = w * 0.38, x = ((n * gap - t * m * 0.35) % (gap * 8) + gap * 8) % (gap * 8) - gap;
        palm(x, h * 0.8, m * (0.32 + 0.1 * rnd(n, 2)), dark);
      }
      suv(ctx, w * 0.42, h * 0.8 + Math.sin(bar * Math.PI) * m * 0.002, m * 0.03, dark, { glass: SKY[1], lights: 1, spin: t * 8, lamp: '#fff1b8' });
    }

    if (shot === 2) {
      // two figures on the sand, the SUV behind; a slow step in time
      const y = h * 0.84;
      sand(h * 0.74);
      suv(ctx, w * 0.18, h * 0.76, m * 0.025, dark, { glass: SKY[2] });
      dancer(ctx, w * 0.47, y, m * 0.05, dark, bar / 2);
      dancer(ctx, w * 0.57, y, m * 0.05, mix(dark, '#7a2a44', 0.4), bar / 2 + 0.5);
      // footprints, circling where they danced
      ctx.fillStyle = mix('#8b6a3a', INK, set * 0.4);
      for (let n = 0; n < 16; n++) {
        const a = (n / 16) * TAU;
        ctx.fillRect(w * 0.52 + Math.cos(a) * m * 0.14, y + m * 0.02 + Math.sin(a) * m * 0.02, m * 0.008, m * 0.004);
      }
    }

    if (shot === 3) {
      // close on the open tailgate: two silhouettes side by side, the sun huge and low
      sand(h * 0.82);
      suv(ctx, w * 0.68, h * 0.9, m * 0.11, dark, { dir: -1, open: 1, glass: mix(SKY[1], dark, 0.5) });
      walker(ctx, w * 0.36, h * 0.82, m * 0.06, dark);
      walker(ctx, w * 0.45, h * 0.82, m * 0.06, mix(dark, '#7a2a44', 0.5));
    }

    if (shot === 4) {
      // the shoreline: one figure walks off small, a little heart sinks into the sea
      sand(h * 0.72);
      const go = smooth(0, 1, u);
      walker(ctx, w * 0.3, h * 0.88, m * 0.055, dark);
      walker(ctx, lerp(w * 0.55, w * 0.92, go), lerp(h * 0.8, h * 0.74, go), m * lerp(0.04, 0.015, go), mix(dark, '#7a2a44', 0.5));
      // footprints joining the two, then only one line
      ctx.fillStyle = mix('#8b6a3a', INK, 0.5);
      for (let n = 0; n < 14; n++) {
        const q = n / 14;
        if (q > go) break;
        ctx.fillRect(lerp(w * 0.55, w * 0.92, q) + (n % 2) * 4, lerp(h * 0.81, h * 0.745, q), m * 0.006, m * 0.003);
      }
      const hy = hor + smooth(0.2, 1, u) * m * 0.05, hx = w * 0.5, hs = m * 0.018;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, hor + 1);
      ctx.clip();
      ctx.fillStyle = '#cc331a';
      ctx.beginPath();
      ctx.moveTo(hx, hy + hs);
      ctx.bezierCurveTo(hx - hs * 1.6, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.4, hx, hy - hs * 0.5);
      ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.4, hx + hs * 1.6, hy - hs * 0.2, hx, hy + hs);
      ctx.fill();
      ctx.restore();
    }

    if (shot === 5 && u < 0.45) {
      // alone: the camera raised to the last sliver of the sun
      sand(h * 0.78);
      palm(w * 0.9, h * 0.8, m * 0.5, dark);
      suv(ctx, w * 0.75, h * 0.8, m * 0.03, dark, { dir: -1, glass: SKY[3] });
      shooter(ctx, w * 0.32, h * 0.9, m * 0.06, dark, { dir: 1 });
    }

    if (shot === 5 && u >= 0.45) {
      // through the ronin's own viewfinder: framing the sliver, then the shutter
      sand(h * 0.78);
      const v = (u - 0.45) / 0.55, click = smooth(0.45, 0.5, v) * (1 - smooth(0.5, 0.62, v));
      ctx.fillStyle = 'rgb(10 6 8 / 0.82)';
      const fx = w * 0.16, fy = h * 0.14, fw = w * 0.68, fh = h * 0.68;
      ctx.fillRect(0, 0, w, fy);
      ctx.fillRect(0, fy + fh, w, h - fy - fh);
      ctx.fillRect(0, fy, fx, fh);
      ctx.fillRect(fx + fw, fy, w - fx - fw, fh);
      ctx.strokeStyle = '#fff4e6';
      ctx.lineWidth = Math.max(1.5, m * 0.003);
      const c = m * 0.05;
      for (const [x, y, dx, dy] of [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx + fw, fy + fh, -1, -1], [fx, fy + fh, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * c, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * c);
        ctx.stroke();
      }
      // focus point on the sun, the exposure ticks down
      ctx.strokeRect(w * 0.5 - m * 0.03, cy - m * 0.03, m * 0.06, m * 0.06);
      ctx.fillStyle = '#fff4e6';
      for (let n = 0; n < 9; n++) ctx.fillRect(fx + fw * 0.3 + n * fw * 0.045, fy + fh + m * 0.02, m * 0.004, n === 4 ? m * 0.024 : m * 0.012);
      // the shutter closes and opens
      if (click > 0) {
        ctx.fillStyle = `rgb(0 0 0 / ${click})`;
        ctx.fillRect(0, 0, w, h);
      }
      // the kept frame, printed in the corner afterwards
      const ph = smooth(0.62, 0.85, v);
      if (ph > 0) {
        ctx.save();
        ctx.globalAlpha = ph;
        ctx.translate(w * 0.82, h * 0.24);
        ctx.rotate(0.06);
        ctx.fillStyle = PAPER;
        ctx.fillRect(-m * 0.1, -m * 0.08, m * 0.2, m * 0.18);
        ctx.fillStyle = SKY[1];
        ctx.fillRect(-m * 0.085, -m * 0.065, m * 0.17, m * 0.075);
        ctx.fillStyle = SEA[2];
        ctx.fillRect(-m * 0.085, m * 0.01, m * 0.17, m * 0.065);
        ctx.fillStyle = '#fff1b8';
        ctx.beginPath();
        ctx.arc(0, m * 0.01, m * 0.025, Math.PI, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
  },
};
