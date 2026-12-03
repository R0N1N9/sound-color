// Te Soñé — a sweet, swaying dream of someone; waking up still smiling.
// STYLE: a vintage tropical travel poster: flat colour bands, a big striped
// sun, stencilled palms, a cream border, everything clean-edged and printed.
// STORY: the ronin falls asleep in the SUV by the sea and dreams the poster
// awake: a beach, a partner, a dance. Morning comes, the partner was a dream,
// and the ronin dances anyway.
//   0 the poster at dusk, the SUV parked (title)   1 POV: lying in the back, the sea through the open tailgate
//   2 the dream: the poster sun rises at night       3 dancing with someone on the sand
//   4 the partner thins into the sunlight            5 morning, alone, dancing anyway
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const CREAM = '#efe6c8', INK = '#1d2a3a';

export default {
  kind: '2d',
  look: { fg: '#fff7e0', accent: '#f2a541', scrim: '#1d2a3a' },
  style: { fps: 12, overlay: 'halftone', grade: 'saturate(1.1)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The engine ticks. The sea keeps the time.' },
    { at: 0.32, until: 0.47, text: 'Then the dream turns the lights back on.' },
    { at: 0.48, until: 0.63, text: 'Someone takes your hand like they always had it.' },
    { at: 0.64, until: 0.81, text: 'Hold on. It is already getting light.' },
    { at: 0.84, until: 0.97, text: 'Gone with the night. Dance like they were here.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    const night = shot === 0 ? 0.6 : shot === 1 ? 1 : shot === 2 ? 0.75 : shot === 3 ? 0.25 : shot === 4 ? 0.1 : 0;

    // the poster's sky: three flat bands, deepening at night
    const bands = [['#f6c06a', '#2c2f5e'], ['#f29b5c', '#463e7a'], ['#e9706a', '#6b4f8a']];
    bands.forEach(([day, dark], k) => {
      ctx.fillStyle = mix(day, dark, night);
      ctx.fillRect(0, (h * 0.55 * k) / 3, w, (h * 0.55) / 3 + 1);
    });

    // the striped sun, rising from the sea in the dream
    const rise = shot === 2 ? smooth(0, 0.8, u) : shot >= 3 ? 1 : 0.15;
    const sx = w * 0.62, sy = h * lerp(0.6, 0.32, rise), R = m * (0.2 + 0.02 * beat);
    if (shot !== 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, h * 0.56);
      ctx.clip();
      ctx.fillStyle = mix('#ffe08a', '#c9b37a', night * 0.6);
      ctx.beginPath();
      ctx.arc(sx, sy, R, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(bands[1][0], bands[1][1], night);
      for (let k = 0; k < 5; k++) ctx.fillRect(sx - R, sy + R * (0.15 + k * 0.17), R * 2, R * (0.04 + k * 0.02));
      ctx.restore();
    }

    // the sea: flat stripes with stencilled wave caps
    const seaTop = h * 0.56;
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = mix(['#2f8fa3', '#25788c', '#1d6176', '#164c5e'][k], '#13233f', night);
      ctx.fillRect(0, seaTop + k * h * 0.045, w, h * 0.045 + 1);
      ctx.fillStyle = mix(CREAM, '#7d86a8', night);
      for (let n = 0; n < 9; n++) {
        const x = ((n * w) / 8 + t * m * 0.03 * (k + 1) + k * 37) % (w + 60) - 30;
        ctx.beginPath();
        ctx.ellipse(x, seaTop + k * h * 0.045 + 2, m * 0.02, m * 0.004, 0, 0, TAU);
        ctx.fill();
      }
    }
    // the sand
    ctx.fillStyle = mix('#efc98a', '#5a5170', night);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.74);
    ctx.quadraticCurveTo(w * 0.5, h * 0.7, w, h * 0.76);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();

    // stencilled palms at the edges, leaning in on the beat
    const palm = (x, base, s, lean) => {
      ctx.strokeStyle = ctx.fillStyle = mix(INK, '#0c1020', night);
      ctx.lineWidth = s * 0.06;
      ctx.lineCap = 'round';
      const tx = x + lean * s, ty = base - s;
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.quadraticCurveTo(x + lean * s * 0.2, base - s * 0.5, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 6; k++) {
        const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 1.4 + k) * 0.06 + beat * 0.04;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.3, ty + Math.sin(a) * s * 0.3 - s * 0.05, tx + Math.cos(a) * s * 0.5, ty + Math.sin(a) * s * 0.5 + s * 0.12);
        ctx.lineTo(tx + Math.cos(a) * s * 0.22, ty + Math.sin(a) * s * 0.22);
        ctx.fill();
      }
    };
    palm(w * 0.1, h * 0.8, m * 0.5, 0.25);
    palm(w * 0.93, h * 0.82, m * 0.42, -0.2);

    const fig = mix(INK, '#0c1020', night);
    if (shot === 0) suv(ctx, w * 0.3, h * 0.79, m * 0.04, fig, { glass: mix('#f6c06a', '#3a3a6a', night) });
    if (shot === 1) {
      // through the ronin's eyes: lying in the back, the night sea framed by the open tailgate
      const breathe = Math.sin(t * 0.9) * m * 0.004;
      ctx.fillStyle = '#0a0d18';
      const ix = w * 0.2, iy = h * 0.18 + breathe, iw = w * 0.6, ih = h * 0.5;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.moveTo(ix + m * 0.04, iy);
      ctx.lineTo(ix + iw - m * 0.04, iy);
      ctx.quadraticCurveTo(ix + iw, iy, ix + iw, iy + m * 0.04);
      ctx.lineTo(ix + iw, iy + ih);
      ctx.lineTo(ix, iy + ih);
      ctx.lineTo(ix, iy + m * 0.04);
      ctx.quadraticCurveTo(ix, iy, ix + m * 0.04, iy);
      ctx.fill('evenodd');
      // the tailgate's edge overhead and a lamp hanging from it
      ctx.fillStyle = '#05070e';
      ctx.fillRect(ix - m * 0.02, iy - m * 0.03, iw + m * 0.04, m * 0.04);
      ctx.fillStyle = 'rgba(242,196,106,0.9)';
      ctx.beginPath();
      ctx.arc(ix + iw * 0.15, iy + m * 0.05 + Math.sin(t * 1.2) * m * 0.004, m * 0.012, 0, TAU);
      ctx.fill();
      // own feet in the sleeping bag, toes up at the bottom of the frame
      ctx.fillStyle = '#3b2f4a';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.02 + breathe, w * 0.26, h * 0.2, 0, Math.PI, TAU);
      ctx.fill();
      ctx.fillStyle = '#4b3c5c';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * w * 0.06, h * 0.86 + breathe, m * 0.05, m * 0.07, 0, 0, TAU);
        ctx.fill();
      }
      // a dream rising off the sleeper: little suns
      for (let n = 0; n < 5; n++) {
        const life = (t * 0.2 + n / 5) % 1;
        ctx.fillStyle = `rgba(255,224,138,${1 - life})`;
        ctx.beginPath();
        ctx.arc(w * 0.3 + Math.sin(n + t) * m * 0.03, h * 0.6 - life * h * 0.4, m * (0.008 + life * 0.02), 0, TAU);
        ctx.fill();
      }
    }
    if (shot === 2) walker(ctx, w * 0.42, h * 0.78, m * 0.05, fig);
    if (shot === 3 || shot === 4) {
      // a pair, mirror-stepping; the partner thins into the light in shot 4
      const fade = shot === 4 ? 1 - smooth(0.1, 0.9, u) : 1;
      const step = Math.sin(bar * Math.PI) * m * 0.02;
      dancer(ctx, w * 0.44 + step, h * 0.8, m * 0.06, fig, bar / 2);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(w * 0.56 - step, 0);
      ctx.scale(-1, 1);
      dancer(ctx, 0, h * 0.8, m * 0.058, mix('#9c3f4f', INK, 0.2), bar / 2 + 0.5);
      ctx.restore();
      // footprints in a circle between them
      ctx.fillStyle = mix('#c9a46a', '#3a3555', night);
      for (let n = 0; n < 12; n++) {
        const a = (n / 12) * TAU;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + Math.cos(a) * m * 0.12, h * 0.86 + Math.sin(a) * m * 0.025, m * 0.008, m * 0.004, a, 0, TAU);
        ctx.fill();
      }
    }
    if (shot === 5) {
      suv(ctx, w * 0.24, h * 0.79, m * 0.04, fig, { glass: '#f6d08a', open: 1 });
      dancer(ctx, w * 0.55, h * 0.8, m * 0.065, fig, bar / 2);
    }

    // the cream border of the poster, with a stamped corner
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
    ctx.rotate(0.2);
    ctx.strokeStyle = mix('#c2412f', '#c2412f', 0, 0.8);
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
