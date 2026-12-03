// Inheritance — Lord Of The Isles, Ellen Renton. What we are handed, damaged or whole,
// and what we choose to add to it. A quiet spoken piece over a slow pulse.
// STYLE: a pressed-flower herbarium: specimens taped to foxed paper, typed labels,
// pencil-and-wash field sketches pasted in beside them.
// STORY: the ronin stops the SUV for a flower on the verge, photographs it, presses it
// into an old book of other people's flowers, and tapes it beside the oldest one.
//   0 an old specimen page (title)            1 field sketch: the SUV on the verge, kneeling
//   2 through the viewfinder: the flower      3 the scan slips; the old page arrives damaged
//   4 pages of older hands, fanned            5 the new flower beside the oldest
import { rnd, clamp, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAPER = '#e8dfc9', INK = '#3a3128';

export default {
  kind: '2d',
  look: { fg: '#2e261e', accent: '#8f4a34', scrim: '#e8dfc9' },
  style: { fps: 6, overlay: 'paper', grade: 'sepia(0.12)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You stop for the small things on the verge.' },
    { at: 0.32, until: 0.47, text: 'Keep a record. Light fades; paper holds.' },
    { at: 0.48, until: 0.63, text: 'Some of what you were handed arrives broken.' },
    { at: 0.64, until: 0.81, text: 'Every page was someone else’s before it was yours.' },
    { at: 0.84, until: 0.97, text: 'Press your own beside theirs, and go on.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS), k = Math.floor(t * 6);
    const sway = Math.sin(t * 1.3) * 0.03; // the specimens breathe a little in the air from the page

    // a page of foxed paper
    const page = (x, y, pw, ph, tone, seed) => {
      ctx.fillStyle = mix(PAPER, '#b89a6a', tone);
      ctx.fillRect(x, y, pw, ph);
      for (let n = 0; n < 18; n++) {
        ctx.fillStyle = `rgb(140 100 50 / ${0.05 + 0.08 * rnd(n, seed)})`;
        ctx.beginPath();
        ctx.arc(x + pw * rnd(n, seed + 1), y + ph * rnd(n, seed + 2), m * (0.004 + 0.012 * rnd(n, seed + 3)), 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgb(90 70 40 / 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, pw, ph);
    };
    const tape = (x, y, len, ang) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgb(240 230 190 / 0.6)';
      ctx.fillRect(-len / 2, -m * 0.008, len, m * 0.016);
      ctx.restore();
    };
    // a pressed flower: a wandering stem, flat leaves, petals gone thin with age
    const flower = (x, y, s, petal, seed, fade) => {
      const col = (c) => mix(c, PAPER, fade);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway * (rnd(seed, 9) - 0.5) * 2);
      ctx.strokeStyle = col('#5b6b3a');
      ctx.lineWidth = s * 0.03;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(s * 0.12 * (rnd(seed, 1) - 0.5), -s * 0.4, s * 0.2 * (rnd(seed, 2) - 0.5), -s * 0.7, 0, -s);
      ctx.stroke();
      for (let n = 0; n < 4; n++) {
        const ly = -s * (0.18 + n * 0.17), side = n % 2 ? 1 : -1;
        ctx.fillStyle = col(n % 2 ? '#6f7d45' : '#56663a');
        ctx.beginPath();
        ctx.ellipse(side * s * 0.1, ly, s * 0.12, s * 0.04, side * 0.6, 0, TAU);
        ctx.fill();
      }
      const np = 5 + Math.floor(rnd(seed, 3) * 3);
      for (let n = 0; n < np; n++) {
        ctx.save();
        ctx.translate(0, -s);
        ctx.rotate((n / np) * TAU + rnd(seed, 4));
        ctx.fillStyle = col(petal);
        ctx.beginPath();
        ctx.ellipse(0, -s * 0.09, s * 0.05, s * 0.1, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = col('#c79a32');
      ctx.beginPath();
      ctx.arc(0, -s, s * 0.035, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    const label = (x, y, lines, seed) => {
      ctx.fillStyle = '#f2ecdc';
      ctx.fillRect(x, y, m * 0.26, m * 0.075);
      ctx.strokeStyle = 'rgb(60 50 40 / 0.5)';
      ctx.strokeRect(x, y, m * 0.26, m * 0.075);
      ctx.fillStyle = INK;
      ctx.font = `${m * 0.017}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'left';
      lines.forEach((l, n) => ctx.fillText(l, x + m * 0.012, y + m * (0.025 + n * 0.022) + (rnd(seed + n, k) - 0.5)));
    };

    ctx.fillStyle = '#2a2219';
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      page(w * 0.2, h * 0.06, w * 0.6, h * 0.88, 0.15, 1);
      flower(w * 0.5, h * 0.78, m * 0.5, '#8a5a8f', 11, 0.45);
      tape(w * 0.5, h * 0.62, m * 0.12, 0.3);
      label(w * 0.56, h * 0.76, ['No. 1', 'hand unknown', 'date faded'], 3);
    }

    if (shot === 1) {
      // a field sketch pasted onto the page: pencil lines, a thin wash of sky
      page(w * 0.08, h * 0.06, w * 0.84, h * 0.88, 0.05, 2);
      const sx = w * 0.14, sy = h * 0.12, sw = w * 0.72, sh = h * 0.66;
      ctx.fillStyle = mix('#a9c0c8', PAPER, 0.45);
      ctx.fillRect(sx, sy, sw, sh * 0.62);
      ctx.fillStyle = mix('#b7a66d', PAPER, 0.4);
      ctx.fillRect(sx, sy + sh * 0.62, sw, sh * 0.38);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x <= sw; x += sw / 30) ctx.lineTo(sx + x, sy + sh * (0.45 - 0.12 * Math.sin(x / sw * 5) * rnd(Math.floor(x), 3)));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx, sy + sh * 0.7);
      ctx.lineTo(sx + sw, sy + sh * 0.66);
      ctx.stroke();
      suv(ctx, sx + sw * (0.3 - 0.06 * smooth(0, 0.4, 1 - u)), sy + sh * 0.7, m * 0.03, INK, { glass: mix('#a9c0c8', PAPER, 0.3), dir: 1 });
      for (let n = 0; n < 12; n++) flower(sx + sw * (0.55 + 0.35 * rnd(n, 5)), sy + sh * (0.9 + 0.08 * rnd(n, 6)), m * 0.07, n % 3 ? '#c96a4a' : '#e0c04a', 40 + n, 0.2);
      // the ronin crouched over one of them
      ctx.save();
      ctx.translate(sx + sw * 0.62, sy + sh * 0.92);
      ctx.rotate(0.35);
      walker(ctx, 0, 0, m * 0.035, INK);
      ctx.restore();
      tape(sx, sy, m * 0.1, -0.7);
      tape(sx + sw, sy + sh, m * 0.1, -0.7);
      label(w * 0.62, h * 0.8, ['Verge, km 412', 'stopped the car', 'for this one'], 7);
    }

    if (shot === 2) {
      // first person: the ronin's eye at the viewfinder, the flower filling it
      ctx.fillStyle = '#0d0b09';
      ctx.fillRect(0, 0, w, h);
      const vx = w * 0.18, vy = h * 0.14, vw = w * 0.64, vh = h * 0.72;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(vx, vy, vw, vh, m * 0.03);
      ctx.clip();
      const focus = smooth(0, 0.45, u);
      ctx.fillStyle = mix('#7f8f5a', '#a8b07a', 0.5);
      ctx.fillRect(vx, vy, vw, vh);
      ctx.filter = `blur(${(1 - focus) * 8}px)`;
      for (let n = 0; n < 9; n++) flower(vx + vw * rnd(n, 21), vy + vh * (1.1 + 0.2 * rnd(n, 22)), m * 0.35, '#d9c27a', 60 + n, 0.55);
      ctx.filter = `blur(${(1 - focus) * 4}px)`;
      flower(vx + vw * 0.5, vy + vh * 1.15, m * 0.95, '#c96a4a', 77, 0);
      ctx.filter = 'none';
      // a white frame: the shutter fires once it is sharp
      const shut = u > 0.6 && u < 0.66 ? 1 : 0;
      if (shut) {
        ctx.fillStyle = 'rgb(255 255 255 / 0.85)';
        ctx.fillRect(vx, vy, vw, vh);
      }
      ctx.restore();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.7)';
      ctx.lineWidth = 1.5;
      const c = m * 0.04;
      for (const [ex, ey] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = vx + vw * ex + (ex ? -m * 0.03 : m * 0.03), y = vy + vh * ey + (ey ? -m * 0.03 : m * 0.03);
        ctx.beginPath();
        ctx.moveTo(x, y + (ey ? -c : c));
        ctx.lineTo(x, y);
        ctx.lineTo(x + (ex ? -c : c), y);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgb(255 255 255 / 0.75)';
      ctx.font = `${m * 0.02}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.fillText(`f/2.8  1/250  ${focus > 0.95 ? '●' : '○'}`, vx + m * 0.03, vy + vh + m * 0.04);
    }

    if (shot === 3) {
      // the old page arrives as a damaged scan: bands slide sideways and drift back
      page(w * 0.1, h * 0.06, w * 0.8, h * 0.88, 0.25, 3);
      flower(w * 0.35, h * 0.85, m * 0.55, '#7a4a6a', 12, 0.5);
      flower(w * 0.62, h * 0.88, m * 0.48, '#4a6a8a', 13, 0.55);
      label(w * 0.6, h * 0.1, ['No. 7', 'grandmother?', 'pressed in rain'], 9);
      const C = ctx.canvas, sxr = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const amt = 1 - smooth(0.6, 1, u);
      for (let n = 0; n < 14; n++) {
        const y = (n / 14) * h, hh = h / 14, dx = (rnd(n, k) - 0.5) * m * 0.3 * amt * (n % 3 ? 0.4 : 1);
        if (Math.abs(dx) < 1) continue;
        ctx.drawImage(C, 0, y * sxr, C.width, hh * sxr, dx * sxr, y * sxr, C.width, hh * sxr);
      }
      ctx.restore();
    }

    if (shot === 4) {
      // three pages fanned out: older hands, older flowers, fainter each time
      for (let n = 0; n < 3; n++) {
        ctx.save();
        ctx.translate(w * (0.3 + n * 0.2), h * 0.5);
        ctx.rotate(lerp(-0.18, 0.12, n / 2) + (n === 2 ? smooth(0, 1, u) * 0.05 : 0));
        page(-w * 0.17, -h * 0.4, w * 0.34, h * 0.8, 0.4 - n * 0.15, 20 + n);
        flower(0, h * 0.3, m * 0.42, ['#6a5a7a', '#8a6a4a', '#b04a3a'][n], 30 + n, 0.6 - n * 0.22);
        ctx.restore();
      }
      label(w * 0.62, h * 0.82, ['three hands', 'one book', 'still adding'], 13);
    }

    if (shot === 5) {
      // the oldest flower and the new one, side by side; a small ink drawing of the road below
      page(w * 0.08, h * 0.06, w * 0.84, h * 0.88, 0.12, 4);
      flower(w * 0.34, h * 0.68, m * 0.5, '#8a5a8f', 11, 0.45);
      const fresh = smooth(0, 0.35, u);
      ctx.globalAlpha = fresh;
      flower(w * 0.62, h * 0.68, m * 0.5, '#c96a4a', 77, 0);
      tape(w * 0.62, h * 0.52, m * 0.12, -0.25);
      ctx.globalAlpha = 1;
      tape(w * 0.34, h * 0.52, m * 0.12, 0.3);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.86);
      ctx.lineTo(w * 0.85, h * 0.86);
      ctx.stroke();
      suv(ctx, w * 0.7, h * 0.86, m * 0.014, INK, { dir: -1, open: 1 });
      walker(ctx, w * 0.75, h * 0.86, m * 0.016, INK);
      label(w * 0.12, h * 0.1, ['No. 1  /  No. 112', 'same page', 'new hand'], 17);
    }
  },
};
