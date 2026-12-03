// Inside Out — calm introspection; not chasing what was or what's next, holding what is here.
// STYLE: glitch datamosh. Soft violet haze, then the picture breaks into blocks that drag and
// smear as if the frame forgot where its pixels belonged.
// STORY: camped for the night, the ronin watches a small light drift over the field from the
// open tailgate, tries to photograph it, the picture breaks apart, and the light comes to rest
// in an open hand. They let it go.
//   0 haze and a light (title)   1 sitting in the open tailgate   2 first person: out of the tailgate
//   3 first person: the viewfinder, the picture breaks   4 the light in an open hand   5 letting go
import { rnd, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const DEEP = '#1a1440', VIO = '#4c3a7e', HAZE = '#7b8bae', PALE = '#c4d4de';

export default {
  kind: '2d',
  look: { fg: '#eef2f8', accent: '#c4d4de', scrim: '#120e2c' },
  style: { fps: 15, overlay: 'grain', grade: 'saturate(1.1)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Night. Nowhere to be. The engine ticks as it cools.' },
    { at: 0.32, until: 0.47, text: 'A small light, taking its time across the field.' },
    { at: 0.48, until: 0.63, text: 'You try to keep it. The picture comes apart.' },
    { at: 0.64, until: 0.81, text: 'It was never for keeping. It was for holding a while.' },
    { at: 0.84, until: 0.97, text: 'Open your hand. Watch it go. Stay.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px, py }) {
    const m = Math.min(w, h), k = Math.floor(t * 15);
    const { i: shot, u } = cut(p, MARKS);

    const haze = (top = DEEP, low = VIO) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(0.7, low);
      g.addColorStop(1, '#2a2050');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 60; n++) {
        ctx.fillStyle = `rgb(196 212 222 / ${0.2 + 0.5 * rnd(n, 2)})`;
        ctx.fillRect(rnd(n, 3) * w, rnd(n, 4) * h * 0.55, 1.5, 1.5);
      }
    };
    const field = (y) => {
      ctx.fillStyle = '#140f30';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += w / 30) ctx.lineTo(x, y + Math.sin(x * 0.01) * m * 0.02);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = 'rgb(123 139 174 / 0.35)';
      ctx.lineWidth = 1;
      for (let n = 0; n < 70; n++) {
        const x = rnd(n, 5) * w, gy = y + m * 0.02 + rnd(n, 6) * (h - y);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + Math.sin(t + n) * m * 0.006, gy - m * (0.01 + rnd(n, 7) * 0.025));
        ctx.stroke();
      }
    };
    const light = (x, y, r) => {
      const breathe = 1 + 0.12 * Math.sin(t * 1.4) + 0.08 * beat;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6 * breathe);
      g.addColorStop(0, 'rgb(255 255 255 / 0.95)');
      g.addColorStop(0.15, 'rgb(220 230 245 / 0.6)');
      g.addColorStop(1, 'rgb(196 212 222 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 7, y - r * 7, r * 14, r * 14);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, r * breathe, 0, TAU);
      ctx.fill();
    };
    // the datamosh: blocks of the frame copied from where they used to be, dragged along a motion
    const mosh = (amount, seed) => {
      if (amount <= 0) return;
      const C = ctx.canvas, sx = C.width / w, B = Math.round(m * 0.06);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let by = 0; by < h; by += B) for (let bx = 0; bx < w; bx += B) {
        const r = rnd(bx * 7 + by, seed + Math.floor(k / 3));
        if (r > amount * 0.6) continue;
        const dx = Math.sin(by * 0.02 + t) * B * 2 * amount, dy = (rnd(bx, by + seed) - 0.5) * B * amount;
        ctx.globalAlpha = 0.85;
        ctx.drawImage(C, (bx + dx) * sx, (by + dy) * sx, B * sx, B * sx, bx * sx, by * sx, B * sx * (1 + amount), B * sx);
      }
      // a few horizontal tears, colour-shifted
      ctx.globalCompositeOperation = 'lighter';
      for (let n = 0; n < 6 * amount; n++) {
        const y = rnd(n, k + seed) * h, hh = m * 0.01 * (1 + rnd(n, k + 1) * 4);
        ctx.globalAlpha = 0.25;
        ctx.drawImage(C, 0, y * sx, C.width, hh * sx, (rnd(n, k + 2) - 0.5) * m * 0.1 * sx, y * sx, C.width, hh * sx);
      }
      ctx.restore();
    };
    const hand = (x, y, s, curl, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 1.1, s * 0.8, 0, 0, TAU);
      ctx.fill();
      for (let f = 0; f < 4; f++) {
        const fx = x + (f - 1.5) * s * 0.5, len = s * (1.1 - Math.abs(f - 1.5) * 0.15);
        ctx.save();
        ctx.translate(fx, y - s * 0.5);
        ctx.rotate((f - 1.5) * 0.12 + curl * 0.2 * (f - 1.5));
        ctx.beginPath();
        ctx.ellipse(0, -len * 0.5 * (1 - curl * 0.55), s * 0.2, len * 0.55 * (1 - curl * 0.5), 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath(); // thumb
      ctx.ellipse(x - s * 1.05, y - s * 0.1, s * 0.22, s * 0.6, -0.9 + curl * 0.5, 0, TAU);
      ctx.fill();
    };

    const drift = (y0) => ({ x: w * (0.35 + 0.3 * Math.sin(t * 0.15)), y: y0 + Math.sin(t * 0.4) * m * 0.03 });

    if (shot === 0) {
      haze();
      field(h * 0.72);
      const d = drift(h * 0.45);
      light(d.x, d.y, m * 0.012);
    }

    if (shot === 1) {
      // the SUV side on, tailgate up; the ronin sits on the bumper, the light far off
      haze();
      field(h * 0.7);
      const d = drift(h * 0.5);
      light(w * 0.85 + (d.x - w * 0.5) * 0.2, d.y, m * 0.006);
      suv(ctx, w * 0.42, h * 0.74, m * 0.05, '#0c0920', { glass: '#2a2a5a', dir: -1, open: 1 });
      ctx.fillStyle = 'rgb(255 214 150 / 0.25)';
      ctx.fillRect(w * 0.42 + m * 0.2, h * 0.74 - m * 0.17, m * 0.03, m * 0.12);
      ctx.save();
      ctx.translate(w * 0.64, h * 0.735);
      ctx.scale(1, 0.75);
      walker(ctx, 0, 0, m * 0.045, '#0c0920');
      ctx.restore();
    }

    if (shot === 2) {
      // first person, from inside the back of the SUV: the tailgate frames the field
      haze('#241a52', VIO);
      field(h * 0.66);
      const d = drift(h * 0.48);
      light(d.x + px * m * 0.02, d.y + py * m * 0.02, m * 0.01);
      ctx.fillStyle = '#07051a';
      ctx.fillRect(0, 0, w, h * 0.12);
      ctx.fillRect(0, h * 0.84, w, h);
      ctx.fillRect(0, 0, w * 0.1, h);
      ctx.fillRect(w * 0.9, 0, w, h);
      // the lifted tailgate edge above, the bumper below, your knees at the bottom corner
      ctx.fillStyle = '#100c2a';
      ctx.fillRect(w * 0.1, h * 0.12, w * 0.8, m * 0.02);
      ctx.beginPath();
      ctx.ellipse(w * 0.3, h * 0.98, m * 0.2, m * 0.1, 0.1, 0, TAU);
      ctx.ellipse(w * 0.62, h * 1.0, m * 0.2, m * 0.1, -0.1, 0, TAU);
      ctx.fill();
    }

    if (shot === 3) {
      // first person through the viewfinder: the light framed, then the shutter, then the frame breaks
      haze();
      field(h * 0.7);
      const d = drift(h * 0.46);
      light(d.x, d.y, m * 0.015);
      ctx.strokeStyle = PALE;
      ctx.lineWidth = Math.max(1.5, m * 0.003);
      const fx = w * 0.18, fy = h * 0.16, fw = w * 0.64, fh = h * 0.6, c = m * 0.05;
      for (const [x, y, sx, sy] of [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx + fw, fy + fh, -1, -1], [fx, fy + fh, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * c, y);
        ctx.stroke();
      }
      ctx.fillStyle = PALE;
      ctx.font = `${m * 0.022}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`REC  ${String(Math.floor(u * 99)).padStart(2, '0')}`, fx, fy - m * 0.02);
      const click = smooth(0.18, 0.24, u);
      if (u > 0.18 && u < 0.24) {
        ctx.fillStyle = `rgb(255 255 255 / ${1 - click})`;
        ctx.fillRect(0, 0, w, h);
      }
      mosh(smooth(0.24, 0.6, u), 300);
    }

    if (shot === 4) {
      // close: an open hand, the light resting in it; the last of the glitch clearing
      haze('#1f1748', '#3d2f70');
      const curl = 0.1 + 0.12 * Math.sin(t * 0.6);
      hand(w * 0.5, h * 0.78, m * 0.2, curl, '#0e0a24');
      ctx.fillStyle = '#0e0a24';
      ctx.fillRect(w * 0.5 - m * 0.14, h * 0.78, m * 0.28, h); // the wrist, down out of frame
      light(w * 0.5, h * 0.66 - curl * m * 0.03, m * 0.022);
      mosh(0.5 * (1 - smooth(0, 0.8, u)), 400);
    }

    if (shot === 5) {
      // wide again: the light rising off, the ronin beside the SUV, everything clear
      haze();
      field(h * 0.74);
      const rise = smooth(0, 1, u);
      light(w * 0.5, lerp(h * 0.6, h * 0.15, rise), m * lerp(0.012, 0.006, rise));
      suv(ctx, w * 0.3, h * 0.77, m * 0.035, '#0c0920', { glass: '#2a2a5a', dir: -1, open: 1 });
      walker(ctx, w * 0.5, h * 0.775, m * 0.035, '#0c0920');
      ctx.strokeStyle = '#0c0920'; // one arm up, the hand just opened
      ctx.lineWidth = m * 0.006;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + m * 0.01, h * 0.775 - m * 0.075);
      ctx.lineTo(w * 0.5 + m * 0.03, h * 0.775 - m * 0.13);
      ctx.stroke();
    }
  },
};
