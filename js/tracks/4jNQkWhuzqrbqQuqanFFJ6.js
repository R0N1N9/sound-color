// Where Is My Mind — Maxence Cyrin (piano). Calm and unmoored: the feeling of
// drifting slightly outside yourself, and finding your way back.
// STYLE: sheet music. A pale engraved page, five-line staves, notes as ink
// ovals, pencil marks. Everything grey but one colour of the cover. On eights.
// STORY: the ronin walks a staff like a tightrope; the page turns over; the notes
// float off and the ronin tries to photograph one; the page empties; the lines
// become a road home, the SUV parked at the end.
//   0 a staff draws itself, notes arrive (title)   1 walking the top line, stepping over notes
//   2 the staff curls into a spiral; upside down, still walking
//   3 through the viewfinder: notes drifting up, one framed, the shutter (first person)
//   4 blank page; floating among a few notes     5 the lines become a road at dusk, sitting by the SUV
import { rnd, TAU, smooth, cut, walker, suv } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PAGE = '#e9e6dc', INK = '#2c2a2b', LINE = '#8f8a86', BLUE = '#6c86a8';

// notes for the left hand and right hand, a slow four-note figure repeating
const FIG = [0, 2, 4, 2, 1, 3, 5, 3];

function staff(ctx, x0, x1, y, gap, color = LINE) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, gap * 0.08);
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(x0, y + k * gap);
    ctx.lineTo(x1, y + k * gap);
    ctx.stroke();
  }
}

function note(ctx, x, y, gap, color = INK, stem = 1) {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, gap * 0.62, gap * 0.44, -0.35, 0, TAU);
  ctx.fill();
  if (stem) {
    ctx.lineWidth = Math.max(1, gap * 0.1);
    ctx.beginPath();
    ctx.moveTo(x + gap * 0.56, y);
    ctx.lineTo(x + gap * 0.56, y - gap * 3.2 * stem);
    ctx.stroke();
  }
}

function paper(ctx, w, h, tone = PAGE) {
  ctx.fillStyle = tone;
  ctx.fillRect(0, 0, w, h);
  // faint pencil smudges
  for (let n = 0; n < 6; n++) {
    ctx.fillStyle = 'rgba(120,115,110,0.05)';
    ctx.beginPath();
    ctx.ellipse(rnd(n, 4) * w, rnd(n, 5) * h, w * 0.2, h * 0.06, rnd(n, 6), 0, TAU);
    ctx.fill();
  }
}

