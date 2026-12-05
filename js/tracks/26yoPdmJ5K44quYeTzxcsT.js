// Middle Distance Runner — restless love; always running, never quite
// leaving or staying. Autumn, wistful.
// STYLE: stitched felt and embroidery. Flat cloth shapes, dashed stitch
// outlines, felt leaves; everything set down by hand again on eights.
// STORY: a cloth house lights its windows one by one; the ronin packs, steps
// out, walks to the SUV and drives a long autumn road with the house's light
// held at the same size in the mirror. A gale of leaves; they pull over and
// run, up a hill where the house and the road are both in view, turn on the
// spot between them, and sit out the night on the tailgate. At dawn, on again.
//   0 the house at dusk (title)        1 windows lighting, the ronin packing
//   2 at the door, the threshold        3 walking away through the leaves
//   4 loading the SUV                   5 the long road, the light in the mirror
//   6 a gale: wipers and whirling leaves 7 out of the car, running
//   8 the crest: house one way, road the other (climax)
//   9 the verge at night, on the tailgate 10 dawn, rolling on
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const CLOTH = '#3a2c26', BRICK = '#b0866a', CREAM = '#e3d2b8', GOLD = '#ffd27a', THREAD = '#fff4e0', INK = '#120d0a';
const LEAVES = ['#c2562b', '#d9893a', '#a8432a', '#e0b24e', '#7d3b22'];
const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.42, 0.53, 0.63, 0.72, 0.85, 0.94];

