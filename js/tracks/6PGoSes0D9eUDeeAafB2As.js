// LOVE. (feat. Zacari) — tender and plain-spoken: asking someone to keep it
// real, to stay the same when nobody is looking. Soft, sure, a little shy.
// STYLE: instant photographs. Everything is seen as polaroids: shot, spat out,
// developing from murky blue-grey into warm colour, then dropped on the stack.
// STORY: a red brick wall, a white shirt. The ronin takes their picture; we
// see it through the viewfinder, then in the ronin's own hands as it develops.
// The photos pile up on the SUV's dashboard, a whole road of them. The last
// one is on the self-timer: the two of them, dancing.
//   0 an empty polaroid develops: brick (title)   1 the ronin raises the camera at the wall
//   2 POV through the viewfinder: flash            3 POV: the print developing in the ronin's hands
//   4 the stack grows on the dashboard             5 the last photo: both of them, dancing
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const BRICK = '#9e2d2f', MORTAR = '#d5d6e5', SHIRT = '#eef0f6', DARK = '#3f2b34';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#fbf7f2', accent: '#e05a5f', scrim: '#3f2b34' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.05) contrast(1.05)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Stand there. Just like that.' },
    { at: 0.32, until: 0.47, text: 'No pose. The real one.' },
    { at: 0.48, until: 0.63, text: 'It takes a minute to show up. Worth the wait.' },
    { at: 0.64, until: 0.81, text: 'Every mile, another one for the pile.' },
    { at: 0.84, until: 0.97, text: 'Keep the honest ones. Keep this one.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);

    const bricks = (x0, y0, bw, bh, s) => {
      ctx.fillStyle = MORTAR;
      ctx.fillRect(x0, y0, bw, bh);
      const rh = s * 0.5, rw = s * 1.4;
      for (let r = 0, y = y0; y < y0 + bh; r++, y += rh) {
        for (let c = -1, x = x0 - (r % 2) * rw * 0.5; x < x0 + bw; c++, x += rw) {
          ctx.fillStyle = mix(BRICK, '#6c3946', rnd(r * 50 + c, 3) * 0.6);
          ctx.fillRect(Math.max(x0, x + s * 0.05), y + s * 0.05, Math.min(rw - s * 0.1, x0 + bw - x), rh - s * 0.1);
        }
      }
    };
    // the picture inside every print: wall, the white shirt, sometimes a road, sometimes the two of them
    const picture = (kind, x, y, pw, ph, seed) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, pw, ph);
      ctx.clip();
      const s = Math.min(pw, ph);
      if (kind === 'wall' || kind === 'them') {
        bricks(x, y, pw, ph, s * 0.12);
        if (kind === 'them') {
          // the other one, in a white shirt, against the brick
          const fx = x + pw * 0.5, fy = y + ph * 1.02;
          ctx.fillStyle = SHIRT;
          ctx.beginPath();
          ctx.ellipse(fx, fy, s * 0.26, s * 0.42, 0, Math.PI, TAU);
          ctx.fill();
          ctx.fillStyle = DARK;
          ctx.beginPath();
          ctx.arc(fx, fy - s * 0.52, s * 0.13, 0, TAU);
          ctx.fill();
        }
      } else if (kind === 'road') {
        const g = ctx.createLinearGradient(0, y, 0, y + ph);
        g.addColorStop(0, '#f2b38a');
        g.addColorStop(0.55, '#e7d7c8');
        g.addColorStop(0.56, '#6c5a55');
        g.addColorStop(1, '#3f2b34');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#e6e6f1';
        ctx.beginPath();
        ctx.moveTo(x + pw * 0.49, y + ph * 0.56);
        ctx.lineTo(x + pw * 0.51, y + ph * 0.56);
        ctx.lineTo(x + pw * 0.62, y + ph);
        ctx.lineTo(x + pw * 0.38, y + ph);
        ctx.fill();
      } else if (kind === 'sunset') {
        ctx.fillStyle = '#d97c6a';
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#ffd7a0';
        ctx.beginPath();
        ctx.arc(x + pw * 0.5, y + ph * 0.6, s * 0.18, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#3f2b34';
        ctx.fillRect(x, y + ph * 0.68, pw, ph);
        suv(ctx, x + pw * 0.3, y + ph * 0.7, s * 0.035, '#2a1d22', { open: 1 });
      } else if (kind === 'us') {
        ctx.fillStyle = '#e7c3b2';
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#9b8692';
        ctx.fillRect(x, y + ph * 0.78, pw, ph);
        suv(ctx, x + pw * 0.24, y + ph * 0.8, s * 0.04, '#3f2b34', { glass: '#d5d6e5' });
        dancer(ctx, x + pw * 0.56, y + ph * 0.84, s * 0.07, DARK, bar / 2);
        dancer(ctx, x + pw * 0.76, y + ph * 0.84, s * 0.07, '#b22229', bar / 2 + 1);
      }
      ctx.restore();
    };
    // a print: white border, thick at the bottom, and the chemistry coming up
    const print = (x, y, pw, kind, dev, seed, rot = 0, note = '') => {
      const ph = pw * 1.06, b = pw * 0.06;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-pw / 2 + pw * 0.02, -ph / 2 + pw * 0.03, pw, ph * 1.12);
      ctx.fillStyle = '#f7f5ef';
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph * 1.12);
      const ix = -pw / 2 + b, iy = -ph / 2 + b, iw = pw - b * 2, ih = iw;
      picture(kind, ix, iy, iw, ih, seed);
      // developing: murky blue-grey first, then the colour comes through warm
      if (dev < 1) {
        ctx.fillStyle = `rgba(52,64,80,${1 - smooth(0, 0.85, dev)})`;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.fillStyle = `rgba(255,220,180,${0.25 * Math.sin(dev * Math.PI)})`;
        ctx.fillRect(ix, iy, iw, ih);
      }
      if (note) {
        ctx.fillStyle = '#4a3a44';
        ctx.font = `italic ${pw * 0.08}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(note, 0, iy + ih + pw * 0.15);
      }
      ctx.restore();
    };

    if (shot === 0) {
      // one print on a dark table, coming up out of the murk: a brick wall
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      print(w * 0.62, h * 0.48, m * 0.42, 'wall', smooth(0.05, 1, u), 1, -0.06);
    }

    if (shot === 1) {
      // the wall, the white shirt, the ronin stepping back with the camera
      bricks(0, 0, w, h * 0.82, m * 0.08);
      ctx.fillStyle = '#5a4a50';
      ctx.fillRect(0, h * 0.82, w, h);
      const ox = w * 0.66, oy = h * 0.86;
      ctx.fillStyle = SHIRT;
      ctx.beginPath();
      ctx.ellipse(ox, oy - m * 0.14, m * 0.06, m * 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.arc(ox, oy - m * 0.3, m * 0.035, 0, TAU);
      ctx.fill();
      ctx.fillRect(ox - m * 0.035, oy - m * 0.04, m * 0.025, m * 0.05);
      ctx.fillRect(ox + m * 0.01, oy - m * 0.04, m * 0.025, m * 0.05);
      const back = smooth(0, 0.6, u);
      shooter(ctx, w * lerp(0.4, 0.3, back), oy, m * 0.075, '#1d1418', { dir: 1, flash: u > 0.85 ? (1 - u) * 6 : 0 });
    }

    if (shot === 2) {
      // through the viewfinder: a rounded window into the dark, the shirt, the wall, a flash
      bricks(0, 0, w, h, m * 0.12);
      const bob = Math.sin(bar * Math.PI) * m * 0.01;
      ctx.fillStyle = SHIRT;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.0 + bob, m * 0.22, m * 0.42, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.arc(w * 0.5 + Math.sin(t * 0.8) * m * 0.01, h * 0.42 + bob, m * 0.13, 0, TAU);
      ctx.fill();
      // the smile, a quick curve, because they could not keep a straight face
      ctx.strokeStyle = '#e6e6f1';
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.44 + bob, m * 0.05, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // the viewfinder mask
      ctx.fillStyle = '#0e0b0d';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      const vw = w * 0.62, vh = h * 0.7, r = m * 0.06, vx = (w - vw) / 2, vy = (h - vh) / 2;
      ctx.moveTo(vx + r, vy);
      ctx.arcTo(vx, vy, vx, vy + r, r);
      ctx.arcTo(vx, vy + vh, vx + r, vy + vh, r);
      ctx.arcTo(vx + vw, vy + vh, vx + vw, vy + vh - r, r);
      ctx.arcTo(vx + vw, vy, vx + vw - r, vy, r);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(w * 0.47, h * 0.47, w * 0.06, h * 0.06);
      const fl = u > 0.7 ? Math.exp(-(u - 0.7) * 25) : 0;
      if (fl > 0.01) {
        ctx.fillStyle = `rgba(255,255,255,${fl})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 3) {
      // in the ronin's own hands: the print shaken a little, coming up as we watch
      ctx.fillStyle = '#4a3a40';
      ctx.fillRect(0, 0, w, h);
      bricks(0, 0, w, h * 0.5, m * 0.1);
      ctx.fillStyle = 'rgba(30,20,25,0.55)';
      ctx.fillRect(0, 0, w, h);
      const shake = Math.sin(t * 14) * m * 0.006 * (1 - smooth(0.4, 0.8, u));
      print(w * 0.5 + shake, h * 0.52, m * 0.5, 'them', smooth(0.1, 1, u), 3, 0.03);
      // thumbs at the bottom corners of the print
      ctx.fillStyle = '#2a1d22';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * m * 0.24 + shake, h * 0.86, m * 0.05, m * 0.09, d * 0.4, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 4) {
      // the dashboard: prints piling up as the road goes by through the glass
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      g.addColorStop(0, '#f2b38a');
      g.addColorStop(1, '#e7d7c8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = '#6c5a55';
      ctx.fillRect(0, h * 0.42, w, h * 0.2);
      for (let n = 0; n < 6; n++) {
        const z = (n / 6 + t * 0.25) % 1;
        ctx.fillStyle = '#e6e6f1';
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + z * 6), lerp(h * 0.42, h * 0.62, z * z), m * 0.008 * (1 + z * 6), m * 0.02 * (1 + z * 3));
      }
      ctx.fillStyle = '#241a1f';
      ctx.fillRect(0, h * 0.55, w, h);
      ctx.fillRect(0, 0, w, h * 0.06);
      const kinds = ['wall', 'road', 'them', 'sunset', 'road', 'them', 'sunset', 'wall'];
      const count = 2 + Math.floor(smooth(0, 1, u) * 6);
      for (let n = 0; n < count; n++) {
        const landing = n === count - 1 ? smooth(0, 0.3, (bar % 2) / 2) : 1;
        print(w * (0.3 + rnd(n, 9) * 0.4), lerp(h * 0.3, h * (0.72 + rnd(n, 10) * 0.08), landing), m * 0.2, kinds[n], 1, n, (rnd(n, 11) - 0.5) * 0.6);
      }
      // the wheel's rim at the bottom of frame: this is the ronin's seat
      ctx.strokeStyle = '#0e0a0c';
      ctx.lineWidth = m * 0.04;
      ctx.beginPath();
      ctx.arc(w * 0.28, h * 1.25, m * 0.42, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    if (shot === 5) {
      // the last print, on top of the pile: the two of them, dancing by the SUV
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 7; n++) print(w * (0.2 + rnd(n, 20) * 0.6), h * (0.3 + rnd(n, 21) * 0.4), m * 0.24, ['wall', 'road', 'them', 'sunset'][n % 4], 1, n, (rnd(n, 22) - 0.5) * 0.9);
      ctx.fillStyle = 'rgba(30,20,25,0.45)';
      ctx.fillRect(0, 0, w, h);
      print(w * 0.55, h * 0.47, m * 0.5, 'us', smooth(0.05, 0.75, u), 9, -0.03, smooth(0.6, 0.8, u) > 0.5 ? 'us' : '');
    }
  },
};
