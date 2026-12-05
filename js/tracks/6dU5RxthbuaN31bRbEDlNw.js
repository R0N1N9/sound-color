// Everlasting Light — devotion with grit: a promise to be the light that
// stays on for someone, sung over fuzz.
// STYLE: a two-block woodcut. Black ink carved with gouge strokes on cream
// paper, a second red block printed slightly off register; the print is
// re-pulled eight times a second, so every line shivers.
// STORY: the sun goes down on the drive and the road goes black. The ronin
// parks the SUV, hangs one lantern on the open tailgate and keeps it burning
// through the wind. Someone lost in the dark field sees it and follows the
// rays in; the two of them sway by the lamp, the ronin takes their picture;
// morning comes up behind a light that never went out.
//   0 a carved sun sets over hills (title)
//   1 the drive at dusk: the SUV on the road, hands on the wheel, the sun going
//   2 the road goes black; parked, the ronin walks on in the dark
//   3 the lantern hung on the tailgate
//   4 waiting; the wind leans on the flame; it holds
//   5 far out in the field, someone lost; the ronin lifts the lamp high
//   6 POV from inside the open tailgate: the stranger follows the rays in
//   7 climax: two figures sway by the lamp, the rays blazing on the beat
//   8 peak: the lamp a sun; a photograph of the two of them
//   9 coda: dawn behind a lamp still burning
import { rnd, walker, suv, dancer, shooter, every, TAU, smooth, lerp, cut } from '../kit.js';

const INK = '#141112', PAPER = '#e9e1cf', RED = '#b8322b';
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.8, 0.9];

