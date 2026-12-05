// From the Gutter — coming up from nothing and saying so out loud; hungry, proud.
// STYLE: a street mural. Spray paint on raw concrete: overspray halos, drips,
// hard white strokes on black, one red. Drawn on twelves.
// STORY: at night the ronin backs the SUV up to a blank wall with a boot full
// of cans and paints a figure climbing out of a storm drain toward the light.
// Rain tries to run the paint; the ronin paints faster. The one red can makes
// the sun. By morning the street stops to look, and the ronin dances in front
// of it before driving off.
//   0 the gutter, rain into the grate (title)   1 the wall, the SUV, the cans
//   2 POV: the first stroke                       3 the grate and the arms go up
//   4 rain runs the paint; paint it back          5 faster: every can
//   6 the one red can: the sun                    7 morning: the street sees it
//   8 dancing in front of it (climax)             9 driving off; the gutter holds the colours
// The wall is drawn once in world space; framings are camera moves over it,
// cut on the music, with the POV hand cut against them.
import { rnd, walker, suv, shooter, dancer, smooth, lerp, cut, every, bounce, clamp, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.5, 0.61, 0.72, 0.86];
const CAD = [16, 8, 8, 8, 8, 4, 8, 8, 4, 8];
const HEAT = [0.35, 0.5, 0.55, 0.6, 0.7, 0.85, 0.85, 0.7, 1, 0.45];
const K = '#08070c', CON = '#2a292e', CON2 = '#35353a', W = '#f8f8f9', RED = '#e2402f', GREY = '#d4d3d6';
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 0.99) - 0.004, text });

// one spray stroke: a hard core with a soft overspray halo, and a drip or two
function spray(ctx, pts, width, color, seed, grow = 1, run = 1) {
  const n = Math.max(2, Math.floor(pts.length * grow));
  if (grow <= 0) return;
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
    ctx.fillRect(x - width * 0.12, y, width * 0.24, width * (1.5 + 4 * rnd(d, seed + 1)) * grow * run);
  }
}

// the mural: a figure hauling itself up out of a grate toward a sun.
// pulse makes the finished piece breathe on the beat
function mural(ctx, cx, base, S, grow, run = 1, pulse = 0) {
  const g = (a, b) => smooth(a, b, grow);
  spray(ctx, [[cx - S * 0.5, base], [cx + S * 0.5, base]], S * 0.05, W, 1, g(0, 0.15), run);
  for (let i = 0; i < 6; i++) spray(ctx, [[cx - S * 0.4 + i * S * 0.16, base], [cx - S * 0.4 + i * S * 0.16, base + S * 0.12]], S * 0.025, W, 10 + i, g(0.05, 0.2), run);
  const up = S * 0.06 * pulse;
  spray(ctx, [[cx - S * 0.35, base - S * 0.05], [cx - S * 0.2, base - S * 0.35 - up * 0.5], [cx - S * 0.05, base - S * 0.55 - up]], S * 0.06, W, 20, g(0.15, 0.35), run);
  spray(ctx, [[cx + S * 0.35, base - S * 0.05], [cx + S * 0.22, base - S * 0.4 - up * 0.5], [cx + S * 0.08, base - S * 0.6 - up]], S * 0.06, W, 21, g(0.2, 0.4), run);
  spray(ctx, [[cx - S * 0.22, base - S * 0.62], [cx, base - S * 0.78], [cx + S * 0.22, base - S * 0.62], [cx - S * 0.22, base - S * 0.62]], S * 0.05, W, 22, g(0.35, 0.5), run);
  spray(ctx, [[cx, base - S * 0.6], [cx, base + S * 0.02]], S * 0.12, W, 23, g(0.45, 0.6), run);
  const sun = g(0.6, 0.85);
  if (sun > 0) {
    const pts = [];
    for (let i = 0; i <= 40; i++) pts.push([cx + Math.cos((i / 40) * TAU) * S * 0.26, base - S * 1.15 + Math.sin((i / 40) * TAU) * S * 0.26]);
    spray(ctx, pts, S * 0.05, RED, 30, sun, run);
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * TAU, o = 0.34 + 0.04 * pulse;
      spray(ctx, [[cx + Math.cos(a) * S * o, base - S * 1.15 + Math.sin(a) * S * o], [cx + Math.cos(a) * S * (o + 0.14 + 0.06 * pulse), base - S * 1.15 + Math.sin(a) * S * (o + 0.14 + 0.06 * pulse)]], S * 0.03, RED, 40 + r, g(0.75 + r * 0.02, 0.97), run);
    }
  }
}

