// Sunshine — Atmosphere. A day off with nothing planned and the sun out:
// gratitude for small, ordinary good things.
// STYLE: a child's crayon drawing on paper, every line redrawn a little differently each
// frame, fills scribbled in. Everything nods on the beat like a head to a record; cuts are a
// crayon scribble swept across the page, or the sun opening the next picture.
// STORY (over the whole song): waking in the SUV with the sun at the window, coffee on the
// tailgate, a drive with the windows down, a picnic in long grass, a cloud and a quick shower
// that sends everything back into the car, the sun breaking out with a rainbow to photograph,
// shoes off and dancing, the whole park in on it, sitting by the SUV at sunset, and sleeping
// under the tree with the moon up.
import { rnd, TAU, smooth, lerp, clamp, cut, every } from '../kit.js';

//              0 title 1 wake 2 coffee 3 drive 4 picnic 5 shower 6 rainbow 7 dance 8 all 9 sunset 10 moon
const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.52, 0.62, 0.72, 0.86, 0.94];
const TEXT = [
  'Nothing on the calendar. Just this light.',
  'Coffee on the tailgate. No alarm, no hurry.',
  'Windows down. Nowhere in particular.',
  'Small things, every one of them good.',
  'A cloud rolls over. Everybody back in the car.',
  'Then it breaks, brighter than before. Get the camera.',
  'Shoes off. Let the grass keep time.',
  'Everything in the park is in on it now.',
  'The day folds up warm.',
  'Do it again tomorrow.',
];
const CAD = [8, 8, 8, 8, 8, 4, 8, 8, 4, 8, 8];
const PAPER = '#fbf6ea';
const C = { sun: '#f6b81a', sky: '#7ec4ea', grass: '#4c9c3c', dark: '#2d452b', tree: '#7a5230', car: '#d2453a', skin: '#e8b48a', ink: '#2a2420', blanket: '#e05a8a', night: '#2a3466', rain: '#3a6ac8', cloud: '#9aa4b4' };
const BOW = ['#e0453a', '#f08a2a', '#f6c81a', '#4caa3c', '#3a7ad8', '#8a4ac8'];

