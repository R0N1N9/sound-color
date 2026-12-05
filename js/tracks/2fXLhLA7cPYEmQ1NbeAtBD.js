// Badfish — Sublime. A lazy, sun-bleached surface over a habit that keeps
// pulling you under; drifting, half-admitting it, then getting back up.
// STYLE: beach sticker art — flat bright shapes with fat white die-cut borders
// and drop shadows, slapped on a sun-faded board; corners peel, stickers
// wobble on tens. Cuts land on the music; on a phrase change the old frame
// peels away like a sticker.
// STORY: a day parked at the beach. The ronin drives down the coast, camps
// with the tailgate up, walks out to the end of the pier and fishes while
// something circles below. It bites, pulls them in, and they let the haze
// carry them; the swell rises, a wave knocks them flat, and they come up
// dancing on the sand. At dusk they photograph the sun going down.
//   0 the grinning sun (title)          1 the drive down the coast      2 camp: tailgate up, radio on
//   3 out along the pier                 4 something circling the hook   5 the bite, the pull, the splash
//   6 the haze: floating                 7 the swell rises               8 the wave, then dancing (climax)
//   9 dusk: a photograph of the sun going down, and night at the car
import { rnd, clamp, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.86];
const STEP = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8]; // beats per framing, chapter by chapter
const SUN = '#ffc93c', SEA = '#2bb3c0', DEEP = '#13707d', SAND = '#f2dca5', INK = '#2e2722', PINK = '#ff7a8a', BOARD = '#f6f1e2';
const SKIN = '#c98b5e', WOOD = '#b07a4a', LEAF = '#3fae5a', PALE = '#9fe3ea';
const PANEL = [SUN, PINK, SEA, LEAF, '#ff9a5a', PALE];

