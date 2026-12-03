// Modern Guilt — cool, low-grade paranoia; feeling watched, feeling complicit.
// STYLE: black-and-white street photography. Held stills, hard low sun, long
// shadows; a shutter closes between shots. Four frames a second.
// STORY: the ronin works the street with a camera, catching strangers'
// shadows; then the shadows turn toward the ronin; the last frame is the
// ronin photographing their own shadow.
//   0 empty pavement, the light (title)   1 a stranger's long shadow, caught
//   2 a crossing full of shadows          3 contact sheet: frames in a row
//   4 the shadows have turned around      5 the ronin's own shadow, photographed
// First person: shot 1 is through the ronin's viewfinder; shot 5 cuts from the ronin on
// the pavement to their own eyes, looking down past their feet at their shadow, and shoots.
import { rnd, walker, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const PALE = '#e9e6df', MID = '#8e8880', DARK = '#151313';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#ffffff', accent: '#d8d3cc', scrim: '#1a1818' },
  style: { fps: 4, overlay: 'grain', grade: 'grayscale(1) contrast(1.4)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You only take the picture. That is all.' },
    { at: 0.32, until: 0.47, text: 'Everyone walking somewhere, carrying something.' },
    { at: 0.48, until: 0.63, text: 'Look long enough and you are part of it.' },
    { at: 0.64, until: 0.81, text: 'Then it feels like the street is looking back.' },
    { at: 0.84, until: 0.97, text: 'Nobody is clean. Take that picture too.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
    // the shutter: closes at the very start and end of each shot
    const shut = Math.max(1 - smooth(0, 0.05, u), smooth(0.96, 1, u));

    // a long shadow cast from a figure's feet away from a low sun on the right
    // the figure laid flat along the ground: lean is how far it slants (left is +),
    // drop how much it is squashed (negative throws it toward the viewer)
    const shadow = (x, y, s, lean, drop = 0.35, alpha = 0.92, fn = walker) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(1, 0, lean, drop, 0, 0);
      ctx.globalAlpha = alpha;
      fn(ctx, 0, 0, s, DARK, { dir: -1 });
      ctx.restore();
    };
    const pavement = (y0, tone = PALE) => {
      ctx.fillStyle = tone;
      ctx.fillRect(0, y0, w, h - y0);
      // paving joints
      ctx.strokeStyle = 'rgb(0 0 0 / 0.12)';
      ctx.lineWidth = 1;
      for (let n = 0; n < 14; n++) {
        const y = y0 + (h - y0) * Math.pow(n / 14, 1.6);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };
    const wallBlock = (y1) => {
      // a building wall and a hard diagonal of sun across it
      ctx.fillStyle = MID;
      ctx.fillRect(0, 0, w, y1);
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w * 0.55, 0);
      ctx.lineTo(w * 0.25, y1);
      ctx.lineTo(0, y1);
      ctx.fill();
      ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
      for (let n = 0; n < 5; n++) ctx.fillRect(w * (0.58 + n * 0.09), y1 * 0.2, w * 0.05, y1 * 0.5);
    };

    // looking through the camera: dark eyepiece around the frame, corner marks, focus ring, a meter
    const viewfinder = (fire = 0) => {
      const x0 = w * 0.17, y0 = h * 0.17, fw = w * 0.66, fh = h * 0.62;
      ctx.fillStyle = 'rgb(0 0 0 / 0.72)';
      ctx.fillRect(0, 0, w, y0);
      ctx.fillRect(0, y0 + fh, w, h - y0 - fh);
      ctx.fillRect(0, y0, x0, fh);
      ctx.fillRect(x0 + fw, y0, w - x0 - fw, fh);
      ctx.strokeStyle = 'rgb(255 255 255 / 0.85)';
      ctx.lineWidth = 2;
      const k = m * 0.05;
      for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x0 + fw, y0, -1, 1], [x0, y0 + fh, 1, -1], [x0 + fw, y0 + fh, -1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * k, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * k);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, m * 0.06, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2 - m * 0.06, h / 2);
      ctx.lineTo(w / 2 + m * 0.06, h / 2);
      ctx.stroke();
      // light meter under the frame: ticks and a needle that settles
      const my = y0 + fh + h * 0.045;
      ctx.fillStyle = 'rgb(255 255 255 / 0.8)';
      for (let n = -4; n <= 4; n++) ctx.fillRect(w / 2 + n * m * 0.03 - 1, my, 2, n === 0 ? m * 0.022 : m * 0.012);
      ctx.fillRect(w / 2 + Math.sin(t * 3) * m * 0.03 * (1 - u) - 2, my - m * 0.012, 4, m * 0.012);
      if (fire > 0.05) {
        ctx.fillStyle = `rgba(255,255,255,${fire * 0.85})`;
        ctx.fillRect(0, 0, w, h);
      }
    };

    ctx.fillStyle = PALE;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      // empty pavement, a kerb, the light raking across; a gold-free newspaper bar slides
      wallBlock(h * 0.45);
      pavement(h * 0.45);
      ctx.fillStyle = DARK;
      ctx.fillRect(0, h * 0.45, w, h * 0.012);
      // a lamp post and its long shadow
      ctx.fillRect(w * 0.8, h * 0.1, m * 0.012, h * 0.62);
      ctx.save();
      ctx.translate(w * 0.8, h * 0.72);
      ctx.transform(1, 0, 1.8, 0.35, 0, 0);
      ctx.fillRect(-m * 0.006, -h * 0.62, m * 0.012, h * 0.62);
      ctx.restore();
    }

    if (shot === 1) {
      // a stranger crosses the frame; their shadow is three times as long as they are
      wallBlock(h * 0.32);
      pavement(h * 0.32);
      const x = lerp(w * 0.75, w * 0.6, u);
      shadow(x, h * 0.78, m * 0.07, 2.4, 0.4);
      walker(ctx, x, h * 0.78, m * 0.07, DARK);
      // a briefcase
      ctx.fillStyle = DARK;
      ctx.fillRect(x + m * 0.04, h * 0.78 - m * 0.09, m * 0.05, m * 0.035);
      viewfinder(u > 0.8 ? Math.exp(-(u - 0.8) * 40) : 0);
    }

    if (shot === 2) {
      // from above: a crossing, stripes, a dozen walkers and their shadows all pointing the same way
      ctx.fillStyle = '#4a4644';
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 9; n++) {
        ctx.fillStyle = PALE;
        ctx.fillRect(w * 0.14, h * (0.08 + n * 0.1), w * 0.72, h * 0.055);
      }
      for (let n = 0; n < 12; n++) {
        const dirn = n % 2 ? 1 : -1;
        const x = ((rnd(n, 1) * w + dirn * t * m * 0.04) % w + w) % w, y = h * (0.12 + rnd(n, 2) * 0.8);
        const s = m * 0.028;
        // top-down: a hat disc and a long shadow
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-Math.PI * 0.12);
        ctx.fillStyle = 'rgb(10 10 10 / 0.85)';
        ctx.fillRect(-s * 0.35, 0, s * 0.7, s * 6);
        ctx.restore();
        ctx.fillStyle = DARK;
        ctx.beginPath();
        ctx.arc(x, y, s * 0.7, 0, TAU);
        ctx.fill();
      }
      // the ronin at the corner, camera up
      shooter(ctx, w * 0.08, h * 0.95, m * 0.06, '#000000', { dir: 1, flash: Math.exp(-((t * 0.5) % 1) * 12) * 0.6 });
    }

    if (shot === 3) {
      // a contact sheet on a light table: the day's frames, one circled in grease pencil
      ctx.fillStyle = '#d4d0c8';
      ctx.fillRect(0, 0, w, h);
      const cols = 4, rows = 3, fw = w * 0.2, fh = fw * 0.66, ox = w * 0.1, oy = h * 0.14;
      const shown = Math.floor(smooth(0, 0.6, u) * cols * rows + 1);
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const n = r * cols + c;
        const x = ox + c * fw * 1.04, y = oy + r * fh * 1.18;
        ctx.fillStyle = '#111';
        ctx.fillRect(x - 4, y - 4, fw + 8, fh + 8);
        if (n >= shown) continue;
        ctx.fillStyle = n % 3 ? '#bdb7ae' : '#9b958c';
        ctx.fillRect(x, y, fw, fh);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, fw, fh);
        ctx.clip();
        const fx = x + fw * (0.3 + rnd(n, 3) * 0.4), fy = y + fh * 0.8;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.transform(1, 0, 2.2, 0.4, 0, 0);
        walker(ctx, 0, 0, fh * 0.07, '#1a1a1a');
        ctx.restore();
        walker(ctx, fx, fy, fh * 0.07, '#111');
        ctx.restore();
        ctx.fillStyle = '#444';
        ctx.font = `${m * 0.014}px ui-monospace, Menlo, monospace`;
        ctx.fillText(`${n + 14}A`, x, y + fh + m * 0.02);
      }
      // the grease pencil circle around the frame where someone was looking at the camera
      if (u > 0.65) {
        const c = 2, r = 1, x = ox + c * fw * 1.04 + fw / 2, y = oy + r * fh * 1.18 + fh / 2;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.ellipse(x, y, fw * 0.62, fh * 0.66, -0.1, 0, TAU * smooth(0.65, 0.85, u));
        ctx.stroke();
      }
    }

    if (shot === 4) {
      // the same street, but every shadow points back at the camera, longer each frame
      wallBlock(h * 0.3);
      pavement(h * 0.3);
      const creep = lerp(0.6, 1.6, smooth(0, 1, u));
      for (let n = 0; n < 5; n++) {
        const x = w * (0.18 + n * 0.16), y = h * (0.5 + rnd(n, 5) * 0.08), s = m * 0.04;
        shadow(x, y, s, (0.5 - n / 4) * 0.8, -creep); // every shadow reaching toward the camera
        walker(ctx, x, y, s, DARK);
      }
      // a dark vignette closing in
      const g = ctx.createRadialGradient(w / 2, h / 2, m * 0.2, w / 2, h / 2, m * 0.9);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${0.3 + 0.4 * u})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    if (shot === 5 && u < 0.45) {
      // the ronin alone on the pavement, turning the camera down at their own long shadow
      pavement(0);
      const x = w * 0.62, y = h * 0.5, s = m * 0.08;
      shadow(x, y, s, 1.1, -1.3, 0.95, shooter);
      shooter(ctx, x, y, s, '#000000', { dir: -1 });
    }

    if (shot === 5 && u >= 0.45) {
      // first person, looking down: paving running away, the shadow stretching from your own feet
      ctx.fillStyle = PALE;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.14)';
      ctx.lineWidth = 1;
      for (let n = 0; n < 12; n++) {
        const y = h * Math.pow(n / 12, 1.5);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let n = -6; n <= 6; n++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + n * w * 0.05, 0);
        ctx.lineTo(w / 2 + n * w * 0.16, h);
        ctx.stroke();
      }
      // the shadow: hat, cloak, the camera held up, thrown long ahead of you
      const fx = w * 0.5, fy = h * 0.66;
      shadow(fx, fy, m * 0.11, -0.12, 0.95, 0.95, shooter);
      // your own two feet in sandals, toes toward the shadow, trouser hems at the edge
      for (const side of [-1, 1]) {
        const x = fx + side * m * 0.085, y = fy + m * 0.05;
        ctx.fillStyle = '#6d6863';
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.05, m * 0.09, side * 0.08, 0, TAU);
        ctx.fill();
        ctx.fillStyle = DARK;
        ctx.fillRect(x - m * 0.052, y - m * 0.02, m * 0.104, m * 0.016); // strap
        ctx.fillRect(x - m * 0.008, y - m * 0.07, m * 0.016, m * 0.05); // thong
        ctx.fillStyle = '#2a2725';
        ctx.fillRect(x - m * 0.065, y + m * 0.07, m * 0.13, h); // hem
      }
      const fire = u > 0.85 ? Math.exp(-(u - 0.85) * 50) : 0;
      viewfinder(fire);
    }

    // the shutter blades
    if (shut > 0) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, (h / 2) * shut);
      ctx.fillRect(0, h - (h / 2) * shut, w, (h / 2) * shut);
    }
    void beat;
  },
};
