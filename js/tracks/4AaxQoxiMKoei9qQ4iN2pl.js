// Milkshake — carefree, flirty, a party that bounces on the dembow.
// STYLE: paper cut-out stop-motion on a pink wall; torn edges, drop shadows,
// every piece laid down again by hand on each frame (eights).
// STORY: the SUV rolls up to a street party, confetti flies, the ronin gets
// pulled in, dances with a cut-out crowd, and ends up dancing on the roof.
//   0 the pink wall, a paper sun (title)   1 the SUV pulls up
//   2 confetti, hands reach in             3 dancing in the crowd
//   4 close: two dancers face to face      5 on the roof of the SUV, the whole street below
// First person: shot 1 opens behind the wheel, paper hands on a paper wheel, the party
// coming up through the windscreen, then cuts outside as the SUV pulls in. Shot 4 is the
// dance partner seen through the ronin's eyes, the ronin's own hands up in front.
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const WALL = '#eaacbb', DEEP = '#9b5e79', CREAM = '#f3e0db', INK = '#2a1420';
const PAPERS = ['#ffd23f', '#3bceac', '#ee4266', '#5e6ad2', '#ff8c42', '#ffffff'];
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#fff6f8', accent: '#ffd23f', scrim: '#7a3a58' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(1.2)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You only stopped for a minute.' },
    { at: 0.32, until: 0.47, text: 'Somebody waves you over. You go.' },
    { at: 0.48, until: 0.63, text: 'Nobody here is keeping score.' },
    { at: 0.64, until: 0.81, text: 'A look, a smile, a step closer.' },
    { at: 0.84, until: 0.97, text: 'Sweet, loud, and over too soon. Stay up here a while.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const j = (n, amt = 1) => (rnd(n, k) - 0.5) * m * 0.006 * amt;
    const bounce = Math.abs(Math.sin(bar * Math.PI)) * m * 0.012;

    // a piece of paper: torn edge, shadow underneath
    const torn = (pts, fill, seed = 0, shadow = true) => {
      const path = () => {
        ctx.beginPath();
        pts.forEach(([x, y], n) => {
          const nx = pts[(n + 1) % pts.length];
          ctx[n ? 'lineTo' : 'moveTo'](x + j(seed + n), y + j(seed + n + 50));
          // ragged points along each edge
          for (let q = 1; q < 4; q++) {
            const f = q / 4;
            ctx.lineTo(lerp(x, nx[0], f) + (rnd(seed + n * 7 + q, 3) - 0.5) * m * 0.006, lerp(y, nx[1], f) + (rnd(seed + n * 7 + q, 4) - 0.5) * m * 0.006);
          }
        });
        ctx.closePath();
      };
      if (shadow) {
        ctx.save();
        ctx.translate(m * 0.006, m * 0.008);
        ctx.fillStyle = 'rgb(60 20 40 / 0.28)';
        path();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = fill;
      path();
      ctx.fill();
    };
    const box = (x, y, bw, bh, fill, seed) => torn([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], fill, seed);
    const circle = (x, y, r, fill, seed, n = 12) => torn(Array.from({ length: n }, (_, q) => [x + Math.cos((q / n) * TAU) * r, y + Math.sin((q / n) * TAU) * r]), fill, seed);
    // a cut-out figure with shadow (the paper silhouette idea applied to the kit's walker/dancer)
    const cutout = (fn, x, y, s, color, ...rest) => {
      ctx.save();
      ctx.translate(m * 0.005, m * 0.007);
      fn(ctx, x, y, s, 'rgb(60 20 40 / 0.3)', ...rest);
      ctx.restore();
      fn(ctx, x + j(x | 0), y + j(y | 0), s, color, ...rest);
    };
    // a paper hand seen from behind: back of the hand, four fingers, a thumb, a torn sleeve
    const phand = (x, y, s, side, ang, fill = '#c98a6b', sleeve = INK, grip = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      box(-s * 0.45, s * 0.35, s * 0.9, s * 2.2, sleeve, 1200 + side);
      for (let n = 0; n < 4; n++) {
        const fx = (n - 1.5) * s * 0.25, len = s * (n === 0 || n === 3 ? 0.55 : 0.68) * (1 - grip * 0.55);
        box(fx - s * 0.075, -s * 0.38 - len, s * 0.15, len + s * 0.1, fill, 1240 + n + side * 10);
      }
      torn([[-s * 0.46, -s * 0.42], [s * 0.46, -s * 0.42], [s * 0.42, s * 0.4], [-s * 0.42, s * 0.4]], fill, 1260 + side);
      box(-side * s * 0.5 - s * 0.09, -s * 0.25, s * 0.18, s * 0.5, fill, 1280 + side);
      ctx.restore();
    };
    const confetti = (n0, amount, fall) => {
      for (let n = 0; n < amount; n++) {
        const x = rnd(n, n0) * w, sp = 0.3 + rnd(n, n0 + 1) * 0.5;
        const y = ((rnd(n, n0 + 2) + t * sp * fall) % 1.1) * h - h * 0.05;
        const a = k * 0.7 + n;
        ctx.save();
        ctx.translate(x + Math.sin(t * 2 + n) * m * 0.02, y);
        ctx.rotate(a);
        ctx.fillStyle = PAPERS[n % PAPERS.length];
        ctx.fillRect(-m * 0.008, -m * 0.004, m * 0.016, m * 0.008);
        ctx.restore();
      }
    };
    const wall = (tint = 0) => {
      ctx.fillStyle = mix(WALL, DEEP, tint);
      ctx.fillRect(0, 0, w, h);
      // pasted strips of a darker pink, overlapping
      for (let n = 0; n < 7; n++) box(w * (n / 7) - w * 0.02, -h * 0.05, w * 0.17, h * 1.1, mix(WALL, n % 2 ? '#df98ab' : '#f0b8c6', 0.6, 0.5), 500 + n * 9);
    };
    const street = (y) => {
      box(-w * 0.05, y, w * 1.1, h - y + h * 0.05, '#5a3348', 900);
      for (let n = 0; n < 6; n++) box(w * (n / 5.5) - w * 0.02, y + h * 0.06, w * 0.08, h * 0.012, CREAM, 920 + n);
    };
    // bunting across the top
    const bunting = (y, sag) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.003;
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.quadraticCurveTo(w / 2, y + sag, w + 10, y);
      ctx.stroke();
      for (let n = 0; n < 14; n++) {
        const f = (n + 0.5) / 14, x = f * w, yy = y + sag * 4 * f * (1 - f) * 0.5 + sag * 0.0;
        const yq = y + (sag) * (1 - Math.pow(2 * f - 1, 2)) * 0.5;
        torn([[x - m * 0.02, yq], [x + m * 0.02, yq], [x, yq + m * 0.05 + Math.sin(bar * Math.PI + n) * m * 0.004]], PAPERS[n % 6], 700 + n);
        void yy;
      }
    };

    if (shot === 0) {
      // the wall, a paper sun sliding up, letters of colour stuck on one by one
      wall();
      const sun = smooth(0, 0.8, u);
      circle(w * 0.7, lerp(h * 0.85, h * 0.32, sun), m * 0.14, '#ffd23f', 10, 16);
      circle(w * 0.7, lerp(h * 0.85, h * 0.32, sun), m * 0.09, '#ff8c42', 30, 14);
      bunting(h * 0.08, h * 0.1);
      street(h * 0.8);
    }

    if (shot === 1 && u < 0.42) {
      // first person behind the wheel: the street party coming up through the windscreen
      const near = smooth(0, 0.42, u);
      wall(0.1);
      bunting(h * lerp(0.2, 0.06, near), h * 0.08);
      const sc = lerp(0.55, 1, near), cx = w * 0.5;
      for (let n = 0; n < 4; n++) box(cx + (w * (0.06 + n * 0.25) - cx) * sc, h * 0.3, w * 0.16 * sc, h * 0.3 * sc, n % 2 ? CREAM : '#f7d6dd', 40 + n * 5);
      street(h * 0.58);
      cutout(walker, cx + w * 0.22 * sc, h * 0.6 + bounce, m * 0.05 * sc, '#5e6ad2');
      cutout(walker, cx + w * 0.3 * sc, h * 0.6 + bounce * 0.6, m * 0.046 * sc, '#ee4266');
      cutout(dancer, cx - w * 0.25 * sc, h * 0.6, m * 0.05 * sc, '#3bceac', bar);
      // the cab: roof edge, pillars, mirror, a paper dashboard
      box(-w * 0.05, -h * 0.05, w * 1.1, h * 0.12, '#3a2232', 1100);
      torn([[-w * 0.05, 0], [w * 0.1, 0], [w * 0.2, h * 0.62], [-w * 0.05, h * 0.62]], '#3a2232', 1104);
      torn([[w * 1.05, 0], [w * 0.9, 0], [w * 0.8, h * 0.62], [w * 1.05, h * 0.62]], '#3a2232', 1108);
      box(w * 0.42, h * 0.06, w * 0.16, h * 0.07, '#2a1420', 1112);
      box(w * 0.43, h * 0.07, w * 0.14, h * 0.05, '#f0b8c6', 1113);
      torn([[-w * 0.05, h * 0.62], [w * 1.05, h * 0.62], [w * 1.05, h * 1.05], [-w * 0.05, h * 1.05]], '#4a2c3e', 1116);
      box(w * 0.62, h * 0.68, w * 0.12, h * 0.05, '#7bd0e0', 1118);
      // the wheel, held at ten and two, turning a touch on the beat
      const wx = w * 0.36, wy = h * 0.92, R = m * 0.3, turn = Math.sin(bar * Math.PI / 2) * 0.06;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(turn);
      ctx.strokeStyle = 'rgb(60 20 40 / 0.3)';
      ctx.lineWidth = m * 0.05;
      ctx.beginPath(); ctx.arc(m * 0.006, m * 0.008, R, Math.PI, TAU); ctx.stroke();
      ctx.strokeStyle = '#1e0f18';
      ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, TAU); ctx.stroke();
      box(-R, -m * 0.02, R * 2, m * 0.04, '#1e0f18', 1120);
      circle(0, 0, m * 0.06, '#2a1420', 1122, 10);
      ctx.restore();
      for (const side of [-1, 1]) {
        const a = -Math.PI / 2 + side * 0.85 + turn;
        phand(wx + Math.cos(a) * R, wy + Math.sin(a) * R, m * 0.1, side, side * 0.5 + turn, '#c98a6b', INK, 0.8);
      }
    }

    if (shot === 1 && u >= 0.42) {
      // the SUV rolls in from the left on a cut-out street, stops with a hop
      wall(0.1);
      bunting(h * 0.08, h * 0.1);
      for (let n = 0; n < 4; n++) box(w * (0.06 + n * 0.25), h * 0.22, w * 0.16, h * 0.32, n % 2 ? CREAM : '#f7d6dd', 40 + n * 5);
      for (let n = 0; n < 4; n++) box(w * (0.09 + n * 0.25), h * 0.27, w * 0.1, h * 0.14, PAPERS[n + 1], 60 + n * 5);
      street(h * 0.74);
      const arrive = smooth(0, 0.6, u), stopHop = Math.max(0, Math.sin(smooth(0.55, 0.8, u) * Math.PI)) * m * 0.02;
      const x = lerp(-w * 0.3, w * 0.45, arrive);
      cutout((c, xx, yy, s, col, o) => suv(c, xx, yy, s, col, o), x, h * 0.82 - stopHop, m * 0.05, '#3a2232', { glass: '#7bd0e0', spin: arrive * 30 });
      // two cut-out partygoers on the pavement turn to look
      cutout(walker, w * 0.78, h * 0.76 + bounce, m * 0.04, '#5e6ad2');
      cutout(walker, w * 0.86, h * 0.76 + bounce * 0.6, m * 0.036, '#ee4266');
    }

    if (shot === 2) {
      // confetti bursts; paper hands reach in from both sides and pull the ronin forward
      wall(0.05);
      const pull = smooth(0.2, 0.9, u);
      street(h * 0.8);
      cutout(walker, lerp(w * 0.35, w * 0.5, pull), h * 0.86, m * 0.11, INK);
      for (const side of [-1, 1]) {
        for (let n = 0; n < 3; n++) {
          const y = h * (0.42 + n * 0.12), reach = lerp(0.1, 0.32, pull) + 0.02 * Math.sin(bar * Math.PI + n);
          const x0 = side < 0 ? -w * 0.05 : w * 1.05, x1 = side < 0 ? w * reach : w * (1 - reach);
          box(Math.min(x0, x1), y, Math.abs(x1 - x0), m * 0.035, PAPERS[(n + (side > 0 ? 3 : 0)) % 6], 300 + n * 11 + side * 50);
          circle(x1, y + m * 0.017, m * 0.03, PAPERS[(n + (side > 0 ? 3 : 0)) % 6], 360 + n * 11 + side * 50, 8);
        }
      }
      confetti(1, 90, 0.5 + 0.3 * beat);
    }

    if (shot === 3) {
      // the crowd: rows of cut-outs dancing on the beat, the ronin in the middle row
      wall(0.15);
      bunting(h * 0.06, h * 0.08);
      street(h * 0.82);
      for (let row = 0; row < 3; row++) {
        const s = m * (0.045 + row * 0.02), y = h * (0.62 + row * 0.13), count = 7 - row;
        for (let n = 0; n < count; n++) {
          const x = w * ((n + 0.5 + (row % 2) * 0.4) / count) + Math.sin(bar * Math.PI / 2 + n) * m * 0.01;
          if (row === 1 && n === Math.floor(count / 2)) cutout(dancer, x, y, s * 1.15, INK, bar);
          else cutout(dancer, x, y, s, PAPERS[(n + row * 2) % 5], bar + n * 0.5 + row);
        }
      }
      confetti(5, 50, 0.4);
    }

    if (shot === 4) {
      // first person: the partner face to face, the ronin's own paper hands up on the beat
      wall(0.3);
      box(-w * 0.05, h * 0.86, w * 1.1, h * 0.2, '#5a3348', 900);
      const near = smooth(0, 0.6, u);
      cutout(dancer, w * 0.5, h * 1.02, m * lerp(0.17, 0.21, near), '#ee4266', bar + 1);
      const hs = m * (0.03 + 0.04 * beat) * smooth(0.2, 0.5, u);
      if (hs > 0) {
        const hx = w * 0.5, hy = h * 0.3;
        torn([[hx, hy + hs * 1.2], [hx - hs * 1.3, hy], [hx - hs * 0.9, hy - hs * 0.8], [hx, hy - hs * 0.3], [hx + hs * 0.9, hy - hs * 0.8], [hx + hs * 1.3, hy]], '#ee4266', 800);
      }
      confetti(9, 30, 0.3);
      const sway = Math.sin(bar * Math.PI) * m * 0.03, up = Math.abs(Math.sin(bar * Math.PI)) * m * 0.03;
      phand(w * 0.22 + sway, h * 0.76 - up, m * 0.16, -1, -0.35 + Math.sin(bar * Math.PI) * 0.12);
      phand(w * 0.78 + sway, h * 0.76 - (m * 0.03 - up), m * 0.16, 1, 0.35 + Math.sin(bar * Math.PI) * 0.12);
    }

    if (shot === 5) {
      // up on the roof of the SUV, the street of cut-outs below, the paper sun going down
      wall(0.45);
      const sink = smooth(0, 1, u);
      circle(w * 0.78, lerp(h * 0.3, h * 0.55, sink), m * 0.16, '#ff8c42', 10, 16);
      bunting(h * 0.06, h * 0.12);
      street(h * 0.8);
      for (let n = 0; n < 10; n++) {
        const x = w * (n / 9.5), side = Math.abs(x - w * 0.45) > w * 0.16;
        if (side) cutout(dancer, x, h * 0.9, m * 0.035, PAPERS[n % 5], bar + n);
      }
      const sx = w * 0.45, sy = h * 0.88, s = m * 0.05;
      cutout((c, xx, yy, ss, col, o) => suv(c, xx, yy, ss, col, o), sx, sy, s, '#3a2232', { glass: '#7bd0e0' });
      cutout(dancer, sx - s * 1.5, sy - s * 4.5 - bounce * 0.4, m * 0.05, INK, bar);
      confetti(13, 70, 0.35 + 0.2 * beat);
    }
  },
};
