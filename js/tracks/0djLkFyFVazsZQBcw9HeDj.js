// Heart it Races (as played by Dr Dog) — giddy, nervous excitement; a heart
// going too fast, a ramshackle band clattering along behind it.
// STYLE: ballpoint-pen doodles in the margin of a lined notebook. Blue ink,
// scribbled fills, everything redrawn a little differently every frame.
// STORY: the ronin, doodled beside a doodled SUV, feels their heart start to
// thump. Something drums out in the margin; a parade of little creatures
// clatters past; the ronin photographs them, then the band marches off the
// page and the ronin gives chase in the SUV, catches up, dances with them,
// and the whole band piles onto the SUV and drives off the page.
//   0 a heart scribbled on the page (title)
//   1 the ronin by the SUV, heart thumping visibly in the chest
//   2 a drum somewhere in the margin; critters peek in; the ronin looks around
//   3 the parade of doodle creatures marching past
//   4 first person: through the camera viewfinder, the band mid-step, click
//   5 the band marches off the page edge; the ronin runs after it
//   6 the chase: first person over the doodled wheel, then the SUV on the ruled lines
//   7 climax: dancing with them, hearts multiplying
//   8 peak: everyone on the SUV roof, the page filling up with hearts
//   9 coda: the band piles on and the SUV drives off the edge of the page
import { rnd, walker, suv, dancer, shooter, every, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.8, 0.9];
const INK = '#1f3a93', RED = '#c8343a', PAPER = '#f7f4ea';

