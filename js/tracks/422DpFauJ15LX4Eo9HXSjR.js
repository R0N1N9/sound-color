// From the Gutter — coming up from nothing and saying so out loud; hungry, proud.
// STYLE: a street mural. Spray paint on raw concrete: overspray halos, drips,
// hard white strokes on black, one red. Drawn on twelves.
// STORY: at night the ronin pulls the SUV up to a blank wall with a boot full
// of cans and paints, stroke by stroke, a figure climbing out of a storm drain
// toward the light. By morning the wall is theirs; one photograph, then gone.
//   0 the gutter, rain running into the grate (title)   1 the wall, the SUV, the cans
//   2 POV: their own hand spraying the first stroke        3 the mural grows; small figure at its foot
//   4 dawn: a photograph of the finished wall               5 driving off; the gutter holds the colours now
import { rnd, walker, suv, shooter, smooth, lerp, cut, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const K = '#08070c', CON = '#2a292e', CON2 = '#35353a', W = '#f8f8f9', RED = '#e2402f', GREY = '#d4d3d6';

// one spray stroke: a hard core with a soft overspray halo, and a drip or two
function spray(ctx, pts, width, color, seed, grow = 1) {
  const n = Math.max(2, Math.floor(pts.length * grow));
  if (n < 2) return;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [wid, a] of [[width * 2.6, 0.12], [width * 1.6, 0.25], [width, 1]]) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = a;
    ctx.lineWidth = wid;
    ctx.beginPath();
    for (let i = 0; i < n; i++) ctx[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  for (let d = 0; d < 3; d++) {
    const k = Math.floor(rnd(d, seed) * (n - 1));
    const [x, y] = pts[k];
    ctx.fillRect(x - width * 0.12, y, width * 0.24, width * (1.5 + 4 * rnd(d, seed + 1)) * grow);
  }
}

// the mural itself: a figure hauling itself up out of a grate toward a sun
function mural(ctx, cx, base, S, grow) {
  const g = (a, b) => smooth(a, b, grow);
  // the grate it climbs from
  spray(ctx, [[cx - S * 0.5, base], [cx + S * 0.5, base]], S * 0.05, W, 1, g(0, 0.15));
  for (let i = 0; i < 6; i++) spray(ctx, [[cx - S * 0.4 + i * S * 0.16, base], [cx - S * 0.4 + i * S * 0.16, base + S * 0.12]], S * 0.025, W, 10 + i, g(0.05, 0.2));
  // the climber: arms up over the edge, head and hat, then the body
  spray(ctx, [[cx - S * 0.35, base - S * 0.05], [cx - S * 0.2, base - S * 0.35], [cx - S * 0.05, base - S * 0.55]], S * 0.06, W, 20, g(0.15, 0.35));
  spray(ctx, [[cx + S * 0.35, base - S * 0.05], [cx + S * 0.22, base - S * 0.4], [cx + S * 0.08, base - S * 0.6]], S * 0.06, W, 21, g(0.2, 0.4));
  spray(ctx, [[cx - S * 0.22, base - S * 0.62], [cx, base - S * 0.78], [cx + S * 0.22, base - S * 0.62], [cx - S * 0.22, base - S * 0.62]], S * 0.05, W, 22, g(0.35, 0.5));
  spray(ctx, [[cx, base - S * 0.6], [cx, base + S * 0.02]], S * 0.12, W, 23, g(0.45, 0.6));
  // the sun it reaches for, in the one red can
  const sun = g(0.6, 0.85);
  if (sun > 0) {
    const pts = [];
    for (let i = 0; i <= 40; i++) pts.push([cx + Math.cos((i / 40) * TAU) * S * 0.26, base - S * 1.15 + Math.sin((i / 40) * TAU) * S * 0.26]);
    spray(ctx, pts, S * 0.05, RED, 30, sun);
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * TAU;
      spray(ctx, [[cx + Math.cos(a) * S * 0.34, base - S * 1.15 + Math.sin(a) * S * 0.34], [cx + Math.cos(a) * S * 0.48, base - S * 1.15 + Math.sin(a) * S * 0.48]], S * 0.03, RED, 40 + r, g(0.75, 0.95));
    }
  }
}

