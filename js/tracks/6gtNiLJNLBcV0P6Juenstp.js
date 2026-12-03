// Biking (Solo) — a wheel, a road, and the sky that turns like one.
//   1 standstill at dawn   2 full speed, close on the wheel   3 pull back: one rider, huge dusk   4 night: the stars wheel overhead
import { rnd, clamp, mix, walker, TAU, smooth, lerp } from '../kit.js';

function wheel(ctx, cx, cy, R, turn, glint, blur, spoke) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0f0a06';
  ctx.lineWidth = Math.max(1.5, R * 0.085);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.stroke();
  if (R < 14) return;
  ctx.strokeStyle = glint;
  ctx.lineWidth = R * 0.018;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.93, 0, TAU);
  ctx.stroke();
  const ghosts = 1 + Math.round(blur * 5);
  for (let g = 0; g < ghosts; g++) {
    ctx.strokeStyle = mix(spoke, spoke, 0, 0.7 / (1 + g * 0.6));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let s = 0; s < 32; s++) {
      const a = turn + (s / 32) * TAU - g * 0.04 * blur;
      const cross = (s % 2 ? 1 : -1) * 0.22;
      ctx.moveTo(cx + Math.cos(a + cross) * R * 0.07, cy + Math.sin(a + cross) * R * 0.07);
      ctx.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#0f0a06';
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.07, 0, TAU);
  ctx.fill();
}

