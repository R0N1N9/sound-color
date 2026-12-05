// Dreamcatcher — Vanilla. A slow, warm groove for drifting off: lazy, safe,
// half asleep, the good dreams kept and the rest let through.
// STYLE: dreamy pastel airbrush: soft sprayed gradients, no hard edges, a
// striped sunset disc whose bands slide down like blinds. The ronin is drawn
// large, with a pale rim and a soft halo, so they read against the pastels.
// STORY: the ronin drives up a hill at sunset, makes camp, hangs a dreamcatcher
// from the tailgate and lies down in the back. Eyes close; in the dream the
// catcher keeps the bright dreams and lets the grey ones through. The ronin
// floats, dances on a cloud, photographs the striped sun from the dream road,
// and at the top of the dream everything turns at once. Morning: a cup by the
// SUV, then down the hill with the catcher swinging in the back.
//   0 up the hill (title)     1 the drive          2 making camp         3 lying in the back
//   4 drifting off            5 the catcher sorts  6 floating           7 the dream road, a photo
//   8 the dream at its height 9 morning            10 down the hill
// First-person shots: the windscreen with the catcher on the mirror (1), out of the
// tailgate (3, 4, 9), own feet over the clouds (6), the viewfinder (7), the cup (9).
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.53, 0.63, 0.72, 0.84, 0.93];
const SHOTS = [
  ['arrive'],
  ['drive', 'windscreen', 'arrive'],
  ['camp', 'hang', 'catcher'],
  ['lying', 'gate', 'catcher', 'camp'],
  ['gate', 'sun', 'lying'],
  ['sorting', 'float', 'catcher'],
  ['float', 'feet', 'dance'],
  ['road', 'shoot', 'finder'],
  ['dance', 'sorting', 'road', 'feet'],
  ['morning', 'cup', 'gate'],
  ['away', 'cup', 'morning'],
];
const PEACH = '#ffc9b0', LILAC = '#c9b6ff', MINT = '#bfe8d8', PINK = '#ffb3c8', SKY = '#9fc7ff', DUSK = '#7a4f33', DARK = '#3a2e44', CREAM = '#fff4e8';

