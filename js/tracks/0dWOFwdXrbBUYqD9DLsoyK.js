// BLEACH — BROCKHAMPTON. A tender, aching search: wanting to be loved and
// to feel like you matter, in a light so bright it washes everything out.
// STYLE: bleached, overexposed film. Highlights blow to white, colour fields
// (pale yellow, faded blue) bleed and halate, the frame breathes exposure;
// a warm light leak burns across between angles.
// STORY: the ronin lives out of the SUV and keeps photographing the world,
// and every picture comes back white. A wall of blank prints. They drive
// into the glare, sit alone by the water, and the light starts to crack.
// Someone walks out of the white toward them; the one photograph that
// finally holds colour has two people in it, and colour follows them home.
//   0 a white frame, shapes faint (title)    1 morning out of the tailgate
//   2 photographing the field: it bleaches   3 the wall of blank prints
//   4 driving into the sun                   5 alone by the water
//   6 the light cracks                       7 someone walks out of the glare
//   8 the photograph that holds (climax)     9 colour, and the drive home
import { rnd, clamp, mix, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.63, 0.72, 0.87];
const HEAT = [0.3, 0.35, 0.45, 0.45, 0.55, 0.5, 0.65, 0.75, 1, 0.45];
const RUN = [8, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });
const YEL = '#f8f59d', BLU = '#778baf', SAGE = '#ced9b8', SHADE = '#3b4256', ROSE = '#c77f73', SKIN = '#c9a07c';

