// Ma Belle — tender romance; looking at someone and wanting to keep the moment.
// STYLE: loose watercolour on cold-press paper: washes that bleed, dry with
// darker edges, and boil a little from frame to frame. Pink fog.
// STORY: two people meet on a hill; the ronin takes their picture, and the
// picture becomes the sky; they sit by the SUV as the day goes rose.
//   0 the hill in pink fog (title)        1 the ronin climbs; someone waits at the top
//   2 face to face, the fog turning slow  3 the photograph
//   4 the photo becomes the sky           5 dusk: side by side against the SUV
import { rnd, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const ROSE = '#e8a5a0', BLUSH = '#f4dcd6', PAPER = '#f7efe9', RUST = '#935b45', PLUM = '#5b3a4a', INK = '#3a261b';

export default {
  kind: '2d',
  look: { fg: '#3a261b', accent: '#c2614e', scrim: '#f7efe9' },
  style: { fps: 10, overlay: 'watercolor', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'You saw them from the bottom of the hill and kept walking.' },
    { at: 0.32, until: 0.47, text: 'Close up, they are easy to be quiet with.' },
    { at: 0.48, until: 0.63, text: 'You want to keep this. So you try.' },
    { at: 0.64, until: 0.81, text: 'Some pictures are bigger than the frame.' },
    { at: 0.84, until: 0.97, text: 'Evening. Nowhere else you would rather be.' },
  ],
  draw(ctx, w, h, { t, p, bar }) {
    const m = Math.min(w, h), k = Math.floor(t * 10);
    const { i: shot, u } = cut(p, MARKS);

    // a wash: soft pigment pooled in layers, its edge drying darker; it boils a little each frame
    const wash = (x, y, r, color, seed, alpha = 0.18, layers = 5) => {
      for (let n = 0; n < layers; n++) {
        const jx = (rnd(seed + n, 1) - 0.5) * r * 0.5 + (rnd(seed + n, k) - 0.5) * r * 0.03;
        const jy = (rnd(seed + n, 2) - 0.5) * r * 0.35 + (rnd(seed + n, k + 9) - 0.5) * r * 0.03;
        const rr = r * (0.6 + 0.5 * rnd(seed + n, 3));
        const g = ctx.createRadialGradient(x + jx, y + jy, rr * 0.1, x + jx, y + jy, rr);
        g.addColorStop(0, mix(color, color, 0, alpha));
        g.addColorStop(0.8, mix(color, color, 0, alpha * 0.8));
        g.addColorStop(1, mix(color, color, 0, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x + jx, y + jy, rr, rr * (0.6 + 0.3 * rnd(seed + n, 4)), rnd(seed + n, 5) * TAU, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = mix(color, INK, 0.25, alpha * 0.6);
        ctx.lineWidth = Math.max(1, rr * 0.012);
        ctx.stroke();
      }
    };
    const sky = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    // a hill: one wet stroke of colour, wobbly at the top edge
    const hill = (topY, color, seed, cx = 0.5, width = 1.3) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-10, h + 10);
      for (let x = -10; x <= w + 10; x += w / 40) {
        const d = (x / w - cx) / width;
        const y = topY + (h - topY) * d * d * 2.2 + Math.sin(x * 0.02 + seed) * m * 0.006 + (rnd(Math.floor(x), seed + k % 3) - 0.5) * 2;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w + 10, h + 10);
      ctx.fill();
      ctx.strokeStyle = mix(color, INK, 0.35, 0.5);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };
    // the one they came to see: hair down, long coat, no sword
    const belle = (x, y, s, color, sway = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sway);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-0.75 * s, 0);
      ctx.quadraticCurveTo(-0.45 * s, -1.4 * s, -0.28 * s, -2.4 * s);
      ctx.lineTo(0.28 * s, -2.4 * s);
      ctx.quadraticCurveTo(0.5 * s, -1.4 * s, 0.85 * s, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -2.75 * s, 0.38 * s, 0, TAU);
      ctx.fill();
      ctx.beginPath(); // hair, lifted by the wind
      ctx.moveTo(-0.3 * s, -2.9 * s);
      ctx.quadraticCurveTo(-1.1 * s, -2.6 * s - sway * s * 4, -0.9 * s, -1.9 * s);
      ctx.lineTo(-0.2 * s, -2.5 * s);
      ctx.fill();
      ctx.restore();
    };
    // sitting on the grass, knees up
    const seated = (x, y, s, color, hat) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - 0.35 * s, y);
      ctx.lineTo(x - 0.25 * s, y - 1.7 * s);
      ctx.lineTo(x + 0.25 * s, y - 1.7 * s);
      ctx.lineTo(x + 1.1 * s, y - 0.7 * s);
      ctx.lineTo(x + 1.3 * s, y);
      ctx.fill();
      if (hat) {
        ctx.beginPath();
        ctx.moveTo(x - 0.9 * s, y - 1.65 * s);
        ctx.lineTo(x, y - 2.3 * s);
        ctx.lineTo(x + 0.9 * s, y - 1.65 * s);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(x, y - 2.05 * s, 0.36 * s, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 0.25 * s, y - 2.2 * s);
        ctx.quadraticCurveTo(x - 0.75 * s, y - 1.6 * s, x - 0.45 * s, y - 1.1 * s);
        ctx.lineTo(x - 0.1 * s, y - 1.8 * s);
        ctx.fill();
      }
    };
    // a hand seen from its back: knuckles, four fingers and a thumb, flat colour with an ink line
    const SKIN = '#e2b08f';
    const hand = (x, y, s, rot, flip = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(flip, 1);
      ctx.fillStyle = SKIN;
      ctx.strokeStyle = mix(INK, INK, 0, 0.75);
      ctx.lineWidth = Math.max(1.2, s * 0.05);
      // sleeve
      ctx.fillStyle = mix(PLUM, INK, 0.4);
      ctx.beginPath();
      ctx.roundRect(-0.62 * s, 0.55 * s, 1.24 * s, 1.6 * s, 0.2 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = SKIN;
      // fingers, curled forward over whatever they hold
      for (let n = 0; n < 4; n++) {
        const fl = s * (0.78 - Math.abs(n - 1.3) * 0.12);
        ctx.beginPath();
        ctx.roundRect(-0.5 * s + n * 0.26 * s, -fl, 0.22 * s, fl + 0.2 * s, 0.11 * s);
        ctx.fill();
        ctx.stroke();
      }
      // the back of the hand
      ctx.beginPath();
      ctx.roundRect(-0.55 * s, -0.12 * s, 1.08 * s, 0.85 * s, 0.3 * s);
      ctx.fill();
      ctx.stroke();
      // thumb, out to the side
      ctx.beginPath();
      ctx.ellipse(0.62 * s, 0.1 * s, 0.16 * s, 0.4 * s, -0.6, 0, TAU);
      ctx.fill();
      ctx.stroke();
      // knuckle marks
      ctx.beginPath();
      for (let n = 0; n < 4; n++) { ctx.moveTo(-0.44 * s + n * 0.26 * s, 0.02 * s); ctx.lineTo(-0.34 * s + n * 0.26 * s, 0.02 * s); }
      ctx.stroke();
      ctx.restore();
    };
    const fog = (amt, seed) => {
      for (let n = 0; n < 9; n++) {
        const x = ((rnd(n, seed) * 1.6 + t * 0.012 * (1 + rnd(n, 2))) % 1.6 - 0.3) * w;
        wash(x, h * (0.45 + rnd(n, 3) * 0.4), m * (0.25 + rnd(n, 4) * 0.25), '#fbe6e4', seed + n * 13, 0.13 * amt, 3);
      }
    };

    if (shot === 0 || shot === 1) {
      sky(BLUSH, '#f1c9c4');
      wash(w * 0.72, h * 0.28, m * 0.18, '#f6b9a6', 7, 0.22);
      hill(h * 0.62, mix(ROSE, PLUM, 0.15), 3, 0.25, 1.6);
      hill(h * 0.52, mix('#c98e86', PLUM, 0.1), 1, 0.62, 0.9);
      fog(1, 20);
      const topX = w * 0.62, topY = h * 0.52;
      belle(topX, topY + 2, m * 0.022, mix(RUST, INK, 0.2), Math.sin(t * 0.8) * 0.03);
      if (shot === 1) {
        // the climb: from the foot of the hill to near the top
        const q = smooth(0, 1, u), x = lerp(w * 0.1, topX - m * 0.09, q);
        const d = (x / w - 0.62) / 0.9, y = topY + (h - topY) * d * d * 2.2;
        walker(ctx, x, y + 2, m * 0.024, INK);
      }
      fog(0.6, 40);
    }

    if (shot === 2) {
      // close: the two of them on the crest, the fog turning slowly round them like the loop in the song
      sky('#f6dad3', '#eab7b0');
      wash(w * 0.5, h * 0.35, m * 0.4, '#f7c6b8', 70, 0.16);
      hill(h * 0.78, mix(ROSE, PLUM, 0.25), 5, 0.5, 2);
      for (let n = 0; n < 7; n++) {
        const a = t * 0.25 + (n / 7) * TAU;
        wash(w * 0.5 + Math.cos(a) * m * 0.55, h * 0.55 + Math.sin(a) * m * 0.18, m * 0.2, '#fdf0ee', 90 + n * 5, 0.12, 3);
      }
      const lean = smooth(0, 1, u);
      walker(ctx, w * (0.4 + 0.03 * lean), h * 0.8, m * 0.11, INK);
      belle(w * (0.6 - 0.03 * lean), h * 0.8, m * 0.105, mix(RUST, INK, 0.25), Math.sin(t * 0.9) * 0.04);
      // petals of colour drifting between them
      for (let n = 0; n < 12; n++) {
        const life = (t * 0.08 + rnd(n, 1)) % 1;
        wash(w * (0.45 + 0.1 * rnd(n, 2)) + Math.sin(t + n) * m * 0.03, h * (0.75 - life * 0.6), m * 0.012, '#d9665a', 200 + n, 0.35 * (1 - life), 2);
      }
    }

    if (shot === 3 && u >= 0.34) {
      // the ronin's own eyes: the camera comes up in two hands, then the world through its finder
      const v = (u - 0.34) / 0.66, finder = v > 0.3;
      sky('#f8e2db', '#efc2b8');
      hill(h * 0.8, mix(ROSE, PLUM, 0.2), 6, 0.55, 1.8);
      fog(0.7, 61);
      const z = finder ? 1.9 : 1;
      belle(w * 0.52, h * (finder ? 1.12 : 0.86), m * 0.11 * z, mix(RUST, INK, 0.25), Math.sin(t * 1.1) * 0.06);
      if (!finder) {
        // the back of the camera held out at arm's length, a little screen showing them
        const cw = m * 0.46, ch = m * 0.3, cx = w * 0.5, cy = h * 0.64;
        ctx.fillStyle = mix(INK, PLUM, 0.2);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, m * 0.03);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f1c9c4';
        ctx.fillRect(cx - cw * 0.3, cy - ch * 0.32, cw * 0.48, ch * 0.5);
        belle(cx - cw * 0.06, cy + ch * 0.17, ch * 0.1, mix(RUST, INK, 0.3));
        ctx.fillStyle = mix(PAPER, INK, 0.5);
        ctx.beginPath();
        ctx.arc(cx + cw * 0.32, cy - ch * 0.5 - m * 0.008, m * 0.016, Math.PI, TAU); // shutter button, on top
        ctx.fill();
        hand(cx - cw / 2 + m * 0.02, cy + ch * 0.2, m * 0.1, 0.75, -1);
        hand(cx + cw / 2 - m * 0.02, cy + ch * 0.2, m * 0.1, -0.75, 1);
      } else {
        // through the finder: dark surround, frame lines, the focus ring; wait for the wind, then shoot
        const flash = v > 0.62 ? Math.exp(-(v - 0.62) * 22) : 0;
        const fw = w * 0.8, fh = h * 0.76, fx = (w - fw) / 2, fy = (h - fh) / 2;
        ctx.fillStyle = mix(INK, INK, 0, 0.88);
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.roundRect(fx, fy, fw, fh, m * 0.04);
        ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(255,248,240,0.75)';
        ctx.lineWidth = 1.5;
        const c = m * 0.05;
        for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const x0 = fx + m * 0.03 + sx * (fw - m * 0.06), y0 = fy + m * 0.03 + sy * (fh - m * 0.06);
          ctx.beginPath();
          ctx.moveTo(x0, y0 + (sy ? -c : c));
          ctx.lineTo(x0, y0);
          ctx.lineTo(x0 + (sx ? -c : c), y0);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * 0.05, 0, TAU);
        ctx.stroke();
        if (flash > 0) {
          ctx.fillStyle = `rgba(255,250,246,${flash})`;
          ctx.fillRect(0, 0, w, h);
        }
      }
    }

    if (shot === 3 && u < 0.34) {
      // the photograph: the ronin steps back, frames them, waits for the wind
      sky('#f8e2db', '#efc2b8');
      hill(h * 0.74, mix(ROSE, PLUM, 0.2), 6, 0.55, 1.8);
      fog(0.8, 60);
      const click = 0, flash = 0;
      belle(w * 0.68, h * 0.75, m * 0.075, mix(RUST, INK, 0.25), Math.sin(t * 1.1) * 0.06);
      shooter(ctx, w * 0.3, h * 0.79, m * 0.08, INK, { dir: 1, flash });
      // the viewfinder, drawn in pencil
      const r = m * 0.2;
      ctx.strokeStyle = mix(INK, INK, 0, 0.45 + 0.4 * click);
      ctx.lineWidth = 1.4;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(w * 0.68 + sx * r, h * 0.55 + sy * (r * 0.75 - m * 0.03));
        ctx.lineTo(w * 0.68 + sx * r, h * 0.55 + sy * r * 0.75);
        ctx.lineTo(w * 0.68 + sx * (r - m * 0.03), h * 0.55 + sy * r * 0.75);
        ctx.stroke();
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,250,246,${flash})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 4) {
      // the print, held up, grows until its pink sky is the whole sky; the hill and the two of them small beneath it
      const grow = smooth(0, 0.85, u);
      sky('#f3c7c0', '#f6e0d9');
      const pw = lerp(m * 0.36, w * 1.3, grow), ph = pw * 1.15;
      const px = w * 0.5, py = lerp(h * 0.42, h * 0.38, grow);
      ctx.fillStyle = PAPER;
      ctx.fillRect(px - pw / 2 - m * 0.015, py - ph / 2 - m * 0.015, pw + m * 0.03, ph + m * 0.1 * (1 - grow) + m * 0.03);
      ctx.save();
      ctx.beginPath();
      ctx.rect(px - pw / 2, py - ph / 2, pw, ph);
      ctx.clip();
      const g = ctx.createLinearGradient(0, py - ph / 2, 0, py + ph / 2);
      g.addColorStop(0, '#e98f8a');
      g.addColorStop(1, '#f9d7c4');
      ctx.fillStyle = g;
      ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph);
      // in the photo: their face in profile, made of soft washes, becoming clouds
      for (let n = 0; n < 8; n++) {
        wash(px + (rnd(n, 1) - 0.4) * pw * 0.5, py + (rnd(n, 2) - 0.5) * ph * 0.4, pw * (0.12 + 0.1 * rnd(n, 3)), n % 2 ? '#fff1ec' : '#d67a72', 300 + n * 7, 0.25 * (0.4 + grow), 3);
      }
      belle(px + pw * 0.08, py + ph * 0.42, pw * 0.13, mix(RUST, PLUM, 0.4, 0.55 * (1 - grow * 0.6)));
      ctx.restore();
      hill(h * lerp(0.95, 0.8, grow), mix(ROSE, PLUM, 0.4), 8, 0.5, 1.6);
      if (grow > 0.4) {
        const a = smooth(0.4, 0.8, grow);
        ctx.globalAlpha = a;
        walker(ctx, w * 0.47, h * 0.8 + 2, m * 0.022, INK);
        belle(w * 0.53, h * 0.8 + 2, m * 0.021, mix(RUST, INK, 0.3));
        ctx.globalAlpha = 1;
      }
    }

    if (shot === 5 && u < 0.42) {
      // the ronin's own eyes, sitting in the open back of the SUV: the gate overhead, boots over the bumper
      const late = smooth(0, 1, u);
      sky(mix('#c86a78', '#4a3150', late), mix('#f3b49a', '#d78a7a', late));
      wash(w * 0.3, h * 0.5, m * 0.16, '#ffd3a8', 501, 0.4);
      for (let n = 0; n < 5; n++) wash(w * (0.1 + n * 0.2), h * (0.22 + rnd(n, 3) * 0.12), m * 0.16, '#f0a3a0', 530 + n * 9, 0.18, 3);
      hill(h * 0.56, mix(PLUM, INK, 0.3), 9, 0.4, 1.5);
      seated(w * 0.6, h * 0.6, m * 0.05, mix(RUST, INK, 0.3), false);
      fog(0.4, 81);
      const frame = mix(PLUM, INK, 0.7);
      ctx.fillStyle = frame;
      ctx.beginPath(); // the raised gate and roof edge, the two pillars
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h);
      ctx.lineTo(w * 0.9, h); ctx.lineTo(w * 0.92, h * 0.17); ctx.quadraticCurveTo(w * 0.5, h * 0.11, w * 0.08, h * 0.17);
      ctx.lineTo(w * 0.1, h); ctx.lineTo(0, h); ctx.fill();
      ctx.strokeStyle = mix(ROSE, INK, 0.4, 0.8);
      ctx.lineWidth = m * 0.008;
      ctx.beginPath(); ctx.moveTo(w * 0.09, h * 0.19); ctx.quadraticCurveTo(w * 0.5, h * 0.13, w * 0.91, h * 0.19); ctx.stroke();
      // the cargo floor's edge and the bumper
      ctx.fillStyle = mix(RUST, PAPER, 0.25);
      ctx.fillRect(w * 0.1, h * 0.72, w * 0.8, h * 0.28);
      ctx.fillStyle = mix(RUST, INK, 0.55);
      ctx.fillRect(w * 0.1, h * 0.72, w * 0.8, m * 0.012);
      // own knees and boots, swinging a little over the bumper
      for (const sd of [-1, 1]) {
        const sw = Math.sin(t * 1.4 + sd) * m * 0.01, bx = w * 0.5 + sd * m * 0.13;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.roundRect(bx - m * 0.06, h * 0.7, m * 0.12, h * 0.3, m * 0.04);
        ctx.fill();
        ctx.fillStyle = mix(RUST, INK, 0.6);
        ctx.beginPath();
        ctx.ellipse(bx + sw, h * 0.7, m * 0.075, m * 0.05, 0, Math.PI, TAU);
        ctx.fill();
      }
    }

    if (shot === 5 && u >= 0.42) {
      // dusk: the SUV on the crest, the two of them sitting against it, the sky going from rose to plum
      const late = smooth(0, 1, u);
      sky(mix('#c86a78', '#4a3150', late), mix('#f3b49a', '#d78a7a', late));
      wash(w * 0.25, h * 0.45, m * 0.14, '#ffd3a8', 500, 0.35 * (1 - late * 0.6));
      for (let n = 0; n < 6; n++) wash(w * (0.1 + n * 0.17), h * (0.2 + rnd(n, 3) * 0.15), m * 0.16, mix('#f0a3a0', '#7a4a6a', late), 520 + n * 9, 0.18, 3);
      if (late > 0.5) {
        ctx.fillStyle = `rgba(255,248,230,${smooth(0.5, 0.9, late)})`;
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.18, m * 0.006, 0, TAU);
        ctx.fill();
      }
      hill(h * 0.72, mix(PLUM, INK, 0.35 + 0.3 * late), 9, 0.55, 1.5);
      const base = h * 0.73;
      suv(ctx, w * 0.6, base, m * 0.06, mix(PLUM, INK, 0.75), { glass: mix('#f3b49a', PLUM, 0.5 + 0.3 * late), dir: -1, open: 1 });
      const sway = Math.sin(bar * Math.PI * 0.5) * m * 0.002;
      seated(w * 0.36 + sway, base, m * 0.065, INK, true);
      seated(w * 0.44 - sway, base, m * 0.062, mix(RUST, INK, 0.3), false);
      fog(0.5 * (1 - late), 80);
    }
  },
};
