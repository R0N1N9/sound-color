// Milkshake — carefree, flirty, a party that bounces on the dembow.
// STYLE: paper cut-out stop-motion on a pink wall; torn edges, drop shadows,
// every piece laid down again by hand on each frame (eights).
// STORY: the ronin drives through a town and stops by a street party, watches
// from the edge with the camera, gets waved in and pulled into the crowd, only
// nods at first, then dances; a partner, a circle round the two of them; up on
// the roof of the SUV with the whole street jumping; sundown on the roof; the
// SUV drives off with the party waving in the mirror.
//   0 the pink wall, a paper sun (title)  1 driving through town     2 pulling up
//   3 watching from the edge, camera up   4 waved over, pulled in    5 just nodding along
//   6 dancing in the crowd                7 a partner                8 the circle
//   9 on the roof, the street jumping (climax)   10 sundown on the roof   11 driving off
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const WALL = '#eaacbb', DEEP = '#9b5e79', CREAM = '#f3e0db', INK = '#2a1420';
const PAPERS = ['#ffd23f', '#3bceac', '#ee4266', '#5e6ad2', '#ff8c42', '#ffffff'];
const MARKS = [0, 0.05, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.66, 0.74, 0.86, 0.94];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];

export default {
  kind: '2d',
  look: { fg: '#fff6f8', accent: '#ffd23f', scrim: '#7a3a58' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(1.2)', type: 'sans', kick: 0.7 },
  acts: [
    { at: 0.055, until: 0.125, text: 'Just passing through town.' },
    { at: 0.135, until: 0.205, text: 'You only stopped for a minute.' },
    { at: 0.215, until: 0.295, text: 'You watch from the edge, camera up.' },
    { at: 0.305, until: 0.385, text: 'Somebody waves you over. You go.' },
    { at: 0.395, until: 0.475, text: 'At first you just nod along.' },
    { at: 0.485, until: 0.565, text: 'Nobody here is keeping score.' },
    { at: 0.575, until: 0.655, text: 'A look, a smile, a step closer.' },
    { at: 0.665, until: 0.735, text: 'The street makes a circle round the two of you.' },
    { at: 0.745, until: 0.855, text: 'Up on the roof. Everybody jumping.' },
    { at: 0.865, until: 0.935, text: 'Sweet, loud, and over too soon.' },
    { at: 0.945, until: 0.995, text: 'The party keeps going in the mirror.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const E = 0.55 + 0.45 * (f.energy ?? 0.7);
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const n = f.n ?? Math.floor(bar);
    const { i: ch, u } = cut(p, MARKS);
    const sh = every(f, CADENCE[ch]);
    const j = (q, amt = 1) => (rnd(q, k) - 0.5) * m * 0.006 * amt;
    const bounce = Math.abs(Math.sin(bar * Math.PI)) * m * 0.012 * E;

    // a piece of paper: torn edge, shadow underneath
    const torn = (pts, fill, seed = 0, shadow = true) => {
      const path = () => {
        ctx.beginPath();
        pts.forEach(([x, y], q) => {
          const nx = pts[(q + 1) % pts.length];
          ctx[q ? 'lineTo' : 'moveTo'](x + j(seed + q), y + j(seed + q + 50));
          for (let r = 1; r < 4; r++) {
            const fr = r / 4;
            ctx.lineTo(lerp(x, nx[0], fr) + (rnd(seed + q * 7 + r, 3) - 0.5) * m * 0.006, lerp(y, nx[1], fr) + (rnd(seed + q * 7 + r, 4) - 0.5) * m * 0.006);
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
    const circle = (x, y, r, fill, seed, q = 12) => torn(Array.from({ length: q }, (_, a) => [x + Math.cos((a / q) * TAU) * r, y + Math.sin((a / q) * TAU) * r]), fill, seed);
    const cutout = (fn, x, y, s, color, ...rest) => {
      ctx.save();
      ctx.translate(m * 0.005, m * 0.007);
      fn(ctx, x, y, s, 'rgb(60 20 40 / 0.3)', ...rest);
      ctx.restore();
      fn(ctx, x + j(x | 0), y + j(y | 0), s, color, ...rest);
    };
    const car = (c, xx, yy, s, col, o) => suv(c, xx, yy, s, col, o);
    // a paper hand seen from behind: back of the hand, four fingers, a thumb, a torn sleeve
    const phand = (x, y, s, side, ang, fill = '#c98a6b', sleeve = INK, grip = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      box(-s * 0.45, s * 0.35, s * 0.9, s * 2.2, sleeve, 1200 + side);
      for (let q = 0; q < 4; q++) {
        const fx = (q - 1.5) * s * 0.25, len = s * (q === 0 || q === 3 ? 0.55 : 0.68) * (1 - grip * 0.55);
        box(fx - s * 0.075, -s * 0.38 - len, s * 0.15, len + s * 0.1, fill, 1240 + q + side * 10);
      }
      torn([[-s * 0.46, -s * 0.42], [s * 0.46, -s * 0.42], [s * 0.42, s * 0.4], [-s * 0.42, s * 0.4]], fill, 1260 + side);
      box(-side * s * 0.5 - s * 0.09, -s * 0.25, s * 0.18, s * 0.5, fill, 1280 + side);
      ctx.restore();
    };
    const confetti = (n0, amount, fall) => {
      for (let q = 0; q < amount; q++) {
        const x = rnd(q, n0) * w, sp = 0.3 + rnd(q, n0 + 1) * 0.5;
        const y = ((rnd(q, n0 + 2) + t * sp * fall) % 1.1) * h - h * 0.05;
        ctx.save();
        ctx.translate(x + Math.sin(t * 2 + q) * m * 0.02, y);
        ctx.rotate(k * 0.7 + q);
        ctx.fillStyle = PAPERS[q % PAPERS.length];
        ctx.fillRect(-m * 0.008, -m * 0.004, m * 0.016, m * 0.008);
        ctx.restore();
      }
    };
    // a confetti cannon: a burst from the bottom corners on each downbeat
    const cannon = (amt = 1) => {
      const age = (bar % 4) / 4;
      if (age > 0.6) return;
      for (let q = 0; q < 40 * amt; q++) {
        const side = q % 2 ? 1 : -1, v = (0.6 + rnd(q, 4) * 0.8) * h, spread = 0.25 + rnd(q, 3) * 0.5;
        const x = side > 0 ? w * 0.02 + Math.sin(spread) * v * age : w * 0.98 - Math.sin(spread) * v * age;
        const y = h - Math.cos(spread) * v * age * 1.6 + h * 1.4 * age * age;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(q + age * 9);
        ctx.fillStyle = PAPERS[q % PAPERS.length];
        ctx.fillRect(-m * 0.01, -m * 0.005, m * 0.02, m * 0.01);
        ctx.restore();
      }
    };
    const wall = (tint = 0) => {
      ctx.fillStyle = mix(WALL, DEEP, tint);
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let q = 0; q < 7; q++) box(w * (q / 7) - w * 0.02, -h * 0.05, w * 0.17, h * 1.1, mix(WALL, q % 2 ? '#df98ab' : '#f0b8c6', 0.6, 0.5), 500 + q * 9);
    };
    const street = (y) => {
      box(-w * 0.05, y, w * 1.1, h - y + h * 0.05, '#5a3348', 900);
      for (let q = 0; q < 6; q++) box(w * (q / 5.5) - w * 0.02, y + h * 0.06, w * 0.08, h * 0.012, CREAM, 920 + q);
    };
    // bunting across the top; the flags jump on the downbeat
    const bunting = (y, sag) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.003;
      ctx.beginPath();
      ctx.moveTo(-10, y);
      ctx.quadraticCurveTo(w / 2, y + sag, w + 10, y);
      ctx.stroke();
      for (let q = 0; q < 14; q++) {
        const fr = (q + 0.5) / 14, x = fr * w;
        const yq = y + sag * (1 - Math.pow(2 * fr - 1, 2)) * 0.5;
        const flick = Math.sin(bar * Math.PI + q) * m * 0.004 + down * m * 0.015 * (q % 2 ? 1 : -1);
        torn([[x - m * 0.02, yq], [x + m * 0.02, yq], [x + flick, yq + m * 0.05]], PAPERS[q % 6], 700 + q);
      }
    };
    const sun = (x, y, r) => {
      circle(x, y, r * (1 + 0.04 * down), '#ffd23f', 10, 16);
      circle(x, y, r * 0.64, '#ff8c42', 30, 14);
    };
    const houses = (scroll, y = 0.22) => {
      const span = w * 0.25, first = Math.floor(scroll / span);
      for (let q = -1; q < 6; q++) {
        const idx = first + q, x = q * span - (scroll % span) + w * 0.04;
        box(x, h * y, w * 0.18, h * 0.32, idx % 2 ? CREAM : '#f7d6dd', 40 + ((idx % 9) + 9) % 9 * 5);
        box(x + w * 0.03, h * (y + 0.05), w * 0.1, h * 0.12, PAPERS[((idx % 5) + 5) % 5 + 1], 60 + ((idx % 7) + 7) % 7 * 5);
      }
    };
    // the crowd: rows of cut-outs dancing on the beat; who: what the ronin in the middle does
    const crowd = (who = 'dance', tint = 0.15) => {
      wall(tint);
      bunting(h * 0.06, h * 0.08);
      street(h * 0.82);
      for (let row = 0; row < 3; row++) {
        const s = m * (0.045 + row * 0.02), y = h * (0.62 + row * 0.13), count = 7 - row;
        for (let q = 0; q < count; q++) {
          const x = w * ((q + 0.5 + (row % 2) * 0.4) / count) + Math.sin(bar * Math.PI / 2 + q) * m * 0.01;
          if (row === 1 && q === Math.floor(count / 2)) {
            if (who === 'dance') cutout(dancer, x, y, s * 1.15, INK, bar);
            else cutout(walker, x, y - (bar % 1 < 0.25 ? m * 0.006 : 0), s * 1.15, INK); // a nod on the beat
          } else cutout(dancer, x, y, s, PAPERS[(q + row * 2) % 5], bar + q * 0.5 + row);
        }
      }
      confetti(5, 40, 0.4);
    };
    // driving: the cab, the wheel, own hands; the town or the party coming up through the glass
    const cab = (near, scroll = 0) => {
      wall(0.1);
      bunting(h * lerp(0.2, 0.06, near), h * 0.08);
      const sc = lerp(0.55, 1, near), cx = w * 0.5;
      if (scroll) houses(scroll, 0.3);
      else for (let q = 0; q < 4; q++) box(cx + (w * (0.06 + q * 0.25) - cx) * sc, h * 0.3, w * 0.16 * sc, h * 0.3 * sc, q % 2 ? CREAM : '#f7d6dd', 40 + q * 5);
      street(h * 0.58);
      if (!scroll) {
        cutout(walker, cx + w * 0.22 * sc, h * 0.6 + bounce, m * 0.05 * sc, '#5e6ad2');
        cutout(walker, cx + w * 0.3 * sc, h * 0.6 + bounce * 0.6, m * 0.046 * sc, '#ee4266');
        cutout(dancer, cx - w * 0.25 * sc, h * 0.6, m * 0.05 * sc, '#3bceac', bar);
      }
      box(-w * 0.05, -h * 0.05, w * 1.1, h * 0.12, '#3a2232', 1100);
      torn([[-w * 0.05, 0], [w * 0.1, 0], [w * 0.2, h * 0.62], [-w * 0.05, h * 0.62]], '#3a2232', 1104);
      torn([[w * 1.05, 0], [w * 0.9, 0], [w * 0.8, h * 0.62], [w * 1.05, h * 0.62]], '#3a2232', 1108);
      box(w * 0.42, h * 0.06, w * 0.16, h * 0.07, '#2a1420', 1112);
      box(w * 0.43, h * 0.07, w * 0.14, h * 0.05, '#f0b8c6', 1113);
      if (scroll < 0) for (let q = 0; q < 3; q++) cutout(dancer, w * (0.45 + q * 0.04), h * 0.115, m * 0.008, PAPERS[q], bar + q); // the party, in the mirror
      torn([[-w * 0.05, h * 0.62], [w * 1.05, h * 0.62], [w * 1.05, h * 1.05], [-w * 0.05, h * 1.05]], '#4a2c3e', 1116);
      box(w * 0.62, h * 0.68, w * 0.12, h * 0.05, PAPERS[n % 5], 1118); // the radio display changes on every beat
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
        const tap = side > 0 ? beat * m * 0.012 : 0;
        phand(wx + Math.cos(a) * R, wy + Math.sin(a) * R - tap, m * 0.1, side, side * 0.5 + turn, '#c98a6b', INK, 0.8);
      }
    };
    const townDrive = () => {
      wall(0.05);
      sun(w * 0.8, h * 0.18, m * 0.1);
      houses(t * w * 0.25);
      street(h * 0.74);
      cutout(car, w * 0.42, h * 0.84 - bounce * 0.4, m * 0.05, '#3a2232', { glass: '#7bd0e0', spin: bar * 3 });
    };
    const arrive = (a) => {
      wall(0.1);
      bunting(h * 0.08, h * 0.1);
      for (let q = 0; q < 4; q++) box(w * (0.06 + q * 0.25), h * 0.22, w * 0.16, h * 0.32, q % 2 ? CREAM : '#f7d6dd', 40 + q * 5);
      for (let q = 0; q < 4; q++) box(w * (0.09 + q * 0.25), h * 0.27, w * 0.1, h * 0.14, PAPERS[q + 1], 60 + q * 5);
      street(h * 0.74);
      const arr = smooth(0, 0.6, a), stopHop = Math.max(0, Math.sin(smooth(0.55, 0.8, a) * Math.PI)) * m * 0.02;
      cutout(car, lerp(-w * 0.3, w * 0.45, arr), h * 0.82 - stopHop, m * 0.05, '#3a2232', { glass: '#7bd0e0', spin: arr * 30 });
      cutout(dancer, w * 0.78, h * 0.76, m * 0.04, '#5e6ad2', bar);
      cutout(dancer, w * 0.86, h * 0.76, m * 0.036, '#ee4266', bar + 0.5);
      cutout(walker, w * 0.94, h * 0.76 + bounce, m * 0.038, '#3bceac');
    };
    // at the edge: the party across the street, the ronin by the SUV with the camera up
    const edge = (fire) => {
      wall(0.12);
      bunting(h * 0.06, h * 0.1);
      street(h * 0.7);
      for (let q = 0; q < 7; q++) cutout(dancer, w * (0.42 + q * 0.085), h * 0.7, m * 0.035, PAPERS[q % 5], bar + q * 0.5);
      cutout(car, w * 0.14, h * 0.92, m * 0.04, '#3a2232', { glass: '#7bd0e0' });
      cutout(shooter, w * 0.3, h * 0.95 - bounce * 0.3, m * 0.06, INK, { dir: 1, flash: fire });
    };
    // through the viewfinder: a paper frame, the crowd inside it; prints drop on the downbeats
    const finder = (fire) => {
      crowd('dance', 0.1);
      ctx.fillStyle = '#1e0f18';
      ctx.beginPath();
      ctx.rect(-10, -10, w + 20, h + 20);
      ctx.rect(w * 0.14, h * 0.14, w * 0.72, h * 0.66);
      ctx.fill('evenodd');
      box(w * 0.47, h * 0.42, w * 0.06, m * 0.005, CREAM, 1300);
      box(w * 0.5 - m * 0.0025, h * 0.42 - m * 0.04, m * 0.005, m * 0.08, CREAM, 1301);
      for (let q = 0; q < 6; q++) box(w * (0.2 + q * 0.1), h * 0.88, w * 0.06, h * 0.03, q <= (n % 6) ? '#ffd23f' : '#5a3348', 1310 + q);
      if (fire > 0.02) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(0.45, fire)})`;
        ctx.fillRect(-10, -10, w + 20, h + 20);
      }
    };
    const prints = () => {
      wall(0.25);
      const count = Math.floor(bar / 4) % 6 + 3;
      for (let q = 0; q < count; q++) {
        const land = q === count - 1 ? smooth(0, 0.4, (bar % 4) / 4) : 1;
        const x = w * (0.2 + rnd(q, 1) * 0.6), y = h * (0.25 + rnd(q, 2) * 0.45) - (1 - land) * h * 0.6;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rnd(q, 3) - 0.5) * 0.6);
        box(-m * 0.12, -m * 0.12, m * 0.24, m * 0.28, '#ffffff', 1400 + q);
        box(-m * 0.1, -m * 0.1, m * 0.2, m * 0.18, PAPERS[q % 5], 1420 + q);
        cutout(dancer, 0, m * 0.07, m * 0.03, INK, q * 3);
        ctx.restore();
      }
    };
    const pull = (pl) => {
      wall(0.05);
      street(h * 0.8);
      cutout(walker, lerp(w * 0.35, w * 0.5, pl), h * 0.86, m * 0.11, INK);
      for (const side of [-1, 1]) {
        for (let q = 0; q < 3; q++) {
          const y = h * (0.42 + q * 0.12), reach = lerp(0.1, 0.32, pl) + 0.03 * Math.sin(bar * Math.PI + q);
          const x0 = side < 0 ? -w * 0.05 : w * 1.05, x1 = side < 0 ? w * reach : w * (1 - reach);
          box(Math.min(x0, x1), y, Math.abs(x1 - x0), m * 0.035, PAPERS[(q + (side > 0 ? 3 : 0)) % 6], 300 + q * 11 + side * 50);
          circle(x1, y + m * 0.017, m * 0.03, PAPERS[(q + (side > 0 ? 3 : 0)) % 6], 360 + q * 11 + side * 50, 8);
        }
      }
      confetti(1, 90, 0.5 + 0.3 * beat);
    };
    const waver = () => {
      // someone at the edge of the crowd, one arm waving on every beat
      wall(0.08);
      bunting(h * 0.06, h * 0.1);
      street(h * 0.82);
      for (let q = 0; q < 6; q++) cutout(dancer, w * (0.08 + q * 0.07), h * 0.84, m * 0.035, PAPERS[q % 5], bar + q * 0.5);
      confetti(3, 30, 0.45);
      const x = w * 0.62, y = h * 0.9 - bounce * 1.5, s = m * 0.09;
      cutout(walker, x, y, s, '#ee4266');
      ctx.save();
      ctx.translate(x + s * 0.3, y - s * 2.2);
      ctx.rotate(Math.PI + 0.5 + Math.sin(bar * Math.PI) * 0.5);
      box(-s * 0.12, 0, s * 0.24, s * 1.3, '#ee4266', 1500);
      circle(0, s * 1.35, s * 0.2, '#c98a6b', 1510, 8);
      ctx.restore();
    };
    const feet = () => {
      // looking down: own paper shoes, tapping, then stepping side to side
      wall(0.3);
      box(-w * 0.05, h * 0.3, w * 1.1, h * 0.8, '#5a3348', 900);
      for (let q = 0; q < 8; q++) box(w * (q / 7.5) - w * 0.02, h * (0.4 + (q % 3) * 0.15), w * 0.06, h * 0.012, CREAM, 940 + q);
      const going = smooth(0.55, 0.7, u) + (ch > 5 ? 1 : 0);
      for (const side of [-1, 1]) {
        const lift = side > 0 ? Math.max(0, 1 - (bar % 1) * 4) * m * 0.04 : going ? Math.max(0, Math.sin(bar * Math.PI + 1)) * m * 0.04 : 0;
        const x = w * 0.5 + side * m * 0.14 + (going ? Math.sin(bar * Math.PI / 2) * m * 0.06 : 0), y = h * 0.62 - lift;
        box(x - m * 0.06, y, m * 0.12, h, INK, 1600 + side);
        torn([[x - m * 0.08, y + m * 0.02], [x + m * 0.08, y + m * 0.02], [x + m * 0.07, y - m * 0.1], [x - m * 0.07, y - m * 0.1]], '#ffffff', 1620 + side);
        box(x - m * 0.07, y + m * 0.0, m * 0.14, m * 0.025, PAPERS[2], 1640 + side);
      }
      confetti(17, 25, 0.3);
    };
    const partner = () => {
      wall(0.3);
      box(-w * 0.05, h * 0.86, w * 1.1, h * 0.2, '#5a3348', 900);
      cutout(dancer, w * 0.5, h * 1.02, m * 0.19, '#ee4266', bar + 1);
      const hs = m * (0.03 + 0.04 * beat) * smooth(0.1, 0.4, u);
      if (hs > 0) {
        const hx = w * 0.5, hy = h * 0.3;
        torn([[hx, hy + hs * 1.2], [hx - hs * 1.3, hy], [hx - hs * 0.9, hy - hs * 0.8], [hx, hy - hs * 0.3], [hx + hs * 0.9, hy - hs * 0.8], [hx + hs * 1.3, hy]], '#ee4266', 800);
      }
      confetti(9, 30, 0.3);
      const sway = Math.sin(bar * Math.PI) * m * 0.03, up = Math.abs(Math.sin(bar * Math.PI)) * m * 0.03;
      phand(w * 0.22 + sway, h * 0.76 - up, m * 0.16, -1, -0.35 + Math.sin(bar * Math.PI) * 0.12);
      phand(w * 0.78 + sway, h * 0.76 - (m * 0.03 - up), m * 0.16, 1, 0.35 + Math.sin(bar * Math.PI) * 0.12);
    };
    const pair = () => {
      wall(0.25);
      bunting(h * 0.05, h * 0.08);
      street(h * 0.84);
      const close = smooth(0, 1, u) * m * 0.05;
      cutout(dancer, w * 0.4 + close, h * 0.88, m * 0.1, INK, bar);
      cutout(dancer, w * 0.6 - close, h * 0.88, m * 0.1, '#ee4266', bar + 1);
      confetti(21, 30, 0.35);
    };
    // the circle: a ring of cut-outs clapping round the two in the middle
    const ring = () => {
      wall(0.35);
      bunting(h * 0.04, h * 0.06);
      torn([[w * 0.05, h * 0.62], [w * 0.95, h * 0.62], [w * 1.05, h * 1.05], [-w * 0.05, h * 1.05]], '#5a3348', 960);
      const people = [];
      for (let q = 0; q < 14; q++) {
        const a = (q / 14) * TAU + t * 0.1;
        people.push([Math.sin(a), Math.cos(a), q]);
      }
      people.sort((a, b) => a[1] - b[1]);
      const center = () => {
        cutout(dancer, w * 0.45, h * 0.8, m * 0.075, INK, bar);
        cutout(dancer, w * 0.55, h * 0.8, m * 0.075, '#ee4266', bar + 1);
      };
      let drawn = false;
      for (const [sx, cz, q] of people) {
        if (!drawn && cz > 0) { center(); drawn = true; }
        const x = w * 0.5 + sx * w * 0.38, y = h * (0.8 + cz * 0.12), s = m * (0.05 + cz * 0.012);
        const clap = q % 2 === n % 2 ? bounce : 0;
        cutout(walker, x, y - clap, s, PAPERS[q % 5]);
      }
      if (!drawn) center();
      cannon(E);
    };
    const roof = (sink = 0, who = 'dance') => {
      wall(0.45 + sink * 0.2);
      sun(w * 0.78, lerp(h * 0.3, h * 0.6, sink), m * 0.16);
      bunting(h * 0.06, h * 0.12);
      street(h * 0.8);
      for (let q = 0; q < 10; q++) {
        const x = w * (q / 9.5), side = Math.abs(x - w * 0.45) > w * 0.16;
        const jump = (q + n) % 2 ? bounce * (who === 'dance' ? 2 : 0.8) : 0;
        if (side) cutout(dancer, x, h * 0.9 - jump, m * 0.035, PAPERS[q % 5], bar + q);
      }
      const sx = w * 0.45, sy = h * 0.88, s = m * 0.05;
      cutout(car, sx, sy, s, '#3a2232', { glass: '#7bd0e0', lights: sink });
      if (who === 'dance') {
        cutout(dancer, sx - s * 1.8, sy - s * 4.5 - bounce * 0.6, m * 0.05, INK, bar);
        cutout(dancer, sx + s * 0.4, sy - s * 4.5 - bounce * 0.4, m * 0.048, '#ee4266', bar + 1);
      } else {
        // sitting on the roof, side by side, legs over the windscreen
        for (const [dx, c] of [[-1.4, INK], [0, '#ee4266']]) {
          const x = sx + s * dx, y = sy - s * 3.9;
          torn([[x - s * 0.4, y], [x - s * 0.3, y - s * 1.6], [x + s * 0.3, y - s * 1.6], [x + s * 0.5, y]], c, 1700 + dx * 10);
          if (c === INK) torn([[x - s * 0.9, y - s * 1.55], [x, y - s * 2.2], [x + s * 0.9, y - s * 1.55]], c, 1710);
          else circle(x, y - s * 1.95, s * 0.35, c, 1720, 8);
          box(x + s * 0.3, y - s * 0.2, s * 0.25, s * (1 + Math.sin(bar * Math.PI / 2 + dx) * 0.15), c, 1730 + dx * 10);
        }
      }
    };
    const roofPov = () => {
      // looking down off the roof: the crowd's faces and hands up, jumping with you
      wall(0.4);
      box(-w * 0.05, -h * 0.05, w * 1.1, h * 1.1, '#5a3348', 980);
      for (let row = 0; row < 3; row++) for (let q = 0; q < 6; q++) {
        const x = w * ((q + 0.5 + (row % 2) * 0.5) / 6), y = h * (0.25 + row * 0.25) - ((q + row + n) % 2 ? bounce * 2.5 : 0);
        circle(x, y, m * 0.06, PAPERS[(q + row) % 5], 1800 + row * 10 + q, 10);
        for (const sd of [-1, 1]) box(x + sd * m * 0.07 - m * 0.015, y - m * 0.12, m * 0.03, m * 0.1, PAPERS[(q + row) % 5], 1850 + row * 10 + q + sd);
      }
      box(-w * 0.05, h * 0.86, w * 1.1, h * 0.2, '#3a2232', 1900); // the roof rack's edge under you
      cannon(E);
    };
    const leave = (go) => {
      wall(0.55);
      sun(w * 0.78, h * 0.62, m * 0.16);
      bunting(h * 0.06, h * 0.12);
      street(h * 0.78);
      for (let q = 0; q < 6; q++) {
        const x = w * (0.08 + q * 0.07);
        cutout(walker, x, h * 0.86 - ((q + n) % 2 ? bounce : 0), m * 0.035, PAPERS[q % 5]);
      }
      cutout(car, lerp(w * 0.5, w * 1.3, go), h * 0.9, m * 0.05, '#3a2232', { glass: '#7bd0e0', lights: 1, spin: go * 40 });
    };

    // a framing: zoom on a point of the wall, pushing in through the shot, sliding in on the cut
    const cam = (z, fx, fy, fn) => {
      const zz = Math.max(1, z) * (1 + 0.1 * sh.u) * (1 + 0.07 * sh.hit);
      const half = 0.5 / zz;
      const cx = clamp(fx + Math.sin(t * 0.5) * 0.03, half, 1 - half), cy = clamp(fy + Math.cos(t * 0.4) * 0.02, half, 1 - half);
      ctx.save();
      ctx.translate(w / 2 + (sh.i % 2 ? 1 : -1) * sh.hit * w * 0.03, h / 2);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w, -cy * h);
      fn();
      ctx.restore();
    };
    const view = (list) => list[((sh.i % list.length) + list.length) % list.length]();
    const fire = Math.floor(bar / 4) % 2 ? down * 0.45 : 0;

    ctx.fillStyle = WALL;
    ctx.fillRect(0, 0, w, h);

    if (ch === 0) cam(lerp(1.15, 1, u), 0.6, 0.5, () => {
      wall();
      sun(w * 0.7, lerp(h * 0.85, h * 0.32, smooth(0, 0.8, u)), m * 0.14);
      bunting(h * 0.08, h * 0.1);
      street(h * 0.8);
    });
    if (ch === 1) view([
      () => cam(1, 0.5, 0.5, townDrive),
      () => cam(1, 0.5, 0.5, () => cab(1, t * w * 0.3)),
      () => cam(2.2, 0.42, 0.75, townDrive),
      () => cam(1.7, 0.5, 0.72, townDrive),
    ]);
    if (ch === 2) view([
      () => cam(1, 0.5, 0.5, () => cab(smooth(0, 1, u))),
      () => cam(1.05, 0.5, 0.55, () => arrive(sh.u)),
      () => cam(2.2, 0.85, 0.65, () => arrive(1)),
      () => cam(1.8, 0.45, 0.75, () => arrive(sh.u)),
    ]);
    if (ch === 3) view([
      () => cam(1.05, 0.5, 0.55, () => edge(fire)),
      () => cam(1, 0.5, 0.5, () => finder(fire)),
      () => cam(2.3, 0.3, 0.75, () => edge(fire)),
      () => cam(1, 0.5, 0.5, prints),
    ]);
    if (ch === 4) view([
      () => cam(1, 0.5, 0.5, waver),
      () => cam(1.05, 0.5, 0.55, () => pull(smooth(0, 1, u))),
      () => cam(2, 0.5, 0.65, () => pull(smooth(0, 1, u))),
      () => cam(1.6, 0.5, 0.45, waver),
    ]);
    if (ch === 5) {
      const who = u > 0.6 ? 'dance' : 'nod';
      view([
        () => cam(1.05, 0.5, 0.6, () => crowd(who)),
        () => cam(2.4, 0.5, 0.68, () => crowd(who)),
        () => cam(1, 0.5, 0.5, feet),
        () => cam(2, 0.2, 0.7, () => crowd(who)),
      ]);
    }
    if (ch === 6) view([
      () => cam(1.05, 0.5, 0.6, () => crowd()),
      () => cam(1, 0.5, 0.5, feet),
      () => cam(2.2, 0.5, 0.66, () => crowd()),
      () => cam(1.7, 0.8, 0.7, () => crowd()),
    ]);
    if (ch === 7) view([
      () => cam(1, 0.5, 0.5, partner),
      () => cam(1.05, 0.5, 0.6, pair),
      () => cam(2.2, 0.6, 0.6, pair),
      () => cam(2.2, 0.4, 0.6, pair),
    ]);
    if (ch === 8) view([
      () => cam(1.05, 0.5, 0.6, ring),
      () => cam(2, 0.5, 0.65, ring),
      () => cam(1, 0.5, 0.5, partner),
      () => cam(1.6, 0.25, 0.75, ring),
    ]);
    if (ch === 9) view([
      () => cam(1.05, 0.5, 0.55, () => roof()),
      () => cam(1, 0.5, 0.5, roofPov),
      () => cam(2.3, 0.44, 0.64, () => roof()),
      () => cam(1.8, 0.2, 0.75, () => roof()),
    ]);
    if (ch === 10) view([
      () => cam(1.05, 0.5, 0.55, () => roof(u, 'sit')),
      () => cam(2.3, 0.44, 0.66, () => roof(u, 'sit')),
      () => cam(1, 0.5, 0.5, prints),
    ]);
    if (ch === 11) view([
      () => cam(1, 0.5, 0.5, () => leave(sh.u)),
      () => cam(1, 0.5, 0.5, () => cab(1, -1)),
    ]);

    // confetti thickens with the song; bursts on the downbeat through the climax
    if (ch >= 6 && ch <= 9) confetti(31, ch === 9 ? 80 : 30, 0.4 + 0.3 * beat);
    if (ch === 9) cannon(E);
    if (ch >= 10) confetti(41, 24, 0.2);
    // a fresh sheet of paper is pulled across at each phrase change
    const pb = f.pu * 16;
    if (pb < 1.3 && ch > 0) {
      const x = lerp(-w * 1.1, w * 1.1, smooth(0, 1.3, pb));
      torn([[x, -h * 0.05], [x + w * 0.4, -h * 0.05], [x + w * 0.35, h * 1.05], [x - w * 0.05, h * 1.05]], PAPERS[f.ph % 6], 2000 + (f.ph % 9));
    }
  },
};
