// Your Dog Loves You — Colde, Crush. Warm, plain comfort: love that asks for
// nothing and is there on the bad days too.
// STYLE: a flat-vector picture book. Soft rounded shapes, no outlines, a
// cream page, a few warm inks, drawn on twelves.
// STORY: the ronin and a small dog living out of the SUV. A walk, a photograph,
// a grey day on the bumper, the dog's forgiveness, and sleep in the back.
//   0 morning camp, the dog asleep on the tailgate (title)
//   1 the trail: the dog trots ahead and looks back
//   2 the ronin photographs the view; through the viewfinder the dog walks into the shot
//   3 rain, sitting on the bumper; the dog leans in
//   4 the rain stops; a stick, a chase in circles
//   5 night, a cutaway of the SUV: both asleep, stars in the window
import { rnd, TAU, smooth, lerp, cut, walker, suv, shooter } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAGE = '#f4ecdc', INK = '#48413a', TEAL = '#7fb1ad', MUSTARD = '#e3b04b', CLAY = '#c9785a', LEAF = '#8fae6b', SKY = '#cfe3e0', DOG = '#b0703e';

// the dog: round body, round head, one floppy ear, a wagging tail. Faces right (dir -1 flips).
function dog(ctx, x, y, s, { dir = 1, wag = 0, sit = 0, sleep = 0, look = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.fillStyle = DOG;
  // tail
  ctx.save();
  ctx.translate(-1.1, -1.3 + sit * 0.5);
  ctx.rotate(-0.9 + Math.sin(wag) * 0.6 * (1 - sleep));
  ctx.beginPath();
  ctx.ellipse(0, -0.45, 0.16, 0.5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // legs
  if (!sleep) for (const lx of sit ? [0.5, 0.8] : [-0.8, -0.45, 0.45, 0.8]) ctx.fillRect(lx - 0.12, -0.9, 0.24, 0.9);
  // body
  ctx.beginPath();
  if (sleep) ctx.ellipse(0, -0.55, 1.35, 0.6, 0, 0, TAU);
  else ctx.ellipse(sit ? 0.1 : 0, -1.25 + sit * 0.15, 1.2, 0.62 + sit * 0.2, sit * -0.5, 0, TAU);
  ctx.fill();
  // head
  const hx = sleep ? 1.1 : 1.15, hy = sleep ? -0.7 : -2.0 - sit * 0.35 + look * 0.1;
  ctx.beginPath();
  ctx.arc(hx, hy, 0.62, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(hx + 0.55, hy + 0.15, 0.36, 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a5530';
  ctx.beginPath();
  ctx.ellipse(hx - 0.3, hy + 0.15, 0.22, 0.5, 0.35, 0, TAU);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(hx + 0.88, hy + 0.08, 0.1, 0, TAU);
  ctx.fill();
  if (sleep) ctx.fillRect(hx + 0.12, hy - 0.08, 0.26, 0.05);
  else {
    ctx.beginPath();
    ctx.arc(hx + 0.25, hy - 0.12, 0.08, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function tree(ctx, x, y, s) {
  ctx.fillStyle = '#8b6a4c';
  ctx.fillRect(x - s * 0.08, y - s, s * 0.16, s);
  blob(ctx, x, y - s * 1.15, s * 0.5, s * 0.42, LEAF);
  blob(ctx, x - s * 0.3, y - s * 0.95, s * 0.32, s * 0.28, '#7a9c5b');
  blob(ctx, x + s * 0.32, y - s * 1.0, s * 0.3, s * 0.27, '#9dbb76');
}

function hills(ctx, w, h, y, colors) {
  colors.forEach((c, n) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 24) ctx.lineTo(x, y + n * h * 0.06 - Math.sin(x / w * 3 + n * 1.7) * h * 0.04);
    ctx.lineTo(w, h);
    ctx.fill();
  });
}

export default {
  kind: '2d',
  look: { fg: '#3b342e', accent: '#c9785a', scrim: '#f4ecdc' },
  style: { fps: 12, overlay: 'paper', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Wherever you go, someone small is already going too.' },
    { at: 0.32, until: 0.47, text: 'You look at the view. They look at you.' },
    { at: 0.48, until: 0.63, text: 'On the grey days, nothing is asked of you.' },
    { at: 0.64, until: 0.81, text: 'Forgiven before you knew you needed it.' },
    { at: 0.84, until: 0.97, text: 'Home is wherever the two of you park.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const wag = t * 14;

    if (shot === 0) {
      ctx.fillStyle = SKY;
      ctx.fillRect(0, 0, w, h);
      blob(ctx, w * 0.78, h * 0.24, m * 0.08, m * 0.08, MUSTARD);
      hills(ctx, w, h, h * 0.62, ['#b9d3a3', '#a3c38a']);
      ctx.fillStyle = '#c9b48f';
      ctx.fillRect(0, h * 0.8, w, h);
      tree(ctx, w * 0.22, h * 0.82, m * 0.42);
      suv(ctx, w * 0.56, h * 0.84, m * 0.05, TEAL, { glass: '#e9f2ef', open: 1 });
      dog(ctx, w * 0.36 + m * 0.02, h * 0.84 - m * 0.13, m * 0.03, { sleep: 1, dir: -1 });
      // a slow z drifting up
      ctx.fillStyle = INK;
      ctx.font = `600 ${m * 0.03}px Georgia, serif`;
      const z = (t * 0.4) % 1;
      ctx.globalAlpha = 1 - z;
      ctx.fillText('z', w * 0.33, h * 0.68 - z * m * 0.1);
      ctx.globalAlpha = 1;
    }

    if (shot === 1) {
      // a trail through rolling hills; the dog runs ahead and looks back
      ctx.fillStyle = '#e7efe0';
      ctx.fillRect(0, 0, w, h);
      hills(ctx, w, h, h * 0.5, ['#c4dbab', '#acc98f', '#94b778']);
      const slide = (t * m * 0.08) % (w * 0.4);
      for (let n = -1; n < 4; n++) tree(ctx, n * w * 0.4 - slide + w * 0.15, h * 0.72, m * (0.22 + 0.06 * rnd(n, 2)));
      ctx.fillStyle = '#d8c39b';
      ctx.fillRect(0, h * 0.8, w, h);
      const step = Math.abs(Math.sin(bar * Math.PI)) * m * 0.01;
      walker(ctx, w * 0.36, h * 0.86 - step * 0.5, m * 0.07, INK);
      const back = smooth(0.45, 0.6, u) * (1 - smooth(0.8, 0.95, u));
      dog(ctx, w * 0.6, h * 0.86 - step, m * 0.035, { wag, dir: back > 0.5 ? -1 : 1 });
    }

    if (shot === 2 && u >= 0.55) {
      // through the viewfinder: the valley, framed, and then a nose walks into the shot
      ctx.fillStyle = '#f7d7a8';
      ctx.fillRect(0, 0, w, h);
      blob(ctx, w * 0.42, h * 0.38, m * 0.2, m * 0.2, '#f2a65a');
      hills(ctx, w, h, h * 0.5, ['#e3b98a', '#c99a72', '#a77a5c']);
      const peek = smooth(0.62, 0.85, u);
      dog(ctx, w * (1.25 - 0.45 * peek), h * 1.1, m * 0.16, { dir: -1, wag, look: 1 });
      ctx.strokeStyle = PAGE;
      ctx.lineWidth = Math.max(2, m * 0.005);
      const fx = w * 0.12, fy = h * 0.14, fw = w * 0.76, fh = h * 0.66, c = m * 0.06;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = fx + sx * fw, y = fy + sy * fh, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(x, y + dy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + dx * c, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.47, m * 0.02, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = PAGE;
      ctx.font = `600 ${m * 0.022}px ui-monospace, Menlo, monospace`;
      ctx.fillText(peek > 0.9 ? '1/250  f8   ♥' : '1/250  f8', fx + c * 0.4, fy + fh - c * 0.4);
      if ((bar / 4) % 1 < 0.06) {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.fillRect(0, 0, w, h);
      }
    } else if (shot === 2) {
      // a lookout: the ronin frames the valley; the dog sits facing the ronin
      ctx.fillStyle = '#f7d7a8';
      ctx.fillRect(0, 0, w, h);
      blob(ctx, w * 0.3, h * 0.42, m * 0.12, m * 0.12, '#f2a65a');
      hills(ctx, w, h, h * 0.52, ['#e3b98a', '#c99a72', '#a77a5c']);
      ctx.fillStyle = '#8b6a4c';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h);
      ctx.lineTo(w * 0.62, h * 0.74);
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.fill();
      const click = (bar / 4) % 1, flash = Math.exp(-click * 12);
      shooter(ctx, w * 0.7, h * 0.76, m * 0.06, INK, { dir: -1, flash: flash * 0.8 });
      dog(ctx, w * 0.86, h * 0.75, m * 0.03, { sit: 1, dir: -1, wag, look: 1 });
      // a little heart over the dog, popping on the beat
      const hs = m * 0.012 * (1 + beat * 0.4);
      ctx.fillStyle = CLAY;
      ctx.beginPath();
      ctx.arc(w * 0.84 - hs * 0.5, h * 0.6, hs * 0.6, 0, TAU);
      ctx.arc(w * 0.84 + hs * 0.5, h * 0.6, hs * 0.6, 0, TAU);
      ctx.moveTo(w * 0.84 - hs * 1.1, h * 0.6 + hs * 0.2);
      ctx.lineTo(w * 0.84, h * 0.6 + hs * 1.3);
      ctx.lineTo(w * 0.84 + hs * 1.1, h * 0.6 + hs * 0.2);
      ctx.fill();
    }

    if (shot === 3) {
      // rain on the camp: sitting on the bumper, head down, the dog leaning in
      ctx.fillStyle = '#b9c4c6';
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 5; n++) blob(ctx, w * (0.1 + n * 0.22), h * 0.16 + rnd(n, 3) * h * 0.06, m * 0.16, m * 0.06, '#a3aeb1');
      hills(ctx, w, h, h * 0.6, ['#9fb09b', '#8ba087']);
      ctx.fillStyle = '#8f8a7c';
      ctx.fillRect(0, h * 0.82, w, h);
      suv(ctx, w * 0.58, h * 0.86, m * 0.06, '#5f8f8b', { glass: '#cfdcdc' });
      ctx.save();
      ctx.translate(w * 0.27, h * 0.86);
      ctx.rotate(0.25);
      walker(ctx, 0, 0, m * 0.06, INK);
      ctx.restore();
      dog(ctx, w * 0.36, h * 0.86, m * 0.03, { sit: 1, dir: -1, wag: wag * 0.2 });
      ctx.strokeStyle = 'rgba(70,90,100,0.55)';
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let n = 0; n < 90; n++) {
        const x = rnd(n, 1) * w, y = ((rnd(n, 2) + t * 0.9) % 1) * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * 0.006, y + m * 0.03);
        ctx.stroke();
      }
    }

    if (shot === 4) {
      // the sky clears; a stick; round and round the SUV
      ctx.fillStyle = '#d9ecef';
      ctx.fillRect(0, 0, w, h);
      blob(ctx, w * 0.8, h * 0.2, m * 0.09, m * 0.09, MUSTARD);
      // a rainbow, flat bands
      [CLAY, MUSTARD, LEAF, TEAL].forEach((c, n) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = m * 0.022;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.95, m * (0.62 - n * 0.022), Math.PI, Math.PI + Math.PI * smooth(0, 0.6, u));
        ctx.stroke();
      });
      hills(ctx, w, h, h * 0.66, ['#b8d39f', '#a3c38a']);
      ctx.fillStyle = '#d4bf95';
      ctx.fillRect(0, h * 0.84, w, h);
      suv(ctx, w * 0.5, h * 0.86, m * 0.045, TEAL, { glass: '#e9f2ef' });
      const a = t * 1.6;
      const rx = w * 0.3, dxr = Math.cos(a), ddx = Math.cos(a - 0.6);
      const front = (v) => Math.sin(v) > 0;
      const runner = () => walker(ctx, w * 0.5 + dxr * rx, h * 0.88 + Math.sin(a) * h * 0.04 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.01, m * 0.055, INK);
      const pup = () => dog(ctx, w * 0.5 + ddx * rx, h * 0.88 + Math.sin(a - 0.6) * h * 0.04, m * 0.03, { wag, dir: Math.sin(a - 0.6) > 0 ? -1 : 1 });
      if (!front(a)) runner();
      if (!front(a - 0.6)) pup();
      if (front(a)) runner();
      if (front(a - 0.6)) pup();
    }

    if (shot === 5) {
      // a cutaway of the SUV at night: two sleepers under a blanket
      ctx.fillStyle = '#26324a';
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 60; n++) {
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + n);
        blob(ctx, rnd(n, 1) * w, rnd(n, 2) * h * 0.55, m * 0.003 * (1 + tw), m * 0.003 * (1 + tw), '#f4ecdc');
      }
      blob(ctx, w * 0.82, h * 0.18, m * 0.05, m * 0.05, '#f4ecdc');
      blob(ctx, w * 0.84, h * 0.17, m * 0.045, m * 0.045, '#26324a');
      ctx.fillStyle = '#1b2436';
      ctx.fillRect(0, h * 0.8, w, h);
      // the car in section: body shell, a window, the bed inside
      const cx = w * 0.5, cy = h * 0.8, bw = m * 0.95 * lerp(1, 1.06, u), bh = m * 0.36;
      ctx.fillStyle = '#5f8f8b';
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, cy - bh, bw, bh * 0.9, m * 0.04);
      ctx.fill();
      ctx.fillStyle = '#e8d9b6';
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2 + m * 0.03, cy - bh + m * 0.03, bw - m * 0.06, bh * 0.9 - m * 0.06, m * 0.03);
      ctx.fill();
      ctx.fillStyle = '#26324a';
      ctx.beginPath();
      ctx.roundRect(cx + bw * 0.12, cy - bh + m * 0.06, bw * 0.28, bh * 0.32, m * 0.02);
      ctx.fill();
      blob(ctx, cx + bw * 0.24, cy - bh + m * 0.12, m * 0.006, m * 0.006, '#f4ecdc');
      blob(ctx, cx + bw * 0.31, cy - bh + m * 0.15, m * 0.004, m * 0.004, '#f4ecdc');
      for (const wx of [-0.3, 0.3]) blob(ctx, cx + bw * wx, cy, m * 0.05, m * 0.05, '#1b2436');
      // the sleepers: a hat on the pillow, a dog curled at the feet, a blanket that breathes
      const breathe = Math.sin(t * 1.2) * m * 0.004;
      blob(ctx, cx - bw * 0.05, cy - m * 0.11 - breathe, bw * 0.3, m * 0.05, CLAY);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.42, cy - m * 0.13);
      ctx.lineTo(cx - bw * 0.33, cy - m * 0.19);
      ctx.lineTo(cx - bw * 0.24, cy - m * 0.13);
      ctx.fill();
      dog(ctx, cx + bw * 0.3, cy - m * 0.06, m * 0.028, { sleep: 1, dir: -1 });
    }
  },
};
