// BTSTU (Demo) — cool, unbothered defiance.
// STYLE: a photocopied zine, cut paper and toner, animated on eights.
// STORY: someone records a song alone in a bedroom, marks their line across
// the city, and holds it when the noise comes.
//   0 the X closes in (title)      1 the bedroom, tape rolling
//   2 through their eyes: the needle down   3 pasting the mark along a wall
//   4 the towers shout over it     5 seen from above: the crossing is theirs
import { rnd, clamp, walker, TAU, smooth, lerp, cut } from '../kit.js';

const INK = '#0a0a0a', PAPER = '#e9e7e1', MID = '#9b9a96';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

// a hand as cut shapes: wrist at (x, y), fingers pointing along ang; s is the palm's width.
// curl folds the fingers back toward the palm (0 open, 1 a loose fist); side mirrors left/right.
// returns { shapes (sleeve first, then palm, fingers, thumb), pinch: where index finger and thumb meet }
function handShapes(x, y, ang, s, { curl = 0, side = 1, sleeve = 3 } = {}) {
  const c = Math.cos(ang), n = Math.sin(ang);
  const P = (a, b) => [x + (a * c - b * side * n) * s, y + (a * n + b * side * c) * s];
  const capsule = (a0, b0, a1, b1, wd) => {
    const th = Math.atan2(b1 - b0, a1 - a0), pts = [];
    for (let q = 0; q <= 6; q++) { const g = th - Math.PI / 2 + (q / 6) * Math.PI; pts.push(P(a1 + Math.cos(g) * wd / 2, b1 + Math.sin(g) * wd / 2)); }
    for (let q = 0; q <= 6; q++) { const g = th + Math.PI / 2 + (q / 6) * Math.PI; pts.push(P(a0 + Math.cos(g) * wd / 2, b0 + Math.sin(g) * wd / 2)); }
    return pts;
  };
  const shapes = [[P(-sleeve, -0.55), P(-0.12, -0.52), P(-0.12, 0.52), P(-sleeve, 0.55)]];
  shapes.push([[0, -0.36], [0.45, -0.47], [0.84, -0.45], [0.92, -0.15], [0.92, 0.15], [0.86, 0.42], [0.5, 0.52], [0.08, 0.42]].map(([a, b]) => P(a, b)));
  let pinch;
  [[-0.33, 0.5], [-0.11, 0.7], [0.11, 0.78], [0.33, 0.7]].forEach(([b, len], q) => {
    const k = len * (1 - 0.55 * curl * (q === 3 ? 0.6 : 1)), a1 = 0.84 + k;
    shapes.push(capsule(0.8, b, a1, b * 1.08, 0.2));
    if (q === 3) pinch = P(a1, b * 1.08 + 0.06);
  });
  const ph = 0.8 - 0.55 * curl, tl = 0.62;
  shapes.push(capsule(0.3, 0.4, 0.3 + Math.cos(ph) * tl, 0.4 + Math.sin(ph) * tl, 0.25)); // thumb
  return { shapes, pinch };
}
// the same hand, moved so its pinch lands on (px, py)
function handAt(px, py, ang, s, opts) {
  const { shapes, pinch } = handShapes(0, 0, ang, s, opts);
  return shapes.map((pts) => pts.map(([a, b]) => [a + px - pinch[0], b + py - pinch[1]]));
}