export default {
  kind: '2d',
  look: { fg: '#2d3346', accent: '#4f6694', scrim: '#fffbe6' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(0.8) brightness(1.04)', type: 'sans', kick: 0.6 },
  acts: [
    act(1, 'You wake up in the back of the car. Too much light already.'),
    act(2, 'You keep pointing the camera at what you love.'),
    act(3, 'It all comes back too bright to read.'),
    act(4, 'So you drive toward the light, to see what it wants.'),
    act(5, 'Wanting to matter to someone. That is the whole ache.'),
    act(6, 'Then the brightness starts to give.'),
    act(7, 'Someone walks out of the white.'),
    act(8, 'One picture holds. You are not alone in it.'),
    act(9, 'The colour stays. It follows you home.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
    const run = every(f, RUN[ch]);
    const k = run.i, ru = run.u, since = bar - k * RUN[ch];
    const bob = bounce(f), step = (1 - bob);
    // how much colour has come back into the world
    const hue = ch < 6 ? 0 : ch === 6 ? 0.15 * u : ch === 7 ? 0.15 + 0.2 * u : ch === 8 ? 0.35 + 0.4 * u : 0.75 + 0.25 * u;

    const expose = (a, cx = w * 0.5, cy = h * 0.4) => {
      a = clamp(a * (1 - hue * 0.6));
      ctx.fillStyle = `rgba(255,253,240,${a})`;
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.7);
      g.addColorStop(0, `rgba(255,255,250,${clamp(a * 1.2)})`);
      g.addColorStop(1, 'rgba(255,255,250,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const field = (hor, top = YEL, low = SAGE, sky = BLU) => {
      const g = ctx.createLinearGradient(0, 0, 0, hor);
      g.addColorStop(0, sky);
      g.addColorStop(1, '#e8eef6');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, hor);
      const g2 = ctx.createLinearGradient(0, hor, 0, h);
      g2.addColorStop(0, top);
      g2.addColorStop(1, low);
      ctx.fillStyle = g2;
      ctx.fillRect(0, hor, w, h - hor);
    };
    const grass = (n, y0, y1, sway = 1, col = '#8a8a4a') => {
      ctx.strokeStyle = mix(YEL, col, 0.5, 0.6);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = rnd(i, 2) * w, y = lerp(y0, y1, rnd(i, 3)), l = m * (0.03 + 0.04 * (y - y0) / (y1 - y0 + 1));
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(t * 1.3 + i) * m * 0.012 * sway + step * m * 0.004, y - l);
      }
      ctx.stroke();
    };
    const sun = (x, y, r) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, 'rgba(255,253,230,0.8)');
      g.addColorStop(1, 'rgba(255,253,230,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    };
    const print = (x, y, pw, ph, rot, dev = 0, scene = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(40,40,60,0.18)';
      ctx.fillRect(-pw / 2 + 4, -ph / 2 + 5, pw, ph * 1.18);
      ctx.fillStyle = '#fffef6';
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph * 1.18);
      const ix = -pw * 0.44, iy = -ph * 0.44, iw = pw * 0.88, ih = ph * 0.88;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix, iy, iw, ih);
      ctx.clip();
      const g = ctx.createLinearGradient(0, iy, 0, iy + ih);
      g.addColorStop(0, BLU);
      g.addColorStop(0.6, '#f0d9a0');
      g.addColorStop(0.61, YEL);
      g.addColorStop(1, '#c9b46a');
      ctx.fillStyle = g;
      ctx.fillRect(ix, iy, iw, ih);
      if (scene === 1) {
        suv(ctx, ix + iw * 0.3, iy + ih * 0.88, iw * 0.035, SHADE, { glass: '#9fb0cc', open: 1 });
        walker(ctx, ix + iw * 0.6, iy + ih * 0.9, iw * 0.045, SHADE);
        walker(ctx, ix + iw * 0.7, iy + ih * 0.9, iw * 0.042, '#5b3a3a');
      } else {
        walker(ctx, ix + iw * (0.3 + 0.4 * rnd(scene, 3)), iy + ih * 0.9, iw * 0.04, SHADE);
      }
      ctx.fillStyle = `rgba(255,253,244,${1 - dev})`;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.restore();
      ctx.restore();
    };
    const hands = (x, y, s, col = SKIN) => {
      ctx.fillStyle = col;
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + d * s, y, s * 0.28, s * 0.4, d * 0.3, 0, TAU);
        ctx.fill();
      }
    };
    const breathe = 0.07 * Math.sin(t * 0.9) + 0.06 * beat * heat;
    const c = (n) => k % n;

    ctx.save();
    const zoom = 1 + 0.07 * ru * (0.4 + heat) + 0.02 * beat * heat;
    ctx.translate(w / 2 + Math.sin(t * 0.33) * m * 0.02, h / 2 + step * m * 0.004 * heat);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    if (ch === 0) {
      if (c(2) === 0) {
        field(h * 0.6);
        walker(ctx, w * (0.55 + 0.1 * ru), h * 0.66, m * 0.03, SHADE);
        expose(0.8 + breathe);
      } else {
        // eyes closed against it: warm lids, the sun a blot that drifts
        const g = ctx.createRadialGradient(w * (0.4 + 0.2 * ru), h * 0.45, 0, w * 0.5, h * 0.5, m);
        g.addColorStop(0, '#fff6dc');
        g.addColorStop(0.4, '#f3c39a');
        g.addColorStop(1, '#c77f73');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        expose(0.45 + breathe);
      }
    }

    if (ch === 1) {
      const a = c(3);
      if (a === 0) {
        // first person from the back of the SUV: boots, bedroll, the open tailgate full of white
        field(h * 0.5);
        grass(40, h * 0.55, h * 0.95);
        expose(0.55 + breathe, w * 0.5, h * 0.3);
        ctx.fillStyle = SHADE;
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.fillRect(0, 0, w * 0.12, h);
        ctx.fillRect(w * 0.88, 0, w * 0.12, h);
        ctx.fillRect(0, h * 0.8, w, h * 0.2);
        ctx.fillStyle = '#5d6683';
        ctx.fillRect(w * 0.12, h * 0.72, w * 0.76, h * 0.1);
        for (const d of [-1, 1]) {
          ctx.fillStyle = '#22273a';
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.12, h * 0.8 - (d > 0 ? step * m * 0.01 : 0), m * 0.06, m * 0.1, d * 0.2, 0, TAU);
          ctx.fill();
        }
      } else if (a === 1) {
        // wide: the SUV in a white field, gate up, the ronin stretching beside it
        field(h * 0.58);
        grass(60, h * 0.6, h);
        suv(ctx, w * 0.42, h * 0.8, m * 0.06, SHADE, { glass: '#c9d0de', open: 1 });
        ctx.save();
        ctx.translate(w * 0.62, h * 0.8);
        ctx.scale(1, 1 + 0.06 * Math.sin(t * 0.8));
        walker(ctx, 0, 0, m * 0.06, SHADE);
        ctx.restore();
        expose(0.5 + breathe, w * 0.8, h * 0.2);
      } else {
        // close: hands winding on the film, the lever clicking forward a beat at a time
        ctx.fillStyle = '#e6e2d2';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#2d3346';
        ctx.fillRect(w * 0.25, h * 0.35, w * 0.5, h * 0.32);
        ctx.fillStyle = '#9aa3b8';
        ctx.fillRect(w * 0.25, h * 0.35, w * 0.5, h * 0.06);
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.53, m * 0.11, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#e8eef6';
        ctx.beginPath();
        ctx.arc(w * 0.47, h * 0.5, m * 0.025, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(w * 0.68, h * 0.35);
        ctx.rotate(-0.2 - 0.6 * (Math.floor(bar) % 2 ? step : 0));
        ctx.fillStyle = '#9aa3b8';
        ctx.fillRect(0, -m * 0.012, m * 0.14, m * 0.024);
        ctx.restore();
        hands(w * 0.5, h * 0.7, m * 0.3);
        expose(0.3 + breathe);
      }
    }

    if (ch === 2) {
      const a = c(3);
      if (a === 0) {
        field(h * 0.55);
        grass(50, h * 0.6, h, 2);
        const flash = Math.exp(-((bar / 4) % 1) * 10);
        shooter(ctx, w * (0.2 + 0.25 * ru), h * 0.92, m * 0.09, SHADE, { dir: 1, flash: flash * 0.6 });
        expose(0.3 + flash * 0.4 + breathe);
      } else if (a === 1) {
        // through the viewfinder: the field, the focus ring hunting; on the bar it whites out
        field(h * 0.5, YEL, SAGE, '#8ea1c4');
        grass(70, h * 0.52, h, 1.6);
        ctx.fillStyle = '#4b5a3c';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(w * (0.3 + i * 0.22), h * 0.48, m * (0.07 + 0.02 * i), Math.PI, TAU);
          ctx.fill();
        }
        expose(0.2 + 0.45 * down + breathe);
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.fillRect(0, h * 0.88, w, h * 0.12);
        ctx.fillRect(0, 0, w * 0.14, h);
        ctx.fillRect(w * 0.86, 0, w * 0.14, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * (0.06 + 0.03 * Math.abs(Math.sin(t * 2))), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#f2d24a';
        ctx.fillRect(w * 0.42, h * 0.9, w * 0.16 * (0.5 + 0.5 * beat), 3);
      } else {
        // the instant print sliding out of the camera, white, and staying white
        ctx.fillStyle = '#dcd8c8';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = SHADE;
        ctx.fillRect(w * 0.2, h * 0.05, w * 0.6, h * 0.35);
        const out = smooth(0, 0.6, ru);
        print(w * 0.5, h * 0.4 + out * h * 0.25, m * 0.4, m * 0.32, 0.02 * Math.sin(t), 0.05, 2);
        ctx.fillStyle = SHADE;
        ctx.fillRect(w * 0.2, h * 0.05, w * 0.6, h * 0.3);
        hands(w * 0.5, h * 0.95, m * 0.28);
        expose(0.18 + breathe);
      }
    }

    if (ch === 3) {
      const a = c(3);
      if (a === 0) {
        // the wall of prints, pinned in rows; the camera pans along them; all blank
        ctx.fillStyle = '#e9e6d8';
        ctx.fillRect(0, 0, w, h);
        const pw = w * 0.13, ph = pw * 0.75, off = -ru * w * 0.3;
        for (let r = 0; r < 3; r++) for (let q = 0; q < 9; q++) {
          const n = r * 9 + q;
          print(off + w * 0.08 + q * pw * 1.15, h * 0.18 + r * ph * 1.5, pw, ph, (rnd(n, 6) - 0.5) * 0.1 + (n === Math.floor(bar) % 27 ? 0.05 * beat : 0), 0.12, n);
        }
        walker(ctx, w * lerp(0.2, 0.7, u), h * 1.02, m * 0.1, SHADE);
        expose(0.12 + breathe);
      } else if (a === 1) {
        // close: one print in their hands, turned to the light, tilted, nothing there
        ctx.fillStyle = '#d6d9cf';
        ctx.fillRect(0, 0, w, h);
        print(w * 0.5, h * 0.45, m * 0.7, m * 0.52, Math.sin(t * 0.7) * 0.08, 0.1 * Math.abs(Math.sin(t)), 3);
        hands(w * 0.5, h * 0.82, m * 0.38);
        expose(0.2 + breathe, w * 0.8, h * 0.1);
      } else {
        // the ronin's back to us, facing the wall; prints flutter on the beat
        ctx.fillStyle = '#efece0';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 14; i++) {
          const lift = (Math.floor(bar) + i) % 5 === 0 ? beat : 0;
          print(w * (0.05 + (i % 7) * 0.15), h * (0.2 + Math.floor(i / 7) * 0.28) - lift * m * 0.01, w * 0.11, w * 0.08, (rnd(i, 7) - 0.5) * 0.1 + lift * 0.1, 0.1, i);
        }
        walker(ctx, w * 0.5, h * 1.25, m * 0.3, SHADE);
        expose(0.1 + breathe);
      }
    }

    if (ch === 4) {
      const a = c(3);
      if (a === 0) {
        // the driver's seat, into the sun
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
          const z = (i / 8 + bar / 4) % 1, y = lerp(hor, h * 0.7, z * z);
          ctx.fillStyle = '#f4f1dd';
          ctx.fillRect(w * 0.5 - m * 0.003 * (1 + z * 5), y, m * 0.006 * (1 + z * 5), m * 0.015 * (1 + z * 3));
        }
        sun(w * 0.5, hor - m * 0.04, m * (0.07 + 0.02 * beat));
        expose(0.3 + 0.3 * ru + breathe, w * 0.5, hor);
        ctx.fillStyle = SHADE;
        ctx.fillRect(0, 0, w, h * 0.08);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.7); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.7); ctx.fill();
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
        const steer = Math.sin(t * 0.6) * 0.06;
        ctx.save();
        ctx.translate(w * 0.36, h * 0.92);
        ctx.rotate(steer);
        ctx.strokeStyle = '#22273a';
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(0, 0, m * 0.22, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
        ctx.fillStyle = SKIN;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(d * m * 0.19, -m * 0.12 - (d > 0 ? step * m * 0.008 : 0), m * 0.03, m * 0.04, 0, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
        ctx.fillStyle = '#fffef6';
        ctx.fillRect(w * 0.72, h * 0.72, m * 0.09, m * 0.07);
      } else if (a === 1) {
        // side on, low: the SUV crossing the bleached plain, the sun swallowing the road ahead
        field(h * 0.62, '#e2dca8', '#b7bf9e', '#9fb0cc');
        for (let i = 0; i < 10; i++) {
          const x = ((rnd(i, 4) * w - bar * m * 0.08) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
          ctx.fillStyle = 'rgba(80,90,70,0.4)';
          ctx.fillRect(x, h * 0.6, m * 0.006, -m * (0.03 + rnd(i, 5) * 0.05));
        }
        ctx.fillStyle = '#9a9c8e';
        ctx.fillRect(0, h * 0.78, w, h * 0.05);
        suv(ctx, w * 0.45, h * 0.8 - step * m * 0.004, m * 0.055, SHADE, { glass: '#c9d0de', spin: -bar * 2, lights: 0.4 });
        sun(w * 0.95, h * 0.6, m * (0.12 + 0.02 * beat));
        expose(0.35 + breathe, w * 0.95, h * 0.6);
      } else {
        // close: the empty passenger seat, a seatbelt swinging with the road
        ctx.fillStyle = '#4d5670';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fffdf0';
        ctx.fillRect(w * 0.55, h * 0.05, w * 0.45, h * 0.5);
        ctx.fillStyle = '#2e3448';
        ctx.beginPath();
        ctx.moveTo(w * 0.15, h);
        ctx.lineTo(w * 0.25, h * 0.2);
        ctx.quadraticCurveTo(w * 0.35, h * 0.12, w * 0.45, h * 0.2);
        ctx.lineTo(w * 0.55, h);
        ctx.fill();
        ctx.strokeStyle = '#1b1f2c';
        ctx.lineWidth = m * 0.03;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.15);
        ctx.quadraticCurveTo(w * (0.52 + 0.04 * Math.sin(bar * Math.PI)), h * 0.5, w * 0.48, h * 0.9);
        ctx.stroke();
        print(w * 0.36, h * 0.7, m * 0.14, m * 0.1, 0.3 + 0.05 * Math.sin(bar * Math.PI), 0.05, 4);
        expose(0.25 + breathe, w * 0.8, h * 0.2);
      }
    }

    if (ch === 5) {
      const a = c(3);
      const water = (hor) => {
        field(hor, '#a9b9d6', BLU);
        for (let i = 0; i < 9; i++) {
          const y = lerp(hor, h * 0.78, i / 9);
          ctx.strokeStyle = `rgba(255,255,255,${0.3 + 0.2 * (i === Math.floor(bar) % 9 ? beat : 0)})`;
          ctx.beginPath();
          ctx.moveTo(w * (0.1 + 0.1 * Math.sin(t * 0.5 + i)), y);
          ctx.lineTo(w * (0.6 + 0.1 * Math.sin(t * 0.5 + i)), y);
          ctx.stroke();
        }
      };
      if (a === 0) {
        water(h * 0.5);
        ctx.fillStyle = '#d8d0a0';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        suv(ctx, w * 0.25, h * 0.82, m * 0.05, SHADE, { glass: '#c9d0de', open: 1 });
        ctx.save();
        ctx.translate(w * 0.62, h * 0.84);
        ctx.scale(1, 0.72);
        walker(ctx, 0, 0, m * 0.05, SHADE);
        ctx.restore();
        expose(0.35 + breathe, w * 0.7, h * 0.45);
      } else if (a === 1) {
        // close: the hat against the bleached sea, turning a little toward nothing
        water(h * 0.3);
        expose(0.4 + breathe, w * 0.3, h * 0.3);
        ctx.save();
        ctx.translate(w * 0.55, h * 1.3);
        ctx.rotate(Math.sin(t * 0.4) * 0.05);
        walker(ctx, 0, 0, m * 0.33, SHADE);
        ctx.restore();
      } else {
        // their own feet in the shallows, rings going out on the beat
        ctx.fillStyle = '#a9b9d6';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 3; i++) {
          const r = ((bar + i / 3) % 1) * m * 0.45;
          ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - r / (m * 0.45))})`;
          ctx.lineWidth = 2;
          for (const d of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(w * 0.5 + d * m * 0.13, h * 0.7, r, r * 0.35, 0, 0, TAU);
            ctx.stroke();
          }
        }
        for (const d of [-1, 1]) {
          ctx.fillStyle = SKIN;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.13, h * 0.66, m * 0.06, m * 0.12, d * 0.15, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = SHADE;
        ctx.fillRect(w * 0.25, 0, w * 0.5, h * 0.3);
        expose(0.3 + breathe, w * 0.5, 0);
      }
    }

    if (ch === 6) {
      // the crack: whatever is on screen splits into bands that slide on the beat; colour leaks in
      const a = c(3);
      if (a === 0) {
        field(h * 0.5, '#a9b9d6', BLU);
        ctx.fillStyle = '#d8d0a0';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        suv(ctx, w * 0.3, h * 0.82, m * 0.06, SHADE, { glass: '#c9d0de', open: 1 });
        walker(ctx, w * 0.52, h * 0.84, m * 0.06, SHADE);
        expose(0.3 + breathe, w * 0.6, h * 0.5);
      } else if (a === 1) {
        // a blank print, and colour bleeding in at a crack across it
        ctx.fillStyle = '#e2e0d4';
        ctx.fillRect(0, 0, w, h);
        print(w * 0.5, h * 0.45, m * 0.75, m * 0.55, -0.04, 0.15 + 0.35 * ru, 5);
        ctx.strokeStyle = ROSE;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        for (let i = 0; i <= 12; i++) ctx.lineTo(w * (0.18 + i * 0.054), h * (0.4 + (rnd(i, 9) - 0.5) * 0.12 * (0.5 + beat)));
        ctx.stroke();
        expose(0.1 + breathe);
      } else {
        // the sky itself splitting: sun overhead, faded blue showing through the cracks
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#6f86b2');
        g.addColorStop(1, '#f6e7b8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        sun(w * 0.5, h * 0.3, m * 0.12);
        expose(0.5 - 0.3 * ru + breathe, w * 0.5, h * 0.3);
        walker(ctx, w * 0.5, h * 1.02, m * 0.1, SHADE);
      }
      const C = ctx.canvas, sx = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let i = 0; i < 6; i++) {
        const y = rnd(i, Math.floor(bar)) * h, bh = h * (0.03 + 0.06 * rnd(i, 9)), dx = (rnd(i, Math.floor(bar) + 3) - 0.5) * m * 0.1 * (0.3 + u) * (0.5 + beat);
        ctx.drawImage(C, 0, y * sx, C.width, bh * sx, dx * sx, y * sx, C.width, bh * sx);
      }
      ctx.restore();
    }

    if (ch === 7) {
      const a = c(3);
      if (a === 0) {
        // wide: a second shape forms in the glare and walks closer, a step a beat
        field(h * 0.55, '#e8dba8', '#c7c09a', '#8ea1c4');
        ctx.fillStyle = '#d8d0a0';
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        suv(ctx, w * 0.2, h * 0.82, m * 0.05, SHADE, { glass: '#c9d0de', open: 1 });
        walker(ctx, w * 0.38, h * 0.84, m * 0.06, SHADE);
        const near = smooth(0, 1, (u + ru) / 2);
        ctx.globalAlpha = 0.3 + 0.7 * near;
        walker(ctx, w * lerp(0.9, 0.6, near), h * lerp(0.7, 0.84, near) - step * m * 0.01, m * lerp(0.02, 0.058, near), '#6a4848');
        ctx.globalAlpha = 1;
        sun(w * 0.88, h * 0.55, m * 0.15);
        expose(0.3 + breathe, w * 0.88, h * 0.55);
      } else if (a === 1) {
        // first person: the glare, and the shape in it growing, a hand lifting to shade our eyes
        ctx.fillStyle = '#f7eed0';
        ctx.fillRect(0, 0, w, h);
        sun(w * 0.6, h * 0.35, m * 0.2);
        const near = smooth(0, 1, ru);
        walker(ctx, w * 0.6, h * lerp(0.6, 0.95, near), m * lerp(0.05, 0.16, near), mix('#6a4848', '#fffdf0', 0.5 - 0.4 * near));
        ctx.fillStyle = SKIN;
        ctx.beginPath();
        ctx.ellipse(w * 0.25, h * lerp(0.2, 0.05, near), m * 0.25, m * 0.1, 0.2, 0, TAU);
        ctx.fill();
        expose(0.25 + breathe, w * 0.6, h * 0.35);
      } else {
        // close on the sand: two long shadows reaching toward each other, one step per beat
        ctx.fillStyle = '#e7d9a8';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = 'rgba(150,130,90,0.3)';
          ctx.fillRect(rnd(i, 6) * w, rnd(i, 7) * h, 2, 2);
        }
        const reach = lerp(0.1, 0.35, ru) + step * 0.01;
        ctx.save();
        ctx.translate(w * (0.5 - reach), h * 0.7);
        ctx.rotate(-Math.PI / 2 + 0.25);
        walker(ctx, 0, 0, m * 0.11, 'rgba(59,66,86,0.55)');
        ctx.restore();
        ctx.save();
        ctx.translate(w * (0.5 + reach), h * 0.7);
        ctx.rotate(Math.PI / 2 - 0.25);
        walker(ctx, 0, 0, m * 0.11, 'rgba(106,72,72,0.55)');
        ctx.restore();
        expose(0.2 + breathe);
      }
    }

    if (ch === 8) {
      const a = c(4);
      if (a === 0) {
        // the two of them by the SUV, the camera up, the shutter on every bar
        field(h * 0.55, YEL, '#c9b46a', BLU);
        grass(40, h * 0.6, h);
        suv(ctx, w * 0.25, h * 0.84, m * 0.055, SHADE, { glass: '#9fb0cc', open: 1 });
        walker(ctx, w * 0.66, h * 0.86, m * 0.065, '#6a4848');
        const flash = Math.exp(-((bar / 4) % 1) * 10);
        shooter(ctx, w * 0.52, h * 0.86, m * 0.065, SHADE, { dir: 1, flash: flash * 0.5 });
        expose(0.15 + flash * 0.3 + breathe);
      } else if (a === 1) {
        // through the finder: both of them, in colour, for one bar
        field(h * 0.55, YEL, '#c9b46a', BLU);
        suv(ctx, w * 0.32, h * 0.86, m * 0.07, SHADE, { glass: '#9fb0cc', open: 1 });
        walker(ctx, w * 0.56, h * 0.88, m * 0.08, SHADE);
        walker(ctx, w * 0.66, h * 0.88 - step * m * 0.01, m * 0.076, '#6a4848');
        expose(0.1 + 0.35 * down);
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, w, h * 0.1);
        ctx.fillRect(0, h * 0.9, w, h * 0.1);
        ctx.fillRect(0, 0, w * 0.12, h);
        ctx.fillRect(w * 0.88, 0, w * 0.12, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w * 0.5, h * 0.45, w * 0.2, h * 0.4);
      } else if (a === 2) {
        // the two of them dancing in the field, the light catching the colour coming back
        field(h * 0.5, YEL, SAGE, '#7b92bd');
        grass(50, h * 0.55, h, 2);
        dancer(ctx, w * 0.42, h * 0.9, m * 0.08, SHADE, bar);
        dancer(ctx, w * 0.6, h * 0.9, m * 0.075, '#6a4848', bar + 1);
        for (let i = 0; i < 14; i++) {
          ctx.fillStyle = `rgba(${i % 2 ? '199,127,115' : '248,245,157'},${0.7 * beat})`;
          ctx.beginPath();
          ctx.arc(rnd(i, Math.floor(bar)) * w, h * (0.2 + rnd(i, Math.floor(bar) + 5) * 0.5), m * 0.01, 0, TAU);
          ctx.fill();
        }
        expose(0.12 + breathe);
      } else {
        // the print in their hands, developing: colour comes up a step every beat
        ctx.fillStyle = '#d6d9cf';
        ctx.fillRect(0, 0, w, h);
        const dev = clamp((Math.floor(since) + smooth(0, 0.4, since % 1)) / 4);
        print(w * 0.5, h * 0.45, m * 0.72, m * 0.52, Math.sin(t * 0.5) * 0.04, dev, 1);
        hands(w * 0.5, h * 0.84, m * 0.4);
      }
    }

    if (ch === 9) {
      const a = c(3);
      if (a === 0) {
        // the print on the dash, in full colour, the road ahead gentle now
        const hor = h * 0.42;
        field(hor, '#e6d28a', '#a6b585', '#6f86b2');
        ctx.fillStyle = '#8b8f86';
        ctx.beginPath();
        ctx.moveTo(w * 0.48, hor); ctx.lineTo(w * 0.52, hor); ctx.lineTo(w * 0.9, h * 0.7); ctx.lineTo(w * 0.1, h * 0.7);
        ctx.fill();
        for (let i = 0; i < 8; i++) {
          const z = (i / 8 + bar / 8) % 1, y = lerp(hor, h * 0.7, z * z);
          ctx.fillStyle = '#f4f1dd';
          ctx.fillRect(w * 0.5 - m * 0.003 * (1 + z * 5), y, m * 0.006 * (1 + z * 5), m * 0.015 * (1 + z * 3));
        }
        ctx.fillStyle = SHADE;
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
        ctx.fillRect(0, 0, w, h * 0.08);
        print(w * 0.7, h * 0.76, m * 0.2, m * 0.15, -0.1, 1, 1);
        ctx.fillStyle = '#6a4848';
        ctx.beginPath();
        ctx.ellipse(w * 0.9, h * 0.95, m * 0.05, m * 0.07, 0, 0, TAU);
        ctx.fill();
        expose(0.1 + breathe, w * 0.5, hor);
      } else if (a === 1) {
        // wide: the two by the open tailgate at dusk, colour all through the frame
        const g = ctx.createLinearGradient(0, 0, 0, h * 0.6);
        g.addColorStop(0, '#5d76a8');
        g.addColorStop(1, '#f1c48c');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b9a76a';
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
        suv(ctx, w * 0.45, h * 0.82, m * 0.07, SHADE, { glass: '#f1c48c', open: 1 });
        ctx.save();
        ctx.translate(w * 0.45 - m * 0.07 * 4.6, h * 0.82 - m * 0.07 * 1.1);
        ctx.scale(1, 0.75);
        walker(ctx, -m * 0.03, 0, m * 0.06, SHADE);
        walker(ctx, m * 0.05, 0, m * 0.058, '#6a4848');
        ctx.restore();
        expose(0.08 + 0.05 * Math.sin(t));
      } else {
        // the wall of prints again, and now every one of them is in colour
        ctx.fillStyle = '#efece0';
        ctx.fillRect(0, 0, w, h);
        const pw = w * 0.13, ph = pw * 0.75, off = -ru * w * 0.2;
        for (let r = 0; r < 3; r++) for (let q = 0; q < 9; q++) {
          const n = r * 9 + q, on = clamp((ru * 30 - n) / 3);
          print(off + w * 0.08 + q * pw * 1.15, h * 0.18 + r * ph * 1.5, pw, ph, (rnd(n, 6) - 0.5) * 0.1, on, n % 4 === 0 ? 1 : n);
        }
        expose(0.05 + breathe);
      }
    }
    ctx.restore();

    // halation: a hot spot that wanders over the emulsion, so the frame always breathes
    const hx = w * (0.5 + 0.42 * Math.sin(t * 0.8)), hy = h * (0.35 + 0.25 * Math.sin(t * 0.61 + 2));
    const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, m * 0.7);
    hg.addColorStop(0, `rgba(255,236,200,${0.2 + 0.05 * beat})`);
    hg.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, w, h);

    // the leak: a warm burn sweeps through on each new angle; new chapters fade up from white
    if (ch > 0 && u < 0.03) {
      ctx.fillStyle = `rgba(255,253,240,${0.5 * (1 - smooth(0, 0.03, u))})`;
      ctx.fillRect(0, 0, w, h);
    } else if (k > 0 && since < 0.8) {
      const x = lerp(-0.4, 1.4, smooth(0, 0.8, since)) * w;
      const g = ctx.createLinearGradient(x - w * 0.4, 0, x + w * 0.4, 0);
      g.addColorStop(0, 'rgba(255,170,90,0)');
      g.addColorStop(0.5, 'rgba(255,190,120,0.5)');
      g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    // the light pulses at the edges on the bar in the big moments
    const v = ctx.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    v.addColorStop(0, 'rgba(255,250,230,0)');
    v.addColorStop(1, `rgba(255,250,230,${0.25 + 0.2 * down * heat})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, w, h);
  },
};
