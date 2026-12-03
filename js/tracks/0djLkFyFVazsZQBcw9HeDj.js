// Heart it Races (as played by Dr Dog) — giddy, nervous excitement; a heart
// going too fast, a ramshackle band clattering along behind it.
// STYLE: ballpoint-pen doodles in the margin of a lined notebook. Blue ink,
// scribbled fills, everything redrawn a little differently every frame.
// STORY: the ronin, doodled beside a doodled SUV, feels their heart start to
// thump. A parade of little creatures with drums and speakers clatters past;
// the ronin photographs them, then can't help dancing along, and the whole
// band piles onto the SUV and drives off the page.
//   0 a heart scribbled on the page (title)
//   1 the ronin by the SUV, heart thumping visibly in the chest
//   2 the parade of doodle creatures marching past
//   3 first person: through the camera viewfinder, the band mid-step, click
//   4 dancing with them, hearts multiplying
//   5 the band piles on the roof and the SUV drives off the edge of the page
import { rnd, clamp, mix, walker, suv, dancer, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const INK = '#1f3a93', RED = '#c8343a', PAPER = '#f7f4ea';

export default {
  kind: '2d',
  look: { fg: '#1f3a93', accent: '#c8343a', scrim: '#f7f4ea' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.05)', type: 'hand' },
  acts: [
    { at: 0.16, until: 0.31, text: 'It starts going faster before you know why.' },
    { at: 0.32, until: 0.47, text: 'Here comes the whole noisy reason.' },
    { at: 0.48, until: 0.63, text: 'Hold still long enough to keep this one.' },
    { at: 0.64, until: 0.81, text: 'No use pretending. Dance with it.' },
    { at: 0.84, until: 0.97, text: 'Let it run off the page. Go with it.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const k = Math.floor(t * 8);
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.004 * a;

    // the notebook page
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgb(90 140 200 / 0.35)';
    ctx.lineWidth = 1;
    for (let y = h * 0.1; y < h; y += m * 0.045) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgb(200 52 58 / 0.45)';
    ctx.beginPath(); ctx.moveTo(w * 0.09, 0); ctx.lineTo(w * 0.09, h); ctx.stroke();

    // a ballpoint line: drawn twice, slightly off, like a pen that went over it again
    const pen = (pts, lw = 1.8, col = INK, n = 0, closed = false) => {
      ctx.strokeStyle = col;
      ctx.lineCap = ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) {
        ctx.lineWidth = lw * (pass ? 0.6 : 1);
        ctx.beginPath();
        pts.forEach(([x, y], q) => ctx[q ? 'lineTo' : 'moveTo'](x + j(n + q + pass * 40), y + j(n + q + 80 + pass * 40)));
        if (closed) ctx.closePath();
        ctx.stroke();
      }
    };
    // a scribbled fill: loops back and forth inside a circle
    const scribble = (cx, cy, r, col, n, dens = 14) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let q = 0; q < dens; q++) {
        const a = rnd(n + q, k % 2) * TAU, b = a + Math.PI + (rnd(n + q + 9, k % 2) - 0.5);
        const r1 = r * Math.sqrt(rnd(n + q + 3, 1)), r2 = r * Math.sqrt(rnd(n + q + 5, 1));
        ctx[q ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(b) * r2, cy + Math.sin(b) * r2);
      }
      ctx.stroke();
    };
    const heart = (cx, cy, s, n, fill = true) => {
      const pts = [];
      for (let q = 0; q <= 24; q++) {
        const a = (q / 24) * TAU;
        pts.push([cx + s * 16 * Math.sin(a) ** 3 / 16, cy - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]);
      }
      pen(pts, 1.8, RED, n, true);
      if (fill) scribble(cx, cy - s * 0.1, s * 0.6, RED, n + 100, 10);
    };
    // a doodle creature: round body, stick legs, eyes, carrying a drum or a speaker
    const critter = (x, y, s, n, kind) => {
      const step = Math.sin(bar * Math.PI + n) * s * 0.25;
      pen([[x - s * 0.3, y], [x - s * 0.2 + step, y - s * 0.6]], 1.6, INK, n);
      pen([[x + s * 0.3, y], [x + s * 0.2 - step, y - s * 0.6]], 1.6, INK, n + 3);
      const by = y - s * 1.1 - Math.abs(step) * 0.5;
      const body = [];
      for (let q = 0; q <= 16; q++) body.push([x + Math.cos((q / 16) * TAU) * s * 0.55, by + Math.sin((q / 16) * TAU) * s * 0.5]);
      pen(body, 1.8, INK, n + 6, true);
      for (const d of [-1, 1]) {
        pen([[x + d * s * 0.18, by - s * 0.12], [x + d * s * 0.2, by - s * 0.05]], 3, INK, n + 30 + d);
      }
      if (kind === 0) {
        // a drum, struck on the beat
        pen([[x + s * 0.5, by + s * 0.1], [x + s * 1.1, by + s * 0.1], [x + s * 1.1, by + s * 0.55], [x + s * 0.5, by + s * 0.55]], 1.6, INK, n + 40, true);
        pen([[x + s * 0.4, by - s * 0.3 + beat * s * 0.4], [x + s * 0.8, by + s * 0.1]], 1.4, INK, n + 45);
      } else if (kind === 1) {
        // a boombox with thumping speakers
        pen([[x - s * 0.8, by - s * 0.9], [x + s * 0.8, by - s * 0.9], [x + s * 0.8, by - s * 0.45], [x - s * 0.8, by - s * 0.45]], 1.6, INK, n + 50, true);
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(x + d * s * 0.45, by - s * 0.67, s * (0.12 + 0.06 * beat), 0, TAU);
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
      } else {
        // a little trumpet with notes coming out
        pen([[x + s * 0.4, by], [x + s * 1.2, by - s * 0.3], [x + s * 1.3, by - s * 0.05]], 1.6, INK, n + 60);
        ctx.fillStyle = INK;
        ctx.font = `${s * 0.5}px Georgia, serif`;
        ctx.fillText('♪', x + s * 1.4, by - s * 0.5 - (bar % 1) * s * 0.6);
      }
    };
    const ground = h * 0.78;
    const pulse = 1 + 0.35 * beat;

    if (shot === 0) {
      // the pen draws a heart, then scribbles it in
      const run = smooth(0, 0.6, u);
      const pts = [];
      for (let q = 0; q <= 40 * run; q++) {
        const a = (q / 40) * TAU, s = m * 0.18;
        pts.push([w * 0.62 + s * Math.sin(a) ** 3, h * 0.45 - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]);
      }
      if (pts.length > 1) pen(pts, 2.4, RED, 1);
      if (u > 0.6) scribble(w * 0.62, h * 0.43, m * 0.12 * smooth(0.6, 1, u), RED, 5, 30);
    }

    if (shot === 1) {
      pen([[w * 0.12, ground], [w * 0.95, ground]], 1.8, INK, 2);
      suv(ctx, w * 0.32, ground, m * 0.045, 'rgb(31 58 147 / 0.12)', { glass: PAPER });
      // outline the SUV in pen over its faint fill
      ctx.save();
      ctx.globalAlpha = 0.9;
      pen([[w * 0.32 - m * 0.2, ground - m * 0.04], [w * 0.32 - m * 0.2, ground - m * 0.165], [w * 0.32 + m * 0.05, ground - m * 0.165], [w * 0.32 + m * 0.2, ground - m * 0.1], [w * 0.32 + m * 0.2, ground - m * 0.04]], 1.8, INK, 20);
      ctx.restore();
      const fx = w * 0.62;
      walker(ctx, fx, ground, m * 0.075, INK);
      heart(fx - m * 0.005, ground - m * 0.14, m * 0.03 * pulse, 30);
      // speed lines around the chest as the beat gets louder
      for (let q = 0; q < 4; q++) {
        const a = -0.6 + q * 0.4;
        pen([[fx + Math.cos(a) * m * 0.06, ground - m * 0.14 + Math.sin(a) * m * 0.06], [fx + Math.cos(a) * m * (0.08 + 0.03 * beat), ground - m * 0.14 + Math.sin(a) * m * (0.08 + 0.03 * beat)]], 1.4, RED, 40 + q);
      }
    }

    if (shot === 2) {
      // the parade marches left to right along the ruled lines
      pen([[0, ground], [w, ground]], 1.8, INK, 3);
      for (let n = 0; n < 9; n++) {
        const x = ((n * w * 0.16 + u * w * 0.5 + t * m * 0.02) % (w * 1.4)) - w * 0.2;
        critter(x, ground, m * (0.05 + 0.015 * rnd(n, 1)), n * 100, n % 3);
      }
      walker(ctx, w * 0.9, ground, m * 0.06, INK);
      heart(w * 0.9, ground - m * 0.11, m * 0.024 * pulse, 70);
    }

    if (shot === 3) {
      // first person: the viewfinder. Brackets, a focus circle, the band framed; click on every fourth beat
      pen([[0, ground], [w, ground]], 1.8, INK, 4);
      for (let n = 0; n < 3; n++) critter(w * (0.35 + n * 0.15), ground, m * 0.09, 300 + n * 50, n);
      // the camera body around the frame: dense scribble at the edges
      ctx.fillStyle = 'rgb(31 58 147 / 0.88)';
      const fw = w * 0.74, fh = h * 0.62, fx = (w - fw) / 2, fy = (h - fh) / 2 - h * 0.03;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.rect(fx + fw, fy, -fw, fh);
      ctx.fill('evenodd');
      const c = m * 0.05;
      for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = fx + sx * fw, y = fy + sy * fh, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
        pen([[x + dx * c, y + dy * m * 0.01], [x + dx * m * 0.01, y + dy * m * 0.01], [x + dx * m * 0.01, y + dy * c]], 2, PAPER, 500 + sx * 3 + sy);
      }
      ctx.strokeStyle = 'rgb(247 244 234 / 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, fy + fh / 2, m * 0.06, 0, TAU);
      ctx.stroke();
      // own fingers on the lens barrel at the bottom edge
      for (let q = 0; q < 3; q++) pen([[w * (0.42 + q * 0.06), h], [w * (0.43 + q * 0.06), fy + fh + m * 0.05]], 6, PAPER, 520 + q);
      const click = Math.exp(-((bar / 4) % 1) * 14);
      if (click > 0.5) {
        ctx.fillStyle = `rgb(255 255 255 / ${(click - 0.5) * 1.6})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 4) {
      // dancing along; hearts multiplying around them
      pen([[0, ground], [w, ground]], 1.8, INK, 5);
      for (let n = 0; n < 6; n++) critter(w * (0.12 + n * 0.16) + (n > 2 ? m * 0.12 : -m * 0.04), ground, m * 0.05, 600 + n * 40, n % 3);
      dancer(ctx, w * 0.5, ground, m * 0.07, INK, bar / 2);
      const hearts = Math.floor(2 + u * 10);
      for (let n = 0; n < hearts; n++) {
        const a = rnd(n, 1) * TAU, r = m * (0.15 + rnd(n, 2) * 0.25);
        heart(w * 0.5 + Math.cos(a + t * 0.3) * r, h * 0.42 + Math.sin(a + t * 0.3) * r * 0.6, m * 0.018 * (1 + 0.3 * beat), 700 + n * 30, n % 2 === 0);
      }
    }

    if (shot === 5) {
      // everyone piles on the roof; the SUV drives right and off the page edge
      pen([[0, ground], [w, ground]], 1.8, INK, 6);
      const x = lerp(w * 0.3, w * 1.25, smooth(0.1, 1, u));
      suv(ctx, x, ground, m * 0.05, 'rgb(31 58 147 / 0.14)', { glass: PAPER, spin: t * 8 });
      pen([[x - m * 0.22, ground - m * 0.05], [x - m * 0.22, ground - m * 0.185], [x + m * 0.05, ground - m * 0.185], [x + m * 0.22, ground - m * 0.11], [x + m * 0.22, ground - m * 0.05]], 1.8, INK, 800);
      for (let n = 0; n < 4; n++) critter(x - m * 0.17 + n * m * 0.06, ground - m * 0.2, m * 0.03, 820 + n * 30, n % 3);
      walker(ctx, x + m * 0.07, ground - m * 0.2, m * 0.035, INK);
      heart(x + m * 0.07, ground - m * 0.27, m * 0.014 * pulse, 900);
      // the pen trail scribbled behind it
      const pts = [];
      for (let q = 0; q < 20; q++) pts.push([x - m * 0.25 - q * m * 0.04, ground - m * 0.02 + Math.sin(q * 1.3 + t * 4) * m * 0.015]);
      pen(pts, 1.4, INK, 950);
    }
  },
};
