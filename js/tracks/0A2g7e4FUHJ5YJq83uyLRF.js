// Hookah & Sheridan's (Bachata Version) — late-night romance, a memory that
// starts to sway, then a real dance in a dark room.
// STYLE: candlelit chiaroscuro. One flame; everything else falls off into
// black, forms modelled by a single warm light, like an old oil painting.
// Phrase changes dip into the dark and come back, like an eye adjusting.
// STORY: alone at a table with one candle and a torn photograph. In the
// ronin's own hands the photo sways to the step, and the old dance shows in
// the flame. They stand and dance alone; someone steps out of the dark. The
// first steps are careful; the ronin looks back at the picture, then lets it
// lie and takes the turn. The two dance huge across the wall until the candle
// gives out, and keep swaying by the first blue of the window.
//   0 a candle in the dark (title)         1 the table, the photo by the flame
//   2 own hands: the photo sways           3 standing; dancing alone
//   4 someone steps into the light         5 the first careful steps together
//   6 the photo on the table; a hand held out   7 letting go: the turns
//   8 CLIMAX: shadows huge on the wall     9 the candle gutters, still dancing
//  10 dark, a blue window, still swaying
import { rnd, mix, walker, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.68, 0.82, 0.91];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
let EDGE = '#f2b35e';
const WARM = '#f2b35e', DEEP = '#0b0705', SKIN = '#b9805a', CLOAK = '#140b06', THEIRS = '#5a1e1a';
// the bachata box: three steps and a tap, then back the other way
const STEP = [0, 1, 2, 2, 2, 1, 0, 0];
const stepX = (bar) => {
  const b = Math.floor(bar) % 8, f = bar - Math.floor(bar), nb = (b + 1) % 8;
  const tap = b % 4 === 3;
  return { x: tap ? STEP[b] : lerp(STEP[b], STEP[nb], smooth(0, 0.5, f)), lift: tap ? Math.sin(f * Math.PI) : 0, hip: Math.sin(bar * Math.PI) };
};

