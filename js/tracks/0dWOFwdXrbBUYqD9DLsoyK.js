// BLEACH — BROCKHAMPTON. A tender, aching search: wanting to be loved and
// to feel like you matter, in a light so bright it washes everything out.
// STYLE: bleached, overexposed film. Highlights blow to white, colour fields
// (pale yellow, faded blue) bleed and halate, the frame breathes exposure.
// STORY: (first person at the wheel, third person elsewhere) the ronin keeps photographing the world and every picture comes back
// white. They drive into the glare, sit by the SUV at the water, and the one
// photograph that finally holds colour is of someone sitting beside them.
//   0 a white frame, shapes faint (title)   1 photographing a field: it bleaches
//   2 a wall of blank prints               3 the driver's seat, into the sun (first person)
//   4 by the SUV at the water, the colour cracks   5 the photograph that holds
import { rnd, clamp, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const YEL = '#f8f59d', BLU = '#778baf', SAGE = '#ced9b8', SHADE = '#3b4256';

export default {
  kind: '2d',
  look: { fg: '#2d3346', accent: '#4f6694', scrim: '#fffbe6' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(0.8) brightness(1.04)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You keep pointing the camera at what you love.' },
    { at: 0.32, until: 0.47, text: 'It all comes back too bright to read.' },
    { at: 0.48, until: 0.63, text: 'So you drive toward the light, to see what it wants.' },
    { at: 0.64, until: 0.81, text: 'Wanting to matter to someone. That is the whole ache.' },
    { at: 0.84, until: 0.97, text: 'One picture holds. You are not alone in it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    // the bleach: white washes over everything, strongest where it is already bright
    const expose = (a, cx = w * 0.5, cy = h * 0.4) => {
      ctx.fillStyle = `rgba(255,253,240,${clamp(a)})`;
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
      g.addColorStop(0, `rgba(255,255,250,${clamp(a * 1.2)})`);
      g.addColorStop(1, 'rgba(255,255,250,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const field = (hor, top = YEL, low = SAGE) => {
      const g = ctx.createLinearGradient(0, 0, 0, hor);
      g.addColorStop(0, BLU);
      g.addColorStop(1, '#e8eef6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, hor);
      const g2 = ctx.createLinearGradient(0, hor, 0, h);
      g2.addColorStop(0, top);
      g2.addColorStop(1, low);
      ctx.fillStyle = g2;
      ctx.fillRect(0, hor, w, h - hor);
    };
    const breathe = 0.08 * Math.sin(t * 0.7) + 0.05 * beat;

    if (shot === 0) {
      field(h * 0.6);
      walker(ctx, w * 0.62, h * 0.66, m * 0.03, SHADE);
      expose(0.82 + breathe);
    }

    if (shot === 1) {
      // raise the camera at the field; every click floods the frame
      field(h * 0.55);
      for (let i = 0; i < 30; i++) {
        ctx.strokeStyle = mix(YEL, '#8a8a4a', 0.5, 0.6);
        ctx.lineWidth = 2;
        const x = rnd(i, 2) * w, y = h * (0.6 + rnd(i, 3) * 0.35);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(t + i) * m * 0.01, y - m * 0.05);
        ctx.stroke();
      }
      const click = (bar / 4) % 1, flash = Math.exp(-click * 8);
      shooter(ctx, w * 0.3, h * 0.92, m * 0.09, SHADE, { dir: 1, flash: flash * 0.6 });
      expose(0.3 + flash * 0.7 + breathe);
    }

    if (shot === 2) {
      // a wall of prints, pinned in rows: every one is blank, a few ghosts at the corners
      ctx.fillStyle = '#e9e6d8';
      ctx.fillRect(0, 0, w, h);
      const pw = w * 0.13, ph = pw * 0.75;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
        const n = r * 6 + c, x = w * 0.08 + c * pw * 1.15 + (rnd(n, 4) - 0.5) * m * 0.01;
        const y = h * 0.12 + r * ph * 1.3 + (rnd(n, 5) - 0.5) * m * 0.01;
        ctx.save();
        ctx.translate(x + pw / 2, y + ph / 2);
        ctx.rotate((rnd(n, 6) - 0.5) * 0.08);
        ctx.fillStyle = 'rgba(40,40,60,0.15)';
        ctx.fillRect(-pw / 2 + 3, -ph / 2 + 4, pw, ph);
        ctx.fillStyle = '#fffef6';
        ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        // the ghost of what was there
        ctx.fillStyle = mix(n % 2 ? YEL : BLU, '#ffffff', 0.75);
        ctx.fillRect(-pw * 0.42, ph * 0.05, pw * 0.84, ph * 0.33);
        ctx.fillStyle = '#c33';
        ctx.beginPath();
        ctx.arc(0, -ph / 2 + 4, 3, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      walker(ctx, w * lerp(0.15, 0.85, u), h * 0.98, m * 0.09, SHADE);
      expose(0.15 + breathe);
    }

    if (shot === 3) {
      // the driver's seat: wheel, hands, dash, and the road burning white through the windscreen
      const hor = h * 0.42;
      field(hor, '#d9d6a6', '#9aa58c');
      ctx.fillStyle = '#8b8f86';
      ctx.beginPath();
      ctx.moveTo(w * 0.48, hor);
      ctx.lineTo(w * 0.52, hor);
      ctx.lineTo(w * 0.9, h * 0.7);
      ctx.lineTo(w * 0.1, h * 0.7);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const z = (i / 8 + t * 0.6) % 1, y = lerp(hor, h * 0.7, z * z);
        ctx.fillStyle = '#f4f1dd';
        ctx.fillRect(w * 0.5 - m * 0.003 * (1 + z * 5), y, m * 0.006 * (1 + z * 5), m * 0.015 * (1 + z * 3));
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(w * 0.5, hor - m * 0.04, m * (0.07 + 0.02 * beat), 0, TAU);
      ctx.fill();
      expose(0.3 + 0.3 * u + breathe, w * 0.5, hor);
      // the cabin stays dark against it: roof, pillars, dash, mirror, wheel, hands
      ctx.fillStyle = SHADE;
      ctx.fillRect(0, 0, w, h * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.7); ctx.fill();
      ctx.fillRect(0, h * 0.66, w, h * 0.34);
      ctx.fillRect(w * 0.47, h * 0.08, w * 0.06, h * 0.05);
      ctx.fillStyle = '#c9d0de';
      ctx.fillRect(w * 0.475, h * 0.085, w * 0.05, h * 0.035);
      const steer = Math.sin(t * 0.6) * 0.06;
      ctx.save();
      ctx.translate(w * 0.36, h * 0.92);
      ctx.rotate(steer);
      ctx.strokeStyle = '#22273a';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.22, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = '#c9a07c';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(d * m * 0.19, -m * 0.12, m * 0.03, m * 0.04, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      // a print tucked in the dash, white like the rest
      ctx.fillStyle = '#fffef6';
      ctx.save();
      ctx.translate(w * 0.72, h * 0.72);
      ctx.rotate(-0.1);
      ctx.fillRect(0, 0, m * 0.09, m * 0.07);
      ctx.restore();
    }

    if (shot === 4) {
      // by the SUV at the water; the colour fields crack and slide like old emulsion
      const hor = h * 0.5;
      field(hor, '#a9b9d6', BLU);
      ctx.fillStyle = '#d8d0a0';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      for (let i = 0; i < 7; i++) {
        const y = lerp(hor, h * 0.78, i / 7);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.moveTo(w * (0.1 + 0.1 * Math.sin(t * 0.5 + i)), y);
        ctx.lineTo(w * (0.5 + 0.1 * Math.sin(t * 0.5 + i)), y);
        ctx.stroke();
      }
      suv(ctx, w * 0.3, h * 0.82, m * 0.06, SHADE, { glass: '#c9d0de', open: 1 });
      walker(ctx, w * 0.52, h * 0.84, m * 0.06, SHADE);
      // cracks: the frame splits into bands that drift sideways with the beat
      const C = ctx.canvas, sx = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 6; i++) {
        const y = rnd(i, Math.floor(bar)) * h, bh = h * (0.03 + 0.06 * rnd(i, 9)), dx = (rnd(i, Math.floor(bar) + 3) - 0.5) * m * 0.08 * u;
        ctx.drawImage(C, 0, y * sx, C.width, bh * sx, dx * sx, y * sx, C.width, bh * sx);
      }
      ctx.restore();
      expose(0.32 + breathe, w * 0.6, hor);
    }

    if (shot === 5) {
      // the one print that holds: two figures by the SUV, the colour coming in as it develops
      ctx.fillStyle = '#efece0';
      ctx.fillRect(0, 0, w, h);
      const dev = smooth(0, 0.85, u);
      const fx = w * 0.22, fy = h * 0.12, fw = w * 0.56, fh = fw * 0.66;
      ctx.fillStyle = 'rgba(30,30,50,0.2)';
      ctx.fillRect(fx + 6, fy + 8, fw, fh);
      ctx.fillStyle = '#fffef8';
      ctx.fillRect(fx - m * 0.02, fy - m * 0.02, fw + m * 0.04, fh + m * 0.08);
      ctx.save();
      ctx.beginPath();
      ctx.rect(fx, fy, fw, fh);
      ctx.clip();
      ctx.translate(fx, fy);
      const g = ctx.createLinearGradient(0, 0, 0, fh);
      g.addColorStop(0, BLU);
      g.addColorStop(0.6, '#f0d9a0');
      g.addColorStop(0.61, YEL);
      g.addColorStop(1, '#c9b46a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, fw, fh);
      suv(ctx, fw * 0.3, fh * 0.86, fw * 0.035, SHADE, { glass: '#9fb0cc', open: 1 });
      walker(ctx, fw * 0.6, fh * 0.88, fw * 0.045, SHADE);
      walker(ctx, fw * 0.7, fh * 0.88, fw * 0.042, '#5b3a3a');
      ctx.fillStyle = `rgba(255,253,244,${1 - dev})`;
      ctx.fillRect(0, 0, fw, fh);
      ctx.restore();
      expose(0.06 + 0.04 * Math.sin(t));
    }
  },
};
