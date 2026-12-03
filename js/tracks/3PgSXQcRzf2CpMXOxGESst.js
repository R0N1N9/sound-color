// Tokyo Family Restaurant — warm nostalgia for a childhood heard from another room.
// STYLE: lo-fi pixel art, chunky pixels and soft teal light, drawn on eights.
// STORY: late, in the rain, the ronin pulls the SUV into an all-night family
// restaurant. Alone in a booth, the table fills with the people who used to
// sit there. A photograph of the booth, the flash, and it is empty again.
// The SUV leaves as the sky turns pale.
//   0 the sign in the rain (title)       1 the SUV pulls into the lot
//   2 alone in the booth, the window      3 the booth fills: a family, a small one
//   4 a photograph, then through the viewfinder (POV): empty      5 leaving at first light
import { rnd, mix, walker, suv, shooter, smooth, lerp, cut, TAU } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const NIGHT = '#172525', TEAL = '#5dadc3', SOFT = '#629199', ROSE = '#cda7a6', CREAM = '#dcd1d2', DARK = '#0b1414';

export default {
  kind: '2d',
  look: { fg: '#e9f4f4', accent: '#5dadc3', scrim: '#0b1414' },
  style: { pixel: 4, fps: 8, overlay: 'pixel', type: 'mono' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Open all night. It always was.' },
    { at: 0.32, until: 0.47, text: 'The same booth. The same hum from the kitchen.' },
    { at: 0.48, until: 0.63, text: 'For a moment, everyone is back at the table.' },
    { at: 0.64, until: 0.81, text: 'Keep one picture. Let the rest stay here.' },
    { at: 0.84, until: 0.97, text: 'You carry the warmth further than the room.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const rain = (n = 90, a = 0.5) => {
      ctx.fillStyle = `rgba(150,210,220,${a})`;
      for (let k = 0; k < n; k++) {
        const x = rnd(k, 1) * w, y = ((rnd(k, 2) + t * (0.9 + rnd(k, 3))) % 1) * h;
        ctx.fillRect(x, y, 2, m * 0.03);
      }
    };
    const sign = (x, y, s, on = 1) => {
      ctx.fillStyle = DARK;
      ctx.fillRect(x - s * 0.06, y, s * 0.12, s * 1.6);
      ctx.fillStyle = mix(SOFT, TEAL, on);
      ctx.fillRect(x - s * 0.7, y - s * 0.7, s * 1.4, s * 0.7);
      ctx.fillStyle = mix(DARK, CREAM, on);
      // a bowl and chopsticks, no words
      ctx.fillRect(x - s * 0.25, y - s * 0.35, s * 0.5, s * 0.15);
      ctx.fillRect(x - s * 0.18, y - s * 0.2, s * 0.36, s * 0.08);
      ctx.fillRect(x + s * 0.05, y - s * 0.6, s * 0.04, s * 0.28);
      ctx.fillRect(x + s * 0.14, y - s * 0.6, s * 0.04, s * 0.28);
    };
    const flick = rnd(Math.floor(t * 8), 5) > 0.92 ? 0.4 : 1;

    if (shot === 0 || shot === 1) {
      // night lot in the rain: a low restaurant, the sign on a pole, a puddle that repeats it
      ctx.fillStyle = NIGHT;
      ctx.fillRect(0, 0, w, h);
      const close = shot === 1;
      ctx.fillStyle = DARK;
      ctx.fillRect(0, h * 0.72, w, h);
      ctx.fillStyle = '#1f3333';
      ctx.fillRect(w * 0.08, h * 0.44, w * 0.6, h * 0.28);
      ctx.fillStyle = '#244040';
      ctx.fillRect(w * 0.06, h * 0.4, w * 0.64, h * 0.05);
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = mix('#f2d9a8', ROSE, k % 2 ? 0.3 : 0, 0.85);
        ctx.fillRect(w * (0.11 + k * 0.095), h * 0.5, w * 0.075, h * 0.12);
      }
      sign(w * 0.82, h * 0.3, m * 0.14, flick);
      // the sign again, broken up in the puddle
      ctx.globalAlpha = 0.35;
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = k % 2 ? TEAL : SOFT;
        ctx.fillRect(w * 0.72 + Math.sin(t * 3 + k) * m * 0.01, h * (0.78 + k * 0.012), w * 0.2, h * 0.008);
      }
      ctx.globalAlpha = 1;
      if (close) {
        const stop = smooth(0, 0.6, u);
        suv(ctx, lerp(w * 1.15, w * 0.52, stop), h * 0.84, m * 0.04, DARK, { glass: SOFT, lights: 1 - smooth(0.6, 0.8, u), dir: -1, spin: -stop * 20 });
        if (u > 0.75) walker(ctx, w * 0.36, h * 0.84, m * 0.04, DARK);
      }
      rain(close ? 120 : 80);
    }

    if (shot >= 2 && shot <= 4) {
      // inside: a booth by the window, the table, rain running on the glass
      ctx.fillStyle = '#2a3d3d';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = NIGHT;
      ctx.fillRect(w * 0.18, h * 0.08, w * 0.64, h * 0.42);
      sign(w * 0.7, h * 0.32, m * 0.06, flick);
      ctx.fillStyle = 'rgba(150,210,220,0.35)';
      for (let k = 0; k < 18; k++) {
        const x = w * (0.2 + 0.6 * rnd(k, 1)), y = h * 0.08 + ((rnd(k, 2) + t * 0.15 * (0.4 + rnd(k, 3))) % 1) * h * 0.42;
        ctx.fillRect(x, y, 3, m * 0.025);
      }
      ctx.fillStyle = '#3c5555';
      ctx.fillRect(w * 0.16, h * 0.06, w * 0.68, h * 0.02);
      ctx.fillRect(w * 0.16, h * 0.5, w * 0.68, h * 0.02);
      // a warm pendant light over the table
      const g = ctx.createRadialGradient(w * 0.5, h * 0.55, 0, w * 0.5, h * 0.55, m * 0.6);
      g.addColorStop(0, 'rgba(255,220,170,0.45)');
      g.addColorStop(1, 'rgba(255,220,170,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // benches on either side, the table between
      ctx.fillStyle = ROSE;
      ctx.fillRect(w * 0.02, h * 0.42, w * 0.18, h * 0.5);
      ctx.fillRect(w * 0.8, h * 0.42, w * 0.18, h * 0.5);
      ctx.fillStyle = CREAM;
      ctx.fillRect(w * 0.22, h * 0.66, w * 0.56, h * 0.06);
      ctx.fillStyle = '#8a7c7c';
      ctx.fillRect(w * 0.48, h * 0.72, w * 0.04, h * 0.28);
      // the bowl, steaming
      ctx.fillStyle = '#f5ece9';
      ctx.fillRect(w * 0.3, h * 0.61, w * 0.08, h * 0.05);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let k = 0; k < 3; k++) ctx.fillRect(w * (0.32 + k * 0.02), h * (0.55 - ((t * 0.3 + k * 0.3) % 1) * 0.08), 4, 6);

      // the ronin, alone at the left end of the table
      if (shot === 4 && u <= 0.4) {
        const flash = Math.exp(-((u * 6) % 1) * 12);
        shooter(ctx, w * 0.14, h * 0.86, m * 0.07, DARK, { dir: 1, flash });
        if (flash > 0.5) {
          ctx.fillStyle = `rgba(255,255,255,${(flash - 0.5) * 1.6})`;
          ctx.fillRect(0, 0, w, h);
        }
      } else if (shot !== 4) walker(ctx, w * 0.14, h * 0.86, m * 0.07, DARK);

      if (shot === 3 || (shot === 4 && u < 0.2)) {
        // the table fills: soft figures who used to sit here, one of them small
        const come = shot === 3 ? smooth(0, 0.4, u) : 1 - smooth(0, 0.2, u);
        ctx.globalAlpha = 0.65 * come;
        walker(ctx, w * 0.88, h * 0.86, m * 0.075, mix(ROSE, '#5a4747', 0.5));
        walker(ctx, w * 0.78, h * 0.86, m * 0.07, mix(SOFT, '#3a5555', 0.5));
        walker(ctx, w * 0.27, h * 0.8, m * 0.035, mix(CREAM, '#6a6060', 0.4)); // the small one, beside the ronin
        // more bowls, more steam
        ctx.fillStyle = '#f5ece9';
        ctx.fillRect(w * 0.6, h * 0.61, w * 0.08, h * 0.05);
        ctx.fillRect(w * 0.46, h * 0.62, w * 0.07, h * 0.04);
        ctx.globalAlpha = 1;
        // laughter as little lights rising, on the beat
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = `rgba(255,230,190,${come * (0.4 + 0.6 * beat) * rnd(k, Math.floor(t * 4))})`;
          ctx.fillRect(w * (0.3 + 0.5 * rnd(k, 7)), h * (0.3 + 0.25 * rnd(k, 8)), 6, 6);
        }
      }
    }

    if (shot === 4 && u > 0.4) {
      // through the viewfinder: the booth framed, the shutter, and the far bench empty
      const flash = Math.exp(-((u - 0.4) / 0.6 * 3 % 1) * 10);
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w * 0.12, h);
      ctx.fillRect(w * 0.88, 0, w * 0.12, h);
      ctx.fillRect(0, 0, w, h * 0.1);
      ctx.fillRect(0, h * 0.86, w, h * 0.14);
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 3;
      const c = m * 0.06;
      for (const [x, y, sx, sy] of [[w * 0.15, h * 0.14, 1, 1], [w * 0.85, h * 0.14, -1, 1], [w * 0.85, h * 0.82, -1, -1], [w * 0.15, h * 0.82, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * c, y);
        ctx.stroke();
      }
      ctx.strokeRect(w * 0.49, h * 0.47, w * 0.02, h * 0.04);
      ctx.fillStyle = CREAM;
      for (let k = 0; k < 5; k++) ctx.fillRect(w * (0.3 + k * 0.03), h * 0.9, w * 0.02, h * 0.02);
      if (flash > 0.4) {
        ctx.fillStyle = `rgba(255,255,255,${(flash - 0.4) * 1.5})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 5) {
      // first light: the lot from across the road; the SUV pulls away, the sign switches off
      const dawn = smooth(0, 1, u);
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      g.addColorStop(0, mix(NIGHT, '#8fb7c0', dawn));
      g.addColorStop(1, mix('#244040', '#e8c9c3', dawn));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = mix(DARK, '#3d4c4c', dawn * 0.5);
      ctx.fillRect(0, h * 0.72, w, h);
      ctx.fillStyle = mix('#1f3333', '#516565', dawn * 0.6);
      ctx.fillRect(w * 0.12, h * 0.5, w * 0.5, h * 0.22);
      sign(w * 0.74, h * 0.38, m * 0.11, 1 - smooth(0.4, 0.5, u));
      ctx.fillStyle = mix('#355', CREAM, dawn);
      ctx.beginPath();
      ctx.arc(w * 0.2, h * (0.62 - 0.3 * dawn), m * 0.05, 0, TAU);
      ctx.fill();
      suv(ctx, lerp(w * 0.5, -w * 0.2, smooth(0.2, 1, u)), h * 0.86, m * 0.045, DARK, { glass: SOFT, lights: 1, spin: u * 30, dir: -1 });
      rain(40 * (1 - dawn), 0.3);
    }
  },
};