export default {
  kind: '2d',
  look: { fg: '#f8f8f9', accent: '#e2402f', scrim: '#08070c' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.1)', type: 'caps', kick: 0.5 },
  acts: [
    act(1, 'Nobody hands you a wall. You find one.'),
    act(2, 'First stroke. No going back from it.'),
    act(3, 'Everything you came up through goes up there.'),
    act(4, 'The rain wants it gone. Paint it back.'),
    act(5, 'Faster. Every can you have.'),
    act(6, 'The one red can, saved for this.'),
    act(7, 'Morning. The whole street can see it now.'),
    act(8, 'Say it loud. You came up from there.'),
    act(9, 'Same gutter. Different light in it.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar, n, beat, down } = f;
    const E = f.energy ?? 0.9;
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const run = every(f, CAD[shot]), heat = HEAT[shot], v = run.i, bob = bounce(f);
    // how much of the mural is up: it grows through the night, stroke by stroke on the beat
    const grow = clamp((p - 0.22) / (0.61 - 0.22)) * (0.985 + 0.015 * (1 - beat));
    const wet = shot === 4 ? 1 + 3 * u : 1; // the rain makes the drips run
    const day = shot >= 7 ? 1 : 0;

    ctx.fillStyle = K;
    ctx.fillRect(0, 0, w, h);
    const cam = (cx, cy, z) => {
      const zz = z * (1 + 0.05 * run.u + 0.03 * down * E * heat);
      ctx.translate(w / 2 + (v % 2 ? 1 : -1) * w * 0.2 * run.hit * heat, h / 2 + beat * m * 0.006 * heat);
      ctx.rotate((v % 3 - 1) * 0.02 * heat);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w + Math.sin(t * 0.4) * w * 0.02, -cy * h);
    };
    const wallBg = (light = 0) => {
      ctx.fillStyle = CON;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let k = 0; k < 140; k++) {
        ctx.fillStyle = `rgba(255,255,255,${0.02 + 0.03 * rnd(k, 3) + light * 0.04})`;
        ctx.fillRect(rnd(k, 1) * w * 1.4 - w * 0.2, rnd(k, 2) * h, m * 0.06 * rnd(k, 4), 2);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 2;
      for (let x = -w * 0.2; x < w * 1.2; x += w / 6) {
        ctx.beginPath();
        ctx.moveTo(x, -h);
        ctx.lineTo(x, h * 2);
        ctx.stroke();
      }
    };
    const street = (y) => {
      ctx.fillStyle = K;
      ctx.fillRect(-w, y, w * 3, h * 2);
      ctx.fillStyle = CON2;
      ctx.fillRect(-w, y, w * 3, h * 0.012);
    };
    const rain = (k = 80, a = 0.35) => {
      ctx.fillStyle = `rgba(212,211,214,${a})`;
      for (let j = 0; j < k; j++) {
        const x = rnd(j, 1) * w * 1.4 - w * 0.2, y = ((rnd(j, 2) + t * (1.2 + rnd(j, 3))) % 1) * h * 1.2 - h * 0.1;
        ctx.fillRect(x, y, 1.5, m * 0.04);
      }
    };
    // the ronin at the wall, arm up with the can, reaching for the stroke; a puff on every beat
    const painter = (x, y, s, reach = 0.5) => {
      ctx.save();
      ctx.translate(x, y - bob * s * 0.1);
      walker(ctx, 0, 0, s, K);
      const ax = -s * (1.4 + 0.6 * Math.sin(bar * Math.PI * 0.5)), ay = -s * (2.6 + 1.6 * reach) + Math.sin(bar * Math.PI) * s * 0.4;
      ctx.strokeStyle = K;
      ctx.lineWidth = s * 0.22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -s * 2.1);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.fillStyle = GREY;
      ctx.fillRect(ax - s * 0.15, ay - s * 0.35, s * 0.3, s * 0.5);
      for (let k = 0; k < 14; k++) {
        ctx.fillStyle = `rgba(248,248,249,${0.5 * beat * rnd(k, n)})`;
        ctx.fillRect(ax - s * 0.6 - rnd(k, 1) * s * 1.2, ay - s * 0.4 + (rnd(k, 2) - 0.5) * s, 3, 3);
      }
      ctx.restore();
    };
    // the wall at night (or morning): the mural, the street, the SUV with its cans
    const W0 = { cx: 0.42, base: 0.81, S: 0.45 };
    const wall = (opts = {}) => {
      const { suvX = 0.86, ronin = true, pulse = 0, light = day } = opts;
      wallBg(light * 0.8);
      const g = ctx.createRadialGradient(w * 0.7, h * 0.05, 0, w * 0.7, h * 0.05, m * 0.9);
      g.addColorStop(0, light ? 'rgba(255,200,160,0.25)' : `rgba(255,240,210,${0.18 + 0.06 * (n % 4 === 0 ? down : 0)})`);
      g.addColorStop(1, 'rgba(255,240,210,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      mural(ctx, w * W0.cx, h * W0.base, m * W0.S, grow, wet, pulse);
      street(h * 0.82);
      if (suvX !== null) {
        suv(ctx, w * suvX, h * 0.93, m * 0.05, K, { glass: CON2, open: 1, dir: 1 });
        for (let c = 0; c < 5; c++) {
          ctx.fillStyle = c === 2 ? RED : W;
          ctx.fillRect(w * suvX - m * 0.27 + c * m * 0.028, h * 0.93 - m * 0.13 - (c === n % 5 ? m * 0.01 : 0), m * 0.018, m * 0.05);
        }
      }
      if (ronin) {
        // the painter follows the work up the wall
        const reach = smooth(0, 1, grow);
        painter(w * (W0.cx + 0.2), h * 0.83, m * 0.06, reach);
      }
    };
    // POV: the ronin's own hand and can, the tip leaving a stroke
    const hand = (pts, col, gr) => {
      spray(ctx, pts, m * 0.07, col, 5, gr, wet);
      const tip = pts[Math.min(pts.length - 1, Math.floor(gr * (pts.length - 1)))];
      for (let k = 0; k < 50; k++) {
        ctx.fillStyle = `rgba(248,248,249,${0.35 * rnd(k, Math.floor(t * 12)) * (0.4 + 0.6 * beat)})`;
        ctx.fillRect(tip[0] + (rnd(k, 1) - 0.5) * m * 0.16, tip[1] + (rnd(k, 2) - 0.5) * m * 0.16, 3, 3);
      }
      ctx.save();
      ctx.translate(tip[0] + m * 0.12 + beat * m * 0.01, tip[1] + m * 0.2);
      ctx.rotate(-0.5 + Math.sin(bar * Math.PI) * 0.05);
      ctx.fillStyle = GREY;
      ctx.fillRect(-m * 0.045, -m * 0.16, m * 0.09, m * 0.24);
      ctx.fillStyle = col;
      ctx.fillRect(-m * 0.045, -m * 0.06, m * 0.09, m * 0.04);
      ctx.fillStyle = K;
      ctx.fillRect(-m * 0.02, -m * 0.2, m * 0.04, m * 0.04);
      ctx.fillStyle = '#111016';
      ctx.beginPath();
      ctx.ellipse(m * 0.02, m * 0.02, m * 0.08, m * 0.06, 0.2, 0, TAU);
      ctx.fill();
      ctx.fillRect(m * 0.02, m * 0.02, m * 0.12, m * 0.5);
      ctx.restore();
    };
    const line = (x0, y0, x1, y1, arc = 0.25) => {
      const pts = [];
      for (let i = 0; i <= 30; i++) pts.push([w * lerp(x0, x1, i / 30), h * (lerp(y0, y1, i / 30) - arc * Math.sin((i / 30) * Math.PI))]);
      return pts;
    };

    ctx.save();
    if (shot === 0) {
      // the gutter, close: water running over the kerb and into the grate
      const view = v % 2;
      cam(0.5, view ? 0.66 : 0.5, view ? 1.8 : 1);
      ctx.fillStyle = K;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = CON;
      ctx.fillRect(-w, -h, w * 3, h * 1.42);
      ctx.fillStyle = CON2;
      ctx.fillRect(-w, h * 0.4, w * 3, h * 0.04);
      const gx = w * 0.5, gy = h * 0.66;
      ctx.fillStyle = '#121117';
      ctx.fillRect(gx - m * 0.32, gy - m * 0.1, m * 0.64, m * 0.2);
      ctx.fillStyle = K;
      for (let i = 0; i < 9; i++) ctx.fillRect(gx - m * 0.29 + i * m * 0.07, gy - m * 0.08, m * 0.035, m * 0.16);
      ctx.fillStyle = 'rgba(212,211,214,0.5)';
      for (let k = 0; k < 60; k++) {
        const x = rnd(k, 1) * w, y = h * 0.46 + ((rnd(k, 2) + t * 0.3) % 1) * h * 0.18;
        const pull = (gx - x) * smooth(0.5, 1, (y - h * 0.46) / (h * 0.18)) * 0.5;
        ctx.fillRect(x + pull, y, m * 0.03, 2);
      }
      // a drip off the kerb lands on every beat, rings spread
      ctx.strokeStyle = 'rgba(248,248,249,0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(w * 0.25, h * 0.86, m * (0.02 + 0.1 * (bar % 1)), m * (0.006 + 0.025 * (bar % 1)), 0, 0, TAU);
      ctx.stroke();
      rain(60, 0.25);
    }

    if (shot === 1) {
      const view = v % 3;
      if (view === 0) {
        // wide: the SUV backs up to the blank wall, boot opens
        cam(0.5, 0.5, 1);
        wallBg();
        street(h * 0.82);
        const back = smooth(0, 0.5, run.u);
        suv(ctx, w * lerp(1.3, 0.74, back), h * 0.93, m * 0.05, K, { glass: CON2, open: smooth(0.5, 0.7, run.u), dir: 1, lights: 1 - back * 0.5 });
        if (run.u > 0.6) walker(ctx, w * 0.45, h * 0.9, m * 0.06, K);
      } else if (view === 1) {
        // the cans in the boot, close; one rattles in the ronin's hand on every beat
        cam(0.5, 0.5, 1);
        ctx.fillStyle = '#111016';
        ctx.fillRect(0, 0, w, h);
        for (let c = 0; c < 7; c++) {
          const x = w * (0.12 + c * 0.11), y = h * 0.7;
          ctx.fillStyle = GREY;
          ctx.fillRect(x, y - m * 0.3, m * 0.12, m * 0.3);
          ctx.fillStyle = c === 3 ? RED : c % 2 ? W : K;
          ctx.fillRect(x, y - m * 0.2, m * 0.12, m * 0.06);
          ctx.fillStyle = K;
          ctx.fillRect(x + m * 0.04, y - m * 0.34, m * 0.04, m * 0.04);
        }
        const sh = Math.sin(bar * Math.PI * 2) * m * 0.03;
        ctx.save();
        ctx.translate(w * 0.75, h * 0.35 + sh);
        ctx.rotate(0.3 + sh * 0.01);
        ctx.fillStyle = GREY;
        ctx.fillRect(-m * 0.07, -m * 0.2, m * 0.14, m * 0.36);
        ctx.fillStyle = '#1a191f';
        ctx.beginPath();
        ctx.ellipse(0, m * 0.05, m * 0.12, m * 0.09, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        // the ronin looks up at the blank wall: low and close from behind
        cam(0.5, lerp(0.62, 0.4, run.u), 1.15);
        wallBg(0.2);
        street(h * 0.92);
        walker(ctx, w * 0.5 + Math.sin(t * 0.8) * m * 0.01, h * 1.12, m * 0.12, K);
        rain(70, 0.3);
      }
    }

    if (shot === 2) {
      const view = v % 3;
      if (view === 0 || view === 2) {
        // POV: the first stroke, sweeping across on the bar
        cam(0.5, 0.5, 1);
        wallBg(0.5);
        const pts = view ? line(0.2, 0.75, 0.75, 0.4, 0.1) : line(0.12, 0.6, 0.82, 0.6);
        hand(pts, W, smooth(0, 1, run.u));
      } else {
        // the ronin at the wall from the side, the mist in the lamp
        cam(0.62, 0.62, 2.2);
        wall({ suvX: 0.86 });
        spray(ctx, line(0.48, 0.66, 0.6, 0.62, 0.05), m * 0.03, W, 7, smooth(0, 1, run.u));
      }
    }

    if (shot >= 3 && shot <= 6) {
      // the mural grows; the rain comes (4); faster (5); the red sun (6)
      const view = v % 4;
      const red = shot === 6;
      if (view === 0) { cam(0.5, 0.5, 1); wall(); }
      else if (view === 1) {
        // close on the work, following the tip up the wall
        cam(W0.cx + 0.04 * Math.sin(bar), lerp(0.8, red ? 0.2 : 0.38, grow), 2.4);
        wall();
      } else if (view === 2) {
        // POV: the hand, cutting each stroke on the beat
        cam(0.5, 0.5, 1);
        wallBg(0.4);
        if (red) {
          const pts = [];
          for (let i = 0; i <= 40; i++) pts.push([w * 0.5 + Math.cos((i / 40) * TAU - 1.6) * m * 0.32, h * 0.48 + Math.sin((i / 40) * TAU - 1.6) * m * 0.32]);
          hand(pts, RED, smooth(0, 1, run.u));
        } else {
          const k = Math.floor(bar / 2);
          hand(line(0.1 + 0.3 * rnd(k, 1), 0.8, 0.5 + 0.4 * rnd(k, 2), 0.25 + 0.3 * rnd(k, 3), 0.15), W, smooth(0, 1, (bar / 2) % 1));
        }
      } else {
        // low from across the street, the gutter in the foreground
        cam(0.5, 0.62, 1.3);
        wall();
        ctx.fillStyle = '#121117';
        ctx.fillRect(w * 0.1, h * 0.86, w * 0.8, h * 0.05);
        ctx.fillStyle = K;
        for (let i = 0; i < 14; i++) ctx.fillRect(w * (0.12 + i * 0.055), h * 0.865, w * 0.025, h * 0.04);
      }
      if (shot === 4) rain(140, 0.4);
      if (shot === 5 && down > 0.5) {
        // a tag splashed on the downbeat
        ctx.fillStyle = `rgba(248,248,249,${0.5 * down})`;
        ctx.beginPath();
        ctx.arc(w * (0.2 + 0.6 * rnd(Math.floor(bar / 4), 3)), h * (0.2 + 0.4 * rnd(Math.floor(bar / 4), 4)), m * 0.05, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 7) {
      // morning: people stop; the ronin across the street takes one photograph
      const view = v % 3;
      if (view === 0) {
        cam(0.5, 0.55, 1.05);
        wall({ ronin: false });
        for (let k = 0; k < 5; k++) {
          const x = w * (0.08 + k * 0.17 + ((k % 2 ? -1 : 1) * (t * 0.01 % 0.05)));
          ctx.save();
          ctx.translate(x, h * 0.92 - ((n + k) % 2 ? bob : 0) * 3);
          ctx.fillStyle = '#16151b';
          ctx.fillRect(-m * 0.02, -m * 0.12, m * 0.04, m * 0.12);
          ctx.beginPath();
          ctx.arc(0, -m * 0.14, m * 0.02, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      } else if (view === 1) {
        cam(0.5, 0.5, 1);
        wall({ ronin: false, suvX: null });
        shooter(ctx, w * 0.86, h * 1.02, m * 0.1, '#000000', { dir: -1, flash: Math.exp(-6 * (bar % 4)) });
      } else {
        // through the viewfinder: the wall framed, the shutter on the bar
        cam(W0.cx + Math.sin(t * 0.3) * 0.03, 0.45, 1.5);
        wall({ ronin: false, suvX: null });
        ctx.restore();
        ctx.save();
        ctx.fillStyle = K;
        ctx.fillRect(0, 0, w, h * 0.1);
        ctx.fillRect(0, h * 0.9, w, h * 0.1);
        ctx.fillRect(0, 0, w * 0.1, h);
        ctx.fillRect(w * 0.9, 0, w * 0.1, h);
        ctx.strokeStyle = W;
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.46, h * 0.44, w * 0.08, h * 0.12);
        const shut = Math.exp(-12 * (bar % 4));
        ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8 * shut);
      }
    }

    if (shot === 8) {
      // the climax: the ronin dances in front of the finished wall; it breathes with every beat
      const view = v % 4, pulse = beat;
      if (view === 0) {
        cam(0.5, 0.5, 1);
        wall({ ronin: false, pulse });
        dancer(ctx, w * 0.64, h * 0.86, m * 0.08, K, bar);
      } else if (view === 1) {
        // low, close: the dancer against the red sun
        cam(W0.cx, 0.34, 2);
        wall({ ronin: false, pulse });
        dancer(ctx, w * W0.cx, h * 0.52, m * 0.05, K, bar);
      } else if (view === 2) {
        // POV: a last tag, fast, red then white
        cam(0.5, 0.5, 1);
        wallBg(0.8);
        const k = Math.floor(bar);
        hand(line(0.15, 0.7, 0.85, 0.3 + 0.3 * rnd(k, 5), 0.2), k % 2 ? RED : W, smooth(0, 0.8, bar % 1));
      } else {
        // whip around the wall: the mural tilting past
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.sin(bar * Math.PI * 0.25) * 0.15);
        ctx.scale(1.3, 1.3);
        ctx.translate(-w / 2, -h * 0.55);
        wall({ ronin: false, pulse });
        dancer(ctx, w * 0.66, h * 0.83, m * 0.06, K, bar + 0.5);
      }
    }

    if (shot === 9) {
      // wide: the whole street lit; the SUV pulls away; the gutter runs red and white
      const view = v % 3;
      if (view === 2) {
        cam(0.5, 0.5, 1);
        ctx.fillStyle = K;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = CON;
        ctx.fillRect(0, 0, w, h * 0.42);
        const gx = w * 0.5, gy = h * 0.66;
        ctx.fillStyle = '#121117';
        ctx.fillRect(gx - m * 0.32, gy - m * 0.1, m * 0.64, m * 0.2);
        ctx.fillStyle = K;
        for (let i = 0; i < 9; i++) ctx.fillRect(gx - m * 0.29 + i * m * 0.07, gy - m * 0.08, m * 0.035, m * 0.16);
        for (let k = 0; k < 60; k++) {
          ctx.fillStyle = k % 3 ? 'rgba(248,248,249,0.5)' : 'rgba(226,64,47,0.7)';
          const x = rnd(k, 1) * w, y = h * 0.46 + ((rnd(k, 2) + t * 0.2) % 1) * h * 0.18;
          ctx.fillRect(x + (gx - x) * smooth(0.5, 1, (y - h * 0.46) / (h * 0.18)) * 0.5, y, m * 0.03, 2);
        }
      } else {
        cam(view ? 0.42 : 0.5, view ? 0.4 : 0.5, view ? 1.8 : 1);
        wall({ ronin: false, suvX: lerp(0.86, 1.4, smooth(0.1, 0.9, run.u)), pulse: beat * 0.4 });
        for (let k = 0; k < 30; k++) {
          ctx.fillStyle = k % 4 ? 'rgba(248,248,249,0.4)' : 'rgba(226,64,47,0.6)';
          const x = rnd(k, 1) * w, y = h * 0.84 + ((rnd(k, 2) + t * 0.15) % 1) * h * 0.04;
          ctx.fillRect(x, y, m * 0.04, 2);
        }
      }
    }
    ctx.restore();

    // a phrase turn in the loud part: a soft red wash, once a bar at most
    if ((shot === 5 || shot === 8) && n % 16 === 0) {
      ctx.fillStyle = `rgba(226,64,47,${0.2 * down})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
