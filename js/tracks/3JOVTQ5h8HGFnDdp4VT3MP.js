// Mad World — a quiet, aching distance from everyone going round in circles.
// STYLE: rain on glass over a grey wash; everything outside is soft, only the
// drops are sharp. Drawn on twelves.
// STORY: the ronin sits in the parked SUV in the rain, watching a city walk in
// circles. They step out, stand still in the middle of it, and photograph the
// one patch of blue that opens. Back in the driver's seat, one sweep of the
// wiper clears a window onto it.
//   0 the grey city in rain (title)             1 POV: driver's seat, hands on the wheel, wipers
//   2 from above: rings of umbrellas, one still figure   3 the puddle: standing at its edge, reflected
//   4 POV through the viewfinder: the blue opening       5 POV: the wiper clears an arc onto the blue
import { rnd, mix, walker, suv, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const BLUE = '#33567c';

export default {
  kind: '2d',
  look: { fg: '#f0ece9', accent: '#8fb0d6', scrim: '#1e2128' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(0.55) contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'From in here, everyone looks like they know where they are going.' },
    { at: 0.32, until: 0.47, text: 'Round and round. Nobody looks up.' },
    { at: 0.48, until: 0.63, text: 'Stand still long enough and you can see yourself.' },
    { at: 0.64, until: 0.81, text: 'One small piece of blue. Keep it.' },
    { at: 0.84, until: 0.97, text: 'It is still raining. It is enough.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);

    const wash = (top, bottom) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    // a soft blot: the out-of-focus world beyond the glass
    const blot = (x, y, r, color, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, mix(color, color, 0, a));
      g.addColorStop(1, mix(color, color, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // the soft city: blocks, lamps, umbrellas drifting past
    const city = (horizon, drift) => {
      for (let n = 0; n < 12; n++) {
        const bw = w * (0.08 + rnd(n, 1) * 0.1), bh = h * (0.2 + rnd(n, 2) * 0.35);
        ctx.fillStyle = `rgb(70 74 82 / ${0.35 + rnd(n, 3) * 0.3})`;
        ctx.fillRect(w * (n / 11) - bw / 2, horizon - bh, bw, bh + h);
      }
      for (let n = 0; n < 6; n++) blot(w * (0.1 + n * 0.17), horizon - h * 0.18, m * 0.06, '#e8d9b0', 0.35);
      for (let n = 0; n < 18; n++) {
        const sp = (0.04 + rnd(n, 4) * 0.05) * (n % 2 ? 1 : -1);
        const x = (((rnd(n, 5) + t * sp * drift) % 1) + 1) % 1 * w * 1.2 - w * 0.1;
        const y = horizon + h * (0.03 + rnd(n, 6) * 0.1);
        ctx.fillStyle = 'rgb(28 30 36 / 0.55)';
        ctx.beginPath();
        ctx.ellipse(x, y - m * 0.04, m * 0.035, m * 0.014, 0, Math.PI, TAU);
        ctx.fill();
        ctx.fillRect(x - m * 0.004, y - m * 0.04, m * 0.008, m * 0.05);
      }
    };
    // drops on the glass: still beads and a few running down
    const glass = (n0, skip) => {
      for (let n = 0; n < 160; n++) {
        const x = rnd(n, n0) * w;
        const run = rnd(n, n0 + 1) < 0.18;
        let y = rnd(n, n0 + 2) * h;
        if (run) y = ((rnd(n, n0 + 2) + t * (0.05 + rnd(n, n0 + 3) * 0.12)) % 1.1) * h;
        if (skip && skip(x, y)) continue;
        const r = m * (0.003 + rnd(n, n0 + 4) ** 2 * 0.012);
        if (run) {
          ctx.strokeStyle = 'rgb(220 225 232 / 0.18)';
          ctx.lineWidth = r * 0.6;
          ctx.beginPath();
          ctx.moveTo(x, y - m * 0.08);
          ctx.lineTo(x + Math.sin(n) * 2, y);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgb(20 22 28 / 0.35)';
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgb(240 242 245 / 0.55)';
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.35, 0, TAU);
        ctx.fill();
      }
    };
    const rain = (a) => {
      ctx.strokeStyle = `rgb(220 225 232 / ${a})`;
      ctx.lineWidth = 1;
      for (let n = 0; n < 120; n++) {
        const x = rnd(n, 30) * w, y = ((rnd(n, 31) + t * 0.9) % 1) * h * 1.1 - h * 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * 0.006, y + m * 0.04);
        ctx.stroke();
      }
    };
    // the inside of the SUV, seen from the driver's seat
    const cabin = (wiperAng) => {
      ctx.fillStyle = '#111317';
      ctx.beginPath(); // roof edge and pillars
      ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.12); ctx.quadraticCurveTo(w / 2, h * 0.06, 0, h * 0.12);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(w * 0.08, 0); ctx.lineTo(w * 0.02, h); ctx.lineTo(0, h);
      ctx.moveTo(w, 0); ctx.lineTo(w * 0.92, 0); ctx.lineTo(w * 0.98, h); ctx.lineTo(w, h);
      ctx.fill();
      // mirror
      ctx.fillRect(w * 0.46, h * 0.06, w * 0.008, h * 0.06);
      ctx.fillStyle = '#1b1e24';
      ctx.fillRect(w * 0.41, h * 0.11, w * 0.13, h * 0.06);
      ctx.fillStyle = 'rgb(120 128 140 / 0.5)';
      ctx.fillRect(w * 0.415, h * 0.118, w * 0.12, h * 0.045);
      // the wiper
      ctx.save();
      ctx.translate(w * 0.36, h * 0.8);
      ctx.rotate(wiperAng);
      ctx.fillStyle = '#0b0c0f';
      ctx.fillRect(0, -m * 0.006, m * 0.62, m * 0.012);
      ctx.restore();
      // dashboard
      ctx.fillStyle = '#16181d';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78); ctx.quadraticCurveTo(w / 2, h * 0.7, w, h * 0.78); ctx.lineTo(w, h); ctx.lineTo(0, h);
      ctx.fill();
      // the wheel, and both hands on it
      const cx = w * 0.32, cy = h * 1.02, R = m * 0.36;
      ctx.strokeStyle = '#08090b';
      ctx.lineWidth = m * 0.04;
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.fillStyle = '#2a2420';
      for (const a of [Math.PI * 1.2, Math.PI * 1.8]) {
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * R, cy + Math.sin(a) * R, m * 0.04, m * 0.028, a + 0.4, 0, TAU);
        ctx.fill();
      }
      // a dash light
      ctx.fillStyle = mix('#e8b860', '#e8b860', 0, 0.4 + 0.3 * beat);
      ctx.fillRect(w * 0.5, h * 0.8, m * 0.03, m * 0.008);
    };

    if (shot === 0) {
      wash('#7b8189', '#4a4e56');
      city(h * 0.7, 1);
      ctx.fillStyle = '#3a3e45';
      ctx.fillRect(0, h * 0.7, w, h);
      suv(ctx, w * 0.7, h * 0.86, m * 0.03, '#202329', { glass: '#5a616b' });
      rain(0.25);
    }

    if (shot === 1) {
      wash('#7b8189', '#555a62');
      city(h * 0.62, 1.5);
      glass(1);
      // wipers drag slowly across, every two beats
      const sw = Math.sin((bar / 2) * Math.PI);
      cabin(-Math.PI * (0.5 + 0.42 * Math.abs(sw)));
    }

    if (shot === 2) {
      // from above: rings of umbrellas going round; one still hat in the middle, the SUV beside it
      ctx.fillStyle = '#5a5f67';
      ctx.fillRect(0, 0, w, h);
      const cx = w * 0.5, cy = h * 0.5;
      for (let ring = 1; ring <= 5; ring++) {
        const R = m * 0.09 * ring, count = 6 + ring * 4, sp = (ring % 2 ? 1 : -1) * 0.12 / ring;
        ctx.strokeStyle = 'rgb(255 255 255 / 0.06)';
        ctx.lineWidth = m * 0.03;
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.stroke();
        for (let n = 0; n < count; n++) {
          const a = (n / count) * TAU + t * sp;
          const x = cx + Math.cos(a) * R * 1.4, y = cy + Math.sin(a) * R;
          ctx.fillStyle = n === 3 && ring === 4 ? BLUE : '#23262c';
          ctx.beginPath();
          ctx.arc(x, y, m * 0.022, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgb(255 255 255 / 0.12)';
          ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + Math.cos(k * 1.57 + a) * m * 0.022, y + Math.sin(k * 1.57 + a) * m * 0.022);
            ctx.stroke();
          }
        }
      }
      // the SUV from above, and the hat beside it
      ctx.fillStyle = '#16181d';
      ctx.fillRect(cx + m * 0.04, cy - m * 0.035, m * 0.11, m * 0.05);
      ctx.fillStyle = '#3a4048';
      ctx.fillRect(cx + m * 0.06, cy - m * 0.03, m * 0.06, m * 0.04);
      ctx.fillStyle = '#0d0e10';
      ctx.beginPath();
      ctx.arc(cx - m * 0.02, cy, m * 0.03, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#2a2d33';
      ctx.beginPath();
      ctx.arc(cx - m * 0.02, cy, m * 0.006, 0, TAU);
      ctx.fill();
      rain(0.15);
    }

    if (shot === 3) {
      // standing at the edge of a puddle; the reflection shivers with each ripple
      wash('#8a9098', '#5d626a');
      city(h * 0.45, 0.6);
      ctx.fillStyle = '#41454c';
      ctx.fillRect(0, h * 0.45, w, h);
      const px = w * 0.52, py = h * 0.62, s = m * 0.07;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(px, py + h * 0.14, w * 0.3, h * 0.13, 0, 0, TAU);
      ctx.clip();
      ctx.fillStyle = '#9aa1aa';
      ctx.fillRect(0, 0, w, h);
      ctx.translate(px, py + h * 0.02);
      ctx.scale(1 + Math.sin(t * 2) * 0.01, -1);
      ctx.globalAlpha = 0.7;
      walker(ctx, Math.sin(t * 3) * m * 0.003, 0, s, '#2a2d33');
      ctx.globalAlpha = 1;
      ctx.restore();
      ctx.strokeStyle = 'rgb(255 255 255 / 0.35)';
      for (let n = 0; n < 5; n++) {
        const age = ((t * 0.7 + n * 0.37) % 1);
        ctx.lineWidth = 1.5 * (1 - age);
        ctx.beginPath();
        ctx.ellipse(px + (rnd(n, Math.floor(t * 0.7 + n * 0.37)) - 0.5) * w * 0.4, py + h * 0.14 + (rnd(n, 9) - 0.5) * h * 0.12, m * 0.12 * age, m * 0.04 * age, 0, 0, TAU);
        ctx.stroke();
      }
      walker(ctx, px, py, s, '#16181d');
      rain(0.25);
    }

    if (shot === 4) {
      // through the viewfinder: grey cloud, and a hole in it going blue
      const open = smooth(0.05, 0.75, u);
      wash('#8a9098', '#6a6f77');
      blot(w * 0.55, h * 0.4, m * (0.1 + 0.45 * open), BLUE, 1);
      blot(w * 0.55, h * 0.4, m * (0.06 + 0.3 * open), '#5d8fc4', 1);
      blot(w * 0.55, h * 0.4, m * (0.04 + 0.16 * open), '#a9cdf0', 0.9);
      for (let n = 0; n < 9; n++) blot(w * (rnd(n, 40) * 1.2 - 0.1), h * rnd(n, 41) * 0.8, m * (0.15 + rnd(n, 42) * 0.2), '#9aa0a8', 0.3 * (1 - open));
      // rooftops at the bottom of the frame, tilted up from the street
      ctx.fillStyle = '#3d4148';
      for (let n = 0; n < 8; n++) ctx.fillRect(w * (n / 8), h * (0.8 - rnd(n, 43) * 0.15), w / 8 + 1, h);
      // the camera: dark edges, frame lines, focus marks
      const g = ctx.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, m * 0.9);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgb(240 240 240 / 0.8)';
      ctx.lineWidth = 1.5;
      const fw = w * 0.36, fh = h * 0.34, c = m * 0.04;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + sx * fw, h / 2 + sy * (fh - c));
        ctx.lineTo(w / 2 + sx * fw, h / 2 + sy * fh);
        ctx.lineTo(w / 2 + sx * (fw - c), h / 2 + sy * fh);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w * 0.55, h * 0.4, m * 0.02, 0, TAU);
      ctx.stroke();
      const click = (bar / 8) % 1, flash = Math.exp(-click * 16) * open;
      if (flash > 0.05) {
        ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`;
        ctx.fillRect(0, 0, w, h);
      }
      rain(0.12);
    }

    if (shot === 5) {
      // back in the seat: the wiper makes one slow sweep and leaves a clean arc onto the blue
      const sweep = smooth(0.05, 0.45, u);
      const ang = -Math.PI * lerp(0.92, 0.08, sweep);
      wash('#8a9098', '#5d626a');
      blot(w * 0.5, h * 0.25, m * 0.45, BLUE, 0.9);
      blot(w * 0.5, h * 0.25, m * 0.22, '#9cc0e4', 0.7);
      city(h * 0.62, 0.8);
      const ox = w * 0.36, oy = h * 0.8, L = m * 0.62;
      glass(7, (x, y) => {
        const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        return d < L && a < -Math.PI * 0.08 && a > ang;
      });
      cabin(ang);
    }
  },
};
