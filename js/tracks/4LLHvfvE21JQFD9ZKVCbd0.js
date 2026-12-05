// Lost — late-90s West Coast: cruising, a little lost, finding your own way.
// STYLE: 90s telenovela soft focus. Gauzy halation over everything, star
// filter sparkles on the lights (they twinkle on the beat), pastel dusk over
// navy and silver. Phrase changes slide a long lens flare across the frame.
// STORY: cruising the boulevard from the driver's seat, bouncing at the light,
// riding the air out of the window as the city lights up. Somewhere the turns
// stop making sense; at a crossroads every arrow points somewhere else. The
// ronin kills the engine and dances under the signal, then drives up the hill,
// photographs the whole city instead of choosing, sleeps with the tailgate up,
// and watches morning come from above it all.
//   0 the boulevard at dusk (title)      1 cruising: driver's seat, palms streaming by
//   2 bouncing at the light              3 window down, a hand riding the air
//   4 the turns stop making sense        5 the crossroads, arrows every way
//   6 engine off: dancing under the signal   7 up the hill
//   8 CLIMAX: photographing the lights   9 camped on the hill, tailgate up
//  10 morning above it all
import { rnd, mix, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.82, 0.91];
const CAD = [12, 8, 8, 8, 8, 8, 8, 8, 4, 8, 12];
const NAVY = '#0a1440', DUSK = ['#000c36', '#2a2a5a', '#7a5a8a', '#e8a6c8', '#f3c9a8'];
const SILVER = '#dfe0e3', INK = '#070a1c', ROAD = '#1a1838', SKIN = '#b88a6a';