export default {
  kind: '2d',
  look: { fg: '#f9f9f9', accent: '#ffffff', scrim: '#1a1a1a' },
  style: { fps: 8, overlay: 'photocopy', grade: 'grayscale(1) contrast(1.35)', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'A song made in a bedroom. Nobody asked for it.' },
    { at: 0.32, until: 0.47, text: 'One copy. It says what it means.' },
    { at: 0.48, until: 0.63, text: 'Mark your line once, where everyone can see it.' },
    { at: 0.64, until: 0.81, text: 'They will turn the noise up. Let them.' },
    { at: 0.84, until: 0.97, text: 'This ground is yours. Nobody else signs for it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    // cut paper never sits still: every frame is laid down by hand again
    const j = (n, amt = 1) => (rnd(n, k) - 0.5) * m * 0.006 * amt;
    const paper = (pts, fill, seed = 0) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + j(seed + n * 2), y + j(seed + n * 2 + 1)));
      ctx.closePath();
      ctx.fill();
    };
    const box = (x, y, bw, bh, fill, seed = 0) => paper([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], fill, seed);
    const cross = (cx, cy, r, th, fill, seed = 0) => {
      for (const d of [1, -1]) {
        const nx = -d * th * 0.7, ny = th * 0.7;
        paper([[cx - r + nx, cy - d * r + ny], [cx + r + nx, cy + d * r + ny], [cx + r - nx, cy + d * r - ny], [cx - r - nx, cy - d * r - ny]], fill, seed + (d > 0 ? 0 : 9));
      }
    };

    ctx.fillStyle = shot === 4 ? MID : PAPER;
    ctx.fillRect(0, 0, w, h);

    if (shot === 0) {
      // four black arms slide in from the corners and meet
      ctx.fillStyle = MID;
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.58, cy = h * 0.48, hb = m * 0.16, xin = smooth(0.1, 0.95, u);
      [[0, 0], [w, 0], [w, h], [0, h]].forEach(([ex, ey], n) => {
        const dx = ex - cx, dy = ey - cy, D = Math.hypot(dx, dy);
        const ux = dx / D, uy = dy / D, a = D * 1.2 * (1 - xin), b = D * 1.4;
        paper([[cx + ux * a - uy * hb, cy + uy * a + ux * hb], [cx + ux * b - uy * hb, cy + uy * b + ux * hb],
          [cx + ux * b + uy * hb, cy + uy * b - ux * hb], [cx + ux * a + uy * hb, cy + uy * a - ux * hb]], INK, n * 10);
      });
    }

    if (shot === 1) {
      // the bedroom: a window, a desk, a lamp, a reel-to-reel, one person leaning in
      const push = 1 + u * 0.08;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(push, push);
      ctx.translate(-w / 2, -h / 2);
      box(0, h * 0.72, w, h * 0.3, INK, 1);
      box(w * 0.08, h * 0.12, w * 0.2, h * 0.34, MID, 5);
      box(w * 0.085 + w * 0.098, h * 0.12, w * 0.006, h * 0.34, PAPER, 9);
      box(w * 0.08, h * 0.285, w * 0.2, w * 0.006, PAPER, 13);
      // lamp cone of light
      paper([[w * 0.66, h * 0.2], [w * 0.38, h * 0.72], [w * 0.86, h * 0.72]], '#ffffff', 20);
      paper([[w * 0.62, h * 0.14], [w * 0.7, h * 0.14], [w * 0.74, h * 0.22], [w * 0.58, h * 0.22]], INK, 26);
      box(w * 0.655, 0, w * 0.008, h * 0.14, INK, 30);
      // desk and the machine
      box(w * 0.36, h * 0.62, w * 0.5, h * 0.03, INK, 34);
      box(w * 0.4, h * 0.65, w * 0.02, h * 0.1, INK, 38);
      box(w * 0.8, h * 0.65, w * 0.02, h * 0.1, INK, 42);
      box(w * 0.6, h * 0.44, w * 0.2, h * 0.18, INK, 46);
      for (const s of [0, 1]) {
        const rx = w * (0.65 + s * 0.1), ry = h * 0.51, rr = m * 0.05;
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.arc(rx + j(50 + s), ry + j(52 + s), rr, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.008;
        for (let sp = 0; sp < 3; sp++) {
          const a = k * 0.5 + (sp * TAU) / 3;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + Math.cos(a) * rr * 0.85, ry + Math.sin(a) * rr * 0.85);
          ctx.stroke();
        }
      }
      // level lights tick with the beat
      for (let n = 0; n < 6; n++) box(w * (0.615 + n * 0.028), h * 0.585, w * 0.018, h * 0.014, n / 6 < beat ? '#ffffff' : MID, 60 + n * 4);
      // the figure, bent toward the work
      ctx.save();
      ctx.translate(w * 0.5, h * 0.72);
      ctx.rotate(0.12 + 0.03 * Math.sin(bar * Math.PI));
      walker(ctx, j(80, 2), 0, m * 0.075, INK);
      ctx.restore();
      ctx.restore();
    }

    if (shot === 2) {
      // the record, close: a white label on black, turning
      box(0, 0, w, h, INK, 3);
      const cx = w * 0.5, cy = h * 0.5, R = m * (0.3 + 0.12 * u);
      ctx.fillStyle = '#1c1c1c';
      ctx.beginPath();
      ctx.arc(cx + j(1), cy + j(2), R * 1.45, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#4a4a4a';
      ctx.lineWidth = 1;
      for (let g = 0; g < 18; g++) {
        ctx.beginPath();
        ctx.arc(cx, cy, R * (0.5 + g * 0.052), rnd(g, k) * TAU, rnd(g, k) * TAU + 4.5);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(cx + j(5), cy + j(6));
      ctx.rotate(k * (100 / 3 / 60 / 8) * TAU);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.42, 0, TAU);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = `700 ${R * 0.13}px ui-monospace, Menlo, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('DEMO', 0, -R * 0.14);
      ctx.fillRect(-R * 0.22, R * 0.12, R * 0.44, R * 0.02);
      ctx.fillRect(-R * 0.14, R * 0.2, R * 0.28, R * 0.02);
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.03, 0, TAU);
      ctx.fill();
      ctx.restore();
      // through their eyes: their own hand carries the needle in and lets it down
      const drop = smooth(0.05, 0.4, u), away = smooth(0.5, 0.85, u);
      const hx = cx + R * (1.5 - 0.6 * drop), hy = cy - R * 0.12;
      paper([[w * 0.94, -10], [w * 0.97, -10], [hx, hy + R * 0.02], [hx - R * 0.08, hy - R * 0.02]], PAPER, 30);
      const hs = m * 0.15;
      handAt(hx + away * m * 0.5, hy + R * 0.02 + away * m * 0.45, -2.45, hs, { curl: 0.45, side: -1, sleeve: 2.4 }).forEach((pts, n) => {
        paper(pts, n ? PAPER : MID, 200 + n * 6);
        ctx.strokeStyle = INK; // each piece cut separately, so the fingers never merge
        ctx.lineWidth = m * 0.005;
        ctx.stroke();
      });
    }

    if (shot === 3) {
      // a long wall tracks past; the figure pastes the same mark again and again
      const scroll = u * w * 1.6;
      box(0, h * 0.78, w, h * 0.25, INK, 2);
      for (let b = 0; b < 12; b++) {
        const x = b * w * 0.34 - scroll;
        if (x < -w * 0.4 || x > w) continue;
        box(x, h * 0.16, w * 0.3, h * 0.62, b % 2 ? MID : '#c9c7c1', b * 7);
        // posters already pasted behind the walker
        if (x + w * 0.15 < w * 0.52) {
          box(x + w * 0.07, h * 0.3, w * 0.16, h * 0.34, '#ffffff', b * 7 + 3);
          cross(x + w * 0.15, h * 0.47, m * 0.09, m * 0.035, INK, b * 7 + 40);
        }
      }
      const step = Math.sin(k * 0.9) * m * 0.006;
      walker(ctx, w * 0.56, h * 0.78 + step, m * 0.07, INK);
      // the sheet in hand
      box(w * 0.585 + j(90, 3), h * 0.55 + j(91, 3), w * 0.05, h * 0.1, '#ffffff', 92);
    }

    if (shot === 4) {
      // towers lean over the wall and broadcast; the picture tears, the mark stays
      const loud = smooth(0, 0.5, u);
      for (let n = 0; n < 5; n++) {
        const x = w * (0.08 + n * 0.21), top = h * (0.5 - 0.3 * loud * (0.6 + 0.4 * rnd(n, 3)));
        paper([[x - m * 0.02, h], [x - m * 0.006, top], [x + m * 0.006, top], [x + m * 0.02, h]], INK, n * 8);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.006;
        for (let r = 1; r < 5; r++) {
          if ((k + r + n) % 4 > 1) continue;
          ctx.beginPath();
          ctx.arc(x, top, r * m * 0.07 * loud, -2.4, -0.74);
          ctx.stroke();
        }
      }
      // the poster holds the centre
      box(w * 0.4, h * 0.3, w * 0.2, h * 0.44, '#ffffff', 60);
      cross(w * 0.5, h * 0.52, m * 0.13, m * 0.05, INK, 70);
      // slices of the frame slip sideways
      const C = ctx.canvas, sx = C.width / w;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let n = 0; n < 9; n++) {
        if (rnd(n, k + 50) > loud * 0.8) continue;
        const y = rnd(n, k + 60) * h, hh = (0.02 + rnd(n, k + 70) * 0.08) * h, dx = (rnd(n, k + 80) - 0.5) * m * 0.3;
        if (y > h * 0.28 && y < h * 0.76) continue; // never across the mark
        ctx.drawImage(C, 0, y * sx, C.width, hh * sx, dx * sx, y * sx, C.width, hh * sx);
      }
      ctx.restore();
      walker(ctx, w * 0.5, h * 0.9, m * 0.05, INK);
    }

    if (shot === 5) {
      // from above: two roads cross; everything else pulls away; one figure at the centre
      const part = smooth(0.25, 0.9, u), cx = w * 0.5, cy = h * 0.5;
      box(0, 0, w, h, PAPER, 1);
      for (let n = 0; n < 40; n++) {
        const a = rnd(n, 1) * TAU, d = m * (0.25 + rnd(n, 2) * 0.9) * (1 + part * 1.8);
        const s = m * (0.04 + rnd(n, 3) * 0.08);
        box(cx + Math.cos(a) * d - s / 2, cy + Math.sin(a) * d - s / 2, s, s, n % 3 ? MID : INK, n * 5);
      }
      cross(cx, cy, Math.max(w, h), m * lerp(0.16, 0.06, part), INK, 300);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(cx + j(7), cy + j(8), m * 0.085, 0, TAU);
      ctx.fill();
      walker(ctx, cx, cy + m * 0.05, m * 0.03, INK);
    }

    // registration marks and a frame count, like the edge of a contact sheet
    ctx.fillStyle = shot === 2 ? PAPER : INK;
    ctx.font = `${m * 0.018}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`DEMO  ${String(shot + 1).padStart(2, '0')}/06  ${String(k % 1000).padStart(3, '0')}`, w * 0.03, h * 0.14);
  },
};
