// Night Out — Nariaki. Fast, bright, restless city-night energy: the pull of
// going out and staying out, everything streaking past.
// STYLE: ukiyo-e night print: flat colour fields with bold ink outlines,
// bokashi-graded skies, wave-patterned water, a yellow moon, a red seal.
// STORY: the ronin drives into the night city across a lantern-lit bridge,
// gets out and dances in the festival street, photographs the moon, and sits
// by the river beside the SUV as the night thins.
//   0 rooftops under a yellow moon (title)     1 the SUV crossing the arched bridge
//   2 the ronin's eyes: wheel, lanterns rushing   3 the festival street: dancing
//   4 on the bridge: photographing the moon        5 dawn by the river, sitting beside the SUV
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const PRUSSIAN = '#1f3a5f', INDIGO = '#16213a', PAPER = '#efe3c8', VERMILION = '#c8442c', MOON = '#ffde00', INK = '#1a1714';

export default {
  kind: '2d',
  look: { fg: '#f6ecd6', accent: '#ffde00', scrim: '#16213a' },
  style: { fps: 12, overlay: 'paper', grade: 'contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The night has somewhere to be. So do you.' },
    { at: 0.32, until: 0.47, text: 'Every light leans toward you, then it is gone.' },
    { at: 0.48, until: 0.63, text: 'Out of the car and into the noise.' },
    { at: 0.64, until: 0.81, text: 'Keep one frame of it before morning.' },
    { at: 0.84, until: 0.97, text: 'Home slow. The city still humming behind you.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS), lw = Math.max(1.2, m * 0.004);
    const shape = (pts, fill) => {
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    // bokashi: a graded band of colour at the top of the sky
    const sky = (top, low) => {
      ctx.fillStyle = low;
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.45);
      g.addColorStop(0, top);
      g.addColorStop(1, mix(top, top, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h * 0.45);
    };
    const moon = (x, y, r) => {
      ctx.fillStyle = mix(MOON, PAPER, 0.5, 0.25);
      ctx.beginPath();
      ctx.arc(x, y, r * 1.35, 0, TAU);
      ctx.fill();
      ctx.fillStyle = MOON;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    // stylised cloud bands drawn as stacked rounded strips
    const clouds = (y, seed) => {
      for (let k = 0; k < 3; k++) {
        const cx = ((rnd(k, seed) * w + t * m * 0.01) % (w * 1.4)) - w * 0.2, cw = m * (0.25 + rnd(k, seed + 1) * 0.2);
        ctx.fillStyle = mix(PAPER, PRUSSIAN, 0.35, 0.85);
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw * 0.8;
        ctx.beginPath();
        ctx.roundRect(cx, y + k * m * 0.035, cw, m * 0.025, m * 0.0125);
        ctx.fill();
        ctx.stroke();
      }
    };
    // seigaiha water: overlapping rows of concentric arcs
    const water = (top, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, top, w, h - top);
      const r = m * 0.035, drift = (t * m * 0.02) % (r * 2);
      ctx.strokeStyle = mix(PAPER, color, 0.55);
      ctx.lineWidth = lw * 0.6;
      for (let row = 0; top + row * r * 0.55 < h + r; row++) for (let x = -r * 2 + (row % 2) * r - drift; x < w + r * 2; x += r * 2) {
        for (let k = 1; k <= 3; k++) {
          ctx.beginPath();
          ctx.arc(x, top + row * r * 0.55 + r, r * (k / 3), Math.PI, TAU);
          ctx.stroke();
        }
      }
    };
    const roofs = (base, n, seed, fill) => {
      for (let k = 0; k < n; k++) {
        const x = (k / n) * w * 1.1 - w * 0.05, rw = (w / n) * 1.05, rh = m * (0.08 + rnd(k, seed) * 0.12);
        shape([[x, h], [x, base - rh], [x + rw, base - rh], [x + rw, h]], mix(fill, INK, 0.25));
        shape([[x - rw * 0.12, base - rh], [x + rw * 0.15, base - rh - m * 0.05], [x + rw * 0.85, base - rh - m * 0.05], [x + rw * 1.12, base - rh]], fill);
        if (rnd(k, seed + 3) < 0.6) {
          ctx.fillStyle = mix(MOON, VERMILION, 0.3, 0.75 + 0.25 * beat);
          ctx.fillRect(x + rw * 0.3, base - rh * 0.6, rw * 0.15, rh * 0.25);
        }
      }
    };
    const lantern = (x, y, s, on = 1) => {
      ctx.fillStyle = mix(MOON, VERMILION, 0.4, 0.25 * on);
      ctx.beginPath();
      ctx.arc(x, y, s * 2.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = VERMILION;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.8, s, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw * 0.7;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.fillRect(x - s * 0.5, y - s * 1.1, s, s * 0.22);
      ctx.fillRect(x - s * 0.5, y + s * 0.9, s, s * 0.22);
    };
    const bridge = (y, span) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.02;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - span, y + m * 0.08);
      ctx.quadraticCurveTo(w * 0.5, y - m * 0.12, w * 0.5 + span, y + m * 0.08);
      ctx.stroke();
      ctx.strokeStyle = VERMILION;
      ctx.lineWidth = m * 0.008;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - span, y + m * 0.02);
      ctx.quadraticCurveTo(w * 0.5, y - m * 0.18, w * 0.5 + span, y + m * 0.02);
      ctx.stroke();
      for (let k = 0; k <= 10; k++) {
        const q = k / 10, bx = w * 0.5 - span + q * span * 2, by = y + m * 0.08 - Math.sin(q * Math.PI) * m * 0.1;
        ctx.fillStyle = INK;
        ctx.fillRect(bx - lw, by - m * 0.07, lw * 2, m * 0.07);
      }
    };
    const archY = (x, y, span) => { const q = (x - (w * 0.5 - span)) / (span * 2); return y + m * 0.08 - Math.sin(Math.max(0, Math.min(1, q)) * Math.PI) * m * 0.1; };
    const seal = () => {
      ctx.fillStyle = VERMILION;
      ctx.fillRect(w * 0.9, h * 0.1, m * 0.04, m * 0.055);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = lw * 0.6;
      ctx.strokeRect(w * 0.9 + m * 0.006, h * 0.1 + m * 0.006, m * 0.028, m * 0.043);
    };

    if (shot === 0) {
      sky(INDIGO, PRUSSIAN);
      moon(w * 0.68, h * 0.3, m * 0.12);
      clouds(h * 0.36, 1);
      roofs(h * 0.82, 7, 2, mix(PRUSSIAN, INK, 0.3));
      seal();
    }

    if (shot === 1 || shot === 4) {
      sky(INDIGO, PRUSSIAN);
      moon(w * (shot === 4 ? 0.3 : 0.78), h * (shot === 4 ? 0.26 : 0.2), m * (shot === 4 ? 0.14 : 0.08));
      clouds(h * 0.3, 7);
      roofs(h * 0.58, 9, 5, mix(PRUSSIAN, INK, 0.45));
      water(h * 0.66, PRUSSIAN);
      const by = h * 0.62, span = w * 0.42;
      bridge(by, span);
      for (let k = 0; k < 6; k++) {
        const lx = w * 0.5 - span + (k + 0.5) * (span * 2 / 6);
        lantern(lx, archY(lx, by, span) - m * 0.1, m * 0.016, 0.7 + 0.3 * beat);
      }
      if (shot === 1) {
        // the SUV crossing: headlights pulled out into long woodblock streaks
        const x = lerp(w * 0.12, w * 0.88, u), y = archY(x, by, span) - m * 0.006;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(archY(x + 2, by, span) - archY(x - 2, by, span), 4));
        ctx.strokeStyle = MOON;
        ctx.lineWidth = m * 0.004;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(m * 0.05, -m * 0.014 - k * m * 0.004);
          ctx.lineTo(m * (0.2 + k * 0.06), -m * 0.018 - k * m * 0.01);
          ctx.stroke();
        }
        suv(ctx, 0, 0, m * 0.016, INK, { glass: mix(MOON, PRUSSIAN, 0.5), lights: 1, spin: t * 10 });
        ctx.restore();
      } else {
        // on the crest of the bridge, raising the camera to the moon
        const flash = Math.exp(-10 * ((bar / 4) % 1));
        shooter(ctx, w * 0.5, archY(w * 0.5, by, span) - m * 0.004, m * 0.03, INK, { dir: -1, flash });
        suv(ctx, w * 0.82, archY(w * 0.82, by, span), m * 0.01, INK, { glass: PRUSSIAN, dir: -1 });
        if (flash > 0.6) { ctx.fillStyle = mix(PAPER, PAPER, 0, (flash - 0.6) * 0.8); ctx.fillRect(0, 0, w, h); }
      }
      seal();
    }

    if (shot === 2) {
      // first person in the driver's seat: the street rushes at the windscreen
      sky(INDIGO, PRUSSIAN);
      moon(w * (0.62 + px * 0.01), h * 0.22, m * 0.06);
      const vx = w * 0.5, vy = h * 0.42;
      shape([[vx - m * 0.01, vy], [vx + m * 0.01, vy], [w * 0.9, h], [w * 0.1, h]], mix(INK, PRUSSIAN, 0.4));
      for (const side of [-1, 1]) {
        shape([[vx + side * m * 0.02, vy - m * 0.02], [vx + side * m * 0.02, vy + m * 0.01], [vx + side * w * 0.8, h * 0.9], [vx + side * w * 0.8, h * 0.05]], mix(PRUSSIAN, INK, 0.5));
        for (let k = 0; k < 9; k++) {
          const z = ((k / 9 + t * 0.9) % 1), q = z * z;
          lantern(vx + side * lerp(m * 0.03, w * 0.55, q), lerp(vy - m * 0.02, h * 0.08, q), m * lerp(0.003, 0.04, q), 0.9);
        }
      }
      ctx.strokeStyle = MOON;
      ctx.lineWidth = lw;
      for (let k = 0; k < 14; k++) {
        const z = (rnd(k, 3) + t * 1.4) % 1, side = k % 2 ? 1 : -1, a = vx + side * lerp(m * 0.02, w * 0.6, z * z);
        ctx.beginPath();
        ctx.moveTo(a, lerp(vy, h * 0.2, z * z * rnd(k, 4)));
        ctx.lineTo(a + side * m * 0.08 * z, lerp(vy, h * 0.2, z * z * rnd(k, 4)) - m * 0.01 * z);
        ctx.stroke();
      }
      // the cab: roof, pillars, dash, wheel, two hands
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, w, h * 0.07);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.1, 0); ctx.lineTo(0, h * 0.85); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.9, 0); ctx.lineTo(w, h * 0.85); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.5, h * 0.74, w, h * 0.8); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      const turn = Math.sin(t * 0.8) * 0.15;
      ctx.save();
      ctx.translate(w * 0.38, h * 0.93);
      ctx.rotate(turn);
      ctx.strokeStyle = '#2a2420';
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = mix(PAPER, VERMILION, 0.2);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(sx * m * 0.21, -m * 0.16, m * 0.025, m * 0.035, sx * 0.6, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      ctx.restore();
    }

    if (shot === 3) {
      // the festival street: lantern rows, swaying silhouettes, the ronin dancing in the middle
      sky(INDIGO, mix(PRUSSIAN, VERMILION, 0.15));
      roofs(h * 0.5, 6, 11, mix(PRUSSIAN, INK, 0.2));
      for (let row = 0; row < 2; row++) for (let k = 0; k < 12; k++) {
        const lx = (k + 0.5 + row * 0.5) * (w / 12), ly = h * (0.2 + row * 0.08) + Math.sin(k * 0.9) * m * 0.01;
        lantern(lx, ly, m * 0.018, rnd(k + row * 20, Math.floor(bar)) < 0.8 ? 1 : 0.3);
      }
      // the street, lit warm by the lanterns, so the dancers stand out
      const lit = ctx.createLinearGradient(0, h * 0.5, 0, h);
      lit.addColorStop(0, mix(PAPER, VERMILION, 0.35));
      lit.addColorStop(1, mix(PAPER, MOON, 0.25));
      ctx.fillStyle = lit;
      ctx.fillRect(0, h * 0.52, w, h * 0.48);
      ctx.strokeStyle = INK;
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(0, h * 0.52); ctx.lineTo(w, h * 0.52); ctx.stroke();
      for (let k = 0; k < 9; k++) {
        if (k === 4) continue;
        const cx = (k + 0.5) * (w / 9), sway = Math.sin(bar * Math.PI + k) * m * 0.006;
        ctx.save();
        ctx.translate(cx + sway, h * 0.8);
        ctx.rotate(Math.sin(bar * Math.PI + k) * 0.08);
        walker(ctx, 0, 0, m * 0.04, mix(INK, PRUSSIAN, 0.3));
        ctx.restore();
      }
      dancer(ctx, w * 0.5, h * 0.82, m * 0.055, INK, bar / 2);
      ctx.fillStyle = mix(MOON, VERMILION, 0.2, 0.18 * beat);
      ctx.fillRect(0, 0, w, h);
    }

    if (shot === 5) {
      // dawn: pink bokashi, the moon going down, sitting beside the SUV on the bank
      sky(mix(VERMILION, PAPER, 0.4), PAPER);
      moon(w * 0.25, h * lerp(0.36, 0.44, u), m * 0.07);
      roofs(h * 0.56, 8, 21, mix(PRUSSIAN, PAPER, 0.35));
      water(h * 0.66, mix(PRUSSIAN, PAPER, 0.3));
      shape([[0, h * 0.86], [w, h * 0.8], [w, h], [0, h]], mix(INK, PRUSSIAN, 0.3));
      suv(ctx, w * 0.62, h * 0.82, m * 0.03, INK, { glass: mix(VERMILION, PAPER, 0.5), open: 1, dir: -1 });
      ctx.save();
      ctx.translate(w * 0.8, h * 0.815);
      ctx.scale(1, 0.72);
      walker(ctx, 0, 0, m * 0.03, INK);
      ctx.restore();
      seal();
    }
  },
};