export default {
  kind: '2d',
  look: { fg: '#fff3fb', accent: '#e8a6c8', scrim: '#0a0f2a' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1) contrast(0.95)', type: 'hand', kick: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Low and slow down the boulevard.' },
    { at: 0.14, until: 0.225, text: 'Bounce at the light. Let the street hear you.' },
    { at: 0.23, until: 0.315, text: 'Window down, one hand riding the air.' },
    { at: 0.32, until: 0.405, text: 'Somewhere back there the turns stopped making sense.' },
    { at: 0.41, until: 0.495, text: 'Every road says go somewhere else.' },
    { at: 0.5, until: 0.585, text: 'So turn the engine off and move.' },
    { at: 0.59, until: 0.675, text: 'Up the hill, the whole city underneath.' },
    { at: 0.68, until: 0.815, text: 'Take a picture of the lights and stop asking.' },
    { at: 0.82, until: 0.905, text: 'Lie back. Let it hum down there without you.' },
    { at: 0.91, until: 0.985, text: 'Morning, up above it all. Not lost. Just yours.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, pu } = f;
    const px = f.px || 0, en = f.energy ?? 0.7;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const E = every(f, CAD[ch]), ang = E.i;
    const bob = Math.abs(Math.sin(Math.PI * bar));
    // night deepens through the middle, the morning comes at the end
    const night = smooth(0.05, 0.35, p) * (1 - smooth(0.88, 1, p));
    const morning = smooth(0.9, 1, p);

    const sky = (y1, mo = morning) => {
      const g = ctx.createLinearGradient(0, 0, 0, y1);
      g.addColorStop(0, mix(DUSK[0], '#7aa0d8', mo));
      g.addColorStop(0.45, mix(mix(DUSK[1], DUSK[0], night * 0.5), '#a8c4ec', mo));
      g.addColorStop(0.8, mix(mix(DUSK[3], DUSK[2], night * 0.6), '#ffd9b8', mo));
      g.addColorStop(1, mix(mix(DUSK[4], DUSK[3], night * 0.5), '#fff0d8', mo));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, y1 + 2);
    };
    const palm = (x, y, s) => {
      const lean = (bob - 0.5) * 0.05;
      ctx.strokeStyle = INK;
      ctx.lineWidth = s * 0.035;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      const tx = x + s * (0.03 + lean), ty = y - s;
      ctx.quadraticCurveTo(x - s * 0.05, y - s * 0.5, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + Math.sin(t + k) * 0.04 + lean;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.15, ty + Math.sin(a) * s * 0.1 - s * 0.05, tx + Math.cos(a) * s * 0.24, ty + Math.abs(Math.sin(a)) * s * 0.12);
        ctx.lineWidth = s * 0.025;
        ctx.stroke();
      }
    };
    // a lamp with a star-filter sparkle; the cross turns a notch and flares on each beat
    const star = (x, y, s, col = '#fff6e0', tw = 1) => {
      const k2 = 1 + 0.35 * beat * tw;
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3 * k2);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(255,240,220,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - s * 3 * k2, y - s * 3 * k2, s * 6 * k2, s * 6 * k2);
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, s * 0.12);
      ctx.globalAlpha = 0.6;
      const rot = 0.3 + (f.n % 4) * 0.08 * tw;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI + rot, L = s * 5 * k2;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L);
        ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const city = (y, scale = 1, lit = 1, shift = 0) => {
      for (let n = 0; n < 26; n++) {
        const bw = w * (0.03 + rnd(n, 1) * 0.05) * scale, bh = h * (0.04 + rnd(n, 2) * 0.18) * scale, x = (n / 26) * w * 1.05 - w * 0.02 + shift;
        ctx.fillStyle = mix(NAVY, INK, rnd(n, 3));
        ctx.fillRect(x, y - bh, bw, bh);
        for (let k = 0; k < 6; k++) if (rnd(n * 7 + k, 4) < 0.5 * lit) star(x + rnd(n * 7 + k, 5) * bw, y - rnd(n * 7 + k, 6) * bh, m * 0.002, '#ffe6b0', 0.4);
      }
    };
    const street = (y) => {
      ctx.fillStyle = ROAD;
      ctx.fillRect(0, y, w, h - y);
      ctx.fillStyle = mix(SILVER, ROAD, 0.7);
      return y;
    };
    const boulevard = (scroll) => {
      sky(h * 0.72);
      street(h * 0.72);
      for (let n = 0; n < 10; n++) ctx.fillRect(n * w * 0.12 - ((scroll * m * 0.05) % (w * 0.12)), h * 0.85, w * 0.05, m * 0.006);
      for (let n = 0; n < 8; n++) {
        const gap = w * 0.16, x = (((n * gap - scroll * m * 0.05) % (gap * 8)) + gap * 8) % (gap * 8) - gap * 0.5;
        palm(x, h * 0.72, m * (0.42 + 0.1 * rnd(n, 9)));
        star(x + m * 0.08, h * 0.42, m * 0.008);
      }
    };
    // first person: the cab, the wheel, the ronin's hands (one taps the beat on the rim)
    const cab = (vx, extra, glow = '#9affd8') => {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.12, 0); ctx.lineTo(w * 0.02, h * 0.7); ctx.lineTo(0, h * 0.7); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.88, 0); ctx.lineTo(w * 0.98, h * 0.7); ctx.lineTo(w, h * 0.7); ctx.fill();
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      // the mirror, a little air freshener swinging on the beat
      ctx.fillStyle = mix(DUSK[3], INK, 0.3 + night * 0.4);
      ctx.fillRect(w * 0.45, h * 0.13, w * 0.12, h * 0.05);
      const sw = Math.sin(bar * Math.PI) * 0.35;
      ctx.save();
      ctx.translate(w * 0.51, h * 0.18);
      ctx.rotate(sw);
      ctx.fillStyle = '#ff8ac0';
      ctx.fillRect(-m * 0.002, 0, m * 0.004, m * 0.05);
      ctx.beginPath();
      ctx.moveTo(0, m * 0.05); ctx.lineTo(m * 0.02, m * 0.08); ctx.lineTo(0, m * 0.11); ctx.lineTo(-m * 0.02, m * 0.08); ctx.fill();
      ctx.restore();
      if (extra) extra();
      ctx.strokeStyle = '#141838';
      ctx.lineWidth = m * 0.04;
      const wx = w * 0.34, wy = h * 1.0, steer = Math.sin(t * 0.8) * 0.08 + px * 0.05;
      ctx.beginPath();
      ctx.ellipse(wx, wy, m * 0.32, m * 0.2, steer, Math.PI * 1.06, Math.PI * 1.94);
      ctx.stroke();
      for (const sd of [-1, 1]) {
        const a = Math.PI * 1.5 + sd * 0.7 + steer;
        const hx = wx + Math.cos(a) * m * 0.32, hy = wy + Math.sin(a) * m * 0.2;
        // the sleeve running out of frame
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(hx - m * 0.035, hy + m * 0.02); ctx.lineTo(hx + sd * m * 0.1, h * 1.02); ctx.lineTo(hx + sd * m * 0.24, h * 1.02); ctx.lineTo(hx + m * 0.045, hy + m * 0.03); ctx.fill();
        // the back of the hand over the rim, lit by the dash
        ctx.fillStyle = mix(SKIN, INK, 0.3 + night * 0.2);
        ctx.beginPath();
        ctx.ellipse(hx, hy, m * 0.048, m * 0.034, sd * 0.35 + steer, 0, TAU);
        ctx.fill();
        // four knuckles curled round the wheel; the right hand's last finger taps each beat
        ctx.fillStyle = mix(SKIN, '#ffe0d0', 0.15 - night * 0.1);
        for (let k = 0; k < 4; k++) {
          const tap = sd > 0 && k === 3 ? (1 - beat) * bob * m * 0.014 : 0;
          ctx.beginPath();
          ctx.ellipse(hx - m * 0.03 + k * m * 0.02, hy - m * 0.026 - tap, m * 0.011, m * 0.01, 0, 0, TAU);
          ctx.fill();
        }
        // the thumb along the rim
        ctx.strokeStyle = mix(SKIN, INK, 0.2);
        ctx.lineWidth = m * 0.016;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(hx - sd * m * 0.02, hy - m * 0.005);
        ctx.lineTo(hx - sd * m * 0.055, hy - m * 0.02);
        ctx.stroke();
      }
      star(w * 0.68, h * 0.78, m * 0.004, glow);
      void vx;
    };
    // the road ahead from the driver's seat, rushing toward the glass
    const ahead = (vx, vy, speed, palms = true) => {
      sky(vy);
      street(vy);
      ctx.fillStyle = mix(SILVER, ROAD, 0.5);
      for (let n = 0; n < 8; n++) {
        const q = (n / 8 + t * speed) % 1, z = q * q;
        ctx.fillRect(vx - m * 0.003 - z * m * 0.01, vy + z * h * 0.4, m * 0.006 + z * m * 0.02, z * h * 0.05);
      }
      if (!palms) return;
      for (let n = 0; n < 6; n++) {
        const q = (n / 6 + t * speed * 0.6) % 1, z = 0.2 + q * q * 3;
        for (const sd of [-1, 1]) {
          palm(vx + sd * z * w * 0.18, vy + z * h * 0.08, m * 0.2 * z);
          star(vx + sd * z * w * 0.18 + m * 0.03 * z, vy - z * h * 0.08, m * 0.004 * z);
        }
      }
    };
    const signal = (x, y, s, col) => {
      ctx.fillStyle = INK;
      ctx.fillRect(x, y, s * 0.35, h);
      ctx.fillRect(x - s * 0.15, y - s * 1.6, s * 0.65, s * 1.8);
      for (let k = 0; k < 3; k++) {
        const on = (col === 'r' && k === 0) || (col === 'y' && k === 1) || (col === 'g' && k === 2);
        ctx.fillStyle = on ? ['#ff6a6a', '#ffd36a', '#7affc0'][k] : '#1a1a2a';
        ctx.beginPath();
        ctx.arc(x + s * 0.175, y - s * 1.35 + k * s * 0.5, s * 0.17, 0, TAU);
        ctx.fill();
        if (on) star(x + s * 0.175, y - s * 1.35 + k * s * 0.5, s * 0.15, ['#ff6a6a', '#ffd36a', '#7affc0'][k]);
      }
    };
    const arrows = (x0, y0, s, spinAll) => {
      ctx.fillStyle = INK;
      ctx.fillRect(x0, y0, s * 0.1, h);
      for (let k = 0; k < 5; k++) {
        // every bar the arrows swing round to point somewhere new
        const turn = Math.floor(bar / 4) + k * 3, prev = rnd(turn - 3, k), next = rnd(turn, k), q = smooth(0, 0.3, (bar / 4) % 1);
        const a = lerp(prev, next, spinAll ? q : 1) * TAU, y = y0 + s * (0.2 + k * 0.4), L = s;
        ctx.save();
        ctx.translate(x0 + s * 0.05, y);
        ctx.scale(Math.cos(a), 1);
        ctx.fillStyle = mix(SILVER, DUSK[2], k / 5);
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.15); ctx.lineTo(L, -s * 0.15); ctx.lineTo(L + s * 0.25, 0); ctx.lineTo(L, s * 0.15); ctx.lineTo(0, s * 0.15);
        ctx.fill();
        ctx.restore();
      }
      star(x0 + s * 0.05, y0 - s * 0.1, s * 0.1);
    };
    const hill = (col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.4, h * 0.7, w * 0.75, h * 0.8);
      ctx.lineTo(w, h * 0.86);
      ctx.lineTo(w, h);
      ctx.fill();
    };
    // the ronin close: wide straw brim, the face in its shadow, cloak over the shoulders
    const bust = (s, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-1.3 * s, 0); ctx.lineTo(-1.1 * s, -1.6 * s); ctx.lineTo(-0.35 * s, -2.1 * s); ctx.lineTo(0.35 * s, -2.1 * s); ctx.lineTo(1.1 * s, -1.6 * s); ctx.lineTo(1.3 * s, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, -2.35 * s, 0.32 * s, 0.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-1.25 * s, -2.55 * s); ctx.lineTo(0, -3.25 * s); ctx.lineTo(1.25 * s, -2.55 * s);
      ctx.quadraticCurveTo(0, -2.4 * s, -1.25 * s, -2.55 * s);
      ctx.fill();
      // the light catching the brim's edge and the sword's hilt over the shoulder
      ctx.strokeStyle = mix(DUSK[3], col, 0.4);
      ctx.lineWidth = Math.max(1, s * 0.04);
      ctx.beginPath();
      ctx.moveTo(-1.25 * s, -2.55 * s); ctx.quadraticCurveTo(0, -2.4 * s, 1.25 * s, -2.55 * s);
      ctx.moveTo(0.7 * s, -1.75 * s); ctx.lineTo(1.25 * s, -2.3 * s);
      ctx.stroke();
    };
    const below = (lit = 1) => {
      ctx.fillStyle = '#100f2c';
      ctx.fillRect(0, h * 0.5, w, h * 0.5);
      city(h * 0.72, 0.6, lit);
      for (let n = 0; n < 60; n++) star(rnd(n, 11) * w, h * (0.72 + rnd(n, 12) * 0.25), m * (0.002 + 0.003 * rnd(n, 13)) * lit, n % 3 ? '#ffe6b0' : '#ffb0d0', rnd(n, 14) < 0.3 ? 1 : 0.3);
    };

    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);
    // a slow drift on every shot, so nothing holds still
    ctx.save();
    const zz = 1.04 + 0.03 * Math.sin(t * 0.21);
    ctx.translate(w / 2 + Math.sin(t * 0.17) * w * 0.015, h / 2);
    ctx.scale(zz, zz);
    ctx.translate(-w / 2, -h / 2);

    if (ch === 0) {
      // title: the boulevard at dusk, the camera tracking alongside
      boulevard(t * 1.2);
    }

    if (ch === 1) {
      const a = ang % 4;
      if (a === 0) {
        ahead(w * 0.5 + px * w * 0.02, h * 0.62, 0.6);
        cab(0, () => walker(ctx, w * 0.5, h * 0.18, m * 0.008, INK));
      } else if (a === 1) {
        // side on, cruising, palms sliding by
        boulevard(t * 6);
        suv(ctx, w * 0.5, h * 0.8 - bob * m * 0.006, m * 0.05, INK, { glass: DUSK[2], lights: 1, spin: t * 6, lamp: '#fff3d8' });
      } else if (a === 2) {
        // close on the ronin through the side window, dash glow, nodding on the beat
        sky(h);
        for (let n = 0; n < 6; n++) palm(((n * 0.25 - t * 0.3) % 1.5 + 1.5) % 1.5 * w - w * 0.2, h * 0.9, m * 0.6);
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.7, w, h * 0.3);
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.save();
        ctx.translate(w * 0.5, h * 1.15);
        ctx.rotate((bob - 0.5) * 0.05);
        bust(m * 0.2, '#11142e');
        ctx.restore();
        star(w * 0.42, h * 0.62, m * 0.01, '#9affd8');
      } else {
        // high and wide: the SUV a small light on the long straight boulevard
        sky(h * 0.4);
        city(h * 0.42, 0.5, 1);
        street(h * 0.42);
        ctx.fillStyle = mix(SILVER, ROAD, 0.4);
        ctx.beginPath();
        ctx.moveTo(w * 0.48, h * 0.42); ctx.lineTo(w * 0.52, h * 0.42); ctx.lineTo(w * 0.8, h); ctx.lineTo(w * 0.2, h); ctx.fill();
        for (let n = 0; n < 9; n++) {
          const q = n / 9;
          for (const sd of [-1, 1]) {
            palm(w * 0.5 + sd * lerp(0.03, 0.4, q) * w, lerp(h * 0.45, h, q), m * lerp(0.06, 0.5, q));
          }
        }
        const z = smooth(0, 1, E.u);
        star(w * 0.5, lerp(h * 0.9, h * 0.5, z), m * lerp(0.008, 0.003, z), '#ff6a6a');
      }
    }

    if (ch === 2) {
      // stopped at the light, bouncing on the springs in time
      const a = ang % 4;
      const hop = Math.max(0, Math.sin(bar * Math.PI)) * m * 0.022 * (Math.floor(bar) % 2 ? 1 : 0.45) * (0.6 + 0.6 * en);
      if (a === 0) {
        boulevard(0);
        suv(ctx, w * 0.5, h * 0.8 - hop, m * 0.05, INK, { glass: DUSK[2], lights: 1, lamp: '#fff3d8' });
        signal(w * 0.84, h * 0.4, m * 0.05, 'r');
      } else if (a === 1) {
        // low at the wheel, the whole body lifting and dropping
        sky(h * 0.7);
        street(h * 0.7);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.95 - hop * 2.5);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.03);
        suv(ctx, 0, 0, m * 0.11, INK, { glass: DUSK[3], lights: 1 });
        ctx.restore();
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(w * 0.05, h * 0.95, w * 0.9, m * 0.02);
      } else if (a === 2) {
        // through the glass: the red light, the dash jumping
        ctx.save();
        ctx.translate(0, -hop * 0.6);
        ahead(w * 0.5, h * 0.62, 0, false);
        signal(w * 0.64, h * 0.38, m * 0.06, 'r');
        cab(0);
        ctx.restore();
      } else {
        // the reverse: people on the corner nodding to it
        boulevard(0);
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.translate(w * (0.15 + k * 0.08), h * 0.82);
          ctx.rotate((bob - 0.5) * 0.08 * (k % 2 ? 1 : -1));
          walker(ctx, 0, -bob * m * 0.006, m * 0.035, INK);
          ctx.restore();
        }
        suv(ctx, w * 0.72, h * 0.84 - hop, m * 0.04, INK, { dir: -1, glass: DUSK[2], lights: 1 });
      }
    }

    if (ch === 3) {
      // window down: the hand out in the warm air, rising and dipping with the beat
      const a = ang % 3;
      if (a === 0) {
        ahead(w * 0.4, h * 0.6, 0.8);
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.62, 0, w * 0.06, h);
        ctx.fillRect(w * 0.62, h * 0.72, w * 0.4, h * 0.3);
        // the arm out of the window, a wave that peaks on each beat
        const wave = Math.sin(bar * Math.PI) * m * 0.05;
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.06;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.62, h * 0.8);
        ctx.quadraticCurveTo(w * 0.75, h * 0.66, w * 0.86, h * 0.6 - wave);
        ctx.stroke();
        ctx.fillStyle = mix(SKIN, DUSK[3], 0.3);
        ctx.save();
        ctx.translate(w * 0.88, h * 0.59 - wave);
        ctx.rotate(-wave / m * 3);
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.06, m * 0.02, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (a === 1) {
        // side on, the city lighting up window by window behind
        sky(h * 0.72);
        city(h * 0.72, 0.9, smooth(0, 1, u), -((t * m * 0.02) % (w * 0.1)));
        street(h * 0.72);
        suv(ctx, w * 0.45, h * 0.86 - bob * m * 0.005, m * 0.045, INK, { glass: DUSK[2], lights: 1, spin: t * 6 });
        const wave = Math.sin(bar * Math.PI) * m * 0.02;
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.012;
        ctx.beginPath();
        ctx.moveTo(w * 0.45, h * 0.73);
        ctx.lineTo(w * 0.45 + m * 0.06, h * 0.7 - wave);
        ctx.stroke();
      } else {
        // the freeway from above: ribbons of lights, one pair of headlights ours
        ctx.fillStyle = '#0c0e28';
        ctx.fillRect(0, 0, w, h);
        for (let k = 0; k < 4; k++) {
          ctx.strokeStyle = mix(ROAD, SILVER, 0.2);
          ctx.lineWidth = m * 0.1;
          ctx.beginPath();
          for (let x = -10; x <= w + 10; x += 10) ctx.lineTo(x, h * (0.2 + k * 0.22) + Math.sin(x * 0.005 + k) * h * 0.06);
          ctx.stroke();
          for (let n = 0; n < 12; n++) {
            const x = ((n / 12 + t * (0.03 + k * 0.01) * (k % 2 ? -1 : 1)) % 1 + 1) % 1 * w;
            star(x, h * (0.2 + k * 0.22) + Math.sin(x * 0.005 + k) * h * 0.06, m * 0.003, k % 2 ? '#ff7070' : '#fff6e0', 0.3);
          }
        }
        const x = ((t * 0.05) % 1) * w;
        star(x, h * 0.42 + Math.sin(x * 0.005 + 1) * h * 0.06, m * 0.008, '#ffe0f0');
      }
    }

    if (ch === 4) {
      // the turns stop making sense: blank signs, streets that loop back
      const a = ang % 3;
      if (a === 0) {
        ahead(w * 0.5 + Math.sin(t * 0.7) * w * 0.05, h * 0.6, 0.5, false);
        for (let k = 0; k < 3; k++) {
          const q = (k / 3 + t * 0.12) % 1, z = 0.2 + q * q * 2.5;
          ctx.fillStyle = mix('#2e7a4a', INK, 0.2);
          ctx.fillRect(w * 0.5 - z * m * 0.15, h * 0.6 - z * h * 0.22, z * m * 0.3, z * m * 0.1);
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(w * 0.5 - z * m * 0.11, h * 0.6 - z * h * 0.22 + z * m * 0.04, z * m * 0.22 * rnd(k + Math.floor(t * 0.12 + k / 3), 2), z * m * 0.015);
        }
        cab(0);
      } else if (a === 1) {
        // a street map seen from high: the SUV's light going round the same block
        ctx.fillStyle = '#0c0e28';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = mix(ROAD, SILVER, 0.25);
        ctx.lineWidth = m * 0.02;
        for (let k = 0; k < 9; k++) {
          ctx.beginPath(); ctx.moveTo(k * w / 8, 0); ctx.lineTo(k * w / 8 + w * 0.05, h); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, k * h / 6); ctx.lineTo(w, k * h / 6 - h * 0.03); ctx.stroke();
        }
        const lap = (bar / 8) % 1, side = Math.floor(lap * 4), q = (lap * 4) % 1;
        const C = [[3, 2], [5, 2], [5, 4], [3, 4], [3, 2]];
        const x = lerp(C[side][0], C[side + 1][0], q) * w / 8, y = lerp(C[side][1], C[side + 1][1], q) * h / 6;
        star(x, y, m * 0.012, '#ffe0f0');
      } else {
        // close: hat tilted, turning to read the street names
        sky(h * 0.8);
        city(h * 0.8, 1.2, 1);
        street(h * 0.8);
        ctx.save();
        ctx.translate(w * 0.5, h * 1.1);
        ctx.scale(Math.cos(Math.floor(bar / 4) * Math.PI) > 0 ? 1 : -1, 1);
        bust(m * 0.18, INK);
        ctx.restore();
      }
    }

    if (ch === 5) {
      // the crossroads: one figure under a pole of arrows that swing round every bar
      const a = ang % 3;
      if (a === 0) {
        sky(h * 0.7);
        street(h * 0.7);
        ctx.fillStyle = mix(SILVER, ROAD, 0.6);
        ctx.fillRect(0, h * 0.82, w, m * 0.008);
        ctx.fillRect(w * 0.5 - m * 0.004, h * 0.7, m * 0.008, h * 0.3);
        arrows(w * 0.56, h * 0.3, m * 0.12, true);
        ctx.save();
        ctx.translate(w * 0.46, h * 0.86);
        ctx.scale(Math.floor(bar / 2) % 2 ? 1 : -1, 1);
        walker(ctx, 0, 0, m * 0.06, INK);
        ctx.restore();
        suv(ctx, w * 0.18, h * 0.86, m * 0.03, INK, { glass: DUSK[2], lights: 0.6 });
      } else if (a === 1) {
        // looking up the pole, the arrows huge against the sky
        sky(h);
        arrows(w * 0.45, h * 0.1, m * 0.25, true);
      } else {
        // four roads, four sets of lights going away, none of them home
        sky(h * 0.45);
        street(h * 0.45);
        for (let k = 0; k < 4; k++) {
          const a2 = -0.8 + k * 0.55;
          ctx.strokeStyle = mix(SILVER, ROAD, 0.5);
          ctx.lineWidth = m * 0.01;
          ctx.beginPath();
          ctx.moveTo(w * 0.5, h);
          ctx.lineTo(w * 0.5 + Math.sin(a2) * w * 0.6, h * 0.45);
          ctx.stroke();
          const q = (E.u + k * 0.25) % 1;
          star(w * 0.5 + Math.sin(a2) * w * 0.6 * q, lerp(h, h * 0.45, q), m * 0.006 * (1 - q * 0.7), '#ff6a6a');
        }
        walker(ctx, w * 0.5, h * 0.98, m * 0.06, INK);
      }
    }

    if (ch === 6) {
      // engine off: dancing in the empty intersection, the signal cycling with the bars
      const a = ang % 4, col = ['g', 'y', 'r', 'r'][Math.floor(bar / 4) % 4];
      if (a === 0) {
        sky(h * 0.7);
        street(h * 0.7);
        ctx.fillStyle = mix(SILVER, ROAD, 0.6);
        for (let k = 0; k < 8; k++) ctx.fillRect(w * (0.2 + k * 0.08), h * 0.8, w * 0.04, h * 0.1);
        signal(w * 0.8, h * 0.3, m * 0.06, col);
        dancer(ctx, w * 0.45, h * 0.88, m * 0.06, INK, bar);
        suv(ctx, w * 0.15, h * 0.9, m * 0.035, INK, { glass: DUSK[2], lights: 1 });
      } else if (a === 1) {
        // own feet on the crosswalk stripes, stepping each beat
        street(0);
        ctx.fillStyle = mix(SILVER, ROAD, 0.4);
        for (let k = 0; k < 6; k++) ctx.fillRect(0, h * (k / 6) + h * 0.03, w, h * 0.09);
        const st = Math.sin(bar * Math.PI);
        for (const sd of [-1, 1]) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = m * 0.07;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + sd * m * 0.1 + sd * st * m * 0.05, h * 0.7 - (sd * st > 0 ? beat * m * 0.04 : 0));
          ctx.lineTo(w * 0.5 + sd * m * 0.05, -10);
          ctx.stroke();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + sd * m * 0.1 + sd * st * m * 0.05, h * 0.76 - (sd * st > 0 ? beat * m * 0.04 : 0), m * 0.05, m * 0.1, sd * 0.2, 0, TAU);
          ctx.fill();
        }
      } else if (a === 2) {
        // the signal close, its colour washing the frame
        const c = { g: '#7affc0', y: '#ffd36a', r: '#ff6a6a' }[col];
        sky(h);
        ctx.fillStyle = mix(c, INK, 0.7, 0.5);
        ctx.fillRect(0, 0, w, h);
        signal(w * 0.42, h * 0.75, m * 0.25, col);
        dancer(ctx, w * 0.78, h * 1.05, m * 0.1, INK, bar);
      } else {
        // the SUV's open door, the stereo light, the ronin spinning past it
        boulevard(0);
        suv(ctx, w * 0.3, h * 0.84, m * 0.05, INK, { glass: '#ff8ac0', lights: 1 });
        dancer(ctx, w * 0.62, h * 0.88, m * 0.065, INK, bar);
      }
    }

    if (ch === 7) {
      // up the hill: switchbacks, the city falling away below
      const a = ang % 3, climb = smooth(0, 1, u);
      if (a === 0) {
        sky(h * 0.5);
        below(1);
        hill(mix(ROAD, INK, 0.3));
        ctx.strokeStyle = mix(SILVER, ROAD, 0.5);
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        for (let k = 0; k <= 40; k++) {
          const q = k / 40;
          ctx.lineTo(w * (0.2 + 0.5 * Math.abs(((q * 3) % 2) - 1)), lerp(h, h * 0.75, q));
        }
        ctx.stroke();
        const q = (climb * 0.8 + E.u * 0.2) % 1;
        star(w * (0.2 + 0.5 * Math.abs(((q * 3) % 2) - 1)), lerp(h, h * 0.75, q), m * 0.006, '#fff6e0');
      } else if (a === 1) {
        // driver's seat, the road tilted up, the sky filling the glass
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.sin(t * 0.5) * 0.08);
        ctx.translate(-w / 2, -h / 2);
        ahead(w * 0.5, h * 0.75, 0.4, false);
        ctx.restore();
        cab(0);
      } else {
        // side on, the SUV climbing past the last houses
        sky(h * 0.9);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.75);
        ctx.rotate(-0.18);
        ctx.fillStyle = ROAD;
        ctx.fillRect(-w, 0, w * 2, h);
        for (let k = 0; k < 5; k++) palm(((k * 0.3 - t * 0.12) % 1.5 + 1.5) % 1.5 * w - w * 0.75, 0, m * 0.4);
        suv(ctx, 0, -bob * m * 0.004, m * 0.05, INK, { glass: DUSK[2], lights: 1, spin: t * 4 });
        ctx.restore();
      }
    }

    if (ch === 8) {
      // CLIMAX: the lights of the whole city below; a flash on every bar; cuts every four beats
      const a = ang % 4, flash = Math.exp(-((bar / 4) % 1) * 10);
      if (a === 0) {
        sky(h * 0.56);
        below(1);
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.74, w * 0.42, h * 0.3);
        ctx.save();
        ctx.translate(-m * 0.008, 0);
        shooter(ctx, w * 0.24, h * 0.74, m * 0.07, '#e8a6c8', { dir: 1 });
        ctx.restore();
        shooter(ctx, w * 0.24, h * 0.74, m * 0.07, INK, { dir: 1, flash: flash * 0.5 });
      } else if (a === 1) {
        // the viewfinder: the city framed, the focus pulling in and out on the beat
        sky(h * 0.5);
        below(1);
        const fx = w * 0.14, fy = h * 0.12, fw = w * 0.72, fh = h * 0.72;
        ctx.fillStyle = 'rgba(7,10,28,0.85)';
        ctx.fillRect(0, 0, w, fy);
        ctx.fillRect(0, fy + fh, w, h - fy - fh);
        ctx.fillRect(0, fy, fx, fh);
        ctx.fillRect(fx + fw, fy, w - fx - fw, fh);
        ctx.strokeStyle = '#fff3fb';
        ctx.lineWidth = 1.5;
        const c = m * 0.05, hunt = (1 - beat) * m * 0.02;
        for (const [x, y, dx, dy] of [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx + fw, fy + fh, -1, -1], [fx, fy + fh, 1, -1]]) {
          ctx.beginPath(); ctx.moveTo(x + dx * c, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * c); ctx.stroke();
        }
        ctx.strokeRect(w * 0.5 - m * 0.04 - hunt, h * 0.7 - m * 0.03 - hunt, m * 0.08 + hunt * 2, m * 0.06 + hunt * 2);
        ctx.fillStyle = '#fff3fb';
        ctx.font = `${Math.round(m * 0.035)}px monospace`;
        ctx.fillText(`${String(36 - (Math.floor(bar / 4) % 36)).padStart(2, '0')}`, fx + fw - m * 0.08, fy + fh + m * 0.05);
      } else if (a === 2) {
        // close on the camera at the eye, the flash bulb popping
        sky(h * 0.6);
        below(1);
        ctx.save();
        ctx.translate(w * 0.45, h * 1.2);
        bust(m * 0.25, INK);
        ctx.fillStyle = INK;
        ctx.fillRect(m * 0.1, -m * 0.68, m * 0.18, m * 0.12);
        ctx.restore();
        star(w * 0.45 + m * 0.26, h * 1.2 - m * 0.62, m * 0.01 + flash * m * 0.03, '#ffffff');
      } else {
        // the prints, fanned on the hood, a new one landing every bar
        sky(h * 0.5);
        below(0.8);
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.6, w, h * 0.4);
        const nprint = 1 + (Math.floor(bar / 4) % 6);
        for (let k = 0; k < nprint; k++) {
          ctx.save();
          const drop = k === nprint - 1 ? 1 - smooth(0, 1.2, bar % 4) : 0;
          ctx.translate(w * (0.25 + k * 0.1) + drop * w * 0.1, h * (0.75 + (k % 2) * 0.04) - drop * h * 0.5);
          ctx.rotate((rnd(k, 3) - 0.5) * 0.5 + drop * 1.5 + Math.sin(t * 0.7 + k) * 0.03);
          ctx.fillStyle = '#f4eef4';
          ctx.fillRect(-m * 0.07, -m * 0.06, m * 0.14, m * 0.13);
          ctx.fillStyle = '#100f2c';
          ctx.fillRect(-m * 0.06, -m * 0.05, m * 0.12, m * 0.09);
          for (let j = 0; j < 8; j++) {
            ctx.fillStyle = j % 3 ? '#ffe6b0' : '#ffb0d0';
            ctx.fillRect(-m * 0.06 + rnd(j + k * 9, 1) * m * 0.12, -m * 0.01 + rnd(j + k * 9, 2) * m * 0.05, 2, 2);
          }
          ctx.restore();
        }
      }
      // the whole frame blooms soft on each downbeat
      ctx.fillStyle = `rgba(255,220,240,${0.22 * down * en})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (ch === 9) {
      // camped on the hill: tailgate up, lying back, the city humming below
      const a = ang % 3;
      if (a === 0) {
        sky(h * 0.6);
        below(0.8);
        hill(ROAD);
        suv(ctx, w * 0.4, h * 0.75, m * 0.04, INK, { dir: -1, open: 1, glass: DUSK[2] });
        ctx.save();
        ctx.translate(w * 0.27, h * 0.71);
        ctx.rotate(-Math.PI / 2 + 0.1);
        walker(ctx, 0, 0, m * 0.03, INK);
        ctx.restore();
      } else if (a === 1) {
        // out of the open tailgate: the city framed, own boots crossed, one tapping
        sky(h * 0.55);
        below(0.8);
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.fillRect(0, 0, w * 0.07, h);
        ctx.fillRect(w * 0.93, 0, w * 0.07, h);
        ctx.fillRect(0, h * 0.82, w, h * 0.18);
        ctx.fillStyle = '#11142e';
        ctx.beginPath();
        ctx.ellipse(w * 0.42, h * 0.8, m * 0.05, m * 0.1, 0.3, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(w * 0.5, h * 0.82);
        ctx.rotate(-0.3 - bob * 0.15);
        ctx.beginPath();
        ctx.ellipse(0, -m * 0.08, m * 0.05, m * 0.1, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        // stars overhead, the last sparkles of the city at the bottom
        sky(h);
        for (let k = 0; k < 50; k++) {
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.3 + rnd(k, 2)) + k));
          ctx.fillStyle = `rgba(255,245,255,${tw})`;
          ctx.fillRect(rnd(k, 3) * w, rnd(k, 4) * h * 0.75, 2, 2);
        }
        city(h * 1.02, 0.5, 1);
        star(w * (0.2 + E.u * 0.6), h * (0.2 + E.u * 0.1), m * 0.004, '#ffffff');
      }
    }

    if (ch === 10) {
      // a hill above it all at first light: the SUV, the ronin sat beside it
      const a = ang % 3, mo = 0.2 + 0.8 * smooth(0, 1, u);
      if (a === 0) {
        sky(h * 0.6, mo);
        city(h * 0.7, 0.6, 1 - mo);
        hill(mix(ROAD, '#4a4a6a', mo * 0.5));
        suv(ctx, w * 0.36, h * 0.745, m * 0.035, INK, { dir: -1, open: 1, glass: mix(DUSK[3], '#ffe0c0', mo) });
        ctx.save();
        ctx.translate(w * 0.5, h * 0.75);
        ctx.scale(1, 0.72);
        ctx.rotate((bob - 0.5) * 0.03);
        walker(ctx, 0, 0, m * 0.05, INK);
        ctx.restore();
        star(w * 0.82, h * 0.52, m * 0.02 * mo, '#fff2d0');
      } else if (a === 1) {
        // close: the hat brim lifting toward the sun
        sky(h, mo);
        star(w * 0.75, h * 0.6, m * 0.03 * mo, '#fff2d0');
        ctx.save();
        ctx.translate(w * 0.38, h * 1.15);
        ctx.rotate(-0.05 * mo);
        bust(m * 0.2, INK);
        ctx.restore();
      } else {
        // wide: the whole basin in pastel haze
        sky(h * 0.62, mo);
        city(h * 0.75, 0.7, 1 - mo, -E.u * w * 0.02);
        ctx.fillStyle = mix('#100f2c', '#9aa0c8', mo * 0.6);
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
        star(w * 0.5, h * 0.62, m * 0.03 * mo, '#fff2d0');
      }
    }

    ctx.restore();

    // phrase changes: a long pastel flare slides across the frame
    const pb = pu * 16;
    if (pb < 1.2 && f.ph > 0) {
      const q = pb / 1.2, x = lerp(-w * 0.2, w * 1.2, q), y = h * (0.3 + 0.4 * rnd(f.ph, 5));
      const g = ctx.createLinearGradient(x - w * 0.4, 0, x + w * 0.4, 0);
      g.addColorStop(0, 'rgba(255,190,230,0)');
      g.addColorStop(0.5, `rgba(255,230,245,${0.45 * Math.sin(Math.PI * q)})`);
      g.addColorStop(1, 'rgba(255,190,230,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, y - m * 0.08, w, m * 0.16);
      ctx.fillStyle = `rgba(255,200,235,${0.12 * Math.sin(Math.PI * q)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // the soft-focus lens: everything blooms a little, more on the bar; edges go gauzy and pastel
    const C = ctx.canvas;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = clamp(0.25 + 0.15 * down * en, 0, 0.5);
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
