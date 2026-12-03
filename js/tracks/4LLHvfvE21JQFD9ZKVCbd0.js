// Lost — late-90s West Coast: cruising, a little lost, finding your own way.
// STYLE: 90s telenovela soft focus. Gauzy halation over everything, star
// filter sparkles on the lights, pastel dusk over navy and silver.
// STORY: cruising the boulevard from the driver's seat, bouncing at the light,
// stopping at a crossroads where every arrow points somewhere else. The ronin
// photographs the city lights instead of choosing, then watches morning come
// from a hill above it all.
//   0 the boulevard at dusk (title)      1 driver's seat: wheel, dash, palms streaming by
//   2 side on, bouncing at the light     3 the crossroads, arrows every way
//   4 photographing the lights           5 morning on the hill, sitting by the SUV
import { rnd, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const NAVY = '#0a1440', DUSK = ['#000c36', '#2a2a5a', '#7a5a8a', '#e8a6c8', '#f3c9a8'];
const SILVER = '#dfe0e3', INK = '#070a1c';

export default {
  kind: '2d',
  look: { fg: '#fff3fb', accent: '#e8a6c8', scrim: '#0a0f2a' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1) contrast(0.95)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Low and slow down the boulevard.' },
    { at: 0.32, until: 0.47, text: 'Bounce at the light. Let the street hear you.' },
    { at: 0.48, until: 0.63, text: 'Every road says go somewhere else.' },
    { at: 0.64, until: 0.81, text: 'So take a picture of the lights and stop asking.' },
    { at: 0.84, until: 0.97, text: 'Morning, up above it all. Not lost. Just yours.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const sky = (y1, morning = 0) => {
      const g = ctx.createLinearGradient(0, 0, 0, y1);
      const top = morning ? mix('#7aa0d8', DUSK[0], 1 - morning) : DUSK[0];
      g.addColorStop(0, top);
      g.addColorStop(0.45, mix(DUSK[1], '#a8c4ec', morning));
      g.addColorStop(0.8, mix(DUSK[3], '#ffd9b8', morning));
      g.addColorStop(1, mix(DUSK[4], '#fff0d8', morning));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, y1 + 2);
    };
    const palm = (x, y, s) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = s * 0.035;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - s * 0.05, y - s * 0.5, x + s * 0.03, y - s);
      ctx.stroke();
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + Math.sin(t + k) * 0.04;
        ctx.beginPath();
        ctx.moveTo(x + s * 0.03, y - s);
        ctx.quadraticCurveTo(x + Math.cos(a) * s * 0.15, y - s + Math.sin(a) * s * 0.1 - s * 0.05, x + Math.cos(a) * s * 0.24, y - s + Math.abs(Math.sin(a)) * s * 0.12);
        ctx.lineWidth = s * 0.025;
        ctx.stroke();
      }
    };
    // a lamp with a star-filter sparkle, the way a soft-focus lens catches it
    const star = (x, y, s, col = '#fff6e0') => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(255,240,220,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, s * 0.12);
      ctx.globalAlpha = 0.6;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI + 0.3;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * s * 5, y - Math.sin(a) * s * 5);
        ctx.lineTo(x + Math.cos(a) * s * 5, y + Math.sin(a) * s * 5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const city = (y, scale = 1, lit = 1) => {
      for (let n = 0; n < 26; n++) {
        const bw = w * (0.03 + rnd(n, 1) * 0.05) * scale, bh = h * (0.04 + rnd(n, 2) * 0.18) * scale, x = (n / 26) * w * 1.05 - w * 0.02;
        ctx.fillStyle = mix(NAVY, INK, rnd(n, 3));
        ctx.fillRect(x, y - bh, bw, bh);
        for (let k = 0; k < 6; k++) if (rnd(n * 7 + k, 4) < 0.5 * lit) star(x + rnd(n * 7 + k, 5) * bw, y - rnd(n * 7 + k, 6) * bh, m * 0.002, '#ffe6b0');
      }
    };

    if (shot === 0 || shot === 2) {
      sky(h * 0.72);
      ctx.fillStyle = '#1a1838';
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      ctx.fillStyle = mix(SILVER, '#1a1838', 0.7);
      for (let n = 0; n < 10; n++) ctx.fillRect(n * w * 0.12 - ((t * m * 0.05 * (shot === 0 ? 1 : 0)) % (w * 0.12)), h * 0.85, w * 0.05, m * 0.006);
      for (let n = 0; n < 7; n++) {
        const x = w * (0.05 + n * 0.16);
        palm(x, h * 0.72, m * (0.42 + 0.1 * rnd(n, 9)));
        star(x + m * 0.08, h * 0.42, m * 0.008);
      }
      if (shot === 2) {
        // stopped at the light, bouncing on the springs in time
        const hop = Math.max(0, Math.sin(bar * Math.PI)) * m * 0.018 * (Math.floor(bar) % 2 ? 1 : 0.4);
        suv(ctx, w * 0.5, h * 0.8 - hop, m * 0.05, INK, { glass: DUSK[2], lights: 1, lamp: '#fff3d8' });
        // the signal at the corner, red
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.84, h * 0.4, m * 0.012, h * 0.4);
        ctx.fillRect(w * 0.83, h * 0.36, m * 0.035, m * 0.08);
        star(w * 0.83 + m * 0.0175, h * 0.36 + m * 0.02, m * 0.01, '#ff6a6a');
      }
    }

    if (shot === 1) {
      // through the windscreen from the driver's seat
      sky(h * 0.62);
      ctx.fillStyle = '#1a1838';
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      const vx = w * 0.5 + px * w * 0.02, vy = h * 0.62;
      ctx.fillStyle = mix(SILVER, '#1a1838', 0.5);
      for (let n = 0; n < 8; n++) {
        const q = ((n / 8 + t * 0.6) % 1), z = q * q;
        ctx.fillRect(vx - m * 0.003 - z * m * 0.01, vy + z * h * 0.4, m * 0.006 + z * m * 0.02, z * h * 0.05);
      }
      // palms streaming past on both sides of the road
      for (let n = 0; n < 6; n++) {
        const q = ((n / 6 + t * 0.35) % 1), z = 0.2 + q * q * 3;
        for (const sd of [-1, 1]) {
          palm(vx + sd * z * w * 0.18, vy + z * h * 0.08, m * 0.2 * z);
          star(vx + sd * z * w * 0.18 + m * 0.03 * z, vy - z * h * 0.08, m * 0.004 * z);
        }
      }
      // the cab: roof, pillars, dash, a mirror with the sky behind, the wheel and hands
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.12, 0); ctx.lineTo(w * 0.02, h * 0.7); ctx.lineTo(0, h * 0.7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.88, 0); ctx.lineTo(w * 0.98, h * 0.7); ctx.lineTo(w, h * 0.7); ctx.fill();
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      ctx.fillStyle = mix(DUSK[3], INK, 0.3);
      ctx.fillRect(w * 0.45, h * 0.13, w * 0.12, h * 0.05);
      walker(ctx, w * 0.5, h * 0.18, m * 0.008, INK); // somebody far behind, in the mirror
      ctx.strokeStyle = '#141838';
      ctx.lineWidth = m * 0.03;
      const wx = w * 0.32, wy = h * 0.88, steer = Math.sin(t * 0.8) * 0.1;
      ctx.beginPath();
      ctx.ellipse(wx, wy, m * 0.22, m * 0.13, steer, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = mix('#b88a6a', INK, 0.25);
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(wx + sd * m * 0.17, wy - m * 0.08 + sd * steer * m * 0.1, m * 0.035, m * 0.025, 0, 0, TAU);
        ctx.fill();
      }
      star(w * 0.68, h * 0.78, m * 0.004, '#9affd8');
    }

    if (shot === 3) {
      // the crossroads: one figure under a pole of blank arrows pointing every way
      sky(h * 0.7);
      ctx.fillStyle = '#1a1838';
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      ctx.fillStyle = mix(SILVER, '#1a1838', 0.6);
      ctx.fillRect(0, h * 0.82, w, m * 0.008);
      ctx.fillRect(w * 0.5 - m * 0.004, h * 0.7, m * 0.008, h * 0.3);
      const px0 = w * 0.56;
      ctx.fillStyle = INK;
      ctx.fillRect(px0, h * 0.3, m * 0.012, h * 0.52);
      for (let k = 0; k < 5; k++) {
        const a = rnd(k, 3) * TAU + Math.sin(t * 0.4 + k) * 0.05, y = h * (0.32 + k * 0.05), L = m * 0.12;
        ctx.save();
        ctx.translate(px0 + m * 0.006, y);
        ctx.scale(Math.cos(a) > 0 ? 1 : -1, 1);
        ctx.fillStyle = mix(SILVER, DUSK[2], k / 5);
        ctx.beginPath();
        ctx.moveTo(0, -m * 0.018); ctx.lineTo(L, -m * 0.018); ctx.lineTo(L + m * 0.03, 0); ctx.lineTo(L, m * 0.018); ctx.lineTo(0, m * 0.018);
        ctx.fill();
        ctx.restore();
      }
      star(px0 + m * 0.006, h * 0.27, m * 0.012);
      // turning, looking each way
      ctx.save();
      ctx.translate(w * 0.46, h * 0.86);
      ctx.scale(Math.cos(t * 1.1) > 0 ? 1 : -1, 1);
      walker(ctx, 0, 0, m * 0.06, INK);
      ctx.restore();
      suv(ctx, w * 0.18, h * 0.86, m * 0.03, INK, { glass: DUSK[2], lights: 0.6 });
    }

    if (shot === 4) {
      // the lights of the whole city below; the camera up, the sparkles everywhere
      sky(h * 0.56);
      ctx.fillStyle = '#100f2c';
      ctx.fillRect(0, h * 0.56, w, h * 0.44);
      city(h * 0.72, 0.6, 1);
      for (let n = 0; n < 60; n++) star(rnd(n, 11) * w, h * (0.72 + rnd(n, 12) * 0.25), m * (0.002 + 0.003 * rnd(n, 13)), n % 3 ? '#ffe6b0' : '#ffb0d0');
      // on a ledge above it all, rim-lit pink, the camera raised to the lights
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.74, w * 0.42, h * 0.3);
      const flash = Math.exp(-((bar / 4) % 1) * 10);
      ctx.save();
      ctx.translate(-m * 0.008, 0);
      shooter(ctx, w * 0.24, h * 0.74, m * 0.07, '#e8a6c8', { dir: 1 });
      ctx.restore();
      shooter(ctx, w * 0.24, h * 0.74, m * 0.07, INK, { dir: 1, flash: flash * 0.6 });
    }

    if (shot === 5) {
      // a hill above it all at first light: the SUV, the ronin sat beside it
      const mo = smooth(0, 1, u) * 0.8 + 0.2;
      sky(h * 0.6, mo);
      city(h * 0.7, 0.6, 1 - mo);
      ctx.fillStyle = mix('#1a1838', '#4a4a6a', mo * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.4, h * 0.7, w * 0.75, h * 0.8);
      ctx.lineTo(w, h * 0.86);
      ctx.lineTo(w, h);
      ctx.fill();
      suv(ctx, w * 0.36, h * 0.745, m * 0.035, INK, { dir: -1, glass: mix(DUSK[3], '#ffe0c0', mo) });
      ctx.save();
      ctx.translate(w * 0.5, h * 0.75);
      ctx.scale(1, 0.72); // sitting
      walker(ctx, 0, 0, m * 0.05, INK);
      ctx.restore();
      star(w * 0.82, h * 0.52, m * 0.02 * mo, '#fff2d0');
    }

    // the soft-focus lens: everything blooms a little, edges go gauzy and pastel
    const C = ctx.canvas;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.3;
    ctx.filter = `blur(${Math.round(C.width / 90)}px)`;
    ctx.drawImage(C, 0, 0);
    ctx.restore();
    const v = ctx.createRadialGradient(w / 2, h / 2, m * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(255,220,240,0)');
    v.addColorStop(1, 'rgba(255,200,230,0.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  },
};
