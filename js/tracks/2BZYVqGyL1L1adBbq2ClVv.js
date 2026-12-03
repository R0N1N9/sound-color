// Dust — weightless, nostalgic drift; silver light and slow arpeggios.
// STYLE: ASCII terminal art. Each frame is drawn small and then printed as
// characters, denser where it is brighter; a flash inverts the screen.
// STORY: a terminal wakes, a moon resolves out of characters, the ronin drives
// the SUV across a desert of dots, camps, photographs the moon, and the
// picture comes apart into dust.
//   0 boot, the moon forming (title)       1 the moon, close, turning
//   2 the SUV crossing the dunes, dust behind   3 camp: tailgate up, motes rising
//   4 POV through the viewfinder: the moon, flash   5 the picture drifts away as dust
import { rnd, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const RAMP = ' .\'`,:;-~=+*o#%@';
let buf = null; // a scratch canvas, reused each frame (no state is kept in it)

export default {
  kind: '2d',
  look: { fg: '#dfe6e6', accent: '#f2c46b', scrim: '#050707' },
  style: { fps: 12, overlay: 'pixel', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Some places only exist at night.' },
    { at: 0.32, until: 0.47, text: 'Drive until the road turns to sand.' },
    { at: 0.48, until: 0.63, text: 'Stop. Let it settle around you.' },
    { at: 0.64, until: 0.81, text: 'Hold still. One frame of it.' },
    { at: 0.84, until: 0.97, text: 'Everything drifts. Even this.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const cw = Math.max(7, m / 62), ch = cw * 1.7;
    const cols = Math.ceil(w / cw), rows = Math.ceil(h / ch);
    buf ||= document.createElement('canvas');
    if (buf.width !== cols || buf.height !== rows) { buf.width = cols; buf.height = rows; }
    const b = buf.getContext('2d', { willReadFrequently: true });
    // draw the scene into the small buffer in screen coordinates
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.fillStyle = '#000';
    b.fillRect(0, 0, cols, rows);
    b.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);

    const moon = (x, y, r, turn = 0) => {
      const g = b.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#777');
      b.fillStyle = g;
      b.beginPath();
      b.arc(x, y, r, 0, TAU);
      b.fill();
      for (let n = 0; n < 9; n++) {
        const a = rnd(n, 1) * TAU + turn, d = rnd(n, 2) * 0.8;
        const cx = x + Math.cos(a) * d * r, cy = y + Math.sin(a * 0.7) * d * r * 0.8;
        if (Math.hypot(cx - x, cy - y) > r * 0.85) continue;
        b.fillStyle = '#555';
        b.beginPath();
        b.arc(cx, cy, r * (0.06 + rnd(n, 3) * 0.12), 0, TAU);
        b.fill();
      }
    };
    const dunes = (hz, shift) => {
      for (let L = 0; L < 3; L++) {
        b.fillStyle = ['#333', '#262626', '#1a1a1a'][L];
        b.beginPath();
        b.moveTo(0, h);
        for (let x = 0; x <= w; x += w / 40) b.lineTo(x, hz + L * h * 0.08 + Math.sin(x * 0.006 + L * 2 + shift * (L + 1)) * h * 0.03);
        b.lineTo(w, h);
        b.fill();
      }
    };
    const stars = (a) => {
      b.fillStyle = `rgb(255 255 255 / ${a})`;
      for (let n = 0; n < 60; n++) b.fillRect(rnd(n, 9) * w, rnd(n, 10) * h * 0.55, cw, ch);
    };
    const motes = (cx, cy, spread, rise) => {
      for (let n = 0; n < 40; n++) {
        const life = (t * (0.05 + rnd(n, 20) * 0.08) + rnd(n, 21)) % 1;
        b.fillStyle = `rgb(220 220 220 / ${0.8 * (1 - life)})`;
        b.fillRect(cx + (rnd(n, 22) - 0.5) * spread + Math.sin(t + n) * cw * 2, cy - life * rise, cw, ch);
      }
    };

    let invert = 0, lines = [];

    if (shot === 0) {
      const form = smooth(0.2, 1, u);
      moon(w * 0.62, h * 0.42, m * 0.22 * form, t * 0.05);
      lines = ['> wake', '> mount /dust', '> scan sky ........ ok', `> resolve moon ${Math.floor(form * 100)}%`];
    }
    if (shot === 1) {
      stars(0.5);
      moon(w * 0.5, h * 0.5, m * lerp(0.36, 0.42, u), t * 0.08);
    }
    if (shot === 2) {
      stars(0.6);
      moon(w * 0.82, h * 0.18, m * 0.08);
      dunes(h * 0.62, t * 0.15);
      const x = w * lerp(0.15, 0.7, u), y = h * 0.74 + Math.sin(u * 30) * 2;
      for (let n = 0; n < 30; n++) {
        const d = rnd(n, 30) * m * 0.4;
        b.fillStyle = `rgb(200 200 200 / ${0.5 * (1 - d / (m * 0.4))})`;
        b.fillRect(x - m * 0.2 - d, y - rnd(n, 31) * m * 0.08 - d * 0.1, cw * 1.5, ch);
      }
      suv(b, x, y, m * 0.05, '#fff', { glass: '#555', lights: 1, spin: t * 6, lamp: '#ffd27a' });
    }
    if (shot === 3) {
      stars(0.7);
      moon(w * 0.25, h * 0.2, m * 0.07);
      dunes(h * 0.7, 0);
      suv(b, w * 0.4, h * 0.84, m * 0.055, '#ddd', { glass: '#666', open: 1, dir: -1 });
      walker(b, w * 0.7, h * 0.84, m * 0.07, '#fff');
      motes(w * 0.55, h * 0.78, m * 0.5, h * 0.5);
    }
    if (shot === 4) {
      // through the viewfinder
      stars(0.5);
      moon(w * 0.5, h * 0.45, m * 0.26, t * 0.03);
      b.strokeStyle = '#fff';
      b.lineWidth = ch * 0.9;
      const fw = w * 0.34, fh = h * 0.34, c = m * 0.06;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        b.beginPath();
        b.moveTo(w / 2 + sx * fw, h * 0.45 + sy * (fh - c));
        b.lineTo(w / 2 + sx * fw, h * 0.45 + sy * fh);
        b.lineTo(w / 2 + sx * (fw - c), h * 0.45 + sy * fh);
        b.stroke();
      }
      const click = (bar / 8) % 1;
      invert = Math.exp(-click * 12) > 0.5 ? 1 : 0;
      lines = ['ISO 3200   1/30   f2.0', invert ? '[ CAPTURED ]' : '[ hold still ]'];
    }
    if (shot === 5) {
      // the photo, printed small in a frame, coming apart into dust from the right
      const go = smooth(0.15, 1, u);
      dunes(h * 0.8, 0);
      shooter(b, w * 0.18, h * 0.86, m * 0.035, '#ddd', { dir: 1 });
      b.fillStyle = '#ccc';
      b.fillRect(w * 0.38, h * 0.18, w * 0.34, h * 0.48);
      b.fillStyle = '#000';
      b.fillRect(w * 0.39, h * 0.2, w * 0.32, h * 0.38);
      moon(w * 0.55, h * 0.39, m * 0.12);
      b.setTransform(1, 0, 0, 1, 0, 0);
      const edge = cols * (0.74 - 0.38 * go);
      for (let y = 0; y < rows; y++) for (let x = Math.floor(edge); x < cols; x++) {
        if (rnd(x * 97 + y, 1) > 0.15) { b.fillStyle = '#000'; b.fillRect(x, y, 1, 1); }
      }
      for (let n = 0; n < 160 * go; n++) {
        const life = (t * 0.08 + rnd(n, 40)) % 1;
        b.fillStyle = `rgb(220 220 220 / ${1 - life})`;
        b.fillRect(edge + rnd(n, 41) * 4 + life * cols * 0.4, rows * (0.2 + rnd(n, 42) * 0.5) - life * rows * 0.2, 1, 1);
      }
      lines = ['> print ok', '> release'];
    }

    // print the buffer as characters
    const img = b.getImageData(0, 0, cols, rows).data;
    ctx.fillStyle = invert ? '#dfe6e6' : '#050707';
    ctx.fillRect(0, 0, w, h);
    ctx.font = `${ch * 0.92}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textBaseline = 'top';
    const fg = invert ? '#050707' : '#dfe6e6', warm = invert ? '#3a2400' : '#f2c46b';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4, r = img[i], g = img[i + 1], bl = img[i + 2];
      const lum = (r * 0.3 + g * 0.59 + bl * 0.11) / 255;
      if (lum < 0.04) continue;
      ctx.fillStyle = r - bl > 40 ? warm : fg;
      ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length))], x * cw, y * ch);
    }
    // the prompt lines, bottom-left of the top band, and a blinking cursor
    ctx.fillStyle = fg;
    const top = Math.ceil(h * 0.12 / ch) + 1; // below the letterbox
    lines.forEach((l, n) => ctx.fillText(l, cw * 2, ch * (top + n)));
    if (Math.floor(t * 2) % 2) ctx.fillRect(cw * 2, ch * (top + lines.length), cw, ch * 0.9);
  },
};
