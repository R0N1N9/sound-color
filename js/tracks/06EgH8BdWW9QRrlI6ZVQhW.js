// El Amor Que Perdimos — heartbreak worn with dignity: the love that got lost,
// still danced to, a guitar tracing the outline of it.
// STYLE: an old bolero record sleeve: warm studio dark, sepia photographs in
// rounded frames, a printed border, stage light and smoke.
// STORY: the ronin drives at night beside an empty seat, remembers dancing
// with someone in a spotlight, watches them leave it, keeps dancing alone,
// and ends sitting by the SUV under a street lamp with the hat in hand.
//   0 the sleeve: a hat on a leather chair (title)   1 POV: driving at night, the passenger seat empty
//   2 the memory: two dancing in a spotlight           3 the partner turns away; one light goes out
//   4 POV: own feet still dancing on the tiles          5 by the SUV under a street lamp, hat in hand
import { rnd, walker, suv, dancer, TAU, smooth, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const SEPIA = '#c9a77c', DARK = '#120d0b', CREAM = '#e8d7b8', BURN = '#7a4a2e';

export default {
  kind: '2d',
  look: { fg: '#f1e2c6', accent: '#c9a77c', scrim: '#120d0b' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.55) contrast(1.1)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The radio fills the seat nobody sits in.' },
    { at: 0.32, until: 0.47, text: 'There was a time the whole room was the two of you.' },
    { at: 0.48, until: 0.63, text: 'You never saw the moment it turned. Only after.' },
    { at: 0.64, until: 0.81, text: 'The steps still know the way without them.' },
    { at: 0.84, until: 0.97, text: 'Some love you keep by not pretending it stayed.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, w, h);

    const spot = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,214,160,${a})`);
      g.addColorStop(1, 'rgba(255,214,160,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const smoke = (a) => {
      for (let n = 0; n < 7; n++) {
        const x = w * (0.1 + 0.8 * rnd(n, 2)) + Math.sin(t * 0.2 + n) * m * 0.05, y = h * (0.2 + 0.5 * rnd(n, 3)) - ((t * 8 + n * 50) % (h * 0.3));
        spot(x, y, m * (0.15 + 0.1 * rnd(n, 4)), a * 0.08);
      }
    };
    // a rounded sepia photograph, like the picture on a sleeve
    const photo = (draw) => {
      const pw = w * 0.62, ph = h * 0.68, px0 = (w - pw) / 2, py0 = h * 0.14;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px0, py0, pw, ph, m * 0.03);
      ctx.clip();
      ctx.fillStyle = '#2a1d16';
      ctx.fillRect(px0, py0, pw, ph);
      draw(px0, py0, pw, ph);
      const v = ctx.createRadialGradient(w / 2, py0 + ph / 2, ph * 0.2, w / 2, py0 + ph / 2, ph * 0.85);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(20,10,5,0.75)');
      ctx.fillStyle = v;
      ctx.fillRect(px0, py0, pw, ph);
      ctx.restore();
      ctx.strokeStyle = SEPIA;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px0 - 6, py0 - 6, pw + 12, ph + 12, m * 0.035);
      ctx.stroke();
    };

    if (shot === 0) {
      photo((x0, y0, pw, ph) => {
        spot(x0 + pw * 0.5, y0 + ph * 0.3, ph * 0.8, 0.5);
        // the leather chair, buttoned, and a hat left on it
        ctx.fillStyle = BURN;
        ctx.beginPath();
        ctx.roundRect(x0 + pw * 0.33, y0 + ph * 0.35, pw * 0.34, ph * 0.42, m * 0.03);
        ctx.fill();
        ctx.fillStyle = '#5a321e';
        ctx.fillRect(x0 + pw * 0.3, y0 + ph * 0.6, pw * 0.4, ph * 0.18);
        ctx.fillRect(x0 + pw * 0.28, y0 + ph * 0.5, pw * 0.06, ph * 0.28);
        ctx.fillRect(x0 + pw * 0.66, y0 + ph * 0.5, pw * 0.06, ph * 0.28);
        ctx.fillStyle = '#3a2216';
        for (let n = 0; n < 6; n++) { ctx.beginPath(); ctx.arc(x0 + pw * (0.38 + (n % 3) * 0.12), y0 + ph * (0.42 + Math.floor(n / 3) * 0.1), m * 0.006, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#16100c';
        ctx.beginPath();
        ctx.ellipse(x0 + pw * 0.5, y0 + ph * 0.6, pw * 0.1, ph * 0.025, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x0 + pw * 0.5, y0 + ph * 0.57, pw * 0.05, ph * 0.04, 0, Math.PI, TAU);
        ctx.fill();
      });
      smoke(1);
    }

    if (shot === 1) {
      // the driver's seat: the night road through the windscreen, hands on the wheel,
      // the passenger seat empty except for the hat
      const hor = h * 0.42;
      ctx.fillStyle = '#1b1411';
      ctx.fillRect(0, 0, w, hor);
      ctx.fillStyle = '#0d0907';
      ctx.fillRect(0, hor, w, h);
      for (let n = 0; n < 8; n++) {
        const z = ((n / 8 + t * 0.6) % 1), y = hor + (h * 0.3) * z * z;
        ctx.fillStyle = `rgba(232,215,184,${0.2 + 0.6 * z})`;
        ctx.fillRect(w * 0.5 - z * m * 0.01, y, z * m * 0.02, z * m * 0.05);
      }
      for (let n = 0; n < 5; n++) {
        const z = ((n / 5 + t * 0.25) % 1);
        spot(w * 0.5 + (n % 2 ? 1 : -1) * z * w * 0.6, hor - z * h * 0.25, m * 0.05 * (0.4 + z), 0.6);
      }
      // dash and the frame of the windscreen
      ctx.fillStyle = '#060403';
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.7); ctx.fill();
      ctx.fillRect(0, 0, w, h * 0.06);
      // the radio glow
      spot(w * 0.55, h * 0.78, m * 0.08, 0.5 + 0.3 * beat);
      ctx.fillStyle = '#e8a860';
      ctx.fillRect(w * 0.52, h * 0.77, w * 0.06, h * 0.012);
      // the wheel and two hands
      const sway = Math.sin(t * 0.5) * 0.06;
      ctx.save();
      ctx.translate(w * 0.32, h * 0.95);
      ctx.rotate(sway);
      ctx.strokeStyle = '#1c1410';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.3, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = '#6b4a36';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * m * 0.26, -m * 0.14, m * 0.035, m * 0.05, d * 0.5, 0, TAU); ctx.fill(); }
      ctx.restore();
      // the empty passenger seat, the hat on it
      ctx.fillStyle = '#2b1c14';
      ctx.beginPath();
      ctx.roundRect(w * 0.7, h * 0.66, w * 0.22, h * 0.4, m * 0.04);
      ctx.fill();
      ctx.fillStyle = '#0a0705';
      ctx.beginPath();
      ctx.ellipse(w * 0.81, h * 0.8, w * 0.06, h * 0.018, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.81, h * 0.785, w * 0.03, h * 0.03, 0, Math.PI, TAU);
      ctx.fill();
    }

    if (shot === 2 || shot === 3) {
      photo((x0, y0, pw, ph) => {
        const leave = shot === 3 ? smooth(0.05, 0.9, u) : 0;
        const fx = x0 + pw * 0.45, fy = y0 + ph * 0.88;
        spot(x0 + pw * (0.5 + leave * 0.25), y0 + ph * 0.25, ph * 0.7, 0.55 * (1 - leave * 0.7));
        spot(x0 + pw * (0.5 - leave * 0.15), y0 + ph * 0.25, ph * 0.6, 0.45);
        // the tiles of the floor
        ctx.strokeStyle = 'rgba(201,167,124,0.25)';
        ctx.lineWidth = 1;
        for (let n = -6; n <= 6; n++) {
          ctx.beginPath();
          ctx.moveTo(x0 + pw / 2 + n * pw * 0.04, y0 + ph * 0.72);
          ctx.lineTo(x0 + pw / 2 + n * pw * 0.12, y0 + ph);
          ctx.stroke();
        }
        // bachata: close, side to side, hip on the fourth
        const sway = Math.sin(bar * Math.PI / 2) * pw * 0.02;
        if (shot === 2) {
          dancer(ctx, fx + sway, fy, ph * 0.06, '#0d0806', bar / 2);
          ctx.save();
          ctx.translate(fx + pw * 0.1 + sway, 0);
          ctx.scale(-1, 1);
          dancer(ctx, 0, fy, ph * 0.058, '#3a2016', bar / 2);
          ctx.restore();
        } else {
          // they turn away and walk out of the light; the ronin stays
          walker(ctx, fx, fy, ph * 0.06, '#0d0806');
          ctx.save();
          ctx.globalAlpha = 1 - leave * 0.85;
          ctx.translate(fx + pw * (0.1 + leave * 0.35), 0);
          walker(ctx, 0, fy, ph * 0.058, '#3a2016');
          ctx.restore();
        }
      });
      smoke(0.7);
    }

    if (shot === 4) {
      // the ronin's own eyes, looking down: two feet on the tiles, still keeping the steps
      ctx.fillStyle = '#2a1c14';
      ctx.fillRect(0, 0, w, h);
      const tile = m * 0.16, ox = (Math.sin(bar * Math.PI / 2) * m * 0.03);
      for (let gx = -1; gx < w / tile + 1; gx++) for (let gy = -1; gy < h / tile + 1; gy++) {
        ctx.fillStyle = (gx + gy) % 2 ? '#3a281d' : '#211611';
        ctx.fillRect(gx * tile + ox, gy * tile, tile, tile);
      }
      spot(w * 0.5, h * 0.45, m * 0.6, 0.35);
      // the hem of the cloak at the top of the frame
      ctx.fillStyle = '#0a0605';
      ctx.beginPath();
      ctx.moveTo(w * 0.15, 0);
      for (let n = 0; n <= 10; n++) ctx.lineTo(w * (0.15 + n * 0.07), h * (0.14 + 0.02 * Math.sin(n * 2 + t * 3)));
      ctx.lineTo(w * 0.85, 0);
      ctx.fill();
      // the feet: step, tap, step, on the fourth a lift
      const beatIn = Math.floor(bar) % 4;
      for (const d of [-1, 1]) {
        const lift = (d < 0 ? beatIn === 3 : beatIn === 1) ? 1 : 0;
        const x = w * 0.5 + d * m * 0.09 + Math.sin(bar * Math.PI / 2) * m * 0.06, y = h * 0.62 - lift * m * 0.03;
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(x, h * 0.66, m * 0.05, m * 0.02, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#100a07';
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.045, m * 0.1, d * 0.12, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#5a3a26';
        ctx.fillRect(x - m * 0.03, y - m * 0.18, m * 0.06, m * 0.1);
      }
      // a second pair of shoes walking out of frame, top right
      const go = smooth(0, 0.8, u);
      ctx.fillStyle = '#3a2016';
      for (let n = 0; n < 2; n++) {
        ctx.beginPath();
        ctx.ellipse(w * (0.72 + go * 0.4) + n * m * 0.06, h * (0.32 - go * 0.25) + (n % 2) * m * 0.04, m * 0.03, m * 0.06, 0.5, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 5) {
      // a street lamp, the SUV at the kerb, the ronin sitting on the bumper with the hat
      const lx = w * 0.62;
      spot(lx, h * 0.2, m * 0.7, 0.55);
      ctx.fillStyle = '#0a0705';
      ctx.fillRect(lx - m * 0.006, h * 0.18, m * 0.012, h * 0.62);
      ctx.fillRect(lx - m * 0.05, h * 0.17, m * 0.1, m * 0.02);
      ctx.fillStyle = '#1c130e';
      ctx.fillRect(0, h * 0.8, w, h * 0.2);
      suv(ctx, w * 0.42, h * 0.8, m * 0.05, '#0d0907', { glass: '#4a3626', dir: -1 });
      walker(ctx, w * 0.62 + m * 0.06, h * 0.8, m * 0.04, '#0d0907');
      // the hat held low in one hand
      ctx.fillStyle = '#0d0907';
      ctx.beginPath();
      ctx.ellipse(w * 0.62 + m * 0.11, h * 0.75, m * 0.035, m * 0.01, 0.3, 0, TAU);
      ctx.fill();
      smoke(0.5);
    }

    // the sleeve: a printed border and a catalogue number
    const b = m * 0.03;
    ctx.strokeStyle = SEPIA;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(b, b, w - b * 2, h - b * 2);
    ctx.strokeRect(b * 1.4, b * 1.4, w - b * 2.8, h - b * 2.8);
    ctx.fillStyle = CREAM;
    ctx.font = `${m * 0.016}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`LADO B  ·  ${String(shot + 1).padStart(2, '0')}`, w - b * 2, h * 0.12);
    ctx.textAlign = 'left';
    ctx.fillText('BOLERO  ·  BACHATA', b * 2, h * 0.12);
  },
};
