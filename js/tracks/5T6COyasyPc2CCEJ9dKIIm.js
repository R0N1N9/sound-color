// I Don't Know — Kat Edmonson. Sweet, wistful uncertainty: half in love and
// not sure what to do about it, said with a shrug and a smile.
// STYLE: a smoky jazz-club lithograph, greasy crayon on cream stone, sepia
// and one warm red, drawn on tens.
// STORY: a night in a small club. The ronin sits at a table not knowing
// whether to cross the room, steps outside instead, leans on the SUV under a
// streetlamp, and ends up dancing alone, which is its own answer.
//   0 the club sign in smoke (title)   1 the singer in the spot
//   2 the ronin at a table, a chair across it empty   3 the door, the street, the SUV
//   4 leaning on the SUV under the lamp   5 dancing alone on the pavement
import { rnd, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const CREAM = '#efe6d2', SEPIA = '#5a4330', INK = '#24180f', RED = '#b8432f';

export default {
  kind: '2d',
  look: { fg: '#f6efe0', accent: '#d9734f', scrim: '#24180f' },
  style: { fps: 10, overlay: 'paper', grade: 'sepia(0.3) contrast(1.05)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'A song about not knowing. It sounds like you.' },
    { at: 0.32, until: 0.47, text: 'Cross the room, or don\'t. The drink goes warm deciding.' },
    { at: 0.48, until: 0.63, text: 'Some air, then. The street is easier to talk to.' },
    { at: 0.64, until: 0.81, text: 'Maybe it is love. Maybe it is just a good tune.' },
    { at: 0.84, until: 0.97, text: 'You still don\'t know. Your feet seem to.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 10);
    const { i: shot, u } = cut(p, MARKS);

    // crayon on stone: every fill is laid down as grainy strokes that re-draw each frame
    const crayon = (x, y, cw, ch, color, density = 1, seed = 0) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, cw, ch);
      ctx.strokeStyle = mix(color, CREAM, 0.35, 0.35);
      ctx.lineWidth = 1;
      const n = Math.floor((cw * ch) / 900 * density);
      for (let i = 0; i < n; i++) {
        const sx = x + rnd(i, seed + k) * cw, sy = y + rnd(i, seed + k + 7) * ch;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + m * 0.02, sy - m * 0.012);
        ctx.stroke();
      }
    };
    const smoke = (cx, cy, r, a = 0.18) => {
      for (let i = 0; i < 9; i++) {
        const ang = t * 0.2 + i * 0.7, d = r * (0.3 + 0.7 * rnd(i, 4));
        const g = ctx.createRadialGradient(cx + Math.cos(ang) * d, cy + Math.sin(ang * 0.7) * d * 0.5, 0, cx + Math.cos(ang) * d, cy + Math.sin(ang * 0.7) * d * 0.5, r * 0.6);
        g.addColorStop(0, `rgba(239,230,210,${a})`);
        g.addColorStop(1, 'rgba(239,230,210,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);
      }
    };
    const spot = (cx, top, bottom, spread, a = 0.32) => {
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, `rgba(255,236,190,${a})`);
      g.addColorStop(1, 'rgba(255,236,190,0.04)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - spread * 0.1, top);
      ctx.lineTo(cx + spread * 0.1, top);
      ctx.lineTo(cx + spread, bottom);
      ctx.lineTo(cx - spread, bottom);
      ctx.fill();
    };

    if (shot === 0) {
      crayon(0, 0, w, h, INK, 0.6, 1);
      smoke(w * 0.5, h * 0.45, m * 0.4, 0.12);
      // a little club sign, its bulbs ticking on with the swing
      ctx.strokeStyle = RED;
      ctx.lineWidth = m * 0.008;
      ctx.strokeRect(w * 0.6, h * 0.3, w * 0.28, h * 0.16);
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = (i + Math.floor(bar)) % 3 ? '#f3d38e' : 'rgba(243,211,142,0.25)';
        ctx.beginPath();
        ctx.arc(w * 0.6 + (i / 13) * w * 0.28, h * 0.3, m * 0.006, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = CREAM;
      ctx.font = `italic 600 ${m * 0.05}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('late set', w * 0.74, h * 0.4);
    }

    if (shot === 1) {
      // the singer, a silhouette in a soft spot, swaying with the brushes
      crayon(0, 0, w, h, INK, 0.5, 2);
      spot(w * 0.5, 0, h * 0.85, w * 0.22);
      crayon(0, h * 0.78, w, h * 0.22, SEPIA, 0.8, 3);
      const sway = Math.sin(bar * Math.PI * 0.5) * m * 0.01;
      ctx.fillStyle = INK;
      ctx.beginPath(); // a dress, a head, a microphone stand
      ctx.moveTo(w * 0.5 + sway - m * 0.07, h * 0.8);
      ctx.quadraticCurveTo(w * 0.5 + sway, h * 0.45, w * 0.5 + sway + m * 0.07, h * 0.8);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.5 + sway, h * 0.42, m * 0.035, 0, TAU);
      ctx.fill();
      ctx.fillRect(w * 0.5 + m * 0.06, h * 0.45, m * 0.006, h * 0.35);
      ctx.beginPath();
      ctx.arc(w * 0.5 + m * 0.055, h * 0.45, m * 0.012, 0, TAU);
      ctx.fill();
      smoke(w * 0.5, h * 0.3, m * 0.3, 0.1 + 0.05 * beat);
      // the backs of heads in the dark, the ronin's hat among them
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = '#0d0905';
        ctx.beginPath();
        ctx.arc(w * (0.08 + i * 0.14), h * 0.98, m * 0.06, 0, TAU);
        ctx.fill();
      }
      walker(ctx, w * 0.36, h * 1.12, m * 0.07, '#0d0905');
    }

    if (shot === 2) {
      // a small round table, a glass going warm, an empty chair across from the ronin
      crayon(0, 0, w, h, SEPIA, 0.7, 4);
      spot(w * 0.5, 0, h, w * 0.3, 0.22);
      crayon(0, h * 0.74, w, h * 0.26, INK, 0.6, 5);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.66, m * 0.2, m * 0.04, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(w * 0.5 - m * 0.01, h * 0.66, m * 0.02, h * 0.2);
      // the glass, and how much is left in it as the minutes go
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = m * 0.004;
      ctx.strokeRect(w * 0.47, h * 0.57, m * 0.035, m * 0.07);
      ctx.fillStyle = RED;
      const level = lerp(0.85, 0.35, u);
      ctx.fillRect(w * 0.47, h * 0.57 + m * 0.07 * (1 - level), m * 0.035, m * 0.07 * level);
      // the empty chair
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.012;
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.45);
      ctx.lineTo(w * 0.72, h * 0.86);
      ctx.moveTo(w * 0.72, h * 0.66);
      ctx.lineTo(w * 0.8, h * 0.66);
      ctx.lineTo(w * 0.8, h * 0.86);
      ctx.stroke();
      // the ronin, glancing up across the room and back down again
      const look = Math.sin(t * 0.9) > 0.4 ? 0.12 : 0;
      ctx.save();
      ctx.translate(w * 0.28, h * 0.86);
      ctx.rotate(-look);
      walker(ctx, 0, 0, m * 0.085, INK);
      ctx.restore();
      smoke(w * 0.3, h * 0.35, m * 0.2, 0.1);
    }

    if (shot === 3) {
      // the door swings open onto a wet street; the SUV waits at the kerb
      crayon(0, 0, w, h, '#2e2419', 0.5, 6);
      crayon(0, h * 0.72, w, h * 0.28, '#17110b', 0.6, 7);
      const open = smooth(0, 0.4, u);
      spot(w * 0.2, h * 0.2, h * 0.95, w * 0.18 * open, 0.28);
      ctx.fillStyle = '#f3d38e';
      ctx.globalAlpha = open;
      ctx.fillRect(w * 0.14, h * 0.25, w * 0.12, h * 0.47);
      ctx.globalAlpha = 1;
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.14, h * 0.25, w * 0.12 * (1 - open * 0.85), h * 0.47);
      suv(ctx, w * 0.7, h * 0.78, m * 0.05, INK, { dir: -1, glass: '#6b5642' });
      // puddle reflections
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = 'rgba(243,211,142,0.25)';
        ctx.beginPath();
        ctx.moveTo(w * (0.1 + i * 0.15), h * (0.85 + 0.02 * (i % 2)));
        ctx.lineTo(w * (0.18 + i * 0.15), h * (0.85 + 0.02 * (i % 2)));
        ctx.stroke();
      }
      walker(ctx, w * lerp(0.2, 0.45, smooth(0.3, 1, u)), h * 0.8, m * 0.05, '#0d0905');
    }

    if (shot === 4) {
      // under the streetlamp: leaning on the SUV, a little smoke from the vent
      crayon(0, 0, w, h, '#1d160e', 0.5, 8);
      spot(w * 0.55, h * 0.08, h * 0.9, w * 0.26, 0.4);
      ctx.fillStyle = INK;
      ctx.fillRect(w * 0.55 - m * 0.006, h * 0.06, m * 0.012, h * 0.84);
      ctx.fillStyle = '#f7e2a8';
      ctx.beginPath();
      ctx.arc(w * 0.55, h * 0.08, m * 0.02, 0, TAU);
      ctx.fill();
      crayon(0, h * 0.82, w, h * 0.18, '#120d08', 0.6, 9);
      suv(ctx, w * 0.42, h * 0.84, m * 0.07, INK, { glass: '#8a7058' });
      ctx.save();
      ctx.translate(w * 0.72, h * 0.84);
      ctx.rotate(-0.1); // leaning back against it
      walker(ctx, 0, 0, m * 0.07, INK);
      ctx.restore();
      smoke(w * 0.55, h * 0.15, m * 0.15, 0.08);
    }

    if (shot === 5) {
      // a few steps on the empty pavement, then a whole dance, the lamp for a spotlight
      crayon(0, 0, w, h, '#1d160e', 0.5, 10);
      spot(w * 0.5, 0, h * 0.92, w * 0.3, 0.42);
      crayon(0, h * 0.82, w, h * 0.18, '#120d08', 0.6, 11);
      suv(ctx, w * 0.15, h * 0.84, m * 0.04, INK, { glass: '#8a7058' });
      const sh = smooth(0, 0.4, u);
      ctx.fillStyle = 'rgba(13,9,5,0.4)';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.84, m * 0.08, m * 0.015, 0, 0, TAU);
      ctx.fill();
      if (sh < 0.5) walker(ctx, w * 0.5, h * 0.84, m * 0.07, INK);
      else dancer(ctx, w * 0.5, h * 0.84, m * 0.07, INK, bar / 2);
      // notes of light drifting up from the club door
      for (let i = 0; i < 18; i++) {
        const life = (t * 0.15 + rnd(i, 12)) % 1;
        ctx.fillStyle = `rgba(243,211,142,${0.6 * (1 - life)})`;
        ctx.beginPath();
        ctx.arc(w * (0.85 + Math.sin(t + i) * 0.04), h * (0.8 - life * 0.7), m * 0.004, 0, TAU);
        ctx.fill();
      }
    }
  },
};