export default {
  kind: '2d',
  look: { fg: '#2c2a2b', accent: '#6c86a8', scrim: '#e9e6dc' },
  style: { fps: 8, overlay: 'paper', grade: 'saturate(0.7)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Your feet are here. The rest of you is somewhere else.' },
    { at: 0.32, until: 0.47, text: 'The ground turns over. You hardly notice.' },
    { at: 0.48, until: 0.63, text: 'Try to keep one moment. Frame it.' },
    { at: 0.64, until: 0.81, text: 'Then nothing at all, and it is quiet.' },
    { at: 0.84, until: 0.97, text: 'Come back slowly. You were never far.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const gap = m * 0.03;

    if (shot === 0) {
      paper(ctx, w, h);
      const y = h * 0.42, drawn = smooth(0, 0.4, u);
      staff(ctx, w * 0.1, w * (0.1 + 0.8 * drawn), y, gap);
      const shown = Math.floor(smooth(0.3, 1, u) * 12);
      for (let k = 0; k < shown; k++) note(ctx, w * (0.18 + k * 0.062), y + gap * (4 - FIG[k % 8] * 0.5), gap);
    }

    if (shot === 1) {
      // a long staff scrolls past; the ronin balances along the top line, stepping over notes
      paper(ctx, w, h);
      const y = h * 0.52, scroll = (t * m * 0.1) % (gap * 9);
      staff(ctx, 0, w, y, gap * 1.6);
      for (let k = -1; k < w / (gap * 9) + 2; k++) {
        const idx = k + Math.floor((t * m * 0.1) / (gap * 9));
        const x = k * gap * 9 - scroll;
        note(ctx, x, y + gap * 1.6 * (4 - FIG[((idx % 8) + 8) % 8] * 0.5), gap * 1.6);
        if (idx % 4 === 0) {
          ctx.strokeStyle = LINE;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x + gap * 4, y);
          ctx.lineTo(x + gap * 4, y + gap * 6.4);
          ctx.stroke();
        }
      }
      const sway = Math.sin(t * 1.3) * 0.08;
      ctx.save();
      ctx.translate(w * 0.42, y);
      ctx.rotate(sway);
      walker(ctx, 0, 0, m * 0.04, INK);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); // arms out for balance
      ctx.moveTo(-m * 0.07, -m * 0.085);
      ctx.lineTo(m * 0.07, -m * 0.085);
      ctx.stroke();
      ctx.restore();
    }

    if (shot === 2) {
      // the staff curls into a spiral; the walker follows it round, upside down at the top
      paper(ctx, w, h, '#e3dfd3');
      const cx = w * 0.5, cy = h * 0.5, turn = t * 0.25;
      ctx.lineWidth = Math.max(1, gap * 0.08);
      for (let k = 0; k < 5; k++) {
        ctx.strokeStyle = LINE;
        ctx.beginPath();
        for (let a = 0; a < TAU * 2.2; a += 0.05) {
          const r = m * (0.08 + a * 0.032) + k * gap;
          const x = cx + Math.cos(a + turn) * r, y = cy + Math.sin(a + turn) * r;
          a ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      for (let k = 0; k < 14; k++) {
        const a = 0.6 + k * 0.62, r = m * (0.08 + a * 0.032) + gap * (FIG[k % 8] * 0.5);
        note(ctx, cx + Math.cos(a + turn) * r, cy + Math.sin(a + turn) * r, gap * 0.9, INK, 0);
      }
      const a = TAU * 1.1 + u * 1.2, r = m * (0.08 + a * 0.032) - gap * 0.2;
      ctx.save();
      ctx.translate(cx + Math.cos(a + turn) * r, cy + Math.sin(a + turn) * r);
      ctx.rotate(a + turn - Math.PI / 2 + Math.PI);
      walker(ctx, 0, 0, m * 0.03, INK);
      ctx.restore();
    }

    if (shot === 3) {
      // through the viewfinder: notes rise off the page like balloons; one is framed, then taken
      paper(ctx, w, h, '#dedad0');
      staff(ctx, 0, w, h * 0.86, gap * 2, 'rgba(143,138,134,0.6)');
      for (let k = 0; k < 16; k++) {
        const life = (t * 0.06 + rnd(k, 1)) % 1;
        const x = w * (0.1 + 0.8 * rnd(k, 2)) + Math.sin(t * 0.7 + k) * m * 0.03;
        const y = h * (0.9 - life * 1.1);
        note(ctx, x, y, gap * (1.4 + rnd(k, 3)), k === 3 ? BLUE : INK, 0.8);
      }
      // the viewfinder: dark surround, brackets, a focus ring, the readout
      ctx.fillStyle = 'rgba(15,15,18,0.82)';
      const fx = w * 0.18, fy = h * 0.16, fw = w * 0.64, fh = h * 0.6;
      ctx.fillRect(0, 0, w, fy);
      ctx.fillRect(0, fy + fh, w, h);
      ctx.fillRect(0, fy, fx, fh);
      ctx.fillRect(fx + fw, fy, w, fh);
      ctx.strokeStyle = PAGE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.46, m * 0.05 + Math.sin(t * 2) * m * 0.004, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = PAGE;
      ctx.font = `${m * 0.022}px ui-monospace, Menlo, monospace`;
      ctx.fillText('1/60   f2.8   ISO 400', fx, fy + fh + m * 0.04);
      if ((bar / 8) % 1 < 0.05) {
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 4) {
      // the page empties; the ronin floats, turning slowly, among a few notes
      paper(ctx, w, h, '#efede6');
      for (let k = 0; k < 6; k++) {
        const a = t * 0.1 + (k * TAU) / 6;
        note(ctx, w * 0.5 + Math.cos(a) * m * (0.3 + 0.05 * k), h * 0.5 + Math.sin(a) * m * 0.22, gap * 1.2, k === 2 ? BLUE : 'rgba(44,42,43,0.5)', 0.7);
      }
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5 + Math.sin(t * 0.8) * m * 0.02);
      ctx.rotate(t * 0.18);
      walker(ctx, 0, m * 0.05, m * 0.035, INK);
      ctx.restore();
    }

    if (shot === 5) {
      // dusk: the five lines run off as a road; the SUV at the end; sitting beside it, notes for stars
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      sky.addColorStop(0, '#5c6474');
      sky.addColorStop(1, '#c9c4bb');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#8f8a86';
      ctx.fillRect(0, h * 0.6, w, h);
      const vx = w * 0.62, vy = h * 0.6;
      ctx.strokeStyle = PAGE;
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.moveTo(vx, vy);
        ctx.lineTo(w * (0.1 + k * 0.2) - w * 0.2, h);
        ctx.stroke();
      }
      for (let k = 0; k < 24; k++) note(ctx, rnd(k, 7) * w, rnd(k, 8) * h * 0.45, gap * 0.35, k % 7 ? PAGE : BLUE, 0);
      suv(ctx, w * 0.66, h * 0.66, m * 0.03, INK, { glass: '#c9c4bb', open: 1 });
      ctx.save();
      ctx.translate(w * 0.53, h * 0.665);
      ctx.scale(1, 0.75); // sitting, knees up
      walker(ctx, 0, 0, m * 0.035, INK);
      ctx.restore();
    }
  },
};
