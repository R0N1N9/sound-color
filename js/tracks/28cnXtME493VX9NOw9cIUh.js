// Hurt — one string in the dark, the things you gather, the people who leave, and what is left.
// STYLE: grey charcoal on black; one low light from the side; dust as grain.
// STORY: alone by the SUV, a single string sounding. The ronin gathers a mound of dust, and
// for a while others stand beside it; they leave one at a time. Holding on only makes it run
// out faster. A night drive does not shake it. The piano hammers rise until the ronin opens
// both hands and lets the whole mound blow away. After: sitting on the tailgate, a few grains
// left, and they are yours.
//   0 the string in the dark (title)   1 alone by the SUV          2 gathering the mound
//   3 others stand beside it           4 they leave one by one     5 holding on, it runs out
//   6 the night drive                  7 the hammers rise          8 letting it go (climax)
//   9 the tailgate: what remains
// First-person shots: own hands (2, 5, 7, 8), the viewfinder (3, 4), the wheel (6), the
// view out of the open tailgate, boots over the edge (9).
import { rnd, clamp, mix, walker, suv, shooter, smooth, lerp, cut, every, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.65, 0.76, 0.9];
// the framings each chapter cuts between, on the music
const SHOTS = [
  ['string'],
  ['wide', 'string', 'hands', 'close'],
  ['wide', 'close', 'hands'],
  ['wide', 'finder', 'reverse'],
  ['wide', 'finder', 'close', 'reverse'],
  ['hands', 'wide', 'close'],
  ['drive', 'wheel', 'tail'],
  ['wide', 'close', 'hands', 'string'],
  ['wide', 'hands', 'close', 'string'],
  ['tailgate', 'sit'],
];
const ASH = '#91908d';