export default {
  kind: '2d',
  look: { fg: '#ffe9c8', accent: '#f2b35e', scrim: '#080503' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.1)', type: 'serif', kick: 0.5 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Late. One candle and an old picture.' },
    { at: 0.13, until: 0.215, text: 'The tape lets go, and the memory starts to sway.' },
    { at: 0.22, until: 0.305, text: 'Stand up. Your feet still know the step.' },
    { at: 0.31, until: 0.395, text: 'Then someone steps into the light.' },
    { at: 0.4, until: 0.485, text: 'Careful at first. Three steps and a pause.' },
    { at: 0.49, until: 0.575, text: 'The old picture, or the hand held out.' },
    { at: 0.58, until: 0.675, text: 'Let the memory lie. Take the turn.' },
    { at: 0.68, until: 0.815, text: 'Closer. The whole room sways with you.' },
    { at: 0.82, until: 0.905, text: 'Keep dancing until the candle gives up.' },
    { at: 0.91, until: 0.985, text: 'Dark now, and still swaying.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, pu } = f;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const E = every(f, CAD[ch]), ang = E.i, en = f.energy ?? 0.6;
    // the flame jumps a little on every beat and more on the bar
    const flick = 0.9 + 0.05 * Math.sin(t * 13) + 0.03 * Math.sin(t * 31 + 1) + 0.08 * beat * en + 0.1 * down * en;
    const S = stepX(bar);
    EDGE = ch === 10 ? '#5a7aa8' : WARM;
    ctx.fillStyle = DEEP;
    ctx.fillRect(0, 0, w, h);
    // a hand-held camera that never quite settles, swaying a little with the hips
    ctx.save();
    const zx = 1.1 + 0.04 * Math.sin(t * 0.37) + 0.012 * down * en;
    ctx.translate(w / 2 + Math.sin(t * 0.23) * w * 0.03 + S.hip * m * 0.006, h / 2 + Math.cos(t * 0.31) * h * 0.02);
    ctx.scale(zx, zx);
    ctx.rotate(Math.sin(t * 0.19) * 0.012);
    ctx.translate(-w / 2, -h / 2);

    const flame = (x, y, s) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 6 * flick);
      g.addColorStop(0, 'rgba(255,200,120,0.55)');
      g.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - s * 7, y - s * 7, s * 14, s * 14);
      ctx.fillStyle = '#fff1cf';
      ctx.beginPath();
      const sway = Math.sin(t * 7) * s * 0.15 + S.hip * s * 0.1;
      ctx.moveTo(x - s * 0.35, y);
      ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.9, x + sway, y - s * 1.7 * flick);
      ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.9, x + s * 0.35, y);
      ctx.arc(x, y, s * 0.35, 0, Math.PI);
      ctx.fill();
    };
    const candle = (x, y, s, burnt = 0) => {
      const ht = s * (3.2 - burnt * 2.6);
      ctx.fillStyle = mix('#efe0c0', DEEP, 0.15);
      ctx.fillRect(x - s * 0.5, y - ht, s, ht);
      ctx.fillStyle = mix('#efe0c0', DEEP, 0.55);
      ctx.fillRect(x - s * 0.5, y - ht, s * 0.25, ht);
      // a drip that runs down on each bar
      ctx.fillStyle = mix('#efe0c0', DEEP, 0.05);
      ctx.fillRect(x + s * 0.2, y - ht, s * 0.14, ht * (0.15 + 0.3 * ((bar / 4) % 1)));
      flame(x, y - ht - s * 0.1, s * 0.55);
      return y - ht - s * 0.6;
    };
    // the light falls off into black from the flame
    const dark = (x, y, r) => {
      r *= 1.4;
      x += Math.sin(t * 0.9) * m * 0.04;
      const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r * flick);
      g.addColorStop(0, 'rgba(8,5,3,0)');
      g.addColorStop(1, 'rgba(8,5,3,0.86)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    // a figure modelled by the flame: lit edge on the candle side, the rest in shadow
    const lit = (x, y, s, fromX, pose = 0, col = CLOAK, turn = 1) => {
      const off = Math.sign(fromX - x) * s * 0.18;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pose);
      ctx.scale(Math.abs(turn) < 0.3 ? 0.3 * Math.sign(turn || 1) : turn, 1);
      walker(ctx, off * Math.sign(turn || 1), 0, s, mix(EDGE, DEEP, 0.1));
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    // a dancer of the box step: feet carry them sideways, hips sway each beat
    const stepper = (x, y, s, fromX, col, mirror = 1, turn = 1) => {
      lit(x + (S.x - 1) * s * 0.9 * mirror, y - S.lift * s * 0.12, s, fromX, S.hip * 0.07 * mirror, col, turn);
    };
    // their shadows thrown up the back wall, huge, by the one flame
    const shadow = (x, s, sway, col = 'rgba(0,0,0,0.55)') => {
      ctx.save();
      ctx.translate(x, h * 1.1);
      ctx.rotate(sway);
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    const wall = (x0, top, bot) => {
      const g = ctx.createLinearGradient(0, top, 0, bot);
      // the wall takes the light differently from each angle: one side lit, the reverse in shade
      const lum = ang % 2 ? 1 : 0;
      g.addColorStop(0, lum ? '#5a3a20' : '#24160c');
      g.addColorStop(1, lum ? '#9a6436' : '#4a2e1a');
      ctx.fillStyle = g;
      ctx.fillRect(0, top, w, bot - top);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let n = 0; n < 9; n++) ctx.fillRect(x0 + n * w * 0.14, top, m * 0.004, bot - top);
    };
    const floor = (y) => {
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(0, y, w, h - y);
      ctx.strokeStyle = 'rgba(106,70,48,0.6)';
      ctx.lineWidth = 1.5;
      for (let n = 1; n < 6; n++) {
        ctx.beginPath();
        ctx.moveTo(0, y + (h - y) * (n / 6) ** 1.6);
        ctx.lineTo(w, y + (h - y) * (n / 6) ** 1.6);
        ctx.stroke();
      }
    };
    const smoke = (x, y, s) => {
      ctx.strokeStyle = 'rgba(220,200,180,0.12)';
      ctx.lineWidth = s * 0.08;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let n = 0; n < 20; n++) {
          const yy = y - n * s * 0.6, xx = x + Math.sin(n * 0.5 + t * 1.3 + k * 2 + S.hip * 0.4) * s * (0.2 + n * 0.08);
          n ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
        }
        ctx.stroke();
      }
    };
    const photo = (x, y, s, rot, lift = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = '#e8dcc6';
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.75);
      ctx.lineTo(s, -s * 0.75);
      ctx.lineTo(s, s * 0.75);
      // the torn edge
      for (let n = 0; n <= 12; n++) ctx.lineTo(s - (n / 12) * s * 2, s * 0.75 - rnd(n, 4) * s * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7a5a40';
      ctx.fillRect(-s * 0.86, -s * 0.62, s * 1.72, s * 0.7);
      ctx.fillStyle = '#c99a62';
      ctx.fillRect(-s * 0.86, s * 0.08, s * 1.72, s * 0.45);
      // the two in the picture, mid-step: they sway with the music once it starts
      const sw = lift ? S.hip * 0.12 : 0;
      ctx.save();
      ctx.translate(-s * 0.2, s * 0.32);
      ctx.rotate(sw);
      walker(ctx, 0, 0, s * 0.12, '#2a1a10');
      ctx.restore();
      ctx.save();
      ctx.translate(s * 0.15, s * 0.32);
      ctx.rotate(-sw);
      walker(ctx, 0, 0, s * 0.12, '#3a2216');
      ctx.restore();
      // tape at the corners, one lifting
      ctx.fillStyle = 'rgba(240,230,200,0.6)';
      ctx.save();
      ctx.translate(-s, -s * 0.75);
      ctx.rotate(-0.7);
      ctx.fillRect(-s * 0.25, -s * 0.07, s * 0.5, s * 0.14);
      ctx.restore();
      ctx.save();
      ctx.translate(s, -s * 0.75);
      ctx.rotate(0.7 - lift * 0.6);
      ctx.fillRect(-s * 0.25, -s * 0.07, s * 0.5, s * 0.14);
      ctx.restore();
      // the flame's warmth across the print
      const g = ctx.createLinearGradient(-s, 0, s, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.35)');
      g.addColorStop(1, 'rgba(255,170,80,0.15)');
      ctx.fillStyle = g;
      ctx.fillRect(-s, -s * 0.75, s * 2, s * 1.5);
      ctx.restore();
    };
    const capsule = (x1, y1, x2, y2, r, col) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = r * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };
    // a hand holding something by its edge, seen from behind it, in the candle light.
    // (gx, gy) is the grip point, sd which hand (1 right, -1 left), fromX the flame.
    // back=true draws the fingers that wrap behind the held thing (call before drawing it).
    const hand = (gx, gy, s, sd, fromX, back = false, rot = 0) => {
      const lit = mix(SKIN, '#ffd09a', 0.35), shade = mix(SKIN, DEEP, 0.55), mid = mix(SKIN, DEEP, 0.2);
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(rot);
      ctx.scale(sd, 1);
      if (back) {
        // fingertips curling round the far side of the card
        for (let k = 0; k < 3; k++) capsule(s * (0.1 - k * 0.02), s * (0.05 + k * 0.28), s * (-0.28 - k * 0.02), s * (-0.1 + k * 0.3), s * 0.085, shade);
        ctx.restore();
        return;
      }
      // the sleeve of the cloak, running out of frame
      ctx.fillStyle = CLOAK;
      ctx.beginPath();
      ctx.moveTo(s * 0.25, s * 0.85);
      ctx.lineTo(s * 0.95, s * 0.55);
      ctx.lineTo(s * 2.4, s * 3.2);
      ctx.lineTo(s * 0.9, s * 3.6);
      ctx.fill();
      ctx.fillStyle = mix(CLOAK, WARM, 0.15);
      ctx.beginPath();
      ctx.moveTo(s * 0.25, s * 0.85);
      ctx.lineTo(s * 0.95, s * 0.55);
      ctx.lineTo(s * 1.0, s * 0.72);
      ctx.lineTo(s * 0.35, s * 1.0);
      ctx.fill();
      // the back of the hand: a rounded wedge from the wrist to the knuckles
      const g = ctx.createLinearGradient(sd * (fromX > gx ? 1 : -1) * -s, 0, sd * (fromX > gx ? 1 : -1) * s, 0);
      g.addColorStop(0, shade);
      g.addColorStop(1, lit);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(s * 0.32, s * 0.86);
      ctx.bezierCurveTo(s * 0.05, s * 0.6, s * 0.0, s * 0.3, s * 0.12, s * 0.08);
      ctx.bezierCurveTo(s * 0.3, -s * 0.05, s * 0.6, -s * 0.02, s * 0.72, s * 0.1);
      ctx.bezierCurveTo(s * 0.88, s * 0.3, s * 0.95, s * 0.5, s * 0.92, s * 0.62);
      ctx.closePath();
      ctx.fill();
      // knuckle line and two tendons
      ctx.strokeStyle = mid;
      ctx.lineWidth = Math.max(1, s * 0.03);
      ctx.beginPath();
      ctx.moveTo(s * 0.16, s * 0.12);
      ctx.quadraticCurveTo(s * 0.42, s * 0.02, s * 0.7, s * 0.14);
      for (const k of [0.3, 0.52]) {
        ctx.moveTo(s * k, s * 0.12);
        ctx.lineTo(s * (k + 0.06), s * 0.6);
      }
      ctx.stroke();
      // the thumb, pressed on the front of the card, with its nail catching the light
      capsule(s * 0.14, s * 0.42, -s * 0.2, -s * 0.06, s * 0.1, mid);
      capsule(-s * 0.06, s * 0.14, -s * 0.22, -s * 0.08, s * 0.085, lit);
      ctx.fillStyle = mix('#f0d0b0', SKIN, 0.3);
      ctx.beginPath();
      ctx.ellipse(-s * 0.2, -s * 0.07, s * 0.05, s * 0.065, -0.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    // the ronin's own hand reaching out, palm up, toward someone
    const reach = (x, y, s, ext) => {
      ctx.fillStyle = CLOAK;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 1.05);
      ctx.lineTo(x - s * 0.4, y + s * 0.3);
      ctx.lineTo(x - s * 0.2, y + s * 0.9);
      ctx.lineTo(w * 0.42, h * 1.05);
      ctx.fill();
      const lit2 = mix(SKIN, '#ffd09a', 0.3), shade = mix(SKIN, DEEP, 0.5);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.35, s * 0.42, s * 0.3, -0.3, 0, TAU);
      ctx.fill();
      for (let k = 0; k < 4; k++) {
        const a = -0.5 - k * 0.22 + (1 - ext) * 0.6;
        capsule(x + s * (0.15 + k * 0.05), y + s * (0.2 - k * 0.04), x + s * 0.2 + Math.cos(a) * s * (0.6 - Math.abs(k - 1.5) * 0.08), y + s * 0.1 + Math.sin(a) * s * 0.5, s * 0.075, k % 2 ? lit2 : mix(lit2, shade, 0.3));
      }
      capsule(x - s * 0.2, y + s * 0.2, x - s * 0.1, y - s * 0.25, s * 0.09, lit2);
    };
    const feet = (x, y, sc, up, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y - up * m * 0.03, m * 0.045 * sc, m * 0.09 * sc, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,190,110,0.35)'; // the candle catching the toe
      ctx.beginPath();
      ctx.ellipse(x + m * 0.012 * sc, y - up * m * 0.03 - m * 0.05 * sc, m * 0.015 * sc, m * 0.03 * sc, 0, 0, TAU);
      ctx.fill();
    };
    const boards = (vx) => {
      ctx.fillStyle = '#3a2416';
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#6a4630';
      ctx.lineWidth = 2;
      for (let n = -8; n <= 8; n++) {
        ctx.beginPath();
        ctx.moveTo(vx + n * w * 0.04, 0);
        ctx.lineTo(vx + n * w * 0.12, h);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    // first person, looking down: the ronin's feet near, someone else's far, the box step
    const footPOV = (withThem, sway) => {
      boards(w * 0.5 + sway);
      const dx = (S.x - 1) * m * 0.12;
      if (withThem) {
        feet(w * 0.45 - dx * 0.7, h * 0.24, 0.7, 0, '#8a3a2e');
        feet(w * 0.55 - dx * 0.7, h * 0.24, 0.7, S.lift, '#8a3a2e');
      }
      feet(w * 0.42 + dx, h * 0.66, 1.2, 0, '#4a2a1a');
      feet(w * 0.58 + dx, h * 0.66, 1.2, S.lift, '#4a2a1a');
      ctx.fillStyle = '#0c0704';
      const sw = S.hip * m * 0.025;
      for (const sd of [-1, 1]) {
        const ex = sd < 0 ? 0 : w;
        ctx.beginPath();
        ctx.moveTo(ex, h * 0.35);
        ctx.quadraticCurveTo(ex - sd * w * 0.16 + sw, h * 0.7, ex - sd * w * 0.24 + sw, h);
        ctx.lineTo(ex, h);
        ctx.fill();
      }
      dark(w * 0.6, h * 0.55, m * 1.3);
    };
    const table = (y, x0 = 0.2, x1 = 0.82) => {
      ctx.fillStyle = '#2a1a10';
      ctx.fillRect(w * x0, y, w * (x1 - x0), h * 0.04);
      ctx.fillRect(w * (x0 + 0.04), y + h * 0.04, w * 0.02, h * 0.3);
      ctx.fillRect(w * (x1 - 0.06), y + h * 0.04, w * 0.02, h * 0.3);
    };
    // the memory: two small figures dancing inside the glow of the flame
    const memory = (x, y, s, a) => {
      ctx.save();
      ctx.globalAlpha = a;
      stepper(x - s * 0.6, y, s, x, 'rgba(255,190,110,0.8)', 1);
      stepper(x + s * 0.6, y, s, x, 'rgba(255,150,90,0.8)', -1);
      ctx.restore();
    };

    // ---- the chapters ----
    if (ch === 0) {
      // the room found by its one light: the camera drifts in, the glow breathes
      const cx = w * lerp(0.3, 0.5, u) + Math.sin(t * 0.5) * w * 0.04;
      wall(-u * w * 0.2, 0, h * 0.75);
      table(h * 0.75, -0.1, 1.1);
      const tip = candle(cx, h * 0.75, m * lerp(0.035, 0.05, u));
      smoke(cx, tip - m * 0.02, m * 0.05);
      dark(cx, tip, m * (lerp(0.25, 0.5, smooth(0, 1, u)) + 0.08 * Math.sin(t * 1.3)));
    }

    if (ch === 1) {
      const a = ang % 4;
      if (a === 0) {
        // the table in the dark: the ronin seated, the candle, the photo by the flame
        table(h * 0.68);
        const tip = candle(w * 0.6, h * 0.68, m * 0.03);
        photo(w * 0.47, h * 0.665, m * 0.045, 0.1);
        lit(w * 0.34, h * 0.86, m * 0.09, w * 0.6, 0.06 + S.hip * 0.015);
        smoke(w * 0.6, tip, m * 0.03);
        dark(w * 0.55, tip, m * 0.75);
      } else if (a === 1) {
        // close on the candle, smoke curling
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.45, h * 1.1, m * 0.11);
        smoke(w * 0.45, tip, m * 0.08);
        dark(w * 0.45, tip, m * 0.9);
      } else if (a === 2) {
        // own hands lift the photo off the table into the light
        table(h * 0.78, -0.1, 1.1);
        const lift = smooth(0, 1, E.u), px = w * 0.5, py = lerp(h * 0.72, h * 0.48, lift);
        const tip = candle(w * 0.86, h * 0.8, m * 0.05);
        const s = m * 0.26, rot = lerp(0.2, 0.02, lift);
        hand(px - s * 0.95, py + s * 0.7, m * 0.17, -1, w * 0.86, true, rot);
        hand(px + s * 0.95, py + s * 0.7, m * 0.17, 1, w * 0.86, true, rot);
        photo(px, py, s, rot);
        hand(px - s * 0.95, py + s * 0.7, m * 0.17, -1, w * 0.86, false, rot);
        hand(px + s * 0.95, py + s * 0.7, m * 0.17, 1, w * 0.86, false, rot);
        dark(w * 0.75, tip, m * 1.1);
      } else {
        // the empty chair across the table
        table(h * 0.7, 0.1, 0.9);
        const tip = candle(w * 0.3, h * 0.7, m * 0.035);
        ctx.fillStyle = '#3a2416';
        ctx.fillRect(w * 0.62, h * 0.4, m * 0.02, h * 0.6);
        ctx.fillRect(w * 0.62 + m * 0.14, h * 0.4, m * 0.02, h * 0.6);
        ctx.fillRect(w * 0.62, h * 0.4, m * 0.16, m * 0.02);
        ctx.fillRect(w * 0.62, h * 0.5, m * 0.16, m * 0.015);
        dark(w * 0.4, tip, m * 0.85);
      }
    }

    if (ch === 2) {
      const a = ang % 3;
      if (a === 0) {
        // through the ronin's eyes: both hands hold the photo near the flame; it sways to the step
        const tip = candle(w * 0.86, h * 1.02, m * 0.06);
        const s = m * 0.27, px = w * 0.5 + (S.x - 1) * m * 0.05, py = h * 0.46 - S.lift * m * 0.02, rot = (S.x - 1) * 0.07 + Math.sin(t) * 0.02;
        const g = m * 0.17, gx = s * 0.95, gy = s * 0.7;
        const pt = (sx) => [px + Math.cos(rot) * sx * gx - Math.sin(rot) * gy, py + Math.sin(rot) * sx * gx + Math.cos(rot) * gy];
        for (const sd of [-1, 1]) hand(...pt(sd), g, sd, w * 0.86, true, rot);
        photo(px, py, s, rot, smooth(0, 0.5, u));
        for (const sd of [-1, 1]) hand(...pt(sd), g, sd, w * 0.86, false, rot);
        dark(w * 0.8, tip, m * 1.1);
      } else if (a === 1) {
        // in the halo of the flame, the old dance plays itself
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.5, h * 1.15, m * 0.1);
        memory(w * 0.5, h * 0.62, m * 0.07, 0.75);
        smoke(w * 0.5, tip, m * 0.06);
        dark(w * 0.5, tip, m * 0.95);
      } else {
        // under the table: a foot tapping out the step
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        floor(h * 0.75);
        ctx.fillStyle = '#2a1a10';
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.fillRect(w * 0.15, h * 0.12, m * 0.04, h * 0.7);
        ctx.fillStyle = CLOAK;
        ctx.beginPath();
        ctx.moveTo(w * 0.35, h * 0.12); ctx.lineTo(w * 0.62, h * 0.12); ctx.lineTo(w * 0.6, h * 0.55); ctx.lineTo(w * 0.4, h * 0.55); ctx.fill();
        const tap = f.n % 4 === 3 ? 0 : beat;
        feet(w * 0.45, h * 0.86, 1.1, 0, '#4a2a1a');
        feet(w * 0.57, h * 0.86, 1.1, tap * 1.2, '#4a2a1a');
        dark(w * 0.6, h * 0.2, m * 1.0);
      }
    }

    if (ch === 3) {
      const a = ang % 3;
      if (a === 0) {
        // standing alone by the table, the box step for nobody
        wall(w * 0.03 - S.x * m * 0.01, 0, h * 0.86);
        floor(h * 0.86);
        table(h * 0.7, 0.62, 0.92);
        const tip = candle(w * 0.75, h * 0.7, m * 0.025);
        stepper(w * 0.4, h * 0.9, m * 0.085, w * 0.75, CLOAK);
        dark(w * 0.6, tip, m * 0.85);
      } else if (a === 1) {
        footPOV(false, 0);
      } else {
        // their shadow alone on the wall
        wall(w * 0.05, 0, h * 0.85);
        floor(h * 0.85);
        shadow(w * 0.55 + (S.x - 1) * m * 0.08, m * 0.24, S.hip * 0.08);
        const tip = candle(w * 0.2, h * 0.95, m * 0.03);
        stepper(w * 0.4, h * 1.0, m * 0.07, w * 0.2, CLOAK);
        dark(w * 0.25, tip, m * 1.0);
      }
    }

    if (ch === 4) {
      const a = ang % 3, come = smooth(0.05, 0.7, u);
      if (a === 0) {
        // a second figure comes out of the black, one step a beat
        wall(w * 0.05, 0, h * 0.86);
        floor(h * 0.86);
        const tip = candle(w * 0.5, h * 0.88, m * 0.025);
        stepper(w * 0.36, h * 0.84, m * 0.085, w * 0.5, CLOAK);
        const st = Math.abs(Math.sin(bar * Math.PI)) * m * 0.006 * (1 - come);
        lit(lerp(w * 0.95, w * 0.64, come), h * 0.84 - st, m * 0.085, w * 0.5, -0.04, THEIRS);
        dark(w * 0.5, tip, m * lerp(0.7, 0.95, come));
      } else if (a === 1) {
        // the ronin stops mid-step, turns toward them
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.7, h * 1.1, m * 0.05);
        lit(w * 0.38, h * 1.18, m * 0.2, w * 0.7, -0.03 - down * 0.02);
        dark(w * 0.55, tip, m * 1.0);
      } else {
        // the door: a slice of light, a figure in it
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        ctx.fillStyle = '#3a2214';
        ctx.fillRect(w * 0.55, h * 0.1, w * 0.14 * (0.3 + 0.7 * come), h * 0.8);
        lit(w * 0.6, h * 0.9, m * 0.1, w * 0.3, 0, THEIRS);
        const tip = candle(w * 0.25, h * 0.95, m * 0.03);
        dark(w * 0.45, tip, m * 0.9);
      }
    }

    if (ch === 5) {
      const a = ang % 4;
      if (a === 0) {
        wall(w * 0.05 + Math.sin(t * 0.3) * w * 0.05, 0, h * 0.86);
        floor(h * 0.86);
        shadow(w * 0.5 + (S.x - 1) * m * 0.05, m * 0.16, S.hip * 0.06, 'rgba(0,0,0,0.4)');
        const tip = candle(w * 0.5, h * 0.9, m * 0.025);
        stepper(w * 0.42, h * 0.86, m * 0.085, w * 0.5, CLOAK);
        stepper(w * 0.56, h * 0.86, m * 0.085, w * 0.5, THEIRS);
        dark(w * 0.5, tip, m * 0.9);
      } else if (a === 1) {
        footPOV(true, S.hip * m * 0.01);
      } else if (a === 2) {
        // their hands joined between them, swaying
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const sw = S.hip * m * 0.04, y = h * 0.55 + sw;
        const tip = candle(w * 0.85, h * 1.05, m * 0.05);
        capsule(-10, h * 0.8, w * 0.46, y, m * 0.07, CLOAK);
        capsule(w + 10, h * 0.8, w * 0.54, y, m * 0.07, THEIRS);
        ctx.fillStyle = mix(SKIN, '#ffd09a', 0.25);
        ctx.beginPath();
        ctx.ellipse(w * 0.5, y, m * 0.075, m * 0.06, 0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = mix(SKIN, DEEP, 0.35);
        ctx.beginPath();
        ctx.ellipse(w * 0.52, y + m * 0.02, m * 0.06, m * 0.04, -0.3, 0, TAU);
        ctx.fill();
        dark(w * 0.6, y, m * 0.8);
        void tip;
      } else {
        // over their shoulder: the ronin's face under the hat, close
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.25, h * 1.1, m * 0.05);
        lit(w * 0.55 + (S.x - 1) * m * 0.03, h * 1.2, m * 0.24, w * 0.25, S.hip * 0.03);
        lit(w * 0.15, h * 1.3, m * 0.28, w * 0.25, 0, THEIRS);
        dark(w * 0.4, tip, m * 1.0);
      }
    }

    if (ch === 6) {
      const a = ang % 4;
      if (a === 0) {
        // the photo on the table, flame bending over it
        table(h * 0.66, -0.1, 1.1);
        const tip = candle(w * 0.62, h * 0.66, m * 0.06);
        photo(w * 0.38, h * 0.62, m * 0.12, 0.25, 0);
        dark(w * 0.5, tip, m * 0.85);
      } else if (a === 1) {
        // their hand held out of the dark, palm up, waiting
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.3, h * 1.05, m * 0.05);
        capsule(w + 10, h * 0.4, w * 0.62, h * 0.55, m * 0.07, THEIRS);
        ctx.fillStyle = mix(SKIN, '#ffd09a', 0.2);
        ctx.beginPath();
        ctx.ellipse(w * 0.58, h * 0.56, m * 0.06, m * 0.035, 0.1, 0, TAU);
        ctx.fill();
        for (let k = 0; k < 4; k++) capsule(w * 0.56, h * 0.55 + k * m * 0.012, w * 0.5 - k * m * 0.004, h * 0.53 + k * m * 0.014 - beat * m * 0.006, m * 0.012, mix(SKIN, '#ffd09a', 0.1));
        dark(w * 0.45, tip, m * 0.9);
      } else if (a === 2) {
        // the ronin between the two, looking down at the table
        wall(w * 0.06, 0, h * 0.86);
        floor(h * 0.86);
        table(h * 0.72, 0.05, 0.3);
        const tip = candle(w * 0.15, h * 0.72, m * 0.025);
        lit(w * 0.45, h * 0.9, m * 0.09, w * 0.15, -0.08 * (1 - smooth(0.4, 0.9, u)));
        lit(w * 0.78, h * 0.9, m * 0.085, w * 0.15, 0, THEIRS);
        dark(w * 0.4, tip, m * 0.95);
      } else {
        // first person: the ronin's own hand reaching out to take theirs
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const ext = smooth(0, 1, E.u);
        const tip = candle(w * 0.15, h * 1.05, m * 0.05);
        capsule(w + 10, h * 0.42, w * 0.7, h * 0.5, m * 0.08, THEIRS);
        ctx.fillStyle = mix(SKIN, '#ffd09a', 0.2);
        ctx.beginPath();
        ctx.ellipse(w * 0.66, h * 0.51, m * 0.06, m * 0.035, 0.1, 0, TAU);
        ctx.fill();
        reach(lerp(w * 0.38, w * 0.56, ext), lerp(h * 0.75, h * 0.56, ext), m * 0.15, ext);
        dark(w * 0.5, h * 0.55, m * 0.9);
        void tip;
      }
    }

    if (ch === 7) {
      // letting go: they take the turns, cutting faster in the back half
      const RE = u > 0.5 ? every(f, 4) : E, a = RE.i % 4;
      const spin = Math.cos(bar * Math.PI * 0.25);
      if (a === 0) {
        wall(w * 0.02 + Math.sin(t * 0.4) * w * 0.06, 0, h * 0.86);
        floor(h * 0.86);
        const tip = candle(w * 0.5, h * 0.95, m * 0.025);
        stepper(w * 0.42, h * 0.86, m * 0.085, w * 0.5, CLOAK);
        stepper(w * 0.57, h * 0.86, m * 0.085, w * 0.5, THEIRS, -1, spin);
        dark(w * 0.5, tip, m * 1.0);
      } else if (a === 1) {
        footPOV(true, S.hip * m * 0.03);
      } else if (a === 2) {
        // the photo left behind on the table, out of focus at the edge of the light
        table(h * 0.75, -0.1, 0.5);
        const tip = candle(w * 0.3, h * 0.75, m * 0.035);
        photo(w * 0.12, h * 0.72, m * 0.07, 0.3, 0);
        stepper(w * 0.68, h * 0.92, m * 0.11, w * 0.3, CLOAK);
        stepper(w * 0.82, h * 0.92, m * 0.11, w * 0.3, THEIRS, -1, spin);
        dark(w * 0.45, tip, m * 1.05);
      } else {
        wall(w * 0.02, 0, h * 0.85);
        floor(h * 0.85);
        shadow(w * 0.45 + (S.x - 1) * m * 0.08, m * 0.22, S.hip * 0.08);
        shadow(w * 0.62 + (S.x - 1) * m * 0.08, m * 0.22 * Math.max(0.35, Math.abs(spin)), -S.hip * 0.08);
        const tip = candle(w * 0.15, h * 0.98, m * 0.03);
        dark(w * 0.3, tip, m * 1.1);
      }
    }

    if (ch === 8) {
      // CLIMAX: the candle flares on every bar; their shadows fill the wall; cuts every four beats
      const a = ang % 4, spin = Math.cos(bar * Math.PI * 0.5), flare = 1 + 0.25 * down;
      if (a === 0) {
        wall(w * 0.02, 0, h * 0.85);
        floor(h * 0.85);
        shadow(w * 0.4 + (S.x - 1) * m * 0.1, m * 0.3, S.hip * 0.12);
        shadow(w * 0.6 + (S.x - 1) * m * 0.1, m * 0.3 * Math.max(0.3, Math.abs(spin)), -S.hip * 0.12);
        stepper(w * 0.45, h * 0.98, m * 0.08, w * 0.15, CLOAK);
        stepper(w * 0.58, h * 0.98, m * 0.08, w * 0.15, THEIRS, -1, spin);
        const tip = candle(w * 0.15, h * 0.98, m * 0.03);
        dark(w * 0.35, tip, m * 1.2 * flare);
      } else if (a === 1) {
        footPOV(true, S.hip * m * 0.05);
      } else if (a === 2) {
        // close, turning: two faces under one hat-brim of light
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.5, h * 1.2, m * 0.06);
        ctx.save();
        ctx.translate(w * 0.5, 0);
        ctx.rotate(S.hip * 0.05);
        lit(-m * 0.12, h * 1.18, m * 0.25, 0, 0.05, CLOAK);
        lit(m * 0.14, h * 1.18, m * 0.25, 0, -0.05, THEIRS, spin);
        ctx.restore();
        dark(w * 0.5, tip, m * 0.95 * flare);
      } else {
        // high above: the two of them and the candle, the room circling
        boards(w * 0.5 + Math.sin(t * 0.6) * w * 0.1);
        const tip = candle(w * 0.3, h * 0.8, m * 0.03);
        const r = m * 0.07, ang2 = bar * Math.PI * 0.25;
        for (const [k, col] of [[0, CLOAK], [1, THEIRS]]) {
          const x = w * 0.55 + Math.cos(ang2 + k * Math.PI) * r, y = h * 0.55 + Math.sin(ang2 + k * Math.PI) * r * 0.6;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(x, y, m * 0.07, 0, TAU);
          ctx.fill();
          ctx.fillStyle = mix(WARM, col, 0.5);
          ctx.beginPath();
          ctx.arc(x, y, m * 0.03, 0, TAU);
          ctx.fill();
        }
        dark(w * 0.45, tip, m * 1.0 * flare);
      }
      // the flame's own warmth swelling on the bar
      ctx.fillStyle = `rgba(255,170,80,${0.18 * down * en})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (ch === 9) {
      // the candle burns down; they keep swaying in a shrinking ring of light
      const a = ang % 3, burnt = smooth(0, 1, u);
      if (a === 0) {
        wall(w * 0.04, 0, h * 0.86);
        floor(h * 0.86);
        const tip = candle(w * 0.25, h * 0.86, m * 0.025, 0.4 + burnt * 0.5);
        stepper(w * 0.52, h * 0.86, m * 0.075, w * 0.25, CLOAK);
        stepper(w * 0.6, h * 0.86, m * 0.075, w * 0.25, THEIRS, -1);
        dark(w * 0.36, tip, m * lerp(1.05, 0.55, burnt));
      } else if (a === 1) {
        // close: the stub, the flame drowning in wax
        wall(w * 0.05 - Math.sin(t * 0.2) * w * 0.05, 0, h);
        const tip = candle(w * 0.5, h * 1.0, m * 0.12, 0.5 + burnt * 0.45);
        smoke(w * 0.5, tip, m * 0.06);
        dark(w * 0.5, tip, m * lerp(0.9, 0.5, burnt));
      } else {
        footPOV(true, S.hip * m * 0.02);
        ctx.fillStyle = `rgba(8,5,3,${burnt * 0.5})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (ch === 10) {
      // the candle is out; a blue window; two silhouettes still swaying against it
      const a = ang % 2, dawn = smooth(0, 1, u);
      const wx = w * (0.5 + 0.12 * Math.sin(t * 0.35)) + S.hip * m * 0.01, wy = h * (0.2 - 0.05 * Math.sin(t * 0.25)), ww = w * (a ? 0.5 : 0.3), wh = h * (a ? 0.7 : 0.45);
      ctx.fillStyle = mix('#0b1020', '#4a6a90', dawn * 0.7);
      ctx.fillRect(wx - ww / 2, wy, ww, wh);
      ctx.fillStyle = DEEP;
      ctx.fillRect(wx - m * 0.006, wy, m * 0.012, wh);
      ctx.fillRect(wx - ww / 2, wy + wh / 2, ww, m * 0.012);
      const s = m * (a ? 0.16 : 0.09), y = a ? h * 1.05 : h * 0.86;
      stepper(wx - s * 0.6, y, s, wx, '#000000');
      stepper(wx + s * 0.6, y, s, wx, '#050302', -1);
      // the last thread of smoke from the wick
      smoke(w * 0.15, h * 0.9, m * 0.03);
    }

    ctx.restore();
    // phrase changes: the room dips into the dark and the eye finds the flame again
    const pb = pu * 16;
    if (pb < 1 && f.ph > 0) {
      ctx.fillStyle = `rgba(8,5,3,${0.85 * Math.sin(Math.PI * pb) ** 0.7})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
