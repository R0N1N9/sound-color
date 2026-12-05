// Te Soñé — a sweet, swaying dream of someone; waking up still smiling.
// STYLE: a vintage tropical travel poster: flat colour bands, a big striped
// sun, stencilled palms, a cream border, everything clean-edged and printed.
// STORY: the ronin drives the coast road to the sea, camps with the tailgate
// up, photographs the last of the sun and falls asleep in the back. The dream
// turns the poster sun back on: someone walks up the beach, takes their hand,
// and the two of them dance until the sky starts to pale. Morning: one set of
// footprints, a photograph of the circle in the sand, and the ronin dances anyway.
//   0 the poster at dusk (title)        1 driving the coast road
//   2 camp: tailgate up, the last photo  3 POV: asleep in the back, the sea through the gate
//   4 the dream sun rises at night       5 someone up the beach; hands meet
//   6 dancing together                   7 faster, petals on the beat
//   8 the whole night at once (climax)   9 morning, alone, the footprints
//  10 dancing anyway by the SUV
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.6, 0.7, 0.85, 0.93];
// how many beats each chapter holds a framing: spacious, then busier, fastest at the climax
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8, 8];
const NIGHT = [0.55, 0.65, 0.75, 1, 0.85, 0.65, 0.45, 0.35, 0.25, 0, 0];
const CREAM = '#efe6c8', INK = '#1d2a3a', PARTNER = '#9c3f4f';

