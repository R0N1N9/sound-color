// JA ARA E — an elder's warning: the world is full of tricksters, so stay
// sharp. Pride and vigilance, and drums that keep pushing.
// STYLE: molten gold line on black lacquer, drawn on twelves.
// STORY: a young ronin is taught to read the ones who circle; once they can
// see through the smiles and the lions, they dance in a ring of gold.
//   0 a gold ring is drawn (title)          1 the elder points; an eye opens
//   2 smiling masks circle; behind, teeth   3 two lions circle as one ring
//   4 first person: the ronin's own hands raise a camera; through the viewfinder
//     each smile that crosses the frame shows its teeth and cracks
//   5 dancing in the ring of gold
import { rnd, clamp, walker, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#f3d48a', accent: '#e9b44c', scrim: '#050403' },
  style: { fps: 12, overlay: 'grain', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'An old voice says: keep your eyes open.' },
    { at: 0.32, until: 0.47, text: 'Not every smile means you well.' },
    { at: 0.48, until: 0.63, text: 'Learn the ones who circle, and why.' },
    { at: 0.64, until: 0.81, text: 'Stay sharp, and nothing gets past you.' },
    { at: 0.84, until: 0.97, text: 'Eyes open. Now you can dance.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);

    // black lacquer: a deep sheen and a few hairline cracks
    ctx.fillStyle = '#060504';
    ctx.fillRect(0, 0, w, h);
    const sheen = ctx.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, m * 0.9);
    sheen.addColorStop(0, 'rgb(120 72 22 / 0.16)');
    sheen.addColorStop(1, 'rgb(0 0 0 / 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgb(160 110 40 / 0.07)';
    ctx.lineWidth = 1;
    for (let n = 0; n < 7; n++) {
      ctx.beginPath();
      let x = rnd(n, 1) * w, y = rnd(n, 2) * h;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (rnd(n, s + 3) - 0.3) * m * 0.12;
        y += (rnd(n, s + 9) - 0.5) * m * 0.08;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // molten gold: a gradient that drifts, a warm glow, widths that breathe
    const gold = ctx.createLinearGradient(0, h * (0.2 + 0.1 * Math.sin(t * 0.4)), w, h);
    gold.addColorStop(0, '#f8dc8a');
    gold.addColorStop(0.35, '#c88a2a');
    gold.addColorStop(0.6, '#f2c66a');
    gold.addColorStop(1, '#8a5412');
    const pen = (width, seed = 0) => {
      ctx.strokeStyle = gold;
      ctx.fillStyle = gold;
      ctx.lineWidth = Math.max(1, width * (1 + 0.22 * Math.sin(t * 3 + seed)));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgb(240 170 60 / 0.55)';
      ctx.shadowBlur = m * 0.012;
    };
    const noGlow = () => { ctx.shadowBlur = 0; };

    // a band of zigzag and dots around a ring
    const band = (cx, cy, r, rot, reveal = 1) => {
      pen(m * 0.004, 1);
      const N = 36;
      ctx.beginPath();
      for (let n = 0; n <= N * reveal; n++) {
        const a = rot + (n / N) * TAU, rr = r * (n % 2 ? 0.93 : 1.0);
        ctx[n ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.stroke();
      for (let n = 0; n < N * reveal; n += 2) {
        const a = rot + ((n + 0.5) / N) * TAU;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, m * 0.004, 0, TAU);
        ctx.fill();
      }
    };

    // a lion's head in line: a mane of flames, a calm face. faces +x before rotation
    const lion = (cx, cy, r, ang, seed, inward = 0) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      pen(m * 0.005, seed);
      ctx.beginPath();
      const S = 20;
      for (let n = 0; n <= S; n++) {
        const a = (n / S) * TAU, rr = r * (n % 2 ? 0.62 : 1.0 + 0.12 * Math.sin(t * 4 + n + seed));
        ctx[n ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.5, 0, TAU);
      ctx.stroke();
      // eyes: open, or narrowed when the lion is watching you
      const lid = inward ? 0.25 : 1;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(r * 0.16, s * r * 0.2, r * 0.1, r * 0.06 * lid, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.beginPath(); // nose and mouth
      ctx.moveTo(r * 0.3, -r * 0.08);
      ctx.lineTo(r * 0.42, 0);
      ctx.lineTo(r * 0.3, r * 0.08);
      ctx.moveTo(r * 0.42, 0);
      ctx.lineTo(r * 0.36, r * 0.16);
      ctx.stroke();
      ctx.restore();
    };

    // two lions as one ring: heads chase tails
    const lionRing = (cx, cy, R, rot, inward = 0) => {
      for (const k of [0, 1]) {
        const a = rot + k * Math.PI;
        for (let s = 0; s < 4; s++) { // the body, tapering to the tail
          pen(m * (0.03 - s * 0.006), k * 7 + s);
          ctx.beginPath();
          ctx.arc(cx, cy, R, a - 2.4 + s * 0.25, a - 0.3 - s * 0.35);
          ctx.stroke();
        }
        pen(m * 0.005, k);
        for (let s = 0; s < 4; s++) { // legs, striding
          const la = a - 0.6 - s * 0.45, step = Math.sin(t * 6 + s * 1.7 + k) * 0.08;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(la) * R * 1.04, cy + Math.sin(la) * R * 1.04);
          ctx.lineTo(cx + Math.cos(la + step) * R * 1.2, cy + Math.sin(la + step) * R * 1.2);
          ctx.stroke();
        }
        const ta = a - 2.75; // the tail curl
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ta) * R, cy + Math.sin(ta) * R, m * 0.025, 0, Math.PI * 1.5);
        ctx.stroke();
        const hx = cx + Math.cos(a) * R, hy = cy + Math.sin(a) * R;
        lion(hx, hy, m * 0.07, inward ? a + Math.PI : a + Math.PI / 2, k * 5, inward);
      }
    };

    // a smiling mask; seen from behind the ring, its grin has teeth
    const mask = (x, y, s, fangs, seed) => {
      pen(m * 0.004, seed);
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.7, s, 0, 0, TAU);
      ctx.stroke();
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + d * s * 0.3, y - s * 0.2, s * 0.16, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.beginPath();
      if (!fangs) ctx.arc(x, y + s * 0.1, s * 0.4, 0.2, Math.PI - 0.2);
      else {
        ctx.moveTo(x - s * 0.4, y + s * 0.3);
        for (let n = 1; n <= 8; n++) ctx.lineTo(x - s * 0.4 + (n * s * 0.8) / 8, y + s * (n % 2 ? 0.52 : 0.3));
      }
      ctx.stroke();
    };

    // the eye: an almond that opens
    const eye = (x, y, s, open) => {
      pen(m * 0.005, 3);
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x, y - s * 0.8 * open, x + s, y);
      ctx.quadraticCurveTo(x, y + s * 0.8 * open, x - s, y);
      ctx.stroke();
      if (open > 0.2) {
        ctx.beginPath();
        ctx.arc(x, y, s * 0.3 * open, 0, TAU);
        ctx.fill();
      }
      for (let n = 0; n < 9; n++) { // rays
        const a = -Math.PI * 0.1 - (n / 8) * Math.PI * 0.8;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2);
        ctx.lineTo(x + Math.cos(a) * s * (1.4 + 0.2 * open), y + Math.sin(a) * s * (1.4 + 0.2 * open));
        ctx.stroke();
      }
    };

    const ground = (y) => {
      pen(m * 0.004, 2);
      ctx.beginPath();
      ctx.moveTo(w * 0.05, y);
      ctx.lineTo(w * 0.95, y);
      ctx.stroke();
    };

    if (shot === 0) {
      const cx = w * 0.62, cy = h * 0.5, R = m * 0.3, rev = smooth(0, 0.85, u);
      pen(m * 0.008, 0);
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * rev);
      ctx.stroke();
      band(cx, cy, R * 0.85, -Math.PI / 2, smooth(0.3, 1, u));
      if (u > 0.6) lion(cx, cy, m * 0.1 * smooth(0.6, 1, u), -Math.PI / 2, 0);
    }

    if (shot === 1) {
      // the elder and the young one; the elder's arm points out at the world
      const gy = h * 0.82;
      ground(gy);
      ctx.save();
      walker(ctx, w * 0.36, gy, m * 0.11, gold);
      ctx.restore();
      pen(m * 0.006, 4);
      ctx.beginPath(); // staff
      ctx.moveTo(w * 0.36 - m * 0.12, gy);
      ctx.lineTo(w * 0.36 - m * 0.14, gy - m * 0.4);
      ctx.moveTo(w * 0.36 + m * 0.03, gy - m * 0.22); // pointing arm
      ctx.lineTo(w * 0.36 + m * 0.22, gy - m * 0.32 - 0.02 * m * Math.sin(bar * Math.PI));
      ctx.stroke();
      noGlow();
      walker(ctx, w * 0.6, gy, m * 0.065, gold);
      eye(w * 0.7, h * 0.3, m * 0.09, smooth(0.15, 0.7, u) * (Math.floor(t * 12) % 37 === 0 ? 0.1 : 1));
    }

    if (shot === 2) {
      const cx = w * 0.5, cy = h * 0.55;
      ground(h * 0.82);
      // the ronin at the centre, turning to keep every face in view
      const read = 0;
      const items = [];
      for (let n = 0; n < 6; n++) {
        const a = t * 0.6 + (n * TAU) / 6;
        items.push({ n, a, z: Math.sin(a) });
      }
      items.sort((A, B) => A.z - B.z);
      const drawMask = ({ n, a, z }) => {
        const x = cx + Math.cos(a) * m * 0.45, y = cy - m * 0.1 + z * m * 0.12;
        const s = m * (0.06 + 0.02 * (z + 1));
        if (read > 0) {
          // seen through: each mask splits and falls away
          const fall = read * m * 0.3 * (0.6 + rnd(n, 1)), tilt = read * (0.6 + rnd(n, 2));
          for (const d of [-1, 1]) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(d < 0 ? x - s : x, y - s * 1.1, s, s * 2.2);
            ctx.clip();
            ctx.translate(x + d * read * s * 0.6, y + fall);
            ctx.rotate(d * tilt);
            ctx.translate(-x, -y);
            mask(x, y, s, true, n);
            ctx.restore();
          }
        } else mask(x, y, s, z < -0.2, n);
      };
      items.filter((it) => it.z < 0).forEach(drawMask);
      noGlow();
      walker(ctx, cx, h * 0.82, m * lerp(0.07, 0.09, read), gold);
      items.filter((it) => it.z >= 0).forEach(drawMask);
    }

    if (shot === 4 && u < 0.42) {
      // first person: the ronin's own hands lift a camera to the eye, seen from behind it
      ground(h * 0.6);
      for (let n = 0; n < 4; n++) {
        const a = t * 0.6 + (n * TAU) / 4, x = w * 0.5 + Math.cos(a) * w * 0.4;
        if (Math.sin(a) < 0) mask(x, h * 0.4, m * 0.05, false, n);
      }
      const rise = smooth(0, 0.25, u), cx = w * 0.5, cy = lerp(h * 1.15, h * 0.62, rise);
      const bw = m * 0.46, bh = m * 0.26;
      ctx.fillStyle = '#060504';
      ctx.fillRect(cx - bw / 2 - m * 0.1, cy - bh / 2, bw + m * 0.2, h);
      pen(m * 0.006, 6);
      // the camera's back: body, viewfinder window, screen, shutter and dial on top
      ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, m * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - bw * 0.36, cy - bh * 0.38, bw * 0.16, bh * 0.22, m * 0.006); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - bw * 0.1, cy - bh * 0.25, bw * 0.38, bh * 0.55, m * 0.006); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx + bw * 0.28, cy - bh / 2 - m * 0.025, bw * 0.1, m * 0.025, 3); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx - bw * 0.1, cy - bh / 2 - m * 0.012, bw * 0.08, m * 0.012, 0, 0, TAU); ctx.stroke();
      // two hands: wrists from the bottom of frame, palms on the sides, thumbs on the back,
      // four fingers wrapped round the edge; the right forefinger rests on the shutter
      for (const d of [-1, 1]) {
        const ex = cx + d * bw / 2;
        ctx.beginPath(); // forearm and palm outline
        ctx.moveTo(ex + d * m * 0.1, h + 10);
        ctx.quadraticCurveTo(ex + d * m * 0.09, cy + bh * 0.6, ex + d * m * 0.035, cy + bh * 0.3);
        ctx.lineTo(ex + d * m * 0.03, cy - bh * 0.3);
        ctx.moveTo(ex - d * m * 0.06, h + 10);
        ctx.quadraticCurveTo(ex - d * m * 0.03, cy + bh * 0.75, ex - d * m * 0.07, cy + bh * 0.3);
        ctx.stroke();
        ctx.beginPath(); // thumb across the back
        ctx.moveTo(ex - d * m * 0.07, cy + bh * 0.3);
        ctx.quadraticCurveTo(ex - d * m * 0.1, cy + bh * 0.05, ex - d * m * 0.06, cy - bh * 0.1);
        ctx.quadraticCurveTo(ex - d * m * 0.03, cy - bh * 0.15, ex - d * m * 0.02, cy - bh * 0.02);
        ctx.stroke();
        for (let f2 = 0; f2 < 4; f2++) { // fingertips curling over the side
          if (d > 0 && f2 === 0) continue;
          const fy = cy - bh * 0.28 + f2 * bh * 0.17;
          ctx.beginPath(); ctx.ellipse(ex + d * m * 0.012, fy, m * 0.02, m * 0.016, 0, 0, TAU); ctx.stroke();
        }
      }
      ctx.beginPath(); // right forefinger up on the shutter
      ctx.moveTo(cx + bw / 2 + m * 0.03, cy - bh * 0.3);
      ctx.quadraticCurveTo(cx + bw * 0.42, cy - bh / 2 - m * 0.05, cx + bw * 0.33, cy - bh / 2 - m * 0.03);
      ctx.stroke();
      noGlow();
    }

    if (shot === 4 && u >= 0.42) {
      // through the viewfinder: smiles drift across; once one is framed and the shutter
      // flashes, its teeth show and it splits
      ground(h * 0.78);
      let flash = 0;
      for (let n = 0; n < 4; n++) {
        const x = (((n * 0.3 + t * 0.09) % 1.2) - 0.1) * w, y = h * 0.46 + Math.sin(n * 2 + t) * m * 0.03, sz = m * 0.15;
        const seen = x > w * 0.5;
        flash = Math.max(flash, clamp(1 - Math.abs(x - w * 0.5) / (m * 0.04)));
        if (!seen) { mask(x, y, sz, false, n); continue; }
        const read = clamp((x - w * 0.5) / (m * 0.2));
        for (const d of [-1, 1]) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(d < 0 ? x - sz : x, y - sz * 1.1, sz, sz * 2.2);
          ctx.clip();
          ctx.translate(x + d * read * sz * 0.4, y + read * sz * 0.5);
          ctx.rotate(d * read * 0.5);
          ctx.translate(-x, -y);
          mask(x, y, sz, true, n);
          ctx.restore();
        }
      }
      // brackets, centre mark and a dark edge: the viewfinder
      pen(m * 0.005, 7);
      const ix = w * 0.12, iy = h * 0.14, L = m * 0.08;
      for (const [x0, y0, sx, sy] of [[ix, iy, 1, 1], [w - ix, iy, -1, 1], [ix, h - iy, 1, -1], [w - ix, h - iy, -1, -1]]) {
        ctx.beginPath(); ctx.moveTo(x0, y0 + sy * L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + sx * L, y0); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, m * 0.03, 0, TAU); ctx.moveTo(w * 0.5 - m * 0.05, h * 0.48); ctx.lineTo(w * 0.5 - m * 0.015, h * 0.48); ctx.moveTo(w * 0.5 + m * 0.015, h * 0.48); ctx.lineTo(w * 0.5 + m * 0.05, h * 0.48); ctx.stroke();
      noGlow();
      const v = ctx.createRadialGradient(w / 2, h / 2, m * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.6);
      v.addColorStop(0, 'rgb(0 0 0 / 0)');
      v.addColorStop(1, 'rgb(0 0 0 / 0.85)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
      if (flash > 0.3) { ctx.fillStyle = `rgb(255 236 190 / ${0.35 * flash})`; ctx.fillRect(0, 0, w, h); }
    }

    if (shot === 3) {
      const cx = w * 0.5, cy = h * 0.52, R = m * 0.28 * (1 + 0.04 * beat);
      // the drums: rings that push out on each beat
      for (let n = 0; n < 3; n++) {
        const age = ((bar % 1) + n) / 3;
        ctx.strokeStyle = `rgb(233 180 76 / ${0.25 * (1 - age)})`;
        ctx.lineWidth = m * 0.003;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (1.2 + age * 0.9), 0, TAU);
        ctx.stroke();
      }
      lionRing(cx, cy, R, t * 0.7 + beat * 0.08);
      noGlow();
      walker(ctx, cx, cy + m * 0.1, m * 0.05, gold);
    }

    if (shot === 5) {
      const cx = w * 0.5, cy = h * 0.5, R = m * 0.31;
      pen(m * 0.01, 5);
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      band(cx, cy, R * 0.9, t * 0.2);
      band(cx, cy, R * 1.12, -t * 0.15);
      // two lions keep watch at the rim, walking slowly
      lion(cx + Math.cos(t * 0.2) * R * 1.0, cy + Math.sin(t * 0.2) * R * 1.0, m * 0.06, t * 0.2 + Math.PI / 2, 1);
      lion(cx - Math.cos(t * 0.2) * R * 1.0, cy - Math.sin(t * 0.2) * R * 1.0, m * 0.06, t * 0.2 - Math.PI / 2, 2);
      // sparks rise on the beat
      ctx.fillStyle = gold;
      for (let n = 0; n < 30; n++) {
        const life = ((bar / 2 + rnd(n, 1)) % 1);
        const x = cx + (rnd(n, 2) - 0.5) * R * 1.4, y = cy + R * 0.6 - life * R * 1.4;
        ctx.globalAlpha = clamp(1 - life) * 0.8;
        ctx.beginPath();
        ctx.arc(x, y, m * 0.004, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      noGlow();
      ground(cy + R * 0.55);
      dancer(ctx, cx, cy + R * 0.55, m * 0.075, gold, bar / 2);
    }
    noGlow();
  },
};