export default {
  kind: '2d',
  look: { fg: '#f8f8f9', accent: '#e2402f', scrim: '#08070c' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.1)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nobody hands you a wall. You find one.' },
    { at: 0.32, until: 0.47, text: 'First stroke. No going back from it.' },
    { at: 0.48, until: 0.63, text: 'Everything you came up through, put it up there.' },
    { at: 0.64, until: 0.81, text: 'Morning. The whole street can see it now.' },
    { at: 0.84, until: 0.97, text: 'Same gutter. Different light in it.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const wall = (top = 0, light = 0) => {
      ctx.fillStyle = CON;
      ctx.fillRect(0, top, w, h);
      for (let k = 0; k < 140; k++) {
        ctx.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * rnd(k, 3) + light * 0.04})`;
        ctx.fillRect(rnd(k, 1) * w, top + rnd(k, 2) * (h - top), m * 0.06 * rnd(k, 4), 2);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += w / 6) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    };
    const street = (y) => {
      ctx.fillStyle = K;
      ctx.fillRect(0, y, w, h - y);
      ctx.fillStyle = CON2;
      ctx.fillRect(0, y, w, h * 0.012);
    };

    if (shot === 0) {
      // the gutter, close: water running over the kerb and into the grate
      ctx.fillStyle = K;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = CON;
      ctx.fillRect(0, 0, w, h * 0.42);
      ctx.fillStyle = CON2;
      ctx.fillRect(0, h * 0.4, w, h * 0.04);
      const gx = w * 0.5, gy = h * 0.66;
      ctx.fillStyle = '#121117';
      ctx.fillRect(gx - m * 0.32, gy - m * 0.1, m * 0.64, m * 0.2);
      ctx.fillStyle = K;
      for (let i = 0; i < 9; i++) ctx.fillRect(gx - m * 0.29 + i * m * 0.07, gy - m * 0.08, m * 0.035, m * 0.16);
      ctx.fillStyle = 'rgba(212,211,214,0.5)';
      for (let k = 0; k < 50; k++) {
        const x = rnd(k, 1) * w, y = h * 0.46 + ((rnd(k, 2) + t * 0.2) % 1) * h * 0.18;
        const pull = (gx - x) * smooth(0.5, 1, (y - h * 0.46) / (h * 0.18)) * 0.5;
        ctx.fillRect(x + pull, y, m * 0.03, 2);
      }
      // a street lamp's reflection in the wet
      ctx.fillStyle = 'rgba(248,248,249,0.12)';
      ctx.beginPath();
      ctx.ellipse(w * 0.25, h * 0.86, m * 0.1, m * 0.025, 0, 0, TAU);
      ctx.fill();
    }

    if (shot === 1) {
      // the wall at night, a lamp; the SUV backs up, boot open, cans inside
      wall(0);
      street(h * 0.78);
      const g = ctx.createRadialGradient(w * 0.7, h * 0.1, 0, w * 0.7, h * 0.1, m * 0.8);
      g.addColorStop(0, 'rgba(255,240,210,0.22)');
      g.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const back = smooth(0, 0.5, u);
      suv(ctx, lerp(w * 1.2, w * 0.74, back), h * 0.88, m * 0.05, K, { glass: CON2, open: smooth(0.5, 0.7, u), dir: 1 });
      if (u > 0.6) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = c === 2 ? RED : W;
          ctx.fillRect(w * 0.74 - m * 0.26 + c * m * 0.03, h * 0.88 - m * 0.13, m * 0.018, m * 0.05);
        }
        walker(ctx, w * 0.42, h * 0.88, m * 0.06, K);
      }
    }

    if (shot === 2) {
      // POV: the ronin's own gloved hand and can, close to the concrete, the first stroke
      wall(0, 0.5);
      const grow = smooth(0.05, 0.95, u);
      const pts = [];
      for (let i = 0; i <= 30; i++) pts.push([w * (0.12 + 0.7 * i / 30), h * (0.6 - 0.25 * Math.sin((i / 30) * Math.PI * 0.9))]);
      spray(ctx, pts, m * 0.07, W, 5, grow);
      const tip = pts[Math.min(30, Math.floor(grow * 30))];
      // the mist off the nozzle
      for (let k = 0; k < 40; k++) {
        ctx.fillStyle = `rgba(248,248,249,${0.25 * rnd(k, Math.floor(t * 12))})`;
        ctx.fillRect(tip[0] + (rnd(k, 1) - 0.5) * m * 0.14, tip[1] + (rnd(k, 2) - 0.5) * m * 0.14, 3, 3);
      }
      // the can and the hand holding it, coming in from the bottom right
      ctx.save();
      ctx.translate(tip[0] + m * 0.12, tip[1] + m * 0.2);
      ctx.rotate(-0.5);
      ctx.fillStyle = GREY;
      ctx.fillRect(-m * 0.045, -m * 0.16, m * 0.09, m * 0.24);
      ctx.fillStyle = RED;
      ctx.fillRect(-m * 0.045, -m * 0.06, m * 0.09, m * 0.04);
      ctx.fillStyle = K;
      ctx.fillRect(-m * 0.02, -m * 0.2, m * 0.04, m * 0.04);
      ctx.fillStyle = '#111016';
      ctx.beginPath();
      ctx.ellipse(m * 0.02, m * 0.02, m * 0.08, m * 0.06, 0.2, 0, TAU);
      ctx.fill();
      ctx.fillRect(m * 0.02, m * 0.02, m * 0.12, m * 0.5);
      ctx.restore();
    }

    if (shot === 3) {
      // the wall from across the street: the mural growing on the beat, the ronin small below it
      wall(0);
      street(h * 0.82);
      mural(ctx, w * 0.5, h * 0.8, m * 0.55, smooth(0, 0.95, u) * (0.96 + 0.04 * beat));
      const reach = Math.sin(t * 6) * m * 0.01;
      walker(ctx, w * 0.5 + m * 0.36, h * 0.82 + reach * 0.1, m * 0.035, K);
      ctx.fillStyle = W;
      ctx.fillRect(w * 0.5 + m * 0.38, h * 0.82 - m * 0.075 + reach, m * 0.012, m * 0.025);
    }

    if (shot === 4) {
      // dawn on the finished wall; the ronin across the street, camera up
      wall(0, 0.8);
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(255,200,160,0.18)');
      g.addColorStop(1, 'rgba(255,200,160,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      mural(ctx, w * 0.42, h * 0.74, m * 0.5, 1);
      street(h * 0.76);
      const flash = Math.exp(-((u * 3) % 1) * 12);
      shooter(ctx, w * 0.84, h * 0.97, m * 0.09, '#000000', { dir: -1, flash });
    }

    if (shot === 5) {
      // wide: the whole street, the mural lit; the SUV pulls away; the gutter carries red and white now
      wall(0, 1);
      mural(ctx, w * 0.38, h * 0.62, m * 0.36, 1);
      street(h * 0.66);
      for (let k = 0; k < 30; k++) {
        ctx.fillStyle = k % 4 ? 'rgba(248,248,249,0.4)' : 'rgba(226,64,47,0.6)';
        const x = rnd(k, 1) * w, y = h * 0.7 + ((rnd(k, 2) + t * 0.15) % 1) * h * 0.06;
        ctx.fillRect(x, y, m * 0.04, 2);
      }
      suv(ctx, lerp(w * 0.6, w * 1.25, smooth(0.2, 1, u)), h * 0.92, m * 0.05, '#000000', { glass: CON2, lights: 1, spin: u * 40 });
    }
  },
};