export default {
  kind: '2d',
  look: { fg: '#d9d6cf', accent: '#a9a7a1', scrim: '#000000' },
  style: { kick: 0.5 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Say the true thing, even when it is quiet.' },
    { at: 0.14, until: 0.235, text: 'You gather what you can carry.' },
    { at: 0.24, until: 0.335, text: 'For a while, others stood beside it.' },
    { at: 0.34, until: 0.435, text: 'One by one, they find somewhere else to be.' },
    { at: 0.44, until: 0.535, text: 'Hold it tighter and it runs out faster.' },
    { at: 0.54, until: 0.645, text: 'Drive all night. It rides along with you.' },
    { at: 0.65, until: 0.755, text: 'It gets loud before it gets honest.' },
    { at: 0.76, until: 0.895, text: 'Open your hands. Let all of it go.' },
    { at: 0.9, until: 0.985, text: 'What remains is small, and it is yours.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = ch === 7 || ch === 8 ? 4 : 8;
    const e = every(f, cad);
    const list = SHOTS[ch], shot = list[e.i % list.length];
    // how loud the song is: quiet, a slow rise, the hammering, then almost nothing
    const loud = smooth(0.5, 0.78, p) * (1 - smooth(0.88, 0.93, p));
    const amp = 0.35 + 0.65 * loud;
    const build = 0.04 + 0.96 * smooth(0.14, 0.32, p);
    const erode = smooth(0.44, 0.54, p) * 0.18; // holding on: it already thins
    const after = smooth(0.78, 0.89, p); // it all blows away
    const storm = smooth(0.66, 0.78, p) * (1 - after);

    ctx.fillStyle = '#040605';
    ctx.fillRect(0, 0, w, h);

    // every cut lands with a small settle from the side, and the frame breathes on the beat
    ctx.save();
    const dir = e.i % 2 ? 1 : -1;
    ctx.translate(dir * w * 0.05 * e.hit * (ch === 0 ? 0 : 1), 0);
    const bob = 1 + 0.008 * beat * amp + 0.012 * down * loud;
    ctx.translate(w / 2, h / 2);
    ctx.scale(bob, bob);
    ctx.translate(-w / 2, -h / 2);

    const ground = h * 0.82, cx = w * 0.64, W = m * 0.44, H = m * 0.32;
    const rx = cx - W * 0.95; // where the ronin stands, left of the mound

    // ---------- pieces ----------
    const light = (a) => {
      // one bare bulb, swinging slowly, so the light is never quite still
      const lx = w * (0.8 + 0.14 * Math.sin(t * 0.55)), ly = h * (0.16 + 0.05 * Math.cos(t * 1.1));
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, m * 1.0);
      g.addColorStop(0, `rgb(145 144 141 / ${a * 1.4})`);
      g.addColorStop(1, 'rgb(145 144 141 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    // the piano hammering one note: more bars and brighter as the song climbs
    const hammers = (level) => {
      const pulse = Math.pow(beat, 0.6) * (0.6 + 0.4 * down);
      for (let i = 0; i < 46; i++) {
        if (i / 46 > level * 1.1 + 0.08) break;
        const a = pulse * (0.04 + 0.3 * rnd(i, 3) * level);
        ctx.fillStyle = `rgb(217 214 207 / ${a})`;
        const bw = 1 + rnd(i, 2) * (3 + 26 * level * level);
        ctx.fillRect(w * rnd(i, 1 + (f.n % 4)) - bw / 2, 0, bw, h * (0.3 + 0.7 * rnd(i, 4) * (0.4 + level)));
      }
    };
    const string = (y, x0, x1, size) => {
      for (let ghost = 0; ghost < 3; ghost++) {
        ctx.strokeStyle = `rgb(217 214 207 / ${0.8 - ghost * 0.28})`;
        ctx.lineWidth = 1.2 * size;
        ctx.beginPath();
        for (let s = 0; s <= 60; s++) {
          const q = s / 60;
          const a = m * (0.012 + 0.03 * amp) * size * (0.15 + beat) * Math.sin(q * Math.PI) * Math.sin(t * 55 + ghost * 2.1 + q * 3);
          ctx.lineTo(x0 + (x1 - x0) * q, y + a);
        }
        ctx.stroke();
      }
    };
    // the mound; at the climax the wind takes it, a few grains stay
    const mound = (wind) => {
      const N = 2000;
      for (let i = 0; i < N; i++) {
        const fall = clamp((build * 1.05 - i / N) * 10);
        if (fall <= 0 || rnd(i, 13) < erode) continue;
        const gx = (rnd(i) + rnd(i, 1) + rnd(i, 2) - 1.5) / 1.5;
        const top = H * Math.exp(-Math.pow(gx * 2.1, 2));
        const hh = rnd(i, 3) * top;
        const drift = wind * (0.25 + hh / H) * (0.5 + rnd(i, 5));
        const sw = storm * m * 0.05 * Math.sin(t * 3 + i + bar * 0.5) * (hh / H);
        const x = cx + gx * W + drift * w * 0.8 + Math.sin(t * 2 + i) * drift * 20 + sw;
        const y = (ground - hh) * (fall * fall) - 30 * (1 - fall) - drift * m * 0.4 * rnd(i, 6) - storm * beat * m * 0.02 * rnd(i, 11) * (hh / H);
        const keep = rnd(i, 10) > 0.985 ? 1 : 1 - clamp(drift * 1.3);
        if (keep <= 0) continue;
        ctx.fillStyle = mix(ASH, '#e9e6df', rnd(i, 8), (0.35 + 0.6 * rnd(i, 7)) * keep);
        const s = 1.3 + rnd(i, 9) * 1.7;
        ctx.fillRect(x, y, s, s);
      }
      // grains still falling onto it while you gather
      if (ch === 2 || ch === 3) for (let i = 0; i < 60; i++) {
        const fy = ((rnd(i, 30) + t * (0.3 + rnd(i, 31) * 0.3)) % 1) * (ground - H * 0.4);
        ctx.fillStyle = `rgb(217 214 207 / ${0.4 + 0.4 * rnd(i, 32)})`;
        ctx.fillRect(cx + (rnd(i, 33) - 0.5) * W * 0.8, fy, 1.5, 1.5 + beat * 2);
      }
    };
    // the others, standing by the mound; each leaves on its own downbeat
    const people = (big) => {
      for (let i = 0; i < 7; i++) {
        const arrive = smooth(0.24 + i * 0.008, 0.25 + i * 0.008, p);
        const gone = smooth(0.345 + i * 0.012, 0.352 + i * 0.012, p);
        const here = arrive * (1 - gone);
        if (here <= 0) continue;
        const x = cx + (i - 3) * W * 0.3 + gone * 60 * (i % 2 ? 1 : -1);
        const s = m * (0.022 + 0.004 * rnd(i, 1)) * big;
        ctx.save();
        ctx.globalAlpha = here * 0.6;
        // a small sway, each on the beat
        ctx.translate(x, ground);
        ctx.rotate(Math.sin(bar * Math.PI + i) * 0.03);
        walker(ctx, 0, 0, s, ASH);
        ctx.restore();
      }
    };
    const ronin = (s) => {
      const c = mix(ASH, '#e9e6df', 0.35 + 0.5 * after);
      if (ch === 2) {
        // kneeling, scooping on every beat
        ctx.save();
        ctx.translate(rx + W * 0.25, ground);
        ctx.scale(1, 0.72);
        ctx.rotate(0.12 + 0.12 * (1 - beat));
        walker(ctx, 0, 0, s, c);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(rx, ground);
      // the cloak catches the wind in the storm; otherwise a slow breath on each beat
      ctx.rotate(storm * 0.06 * Math.sin(t * 4) + 0.015 * beat * amp);
      if (ch >= 8) {
        walker(ctx, 0, 0, s, c);
        // arms open
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(1, s * 0.14);
        ctx.lineCap = 'round';
        const lift = smooth(0, 0.3, u);
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(d * 0.3 * s, -2.0 * s);
          ctx.lineTo(d * (1.0 + 0.3 * lift) * s, (-1.6 - 0.9 * lift) * s);
          ctx.stroke();
        }
      } else if (ch === 3 && rnd(e.i, 5) < 0.5) {
        shooter(ctx, 0, 0, s, c, { dir: 1, flash: down * 0.6 });
      } else walker(ctx, 0, 0, s, c);
      ctx.restore();
    };
    const ground_ = (a) => {
      ctx.fillStyle = `rgb(217 214 207 / ${a})`;
      ctx.fillRect(-w, ground, w * 3, 1);
    };

    // the whole stage, at any framing: zoom about a point, optionally from the other side
    const stage = (zoom, fx, fy, mirror = false) => {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      const z = zoom * (1 + 0.04 * Math.sin(t * 0.21));
      ctx.scale(z * (mirror ? -1 : 1), z);
      ctx.translate(-fx - w * 0.03 * Math.sin(t * 0.27) / zoom, -fy);
      light(0.14 + 0.1 * after + 0.06 * beat * amp);
      if (ch !== 2 || shot !== 'close') string(h * 0.3, w * 0.3, w * 1.2, 1);
      ground_(0.25 + 0.4 * after);
      if (ch <= 1 || ch >= 8) suv(ctx, rx - m * 0.2, ground - 1, m * 0.026, '#2c2d2b', { dir: -1, glass: '#141615', open: ch >= 8 ? smooth(0.5, 1, u) : 0 });
      mound(after);
      people(1);
      ronin(m * 0.028);
      ctx.restore();
    };

    // ---------- framings ----------
    hammers(loud);

    if (shot === 'string') {
      // close on the string: it fills the frame, shaking on every beat
      const lit = ch === 0 ? smooth(0, 0.4, u) : 1;
      light(0.1 * lit + 0.1 * loud);
      // motes drifting through the one light, so the dark is never still
      for (let i = 0; i < 70; i++) {
        const x = ((rnd(i, 50) + t * 0.02 * (0.5 + rnd(i, 51))) % 1) * w, y = ((rnd(i, 52) + t * 0.015) % 1) * h;
        ctx.fillStyle = `rgb(217 214 207 / ${0.2 + 0.35 * rnd(i, 53)})`;
        ctx.fillRect(x, y, 2, 2);
      }
      // a slow camera drift along the string
      ctx.translate(-w * 0.04 * Math.sin(t * 0.2), m * 0.03 * Math.sin(t * 0.13));
      ctx.globalAlpha = lit;
      string(h * 0.48, -w * 0.05, w * 1.05, 2.2 + 2 * loud);
      string(h * 0.56, -w * 0.05, w * 1.05, 0.8 + loud);
      // the fret and the bridge, dark shapes the string runs over
      ctx.fillStyle = '#1a1b19';
      ctx.fillRect(w * 0.08, h * 0.42, m * 0.03, h * 0.2);
      ctx.fillRect(w * 0.86, h * 0.42, m * 0.03, h * 0.2);
      // dust shaken off the string on the hit
      for (let i = 0; i < 40; i++) {
        const age = (bar - f.n) + rnd(i, 2) * 0.5;
        ctx.fillStyle = `rgb(217 214 207 / ${0.5 * Math.exp(-age * 1.5)})`;
        ctx.fillRect(w * rnd(i, f.n % 9), h * 0.5 + age * m * 0.15 * rnd(i, 3), 1.6, 1.6);
      }
      ctx.globalAlpha = 1;
    } else if (shot === 'wide' && ch === 2) {
      stage(1.5 + 0.1 * e.u, lerp(rx, cx, 0.6), ground - m * 0.12);
    } else if (shot === 'wide') {
      stage(ch === 7 || ch === 8 ? 1.05 + 0.1 * u : 1 + 0.06 * u, w * 0.5, h * 0.55);
    } else if (shot === 'close') {
      stage(2.6 + 0.2 * u, ch === 2 ? rx + W * 0.45 : rx + m * 0.04, ground - m * 0.06);
    } else if (shot === 'reverse') {
      // from behind the mound looking back at the ronin; the others large and dark in front
      stage(1.5, rx + W * 0.6, ground - m * 0.08, true);
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const gone = smooth(0.345 + i * 0.03, 0.36 + i * 0.03, p);
        ctx.globalAlpha = (1 - gone) * 0.85 * smooth(0.24, 0.25, p);
        walker(ctx, w * (0.15 + i * 0.35) + Math.sin(t * 0.5 + i) * m * 0.01, h * 1.25, m * 0.16, '#0c0d0c');
      }
      ctx.restore();
    } else if (shot === 'finder') {
      // through the viewfinder: the group, then the gaps where they stood
      stage(1.9, cx, ground - m * 0.07);
      viewfinder(ctx, w, h, m, t, down);
    } else if (shot === 'hands') {
      light(0.1 + 0.1 * loud);
      const open = ch === 8 ? 1 : ch === 5 ? 0.35 + 0.4 * u : ch === 2 ? 0.1 : smooth(0.2, 0.8, e.u);
      hands(ctx, w, h, m, t, open, beat, amp, { rate: ch === 5 ? 2 : 1, wind: ch === 8 ? smooth(0, 0.5, u) : 0, empty: ch === 1, bar });
    } else if (shot === 'drive') {
      drive(ctx, w, h, m, t, bar, beat, loud);
    } else if (shot === 'wheel') {
      wheel(ctx, w, h, m, t, bar, beat, loud);
    } else if (shot === 'tail') {
      tail(ctx, w, h, m, t, bar, beat);
    } else if (shot === 'tailgate') {
      ctx.translate(w * 0.025 * Math.sin(t * 0.45), h * 0.015 * Math.sin(t * 0.3));
      tailgate(ctx, w, h, m, t, bar, beat);
    } else if (shot === 'sit') {
      // wide: the ronin sitting on the open tailgate, the few grains that stayed in the light
      const push = 1 + 0.25 * e.u;
      ctx.translate(w * 0.45, ground);
      ctx.scale(push, push);
      ctx.translate(-w * 0.45, -ground);
      light(0.22 + 0.06 * Math.sin(bar * Math.PI * 0.5));
      ground_(0.5);
      const sx = w * 0.4;
      suv(ctx, sx, ground - 1, m * 0.035, '#2c2d2b', { dir: -1, glass: '#141615', open: 1 });
      ctx.save();
      ctx.translate(sx + m * 0.035 * 4.4, ground - m * 0.035 * 1.2);
      ctx.scale(1, 0.7);
      ctx.rotate(0.02 * Math.sin(bar * Math.PI * 0.5));
      walker(ctx, 0, 0, m * 0.03, '#cfcbc4');
      ctx.restore();
      for (let i = 0; i < 24; i++) {
        const x = w * (0.55 + rnd(i, 40) * 0.4), y = ground - m * 0.01 - rnd(i, 41) * m * 0.3 - (t * 0.01 * m) % (m * 0.05);
        ctx.fillStyle = `rgb(233 230 223 / ${0.25 + 0.6 * Math.abs(Math.sin(bar * Math.PI * 0.5 + i))})`;
        ctx.fillRect(x, y, 2, 2);
      }
      string(h * 0.26, w * 0.1, w * 0.95, 0.6);
    }
    ctx.restore();

    // the biggest bars of the climax land with a soft pale wash, at most once per bar
    if (ch === 8 && u < 0.6) {
      ctx.fillStyle = `rgb(240 238 232 / ${0.32 * down * down * (1 - u)})`;
      ctx.fillRect(0, 0, w, h);
    }
    // phrase changes in the loud part: a dark blink, like an eye closing
    if (ch >= 6 && ch <= 8) {
      ctx.fillStyle = `rgb(0 0 0 / ${f.pu < 0.06 ? 0.5 * (1 - f.pu / 0.06) : 0})`;
      ctx.fillRect(0, 0, w, h);
    }
    // the end goes back to the dark
    const fade = smooth(0.982, 0.998, p);
    if (fade > 0) {
      ctx.fillStyle = `rgb(4 6 5 / ${fade})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};

// Viewfinder overlay: dark surround, corner marks, a focus square, the shutter on the downbeat.
function viewfinder(ctx, w, h, m, t, down) {
  const ix = w * 0.12, iy = h * 0.12, iw = w * 0.76, ih = h * 0.72;
  ctx.fillStyle = 'rgb(0 0 0 / 0.75)';
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.rect(ix, iy, iw, ih);
  ctx.fill('evenodd');
  ctx.strokeStyle = 'rgb(217 214 207 / 0.8)';
  ctx.lineWidth = 1.5;
  const c = m * 0.05;
  for (const [x, y, sx, sy] of [[ix, iy, 1, 1], [ix + iw, iy, -1, 1], [ix, iy + ih, 1, -1], [ix + iw, iy + ih, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x + sx * c, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * c);
    ctx.stroke();
  }
  const fs = m * (0.06 + 0.02 * Math.sin(t * 2));
  ctx.strokeRect(w / 2 - fs, h * 0.48 - fs * 0.7, fs * 2, fs * 1.4);
  ctx.fillStyle = 'rgb(217 214 207 / 0.7)';
  ctx.font = `${Math.round(m * 0.035)}px monospace`;
  ctx.fillText('f/2.8  1/60', ix + m * 0.02, iy + ih - m * 0.02);
  // shutter: two dark blades close and open on the downbeat
  const sh = Math.pow(down, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(ix, iy, iw, ih * 0.5 * sh);
  ctx.fillRect(ix, iy + ih * (1 - 0.5 * sh), iw, ih * 0.5 * sh);
}

// One open hand seen from behind the eyes, palm up, fingers away from you.
function hand(ctx, x, y, s, side, curl) {
  ctx.fillStyle = '#171817';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.55 + side * s * 0.5, y + s * 2.4);
  ctx.lineTo(x + s * 0.55 + side * s * 0.5, y + s * 2.4);
  ctx.lineTo(x + s * 0.42, y + s * 0.55);
  ctx.lineTo(x - s * 0.42, y + s * 0.55);
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = '#8f8c86';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.46, s * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.19;
  for (let n = 0; n < 4; n++) {
    const a = -Math.PI / 2 + (n - 1.5) * 0.2 * side, len = s * (n === 0 || n === 3 ? 0.62 : 0.78) * (1 - curl * 0.35);
    const bx = x + (n - 1.5) * s * 0.21 * side, by = y - s * 0.38;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.lineWidth = s * 0.21;
  ctx.beginPath();
  ctx.moveTo(x + side * s * 0.35, y + s * 0.1);
  ctx.lineTo(x + side * s * (0.8 - curl * 0.2), y - s * 0.35);
  ctx.stroke();
  ctx.fillStyle = 'rgb(0 0 0 / 0.18)';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.08, s * 0.3, s * 0.32, 0, 0, TAU);
  ctx.fill();
}

// First person: looking down at your own two hands; what you gathered runs through them.
function hands(ctx, w, h, m, t, open, beat, amp, { rate, wind, empty, bar }) {
  const s = m * 0.13, y = h * 0.68 + Math.abs(Math.sin(bar * Math.PI)) * m * 0.006 + Math.sin(t * 0.6) * m * 0.025;
  const cxh = w * 0.5 + Math.sin(t * 0.37) * m * 0.05;
  const xs = [cxh - s * 1.05, cxh + s * 1.05];
  if (!empty) for (let i = 0; i < 520; i++) {
    const lane = xs[i % 2] + (rnd(i, 1) - 0.5) * s * 1.6 * (0.6 + open);
    const fy = ((rnd(i, 2) + t * (0.25 + rnd(i, 3) * 0.3) * rate) % 1) * h;
    const a = (0.3 + 0.6 * rnd(i, 4)) * (fy > y + s * 0.4 ? 0.5 + open * 0.5 : 1);
    ctx.fillStyle = `rgb(217 214 207 / ${a})`;
    ctx.fillRect(lane + wind * w * 0.6 * rnd(i, 7) * (fy / h), fy, 1.5, 1.5 + beat * 3 * amp);
  }
  xs.forEach((x, n) => hand(ctx, x, y, s, n ? 1 : -1, 1 - open));
  if (empty) return;
  for (let i = 0; i < 160; i++) {
    if (rnd(i, 9) < open * 0.8) continue;
    const x = xs[i % 2] + (rnd(i, 5) - 0.5) * s * 0.55 + wind * w * rnd(i, 6) * 0.5, yy = y + (rnd(i, 6) - 0.5) * s * 0.6 - wind * m * 0.2 * rnd(i, 8);
    ctx.fillStyle = mix('#c8c4bc', '#f0ede6', rnd(i, 7));
    ctx.fillRect(x, yy, 1.8, 1.8);
  }
}

// The SUV side on at night, the road running under it, dust trailing; a post passes each beat.
function drive(ctx, w, h, m, t, bar, beat, loud) {
  const gy = h * 0.72;
  ctx.fillStyle = '#0a0c0b';
  ctx.fillRect(0, gy, w, h - gy);
  ctx.fillStyle = 'rgb(217 214 207 / 0.35)';
  ctx.fillRect(0, gy, w, 1);
  const fr = (t * 0.77) % 1;
  for (let k = -1; k < 4; k++) {
    const x = w * (1.1 - (k + fr) * 0.4);
    ctx.fillStyle = '#2a2b29';
    ctx.fillRect(x, gy - m * 0.12, m * 0.012, m * 0.12);
  }
  for (let k = 0; k < 30; k++) {
    const x = ((rnd(k, 1) - t * 0.6) % 1 + 1) % 1 * w;
    ctx.fillStyle = 'rgb(145 144 141 / 0.4)';
    ctx.fillRect(x, gy + (h - gy) * rnd(k, 2), m * 0.03, 1);
  }
  const s = m * 0.05, x = w * 0.55, bump = Math.abs(Math.sin(bar * Math.PI)) * m * 0.004;
  // dust behind
  for (let i = 0; i < 160; i++) {
    const age = (rnd(i, 3) + t * 0.8) % 1;
    ctx.fillStyle = `rgb(217 214 207 / ${0.35 * (1 - age)})`;
    ctx.fillRect(x - s * 4.5 - age * w * 0.5, gy - age * m * 0.15 * rnd(i, 4) - m * 0.01, 1.6, 1.6);
  }
  suv(ctx, x, gy - bump, s, '#2c2d2b', { glass: '#181a19', lights: 0.7 + 0.3 * beat, spin: t * 12, lamp: '#e9e6df' });
  // the ronin's hat in the window
  ctx.fillStyle = '#5a5955';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.2, gy - bump - s * 2.75);
  ctx.lineTo(x + s * 0.35, gy - bump - s * 3.25);
  ctx.lineTo(x + s * 0.9, gy - bump - s * 2.75);
  ctx.fill();
  void loud;
}

// First person at the wheel: the road comes at you, a centre line per beat.
function wheel(ctx, w, h, m, t, bar, beat, loud) {
  const vx = w * 0.5, vy = h * 0.42;
  ctx.fillStyle = '#121413';
  ctx.beginPath();
  ctx.moveTo(vx - m * 0.01, vy); ctx.lineTo(vx + m * 0.01, vy); ctx.lineTo(w * 1.1, h); ctx.lineTo(-w * 0.1, h);
  ctx.fill();
  const g = ctx.createRadialGradient(vx, h * 0.75, 0, vx, h * 0.75, m * 0.7);
  g.addColorStop(0, `rgb(217 214 207 / ${0.14 + 0.06 * beat})`);
  g.addColorStop(1, 'rgb(217 214 207 / 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const fr = (t * 1.5) % 1;
  for (let k = 0; k < 6; k++) {
    const z = ((k + fr) / 6), q = z * z;
    const y = lerp(vy, h, q), lw = lerp(1, m * 0.03, q), ln = lerp(2, m * 0.15, q);
    ctx.fillStyle = `rgb(217 214 207 / ${0.5 * z})`;
    ctx.fillRect(vx - lw / 2, y, lw, ln);
  }
  ctx.fillStyle = '#020302';
  ctx.fillRect(0, 0, w, h * 0.08);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.12, 0); ctx.lineTo(0, h * 0.85); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.88, 0); ctx.lineTo(w, h * 0.85); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.5, h * 0.72, w, h * 0.8); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
  // grains on the dash, shaking on each beat
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = 'rgb(217 214 207 / 0.6)';
    ctx.fillRect(w * (0.55 + rnd(i, 4) * 0.3), h * 0.77 - beat * m * 0.006 * rnd(i, 5), 1.6, 1.6);
  }
  ctx.save();
  ctx.translate(w * 0.4, h * 0.95);
  ctx.rotate(Math.sin(t * 0.7) * 0.1);
  ctx.strokeStyle = '#2b2c2a';
  ctx.lineWidth = m * 0.03;
  ctx.beginPath();
  ctx.arc(0, 0, m * 0.27, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.fillStyle = '#8f8c86';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sx * m * 0.22, -m * 0.16, m * 0.028, m * 0.04, sx * 0.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  void loud;
}

// From behind: the tail lights pulsing on the beat, the dust closing over the road.
function tail(ctx, w, h, m, t, bar, beat) {
  const vx = w * 0.5, vy = h * 0.45;
  ctx.fillStyle = '#0d0f0e';
  ctx.beginPath();
  ctx.moveTo(vx - m * 0.01, vy); ctx.lineTo(vx + m * 0.01, vy); ctx.lineTo(w, h); ctx.lineTo(0, h);
  ctx.fill();
  // the verge posts rushing out past either side
  for (let k = 0; k < 8; k++) {
    const z = ((k / 8) + t * 0.6) % 1, q = z * z;
    for (const sd of [-1, 1]) {
      ctx.fillStyle = `rgb(145 144 141 / ${0.6 * z})`;
      ctx.fillRect(vx + sd * lerp(m * 0.05, w * 0.7, q), lerp(vy, h * 1.2, q) - lerp(2, m * 0.3, q), lerp(1, m * 0.025, q), lerp(2, m * 0.3, q));
    }
  }
  const x = vx + Math.sin(t * 0.5) * m * 0.08, y = h * 0.66 + Math.abs(Math.sin(bar * Math.PI)) * m * 0.006, s = m * 0.12 * (1 - 0.15 * Math.sin(t * 0.3));
  ctx.fillStyle = '#3a3b39';
  ctx.fillRect(x - s, y - s * 0.9, s * 2, s * 0.9);
  ctx.fillRect(x - s * 0.85, y - s * 1.45, s * 1.7, s * 0.6);
  ctx.fillStyle = '#1a1b1a';
  ctx.fillRect(x - s * 0.7, y - s * 1.38, s * 1.4, s * 0.45);
  ctx.fillStyle = '#5a5955'; // the hat, seen through the back window
  ctx.beginPath();
  ctx.moveTo(x - s * 0.35, y - s * 1.0); ctx.lineTo(x - s * 0.1, y - s * 1.25); ctx.lineTo(x + s * 0.15, y - s * 1.0);
  ctx.fill();
  for (const sx of [-1, 1]) {
    const g = ctx.createRadialGradient(x + sx * s * 0.8, y - s * 0.6, 0, x + sx * s * 0.8, y - s * 0.6, s * (0.5 + 0.4 * beat));
    g.addColorStop(0, 'rgb(200 190 185 / 0.9)');
    g.addColorStop(1, 'rgb(200 190 185 / 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - s * 2, y - s * 2, s * 4, s * 3);
  }
  ctx.fillStyle = '#060707';
  ctx.fillRect(x - s * 0.85, y - s * 0.05, s * 0.4, s * 0.3);
  ctx.fillRect(x + s * 0.45, y - s * 0.05, s * 0.4, s * 0.3);
  for (let i = 0; i < 260; i++) {
    const age = (rnd(i, 3) + t * 0.5) % 1;
    ctx.fillStyle = `rgb(217 214 207 / ${0.4 * age})`;
    ctx.fillRect(x + (rnd(i, 4) - 0.5) * s * 2 * (1 + age * 4), y + age * (h - y), 1.6 + age * 2, 1.6 + age * 2);
  }
  void bar;
}

// First person from the open tailgate: lid above, cargo floor below, boots over the edge, the empty ground.
function tailgate(ctx, w, h, m, t, bar, beat) {
  const gy = h * 0.6;
  const g = ctx.createLinearGradient(0, 0, 0, gy);
  g.addColorStop(0, '#0b0d0c');
  g.addColorStop(1, '#3a3b38');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, gy);
  ctx.fillStyle = '#1c1e1c';
  ctx.fillRect(0, gy, w, h - gy);
  ctx.fillStyle = 'rgb(217 214 207 / 0.5)';
  ctx.fillRect(0, gy, w, 1);
  // the few grains that stayed, each catching the light on its own beat
  for (let i = 0; i < 40; i++) {
    const x = w * rnd(i, 21), y = gy + (h - gy) * Math.pow(rnd(i, 22), 2) * 0.5;
    const on = (Math.floor(bar) + i) % 4 === 0 ? beat : 0;
    ctx.fillStyle = `rgb(233 230 223 / ${0.25 + 0.3 * Math.abs(Math.sin(t * 0.8 + i)) + 0.45 * on})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // the last of it still drifting past on the wind
  for (let i = 0; i < 50; i++) {
    const x = ((rnd(i, 60) + t * 0.05 * (0.6 + rnd(i, 61))) % 1) * w, y = h * (0.2 + 0.4 * rnd(i, 62)) + Math.sin(t + i) * m * 0.02;
    ctx.fillStyle = `rgb(233 230 223 / ${0.35 + 0.4 * rnd(i, 63)})`;
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  ctx.fillStyle = '#020302';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.12); ctx.lineTo(w * 0.86, h * 0.17); ctx.lineTo(w * 0.14, h * 0.17); ctx.lineTo(0, h * 0.12);
  ctx.fill();
  ctx.fillRect(0, 0, w * 0.07, h);
  ctx.fillRect(w * 0.93, 0, w * 0.07, h);
  ctx.fillStyle = '#121312';
  ctx.fillRect(0, h * 0.88, w, h * 0.12);
  ctx.fillStyle = 'rgb(145 144 141 / 0.4)';
  ctx.fillRect(w * 0.07, h * 0.88, w * 0.86, 2);
  // two legs over the edge, boots swinging slowly with the beat
  for (const side of [-1, 1]) {
    const sw = Math.sin(bar * Math.PI * 0.5 + (side > 0 ? 0 : Math.PI)) * m * 0.012;
    const tx = w * 0.5 + side * m * 0.13, kx = w * 0.5 + side * m * 0.12, fx = w * 0.5 + side * m * 0.15 + sw;
    const ky = h * 0.8, fy = h * 0.66 - Math.abs(sw) * 0.5;
    ctx.fillStyle = '#3c3d3a';
    ctx.beginPath();
    ctx.moveTo(kx - m * 0.05, ky); ctx.lineTo(kx + m * 0.05, ky); ctx.lineTo(fx + m * 0.035, fy); ctx.lineTo(fx - m * 0.035, fy);
    ctx.fill();
    ctx.fillStyle = '#4a4b47';
    ctx.beginPath();
    ctx.moveTo(tx - m * 0.1, h); ctx.lineTo(tx + m * 0.1, h); ctx.lineTo(kx + m * 0.065, ky); ctx.lineTo(kx - m * 0.065, ky);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(kx, ky, m * 0.066, m * 0.035, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0d0e0d';
    ctx.beginPath();
    ctx.moveTo(fx - m * 0.036, fy + m * 0.01);
    ctx.lineTo(fx + m * 0.036, fy + m * 0.01);
    ctx.lineTo(fx + m * 0.03 + side * m * 0.008, fy - m * 0.07);
    ctx.quadraticCurveTo(fx + side * m * 0.01, fy - m * 0.1, fx - m * 0.03 + side * m * 0.008, fy - m * 0.07);
    ctx.fill();
    ctx.fillStyle = 'rgb(217 214 207 / 0.35)';
    ctx.fillRect(fx - m * 0.036, fy + m * 0.01, m * 0.072, 1.5);
  }
  ctx.fillStyle = 'rgb(217 214 207 / 0.06)';
  ctx.fillRect(0, 0, w, h * (0.04 + 0.02 * beat));
}
