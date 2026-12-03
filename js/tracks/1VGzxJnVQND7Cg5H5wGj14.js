// YEAH RIGHT — a loud night with nobody home behind the eyes.
// STYLE: a roll from a disposable camera: flash stills, three frames a second,
// an orange date stamp in the corner.
// STORY: a night out as a roll of film. Everyone is in the pictures. The one
// holding the camera is at the edge of every frame, then in none of them.
//   0 the queue outside (title)    1 inside, through their own viewfinder: the crowd under flash
//   2 everyone poses; one stands at the edge   3 late: smears and afterimages
//   4 the negatives on a lightbox  5 dawn outside; the camera turned around
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

function crowd(ctx, w, h, k, I, ox, sx, m) {
  const n = 3 + Math.floor(rnd(k, 1) * 4);
  for (let j = 0; j < n; j++) {
    const q = k * 7 + j;
    const s = m * (0.09 + rnd(q, 3) * 0.11);
    const x = ox + (w * (0.28 + rnd(q, 2) * 0.66) - w * 0.6) * sx + w * 0.6;
    const y = h * (0.6 + rnd(q, 4) * 0.14);
    const g = ctx.createRadialGradient(x - s * 0.15, y - s * 1.05, s * 0.05, x, y - s * 0.9, s * 0.75);
    g.addColorStop(0, mix('#fff1ec', '#fff1ec', 0, I));
    g.addColorStop(0.55, mix('#c7a79f', '#c7a79f', 0, I * 0.9));
    g.addColorStop(1, mix('#906559', '#906559', 0, I * 0.6));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.9, s * 0.4 * sx, s * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = mix('#906559', '#2a1712', 0.3, I * 0.75);
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.42, s * 0.95 * sx, s * 0.7, 0, Math.PI, TAU);
    ctx.fill();
  }
}

const MARKS = [0, 0.16, 0.34, 0.5, 0.66, 0.84];
const CLOCK = ['22:41', '23:58', '01:26', '03:40', '', '05:52'];
const DARK = '#0b0605';

