// El Amor Que Perdimos — heartbreak worn with dignity: the love that got lost,
// still danced to, a guitar tracing the outline of it.
// STYLE: an old bolero record sleeve: warm studio dark, sepia photographs in
// rounded frames, a printed border, stage light and smoke.
// STORY: the ronin drives at night beside an empty seat. A song on the radio
// opens the door of an old dance hall: the memory, in sepia photographs, of
// dancing with someone, of the picture taken that night, of the step that
// slipped and the partner walking out of the light. Back in the present the
// ronin dances on alone in the empty hall, harder, until the ghost of the
// partner flickers back and goes. Outside under a street lamp, hat in hand,
// the photograph; then the road again, the hat on the passenger seat.
//   0 the sleeve: a hat on a leather chair (title)   1 night drive, the empty seat
//   2 a neon sign: the old dance hall                  3 the memory: two in a spotlight
//   4 the photograph from that night                   5 the step that slipped
//   6 they walk out; one light goes out                7 the empty hall: dancing on alone
//   8 dancing it out, the ghost returns (climax)       9 the street lamp, hat in hand
//  10 the road again, the radio keeping it
import { rnd, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.7, 0.84, 0.92];
const CADENCE = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const SEPIA = '#c9a77c', DARK = '#120d0b', CREAM = '#e8d7b8', BURN = '#7a4a2e', INK = '#0d0806', THEM = '#3a2016';

