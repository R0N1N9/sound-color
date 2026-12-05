// Modern Guilt — cool, low-grade paranoia; feeling watched, feeling complicit.
// STYLE: black-and-white street photography. Hard low sun, long shadows; a
// shutter closes between sections and flicks on the cuts. Four frames a second.
// STORY: the ronin parks in a city and works the street with a camera, catching
// strangers' shadows; on the contact sheet one stranger is looking straight
// back; after that the street feels like it is watching; the shadows turn, the
// ronin hurries, then runs, and is ringed by shadows; turns and shoots first;
// at last photographs their own shadow and drives on with the print.
//   0 empty pavement (title)     1 parking, stepping out        2 a stranger's shadow, caught
//   3 a crossing full of shadows 4 the contact sheet            5 one of them is looking back
//   6 followed                   7 the shadows turn             8 running
//   9 ringed; shoot first (climax)   10 the ronin's own shadow   11 driving on with the print
import { rnd, walker, shooter, suv, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const PALE = '#e9e6df', MID = '#8e8880', DARK = '#151313';
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.75, 0.86, 0.95];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 4, 4, 4, 8, 8];

export default {
  kind: '2d',
  look: { fg: '#ffffff', accent: '#d8d3cc', scrim: '#1a1818' },
  style: { fps: 4, overlay: 'grain', grade: 'grayscale(1) contrast(1.4)', type: 'caps', kick: 0.4 },
  acts: [
    { at: 0.055, until: 0.125, text: 'Another city. Park, and walk.' },
    { at: 0.135, until: 0.215, text: 'You only take the picture. That is all.' },
    { at: 0.225, until: 0.305, text: 'Everyone walking somewhere, carrying something.' },
    { at: 0.315, until: 0.395, text: 'Look long enough and you are part of it.' },
    { at: 0.405, until: 0.485, text: 'One of them was looking straight at you.' },
    { at: 0.495, until: 0.575, text: 'Now there is always someone a step behind.' },
    { at: 0.585, until: 0.665, text: 'Then it feels like the street is looking back.' },
    { at: 0.675, until: 0.745, text: 'You walk faster. Then you run.' },
    { at: 0.755, until: 0.855, text: 'Nowhere left to go. You turn and shoot first.' },
    { at: 0.865, until: 0.945, text: 'Nobody is clean. Take that picture too.' },
    { at: 0.955, until: 0.995, text: 'Drive on. Keep the print.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = 0.55 + 0.45 * (f.energy ?? 0.6);
    const m = Math.min(w, h);
    const n = f.n ?? Math.floor(bar);
    const { i: ch, u } = cut(p, MARKS);
    const sh = every(f, CADENCE[ch]);
    const hop = Math.abs(Math.sin(Math.PI * bar));
    const step = n + smooth(0, 0.5, bar - n); // a stride that lands on each beat

    // a long shadow cast from a figure's feet; lean is how far it slants (left is +), drop how much it is squashed
    const shadow = (x, y, s, lean, drop = 0.35, alpha = 0.92, fn = walker) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.transform(1, 0, lean, drop, 0, 0);
      ctx.globalAlpha = alpha;
      fn(ctx, 0, 0, s, DARK, { dir: -1 });
      ctx.restore();
    };
    const pavement = (y0, tone = PALE, scroll = 0) => {
      ctx.fillStyle = tone;
      ctx.fillRect(-w, y0, w * 3, h * 2);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.12)';
      ctx.lineWidth = 1;
      for (let q = 0; q < 14; q++) {
        const y = y0 + (h - y0) * Math.pow(q / 14, 1.6);
        ctx.beginPath();
        ctx.moveTo(-w, y);
        ctx.lineTo(w * 2, y);
        ctx.stroke();
      }
      if (scroll) for (let x = -((scroll % (w * 0.12)) + w * 0.12); x < w * 1.2; x += w * 0.12) {
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x - w * 0.05, h);
        ctx.stroke();
      }
    };
    // a building wall and a hard diagonal of sun across it; windows, some with someone in them
    const wallBlock = (y1, watchers = 0, scroll = 0) => {
      ctx.fillStyle = MID;
      ctx.fillRect(-w, -h, w * 3, y1 + h);
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.moveTo(-w, -h);
      ctx.lineTo(w * 0.55, -h);
      ctx.lineTo(w * 0.55, 0);
      ctx.lineTo(w * 0.25, y1);
      ctx.lineTo(-w, y1);
      ctx.fill();
      const span = w * 0.09, first = Math.floor(scroll / span);
      for (let q = -1; q < 13; q++) {
        const idx = first + q, x = q * span - (scroll % span) + w * 0.02;
        if (!scroll && (x < w * 0.55 || x > w * 0.95)) continue;
        ctx.fillStyle = 'rgb(0 0 0 / 0.35)';
        ctx.fillRect(x, y1 * 0.2, w * 0.05, y1 * 0.5);
        // a figure in the window: they show on the downbeat and stay a little longer each time
        if (watchers && rnd(idx, Math.floor(bar / 4)) < watchers) {
          ctx.fillStyle = `rgb(10 10 10 / ${0.5 + 0.5 * down})`;
          ctx.beginPath();
          ctx.arc(x + w * 0.025, y1 * 0.38, w * 0.011, 0, TAU);
          ctx.fill();
          ctx.fillRect(x + w * 0.012, y1 * 0.42, w * 0.026, y1 * 0.28);
        }
      }
    };
    // looking through the camera: dark eyepiece, corner marks, focus ring, a meter needle that twitches on the beat
    const viewfinder = (fire = 0) => {
      const x0 = w * 0.17, y0 = h * 0.17, fw = w * 0.66, fh = h * 0.62;
      ctx.fillStyle = 'rgb(0 0 0 / 0.72)';
      ctx.fillRect(-w, -h, w * 3, y0 + h);
      ctx.fillRect(-w, y0 + fh, w * 3, h * 2);
      ctx.fillRect(-w, y0, x0 + w, fh);
      ctx.fillRect(x0 + fw, y0, w * 2, fh);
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
      ctx.arc(w / 2, h / 2, m * (0.06 + 0.012 * beat), 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w / 2 - m * 0.06, h / 2);
      ctx.lineTo(w / 2 + m * 0.06, h / 2);
      ctx.stroke();
      const my = y0 + fh + h * 0.045;
      ctx.fillStyle = 'rgb(255 255 255 / 0.8)';
      for (let q = -4; q <= 4; q++) ctx.fillRect(w / 2 + q * m * 0.03 - 1, my, 2, q === 0 ? m * 0.022 : m * 0.012);
      ctx.fillRect(w / 2 + (Math.sin(t * 3) * 0.5 + (rnd(n, 4) - 0.5) * beat) * m * 0.06 - 2, my - m * 0.012, 4, m * 0.012);
      if (fire > 0.02) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(0.45, fire)})`;
        ctx.fillRect(-w, -h, w * 3, h * 3);
      }
    };
    // a small white-on-black frame counter in the corner of the finder
    const counter = (num) => {
      ctx.fillStyle = 'rgb(255 255 255 / 0.85)';
      ctx.font = `${m * 0.035}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'right';
      ctx.fillText(`${num}`, w * 0.83, h * 0.88);
      ctx.textAlign = 'left';
    };

    // ---- the worlds ----
    const parked = (roll) => {
      wallBlock(h * 0.42);
      pavement(h * 0.42);
      ctx.fillStyle = DARK;
      ctx.fillRect(-w, h * 0.78, w * 3, h);
      const x = lerp(-w * 0.2, w * 0.35, smooth(0, 0.6, roll));
      ctx.save();
      ctx.translate(x, h * 0.82);
      ctx.transform(1, 0, 1.6, 0.3, 0, 0);
      suv(ctx, 0, 0, m * 0.05, DARK, {});
      ctx.restore();
      suv(ctx, x, h * 0.82, m * 0.05, '#2a2725', { glass: MID, spin: roll * 30 });
      if (roll > 0.7) {
        // out of the door, a few steps along the pavement, one per beat
        const wx = x + m * 0.3 + (step % 6) * m * 0.03;
        shadow(wx, h * 0.74, m * 0.045, 2.2, 0.35);
        shooter(ctx, wx, h * 0.74 - hop * m * 0.003, m * 0.045, '#000000', { dir: 1 });
      }
    };
    const windscreen = () => {
      // from behind the wheel, rolling in: the street through glass, the wheel, a camera on the seat
      ctx.fillStyle = MID;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      wallBlock(h * 0.55, 0, t * w * 0.05);
      pavement(h * 0.55);
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.moveTo(-w, -h); ctx.lineTo(w * 2, -h); ctx.lineTo(w * 2, h * 0.72); ctx.lineTo(w * 0.94, h * 0.1);
      ctx.lineTo(w * 0.06, h * 0.1); ctx.lineTo(-w, h * 0.72); ctx.fill();
      ctx.fillRect(-w, h * 0.7, w * 3, h);
      ctx.strokeStyle = '#3a3633';
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 1.0, m * 0.28, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#4a4542';
      ctx.fillRect(w * 0.7, h * 0.78, m * 0.16, m * 0.1); // the camera on the seat
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(w * 0.7 + m * 0.08, h * 0.78 + m * 0.05, m * 0.035, 0, TAU);
      ctx.fill();
    };
    const stranger = (fire, close = false) => {
      wallBlock(h * 0.32);
      pavement(h * 0.32);
      const x = w * 0.78 - (step % 12) * m * 0.03;
      shadow(x, h * 0.78, m * 0.07, 2.4, 0.4);
      walker(ctx, x, h * 0.78 - hop * m * 0.004, m * 0.07, DARK);
      ctx.fillStyle = DARK;
      ctx.fillRect(x + m * 0.04, h * 0.78 - m * 0.09, m * 0.05, m * 0.035);
      if (!close) { viewfinder(fire); counter(12 + (Math.floor(bar / 4) % 24)); }
    };
    const streetLevel = (fire) => {
      // the ronin at the kerb, camera up; strangers walk past one step per beat, shadows longer than they are
      wallBlock(h * 0.3);
      pavement(h * 0.3);
      for (let q = 0; q < 5; q++) {
        const dir = q % 2 ? 1 : -1, x = ((rnd(q, 1) * w + dir * step * m * 0.03) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1;
        const y = h * (0.5 + q * 0.06), s = m * (0.035 + q * 0.004);
        shadow(x, y, s, 2.2, 0.35);
        walker(ctx, x, y - hop * m * 0.003, s, DARK);
      }
      shooter(ctx, w * 0.12, h * 0.95, m * 0.08, '#000000', { dir: 1, flash: fire });
    };
    const crossing = (fire) => {
      ctx.fillStyle = '#4a4644';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let q = 0; q < 9; q++) {
        ctx.fillStyle = PALE;
        ctx.fillRect(w * 0.14, h * (0.08 + q * 0.1), w * 0.72, h * 0.055);
      }
      for (let q = 0; q < 12; q++) {
        const dirn = q % 2 ? 1 : -1;
        const x = ((rnd(q, 1) * w + dirn * step * m * 0.035) % w + w) % w, y = h * (0.12 + rnd(q, 2) * 0.8);
        const s = m * 0.028;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-Math.PI * 0.12);
        ctx.fillStyle = 'rgb(10 10 10 / 0.85)';
        ctx.fillRect(-s * 0.35, 0, s * 0.7, s * 6);
        ctx.restore();
        ctx.fillStyle = DARK;
        ctx.beginPath();
        ctx.arc(x, y, s * 0.7 * (1 + 0.1 * hop), 0, TAU);
        ctx.fill();
      }
      shooter(ctx, w * 0.08, h * 0.95, m * 0.06, '#000000', { dir: 1, flash: fire });
    };
    const sheet = (shown, circle) => {
      ctx.fillStyle = '#d4d0c8';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const cols = 4, rows = 3, fw = w * 0.2, fh = fw * 0.66, ox = w * 0.1, oy = h * 0.14;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const q = r * cols + c;
        const x = ox + c * fw * 1.04, y = oy + r * fh * 1.18;
        ctx.fillStyle = '#111';
        ctx.fillRect(x - 4, y - 4, fw + 8, fh + 8);
        if (q >= shown) continue;
        ctx.fillStyle = q % 3 ? '#bdb7ae' : '#9b958c';
        ctx.fillRect(x, y, fw, fh);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, fw, fh);
        ctx.clip();
        const fx = x + fw * (0.3 + rnd(q, 3) * 0.4), fy = y + fh * 0.8;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.transform(1, 0, 2.2, 0.4, 0, 0);
        walker(ctx, 0, 0, fh * 0.07, '#1a1a1a');
        ctx.restore();
        if (q === 6) face(fx, fy, fh * 0.07, 1);
        else walker(ctx, fx, fy, fh * 0.07, '#111');
        ctx.restore();
        ctx.fillStyle = '#444';
        ctx.font = `${m * 0.014}px ui-monospace, Menlo, monospace`;
        ctx.fillText(`${q + 14}A`, x, y + fh + m * 0.02);
      }
      // the light table's loupe slides from frame to frame, one per beat
      const lq = n % shown, lx = ox + (lq % cols) * fw * 1.04 + fw / 2, ly = oy + Math.floor(lq / cols) * fh * 1.18 + fh / 2;
      ctx.strokeStyle = 'rgb(0 0 0 / 0.6)';
      ctx.lineWidth = m * 0.012;
      ctx.beginPath();
      ctx.arc(lx, ly, fh * 0.45, 0, TAU);
      ctx.stroke();
      if (circle > 0) {
        const x = ox + 2 * fw * 1.04 + fw / 2, y = oy + fh * 1.18 + fh / 2;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.ellipse(x, y, fw * 0.62, fh * 0.66, -0.1, 0, TAU * circle);
        ctx.stroke();
      }
    };
    // a figure facing the camera: the same hat and cloak, and a pale face under the brim
    const face = (x, y, s, look) => {
      walker(ctx, x, y, s, '#111');
      ctx.fillStyle = `rgb(220 216 208 / ${look})`;
      ctx.beginPath();
      ctx.ellipse(x, y - 2.35 * s, s * 0.28, s * 0.22, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#000';
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + sd * s * 0.1, y - 2.37 * s, s * 0.04, 0, TAU);
        ctx.fill();
      }
    };
    // the circled frame, enlarged until the one looking back fills it; the grain gets coarser
    const enlarge = (z) => {
      ctx.fillStyle = '#9b958c';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const s = m * lerp(0.06, 0.2, z);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.78 + s * 0.1);
      ctx.transform(1, 0, 2.2, 0.4, 0, 0);
      walker(ctx, 0, 0, s, '#1a1a1a');
      ctx.restore();
      face(w * 0.5, h * 0.78 + s * 0.1, s, 1);
      const g = Math.floor(lerp(3, 9, z));
      ctx.fillStyle = 'rgb(0 0 0 / 0.18)';
      for (let q = 0; q < 120; q++) ctx.fillRect(rnd(q, n) * w, rnd(q, n + 1) * h, g, g);
    };
    const eyes = () => {
      // the insert: just the eyes under the brim, grain as big as the pupils
      ctx.fillStyle = '#222';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.moveTo(-w, h * 0.3); ctx.lineTo(w * 0.5, -h * 0.1); ctx.lineTo(w * 2, h * 0.3); ctx.fill();
      ctx.fillStyle = '#cfcac2';
      ctx.fillRect(-w, h * 0.42, w * 3, h * 0.3);
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + sd * w * 0.18, h * 0.57, m * 0.07, m * 0.05 * (n % 8 === 7 ? 0.2 : 1), 0, 0, TAU); // a blink on the last beat of two bars
        ctx.fill();
      }
      ctx.fillStyle = 'rgb(0 0 0 / 0.2)';
      for (let q = 0; q < 160; q++) ctx.fillRect(rnd(q, n) * w, rnd(q, n + 3) * h, 9, 9);
    };
    // followed: the ronin walks one step a beat; a second shadow keeps pace behind; figures in the windows
    const followed = (gap = 0.25, watchers = 0.3) => {
      const scroll = step * m * 0.05;
      wallBlock(h * 0.4, watchers, scroll);
      pavement(h * 0.4, PALE, scroll);
      const x = w * 0.55;
      shadow(x, h * 0.8, m * 0.06, 2.0, 0.38);
      walker(ctx, x, h * 0.8 - hop * m * 0.004, m * 0.06, DARK);
      // only the follower's shadow is in the frame, its owner is somewhere off the left edge
      shadow(x - w * gap, h * 0.82, m * 0.065, 2.4, 0.4, 0.85);
    };
    const overShoulder = (watchers) => {
      // the ronin's back at the left of the frame, the pavement ahead, faces in the windows
      wallBlock(h * 0.45, watchers, step * m * 0.03);
      pavement(h * 0.45, PALE, step * m * 0.05);
      ctx.save();
      ctx.translate(w * 0.12, h * 1.25 + hop * m * 0.01);
      ctx.rotate(0.05 * Math.sin(bar * Math.PI));
      walker(ctx, 0, 0, m * 0.22, '#000');
      ctx.restore();
    };
    const turned = (creep, hunted = false) => {
      wallBlock(h * 0.3, 0.4);
      pavement(h * 0.3);
      for (let q = 0; q < 5; q++) {
        const x = w * (0.18 + q * 0.16), y = h * (0.5 + rnd(q, 5) * 0.08), s = m * 0.04;
        shadow(x, y, s, (0.5 - q / 4) * 0.8, -creep * (1 + 0.08 * (q === n % 5 ? beat : 0)));
        walker(ctx, x, y, s, DARK);
      }
      if (hunted) {
        shadow(w * 0.5, h * 0.95, m * 0.07, 0.3, 0.6);
        walker(ctx, w * 0.5, h * 0.95 - hop * m * 0.004, m * 0.07, '#000');
      }
      const g = ctx.createRadialGradient(w / 2, h / 2, m * 0.2, w / 2, h / 2, m * 0.9);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${0.3 + 0.4 * creep / 1.6})`);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    // running: an alley in hard perspective rushing past, two strides to the beat
    const alley = (pov) => {
      ctx.fillStyle = DARK;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const vx = w * 0.5, vy = h * 0.42, run = bar * 2;
      ctx.fillStyle = PALE;
      ctx.beginPath();
      ctx.moveTo(vx - m * 0.02, vy); ctx.lineTo(vx + m * 0.02, vy); ctx.lineTo(w * 0.85, h); ctx.lineTo(w * 0.15, h); ctx.fill();
      ctx.fillStyle = MID;
      ctx.beginPath();
      ctx.moveTo(vx - m * 0.02, vy); ctx.lineTo(w * 0.15, h); ctx.lineTo(-w * 0.1, h); ctx.lineTo(-w * 0.1, -h * 0.1); ctx.lineTo(vx - m * 0.02, vy - m * 0.05); ctx.fill();
      for (let q = 0; q < 8; q++) {
        const z = ((run * 0.25 + q / 8) % 1), s = z * z;
        ctx.strokeStyle = `rgb(0 0 0 / ${0.2 + 0.4 * s})`;
        ctx.lineWidth = 1 + s * 4;
        ctx.beginPath();
        ctx.moveTo(vx - m * 0.02 - (vx - w * 0.15) * s, vy + (h - vy) * s);
        ctx.lineTo(vx + m * 0.02 + (w * 0.85 - vx) * s, vy + (h - vy) * s);
        ctx.stroke();
        ctx.fillStyle = 'rgb(0 0 0 / 0.5)';
        ctx.fillRect(vx - (vx + w * 0.1) * s - m * 0.01, vy - h * 0.4 * s, m * 0.02 * (1 + s * 6), h * 0.35 * s);
      }
      // the shadows of the followers stretched along the ground toward you
      for (let q = 0; q < 3; q++) {
        ctx.fillStyle = 'rgb(10 10 10 / 0.6)';
        ctx.beginPath();
        ctx.moveTo(vx + (q - 1) * m * 0.02, vy + h * 0.05);
        ctx.lineTo(vx + (q - 1) * m * 0.18 - m * 0.03, h * (0.75 + 0.1 * beat));
        ctx.lineTo(vx + (q - 1) * m * 0.18 + m * 0.03, h * (0.75 + 0.1 * beat));
        ctx.fill();
      }
      if (!pov) {
        const x = w * 0.5, y = h * 0.9 - Math.abs(Math.sin(run * Math.PI)) * m * 0.02;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.15);
        walker(ctx, 0, 0, m * 0.08, '#000');
        ctx.restore();
      }
    };
    const runSide = () => {
      const scroll = bar * m * 0.18;
      wallBlock(h * 0.4, 0.5, scroll);
      pavement(h * 0.4, PALE, scroll * 1.4);
      const x = w * 0.6, y = h * 0.82 - Math.abs(Math.sin(bar * 2 * Math.PI)) * m * 0.02;
      shadow(x, h * 0.82, m * 0.06, 2.0, 0.38);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.22);
      walker(ctx, 0, 0, m * 0.06, '#000');
      ctx.restore();
      shadow(w * 0.18, h * 0.84, m * 0.065, 2.4, 0.4, 0.85);
    };
    // from above: the ronin at the middle of a ring of strangers, every shadow pointing in
    const ring = (fire) => {
      ctx.fillStyle = '#5a5552';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.2)';
      for (let q = 0; q < 10; q++) { ctx.beginPath(); ctx.moveTo(0, h * q / 10); ctx.lineTo(w, h * q / 10); ctx.stroke(); }
      const tighten = lerp(0.42, 0.26, u), spin = bar * 0.04;
      for (let q = 0; q < 10; q++) {
        const a = (q / 10) * TAU + spin, x = w * 0.5 + Math.cos(a) * m * tighten * 1.3, y = h * 0.5 + Math.sin(a) * m * tighten;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillStyle = 'rgb(8 8 8 / 0.85)';
        ctx.fillRect(-m * 0.012, 0, m * 0.024, m * tighten * (0.75 + 0.1 * beat));
        ctx.restore();
        ctx.fillStyle = DARK;
        ctx.beginPath();
        ctx.arc(x, y, m * 0.022, 0, TAU);
        ctx.fill();
      }
      // the ronin's hat, turning to face a new one on each beat
      const face2 = (n % 10) / 10 * TAU + spin;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, m * 0.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PALE;
      ctx.fillRect(w * 0.5 + Math.cos(face2) * m * 0.05 - 3, h * 0.5 + Math.sin(face2) * m * 0.05 - 3, 6, 6);
      if (fire > 0.02) {
        const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, m * 0.6);
        g.addColorStop(0, `rgba(255,255,255,${Math.min(0.5, fire)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-w, -h, w * 3, h * 3);
      }
    };
    const facing = (fire) => {
      // through the finder: the stranger facing you, closer on every shot
      wallBlock(h * 0.3);
      pavement(h * 0.3);
      const s = m * lerp(0.09, 0.18, u);
      face(w * 0.5 + (rnd(sh.i, 2) - 0.5) * w * 0.2, h * 0.52 + 2.35 * s, s, 1);
      viewfinder(fire);
      counter(36 - (n % 36));
    };
    const ownShadow = () => {
      pavement(-h);
      const x = w * 0.62, y = h * 0.5, s = m * 0.08;
      shadow(x, y, s, 1.1, -1.3, 0.95, shooter);
      shooter(ctx, x, y - hop * m * 0.002, s, '#000000', { dir: -1 });
    };
    const feet = (fire) => {
      ctx.fillStyle = PALE;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.strokeStyle = 'rgb(0 0 0 / 0.14)';
      ctx.lineWidth = 1;
      for (let q = 0; q < 12; q++) {
        const y = h * Math.pow(q / 12, 1.5);
        ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w * 2, y); ctx.stroke();
      }
      for (let q = -6; q <= 6; q++) {
        ctx.beginPath(); ctx.moveTo(w / 2 + q * w * 0.05, 0); ctx.lineTo(w / 2 + q * w * 0.16, h); ctx.stroke();
      }
      const fx = w * 0.5, fy = h * 0.66;
      shadow(fx, fy, m * 0.11, -0.12 + Math.sin(t * 0.5) * 0.03, 0.95, 0.95, shooter);
      for (const side of [-1, 1]) {
        const x = fx + side * m * 0.085, y = fy + m * 0.05;
        ctx.fillStyle = '#6d6863';
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.05, m * 0.09, side * 0.08, 0, TAU);
        ctx.fill();
        ctx.fillStyle = DARK;
        ctx.fillRect(x - m * 0.052, y - m * 0.02, m * 0.104, m * 0.016);
        ctx.fillRect(x - m * 0.008, y - m * 0.07, m * 0.016, m * 0.05);
        ctx.fillStyle = '#2a2725';
        ctx.fillRect(x - m * 0.065, y + m * 0.07, m * 0.13, h);
      }
      viewfinder(fire);
    };
    const dash = () => {
      // driving on: the print propped on the dash, the road going under
      ctx.fillStyle = MID;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = PALE;
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.42); ctx.lineTo(w * 0.52, h * 0.42); ctx.lineTo(w * 0.9, h); ctx.lineTo(w * 0.1, h); ctx.fill();
      for (let q = 0; q < 5; q++) {
        const z = ((bar / 2 + q / 5) % 1), s = z * z;
        ctx.fillStyle = DARK;
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + s * 5), h * 0.42 + h * 0.58 * s, m * 0.008 * (1 + s * 5), h * 0.03 * (0.3 + s));
      }
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.moveTo(-w, -h); ctx.lineTo(w * 2, -h); ctx.lineTo(w * 2, h * 0.7); ctx.lineTo(w * 0.94, h * 0.08);
      ctx.lineTo(w * 0.06, h * 0.08); ctx.lineTo(-w, h * 0.7); ctx.fill();
      ctx.fillRect(-w, h * 0.72, w * 3, h);
      ctx.save();
      ctx.translate(w * 0.66, h * 0.72);
      ctx.rotate(-0.06 + Math.sin(bar * Math.PI) * 0.01);
      ctx.fillStyle = '#f2efe8';
      ctx.fillRect(-m * 0.11, -m * 0.24, m * 0.22, m * 0.26);
      ctx.fillStyle = PALE;
      ctx.fillRect(-m * 0.095, -m * 0.225, m * 0.19, m * 0.19);
      ctx.save();
      ctx.translate(0, -m * 0.06);
      ctx.transform(1, 0, -0.12, 0.95, 0, 0);
      shooter(ctx, 0, 0, m * 0.04, '#111', { dir: -1 });
      ctx.restore();
      ctx.restore();
    };
    const driveAway = () => {
      wallBlock(h * 0.42);
      pavement(h * 0.42);
      ctx.fillStyle = DARK;
      ctx.fillRect(-w, h * 0.78, w * 3, h);
      const x = lerp(w * 0.3, w * 1.3, sh.u);
      ctx.save();
      ctx.translate(x, h * 0.84);
      ctx.transform(1, 0, 1.6, 0.3, 0, 0);
      suv(ctx, 0, 0, m * 0.05, DARK, {});
      ctx.restore();
      suv(ctx, x, h * 0.84, m * 0.05, '#2a2725', { glass: MID, spin: bar * 3 });
    };

    // a framing: a crop on the print, pushing in slowly through the shot
    const cam = (z, fx, fy, fn) => {
      const zz = Math.max(1, z) * (1 + 0.08 * sh.u);
      const half = 0.5 / zz;
      const cx = clamp(fx + Math.sin(t * 0.3) * 0.015, half, 1 - half), cy = clamp(fy, half, 1 - half);
      ctx.save();
      ctx.translate(w / 2, h / 2 + hop * m * 0.002);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w, -cy * h);
      fn();
      ctx.restore();
    };
    const view = (list) => list[((sh.i % list.length) + list.length) % list.length]();
    const fire = Math.floor(bar / 4) % 2 ? down * 0.45 : 0;

    ctx.fillStyle = PALE;
    ctx.fillRect(0, 0, w, h);

    if (ch === 0) cam(lerp(1.2, 1, u), 0.6, 0.55, () => {
      wallBlock(h * 0.45);
      pavement(h * 0.45);
      ctx.fillStyle = DARK;
      ctx.fillRect(0, h * 0.45, w, h * 0.012);
      ctx.fillRect(w * 0.8, h * 0.1, m * 0.012, h * 0.62);
      ctx.save();
      ctx.translate(w * 0.8, h * 0.72);
      ctx.transform(1, 0, 1.8 + Math.sin(t * 0.2) * 0.1, 0.35, 0, 0);
      ctx.fillRect(-m * 0.006, -h * 0.62, m * 0.012, h * 0.62);
      ctx.restore();
    });
    if (ch === 1) view([
      () => cam(1.05, 0.5, 0.55, () => parked(u)),
      () => cam(1, 0.5, 0.5, windscreen),
      () => cam(1.8, 0.45, 0.7, () => parked(u)),
    ]);
    if (ch === 2) view([
      () => cam(1, 0.5, 0.5, () => stranger(fire)),
      () => cam(1.05, 0.5, 0.55, () => streetLevel(fire)),
      () => cam(2.2, 0.55, 0.8, () => stranger(0, true)),
      () => cam(2.2, 0.15, 0.75, () => streetLevel(fire)),
    ]);
    if (ch === 3) view([
      () => cam(1.05, 0.5, 0.5, () => crossing(fire)),
      () => cam(1.05, 0.5, 0.55, () => streetLevel(fire)),
      () => cam(2.4, 0.5, 0.5, () => crossing(0)),
      () => cam(1, 0.5, 0.5, () => stranger(fire)),
    ]);
    if (ch === 4) {
      const shown = Math.floor(smooth(0, 0.7, u) * 12) + 1;
      view([
        () => cam(1.05, 0.5, 0.5, () => sheet(shown, 0)),
        () => cam(2.6, 0.2 + (n % 4) * 0.2, 0.3, () => sheet(shown, 0)),
        () => cam(1.6, 0.4, 0.45, () => sheet(shown, 0)),
      ]);
    }
    if (ch === 5) view([
      () => cam(1.05, 0.5, 0.5, () => sheet(12, smooth(0, 0.5, sh.u))),
      () => cam(1, 0.5, 0.5, () => enlarge(u)),
      () => cam(3, 0.6, 0.52, () => sheet(12, 1)),
      () => cam(1, 0.5, 0.5, eyes),
    ]);
    if (ch === 6) view([
      () => cam(1.05, 0.5, 0.55, () => followed(lerp(0.4, 0.25, u), 0.2)),
      () => cam(1.05, 0.5, 0.5, () => overShoulder(0.3)),
      () => cam(2.2, 0.35, 0.8, () => followed(lerp(0.4, 0.25, u), 0.2)),
      () => cam(2.4, 0.75, 0.25, () => followed(0.3, 0.6)),
    ]);
    if (ch === 7) {
      const creep = lerp(0.6, 1.6, smooth(0, 1, u));
      view([
        () => cam(1.05, 0.5, 0.5, () => turned(creep)),
        () => cam(1.05, 0.5, 0.5, () => overShoulder(0.6)),
        () => cam(1.6, 0.5, 0.7, () => turned(creep, true)),
        () => cam(1.05, 0.5, 0.55, () => followed(0.15, 0.5)),
      ]);
    }
    if (ch === 8) view([
      () => cam(1.05, 0.5, 0.55, runSide),
      () => cam(1, 0.5, 0.5, () => alley(true)),
      () => cam(1.05, 0.5, 0.5, () => alley(false)),
      () => cam(2, 0.6, 0.7, runSide),
    ]);
    if (ch === 9) view([
      () => cam(1.05, 0.5, 0.5, () => ring(down * 0.5)),
      () => cam(1, 0.5, 0.5, () => facing(fire)),
      () => cam(1.8, 0.5, 0.5, () => ring(down * 0.5)),
      () => cam(1, 0.5, 0.5, () => facing(down * 0.45)),
    ]);
    if (ch === 10) view([
      () => cam(1.05, 0.5, 0.5, ownShadow),
      () => cam(1, 0.5, 0.5, () => feet(sh.i % 2 ? down * 0.45 : 0)),
      () => cam(2.2, 0.62, 0.4, ownShadow),
    ]);
    if (ch === 11) view([
      () => cam(1.05, 0.5, 0.5, dash),
      () => cam(1.05, 0.5, 0.55, driveAway),
    ]);

    // the shutter: shut at each phrase change, a quick half flick on every cut, a hair on the downbeat
    const pb = f.pu * 16;
    const shut = Math.max(ch > 0 && pb < 1 ? 1 - smooth(0, 1, pb) : 0, sh.hit * 0.45, 0.06 * down * E, ch === 0 ? 1 - smooth(0, 0.05, u) : 0);
    if (shut > 0.01) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, (h / 2) * shut);
      ctx.fillRect(0, h - (h / 2) * shut, w, (h / 2) * shut);
    }
  },
};
