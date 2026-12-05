// Mad World — a quiet, aching distance from everyone going round in circles.
// STYLE: rain on glass over a grey wash; everything outside is soft, only the
// drops are sharp. Drawn on twelves. New phrases open as a black umbrella
// passes close in front of the lens.
// STORY: the ronin sits in the parked SUV in the rain, watching a city walk in
// circles. They step out and walk against the flow, get lost in the middle of
// it, and stop at a puddle long enough to see themselves. Something moves in
// the clouds; they raise the camera and catch the one patch of blue that
// opens. Back in the driver's seat, one sweep of the wiper clears a window
// onto it, and the photo stays on the dash.
//   0 the grey city in rain (title)        1 POV: driver's seat, hands on the wheel, wipers
//   2 the street: umbrellas pass the SUV   3 from above: rings of umbrellas
//   4 stepping out, walking the other way  5 lost in the middle; the rings close in
//   6 the puddle: standing still, reflected   7 looking up: the clouds begin to move
//   8 climax: the viewfinder, the blue opening   9 POV: the wiper clears an arc onto the blue
//   10 coda: the photo on the dash, the SUV pulling away
import { rnd, mix, walker, suv, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.42, 0.52, 0.62, 0.71, 0.85, 0.93];
const BLUE = '#33567c';