export default {
  kind: '2d',
  look: { fg: '#f1e2c6', accent: '#c9a77c', scrim: '#120d0b' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.55) contrast(1.1)', type: 'hand', kick: 0.7 },
  acts: [
    { at: 0.055, until: 0.135, text: 'The radio fills the seat nobody sits in.' },
    { at: 0.145, until: 0.225, text: 'One song, and the old door opens.' },
    { at: 0.235, until: 0.315, text: 'There was a time the whole room was the two of you.' },
    { at: 0.325, until: 0.405, text: 'You took the picture so it would stay.' },
    { at: 0.415, until: 0.495, text: 'You never saw the moment it turned.' },
    { at: 0.505, until: 0.585, text: 'Only after. Only the door.' },
    { at: 0.595, until: 0.695, text: 'The steps still know the way without them.' },
    { at: 0.705, until: 0.835, text: 'Dance it all the way out of you.' },
    { at: 0.845, until: 0.915, text: 'Some love you keep by not pretending it stayed.' },
    { at: 0.925, until: 0.995, text: 'Drive. Let the radio hold the rest.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = f.energy ?? 0.8;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const run = every(f, CADENCE[ch]);
    const k = (run.i + ch) % 4;
    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, w, h);

    const spot = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,214,160,${clamp(a)})`);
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
    // a camera move: zoom toward (fx, fy), drifting, with a nod on the beat
    const view = (z, fx, fy) => {
      ctx.translate(w / 2, h / 2 + beat * E * m * 0.005);
      const zz = z * (1 + 0.03 * Math.sin(t * 0.4) + 0.05 * run.u);
      ctx.scale(zz, zz);
      ctx.translate(-fx - Math.sin(t * 0.45) * m * 0.04, -fy - Math.cos(t * 0.3) * m * 0.015);
    };
    // a rounded sepia photograph, like the picture on a sleeve, with its own camera inside
    const photo = (draw, tilt = 0) => {
      const pw = w * 0.66, ph = h * 0.7, px0 = (w - pw) / 2, py0 = h * 0.14;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(tilt);
      ctx.translate(-w / 2, -h / 2);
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
      ctx.restore();
    };
    // the dance hall: tiles in perspective, a back wall with a curtain, swinging lights
    const hall = (x0, y0, pw, ph, { lights = 2, swing = 0, gone = 0 } = {}) => {
      ctx.fillStyle = '#24170f';
      ctx.fillRect(x0, y0, pw, ph * 0.72);
      ctx.fillStyle = '#3a1f14';
      for (let n = 0; n < 14; n++) {
        const fx = x0 + (n / 14) * pw;
        ctx.fillRect(fx, y0, pw / 28, ph * 0.72);
      }
      ctx.fillStyle = '#1a110c';
      ctx.fillRect(x0, y0 + ph * 0.72, pw, ph * 0.28);
      ctx.strokeStyle = 'rgba(201,167,124,0.25)';
      ctx.lineWidth = 1;
      for (let n = -8; n <= 8; n++) {
        ctx.beginPath();
        ctx.moveTo(x0 + pw / 2 + n * pw * 0.04, y0 + ph * 0.72);
        ctx.lineTo(x0 + pw / 2 + n * pw * 0.14, y0 + ph);
        ctx.stroke();
      }
      for (let n = 0; n < 4; n++) {
        const y = y0 + ph * (0.72 + 0.28 * ((n + 1) / 4) ** 1.6);
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(x0 + pw, y);
        ctx.stroke();
      }
      for (let n = 0; n < lights; n++) {
        const off = n === 0 ? -0.08 : 0.12;
        const sx = x0 + pw * (0.5 + off + Math.sin(swing + n * 1.3) * 0.12);
        spot(sx, y0 + ph * 0.25, ph * 0.75, (n === 1 ? 1 - gone : 1) * (0.42 + 0.12 * beat * E));
      }
    };
    const couple = (cx, fy, s, { apart = 0, fade = 1, slip = 0 } = {}) => {
      const sway = Math.sin(bar * Math.PI / 2) * s * 0.6;
      dancer(ctx, cx - s * (0.9 + apart * 3) + sway, fy, s, INK, bar / 2 + slip);
      ctx.save();
      ctx.globalAlpha *= fade;
      ctx.translate(cx + s * (0.9 + apart * 3) + sway, 0);
      ctx.scale(-1, 1);
      dancer(ctx, 0, fy, s * 0.96, THEM, bar / 2);
      ctx.restore();
    };
    // a spinning 78 on the turntable
    const record = (cx, cy, r, speed) => {
      ctx.fillStyle = '#0a0705';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.45, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,167,124,0.18)';
      for (let n = 1; n < 8; n++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * (0.3 + n * 0.09), r * 0.45 * (0.3 + n * 0.09), 0, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = BURN;
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.28, r * 0.126, 0, 0, TAU);
      ctx.fill();
      const a = t * speed;
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * r * 0.18, cy + Math.sin(a) * r * 0.08, r * 0.05, r * 0.02, a, 0, TAU);
      ctx.fill();
      // a glint that sweeps round with the beat
      spot(cx + Math.cos(a * 0.5) * r * 0.7, cy + Math.sin(a * 0.5) * r * 0.3, r * 0.3, 0.2 + 0.2 * beat);
      ctx.strokeStyle = SEPIA;
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      ctx.moveTo(cx + r * 1.15, cy - r * 0.5);
      ctx.lineTo(cx + r * 0.8, cy + r * 0.05);
      ctx.lineTo(cx + r * 0.55, cy + r * 0.1);
      ctx.stroke();
    };
    // looking down at the floor: own feet keeping the steps, maybe someone else's
    const feet = (others, othersGo = 0, hard = 0) => {
      ctx.fillStyle = '#2a1c14';
      ctx.fillRect(0, 0, w, h);
      const tile = m * 0.16, ox = Math.sin(bar * Math.PI / 2) * m * 0.03 + Math.sin(t * 0.5) * m * 0.04;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.sin(t * 0.3) * 0.08 + hard * Math.sin(bar * Math.PI / 4) * 0.1);
      ctx.translate(-w / 2, -h / 2);
      for (let gx = -6; gx < w / tile + 6; gx++) for (let gy = -6; gy < h / tile + 6; gy++) {
        ctx.fillStyle = (gx + gy) % 2 ? '#3a281d' : '#211611';
        ctx.fillRect(gx * tile + ox, gy * tile, tile, tile);
      }
      ctx.restore();
      spot(w * 0.5, h * 0.45, m * 0.6, 0.35 + 0.15 * beat);
      ctx.fillStyle = '#0a0605';
      ctx.beginPath();
      ctx.moveTo(w * 0.15, 0);
      for (let n = 0; n <= 10; n++) ctx.lineTo(w * (0.15 + n * 0.07), h * (0.14 + 0.02 * Math.sin(n * 2 + t * 3)));
      ctx.lineTo(w * 0.85, 0);
      ctx.fill();
      const beatIn = f.n % 4;
      for (const d of [-1, 1]) {
        const lift = (d < 0 ? beatIn === 3 : beatIn === 1) ? 1 - (bar % 1) : 0;
        const x = w * 0.5 + d * m * 0.09 + Math.sin(bar * Math.PI / 2) * m * (0.06 + hard * 0.05), y = h * 0.66 - lift * m * (0.03 + hard * 0.04);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(x, h * 0.7, m * 0.05, m * 0.02, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#100a07';
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.045, m * 0.1, d * 0.12, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#5a3a26';
        ctx.fillRect(x - m * 0.03, y - m * 0.18, m * 0.06, m * 0.1);
        if (others > 0) {
          const ox2 = w * 0.5 + d * m * 0.08 + Math.sin(bar * Math.PI / 2) * m * 0.06 + othersGo * w * 0.5;
          const oy = h * 0.3 + lift * m * 0.03 - othersGo * h * 0.3;
          ctx.globalAlpha = others;
          ctx.fillStyle = THEM;
          ctx.beginPath();
          ctx.ellipse(ox2, oy, m * 0.035, m * 0.075, d * 0.12 + othersGo * 0.6, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    };
    // the driver's seat at night
    const drivePOV = (hatOnSeat) => {
      const hor = h * 0.42;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.sin(t * 0.5) * 0.04);
      ctx.scale(1.08 + 0.04 * Math.sin(t * 0.3), 1.08 + 0.04 * Math.sin(t * 0.3));
      ctx.translate(-w / 2 + Math.sin(t * 0.37) * m * 0.05, -h / 2);
      ctx.fillStyle = '#1b1411';
      ctx.fillRect(-w, -h, w * 3, hor + h);
      // the town's glow on the horizon, drifting as the road bends
      spot(w * (0.5 + 0.25 * Math.sin(t * 0.21)), hor, m * 0.7, 0.35);
      ctx.fillStyle = '#0d0907';
      ctx.fillRect(-w, hor, w * 3, h * 2);
      for (let n = 0; n < 8; n++) {
        const z = ((n / 8 + bar / 8) % 1), y = hor + (h * 0.3) * z * z;
        ctx.fillStyle = `rgba(232,215,184,${0.2 + 0.6 * z})`;
        ctx.fillRect(w * 0.5 - z * m * 0.01, y, z * m * 0.02, z * m * 0.05);
      }
      // street lamps sweeping past, alternating sides
      for (let n = 0; n < 3; n++) {
        const z = (t * 0.55 + n / 3) % 1, side = n % 2 ? 1 : -1;
        spot(w * 0.5 + side * z * z * w * 0.7, hor - z * h * 0.3, m * 0.05 * (0.4 + z * 2), 0.6 * (1 - z * 0.3));
      }
      ctx.fillStyle = '#060403';
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.7); ctx.fill();
      ctx.fillRect(0, 0, w, h * 0.06);
      spot(w * 0.55, h * 0.78, m * 0.08, 0.5 + 0.3 * beat);
      ctx.fillStyle = '#e8a860';
      ctx.fillRect(w * 0.52, h * 0.77, w * 0.06, h * 0.012);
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
      // one hand taps the wheel on the beat
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * m * 0.26, -m * 0.14 - (d > 0 ? beat * m * 0.015 : 0), m * 0.035, m * 0.05, d * 0.5, 0, TAU); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = '#2b1c14';
      ctx.beginPath();
      ctx.roundRect(w * 0.7, h * 0.66, w * 0.22, h * 0.4, m * 0.04);
      ctx.fill();
      if (hatOnSeat) {
        ctx.fillStyle = '#0a0705';
        ctx.beginPath();
        ctx.ellipse(w * 0.81, h * 0.8, w * 0.06, h * 0.018, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w * 0.81, h * 0.785, w * 0.03, h * 0.03, 0, Math.PI, TAU);
        ctx.fill();
      }
      ctx.restore();
    };
    // drizzle, streaking down through the lamplight
    const drizzle = (a) => {
      ctx.strokeStyle = `rgba(232,215,184,${a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let n = 0; n < 70; n++) {
        const x = rnd(n, 11) * w * 1.1, y = ((t * 0.7 + rnd(n, 12)) % 1) * h * 1.2 - h * 0.1;
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * 0.01, y + m * 0.05);
      }
      ctx.stroke();
    };
    // a wet street at night, the SUV rolling past lamps
    const street = (zoom, fx, fy, moving) => {
      ctx.save();
      view(zoom, fx, fy);
      ctx.fillStyle = '#1a120d';
      ctx.fillRect(-w, -h, w * 3, h * 1.8);
      ctx.fillStyle = '#0f0a08';
      ctx.fillRect(-w, h * 0.8, w * 3, h);
      const roll = moving ? bar * m * 0.12 : 0;
      for (let n = 0; n < 8; n++) {
        const lx = ((n * w * 0.35 - roll) % (w * 2.8) + w * 2.8) % (w * 2.8) - w * 0.9;
        spot(lx, h * 0.25, m * 0.3, 0.45);
        ctx.fillStyle = '#0a0705';
        ctx.fillRect(lx - m * 0.005, h * 0.25, m * 0.01, h * 0.55);
        // its reflection in the wet road
        spot(lx, h * 0.9, m * 0.12, 0.2);
      }
      const bump = moving ? Math.abs(Math.sin(bar * Math.PI)) * m * 0.004 : 0;
      suv(ctx, w * 0.5, h * 0.8 - bump, m * 0.05, INK, { glass: '#4a3626', spin: moving ? t * 8 : 0, lights: moving ? 1 : 0, lamp: '#ffd6a0' });
      ctx.restore();
      drizzle(0.25);
    };

    ctx.save();
    if (ch === 0) {
      photo((x0, y0, pw, ph) => {
        ctx.save();
        view(1 + 0.25 * u, w / 2, h * 0.55);
        spot(x0 + pw * (0.5 + 0.3 * Math.sin(t * 0.6)), y0 + ph * 0.3, ph * 0.8, 0.55);
        ctx.fillStyle = BURN;
        ctx.beginPath();
        ctx.roundRect(x0 + pw * 0.33, y0 + ph * 0.35, pw * 0.34, ph * 0.42, m * 0.03);
        ctx.fill();
        ctx.fillStyle = '#5a321e';
        ctx.fillRect(x0 + pw * 0.3, y0 + ph * 0.6, pw * 0.4, ph * 0.18);
        ctx.fillRect(x0 + pw * 0.28, y0 + ph * 0.5, pw * 0.06, ph * 0.28);
        ctx.fillRect(x0 + pw * 0.66, y0 + ph * 0.5, pw * 0.06, ph * 0.28);
        ctx.fillStyle = '#16100c';
        ctx.beginPath();
        ctx.ellipse(x0 + pw * 0.5, y0 + ph * 0.6, pw * 0.1, ph * 0.025, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x0 + pw * 0.5, y0 + ph * 0.57, pw * 0.05, ph * 0.04, 0, Math.PI, TAU);
        ctx.fill();
        ctx.restore();
      });
      smoke(1);
    }

    if (ch === 1) {
      // driving: the seat beside, the car passing lamps, the radio, the hat
      if (k === 0 || k === 2) {
        ctx.save();
        if (k === 2) view(1.6, w * 0.75, h * 0.72);
        drivePOV(true);
        ctx.restore();
      } else if (k === 1) street(1, w * 0.5, h * 0.55, true);
      else {
        // insert: the radio dial, the needle drifting toward a station
        ctx.fillStyle = '#1a110c';
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        view(1.1, w * (0.4 + 0.2 * run.u), h * 0.5);
        spot(w * 0.5, h * 0.5, m * 0.6, 0.35 + 0.2 * beat);
        ctx.fillStyle = '#3a2418';
        ctx.fillRect(w * 0.15, h * 0.35, w * 0.7, h * 0.3);
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 1;
        for (let n = 0; n <= 30; n++) {
          const x = w * (0.18 + 0.64 * (n / 30));
          ctx.beginPath();
          ctx.moveTo(x, h * 0.42);
          ctx.lineTo(x, h * (n % 5 ? 0.46 : 0.49));
          ctx.stroke();
        }
        ctx.fillStyle = CREAM;
        ctx.font = `${m * 0.03}px Georgia, serif`;
        ctx.textAlign = 'center';
        ['88', '92', '96', '100', '104', '108'].forEach((s, n) => ctx.fillText(s, w * (0.18 + 0.64 * n / 5), h * 0.57));
        ctx.textAlign = 'left';
        const nx = w * lerp(0.25, 0.62, smooth(0, 1, run.u)) + Math.sin(t * 7) * m * 0.002;
        ctx.fillStyle = '#e8603c';
        ctx.fillRect(nx, h * 0.37, m * 0.006, h * 0.26);
        spot(nx, h * 0.5, m * 0.08, 0.4 * beat);
        ctx.restore();
      }
    }

    if (ch === 2) {
      // a neon sign on a side street: the old hall, the ronin at the door
      const flick = (f.n % 8 === 7 && bar % 1 < 0.5) ? 0.3 : 1;
      const z = [1, 2.2, 1.4, 2.8][k], fx = [w * 0.5, w * 0.4, w * 0.6, w * 0.56][k], fy = [h * 0.5, h * 0.62, h * 0.3, h * 0.3][k];
      photo((x0, y0, pw, ph) => {
        ctx.save();
        view(z, fx, fy);
        ctx.fillStyle = '#21160f';
        ctx.fillRect(-w, -h, w * 3, h * 3);
        // brick courses
        ctx.strokeStyle = 'rgba(122,74,46,0.35)';
        for (let n = 0; n < 30; n++) {
          ctx.beginPath();
          ctx.moveTo(-w, n * h * 0.04);
          ctx.lineTo(w * 2, n * h * 0.04);
          ctx.stroke();
        }
        // the sign: letters that light one per beat
        const word = 'SALON BAILE';
        ctx.font = `bold ${m * 0.07}px Georgia, serif`;
        ctx.textAlign = 'center';
        for (let n = 0; n < word.length; n++) {
          const on = (f.n % 16) >= n || ch !== 2 ? flick : 0.15;
          ctx.fillStyle = `rgba(255,190,120,${on})`;
          ctx.shadowColor = 'rgba(255,160,90,0.9)';
          ctx.shadowBlur = 16 * on;
          ctx.fillText(word[n], w * 0.3 + n * m * 0.06, h * 0.3);
        }
        ctx.shadowBlur = 0;
        ctx.textAlign = 'left';
        // the door, warm inside, music light spilling in pulses
        ctx.fillStyle = `rgba(255,200,130,${0.5 + 0.3 * beat})`;
        ctx.fillRect(w * 0.46, h * 0.45, w * 0.1, h * 0.35);
        spot(w * 0.51, h * 0.8, m * 0.25, 0.3 + 0.2 * beat);
        ctx.fillStyle = '#0f0a08';
        ctx.fillRect(-w, h * 0.8, w * 3, h);
        const walk = smooth(0, 0.9, u);
        const s = m * 0.045, wx = lerp(w * 0.15, w * 0.5, walk);
        ctx.save();
        ctx.translate(0, -Math.abs(Math.sin(Math.PI * bar)) * s * 0.25);
        walker(ctx, wx, h * 0.8, s, INK);
        ctx.restore();
        ctx.restore();
      }, Math.sin(t * 0.2) * 0.01);
      smoke(0.5);
    }

    if (ch >= 3 && ch <= 6) {
      // the memory, in photographs
      const leave = ch === 6 ? smooth(0.05, 0.7, u) : 0;
      const slip = ch === 5 ? (f.n % 8 >= 6 ? 0.5 : 0) : 0;
      const apart = ch === 5 ? 0.15 + 0.15 * Math.sin(bar * Math.PI / 8) : 0;
      const shutter = Math.exp(-((bar % 4) * 6));
      if (k === 2 && ch !== 4) {
        // POV: two pairs of feet, then one pair walking off
        feet(ch === 6 ? 1 - leave * 0.8 : 1, ch === 6 ? leave : ch === 5 ? 0.05 * Math.sin(bar) : 0);
      } else if (k === 3 && ch !== 6) {
        photo((x0, y0, pw, ph) => {
          ctx.save();
          view(1.1, w / 2, h / 2);
          ctx.fillStyle = '#1a110c';
          ctx.fillRect(-w, -h, w * 3, h * 3);
          spot(w * 0.45, h * 0.3, m * 0.5, 0.4);
          record(w * 0.5, h * 0.55, m * 0.3, ch === 5 ? 2.5 + Math.sin(t) : 3.4);
          ctx.restore();
        });
      } else if (ch === 4 && k !== 0) {
        // the photograph from that night: the ronin raising the camera; the print developing
        if (k === 1 || k === 3) {
          photo((x0, y0, pw, ph) => {
            ctx.save();
            view(k === 1 ? 1.8 : 1.2, k === 1 ? x0 + pw * 0.4 : w / 2, y0 + ph * 0.62);
            hall(x0, y0, pw, ph, { swing: t * 0.4 });
            shooter(ctx, x0 + pw * 0.36, y0 + ph * 0.88, ph * 0.06, INK, { dir: 1, flash: shutter });
            dancer(ctx, x0 + pw * 0.62, y0 + ph * 0.88, ph * 0.058, THEM, bar / 2);
            ctx.restore();
          });
        } else {
          // the print in the tray, the image coming up
          ctx.fillStyle = '#1a0e0a';
          ctx.fillRect(0, 0, w, h);
          spot(w * 0.5, h * 0.5, m * 0.7, 0.25);
          const dev = smooth(0, 1, run.u);
          ctx.save();
          ctx.translate(w / 2, h / 2);
          ctx.rotate(-0.05 + Math.sin(t * 0.8) * 0.02);
          ctx.fillStyle = `rgba(232,215,184,${0.9})`;
          ctx.fillRect(-m * 0.45, -m * 0.32, m * 0.9, m * 0.64);
          ctx.globalAlpha = dev;
          ctx.fillStyle = '#5a3a26';
          ctx.fillRect(-m * 0.4, -m * 0.27, m * 0.8, m * 0.54);
          dancer(ctx, m * 0.05, m * 0.22, m * 0.07, '#1a0e0a', 3.5);
          ctx.restore();
          // ripples in the developer on the beat
          ctx.strokeStyle = `rgba(232,215,184,${0.25 * beat})`;
          ctx.beginPath();
          ctx.ellipse(w * 0.5, h * 0.5, m * (0.3 + 0.2 * (1 - beat)), m * (0.2 + 0.12 * (1 - beat)), 0, 0, TAU);
          ctx.stroke();
        }
      } else {
        const z = [1, 2.2, 0, 1.6][k], tilt = ch === 5 ? Math.sin(t * 0.5) * 0.03 : 0;
        photo((x0, y0, pw, ph) => {
          ctx.save();
          const cx = x0 + pw * 0.5, fy = y0 + ph * 0.88;
          view(z, k === 1 ? cx + pw * 0.04 : w / 2, k === 1 ? fy - ph * 0.12 : h / 2);
          hall(x0, y0, pw, ph, { swing: t * 0.4, gone: leave });
          if (ch === 6) {
            walker(ctx, cx - pw * 0.05, fy, ph * 0.06, INK);
            ctx.save();
            ctx.globalAlpha = 1 - leave * 0.9;
            const s = ph * 0.058, gx = cx + pw * (0.08 + leave * 0.4);
            ctx.translate(gx, -Math.abs(Math.sin(Math.PI * bar)) * s * 0.2);
            ctx.scale(-1, 1);
            walker(ctx, 0, fy, s, THEM);
            ctx.restore();
          } else couple(cx, fy, ph * 0.06, { apart, slip });
          ctx.restore();
        }, tilt);
      }
      smoke(0.7);
    }

    if (ch === 7 || ch === 8) {
      // the present: the empty hall, full frame; the ronin dances on alone
      const climax = ch === 8;
      const kk = climax ? run.i % 5 : k;
      const ghost = climax ? Math.max(0, Math.sin(Math.PI * smooth(0.2, 0.85, u))) : 0;
      if (kk === 2) feet(ghost * (f.n % 2 ? 0.6 : 0.3), 0, climax ? 1 : 0.4);
      else if (kk === 4) {
        // the record, close, spinning hard
        ctx.fillStyle = '#1a110c';
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        view(1.4 * (1 + 0.05 * beat * E), w * 0.5, h * 0.55);
        record(w * 0.5, h * 0.55, m * 0.4, 6);
        spot(w * 0.5, h * 0.55, m * 0.5, 0.3 * down);
        ctx.restore();
      } else {
        ctx.save();
        const z = [1, 2.4, 0, 1.6][kk];
        const fy = h * 0.86, s = m * 0.07;
        const swing = climax ? Math.sin(bar * Math.PI / 2) * 1.6 : t * 0.6;
        view(z, kk === 1 ? w * 0.5 : w * 0.5, kk === 1 ? fy - s * 1.8 : kk === 3 ? h * 0.6 : h * 0.5);
        if (kk === 3) ctx.rotate(Math.sin(t * 0.5) * 0.04);
        hall(-w * 0.1, 0, w * 1.2, h, { lights: 2, swing });
        // empty chairs at the edge of the floor
        ctx.fillStyle = '#0d0806';
        for (let n = 0; n < 6; n++) {
          const x = w * (0.05 + n * 0.18);
          ctx.fillRect(x, h * 0.66, m * 0.05, m * 0.012);
          ctx.fillRect(x, h * 0.6, m * 0.008, m * 0.07);
          ctx.fillRect(x + m * 0.045, h * 0.66, m * 0.006, m * 0.05);
        }
        if (ghost > 0.05) {
          ctx.save();
          ctx.globalAlpha = ghost * (0.35 + 0.25 * beat);
          ctx.translate(w * 0.5 + s * 1.3, 0);
          ctx.scale(-1, 1);
          dancer(ctx, 0, fy, s * 0.96, '#8a6a4a', bar / 2);
          ctx.restore();
        }
        dancer(ctx, w * 0.5 - (ghost > 0.05 ? s * 1.1 : 0) + Math.sin(bar * Math.PI / 2) * s * 0.6, fy, s, INK, bar / 2);
        ctx.restore();
      }
      smoke(climax ? 1.2 : 0.8);
      if (climax && run.hit > 0.05) {
        ctx.fillStyle = `rgba(255,224,180,${0.35 * run.hit})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (ch === 9) {
      // outside under the street lamp, hat in hand, the photograph
      if (k === 3) {
        ctx.fillStyle = '#100a07';
        ctx.fillRect(0, 0, w, h);
        spot(w * 0.5, h * 0.2, m * 0.8, 0.45);
        ctx.save();
        ctx.translate(w / 2, h * 0.55);
        ctx.rotate(0.06 + Math.sin(t * 0.6) * 0.02);
        ctx.fillStyle = CREAM;
        ctx.fillRect(-m * 0.36, -m * 0.26, m * 0.72, m * 0.52);
        ctx.fillStyle = '#5a3a26';
        ctx.fillRect(-m * 0.32, -m * 0.22, m * 0.64, m * 0.44);
        dancer(ctx, -m * 0.06, m * 0.18, m * 0.06, '#1a0e0a', 3.5);
        dancer(ctx, m * 0.08, m * 0.18, m * 0.058, THEM, 4);
        ctx.restore();
        // a thumb at the corner of the print
        ctx.fillStyle = '#6b4a36';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + m * 0.36, h * 0.8, m * 0.05, m * 0.08, -0.4, 0, TAU);
        ctx.fill();
      } else {
        ctx.save();
        const z = [1, 2.4, 1.5][k], lx = w * 0.62;
        view(z, k === 1 ? lx + m * 0.07 : w / 2, k === 1 ? h * 0.72 : h * 0.55);
        spot(lx, h * 0.2, m * 0.7, 0.5 + 0.08 * beat);
        ctx.fillStyle = '#0a0705';
        ctx.fillRect(lx - m * 0.006, h * 0.18, m * 0.012, h * 0.62);
        ctx.fillRect(lx - m * 0.05, h * 0.17, m * 0.1, m * 0.02);
        ctx.fillStyle = '#1c130e';
        ctx.fillRect(-w, h * 0.8, w * 3, h);
        // moths round the lamp, ticking on the beat
        ctx.fillStyle = CREAM;
        for (let n = 0; n < 6; n++) {
          const a = t * 2 + n + (f.n % 2) * 0.4;
          ctx.fillRect(lx + Math.cos(a) * m * 0.05 * (1 + n * 0.2), h * 0.2 + Math.sin(a * 1.3) * m * 0.03, 2, 2);
        }
        suv(ctx, w * 0.42, h * 0.8, m * 0.05, INK, { glass: '#4a3626', dir: -1 });
        ctx.save();
        ctx.translate(w * 0.62 + m * 0.06, h * 0.8);
        ctx.scale(1, 0.75);
        walker(ctx, 0, 0, m * 0.04, INK);
        ctx.restore();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(w * 0.62 + m * 0.11, h * 0.75 + Math.sin(bar * Math.PI / 2) * m * 0.003, m * 0.035, m * 0.01, 0.3, 0, TAU);
        ctx.fill();
        ctx.restore();
        drizzle(0.3);
      }
      smoke(0.5);
    }

    if (ch === 10) {
      // the road again: the hat on the passenger seat, the sky starting to pale
      if (k % 2 === 0) {
        drivePOV(true);
        ctx.fillStyle = `rgba(201,167,124,${0.25 * smooth(0, 1, u)})`;
        ctx.fillRect(0, 0, w, h * 0.42);
      } else {
        street(lerp(1.1, 0.8, u), w * 0.5, h * 0.6, true);
        ctx.fillStyle = `rgba(201,167,124,${0.2 * smooth(0, 1, u)})`;
        ctx.fillRect(0, 0, w, h * 0.5);
      }
    }
    ctx.restore();

    // a soft iris-dip on each framing change outside the climax
    if (ch !== 8 && ch !== 0 && run.hit > 0.15) {
      ctx.fillStyle = `rgba(18,13,11,${0.5 * run.hit})`;
      ctx.fillRect(0, 0, w, h);
    }

    // the sleeve: a printed border and a catalogue number that ticks with the chapters
    const b = m * 0.03;
    ctx.strokeStyle = SEPIA;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(b, b, w - b * 2, h - b * 2);
    ctx.strokeRect(b * 1.4, b * 1.4, w - b * 2.8, h - b * 2.8);
    ctx.fillStyle = CREAM;
    ctx.font = `${m * 0.016}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`LADO B  ·  ${String(ch + 1).padStart(2, '0')}`, w - b * 2, h * 0.12);
    ctx.textAlign = 'left';
    ctx.fillText('BOLERO  ·  BACHATA', b * 2, h * 0.12);
    // a little metronome dot in the corner, bright on the downbeat
    ctx.fillStyle = `rgba(232,215,184,${0.3 + 0.7 * down})`;
    ctx.beginPath();
    ctx.arc(w - b * 2.4, h - b * 2.4, m * 0.006 * (1 + down), 0, TAU);
    ctx.fill();
  },
};
