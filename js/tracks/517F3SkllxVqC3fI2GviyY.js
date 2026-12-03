// Wat Ik Like — Idaly. The comfort of knowing what you like and who you like:
// an old friend, a familiar place, no need to explain.
// STYLE: a tile mosaic. Every frame is laid in small glazed tiles with grout
// between them; at the start the picture is set tile by tile.
// STORY: the ronin drives out to the same field, the same bench, the same
// friend. They sit, they talk, one picture, then dusk by the SUV.
//   0 the field set tile by tile (title)          1 first person: driving, the field through the windscreen
//   2 the SUV pulls in; the friend on the bench   3 side by side, the flowers nodding
//   4 first person: the viewfinder on the friend, flash   5 dusk: both sitting against the SUV, gold-tile stars
import { rnd, mix, smooth, lerp, cut, walker, suv, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const BW = 112, BH = 63;
let buf = null;

export default {
  kind: '2d',
  look: { fg: '#26303a', accent: '#5f7ea8', scrim: '#efe8dc' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(1.05)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Windows down. A road you already know.' },
    { at: 0.32, until: 0.47, text: 'Same bench. Same friend. Same field.' },
    { at: 0.48, until: 0.63, text: 'No need to explain yourself here.' },
    { at: 0.64, until: 0.81, text: 'Some days you want to keep exactly as they are.' },
    { at: 0.84, until: 0.97, text: 'You like what you like. That is allowed.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const { i: shot, u } = cut(p, MARKS);
    if (!buf) {
      buf = document.createElement('canvas');
      buf.width = BW;
      buf.height = BH;
    }
    const x = buf.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0);
    const dusk = shot === 5 ? smooth(0, 0.6, u) : 0;
    const INK = '#26303a';

    // the field: white sky, blue flowers, a path, the bench
    const field = (hz, scale = 1, shift = 0) => {
      x.fillStyle = mix('#f2ece2', '#2a3048', dusk);
      x.fillRect(0, 0, BW, hz);
      x.fillStyle = mix('#e8b48a', '#c97a54', dusk, 0.7 * (dusk + (shot === 5 ? 0.3 : 0)));
      x.fillRect(0, hz - 6, BW, 6);
      x.fillStyle = mix('#b9c4d6', '#3d4a66', dusk);
      x.fillRect(0, hz, BW, BH - hz);
      for (let k = 0; k < 160; k++) {
        const fx = ((rnd(k, 1) * BW * 1.5 - shift * scale) % (BW * 1.5) + BW * 1.5) % (BW * 1.5) - BW * 0.25;
        const fy = hz + 2 + rnd(k, 2) ** 1.6 * (BH - hz);
        const nod = Math.sin(t * 2 + k) * (0.5 + 0.5 * beat);
        x.fillStyle = k % 5 ? mix('#7f9cc8', '#38507c', dusk) : mix('#ffffff', '#9aa6c0', dusk);
        x.fillRect(fx + nod, fy, 1 + (fy - hz) / 14, 1 + (fy - hz) / 14);
      }
    };
    const bench = (bx, by, s) => {
      x.fillStyle = '#6b4a36';
      x.fillRect(bx - 7 * s, by - 3 * s, 14 * s, 1.2 * s);
      x.fillRect(bx - 7 * s, by - 6 * s, 14 * s, 1 * s);
      x.fillRect(bx - 6 * s, by - 3 * s, 1 * s, 3 * s);
      x.fillRect(bx + 5 * s, by - 3 * s, 1 * s, 3 * s);
    };
    let flash = 0;

    if (shot === 0) {
      field(BH * 0.5);
      bench(BW * 0.5, BH * 0.72, 1.4);
    }

    if (shot === 1) {
      // through our own windscreen: the field slides by, the dash, the wheel, our hands
      field(BH * 0.46, 1, t * 18);
      bench(BW * (0.95 - (t * 0.05) % 0.6), BH * 0.6, 0.8);
      x.fillStyle = '#1a1d22';
      x.fillRect(0, 0, BW, 5); // the roof lining
      x.fillRect(0, 0, 6, BH);
      x.fillRect(BW - 6, 0, 6, BH);
      x.fillRect(0, BH * 0.74, BW, BH);
      x.fillRect(BW * 0.66, 6, 14, 5); // the mirror
      x.strokeStyle = '#6a707a';
      x.lineWidth = 4;
      x.beginPath(); x.arc(BW * 0.4, BH * 1.12, 22, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
      x.fillStyle = '#8a5a3e';
      for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(BW * 0.4 + sd * 18, BH * 0.86 - (sd > 0 ? beat : 0), 3.5, 2.6, 0, 0, TAU); x.fill(); }
    }

    if (shot === 2) {
      field(BH * 0.48);
      bench(BW * 0.66, BH * 0.8, 1.2);
      walker(x, BW * 0.63, BH * 0.78, 3, INK); // the friend, already there
      suv(x, lerp(-BW * 0.1, BW * 0.24, smooth(0, 0.6, u)), BH * 0.84, 2.4, '#3b4452', { glass: '#cfd6e0', spin: (1 - smooth(0, 0.6, u)) * t * 6 });
    }

    if (shot === 3) {
      field(BH * 0.38);
      bench(BW * 0.5, BH * 0.95, 2.6);
      const talk = Math.sin(t * 3) * 0.6;
      walker(x, BW * 0.4, BH * 0.9 + talk, 6, INK);
      walker(x, BW * 0.6, BH * 0.9 - talk * 0.5, 5.8, '#4a3a5c');
    }

    if (shot === 4) {
      // the viewfinder: the friend on the bench, laughing, then the shutter
      flash = smooth(0.5, 0.55, u) * (1 - smooth(0.55, 0.7, u));
      field(BH * 0.42);
      bench(BW * 0.5, BH * 0.95, 3.2);
      walker(x, BW * 0.5, BH * 0.92 - Math.abs(Math.sin(t * 5)) * 0.8, 7.5, '#4a3a5c');
      x.strokeStyle = '#ffffff';
      x.lineWidth = 1;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const ex = BW / 2 + sx * 44, ey = BH / 2 + sy * 24;
        x.beginPath(); x.moveTo(ex, ey - sy * 6); x.lineTo(ex, ey); x.lineTo(ex - sx * 8, ey); x.stroke();
      }
      x.fillStyle = '#d23a2a';
      x.fillRect(BW * 0.08, BH * 0.1, 3, 3); // the record light
    }

    if (shot === 5) {
      field(BH * 0.56);
      bench(BW * 0.18, BH * 0.8, 1); // empty now
      suv(x, BW * 0.62, BH * 0.86, 3, '#1e2430', { glass: '#e8b48a', open: 1 });
      walker(x, BW * 0.42, BH * 0.86, 2.6, '#0e1218');
      walker(x, BW * 0.48, BH * 0.86, 2.5, '#0e1218');
      for (let k = 0; k < 30; k++) {
        if (rnd(k, 5) > dusk) continue;
        x.fillStyle = '#e8c35a';
        x.fillRect(rnd(k, 6) * BW, rnd(k, 7) * BH * 0.45, 1, 1);
      }
    }

    // ---------- lay it in tiles ----------
    const img = x.getImageData(0, 0, BW, BH).data;
    ctx.fillStyle = '#d9d2c4'; // the grout
    ctx.fillRect(0, 0, w, h);
    const tw = w / BW, th = h / BH, gap = Math.max(1, Math.min(tw, th) * 0.14);
    const set = shot === 0 ? smooth(0.0, 0.9, u) : 1;
    for (let r = 0; r < BH; r++) for (let c = 0; c < BW; c++) {
      const id = r * BW + c;
      if (set < 1 && rnd(id, 11) > set) continue;
      const o = id * 4, glaze = 0.9 + rnd(id, 3) * 0.18 + flash * 0.6; // each tile fired a little differently
      const R = Math.min(255, img[o] * glaze), Gc = Math.min(255, img[o + 1] * glaze), B = Math.min(255, img[o + 2] * glaze);
      ctx.fillStyle = `rgb(${R | 0} ${Gc | 0} ${B | 0})`;
      const jx = (rnd(id, 4) - 0.5) * gap, jy = (rnd(id, 5) - 0.5) * gap;
      ctx.fillRect(c * tw + gap / 2 + jx, r * th + gap / 2 + jy, tw - gap, th - gap);
    }
    // a glint across the glaze
    const gx = ((t * 0.08 + p) % 1) * w * 1.6 - w * 0.3;
    const gl = ctx.createLinearGradient(gx - w * 0.15, 0, gx + w * 0.15, h);
    gl.addColorStop(0, 'rgba(255,255,255,0)');
    gl.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, w, h);
  },
};
