// In My Life — Jake Shimabukuro. Tender nostalgia, played on four strings:
// the places and people you remember, the ones gone and the ones still here,
// and a quiet thank-you to all of them.
// STYLE: an aloha print. Flat hibiscus, palms and waves in indigo, coral and
// leaf green on cream, laid out like shirt fabric; the pattern drifts and
// the scenes are printed into it.
// STORY: strumming on the SUV's tailgate at the beach; flipping through old
// photographs in their own hands; walking the shore past friends who fade
// into the print; photographing the sunset beside someone still here; the
// whole life folding back into one repeating pattern.
//   0 the print drifting (title)          1 tailgate, beach, a small ukulele
//   2 a stack of photographs in their hands (first person)   3 the shore, old friends fading into the pattern
//   4 photographing the sunset with someone   5 the life as one repeating tile
import { rnd, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const CREAM = '#f4ecd8', INDIGO = '#1f2d5c', CORAL = '#e8734a', LEAF = '#3f8a5a', SAND = '#e9cf9a';

export default {
  kind: '2d',
  look: { fg: '#fff8ea', accent: '#e8734a', scrim: '#1f2d5c' },
  style: { fps: 12, overlay: 'felt', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Some places stay with you longer than you stayed in them.' },
    { at: 0.32, until: 0.47, text: 'Every picture is a door you can still open.' },
    { at: 0.48, until: 0.63, text: 'Some of them have gone on ahead. You loved them all the same.' },
    { at: 0.64, until: 0.81, text: 'And some are still right here, watching the same sun.' },
    { at: 0.84, until: 0.97, text: 'All of it, one pattern. You would wear it again.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    const hibiscus = (x, y, r, rot, col, centre = CREAM) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        ctx.rotate(TAU / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = centre;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = centre;
      ctx.lineWidth = r * 0.06;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r * 0.5, -r * 0.5);
      ctx.stroke();
      ctx.restore();
    };
    const palm = (x, y, s, col, lean = 0.15) => {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = 'round';
      const tx = x + s * lean * 3, ty = y - s * 2.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s * lean, y - s * 1.4, tx, ty);
      ctx.stroke();
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI + (k / 6) * Math.PI + Math.sin(t * 1.2 + k) * 0.05;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.7, ty + Math.sin(a) * s * 0.7 - s * 0.2, tx + Math.cos(a) * s * 1.2, ty + Math.sin(a) * s * 0.6 + s * 0.3);
        ctx.lineTo(tx + Math.cos(a) * s * 1.0, ty + Math.sin(a) * s * 0.6 + s * 0.2);
        ctx.fill();
      }
    };
    const waves = (y, col, amp, n = 9) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let k = 0; k <= n * 8; k++) {
        const x = (k / (n * 8)) * w;
        ctx.lineTo(x, y + Math.sin(x / w * n * TAU + t * 1.3) * amp - Math.max(0, Math.sin(x / w * n * TAU + t * 1.3 - 0.8)) * amp * 0.8);
      }
      ctx.lineTo(w, h);
      ctx.fill();
    };
    // the fabric: a repeating tile of flowers and leaves, drifting slowly
    const fabric = (bg, scale = 1, alpha = 1) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      const tile = m * 0.3 * scale, ox = (t * m * 0.02) % tile, oy = (t * m * 0.012) % tile;
      for (let y = -1; y < h / tile + 1; y++) for (let x = -1; x < w / tile + 1; x++) {
        const cx = x * tile + ox + (y % 2) * tile * 0.5, cy = y * tile + oy;
        palm(cx + tile * 0.25, cy + tile * 0.9, tile * 0.22, LEAF, 0.1);
        hibiscus(cx + tile * 0.6, cy + tile * 0.35, tile * 0.18, (x + y) * 0.7 + t * 0.1, CORAL);
        hibiscus(cx + tile * 0.15, cy + tile * 0.2, tile * 0.1, (x - y) * 0.9, CREAM, CORAL);
      }
      ctx.globalAlpha = 1;
    };

    if (shot === 0) fabric(INDIGO);

    if (shot === 1) {
      // dusk at the beach: tailgate up, a small ukulele, strumming on the beat
      ctx.fillStyle = mix(CORAL, CREAM, 0.4);
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.5, m * 0.13, Math.PI, TAU);
      ctx.fill();
      waves(h * 0.52, INDIGO, m * 0.012);
      ctx.fillStyle = SAND;
      ctx.fillRect(0, h * 0.7, w, h * 0.3);
      palm(w * 0.1, h * 0.72, m * 0.12, LEAF);
      palm(w * 0.9, h * 0.74, m * 0.09, LEAF, -0.15);
      suv(ctx, w * 0.42, h * 0.84, m * 0.065, INDIGO, { dir: -1, glass: mix(CORAL, CREAM, 0.6), open: 1 });
      // the ronin on the tailgate, ukulele across the lap
      const sx = w * 0.42 + m * 0.065 * 4.6, sy = h * 0.84 - m * 0.065 * 1.3;
      walker(ctx, sx, sy, m * 0.05, INDIGO);
      ctx.save();
      ctx.translate(sx + m * 0.02, sy - m * 0.07);
      ctx.rotate(-0.5);
      ctx.fillStyle = CORAL;
      ctx.beginPath();
      ctx.ellipse(0, 0, m * 0.03, m * 0.022, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(m * 0.02, -m * 0.004, m * 0.06, m * 0.008);
      ctx.restore();
      // notes in the air
      for (let k = 0; k < 6; k++) {
        const life = ((bar / 2 + k / 6) % 1);
        hibiscus(sx + m * (0.05 + life * 0.15), sy - m * (0.1 + life * 0.25), m * 0.012 * (1 - life), k, CREAM, CORAL);
      }
    }

    if (shot === 2) {
      // first person: their own hands holding a stack of old photographs, flipping one a bar
      fabric(mix(INDIGO, '#000000', 0.2), 1.4, 0.35);
      const flip = Math.floor(bar / 2), turn = smooth(0.7, 1, (bar / 2) % 1);
      const scenes = [
        (x, y, pw, ph) => { ctx.fillStyle = SAND; ctx.fillRect(x, y + ph * 0.6, pw, ph * 0.4); ctx.fillStyle = mix(CORAL, CREAM, 0.5); ctx.fillRect(x, y, pw, ph * 0.6); palm(x + pw * 0.3, y + ph * 0.75, pw * 0.1, LEAF); },
        (x, y, pw, ph) => { ctx.fillStyle = '#8fb4c9'; ctx.fillRect(x, y, pw, ph); walker(ctx, x + pw * 0.35, y + ph * 0.9, pw * 0.08, INDIGO); walker(ctx, x + pw * 0.55, y + ph * 0.9, pw * 0.075, CORAL); },
        (x, y, pw, ph) => { ctx.fillStyle = CREAM; ctx.fillRect(x, y, pw, ph); suv(ctx, x + pw * 0.5, y + ph * 0.85, pw * 0.05, INDIGO, { glass: CORAL }); },
        (x, y, pw, ph) => { ctx.fillStyle = LEAF; ctx.fillRect(x, y, pw, ph); hibiscus(x + pw * 0.5, y + ph * 0.5, pw * 0.25, 0.3, CORAL); },
      ];
      const pw = m * 0.62, ph = pw * 0.72, y = h * 0.28;
      for (let k = 2; k >= 0; k--) {
        ctx.save();
        ctx.translate(w * 0.5, y + ph / 2);
        ctx.rotate((rnd(flip + k, 3) - 0.5) * 0.12 + (k === 0 ? -turn * 0.6 : 0));
        ctx.translate(k === 0 ? -turn * w * 0.4 : 0, k * m * 0.01);
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(-pw / 2 - m * 0.02, -ph / 2 - m * 0.02, pw + m * 0.04, ph + m * 0.07);
        scenes[(flip + k) % scenes.length](-pw / 2, -ph / 2, pw, ph);
        ctx.restore();
      }
      // thumbs at the bottom corners, sleeves running off the frame
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#c9956c';
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * pw * 0.48, y + ph * 1.02, m * 0.035, m * 0.06, d * 0.4, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INDIGO;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + d * pw * 0.45, y + ph * 1.08);
        ctx.lineTo(w * 0.5 + d * w * 0.45, h);
        ctx.lineTo(w * 0.5 + d * pw * 0.25, h);
        ctx.fill();
      }
    }

    if (shot === 3) {
      // the shore at noon: the ronin walks past old friends standing in the surf, each fading into flowers
      ctx.fillStyle = '#9fc6d6';
      ctx.fillRect(0, 0, w, h);
      waves(h * 0.55, INDIGO, m * 0.015, 7);
      ctx.fillStyle = SAND;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      const walk = lerp(0.1, 0.9, u);
      for (let k = 0; k < 4; k++) {
        const fx = w * (0.2 + k * 0.2), gone = smooth(0, 0.12, walk - (fx / w) + 0.05);
        ctx.globalAlpha = 1 - gone;
        walker(ctx, fx, h * 0.73, m * 0.045, k % 2 ? CORAL : LEAF);
        ctx.globalAlpha = 1;
        for (let j = 0; j < 4; j++) {
          if (gone <= 0) break;
          hibiscus(fx + (rnd(k * 9 + j, 1) - 0.5) * m * 0.06, h * 0.7 - gone * m * (0.05 + j * 0.05), m * 0.025 * gone, j + t * 0.5, k % 2 ? CORAL : CREAM, INDIGO);
        }
      }
      walker(ctx, w * walk, h * 0.86, m * 0.06, INDIGO);
      for (let k = 0; k < 10; k++) {
        ctx.fillStyle = mix(INDIGO, SAND, 0.6);
        ctx.beginPath();
        ctx.ellipse(w * (walk - 0.03 - k * 0.025), h * (0.87 + (k % 2) * 0.01), m * 0.006, m * 0.003, 0, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 4) {
      // the sunset, and someone still here beside them; the ronin takes the picture
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.6);
      g.addColorStop(0, INDIGO);
      g.addColorStop(1, CORAL);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd59a';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.6, m * lerp(0.14, 0.11, u), Math.PI, TAU);
      ctx.fill();
      waves(h * 0.6, mix(INDIGO, '#000000', 0.2), m * 0.01, 11);
      ctx.fillStyle = mix(SAND, INDIGO, 0.5);
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      palm(w * 0.88, h * 0.8, m * 0.14, '#13203f', -0.2);
      const flash = Math.exp(-((bar / 4) % 1) * 9);
      walker(ctx, w * 0.42, h * 0.84, m * 0.06, '#13203f');
      shooter(ctx, w * 0.56, h * 0.84, m * 0.06, '#13203f', { dir: -1, flash: flash * 0.5 });
      suv(ctx, w * 0.18, h * 0.83, m * 0.04, '#13203f', { glass: mix(CORAL, INDIGO, 0.5) });
    }

    if (shot === 5) {
      // the whole life becomes the shirt: tiles of every scene, repeating out to the edge
      const z = lerp(1.6, 0.8, smooth(0, 1, u));
      fabric(CREAM, z * 0.8, 1);
      const tile = m * 0.3 * z;
      for (let y = 0; y < h / tile + 1; y++) for (let x = 0; x < w / tile + 1; x++) {
        if ((x + y) % 3) continue;
        const cx = x * tile + tile * 0.5, cy = y * tile + tile * 0.75;
        ctx.fillStyle = INDIGO;
        ctx.beginPath();
        ctx.arc(cx, cy - tile * 0.12, tile * 0.22, 0, TAU);
        ctx.fill();
        if ((x + y) % 2) suv(ctx, cx, cy - tile * 0.02, tile * 0.025, CREAM, { open: 1 });
        else walker(ctx, cx, cy - tile * 0.02, tile * 0.05, CREAM);
      }
    }
  },
};