export default {
  kind: '2d',
  look: { fg: '#1f3a93', accent: '#c8343a', scrim: '#f7f4ea' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.05)', type: 'hand' },
  acts: [
    { at: 0.055, until: 0.135, text: 'It starts going faster before you know why.' },
    { at: 0.145, until: 0.235, text: 'Somewhere off the page, a drum.' },
    { at: 0.245, until: 0.335, text: 'Here comes the whole noisy reason.' },
    { at: 0.345, until: 0.445, text: 'Hold still long enough to keep this one.' },
    { at: 0.455, until: 0.555, text: 'Wait, where are you all going?' },
    { at: 0.565, until: 0.675, text: 'Keys. Engine. Go.' },
    { at: 0.685, until: 0.795, text: 'No use pretending. Dance with it.' },
    { at: 0.805, until: 0.895, text: 'More hearts than the page can hold.' },
    { at: 0.91, until: 0.985, text: 'Let it run off the page. Go with it.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const en = f.energy ?? 0.7;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const k = Math.floor(t * 8);
    const j = (n, a = 1) => (rnd(n, k) - 0.5) * m * 0.004 * a;
    const per = ch === 0 ? 16 : ch >= 7 && ch <= 8 ? 4 : ch === 6 ? 4 : 8;
    const run = every(f, per), ang = run.i % 4;
    const phrase = every(f, 16);

    // the notebook page
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgb(90 140 200 / 0.35)';
    ctx.lineWidth = 1;
    // in the chase the ruled lines run past like a road
    const slide = ch === 6 ? (t * m * 0.3) % (m * 0.045) : 0;
    for (let y = h * 0.1 - slide; y < h; y += m * 0.045) { if (y < 0) continue; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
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
    // a doodle creature: round body, stick legs, eyes, carrying a drum, a speaker or a trumpet
    const critter = (x, y, s, n, kind) => {
      const step = Math.sin(bar * Math.PI + n) * s * 0.25;
      pen([[x - s * 0.3, y], [x - s * 0.2 + step, y - s * 0.6]], 1.6, INK, n);
      pen([[x + s * 0.3, y], [x + s * 0.2 - step, y - s * 0.6]], 1.6, INK, n + 3);
      const by = y - s * 1.1 - Math.abs(step) * 0.5;
      const body = [];
      for (let q = 0; q <= 16; q++) body.push([x + Math.cos((q / 16) * TAU) * s * 0.55, by + Math.sin((q / 16) * TAU) * s * 0.5]);
      pen(body, 1.8, INK, n + 6, true);
      for (const d of [-1, 1]) pen([[x + d * s * 0.18, by - s * 0.12], [x + d * s * 0.2, by - s * 0.05]], 3, INK, n + 30 + d);
      if (kind === 0) {
        pen([[x + s * 0.5, by + s * 0.1], [x + s * 1.1, by + s * 0.1], [x + s * 1.1, by + s * 0.55], [x + s * 0.5, by + s * 0.55]], 1.6, INK, n + 40, true);
        pen([[x + s * 0.4, by - s * 0.3 + beat * s * 0.4], [x + s * 0.8, by + s * 0.1]], 1.4, INK, n + 45);
        if (beat > 0.6) pen([[x + s * 1.2, by], [x + s * 1.5, by - s * 0.2]], 1.2, INK, n + 47); // a whack line
      } else if (kind === 1) {
        pen([[x - s * 0.8, by - s * 0.9], [x + s * 0.8, by - s * 0.9], [x + s * 0.8, by - s * 0.45], [x - s * 0.8, by - s * 0.45]], 1.6, INK, n + 50, true);
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(x + d * s * 0.45, by - s * 0.67, s * (0.12 + 0.06 * beat), 0, TAU);
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
      } else {
        pen([[x + s * 0.4, by], [x + s * 1.2, by - s * 0.3], [x + s * 1.3, by - s * 0.05]], 1.6, INK, n + 60);
        ctx.fillStyle = INK;
        ctx.font = `${s * 0.5}px Georgia, serif`;
        ctx.fillText('♪', x + s * 1.4, by - s * 0.5 - (bar % 1) * s * 0.6);
      }
    };
    const outlineSUV = (x, y, s, n) => {
      const q = s / 0.045 * m;
      pen([[x - q * 0.2, y - q * 0.04], [x - q * 0.2, y - q * 0.165], [x + q * 0.05, y - q * 0.165], [x + q * 0.2, y - q * 0.1], [x + q * 0.2, y - q * 0.04]], 1.8, INK, n);
    };
    const ground = h * 0.78;
    const pulse = 1 + (0.25 + 0.2 * en) * beat;
    // framing: a 2D camera on the doodle (cx, cy is what we look at, z how close)
    // (it never holds still: a hand-held drift, and a push-in on every beat)
    const view = (cx, cy, z, rot = 0) => {
      const zz = z * (1 + (0.02 + 0.03 * en) * beat + 0.04 * Math.sin(t * 0.5));
      ctx.translate(w / 2, h / 2);
      ctx.rotate(rot + Math.sin(t * 0.37) * 0.012);
      ctx.scale(zz, zz);
      ctx.translate(-cx - Math.sin(t * 0.6) * m * 0.04, -cy - Math.cos(t * 0.45) * m * 0.02);
    };
    const nod = Math.abs(Math.sin(bar * Math.PI)) * m * 0.006; // the whole drawing bobs on the beat
    ctx.save();
    ctx.translate(0, -nod * (ch >= 6 && ch <= 8 ? 2 : 1));

    if (ch === 0) {
      // the pen draws a heart, then scribbles it in; it starts to beat
      view(w / 2, h / 2, 1 + u * 0.3);
      const run0 = 0.08 + 0.92 * smooth(0, 0.35, u);
      const pts = [];
      const s = m * 0.18 * (u > 0.35 ? 1 + 0.12 * beat : 1);
      for (let q = 0; q <= 40 * run0; q++) {
        const a = (q / 40) * TAU;
        pts.push([w * 0.55 + s * Math.sin(a) ** 3, h * 0.45 - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]);
      }
      if (pts.length > 1) pen(pts, 2.4, RED, 1);
      if (u > 0.35) scribble(w * 0.55, h * 0.43, m * 0.12 * smooth(0.35, 0.7, u) * (1 + 0.12 * beat), RED, 5, 30);
      // little speed marks spring out around it on every beat
      if (u > 0.5) for (let q = 0; q < 6; q++) {
        const a = (q / 6) * TAU + f.n, r0 = m * 0.22, r1 = r0 + m * 0.06 * beat;
        pen([[w * 0.55 + Math.cos(a) * r0, h * 0.43 + Math.sin(a) * r0], [w * 0.55 + Math.cos(a) * r1, h * 0.43 + Math.sin(a) * r1]], 1.6, RED, 9 + q);
      }
      // the pen itself, a stub of a ballpoint following the line
      const last = pts[pts.length - 1] || [w * 0.55, h * 0.3];
      pen([[last[0], last[1]], [last[0] + m * 0.08, last[1] - m * 0.18]], 5, INK, 7);
    }

    if (ch === 1 || ch === 2) {
      // camp: the ronin by the SUV; the heart thumps; in 2, the margin starts to drum
      const fx = w * 0.62, sx = w * 0.32;
      const look = ch === 2 ? Math.sign(Math.sin(Math.floor(f.bar / 4) * 2.1)) : 1;
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(fx, ground - m * 0.14, 3.2); // close on the chest
      if (ang === 2) view(sx + m * 0.1, ground - m * 0.1, 1.8);
      if (ang === 3) view(fx, ground - m * 0.02, 4); // the feet, tapping
      pen([[w * 0.12, ground], [w * 0.95, ground]], 1.8, INK, 2);
      suv(ctx, sx, ground, m * 0.045, 'rgb(31 58 147 / 0.12)', { glass: PAPER, open: 1 });
      outlineSUV(sx, ground, 0.045, 20);
      walker(ctx, fx, ground, m * 0.075, INK);
      // the head turns: a hat tilt toward where the drum is
      pen([[fx - m * 0.07 * look, ground - m * 0.22], [fx + m * 0.08 * look, ground - m * 0.25]], 1.4, INK, 25);
      heart(fx - m * 0.005, ground - m * 0.14, m * 0.03 * pulse * (ch === 2 ? 1.2 : 1), 30);
      for (let q = 0; q < 4; q++) {
        const a = -0.6 + q * 0.4;
        pen([[fx + Math.cos(a) * m * 0.06, ground - m * 0.14 + Math.sin(a) * m * 0.06], [fx + Math.cos(a) * m * (0.08 + 0.04 * beat), ground - m * 0.14 + Math.sin(a) * m * (0.08 + 0.04 * beat)]], 1.4, RED, 40 + q);
      }
      // a foot taps on every beat
      pen([[fx + m * 0.04, ground], [fx + m * 0.09, ground - m * 0.015 * beat]], 2.2, INK, 45);
      if (ch === 2) {
        // critters peeking in from the margin, one more each bar; drum marks pulsing at the edge
        const peeks = Math.min(5, 1 + Math.floor(u * 6));
        for (let n = 0; n < peeks; n++) critter(w * 0.05 + (n % 2) * m * 0.03, h * (0.3 + n * 0.12), m * 0.035, 1000 + n * 20, n % 3);
        for (let q = 0; q < 3; q++) {
          const r = m * (0.04 + q * 0.03) * (1 + down);
          ctx.globalAlpha = 0.6 * down;
          pen(Array.from({ length: 13 }, (_, z) => [w * 0.06 + Math.cos(z / 12 * TAU) * r, h * 0.5 + Math.sin(z / 12 * TAU) * r]), 1.2, INK, 1100 + q);
          ctx.globalAlpha = 1;
        }
      }
    }

    if (ch === 3) {
      // the parade marches along the ruled lines
      const px = (n) => ((n * w * 0.16 + u * w * 0.5 + f.bar * m * 0.02) % (w * 1.4)) - w * 0.2;
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(px(2) + m * 0.04, ground - m * 0.07, 3); // close on the drummer
      if (ang === 2) view(w * 0.9, ground - m * 0.12, 2.6); // the ronin watching
      if (ang === 3) view(w * 0.5, ground - m * 0.03, 2.2); // low, the feet going by
      pen([[0, ground], [w, ground]], 1.8, INK, 3);
      for (let n = 0; n < 9; n++) critter(px(n), ground, m * (0.05 + 0.015 * rnd(n, 1)), n * 100, n % 3);
      walker(ctx, w * 0.9, ground, m * 0.06, INK);
      heart(w * 0.9, ground - m * 0.11, m * 0.024 * pulse, 70);
      // musical notes rising out of the parade, a new one on each beat
      for (let q = 0; q < 6; q++) {
        const age = (f.bar - Math.floor(f.bar) + q) / 6;
        ctx.fillStyle = INK;
        ctx.globalAlpha = 1 - age;
        ctx.font = `${m * 0.04}px Georgia, serif`;
        ctx.fillText('♪', px((f.n - q + 90) % 9), ground - m * (0.15 + age * 0.3));
        ctx.globalAlpha = 1;
      }
    }

    if (ch === 4) {
      // first person through the viewfinder, cut against the ronin shooting
      if (ang === 1 || ang === 3) {
        view(w * 0.5, ground - m * 0.1, 1.6);
        pen([[0, ground], [w, ground]], 1.8, INK, 4);
        for (let n = 0; n < 4; n++) critter(w * (0.12 + n * 0.12) + (f.bar * m * 0.01) % (w * 0.1), ground, m * 0.05, 400 + n * 40, n % 3);
        shooter(ctx, w * 0.72, ground, m * 0.07, INK, { dir: -1, flash: Math.exp(-6 * ((f.bar / 4) % 1)) * 0.5 });
      } else {
        pen([[0, ground], [w, ground]], 1.8, INK, 4);
        const pan = Math.sin(t * 0.4 + ang) * w * 0.06;
        for (let n = 0; n < 3; n++) critter(w * (0.35 + n * 0.15) + pan, ground, m * 0.09, 300 + n * 50 + ang * 7, (n + ang) % 3);
      }
    }

    if (ch === 5) {
      // the band marches off the right edge; the ronin, left behind, runs after it
      const lead = lerp(w * 0.5, w * 1.5, smooth(0, 0.7, u));
      const rx = lerp(w * 0.15, w * 0.95, smooth(0.25, 1, u));
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(rx, ground - m * 0.1, 2.6);
      if (ang === 2) view(lead, ground - m * 0.08, 1.8); // the band going
      if (ang === 3) view(rx + m * 0.05, ground - m * 0.02, 3.4); // running feet
      pen([[0, ground], [w * 1.6, ground]], 1.8, INK, 8);
      for (let n = 0; n < 6; n++) critter(lead + n * m * 0.13, ground, m * 0.045, 1200 + n * 40, n % 3);
      // the ronin runs, one stride per beat, leaning in, dust scribbles behind
      ctx.save();
      ctx.translate(rx, ground - Math.abs(Math.sin(bar * Math.PI)) * m * 0.02);
      ctx.rotate(0.18);
      walker(ctx, 0, 0, m * 0.07, INK);
      ctx.restore();
      heart(rx + m * 0.01, ground - m * 0.14, m * 0.03 * pulse * 1.2, 1300);
      for (let q = 0; q < 3; q++) scribble(rx - m * (0.08 + q * 0.05), ground - m * 0.02, m * 0.015 * (1 - q * 0.25) * (0.5 + beat), INK, 1310 + q * 10, 6);
      // the SUV still parked at the left, wanted
      suv(ctx, w * 0.05, ground, m * 0.04, 'rgb(31 58 147 / 0.12)', { glass: PAPER });
      outlineSUV(w * 0.05, ground, 0.04, 1350);
    }

    if (ch === 6) {
      // the chase. first person over the doodled wheel, cut against the SUV from outside
      if (ang % 2 === 0) {
        // the road: the ruled lines rushing toward us, the band ahead getting bigger
        const vx = w / 2, vy = h * 0.42;
        for (let q = -4; q <= 4; q++) pen([[vx + q * m * 0.02, vy], [vx + q * m * 0.35, h]], 1.2, 'rgb(90 140 200 / 0.6)', 1400 + q);
        for (let q = 0; q < 6; q++) {
          const z = ((q / 6 + t * 0.6) % 1), y = lerp(vy, h, z * z);
          pen([[vx, y], [vx, y + m * 0.04 * z]], 2 + 3 * z, INK, 1420 + q);
        }
        const near = lerp(1, 3, u);
        for (let n = 0; n < 4; n++) critter(vx + (n - 1.5) * m * 0.08 * near, vy + m * 0.05 * near, m * 0.03 * near, 1450 + n * 30, n % 3);
        // trees doodled at the roadside, rushing past
        for (let q = 0; q < 4; q++) {
          const z = ((q / 4 + t * 0.5) % 1), sd = q % 2 ? 1 : -1, x = vx + sd * lerp(m * 0.05, w * 0.7, z * z), y = lerp(vy, h * 0.9, z * z), s = m * 0.25 * z * z;
          pen([[x, y], [x, y - s]], 1.6, INK, 1440 + q);
          scribble(x, y - s, s * 0.35, INK, 1445 + q * 7, 8);
        }
        // dash, wheel and hands
        ctx.fillStyle = PAPER;
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        pen([[0, h * 0.78], [w, h * 0.76]], 2.2, INK, 1500);
        const wr = m * 0.24, wx = w * 0.4, wy = h * 0.93, steer = Math.sin(t * 2) * 0.12 + Math.sin(bar * Math.PI) * 0.05;
        pen(Array.from({ length: 25 }, (_, z) => [wx + Math.cos(z / 24 * TAU) * wr, wy + Math.sin(z / 24 * TAU) * wr * 0.55]), 3, INK, 1510, true);
        for (const d of [-1, 1]) {
          const a = Math.PI + (d > 0 ? Math.PI * 0.75 : Math.PI * 0.25) + steer;
          const hx = wx + Math.cos(a) * wr, hy = wy + Math.sin(a) * wr * 0.55;
          pen([[hx, hy], [hx + d * m * 0.04, hy + m * 0.03]], 8, INK, 1520 + d);
        }
        heart(w * 0.82, h * 0.88, m * 0.035 * pulse, 1530); // a heart drawn on the dash
      } else {
        const x = w * (ang === 1 ? 0.4 : 0.6);
        view(x, ground - m * 0.08, ang === 1 ? 1.3 : 2.4);
        pen([[-w, ground], [w * 2, ground]], 1.8, INK, 1600);
        const bump = Math.abs(Math.sin(bar * Math.PI)) * m * 0.01;
        suv(ctx, x, ground - bump, m * 0.05, 'rgb(31 58 147 / 0.14)', { glass: PAPER, spin: f.bar * 3 });
        outlineSUV(x, ground - bump, 0.05, 1610);
        walker(ctx, x + m * 0.04, ground - m * 0.12 - bump, m * 0.03, INK);
        for (let q = 0; q < 5; q++) pen([[x - m * (0.25 + q * 0.08), ground - m * (0.04 + q * 0.025)], [x - m * (0.35 + q * 0.08), ground - m * (0.04 + q * 0.025)]], 1.4, INK, 1620 + q);
        // ticks on the ground line streaming backward, a puff of exhaust on every beat
        for (let q = 0; q < 14; q++) {
          const gx = x - w + (((q * w) / 7 - t * m * 1.2) % (w * 2) + w * 2) % (w * 2);
          pen([[gx, ground + m * 0.01], [gx - m * 0.03, ground + m * 0.03]], 1.4, INK, 1630 + q);
        }
        scribble(x - m * 0.24 - (1 - beat) * m * 0.08, ground - m * 0.04, m * 0.025 * (0.3 + beat), INK, 1640, 8);
        for (let n = 0; n < 4; n++) critter(x + m * (0.4 + n * 0.12), ground, m * 0.04, 1650 + n * 30, n % 3);
      }
    }

    if (ch === 7) {
      // climax: dancing in the middle of the band; hearts multiplying
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(w * 0.5, ground - m * 0.12, 2.6, Math.sin(bar * Math.PI) * 0.03);
      if (ang === 2) view(w * 0.5, h * 0.5, 1.3, 0.08 * Math.sin(t));
      if (ang === 3) view(w * 0.3, ground - m * 0.05, 2.2);
      pen([[0, ground], [w, ground]], 1.8, INK, 5);
      for (let n = 0; n < 6; n++) critter(w * (0.12 + n * 0.16) + (n > 2 ? m * 0.12 : -m * 0.04), ground - Math.abs(Math.sin(bar * Math.PI + n)) * m * 0.02, m * 0.05, 600 + n * 40, n % 3);
      dancer(ctx, w * 0.5, ground, m * 0.07, INK, bar);
      const hearts = Math.floor(3 + u * 12);
      for (let n = 0; n < hearts; n++) {
        const a = rnd(n, 1) * TAU, r = m * (0.15 + rnd(n, 2) * 0.25);
        heart(w * 0.5 + Math.cos(a + f.bar * 0.12) * r, h * 0.42 + Math.sin(a + f.bar * 0.12) * r * 0.6, m * 0.018 * (1 + 0.4 * beat), 700 + n * 30, n % 2 === 0);
      }
    }

    if (ch === 8) {
      // the peak: everyone up on the SUV roof, the page filling with hearts, a big heart behind
      const x = w * 0.5;
      if (ang === 0) view(w / 2, h / 2, 1);
      if (ang === 1) view(x, ground - m * 0.25, 2.4, Math.sin(bar * Math.PI) * 0.04);
      if (ang === 2) view(w / 2, h / 2, 0.8);
      if (ang === 3) view(x + m * 0.05, ground - m * 0.28, 3.2);
      heart(w * 0.5, h * 0.45, m * 0.28 * (1 + 0.12 * beat * (0.5 + en)), 1700, false);
      const n2 = Math.floor(10 + u * 30);
      for (let n = 0; n < n2; n++) heart(rnd(n, 7) * w, rnd(n, 8) * h * 0.7 + Math.sin(f.bar * 0.5 + n) * m * 0.01, m * (0.012 + 0.01 * rnd(n, 9)) * (1 + 0.5 * beat), 1750 + n * 13, n % 3 === 0);
      pen([[0, ground], [w, ground]], 1.8, INK, 1800);
      const hop = Math.abs(Math.sin(bar * Math.PI)) * m * 0.01;
      suv(ctx, x, ground - hop, m * 0.05, 'rgb(31 58 147 / 0.14)', { glass: PAPER });
      outlineSUV(x, ground - hop, 0.05, 1810);
      for (let n = 0; n < 4; n++) critter(x - m * 0.17 + n * m * 0.06 + (n > 1 ? m * 0.07 : 0), ground - m * 0.2 - hop - Math.abs(Math.sin(bar * Math.PI + n)) * m * 0.02, m * 0.03, 1820 + n * 30, n % 3);
      dancer(ctx, x + m * 0.0, ground - m * 0.2 - hop, m * 0.035, INK, bar);
    }

    if (ch === 9) {
      // everyone piles on the roof; the SUV drives right and off the page edge; the page is quiet again
      pen([[0, ground], [w, ground]], 1.8, INK, 6);
      const x = lerp(w * 0.3, w * 1.3, smooth(0.05, 0.7, u));
      if (ang === 1 && u < 0.6) view(x, ground - m * 0.12, 2.2);
      suv(ctx, x, ground - Math.abs(Math.sin(bar * Math.PI)) * m * 0.006, m * 0.05, 'rgb(31 58 147 / 0.14)', { glass: PAPER, spin: f.bar * 3 });
      outlineSUV(x, ground, 0.05, 800);
      for (let n = 0; n < 4; n++) critter(x - m * 0.17 + n * m * 0.06, ground - m * 0.2, m * 0.03, 820 + n * 30, n % 3);
      walker(ctx, x + m * 0.07, ground - m * 0.2, m * 0.035, INK);
      heart(x + m * 0.07, ground - m * 0.27, m * 0.014 * pulse, 900);
      const pts = [];
      for (let q = 0; q < 20; q++) pts.push([x - m * 0.25 - q * m * 0.04, ground - m * 0.02 + Math.sin(q * 1.3 + t * 4) * m * 0.015]);
      pen(pts, 1.4, INK, 950);
      // left behind on the page: one small heart, still beating, slower now
      if (u > 0.6) {
        const s9 = m * 0.12 * smooth(0.6, 0.75, u) * (1 + 0.1 * beat);
        heart(w * 0.5, h * 0.42, s9, 990);
        scribble(w * 0.5, h * 0.42, s9 * 0.7, RED, 995, 20);
        // the pen signs off underneath, one dash per beat
        const dashes = Math.min(12, Math.floor((u - 0.65) * 4 * 60));
        for (let q = 0; q < dashes; q++) pen([[w * 0.38 + q * m * 0.04, h * 0.62], [w * 0.38 + q * m * 0.04 + m * 0.025, h * 0.62 + Math.sin(q) * m * 0.01]], 1.6, INK, 960 + q);
      }
    }
    ctx.restore();

    if (ch === 4 && ang % 2 === 0) {
      // the viewfinder mask over the band: the camera body around the frame, own fingers on the lens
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
      ctx.arc(w / 2, fy + fh / 2, m * (0.06 + 0.015 * beat), 0, TAU);
      ctx.stroke();
      for (let q = 0; q < 3; q++) pen([[w * (0.42 + q * 0.06), h], [w * (0.43 + q * 0.06), fy + fh + m * 0.05]], 6, PAPER, 520 + q);
      // click once a bar: a soft paper-white blink, never a hard strobe
      const click = Math.exp(-((f.bar / 4) % 1) * 14);
      if (click > 0.3) {
        ctx.fillStyle = `rgb(255 255 255 / ${Math.min(0.45, (click - 0.3) * 0.65)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    // a page-turn wipe on each new phrase: a sheet of paper sweeps across with its curled edge
    const k16 = f.bar - phrase.i * 16;
    if (ch > 0 && k16 < 0.75) {
      const e = k16 / 0.75, edge = lerp(w * 1.1, -w * 0.2, e);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.moveTo(edge, 0);
      ctx.quadraticCurveTo(edge - m * 0.15, h * 0.5, edge, h);
      ctx.lineTo(Math.min(w, edge + w * 0.25), h);
      ctx.lineTo(Math.min(w, edge + w * 0.25), 0);
      ctx.fill();
      pen([[edge, 0], [edge - m * 0.075, h * 0.5], [edge, h]], 2, INK, 2000);
    }
  },
};