export default {
  kind: '2d',
  look: { fg: '#f3ecdc', accent: '#d94a3a', scrim: '#141112' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.08)', type: 'serif' },
  acts: [
    { at: 0.055, until: 0.135, text: 'The day goes down behind you on the road.' },
    { at: 0.145, until: 0.235, text: 'When the light goes, keep walking anyway.' },
    { at: 0.245, until: 0.335, text: 'Hang one lamp and leave it burning.' },
    { at: 0.345, until: 0.445, text: 'The wind leans on it. It holds.' },
    { at: 0.455, until: 0.555, text: 'Somebody out there is looking for exactly this.' },
    { at: 0.565, until: 0.675, text: 'Come in. Follow the light.' },
    { at: 0.685, until: 0.795, text: 'Stay. It is warm enough for two.' },
    { at: 0.805, until: 0.895, text: 'Keep this. Keep it lit.' },
    { at: 0.91, until: 0.985, text: 'It was never going to go out.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const en = f.energy ?? 0.7;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: ch, u } = cut(p, MARKS);
    const per = ch === 0 ? 16 : ch === 7 || ch === 8 ? 4 : ch === 6 && u > 0.5 ? 4 : 8;
    const run = every(f, per), ang = run.i % 4;
    const phrase = every(f, 16);
    const j = (n) => (rnd(n, k) - 0.5) * m * 0.003; // the block never lands twice in the same place

    // a gouge: a tapered cut through the ink, showing paper
    const gouge = (x1, y1, x2, y2, wd, col = PAPER, seed = 0) => {
      const mx = (x1 + x2) / 2 + j(seed) * 2, my = (y1 + y2) / 2 + j(seed + 1) * 2;
      const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx + (nx / L) * wd, my + (ny / L) * wd, x2, y2);
      ctx.quadraticCurveTo(mx - (nx / L) * wd, my - (ny / L) * wd, x1, y1);
      ctx.fill();
    };
    // carve the inside of the current clip with rows of gouges
    const carve = (y0, y1, gap, wd, seed, wave = 0.01) => {
      for (let r = 0, y = y0; y < y1; r++, y += gap) {
        let x = -w * 0.05 + rnd(r, seed) * gap * 3;
        while (x < w * 1.05) {
          const len = m * (0.04 + rnd(r * 31 + Math.floor(x), seed + 1) * 0.12);
          const dy = Math.sin(x / w * 7 + r + seed) * m * wave;
          gouge(x, y + dy, x + len, y + dy + m * 0.004, wd, PAPER, r * 7 + seed);
          x += len + m * (0.01 + rnd(r, Math.floor(x) + seed) * 0.03);
        }
      }
    };
    const carveBelow = (y, seed, gap = m * 0.03) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w, y, w * 3, h * 2);
      ctx.clip();
      carve(y + m * 0.02, h * 1.3, gap, m * 0.0035, seed);
      ctx.restore();
    };
    // rays carved out of black, from a point
    const rays = (cx, cy, r0, r1, n, wd, seed, col = PAPER, spin = 0) => {
      for (let a = 0; a < n; a++) {
        const ang2 = (a / n) * TAU + rnd(a, seed) * 0.05 + spin;
        const rr = r1 * (0.7 + 0.3 * rnd(a, seed + 1));
        gouge(cx + Math.cos(ang2) * r0, cy + Math.sin(ang2) * r0, cx + Math.cos(ang2) * rr, cy + Math.sin(ang2) * rr, wd, col, a + seed);
      }
    };
    const hills = (base, amp, seed, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-w, h * 2);
      for (let x = -w; x <= w * 2; x += w / 40) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x / w * 5 + seed)) * (0.7 + 0.3 * Math.sin(x / w * 13 + seed * 3)) + j(x));
      ctx.lineTo(w * 2, h * 2);
      ctx.fill();
    };
    const red = (fn) => {
      // the red block: printed a hair off register
      ctx.save();
      ctx.translate(m * 0.004, -m * 0.003);
      ctx.globalAlpha = 0.92;
      fn();
      ctx.restore();
    };
    // the lantern: rays cut out of the night, then the red flame; wind bends the flame
    const lamp = (x, y, s, glow, lean = 0) => {
      rays(x, y, s * 0.5, s * (4 + glow * 9) * (1 + (0.06 + 0.1 * en) * beat), 34, m * 0.004, 900, PAPER, f.n * 0.04);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(x, y, s * (1.1 + 0.2 * beat), 0, TAU);
      ctx.fill();
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.ellipse(x + lean * s * 0.4, y - s * 0.05, s * 0.55 * (1 - Math.abs(lean) * 0.3), s * (0.8 + 0.15 * beat), lean * 0.5, 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = INK;
      ctx.fillRect(x - s * 0.6, y - s * 1.3, s * 1.2, s * 0.18);
    };
    const night = (stars = 60) => {
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let n = 0; n < stars; n++) {
        const x = rnd(n, 11) * w, y = rnd(n, 12) * h * 0.6;
        const tw = (f.n + n) % 7 === 0 ? 1.8 : 1; // a few stars catch on each beat
        const s = m * (0.002 + rnd(n, 13) * 0.004) * tw;
        gouge(x - s * 2, y, x + s * 2, y, s, PAPER, n);
        gouge(x, y - s * 2, x, y + s * 2, s, PAPER, n + 50);
      }
    };
    const figure = (x, y, s, fn = walker, ...rest) => {
      // a figure with a cut rim of paper around it, so it holds against the night
      fn(ctx, x, y, s * 1.08, PAPER, ...rest);
      fn(ctx, x, y, s, INK, ...rest);
    };
    // framing: a 2D camera on the print, with a hand-held drift and a push on the beat
    const view = (cx, cy, z) => {
      const zz = z * (1 + 0.025 * beat * (0.5 + en) + 0.03 * Math.sin(t * 0.4));
      ctx.translate(w / 2, h / 2);
      ctx.scale(zz, zz);
      ctx.translate(-cx - Math.sin(t * 0.5) * m * 0.03, -cy - Math.cos(t * 0.37) * m * 0.015);
    };
    const step = Math.abs(Math.sin(bar * Math.PI)) * m * 0.006; // one step per beat

    ctx.save();
    if (ch === 0) {
      // the sun goes down: a red disc, carved rays, black hills taking it
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      view(w / 2, h / 2, 1 + u * 0.15);
      const sy = h * lerp(0.42, 0.66, u);
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.6, sy, m * 0.17 * (1 + 0.03 * down), 0, TAU);
        ctx.fill();
      });
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.006;
      for (let a = 0; a < 22; a++) {
        const ang2 = Math.PI + (a / 21) * Math.PI;
        const r1 = m * (0.3 + 0.08 * rnd(a, 3) + 0.03 * beat);
        ctx.beginPath();
        ctx.moveTo(w * 0.6 + Math.cos(ang2) * m * 0.22, sy + Math.sin(ang2) * m * 0.22);
        ctx.lineTo(w * 0.6 + Math.cos(ang2) * r1, sy + Math.sin(ang2) * r1);
        ctx.stroke();
      }
      hills(h * 0.8, h * 0.16, 1, INK);
      carveBelow(h * 0.8, 21, m * 0.035);
    }

    if (ch === 1) {
      // the drive at dusk: the sun going down beside the road
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      if (ang === 0 || ang === 2) {
        const zoom = ang === 0 ? 1 : 2;
        const sx = w * 0.45;
        view(ang === 0 ? w / 2 : sx, ang === 0 ? h / 2 : h * 0.68, zoom);
        red(() => {
          ctx.fillStyle = RED;
          ctx.beginPath();
          ctx.arc(w * 0.78, h * lerp(0.5, 0.7, u), m * 0.13, 0, TAU);
          ctx.fill();
        });
        hills(h * 0.72, h * 0.1, 3 + (t * 0.6) % 50, '#2a2223');
        ctx.fillStyle = INK;
        ctx.fillRect(-w, h * 0.76, w * 3, h);
        // road posts rushing past, one per beat
        for (let q = 0; q < 8; q++) {
          const x = w * 1.5 - ((f.bar * w * 0.25 + q * w * 0.3) % (w * 2.4));
          gouge(x, h * 0.76, x, h * 0.7, m * 0.006, PAPER, 200 + q);
        }
        carveBelow(h * 0.78, 23);
        const bump = step * 0.6;
        suv(ctx, sx, h * 0.77 - bump, m * 0.052, PAPER, { glass: PAPER, spin: f.bar * 2 });
        suv(ctx, sx, h * 0.77 - bump, m * 0.048, INK, { glass: '#6a5a58', spin: f.bar * 2, lights: 0.6 });
      } else {
        // first person: hands on the wheel, the road narrowing into the sunset
        const vx = w * 0.5 + Math.sin(t * 0.3) * m * 0.03, vy = h * 0.5;
        red(() => {
          ctx.fillStyle = RED;
          ctx.beginPath();
          ctx.arc(vx + m * 0.15, vy - m * lerp(0.05, -0.04, u), m * 0.11, 0, TAU);
          ctx.fill();
        });
        hills(vy + m * 0.02, h * 0.06, 6, INK);
        ctx.fillStyle = INK;
        ctx.fillRect(0, vy, w, h);
        for (let n = -6; n <= 6; n++) gouge(vx + n * m * 0.01, vy, vx + n * m * 0.18, h * 1.02, m * 0.003, '#6a5a58', n + 70);
        for (let n = 0; n < 6; n++) {
          const z = (n / 6 + f.bar * 0.125) % 1, y = lerp(vy, h * 1.05, z * z);
          gouge(vx, y, vx, y + m * 0.04 * z * 2, m * 0.005 * (0.5 + z), PAPER, n);
        }
        // the dash and the wheel, cut in black with a lit rim
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.8, w, h * 0.2);
        ctx.fillRect(0, 0, w, h * 0.08);
        gouge(0, h * 0.8, w, h * 0.8, m * 0.004, PAPER, 210);
        const wx = w * 0.38, wy = h * 0.95, wr = m * 0.26, steer = Math.sin(t * 0.7) * 0.08;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = m * 0.02;
        ctx.beginPath();
        ctx.ellipse(wx, wy, wr, wr * 0.45, steer, Math.PI, TAU);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.012;
        ctx.stroke();
        for (const d of [-1, 1]) {
          const a = Math.PI + (d > 0 ? Math.PI * 0.8 : Math.PI * 0.2) + steer;
          ctx.fillStyle = PAPER;
          ctx.beginPath();
          ctx.ellipse(wx + Math.cos(a) * wr, wy + Math.sin(a) * wr * 0.45 + d * m * 0.003 * beat, m * 0.035, m * 0.026, 0, 0, TAU);
          ctx.fill();
        }
      }
    }

    if (ch === 2) {
      // the road in the dark: parked behind, walking on, the edges of things cut out
      night();
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(w * 0.44, h * 0.66, 2.4);
      if (ang === 2) view(w * 0.44, h * 0.78, 3.4); // the boots on the road
      if (ang === 3) view(w * 0.5, h * 0.7, 1.4);
      hills(h * 0.62, h * 0.1, 4, '#221c1d');
      for (let n = -6; n <= 6; n++) gouge(w * 0.5 + n * m * 0.012, h * 0.62, w * 0.5 + n * m * 0.16, h * 1.02, m * 0.003, '#6a5a58', n + 70);
      for (let n = 0; n < 7; n++) {
        const z = ((n / 7 + f.bar * 0.03) % 1), y = lerp(h * 0.64, h * 1.05, z * z);
        gouge(w * 0.5, y, w * 0.5, y + m * 0.03 * z * 2, m * 0.004 * (0.5 + z), PAPER, n);
      }
      // the SUV, small, parked behind on the shoulder, lights going off
      suv(ctx, w * 0.78, h * 0.68, m * 0.018, '#3a3132', { lights: 1 - smooth(0, 0.3, u) });
      const wx = w * 0.44 + Math.sin(bar * Math.PI) * m * 0.004;
      figure(wx, h * 0.8 - step, m * 0.066);
    }

    if (ch === 3 || ch === 4 || ch === 7) {
      // the camp: the SUV with its tailgate up and one lantern
      night(ch === 3 ? 30 : 50);
      const sx = w * 0.42, sy = h * 0.86, ss = m * 0.07;
      const lx = sx - ss * 4.9, ly = sy - ss * 3.0;
      if (ch === 3) {
        if (ang === 0) view(w / 2, h / 2, 1);
        if (ang === 1) view(lx + ss * 1.2, ly + ss * 0.8, 2.2);
        if (ang === 2) view(lx, ly, 3.4); // the hook and the flame
        if (ang === 3) view(sx, sy - ss * 2, 1.25);
      } else if (ch === 4) {
        if (ang === 0) view(w * 0.4, h * 0.55, 1);
        if (ang === 1) view(lx, ly, 3.2);
        if (ang === 2) view(lx + ss * 2.4, sy - ss * 1.8, 2.4);
        if (ang === 3) view(sx, sy - ss * 1.5, 1.6);
      } else {
        if (ang === 0) view(lx + m * 0.05, sy - m * 0.14, 1.5);
        if (ang === 1) view(lx - m * 0.12, sy - m * 0.1, 3);
        if (ang === 2) view(lx - m * 0.12, sy - m * 0.04, 3.6); // their feet
        if (ang === 3) view(lx - m * 0.05, ly + m * 0.04, 2.2);
      }
      hills(h * 0.7, h * 0.08, 7, '#1d1718');
      // in 4 the wind leans on the flame on each bar, and it rights itself
      const lean = ch === 4 ? Math.sin(f.bar * Math.PI / 2) * 0.8 * (0.4 + 0.6 * down) : 0;
      const glow = ch === 3 ? smooth(0.25, 0.6, u) : ch === 4 ? 0.65 + 0.35 * Math.cos(f.bar * Math.PI / 2) : 1;
      if (glow > 0) lamp(lx, ly + Math.sin(t * 1.3) * m * 0.003, ss * 0.55, glow * (ch === 7 ? 1.3 : 1), lean);
      if (ch === 4) {
        // wind lines carved across the dark
        for (let q = 0; q < 6; q++) {
          const x = ((f.bar * 0.25 + q / 6) % 1) * w * 1.4 - w * 0.2, y = h * (0.2 + q * 0.09);
          gouge(x, y, x + m * 0.2, y + m * 0.01, m * 0.003 * (0.5 + down), '#6a5a58', 300 + q);
        }
      }
      suv(ctx, sx, sy, ss * 1.05, PAPER, { open: 1 });
      suv(ctx, sx, sy, ss, INK, { open: 1, glass: '#3a3132' });
      if (ch === 3) {
        // the ronin reaching up to hang it, then stepping back
        const back = smooth(0.6, 0.8, u);
        figure(lx + ss * (1.6 + back * 1.4), sy - step * back, ss * 0.95);
      }
      if (ch === 4) {
        // sitting on the tailgate edge, a nod on every beat
        figure(lx + ss * 2.2, sy - ss * 0.9 + Math.abs(Math.sin(bar * Math.PI)) * m * 0.004, ss * 0.8);
      }
      if (ch === 7) {
        // two figures swaying by the lamp, on the beat
        const cx = lx - m * 0.2;
        figure(cx, sy, m * 0.045, dancer, bar);
        figure(cx + m * 0.14, sy, m * 0.045, dancer, bar + 1);
      }
      carveBelow(sy + m * 0.01, 33 + ch);
    }

    if (ch === 5) {
      // the field: someone small and lost, wandering; the ronin lifts the lamp high
      night(80);
      const sx = w * 0.18, sy = h * 0.8;
      const sxp = w * lerp(0.86, 0.7, u) + Math.sin(t * 0.4) * m * 0.04;
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(sxp, h * 0.62, 3.4); // the stranger
      if (ang === 2) view(sx, sy - m * 0.12, 2.6); // the lamp held up
      if (ang === 3) view(sxp - m * 0.06, h * 0.58, 2.2); // over the stranger's shoulder, the light far off
      hills(h * 0.66, h * 0.06, 13, '#241d1e');
      carveBelow(h * 0.66, 51, m * 0.04);
      suv(ctx, sx - m * 0.08, sy, m * 0.03, PAPER, { open: 1 });
      suv(ctx, sx - m * 0.08, sy, m * 0.028, INK, { open: 1 });
      const lift = smooth(0.15, 0.4, u);
      const swing = Math.sin(bar * Math.PI / 2) * m * 0.02 * lift;
      figure(sx + m * 0.06, sy, m * 0.05);
      lamp(sx + m * 0.08 + swing, sy - m * lerp(0.1, 0.2, lift), m * 0.02, 0.6 + 0.6 * lift);
      // the stranger, wandering, turning toward the light as it rises
      const sway = Math.sin(t * 0.9) * m * 0.003;
      figure(sxp + sway, h * 0.64 - step * 0.5, m * 0.025);
    }

    if (ch === 6) {
      // through the ronin's eyes: sitting in the back of the SUV, looking out of the
      // open tailgate. The lamp hangs from the gate above; someone comes in from the field.
      night(70);
      const near = smooth(0.0, 1, u);
      if (ang === 1 || ang === 3) {
        // and from out in the field: the stranger walking toward the light, one step per beat
        view(w * 0.5, h * 0.6, ang === 1 ? 1.2 : 2.4);
        hills(h * 0.62, h * 0.06, 12, '#241d1e');
        carveBelow(h * 0.66, 61, m * 0.035);
        const cx = w * 0.5;
        suv(ctx, cx - m * 0.1, h * 0.66, m * 0.04, PAPER, { open: 1 });
        suv(ctx, cx - m * 0.1, h * 0.66, m * 0.037, INK, { open: 1 });
        lamp(cx - m * 0.28, h * 0.56, m * 0.02, 1.2);
        figure(cx + lerp(m * 0.5, m * 0.18, near), h * 0.68 - step, m * 0.05);
      } else {
        hills(h * 0.6, h * 0.07, 12, '#241d1e');
        const fx = lerp(w * 0.8, w * 0.52, near), fs = lerp(m * 0.02, m * 0.06, near);
        lamp(w * 0.5, h * 0.2, m * 0.03, 1);
        figure(fx, h * 0.62 + fs * 0.6 - step * near, fs);
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h * 0.1);
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(w * 0.16, h * 0.1); ctx.lineTo(w * 0.12, h * 0.78); ctx.lineTo(0, h); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w, 0); ctx.lineTo(w * 0.84, h * 0.1); ctx.lineTo(w * 0.88, h * 0.78); ctx.lineTo(w, h); ctx.fill();
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, h * 0.1);
        ctx.rect(0, h * 0.8, w, h);
        ctx.clip();
        carve(h * 0.02, h, m * 0.028, m * 0.003, 77, 0.004);
        ctx.restore();
        gouge(w * 0.12, h * 0.78, w * 0.88, h * 0.78, m * 0.004, PAPER, 300);
        gouge(w * 0.16, h * 0.1, w * 0.84, h * 0.1, m * 0.003, PAPER, 301);
        for (const d of [-1, 1]) {
          // the ronin's boots, dangling over the edge, swinging on the beat
          const bx = w * 0.5 + d * m * 0.09, by = h * 0.88 + Math.sin(bar * Math.PI + d) * m * 0.01;
          ctx.fillStyle = PAPER;
          ctx.beginPath();
          ctx.ellipse(bx, by, m * 0.05, m * 0.085, d * 0.12, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#2a2223';
          ctx.beginPath();
          ctx.ellipse(bx, by, m * 0.044, m * 0.078, d * 0.12, 0, TAU);
          ctx.fill();
        }
      }
    }

    if (ch === 8) {
      // the peak: the lamp burns like a sun, rays carved across the whole block; the ronin
      // photographs the two of them, the bulb going on every bar
      night(20);
      const cx = w * 0.5, cy = h * 0.42;
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(cx - m * 0.1, h * 0.7, 2.4);
      if (ang === 2) view(cx + m * 0.12, h * 0.68, 2.8); // the camera side
      if (ang === 3) view(cx, cy, 1.4);
      rays(cx, cy, m * 0.12, m * (0.9 + 0.12 * beat), 60, m * 0.006, 1200, PAPER, t * 0.05);
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(cx, cy, m * (0.11 + 0.015 * beat), 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = INK;
      ctx.fillRect(-w, h * 0.78, w * 3, h);
      carveBelow(h * 0.79, 88);
      figure(cx - m * 0.18, h * 0.8, m * 0.06, dancer, bar);
      figure(cx - m * 0.04, h * 0.8, m * 0.06, dancer, bar + 1);
      const fl = Math.exp(-6 * ((f.bar / 4) % 1)) * 0.6;
      shooter(ctx, cx + m * 0.22, h * 0.8, m * 0.064, PAPER, { dir: -1 });
      shooter(ctx, cx + m * 0.22, h * 0.8, m * 0.058, INK, { dir: -1, flash: fl });
    }

    if (ch === 9) {
      // dawn: the paper shows through again; the lamp is still burning on the tailgate
      const day = smooth(0, 0.7, u);
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = INK;
      ctx.globalAlpha = 1 - day;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      const sx = w * 0.3, sy = h * 0.74, ss = m * 0.03;
      if (ang === 1) view(sx - ss * 3, sy - ss * 2, 2.4);
      else view(w / 2, h / 2, 1 + u * 0.1);
      red(() => {
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.66, h * lerp(0.78, 0.5, day), m * 0.16, 0, TAU);
        ctx.fill();
      });
      hills(h * 0.76, h * 0.12, 9, INK);
      carveBelow(h * 0.78, 55);
      suv(ctx, sx, sy, ss, INK, { open: 1, glass: '#6a5a58' });
      lamp(sx - ss * 4.9, sy - ss * 3.0, ss * 0.5, 0.25);
      walker(ctx, sx - ss * 2, sy - step * 0.3, ss * 0.9, INK);
      walker(ctx, sx - ss * 0.6, sy - step * 0.3, ss * 0.9, INK);
      // birds cut into the morning, one wingbeat per beat
      for (let q = 0; q < 4; q++) {
        const bx = w * (0.4 + q * 0.12) + t * m * 0.02, by = h * (0.25 + 0.05 * Math.sin(q * 2)), fl = Math.sin(bar * Math.PI + q) * m * 0.012;
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.moveTo(bx - m * 0.02, by - fl);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + m * 0.02, by - fl);
        ctx.stroke();
      }
    }
    ctx.restore();

    // a phrase change re-inks the block: a black brayer stripe rolls across in half a beat
    const k16 = f.bar - phrase.i * 16;
    if (ch > 0 && k16 < 0.6) {
      const e = k16 / 0.6, x = lerp(-w * 0.35, w * 1.05, e);
      ctx.fillStyle = INK;
      ctx.fillRect(x, 0, w * 0.3, h);
      gouge(x, 0, x, h, m * 0.004, RED, 999);
    }

    // the edition mark, pencilled in the margin
    const light = ch === 0 || (ch === 1 && ang % 2 === 0) || (ch === 9 && u > 0.4);
    ctx.fillStyle = light ? INK : PAPER;
    ctx.globalAlpha = 0.55;
    ctx.font = `italic ${m * 0.018}px Georgia, serif`;
    ctx.fillText(`${ch + 1}/10`, w * 0.04, h * 0.14);
    ctx.globalAlpha = 1;
  },
};