export default {
  kind: '2d',
  look: { fg: '#f0ece9', accent: '#8fb0d6', scrim: '#1e2128' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(0.55) contrast(1.05)', type: 'serif', kick: 0.5 },
  acts: [
    { at: 0.05, until: 0.135, text: 'From in here, everyone looks like they know where they are going.' },
    { at: 0.14, until: 0.235, text: 'The same faces, the same loop, every day.' },
    { at: 0.24, until: 0.325, text: 'Round and round. Nobody looks up.' },
    { at: 0.33, until: 0.415, text: 'Step out. Walk the other way.' },
    { at: 0.42, until: 0.515, text: 'In the middle of all of them, and alone.' },
    { at: 0.52, until: 0.615, text: 'Stand still long enough and you can see yourself.' },
    { at: 0.62, until: 0.705, text: 'Something up there is moving.' },
    { at: 0.71, until: 0.845, text: 'One small piece of blue. Keep it.' },
    { at: 0.85, until: 0.925, text: 'It is still raining. It is enough.' },
    { at: 0.93, until: 0.99, text: 'Keep it for the grey days.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, energy = 0.7 } = f;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const fast = ch === 8;
    const run = every(f, fast ? 4 : 8), k = run.i, rk = k % 4;
    const punch = 0.35 + 0.4 * energy; // a ballad: it breathes more than it hits
    const step = Math.abs(Math.sin(Math.PI * bar));

    const wash = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    const blot = (x, y, r, color, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, a));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // an umbrella from the side, walking: it bobs once per beat
    const brolly = (x, y, s, col, ph = 0) => {
      const b = Math.abs(Math.sin(Math.PI * bar + ph)) * s * 0.08;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y - s - b, s * 0.55, s * 0.22, 0, Math.PI, TAU);
      ctx.fill();
      ctx.fillRect(x - s * 0.02, y - s - b, s * 0.04, s * 0.3);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.17, y - s * 0.72 - b);
      ctx.lineTo(x + s * 0.17, y - s * 0.72 - b);
      ctx.lineTo(x + s * 0.2, y);
      ctx.lineTo(x - s * 0.2, y);
      ctx.fill();
    };
    // the soft city: blocks, lamps, umbrellas drifting past
    const city = (horizon, drift) => {
      for (let n = 0; n < 12; n++) {
        const bw = w * (0.08 + rnd(n, 1) * 0.1), bh = h * (0.2 + rnd(n, 2) * 0.35);
        ctx.fillStyle = `rgb(70 74 82 / ${0.35 + rnd(n, 3) * 0.3})`;
        ctx.fillRect(w * (n / 11) - bw / 2, horizon - bh, bw, bh + h);
      }
      for (let n = 0; n < 6; n++) blot(w * (0.1 + n * 0.17), horizon - h * 0.18, m * 0.06, '#e8d9b0', 0.35);
      for (let n = 0; n < 18; n++) {
        const sp = (0.04 + rnd(n, 4) * 0.05) * (n % 2 ? 1 : -1);
        const x = (((rnd(n, 5) + t * sp * drift) % 1) + 1) % 1 * w * 1.2 - w * 0.1;
        const y = horizon + h * (0.03 + rnd(n, 6) * 0.1);
        brolly(x, y + m * 0.03, m * 0.05, 'rgb(28 30 36 / 0.55)', n);
      }
    };
    const glass = (n0, skip) => {
      for (let n = 0; n < 160; n++) {
        const x = rnd(n, n0) * w;
        const runs = rnd(n, n0 + 1) < 0.18;
        let y = rnd(n, n0 + 2) * h;
        if (runs) y = ((rnd(n, n0 + 2) + t * (0.05 + rnd(n, n0 + 3) * 0.12)) % 1.1) * h;
        if (skip && skip(x, y)) continue;
        const r = m * (0.003 + rnd(n, n0 + 4) ** 2 * 0.012);
        if (runs) {
          ctx.strokeStyle = 'rgb(220 225 232 / 0.18)';
          ctx.lineWidth = r * 0.6;
          ctx.beginPath();
          ctx.moveTo(x, y - m * 0.08);
          ctx.lineTo(x + Math.sin(n) * 2, y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgb(20 22 28 / 0.35)';
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgb(240 242 245 / 0.55)';
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, TAU);
        ctx.fill();
      }
    };
    // rain, gusting sideways on each bar's downbeat
    const rain = (a) => {
      const gust = 0.006 + 0.012 * down;
      ctx.strokeStyle = `rgb(220 225 232 / ${a})`;
      ctx.lineWidth = 1;
      for (let n = 0; n < 120; n++) {
        const x = rnd(n, 30) * w * 1.2 - w * 0.1, y = ((rnd(n, 31) + t * 0.9) % 1) * h * 1.1 - h * 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * gust * 3, y + m * 0.04);
        ctx.stroke();
      }
    };
    const cam = (cx, cy, z, fn) => {
      const zz = z * (1 + 0.04 * run.u + 0.01 * beat * punch);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(zz, zz);
      ctx.translate(-cx - Math.sin(t * 0.3) * m * 0.02, -cy - Math.cos(t * 0.23) * m * 0.012);
      fn();
      ctx.restore();
    };
    // the inside of the SUV, seen from the driver's seat
    const cabin = (wiperAng, photo = 0) => {
      ctx.fillStyle = '#111317';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.12); ctx.quadraticCurveTo(w / 2, h * 0.06, 0, h * 0.12);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.08, 0); ctx.lineTo(w * 0.02, h); ctx.lineTo(0, h);
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.92, 0); ctx.lineTo(w * 0.98, h); ctx.lineTo(w, h);
      ctx.fill();
      ctx.fillRect(w * 0.46, h * 0.06, w * 0.008, h * 0.06);
      ctx.fillStyle = '#1b1e24';
      ctx.fillRect(w * 0.41, h * 0.11, w * 0.13, h * 0.06);
      ctx.fillStyle = 'rgb(120 128 140 / 0.5)';
      ctx.fillRect(w * 0.415, h * 0.118, w * 0.12, h * 0.045);
      ctx.save();
      ctx.translate(w * 0.36, h * 0.8);
      ctx.rotate(wiperAng);
      ctx.fillStyle = '#0b0c0f';
      ctx.fillRect(0, -m * 0.006, m * 0.62, m * 0.012);
      ctx.restore();
      ctx.fillStyle = '#16181d';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78); ctx.quadraticCurveTo(w / 2, h * 0.7, w, h * 0.78); ctx.lineTo(w, h); ctx.lineTo(0, h);
      ctx.fill();
      if (photo) {
        // the photo of the blue, propped on the dash
        ctx.save();
        ctx.translate(w * 0.62, h * 0.74);
        ctx.rotate(-0.08);
        ctx.fillStyle = '#e8e6e0';
        ctx.fillRect(-m * 0.08, -m * 0.1, m * 0.16, m * 0.18);
        ctx.fillStyle = BLUE;
        ctx.fillRect(-m * 0.07, -m * 0.09, m * 0.14, m * 0.13);
        ctx.fillStyle = '#a9cdf0';
        ctx.beginPath();
        ctx.arc(0, -m * 0.03, m * 0.035, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      const cx = w * 0.32, cy = h * 1.02, R = m * 0.36;
      ctx.strokeStyle = '#08090b';
      ctx.lineWidth = m * 0.04;
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#2a2420';
      for (const a of [Math.PI * 1.2, Math.PI * 1.8]) {
        // a finger lifting off the wheel on the beat
        const tap = a > 5 ? beat * m * 0.008 : 0;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * R, cy + Math.sin(a) * R - tap, m * 0.04, m * 0.028, a + 0.4, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = mix('#e8b860', '#e8b860', 0, 0.4 + 0.3 * beat);
      ctx.fillRect(w * 0.5, h * 0.8, m * 0.03, m * 0.008);
    };
    const wiperBeat = () => -Math.PI * (0.5 + 0.42 * Math.abs(Math.sin((bar / 2) * Math.PI)));

    // ---- the street: umbrellas walking past the parked SUV ----
    const street = ({ who = 'car', rx = 0.5, against = 0, close = 0 }) => {
      wash('#7b8189', '#4a4e56');
      city(h * 0.55, 0.6);
      ctx.fillStyle = '#3a3e45';
      ctx.fillRect(-w, h * 0.62, w * 3, h);
      // wet reflections of the lamps
      for (let n = 0; n < 6; n++) blot(w * (0.1 + n * 0.17), h * 0.75, m * 0.05, '#e8d9b0', 0.15);
      suv(ctx, w * 0.22, h * 0.8, m * 0.04, '#202329', { glass: '#5a616b' });
      if (who === 'car') {
        // a hat behind the side window
        ctx.fillStyle = '#0d0e10';
        ctx.beginPath();
        ctx.moveTo(w * 0.22 - m * 0.06, h * 0.8 - m * 0.11);
        ctx.lineTo(w * 0.22 - m * 0.035, h * 0.8 - m * 0.135);
        ctx.lineTo(w * 0.22 - m * 0.01, h * 0.8 - m * 0.11);
        ctx.fill();
      }
      // the crowd: two lanes, everyone on the same loop, one step a beat
      for (let n = 0; n < 12; n++) {
        const lane = n % 2, dir = lane ? 1 : -1, sp = 0.035 + rnd(n, 40) * 0.01;
        const x = ((((rnd(n, 41) + dir * bar * sp * 0.5) % 1) + 1) % 1) * w * 1.3 - w * 0.15;
        brolly(x, h * (0.78 + lane * 0.1), m * (0.09 + lane * 0.02), '#1d1f24', n);
      }
      if (who === 'walk') {
        // the ronin going against them, one step a beat, a shoulder bumped on the downbeat
        ctx.save();
        ctx.translate(w * rx, h * 0.86 - step * m * 0.012);
        ctx.rotate(-0.05 + down * 0.12 * against);
        walker(ctx, 0, 0, m * 0.06, '#0d0e10');
        ctx.restore();
      }
      if (who === 'stand') walker(ctx, w * rx, h * 0.86, m * 0.06, '#0d0e10');
      if (close) {
        // close umbrellas sliding across the lens
        for (let n = 0; n < 2; n++) {
          const x = ((((rnd(n, 50) + t * 0.08 * (n ? 1 : -1)) % 1) + 1) % 1) * w * 1.6 - w * 0.3;
          brolly(x, h * 1.5, m * 0.6, 'rgb(12 13 16 / 0.9)', n);
        }
      }
      rain(0.25);
    };

    // ---- from above: rings of umbrellas going round ----
    const above = ({ tight = 0, look = 0, both = 'car' }) => {
      ctx.fillStyle = '#5a5f67';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const cx = w * 0.5, cy = h * 0.5;
      for (let ring = 1; ring <= 5; ring++) {
        const R = m * 0.09 * ring * (1 - 0.35 * tight), count = 6 + ring * 4, sp = (ring % 2 ? 1 : -1) * (0.12 + 0.1 * tight) / ring;
        ctx.strokeStyle = 'rgb(255 255 255 / 0.06)';
        ctx.lineWidth = m * 0.03;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();
        for (let n = 0; n < count; n++) {
          // each umbrella steps forward on the beat rather than gliding
          const stepA = (Math.floor(bar) + smooth(0, 0.4, bar % 1)) * 0.08;
          const a = (n / count) * TAU + stepA * sp * 8;
          const x = cx + Math.cos(a) * R * 1.4, y = cy + Math.sin(a) * R;
          const up = look > 0 && rnd(n, ring + 70) < look;
          ctx.fillStyle = n === 3 && ring === 4 ? BLUE : up ? '#8a8e96' : '#23262c';
          ctx.beginPath();
          ctx.arc(x, y, m * 0.022 * (up ? 1 + 0.3 * beat : 1), 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgb(255 255 255 / 0.12)';
          ctx.lineWidth = 1;
          for (let q = 0; q < 4; q++) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(q * 1.57 + a) * m * 0.022, y + Math.sin(q * 1.57 + a) * m * 0.022);
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = '#16181d';
      ctx.fillRect(cx + m * 0.04, cy - m * 0.035, m * 0.11, m * 0.05);
      ctx.fillStyle = '#3a4048';
      ctx.fillRect(cx + m * 0.06, cy - m * 0.03, m * 0.06, m * 0.04);
      if (both !== 'car') {
        ctx.fillStyle = '#0d0e10';
        ctx.beginPath();
        ctx.arc(cx - m * 0.02, cy, m * 0.03 * (1 + 0.05 * beat), 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#2a2d33';
        ctx.beginPath();
        ctx.arc(cx - m * 0.02, cy, m * 0.006, 0, TAU);
        ctx.fill();
      }
      rain(0.15);
    };

    // ---- the puddle: standing at its edge, reflected ----
    const puddle = ({ blue = 0, shoot = 0 }) => {
      wash('#8a9098', '#5d626a');
      city(h * 0.45, 0.6);
      ctx.fillStyle = '#41454c';
      ctx.fillRect(-w, h * 0.45, w * 3, h);
      const px = w * 0.52, py = h * 0.62, s = m * 0.07;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(px, py + h * 0.14, w * 0.3, h * 0.13, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = mix('#9aa1aa', BLUE, blue);
      ctx.fillRect(0, 0, w, h);
      if (blue) blot(px, py + h * 0.2, m * 0.15 * blue, '#a9cdf0', 0.8);
      ctx.translate(px, py + h * 0.02);
      ctx.scale(1 + Math.sin(t * 2) * 0.01 + beat * 0.02, -1);
      ctx.globalAlpha = 0.7;
      walker(ctx, Math.sin(t * 3) * m * 0.003, 0, s, '#2a2d33');
      ctx.globalAlpha = 1;
      ctx.restore();
      // a drop lands in the puddle on each beat
      ctx.strokeStyle = 'rgb(255 255 255 / 0.4)';
      for (let n = 0; n < 4; n++) {
        const age = ((bar % 1) + n) / 4, at = f.n - n;
        ctx.lineWidth = 1.5 * (1 - age);
        ctx.beginPath();
        ctx.ellipse(px + (rnd(at, 8) - 0.5) * w * 0.4, py + h * 0.14 + (rnd(at, 9) - 0.5) * h * 0.12, m * 0.16 * age, m * 0.05 * age, 0, 0, TAU);
        ctx.stroke();
      }
      if (shoot) shooter(ctx, px, py, s, '#16181d', { dir: 1, flash: 0 });
      else walker(ctx, px, py, s, '#16181d');
      rain(0.25);
    };

    // ---- looking up: the cloud starts to move; the blue ----
    const sky = ({ open = 0, finder = 0, shutter = 8 }) => {
      wash('#8a9098', '#6a6f77');
      // clouds rolling over, faster as it opens
      for (let n = 0; n < 9; n++) {
        const x = ((rnd(n, 40) + t * (0.01 + 0.03 * open) * (n % 2 ? 1 : -1)) % 1 + 1) % 1 * w * 1.4 - w * 0.2;
        blot(x, h * rnd(n, 41) * 0.8, m * (0.15 + rnd(n, 42) * 0.2), n % 3 ? '#9aa0a8' : '#5e646c', 0.45 * (1 - open * 0.5));
      }
      blot(w * 0.55, h * 0.4, m * (0.05 + 0.5 * open) * (1 + 0.05 * beat * punch), BLUE, Math.min(1, open * 3));
      blot(w * 0.55, h * 0.4, m * (0.03 + 0.32 * open), '#5d8fc4', Math.min(1, open * 3));
      blot(w * 0.55, h * 0.4, m * (0.02 + 0.17 * open), '#a9cdf0', 0.9 * Math.min(1, open * 3));
      // light breaking through on each bar
      blot(w * 0.55, h * 0.4, m * (0.2 + 0.4 * open) * (1.3 - 0.3 * down), '#ffffff', 0.35 * down * open);
      // rooftops at the bottom of the frame, tilted up from the street
      ctx.fillStyle = '#3d4148';
      for (let n = 0; n < 8; n++) ctx.fillRect(w * (n / 8), h * (0.8 - rnd(n, 43) * 0.15), w / 8 + 1, h);
      if (finder) {
        const g = ctx.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, m * 0.9);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.85)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgb(240 240 240 / 0.8)';
        ctx.lineWidth = 1.5;
        const fw = w * 0.36, fh = h * 0.34, c = m * 0.04;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          ctx.beginPath();
          ctx.moveTo(w / 2 + sx * fw, h / 2 + sy * (fh - c));
          ctx.lineTo(w / 2 + sx * fw, h / 2 + sy * fh);
          ctx.lineTo(w / 2 + sx * (fw - c), h / 2 + sy * fh);
          ctx.stroke();
        }
        // focus ring pulling in on each beat
        ctx.beginPath();
        ctx.arc(w * 0.55, h * 0.4, m * (0.02 + 0.03 * (1 - (bar % 1))), 0, TAU);
        ctx.stroke();
        const click = (bar / shutter) % 1, flash = Math.exp(-click * shutter * 3) * Math.max(open, 0.3);
        if (flash > 0.03) {
          ctx.fillStyle = `rgba(255,255,255,${flash * 0.45})`;
          ctx.fillRect(0, 0, w, h);
        }
      }
      rain(0.12);
    };

    // ======== the chapters ========
    if (ch === 0) {
      // the grey street, slowly found by the lens
      cam(w * lerp(0.6, 0.45, u), h * 0.6, lerp(1.6, 1.05, smooth(0, 1, u)), () => street({ who: 'car' }));
    } else if (ch === 1) {
      // in the seat: wipers, the hands, the mirror, the street through the glass
      if (rk === 0 || rk === 2) {
        wash('#7b8189', '#555a62');
        city(h * 0.62, 1.5);
        // headlights crawling past beyond the glass
        for (let n = 0; n < 2; n++) blot(((t * 0.07 + n * 0.5) % 1) * w * 1.6 - w * 0.3, h * 0.6, m * 0.22, n ? '#e8d9b0' : '#d06050', 0.45);
        glass(1 + rk);
        cabin(wiperBeat());
      } else if (rk === 1) cam(w * 0.22, h * 0.72, 2.6, () => street({ who: 'car' }));
      else cam(w * 0.48, h * 0.14, 3.2, () => { wash('#7b8189', '#555a62'); city(h * 0.62, 1.5); glass(5); cabin(wiperBeat()); });
    } else if (ch === 2) {
      // the street: wide, close on the crowd, back through the windscreen, the hat behind glass
      if (rk === 0) cam(w / 2, h / 2, 1, () => street({ who: 'car' }));
      else if (rk === 1) cam(w * 0.6, h * 0.72, 2, () => street({ who: 'car', close: 1 }));
      else if (rk === 2) { wash('#7b8189', '#555a62'); city(h * 0.62, 2); for (let n = 0; n < 2; n++) blot(((t * 0.09 + n * 0.5) % 1) * w * 1.6 - w * 0.3, h * 0.62, m * 0.22, n ? '#e8d9b0' : '#d06050', 0.45); glass(9); cabin(wiperBeat()); }
      else cam(w * 0.2, h * 0.68, 3, () => street({ who: 'car' }));
    } else if (ch === 3) {
      // from above: the rings
      if (rk === 0 || rk === 2) cam(w / 2, h / 2, 1 + rk * 0.15, () => above({}));
      else if (rk === 1) cam(w * 0.62, h * 0.5, 2.6, () => above({}));
      else cam(w / 2, h / 2, 1, () => street({ who: 'car', close: 1 }));
    } else if (ch === 4) {
      // stepping out and walking the other way
      const rx = lerp(0.3, 0.75, u);
      if (rk === 0) cam(w / 2, h / 2, 1, () => street({ who: 'walk', rx, against: 1 }));
      else if (rk === 1) cam(w * rx, h * 0.76, 2.8, () => street({ who: 'walk', rx, against: 1, close: 1 }));
      else if (rk === 2) cam(w / 2, h / 2, 1.2, () => above({ both: 'out' }));
      else cam(w * rx, h * 0.8, 1.6, () => street({ who: 'walk', rx, against: 1 }));
    } else if (ch === 5) {
      // lost in the middle: the rings tighten, everyone close and faceless
      const tight = smooth(0, 1, u);
      if (rk === 0) cam(w / 2, h / 2, 1.1, () => above({ tight, both: 'out' }));
      else if (rk === 1) cam(w * 0.5, h * 0.7, 2.4, () => street({ who: 'stand', rx: 0.5, close: 1 }));
      else if (rk === 2) cam(w * 0.48, h * 0.5, 2.2 + tight, () => above({ tight, both: 'out' }));
      else cam(w / 2, h / 2, 1, () => street({ who: 'stand', rx: 0.5, close: 1 }));
    } else if (ch === 6) {
      // the puddle: still, and reflected
      if (rk === 0) cam(w / 2, h / 2, 1, () => puddle({}));
      else if (rk === 1) cam(w * 0.52, h * 0.78, 2.6, () => puddle({}));
      else if (rk === 2) cam(w * 0.52, h * 0.5, 2.4, () => puddle({}));
      else cam(w / 2, h / 2, 1.1, () => above({ both: 'out' }));
    } else if (ch === 7) {
      // looking up: the clouds begin to roll; the camera comes up
      const open = smooth(0, 1, u) * 0.25;
      if (rk === 0) sky({ open });
      else if (rk === 1) cam(w * 0.52, h * 0.55, 2.2, () => puddle({ shoot: 1, blue: open }));
      else if (rk === 2) cam(w * 0.55, h * 0.4, 1.6, () => sky({ open }));
      else cam(w / 2, h / 2, 1.1, () => above({ both: 'out', look: u * 0.4 }));
    } else if (ch === 8) {
      // climax: through the viewfinder the blue opens; the shutter on every bar; the crowd stops and looks up
      const open = 0.25 + smooth(0, 0.8, u) * 0.75;
      const r5 = k % 5;
      if (r5 === 0 || r5 === 2) sky({ open, finder: 1, shutter: 4 });
      else if (r5 === 1) cam(w * 0.52, h * 0.55, 2.4, () => puddle({ shoot: 1, blue: open }));
      else if (r5 === 3) cam(w / 2, h / 2, 1 + u * 0.4, () => above({ both: 'out', look: 0.4 + 0.6 * u }));
      else cam(w * 0.55, h * 0.4, 2.6, () => sky({ open, finder: 1, shutter: 4 }));
    } else if (ch === 9) {
      // back in the seat: the wiper makes one slow sweep and leaves a clean arc onto the blue
      const sweep = smooth(0.05, 0.45, u);
      const ang = -Math.PI * lerp(0.92, 0.08, sweep);
      const scene = () => {
        wash('#8a9098', '#5d626a');
        blot(w * 0.5, h * 0.25, m * 0.45 * (1 + 0.04 * beat), BLUE, 0.9);
        blot(w * 0.5, h * 0.25, m * 0.22, '#9cc0e4', 0.7);
        for (let n = 0; n < 2; n++) blot(((t * 0.06 + n * 0.5) % 1) * w * 1.6 - w * 0.3, h * (0.2 + n * 0.15), m * 0.3, '#9aa0a8', 0.5);
        city(h * 0.62, 0.8);
        for (let n = 0; n < 2; n++) blot(((t * 0.09 + n * 0.5) % 1) * w * 1.6 - w * 0.3, h * 0.62, m * 0.2, n ? '#e8d9b0' : '#d06050', 0.4);
        const ox = w * 0.36, oy = h * 0.8, L = m * 0.62;
        glass(7, (x, y) => {
          const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
          return d < L && a < -Math.PI * 0.08 && a > ang;
        });
        cabin(ang, u > 0.6 ? 1 : 0);
      };
      if (rk === 3) cam(w * 0.5, h * 0.35, 1.8, scene);
      else scene();
    } else {
      // coda: the photo on the dash; the SUV pulls away into the rain
      if (rk === 0 || rk === 2) { wash('#8a9098', '#5d626a'); blot(w * 0.5, h * 0.25, m * 0.4, BLUE, 0.6); city(h * 0.62, 0.8); for (let n = 0; n < 2; n++) blot(((t * 0.09 + n * 0.5) % 1) * w * 1.6 - w * 0.3, h * 0.62, m * 0.2, n ? '#e8d9b0' : '#d06050', 0.4); glass(11); cabin(wiperBeat(), 1); }
      else if (rk === 1) cam(w * 0.62, h * 0.72, 3, () => { wash('#8a9098', '#5d626a'); city(h * 0.62, 0.8); glass(13); cabin(wiperBeat(), 1); });
      else {
        wash('#8a9098', '#5d626a');
        blot(w * 0.5, h * 0.2, m * 0.35, BLUE, 0.7);
        city(h * 0.62, 0.6);
        ctx.fillStyle = '#3a3e45';
        ctx.fillRect(0, h * 0.62, w, h);
        suv(ctx, w * lerp(0.4, 1.2, smooth(0, 1, run.u)), h * 0.86, m * 0.04, '#202329', { glass: '#5a616b', lights: 1, spin: -t * 6 });
        rain(0.2);
      }
    }

    // ======== editing ========
    // each phrase opens as a black umbrella passes close in front of the lens
    const into = f.pu * 16;
    if (ch > 0 && into < 1.2) {
      const e = into / 1.2, x = lerp(-0.6, 1.6, e) * w;
      ctx.fillStyle = '#0c0d10';
      ctx.beginPath();
      ctx.ellipse(x, h * 0.55, m * 0.9, m * 0.75, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.1)';
      ctx.lineWidth = 2;
      for (let q = 0; q < 6; q++) {
        ctx.beginPath();
        ctx.moveTo(x, h * 0.55);
        ctx.lineTo(x + Math.cos(q) * m * 0.9, h * 0.55 + Math.sin(q) * m * 0.75);
        ctx.stroke();
      }
    }
    // a soft grey dip on each cut
    if (ch > 0 && run.hit > 0.05) {
      ctx.fillStyle = `rgba(30,33,40,${0.4 * run.hit})`;
      ctx.fillRect(0, 0, w, h);
    }
    void clamp;
  },
};