export default {
  kind: '2d',
  look: { fg: '#fff7e0', accent: '#f2a541', scrim: '#1d2a3a' },
  style: { fps: 12, overlay: 'halftone', grade: 'saturate(1.1)', type: 'caps', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Follow the coast until the road gives up.' },
    { at: 0.145, until: 0.225, text: 'Park by the water. Keep the last light.' },
    { at: 0.235, until: 0.315, text: 'The engine ticks. The sea keeps the time.' },
    { at: 0.325, until: 0.405, text: 'Then the dream turns the lights back on.' },
    { at: 0.415, until: 0.495, text: 'Someone walking up the sand, as if expected.' },
    { at: 0.505, until: 0.595, text: 'Your feet already know their steps.' },
    { at: 0.605, until: 0.695, text: 'Do not let the night end yet.' },
    { at: 0.705, until: 0.845, text: 'Hold on. It is already getting light.' },
    { at: 0.855, until: 0.925, text: 'One set of footprints. A circle anyway.' },
    { at: 0.935, until: 0.995, text: 'Gone with the night. Dance like they were here.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = f.energy ?? 0.8;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const run = every(f, CADENCE[ch]);
    const fr = run.i + ch; // which framing of this chapter is on screen
    let night = NIGHT[ch];
    if (ch === 2) night = lerp(0.6, 0.95, u);
    if (ch === 8) night = lerp(0.3, 0.05, smooth(0.3, 1, u));
    const fig = mix(INK, '#0c1020', night);
    const hop = beat * E; // what lands on every beat

    // ---------- the poster world ----------
    const bands = [['#f6c06a', '#2c2f5e'], ['#f29b5c', '#463e7a'], ['#e9706a', '#6b4f8a']];
    const sky = (rise, sunPulse = 0) => {
      bands.forEach(([day, dark], k) => {
        ctx.fillStyle = mix(day, dark, night);
        ctx.fillRect(-w, (h * 0.55 * k) / 3, w * 3, (h * 0.55) / 3 + 1);
      });
      // stars at night, twinkling on the beat
      if (night > 0.4) {
        for (let n = 0; n < 40; n++) {
          const a = (night - 0.4) * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + n))) * (n % 4 === f.n % 4 ? 1 + beat : 1);
          ctx.fillStyle = `rgba(255,240,200,${clamp(a)})`;
          ctx.fillRect(rnd(n, 1) * w, rnd(n, 2) * h * 0.45, 2, 2);
        }
      }
      const sx = w * 0.62, sy = h * lerp(0.62, 0.3, rise), R = m * (0.2 + 0.015 * beat + 0.03 * sunPulse);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w, 0, w * 3, h * 0.56);
      ctx.clip();
      ctx.fillStyle = mix('#ffe08a', '#c9b37a', night * 0.6);
      ctx.beginPath();
      ctx.arc(sx, sy, R, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(bands[1][0], bands[1][1], night);
      for (let k = 0; k < 5; k++) ctx.fillRect(sx - R, sy + R * (0.15 + k * 0.17) + ((t * 6) % 3), R * 2, R * (0.04 + k * 0.02));
      // printed rays turning slowly, a notch per beat
      if (sunPulse > 0) {
        ctx.strokeStyle = mix('#ffe08a', '#ffffff', 0.3, 0.5 * sunPulse);
        ctx.lineWidth = m * 0.012;
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU + f.n * 0.13 + t * 0.05;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * R * 1.15, sy + Math.sin(a) * R * 1.15);
          ctx.lineTo(sx + Math.cos(a) * R * (1.5 + 0.3 * beat), sy + Math.sin(a) * R * (1.5 + 0.3 * beat));
          ctx.stroke();
        }
      }
      ctx.restore();
    };
    const sea = (speed = 1) => {
      const seaTop = h * 0.56;
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = mix(['#2f8fa3', '#25788c', '#1d6176', '#164c5e'][k], '#13233f', night);
        ctx.fillRect(-w, seaTop + k * h * 0.045, w * 3, h * 0.045 + 1);
        ctx.fillStyle = mix(CREAM, '#7d86a8', night);
        for (let n = 0; n < 12; n++) {
          const x = (((n * w) / 8 + t * m * 0.03 * (k + 1) * speed + k * 37) % (w * 1.5)) - w * 0.25;
          const cap = 1 + 0.6 * beat * (k === 3 ? 1 : 0.4);
          ctx.beginPath();
          ctx.ellipse(x, seaTop + k * h * 0.045 + 2, m * 0.02 * cap, m * 0.004 * cap, 0, 0, TAU);
          ctx.fill();
        }
      }
    };
    const sand = () => {
      ctx.fillStyle = mix('#efc98a', '#5a5170', night);
      ctx.beginPath();
      ctx.moveTo(-w, h * 0.74);
      ctx.quadraticCurveTo(w * 0.5, h * 0.7, w * 2, h * 0.76);
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(-w, h * 2);
      ctx.fill();
    };
    // stencilled palm, fronds nodding on the beat
    const palm = (x, base, s, lean) => {
      ctx.strokeStyle = ctx.fillStyle = fig;
      ctx.lineWidth = s * 0.06;
      ctx.lineCap = 'round';
      const tx = x + lean * s, ty = base - s;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + lean * s * 0.2, base - s * 0.5, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 1.4 + k) * 0.06 + hop * 0.08;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 - s * 0.05, tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.5 + s * 0.12);
        ctx.lineTo(tx + Math.cos(a) * s * 0.22, ty + Math.sin(a) * s * 0.22);
        ctx.fill();
      }
    };
    const palms = () => {
      palm(w * 0.1, h * 0.8, m * 0.5, 0.25);
      palm(w * 0.93, h * 0.82, m * 0.42, -0.2);
    };
    // the ronin walking: one step on every beat
    const stride = (x, y, s, color, dir = 1) => {
      const b = Math.abs(Math.sin(Math.PI * bar));
      ctx.save();
      ctx.translate(x, y - b * s * 0.25);
      ctx.scale(dir, 1);
      ctx.rotate(Math.sin(Math.PI * bar) * 0.05);
      walker(ctx, 0, 0, s, color);
      ctx.restore();
      ctx.fillStyle = color;
      for (const d of [-1, 1]) {
        const lift = Math.max(0, Math.sin(Math.PI * bar) * d);
        ctx.beginPath();
        ctx.ellipse(x + d * s * 0.35 + lift * s * 0.3 * dir, y - lift * s * 0.35, s * 0.32, s * 0.14, 0, 0, TAU);
        ctx.fill();
      }
    };
    const pair = (cx, y, s, fade, spin = 0) => {
      const step = Math.sin(bar * Math.PI) * m * 0.02;
      dancer(ctx, cx - s * 1.1 + step, y, s, fig, bar / 2 + spin);
      ctx.save();
      ctx.globalAlpha *= fade;
      ctx.translate(cx + s * 1.1 - step, 0);
      ctx.scale(-1, 1);
      dancer(ctx, 0, y, s * 0.96, mix(PARTNER, INK, 0.2), bar / 2 + 0.5 + spin);
      ctx.restore();
    };
    const ring = (cx, cy, r, count, color) => {
      ctx.fillStyle = color;
      for (let n = 0; n < count; n++) {
        const a = (n / 24) * TAU;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.22, m * 0.008, m * 0.004, a, 0, TAU);
        ctx.fill();
      }
    };
    // a camera move on the printed world: zoom toward (fx, fy) with a drift and a bob on the beat
    const view = (z, fx, fy, drift = 0.025) => {
      ctx.translate(w / 2, h / 2 + hop * m * 0.006);
      ctx.scale(z * (1 + drift * Math.sin(t * 0.4)), z * (1 + drift * Math.sin(t * 0.4)));
      ctx.translate(-fx - Math.sin(t * 0.45) * m * 0.06, -fy - Math.cos(t * 0.35) * m * 0.02);
    };
    const finder = (shutter) => {
      const fx = w * 0.12, fy = h * 0.12, fw = w * 0.76, fh = h * 0.7;
      ctx.fillStyle = 'rgba(8,9,14,0.9)';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(fx, fy, fw, fh);
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,247,224,0.85)';
      ctx.lineWidth = 2;
      const c = m * 0.05;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = fx + sx * fw, y = fy + sy * fh, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(x, y + dy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + dx * c, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w / 2, fy + fh / 2, m * (0.05 + 0.01 * beat), 0, TAU);
      ctx.stroke();
      ctx.fillStyle = CREAM;
      ctx.font = `${m * 0.03}px monospace`;
      ctx.fillText(`${String(12 + (f.n >> 2) % 24).padStart(2, '0')}/36`, fx + m * 0.02, fy + fh + m * 0.05);
      if (shutter > 0) {
        ctx.fillStyle = `rgba(10,10,14,${0.85 * shutter})`;
        ctx.fillRect(fx, fy, fw, fh * shutter * 0.5);
        ctx.fillRect(fx, fy + fh * (1 - shutter * 0.5), fw, fh * shutter * 0.5);
      }
    };
    // a printed flock of gulls crossing the sky, wings beating on the beat
    const gulls = () => {
      ctx.strokeStyle = fig;
      ctx.lineWidth = m * 0.006;
      for (let n = 0; n < 7; n++) {
        const x = ((t * m * 0.12 + n * m * 0.09 + rnd(n, 7) * m * 0.1) % (w * 1.6)) - w * 0.3, y = h * (0.12 + 0.18 * rnd(n, 8)) + Math.sin(t + n) * m * 0.02;
        const flap = (Math.sin(Math.PI * bar + n) * 0.5 + 0.5) * m * 0.02;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.03, y - flap);
        ctx.quadraticCurveTo(x - m * 0.012, y - m * 0.012, x, y);
        ctx.quadraticCurveTo(x + m * 0.012, y - m * 0.012, x + m * 0.03, y - flap);
        ctx.stroke();
      }
    };
    const beach = (rise, sunPulse) => {
      sky(rise, sunPulse);
      if (night < 0.5) gulls();
      sea();
      sand();
    };

    ctx.save();
    if (ch === 0) {
      // the poster at dusk, pushing in slowly
      view(1 + 0.2 * u, w * lerp(0.5, 0.4, u), h * 0.6, 0.02);
      beach(0.12, 0);
      palms();
      suv(ctx, w * 0.3, h * 0.79, m * 0.04, fig, { glass: mix('#f6c06a', '#3a3a6a', night), lights: 0.6 });
    }

    if (ch === 1) {
      // the coast road: side-on drive, the driver's seat, the cab, the wheel
      const k = fr % 4, roll = t * m * 0.9;
      if (k === 2) {
        // POV through the windscreen: road straight at the sea, palms flicking past on the beat
        sky(0.1, 0);
        sea(2);
        ctx.fillStyle = mix('#efc98a', '#5a5170', night);
        ctx.fillRect(0, h * 0.74, w, h);
        ctx.fillStyle = mix('#5b5560', '#2a2838', night);
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * 0.62);
        ctx.lineTo(w * 0.53, h * 0.62);
        ctx.lineTo(w * 0.95, h);
        ctx.lineTo(w * 0.05, h);
        ctx.fill();
        for (let n = 0; n < 6; n++) {
          const z = ((n / 6 + t * 0.5) % 1), y = h * 0.62 + h * 0.4 * z * z;
          ctx.fillStyle = CREAM;
          ctx.fillRect(w * 0.5 - z * m * 0.006, y, z * m * 0.012, z * m * 0.04);
        }
        const z = (bar % 1);
        palm(w * 0.5 + (f.n % 2 ? 1 : -1) * w * (0.08 + z * z * 0.6), h * (0.66 + z * 0.4), m * (0.15 + z * z * 1.1), 0);
        ctx.fillStyle = '#121624';
        ctx.fillRect(0, h * 0.84, w, h);
        ctx.save();
        ctx.translate(w * 0.36, h * 1.05);
        ctx.rotate(Math.sin(t * 0.8) * 0.08);
        ctx.strokeStyle = '#0a0d16';
        ctx.lineWidth = m * 0.04;
        ctx.beginPath();
        ctx.arc(0, 0, m * 0.32, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.fillStyle = '#5b4a5c';
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * m * 0.27, -m * 0.17 + (d > 0 ? beat * m * 0.01 : 0), m * 0.035, m * 0.05, d * 0.5, 0, TAU); ctx.fill(); }
        ctx.restore();
        // a little dash hula figure nodding on every beat
        ctx.fillStyle = PARTNER;
        ctx.save();
        ctx.translate(w * 0.72, h * 0.84);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.4);
        ctx.fillRect(-m * 0.008, -m * 0.06, m * 0.016, m * 0.06);
        ctx.beginPath();
        ctx.arc(0, -m * 0.07, m * 0.014, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        const zoom = [1, 2.4, 0, 3.4][k], focusX = [w * 0.5, w * 0.5, 0, w * 0.5 + m * 0.11][k], focusY = [h * 0.55, h * 0.73, 0, h * 0.8][k];
        view(zoom, focusX, focusY, 0.01);
        beach(0.1, 0);
        // palms scrolling past behind the road
        for (let n = 0; n < 6; n++) {
          const x = ((n * w * 0.4 - roll * 0.6) % (w * 2.4) + w * 2.4) % (w * 2.4) - w * 0.7;
          palm(x, h * 0.78, m * (0.35 + 0.12 * rnd(n, 4)), 0.15 * (rnd(n, 5) - 0.5));
        }
        ctx.fillStyle = mix('#5b5560', '#2a2838', night);
        ctx.fillRect(-w, h * 0.8, w * 3, h * 0.05);
        ctx.fillStyle = CREAM;
        for (let n = -2; n < 14; n++) ctx.fillRect(((n * w * 0.15 - roll) % (w * 1.8)) + w * 0.3, h * 0.822, w * 0.05, h * 0.006);
        const bump = Math.abs(Math.sin(bar * Math.PI)) * m * 0.004 * E;
        suv(ctx, w * 0.5, h * 0.82 - bump, m * 0.045, fig, { glass: mix('#f6c06a', '#3a3a6a', night), spin: t * 9, lights: 0.7 });
        // the ronin's hat in the driver's window
        ctx.fillStyle = fig;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - m * 0.04, h * 0.82 - bump - m * 0.122);
        ctx.lineTo(w * 0.5 - m * 0.018, h * 0.82 - bump - m * 0.142 - beat * m * 0.004);
        ctx.lineTo(w * 0.5 + m * 0.004, h * 0.82 - bump - m * 0.122);
        ctx.fill();
        // sand kicked off the back wheel
        for (let n = 0; n < 8; n++) {
          const life = (t * 2 + n / 8) % 1;
          ctx.fillStyle = mix('#efc98a', '#5a5170', night, 1 - life);
          ctx.fillRect(w * 0.5 - m * 0.13 - life * m * 0.2, h * 0.8 - Math.sin(life * Math.PI) * m * 0.04, 3, 3);
        }
      }
    }

    if (ch === 2) {
      // camp: tailgate up, the ronin photographs the last of the sun
      const k = fr % 4, shutter = Math.exp(-((bar % 4) * 6));
      if (k === 2) {
        view(1.8, w * 0.62, h * 0.5, 0.02);
        beach(0.15 - 0.1 * u, 0);
        ctx.restore();
        ctx.save();
        finder(shutter);
      } else {
        const zoom = [1, 2.5, 0, 3.2][k], focusX = [w * 0.5, w * 0.48, 0, w * 0.16][k], focusY = [h * 0.55, h * 0.7, 0, h * 0.66][k];
        view(zoom, focusX, focusY);
        beach(0.15 - 0.1 * u, 0);
        palms();
        suv(ctx, w * 0.24, h * 0.79, m * 0.04, fig, { glass: '#f6d08a', open: 1 });
        // a lamp hung from the open tailgate, swinging on the beat
        const sw = Math.sin(bar * Math.PI) * 0.35;
        const lx = w * 0.24 - m * 0.04 * 5.4, ly = h * 0.79 - m * 0.04 * 4.1;
        ctx.strokeStyle = fig;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.sin(sw) * m * 0.04, ly + Math.cos(sw) * m * 0.04);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,214,120,${0.7 + 0.3 * beat})`;
        ctx.beginPath();
        ctx.arc(lx + Math.sin(sw) * m * 0.04, ly + Math.cos(sw) * m * 0.04, m * (0.008 + 0.003 * beat), 0, TAU);
        ctx.fill();
        shooter(ctx, w * 0.48, h * 0.8, m * 0.04, fig, { dir: 1, flash: 0.6 * shutter });
      }
    }

    if (ch === 3) {
      // asleep in the back: the sea through the open gate, against the camp from outside
      const k = fr % 3;
      if (k === 0 || k === 2) {
        const breathe = Math.sin(t * 0.9) * m * 0.004;
        view(k === 2 ? 1.5 : 1.2, w * 0.5, h * 0.5, 0.05);
        sky(0.05, 0);
        sea();
        sand();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = '#0a0d18';
        const ix = w * 0.2, iy = h * 0.18 + breathe, iw = w * 0.6, ih = h * 0.5;
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.roundRect(ix, iy, iw, ih, m * 0.04);
        ctx.fill('evenodd');
        ctx.fillStyle = '#05070e';
        ctx.fillRect(ix - m * 0.02, iy - m * 0.03, iw + m * 0.04, m * 0.04);
        const sw = Math.sin(bar * Math.PI) * m * 0.006;
        ctx.fillStyle = `rgba(242,196,106,${0.6 + 0.3 * beat})`;
        ctx.beginPath();
        ctx.arc(ix + iw * 0.15 + sw, iy + m * 0.05, m * 0.012, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#3b2f4a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 1.02 + breathe, w * 0.26, h * 0.2, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = '#4b3c5c';
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * w * 0.06, h * 0.86 + breathe - (d > 0 ? beat * m * 0.006 : 0), m * 0.05, m * 0.07, 0, 0, TAU);
          ctx.fill();
        }
        // little suns rising off the sleeper, one more on each beat
        for (let n = 0; n < 8; n++) {
          const life = ((bar + n * 2) / 16) % 1;
          ctx.fillStyle = `rgba(255,224,138,${(1 - life) * 0.9})`;
          ctx.beginPath();
          ctx.arc(w * 0.3 + Math.sin(n + t) * m * 0.03 + n * m * 0.02, h * 0.62 - life * h * 0.45, m * (0.006 + life * 0.02), 0, TAU);
          ctx.fill();
        }
      } else {
        view(1.6, w * 0.3, h * 0.7, 0.02);
        beach(0.02, 0);
        palms();
        suv(ctx, w * 0.3, h * 0.79, m * 0.04, fig, { glass: `rgba(255,214,120,${0.5 + 0.3 * beat})`, open: 1 });
        const g = ctx.createRadialGradient(w * 0.12, h * 0.68, 0, w * 0.12, h * 0.68, m * 0.2);
        g.addColorStop(0, `rgba(255,214,120,${0.35 + 0.2 * beat})`);
        g.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = g;
        ctx.fillRect(w * 0.12 - m * 0.2, h * 0.68 - m * 0.2, m * 0.4, m * 0.4);
      }
    }

    if (ch === 4) {
      // the dream: the striped sun rises at midnight; the ronin walks the sand toward it
      const rise = smooth(0, 0.9, u), k = fr % 4;
      const rx = w * lerp(0.2, 0.45, u);
      if (k === 2) {
        // own feet on the sand, footprints filling in behind
        ctx.fillStyle = mix('#efc98a', '#5a5170', night);
        ctx.fillRect(0, 0, w, h);
        ctx.translate(Math.sin(t * 0.7) * m * 0.1, 0);
        // ripples of sand drifting by
        ctx.strokeStyle = mix('#d9b277', '#4a4360', night);
        ctx.lineWidth = m * 0.012;
        for (let n = 0; n < 8; n++) {
          const y = ((n * h * 0.18 + bar * h * 0.05) % (h * 1.44)) - h * 0.2;
          ctx.beginPath();
          ctx.moveTo(-w * 0.2, y);
          ctx.quadraticCurveTo(w * 0.5, y - h * 0.06, w * 1.2, y);
          ctx.stroke();
        }
        for (let n = 0; n < 10; n++) {
          const y = ((n * h * 0.22 + bar * h * 0.11) % (h * 2.2)) - h * 0.6;
          ctx.fillStyle = mix('#c9a46a', '#3a3555', night);
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + (n % 2 ? 1 : -1) * m * 0.08, y, m * 0.035, m * 0.06, 0, 0, TAU);
          ctx.fill();
        }
        for (const d of [-1, 1]) {
          const lift = Math.max(0, Math.sin(Math.PI * bar) * d);
          ctx.fillStyle = '#0c1020';
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.09, h * 0.78 - lift * m * 0.12, m * 0.05, m * 0.09, 0, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = '#0c1020';
        ctx.beginPath();
        ctx.moveTo(w * 0.2, 0);
        for (let n = 0; n <= 10; n++) ctx.lineTo(w * (0.2 + n * 0.06), h * (0.12 + 0.02 * Math.sin(n * 2 + t * 3)));
        ctx.lineTo(w * 0.8, 0);
        ctx.fill();
        // the sun's glow sweeping across the sand
        ctx.fillStyle = `rgba(255,224,138,${0.15 + 0.1 * rise})`;
        ctx.fillRect(0, 0, w, h * 0.3);
      } else {
        const zoom = [1, 2.2, 0, 1.6][k], focusX = [w * 0.5, rx, 0, w * 0.62][k], focusY = [h * 0.55, h * 0.72, 0, h * 0.4][k];
        view(zoom, focusX, focusY);
        beach(rise, rise);
        palms();
        stride(rx, h * 0.79, m * 0.045, fig);
        // footprints behind the walker
        ctx.fillStyle = mix('#c9a46a', '#3a3555', night);
        for (let n = 1; n < 12; n++) {
          const x = rx - n * m * 0.03;
          if (x > 0) { ctx.beginPath(); ctx.ellipse(x, h * 0.8 + (n % 2) * m * 0.006, m * 0.008, m * 0.003, 0, 0, TAU); ctx.fill(); }
        }
      }
    }

    if (ch === 5) {
      // someone walks up the beach; their hands meet
      const k = fr % 4, meet = smooth(0, 0.7, u);
      const ax = w * lerp(0.38, 0.45, meet), bx = w * lerp(0.9, 0.56, meet);
      if (k === 1) {
        // close on two hands reaching, closing on the downbeat
        view(1, w * 0.5, h * 0.5, 0.03);
        beach(1, 0.6);
        ctx.restore();
        ctx.save();
        const gap = m * (0.25 * (1 - meet) + 0.02 + 0.04 * (1 - down));
        ctx.fillStyle = '#0c1020';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 - gap, h * 0.62, m * 0.16, m * 0.06, -0.15, 0, TAU);
        ctx.fill();
        ctx.fillRect(-10, h * 0.6, w * 0.5 - gap - m * 0.1 + 10, m * 0.07);
        ctx.fillStyle = PARTNER;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + gap, h * 0.6, m * 0.15, m * 0.055, 0.15, 0, TAU);
        ctx.fill();
        ctx.fillRect(w * 0.5 + gap + m * 0.1, h * 0.57, w, m * 0.065);
        ctx.fillStyle = `rgba(255,224,138,${0.3 * down})`;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.61, m * (0.04 + 0.08 * down), 0, TAU);
        ctx.fill();
      } else {
        const zoom = [1, 0, 2.3, 2.6][k], focusX = [w * 0.6, 0, bx, ax][k], focusY = [h * 0.55, 0, h * 0.7, h * 0.7][k];
        view(zoom, focusX, focusY);
        beach(1, 0.6);
        palms();
        if (meet < 0.98) {
          dancer(ctx, ax, h * 0.79, m * 0.045, fig, Math.floor(bar)); // swaying in place, waiting
          stride(bx, h * 0.79, m * 0.043, mix(PARTNER, INK, 0.2), -1);
        } else pair((ax + bx) / 2, h * 0.79, m * 0.045, 1);
      }
    }

    if (ch === 6 || ch === 7 || ch === 8) {
      // dancing together; faster cutting and petals in 7; the whole night at once in 8
      const k = fr % 4;
      const fade = ch === 8 ? 1 - smooth(0.55, 1, u) : 1;
      const spin = ch === 8 ? (f.n % 8 < 2 ? smooth(0, 2, bar % 8) : 0) : 0;
      if (k === 2) {
        // POV looking down: own feet and the partner's, stepping the same steps
        ctx.fillStyle = mix('#efc98a', '#5a5170', night);
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        if (ch === 8) ctx.rotate(Math.sin(t * 0.8) * 0.3 + spin * TAU * 0.25);
        ctx.translate(-w / 2, -h / 2);
        ring(w * 0.5, h * 0.55, m * 0.45, 24, mix('#c9a46a', '#3a3555', night));
        const beatIn = f.n % 4, side = Math.sin(bar * Math.PI / 2) * m * 0.06;
        for (const d of [-1, 1]) {
          const lift = (d < 0 ? beatIn === 3 : beatIn === 1) ? 1 - (bar % 1) : 0;
          ctx.fillStyle = '#0c1020';
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.08 + side, h * 0.78 - lift * m * 0.04, m * 0.045, m * 0.09, 0, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = fade;
          ctx.fillStyle = PARTNER;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.08 + side, h * 0.32 + lift * m * 0.04, m * 0.042, m * 0.085, 0, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      } else {
        const zoom = [1.1, 2.3, 0, 3.4][k];
        const focusX = [w * 0.5, w * 0.5, 0, w * 0.5 + m * 0.06][k], focusY = [h * 0.55, h * 0.74, 0, h * 0.7][k];
        view(zoom * (ch === 8 ? 1 + 0.04 * down : 1), focusX, focusY, 0.02);
        if (ch === 8) ctx.rotate(Math.sin(t * 0.5) * 0.02);
        beach(1, ch === 6 ? 0.6 : 1);
        palms();
        ring(w * 0.5, h * 0.86, m * 0.13, Math.min(24, 6 + Math.floor((bar % 64) / 2)), mix('#c9a46a', '#3a3555', night));
        pair(w * 0.5, h * 0.82, m * 0.05, fade, spin);
      }
      ctx.restore();
      ctx.save();
      if (ch >= 7) {
        // paper petals, a fresh fall on every beat
        for (let n = 0; n < (ch === 8 ? 40 : 22); n++) {
          const life = ((bar + rnd(n, 3) * 4) / 4) % 1;
          const x = rnd(n, 1) * w + Math.sin(t * 2 + n) * m * 0.03, y = life * h * 1.1 - h * 0.05;
          ctx.fillStyle = ['#f2a541', '#e9706a', CREAM, '#ffe08a'][n % 4];
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t * 3 + n);
          ctx.fillRect(-m * 0.008, -m * 0.004, m * 0.016, m * 0.008 * (1 + beat));
          ctx.restore();
        }
      }
      if (ch === 8 && run.hit > 0.05) {
        // the cut lands with a soft printed flash
        ctx.fillStyle = `rgba(255,236,190,${0.35 * run.hit})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (ch === 9) {
      // morning: waking in the back, the beach alone, a photograph of the circle
      const k = fr % 4, shutter = Math.exp(-((bar % 4) * 6));
      if (k === 0) {
        view(1.4, w * 0.55, h * 0.45, 0.06);
        beach(0.4, 0);
        ctx.restore();
        ctx.save();
        // sitting up, the whole view tipping and settling
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.sin(t * 0.6) * 0.04);
        ctx.translate(-w / 2 + Math.sin(t * 0.45) * m * 0.05, -h / 2);
        ctx.fillStyle = '#2a2a3a';
        ctx.beginPath();
        ctx.rect(-w, -h, w * 3, h * 3);
        ctx.roundRect(w * 0.2, h * 0.18, w * 0.6, h * 0.5, m * 0.04);
        ctx.fill('evenodd');
        ctx.fillStyle = '#6a5a7c';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 1.02, w * 0.26, h * 0.2, 0, Math.PI, TAU);
        ctx.fill();
        // sitting up: one hand rubbing the eyes, rising and falling
        ctx.fillStyle = '#0c1020';
        ctx.beginPath();
        ctx.ellipse(w * 0.66, h * (0.9 - 0.04 * Math.abs(Math.sin(bar * Math.PI / 2))), m * 0.05, m * 0.12, -0.4, 0, TAU);
        ctx.fill();
      } else if (k === 3) {
        view(2, w * 0.5, h * 0.84);
        beach(0.4, 0);
        ring(w * 0.5, h * 0.86, m * 0.13, 24, '#c9a46a');
        ctx.restore();
        ctx.save();
        finder(shutter);
      } else {
        view(k === 1 ? 1 : 2.4, w * (k === 1 ? 0.5 : 0.62), h * (k === 1 ? 0.55 : 0.75));
        beach(0.4, 0);
        palms();
        ring(w * 0.5, h * 0.86, m * 0.13, 24, '#c9a46a');
        suv(ctx, w * 0.24, h * 0.79, m * 0.04, fig, { glass: '#f6d08a', open: 1 });
        shooter(ctx, w * 0.66, h * 0.8, m * 0.045, fig, { dir: -1, flash: 0.5 * shutter });
      }
    }

    if (ch === 10) {
      // dancing anyway, the poster pulling back to its frame
      const k = fr % 3;
      const zoom = [1, 2.2, 1.5][k] * lerp(1, 0.92, u);
      view(zoom, k === 1 ? w * 0.55 : w * 0.45, k === 1 ? h * 0.7 : h * 0.6);
      beach(0.45, 0.4);
      palms();
      ring(w * 0.55, h * 0.86, m * 0.13, 24, '#c9a46a');
      suv(ctx, w * 0.24, h * 0.79, m * 0.04, fig, { glass: '#f6d08a', open: 1 });
      dancer(ctx, w * 0.55, h * 0.8, m * 0.05, fig, bar / 2);
    }
    ctx.restore();

    // a soft wipe on every framing change (not the climax, which flashes)
    if (ch !== 8 && ch !== 0 && run.hit > 0.2) {
      ctx.fillStyle = mix(CREAM, '#f2a541', 0.3, 0.45 * run.hit);
      ctx.fillRect(0, 0, w * (1 - run.hit) * 1.2, h);
    }

    // the cream border of the poster, with a stamp that thumps on the downbeat
    const b = m * 0.035;
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, b);
    ctx.fillRect(0, h - b, w, b);
    ctx.fillRect(0, 0, b, h);
    ctx.fillRect(w - b, 0, b, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(b * 1.3, b * 1.3, w - b * 2.6, h - b * 2.6);
    ctx.save();
    ctx.translate(w - b * 3.6, b * 3.6);
    ctx.rotate(0.2 + down * 0.08);
    ctx.scale(1 + 0.12 * down, 1 + 0.12 * down);
    ctx.strokeStyle = 'rgba(194,65,47,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, b * 1.8, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, b * 1.35, 0, TAU);
    ctx.stroke();
    ctx.restore();
  },
};