export default {
  kind: '2d',
  look: { fg: '#fff7f2', accent: '#ffb3c8', scrim: '#3a2e44' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(0.95)', type: 'hand', kick: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Evening. Nowhere to be until tomorrow.' },
    { at: 0.14, until: 0.225, text: 'Hang the catcher. Make the bed in the back.' },
    { at: 0.23, until: 0.325, text: 'Lie still. Let the sky do the moving.' },
    { at: 0.33, until: 0.425, text: 'Eyes heavy. The sun slips down in stripes.' },
    { at: 0.43, until: 0.525, text: 'Some dreams get caught. The rest slip through.' },
    { at: 0.53, until: 0.625, text: 'Float. Nothing here needs holding up.' },
    { at: 0.63, until: 0.715, text: 'Take a picture before it fades.' },
    { at: 0.72, until: 0.835, text: 'Drift a while. The way back will be there.' },
    { at: 0.84, until: 0.925, text: 'Morning keeps the good ones.' },
    { at: 0.93, until: 0.99, text: 'Take them with you, down the hill.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, energy } = f;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const e = every(f, ch === 7 || ch === 8 ? 4 : 8);
    const list = SHOTS[ch], shot = list[e.i % list.length];
    const amp = (0.5 + 0.5 * energy) * (ch === 8 ? 1.4 : ch >= 5 && ch <= 7 ? 1.1 : 0.8);
    const bob = Math.abs(Math.sin(bar * Math.PI)); // 0 on the beat, 1 between
    const sway = Math.sin(bar * Math.PI * 0.5) * 0.14 * amp;

    // airbrush: everything is a soft sprayed glow
    const spray = (x, y, r, color, a = 1) => {
      if (r <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, a));
      g.addColorStop(0.55, mix(color, color, 0, a * 0.45));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const sky = (top, mid, low) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(0.55, mid);
      g.addColorStop(1, low);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    const cloud = (x, y, s, color, a = 0.8, seed = 0) => {
      for (let k = 0; k < 6; k++) spray(x + (rnd(k, seed) - 0.5) * s * 2.2, y + (rnd(k, seed + 1) - 0.5) * s * 0.5 - bob * s * 0.04, s * (0.5 + rnd(k, seed + 2) * 0.6), color, a);
    };
    // the striped sun: the bands step down one notch on every beat, like blinds
    const slide = (f.n + smooth(0, 0.35, bar - f.n)) * 0.035 + t * 0.004;
    const sun = (x, y, r) => {
      spray(x, y, r * (2.2 + 0.15 * beat * amp), PINK, 0.5);
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.clip();
      const g = ctx.createLinearGradient(0, y - r, 0, y + r);
      g.addColorStop(0, '#ffe2a8');
      g.addColorStop(1, '#ff8a5c');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let b = 0; b < 7; b++) {
        const by = y - r + (((b / 7 + slide) % 1) * r * 2.2), bh = r * 0.05 * (1 + b * 0.35);
        ctx.fillStyle = mix(PINK, LILAC, 0.4, 0.9);
        ctx.fillRect(x - r, by, r * 2, bh);
      }
      ctx.restore();
    };
    const hill = (color, base) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-w, h * 2);
      ctx.lineTo(-w, base);
      ctx.lineTo(0, base);
      ctx.bezierCurveTo(w * 0.3, base - h * 0.12, w * 0.6, base - h * 0.06, w, base + h * 0.02);
      ctx.lineTo(w * 2, base + h * 0.02);
      ctx.lineTo(w * 2, h * 2);
      ctx.fill();
      spray(w * 0.45, base, w * 0.4, mix(color, '#ffffff', 0.3), 0.25);
    };
    const hillY = (x, base) => {
      const q = Math.max(0, Math.min(1, x / w));
      // the same curve as hill(), sampled
      const a = 1 - q;
      return a * a * a * base + 3 * a * a * q * (base - h * 0.12) + 3 * a * q * q * (base - h * 0.06) + q * q * q * (base + h * 0.02);
    };
    // the ronin, large, with a pale rim and a halo so they read against the pastels
    const ronin = (x, y, s, pose = 'stand', rot = 0) => {
      spray(x, y - s * 1.6, s * 3.4, CREAM, 0.55);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      const body = (c, sc) => {
        if (pose === 'dance') dancer(ctx, 0, 0, sc, c, bar);
        else if (pose === 'shoot') shooter(ctx, 0, 0, sc, c, { dir: 1, flash: 0 });
        else walker(ctx, 0, 0, sc, c);
      };
      ctx.save();
      ctx.translate(0, s * 0.12);
      body(CREAM, s * 1.07);
      ctx.restore();
      body(DARK, s);
      ctx.restore();
    };
    // a dreamcatcher: hoop, web, beads and feathers, swaying from a string
    const catcher = (x, y, r, sw, caught = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sw);
      ctx.strokeStyle = mix(DARK, LILAC, 0.25);
      ctx.lineWidth = Math.max(1, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.2);
      ctx.lineTo(0, -r);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = Math.max(0.7, r * 0.02);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU, b = ((k + 3) / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.quadraticCurveTo(0, 0, Math.cos(b) * r * 0.35, Math.sin(b) * r * 0.35);
        ctx.stroke();
      }
      // the bright dreams it has kept, twinkling one per beat
      for (let k = 0; k < caught; k++) {
        const a = rnd(k, 70) * TAU, d = r * (0.2 + 0.6 * rnd(k, 71));
        const on = (f.n + k) % 5 === 0 ? beat : 0;
        spray(Math.cos(a) * d, Math.sin(a) * d, r * (0.12 + 0.1 * on), [PINK, MINT, '#ffe2a8'][k % 3], 0.9);
      }
      for (let q = -1; q <= 1; q++) {
        const fx = q * r * 0.6, fy = r * (1 + (q === 0 ? 0.5 : 0.25));
        ctx.beginPath();
        ctx.moveTo(fx, r * 0.8);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(bar * Math.PI * 0.5 + q) * 0.25 + Math.sin(t * 1.3 + q) * 0.08);
        spray(0, r * 0.4, r * 0.45, [PINK, MINT, LILAC][q + 1], 0.9);
        ctx.fillStyle = mix([PINK, MINT, LILAC][q + 1], '#ffffff', 0.2);
        ctx.beginPath();
        ctx.ellipse(0, r * 0.4, r * 0.1, r * 0.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };
    const feathers = (n, seed, a = 0.8, rise = 1) => {
      for (let k = 0; k < n; k++) {
        const fx = ((rnd(k, seed) * w + t * m * 0.02 * (0.5 + rnd(k, seed + 1))) % (w * 1.1)) - w * 0.05;
        const fy = h * 1.05 - ((rnd(k, seed + 2) * h + t * m * 0.03 * rise) % (h * 1.1));
        ctx.save();
        ctx.translate(fx, fy - bob * m * 0.006);
        ctx.rotate(Math.sin(t + k) * 0.6 + sway);
        ctx.fillStyle = mix([PINK, MINT, LILAC, PEACH][k % 4], '#ffffff', 0.3, a);
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.01, m * 0.035, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    };
    // the tailgate opening framing the sky, own boots at the bottom
    const gateFrame = (lids) => {
      const ix = w * 0.14, iy = h * 0.14, iw = w * 0.72, ih = h * 0.66, rr = m * 0.06;
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.moveTo(ix + rr, iy);
      ctx.arcTo(ix, iy, ix, iy + rr, rr);
      ctx.arcTo(ix, iy + ih, ix + rr, iy + ih, rr);
      ctx.arcTo(ix + iw, iy + ih, ix + iw, iy + ih - rr, rr);
      ctx.arcTo(ix + iw, iy, ix + iw - rr, iy, rr);
      ctx.closePath();
      ctx.fill('evenodd');
      spray(w * 0.5, iy, w * 0.35, PEACH, 0.12);
      catcher(w * 0.5 + Math.sin(t * 0.7) * m * 0.01, iy + m * 0.13, m * 0.08, sway);
      for (const sx of [-1, 1]) {
        const tap = sx > 0 ? bob : 1 - bob;
        ctx.fillStyle = '#20182a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + sx * m * 0.1, h * 0.98 - tap * m * 0.012 * amp, m * 0.055, m * 0.11, sx * 0.15, 0, TAU);
        ctx.fill();
      }
      // heavy eyelids, closing a little more on each downbeat
      if (lids > 0) {
        const c = lids * (0.55 + 0.25 * down);
        ctx.fillStyle = mix(DARK, '#120c18', 0.5, 0.92);
        ctx.beginPath();
        ctx.ellipse(w / 2, -h * 0.2, w * 0.9, h * (0.2 + 0.5 * c), 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 1.2, w * 0.9, h * (0.2 + 0.45 * c), 0, 0, TAU);
        ctx.fill();
      }
    };
    const dreamSky = () => {
      sky(SKY, LILAC, PINK);
      for (let k = 0; k < 5; k++) cloud(((rnd(k, 1) * w + t * m * 0.015 * (k % 3 + 1)) % (w * 1.3)) - w * 0.15, h * (0.55 + rnd(k, 2) * 0.45), m * (0.09 + rnd(k, 3) * 0.07), k % 2 ? '#ffffff' : MINT, 0.55, k * 10);
    };

    // every cut drifts in from the side, the frame floats on the groove
    ctx.save();
    const dir = e.i % 2 ? 1 : -1;
    ctx.translate(dir * w * 0.06 * e.hit * (ch ? 1 : 0) + Math.sin(t * 0.3) * w * 0.012, -bob * m * 0.004 * amp + Math.sin(t * 0.23) * h * 0.01);
    const z = 1 + 0.03 * e.u + 0.01 * down * amp;
    ctx.translate(w / 2, h / 2);
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);

    const evening = ch <= 4, morning = ch >= 9;

    if (shot === 'arrive' || shot === 'drive' || shot === 'away') {
      // the hill road: the SUV climbing toward the sun, or, at the end, going down the far side
      if (morning) sky(SKY, MINT, PEACH); else sky(LILAC, PINK, PEACH);
      sun(w * 0.62, h * (morning ? 0.3 : 0.42), m * 0.2);
      cloud(w * 0.2 + t * m * 0.01, h * 0.25, m * 0.08, '#ffffff', 0.35, 3);
      const base = h * 0.74;
      hill(mix(DUSK, morning ? MINT : LILAC, 0.45), base);
      const close = shot === 'drive';
      const q = shot === 'away' ? lerp(0.3, 1.05, e.u) : close ? 0.45 : lerp(-0.1, 0.4, ch === 0 ? u : e.u);
      const x = w * q, s = close ? m * 0.06 : m * 0.04;
      const y = hillY(x, base) + s * 0.1 - bob * s * 0.12;
      if (close) {
        // tracking alongside: the hill slides by under the wheels
        for (let k = 0; k < 8; k++) {
          const gx = ((rnd(k, 5) - t * 0.15) % 1 + 1) % 1 * w;
          spray(gx, hillY(gx, base) + m * 0.05, m * 0.04, mix(MINT, DUSK, 0.3), 0.5);
        }
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(hillY(x + 4, base) - hillY(x - 4, base), 8));
      spray(0, -s * 2, s * 6, CREAM, 0.35);
      suv(ctx, 0, 0, s, DARK, { glass: mix(PINK, DARK, 0.5), dir: shot === 'away' ? 1 : 1, spin: t * 6, lights: morning ? 0 : 0.6 });
      // the catcher hanging in the back window
      catcher(-s * 2.6, -s * 2.9, s * 0.35, sway);
      ctx.restore();
    }

    if (shot === 'windscreen') {
      // first person at the wheel: the striped sun ahead, the catcher swinging from the mirror
      sky(LILAC, PINK, PEACH);
      sun(w * (0.5 + Math.sin(t * 0.2) * 0.05), h * 0.42, m * 0.22);
      hill(mix(DUSK, LILAC, 0.45), h * 0.6);
      ctx.fillStyle = mix(DUSK, PEACH, 0.3);
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.6); ctx.lineTo(w * 0.52, h * 0.6); ctx.lineTo(w * 0.8, h); ctx.lineTo(w * 0.2, h);
      ctx.fill();
      // the centre dashes rush toward you in time
      for (let k = 0; k < 5; k++) {
        const zz = ((k + (t * 1.2) % 1) / 5), q = zz * zz;
        ctx.fillStyle = mix(CREAM, PEACH, 0.3, 0.8 * zz);
        ctx.fillRect(w * 0.5 - lerp(1, m * 0.02, q) / 2, lerp(h * 0.6, h, q), lerp(1, m * 0.02, q), lerp(2, m * 0.1, q));
      }
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h * 0.08);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.quadraticCurveTo(w * 0.5, h * 0.7, w, h * 0.78); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      catcher(w * 0.62, h * 0.2, m * 0.05, sway * 1.6 + Math.sin(t * 0.9) * 0.05);
      ctx.save();
      ctx.translate(w * 0.38, h * 0.98);
      ctx.rotate(Math.sin(t * 0.5) * 0.12);
      ctx.strokeStyle = '#2a2030';
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.27, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = mix(PEACH, DUSK, 0.3);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        // fingers tapping the wheel on the beat
        ctx.ellipse(sx * m * 0.22, -m * 0.16 - (sx > 0 ? 1 - bob : 0) * m * 0.01, m * 0.03, m * 0.04, sx * 0.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    if (shot === 'camp' || shot === 'hang' || shot === 'lying' || shot === 'morning') {
      if (shot === 'morning') sky(SKY, MINT, PEACH); else sky(LILAC, PINK, PEACH);
      if (shot === 'morning') {
        spray(w * 0.78, h * (0.66 - 0.12 * u), m * 0.3, '#fff2c8', 0.85);
        // birds crossing the morning, wings beating in time
        for (let k = 0; k < 5; k++) {
          const bx = ((rnd(k, 44) + t * 0.04) % 1.2 - 0.1) * w, by = h * (0.15 + 0.2 * rnd(k, 45)), fl = (Math.sin(bar * Math.PI * 2 + k) * 0.5 + 0.5) * m * 0.012;
          ctx.strokeStyle = DARK;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(bx - m * 0.015, by - fl); ctx.lineTo(bx, by); ctx.lineTo(bx + m * 0.015, by - fl);
          ctx.stroke();
        }
      }
      else sun(w * 0.66, h * (0.42 + (ch === 4 ? u * 0.1 : 0)), m * 0.2);
      cloud(w * 0.22 + Math.sin(t * 0.1) * m * 0.05, h * 0.22, m * 0.09, '#ffffff', 0.4, 50);
      const close = shot === 'hang' || shot === 'lying';
      hill(mix(DUSK, shot === 'morning' ? MINT : LILAC, 0.45), h * (close ? 0.86 : 0.76));
      const s = close ? m * 0.085 : m * 0.06;
      const sx = close ? w * 0.62 : w * 0.36, sy = close ? h * 0.92 : h * 0.82;
      suv(ctx, sx, sy, s, DARK, { glass: mix(shot === 'morning' ? SKY : PINK, DARK, 0.45), open: 1, dir: 1 });
      const gx = sx - s * 6.0, gy = sy - s * 4.3; // under the lifted gate
      if (shot === 'lying') {
        // lying in the back, the catcher hanging from the gate above
        ronin(sx - s * 2.4, sy - s * 2.2, s * 0.7, 'stand', -Math.PI / 2 + 0.04 * Math.sin(t * 0.5) - 0.02 * bob);
        catcher(gx + s * 0.5, gy + s * 1.2, s * 0.55, sway, 2);
      } else if (shot === 'hang') {
        // reaching up to tie the catcher on; it settles on each beat
        ronin(gx + s * 0.2, sy - s * 0.05, s * 0.95, 'stand', 0.05 * bob);
        ctx.strokeStyle = DARK;
        ctx.lineWidth = s * 0.15;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx + s * 0.4, sy - s * 2.1);
        ctx.lineTo(gx + s * 0.9, sy - s * (3.1 + 0.15 * bob));
        ctx.stroke();
        catcher(gx + s * 0.95, gy + s * 1.4, s * 0.5, sway * 1.5);
      } else {
        catcher(gx + s * 0.5, gy + s * 1.2, s * 0.5, sway, shot === 'morning' ? 6 : 0);
        if (shot === 'morning') {
          // sitting against the SUV, steam rising from the cup
          ctx.save();
          ctx.translate(sx + s * 5.5, sy - s * 0.02);
          ctx.scale(1, 0.75);
          ronin(0, 0, s * 1.05, 'stand', 0.03 * Math.sin(bar * Math.PI * 0.5));
          ctx.restore();
          for (let k = 0; k < 5; k++) {
            const life = (t * 0.25 + k / 5) % 1;
            spray(sx + s * 6.2 + Math.sin(life * 6 + k) * s * 0.3, sy - s * 2 - life * s * 3, s * 0.4 * (1 + life), '#ffffff', 0.55 * (1 - life));
          }
        } else {
          // standing by the gate, nodding along
          ronin(sx + s * 5.8, sy - bob * s * 0.06, s * 1.05, 'stand', 0.04 * Math.sin(bar * Math.PI));
        }
      }
    }

    if (shot === 'catcher') {
      // insert: the catcher fills the frame against the sky, swinging on the beat
      if (morning) sky(SKY, MINT, PEACH); else sky(LILAC, PINK, PEACH);
      sun(w * 0.3, h * 0.7, m * 0.3);
      for (let k = 0; k < 4; k++) cloud(((rnd(k, 9) * w + t * m * 0.02) % (w * 1.3)) - w * 0.15, h * (0.2 + rnd(k, 8) * 0.6), m * 0.1, '#ffffff', 0.35, 20 + k);
      catcher(w * 0.6, h * 0.36, m * 0.2, sway * 1.2, ch >= 5 ? 8 : 0);
    }

    if (shot === 'gate') {
      // first person, lying in the back, looking out of the tailgate
      if (morning) sky(SKY, MINT, PEACH); else sky(LILAC, PINK, PEACH);
      sun(w * 0.5, h * (0.5 + (ch === 4 ? u * 0.12 : 0)), m * 0.24);
      cloud(w * 0.25 + Math.sin(t * 0.2) * m * 0.06, h * 0.3, m * 0.1, '#ffffff', 0.4, 8);
      ctx.fillStyle = mix(DUSK, morning ? MINT : LILAC, 0.45);
      ctx.fillRect(0, h * 0.78, w, h * 0.3);
      gateFrame(ch === 4 ? smooth(0, 1, u) : 0);
    }

    if (shot === 'sun') {
      // close on the striped sun: the blinds slide a notch on every beat
      sky(LILAC, PINK, PEACH);
      sun(w * 0.5, h * 0.55 + u * h * 0.1, m * 0.46);
      hill(mix(DUSK, LILAC, 0.45), h * 0.9);
      ctx.fillStyle = mix(DARK, '#120c18', 0.5, 0.6 * smooth(0.3, 1, u) * (0.6 + 0.4 * down));
      ctx.fillRect(0, 0, w, h * 0.2 * smooth(0.3, 1, u));
      ctx.fillRect(0, h - h * 0.2 * smooth(0.3, 1, u), w, h);
    }

    if (shot === 'sorting') {
      // the dream: dreams drift into the catcher; the bright ones stay, the grey ones fall through
      dreamSky();
      const cx = w * 0.5, cy = h * 0.44, r = m * 0.24;
      catcher(cx, cy, r, sway * 0.6, 4 + Math.floor(u * 8));
      for (let k = 0; k < 14; k++) {
        const life = ((t * 0.12 + rnd(k, 90)) % 1), good = rnd(k, 91) < 0.55;
        const a0 = rnd(k, 92) * TAU, sx = cx + Math.cos(a0) * w * 0.7, sy = cy + Math.sin(a0) * h * 0.7;
        const tx = cx + (rnd(k, 93) - 0.5) * r, ty = cy + (rnd(k, 94) - 0.5) * r;
        let x, y;
        if (life < 0.6) { const q = smooth(0, 0.6, life); x = lerp(sx, tx, q); y = lerp(sy, ty, q); }
        else if (good) { x = tx; y = ty; }
        else { x = tx; y = ty + (life - 0.6) * h * 1.4; }
        const col = good ? [PINK, MINT, '#ffe2a8'][k % 3] : '#8d8796';
        spray(x, y, m * (0.03 + 0.012 * beat * amp), col, good ? 0.95 : 0.6);
      }
      feathers(10, 40, 0.6);
    }

    if (shot === 'float' || shot === 'dance') {
      dreamSky();
      sun(w * 0.75, h * 0.3, m * 0.2);
      if (shot === 'float') {
        const x = w * 0.45 + Math.sin(t * 0.4) * m * 0.06, y = h * 0.66 + Math.sin(t * 0.6) * m * 0.04 - bob * m * 0.01;
        ronin(x, y, m * 0.075, 'stand', -0.35 + Math.sin(t * 0.3) * 0.2 + sway * 0.5);
      } else {
        // dancing on a cloud, bigger at the top of the dream
        const s = m * (ch === 8 ? 0.1 : 0.085);
        cloud(w * 0.5, h * 0.86, m * 0.16, '#ffffff', 0.85, 77);
        ronin(w * 0.5, h * 0.8, s, 'dance');
      }
      feathers(ch === 8 ? 30 : 18, 40, 0.8);
    }

    if (shot === 'feet') {
      // first person: own boots dangling over the clouds, the dream far below
      sky(LILAC, SKY, MINT);
      for (let k = 0; k < 8; k++) cloud(((rnd(k, 31) * w - t * m * 0.03 * (1 + k % 3)) % (w * 1.3) + w * 1.3) % (w * 1.3) - w * 0.15, h * (0.3 + rnd(k, 32) * 0.7), m * (0.08 + rnd(k, 33) * 0.08), '#ffffff', 0.6, k * 7);
      sun(w * 0.75, h * 0.62, m * 0.12);
      for (const sx of [-1, 1]) {
        const kick = (sx > 0 ? bob : 1 - bob) * m * 0.03 * amp;
        ctx.fillStyle = mix(DARK, LILAC, 0.15);
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + sx * m * 0.08 - m * 0.06, h);
        ctx.lineTo(w * 0.5 + sx * m * 0.08 + m * 0.06, h);
        ctx.lineTo(w * 0.5 + sx * m * 0.12 + m * 0.04, h * 0.5 + kick);
        ctx.lineTo(w * 0.5 + sx * m * 0.12 - m * 0.04, h * 0.5 + kick);
        ctx.fill();
        ctx.fillStyle = '#20182a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + sx * m * 0.12, h * 0.46 + kick, m * 0.055, m * 0.07, 0, 0, TAU);
        ctx.fill();
      }
      feathers(16, 60, 0.8, 1.5);
    }

    if (shot === 'road' || shot === 'shoot' || shot === 'finder') {
      // the dream road: one band of the sun laid down as a path; the SUV waits at the end
      sky(LILAC, PEACH, PINK);
      for (let b = 0; b < 6; b++) {
        const by = h * (0.2 + b * 0.12) + ((slide * h * 0.5) % (h * 0.12));
        ctx.fillStyle = mix(b % 2 ? PINK : PEACH, '#ffffff', 0.2, 0.55);
        ctx.fillRect(-w, by, w * 3, h * 0.04);
      }
      ctx.fillStyle = mix('#ff9a6c', PINK, 0.3);
      ctx.beginPath();
      ctx.moveTo(w * 0.47, h * 0.42);
      ctx.lineTo(w * 0.53, h * 0.42);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      sun(w * 0.5, h * 0.3, m * 0.16);
      spray(w * 0.5, h * 0.42, m * 0.2, '#ffe2a8', 0.6);
      suv(ctx, w * 0.5, h * 0.44, m * 0.012, DARK, { glass: PINK });
      if (shot === 'road') {
        // walking toward it, one step per beat
        const q = (ch === 8 ? u : e.u), walk = lerp(0.98, 0.7, q), sc = lerp(0.085, 0.05, q);
        ronin(w * 0.5 + Math.sin(bar * Math.PI) * m * 0.01, h * walk - bob * m * 0.012, m * sc, 'stand', Math.sin(bar * Math.PI) * 0.06);
      } else if (shot === 'shoot') {
        ronin(w * 0.3, h * 0.95, m * 0.1, 'shoot');
        // the flash, soft, on the downbeat
        spray(w * 0.3 + m * 0.13, h * 0.95 - m * 0.25, m * 0.4 * down, '#ffffff', 0.6 * down);
      } else {
        // through the viewfinder: the sun and the little SUV in the frame
        ctx.fillStyle = mix(DARK, DARK, 0, 0.75);
        ctx.beginPath();
        ctx.rect(-w, -h, w * 3, h * 3);
        ctx.rect(w * 0.15, h * 0.15, w * 0.7, h * 0.68);
        ctx.fill('evenodd');
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w * 0.47, h * 0.24, w * 0.06, h * 0.12);
        for (const [x, y] of [[0.15, 0.15], [0.85, 0.15], [0.15, 0.83], [0.85, 0.83]]) {
          ctx.beginPath();
          ctx.arc(w * x, h * y, m * 0.012, 0, TAU);
          ctx.stroke();
        }
        const sh = Math.pow(down, 3);
        ctx.fillStyle = mix(DARK, DARK, 0, 0.9);
        ctx.fillRect(w * 0.15, h * 0.15, w * 0.7, h * 0.34 * sh);
        ctx.fillRect(w * 0.15, h * (0.83 - 0.34 * sh), w * 0.7, h * 0.34 * sh);
      }
      feathers(10, 80, 0.6);
    }

    if (shot === 'cup') {
      // first person: both hands round the cup, steam, the SUV and the low sun beyond
      sky(SKY, MINT, PEACH);
      spray(w * (0.7 - 0.05 * e.u), h * (0.55 - 0.08 * e.u), m * 0.3, '#fff2c8', 0.8);
      cloud(((t * m * 0.03) % (w * 1.4)) - w * 0.2, h * 0.22, m * 0.08, '#ffffff', 0.6, 12);
      hill(mix(DUSK, MINT, 0.5), h * 0.62);
      suv(ctx, w * 0.25, h * 0.64, m * 0.025, DARK, { glass: mix(SKY, DARK, 0.4), open: 1, dir: -1 });
      // a slow sip: the cup comes up toward you and back down
      const sip = smooth(0.45, 0.7, e.u) * (1 - smooth(0.8, 0.98, e.u));
      const cx = w * 0.52 + Math.sin(t * 0.4) * m * 0.04, cy = h * 0.86 - bob * m * 0.004 - sip * m * 0.12;
      if (sip > 0) { ctx.translate(cx, cy); ctx.scale(1 + sip * 0.35, 1 + sip * 0.35); ctx.translate(-cx, -cy); }
      for (let k = 0; k < 6; k++) {
        const life = (t * 0.3 + k / 6) % 1;
        spray(cx + Math.sin(life * 6 + k) * m * 0.03, cy - m * 0.12 - life * m * 0.35, m * 0.05 * (1 + life), '#ffffff', 0.6 * (1 - life));
      }
      ctx.fillStyle = mix(PINK, CREAM, 0.4);
      ctx.beginPath();
      ctx.moveTo(cx - m * 0.09, cy - m * 0.12);
      ctx.lineTo(cx + m * 0.09, cy - m * 0.12);
      ctx.lineTo(cx + m * 0.075, cy + m * 0.1);
      ctx.lineTo(cx - m * 0.075, cy + m * 0.1);
      ctx.fill();
      ctx.fillStyle = DUSK;
      ctx.beginPath();
      ctx.ellipse(cx, cy - m * 0.12, m * 0.09, m * 0.02, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = mix(PEACH, DUSK, 0.35);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + sx * m * 0.1, cy, m * 0.05, m * 0.07, sx * 0.3, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();

    // phrase changes: a soft pastel bloom, no brighter than half
    const ph = Math.exp(-6 * f.pu * 16);
    if (ch >= 1) {
      ctx.fillStyle = mix(evening ? PINK : morning ? '#fff2c8' : LILAC, '#ffffff', 0.4, 0.3 * ph * amp);
      ctx.fillRect(0, 0, w, h);
    }
    // at the height of the dream the downbeats land in a warm wash
    if (ch === 8) {
      ctx.fillStyle = mix('#ffe2a8', '#ffffff', 0.3, 0.22 * down);
      ctx.fillRect(0, 0, w, h);
    }
  },
};
