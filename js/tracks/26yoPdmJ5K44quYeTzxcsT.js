// Middle Distance Runner — restless love; always running, never quite
// leaving or staying. Autumn, wistful.
// STYLE: stitched felt and embroidery. Flat cloth shapes, dashed stitch
// outlines, felt leaves; everything set down by hand again on eights.
// STORY: a cloth house lights its windows one by one; the ronin walks out,
// drives the SUV down a long autumn road with the house's light held at the
// same distance in the mirror, then pulls over and looks back.
//   0 the house at dusk (title)          1 windows lighting, the ronin at the door
//   2 walking away through falling leaves  3 the SUV on the long road
//   4 the mirror: the light never shrinks  5 parked on the verge, looking back
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const CLOTH = '#3a2c26', BRICK = '#b0866a', CREAM = '#e3d2b8', GOLD = '#ffd27a', THREAD = '#fff4e0';
const LEAVES = ['#c2562b', '#d9893a', '#a8432a', '#e0b24e', '#7d3b22'];
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#f6ecdc', accent: '#f2c46d', scrim: '#1b1512' },
  style: { fps: 8, overlay: 'felt', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Every light on means someone is waiting.' },
    { at: 0.32, until: 0.47, text: 'You love it. You go anyway.' },
    { at: 0.48, until: 0.63, text: 'Not running away. Just not standing still.' },
    { at: 0.64, until: 0.81, text: 'However far you drive, it stays the same size.' },
    { at: 0.84, until: 0.97, text: 'Somewhere between leaving and coming home.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const j = (n) => (rnd(n, k) - 0.5) * m * 0.003;

    // a felt shape: fill, then a dashed running stitch just inside the edge
    const felt = (pts, fill, seed = 0, stitch = THREAD) => {
      const pp = pts.map(([x, y], n) => [x + j(seed + n), y + j(seed + n + 40)]);
      ctx.fillStyle = fill;
      ctx.beginPath();
      pp.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
      if (!stitch) return;
      // inset towards the centroid for the stitch line
      const cx = pp.reduce((a, q) => a + q[0], 0) / pp.length, cy = pp.reduce((a, q) => a + q[1], 0) / pp.length;
      ctx.save();
      ctx.setLineDash([m * 0.008, m * 0.006]);
      ctx.strokeStyle = stitch;
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = Math.max(1.5, m * 0.0035);
      ctx.beginPath();
      pp.forEach(([x, y], n) => {
        const d = Math.hypot(x - cx, y - cy) || 1, ins = Math.min(m * 0.008, d * 0.2);
        ctx[n ? 'lineTo' : 'moveTo'](x + ((cx - x) / d) * ins, y + ((cy - y) / d) * ins);
      });
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };
    const rect = (x, y, bw, bh, fill, seed, stitch) => felt([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], fill, seed, stitch);
    const leaf = (x, y, s, a, color, seed) => {
      const pts = [];
      for (let q = 0; q < 8; q++) {
        const f = (q / 8) * TAU, r = s * (q % 2 ? 0.45 : 1) * (q === 0 || q === 4 ? 1 : 0.8);
        pts.push([x + Math.cos(f + a) * r, y + Math.sin(f + a) * r * 0.7]);
      }
      felt(pts, color, seed, null);
      ctx.strokeStyle = THREAD;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s * 0.7);
      ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.7);
      ctx.stroke();
    };
    const falling = (count, seed, wind = 1) => {
      for (let n = 0; n < count; n++) {
        const sp = 0.05 + rnd(n, seed) * 0.08;
        const y = ((rnd(n, seed + 1) + t * sp) % 1.1) * h - h * 0.05;
        const x = ((rnd(n, seed + 2) * w - t * m * 0.05 * wind + Math.sin(t + n) * m * 0.03) % w + w) % w;
        leaf(x, y, m * (0.012 + rnd(n, seed + 3) * 0.012), k * 0.4 + n, LEAVES[n % 5], seed * 100 + n);
      }
    };
    const sky = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    // the cloth house: walls, roof, chimney, four windows that light one at a time
    const house = (cx, base, s, lit, seed = 0) => {
      rect(cx - s, base - s * 1.2, s * 2, s * 1.2, BRICK, seed + 1);
      felt([[cx - s * 1.2, base - s * 1.15], [cx, base - s * 2.1], [cx + s * 1.2, base - s * 1.15]], '#5a3a2c', seed + 10);
      rect(cx + s * 0.5, base - s * 2, s * 0.25, s * 0.5, '#5a3a2c', seed + 20);
      const wins = [[-0.7, -0.95], [0.25, -0.95], [-0.7, -0.5], [0.25, -0.5]];
      wins.forEach(([wx, wy], n) => {
        const on = lit > n;
        rect(cx + s * wx, base + s * wy, s * 0.45, s * 0.3, on ? GOLD : CLOTH, seed + 30 + n * 4);
        if (on) {
          const g = ctx.createRadialGradient(cx + s * (wx + 0.22), base + s * (wy + 0.15), 0, cx + s * (wx + 0.22), base + s * (wy + 0.15), s * 0.8);
          g.addColorStop(0, 'rgba(242,196,109,0.25)');
          g.addColorStop(1, 'rgba(242,196,109,0)');
          ctx.fillStyle = g;
          ctx.fillRect(cx - s * 2, base - s * 2.5, s * 4, s * 3);
        }
      });
      rect(cx - s * 0.18, base - s * 0.45, s * 0.36, s * 0.45, lit > 4 ? GOLD : '#3a2a22', seed + 60);
    };
    const ground = (y, fill = '#4a3a2a') => felt([[-10, y], [w + 10, y - h * 0.01], [w + 10, h + 10], [-10, h + 10]], fill, 900);

    if (shot === 0) {
      sky('#34405e', '#b0705a');
      ground(h * 0.78, '#6a5034');
      house(w * 0.5, h * 0.8, m * 0.16, Math.floor(smooth(0.3, 1, u) * 1.5));
      falling(12, 1, 0.3);
    }

    if (shot === 1) {
      // closer: the windows light one after another, the ronin steps out of the door
      sky('#2a3350', '#8a5a52');
      ground(h * 0.82, '#5a4430');
      const lit = 1 + Math.floor(smooth(0, 0.7, u) * 4);
      house(w * 0.5, h * 0.84, m * 0.28, lit);
      const out = smooth(0.6, 1, u);
      walker(ctx, w * 0.5 + out * m * 0.2, h * 0.84, m * 0.05, '#120d0a');
    }

    if (shot === 2) {
      // walking away, the house small behind, leaves falling all around
      sky('#4a3e5a', '#e08a5a');
      felt([[-10, h * 0.6], [w * 0.4, h * 0.55], [w + 10, h * 0.62], [w + 10, h + 10], [-10, h + 10]], '#6a4a30', 800);
      for (let n = 0; n < 6; n++) {
        const x = w * (0.05 + n * 0.19), s = m * (0.07 + rnd(n, 7) * 0.04);
        rect(x - s * 0.08, h * 0.6 - s * 1.6, s * 0.16, s * 1.6, '#3a2618', 400 + n * 3, null);
        felt([[x - s * 0.7, h * 0.6 - s * 1.2], [x, h * 0.6 - s * 2.6], [x + s * 0.7, h * 0.6 - s * 1.2]], LEAVES[n % 5], 420 + n * 3);
      }
      house(w * 0.2, h * 0.6, m * 0.05, 4, 200);
      const x = lerp(w * 0.35, w * 0.72, u), step = Math.abs(Math.sin(t * 4)) * m * 0.006;
      walker(ctx, x, h * 0.88 - step, m * 0.08, '#120d0a');
      falling(40, 2, 1);
    }

    if (shot === 3) {
      // the SUV on a long road; trees roll by in layers
      sky('#5a3e56', '#f0a05a');
      const scroll = t * m * 0.18;
      for (let L = 0; L < 2; L++) {
        const gap = w * (0.12 + L * 0.08), y = h * (0.6 + L * 0.1), off = (scroll * (0.4 + L * 0.6)) % gap;
        for (let n = -1; n < w / gap + 2; n++) {
          const idx = n + Math.floor((scroll * (0.4 + L * 0.6)) / gap);
          const x = n * gap - off, s = m * (0.06 + rnd(idx, L + 9) * 0.05) * (0.7 + L * 0.5);
          felt([[x - s * 0.6, y], [x, y - s * 2.2], [x + s * 0.6, y]], mix(LEAVES[((idx % 5) + 5) % 5], '#3a2a2a', 0.35 - L * 0.3), 600 + ((idx * 7 + L) & 255), L ? THREAD : null);
        }
      }
      felt([[-10, h * 0.78], [w + 10, h * 0.78], [w + 10, h + 10], [-10, h + 10]], '#3a3230', 700);
      ctx.save();
      ctx.setLineDash([m * 0.04, m * 0.04]);
      ctx.lineDashOffset = scroll;
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.88);
      ctx.lineTo(w, h * 0.88);
      ctx.stroke();
      ctx.restore();
      suv(ctx, w * 0.5, h * 0.84 + Math.sin(t * 9) * m * 0.002, m * 0.04, '#1c1612', { glass: '#d9b07a', lights: 0.6, spin: t * 10 });
      falling(14, 3, 3);
    }

    if (shot === 4) {
      // inside the cab: a stitched mirror; in it, the house's gold light, never getting smaller
      // through the windscreen: dusk road, trees going by
      sky('#5a3e56', '#e8945a');
      const scroll = t * m * 0.3;
      felt([[w * 0.45, h * 0.5], [w * 0.55, h * 0.5], [w * 1.1, h], [-w * 0.1, h]], '#4a3e3a', 56, null);
      for (let n = 0; n < 8; n++) {
        const d = ((n / 8 + scroll / (w * 2)) % 1), sc = 0.2 + d * 2.2;
        for (const side of [-1, 1]) {
          const x = w * 0.5 + side * w * (0.08 + d * 0.7), y = h * (0.5 + d * 0.4), s2 = m * 0.04 * sc;
          felt([[x - s2 * 0.6, y], [x, y - s2 * 2.2], [x + s2 * 0.6, y]], LEAVES[(n + (side > 0 ? 2 : 0)) % 5], 600 + n * 2 + side, null);
        }
      }
      // the cab: roof, pillars, dashboard
      felt([[-10, -10], [w + 10, -10], [w + 10, h * 0.1], [-10, h * 0.1]], '#241a16', 50, null);
      felt([[-10, h * 0.1], [w * 0.08, h * 0.1], [w * 0.02, h * 0.75], [-10, h * 0.75]], '#241a16', 51, null);
      felt([[w + 10, h * 0.1], [w * 0.92, h * 0.1], [w * 0.98, h * 0.75], [w + 10, h * 0.75]], '#241a16', 52, null);
      rect(-w * 0.05, h * 0.72, w * 1.1, h * 0.4, '#30221c', 53);
      // the mirror, the house's light in it, the same size however far
      const mx = w * 0.5, my = h * 0.14, mw = w * 0.3, mh = h * 0.13;
      ctx.fillStyle = '#120d0a';
      ctx.fillRect(mx - m * 0.005, h * 0.08, m * 0.01, my - h * 0.08);
      felt([[mx - mw / 2, my], [mx + mw / 2, my], [mx + mw / 2, my + mh], [mx - mw / 2, my + mh]], '#3a3448', 70);
      felt([[mx - mw * 0.1, my + mh * 0.7], [mx, my + mh * 0.35], [mx + mw * 0.1, my + mh * 0.7]], '#6a4434', 71, null);
      const g = ctx.createRadialGradient(mx, my + mh * 0.62, 0, mx, my + mh * 0.62, mw * 0.22);
      g.addColorStop(0, 'rgba(255,214,122,1)');
      g.addColorStop(0.25, 'rgba(255,214,122,0.85)');
      g.addColorStop(1, 'rgba(255,214,122,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - mw / 2, my, mw, mh);
      // the wheel, and the ronin's gloved hands on it
      ctx.strokeStyle = '#120d0a';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 1.02, m * 0.22, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = CREAM;
      for (const a of [1.25, 1.75]) {
        ctx.beginPath();
        ctx.arc(w * 0.32 + Math.cos(Math.PI * a) * m * 0.22, h * 1.02 + Math.sin(Math.PI * a) * m * 0.22, m * 0.022, 0, TAU);
        ctx.fill();
      }
      falling(6, 4, 2);
      void beat;
    }

    if (shot === 5) {
      // pulled over on the verge at night, sitting on the bumper, the gold light far off
      sky('#1e2440', '#4a3a5a');
      for (let n = 0; n < 40; n++) {
        ctx.fillStyle = THREAD;
        ctx.fillRect(rnd(n, 11) * w, rnd(n, 12) * h * 0.5, 2, 2);
      }
      felt([[-10, h * 0.72], [w * 0.5, h * 0.7], [w + 10, h * 0.73], [w + 10, h + 10], [-10, h + 10]], '#2a2018', 900);
      house(w * 0.82, h * 0.71, m * 0.03, 4, 300);
      const look = smooth(0.2, 0.8, u);
      const lg = ctx.createRadialGradient(w * 0.2, h * 0.8, 0, w * 0.2, h * 0.8, m * 0.3);
      lg.addColorStop(0, 'rgba(255,214,122,0.45)');
      lg.addColorStop(1, 'rgba(255,214,122,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, h * 0.4, w * 0.6, h * 0.6);
      suv(ctx, w * 0.36, h * 0.86, m * 0.05, '#120d0a', { glass: GOLD, dir: -1, open: 1 });
      ctx.save();
      ctx.translate(w * 0.56, h * 0.86);
      ctx.scale(lerp(-1, 1, look), 1);
      walker(ctx, 0, 0, m * 0.05, '#120d0a');
      ctx.restore();
      falling(10, 5, 0.5);
    }
  },
};