export default {
  kind: '2d',
  look: { fg: '#f3ead2', accent: '#f0c773', scrim: '#140c05' },
  acts: [
    { at: 0.16, text: 'Nothing moves until you do.' },
    { at: 0.34, text: 'Then the world blurs, and only the wheel is sharp.' },
    { at: 0.56, text: 'From far enough away, you are one small thing crossing a large one.' },
    { at: 0.8, until: 0.97, text: 'The road turns. So does everything above it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar, px }) {
    const m = Math.min(w, h);
    const speed = smooth(0.1, 0.36, p) * (1 - 0.55 * smooth(0.8, 1, p));
    const back = smooth(0.48, 0.68, p);   // camera pulls away from the wheel
    const dusk = smooth(0.4, 0.74, p);
    const night = smooth(0.74, 0.92, p);

    ctx.save();
    // leaning into the turn with the pointer
    ctx.translate(w / 2, h / 2);
    ctx.rotate(px * 0.035 * speed);
    ctx.scale(1.06, 1.06);
    ctx.translate(-w / 2, -h / 2);

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, mix(mix('#9c8452', '#2a1420', dusk), '#04050c', night));
    sky.addColorStop(0.62, mix(mix('#d6b672', '#d0652c', dusk), '#101428', night));
    sky.addColorStop(1, mix(mix('#b99a5b', '#3b1e0d', dusk), '#06060a', night));
    ctx.fillStyle = sky;
    ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);

    const road = lerp(h * 0.84, h * 0.72, back);

    // the sky as a wheel: star trails around one still point
    if (night > 0) {
      const ox = w * 0.56, oy = h * 0.3;
      for (let i = 0; i < 150; i++) {
        const r = m * (0.03 + rnd(i, 1) * 1.1);
        const a0 = rnd(i, 2) * TAU + t * 0.03;
        const sweep = 0.02 + night * (0.25 + 0.5 * rnd(i, 3)) + beat * 0.01;
        ctx.strokeStyle = mix('#fff6dc', '#f0c773', rnd(i, 4), night * (0.25 + 0.6 * rnd(i, 5)));
        ctx.lineWidth = 0.8 + rnd(i, 6);
        ctx.beginPath();
        ctx.arc(ox, oy, r, a0, a0 + sweep);
        ctx.stroke();
      }
    }
    // sun, low and getting lower
    const sunY = lerp(h * 0.42, road + m * 0.03, dusk);
    ctx.save();
    ctx.shadowColor = '#f6d58a';
    ctx.shadowBlur = 80;
    ctx.fillStyle = mix('#fff3c9', '#f08a3a', dusk, 1 - night);
    ctx.beginPath();
    ctx.arc(w * 0.3, sunY, m * (0.06 + 0.05 * dusk), 0, TAU);
    ctx.fill();
    ctx.restore();

    // far hills
    ctx.fillStyle = mix(mix('#9b8a55', '#3a1d18', dusk), '#07070d', night);
    ctx.beginPath();
    ctx.moveTo(-w * 0.1, h);
    for (let x = -w * 0.1; x <= w * 1.1; x += 14) {
      const xx = x + t * 40 * speed * (1 - back * 0.6);
      ctx.lineTo(x, road - m * (0.05 + 0.04 * Math.sin(xx * 0.004) + 0.02 * Math.sin(xx * 0.011)) * (0.4 + back));
    }
    ctx.lineTo(w * 1.1, h);
    ctx.fill();

    // roadside, smeared by speed
    const smear = speed * (1 - back * 0.7);
    for (let i = 0; i < 100; i++) {
      const depth = rnd(i, 1);
      const y = lerp(h * 0.3, road - m * 0.02, rnd(i, 2));
      const len = w * (0.02 + (0.1 + 0.4 * depth) * smear);
      const x = (((rnd(i, 3) - t * (0.25 + depth * 0.9) * speed) % 1) + 1) % 1 * (w + len * 2) - len;
      const col = [mix('#4d6b2f', '#131c12', dusk), '#f6efd8', mix('#b99a5b', '#e0763a', dusk), '#866b38'][i % 4];
      const g = ctx.createLinearGradient(x, 0, x + len, 0);
      g.addColorStop(0, mix(col, col, 0, 0));
      g.addColorStop(0.5, mix(col, col, 0, (0.1 + 0.3 * depth) * (1 - night * 0.8)));
      g.addColorStop(1, mix(col, col, 0, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x, y, len, 2 + depth * m * 0.03 * (1 - back * 0.6));
    }
    ctx.fillStyle = mix(mix('#3b2a16', '#0f0a06', dusk), '#030304', night);
    ctx.fillRect(-w * 0.1, road, w * 1.2, h);
    // road markings rushing under
    for (let i = 0; i < 8; i++) {
      const x = ((((i / 8 - t * 1.4 * speed) % 1) + 1) % 1) * w * 1.3 - w * 0.15;
      ctx.fillStyle = mix('#ddd6c2', '#f0c773', 0.3, 0.35 * (1 - night * 0.6));
      ctx.fillRect(x, road + (h - road) * 0.45, w * 0.07 * (1 - back * 0.5), 3);
    }

    // the bike: close on the rear wheel, then the whole machine as the view pulls back
    const R = lerp(m * 0.33, m * 0.05, back);
    const cx = lerp(w * 0.68, w * (0.42 + 0.2 * smooth(0.56, 1, p)), back);
    const cy = road - R + 3;
    const turn = (bar / 4) * TAU * speed;
    const glint = mix('#b99a5b', '#f0c773', beat);
    const base = R * 2.6;
    ctx.strokeStyle = '#1a120a';
    ctx.lineWidth = Math.max(1.5, R * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();          // frame: seat tube, top tube, down tube, fork
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + base * 0.42, cy - R * 0.05);
    ctx.lineTo(cx + base * 0.3, cy - R * 1.25);
    ctx.lineTo(cx, cy);
    ctx.moveTo(cx + base * 0.3, cy - R * 1.25);
    ctx.lineTo(cx + base * 0.82, cy - R * 1.2);
    ctx.lineTo(cx + base * 0.42, cy - R * 0.05);
    ctx.moveTo(cx + base * 0.82, cy - R * 1.35);
    ctx.lineTo(cx + base, cy);
    ctx.stroke();
    const spoke = mix('#2a1c0c', '#f0d9a0', dusk);
    wheel(ctx, cx, cy, R, turn, glint, speed * (1 - back), spoke);
    wheel(ctx, cx + base, cy, R, turn + 1, glint, speed * (1 - back), spoke);
    // the rider, hat and all, bobbing on the beat
    walker(ctx, cx + base * 0.34, cy - R * 1.2 - beat * R * 0.04, R * 0.62, '#0f0a06');

    ctx.restore();
  },
};
