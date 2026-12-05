// BTSTU (Demo) — cool, unbothered defiance.
// STYLE: a photocopied zine, cut paper and toner, animated on eights.
// STORY: someone records a song alone in a bedroom, copies their mark, drives it
// across the city at night, pastes it up, and holds it when the noise comes,
// until the crossing is theirs and they dance in the middle of it.
//   0 the X closes in (title)          1 the bedroom, tape rolling
//   2 the needle down                  3 the copier: a hundred marks
//   4 the car, loaded with paper       5 pasting the mark along a wall
//   6 photographing what they made     7 the towers shout over it
//   8 it goes back up, faster          9 the crossing: they dance in the X (climax)
//   10 from above: the ground is theirs
// Within a chapter the frame cuts on the music between framings; a phrase change
// tears across the frame like a sheet pulled through the copier.
import { rnd, clamp, walker, TAU, smooth, lerp, cut, every, suv, dancer, shooter } from '../kit.js';

const INK = '#0a0a0a', PAPER = '#e9e7e1', MID = '#9b9a96', WHITE = '#ffffff', LIGHT = '#c9c7c1';
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.77, 0.88];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 16];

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
  style: { fps: 8, overlay: 'photocopy', grade: 'grayscale(1) contrast(1.35)', type: 'mono', kick: 0.5 },
  acts: [
    { at: 0.055, until: 0.135, text: 'A song made in a bedroom. Nobody asked for it.' },
    { at: 0.145, until: 0.225, text: 'One take. It says what it means.' },
    { at: 0.235, until: 0.315, text: 'Then a hundred copies, in toner and nerve.' },
    { at: 0.325, until: 0.405, text: 'Out after dark, the back seat full of paper.' },
    { at: 0.415, until: 0.495, text: 'Mark your line once, where everyone can see it.' },
    { at: 0.505, until: 0.585, text: 'Take a picture, so it happened.' },
    { at: 0.595, until: 0.675, text: 'They will turn the noise up. Let them.' },
    { at: 0.685, until: 0.765, text: 'Every time it is covered, it goes back up.' },
    { at: 0.775, until: 0.875, text: 'And the whole street moves to it.' },
    { at: 0.885, until: 0.97, text: 'This ground is yours. Nobody else signs for it.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const en = 0.6 + 0.6 * (f.energy ?? 0.7);
    const down = f.down ?? 0;
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch];
    const E = every(f, cad);
    const b = bar - E.i * cad; // beats since the last cut
    const v = (E.i + ch) % 4; // which framing
    const len = f.len || 211, bpm = f.bpm || 90;
    const inCh = Math.max(0, (p - MARKS[ch]) * len * bpm / 60); // beats into this chapter
    const step = Math.abs(Math.sin(bar * Math.PI)); // one step on each beat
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
    const poster = (cx, cy, s, seed, fill = WHITE) => {
      box(cx - s * 0.5, cy - s * 0.7, s, s * 1.4, fill, seed);
      cross(cx, cy, s * 0.36, s * 0.14, INK, seed + 20);
    };
    const hand = (px, py, ang, s, opts, seed, fill = PAPER) => {
      handAt(px, py, ang, s, opts).forEach((pts, n) => {
        paper(pts, n ? fill : MID, seed + n * 6);
        ctx.strokeStyle = INK; // each piece cut separately, so the fingers never merge
        ctx.lineWidth = m * 0.005;
        ctx.stroke();
      });
    };
    const reel = (rx, ry, rr, spin) => {
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(rx + j(50), ry + j(52), rr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.008;
      for (let sp = 0; sp < 3; sp++) {
        const a = spin + (sp * TAU) / 3;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + Math.cos(a) * rr * 0.85, ry + Math.sin(a) * rr * 0.85);
        ctx.stroke();
      }
    };
    const skyline = (base, scroll, seed, fill) => {
      for (let n = 0; n < 16; n++) {
        const bw = w * (0.08 + rnd(n, seed) * 0.08), x = ((n * w * 0.13 - scroll) % (w * 2.08) + w * 2.08) % (w * 2.08) - w * 0.2;
        const bh = h * (0.18 + rnd(n, seed + 1) * 0.35);
        box(x, base - bh, bw, bh + 2, fill, n * 9 + seed);
        for (let q = 0; q < 4; q++) if (rnd(n * 4 + q, seed + Math.floor(bar / 2)) > 0.6) box(x + bw * 0.25, base - bh + bh * (0.15 + q * 0.2), bw * 0.2, bh * 0.06, WHITE, n * 31 + q);
      }
    };

    // the whole frame jolts with the music: a nudge on the beat, a bigger shove on the bar
    ctx.save();
    const jolt = 1 + 0.01 * beat * en + 0.018 * down * en + 0.06 * (b / cad); // and a slow push through every shot
    ctx.translate(w / 2 + (rnd(Math.floor(bar), 3) - 0.5) * m * 0.02 * down + Math.sin(t * 0.4) * m * 0.015, h / 2 + Math.sin(t * 0.3) * m * 0.01);
    ctx.scale(jolt, jolt);
    ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = PAPER;
    ctx.fillRect(-w, -h, w * 3, h * 3);

    if (ch === 0) {
      // four black arms slide in from the corners and meet
      ctx.fillStyle = MID;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const cx = w * 0.58, cy = h * 0.48, hb = m * 0.16, xin = smooth(0, 0.95, u);
      [[0, 0], [w, 0], [w, h], [0, h]].forEach(([ex, ey], n) => {
        const dx = ex - cx, dy = ey - cy, D = Math.hypot(dx, dy);
        const ux = dx / D, uy = dy / D, a = D * 1.2 * (1 - xin), bb = D * 1.4;
        paper([[cx + ux * a - uy * hb, cy + uy * a + ux * hb], [cx + ux * bb - uy * hb, cy + uy * bb + ux * hb],
          [cx + ux * bb + uy * hb, cy + uy * bb - ux * hb], [cx + ux * a + uy * hb, cy + uy * a - ux * hb]], INK, n * 10);
      });
    }

    if (ch === 1) {
      if (v === 0 || v === 3) {
        // the bedroom: a window, a desk, a lamp, a reel-to-reel, one person leaning in
        const push = 1 + (b / cad) * 0.1 + (v === 3 ? 0.35 : 0);
        ctx.save();
        ctx.translate(w * (v === 3 ? 0.25 : 0.5), h / 2);
        ctx.scale(push, push);
        ctx.translate(-w / 2, -h / 2);
        box(-w, h * 0.72, w * 3, h * 0.4, INK, 1);
        box(w * 0.08, h * 0.12, w * 0.2, h * 0.34, MID, 5);
        // the city through the window, lights going on and off
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.08, h * 0.12, w * 0.2, h * 0.34);
        ctx.clip();
        skyline(h * 0.46, t * m * 0.02, 7, INK);
        ctx.restore();
        box(w * 0.085 + w * 0.098, h * 0.12, w * 0.006, h * 0.34, PAPER, 9);
        box(w * 0.08, h * 0.285, w * 0.2, w * 0.006, PAPER, 13);
        paper([[w * 0.66, h * 0.2], [w * 0.38, h * 0.72], [w * 0.86, h * 0.72]], WHITE, 20);
        paper([[w * 0.62, h * 0.14], [w * 0.7, h * 0.14], [w * 0.74, h * 0.22], [w * 0.58, h * 0.22]], INK, 26);
        box(w * 0.655, 0, w * 0.008, h * 0.14, INK, 30);
        box(w * 0.36, h * 0.62, w * 0.5, h * 0.03, INK, 34);
        box(w * 0.4, h * 0.65, w * 0.02, h * 0.1, INK, 38);
        box(w * 0.8, h * 0.65, w * 0.02, h * 0.1, INK, 42);
        box(w * 0.6, h * 0.44, w * 0.2, h * 0.18, INK, 46);
        for (const s of [0, 1]) reel(w * (0.65 + s * 0.1), h * 0.51, m * 0.05, k * 0.5);
        for (let n = 0; n < 6; n++) box(w * (0.615 + n * 0.028), h * 0.585, w * 0.018, h * 0.014, n / 6 < beat ? WHITE : MID, 60 + n * 4);
        // the figure, nodding into the work on every beat
        ctx.save();
        ctx.translate(w * 0.5, h * 0.72);
        ctx.rotate(0.12 + 0.06 * step);
        walker(ctx, j(80, 2), 0, m * 0.075, INK);
        ctx.restore();
        ctx.restore();
      } else if (v === 1) {
        // close on the machine: two big reels and the meters jumping
        box(0, 0, w, h, INK, 2);
        reel(w * 0.3, h * 0.45, m * 0.26, k * 0.5);
        reel(w * 0.7, h * 0.45, m * 0.26, k * 0.5 + 1);
        paper([[w * 0.3, h * 0.45 + m * 0.26], [w * 0.7, h * 0.45 + m * 0.26], [w * 0.7, h * 0.45 + m * 0.27], [w * 0.3, h * 0.45 + m * 0.27]], MID, 5);
        for (let n = 0; n < 14; n++) {
          const lv = clamp(beat * 1.1 + (rnd(n, Math.floor(bar * 2)) - 0.5) * 0.3);
          box(w * (0.2 + n * 0.045), h * 0.86, w * 0.035, h * 0.04, n / 14 < lv ? WHITE : MID, 70 + n);
        }
      } else {
        // through their eyes: hands on the faders, pushing them up with the beat
        box(0, 0, w, h, MID, 2);
        box(w * 0.05, h * 0.3, w * 0.9, h * 0.75, INK, 4);
        const ups = [];
        for (let n = 0; n < 8; n++) {
          const x = w * (0.14 + n * 0.103);
          box(x - w * 0.003, h * 0.36, w * 0.006, h * 0.5, MID, 10 + n);
          const lvl = 0.5 + 0.35 * Math.sin(n * 1.3 + bar * Math.PI * 0.25) + (n === 3 || n === 4 ? 0.15 * beat : 0);
          const y = h * (0.82 - 0.4 * clamp(lvl));
          box(x - w * 0.025, y - h * 0.02, w * 0.05, h * 0.04, PAPER, 20 + n);
          ups.push([x, y]);
        }
        hand(ups[3][0], ups[3][1], -1.35, m * 0.2, { curl: 0.5, side: 1, sleeve: 3 }, 100);
        hand(ups[5][0], ups[5][1], -1.75, m * 0.2, { curl: 0.5, side: -1, sleeve: 3 }, 200);
      }
    }

    if (ch === 2) {
      const cx = w * 0.5, cy = h * 0.5;
      if (v === 0 || v === 1 || v === 3) {
        // the record, close: a white label on black, turning
        box(-w, -h, w * 3, h * 3, INK, 3);
        const R = m * (v === 3 ? 0.7 : 0.3 + 0.12 * (b / cad));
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
        ctx.rotate(t * (100 / 3 / 60) * TAU);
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
        if (v === 1) {
          // through their eyes: their own hand carries the needle in and lets it down
          const drop = smooth(0, 3, b), away = smooth(4, 7, b);
          const hx = cx + R * (1.5 - 0.6 * drop), hy = cy - R * 0.12;
          paper([[w * 0.94, -10], [w * 0.97, -10], [hx, hy + R * 0.02], [hx - R * 0.08, hy - R * 0.02]], PAPER, 30);
          hand(hx + away * m * 0.5, hy + R * 0.02 + away * m * 0.45, -2.45, m * 0.15, { curl: 0.45, side: -1, sleeve: 2.4 }, 200);
        } else if (v === 0) {
          paper([[w * 0.94, -10], [w * 0.97, -10], [cx + R * 0.9, cy - R * 0.1], [cx + R * 0.82, cy - R * 0.14]], PAPER, 30);
        }
      } else {
        // the speaker beside the deck, the cone kicking on every beat
        box(0, 0, w, h, MID, 2);
        box(w * 0.3, h * 0.08, w * 0.4, h * 0.86, INK, 4);
        for (const [yy, rr] of [[0.32, 0.17], [0.72, 0.1]]) {
          const kick = 1 + 0.12 * beat * en;
          ctx.fillStyle = MID;
          ctx.beginPath();
          ctx.arc(w * 0.5 + j(7), h * yy, m * rr * kick, 0, TAU);
          ctx.fill();
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * yy, m * rr * 0.35 * kick, 0, TAU);
          ctx.fill();
        }
        // the sound, drawn as cut rings leaving it
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.01;
        for (let r = 0; r < 3; r++) {
          const q = ((bar % 1) + r) / 3;
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.32, m * (0.25 + q * 0.6), -0.5, 0.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.32, m * (0.25 + q * 0.6), Math.PI - 0.5, Math.PI + 0.5);
          ctx.stroke();
        }
      }
    }

    if (ch === 3) {
      // the copier
      const sweep = ((bar / 2) % 1); // the light bar crosses the glass every two beats
      if (v === 0 || v === 2) {
        box(-w, h * 0.78, w * 3, h * 0.3, INK, 1);
        box(w * 0.18, h * 0.42, w * 0.36, h * 0.36, MID, 3);
        box(w * 0.16, h * 0.36, w * 0.4, h * 0.07, INK, 5);
        box(w * 0.18 + sweep * w * 0.34, h * 0.37, w * 0.02, h * 0.05, WHITE, 7);
        // sheets coming out: one on each beat, sliding into the pile
        const out = Math.floor(inCh);
        for (let n = 0; n < 7; n++) {
          const age = (bar % 1) + n;
          const x = w * 0.54 + Math.min(age, 1.5) * w * 0.12, y = h * 0.6 + Math.min(age, 1.5) * h * 0.08;
          if (n < out) poster(x + w * 0.05, y, m * 0.12, 300 + ((out - n) % 9) * 11);
        }
        // the pile grows through the chapter
        const pile = Math.min(30, Math.floor(inCh / 2));
        for (let n = 0; n < pile; n++) box(w * 0.72 + j(400 + n, 2), h * 0.78 - n * h * 0.008, w * 0.16, h * 0.008, n % 2 ? WHITE : LIGHT, 400 + n);
        walker(ctx, w * (v === 2 ? 0.1 : 0.12), h * 0.78 - step * m * 0.006, m * (v === 2 ? 0.1 : 0.075), INK);
      } else if (v === 1) {
        // the glass, close, the light bar sliding under the mark
        box(0, 0, w, h, INK, 2);
        box(w * 0.1, h * 0.1, w * 0.8, h * 0.8, '#2a2a2a', 4);
        cross(w * 0.5, h * 0.5, m * 0.3, m * 0.11, '#4a4a4a', 6);
        const x = w * (0.1 + sweep * 0.78);
        box(x, h * 0.08, w * 0.04, h * 0.84, WHITE, 8);
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.1, h * 0.1, x - w * 0.1, h * 0.8);
        ctx.clip();
        box(w * 0.1, h * 0.1, w * 0.8, h * 0.8, MID, 10);
        cross(w * 0.5, h * 0.5, m * 0.3, m * 0.11, INK, 12);
        ctx.restore();
      } else {
        // through their eyes: a warm copy held up in both hands
        box(0, 0, w, h, MID, 2);
        const lift = step * m * 0.01;
        poster(w * 0.5, h * 0.42 - lift, m * 0.55, 30);
        hand(w * 0.3, h * 0.62 - lift, -1.2, m * 0.2, { curl: 0.6, side: 1 }, 100);
        hand(w * 0.7, h * 0.62 - lift, -1.95, m * 0.2, { curl: 0.6, side: -1 }, 200);
      }
    }

    if (ch === 4) {
      // the drive
      if (v === 0 || v === 3) {
        // side on: the city scrolls past, the car runs with its lamps lit; a streetlight on every beat
        box(-w, -h, w * 3, h * 3, MID, 1);
        skyline(h * 0.74, t * w * 0.1, 21, '#5a5a5a');
        skyline(h * 0.78, t * w * 0.25, 33, INK);
        box(-w, h * 0.78, w * 3, h * 0.3, INK, 3);
        for (let n = -1; n < 3; n++) {
          const x = w * (1 - ((bar % 1) + n) * 0.5);
          box(x, h * 0.3, m * 0.012, h * 0.48, INK, 50 + n);
          paper([[x - m * 0.01, h * 0.3], [x - m * 0.12, h * 0.78], [x + m * 0.1, h * 0.78]], 'rgba(255,255,255,0.35)', 60 + n);
        }
        const bump = step * m * 0.004;
        suv(ctx, w * (v === 3 ? 0.5 : 0.42), h * 0.82 - bump, m * (v === 3 ? 0.05 : 0.035), INK, { glass: MID, lights: 1, spin: t * 12, lamp: WHITE });
        if (v === 3) {
          // the stack of posters on the back seat, bouncing
          poster(w * 0.43, h * 0.58 - bump * 3, m * 0.07, 70);
        }
      } else if (v === 1) {
        // through their eyes: the windscreen, the road rushing in, hands on the wheel
        box(0, 0, w, h, INK, 1);
        paper([[w * 0.5, h * 0.42], [w * 1.3, h], [-w * 0.3, h]], '#3a3a3a', 3);
        for (let n = 0; n < 6; n++) {
          const q = ((bar % 1) + n) / 6; // a road line passes on each beat
          const y = h * (0.42 + q * q * 0.6), hw = m * 0.01 * (0.2 + q * 3);
          box(w * 0.5 - hw, y, hw * 2, h * 0.03 * (0.2 + q * 2), WHITE, 80 + n);
        }
        for (let n = 0; n < 3; n++) {
          const q = ((bar / 2) % 1 + n / 3) % 1;
          box(w * (0.5 - 0.1 - q * q * 0.8), h * (0.38 - q * 0.3), m * 0.02, h * 0.06 + q * h * 0.3, MID, 90 + n);
        }
        skyline(h * 0.42, t * w * 0.02, 41, '#2a2a2a');
        box(-w, h * 0.78, w * 3, h * 0.4, '#1a1a1a', 5);
        ctx.strokeStyle = MID;
        ctx.lineWidth = m * 0.04;
        ctx.beginPath();
        ctx.arc(w * 0.5 + j(9), h * 1.02, m * 0.32, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        const turn = Math.sin(t * 0.7) * 0.15;
        hand(w * 0.31 + turn * m * 0.2, h * 0.8, -1.0, m * 0.15, { curl: 0.8, side: 1, sleeve: 2.5 }, 100);
        hand(w * 0.69 + turn * m * 0.2, h * 0.8, -2.1, m * 0.15, { curl: 0.8, side: -1, sleeve: 2.5 }, 200);
      } else {
        // from behind: the car shrinks down a long straight, the tail lights blinking on the bar
        box(-w, -h, w * 3, h * 3, MID, 1);
        skyline(h * 0.5, 0, 55, '#5a5a5a');
        paper([[w * 0.48, h * 0.5], [w * 0.52, h * 0.5], [w * 1.2, h], [-w * 0.2, h]], INK, 3);
        for (let n = 0; n < 6; n++) {
          const q = ((bar % 1) + n) / 6;
          box(w * 0.5 - m * 0.005 * (1 + q * 4), h * (0.5 + q * q * 0.5), m * 0.01 * (1 + q * 4), h * 0.02 * (0.3 + q * 2), WHITE, 80 + n);
        }
        const away = 1 - (b / cad) * 0.5, sx = w * 0.5, sy = h * (0.5 + 0.38 * away);
        const s = m * 0.18 * away;
        box(sx - s * 0.5, sy - s * 0.45, s, s * 0.45, PAPER, 90);
        box(sx - s * 0.42, sy - s * 0.6, s * 0.84, s * 0.18, PAPER, 92);
        box(sx - s * 0.5, sy - s * 0.3, s * 0.1, s * 0.08, down > 0.5 ? WHITE : MID, 94);
        box(sx + s * 0.4, sy - s * 0.3, s * 0.1, s * 0.08, down > 0.5 ? WHITE : MID, 96);
      }
    }

    if (ch === 5) {
      if (v === 0) {
        // a long wall tracks past; the figure pastes the same mark again and again
        const scroll = (inCh / 4) * w * 0.34;
        box(-w, h * 0.78, w * 3, h * 0.3, INK, 2);
        for (let n = 0; n < 60; n++) {
          const x = n * w * 0.34 - scroll;
          if (x < -w * 0.4 || x > w) continue;
          box(x, h * 0.16, w * 0.3, h * 0.62, n % 2 ? MID : LIGHT, n * 7);
          if (x + w * 0.15 < w * 0.52) poster(x + w * 0.15, h * 0.47, m * 0.26, n * 7 + 3);
        }
        walker(ctx, w * 0.56, h * 0.78 - step * m * 0.008, m * 0.07, INK);
        box(w * 0.585 + j(90, 3), h * 0.55 + j(91, 3), w * 0.05, h * 0.1, WHITE, 92);
      } else if (v === 1) {
        // close: the brush slaps paste on with the beat
        box(0, 0, w, h, LIGHT, 2);
        poster(w * 0.45, h * 0.5, m * 0.6, 10);
        const slap = 1 - beat;
        const bx = w * (0.3 + 0.3 * ((Math.floor(bar) % 2) ? slap : 1 - slap)), by = h * (0.3 + 0.4 * rnd(Math.floor(bar), 4));
        box(bx - m * 0.12, by - m * 0.04, m * 0.24, m * 0.08, INK, 20);
        box(bx - m * 0.02, by + m * 0.04, m * 0.04, m * 0.4, MID, 22);
        for (let n = 0; n < 8; n++) box(bx + (rnd(n, Math.floor(bar)) - 0.5) * m * 0.4, by + (rnd(n, 7) - 0.5) * m * 0.2, m * 0.02, m * 0.02, WHITE, 30 + n);
      } else if (v === 2) {
        // through their eyes: two hands flattening the sheet, smoothing out from the middle
        box(0, 0, w, h, MID, 2);
        poster(w * 0.5, h * 0.48, m * 0.62, 10);
        const sm = Math.sin(bar * Math.PI) * m * 0.12;
        hand(w * 0.38 - sm, h * 0.48 + m * 0.1, -1.0, m * 0.2, { curl: 0, side: 1 }, 100);
        hand(w * 0.62 + sm, h * 0.48 + m * 0.1, -2.1, m * 0.2, { curl: 0, side: -1 }, 200);
      } else {
        // the street, wide: the car parked at the kerb, the figure at the wall, posters in a row
        box(-w, -h, w * 3, h * 3, MID, 1);
        box(-w, h * 0.2, w * 3, h * 0.55, LIGHT, 3);
        const done = Math.min(6, Math.floor(inCh / 6) + 1);
        for (let n = 0; n < done; n++) poster(w * (0.1 + n * 0.12), h * 0.45, m * 0.16, 40 + n * 9);
        box(-w, h * 0.75, w * 3, h * 0.3, INK, 5);
        suv(ctx, w * 0.8, h * 0.9, m * 0.035, INK, { glass: MID, open: 1 });
        walker(ctx, w * (0.1 + done * 0.12), h * 0.75 - step * m * 0.006, m * 0.05, INK);
      }
    }

    if (ch === 6) {
      // photographs of the work
      if (v === 0 || v === 3) {
        // through the viewfinder: the poster framed, a shutter on each bar
        box(0, 0, w, h, LIGHT, 2);
        poster(w * 0.5 + Math.sin(t * 0.8) * m * 0.03, h * 0.5 + Math.sin(t * 0.6) * m * 0.02, m * (v === 3 ? 0.7 : 0.45), 10);
        if (v === 3) walker(ctx, w * 0.78, h * 0.95, m * 0.08, INK);
        ctx.fillStyle = INK; // the viewfinder's mask
        ctx.fillRect(-w, -h, w * 3, h * 1.12);
        ctx.fillRect(-w, h * 0.88, w * 3, h);
        ctx.fillRect(-w, -h, w * 1.12, h * 3);
        ctx.fillRect(w * 0.88, -h, w, h * 3);
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.14, h * 0.14, w * 0.72, h * 0.72);
        box(w * 0.49, h * 0.47, w * 0.02, h * 0.004, WHITE, 3);
        box(w * 0.499, h * 0.44, w * 0.002, h * 0.06, WHITE, 4);
        ctx.fillStyle = `rgba(255,255,255,${0.45 * Math.exp(-6 * (bar % 4))})`;
        ctx.fillRect(w * 0.12, h * 0.12, w * 0.76, h * 0.76);
      } else if (v === 1) {
        // the photographer, side on, at the wall
        box(-w, -h, w * 3, h * 3, MID, 1);
        box(-w, h * 0.15, w * 3, h * 0.63, LIGHT, 3);
        poster(w * 0.72, h * 0.45, m * 0.3, 10);
        box(-w, h * 0.78, w * 3, h * 0.3, INK, 5);
        shooter(ctx, w * 0.32, h * 0.78, m * 0.075, INK, { dir: 1, flash: Math.exp(-6 * (bar % 4)) * 0.8 });
      } else {
        // the contact sheet fills in, one frame per bar
        box(0, 0, w, h, INK, 2);
        const shots = Math.min(15, Math.floor(inCh / 4) + 1);
        for (let n = 0; n < 15; n++) {
          const cx = w * (0.17 + (n % 5) * 0.165), cy = h * (0.2 + Math.floor(n / 5) * 0.3);
          box(cx - w * 0.075, cy - h * 0.12, w * 0.15, h * 0.24, n < shots ? LIGHT : '#1a1a1a', 10 + n);
          if (n < shots) {
            if (n % 3 === 2) walker(ctx, cx, cy + h * 0.1, m * 0.04, INK);
            else cross(cx + (rnd(n, 1) - 0.5) * w * 0.04, cy, m * 0.06, m * 0.025, INK, 30 + n);
          }
          if (n === shots - 1) {
            ctx.strokeStyle = WHITE; // the newest, circled in grease pencil
            ctx.lineWidth = m * 0.008;
            ctx.beginPath();
            ctx.ellipse(cx, cy, w * 0.09, h * 0.15, 0.1, 0, TAU);
            ctx.stroke();
          }
        }
      }
    }

    if (ch === 7 || (ch === 8 && v === 3)) {
      // towers lean over the wall and broadcast; the picture tears, the mark stays
      const loud = ch === 8 ? 1 : smooth(0, 0.4, u);
      box(-w, -h, w * 3, h * 3, MID, 0);
      if (v === 0 || v === 3 || ch === 8) {
        for (let n = 0; n < 5; n++) {
          const x = w * (0.08 + n * 0.21), top = h * (0.5 - 0.3 * loud * (0.6 + 0.4 * rnd(n, 3)));
          paper([[x - m * 0.02, h], [x - m * 0.006, top], [x + m * 0.006, top], [x + m * 0.02, h]], INK, n * 8);
          ctx.strokeStyle = INK;
          ctx.lineWidth = m * 0.006;
          for (let r = 1; r < 5; r++) {
            const q = ((bar % 1) + r) / 5; // a ring goes out on every beat
            ctx.beginPath();
            ctx.arc(x, top, q * m * 0.4 * loud, -2.4, -0.74);
            ctx.stroke();
          }
        }
        poster(w * 0.5, h * 0.52, m * 0.36, 60);
        walker(ctx, w * 0.5, h * 0.92, m * 0.05, INK);
      } else if (v === 1) {
        // close: the poster, and the noise pasted over it a sheet at a time
        box(0, 0, w, h, LIGHT, 2);
        poster(w * 0.5, h * 0.5, m * 0.6, 10);
        const over = Math.min(12, Math.floor(b) + 1);
        for (let n = 0; n < over; n++) {
          const x = w * (0.2 + rnd(n, E.i) * 0.6), y = h * (0.2 + rnd(n, E.i + 1) * 0.6);
          box(x - m * 0.12, y - m * 0.08, m * 0.24, m * 0.16, n % 2 ? MID : '#6a6a6a', 100 + n);
          ctx.fillStyle = INK;
          ctx.font = `700 ${m * 0.05}px ui-monospace, Menlo, Consolas, monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(['LOUDER', 'NOW', 'BUY', 'NOISE'][n % 4], x, y + m * 0.018);
        }
      } else {
        // low, from the street: the figure looks up, the towers lean in, the rings press down
        box(-w, h * 0.85, w * 3, h * 0.3, INK, 1);
        for (let n = 0; n < 4; n++) {
          const x = w * (0.15 + n * 0.24), lean = (n - 1.5) * -0.12 * loud;
          ctx.save();
          ctx.translate(x, h);
          ctx.rotate(lean);
          box(-m * 0.08, -h * 1.2, m * 0.16, h * 1.2, '#2a2a2a', 20 + n);
          ctx.restore();
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.012;
        for (let r = 0; r < 4; r++) {
          const q = ((bar % 1) + r) / 4;
          ctx.beginPath();
          ctx.arc(w * 0.5, -h * 0.3, m * (0.3 + q * 0.9), 0.4, Math.PI - 0.4);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(w * 0.5, h * 0.85);
        ctx.rotate(-0.05);
        walker(ctx, 0, 0, m * 0.1, INK);
        ctx.restore();
      }
      if (ch === 7) {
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
      }
    }

    if (ch === 8 && v !== 3) {
      if (v === 0) {
        // the wall as a grid: the mark goes back up, one more on every beat
        box(0, 0, w, h, MID, 1);
        const up = Math.floor(inCh) % 19;
        for (let n = 0; n < 18; n++) {
          const cx = w * (0.1 + (n % 6) * 0.16), cy = h * (0.22 + Math.floor(n / 6) * 0.29);
          if (n < up) poster(cx, cy, m * 0.16, 10 + n * 7);
          else box(cx - m * 0.08, cy - m * 0.11, m * 0.16, m * 0.22, '#6a6a6a', 10 + n * 7);
        }
      } else if (v === 1) {
        // the hand slaps it flat, on the beat
        box(0, 0, w, h, LIGHT, 2);
        poster(w * 0.5, h * 0.5, m * 0.7, 10 + Math.floor(bar) * 3);
        const hit = 1 - beat;
        hand(w * 0.52, h * (0.45 + 0.35 * hit), -1.57 + Math.sin(bar) * 0.2, m * 0.34, { curl: 0, side: 1, sleeve: 3 }, 100);
      } else {
        // running wall to wall, the city flicking past
        box(-w, -h, w * 3, h * 3, MID, 1);
        const scroll = bar * w * 0.25;
        for (let n = -2; n < 8; n++) {
          const x = ((n * w * 0.3 - scroll) % (w * 3) + w * 3) % (w * 3) - w * 0.5;
          box(x, h * 0.2, w * 0.26, h * 0.58, n % 2 ? LIGHT : PAPER, n * 7 + 1000);
          if (x < w * 0.45) poster(x + w * 0.13, h * 0.47, m * 0.2, n * 7 + 1003);
        }
        box(-w, h * 0.78, w * 3, h * 0.3, INK, 2);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.78 - step * m * 0.03);
        ctx.rotate(0.2);
        walker(ctx, 0, 0, m * 0.08, INK);
        ctx.restore();
      }
    }

    if (ch === 9) {
      // the crossing: the noise drops away and they dance in the middle of their own mark
      const cx = w * 0.5, cy = h * 0.5;
      if (v === 0) {
        // from above, rings of marks go out from the dancer on every beat
        box(-w, -h, w * 3, h * 3, PAPER, 1);
        cross(cx, cy, Math.max(w, h), m * 0.12, INK, 300);
        for (let r = 0; r < 3; r++) {
          const q = ((bar % 1) + r) / 3, R = m * (0.15 + q * 0.7);
          for (let n = 0; n < 10; n++) {
            const a = (n / 10) * TAU + r;
            cross(cx + Math.cos(a) * R * 1.4, cy + Math.sin(a) * R, m * 0.025 * (1 - q * 0.5), m * 0.01, q < 0.5 ? INK : MID, 500 + n + r * 20);
          }
        }
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.arc(cx + j(7), cy + j(8), m * 0.085, 0, TAU);
        ctx.fill();
        dancer(ctx, cx, cy + m * 0.05, m * 0.03, INK, bar);
      } else if (v === 1) {
        // close, on the X, towers bowed back out of the frame
        box(-w, -h, w * 3, h * 3, MID, 1);
        for (let n = 0; n < 5; n++) {
          const x = w * (0.05 + n * 0.225);
          ctx.save();
          ctx.translate(x, h);
          ctx.rotate((n - 2) * 0.18);
          box(-m * 0.02, -h * 0.5, m * 0.04, h * 0.5, '#5a5a5a', 20 + n);
          ctx.restore();
        }
        cross(cx, h * 0.92, m * 0.5, m * 0.08, WHITE, 40);
        dancer(ctx, cx, h * 0.9, m * 0.1, INK, bar);
      } else if (v === 2) {
        // through their eyes: their own feet stepping on the mark
        box(-w, -h, w * 3, h * 3, PAPER, 1);
        cross(cx, cy, m * 0.7, m * 0.22, INK, 40);
        for (const d of [-1, 1]) {
          const lift = (Math.floor(bar) % 2 === (d > 0 ? 1 : 0)) ? step : 0;
          const fx = cx + d * m * 0.13 + d * lift * m * 0.04, fy = h * 0.72 - lift * m * 0.08;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(d * 0.12 + Math.sin(bar * Math.PI) * 0.15);
          paper([[-m * 0.07, -m * 0.16], [m * 0.07, -m * 0.16], [m * 0.08, m * 0.2], [-m * 0.08, m * 0.2]], WHITE, 60 + d);
          box(-m * 0.08, m * 0.14, m * 0.16, m * 0.06, MID, 70 + d);
          ctx.restore();
        }
        box(-w, h * 0.96, w * 3, h * 0.2, INK, 80);
      } else {
        // the whole street joins in
        box(-w, -h, w * 3, h * 3, LIGHT, 1);
        cross(cx, h * 0.82, m * 0.9, m * 0.06, INK, 40);
        for (let n = 0; n < 13; n++) {
          const x = w * (0.06 + n * 0.075), y = h * (0.82 + (n % 3) * 0.06), s = m * (0.04 + (n % 3) * 0.01);
          dancer(ctx, x, y, s, n === 6 ? INK : '#4a4a4a', bar + (n % 4) * 0.25);
        }
      }
    }

    if (ch === 10) {
      const cx = w * 0.5, cy = h * 0.5;
      if (v === 0 || v === 2) {
        // from above: two roads cross; everything else pulls away; one figure at the centre
        const part = smooth(0, 0.9, u);
        box(-w, -h, w * 3, h * 3, PAPER, 1);
        for (let n = 0; n < 40; n++) {
          const a = rnd(n, 1) * TAU, d = m * (0.25 + rnd(n, 2) * 0.9) * (1 + part * 1.8);
          const s = m * (0.04 + rnd(n, 3) * 0.08);
          box(cx + Math.cos(a + t * 0.02) * d - s / 2, cy + Math.sin(a + t * 0.02) * d - s / 2, s, s, n % 3 ? MID : INK, n * 5);
        }
        cross(cx, cy, Math.max(w, h), m * lerp(0.16, 0.06, part), INK, 300);
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.arc(cx + j(7), cy + j(8), m * (0.085 + 0.006 * beat), 0, TAU);
        ctx.fill();
        walker(ctx, cx, cy + m * 0.05, m * 0.03, INK);
      } else {
        // the car at the kerb by the crossing, the figure sat on its roof, nodding along
        box(-w, -h, w * 3, h * 3, LIGHT, 1);
        skyline(h * 0.7, t * m * 0.01, 77, MID);
        box(-w, h * 0.7, w * 3, h * 0.4, INK, 3);
        cross(w * 0.25, h * 0.85, m * 0.25, m * 0.05, PAPER, 5);
        suv(ctx, w * 0.62, h * 0.84, m * 0.05, '#2a2a2a', { glass: MID });
        ctx.save();
        ctx.translate(w * 0.6, h * 0.84 - m * 0.05 * 4.45);
        ctx.scale(1, 0.72);
        ctx.rotate(0.05 * step);
        walker(ctx, 0, 0, m * 0.05, INK);
        ctx.restore();
      }
    }

    // a phrase change tears across the frame like a sheet pulled through the copier
    const sincePh = bar % 16;
    if (ch > 0 && sincePh < 1) {
      const xe = lerp(-0.4, 1.4, sincePh) * w;
      const pts = [];
      for (let n = 0; n <= 10; n++) pts.push([xe + (rnd(n, f.ph) - 0.5) * m * 0.08, (n / 10) * h * 1.2 - h * 0.1]);
      for (let n = 10; n >= 0; n--) pts.push([xe - w * 0.45 + (rnd(n, f.ph + 3) - 0.5) * m * 0.08, (n / 10) * h * 1.2 - h * 0.1]);
      paper(pts, f.ph % 2 ? INK : MID, 900);
    }
    ctx.restore();

    // registration marks and a frame count, like the edge of a contact sheet
    ctx.fillStyle = (ch === 2 && v !== 2) || ch === 4 && v === 1 ? PAPER : INK;
    ctx.font = `${m * 0.018}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`DEMO  ${String(ch + 1).padStart(2, '0')}/11  ${String(k % 1000).padStart(3, '0')}`, w * 0.03, h * 0.14);
  },
};