export default {
  kind: '2d',
  look: { fg: '#f6ecdc', accent: '#f2c46d', scrim: '#1b1512' },
  style: { fps: 8, overlay: 'felt', type: 'hand' },
  acts: [
    { at: 0.05, until: 0.135, text: 'Every light on means someone is waiting.' },
    { at: 0.14, until: 0.225, text: 'You love it. You go anyway.' },
    { at: 0.23, until: 0.325, text: 'One foot, then the other. Easy to keep going.' },
    { at: 0.33, until: 0.415, text: 'Everything you need fits in the back.' },
    { at: 0.42, until: 0.525, text: 'However far you drive, it stays the same size.' },
    { at: 0.53, until: 0.625, text: 'The wind turns. Every road bends back.' },
    { at: 0.63, until: 0.715, text: 'So you run. Not away. Just on.' },
    { at: 0.72, until: 0.845, text: 'Home one way. Open road the other.' },
    { at: 0.85, until: 0.935, text: 'Sit with it till the light goes soft.' },
    { at: 0.94, until: 0.995, text: 'Somewhere between leaving and coming home.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const m = Math.min(w, h), k = Math.floor(t * 8), E = 0.5 + 0.5 * f.energy;
    const { i: ch, u } = cut(p, MARKS);
    // cut rate follows the song: spacious at the start and end, quick at the climax
    const cad = ch === 0 || ch === 10 ? 16 : ch === 7 || ch === 8 ? 4 : 8;
    const e = every(f, cad);
    const beat = f.beat * E, down = f.down * E, bob = bounce(f);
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
        const g = (q / 8) * TAU, r = s * (q % 2 ? 0.45 : 1) * (q === 0 || q === 4 ? 1 : 0.8);
        pts.push([x + Math.cos(g + a) * r, y + Math.sin(g + a) * r * 0.7]);
      }
      felt(pts, color, seed, null);
      ctx.strokeStyle = THREAD;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s * 0.7);
      ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.7);
      ctx.stroke();
    };
    // falling leaves: drift with t, hop sideways with every beat, gust on the downbeat
    const falling = (count, seed, wind = 1) => {
      const gust = (bar * 0.5 + down * 0.8) * m * 0.02 * wind;
      for (let n = 0; n < count; n++) {
        const sp = 0.05 + rnd(n, seed) * 0.08;
        const y = ((rnd(n, seed + 1) + t * sp * (0.6 + 0.4 * wind)) % 1.1) * h - h * 0.05;
        const x = ((rnd(n, seed + 2) * w - t * m * 0.05 * wind - gust + Math.sin(t + n) * m * 0.03) % w + w) % w;
        leaf(x, y, m * (0.012 + rnd(n, seed + 3) * 0.012), k * 0.4 + n + beat * 0.6, LEAVES[n % 5], seed * 100 + n);
      }
    };
    const sky = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const stars = (n0, a = 1) => {
      ctx.fillStyle = THREAD;
      for (let n = 0; n < 40; n++) {
        ctx.globalAlpha = a * (0.4 + 0.6 * Math.abs(Math.sin(n + bar * 0.5)));
        ctx.fillRect(rnd(n, n0) * w, rnd(n, n0 + 1) * h * 0.5, 2, 2);
      }
      ctx.globalAlpha = 1;
    };
    const halo = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,214,122,${a})`);
      g.addColorStop(1, 'rgba(255,214,122,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // the cloth house: walls, roof, chimney, four windows and the door
    const house = (cx, base, s, lit, seed = 0, flick = 0) => {
      rect(cx - s, base - s * 1.2, s * 2, s * 1.2, BRICK, seed + 1);
      felt([[cx - s * 1.2, base - s * 1.15], [cx, base - s * 2.1], [cx + s * 1.2, base - s * 1.15]], '#5a3a2c', seed + 10);
      rect(cx + s * 0.5, base - s * 2, s * 0.25, s * 0.5, '#5a3a2c', seed + 20);
      [[-0.7, -0.95], [0.25, -0.95], [-0.7, -0.5], [0.25, -0.5]].forEach(([wx, wy], n) => {
        const on = lit > n;
        rect(cx + s * wx, base + s * wy, s * 0.45, s * 0.3, on ? GOLD : CLOTH, seed + 30 + n * 4);
        if (on) halo(cx + s * (wx + 0.22), base + s * (wy + 0.15), s * (0.8 + 0.3 * flick), 0.25 + 0.15 * flick);
      });
      rect(cx - s * 0.18, base - s * 0.45, s * 0.36, s * 0.45, lit > 4 ? GOLD : '#3a2a22', seed + 60);
    };
    const ground = (y, fill = '#4a3a2a') => felt([[-10, y], [w + 10, y - h * 0.01], [w + 10, h + 10], [-10, h + 10]], fill, 900);
    // the ronin on foot: one step per beat; run leans in and bounces harder
    const figure = (x, y, s, { run = 0, dir = 1, color = INK } = {}) => {
      const hop = bob * s * (0.12 + run * 0.35);
      ctx.save();
      ctx.translate(x, y - hop);
      ctx.scale(dir, 1);
      ctx.rotate(run * 0.22 + Math.sin(bar * Math.PI) * 0.04);
      walker(ctx, 0, 0, s, color);
      if (run) { // cloak tail streaming behind
        felt([[-0.5 * s, -2.2 * s], [-0.6 * s, -0.4 * s], [(-1.6 - 0.5 * Math.sin(bar * TAU)) * s, -1.0 * s]], color, 1500, null);
      }
      ctx.restore();
    };
    // a hillside of felt trees, scrolling sideways at speed
    const treeline = (y, scroll, layer, sz = 1) => {
      const gap = w * (0.12 + layer * 0.08), off = (scroll % gap + gap) % gap;
      for (let n = -1; n < w / gap + 2; n++) {
        const idx = n + Math.floor(scroll / gap);
        const x = n * gap - off, s = m * (0.06 + rnd(idx, layer + 9) * 0.05) * (0.7 + layer * 0.5) * sz;
        felt([[x - s * 0.6, y], [x, y - s * 2.2 - beat * s * 0.1 * layer], [x + s * 0.6, y]], mix(LEAVES[((idx % 5) + 5) % 5], '#3a2a2a', 0.35 - layer * 0.3), 600 + ((idx * 7 + layer) & 255), layer ? THREAD : null);
      }
    };
    const road = (y, scroll) => {
      felt([[-10, y], [w + 10, y], [w + 10, h + 10], [-10, h + 10]], '#3a3230', 700);
      ctx.save();
      ctx.setLineDash([m * 0.04, m * 0.04]);
      ctx.lineDashOffset = scroll;
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      ctx.moveTo(0, y + (h - y) * 0.45);
      ctx.lineTo(w, y + (h - y) * 0.45);
      ctx.stroke();
      ctx.restore();
    };

    // ---- framings ----
    const houseWide = (lit, out = -1, zoom = 1) => {
      sky('#34405e', '#b0705a');
      stars(1, 0.4);
      ground(h * 0.78, '#6a5034');
      house(w * 0.5, h * 0.8, m * 0.16 * zoom, lit, 0, beat);
      if (out >= 0) figure(w * 0.5 + out * m * 0.3, h * 0.82, m * 0.035);
      falling(12, 1, 0.3);
    };
    // through a lit window: the ronin inside, folding a cloak into a bag on the beat
    const windowClose = (lit) => {
      sky('#2a3350', '#6a4a52');
      rect(-10, -10, w + 20, h + 20, BRICK, 120, null);
      const wx = w * 0.22, wy = h * 0.14, ww = w * 0.56, wh = h * 0.66;
      rect(wx, wy, ww, wh, lit ? '#e8b060' : CLOTH, 121);
      halo(w * 0.5, h * 0.45, m * 0.5, 0.35 + 0.2 * beat);
      // the ronin, side on, hands to a bag that bounces shut on each beat
      figure(w * 0.42, wy + wh, m * 0.09, { dir: 1 });
      rect(w * 0.53, wy + wh * (0.72 - 0.04 * beat), w * 0.14, wh * (0.28 + 0.04 * beat), '#5a3a2c', 130);
      // curtains swaying with the music, a cross bar
      for (const d of [-1, 1]) {
        const sw = Math.sin(bar * Math.PI * 0.5 + d) * m * 0.02;
        felt([[d < 0 ? wx : wx + ww, wy], [w * 0.5 + d * ww * 0.3 + sw, wy], [w * 0.5 + d * ww * 0.36 + sw * 2, wy + wh], [d < 0 ? wx : wx + ww, wy + wh]], '#a8432a', 140 + d, THREAD);
      }
      rect(w * 0.5 - m * 0.008, wy, m * 0.016, wh, CLOTH, 150, null);
      rect(wx, wy + wh * 0.5, ww, m * 0.016, CLOTH, 151, null);
      rect(wx - m * 0.02, wy + wh, ww + m * 0.04, m * 0.04, '#5a3a2c', 152);
      falling(5, 7, 0.2);
    };
    // the door from the path, the ronin in it; the hat nods with the beat
    const doorway = (step) => {
      sky('#2a3350', '#8a5a52');
      ground(h * 0.86, '#5a4430');
      rect(w * 0.2, -10, w * 0.6, h * 0.86 + 10, BRICK, 200);
      rect(w * 0.38, h * 0.2, w * 0.24, h * 0.66, GOLD, 201);
      halo(w * 0.5, h * 0.6, m * 0.6, 0.4);
      figure(w * 0.5 + step * m * 0.12, h * 0.86, m * 0.11);
      // the doorstep
      rect(w * 0.34, h * 0.86, w * 0.32, h * 0.04, '#6a5034', 202);
      falling(14, 8, 0.4);
    };
    // first person, looking down at the ronin's own boots; one step on every beat
    const bootsFP = (run = 0, col = '#7a5a3a', base = '#5a4430') => {
      const sh = run * bob * m * 0.02;
      ctx.save();
      ctx.translate((rnd(f.n, 3) - 0.5) * sh, sh);
      felt([[-10, -10], [w + 10, -10], [w + 10, h + 10], [-10, h + 10]], base, 950, null);
      felt([[w * 0.22, -10], [w * 0.78, -10], [w * 0.86, h + 10], [w * 0.14, h + 10]], col, 951);
      const walk = bar * 0.5 * (1 + run), slide = (walk % 1) * h * 0.5;
      for (let n = 0; n < 60; n++) {
        const y = ((rnd(n, 31) * h * 1.5 + slide) % (h * 1.5)) - h * 0.25;
        leaf(rnd(n, 32) * w, y, m * (0.03 + rnd(n, 33) * 0.025), n * 1.7, LEAVES[n % 5], 3000 + n);
      }
      const boot = (bx, fwd, seed) => {
        const toe = h * 0.4 - fwd * h * 0.14, bw = m * 0.16;
        const pts = [[bx - bw * 0.45, h + 10], [bx - bw * 0.5, toe + bw * 0.55]];
        for (let q = 0; q <= 6; q++) { const a = Math.PI + (q / 6) * Math.PI; pts.push([bx + Math.cos(a) * bw * 0.5, toe + bw * 0.55 + Math.sin(a) * bw * 0.6]); }
        pts.push([bx + bw * 0.5, toe + bw * 0.55], [bx + bw * 0.45, h + 10]);
        felt(pts, '#2a1c14', seed);
        ctx.strokeStyle = CREAM; ctx.lineWidth = Math.max(1.5, m * 0.004);
        for (let q = 0; q < 4; q++) { const y = toe + bw * (1.0 + q * 0.32); ctx.beginPath(); ctx.moveTo(bx - bw * 0.2, y); ctx.lineTo(bx + bw * 0.2, y + bw * 0.12); ctx.moveTo(bx + bw * 0.2, y); ctx.lineTo(bx - bw * 0.2, y + bw * 0.12); ctx.stroke(); }
      };
      const ph = Math.sin(bar * Math.PI);
      boot(w * 0.4, Math.max(0, ph), 960);
      boot(w * 0.6, Math.max(0, -ph), 970);
      felt([[-10, h * 0.86], [w * 0.3, h * 0.82], [w * 0.5, h * 0.85], [w * 0.7, h * 0.81], [w + 10, h * 0.86], [w + 10, h + 10], [-10, h + 10]], '#1e1612', 980);
      felt([[w * 0.2 + ph * m * 0.01, h + 10], [w * 0.215, h * 0.7], [w * 0.235 + ph * m * 0.01, h * 0.7], [w * 0.25, h + 10]], INK, 990, GOLD);
      ctx.restore();
      falling(10 + run * 20, 6, 1 + run * 2);
    };
    // walking away along the lane, the house small behind
    const walkAway = (x0, x1, run = 0, top = '#4a3e5a', bot = '#e08a5a') => {
      sky(top, bot);
      felt([[-10, h * 0.6], [w * 0.4, h * 0.55], [w + 10, h * 0.62], [w + 10, h + 10], [-10, h + 10]], '#6a4a30', 800);
      for (let n = 0; n < 6; n++) {
        const x = w * (0.05 + n * 0.19), s = m * (0.07 + rnd(n, 7) * 0.04);
        rect(x - s * 0.08, h * 0.6 - s * 1.6, s * 0.16, s * 1.6, '#3a2618', 400 + n * 3, null);
        felt([[x - s * 0.7, h * 0.6 - s * 1.2], [x, h * 0.6 - s * 2.6 - beat * s * 0.15], [x + s * 0.7, h * 0.6 - s * 1.2]], LEAVES[n % 5], 420 + n * 3);
      }
      house(w * 0.2, h * 0.6, m * 0.05, 4, 200, beat);
      figure(lerp(x0, x1, e.u), h * 0.88, m * 0.08, { run });
      falling(30 + run * 20, 2, 1 + run);
    };
    // reverse angle: close on the hat and shoulder, the house small and gold far behind
    const lookBack = (night = 0) => {
      sky(mix('#4a3e5a', '#1e2440', night), mix('#e08a5a', '#4a3a5a', night));
      if (night) stars(5, night);
      felt([[-10, h * 0.62], [w + 10, h * 0.6], [w + 10, h + 10], [-10, h + 10]], mix('#6a4a30', '#2a2018', night), 810);
      house(w * 0.72, h * 0.62, m * 0.04, 4, 210, beat);
      halo(w * 0.72, h * 0.58, m * (0.15 + 0.05 * beat), 0.4);
      // the ronin from behind, big in the foreground, glancing back over the shoulder on the bar
      ctx.save();
      ctx.translate(w * 0.24, h * 1.06 - bob * m * 0.01);
      ctx.scale(Math.floor(bar / 4) % 2 ? -1 : 1, 1);
      walker(ctx, 0, 0, m * 0.2, INK);
      ctx.restore();
      falling(18, 9, 0.6);
    };
    // loading the SUV at the end of the lane; the tailgate drops on the downbeat
    const suvLoad = (close = 0) => {
      sky('#4a3e5a', '#f0a05a');
      treeline(h * 0.62, 0, 1);
      ground(h * 0.8, '#6a4a30');
      const s = m * (close ? 0.08 : 0.045), x = w * (close ? 0.62 : 0.52);
      const gate = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (bar % 8) / 1.2));
      suv(ctx, x, h * 0.86, s, INK, { glass: '#d9b07a', open: close ? gate : 1 });
      figure(x - s * 6.5, h * 0.86, s * 1.0);
      rect(x - s * 5.7, h * 0.86 - s * (2.4 + bob * 0.5), s * 1.3, s * 1.0, '#5a3a2c', 230 + (f.n % 2));
      falling(16, 10, 0.6);
    };
    // the SUV side on along the road; speed, wind and night
    const roadSide = (speed = 1, wind = 3, night = 0, runner = false) => {
      sky(mix('#5a3e56', '#22203a', night), mix('#f0a05a', '#5a3a52', night));
      if (night) stars(2, night);
      const scroll = t * m * 0.18 * speed;
      treeline(h * 0.6, scroll * 0.4, 0);
      treeline(h * 0.7, scroll, 1);
      road(h * 0.78, scroll);
      const rx = runner ? w * 0.62 : w * 0.5;
      suv(ctx, runner ? w * 0.22 : rx, h * 0.84 + bob * m * 0.004, m * 0.04, '#1c1612', { glass: night > 0.5 ? GOLD : '#d9b07a', lights: 0.4 + 0.6 * night + 0.3 * beat, spin: t * 10 * speed });
      if (runner) figure(rx, h * 0.86, m * 0.06, { run: 1 });
      falling(14 + wind * 4, 3, wind);
    };
    // inside the cab: wheel, hands, the mirror with the gold light, maybe wipers
    const cab = (night = 0, wipers = false) => {
      sky(mix('#5a3e56', '#20203a', night), mix('#e8945a', '#4a3048', night));
      rect(-10, h * 0.5, w + 20, h * 0.5 + 10, mix('#5a3c26', '#2a1e18', night), 55, null);
      felt([[w * 0.485, h * 0.5], [w * 0.515, h * 0.5], [w * 1.25, h], [-w * 0.25, h]], '#3a3230', 56, null);
      ctx.fillStyle = CREAM;
      for (let n = 0; n < 7; n++) {
        const d0 = ((n / 7 + bar * 0.25) % 1), d1 = Math.min(1, d0 + 0.05);
        const y0 = h * 0.5 + d0 * d0 * h * 0.5, y1 = h * 0.5 + d1 * d1 * h * 0.5;
        const w0 = m * 0.002 + d0 * d0 * m * 0.02, w1 = m * 0.002 + d1 * d1 * m * 0.02;
        ctx.beginPath(); ctx.moveTo(w * 0.5 - w0, y0); ctx.lineTo(w * 0.5 + w0, y0); ctx.lineTo(w * 0.5 + w1, y1); ctx.lineTo(w * 0.5 - w1, y1); ctx.fill();
      }
      for (let n = 0; n < 8; n++) {
        const d = ((n / 8 + bar * 0.06) % 1), sc = 0.2 + d * 2.2;
        for (const side of [-1, 1]) {
          const x = w * 0.5 + side * w * (0.08 + d * 0.7), y = h * (0.5 + d * 0.4), s2 = m * 0.04 * sc;
          felt([[x - s2 * 0.6, y], [x, y - s2 * 2.2], [x + s2 * 0.6, y]], mix(LEAVES[(n + (side > 0 ? 2 : 0)) % 5], '#1a1418', night * 0.6), 600 + n * 2 + side, null);
        }
      }
      if (wipers) { // rain beads on the glass, two wipers sweeping once a beat
        ctx.fillStyle = 'rgba(255,244,224,0.55)';
        for (let n = 0; n < 50; n++) ctx.fillRect(rnd(n, f.n) * w, h * 0.1 + rnd(n, f.n + 1) * h * 0.6, 2, 3);
        ctx.strokeStyle = INK; ctx.lineWidth = m * 0.012; ctx.lineCap = 'round';
        const a = Math.PI * (1.05 + 0.75 * bob);
        for (const bx of [w * 0.3, w * 0.66]) { ctx.beginPath(); ctx.moveTo(bx, h * 0.72); ctx.lineTo(bx + Math.cos(a) * -m * 0.45, h * 0.72 + Math.sin(a) * m * 0.45); ctx.stroke(); }
      }
      felt([[-10, -10], [w + 10, -10], [w + 10, h * 0.1], [-10, h * 0.1]], '#241a16', 50, null);
      felt([[-10, h * 0.1], [w * 0.08, h * 0.1], [w * 0.02, h * 0.75], [-10, h * 0.75]], '#241a16', 51, null);
      felt([[w + 10, h * 0.1], [w * 0.92, h * 0.1], [w * 0.98, h * 0.75], [w + 10, h * 0.75]], '#241a16', 52, null);
      rect(-w * 0.05, h * 0.72, w * 1.1, h * 0.4, '#30221c', 53);
      mirror(w * 0.5, h * 0.14, w * 0.3, h * 0.13);
      // the wheel, and the ronin's gloved hands on it, nudging with each beat
      const steer = Math.sin(bar * Math.PI * 0.25) * 0.04 + (wipers ? Math.sin(t * 3) * 0.05 : 0);
      ctx.save();
      ctx.translate(w * 0.32, h * 1.12);
      ctx.rotate(steer);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.05;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.4, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      for (const [a, side] of [[1.27, -1], [1.73, 1]]) {
        const g2 = 1.8, hx = Math.cos(Math.PI * a) * m * 0.4, hy = Math.sin(Math.PI * a) * m * 0.4 + (side > 0 ? f.beat : 0) * m * 0.006;
        felt([[hx - side * m * g2 * 0.02, hy + m * g2 * 0.03], [hx + side * m * g2 * 0.03, hy + m * g2 * 0.02], [hx + side * m * g2 * 0.12, m * 0.5], [hx - side * m * g2 * 0.06, m * 0.5]], '#1e1612', 80 + side, null);
        felt([[hx - m * g2 * 0.03, hy - m * g2 * 0.012], [hx + m * g2 * 0.03, hy - m * g2 * 0.012], [hx + m * g2 * 0.033, hy + m * g2 * 0.035], [hx - m * g2 * 0.033, hy + m * g2 * 0.035]], '#8a5a3a', 84 + side);
        ctx.fillStyle = '#a06a44';
        for (let f2 = 0; f2 < 4; f2++) { ctx.beginPath(); ctx.ellipse(hx - m * g2 * 0.022 + f2 * m * g2 * 0.0147, hy - m * g2 * 0.016, m * g2 * 0.0075, m * g2 * 0.013, 0, 0, TAU); ctx.fill(); }
      }
      ctx.restore();
      falling(wipers ? 20 : 6, 4, wipers ? 4 : 2);
    };
    // the mirror and the house's light inside it, the same size however far
    function mirror(mx, my, mw, mh) {
      ctx.fillStyle = INK;
      ctx.fillRect(mx - m * 0.005, my - mh * 0.5, m * 0.01, mh * 0.5);
      felt([[mx - mw / 2, my], [mx + mw / 2, my], [mx + mw / 2, my + mh], [mx - mw / 2, my + mh]], '#3a3448', 70);
      felt([[mx - mw * 0.1, my + mh * 0.7], [mx, my + mh * 0.35], [mx + mw * 0.1, my + mh * 0.7]], '#6a4434', 71, null);
      const g = ctx.createRadialGradient(mx, my + mh * 0.62, 0, mx, my + mh * 0.62, mw * (0.2 + 0.04 * beat));
      g.addColorStop(0, 'rgba(255,214,122,1)');
      g.addColorStop(0.25, 'rgba(255,214,122,0.85)');
      g.addColorStop(1, 'rgba(255,214,122,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - mw / 2, my, mw, mh);
    }
    // detail insert: the mirror fills the frame; leaves stream past the glass
    const mirrorClose = (night = 0) => {
      sky(mix('#5a3e56', '#22203a', night), mix('#e8945a', '#3a2a48', night));
      falling(24, 12, 3);
      rect(-10, -10, w + 20, h * 0.12, '#241a16', 72, null);
      mirror(w * 0.5, h * 0.2, w * 0.8, h * 0.6);
      ctx.strokeStyle = THREAD; ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.1 + j(1), h * 0.2 + j(2), w * 0.8, h * 0.6);
    };
    // the crest: a hill, the house far left, the road far right, leaves whirling round the ronin
    const crest = (close = 0) => {
      sky('#3a2e52', '#e07a4a');
      stars(4, 0.5);
      const z = 1 + close * 1.6;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.72);
      ctx.scale(z, z);
      ctx.translate(-w * 0.5, -h * 0.72);
      house(w * 0.08, h * 0.7, m * 0.035, 4, 220, beat);
      halo(w * 0.08, h * 0.66, m * 0.12, 0.5);
      felt([[w * 0.7, h * 0.7], [w + 10, h * 0.62], [w + 10, h * 0.66], [w * 0.7, h * 0.72]], '#3a3230', 230);
      felt([[-10, h * 0.78], [w * 0.3, h * 0.74], [w * 0.5, h * 0.66], [w * 0.7, h * 0.74], [w + 10, h * 0.8], [w + 10, h + 10], [-10, h + 10]], '#4a3424', 240);
      // facing the house on one downbeat, the road on the next
      const face = Math.floor(bar / 4) % 2 ? 1 : -1;
      figure(w * 0.5, h * 0.665, m * 0.06, { dir: face });
      ctx.restore();
      // the whirl: rings of leaves spinning round the hilltop, flung wide on each downbeat
      for (let n = 0; n < 46; n++) {
        const r = m * (0.12 + rnd(n, 50) * 0.5) * (1 + 0.25 * down) * (1 + close * 0.6), a = rnd(n, 51) * TAU + t * (0.8 + rnd(n, 52)) + bar * 0.2;
        leaf(w * 0.5 + Math.cos(a) * r * 1.5, h * 0.55 + Math.sin(a) * r * 0.5, m * (0.015 + rnd(n, 53) * 0.015) * (1 + close), a * 2, LEAVES[n % 5], 1700 + n);
      }
    };
    // first person on the crest: the view swings from the house to the road on each downbeat
    const crestFP = () => {
      const target = Math.floor(bar / 4) % 2 ? 1 : 0, from = 1 - target;
      const pan = lerp(from, target, smooth(0, 0.6, (bar % 4))) * w * 1.0;
      ctx.save();
      ctx.translate(-pan, 0);
      sky('#3a2e52', '#e07a4a');
      felt([[-10, h * 0.7], [w * 2 + 10, h * 0.7], [w * 2 + 10, h + 10], [-10, h + 10]], '#4a3424', 250);
      house(w * 0.5, h * 0.72, m * 0.12, 4, 260, beat);
      halo(w * 0.5, h * 0.6, m * (0.35 + 0.1 * beat), 0.45);
      felt([[w * 1.45, h * 0.7], [w * 1.55, h * 0.7], [w * 2.2, h + 10], [w * 0.9, h + 10]], '#3a3230', 270);
      for (let n = 0; n < 6; n++) { const y0 = h * (0.72 + n * 0.05); rect(w * 1.5 - m * 0.004 * (n + 1), y0, m * 0.008 * (n + 1), h * 0.02, CREAM, 280 + n, null); }
      ctx.restore();
      // own hat brim across the top
      felt([[-10, -10], [w + 10, -10], [w + 10, h * 0.16], [w * 0.5, h * 0.06 + bob * m * 0.01], [-10, h * 0.16]], '#2a1c14', 290, GOLD);
      falling(30, 13, 3);
    };
    // the verge at night: the SUV with the tailgate up, the ronin sitting, the gold light far off
    const verge = (close = 0) => {
      sky('#1e2440', '#4a3a5a');
      stars(11);
      felt([[-10, h * 0.72], [w * 0.5, h * 0.7], [w + 10, h * 0.73], [w + 10, h + 10], [-10, h + 10]], '#2a2018', 900);
      house(w * 0.82, h * 0.71, m * 0.03, 4, 300, beat * 0.5);
      const s = m * (close ? 0.075 : 0.045), x = close ? w * 0.22 : w * 0.34;
      halo(x - s * 3, h * 0.8, m * 0.3, 0.45);
      suv(ctx, x, h * 0.86, s, INK, { glass: GOLD, dir: -1, open: 1 });
      ctx.save();
      ctx.translate(x + s * 6.4, h * 0.86 - bob * s * 0.05);
      ctx.scale(Math.sin(bar * Math.PI * 0.125) > 0 ? 1 : -1, 0.8);
      walker(ctx, 0, 0, s, INK);
      ctx.restore();
      falling(8, 5, 0.4);
    };
    // first person from the open tailgate: own boots dangling, the field, the light far off
    const tailgateFP = (dawn = 0) => {
      sky(mix('#1e2440', '#6a6a8a', dawn), mix('#4a3a5a', '#f0b070', dawn));
      if (dawn < 1) stars(14, 1 - dawn);
      felt([[-10, h * 0.62], [w + 10, h * 0.6], [w + 10, h + 10], [-10, h + 10]], mix('#2a2018', '#5a4430', dawn), 910);
      house(w * 0.58, h * 0.61, m * 0.035, 4, 310, beat * 0.5);
      halo(w * 0.58, h * 0.57, m * (0.12 + 0.03 * beat), 0.45);
      // the tailgate frame around the view
      rect(-10, -10, w + 20, h * 0.1, INK, 320, null);
      rect(-10, -10, w * 0.08, h + 20, INK, 321, null);
      rect(w * 0.92, -10, w * 0.1, h + 20, INK, 322, null);
      rect(-10, h * 0.86, w + 20, h * 0.2, '#1e1612', 323);
      // two boots swinging over the bumper, in time
      for (const d of [-1, 1]) {
        const sw = Math.sin(bar * Math.PI * 0.5 + (d > 0 ? Math.PI : 0)) * m * 0.05, bx = w * 0.5 + d * m * 0.16;
        felt([[bx - m * 0.06, h + 10], [bx - m * 0.07 + sw, h * 0.78], [bx + m * 0.1 + sw, h * 0.76], [bx + m * 0.11 + sw, h * 0.84], [bx + m * 0.07, h + 10]], '#2a1c14', 330 + d);
      }
      falling(6, 15, 0.3);
    };
    // dawn: the SUV pulls off down the road, the house's light still on
    const dawnRoad = (pull) => {
      sky('#6a6a8a', '#f0b070');
      const sun = h * (0.62 - 0.1 * u);
      halo(w * 0.7, sun, m * 0.4, 0.6);
      treeline(h * 0.66, pull * w * 0.3, 0, 0.8);
      road(h * 0.74, pull * w);
      house(w * 0.1, h * 0.66, m * 0.03, 4, 340, beat * 0.4);
      suv(ctx, lerp(w * 0.35, w * 0.8, pull) + Math.sin(bar * Math.PI) * m * 0.002, h * 0.84 + bob * m * 0.003, m * 0.045, INK, { glass: '#f0c080', spin: bar * 2 });
      falling(8, 16, 0.4);
    };

    // ---- the cut list: each chapter cycles its framings on the music ----
    const frames = [
      [() => houseWide(Math.floor(smooth(0.3, 1, u) * 1.5), -1, lerp(0.5, 1, u))],
      [() => houseWide(1 + Math.min(3, Math.floor((bar % 32) / 8))), () => windowClose(1), () => houseWide(4, -1, 1.6)],
      [() => doorway(smooth(0, 1, e.u)), () => bootsFP(0, '#8a6a4a', '#6a5034'), () => houseWide(4, e.u), () => windowClose(0)],
      [() => walkAway(w * 0.35, w * 0.72), () => bootsFP(0), () => lookBack(0), () => walkAway(w * 0.1, w * 0.5)],
      [() => suvLoad(0), () => suvLoad(1), () => lookBack(0.2), () => bootsFP(0, '#6a5a4a', '#4a3a30')],
      [() => roadSide(1, 3, 0), () => cab(0), () => mirrorClose(0), () => roadSide(1.3, 3, 0.2)],
      [() => cab(0.5, true), () => roadSide(1.6, 6, 0.5), () => mirrorClose(0.5), () => cab(0.6, true)],
      [() => roadSide(1.2, 6, 0.4, true), () => bootsFP(1, '#6a4a3a', '#3a2a22'), () => walkAway(w * 0.1, w * 0.9, 1, '#3a2e52', '#e07a4a'), () => mirrorClose(0.4)],
      [() => crest(0), () => crestFP(), () => crest(1), () => bootsFP(1, '#5a4430', '#3a2a22'), () => crest(0.5), () => lookBack(0.5)],
      [() => verge(0), () => tailgateFP(0), () => verge(1), () => lookBack(1)],
      [() => dawnRoad(smooth(0, 1, u)), () => tailgateFP(1)],
    ][ch];
    ctx.save();
    // the camera breathes on the beat and leans in a touch on the downbeat
    const z = 1 + 0.012 * down + 0.04 * e.u; // each framing pushes in slowly while it holds
    ctx.translate(w / 2 + Math.sin(t * 0.3) * m * 0.012, h / 2 + bob * m * 0.003 * E);
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);
    frames[((e.i % frames.length) + frames.length) % frames.length]();
    ctx.restore();

    // editing: each cut is a cloth wipe, a soft flash or a hard cut, in turn
    const kind = e.i % 3, hit = Math.exp(-4 * (bar - e.i * cad));
    if (kind === 0 && hit > 0.02) {
      const x = w * (1 - hit) * 1.1 - w * 0.05;
      rect(x, -10, w + 20, h + 20, CLOTH, 1900);
      ctx.save(); ctx.setLineDash([m * 0.02, m * 0.012]); ctx.strokeStyle = GOLD; ctx.lineWidth = m * 0.008;
      ctx.beginPath(); ctx.moveTo(x + m * 0.02, 0); ctx.lineTo(x + m * 0.02, h); ctx.stroke(); ctx.restore();
    } else if (kind === 1 && hit > 0.02) {
      ctx.fillStyle = `rgba(255,232,190,${0.35 * hit})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
