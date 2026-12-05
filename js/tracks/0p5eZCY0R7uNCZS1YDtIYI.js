// Hey — quiet, then loud, then quiet: tied to someone you keep failing to reach.
// STYLE: pen and ink on aged parchment. Scratchy doubled lines, blots, drawn on sixes.
// STORY: someone draws a careful diagram alone, doodles the road trips in the margin,
// sees another figure across a gap and shouts, drives the whole edge for a way over,
// runs at the gap and it tears wider, sits down, trades camera flashes across the dark,
// and finds a chain of ink being laid from both sides at once.
//   0 a blank page, a first circle (title)   1 the careful diagram; through their eyes, hand and pen
//   2 the margins: the car, the camera, two dancing   3 the other one, across the gap
//   4 the shout (loud)                      5 driving the edge, looking for a way across
//   6 running at it; the gap tears wider    7 sitting at the edge, quiet; their own feet over it
//   8 a flash across the dark, and one back 9 the chain, link by link from both sides (climax)
//   10 held at both ends
// Within each chapter the view cuts on the music; a phrase change turns the page.
import { rnd, clamp, walker, TAU, smooth, lerp, cut, every, suv, dancer, shooter } from '../kit.js';

const INK = '#1c1410', PAGE = '#d9c9a3', RED = '#8e2a1c', SKIN = '#e8dcbc';
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.77, 0.88];
const CAD = [16, 8, 8, 8, 4, 8, 4, 8, 8, 4, 16];
const PLATE = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi'];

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
    { at: 0.055, until: 0.135, text: 'Keep it small. Keep it measured. Keep it quiet.' },
    { at: 0.145, until: 0.225, text: 'In the margins, all the roads you took together.' },
    { at: 0.235, until: 0.315, text: 'Then you see them, over on the other side.' },
    { at: 0.325, until: 0.405, text: 'And all of it comes out at once.' },
    { at: 0.415, until: 0.495, text: 'You drive the whole edge, looking for a way over.' },
    { at: 0.505, until: 0.585, text: 'The harder you run at it, the wider it opens.' },
    { at: 0.595, until: 0.675, text: 'So you sit back down. Quiet. Still thinking of them.' },
    { at: 0.685, until: 0.765, text: 'Across the dark, a flash answers yours.' },
    { at: 0.775, until: 0.875, text: 'Link by link, from both sides at once.' },
    { at: 0.885, until: 0.97, text: 'Whatever this is, it holds at both ends.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const m = Math.min(w, h), k = Math.floor(t * 6);
    const en = 0.6 + 0.6 * (f.energy ?? 0.6);
    const down = f.down ?? 0;
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch];
    const E = every(f, cad);
    const b = bar - E.i * cad; // beats since the last cut
    const v = (E.i + ch) % 4; // which framing
    const len = f.len || 211, bpm = f.bpm || 100;
    const inCh = Math.max(0, (p - MARKS[ch]) * len * bpm / 60); // beats into this chapter
    const step = Math.abs(Math.sin(bar * Math.PI)); // one step on each beat
    const loud = ch === 4 ? 1 : ch === 6 ? 0.7 : ch === 9 ? 0.5 * beat + 0.3 : 0;
    const j = (n, amt = 1) => (rnd(n, k) - 0.5) * m * 0.007 * amt * (1 + loud * 3);

    ctx.fillStyle = PAGE;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // the page jolts on the bar (harder when it is loud) and slides slowly under the pen
    const zoom = 1 + 0.08 * (b / cad) + (ch === 0 ? 0.12 * u : 0) + 0.01 * down * en * (1 + loud);
    ctx.translate(w / 2 + Math.sin(t * 0.35) * m * 0.04 + (loud ? j(900, 5) : 0), h / 2 + Math.sin(t * 0.27) * m * 0.02 + (loud ? j(901, 5) : 0));
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);
    ctx.fillStyle = PAGE;
    ctx.fillRect(-w, -h, w * 3, h * 3);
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
    const sat = (x, y, s, lean = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.72);
      ctx.rotate(lean);
      walker(ctx, 0, 0, s, INK);
      ctx.restore();
    };
    // the gap: two cliff edges with hatching falling into it
    const gap = (gx, gw, ground) => {
      line([[-w * 0.2, ground], [gx - gw / 2, ground], [gx - gw / 2 + m * 0.02, h * 1.1]], 300, 1.4);
      line([[w * 1.2, ground], [gx + gw / 2, ground], [gx + gw / 2 - m * 0.02, h * 1.1]], 320, 1.4);
      hatch(gx - gw / 2 - m * 0.1, ground + m * 0.01, m * 0.1, h * 1.1 - ground, 340, 8);
      hatch(gx + gw / 2 + m * 0.03, ground + m * 0.01, m * 0.1, h * 1.1 - ground, 380, 8);
    };
    const shape = (pts, fill, seed, wd = 1.1) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], z) => ctx[z ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
      line([...pts, pts[0]], seed, wd);
    };
    const hand = (gx, gy, ang, s, opts, seed) => {
      handAt(gx, gy, ang, s, opts).forEach((pts, q) => shape(pts, q ? SKIN : '#6b5440', seed + q * 13, 0.9));
    };
    // rain, the streaks laid again on every drawing
    const rain = (top, bottom, col = INK, n = 50) => {
      for (let q = 0; q < n; q++) {
        const x = rnd(q, 1) * w, y = top + ((rnd(q, 2) + k * 0.03 * (0.5 + rnd(q, 3))) % 1) * (bottom - top);
        line([[x, y], [x - m * 0.006, y + m * 0.03]], 1000 + q * 3, 0.4, col);
      }
    };
    // the shout: lines burst from a mouth, longer on the beat
    const shout = (mx, my, dir, amt, seedBase) => {
      for (let n = 0; n < 16; n++) {
        const a = (dir > 0 ? -1.1 : Math.PI + 1.1) + dir * (n / 15) * 1.9, r0 = m * 0.05, r1 = m * (0.2 + 0.5 * rnd(n, k)) * amt * (1 + 0.6 * beat);
        line([[mx + Math.cos(a) * r0, my + Math.sin(a) * r0], [mx + Math.cos(a) * r1 * 0.6, my + Math.sin(a) * r1 * 0.6 + j(n + 40, 6)], [mx + Math.cos(a) * r1, my + Math.sin(a) * r1]], seedBase + n * 9, 1 + 2 * rnd(n, 2), n % 3 ? INK : RED);
      }
    };

    // foxing and old stains on every page
    for (let n = 0; n < 7; n++) {
      ctx.globalAlpha = 0.07;
      blot(rnd(n, 1) * w, rnd(n, 2) * h, m * (0.02 + 0.06 * rnd(n, 3)), n, '#6b4a1e');
    }
    ctx.globalAlpha = 1;

    if (ch === 0 || ch === 1) {
      // a compass diagram, built slowly and exactly, and the one who draws it
      const d = ch === 0 ? u * 0.25 : 0.25 + u * 0.75;
      const cx = w * 0.6, cy = h * 0.46, R = m * 0.26 * (ch === 1 && v === 2 ? 1.8 : 1);
      ring(cx, cy, R, 10, clamp(d * 4), 1.3);
      if (d > 0.25) ring(cx, cy, R * 0.62, 60, clamp((d - 0.25) * 4));
      if (d > 0.4) line([[cx - R * 1.25, cy], [cx - R * 1.25 + R * 2.5 * clamp((d - 0.4) * 5), cy]], 120);
      if (d > 0.5) line([[cx, cy - R * 1.25], [cx, cy - R * 1.25 + R * 2.5 * clamp((d - 0.5) * 5)]], 130);
      for (let n = 0; n < 12; n++) {
        if (d < 0.6 + n * 0.025) continue;
        const a = (n / 12) * TAU;
        line([[cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62], [cx + Math.cos(a) * R, cy + Math.sin(a) * R]], 140 + n * 5, 0.7);
        ring(cx + Math.cos(a) * R * 1.12, cy + Math.sin(a) * R * 1.12, m * 0.012 * (1 + 0.5 * beat), 220 + n * 5, 1, 0.6);
      }
      line([[w * 0.1, h * 0.8], [w * 0.9, h * 0.8]], 500);
      const a = d * 4 * TAU - 1.6;
      let tip = d < 0.25 ? [cx + Math.cos(a) * R, cy + Math.sin(a) * R] : [cx - R * 0.9, cy + R * 0.9];
      if (ch === 0 || v === 0 || v === 3) {
        // the one who draws it, a nod on every beat
        fig(w * 0.24, h * 0.8, m * 0.06, 0.06 + 0.04 * step);
        line([[w * 0.27, h * 0.68], tip], 520, 0.5);
      } else {
        // through their eyes: their own hand on the page, the pen at the newest mark
        const ia = (d - 0.25) * 4 * TAU - 1.6, sp = (Math.floor(clamp((d - 0.6) / 0.3) * 11.99) / 12) * TAU;
        tip = d < 0.4 ? [cx + Math.cos(ia) * R * 0.62, cy + Math.sin(ia) * R * 0.62]
          : d < 0.5 ? [cx - R * 1.25 + R * 2.5 * clamp((d - 0.4) * 5), cy]
          : d < 0.6 ? [cx, cy - R * 1.25 + R * 2.5 * clamp((d - 0.5) * 5)]
          : [cx + Math.cos(sp) * R, cy + Math.sin(sp) * R];
        tip = [tip[0] + Math.sin(bar * Math.PI) * m * 0.01, tip[1]]; // the nib taps with the beat
        const hs = m * 0.17, pen = [tip[0] + m * 0.26, tip[1] - m * 0.1];
        const grip = [lerp(tip[0], pen[0], 0.22), lerp(tip[1], pen[1], 0.22)];
        const wx = grip[0] + m * 0.2, wy = grip[1] + m * 0.2;
        line([tip, pen], 560, 2.8);
        hand(grip[0], grip[1], -2.3, hs, { curl: 0.6, side: 1, sleeve: 4 }, 1500);
        line([grip, pen], 561, 2.8);
        hatch(wx - m * 0.04, wy + m * 0.02, m * 0.12, m * 0.08, 580, 6);
      }
      blot(tip[0], tip[1], m * (0.006 + 0.006 * beat), 3);
    }

    if (ch === 2) {
      // the margins fill with little drawings, a new one on each bar
      const shown = Math.floor(inCh / 4) + 1;
      if (v === 0 || v === 2) {
        // the page, with the doodles appearing one per bar along the margin
        ring(w * 0.6, h * 0.46, m * 0.26, 10, 1, 1.3);
        ring(w * 0.6, h * 0.46, m * 0.16, 60, 1);
        line([[w * 0.07, h * 0.05], [w * 0.07, h * 0.95]], 30, 0.8, RED);
        for (let n = 0; n < Math.min(6, shown); n++) {
          const x = w * (0.18 + (n % 3) * 0.12), y = h * (0.3 + Math.floor(n / 3) * 0.4);
          const s = m * 0.012 * (n === shown - 1 ? 1 + 0.4 * (1 - Math.min(1, (inCh % 4))) : 1);
          if (n % 3 === 0) suv(ctx, x, y, s, INK, { glass: PAGE });
          else if (n % 3 === 1) shooter(ctx, x, y, s * 1.4, INK, { dir: 1, flash: Math.exp(-6 * (bar % 4)) * 0.6 });
          else { dancer(ctx, x - s * 2, y, s * 1.3, INK, bar); dancer(ctx, x + s * 2, y, s * 1.3, RED, bar + 1); }
        }
        if (v === 2) fig(w * 0.88, h * 0.8, m * 0.06, 0.1 + 0.04 * step);
      } else if (v === 1) {
        // close on one doodle: the two of them dancing, drawn small and fast
        line([[w * 0.1, h * 0.82], [w * 0.9, h * 0.82]], 40);
        dancer(ctx, w * 0.42, h * 0.82, m * 0.06, INK, bar);
        dancer(ctx, w * 0.58, h * 0.82, m * 0.06, RED, bar + 1);
        for (let n = 0; n < 8; n++) line([[w * (0.2 + n * 0.08), h * 0.3 + Math.sin(bar * Math.PI + n) * m * 0.03], [w * (0.22 + n * 0.08), h * 0.26 + Math.sin(bar * Math.PI + n) * m * 0.03]], 60 + n, 0.7);
      } else {
        // through their eyes: the hand doodles the car, the pen moving on the beat
        line([[w * 0.1, h * 0.7], [w * 0.9, h * 0.7]], 40, 0.6);
        const drawn = clamp(b / cad);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w * (0.25 + 0.5 * drawn), h);
        ctx.clip();
        suv(ctx, w * 0.5, h * 0.68, m * 0.04, INK, { glass: PAGE, spin: bar });
        ctx.restore();
        const tip = [w * (0.25 + 0.5 * drawn), h * (0.55 + 0.05 * Math.sin(bar * Math.PI))];
        const pen = [tip[0] + m * 0.26, tip[1] - m * 0.1], grip = [lerp(tip[0], pen[0], 0.22), lerp(tip[1], pen[1], 0.22)];
        line([tip, pen], 560, 2.8);
        hand(grip[0], grip[1], -2.3, m * 0.17, { curl: 0.6, side: 1, sleeve: 4 }, 1500);
        line([grip, pen], 561, 2.8);
      }
    }

    if (ch === 3 || ch === 4) {
      // the other one appears across the gap; then the shout tears through the page
      const ground = h * 0.74;
      const amt = ch === 4 ? 1 : 0;
      if (v === 0 || v === 3 || (ch === 3 && v === 2)) {
        gap(w * 0.5, w * 0.22, ground);
        fig(w * 0.24, ground - step * m * 0.006, m * 0.07, amt * 0.25);
        ctx.globalAlpha = ch === 3 ? smooth(0, 0.3, u) : 1;
        fig(w * 0.78, ground, m * 0.07, ch === 4 ? -0.15 * beat : Math.sin(t * 0.6) * 0.03);
        ctx.globalAlpha = 1;
        if (amt) {
          shout(w * 0.27, ground - m * 0.2, 1, amt, 600);
          for (let n = 0; n < 26; n++) blot(rnd(n, k + 5) * w, rnd(n, k + 6) * h * 0.8, m * (0.004 + 0.035 * rnd(n, 7) ** 3), n + k, n % 4 ? INK : RED);
        }
      } else if (v === 1) {
        // close on the other one, small against the far edge
        line([[-w * 0.2, h * 0.8], [w * 0.3, h * 0.8], [w * 0.32, h * 1.1]], 300, 1.4);
        hatch(w * 0.32, h * 0.82, m * 0.1, h * 0.3, 340, 8);
        fig(w * 0.12, h * 0.8, m * 0.16, ch === 4 ? -0.2 * beat : 0);
        if (amt) for (let n = 0; n < 10; n++) line([[w, h * (0.2 + n * 0.06)], [w * (0.6 - 0.3 * beat * rnd(n, k)), h * (0.22 + n * 0.06)]], 700 + n, 1.5, n % 3 ? INK : RED);
      } else {
        // the shout, close: the one shouting, lines bursting from them
        line([[-w * 0.2, h * 0.85], [w * 1.2, h * 0.85]], 300, 1.4);
        fig(w * 0.3, h * 0.85, m * 0.17, 0.25 + 0.1 * beat);
        shout(w * 0.4, h * 0.85 - m * 0.45, 1, 1.6, 600);
      }
    }

    if (ch === 5) {
      // driving the whole edge, looking for a way over
      if (v === 0 || v === 3) {
        // side on, along the lip of the gap, the far side keeping pace
        const ground = h * 0.66;
        line([[-w * 0.2, ground], [w * 1.2, ground]], 300, 1.4);
        hatch(-w * 0.1, ground + m * 0.01, w * 1.2, h * 0.4, 340, 30);
        line([[-w * 0.2, h * 0.36], [w * 1.2, h * 0.36]], 320, 1.0);
        const scroll = (t * w * 0.12) % (w * 0.3);
        for (let n = 0; n < 6; n++) line([[n * w * 0.3 - scroll, ground - m * 0.02], [n * w * 0.3 - scroll + m * 0.02, ground - m * 0.05]], 40 + n, 0.7); // posts flicking past
        suv(ctx, w * 0.45, ground - step * m * 0.004, m * 0.03, INK, { glass: PAGE, lights: 0.6, spin: t * 10, lamp: '#f3e6c0' });
        fig(w * (0.65 + 0.05 * Math.sin(t * 0.3)), h * 0.36, m * 0.035);
      } else if (v === 1) {
        // through the windscreen: the edge running alongside, the other one far off
        line([[w * 0.5, h * 0.4], [w * 1.1, h * 1.1]], 300, 1.2);
        line([[w * 0.5, h * 0.4], [-w * 0.1, h * 1.1]], 310, 1.2);
        for (let n = 0; n < 6; n++) {
          const q = ((bar % 1) + n) / 6;
          line([[w * (0.5 - q * 0.05), h * (0.42 + q * q * 0.6)], [w * (0.5 - q * 0.06), h * (0.44 + q * q * 0.65)]], 80 + n, 1 + q * 3);
        }
        hatch(w * 0.55, h * 0.42, w * 0.5, h * 0.2, 400, 12);
        fig(w * 0.82, h * 0.4, m * 0.02);
        shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 0.1], [w * 0.85, h * 0.12], [w * 0.95, h * 0.8], [w * 1.1, h * 0.8], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1], [-w * 0.1, h * 0.8], [w * 0.05, h * 0.8], [w * 0.15, h * 0.12], [-w * 0.1, h * 0.1]], '#3a2c20', 90, 1.2);
        ctx.strokeStyle = '#6b5440';
        ctx.lineWidth = m * 0.03;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 1.05, m * 0.3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        const turn = Math.sin(t * 0.6) * m * 0.02;
        hand(w * 0.32 + turn, h * 0.82, -1.0, m * 0.13, { curl: 0.8, side: 1, sleeve: 3 }, 1600);
        hand(w * 0.68 + turn, h * 0.82, -2.1, m * 0.13, { curl: 0.8, side: -1, sleeve: 3 }, 1700);
      } else {
        // the map: the gap drawn as a long crack, the car a dot inching along it, a mark per beat
        line([[w * 0.1, h * 0.1], [w * 0.3, h * 0.3], [w * 0.5, h * 0.35], [w * 0.7, h * 0.6], [w * 0.9, h * 0.9]], 300, 2.2);
        const q = clamp(u);
        const along = (x) => [lerp(w * 0.1, w * 0.9, x), lerp(h * 0.1, h * 0.9, x) + Math.sin(x * 6) * h * 0.04];
        const dots = Math.floor(inCh);
        for (let n = 0; n < Math.min(dots, 60); n++) {
          const [x, y] = along((n / 60) * q);
          blot(x - m * 0.03, y + m * 0.03, m * 0.004, 50 + n);
        }
        const [cx, cy] = along(q);
        ring(cx - m * 0.03, cy + m * 0.03, m * (0.015 + 0.01 * beat), 70, 1, 1.2, RED);
        ring(w * 0.75, h * 0.5, m * 0.02, 80, 1, 0.9);
        ctx.fillStyle = INK;
        ctx.font = `italic ${m * 0.03}px Georgia, serif`;
        ctx.fillText('no crossing', w * 0.55, h * 0.2);
      }
    }

    if (ch === 6) {
      // running at it: the page itself rips, and the far side slides away
      const ground = h * 0.74, wide = smooth(0, 0.9, u);
      const gw = w * lerp(0.22, 0.6, wide), gx = w * lerp(0.5, 0.62, wide);
      ctx.fillStyle = '#120c08';
      ctx.beginPath();
      ctx.moveTo(gx - gw * 0.12, -h * 0.1);
      for (let n = 1; n <= 12; n++) ctx.lineTo(gx - gw * (0.12 + 0.3 * (n / 12)) + (rnd(n, 4) - 0.5) * m * 0.05, (n / 12) * h * 1.2 - h * 0.1);
      for (let n = 12; n >= 0; n--) ctx.lineTo(gx + gw * (0.12 + 0.3 * (n / 12)) + (rnd(n, 5) - 0.5) * m * 0.05, (n / 12) * h * 1.2 - h * 0.1);
      ctx.fill();
      gap(gx, gw, ground);
      const runQ = (b / cad);
      const run = lerp(w * 0.12, gx - gw / 2 - m * 0.05, smooth(0, 0.8, runQ));
      if (v === 2) {
        // through their eyes: running, the edge rushing up, a stride on every beat
        const bob = step * m * 0.03;
        ctx.save();
        ctx.translate(0, -bob);
        line([[-w * 0.2, h * 0.9], [w * (0.3 + 0.5 * runQ), h * 0.88]], 900, 2);
        for (const sd of [-1, 1]) {
          const lift = (Math.floor(bar) % 2 === (sd > 0 ? 1 : 0)) ? step : 0;
          shape([[w * 0.5 + sd * m * 0.1 - m * 0.04, h * 1.1], [w * 0.5 + sd * m * 0.08 - m * 0.04, h * (0.92 - lift * 0.1)], [w * 0.5 + sd * m * 0.08 + m * 0.04, h * (0.92 - lift * 0.1)], [w * 0.5 + sd * m * 0.1 + m * 0.04, h * 1.1]], '#8a7254', 950 + sd);
        }
        ctx.restore();
      } else {
        fig(run, ground - step * m * 0.02, m * 0.07, 0.3);
        line([[run + m * 0.06, ground - m * 0.13], [run + m * 0.15, ground - m * 0.17]], 700, 1.2);
        for (let n = 0; n < 5; n++) line([[run - m * (0.1 + n * 0.03), ground - m * (0.04 + n * 0.035)], [run - m * (0.2 + n * 0.03), ground - m * (0.04 + n * 0.035)]], 720 + n * 4, 0.6);
      }
      fig(gx + gw / 2 + m * 0.08, ground, m * lerp(0.07, 0.035, wide), 0);
    }

    if (ch === 7) {
      if (v === 1 || v === 3) {
        // through their eyes: sitting on the edge, legs over it, the far side across the drop
        const near = h * 0.8, far = h * 0.24;
        ctx.fillStyle = '#2a1f17';
        ctx.fillRect(-w, far, w * 3, near - far);
        hatch(0, far, w, near - far, 2000, 40);
        line([[-w * 0.1, far], [w * 0.55, far + m * 0.01], [w * 1.1, far - m * 0.005]], 2100, 1.4);
        ctx.globalAlpha = 0.45;
        fig(w * 0.7, far, m * 0.035);
        ctx.globalAlpha = 0.6;
        rain(far, near, PAGE);
        ctx.globalAlpha = 1;
        ctx.fillStyle = PAGE;
        ctx.fillRect(-w, near, w * 3, h);
        line([[-w * 0.1, near], [w * 0.4, near + m * 0.008], [w * 1.1, near - m * 0.004]], 2200, 1.8);
        for (const sd of [-1, 1]) {
          // the legs swing, one then the other, with the beat
          const kx = w * 0.5 + sd * m * 0.13, sw = Math.sin(bar * Math.PI * 0.5 + sd * 1.3) * m * 0.03;
          shape([[kx - m * 0.1 + sd * m * 0.03, h + 4], [kx - m * 0.07, near], [kx + m * 0.07, near], [kx + m * 0.1 + sd * m * 0.03, h + 4]], '#8a7254', 2300 + sd * 20);
          const ax = kx + sw, ay = h * 0.6;
          shape([[kx - m * 0.065, near], [ax - m * 0.045, ay], [ax + m * 0.045, ay], [kx + m * 0.065, near]], '#a88d68', 2340 + sd * 20);
          shape([[ax - m * 0.042, ay + m * 0.01], [ax - m * 0.05, ay - m * 0.06], [ax - m * 0.032, ay - m * 0.105], [ax + m * 0.032, ay - m * 0.105], [ax + m * 0.05, ay - m * 0.06], [ax + m * 0.042, ay + m * 0.01]], SKIN, 2400 + sd * 20);
          for (let q = 0; q < 5; q++) ring(ax - m * 0.032 + q * m * 0.016, ay - m * 0.1, m * 0.007, 2500 + q + sd * 9, 1, 0.6);
          line([[ax - m * 0.046, ay - m * 0.035], [ax + m * 0.046, ay - m * 0.035]], 2600 + sd, 1.6, RED);
        }
      } else {
        // alone at the edge, sitting; a ring of light, fine rain, the far side barely there
        const ground = h * 0.74;
        gap(w * 0.66, w * 0.5, ground);
        const fx = w * (v === 2 ? 0.45 : 0.3), s = m * (v === 2 ? 0.12 : 0.07);
        for (let n = 0; n < 3; n++) ring(fx, ground - s * 1.3, s * (2.1 + n * 0.55 + 0.15 * beat), 800 + n * 40, 1, 0.6, n ? INK : RED);
        sat(fx, ground, s, -0.06 + 0.03 * step);
        rain(0, ground);
        ctx.globalAlpha = 0.3;
        fig(w * 0.94, ground, m * 0.03);
        ctx.globalAlpha = 1;
      }
    }

    if (ch === 8) {
      // a photograph across the gap; on alternate bars, a flash answers from the far side
      const ground = h * 0.72;
      const mine = Math.floor(bar / 4) % 2 === 0, fl = Math.exp(-5 * (bar % 4));
      if (v === 0 || v === 3) {
        gap(w * 0.55, w * 0.4, ground);
        rain(0, ground, INK, 25);
        shooter(ctx, w * 0.2, ground, m * 0.06, INK, { dir: 1, flash: mine ? fl : 0 });
        shooter(ctx, w * 0.88, ground, m * 0.045, INK, { dir: -1, flash: mine ? 0 : fl });
      } else if (v === 1) {
        // through the viewfinder: the far figure, closer than it looks
        gap(w * 0.3, w * 0.4, h * 0.8);
        shooter(ctx, w * 0.72, h * 0.8, m * 0.12, INK, { dir: -1, flash: mine ? 0 : fl });
        ctx.fillStyle = '#2a1f17';
        ctx.fillRect(-w, -h, w * 3, h * 1.1);
        ctx.fillRect(-w, h * 0.9, w * 3, h);
        ctx.fillRect(-w, -h, w * 1.1, h * 3);
        ctx.fillRect(w * 0.9, -h, w, h * 3);
        line([[w * 0.48, h * 0.5], [w * 0.52, h * 0.5]], 30, 0.8, PAGE);
        line([[w * 0.5, h * 0.47], [w * 0.5, h * 0.53]], 31, 0.8, PAGE);
        if (mine) {
          ctx.fillStyle = `rgba(255,248,230,${0.45 * fl})`;
          ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
        }
      } else {
        // the prints, pinned up: each bar adds one, the two of them getting closer frame by frame
        const pins = Math.min(8, Math.floor(inCh / 4) + 1);
        for (let n = 0; n < pins; n++) {
          const x = w * (0.14 + (n % 4) * 0.24), y = h * (0.3 + Math.floor(n / 4) * 0.4);
          shape([[x - m * 0.12, y - m * 0.1], [x + m * 0.12, y - m * 0.1], [x + m * 0.12, y + m * 0.1], [x - m * 0.12, y + m * 0.1]], '#efe4c8', 3000 + n, 0.8);
          const near2 = (n / 8) * m * 0.08;
          fig(x - m * 0.08 + near2, y + m * 0.08, m * 0.02, 0);
          fig(x + m * 0.08 - near2, y + m * 0.08, m * 0.02, 0);
          blot(x, y - m * 0.11, m * 0.006, 3100 + n, RED);
        }
      }
    }

    if (ch === 9) {
      // the chain, inked a link per beat from both ends until it meets; then it swings with the beat
      const ground = h * 0.7;
      const gx = w * 0.5, gw = w * 0.46;
      const ax = gx - gw / 2 - m * 0.06, bx = gx + gw / 2 + m * 0.06, links = 22;
      const made = Math.min(links, Math.floor(inCh / 2) * 2 + 2); // a link on each beat, the two sides taking turns
      const swing = made >= links ? Math.sin(bar * Math.PI) * m * 0.02 : 0;
      const drawChain = (x0, x1, y0, sag, s = 1) => {
        for (let n = 0; n < links; n++) {
          const fromA = n < made / 2, fromB = links - 1 - n < made / 2;
          if (!fromA && !fromB) continue;
          const q = n / (links - 1), x = lerp(x0, x1, q), y = y0 + Math.sin(q * Math.PI) * (sag + swing);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.cos(q * Math.PI) * 0.5 + (n % 2 ? 0.5 : -0.5));
          ctx.scale(1, 0.55);
          const newest = n === Math.floor(made / 2) - 1 || links - 1 - n === Math.floor(made / 2) - 1;
          ring(0, 0, ((x1 - x0) / links) * 0.75 * s, 1200 + n * 31, 1, 1.3, newest ? RED : INK);
          ctx.restore();
        }
      };
      if (v === 0 || v === 3) {
        gap(gx, gw, ground);
        drawChain(ax, bx, ground - m * 0.11, m * 0.1);
        fig(ax - m * 0.02, ground, m * 0.07, -0.1 * beat);
        fig(bx + m * 0.02, ground, m * 0.07, 0.1 * beat);
        for (let n = 0; n < 12; n++) blot(rnd(n, k + 5) * w, rnd(n, k + 6) * h * 0.6, m * (0.004 + 0.02 * rnd(n, 7) ** 3) * beat, n + k, n % 3 ? INK : RED);
      } else if (v === 1) {
        // through their eyes: a hand closing on the first link, pulling on each beat
        line([[-w * 0.2, h * 0.86], [w * 0.2, h * 0.86], [w * 0.22, h * 1.1]], 300, 1.4);
        drawChain(w * 0.3, w * 1.4, h * 0.5 - beat * m * 0.03, m * 0.05, 1.6);
        hand(w * 0.32, h * 0.52 - beat * m * 0.03, -0.3, m * 0.22, { curl: 0.85, side: 1, sleeve: 3 }, 1800);
      } else {
        // close on the links meeting in the middle, the newest red, ink spattering
        drawChain(w * 0.04, w * 0.96, h * 0.4, m * 0.15, 1.5);
        for (let n = 0; n < 16; n++) blot(w * (0.3 + 0.4 * rnd(n, k)), h * (0.3 + 0.4 * rnd(n, k + 1)), m * 0.01 * beat, n, n % 2 ? RED : INK);
      }
    }

    if (ch === 10) {
      // held at both ends: the chain across, both standing, red rings; the page draws back
      const ground = h * 0.7, back = 1 - 0.25 * u;
      const gx = w * 0.5, gw = w * 0.46 * back;
      if (v === 1) {
        // the two of them dancing at either end, the chain between them swinging
        gap(gx, gw, ground);
        const ax = gx - gw / 2 - m * 0.06, bx = gx + gw / 2 + m * 0.06;
        for (let n = 0; n < 22; n++) {
          const q = n / 21;
          ctx.save();
          ctx.translate(lerp(ax, bx, q), ground - m * 0.11 + Math.sin(q * Math.PI) * m * (0.1 + 0.02 * Math.sin(bar * Math.PI)));
          ctx.rotate(Math.cos(q * Math.PI) * 0.5 + (n % 2 ? 0.5 : -0.5));
          ctx.scale(1, 0.55);
          ring(0, 0, ((bx - ax) / 22) * 0.75, 1200 + n * 31, 1, 1.3);
          ctx.restore();
        }
        dancer(ctx, ax - m * 0.02, ground, m * 0.06, INK, bar);
        dancer(ctx, bx + m * 0.02, ground, m * 0.06, INK, bar + 1);
      } else {
        // the whole notebook page: the diagram, the margin doodles, the chain through the middle
        ring(w * 0.5, h * 0.42, m * 0.3 * back, 10, 1, 1.1);
        ring(w * 0.5, h * 0.42, m * 0.19 * back, 60, 1, 0.8);
        gap(gx, gw, ground);
        const ax = gx - gw / 2 - m * 0.06, bx = gx + gw / 2 + m * 0.06;
        for (let n = 0; n < 22; n++) {
          const q = n / 21;
          ctx.save();
          ctx.translate(lerp(ax, bx, q), ground - m * 0.11 + Math.sin(q * Math.PI) * m * 0.1);
          ctx.rotate(Math.cos(q * Math.PI) * 0.5 + (n % 2 ? 0.5 : -0.5));
          ctx.scale(1, 0.55);
          ring(0, 0, ((bx - ax) / 22) * 0.75, 1200 + n * 31, 1, 1.3);
          ctx.restore();
        }
        fig(ax - m * 0.02, ground, m * 0.07 * back);
        fig(bx + m * 0.02, ground, m * 0.07 * back);
        for (const x of [ax - m * 0.02, bx + m * 0.02]) ring(x, ground - m * 0.09, m * (0.15 + 0.02 * beat), 1900 + x, 1, 0.5, RED);
        line([[w * 0.07, h * 0.05], [w * 0.07, h * 0.95]], 30, 0.8, RED);
        suv(ctx, w * 0.17, h * 0.3, m * 0.012, INK, { glass: PAGE });
        dancer(ctx, w * 0.16, h * 0.62, m * 0.016, INK, bar);
      }
    }

    // a phrase change turns the page: a sheet sweeps across with its shadow under it
    const sincePh = bar % 16;
    if (ch > 0 && sincePh < 1) {
      const xe = lerp(1.3, -0.4, sincePh) * w;
      ctx.fillStyle = 'rgba(40,28,18,0.25)';
      ctx.fillRect(xe - m * 0.06, -h, m * 0.06, h * 3);
      ctx.fillStyle = PAGE;
      ctx.beginPath();
      ctx.moveTo(xe, -h);
      ctx.quadraticCurveTo(xe + m * 0.1, h * 0.5, xe, h * 2);
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(w * 2, -h);
      ctx.fill();
      line([[xe, -h * 0.1], [xe + m * 0.05, h * 0.5], [xe, h * 1.1]], 4000 + f.ph, 1.2);
    }

    ctx.restore();
    // plate number in the corner, as in a notebook
    ctx.fillStyle = INK;
    ctx.font = `italic ${m * 0.024}px Georgia, serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`pl. ${PLATE[ch]}`, w * 0.96, h * 0.16);
  },
};
