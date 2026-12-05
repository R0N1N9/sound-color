// YEAH RIGHT — a loud night with nobody home behind the eyes.
// STYLE: a roll from a disposable camera: flash stills, six frames a second,
// a new still on every beat, an orange date stamp in the corner, the frame
// counter running down. The big flash only fires on the bar.
// STORY: a night out as a roll of film. The SUV pulls up at the kerb; the queue;
// inside, the crowd under flash; the group shot with one at the edge; the
// bathroom mirror where the flash eats your face; later, everyone smears; the
// last of the roll fired off on the dance floor; the negatives on a lightbox,
// every frame missing the one who took it; dawn at the SUV, the camera turned around.
//   0 the queue (title)       1 pulling up at the kerb      2 the door, the stamp
//   3 inside, the crowd        4 the group shot              5 the mirror
//   6 late: smears             7 the rest of the roll (climax)
//   8 the negatives            9 dawn; the camera turned around
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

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

const MARKS = [0, 0.05, 0.14, 0.24, 0.35, 0.46, 0.56, 0.67, 0.8, 0.9];
const CAD = [8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const CLOCK = ['22:41', '22:58', '23:20', '23:58', '00:47', '01:26', '02:30', '03:40', '', '05:52'];
const DARK = '#0b0605';

export default {
  kind: '2d',
  look: { fg: '#f3e2dd', accent: '#ff9a3c', scrim: '#050604' },
  style: { fps: 6, overlay: 'flash', grade: 'contrast(1.2) saturate(1.2)', type: 'caps', kick: 0.5 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Park it. Wind the film on. Tonight will be great.' },
    { at: 0.145, until: 0.235, text: 'Everybody in the line already looks like a photo.' },
    { at: 0.245, until: 0.345, text: 'Flash. Everybody is having the best night.' },
    { at: 0.355, until: 0.455, text: 'Say it loud enough and it sounds true.' },
    { at: 0.465, until: 0.555, text: 'The mirror only gives you back the flash.' },
    { at: 0.565, until: 0.665, text: 'Later, the nights run into each other.' },
    { at: 0.675, until: 0.795, text: 'Fire off the rest of the roll. Keep dancing.' },
    { at: 0.805, until: 0.895, text: 'A whole roll. You are not in one frame.' },
    { at: 0.905, until: 0.99, text: 'Morning. One exposure left. Turn it around.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const n = f.n ?? Math.floor(bar), e = f.energy ?? 0.8;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = ch === 6 && u > 0.5 ? 4 : CAD[ch];
    const S = every(f, cad), fr = S.i;
    const k = n + ch * 97;              // a new still on every beat
    const ph = bar - n;
    const I = 0.66 + 0.34 * Math.exp(-6 * ph); // the flash hits, then the room sinks back
    const left = Math.max(1, 27 - Math.floor(p * 27)); // exposures left on the counter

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

    // ---------- scenes ----------
    const queue = (step, s = 1) => {
      wall('#2a2030', 0.5, 0.6, 0.8);
      ctx.fillStyle = '#ff4f6e';
      ctx.fillRect(w * 0.66, h * 0.2, w * 0.14, h * 0.5);
      ctx.fillStyle = mix('#ffd9c8', '#ff8aa0', n % 2 ? 0.3 : 0, 1); // the doorway breathes with the bass inside
      ctx.fillRect(w * 0.675, h * 0.225, w * 0.11, h * 0.475);
      ctx.fillStyle = DARK;
      ctx.fillRect(-w, h * 0.7, w * 3, h * 0.6);
      for (let q = 0; q < 6; q++) {
        const x = w * (0.62 - q * 0.075), sz = m * (0.07 + rnd(q, 2) * 0.02) * s;
        const nod = (q + n) % 2 ? sz * 0.06 : 0; // heads nodding along, out of step with each other
        ctx.fillStyle = mix('#5a4038', '#c7a79f', I * 0.6, 1);
        ctx.beginPath();
        ctx.ellipse(x, h * 0.7 - sz * 2.2 + nod, sz * 0.32, sz * 0.4, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = mix('#1c1210', '#6a4a42', I * 0.5, 1);
        ctx.fillRect(x - sz * 0.45, h * 0.7 - sz * 1.8, sz * 0.9, sz * 1.8);
      }
      walker(ctx, w * (0.12 + 0.03 * step), h * 0.7, m * 0.06 * s, '#0d0808');
    };

    const kerb = (x, s, lights) => {
      wall('#22182a', 0.7, 0.4, 0.9);
      ctx.fillStyle = '#ff4f6e';
      ctx.font = `700 ${m * 0.09}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.globalAlpha = n % 4 === 3 ? 0.4 : 1; // a tube in the sign stutters
      ctx.fillText('OPEN', w * 0.62, h * 0.3);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#17121a';
      ctx.fillRect(-w, h * 0.72, w * 3, h);
      suv(ctx, x, h * 0.74, s, '#120d10', { glass: mix('#3a2a33', '#c99f93', I * 0.5, 1), lights });
    };

    const viewfinder = (inner) => {
      ctx.save();
      inner();
      ctx.restore();
      const vw = Math.min(w * 0.5, h * 0.9), vh = vw / 1.5, x0 = w * 0.47 - vw / 2 + (rnd(k, 93) - 0.5) * m * 0.02, y0 = h * 0.5 - vh / 2;
      const r = m * 0.05;
      ctx.fillStyle = '#060404';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.roundRect(x0, y0, vw, vh, r);
      ctx.fill('evenodd');
      ctx.strokeStyle = '#2a2422';
      ctx.lineWidth = m * 0.02;
      ctx.beginPath();
      ctx.roundRect(x0 - m * 0.01, y0 - m * 0.01, vw + m * 0.02, vh + m * 0.02, r * 1.2);
      ctx.stroke();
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
      // the flash-ready lamp, blinking on the beat, and the counter
      ctx.fillStyle = ph < 0.4 ? '#ff6a2a' : '#3a1a10';
      ctx.beginPath();
      ctx.arc(x0 + vw + m * 0.05, y0 + m * 0.03, m * 0.012, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#d8c8b8';
      ctx.font = `700 ${m * 0.04}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillText(String(left), x0 + vw + m * 0.03, y0 + vh);
      // their right thumb on the wind-on wheel, pushing it round between frames
      const tx = w * 0.85, ty = h * 0.6;
      ctx.fillStyle = '#1a1412';
      ctx.fillRect(w * 0.78, h * 0.44, w * 0.25, h * 0.6);
      for (let q = 0; q < 9; q++) { ctx.fillStyle = (q + n) % 2 ? '#4a3e38' : '#221a18'; ctx.fillRect(w * 0.79 + q * m * 0.018, h * 0.44, m * 0.012, m * 0.06); }
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-0.5 - 0.18 * Math.max(0, 1 - ph * 3));
      const sk = ctx.createLinearGradient(0, -m * 0.12, 0, m * 0.1);
      sk.addColorStop(0, mix('#8a5a48', '#f2c4a8', I, 1));
      sk.addColorStop(1, '#3a2219');
      ctx.fillStyle = sk;
      ctx.beginPath();
      ctx.ellipse(0, 0, m * 0.06, m * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix('#a07a68', '#fde2d2', I, 1);
      ctx.beginPath();
      ctx.ellipse(0, -m * 0.085, m * 0.035, m * 0.042, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    };

    const inside = (sc = 1) => {
      wall('#4a2f2a');
      crowd(ctx, w, h, k, I, 0, sc, m);
      crowd(ctx, w, h * 1.18, k + 500, I * 0.9, w * 0.05, 1.3 * sc, m * 1.3);
    };

    const group = (edge = 1) => {
      wall('#5a3a30', 0.45, 0.45, 0.9);
      for (let q = 0; q < 5; q++) {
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
        ctx.fillStyle = '#ff2a1a'; // red-eye
        for (const d of [-1, 1]) ctx.fillRect(x + d * s * 0.15 - s * 0.03, y - s * 0.86, s * 0.06, s * 0.06);
      }
      if (edge) walker(ctx, w * 0.88, h * 0.86, m * 0.095 * edge, '#120b0a');
    };

    const smear = (ghosts = 3, dancing = false) => {
      wall('#3a1f2a', 0.5, 0.5, 0.7);
      for (let b = ghosts; b >= 0; b--) {
        for (let sm = 0; sm < 4; sm++) crowd(ctx, w, h, k - b, I * (0.6 - b * 0.12) * (1 - sm * 0.2), (b * 0.07 + sm * 0.03) * w * (b % 2 ? 1 : -1), 1 + sm * 0.35, m * 1.2);
      }
      ctx.lineCap = 'round';
      for (let q = 0; q < 7; q++) {
        ctx.strokeStyle = ['rgb(255 80 110 / 0.7)', 'rgb(120 190 255 / 0.6)', 'rgb(255 200 90 / 0.7)'][q % 3];
        ctx.lineWidth = m * 0.008;
        const x = rnd(q, k) * w, y = rnd(q, k + 1) * h * 0.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x + m * 0.1, y + m * 0.05, x + m * 0.05, y + m * 0.12, x + m * 0.22 * (rnd(q, k + 2) - 0.3), y + m * 0.1);
        ctx.stroke();
      }
      if (dancing) {
        // the ronin in the middle of it all, the only sharp thing in the frame
        for (let g = 2; g >= 0; g--) {
          ctx.globalAlpha = g ? 0.25 : 1;
          dancer(ctx, w * 0.5 + g * m * 0.04 * (n % 2 ? 1 : -1), h * 0.98, m * 0.16, g ? '#ff6a8a' : '#120a0c', bar - g * 0.25);
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = 0.75;
        walker(ctx, w * 0.14, h * 0.98, m * 0.15, '#120a0c');
        ctx.globalAlpha = 1;
      }
    };

    const lightbox = (off, zoom = 1, fx = 0.5) => {
      ctx.save();
      ctx.translate(w * fx, h * 0.5);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * fx, -h * 0.5);
      ctx.fillStyle = '#e9efe9';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const sh = m * 0.42, fw = sh * 1.35, sy = h * 0.5 - sh / 2;
      ctx.fillStyle = '#5a2c12';
      ctx.fillRect(-w, sy - sh * 0.17, w * 3, sh * 1.34);
      for (let q = Math.floor(off / fw) - 2; q * fw - off < w * 1.5 + fw; q++) {
        const x = q * fw - off;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + fw * 0.04, sy, fw * 0.92, sh);
        ctx.clip();
        ctx.fillStyle = '#d98a4a';
        ctx.fillRect(x, sy, fw, sh);
        ctx.translate(x + fw * 0.04, sy);
        ctx.scale((fw * 0.92) / w, sh / h);
        ctx.globalCompositeOperation = 'difference';
        crowd(ctx, w, h, q + 100, 0.8, 0, 1, m);
        ctx.restore();
        ctx.fillStyle = '#e9efe9';
        for (let r = 0; r < 7; r++) {
          ctx.fillRect(x + fw * (0.05 + r * 0.135), sy - sh * 0.12, fw * 0.07, sh * 0.065);
          ctx.fillRect(x + fw * (0.05 + r * 0.135), sy + sh * 1.055, fw * 0.07, sh * 0.065);
        }
        // circled in red, one more each beat: the place in each frame where they should have been
        if (((q % 7) + 7) % 7 <= n % 7) {
          ctx.strokeStyle = '#d6201a';
          ctx.lineWidth = m * 0.007;
          ctx.beginPath();
          ctx.ellipse(x + fw * (rnd(q, 3) < 0.5 ? 0.14 : 0.86), sy + sh * 0.66, sh * 0.13, sh * 0.2, 0.2, 0, TAU);
          ctx.stroke();
          ctx.fillStyle = '#d6201a';
          ctx.font = `700 ${sh * 0.13}px "Familjen Grotesk", Arial, sans-serif`;
          ctx.fillText('?', x + fw * (rnd(q, 3) < 0.5 ? 0.11 : 0.83), sy + sh * 0.71);
        }
      }
      ctx.restore();
    };

    const dawn = (close, arm = true) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.75);
      sky.addColorStop(0, '#6f86a8');
      sky.addColorStop(0.7, '#e7b9a4');
      sky.addColorStop(1, '#f6dcae');
      ctx.fillStyle = sky;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.2);
      ctx.fillStyle = '#2b2a33';
      for (let q = 0; q < 14; q++) ctx.fillRect(w * (-0.1 + q * 0.09), h * (0.62 - rnd(q, 4) * 0.14), w * 0.08, h * 0.5);
      ctx.fillStyle = '#17161c';
      ctx.fillRect(-w * 0.2, h * 0.74, w * 1.4, h * 0.5);
      suv(ctx, w * 0.8, h * 0.76, m * 0.042, '#141015', { dir: -1, glass: '#c99f93', open: 1 });
      if (arm) {
        ctx.strokeStyle = '#141015';
        ctx.lineWidth = m * 0.07;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.7);
        ctx.lineTo(w * 0.95, h * 1.1);
        ctx.stroke();
      }
      walker(ctx, w * 0.46, h * 0.99, m * close * 0.95, '#141015');
    };

    // ---------- the film ----------
    ctx.save();
    let stamp = CLOCK[ch];
    if (ch === 0) { held(0.05); queue(Math.min(3, Math.floor(u * 4))); }

    if (ch === 1) {
      const v = fr % 3;
      if (v === 0) { held(0.05); kerb(w * lerp(0.2, 0.42, smooth(0, 0.5, S.u)), m * 0.05, 1); walker(ctx, w * 0.2, h * 0.74, m * 0.05, '#0d0808'); }
      if (v === 1) {
        // the driver's seat: the club through the windscreen, the indicator ticking on the beat
        stamp = '';
        ctx.save();
        ctx.translate(-w * 0.1, h * 0.05);
        kerb(w * 2, m * 0.05, 0);
        queue(0, 0.8);
        ctx.restore();
        ctx.fillStyle = '#070505';
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.moveTo(w * 0.08, h * 0.12); ctx.lineTo(w * 0.94, h * 0.1); ctx.lineTo(w * 0.98, h * 0.62); ctx.lineTo(w * 0.02, h * 0.64); ctx.closePath();
        ctx.fill('evenodd');
        ctx.fillStyle = n % 2 ? '#ff9a3c' : '#3a2010';
        ctx.beginPath(); ctx.moveTo(w * 0.62, h * 0.74); ctx.lineTo(w * 0.6, h * 0.76); ctx.lineTo(w * 0.62, h * 0.78); ctx.fill();
        ctx.strokeStyle = '#1e1614';
        ctx.lineWidth = m * 0.05;
        ctx.beginPath(); ctx.arc(w * 0.38, h * 1.12, m * 0.42, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        ctx.fillStyle = mix('#5a3a2a', '#c99f83', I * 0.5, 1);
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(w * 0.38 + d * m * 0.34, h * 0.86 - (d > 0 && n % 2 ? m * 0.015 : 0), m * 0.06, m * 0.08, d * 0.5, 0, TAU); ctx.fill(); }
      }
      if (v === 2) {
        // the disposable on the dash, the wheel turned one click a beat
        held(0.04);
        wall('#2a2030', 0.5, 0.5, 0.9);
        ctx.fillStyle = '#d9c8a0';
        ctx.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.4);
        ctx.fillStyle = '#c23a2a';
        ctx.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.08);
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(w * 0.45, h * 0.52, m * 0.11, 0, TAU); ctx.fill();
        ctx.fillStyle = mix('#334', '#9ab', I, 1);
        ctx.beginPath(); ctx.arc(w * 0.45, h * 0.52, m * 0.05, 0, TAU); ctx.fill();
        ctx.fillStyle = '#eee';
        ctx.fillRect(w * 0.62, h * 0.4, w * 0.12, h * 0.08);
        ctx.fillStyle = '#111';
        ctx.font = `700 ${m * 0.05}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.fillText(String(left), w * 0.635, h * 0.465);
        for (let q = 0; q < 8; q++) { ctx.fillStyle = (q + n) % 2 ? '#222' : '#555'; ctx.fillRect(w * 0.64 + q * m * 0.02, h * 0.26, m * 0.012, h * 0.05); }
      }
    }

    if (ch === 2) {
      const v = fr % 3;
      if (v === 0) { held(0.05); queue(2 + Math.min(1, S.u * 2)); }
      if (v === 1) {
        // the back of a hand under the doorman's lamp: the stamp comes down on the bar
        held(0.04);
        wall('#3a2030', 0.5, 0.4, 0.9);
        const down = Math.max(0, 1 - (bar % 4) * 2);
        ctx.fillStyle = mix('#6a4038', '#e8b8a0', I * 0.7, 1);
        ctx.beginPath(); ctx.ellipse(w * 0.45, h * 0.62, m * 0.3, m * 0.16, -0.1, 0, TAU); ctx.fill();
        ctx.fillRect(w * 0.45, h * 0.55, w * 0.6, m * 0.16);
        ctx.fillStyle = `rgb(255 60 140 / ${0.8 * smooth(0, 0.2, bar % 4)})`;
        ctx.font = `700 ${m * 0.08}px "Familjen Grotesk", Arial, sans-serif`;
        ctx.fillText('IN', w * 0.38, h * 0.65);
        ctx.fillStyle = '#1a1214';
        ctx.fillRect(w * 0.33, lerp(-h * 0.15, h * 0.25, down), m * 0.25, h * 0.3);
      }
      if (v === 2) { stamp = ''; viewfinder(() => { held(0.04); queue(3, 1.3); }); }
    }

    if (ch === 3) {
      const v = fr % 3;
      if (v === 0) { stamp = ''; viewfinder(() => { held(0.12); inside(); }); }
      if (v === 1) { held(0.12); inside(1.2); }
      if (v === 2) {
        // on the floor: they dance, because everyone is
        held(0.08);
        inside(0.9);
        dancer(ctx, w * 0.5, h * 0.95, m * 0.14, '#120a0c', bar);
      }
    }

    if (ch === 4) {
      const v = fr % 3;
      if (v === 0) { held(0.07); group(); }
      if (v === 1) { stamp = ''; viewfinder(() => { held(0.07); group(0); }); }
      if (v === 2) {
        // the one at the edge, close: nobody turns round
        held(0.05);
        ctx.translate(-w * 0.55, -h * 0.35);
        ctx.scale(1.7, 1.7);
        group();
      }
    }

    if (ch === 5) {
      const v = fr % 3;
      if (v === 0 || v === 2) {
        // the bathroom mirror: the flash goes off and burns out exactly where the face should be
        held(0.05);
        ctx.fillStyle = mix('#203028', '#6a8a7a', I * 0.5, 1);
        ctx.fillRect(-w, -h, w * 3, h * 3);
        ctx.strokeStyle = '#0e1612';
        ctx.lineWidth = 2;
        for (let q = 0; q < 20; q++) { ctx.beginPath(); ctx.moveTo(q * w * 0.06, 0); ctx.lineTo(q * w * 0.06, h); ctx.moveTo(0, q * h * 0.08); ctx.lineTo(w, q * h * 0.08); ctx.stroke(); }
        const mx = v === 0 ? w * 0.3 : w * 0.25, mw = v === 0 ? w * 0.4 : w * 0.5;
        ctx.fillStyle = '#1a1a1e';
        ctx.fillRect(mx, h * 0.1, mw, h * 0.6);
        shooter(ctx, mx + mw * 0.45, h * 0.72, m * (v === 0 ? 0.11 : 0.16), '#060406', { dir: -1, flash: 0 });
        const fl = Math.exp(-5 * ph);
        const g = ctx.createRadialGradient(mx + mw * 0.45 - m * 0.13, h * 0.72 - m * 0.4, 0, mx + mw * 0.45 - m * 0.13, h * 0.72 - m * 0.4, m * (0.08 + 0.18 * fl));
        g.addColorStop(0, 'rgb(255 255 250 / 1)');
        g.addColorStop(1, 'rgb(255 255 250 / 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#c8d0cc';
        ctx.fillRect(mx - w * 0.05, h * 0.74, mw + w * 0.1, h * 0.06);
      }
      if (v === 1) { held(0.1); inside(0.8); ctx.fillStyle = 'rgb(0 0 0 / 0.55)'; ctx.fillRect(-w, -h, w * 0.6 + w, h * 3); ctx.fillRect(w * 0.75, -h, w * 2, h * 3); }
    }

    if (ch === 6) {
      const v = fr % 3;
      if (v === 0) { held(0.3); smear(3); }
      if (v === 1) { held(0.2); smear(2, true); }
      if (v === 2) { stamp = ''; viewfinder(() => { held(0.3); smear(3); }); }
    }

    if (ch === 7) {
      // the rest of the roll fired off on the floor: faster cuts, the ronin dancing in the middle of the blur
      const v = fr % 4;
      if (v === 0 || v === 2) { held(0.25); smear(v === 0 ? 3 : 1, true); }
      if (v === 1) { held(0.15); group(); dancer(ctx, w * 0.86, h * 0.92, m * 0.09, '#120b0a', bar); }
      if (v === 3) { stamp = ''; viewfinder(() => { held(0.3); inside(1.3); }); }
    }

    if (ch === 8) {
      stamp = '';
      const v = fr % 3, off = (t - 0.8 * f.len) * m * 0.12 + Math.floor(bar / 2) * m * 0.03;
      if (v === 0) lightbox(off);
      if (v === 1) lightbox(off * 0.5, 2.2, 0.3); // under the loupe
      if (v === 2) {
        lightbox(off, 1.4, 0.6);
        // a hand with the grease pencil, ticking each frame off on the beat
        ctx.strokeStyle = '#1a1210';
        ctx.lineWidth = m * 0.05;
        ctx.lineCap = 'round';
        const px = w * (0.55 + 0.05 * Math.sin(bar * Math.PI)), py = h * 0.7 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.04;
        ctx.beginPath(); ctx.moveTo(w * 1.1, h * 1.1); ctx.lineTo(px + m * 0.08, py + m * 0.08); ctx.stroke();
        ctx.strokeStyle = '#d6201a';
        ctx.lineWidth = m * 0.015;
        ctx.beginPath(); ctx.moveTo(px + m * 0.08, py + m * 0.08); ctx.lineTo(px, py); ctx.stroke();
      }
    }

    if (ch === 9) {
      const v = fr % 3;
      if (v === 0) { held(0.04); dawn(lerp(0.2, 0.27, Math.min(1, Math.floor(u * 4) / 3))); }
      if (v === 1) {
        // sat on the open tailgate, the night behind them
        held(0.03);
        dawn(0, false);
        walker(ctx, w * 0.8 + m * 0.05, h * 0.69, m * 0.05, '#141015');
      }
      if (v === 2) {
        // through their own viewfinder, turned around: for once, the frame has them in it
        stamp = '';
        viewfinder(() => { held(0.03); dawn(0.3, false); });
      }
      if (ph < 0.3 && n % 4 === 0) {
        ctx.fillStyle = 'rgb(255 244 235 / 0.3)';
        ctx.fillRect(-w, -h, w * 3, h * 3);
      }
    }
    ctx.restore();

    // the big flash: only on the bar's first beat, and soft
    if (ch >= 2 && ch <= 7 && n % 4 === 0) {
      ctx.fillStyle = `rgb(255 244 235 / ${(0.42 * Math.exp(-8 * ph) * (0.6 + 0.4 * e)).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    // a new phrase: the film winds on, the frame lurches and a strip of black runs past the gate
    if (ch > 0 && bar % 16 < 0.6) {
      const y = lerp(-h * 0.2, h * 1.1, (bar % 16) / 0.6);
      ctx.fillStyle = '#050403';
      ctx.fillRect(0, y, w, h * 0.22);
      ctx.fillStyle = '#ff9a3c';
      ctx.fillRect(0, y - 3, w, 2);
    }

    // date stamp, burnt in bottom right (only on the prints, never in the viewfinder)
    if (stamp) {
      ctx.font = `700 ${m * 0.04}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'right';
      ctx.shadowColor = '#ff5a00';
      ctx.shadowBlur = m * 0.015;
      ctx.fillStyle = '#ffa23c';
      ctx.fillText(`'03  7 19   ${stamp}`, w * 0.95, h * 0.82);
      ctx.shadowBlur = 0;
      ctx.textAlign = 'left';
    }
  },
};
