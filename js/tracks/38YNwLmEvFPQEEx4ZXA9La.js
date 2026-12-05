// Silver and Gold — City and Colour. A gentle, wintry certainty that riches
// are not the point; what you keep is warmth, quiet and the people near you.
// STYLE: a steel engraving come to life — cream paper, everything built of
// crosshatched lines, tone made by line density; only firelight and starlight
// are allowed colour. Drawn on eights, so the hatching boils.
// STORY: the ronin walks a snowy town past windows full of treasure, stops at
// one, photographs it and feels nothing. The town shuts its lights one by one.
// They walk out past the last lamp to the SUV, build a fire, and at the height
// of the night photograph the sky — the picture that was worth keeping.
//   0 the town in snow (title)              1 walking in, a step a beat
//   2 the window full of treasure           3 lifting the camera at it: cold
//   4 the town shuts off, light by light    5 out past the last lamp
//   6 the SUV, the tailgate, a match        7 the fire grows; sitting close
//   8 CLIMAX: photographing the night sky   9 the camp, small and warm in the snow
import { rnd, clamp, walker, suv, shooter, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.63, 0.72, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const INK = '#2b211b', PAPER = '#efe6d2', GOLD = '#c99a3a', SILVER = '#aeb7c4', EMBER = '#a24a1a';

export default {
  kind: '2d',
  look: { fg: '#2b211b', accent: '#9a6c1e', scrim: '#efe6d2' },
  style: { fps: 8, overlay: 'paper', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Snow on the town. Every window lit.' },
    { at: 0.14, until: 0.235, text: 'Every window in town is selling something that shines.' },
    { at: 0.24, until: 0.335, text: 'You lift the camera. It looks better than it feels.' },
    { at: 0.34, until: 0.435, text: 'One by one the lights go out. None of it was yours.' },
    { at: 0.44, until: 0.535, text: 'Walk on past the last lamp.' },
    { at: 0.54, until: 0.625, text: 'A match, a little kindling, a cold night.' },
    { at: 0.63, until: 0.715, text: 'Enough. More than enough.' },
    { at: 0.72, until: 0.855, text: 'One picture of the sky. Worth more than it looks.' },
    { at: 0.86, until: 0.98, text: 'Keep the warm things close. Let the rest glitter.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const en = f.energy ?? 0.6;
    const { i: ch, u } = cut(p, MARKS);
    const bpm = f.bpm || 107.5, len = f.len || 280;
    const cb = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60);
    const v = every(f, CAD[ch]).i;
    const lw = Math.max(0.7, m * 0.0016);
    const hop = bounce(f);

    // tone by hatching: fill a path with lines at an angle; more passes = darker
    const hatch = (path, tone, ang = 0.8, seed = 0, box = [0, 0, w, h]) => {
      ctx.save();
      path();
      ctx.clip();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      const gap = m * 0.012;
      const passes = Math.ceil(tone * 3);
      for (let pass = 0; pass < passes; pass++) {
        const a = ang + pass * 0.9, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(box[2], box[3]) / 2 + 2;
        const ox = box[0] + box[2] / 2, oy = box[1] + box[3] / 2;
        ctx.beginPath();
        for (let d = -R; d < R; d += gap / (pass === passes - 1 ? Math.max(0.35, tone * 3 - pass) : 1)) {
          const j = (rnd(Math.floor(d), seed + pass + k) - 0.5) * lw;
          ctx.moveTo(ox + ca * -R - sa * (d + j), oy + sa * -R + ca * (d + j));
          ctx.lineTo(ox + ca * R - sa * d, oy + sa * R + ca * d);
        }
        ctx.stroke();
      }
      ctx.restore();
    };
    const rect = (x, y, rw, rh) => () => { ctx.beginPath(); ctx.rect(x, y, rw, rh); };
    const outline = (fn) => { ctx.strokeStyle = INK; ctx.lineWidth = lw * 1.8; fn(); ctx.stroke(); };
    const snow = (n, fall = 1, col = INK, size = 2.2) => {
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) {
        const x = (rnd(i, 1) * w + Math.sin(t * 0.7 + i) * m * 0.015 + w) % w;
        const y = ((rnd(i, 2) * h + t * m * 0.035 * fall * (0.5 + rnd(i, 3))) % h);
        ctx.fillRect(x, y, lw * size, lw * size);
      }
    };
    const cam = (z, cx, cy, draw) => {
      ctx.save();
      z *= 1 + 0.025 * Math.sin(t * 0.3);
      ctx.translate(w / 2 + Math.sin(t * 0.35) * m * 0.02, h / 2 + beat * m * 0.003);
      ctx.scale(z, z);
      ctx.translate(-cx, -cy);
      draw();
      ctx.restore();
    };
    const step = (x, y, s) => walker(ctx, x, y - (1 - hop) * s * 0.12, s, INK); // a footfall on every beat
    const flame = (fx, fy, size, seed = 0) => {
      for (let n = 0; n < 9; n++) {
        const fh = size * (0.6 + 0.6 * rnd(n, k + seed)) * (1 + 0.25 * beat * en);
        ctx.strokeStyle = n % 2 ? GOLD : EMBER;
        ctx.lineWidth = Math.max(lw * 2, size * 0.07);
        ctx.beginPath();
        ctx.moveTo(fx + (n - 4) * size * 0.1, fy);
        ctx.quadraticCurveTo(fx + (n - 4) * size * 0.05 + Math.sin(t * 6 + n) * size * 0.12, fy - fh * 0.6, fx + (n - 4) * size * 0.02, fy - fh);
        ctx.stroke();
      }
    };
    const sparks = (fx, fy, n0, rise) => {
      ctx.fillStyle = GOLD;
      for (let s = 0; s < n0; s++) {
        // a fresh burst of sparks leaves on each beat
        const life = ((bar % 1) * 0.5 + rnd(s, 3)) % 1;
        ctx.fillRect(fx + Math.sin(t + s) * rise * 0.15 * life + (rnd(s, 4) - 0.5) * rise * 0.1, fy - life * rise, lw * 2.5, lw * 2.5);
      }
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);

    // ---------- the town: lights go out one per bar in chapter 4 ----------
    const out = ch === 4 ? Math.floor(cb / 4) : ch > 4 ? 99 : -1;
    const town = (walkerX, opts = {}) => {
      hatch(rect(-w, -h, w * 3, h * 1.62), 0.25 + (out >= 0 ? Math.min(0.5, out * 0.05) : 0), 0.2, 1, [-w, -h, w * 3, h * 1.62]);
      for (let n = 0; n < 9; n++) {
        const x = n * w * 0.17 - w * 0.05, hw = w * 0.15, top = h * (0.28 + rnd(n, 4) * 0.12);
        const house = () => { ctx.beginPath(); ctx.moveTo(x, h * 0.72); ctx.lineTo(x, top); ctx.lineTo(x + hw / 2, top - h * 0.08); ctx.lineTo(x + hw, top); ctx.lineTo(x + hw, h * 0.72); ctx.closePath(); };
        ctx.fillStyle = PAPER;
        house();
        ctx.fill();
        hatch(house, 0.45 + 0.3 * rnd(n, 5), 0.8 + n * 0.2, n, [x, top - h * 0.08, hw, h * 0.8 - top]);
        outline(house);
        ctx.fillStyle = PAPER;
        ctx.beginPath(); ctx.moveTo(x - 2, top + 3); ctx.lineTo(x + hw / 2, top - h * 0.08 - 2); ctx.lineTo(x + hw + 2, top + 3); ctx.lineTo(x + hw / 2, top - h * 0.06); ctx.fill();
        const shop = n === 3;
        const order = [5, 1, 7, 0, 8, 2, 6, 4, 3][n]; // the order they go dark; the shop last
        const lit = order > out;
        const wx = x + hw * 0.18, wy = h * 0.5, ww = hw * 0.64, wh = h * 0.16;
        ctx.fillStyle = lit ? (shop ? '#f3dfa6' : '#f1e2bb') : PAPER;
        ctx.fillRect(wx, wy, ww, wh);
        if (!lit) hatch(rect(wx, wy, ww, wh), 0.9, 1.1, 200 + n, [wx, wy, ww, wh]);
        // the moment a window goes dark it gives one last flicker
        if (order === out && (cb % 4) < 0.6) { ctx.fillStyle = `rgba(243,223,166,${0.8 * (1 - (cb % 4) / 0.6)})`; ctx.fillRect(wx, wy, ww, wh); }
        outline(() => { ctx.beginPath(); ctx.rect(wx, wy, ww, wh); });
        if (shop && lit) for (let c = 0; c < 14; c++) {
          ctx.fillStyle = c % 3 ? GOLD : SILVER;
          const glint = (c === f.n % 14) ? 1 + 0.8 * beat : 1;
          ctx.beginPath();
          ctx.arc(wx + ww * (0.1 + rnd(c, 6) * 0.8), wy + wh * (0.35 + rnd(c, 7) * 0.55), m * (0.006 + rnd(c, 8) * 0.01) * glint, 0, TAU);
          ctx.fill();
        }
      }
      // street lamps along the front, also going dark
      for (let n = 0; n < 4; n++) {
        const lx = w * (0.12 + n * 0.27), lit = 9 + n > out;
        ctx.fillStyle = INK;
        ctx.fillRect(lx, h * 0.5, lw * 3, h * 0.24);
        if (lit) { ctx.fillStyle = `rgba(201,154,58,${0.3 + 0.12 * beat})`; ctx.beginPath(); ctx.arc(lx, h * 0.5, m * 0.04, 0, TAU); ctx.fill(); }
      }
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      for (let r = 0; r < 6; r++) {
        ctx.beginPath(); ctx.moveTo(-w, h * (0.76 + r * 0.04)); ctx.lineTo(w * 2, h * (0.75 + r * 0.045)); ctx.stroke();
      }
      // footprints behind the walker
      for (let n = 1; n < 14; n++) {
        const fx = walkerX - n * m * 0.025;
        ctx.fillStyle = INK;
        ctx.fillRect(fx, h * 0.745 + (n % 2) * m * 0.006, m * 0.008, m * 0.004);
      }
      if (opts.pose === 'shoot') shooter(ctx, walkerX, h * 0.74, m * 0.04, INK, { dir: opts.dir || 1, flash: opts.flash || 0 });
      else if (opts.pose === 'stand') walker(ctx, walkerX, h * 0.74 - (1 - hop) * m * 0.002, m * 0.04, INK);
      else step(walkerX, h * 0.74, m * 0.04);
    };
    const SHOPX = 3 * w * 0.17 - w * 0.05 + w * 0.15 * 0.5; // centre of the shop window

    // the inside of the shop, looking out at the ronin through the glass
    const fromInside = (glow) => {
      hatch(rect(0, 0, w, h), 0.9, 0.6, 70);
      const gx = w * 0.14, gy = h * 0.14, gw = w * 0.72, gh = h * 0.62;
      ctx.fillStyle = PAPER;
      ctx.fillRect(gx, gy, gw, gh);
      hatch(rect(gx, gy, gw, gh), 0.3, -0.3, 71, [gx, gy, gw, gh]);
      // the street outside, snowing; the ronin's face in the glass
      ctx.save();
      ctx.beginPath(); ctx.rect(gx, gy, gw, gh); ctx.clip();
      ctx.fillStyle = INK;
      for (let i = 0; i < 70; i++) ctx.fillRect(gx + rnd(i, 1) * gw, gy + ((rnd(i, 2) * gh + t * m * 0.04) % gh), lw * 2, lw * 2);
      walker(ctx, w * 0.52 + Math.sin(t * 0.4) * m * 0.01, h * 1.02, m * 0.12, INK);
      ctx.restore();
      outline(rect(gx, gy, gw, gh));
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.5 - lw * 2, gy, lw * 4, gh);
      // treasure in silhouette across the sill, glinting in turn
      for (let c = 0; c < 18; c++) {
        const cx = w * (0.08 + c * 0.05), r = m * (0.02 + rnd(c, 30) * 0.03);
        ctx.fillStyle = c % 3 ? GOLD : SILVER;
        ctx.beginPath(); ctx.arc(cx, h * 0.86 - r * 0.6, r, Math.PI, TAU); ctx.fill();
        if (glow && c === f.n % 18) {
          ctx.fillStyle = `rgba(255,248,220,${0.9 * beat})`;
          ctx.beginPath(); ctx.arc(cx - r * 0.3, h * 0.86 - r * 1.2, r * 0.4, 0, TAU); ctx.fill();
        }
      }
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.86, w, h);
    };

    // POV: looking down at own boots in the snow, a step on every beat
    const boots = (dark) => {
      hatch(rect(0, 0, w, h), dark ? 0.35 : 0.1, -0.3, 80);
      const scroll = (bar * m * 0.12) % (m * 0.24);
      for (let n = -1; n < 6; n++) {
        const y = n * m * 0.24 + scroll;
        ctx.fillStyle = INK;
        ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.ellipse(w * (0.42 + (n % 2) * 0.16), y, m * 0.03, m * 0.06, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const bx = w * (0.5 + s * 0.09), by = h * (0.88 - lift * 0.09);
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(bx, by, m * 0.055, m * 0.11, s * 0.1, 0, TAU); ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.fillRect(bx - m * 0.04, by - m * 0.1, m * 0.08, lw * 2);
      }
      // the hem of the cloak at the top edge
      const cloak = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.12 + Math.sin(bar * Math.PI) * m * 0.01); ctx.lineTo(0, h * 0.16); ctx.closePath(); };
      ctx.fillStyle = PAPER; cloak(); ctx.fill(); hatch(cloak, 1, 0.9, 81); outline(cloak);
      snow(60, 1.2);
    };

    // the road out: last lamp, hills, pines, the SUV far up the hill
    const road = (q, camp = 0) => {
      hatch(rect(-w, -h, w * 3, h * 1.6), 0.55, 0.3, 11, [-w, -h, w * 3, h * 1.6]);
      const hill = () => { ctx.beginPath(); ctx.moveTo(-w, h * 0.64); ctx.quadraticCurveTo(w * 0.5, h * 0.48, w * 2, h * 0.62); ctx.lineTo(w * 2, h * 2); ctx.lineTo(-w, h * 2); ctx.closePath(); };
      ctx.fillStyle = PAPER; hill(); ctx.fill();
      hatch(hill, 0.12, -0.3, 12, [-w, h * 0.48, w * 3, h * 1.5]);
      outline(hill);
      for (let n = 0; n < 12; n++) {
        const x = w * (0.55 + rnd(n, 9) * 0.45), y = h * (0.55 + rnd(n, 10) * 0.04), s = m * (0.04 + rnd(n, 11) * 0.04);
        const pine = () => { ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s * 0.6, y); ctx.lineTo(x - s * 0.6, y); ctx.closePath(); };
        ctx.fillStyle = PAPER; pine(); ctx.fill(); hatch(pine, 0.8, 1.2, n + 20, [x - s, y - s * 2, s * 2, s * 2]); outline(pine);
      }
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.2, h * 0.32, lw * 3, h * 0.33);
      ctx.fillStyle = `rgba(201,154,58,${0.22 + 0.15 * beat})`;
      ctx.beginPath(); ctx.arc(w * 0.2, h * 0.32, m * 0.07, 0, TAU); ctx.fill();
      suv(ctx, w * 0.78, h * 0.565, m * 0.012, INK, { dir: -1, open: camp });
      if (camp) { ctx.fillStyle = GOLD; ctx.fillRect(w * 0.725, h * 0.555, m * 0.006, m * 0.006); }
      step(w * lerp(0.25, 0.7, q), h * lerp(0.66, 0.575, q), m * lerp(0.035, 0.016, q));
    };

    // the camp: SUV, tailgate up, the fire at size 0..1, the ronin sitting or kneeling
    const camp = (fire, pose = 'sit') => {
      hatch(rect(-w, -h, w * 3, h * 1.76), 0.85, 0.5, 30, [-w, -h, w * 3, h * 1.76]);
      const gx = h * 0.76;
      ctx.fillStyle = PAPER;
      ctx.fillRect(-w, gx, w * 3, h);
      hatch(rect(-w, gx, w * 3, h), 0.1, -0.2, 31, [-w, gx, w * 3, h]);
      const fx = w * 0.56;
      if (fire > 0) {
        const glowR = m * (0.1 + 0.26 * fire) * (1 + 0.05 * Math.sin(t * 5) + 0.06 * beat * en);
        const g = ctx.createRadialGradient(fx, gx, 0, fx, gx, glowR);
        g.addColorStop(0, 'rgba(243,214,150,0.95)');
        g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g;
        ctx.fillRect(-w, -h, w * 3, h * 3);
      }
      suv(ctx, w * 0.3, gx, m * 0.05, INK, { dir: 1, open: 1, glass: '#c8b48a' });
      // the woodpile
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 4;
      for (let n = 0; n < 5; n++) { ctx.beginPath(); ctx.moveTo(fx - m * 0.04 + n * m * 0.02, gx); ctx.lineTo(fx - m * 0.02 + n * m * 0.01, gx - m * 0.025); ctx.stroke(); }
      if (fire > 0) { flame(fx, gx - m * 0.01, m * 0.1 * fire); sparks(fx, gx - m * 0.05, Math.floor(18 * fire), h * 0.5 * fire); }
      if (pose === 'kneel') {
        ctx.save(); ctx.translate(w * 0.5, gx); ctx.scale(1, 0.62); walker(ctx, 0, 0, m * 0.045, INK); ctx.restore();
      } else if (pose === 'gather') {
        step(lerp(w * 0.9, w * 0.62, (cb % 8) / 8), gx, m * 0.045);
      } else {
        ctx.save(); ctx.translate(w * 0.47, gx); ctx.rotate(Math.sin(bar * Math.PI * 0.5) * 0.03); ctx.scale(1, 0.75); walker(ctx, 0, 0, m * 0.045, INK); ctx.restore();
      }
    };

    // POV through the viewfinder at the night sky; aim shifts each framing
    const sky = (aim, focus, shutter) => {
      ctx.fillStyle = '#1d1712';
      ctx.fillRect(0, 0, w, h);
      hatch(rect(0, 0, w, h), 1, 0.4, 40);
      const breathe = Math.sin(t * 0.9) * m * 0.006, ox = (rnd(aim, 3) - 0.5) * w * 0.6;
      // a ribbon of light across the sky, waving slowly
      ctx.lineWidth = lw * 2;
      for (let r = 0; r < 14; r++) {
        ctx.strokeStyle = r % 4 ? SILVER : GOLD;
        ctx.globalAlpha = 0.3 + 0.4 * beat * (ch === 8 ? 1 : 0.4);
        ctx.beginPath();
        for (let x = 0; x <= w; x += w / 30) ctx.lineTo(x, h * (0.28 + r * 0.012) + Math.sin(x * 0.006 + t * 0.6 + r * 0.2 + aim) * h * 0.08);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      for (let n = 0; n < 22; n++) {
        const x = (n / 21) * w, s = m * (0.06 + rnd(n + aim * 5, 12) * 0.08);
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.moveTo(x, h * 0.8 - s * 2 + breathe); ctx.lineTo(x + s * 0.6, h * 0.82); ctx.lineTo(x - s * 0.6, h * 0.82); ctx.fill();
      }
      ctx.fillRect(0, h * 0.82, w, h);
      for (let s = 0; s < 140; s++) {
        const x = (rnd(s, 13) * w * 1.6 + ox + w) % w, y = rnd(s, 14) * h * 0.72 + breathe;
        const r = lw * (1 + rnd(s, 15) * 2.2) * lerp(3, 1, focus) * (s % 9 === f.n % 9 ? 1 + 1.6 * beat : 1);
        ctx.fillStyle = s === 7 ? GOLD : SILVER;
        ctx.globalAlpha = lerp(0.35, 1, focus) * (0.6 + 0.4 * Math.sin(t * 2 + s));
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // a shooting star crossing on each phrase
      const sh = f.pu ?? 0;
      if (sh < 0.15) {
        const q = sh / 0.15, sx = w * lerp(0.9, 0.2, q), sy = h * lerp(0.1, 0.4, q);
        ctx.strokeStyle = GOLD; ctx.lineWidth = lw * 2.5;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + w * 0.12, sy - h * 0.05); ctx.stroke();
      }
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = lw * 2;
      const bx = w * 0.12, by = h * 0.14, bw = w * 0.76, bh = h * 0.72, c = m * 0.05;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = bx + sx * bw, y = by + sy * bh;
        ctx.beginPath(); ctx.moveTo(x + (sx ? -c : c), y); ctx.lineTo(x, y); ctx.lineTo(x, y + (sy ? -c : c)); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(w / 2, h / 2, m * 0.03 * (1 + 0.3 * (1 - focus)), 0, TAU); ctx.stroke();
      for (let n = 0; n < 9; n++) ctx.fillRect(w * 0.9, h * (0.3 + n * 0.045), m * (n === f.n % 9 ? 0.025 : 0.012), lw * 1.5);
      // the shutter: a soft wash of bare paper on the downbeat, and black blades closing
      if (shutter > 0) {
        ctx.fillStyle = `rgba(239,230,210,${0.45 * shutter})`;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h * 0.5 * shutter * shutter);
        ctx.fillRect(0, h * (1 - 0.5 * shutter * shutter), w, h);
      }
    };

    // ---------- chapters ----------
    if (ch === 0) {
      const q = u;
      if (v % 2 === 0) cam(lerp(1, 1.1, q), w * (0.5 + 0.05 * q), h * 0.55, () => town(w * lerp(-0.05, 0.12, q)));
      else cam(2.4, w * lerp(-0.02, 0.15, q) + m * 0.04, h * 0.66, () => town(w * lerp(-0.05, 0.12, q)));
      snow(140, 1);
    }
    if (ch === 1) {
      const wx = w * lerp(0.12, 0.45, u), kind = v % 3;
      if (kind === 0) cam(1.15, wx + w * 0.1, h * 0.55, () => town(wx));
      else if (kind === 1) cam(2.6, wx, h * 0.64, () => town(wx));
      else boots(false);
      snow(140, 1);
    }
    if (ch === 2) {
      const kind = v % 3;
      if (kind === 0) cam(2.0, SHOPX, h * 0.62, () => town(SHOPX + m * 0.02, { pose: 'stand' }));
      else if (kind === 1) cam(4.2 + u * 0.6, SHOPX, h * 0.58, () => town(SHOPX + m * 0.02, { pose: 'stand' }));
      else fromInside(true);
      snow(120, 0.8);
    }
    if (ch === 3) {
      // the camera comes up; the shutter fires every eight beats, and nothing changes
      const kind = v % 3, fl = Math.exp(-6 * (cb % 8));
      if (kind === 0) cam(2.2, SHOPX, h * 0.62, () => town(SHOPX + m * 0.03, { pose: 'shoot', dir: -1, flash: fl }));
      else if (kind === 1) {
        cam(5, SHOPX, h * 0.58, () => town(SHOPX + m * 0.04, { pose: 'stand' }));
        // viewfinder brackets over the window
        ctx.strokeStyle = PAPER; ctx.lineWidth = lw * 3;
        ctx.strokeRect(w * 0.1, h * 0.12, w * 0.8, h * 0.76);
        ctx.fillStyle = `rgba(239,230,210,${0.4 * fl})`; ctx.fillRect(0, 0, w, h);
      } else fromInside(true);
      snow(100, 0.8);
    }
    if (ch === 4) {
      const kind = v % 3;
      if (kind === 0) cam(1, w / 2, h / 2, () => town(SHOPX + m * 0.03, { pose: 'stand' }));
      else if (kind === 1) cam(2.2, SHOPX, h * 0.6, () => town(SHOPX + m * 0.03, { pose: 'stand' }));
      else cam(1.6, w * 0.3, h * 0.5, () => town(SHOPX + m * 0.03, { pose: 'stand' }));
      snow(160, 1.4); // the wind picks up
    }
    if (ch === 5) {
      const kind = v % 3;
      if (kind === 0) cam(1, w / 2, h / 2, () => road(u));
      else if (kind === 1) cam(2.4, w * lerp(0.25, 0.7, u), h * lerp(0.6, 0.53, u), () => road(u));
      else boots(true);
      snow(90, 0.8);
    }
    if (ch === 6) {
      // a match struck on the downbeat, kindling catching
      const fire = smooth(0.35, 1, u) * 0.5, kind = v % 3;
      if (kind === 0) cam(1, w / 2, h / 2, () => camp(fire, u < 0.35 ? 'gather' : 'kneel'));
      else if (kind === 1) {
        // the match, close: hands cupped around it
        hatch(rect(0, 0, w, h), 0.95, 0.5, 60);
        const lit = Math.max(fire * 2, down);
        const g = ctx.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, m * 0.4 * (0.4 + lit));
        g.addColorStop(0, 'rgba(243,214,150,0.95)'); g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = INK; ctx.lineWidth = m * 0.012;
        ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.75); ctx.lineTo(w * 0.5, h * 0.48); ctx.stroke();
        flame(w * 0.5, h * 0.48, m * (0.05 + 0.08 * lit), 9);
        for (const s of [-1, 1]) {
          const hand = () => { ctx.beginPath(); ctx.ellipse(w * (0.5 + s * 0.13), h * 0.62 + Math.sin(bar * Math.PI) * m * 0.004, m * 0.12, m * 0.16, s * 0.4, 0, TAU); };
          ctx.fillStyle = PAPER; hand(); ctx.fill(); hatch(hand, 0.55, 0.9 * s, 61 + s); outline(hand);
        }
      } else cam(2.6, w * 0.53, h * 0.7, () => camp(fire, 'kneel'));
      snow(60, 0.6);
    }
    if (ch === 7) {
      const fire = 0.5 + 0.5 * smooth(0, 0.8, u), kind = v % 4;
      if (kind === 0) cam(1, w / 2, h / 2, () => camp(fire));
      else if (kind === 1) cam(2.4, w * 0.5, h * 0.66, () => camp(fire));
      else if (kind === 2) cam(3.4, w * 0.56, h * 0.7, () => camp(fire));
      else {
        // POV lying in the back of the SUV, out through the open tailgate at the fire
        camp(fire);
        const frame = () => { ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(w * 0.82, h * 0.16, -w * 0.64, h * 0.6); };
        ctx.save(); frame(); ctx.clip('evenodd'); ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h); hatch(rect(0, 0, w, h), 1, 0.7, 62); ctx.restore();
        ctx.fillStyle = INK; ctx.fillRect(w * 0.18, h * 0.16, w * 0.64, lw * 4);
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(w * (0.5 + s * 0.08), h * 0.9, m * 0.06, m * 0.1, 0, 0, TAU); ctx.fill(); }
      }
      snow(50, 0.5);
    }
    if (ch === 8) {
      const kind = v % 4;
      const shutter = Math.exp(-3 * ((bar / 4) % 1) * 4) * (kind === 0 || kind === 2 ? 1 : 0);
      if (kind === 0) sky(v, smooth(0, 0.3, (cb % 4) / 4) * 0.4 + 0.6, shutter);
      else if (kind === 1) {
        // wide: the ronin under the whole sky, the flash firing on each downbeat
        sky(v, 1, 0);
        const gnd = () => { ctx.beginPath(); ctx.moveTo(0, h * 0.7); ctx.quadraticCurveTo(w * 0.5, h * 0.64, w, h * 0.7); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); };
        ctx.fillStyle = PAPER; gnd(); ctx.fill();
        hatch(gnd, 0.15, -0.3, 63, [0, h * 0.64, w, h * 0.36]);
        const g = ctx.createRadialGradient(w * 0.45, h * 0.74, 0, w * 0.45, h * 0.74, m * 0.25);
        g.addColorStop(0, 'rgba(243,214,150,0.8)'); g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g; ctx.fillRect(0, h * 0.4, w, h * 0.6);
        suv(ctx, w * 0.24, h * 0.76, m * 0.04, INK, { open: 1 });
        flame(w * 0.45, h * 0.75, m * 0.06);
        sparks(w * 0.45, h * 0.7, 14, h * 0.4);
        shooter(ctx, w * 0.66, h * 0.77, m * 0.065, INK, { dir: -1, flash: down });
      } else if (kind === 2) sky(v + 7, 1, shutter);
      else {
        // close: the camera in two hands, the dial turning on each beat
        hatch(rect(0, 0, w, h), 0.95, 0.4, 64);
        const g = ctx.createRadialGradient(w * 0.2, h, 0, w * 0.2, h, m * 0.8);
        g.addColorStop(0, 'rgba(243,214,150,0.8)'); g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const body = () => { ctx.beginPath(); ctx.rect(w * 0.28, h * 0.34, w * 0.44, h * 0.32); };
        ctx.fillStyle = PAPER; body(); ctx.fill(); hatch(body, 0.9, 0.2, 65, [w * 0.28, h * 0.34, w * 0.44, h * 0.32]); outline(body);
        ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, m * 0.12, 0, TAU); ctx.fill();
        outline(() => { ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, m * 0.12, 0, TAU); });
        ctx.fillStyle = SILVER; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, m * 0.07, 0, TAU); ctx.fill();
        const dial = f.n * 0.5 + smooth(0, 0.3, bar % 1) * 0.5;
        ctx.strokeStyle = INK; ctx.lineWidth = lw * 3;
        ctx.beginPath(); ctx.moveTo(w * 0.66, h * 0.3); ctx.lineTo(w * 0.66 + Math.cos(dial) * m * 0.03, h * 0.3 + Math.sin(dial) * m * 0.03); ctx.stroke();
        ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(w * 0.5 - m * 0.03, h * 0.5 - m * 0.03, m * 0.015 * (1 + beat), 0, TAU); ctx.fill();
        for (const s of [-1, 1]) {
          const hand = () => { ctx.beginPath(); ctx.ellipse(w * (0.5 + s * 0.27), h * 0.56, m * 0.1, m * 0.15, s * 0.3, 0, TAU); };
          ctx.fillStyle = PAPER; hand(); ctx.fill(); hatch(hand, 0.5, 0.9, 66 + s); outline(hand);
        }
      }
      snow(40, 0.4, SILVER, 2.6);
    }
    if (ch === 9) {
      const kind = v % 3, pull = smooth(0, 1, u);
      if (kind === 0 || u > 0.7) {
        // wide and high, pulling back as the night settles
        cam(lerp(1.3, 0.95, pull), w * 0.5, h * 0.62, () => {
          hatch(rect(-w, -h, w * 3, h * 1.62), 0.7, 0.25, 50, [-w, -h, w * 3, h * 1.62]);
          for (let s = 0; s < 120; s++) {
            ctx.fillStyle = s % 11 ? SILVER : GOLD;
            const tw = s % 7 === f.n % 7 ? 1 + beat : 1;
            ctx.fillRect(rnd(s, 16) * w * 1.6 - w * 0.3, rnd(s, 17) * h * 0.6 - h * 0.05, lw * 2.4 * tw, lw * 2.4 * tw);
          }
          const field = () => { ctx.beginPath(); ctx.moveTo(-w, h * 0.64); ctx.quadraticCurveTo(w * 0.3, h * 0.56, w * 0.6, h * 0.62); ctx.quadraticCurveTo(w * 0.85, h * 0.66, w * 2, h * 0.6); ctx.lineTo(w * 2, h * 2); ctx.lineTo(-w, h * 2); ctx.closePath(); };
          ctx.fillStyle = PAPER; field(); ctx.fill(); hatch(field, 0.08, -0.4, 51, [-w, h * 0.56, w * 3, h * 1.5]); outline(field);
          const cx = w * 0.5, cy = h * 0.66;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * 0.12 * (1 + 0.08 * beat));
          g.addColorStop(0, 'rgba(243,200,110,0.9)'); g.addColorStop(1, 'rgba(243,200,110,0)');
          ctx.fillStyle = g; ctx.fillRect(cx - m * 0.2, cy - m * 0.2, m * 0.4, m * 0.4);
          suv(ctx, cx - m * 0.06, cy, m * 0.014, INK, { open: 1 });
          flame(cx + m * 0.015, cy, m * 0.015);
          ctx.save(); ctx.translate(cx + m * 0.045, cy); ctx.scale(1, 0.75); walker(ctx, 0, 0, m * 0.011, INK); ctx.restore();
        });
      } else if (kind === 1) cam(2.3, w * 0.5, h * 0.66, () => camp(1 - u * 0.4));
      else {
        // the picture of the sky, pinned inside the tailgate in the firelight
        hatch(rect(0, 0, w, h), 0.8, 0.6, 52);
        const g = ctx.createRadialGradient(w * 0.5, h, 0, w * 0.5, h, m * 0.9);
        g.addColorStop(0, `rgba(243,214,150,${0.7 + 0.15 * beat})`); g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2, h * 0.48);
        ctx.rotate(-0.04 + Math.sin(t * 0.5) * 0.01);
        ctx.fillStyle = PAPER; ctx.fillRect(-m * 0.34, -m * 0.26, m * 0.68, m * 0.52);
        ctx.fillStyle = '#1d1712'; ctx.fillRect(-m * 0.3, -m * 0.22, m * 0.6, m * 0.38);
        for (let s = 0; s < 50; s++) { ctx.fillStyle = s === 7 ? GOLD : SILVER; ctx.fillRect(-m * 0.3 + rnd(s, 13) * m * 0.6, -m * 0.22 + rnd(s, 14) * m * 0.3, lw * 2, lw * 2); }
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, -m * 0.24, m * 0.012, 0, TAU); ctx.fill();
        ctx.restore();
      }
      snow(70, 0.5);
    }

    // ---------- editing: on each new phrase, a page turns (a hatched wipe sweeps across) ----------
    const pu = f.pu ?? 0;
    if (ch > 0 && pu < 0.07) {
      const x = lerp(w * 1.1, -w * 0.4, pu / 0.07);
      const wipe = () => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w * 0.3, 0); ctx.lineTo(x + w * 0.22, h); ctx.lineTo(x - w * 0.08, h); ctx.closePath(); };
      ctx.fillStyle = PAPER; wipe(); ctx.fill(); hatch(wipe, 0.6, 1.3, 90); outline(wipe);
    }
  },
};