export default {
  kind: '2d',
  look: { fg: '#2e2722', accent: '#ff7a8a', scrim: '#f6f1e2' },
  style: { fps: 10, overlay: 'grain', grade: 'saturate(1.15)', type: 'sans' },
  acts: [
    { at: 0.05, until: 0.135, text: 'Windows down. Nowhere to be.' },
    { at: 0.14, until: 0.235, text: 'Easy days. Maybe a little too easy.' },
    { at: 0.24, until: 0.335, text: 'Out to the end of the pier, same as always.' },
    { at: 0.34, until: 0.435, text: 'Something keeps circling just under the surface.' },
    { at: 0.44, until: 0.535, text: 'It bites. You let it pull you in.' },
    { at: 0.54, until: 0.635, text: 'You drift a while and call it rest.' },
    { at: 0.64, until: 0.715, text: 'The water starts to rise around you.' },
    { at: 0.72, until: 0.855, text: 'A wave knocks you flat. You get up dancing.' },
    { at: 0.86, until: 0.97, text: 'Not fixed. Still here. Still moving.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const E = clamp(f.energy ?? 0.7, 0.3, 1);
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = STEP[ch], ev = every(f, cad);
    const k0 = Math.floor((MARKS[ch] * (f.len || 185) * (f.bpm || 93)) / 60 / cad);
    const fr = Math.max(0, ev.i - k0); // framing within this chapter; 0 at its start
    const since = bar - ev.i * cad; // beats since the last cut
    const bb = bounce(f); // 0 on every beat, 1 halfway between
    const wob = (n) => Math.sin(t * 2 + n) * m * 0.003;

    // a sticker: white die-cut edge, soft drop shadow, flat fill
    const sticker = (path, fill, { border = m * 0.014, n = 0 } = {}) => {
      ctx.save();
      ctx.translate(wob(n), wob(n + 2));
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(40,30,20,0.35)';
      ctx.shadowBlur = m * 0.012;
      ctx.shadowOffsetY = m * 0.006;
      path();
      if (border > 0) {
        ctx.lineWidth = border * 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = border > 0 ? '#ffffff' : fill;
      ctx.fill();
      path();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };
    const box = (x, y, bw, bh, r = m * 0.02) => () => { ctx.beginPath(); ctx.roundRect(x, y, bw, bh, r); };
    const oval = (x, y, rx, ry, a = 0) => () => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); };

    // the camera: every framing is a view onto a set, bobbing on the beat and jolting on the cut
    const view = (cx, cy, z, fn, rot = 0) => {
      ctx.save();
      const zz = z * (1 + 0.03 * ev.hit + 0.012 * beat * E);
      ctx.translate(w / 2 + Math.sin(t * 0.7) * m * 0.006, h / 2 + beat * m * 0.006 * E);
      ctx.rotate(rot + (rnd(ev.i, 3) - 0.5) * 0.06 * ev.hit);
      ctx.scale(zz, zz);
      ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    };

    // the grinning sun, a sticker of its own; mood 1 grins, 0 an open-mouthed "oh"
    const sunSticker = (x, y, r, n = 0, mood = 1) => {
      sticker(() => {
        ctx.beginPath();
        for (let a = 0; a <= 24; a++) {
          const rr = r * (a % 2 ? 1.0 : 1.28 + 0.1 * beat * E), aa = (a / 24) * TAU + t * 0.2 + bar * 0.05;
          ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr);
        }
        ctx.closePath();
      }, SUN, { n });
      ctx.fillStyle = INK;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * r * 0.32, y - r * 0.15, r * 0.08, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = INK;
      ctx.lineWidth = r * 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (mood > 0.5) ctx.arc(x, y + r * 0.05, r * 0.42, 0.2 + 0.08 * (1 - bb), Math.PI - 0.2);
      else ctx.ellipse(x, y + r * 0.35, r * 0.12, r * 0.16 * (1 + 0.3 * beat), 0, 0, TAU);
      ctx.stroke();
    };

    // the shore: sky, sea with drifting white wave dashes that lift on the beat, then sand
    const beach = ({ hz = 0.5, sky = [PALE, '#d8f4f4'], sea = SEA, seaH = 0.14, sand = SAND, sun = [0.8, 0.2, 0.07], mood = 1 } = {}) => {
      const g = ctx.createLinearGradient(0, -h * 0.2, 0, h * hz);
      g.addColorStop(0, sky[0]);
      g.addColorStop(1, sky[1]);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * (1 + hz) + 1);
      if (sun) sunSticker(w * sun[0], h * sun[1], m * sun[2], 9, mood);
      ctx.fillStyle = sea;
      ctx.fillRect(-w, h * hz, w * 3, h * seaH + 1);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let k = 0; k < 10; k++) {
        const x = (((k * 0.23 + t * 0.02 * (1 + (k % 3))) % 1.4) - 0.2) * w;
        const y = h * (hz + 0.02 + ((k % 4) / 4) * seaH * 0.85) - (1 - bb) * m * 0.004;
        ctx.beginPath();
        ctx.roundRect(x, y, m * (0.05 + 0.03 * (k % 2)), m * 0.008, m * 0.004);
        ctx.fill();
      }
      if (sand) {
        ctx.fillStyle = sand;
        ctx.fillRect(-w, h * (hz + seaH), w * 3, h * 2);
      }
    };

    const palm = (x, y, s, n) => {
      sticker(() => { ctx.beginPath(); ctx.moveTo(x - s * 0.06, y); ctx.quadraticCurveTo(x + s * 0.1, y - s * 0.5, x + s * 0.02, y - s); ctx.lineTo(x + s * 0.08, y - s); ctx.quadraticCurveTo(x + s * 0.16, y - s * 0.5, x + s * 0.06, y); ctx.closePath(); }, '#8a5a32', { n, border: s * 0.02 });
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.6 + Math.sin(t + k) * 0.05 + (1 - bb) * 0.07 * E * (k - 2) * 0.5;
        sticker(oval(x + s * 0.05 + Math.cos(a) * s * 0.3, y - s + Math.sin(a) * s * 0.2, s * 0.32, s * 0.08, a), LEAF, { n: n + k + 1, border: s * 0.02 });
      }
    };

    // the SUV with the surfboard on the rack; who = 'drive' puts the ronin's hat in the window
    const car = (x, y, s, { open = 0, spin = 0, dir = 1, glass = PALE, who } = {}) => {
      sticker(oval(x - dir * s * 1.4, y - s * 4.75, s * 3.6, s * 0.38), PINK, { n: 10, border: s * 0.16 });
      suv(ctx, x, y, s, INK, { open, glass, spin, dir });
      if (who === 'drive') walker(ctx, x + dir * s * 0.1, y - 2.6 * s, s * 0.3, INK);
    };

    // the ronin walking: steps once per beat, cloak bobbing
    const walk = (x, y, s, dir = 1, col = INK) => {
      const sw = Math.sin(Math.PI * bar), lift = (1 - bb) * s * 0.18;
      ctx.strokeStyle = col;
      ctx.lineWidth = s * 0.22;
      ctx.lineCap = 'round';
      for (const k of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + k * s * 0.18, y - s * 0.55 - lift);
        ctx.lineTo(x + dir * k * sw * s * 0.45, y - (k * sw > 0 ? s * 0.12 : 0));
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(x, y - s * 0.5 - lift);
      ctx.rotate(dir * 0.06 * (1 - bb));
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    // sitting (on a tailgate, on the pier end): squashed walker that nods on the beat
    const sit = (x, y, s, nod = 1, lean = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lean + 0.07 * nod * (1 - bb) * E);
      ctx.scale(1, 0.72);
      walker(ctx, 0, 0, s, INK);
      ctx.restore();
    };

    // little sticker stars that pop on each beat (j = which beat)
    const pops = (n, y0, cols = PANEL) => {
      for (let k = 0; k < n; k++) {
        const j = f.n - k, a = bar - j;
        if (a < 0 || a > n) continue;
        const x = w * (0.1 + rnd(j, 31) * 0.8), y = h * (y0 + rnd(j, 32) * 0.3) - a * m * 0.04;
        const r = m * 0.025 * (1 - a / (n + 1)) * (1 + 0.5 * Math.exp(-a * 6));
        sticker(() => {
          ctx.beginPath();
          for (let q = 0; q < 10; q++) { const rr = q % 2 ? r * 0.45 : r, aa = (q / 10) * TAU + j; ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
          ctx.closePath();
        }, cols[j % cols.length], { n: j, border: m * 0.005 });
      }
    };

    // ---------- the sets ----------

    // the open road down the coast, side on; the SUV bounces on every beat
    const drive = () => {
      beach({ hz: 0.42, seaH: 0.16, sun: [0.78, 0.18, 0.07] });
      ctx.fillStyle = '#8f8a80';
      ctx.fillRect(-w, h * 0.74, w * 3, h * 0.12);
      ctx.fillStyle = '#ffffff';
      for (let k = -2; k < 12; k++) ctx.fillRect(((k * 0.16 - ((bar * 0.25) % 0.16)) * w), h * 0.795, w * 0.07, m * 0.008);
      for (let k = 0; k < 4; k++) {
        const x = ((((k * 0.37 - bar * 0.06) % 1.5) + 1.5) % 1.5 - 0.25) * w;
        palm(x, h * 0.72, m * 0.32, 20 + k * 6);
      }
      car(w * 0.5, h * 0.84 - (1 - bb) * m * 0.006, m * 0.045, { spin: -bar * 3, dir: -1, who: 'drive' });
    };
    // first person, hands on the wheel; the bobblehead on the dash dances every beat
    const povWheel = () => {
      beach({ hz: 0.42, seaH: 0.1, sand: '#e6cf98', sun: [0.62, 0.2, 0.06] });
      ctx.fillStyle = '#8f8a80';
      ctx.beginPath(); ctx.moveTo(w * 0.47, h * 0.52); ctx.lineTo(w * 0.53, h * 0.52); ctx.lineTo(w * 1.0, h); ctx.lineTo(w * 0.0, h); ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 6; k++) {
        const q = ((k / 6 + bar * 0.125) % 1), y = lerp(h * 0.53, h * 1.05, q * q), ww = lerp(m * 0.004, m * 0.03, q * q);
        ctx.fillRect(w * 0.5 - ww / 2, y, ww, lerp(m * 0.01, m * 0.08, q * q));
      }
      for (let k = 0; k < 4; k++) {
        const q = (k / 4 + bar / 16) % 1, s = q * q, side = k % 2 ? 1 : -1;
        palm(w * 0.5 + side * w * lerp(0.06, 1.0, s), lerp(h * 0.52, h * 1.1, s), m * lerp(0.05, 0.9, s), 40 + k * 6);
      }
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 1.08);
      ctx.beginPath(); ctx.moveTo(-w, h * 0.08); ctx.lineTo(w * 0.06, h * 0.08); ctx.lineTo(0, h * 0.78); ctx.lineTo(-w, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w * 2, h * 0.08); ctx.lineTo(w * 0.94, h * 0.08); ctx.lineTo(w, h * 0.78); ctx.lineTo(w * 2, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-w, h * 0.78); ctx.quadraticCurveTo(w * 0.5, h * 0.7, w * 2, h * 0.78); ctx.lineTo(w * 2, h * 2); ctx.lineTo(-w, h * 2); ctx.fill();
      dancer(ctx, w * 0.74, h * 0.76, m * 0.022, PINK, bar);
      const turn = Math.sin(t * 0.6) * 0.15 + (1 - bb) * 0.03;
      ctx.strokeStyle = '#4a3c33';
      ctx.lineWidth = m * 0.03;
      ctx.beginPath(); ctx.ellipse(w * 0.36, h * 1.0, m * 0.24, m * 0.15, turn, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      for (const s of [-1, 1]) {
        const a = -Math.PI / 2 + s * 0.8 + turn;
        sticker(oval(w * 0.36 + Math.cos(a) * m * 0.24, h * 1.0 + Math.sin(a) * m * 0.15, m * 0.045, m * 0.03, a), SKIN, { n: 50 + s, border: m * 0.008 });
      }
    };
    // camp: parked on the sand, tailgate up, the ronin on the tailgate with the radio
    const camp = (ronin = 'sit') => {
      beach({ hz: 0.48, seaH: 0.13, sun: [0.82, 0.2, 0.07] });
      palm(w * 0.12, h * 0.8, m * 0.45, 11);
      const sx = w * 0.52, sy = h * 0.82, s = m * 0.05;
      car(sx, sy, s, { open: 1 });
      if (ronin === 'sit') sit(sx - s * 5, sy - s * 0.6, s * 0.9);
      radio(sx - s * 6.6, sy - s * 0.3, s * 0.55);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.004;
      ctx.beginPath(); ctx.moveTo(sx - s * 4, sy); ctx.lineTo(sx - s * 7.5, sy - s * 5.5); ctx.stroke(); // rod leaning on the car
    };
    const radio = (x, y, s) => {
      sticker(box(x - s * 1.6, y - s * 2, s * 3.2, s * 2, s * 0.3), PINK, { n: 60, border: s * 0.2 });
      for (const d of [-1, 1]) {
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.arc(x + d * s * 0.8, y - s, s * 0.55 * (1 + 0.15 * beat * E), 0, TAU); ctx.fill();
        ctx.fillStyle = SAND;
        ctx.beginPath(); ctx.arc(x + d * s * 0.8, y - s, s * 0.18 * (1 + 0.4 * beat), 0, TAU); ctx.fill();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = s * 0.12;
      ctx.beginPath(); ctx.moveTo(x + s * 1.2, y - s * 2); ctx.lineTo(x + s * 2, y - s * 3.4); ctx.stroke();
    };
    // first person out of the open tailgate: own feet dangling, swinging on the beat
    const povGate = () => {
      beach({ hz: 0.42, seaH: 0.14, sun: [0.66, 0.22, 0.07] });
      palm(w * 0.82, h * 0.72, m * 0.4, 70);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.rect(-w, -h, w * 3, h * 3); ctx.roundRect(w * 0.1, h * 0.1, w * 0.8, h * 0.6, m * 0.05); ctx.fill('evenodd');
      ctx.fillStyle = '#4a3c33';
      ctx.fillRect(-w, h * 0.7, w * 3, h * 0.08);
      sticker(box(w * 0.18, h * 0.66, w * 0.3, h * 0.1, m * 0.02), PINK, { n: 71, border: m * 0.006 }); // a towel on the bed
      for (const s of [-1, 1]) {
        const sw = Math.sin(Math.PI * bar + (s > 0 ? 0 : Math.PI));
        const fx = w * 0.5 + s * w * 0.1 + sw * m * 0.04, fy = h * 0.86 - Math.abs(sw) * m * 0.03;
        ctx.strokeStyle = '#3c5a8a'; ctx.lineWidth = m * 0.07; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(w * 0.5 + s * w * 0.1, h * 1.1); ctx.lineTo(fx, fy + m * 0.03); ctx.stroke();
        sticker(oval(fx, fy, m * 0.05, m * 0.032, s * 0.3), SKIN, { n: 72 + s, border: m * 0.008 });
      }
    };
    // the radio, close: speakers pump, sticker notes fly up
    const radioClose = () => {
      ctx.fillStyle = mix(BOARD, PALE, 0.5); ctx.fillRect(-w, -h, w * 3, h * 3);
      radio(w * 0.5, h * 0.8, m * 0.17);
      pops(4, 0.15);
    };
    // the pier, side on, out over the sea
    const pier = (rx, pose = 'walk', s = m * 0.05) => {
      beach({ hz: 0.38, seaH: 0.8, sand: null, sun: [0.86, 0.17, 0.065] });
      const py = h * 0.6;
      for (let k = 0; k < 14; k++) sticker(box(-w * 0.3 + k * w * 0.1, py, m * 0.025, h * 0.3, m * 0.004), '#8a5a32', { n: 80 + k, border: m * 0.004 });
      sticker(box(-w * 0.4, py - m * 0.01, w * 1.2, m * 0.035, m * 0.006), WOOD, { n: 79, border: m * 0.006 });
      if (pose === 'walk') {
        walk(rx, py - m * 0.012, s, 1);
        ctx.strokeStyle = INK; ctx.lineWidth = m * 0.004;
        ctx.beginPath(); ctx.moveTo(rx - s * 0.3, py - s * 2); ctx.lineTo(rx - s * 2.8, py - s * 4.2); ctx.stroke();
      }
    };
    // first person: own feet on the planks, one step a beat
    const povFeet = (sand = false) => {
      ctx.fillStyle = sand ? SAND : DEEP; ctx.fillRect(-w, -h, w * 3, h * 3);
      const q = f.n + smooth(0, 0.45, bar - f.n);
      if (!sand) for (let k = -1; k < 9; k++) {
        const y = (((k + q) % 9) / 9) * h * 1.3 - h * 0.15;
        sticker(box(w * 0.18, y, w * 0.64, h * 0.1, m * 0.008), WOOD, { n: 90 + k, border: m * 0.005 });
      } else for (let k = 0; k < 14; k++) {
        const j = f.n - k; // footprints left on each beat, trailing behind
        ctx.fillStyle = 'rgba(160,120,70,0.4)';
        ctx.beginPath(); ctx.ellipse(w * (0.5 + (j % 2 ? 0.08 : -0.08) + Math.sin(j * 0.7) * 0.15), h * 0.75 + (bar - j) * m * 0.05, m * 0.03, m * 0.045, 0, 0, TAU); ctx.fill();
      }
      for (const s of [-1, 1]) {
        const front = (f.n % 2 ? 1 : -1) === s, lift = front ? (1 - smooth(0, 0.5, bar - f.n)) : 0;
        const fx = w * 0.5 + s * w * 0.08 + (sand ? Math.sin(bar * Math.PI) * s * m * 0.03 : 0), fy = h * (front ? 0.7 : 0.92) - lift * m * 0.05;
        sticker(oval(fx, fy, m * 0.045, m * 0.07), SKIN, { n: 95 + s, border: m * 0.01 });
        ctx.fillStyle = PINK; ctx.fillRect(fx - m * 0.045, fy - m * 0.02, m * 0.09, m * 0.02);
      }
    };
    // first person, looking down the rod at the water
    const povRod = (bend = 0, bite = 0) => {
      ctx.fillStyle = DEEP; ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let r = 0; r < 7; r++) {
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = m * 0.004;
        ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.55, m * (0.1 + r * 0.07 + ((bar * 0.02) % 0.07)), m * (0.04 + r * 0.028), 0, 0, TAU); ctx.stroke();
      }
      const hx = w * 0.5, hy = h * 0.6 + beat * m * 0.012 + bite * (1 - bb) * m * 0.03;
      const a = bite ? Math.PI / 2 + Math.sin(t * 6) * 0.4 : t * 0.9, rr = bite ? 0.05 : 1;
      fish(hx + Math.cos(a) * m * 0.16 * rr, hy + Math.sin(a) * m * 0.07 * rr + bite * m * 0.08, a + Math.PI / 2, m * 0.06, 20);
      sticker(oval(hx, hy, m * 0.018, m * 0.018), '#ff4040', { n: 22, border: m * 0.005 }); // the float
      for (let b = 0; b < 4; b++) sticker(box(-m * 0.05 + b * w * 0.27, h * 0.86, w * 0.26, h * 0.2, m * 0.01), WOOD, { n: 21 + b, border: m * 0.006 });
      const tip = [w * (0.62 - bend * 0.05) + wob(30) * 3, h * (0.28 + bend * 0.22)];
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = m * 0.0025;
      ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo(hx + m * 0.04 * (1 - bend), lerp(h * 0.4, hy, bend), hx, hy); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = m * 0.012; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.42, h * 1.05); ctx.quadraticCurveTo(w * 0.52, h * (0.5 + bend * 0.1), tip[0], tip[1]); ctx.stroke();
      for (const q of [0.82, 0.95]) {
        const x = lerp(w * 0.42, tip[0], 1 - q), y = lerp(h * 1.05, tip[1], 1 - q);
        sticker(oval(x, y, m * 0.045, m * 0.03, -0.9), SKIN, { n: 30 + q * 10, border: m * 0.008 });
      }
    };
    const fish = (x, y, a, s, n) => {
      sticker(() => {
        ctx.beginPath();
        ctx.ellipse(x, y, s, s * 0.46, a, 0, TAU);
        const tx = x - Math.cos(a) * s * 1.15, ty = y - Math.sin(a) * s * 1.15, swish = Math.sin(t * 8) * 0.3;
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(a + 0.6 + swish) * s * 0.6, ty - Math.sin(a + 0.6 + swish) * s * 0.6);
        ctx.lineTo(tx - Math.cos(a - 0.6 + swish) * s * 0.6, ty - Math.sin(a - 0.6 + swish) * s * 0.6);
        ctx.closePath();
      }, PINK, { n, border: m * 0.008 });
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55 - s * 0.1, s * 0.09, 0, TAU); ctx.fill();
    };
    // under the water: light shafts, the hook, the fish, bubbles on every beat
    const under = (pull = 0) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, SEA); g.addColorStop(1, '#0b4a55');
      ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let k = 0; k < 5; k++) { const x = w * (0.1 + k * 0.2) + Math.sin(t * 0.3 + k) * m * 0.04; ctx.beginPath(); ctx.moveTo(x, -h * 0.1); ctx.lineTo(x + m * 0.06, -h * 0.1); ctx.lineTo(x + m * 0.2, h * 1.1); ctx.lineTo(x + m * 0.1, h * 1.1); ctx.fill(); }
      const hx = w * 0.5 + pull * Math.sin(t * 5) * m * 0.05, hy = h * (0.45 + pull * 0.2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = m * 0.003;
      ctx.beginPath(); ctx.moveTo(w * 0.5, -h); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = m * 0.005;
      ctx.beginPath(); ctx.arc(hx, hy + m * 0.02, m * 0.02, 0, Math.PI); ctx.stroke();
      const a = pull ? Math.PI * 0.6 : t * 0.9;
      const fx = pull ? hx - m * 0.06 : w * 0.5 + Math.cos(a) * m * 0.3, fy = pull ? hy + m * 0.1 : h * 0.55 + Math.sin(a) * m * 0.12;
      fish(fx, fy, pull ? -Math.PI / 2 + 0.3 : a + Math.PI / 2, m * 0.13, 25);
      for (let k = 0; k < 6; k++) {
        const j = f.n - k, aa = bar - j;
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = m * 0.004;
        ctx.beginPath(); ctx.arc(fx + (rnd(j, 5) - 0.5) * m * 0.1, fy - aa * m * 0.08, m * (0.008 + 0.01 * rnd(j, 6)), 0, TAU); ctx.stroke();
      }
    };
    // from the end of the pier: the ronin sits with the line in, the shadow below
    const pierEnd = (lean = 0, tug = 0) => {
      pier(0, 'none');
      const rx = w * 0.62, py = h * 0.6, s = m * 0.05;
      sit(rx, py - m * 0.012, s, 1, lean + tug * ((1 - bb) * 0.12 + Math.sin(t * 3) * 0.06));
      const tipx = rx + s * (3.4 - lean * 3) + tug * Math.sin(t * 3) * s * 0.4, tipy = py - s * (4.2 + lean * 2) + tug * ((1 - bb) * 0.8 + Math.sin(t * 4.2) * 0.5) * s;
      ctx.strokeStyle = INK; ctx.lineWidth = m * 0.005;
      ctx.beginPath(); ctx.moveTo(rx + s * 0.3, py - s * 1.2); ctx.quadraticCurveTo(rx + s * 2.2, py - s * (3.6 - tug * 1.4), tipx, tipy); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = m * 0.0025;
      const lx = tipx + s * (1.2 - tug), ly = h * 0.78;
      ctx.beginPath(); ctx.moveTo(tipx, tipy); ctx.lineTo(lx, ly); ctx.stroke();
      const a = t * 0.9;
      ctx.fillStyle = tug ? 'rgba(255,122,138,0.6)' : 'rgba(255,122,138,0.3)';
      ctx.beginPath(); ctx.ellipse(lx + (tug ? 0 : Math.cos(a) * m * 0.12), ly + m * 0.04 + (tug ? 0 : Math.sin(a) * m * 0.03), m * 0.06, m * 0.022, tug ? 1.2 : a + Math.PI / 2, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = m * 0.003;
      const rip = (bar % 1);
      ctx.beginPath(); ctx.ellipse(lx, ly, m * 0.06 * rip, m * 0.015 * rip, 0, 0, TAU); ctx.stroke();
    };
    // the haze from above: floating, stickers lifting off the board and drifting
    const float = (close = 1, swell = 0) => {
      ctx.fillStyle = mix(SEA, PALE, 0.4 + 0.2 * Math.sin(t * 0.5)); ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let k = 0; k < 4; k++) {
        const r = ((bar / 4 + k / 4) % 1);
        ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - r)})`; ctx.lineWidth = m * 0.006;
        ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.55, m * (0.1 + r * 0.5), m * (0.04 + r * 0.2), 0, 0, TAU); ctx.stroke();
      }
      for (let n = 0; n < 16; n++) {
        const dr = (t * 0.03 + rnd(n, 4)) % 1;
        const x = rnd(n, 5) * w + Math.sin(t * 0.4 + n) * m * 0.05, y = h * (1.1 - dr * 1.3);
        const sz = m * 0.03 * (1 + 0.25 * beat * (n % 2));
        sticker(() => { ctx.beginPath(); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.2 + n); ctx.rect(-sz, -sz, sz * 2, sz * 2); ctx.restore(); }, [SUN, PINK, '#ffffff', LEAF, SAND][n % 5], { n: 40 + n, border: m * 0.006 });
      }
      const bob = Math.sin(t * 0.8) * m * 0.015 + swell * Math.sin(t * 2) * m * 0.03;
      sticker(oval(w * 0.5, h * 0.55 + bob, m * 0.2 * close, m * 0.05 * close), PINK, { n: 99, border: m * 0.008 }); // the surfboard
      ctx.save();
      ctx.translate(w * 0.5, h * 0.55 + bob);
      ctx.rotate(-Math.PI / 2 + Math.sin(t * 0.3) * 0.1);
      walker(ctx, 0, m * 0.07 * close, m * 0.045 * close, INK);
      ctx.restore();
    };
    // first person, floating: looking up past own toes at the sky
    const povSky = (wave = 0) => {
      beach({ hz: 1.2, sky: ['#7fd0e0', '#e8fbfb'], sun: [0.35, 0.3, 0.1], mood: wave > 0.5 ? 0 : 1 });
      for (let n = 0; n < 10; n++) {
        const x = ((rnd(n, 7) + t * 0.01 * (1 + n % 3)) % 1.2 - 0.1) * w, y = h * (0.1 + rnd(n, 8) * 0.5);
        sticker(oval(x, y, m * 0.06, m * 0.025), '#ffffff', { n: 110 + n, border: 0 });
      }
      if (wave > 0) {
        const top = h * lerp(0.95, 0.15, wave) - beat * m * 0.02;
        sticker(() => { ctx.beginPath(); ctx.moveTo(-w, h * 2); ctx.lineTo(-w, top + m * 0.05); for (let x = -w; x <= w * 2; x += w * 0.1) ctx.lineTo(x, top + Math.sin(x * 0.03 + t * 2) * m * 0.02); ctx.lineTo(w * 2, h * 2); ctx.closePath(); }, SEA, { n: 120, border: m * 0.02 });
      }
      ctx.fillStyle = 'rgba(43,179,192,0.8)';
      ctx.fillRect(-w, h * 0.92 + Math.sin(t * 1.5) * m * 0.01, w * 3, h);
      for (const s of [-1, 1]) sticker(oval(w * 0.5 + s * w * 0.09, h * 0.9 + Math.sin(t * 0.8 + s) * m * 0.01 - (1 - bb) * m * 0.006, m * 0.05, m * 0.07), SKIN, { n: 125 + s, border: m * 0.01 });
    };
    // the swell from the side: the ronin small on the board, a wave building behind
    const swellWide = (q) => {
      beach({ hz: 0.4, seaH: 0.8, sand: null, sun: [0.18, 0.18, 0.06], mood: q > 0.5 ? 0 : 1 });
      const top = h * lerp(0.42, 0.08, q) - beat * m * 0.02 * E;
      sticker(() => { ctx.beginPath(); ctx.moveTo(w * 0.15, h * 2); ctx.lineTo(w * 0.2, top + h * 0.2); ctx.quadraticCurveTo(w * 0.6, top - h * 0.05, w * 0.95, top + h * 0.12); ctx.quadraticCurveTo(w * 0.85, top + h * 0.05, w * 0.88, top + h * 0.2); ctx.lineTo(w * 1.2, h * 2); ctx.closePath(); }, DEEP, { n: 130, border: m * 0.02 });
      const by = h * 0.7 + Math.sin(t * 2) * m * 0.02;
      sticker(oval(w * 0.45, by, m * 0.09, m * 0.018), PINK, { n: 131, border: m * 0.006 });
      sit(w * 0.45, by - m * 0.012, m * 0.035, 1, -0.1);
    };
    // the wave slapping across the frame
    const waveSlap = (q) => {
      const wx = lerp(-w * 0.6, w * 1.4, q);
      sticker(() => {
        ctx.beginPath(); ctx.moveTo(wx - w * 1.2, h * 1.2); ctx.lineTo(wx - w * 1.2, h * 0.3);
        ctx.quadraticCurveTo(wx, -h * 0.1, wx + w * 0.2, h * 0.45);
        ctx.quadraticCurveTo(wx + w * 0.05, h * 0.35, wx + w * 0.05, h * 1.2); ctx.closePath();
      }, SEA, { n: 60, border: m * 0.025 });
    };
    // dancing on the sand
    const dance = (s, by, speed = 1, sun = [0.78, 0.2, 0.08]) => {
      beach({ hz: 0.45, seaH: 0.12, sun });
      ctx.fillStyle = 'rgba(160,120,70,0.35)';
      for (let k = 0; k < 16; k++) { const j = f.n - k; ctx.beginPath(); ctx.ellipse(w * (0.5 + Math.sin(j * 1.3) * 0.12), h * (0.8 + rnd(j, 7) * 0.12), m * 0.01, m * 0.006, 0, 0, TAU); ctx.fill(); }
      dancer(ctx, w * 0.5, h * by, s, INK, bar * speed);
    };
    // dusk: pink sky, the sun going down grinning
    const dusk = (q, who = 'dance') => {
      const g = ctx.createLinearGradient(0, -h * 0.2, 0, h * 0.6);
      g.addColorStop(0, mix('#6a4c8c', '#241a3a', q)); g.addColorStop(1, mix('#ff9a7a', '#7a4c6c', q));
      ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 3, h * 1.6);
      if (q > 0.5) for (let s = 0; s < 18; s++) { ctx.fillStyle = `rgba(255,240,200,${(q - 0.5) * 2 * (0.4 + 0.6 * (rnd(s, 3) < 0.3 ? beat : 1))})`; ctx.fillRect(rnd(s, 1) * w, rnd(s, 2) * h * 0.45, m * 0.006, m * 0.006); }
      sunSticker(w * 0.5, h * lerp(0.46, 0.7, q), m * 0.11, 70);
      ctx.fillStyle = mix('#1f8a96', '#173a52', q); ctx.fillRect(-w, h * 0.6, w * 3, h * 0.12);
      ctx.fillStyle = mix('#e8c58c', '#5a4a5a', q); ctx.fillRect(-w, h * 0.72, w * 3, h * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let n = 0; n < 4; n++) ctx.fillRect(w * (0.1 + n * 0.22) + Math.sin(t + n) * m * 0.01, h * (0.63 + (n % 2) * 0.03), w * 0.1, m * 0.006);
      suv(ctx, w * 0.24, h * 0.8, m * 0.03, INK, { open: 1, glass: q > 0.6 ? '#ffd27a' : '#ff9a7a' });
      if (who === 'dance') dancer(ctx, w * 0.62, h * 0.82, m * 0.035, INK, bar / 2);
      if (who === 'shoot') shooter(ctx, w * 0.62, h * 0.82, m * 0.04, INK, { dir: -1, flash: f.down * 0.8 });
      if (who === 'sit') sit(w * 0.24 - m * 0.15, h * 0.8 - m * 0.02, m * 0.03);
    };
    // first person through the viewfinder at the sunset; the shutter fires on each bar
    const finder = (q) => {
      dusk(q, 'none');
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = m * 0.005;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = w * 0.5 + sx * w * 0.36, cy = h * 0.5 + sy * h * 0.34;
        ctx.beginPath(); ctx.moveTo(cx - sx * m * 0.08, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy - sy * m * 0.08); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, m * 0.04, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ff4040'; if (Math.sin(t * 6) > 0) { ctx.beginPath(); ctx.arc(w * 0.17, h * 0.2, m * 0.012, 0, TAU); ctx.fill(); }
      ctx.fillStyle = `rgba(20,10,20,${f.down > 0.88 ? 0.6 : 0})`; ctx.fillRect(-w, -h, w * 3, h * 3); // the shutter blinks on the bar
    };

    // ---------- the board, then the chapter ----------
    ctx.fillStyle = BOARD;
    ctx.fillRect(0, 0, w, h);
    const C = (k) => fr % k;
    const W = w / 2, H = h / 2;

    if (ch === 0) {
      view(W, H, 1 + u * 0.08, () => {
        sticker(box(w * 0.08, h * 0.12, w * 0.84, h * 0.76, m * 0.05), PALE, { n: 1 });
        sticker(box(w * 0.08, h * 0.56, w * 0.84, h * 0.32, m * 0.05), SEA, { n: 2 });
        sunSticker(w * 0.5, h * lerp(0.42, 0.36, u), m * 0.13, 3);
        for (let wv = 0; wv < 5; wv++) sticker(box(w * (0.15 + wv * 0.15) + Math.sin(t + wv) * m * 0.01, h * (0.62 + (wv % 2) * 0.08) - (1 - bb) * m * 0.006, w * 0.1, m * 0.02, m * 0.01), '#ffffff', { border: m * 0.004, n: wv + 5 });
      });
    }
    if (ch === 1) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02, drive);
      if (k === 1) view(W, H, 1.02, povWheel, Math.sin(t * 0.6) * 0.02);
      if (k === 2) view(w * 0.5, h * 0.72, 2.6 + 0.15 * ev.u, drive);
    }
    if (ch === 2) {
      const k = C(4);
      if (k === 0) view(W, H, 1.02 + 0.05 * ev.u, () => camp());
      if (k === 1) view(w * 0.52 - m * 0.25, h * 0.74, 2.4, () => camp());
      if (k === 2) view(W, H, 1.02, povGate);
      if (k === 3) view(W, H, 1.05 + 0.1 * ev.u, radioClose);
    }
    if (ch === 3) {
      const k = C(3), rx = w * lerp(0.1, 0.8, u);
      if (k === 0) view(W, H, 1.02, () => pier(rx));
      if (k === 1) view(W, H, 1.02, () => povFeet());
      if (k === 2) view(rx, h * 0.52, 2.4, () => pier(rx));
    }
    if (ch === 4) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02, () => povRod());
      if (k === 1) view(W, H, 1.04 + 0.06 * ev.u, () => under());
      if (k === 2) view(W, H * 1.05, 1.1, () => pierEnd());
    }
    if (ch === 5) {
      const k = C(4), splash = smooth(0.86, 0.97, u);
      if (k === 0) view(W, H, 1.02, () => povRod(0.6 + 0.3 * (1 - bb), 1));
      if (k === 1) view(W, H * 1.05, 1.1, () => pierEnd(-0.25, 1));
      if (k === 2) view(W, H, 1.06, () => under(1));
      if (k === 3) view(w * 0.62, h * 0.5, 2.3, () => pierEnd(-0.3, 1));
      if (splash > 0) {
        for (let n = 0; n < 9; n++) {
          const a = (n / 9) * TAU, r = m * (0.2 + splash * 0.9);
          sticker(oval(W + Math.cos(a) * r * 0.4, H + Math.sin(a) * r * 0.3, r * 0.35, r * 0.25, a), n % 2 ? SEA : '#ffffff', { n: 140 + n });
        }
      }
    }
    if (ch === 6) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02, () => float());
      if (k === 1) view(W, H, 1.02, () => povSky(), Math.sin(t * 0.4) * 0.03);
      if (k === 2) view(W, h * 0.55, 2.0, () => float());
    }
    if (ch === 7) {
      const k = C(4), q = smooth(0, 1, u);
      if (k === 0) view(W, H, 1.02, () => swellWide(q));
      if (k === 1) view(W, H, 1.02, () => povSky(q), Math.sin(t * 2) * 0.04 * q);
      if (k === 2) view(w * 0.45, h * 0.64, 2.6, () => swellWide(q));
      if (k === 3) view(W, H, 1.02, () => { ctx.fillStyle = PALE; ctx.fillRect(-w, -h, w * 3, h * 3); sunSticker(W, H, m * 0.28, 150, q > 0.4 ? 0 : 1); });
    }
    if (ch === 8) {
      if (u < 0.09) {
        view(W, H, 1.02, () => { swellWide(1); waveSlap(u / 0.09); });
      } else {
        const k = C(4);
        if (k === 0) view(W, H, 1.02, () => { dance(m * 0.075, 0.86); pops(4, 0.2); });
        if (k === 1) view(W, h * 0.68, 2.2, () => dance(m * 0.06, 0.84));
        if (k === 2) view(W, H, 1.02, () => povFeet(true), Math.sin(Math.PI * bar) * 0.05);
        if (k === 3) view(W, H, 1.02, () => { dance(m * 0.08, 0.95, 1, [0.5, 0.3, 0.2]); pops(4, 0.1); });
      }
    }
    if (ch === 9) {
      const k = C(4), q = smooth(0, 1, u);
      if (k === 0) view(W, H, 1.02 + 0.05 * ev.u, () => dusk(q));
      if (k === 1) view(W, H, 1.02, () => finder(q));
      if (k === 2) view(w * 0.6, h * 0.72, 2.0, () => dusk(q, 'shoot'));
      if (k === 3) view(W, H, 1.02, () => dusk(q, 'sit'));
      if (u > 0.94) { ctx.fillStyle = mix(BOARD, BOARD, 0, smooth(0.94, 1, u) * 0.7); ctx.fillRect(0, 0, w, h); }
    }

    // on a phrase change, the old frame peels off like a sticker
    if (ch > 0 && since < 0.7 && (ev.i * cad) % 16 === 0 && ev.i > 0) {
      const q = 0.25 + 0.75 * smooth(0, 0.7, since);
      ctx.save();
      ctx.translate(w * 0.5 - q * w * 1.5, h * 0.5 - q * h * 0.2);
      ctx.rotate(-0.08 - q * 0.25);
      sticker(box(-w * 0.62, -h * 0.65, w * 1.24, h * 1.3, m * 0.04), PANEL[ev.i % PANEL.length], { n: 160, border: m * 0.02 });
      ctx.restore();
    }
  },
};
