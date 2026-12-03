// Badfish — Sublime. A lazy, sun-bleached surface over a habit that keeps
// pulling you under; drifting, half-admitting it, then getting back up.
// STYLE: beach sticker art — flat bright shapes with fat white die-cut borders
// and drop shadows, slapped on a sun-faded board; corners peel, stickers
// wobble on tens.
// STORY: a day parked at the beach. The ronin fishes off the pier while
// something circles below, lets the haze take them, gets knocked flat by a
// wave, and ends up dancing barefoot on the sand at dusk.
//   0 the grinning sun over the sea (title)      1 the SUV on the sand, surfboard on the rack
//   2 POV: own hands on the rod, a fish circling    3 the haze: floating, stickers peeling away
//   4 a wave, then up and dancing                  5 dusk: the sun sets grinning; still dancing
import { rnd, clamp, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const SUN = '#ffc93c', SEA = '#2bb3c0', DEEP = '#13707d', SAND = '#f2dca5', INK = '#2e2722', PINK = '#ff7a8a', BOARD = '#f6f1e2';

export default {
  kind: '2d',
  look: { fg: '#2e2722', accent: '#ff7a8a', scrim: '#f6f1e2' },
  style: { fps: 10, overlay: 'grain', grade: 'saturate(1.15)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Easy days. Maybe too easy.' },
    { at: 0.32, until: 0.47, text: 'Something keeps circling just under the surface.' },
    { at: 0.48, until: 0.63, text: 'You let it tug, and you drift a while.' },
    { at: 0.64, until: 0.81, text: 'Then a wave knocks you flat, and you get up.' },
    { at: 0.84, until: 0.97, text: 'Not fixed. Still here. Still moving.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 10);
    const { i: shot, u } = cut(p, MARKS);
    const wob = (n) => Math.sin(t * 2 + n) * m * 0.003;

    // a sticker: white die-cut edge, soft drop shadow, flat fill, optional peel
    const sticker = (path, fill, { border = m * 0.014, peel = 0, n = 0 } = {}) => {
      ctx.save();
      ctx.translate(wob(n), wob(n + 2));
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(40,30,20,0.35)';
      ctx.shadowBlur = m * 0.012;
      ctx.shadowOffsetY = m * 0.006;
      path();
      ctx.lineWidth = border * 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      path();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };
    const circle = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
    const box = (x, y, bw, bh, r = m * 0.02) => () => { ctx.beginPath(); ctx.roundRect(x, y, bw, bh, r); };

    // the grinning sun, a sticker of its own
    const sunSticker = (x, y, r, n = 0) => {
      sticker(() => {
        ctx.beginPath();
        for (let a = 0; a <= 24; a++) {
          const rr = r * (a % 2 ? 1.0 : 1.28 + 0.06 * beat), aa = (a / 24) * TAU + t * 0.2;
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
      ctx.arc(x, y + r * 0.05, r * 0.42, 0.2 + 0.05 * Math.sin(bar * Math.PI), Math.PI - 0.2);
      ctx.stroke();
    };

    // the board everything is stuck to: sun-faded
    ctx.fillStyle = BOARD;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(230,214,180,0.5)';
    for (let i = 0; i < 40; i++) ctx.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, m * 0.1 * rnd(i, 3), lw(m));

    if (shot === 0) {
      sticker(box(w * 0.08, h * 0.12, w * 0.84, h * 0.76, m * 0.05), '#9fe3ea', { n: 1 });
      sticker(box(w * 0.08, h * 0.56, w * 0.84, h * 0.32, m * 0.05), SEA, { n: 2 });
      sunSticker(w * 0.5, h * lerp(0.42, 0.38, u), m * 0.13, 3);
      for (let wv = 0; wv < 5; wv++) sticker(box(w * (0.15 + wv * 0.15), h * (0.62 + (wv % 2) * 0.08), w * 0.1, m * 0.02, m * 0.01), '#ffffff', { border: m * 0.004, n: wv + 5 });
    }

    if (shot === 1) {
      // the SUV parked on the sand, surfboard on the rack, the ronin on the tailgate
      sticker(box(-m * 0.1, h * 0.05, w + m * 0.2, h * 0.5, 0), '#9fe3ea', { border: 0 });
      sticker(box(-m * 0.1, h * 0.48, w + m * 0.2, h * 0.14, 0), SEA, { border: 0 });
      sticker(box(-m * 0.1, h * 0.6, w + m * 0.2, h * 0.5, 0), SAND, { border: 0 });
      sunSticker(w * 0.82, h * 0.2, m * 0.07, 9);
      const sx = w * 0.46, sy = h * 0.8, s = m * 0.05;
      // surfboard
      sticker(() => { ctx.beginPath(); ctx.ellipse(sx - s * 1.4, sy - s * 4.75, s * 3.6, s * 0.38, 0, 0, TAU); }, PINK, { n: 10, border: m * 0.008 });
      suv(ctx, sx, sy, s, INK, { open: 1, glass: '#9fe3ea' });
      ctx.save();
      ctx.translate(sx - s * 5, sy - s * 0.6);
      ctx.scale(1, 0.72);
      walker(ctx, 0, 0, s * 0.9, INK);
      ctx.restore();
      // a fishing rod over the shoulder
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.004;
      ctx.beginPath(); ctx.moveTo(sx - s * 5, sy - s * 2); ctx.lineTo(sx - s * 8.5, sy - s * 5.5); ctx.stroke();
      // palm sticker
      sticker(() => { ctx.beginPath(); ctx.rect(w * 0.12, h * 0.36, m * 0.02, h * 0.44); }, '#8a5a32', { n: 11, border: m * 0.006 });
      for (let f = 0; f < 5; f++) {
        const a = -Math.PI / 2 + (f - 2) * 0.55 + Math.sin(t + f) * 0.05;
        sticker(() => { ctx.beginPath(); ctx.ellipse(w * 0.13 + Math.cos(a) * m * 0.08, h * 0.36 + Math.sin(a) * m * 0.06, m * 0.09, m * 0.025, a, 0, TAU); }, '#3fae5a', { n: 12 + f, border: m * 0.006 });
      }
    }

    if (shot === 2) {
      // looking down from the pier: own hands on the rod, the line dropping, a fish circling the hook
      ctx.fillStyle = DEEP;
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 7; r++) {
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.55, m * (0.1 + r * 0.07 + ((t * 0.05) % 0.07)), m * (0.04 + r * 0.028), 0, 0, TAU);
        ctx.stroke();
      }
      const hx = w * 0.5, hy = h * 0.58;
      // the fish: lazy circles, never quite biting
      const a = t * 0.9, fx = hx + Math.cos(a) * m * 0.16, fy = hy + Math.sin(a) * m * 0.07;
      sticker(() => {
        ctx.beginPath();
        ctx.ellipse(fx, fy, m * 0.06, m * 0.028, a + Math.PI / 2, 0, TAU);
        const tx = fx - Math.cos(a + Math.PI / 2) * m * 0.07, ty = fy - Math.sin(a + Math.PI / 2) * m * 0.07;
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - Math.cos(a) * m * 0.03 - Math.cos(a + Math.PI / 2) * m * 0.02, ty - Math.sin(a) * m * 0.03 - Math.sin(a + Math.PI / 2) * m * 0.02);
        ctx.lineTo(tx + Math.cos(a) * m * 0.03 - Math.cos(a + Math.PI / 2) * m * 0.02, ty + Math.sin(a) * m * 0.03 - Math.sin(a + Math.PI / 2) * m * 0.02);
        ctx.closePath();
      }, PINK, { n: 20, border: m * 0.008 });
      // pier boards at the bottom of frame, and own feet
      for (let b = 0; b < 4; b++) sticker(box(-m * 0.05 + b * w * 0.27, h * 0.86, w * 0.26, h * 0.2, m * 0.01), '#b07a4a', { n: 21 + b, border: m * 0.006 });
      // line and hook
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = m * 0.0025;
      const tip = [w * 0.62 + wob(30) * 3, h * 0.28];
      ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.quadraticCurveTo(hx + m * 0.04, h * 0.4, hx, hy); ctx.stroke();
      // the rod, coming up from the bottom of frame to the tip
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.012;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.42, h * 1.05); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      // two hands gripping it
      for (const q of [0.82, 0.95]) {
        const x = lerp(w * 0.42, tip[0], 1 - q), y = lerp(h * 1.05, tip[1], 1 - q);
        sticker(() => { ctx.beginPath(); ctx.ellipse(x, y, m * 0.045, m * 0.03, -0.9, 0, TAU); }, '#c98b5e', { n: 30 + q * 10, border: m * 0.008 });
      }
    }

    if (shot === 3) {
      // the haze: floating on the swell, stickers lifting off the board and drifting
      ctx.fillStyle = mix(SEA, '#9fe3ea', 0.4 + 0.2 * Math.sin(t * 0.5));
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < 16; n++) {
        const dr = (t * 0.03 + rnd(n, 4)) % 1;
        const x = rnd(n, 5) * w + Math.sin(t * 0.4 + n) * m * 0.05, y = h * (1.1 - dr * 1.3);
        const cols = [SUN, PINK, '#ffffff', '#3fae5a', SAND];
        sticker(() => { ctx.beginPath(); ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.2 + n); ctx.rect(-m * 0.03, -m * 0.03, m * 0.06, m * 0.06); ctx.restore(); }, cols[n % 5], { n: 40 + n, border: m * 0.006 });
      }
      // the ronin flat on their back, rising and falling with the water
      const bob = Math.sin(t * 0.8) * m * 0.015;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.55 + bob);
      ctx.rotate(-Math.PI / 2 + Math.sin(t * 0.3) * 0.1);
      walker(ctx, 0, m * 0.06, m * 0.045, INK);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.56 + bob, m * (0.12 + r * 0.05), m * (0.025 + r * 0.01), 0, 0, TAU); ctx.fill(); }
      // a peeled corner on the whole frame
      const pc = m * (0.08 + 0.02 * Math.sin(t));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(w, h - pc * 2); ctx.lineTo(w - pc * 2, h); ctx.lineTo(w - pc * 1.4, h - pc * 1.4); ctx.closePath(); ctx.fill();
    }

    if (shot === 4) {
      // the wave: a big white-capped sticker slaps across; behind it, the ronin up and dancing
      ctx.fillStyle = '#9fe3ea'; ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = SAND; ctx.fillRect(0, h * 0.55, w, h);
      dancer(ctx, w * 0.5, h * 0.82, m * 0.06, INK, bar / 2);
      // footprints in the sand around them
      ctx.fillStyle = 'rgba(160,120,70,0.35)';
      for (let n = 0; n < 10; n++) { ctx.beginPath(); ctx.ellipse(w * (0.4 + rnd(n, 6) * 0.2), h * (0.85 + rnd(n, 7) * 0.1), m * 0.01, m * 0.006, 0, 0, TAU); ctx.fill(); }
      const wave = smooth(0, 0.3, u) * (1 - smooth(0.3, 0.55, u));
      if (wave > 0) {
        const wx = lerp(-w * 0.6, w * 1.3, smooth(0, 0.55, u));
        sticker(() => {
          ctx.beginPath();
          ctx.moveTo(wx - w, h);
          ctx.lineTo(wx - w, h * 0.4);
          ctx.quadraticCurveTo(wx, h * 0.05, wx + w * 0.2, h * 0.45);
          ctx.quadraticCurveTo(wx + w * 0.05, h * 0.35, wx + w * 0.05, h);
          ctx.closePath();
        }, SEA, { n: 60, border: m * 0.02 });
      }
    }

    if (shot === 5) {
      // dusk: a pink sky, the sun going down grinning, SUV and a dancer small on the shore
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      g.addColorStop(0, '#6a4c8c'); g.addColorStop(1, '#ff9a7a');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.6);
      sunSticker(w * 0.5, h * lerp(0.48, 0.6, u), m * 0.11, 70);
      ctx.fillStyle = '#1f8a96'; ctx.fillRect(0, h * 0.6, w, h * 0.12);
      ctx.fillStyle = '#e8c58c'; ctx.fillRect(0, h * 0.72, w, h);
      suv(ctx, w * 0.24, h * 0.8, m * 0.03, INK, { open: 1, glass: '#ff9a7a' });
      dancer(ctx, w * 0.62, h * 0.82, m * 0.035, INK, bar / 2);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let n = 0; n < 4; n++) ctx.fillRect(w * (0.1 + n * 0.22), h * (0.63 + (n % 2) * 0.03), w * 0.1, m * 0.006);
    }

    function lw(mm) { return Math.max(1, mm * 0.002); }
  },
};