export default {
  kind: '2d',
  look: { fg: '#f3e2dd', accent: '#ff9a3c', scrim: '#050604' },
  style: { fps: 3, overlay: 'flash', grade: 'contrast(1.2) saturate(1.2)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.33, text: 'Flash. Everybody is having the best night.' },
    { at: 0.34, until: 0.49, text: 'Say it loud enough and it sounds true.' },
    { at: 0.5, until: 0.65, text: 'Later, the nights run into each other.' },
    { at: 0.66, until: 0.83, text: 'A whole roll. You are not in one frame.' },
    { at: 0.85, until: 0.97, text: 'Morning. One exposure left. Turn it around.' },
  ],
  draw(ctx, w, h, { t, p }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    const fr = Math.round(t * 3);
    const k = Math.floor(fr / 4) + shot * 31, ph = fr % 4; // a new still every four frames
    const I = [1, 0.85, 0.72, 0.68][ph];

    ctx.fillStyle = '#050403';
    ctx.fillRect(0, 0, w, h);

    // every still is hand-held: a little crooked, never framed the same twice
    const held = (amt) => {
      ctx.translate(w / 2, h / 2);
      ctx.rotate((rnd(k, 90) - 0.5) * amt);
      ctx.scale(1.12, 1.12);
      ctx.translate(-w / 2 + (rnd(k, 91) - 0.5) * m * 0.08, -h / 2 + (rnd(k, 92) - 0.5) * m * 0.05);
    };
    // the flash hits whatever is close and dies a few steps in
    const wall = (tone, cx = 0.5, cy = 0.45, r = 0.85) => {
      const g = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, m * r);
      g.addColorStop(0, mix(tone, '#000000', 1 - I, 1));
      g.addColorStop(1, '#040302');
      ctx.fillStyle = g;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);
    };

    ctx.save();
    if (shot === 0) {
      // outside: a lit doorway, a queue, one more at the back
      held(0.05);
      wall('#2a2030', 0.5, 0.6, 0.8);
      ctx.fillStyle = '#ff4f6e';
      ctx.fillRect(w * 0.66, h * 0.2, w * 0.14, h * 0.5);
      ctx.fillStyle = '#ffd9c8';
      ctx.fillRect(w * 0.675, h * 0.225, w * 0.11, h * 0.475);
      ctx.fillStyle = DARK;
      ctx.fillRect(0, h * 0.7, w, h * 0.4);
      for (let n = 0; n < 6; n++) {
        const x = w * (0.62 - n * 0.075), s = m * (0.07 + rnd(n, 2) * 0.02);
        ctx.fillStyle = mix('#5a4038', '#c7a79f', I * 0.6, 1);
        ctx.beginPath();
        ctx.ellipse(x, h * 0.7 - s * 2.2, s * 0.32, s * 0.4, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = mix('#1c1210', '#6a4a42', I * 0.5, 1);
        ctx.fillRect(x - s * 0.45, h * 0.7 - s * 1.8, s * 0.9, s * 1.8);
      }
      walker(ctx, w * (0.12 + 0.03 * Math.min(3, Math.floor(u * 4))), h * 0.7, m * 0.06, '#0d0808');
    }

    if (shot === 1) {
      // inside: faces, shoulders, the flash flattening all of it
      held(0.12);
      wall('#4a2f2a');
      crowd(ctx, w, h, k, I, 0, 1, m);
      crowd(ctx, w, h * 1.18, k + 500, I * 0.9, w * 0.05, 1.3, m * 1.3);
    }

    if (shot === 2) {
      // the group shot: arms up, all teeth; one figure a step outside it
      held(0.07);
      wall('#5a3a30', 0.45, 0.45, 0.9);
      const n = 5;
      for (let q = 0; q < n; q++) {
        const x = w * (0.22 + q * 0.11), s = m * 0.13, y = h * 0.66 + (q % 2) * m * 0.03;
        const up = rnd(k + q, 7) < 0.6;
        ctx.strokeStyle = mix('#906559', '#f0d2c8', I * 0.7, 1);
        ctx.lineWidth = s * 0.16;
        ctx.lineCap = 'round';
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(x + d * s * 0.55, y - s * 0.25);
          ctx.lineTo(x + d * s * (up ? 0.85 : 1.0), y - s * (up ? 1.7 + rnd(k + q, d + 3) * 0.3 : -0.5));
          ctx.stroke();
        }
        ctx.fillStyle = ['#b8336a', '#2f6f9a', '#d9a23a', '#5a8a4a', '#8a4ab8'][q];
        ctx.beginPath();
        ctx.ellipse(x, y + s * 0.5, s * 0.7, s * 0.85, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillRect(x - s * 0.7, y + s * 0.45, s * 1.4, h);
        ctx.fillStyle = mix('#c7a79f', '#fff1ec', I * 0.8, 1);
        ctx.beginPath();
        ctx.ellipse(x, y - s * 0.75, s * 0.4, s * 0.5, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(x - s * 0.16, y - s * 0.62, s * 0.32, s * 0.07);
        // red-eye
        ctx.fillStyle = '#ff2a1a';
        for (const d of [-1, 1]) ctx.fillRect(x + d * s * 0.15 - s * 0.03, y - s * 0.86, s * 0.06, s * 0.06);
      }
      walker(ctx, w * 0.88, h * 0.86, m * 0.095, '#120b0a');
    }

    if (shot === 3) {
      // too late in the night: the shutter drags, every face has three ghosts
      held(0.3);
      wall('#3a1f2a', 0.5, 0.5, 0.7);
      for (let b = 3; b >= 0; b--) {
        ctx.globalAlpha = 1;
        for (let sm = 0; sm < 4; sm++) crowd(ctx, w, h, k - b, I * (0.6 - b * 0.12) * (1 - sm * 0.2), (b * 0.07 + sm * 0.03) * w * (b % 2 ? 1 : -1), 1 + sm * 0.35, m * 1.2);
      }
      // lights pulled into streaks
      ctx.lineCap = 'round';
      for (let n = 0; n < 7; n++) {
        ctx.strokeStyle = ['rgb(255 80 110 / 0.7)', 'rgb(120 190 255 / 0.6)', 'rgb(255 200 90 / 0.7)'][n % 3];
        ctx.lineWidth = m * 0.008;
        const x = rnd(n, k) * w, y = rnd(n, k + 1) * h * 0.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + m * 0.1, y + m * 0.05, x + m * 0.05, y + m * 0.12, x + m * 0.22 * (rnd(n, k + 2) - 0.3), y + m * 0.1);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.75;
      walker(ctx, w * 0.14, h * 0.98, m * 0.15, '#120a0c');
      ctx.globalAlpha = 1;
    }

    if (shot === 4) {
      // the negatives on a lightbox, sliding past; a grease pencil hunts for one face
      ctx.fillStyle = '#e9efe9';
      ctx.fillRect(0, 0, w, h);
      const sh = m * 0.42, fw = sh * 1.35, sy = h * 0.5 - sh / 2, off = u * fw * 2.6;
      ctx.fillStyle = '#5a2c12';
      ctx.fillRect(0, sy - sh * 0.17, w, sh * 1.34);
      for (let q = Math.floor(off / fw) - 1; q * fw - off < w + fw; q++) {
        const x = q * fw - off;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + fw * 0.04, sy, fw * 0.92, sh);
        ctx.clip();
        // negative: the dark room prints pale orange, the lit faces print dark
        ctx.fillStyle = '#d98a4a';
        ctx.fillRect(x, sy, fw, sh);
        ctx.translate(x + fw * 0.04, sy);
        ctx.scale((fw * 0.92) / w, sh / h);
        ctx.globalCompositeOperation = 'difference';
        crowd(ctx, w, h, q + 100, 0.8, 0, 1, m);
        ctx.restore();
        ctx.fillStyle = '#e9efe9';
        for (let n = 0; n < 7; n++) {
          ctx.fillRect(x + fw * (0.05 + n * 0.135), sy - sh * 0.12, fw * 0.07, sh * 0.065);
          ctx.fillRect(x + fw * (0.05 + n * 0.135), sy + sh * 1.055, fw * 0.07, sh * 0.065);
        }
        // circled in red: the place in each frame where they should have been
        ctx.strokeStyle = '#d6201a';
        ctx.lineWidth = m * 0.007;
        ctx.beginPath();
        ctx.ellipse(x + fw * (rnd(q, 3) < 0.5 ? 0.14 : 0.86), sy + sh * 0.66, sh * 0.13 + (ph % 2) * 1.5, sh * 0.2, 0.2, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = '#d6201a';
        ctx.font = `700 ${sh * 0.13}px "Familjen Grotesk", Arial, sans-serif`;
        ctx.fillText('?', x + fw * (rnd(q, 3) < 0.5 ? 0.11 : 0.83), sy + sh * 0.71);
      }
    }

    if (shot === 5) {
      // outside, first light. Arm out, lens turned around: finally in the picture
      held(0.04);
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
      sky.addColorStop(0, '#6f86a8');
      sky.addColorStop(0.7, '#e7b9a4');
      sky.addColorStop(1, '#f6dcae');
      ctx.fillStyle = sky;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.2);
      ctx.fillStyle = '#2b2a33';
      for (let n = 0; n < 14; n++) ctx.fillRect(w * (-0.1 + n * 0.09), h * (0.62 - rnd(n, 4) * 0.14), w * 0.08, h * 0.5);
      ctx.fillStyle = '#17161c';
      ctx.fillRect(-w * 0.2, h * 0.74, w * 1.4, h * 0.5);
      // the SUV at the kerb: the one thing that was waiting
      suv(ctx, w * 0.8, h * 0.76, m * 0.042, '#141015', { dir: -1, glass: '#c99f93' });
      const close = lerp(0.2, 0.27, Math.min(1, Math.floor(u * 4) / 3));
      // the arm reaching for the lens
      ctx.strokeStyle = '#141015';
      ctx.lineWidth = m * 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.7);
      ctx.lineTo(w * 0.95, h * 1.1);
      ctx.stroke();
      walker(ctx, w * 0.46, h * 0.99, m * close * 0.95, '#141015');
      // the flash still goes off, with nobody else left to catch
      ctx.fillStyle = `rgb(255 244 235 / ${ph === 0 ? 0.3 : 0})`;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    }
    ctx.restore();

    if (shot === 1) {
      // through their own eye: the little plastic viewfinder, the crowd squeezed into it
      const vw = Math.min(w * 0.5, h * 0.9), vh = vw / 1.5, x0 = w * 0.47 - vw / 2 + (rnd(k, 93) - 0.5) * m * 0.02, y0 = h * 0.5 - vh / 2;
      const r = m * 0.05;
      ctx.fillStyle = '#060404';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.roundRect(x0, y0, vw, vh, r);
      ctx.fill('evenodd');
      // the plastic rim round the window
      ctx.strokeStyle = '#2a2422';
      ctx.lineWidth = m * 0.02;
      ctx.beginPath();
      ctx.roundRect(x0 - m * 0.01, y0 - m * 0.01, vw + m * 0.02, vh + m * 0.02, r * 1.2);
      ctx.stroke();
      // bright-line frame marks, etched into the glass
      ctx.strokeStyle = 'rgb(255 255 255 / 0.55)';
      ctx.lineWidth = Math.max(1, m * 0.003);
      const ix = x0 + vw * 0.08, iy = y0 + vh * 0.1, iw = vw * 0.84, ih = vh * 0.8, c = m * 0.04;
      ctx.beginPath();
      for (const [cx, cy, dx, dy] of [[ix, iy, 1, 1], [ix + iw, iy, -1, 1], [ix, iy + ih, 1, -1], [ix + iw, iy + ih, -1, -1]]) {
        ctx.moveTo(cx + dx * c, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + dy * c);
      }
      ctx.moveTo(x0 + vw / 2 - c * 0.3, y0 + vh / 2); ctx.lineTo(x0 + vw / 2 + c * 0.3, y0 + vh / 2);
      ctx.moveTo(x0 + vw / 2, y0 + vh / 2 - c * 0.3); ctx.lineTo(x0 + vw / 2, y0 + vh / 2 + c * 0.3);
      ctx.stroke();
      // their right thumb on the wind-on wheel, lit by their own flash
      const tx = w * 0.85, ty = h * 0.6;
      ctx.fillStyle = '#1a1412';
      ctx.fillRect(w * 0.78, h * 0.44, w * 0.25, h * 0.6);
      for (let n = 0; n < 9; n++) { ctx.fillStyle = n % 2 ? '#4a3e38' : '#221a18'; ctx.fillRect(w * 0.79 + n * m * 0.018, h * 0.44, m * 0.012, m * 0.06); }
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-0.5 - (ph === 3 ? 0.18 : 0)); // the thumb pushes the wheel round between frames
      const sk = ctx.createLinearGradient(0, -m * 0.12, 0, m * 0.1);
      sk.addColorStop(0, mix('#8a5a48', '#f2c4a8', I, 1));
      sk.addColorStop(1, '#3a2219');
      ctx.fillStyle = sk;
      ctx.beginPath();
      ctx.ellipse(0, 0, m * 0.06, m * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix('#a07a68', '#fde2d2', I, 1);
      ctx.beginPath();
      ctx.ellipse(0, -m * 0.085, m * 0.035, m * 0.042, 0, 0, TAU); // the nail
      ctx.fill();
      ctx.restore();
    }

    // the flash itself: the first frame of every still burns
    if (shot >= 1 && shot <= 3 && ph === 0) {
      ctx.fillStyle = 'rgb(255 244 235 / 0.42)';
      ctx.fillRect(0, 0, w, h);
    }

    // date stamp, burnt in bottom right
    if (CLOCK[shot] && shot !== 1) { // no stamp in the viewfinder: that only shows on the prints
      ctx.font = `700 ${m * 0.04}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'right';
      ctx.shadowColor = '#ff5a00';
      ctx.shadowBlur = m * 0.015;
      ctx.fillStyle = '#ffa23c';
      ctx.fillText(`'03  7 19   ${CLOCK[shot]}`, w * 0.95, h * 0.82);
      ctx.shadowBlur = 0;
      ctx.textAlign = 'left';
    }
  },
};
