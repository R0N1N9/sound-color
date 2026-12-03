// (Sittin' On) the Dock of the Bay — far from home, resting in a resignation
// that is almost peace: nothing changes, and the water does not mind.
// STYLE: a 1960s soul record sleeve. A duotone photograph in navy and warm
// paper, printed in big halftone dots, one spot colour, a round sticker.
// STORY: the ronin parks the SUV at the end of a pier road, sits at the edge
// of the dock with boots over the water, photographs a passing boat, stays
// while the tide goes out and the evening comes, and ends sitting beside the
// SUV under the dock lamp.
//   0 the sleeve: the dock in morning light (title)
//   1 the SUV at the end of the pier; walking out on the planks
//   2 looking down: own boots over the water, a whistle drawn across the sky (first person)
//   3 the ronin at the edge, raising the camera to a passing boat
//   4 evening, the tide out, the pilings bare, still sitting
//   5 night: beside the SUV under the dock lamp
import { rnd, walker, shooter, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];
const NAVY = '#1f262b', PAPER = '#e9dcc2', MID = '#8c8273', SPOT = '#d96b2b';

export default {
  kind: '2d',
  look: { fg: '#1f262b', accent: '#d96b2b', scrim: '#e9dcc2' },
  style: { fps: 8, overlay: 'halftone', grade: 'sepia(0.25) contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'A long way from where all this started.' },
    { at: 0.32, until: 0.49, text: 'Sit down. The water keeps its own time.' },
    { at: 0.5, until: 0.65, text: 'Boats arrive and leave. You do not have to.' },
    { at: 0.66, until: 0.81, text: 'Nothing has changed. That is almost all right.' },
    { at: 0.84, until: 0.97, text: 'Let the evening go by. It owes you nothing, and you owe it less.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: shot, u } = cut(p, MARKS);
    const night = shot === 5, eve = shot === 4;
    const BG = night ? NAVY : PAPER, FG = night ? PAPER : NAVY;

    // a sky printed in halftone: dots grow toward one edge
    const dots = (x0, y0, x1, y1, tone, color) => {
      const sp = m * 0.02;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let y = y0; y < y1; y += sp) for (let x = x0 + ((y / sp) % 2) * sp * 0.5; x < x1; x += sp) {
        const r = sp * 0.5 * Math.sqrt(Math.max(0, Math.min(1, tone(x, y))));
        if (r < 0.4) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
    };
    const water = (top, drop = 0) => {
      ctx.fillStyle = night ? '#141a1e' : MID;
      ctx.fillRect(0, top + drop, w, h - top - drop);
      ctx.strokeStyle = night ? 'rgba(233,220,194,0.35)' : 'rgba(233,220,194,0.7)';
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let i = 0; i < 26; i++) {
        const y = top + drop + ((i / 26) ** 1.5) * (h - top), x = (rnd(i, 1) * w + t * m * 0.02 * (1 + i * 0.1)) % (w * 1.2) - w * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + m * (0.03 + 0.08 * (i / 26)), y);
        ctx.stroke();
      }
    };
    const boat = (x, y, s, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - s * 3, y);
      ctx.lineTo(x + s * 3, y);
      ctx.lineTo(x + s * 2.4, y + s * 0.8);
      ctx.lineTo(x - s * 2.6, y + s * 0.8);
      ctx.fill();
      ctx.fillRect(x - s * 1.2, y - s * 1.1, s * 1.8, s * 1.1);
      ctx.fillRect(x - s * 0.2, y - s * 2.2, s * 0.25, s * 1.2);
    };
    const pilings = (y, n, x0, x1, len, color) => {
      ctx.fillStyle = color;
      for (let i = 0; i < n; i++) ctx.fillRect(lerp(x0, x1, i / (n - 1)) - m * 0.006, y, m * 0.012, len);
    };

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    const hor = h * 0.55;

    if (shot === 0) {
      // the sleeve: a spot-colour band, the photo panel, a round sticker
      ctx.fillStyle = SPOT;
      ctx.fillRect(0, 0, w, h * 0.12);
      const px = w * 0.08, py = h * 0.16, pw = w * 0.84, ph = h * 0.74;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      ctx.fillStyle = PAPER;
      ctx.fillRect(px, py, pw, ph);
      dots(px, py, px + pw, py + ph * 0.55, (x, y) => 0.15 + 0.7 * ((y - py) / (ph * 0.55)) ** 1.4, NAVY);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(px + pw * 0.7, py + ph * 0.35, m * 0.08, 0, TAU);
      ctx.fill();
      water(py + ph * 0.55);
      // the dock running out from the right, pilings under it
      ctx.fillStyle = NAVY;
      ctx.fillRect(px + pw * 0.45, py + ph * 0.62, pw * 0.6, m * 0.025);
      pilings(py + ph * 0.62, 7, px + pw * 0.48, px + pw * 0.98, m * 0.12, NAVY);
      boat(px + pw * 0.2 + u * pw * 0.05, py + ph * 0.52, m * 0.012, NAVY);
      ctx.restore();
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.arc(w * 0.86, h * 0.2, m * 0.07, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PAPER;
      ctx.font = `700 ${m * 0.03}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('MONO', w * 0.86, h * 0.21);
      ctx.font = `600 ${m * 0.022}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('RN-075  ·  SIDE A', w * 0.92, h * 0.96);
    }

    if (shot === 1) {
      // the pier from the shore end: the SUV parked, the ronin walking out on the planks
      dots(0, 0, w, hor, (x, y) => 0.1 + 0.6 * (y / hor) ** 1.6, NAVY);
      water(hor);
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h);
      ctx.lineTo(w * 0.47, hor + m * 0.01);
      ctx.lineTo(w * 0.53, hor + m * 0.01);
      ctx.lineTo(w * 0.9, h);
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(1, m * 0.002);
      for (let i = 1; i < 18; i++) {
        const f = (i / 18) ** 2, y = lerp(hor + m * 0.01, h, f);
        ctx.beginPath();
        ctx.moveTo(lerp(w * 0.47, w * 0.1, f), y);
        ctx.lineTo(lerp(w * 0.53, w * 0.9, f), y);
        ctx.stroke();
      }
      suv(ctx, w * 0.2, h * 0.98, m * 0.05, NAVY, { glass: MID });
      const walk = smooth(0, 1, u), d = lerp(0.82, 0.25, walk);
      walker(ctx, w * 0.5 + Math.sin(k * 1.3) * m * 0.002, lerp(hor, h, d), m * 0.09 * d, PAPER);
    }

    if (shot === 2) {
      // first person, looking down past own knees: boots over the water, the bay ahead
      dots(0, 0, w, h * 0.35, (x, y) => 0.08 + 0.4 * (y / (h * 0.35)), NAVY);
      ctx.fillStyle = MID;
      ctx.fillRect(0, h * 0.35, w, h * 0.65);
      water(h * 0.35);
      boat(((t * m * 0.02) % (w * 1.3)) - w * 0.15, h * 0.33, m * 0.01, NAVY);
      // the whistle: one looping line drawn across the sky, a little more each moment
      ctx.strokeStyle = SPOT;
      ctx.lineWidth = Math.max(1.5, m * 0.004);
      ctx.beginPath();
      const n = Math.floor(200 * smooth(0, 0.9, u));
      for (let i = 0; i <= n; i++) {
        const a = i * 0.16, x = w * 0.08 + i * w * 0.0042 + Math.cos(a) * m * 0.03, y = h * 0.16 + Math.sin(a) * m * 0.03 + Math.sin(i * 0.03) * m * 0.03;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      // the dock edge, then two boots swinging slowly below it
      ctx.fillStyle = NAVY;
      ctx.fillRect(0, h * 0.5, w, m * 0.04);
      for (const s of [-1, 1]) {
        const swing = Math.sin(t * 1.4 + (s > 0 ? 0 : 1.6)) * m * 0.02;
        const x = w * (0.5 + s * 0.11);
        ctx.fillStyle = '#2c3640';
        ctx.beginPath();
        ctx.moveTo(x - m * 0.05, h * 0.46);
        ctx.lineTo(x + m * 0.05, h * 0.46);
        ctx.lineTo(x + m * 0.04 + swing, h * 0.7);
        ctx.lineTo(x - m * 0.04 + swing, h * 0.7);
        ctx.fill();
        ctx.fillStyle = NAVY;
        ctx.beginPath();
        ctx.ellipse(x + swing, h * 0.73, m * 0.06, m * 0.035, 0, 0, TAU);
        ctx.fill();
      }
      // the knees at the bottom corners of the frame
      ctx.fillStyle = '#2c3640';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * (0.5 + s * 0.11), h * 0.46, m * 0.08, m * 0.06, 0, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 3) {
      // the ronin sitting at the dock edge, camera up; a boat goes by, one flash
      dots(0, 0, w, hor, (x, y) => 0.12 + 0.55 * (y / hor) ** 1.3, NAVY);
      water(hor);
      boat(lerp(w * 0.9, w * 0.35, u), hor - m * 0.005, m * 0.03, NAVY);
      ctx.fillStyle = NAVY;
      ctx.fillRect(0, h * 0.72, w * 0.55, m * 0.035);
      pilings(h * 0.72, 5, w * 0.04, w * 0.5, h * 0.3, NAVY);
      const flash = Math.exp(-((bar / 4) % 1) * 12);
      shooter(ctx, w * 0.4, h * 0.72, m * 0.07, NAVY, { flash });
    }

    if (eve) {
      // the tide gone out: pilings bare and long, the sun low and big, the figure unmoved
      dots(0, 0, w, hor, (x, y) => 0.35 + 0.5 * (y / hor), NAVY);
      ctx.fillStyle = SPOT;
      ctx.beginPath();
      ctx.arc(w * 0.68, hor - m * 0.02, m * 0.12, Math.PI, 0);
      ctx.fill();
      const drop = h * 0.12 * smooth(0, 1, u);
      ctx.fillStyle = '#6b5f50';
      ctx.fillRect(0, hor, w, drop + m * 0.01);
      water(hor, drop);
      ctx.fillStyle = NAVY;
      ctx.fillRect(w * 0.05, h * 0.5, w * 0.7, m * 0.03);
      pilings(h * 0.5, 8, w * 0.07, w * 0.72, h * 0.5, NAVY);
      walker(ctx, w * 0.58, h * 0.5 + m * 0.02, m * 0.045, NAVY);
    }

    if (night) {
      // the dock lamp, the SUV, the ronin sitting beside it; far boats show a light each
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = PAPER;
        ctx.globalAlpha = 0.4 + 0.6 * rnd(i, Math.floor(t));
        ctx.fillRect(rnd(i, 41) * w, rnd(i, 42) * hor * 0.8, m * 0.003, m * 0.003);
      }
      ctx.globalAlpha = 1;
      water(hor);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? SPOT : PAPER;
        ctx.fillRect(w * (0.1 + i * 0.22) + Math.sin(t * 0.2 + i) * m * 0.02, hor - m * 0.006, m * 0.006, m * 0.006);
      }
      const g = ctx.createRadialGradient(w * 0.3, h * 0.42, 0, w * 0.3, h * 0.42, m * 0.45);
      g.addColorStop(0, 'rgba(233,220,194,0.45)');
      g.addColorStop(1, 'rgba(233,220,194,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0d1114';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillRect(w * 0.3 - m * 0.006, h * 0.42, m * 0.012, h * 0.36);
      ctx.fillStyle = PAPER;
      ctx.fillRect(w * 0.3 - m * 0.02, h * 0.41, m * 0.04, m * 0.015);
      suv(ctx, w * 0.6, h * 0.8, m * 0.055, '#3a434b', { dir: -1, glass: '#8c8273' });
      walker(ctx, w * 0.36, h * 0.8, m * 0.05, '#3a434b');
    }
  },
};