export default {
  kind: '2d',
  look: { fg: '#2a2420', accent: '#f6b81a', scrim: '#fbf6ea' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(1.15)', type: 'hand', kick: 0.6 },
  acts: TEXT.map((text, n) => ({ at: MARKS[n + 1] + 0.004, until: (MARKS[n + 2] ?? 1) - 0.008, text })),
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), k = Math.floor(t * 8), energy = f.energy ?? 0.6, len = f.len ?? 217, bpm = f.bpm ?? 91;
    const { i: ch, u } = cut(p, MARKS);
    const inten = p < 0.72 ? lerp(0.35, 0.85, p / 0.72) : p < 0.86 ? 1 : lerp(0.6, 0.3, (p - 0.86) / 0.14);
    const punch = inten * (0.55 + 0.6 * energy);
    const cad = CAD[ch], E = every(f, cad), k0 = Math.floor((MARKS[ch] * len * bpm) / 60 / cad);
    const fr = Math.max(0, E.i - k0), fu = E.u;
    const nod = Math.abs(Math.sin(bar * Math.PI)); // 0 on the beat: the head-nod everything shares
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.006 * a;

    // crayon line: drawn twice, never quite on top of itself
    const line = (pts, color, width = 0.006, seed = 0, close = false) => {
      ctx.strokeStyle = color;
      ctx.lineCap = ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = m * width * (pass ? 0.6 : 1);
        ctx.globalAlpha = pass ? 0.55 : 0.9;
        ctx.beginPath();
        pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + j(seed + n * 3 + pass), y + j(seed + n * 3 + 1 + pass)));
        if (close) ctx.closePath();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    // scribbled fill: zigzags clipped to the shape, with paper showing through
    const fill = (pts, color, seed = 0, dense = 1) => {
      ctx.save();
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.clip();
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const step = (m * 0.012) / dense, tilt = 0.6 + rnd(seed, 1) * 0.5;
      ctx.strokeStyle = color;
      ctx.lineWidth = m * 0.009;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      for (let y = y0 - (x1 - x0) * tilt, n = 0; y < y1 + step; y += step, n++) {
        ctx.moveTo(x0 - 4, y + j(seed + n));
        ctx.lineTo(x1 + 4, y + (x1 - x0) * tilt + j(seed + n + 50));
      }
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    };
    const page = (color, dense = 0.4) => fill([[-w, -h], [w * 2, -h], [w * 2, h * 2], [-w, h * 2]], color, 1, dense);
    const blob = (cx, cy, rx, ry, color, seed, outline = true) => {
      const pts = [];
      for (let a = 0; a < 14; a++) {
        const r = 1 + (rnd(seed + a, 7) - 0.5) * 0.15;
        pts.push([cx + Math.cos((a / 14) * TAU) * rx * r, cy + Math.sin((a / 14) * TAU) * ry * r]);
      }
      fill(pts, color, seed);
      if (outline) line(pts, color, 0.005, seed, true);
    };
    // the sun has a face, and it nods along
    const sun = (x, y, r, face = true, dance = 0) => {
      y += nod * r * 0.12 * (0.5 + dance);
      blob(x, y, r, r, C.sun, 11);
      for (let n = 0; n < 12; n++) {
        const a = (n / 12) * TAU + t * 0.2 + dance * bar * 0.2, r0 = r * 1.25, r1 = r * (1.7 + 0.35 * beat * punch);
        line([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], C.sun, 0.007, 20 + n);
      }
      if (face) {
        const shut = dance && nod < 0.3;
        for (const s of [-1, 1]) line(shut ? [[x + s * r * 0.45, y - r * 0.1], [x + s * r * 0.25, y - r * 0.1]] : [[x + s * r * 0.35, y - r * 0.15], [x + s * r * 0.35, y - r * 0.05]], C.ink, 0.006, 40 + s);
        line([[x - r * 0.4, y + r * 0.2], [x, y + r * 0.42 + dance * r * 0.1], [x + r * 0.4, y + r * 0.2]], C.ink, 0.005, 44);
      }
    };
    const hill = (y, color, seed) => {
      const pts = [[-w, h * 2]];
      for (let n = -3; n <= 13; n++) pts.push([(n / 10) * w, y - Math.sin(n * 0.7 + seed) * h * 0.04]);
      pts.push([w * 2, h * 2]);
      fill(pts, color, seed, 0.8);
    };
    const ronin = (x, y, s, { sit = 0, lie = 0, hop = 0, arms = 0, cam = 0, cup = 0, spin = 0 } = {}) => {
      ctx.save();
      ctx.translate(x, y - hop * s * 0.5);
      if (lie) ctx.rotate(-Math.PI / 2);
      if (spin) ctx.scale(Math.cos(spin) || 0.01, 1);
      const bh = s * (sit ? 1.6 : 2.6), hd = lie ? 0 : (1 - nod) * s * 0.12; // the hat nods on the beat
      fill([[-s * 0.65, 0], [s * 0.65, 0], [s * 0.25, -bh], [-s * 0.25, -bh]], C.ink, 60);
      line([[-s * 0.65, 0], [s * 0.65, 0], [s * 0.25, -bh], [-s * 0.25, -bh]], C.ink, 0.004, 61, true);
      fill([[-s * 1.0, -bh + s * 0.05 + hd], [0, -bh - s * 0.7 + hd], [s * 1.0, -bh + s * 0.05 + hd]], C.sun, 62, 1.2);
      line([[-s * 1.0, -bh + s * 0.05 + hd], [0, -bh - s * 0.7 + hd], [s * 1.0, -bh + s * 0.05 + hd]], C.tree, 0.004, 63, true);
      line([[-s * 0.7, -bh * 0.55], [s * 1.3, -bh * 0.35]], '#8a8a8a', 0.005, 64);
      if (arms) {
        for (const d of [-1, 1]) {
          const lift = 0.5 + 0.5 * Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI));
          line([[d * s * 0.3, -bh * 0.75], [d * s * 1.1, -bh * (0.75 + 0.5 * lift)]], C.ink, 0.006, 65 + d);
        }
      }
      if (cam) { // camera up to the eye
        line([[s * 0.2, -bh * 0.75], [s * 0.8, -bh * 0.85]], C.ink, 0.006, 67);
        fill([[s * 0.7, -bh * 0.95], [s * 1.3, -bh * 0.95], [s * 1.3, -bh * 0.75], [s * 0.7, -bh * 0.75]], C.ink, 68);
      }
      if (cup) { // a mug, lifted on the off-beat
        const up = nod * s * 0.25;
        line([[s * 0.2, -bh * 0.7], [s * 0.85, -bh * 0.8 - up]], C.ink, 0.006, 69);
        fill([[s * 0.75, -bh * 0.8 - up], [s * 1.15, -bh * 0.8 - up], [s * 1.1, -bh * 0.55 - up], [s * 0.8, -bh * 0.55 - up]], '#ffffff', 70);
        line([[s * 0.95, -bh * 0.9 - up], [s * 1.0 + Math.sin(t * 3) * s * 0.1, -bh * 1.1 - up]], C.cloud, 0.003, 71);
      }
      ctx.restore();
    };
    const car = (x, y, s, { open = 0, bob = 0, spin = 0 } = {}) => {
      y -= bob * nod * s * 0.25;
      const body = [[x - s * 4.5, y - s * 0.9], [x - s * 4.5, y - s * 3.6], [x + s * 1.2, y - s * 3.6], [x + s * 2.3, y - s * 2.3], [x + s * 4.5, y - s * 2.1], [x + s * 4.5, y - s * 0.9]];
      fill(body, C.car, 70);
      line(body, '#8a2a22', 0.005, 71, true);
      fill([[x - s * 3.8, y - s * 3.3], [x + s * 1.0, y - s * 3.3], [x + s * 1.8, y - s * 2.4], [x - s * 3.8, y - s * 2.4]], C.sky, 72);
      line([[x - s * 3.8, y - s * 4.0], [x + s * 0.8, y - s * 4.0]], C.ink, 0.006, 73);
      for (const wx of [-2.8, 2.8]) {
        blob(x + s * wx, y - s * 0.9 + bob * nod * s * 0.25, s * 0.9, s * 0.9, C.ink, 74 + wx);
        if (spin) line([[x + s * wx, y - s * 0.9], [x + s * wx + Math.cos(spin) * s * 0.6, y - s * 0.9 + Math.sin(spin) * s * 0.6]], C.cloud, 0.004, 75);
      }
      if (open) line([[x - s * 4.4, y - s * 3.5], [x - s * 6.2, y - s * 4.3]], '#8a2a22', 0.007, 76);
    };
    const tree = (x, y, s, sway = 0) => {
      const b = sway * Math.sin(bar * Math.PI) * s * 0.3;
      line([[x, y], [x + b * 0.3, y - s * 1.3]], C.tree, 0.03, 4);
      blob(x + b, y - s * 1.6, s * 1.1, s * 0.7 * (1 + sway * 0.06 * (1 - nod)), C.dark, 5);
    };
    const grass = (y0, n, seed, tall = 1) => {
      for (let q = 0; q < n; q++) {
        const x = rnd(q, seed) * w, y = y0 + rnd(q, seed + 1) * (h - y0), s = (Math.sin(t * 2 + q) * 0.5 + (1 - nod) * 0.8) * m * 0.01;
        line([[x, y], [x + s, y - m * 0.05 * tall]], C.dark, 0.004, 100 + q);
      }
    };
    const rain = (amt) => {
      for (let q = 0; q < 60 * amt; q++) {
        const x = rnd(q, 300) * w * 1.2, y = ((rnd(q, 301) + bar * 0.5) % 1) * h * 1.1;
        line([[x, y], [x - m * 0.015, y + m * 0.05]], C.rain, 0.004, 400 + q);
      }
    };
    const cloud = (x, y, s) => {
      for (const [dx, dy, r] of [[-1, 0.1, 0.7], [0, -0.2, 0.9], [1, 0.1, 0.7], [0.4, 0.3, 0.6]]) blob(x + dx * s, y + dy * s, s * r * 1.2, s * r * (0.9 + 0.08 * beat), C.cloud, 90 + dx * 5);
    };
    const rainbow = (cx, cy, r, grow = 1) => {
      BOW.forEach((col, n) => {
        const rr = r * (1 - n * 0.07), pts = [];
        for (let a = 0; a <= 16 * grow; a++) pts.push([cx - Math.cos((a / 16) * Math.PI) * rr, cy - Math.sin((a / 16) * Math.PI) * rr]);
        if (pts.length > 1) line(pts, col, 0.016, 200 + n);
      });
    };
    const bareFeet = (y) => { // first person, looking down: bare feet stepping on the beat
      const sw = Math.sin(bar * Math.PI) * w * 0.04;
      fill([[-w, -h], [w * 2, -h], [w * 0.8 + sw, h * 0.18], [w * 0.2 + sw, h * 0.2]], C.ink, 150);
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const fx = w * 0.5 + s * w * 0.11 + sw * 0.5, fy = y - lift * h * 0.08, sc = 1 + lift * 0.15;
        line([[fx, h * 0.2], [fx, fy - m * 0.08]], C.skin, 0.05, 160 + s);
        blob(fx, fy, m * 0.06 * sc, m * 0.1 * sc, C.skin, 170 + s);
        for (let toe = 0; toe < 5; toe++) blob(fx - m * 0.04 * sc + toe * m * 0.02 * sc, fy - m * 0.1 * sc, m * 0.011, m * 0.011, C.skin, 180 + s * 10 + toe, false);
      }
    };
    const wheelPOV = () => {
      fill([[-w, -h], [w * 2, -h], [w * 2, h * 0.55], [-w, h * 0.55]], C.sky, 1, 0.6);
      sun(w * 0.8, h * 0.18, m * 0.06);
      hill(h * 0.55, C.grass, 2);
      fill([[w * 0.46, h * 0.55], [w * 0.54, h * 0.55], [w * 0.95, h], [w * 0.05, h]], '#8a8a8a', 3);
      for (let n = 0; n < 6; n++) { // trees go by, one per beat
        const z = ((n + bar) / 6) % 1, s = 0.2 + z * z * 2.4;
        for (const side of [-1, 1]) {
          const x = w * 0.5 + side * (w * 0.08 + z * z * w * 0.6), y = h * 0.55 + z * z * h * 0.4;
          line([[x, y], [x, y - m * 0.08 * s]], C.tree, 0.008, 10 + n + side);
          blob(x, y - m * 0.11 * s, m * 0.05 * s, m * 0.05 * s, C.dark, 20 + n + side);
        }
      }
      fill([[-w, h * 0.78], [w * 2, h * 0.74], [w * 2, h * 2], [-w, h * 2]], C.car, 30);
      const wx = w * 0.42, wy = h * 0.98, r = m * 0.24;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(Math.sin(t * 0.8) * 0.12);
      const rim = [];
      for (let a = 0; a <= 16; a++) rim.push([Math.cos(Math.PI + (a / 16) * Math.PI) * r, Math.sin(Math.PI + (a / 16) * Math.PI) * r]);
      line(rim, C.ink, 0.022, 31);
      for (const s of [-1, 1]) blob(s * r * 0.72, -r * 0.7 - (s > 0 ? (1 - nod) * m * 0.015 : 0), m * 0.04, m * 0.035, C.skin, 32 + s); // drumming on the wheel
      ctx.restore();
      line([[w * 0.03, -h], [w * 0.03, h * 0.75]], C.car, 0.02, 33);
    };
    const armOut = () => { // the arm out of the open window, riding the air
      wheelPOV();
      const y = h * 0.5 + Math.sin(t * 1.5) * m * 0.04 - (1 - nod) * m * 0.02;
      line([[w * 1.05, h * 0.7], [w * 0.9, y]], C.skin, 0.05, 34);
      blob(w * 0.86, y - m * 0.01, m * 0.05, m * 0.025, C.skin, 35);
    };
    const viewfinder = (flash) => {
      ctx.strokeStyle = C.ink;
      const r = m * 0.05;
      for (const [x, y, sx, sy] of [[w * 0.1, h * 0.12, 1, 1], [w * 0.9, h * 0.12, -1, 1], [w * 0.9, h * 0.82, -1, -1], [w * 0.1, h * 0.82, 1, -1]]) line([[x, y + sy * r], [x, y], [x + sx * r, y]], C.ink, 0.008, 500 + x);
      fill([[-w, -h], [w * 2, -h], [w * 2, h * 0.04], [-w, h * 0.04]], C.ink, 510);
      fill([[-w, h * 0.92], [w * 2, h * 0.92], [w * 2, h * 2], [-w, h * 2]], C.ink, 511);
      if (flash > 0.05) { ctx.fillStyle = `rgba(255,250,230,${0.45 * flash})`; ctx.fillRect(-w, -h, w * 3, h * 3); }
    };
    const picnic = (x, y, s) => {
      fill([[x - s * 2.6, y + s * 1.2], [x + s * 2.6, y + s * 1.2], [x + s * 2.0, y - s * 0.2], [x - s * 1.8, y - s * 0.2]], C.blanket, 6);
      blob(x + s * 0.3, y + s * 0.3, s * 0.45, s * 0.3, '#f2d24a', 7);
      blob(x + s * 1.2, y + s * 0.4 - (1 - nod) * s * 0.1, s * 0.35, s * 0.35, C.car, 8);
    };

    // ---------- the camera ----------
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const zoom = 1.06 + 0.06 * fu + 0.015 * down * punch, pan = (fu - 0.5) * w * 0.05 * (fr % 2 ? 1 : -1);
    ctx.translate(w / 2 + pan + Math.sin(t * 0.3) * w * 0.01, h / 2 + (1 - nod) * m * 0.005 * punch);
    ctx.scale(zoom, zoom);
    ctx.rotate(Math.sin(t * 0.25 + fr) * 0.01);
    ctx.translate(-w / 2, -h / 2);

    const sky = (col = '#cde8f4') => page(col, 0.3);
    const shots = {
      0: [() => { sun(w * 0.62, lerp(h * 0.75, h * 0.32, smooth(0, 1, u)), m * 0.08); hill(h * 0.72, C.grass, 1); line([[w * 0.06, h * 0.12], [w * 0.1, h * 0.1], [w * 0.14, h * 0.12]], C.ink, 0.004, 3); }],
      1: [ // waking in the back of the SUV
        () => { page('#f0e4c8'); const win = [[w * 0.45, h * 0.12], [w * 0.92, h * 0.12], [w * 0.92, h * 0.55], [w * 0.45, h * 0.55]]; fill(win, C.sky, 2); line(win, C.ink, 0.008, 3, true);
          ctx.save(); ctx.beginPath(); win.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y)); ctx.clip(); sun(w * 0.8, lerp(h * 0.6, h * 0.3, u), m * 0.07); ctx.restore();
          blob(w * 0.32, h * 0.8, w * 0.28, h * 0.08, '#4a7ac8', 4); ronin(w * 0.3, h * 0.78, m * 0.07, { sit: 1, hop: smooth(0.2, 0.6, fu) * 0.6 }); line([[0, h * 0.9], [w, h * 0.88]], C.ink, 0.006, 5); },
        () => { sky(); sun(w * 0.5, h * 0.45, m * 0.18, true); }, // the sun, close, saying good morning
        () => { sky(); hill(h * 0.7, C.grass, 5); tree(w * 0.8, h * 0.72, m * 0.18); car(w * 0.4, h * 0.8, m * 0.035, { open: smooth(0, 0.5, fu) }); sun(w * 0.15, h * 0.2, m * 0.06); },
      ],
      2: [ // coffee on the tailgate
        () => { sky(); sun(w * 0.8, h * 0.18, m * 0.06); hill(h * 0.7, C.grass, 6); car(w * 0.35, h * 0.8, m * 0.04, { open: 1 }); ronin(w * 0.18, h * 0.72, m * 0.045, { sit: 1, cup: 1 }); },
        () => { sky('#f6e2b0'); blob(w * 0.5, h * 0.62, m * 0.18, m * 0.2, '#ffffff', 300); line([[w * 0.68, h * 0.55], [w * 0.78, h * 0.6], [w * 0.68, h * 0.72]], C.ink, 0.012, 301); blob(w * 0.5, h * 0.46, m * 0.15, m * 0.04, '#6a3a1a', 302);
          for (let q = 0; q < 3; q++) { const z = ((t * 0.5 + q / 3) % 1); line([[w * (0.45 + q * 0.05), h * 0.4 - z * h * 0.3], [w * (0.47 + q * 0.05) + Math.sin(t * 2 + q) * m * 0.02, h * 0.33 - z * h * 0.3]], C.cloud, 0.006, 303 + q); } }, // the mug, steam
        () => { sky(); hill(h * 0.8, C.grass, 7); ronin(w * 0.5, h * 1.15, m * 0.24, { cup: 1 }); },
      ],
      3: [ // the drive, windows down
        () => wheelPOV(),
        () => { sky(); hill(h * 0.65, C.grass, 8); for (let q = 0; q < 4; q++) tree(((q / 4 - bar * 0.05) % 1 + 1) % 1 * w * 1.3 - w * 0.1, h * 0.68, m * 0.12); fill([[-w, h * 0.78], [w * 2, h * 0.78], [w * 2, h * 2], [-w, h * 2]], '#8a8a8a', 9); car(w * 0.5, h * 0.85, m * 0.05, { bob: 1, spin: bar * 3 }); },
        () => armOut(),
        () => { sky(); sun(w * 0.2, h * 0.25, m * 0.07); hill(h * 0.6, C.grass, 10); car(w * 0.5, h * 0.75, m * 0.09, { bob: 1, spin: bar * 3 }); ronin(w * 0.47, h * 0.5, m * 0.06); },
      ],
      4: [ // the picnic
        () => { sky(); sun(w * 0.15, h * 0.18, m * 0.06); hill(h * 0.6, C.grass, 3); tree(w * 0.72, h * 0.62, m * 0.2, 0.3); picnic(w * 0.46, h * 0.74, m * 0.06); ronin(w * 0.38, h * 0.76, m * 0.06, { sit: 1 }); car(w * 0.12, h * 0.66, m * 0.018); grass(h * 0.62, 40, 5); },
        () => { page(C.blanket, 0.7); blob(w * 0.35, h * 0.5, m * 0.14, m * 0.1, '#f2d24a', 7); blob(w * 0.62, h * 0.55 - (1 - nod) * m * 0.03, m * 0.11, m * 0.11, C.car, 8); blob(w * 0.75, h * 0.3, m * 0.06, m * 0.06, '#ffffff', 9); for (let q = 0; q < 4; q++) blob(lerp(w * 0.1, w * 0.4, ((t * 0.08 + q * 0.25) % 1)), h * (0.75 + 0.04 * Math.sin(bar * Math.PI + q)), m * 0.008, m * 0.006, C.ink, 600 + q); }, // detail: the food, an ant parade
        () => { sky(); hill(h * 0.85, C.grass, 11); ronin(w * 0.5, h * 1.05, m * 0.26, { sit: 1 }); sun(w * 0.85, h * 0.2, m * 0.06); },
      ],
      5: [ // the shower: cut on every bar
        () => { page('#b8c4d0'); cloud(w * 0.5, h * 0.2, m * 0.14); hill(h * 0.6, C.grass, 3); tree(w * 0.72, h * 0.62, m * 0.2, 0.6); picnic(w * 0.46, h * 0.74, m * 0.06); ronin(lerp(w * 0.38, w * 0.15, fu), h * 0.76, m * 0.06, { hop: nod }); rain(smooth(0, 0.5, u)); },
        () => { page('#b8c4d0'); cloud(w * 0.3, h * 0.3, m * 0.2); cloud(w * 0.75, h * 0.25, m * 0.16); rain(1); },
        () => { page('#f0e4c8'); const win = [[w * 0.1, h * 0.1], [w * 0.9, h * 0.1], [w * 0.9, h * 0.65], [w * 0.1, h * 0.65]]; fill(win, '#9ab4c8', 2); line(win, C.ink, 0.01, 3, true);
          ctx.save(); ctx.beginPath(); win.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y)); ctx.clip(); rain(1); ctx.restore(); ronin(w * 0.5, h * 0.95, m * 0.08, { sit: 1 }); }, // inside the car, waiting it out
        () => { page('#b8c4d0'); hill(h * 0.65, C.grass, 12); car(w * 0.5, h * 0.82, m * 0.06); rain(1); },
      ],
      6: [ // the sun breaks: a rainbow, and the camera comes out
        () => { sky(); sun(w * 0.85, h * 0.2, m * 0.07, true, 0.5); rainbow(w * 0.5, h * 0.75, m * 0.5, smooth(0, 0.7, u)); hill(h * 0.7, C.grass, 13); ronin(w * 0.3, h * 0.8, m * 0.05, { cam: 1 }); car(w * 0.1, h * 0.75, m * 0.02); },
        () => { sky(); rainbow(w * 0.5, h * 0.9, m * 0.6, 1); hill(h * 0.8, C.grass, 14); viewfinder(down); }, // through the viewfinder, a shot on every bar
        () => { sky(); hill(h * 0.82, C.grass, 15); ronin(w * 0.42, h * 1.15, m * 0.24, { cam: 1 }); rainbow(w * 0.85, h * 0.6, m * 0.25, 1); },
      ],
      7: [ // shoes off: dancing in the grass
        () => { page(C.grass, 0.9); grass(0, 70, 5); for (let n = 0; n < 6; n++) blob(rnd(n, 9) * w, rnd(n, 10) * h, m * 0.012, m * 0.012, ['#f2d24a', '#ffffff', C.blanket][n % 3], 140 + n); bareFeet(h * 0.62); },
        () => { sky(); sun(w * 0.8, h * 0.2, m * 0.07, true, 0.6); hill(h * 0.72, C.grass, 16); ronin(w * 0.45, h * 0.84, m * 0.06, { arms: 1, hop: 1 - nod, spin: Math.cos(smooth(0, 1.5, bar % 8) * TAU) < 0 ? Math.PI * 0.6 : 0 }); grass(h * 0.74, 30, 6); },
        () => { sky(); hill(h * 0.85, C.grass, 17); ronin(w * 0.5, h * 1.15, m * 0.24, { arms: 1, hop: (1 - nod) * 0.5 }); },
      ],
      8: [ // the whole park dances: sun, trees, the car, the ronin; cut on every bar
        () => { sky(); sun(w * 0.5, h * 0.22, m * 0.09, true, 1); hill(h * 0.68, C.grass, 18); tree(w * 0.15, h * 0.7, m * 0.18, 1); tree(w * 0.85, h * 0.7, m * 0.16, 1); car(w * 0.72, h * 0.86, m * 0.03, { bob: 1 }); ronin(w * 0.4, h * 0.86, m * 0.06, { arms: 1, hop: 1 - nod }); grass(h * 0.7, 30, 7); },
        () => { sky('#fde8a0'); sun(w * 0.5, h * 0.5, m * 0.22, true, 1); },
        () => { page(C.grass, 0.9); grass(0, 70, 8); bareFeet(h * 0.62); },
        () => { sky(); rainbow(w * 0.5, h * 0.95, m * 0.55, 1); hill(h * 0.85, C.grass, 19); ronin(w * 0.5, h * 1.15, m * 0.24, { arms: 1, hop: 1 - nod }); },
      ],
      9: [ // sunset by the SUV
        () => { page('#f6b07a', 0.5); sun(w * 0.75, lerp(h * 0.45, h * 0.65, u), m * 0.09, true); hill(h * 0.7, '#5a7a3a', 20); car(w * 0.32, h * 0.82, m * 0.04, { open: 1 }); ronin(w * 0.52, h * 0.8, m * 0.045, { sit: 1 }); },
        () => { page('#f6b07a', 0.5); sun(w * 0.5, h * 0.62, m * 0.16, true); hill(h * 0.68, '#5a7a3a', 21); },
        () => { page('#f6b07a', 0.5); hill(h * 0.8, '#5a7a3a', 22); ronin(w * 0.4, h * 1.05, m * 0.26, { sit: 1, cup: 1 }); },
      ],
      10: [ // asleep under the tree, a crayon moon
        () => { page(C.night, 0.7); const mx = w * 0.78, my = lerp(h * 0.5, h * 0.2, u); blob(mx, my, m * 0.06, m * 0.06, '#f4eec0', 2);
          for (let n = 0; n < 14; n++) { const tw = rnd(n, Math.floor(bar)) < 0.3 ? 2 : 1; line([[rnd(n, 3) * w, rnd(n, 4) * h * 0.5], [rnd(n, 3) * w + m * 0.01 * tw, rnd(n, 4) * h * 0.5]], '#f4eec0', 0.006 * tw, 3 + n); }
          hill(h * 0.68, C.dark, 4); tree(w * 0.5, h * 0.7, m * 0.2, 0.15); car(w * 0.24, h * 0.76, m * 0.022, { open: 1 }); ronin(w * 0.6, h * 0.76, m * 0.05, { lie: 1 });
          const z = (bar / 4) % 1; ctx.fillStyle = '#f4eec0'; ctx.font = `${m * (0.03 + z * 0.02)}px "Comic Sans MS", "Chalkboard SE", cursive`; ctx.globalAlpha = 1 - z; ctx.fillText('z', w * 0.64 + z * m * 0.05, h * 0.66 - z * m * 0.12); ctx.globalAlpha = 1; },
        () => { page(C.night, 0.7); blob(w * 0.5, h * 0.45, m * 0.16, m * 0.16, '#f4eec0', 2); for (let n = 0; n < 3; n++) blob(w * (0.45 + n * 0.06), h * (0.42 + n * 0.03), m * 0.015, m * 0.015, '#d8d0a0', 30 + n, false); },
      ],
    };
    const list = shots[ch];
    list[fr % list.length]();
    ctx.restore();

    // ---------- the edit: a crayon scribble sweeps the page, or the sun opens the next one ----------
    const hit = ch === 0 && fr === 0 ? 0 : E.hit;
    if (hit > 0.03) {
      const kind = (E.i + ch) % 3, edge = w * (1.15 - 1.3 * (1 - hit));
      if (kind < 2) { // scribble wipe, left or right
        const dir = kind ? 1 : -1, x = dir > 0 ? edge : w - edge;
        const pts = dir > 0 ? [[-w, -h], [x, -h], [x, h * 2], [-w, h * 2]] : [[x, -h], [w * 2, -h], [w * 2, h * 2], [x, h * 2]];
        fill(pts, [C.sun, C.sky, C.blanket][E.i % 3], 700 + E.i, 1.2);
      } else { // the next picture opens out of a sun-yellow circle
        ctx.save();
        ctx.fillStyle = C.sun;
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.55 * (1 - hit), 0, TAU, true);
        ctx.fill('evenodd');
        ctx.restore();
      }
    }
    if (ch === 8) { // the bar's downbeat, a soft warm wash
      ctx.fillStyle = `rgba(246,184,26,${0.18 * down * punch})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
