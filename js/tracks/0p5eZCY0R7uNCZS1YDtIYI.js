// Hey — quiet, then loud, then quiet: tied to someone you keep failing to reach.
// STYLE: pen and ink on aged parchment. Scratchy doubled lines, blots, drawn on sixes.
// STORY: someone draws a careful diagram alone, sees another figure across a
// gap and shouts, runs at the gap and it tears wider, sits back down, and
// finds a chain of ink has been laid across from the other side.
//   0 a blank page, a first circle (title)   1 through their eyes: hand and pen, the careful diagram
//   2 the other one; the shout               3 the gap tears wider
//   4 sitting down, quiet again; then through their eyes, their own feet over the edge
//   5 the chain, held at both ends
import { rnd, clamp, walker, TAU, smooth, lerp, cut } from '../kit.js';

const INK = '#1c1410', PAGE = '#d9c9a3', RED = '#8e2a1c';
const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.83];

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
  look: { fg: '#1c1410', accent: '#8e2a1c', scrim: '#e6d8b4' },
  style: { fps: 6, overlay: 'paper', grade: 'sepia(0.25) contrast(1.1)', type: 'hand' },
  acts: [
    { at: 0.17, until: 0.31, text: 'Keep it small. Keep it measured. Keep it quiet.' },
    { at: 0.33, until: 0.49, text: 'Then you see them, and all of it comes out at once.' },
    { at: 0.51, until: 0.65, text: 'The harder you run at it, the wider it opens.' },
    { at: 0.67, until: 0.82, text: 'So you sit back down. Quiet. Still thinking of them.' },
    { at: 0.85, until: 0.97, text: 'Whatever this is, it holds at both ends.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), k = Math.floor(t * 6);
    const { i: shot, u } = cut(p, MARKS);
    const loud = shot === 2 ? smooth(0.3, 0.45, u) : 0;
    const j = (n, amt = 1) => (rnd(n, k) - 0.5) * m * 0.007 * amt * (1 + loud * 3);

    ctx.fillStyle = PAGE;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    if (loud) ctx.translate(j(900, 5), j(901, 5));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // a pen line goes down twice and never quite agrees with itself
    const line = (pts, seed, wd = 1, col = INK) => {
      ctx.strokeStyle = col;
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = m * 0.0035 * wd * (pass ? 0.6 : 1);
        ctx.beginPath();
        pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + j(seed + n * 3 + pass * 50), y + j(seed + n * 3 + 1 + pass * 50)));
        ctx.stroke();
      }
    };
    const ring = (cx, cy, r, seed, part = 1, wd = 1, col = INK) => {
      const pts = [];
      for (let n = 0; n <= 28 * part; n++) pts.push([cx + Math.cos((n / 28) * TAU - 1.6) * r, cy + Math.sin((n / 28) * TAU - 1.6) * r]);
      if (pts.length > 1) line(pts, seed, wd, col);
    };
    const blot = (x, y, r, seed, col = INK) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let n = 0; n <= 10; n++) {
        const a = (n / 10) * TAU, rr = r * (0.6 + 0.7 * rnd(n % 10, seed));
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.fill();
    };
    const hatch = (x, y, bw, bh, seed, n = 14) => {
      for (let q = 0; q < n; q++) line([[x + (q / n) * bw, y], [x + (q / n) * bw - bh * 0.3, y + bh]], seed + q * 7, 0.6);
    };
    const fig = (x, y, s, lean = 0, col = INK) => {
      ctx.save();
      ctx.translate(x + j(x, 0.6), y);
      ctx.rotate(lean);
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    // the gap: two cliff edges with hatching falling into it
    const gap = (gx, gw, ground) => {
      line([[0, ground], [gx - gw / 2, ground], [gx - gw / 2 + m * 0.02, h]], 300, 1.4);
      line([[w, ground], [gx + gw / 2, ground], [gx + gw / 2 - m * 0.02, h]], 320, 1.4);
      hatch(gx - gw / 2 - m * 0.1, ground + m * 0.01, m * 0.1, h - ground, 340, 8);
      hatch(gx + gw / 2 + m * 0.03, ground + m * 0.01, m * 0.1, h - ground, 380, 8);
    };

    // foxing and old stains on every page
    for (let n = 0; n < 7; n++) {
      ctx.globalAlpha = 0.07;
      blot(rnd(n, 1) * w, rnd(n, 2) * h, m * (0.02 + 0.06 * rnd(n, 3)), n, '#6b4a1e');
    }
    ctx.globalAlpha = 1;

    if (shot === 0 || shot === 1) {
      // a compass diagram, built slowly and exactly, and the one who draws it
      const d = shot === 0 ? u * 0.25 : 0.25 + u * 0.75;
      const cx = w * 0.6, cy = h * 0.46, R = m * 0.26;
      ring(cx, cy, R, 10, clamp(d * 4), 1.3);
      if (d > 0.25) ring(cx, cy, R * 0.62, 60, clamp((d - 0.25) * 4));
      if (d > 0.4) line([[cx - R * 1.25, cy], [cx - R * 1.25 + R * 2.5 * clamp((d - 0.4) * 5), cy]], 120);
      if (d > 0.5) line([[cx, cy - R * 1.25], [cx, cy - R * 1.25 + R * 2.5 * clamp((d - 0.5) * 5)]], 130);
      for (let n = 0; n < 12; n++) {
        if (d < 0.6 + n * 0.025) continue;
        const a = (n / 12) * TAU;
        line([[cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62], [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], 140 + n * 5, 0.7);
        ring(cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12, m * 0.012, 220 + n * 5, 1, 0.6);
      }
      line([[w * 0.1, h * 0.8], [w * 0.9, h * 0.8]], 500);
      // the pen hand follows the newest mark
      const a = d * 4 * TAU - 1.6;
      let tip = d < 0.25 ? [cx + Math.cos(a) * R, cy + Math.sin(a) * R] : [cx - R * 0.9, cy + R * 0.9];
      if (shot === 0) {
        fig(w * 0.24, h * 0.8, m * 0.06, 0.06);
        line([[w * 0.27, h * 0.68], tip], 520, 0.5);
      } else {
        // through their eyes: their own hand on the page, the pen at the newest mark
        const ia = (d - 0.25) * 4 * TAU - 1.6, sp = (Math.floor(clamp((d - 0.6) / 0.3) * 11.99) / 12) * TAU;
        tip = d < 0.4 ? [cx + Math.cos(ia) * R * 0.62, cy + Math.sin(ia) * R * 0.62]
          : d < 0.5 ? [cx - R * 1.25 + R * 2.5 * clamp((d - 0.4) * 5), cy]
          : d < 0.6 ? [cx, cy - R * 1.25 + R * 2.5 * clamp((d - 0.5) * 5)]
          : [cx + Math.cos(sp) * R, cy + Math.sin(sp) * R];
        // the pen leans back over the hand; fingers and thumb pinch it a little above the nib
        const hs = m * 0.17, pen = [tip[0] + m * 0.26, tip[1] - m * 0.1];
        const grip = [lerp(tip[0], pen[0], 0.22), lerp(tip[1], pen[1], 0.22)];
        const wx = grip[0] + m * 0.2, wy = grip[1] + m * 0.2;
        line([tip, pen], 560, 2.8); // the pen
        handAt(grip[0], grip[1], -2.3, hs, { curl: 0.6, side: 1, sleeve: 4 }).forEach((pts, q) => {
          ctx.fillStyle = q ? '#e8dcbc' : '#6b5440';
          ctx.beginPath();
          pts.forEach(([x, y], z) => ctx[z ? 'lineTo' : 'moveTo'](x, y));
          ctx.closePath();
          ctx.fill();
          line([...pts, pts[0]], 1500 + q * 13, 0.9);
        });
        line([grip, pen], 561, 2.8); // the pen shows again above the grip
        hatch(wx - m * 0.04, wy + m * 0.02, m * 0.12, m * 0.08, 580, 6); // the shadow of the hand on the page
      }
      blot(tip[0], tip[1], m * 0.006, 3);
    }

    if (shot === 2) {
      // the other one appears across the gap; the shout tears through the page
      const ground = h * 0.74;
      gap(w * 0.5, w * 0.22, ground);
      fig(w * 0.24, ground, m * 0.07, loud * 0.25);
      const seen = smooth(0.05, 0.25, u);
      ctx.globalAlpha = seen;
      fig(w * 0.78, ground, m * 0.07, 0, INK);
      ctx.globalAlpha = 1;
      if (loud > 0) {
        const mx = w * 0.27, my = ground - m * 0.2;
        for (let n = 0; n < 16; n++) {
          const a = -1.1 + (n / 15) * 1.9 + j(n, 8) * 0.01, r0 = m * 0.05, r1 = m * (0.2 + 0.5 * rnd(n, k)) * loud * (1 + 0.4 * beat);
          line([[mx + Math.cos(a) * r0, my + Math.sin(a) * r0], [mx + Math.cos(a) * r1 * 0.6, my + Math.sin(a) * r1 * 0.6 + j(n + 40, 6)], [mx + Math.cos(a) * r1, my + Math.sin(a) * r1]], 600 + n * 9, 1 + 2 * rnd(n, 2), n % 3 ? INK : RED);
        }
        for (let n = 0; n < 26; n++) blot(rnd(n, k + 5) * w, rnd(n, k + 6) * h * 0.8, m * (0.004 + 0.035 * rnd(n, 7) ** 3) * loud, n + k, n % 4 ? INK : RED);
      }
    }

    if (shot === 3) {
      // running at it: the page itself rips, and the far side slides away
      const ground = h * 0.74, wide = smooth(0.15, 0.95, u);
      const gw = w * lerp(0.22, 0.6, wide), gx = w * lerp(0.5, 0.62, wide);
      // the tear: dark behind the paper
      ctx.fillStyle = '#120c08';
      ctx.beginPath();
      ctx.moveTo(gx - gw * 0.12, 0);
      for (let n = 1; n <= 12; n++) ctx.lineTo(gx - gw * (0.12 + 0.3 * (n / 12)) + (rnd(n, 4) - 0.5) * m * 0.05, (n / 12) * h);
      for (let n = 12; n >= 0; n--) ctx.lineTo(gx + gw * (0.12 + 0.3 * (n / 12)) + (rnd(n, 5) - 0.5) * m * 0.05, (n / 12) * h);
      ctx.fill();
      gap(gx, gw, ground);
      const run = lerp(w * 0.12, gx - gw / 2 - m * 0.05, smooth(0, 0.6, u));
      fig(run, ground + Math.abs(Math.sin(k * 1.5)) * -m * 0.012, m * 0.07, 0.3);
      line([[run + m * 0.06, ground - m * 0.13], [run + m * 0.15, ground - m * 0.17]], 700, 1.2); // an arm reaching
      for (let n = 0; n < 5; n++) line([[run - m * (0.1 + n * 0.03), ground - m * (0.04 + n * 0.035)], [run - m * (0.2 + n * 0.03), ground - m * (0.04 + n * 0.035)]], 720 + n * 4, 0.6);
      fig(gx + gw / 2 + m * 0.08, ground, m * lerp(0.07, 0.035, wide), 0);
    }

    if (shot === 4 && u > 0.55) {
      // through their eyes: sitting on the edge, legs over it, the far side across the drop
      const near = h * 0.8, far = h * 0.24;
      ctx.fillStyle = '#2a1f17';
      ctx.fillRect(0, far, w, near - far);
      hatch(0, far, w, near - far, 2000, 40);
      line([[0, far], [w * 0.55, far + m * 0.01], [w, far - m * 0.005]], 2100, 1.4);
      ctx.globalAlpha = 0.45;
      fig(w * 0.7, far, m * 0.035);
      ctx.globalAlpha = 1;
      ctx.globalAlpha = 0.6;
      for (let n = 0; n < 50; n++) {
        const x = rnd(n, 1) * w, y = far + ((rnd(n, 2) + k * 0.03 * (0.5 + rnd(n, 3))) % 1) * (near - far);
        line([[x, y], [x - m * 0.006, y + m * 0.03]], 1000 + n * 3, 0.4, PAGE);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = PAGE;
      ctx.fillRect(0, near, w, h - near);
      line([[0, near], [w * 0.4, near + m * 0.008], [w, near - m * 0.004]], 2200, 1.8);
      const shape = (pts, fill, seed, wd = 1.1) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        pts.forEach(([x, y], z) => ctx[z ? 'lineTo' : 'moveTo'](x, y));
        ctx.closePath();
        ctx.fill();
        line([...pts, pts[0]], seed, wd);
      };
      for (const sd of [-1, 1]) {
        const kx = w * 0.5 + sd * m * 0.13, sw = Math.sin(t * 1.4 + sd * 1.3) * m * 0.02;
        // thigh from the bottom of the frame to the knee at the edge, then the shin hanging beyond it
        shape([[kx - m * 0.1 + sd * m * 0.03, h + 4], [kx - m * 0.07, near], [kx + m * 0.07, near], [kx + m * 0.1 + sd * m * 0.03, h + 4]], '#8a7254', 2300 + sd * 20);
        const ax = kx + sw, ay = h * 0.6;
        shape([[kx - m * 0.065, near], [ax - m * 0.045, ay], [ax + m * 0.045, ay], [kx + m * 0.065, near]], '#a88d68', 2340 + sd * 20);
        // the foot, toes out over the drop, a red sandal strap across it
        shape([[ax - m * 0.042, ay + m * 0.01], [ax - m * 0.05, ay - m * 0.06], [ax - m * 0.032, ay - m * 0.105], [ax + m * 0.032, ay - m * 0.105], [ax + m * 0.05, ay - m * 0.06], [ax + m * 0.042, ay + m * 0.01]], '#e8dcbc', 2400 + sd * 20);
        for (let q = 0; q < 5; q++) ring(ax - m * 0.032 + q * m * 0.016, ay - m * 0.1, m * 0.007, 2500 + q + sd * 9, 1, 0.6);
        line([[ax - m * 0.046, ay - m * 0.035], [ax + m * 0.046, ay - m * 0.035]], 2600 + sd, 1.6, RED);
      }
    } else if (shot === 4) {
      // alone at the edge, sitting; a ring of light, fine rain, the far side barely there
      const ground = h * 0.74;
      gap(w * 0.66, w * 0.5, ground);
      const fx = w * 0.3, s = m * 0.07;
      for (let n = 0; n < 3; n++) ring(fx, ground - s * 1.3, s * (2.1 + n * 0.55 + 0.1 * Math.sin(t + n)), 800 + n * 40, 1, 0.6, n ? INK : RED);
      ctx.save();
      ctx.translate(fx, ground);
      ctx.scale(1, 0.72); // sat down
      ctx.rotate(-0.06);
      walker(ctx, 0, 0, s, INK);
      ctx.restore();
      for (let n = 0; n < 50; n++) {
        const x = rnd(n, 1) * w, y = ((rnd(n, 2) + k * 0.03 * (0.5 + rnd(n, 3))) % 1) * ground;
        line([[x, y], [x - m * 0.006, y + m * 0.03]], 1000 + n * 3, 0.4);
      }
      ctx.globalAlpha = 0.3;
      fig(w * 0.94, ground, m * 0.03);
      ctx.globalAlpha = 1;
    }

    if (shot === 5) {
      // a chain inked link by link from the far side, until it reaches the hand
      const ground = h * 0.7, back = 1 - 0.12 * u;
      const gx = w * 0.5, gw = w * 0.46 * back;
      gap(gx, gw, ground);
      const ax = gx - gw / 2 - m * 0.06, bx = gx + gw / 2 + m * 0.06, links = 22, made = smooth(0, 0.7, u) * links;
      for (let n = 0; n < links; n++) {
        if (n > made) break;
        const q = 1 - n / (links - 1), x = lerp(ax, bx, q), y = ground - m * 0.11 + Math.sin(q * Math.PI) * m * (0.1 + 0.01 * Math.sin(t * 2));
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.cos(q * Math.PI) * 0.5 + (n % 2 ? 0.5 : -0.5));
        ctx.scale(1, 0.55);
        ring(0, 0, ((bx - ax) / links) * 0.75, 1200 + n * 31, 1, 1.3, n === Math.floor(made) ? RED : INK);
        ctx.restore();
      }
      const stand = smooth(0.6, 0.85, u);
      ctx.save();
      ctx.translate(ax - m * 0.02, ground);
      ctx.scale(1, lerp(0.72, 1, stand));
      walker(ctx, 0, 0, m * 0.07 * back, INK);
      ctx.restore();
      fig(bx + m * 0.02, ground, m * 0.07 * back);
      if (stand > 0.5) for (const x of [ax - m * 0.02, bx + m * 0.02]) ring(x, ground - m * 0.09, m * 0.15, 1900 + x, 1, 0.5, RED);
    }

    ctx.restore();
    // plate number in the corner, as in a notebook
    ctx.fillStyle = INK;
    ctx.font = `italic ${m * 0.024}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`pl. ${['i', 'ii', 'iii', 'iv', 'v', 'vi'][shot]}`, w * 0.96, h * 0.16);
  },
};
