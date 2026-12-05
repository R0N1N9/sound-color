// Only Fan — Jonna Fraser. Self-belief without an audience: you back yourself first.
// STYLE: a stained-glass window, jewel panes held in black lead, lit from behind.
// STORY: nobody turns up, so the ronin walks, takes an empty stage, dances to empty seats,
// drives on, takes their own portrait in a mirror, and pane by pane the whole window
// catches around them until it is a rose window of colour; dawn by the SUV after.
//   0 a dark window, a few panes catching (title)   1 night street, walking alone
//   2 an empty stage, empty seats                     3 dancing in the one lit pane
//   4 driving into a crimson dusk                     5 a self-portrait in the mirror
//   6 the panes catch, one by one, on the beat        7 champagne drops rising
//   8 the rose window, all of it lit (climax)         9 dawn, sitting by the SUV
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, clamp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.88];
const HEAT = [0.3, 0.4, 0.45, 0.6, 0.55, 0.6, 0.75, 0.85, 1, 0.45];
const RUN = [16, 16, 16, 8, 16, 8, 8, 8, 4, 16];
// framings per chapter, cycled on the music
const FRAMES = [
  ['wide', 'pane', 'wide'],
  ['wide', 'close', 'seats', 'feet'],
  ['wide', 'reverse', 'close'],
  ['wide', 'close', 'feet', 'low'],
  ['wheel', 'side', 'hands'],
  ['wide', 'finder', 'close'],
  ['wide', 'panes', 'close', 'feet'],
  ['wide', 'close', 'up'],
  ['wide', 'close', 'feet', 'halo', 'spin'],
  ['wide', 'close', 'car'],
];
const LEAD = '#0c0a08';
const COLS = 15, ROWS = 9;
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#fbf6ea', accent: '#e8b64a', scrim: '#120d08' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1)', type: 'serif', kick: 0.5 },
  acts: [
    act(1, 'Nobody came to watch. Walk anyway.'),
    act(2, 'An empty room is still a stage.'),
    act(3, 'No crowd, no cheering. Dance like there is one.'),
    act(4, 'Self-made, self-driven, sure of it.'),
    act(5, 'The first face to believe in is your own.'),
    act(6, 'Say it enough and the light starts to answer.'),
    act(7, 'Good things rise on their own.'),
    act(8, 'Every pane lit, and you did that.'),
    act(9, 'Be the first one to believe it. Then rest.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const down = f.down ?? 0, energy = f.energy ?? 0.7, len = f.len ?? 190, bpm = f.bpm ?? 117.5;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * energy);
    const run = every(f, RUN[ch]);
    const startBeat = (MARKS[ch] * len * bpm) / 60;
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const FR = FRAMES[ch], view = FR[li % FR.length];
    const chBeats = Math.max(0, bar - startBeat); // beats since the chapter began
    const chSec = (chBeats * 60) / bpm;
    const bob = bounce(f); // 0 on the beat, 1 between

    // the window: a pointed arch inside a stone wall
    const ax = w * 0.08, aw = w * 0.84, ay = h * 0.06, ah = h * 0.9;
    const ground = ay + ah * 0.78;
    const arch = () => {
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + ah * 0.32);
      ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay);
      ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + ah * 0.32);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.closePath();
    };

    // which glass is in the window this chapter (the side shot of the drive is a road scene)
    const scene = ['dark', 'street', 'stage', 'dance', view === 'side' ? 'road' : 'dusk', 'mirror', 'catch', 'rise', 'rose', 'dawn'][ch];
    const flick = (n) => (rnd(n, f.n ?? Math.floor(bar)) < 0.25 ? beat * heat : 0); // panes that flare on this beat

    // the colour of the glass at a point; second value is how lit it is
    const colourAt = (x, y, n) => {
      const nx = x / w, ny = y / h, r = rnd(n, 7);
      if (scene === 'dark') {
        const lit = rnd(n, Math.floor(bar / 2)) < 0.08 + 0.25 * u;
        return [lit ? (r < 0.5 ? '#e8a23a' : '#c2402e') : (r < 0.5 ? '#1b2c5a' : '#2a1f48'), lit ? 0.9 : 0.22 + flick(n) * 0.4];
      }
      if (scene === 'street') {
        if (Math.hypot(nx - 0.72, ny - 0.24) < 0.09) return ['#f4e3a1', 0.9 + 0.1 * beat];
        if (Math.abs(nx - 0.2) < 0.03 && ny < 0.72 && ny > 0.3) return ['#e0c070', rnd(3, Math.floor(t * 7)) < 0.15 ? 0.3 : 0.75]; // a stuttering streetlamp
        if (ny < 0.7) return [r < 0.6 ? '#16285c' : r < 0.85 ? '#22387a' : '#3a2a6a', 0.42 + flick(n) * 0.3];
        return [r < 0.5 ? '#3a2e26' : '#2b2420', 0.35];
      }
      if (scene === 'stage') {
        const cone = Math.abs(nx - 0.5) < 0.05 + ny * 0.16 && ny < 0.8;
        if (cone) return [r < 0.5 ? '#f2d27a' : '#f7e3a0', 0.75 + 0.25 * beat * heat];
        if (ny > 0.8) return [r < 0.5 ? '#3a2018' : '#4a2a1c', 0.4];
        return [r < 0.5 ? '#4a1530' : '#2a1028', 0.22 + flick(n) * 0.3];
      }
      if (scene === 'dance') {
        const d = Math.hypot(nx - 0.5, (ny - 0.6) * 1.4);
        const ring = Math.abs(d - (bar % 1) * 0.6) < 0.06; // a ring of light rolls out from the dancer on each beat
        if (d < 0.22) return [r < 0.5 ? '#f2c14e' : '#f7d77e', 0.9 + 0.1 * beat];
        return [r < 0.5 ? '#3a1d4f' : '#24183a', 0.22 + (ring ? 0.5 * heat * (1 - (bar % 1)) : 0) + flick(n) * 0.2];
      }
      if (scene === 'dusk' || scene === 'road') {
        const band = ny + 0.04 * Math.sin(nx * 9 + t);
        if (band < 0.25) return ['#6a1530', 0.6];
        if (band < 0.45) return [r < 0.5 ? '#c2402e' : '#d9653a', 0.8 + 0.15 * beat * heat];
        if (band < 0.5) return [r < 0.5 ? '#e89a5a' : '#f2bd74', 0.85];
        if (scene === 'dusk' && Math.abs(nx - 0.5) < (ny - 0.5) * 0.9) return [Math.abs(nx - 0.5) < 0.012 + (ny - 0.5) * 0.03 && (ny * 12 + bar * 0.5) % 1 < 0.5 ? '#f2d27a' : '#3a3030', 0.5];
        if (scene === 'road' && ny > 0.7 && ny < 0.82) return [((nx * 6 - bar * 0.5) % 1 + 1) % 1 < 0.4 && Math.abs(ny - 0.76) < 0.03 ? '#f2d27a' : '#3a3030', 0.5];
        return [r < 0.5 ? '#2a2120' : '#1d1817', 0.35];
      }
      if (scene === 'mirror') {
        const inMirror = Math.hypot((nx - 0.66) * 1.2, ny - 0.5) < 0.3;
        if (inMirror) return [r < 0.5 ? '#b9c6e0' : '#d6deef', 0.7 + 0.3 * down];
        return [r < 0.5 ? '#1f3a5a' : '#2a2a4a', 0.3 + flick(n) * 0.3];
      }
      if (scene === 'catch') {
        // panes light in order out from the figure, one more ring each beat
        const order = Math.hypot(nx - 0.5, (ny - 0.62) * 1.3) * 22 + r * 3;
        const jewels = ['#c2402e', '#1f4fa0', '#e8a23a', '#2e7a52', '#7a2f8a', '#f2d27a'];
        const on = order < chBeats * 0.6;
        const fresh = on && order > chBeats * 0.6 - 1.2;
        return [on ? jewels[n % 6] : '#1a1626', on ? 0.75 + (fresh ? 0.25 : 0) + 0.1 * beat : 0.18];
      }
      if (scene === 'rise') {
        const top = 1 - ny;
        return [r < 0.4 ? '#f3e6c4' : r < 0.75 ? '#e9cf8e' : '#d9b46a', 0.55 + 0.35 * top * smooth(0, 0.8, u) + flick(n) * 0.3];
      }
      if (scene === 'dawn') {
        if (Math.hypot(nx - 0.3, ny - 0.62) < 0.08 * (0.6 + u)) return ['#fff0c0', 1];
        if (ny < 0.66) return [mix(r < 0.5 ? '#f2b8a8' : '#e8c8d8', '#a8c0e0', clamp(1 - ny * 1.6)), 0.6 + 0.2 * u];
        return [r < 0.5 ? '#4a3a30' : '#3a2e28', 0.4];
      }
      // rose window: rings of jewel colour around the centre, turning a notch every beat
      const a = Math.atan2(ny - 0.46, nx - 0.5), d = Math.hypot(nx - 0.5, (ny - 0.46) * 1.2);
      const ring = Math.floor(d * 9), seg = Math.floor(((a + Math.PI) / TAU) * 12 + Math.floor(bar) * (ring % 2 ? 1 : -1));
      const jewels = ['#c2402e', '#1f4fa0', '#e8a23a', '#2e7a52', '#7a2f8a', '#f2d27a'];
      return [jewels[(ring + seg + 1200) % 6], 0.7 + 0.3 * beat * (ring < 5 ? 1 : 0.6)];
    };

    // camera: where the frame is centred (window coords 0..1) and how close
    const fig = { x: 0.5, y: 0.6, s: 0.07 }; // the ronin, for close-ups
    if (ch === 1) fig.x = 0.28 + 0.4 * u;
    if (ch === 2) { fig.x = lerp(0.3, 0.5, smooth(0, 0.5, u)); fig.y = 0.55; }
    if (ch === 5) fig.x = 0.4;
    if (ch === 9) fig.x = 0.42;
    const figHead = ch === 8 ? (ay + ah * 0.46) / h : (ground - fig.s * m * 1.8) / h;
    let cam = { z: 1, x: 0.5, y: 0.5, r: 0 };
    if (view === 'wide') cam = { z: 1 + 0.05 * run.u, x: 0.5, y: 0.5, r: 0 };
    if (view === 'pane') cam = { z: 2.2 + 0.2 * run.u, x: 0.2 + 0.6 * rnd(run.i, 2), y: 0.25 + 0.4 * rnd(run.i, 3), r: 0 };
    if (view === 'close') cam = { z: 2.3 + 0.2 * run.u, x: fig.x, y: figHead + 0.02, r: 0 };
    if (view === 'seats') cam = { z: 2.6, x: lerp(0.62, 0.78, run.u), y: 0.72, r: 0 };
    if (view === 'reverse') cam = { z: 1.15, x: 0.5, y: 0.55, r: 0 };
    if (view === 'low') cam = { z: 1.6, x: 0.5, y: lerp(0.55, 0.45, run.u), r: -0.06 };
    if (view === 'hands') cam = { z: 1.8, x: 0.45, y: 0.72, r: 0 };
    if (view === 'side') cam = { z: 1.3, x: lerp(0.45, 0.55, run.u), y: 0.62, r: 0 };
    if (view === 'finder') cam = { z: 1.9, x: 0.66, y: 0.52, r: 0 };
    if (view === 'panes') cam = { z: 2.4, x: 0.3 + 0.4 * rnd(run.i, 5), y: 0.35, r: 0 };
    if (view === 'up') cam = { z: 1.8, x: 0.5, y: lerp(0.7, 0.25, run.u), r: 0 };
    if (view === 'halo') cam = { z: 2.1 - 0.3 * run.u, x: 0.5, y: 0.47, r: 0 };
    if (view === 'spin') cam = { z: 1.4, x: 0.5, y: 0.47, r: Math.sin(run.u * Math.PI) * 0.12 };
    if (view === 'car') cam = { z: 2.1, x: 0.22, y: 0.68, r: 0 };
    if (view === 'feet' || view === 'wheel') cam = { z: 1.3, x: 0.5, y: view === 'feet' ? 0.62 : 0.4, r: 0 };
    const punch = 1 + 0.04 * down * heat;
    cam.x += (Math.sin(t * 0.37) * 0.012) / cam.z;
    cam.y += (Math.cos(t * 0.29) * 0.01 + (1 - bob) * 0.004 * heat) / cam.z;

    ctx.fillStyle = '#16120e';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.z * punch, cam.z * punch);
    ctx.rotate(cam.r);
    ctx.translate(-cam.x * w, -cam.y * h);

    // the stone around the window
    ctx.fillStyle = '#211b15';
    ctx.fillRect(-w, -h, w * 3, h * 3);
    ctx.save();
    arch();
    ctx.clip();
    // panes: a jittered grid, each a piece of glass with its own sheen
    const pt = (i, j) => [
      ax + (i / COLS) * aw + (i % COLS ? (rnd(i * 31 + j, 1) - 0.5) * aw / COLS * 0.6 : 0),
      ay + (j / ROWS) * ah + (j % ROWS ? (rnd(i * 31 + j, 2) - 0.5) * ah / ROWS * 0.6 : 0),
    ];
    for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
      const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
      const [col, lit] = colourAt(cx, cy, i * 37 + j);
      const g = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
      g.addColorStop(0, mix(col, '#ffffff', 0.25 * Math.min(1, lit)));
      g.addColorStop(1, mix(col, '#000000', clamp(0.75 - 0.6 * lit)));
      ctx.fillStyle = g;
      ctx.beginPath();
      q.forEach(([x, y], k) => ctx[k ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = m * 0.009;
      ctx.stroke();
    }

    // ---------- the figures: leaded silhouettes laid over the glass ----------
    const s = fig.s * m;
    const pov = view === 'feet'; // first person: the ronin is the camera
    const stepX = (x0, perBeat) => x0 + perBeat * (Math.floor(bar) + smooth(0, 0.5, bar % 1)); // a step lands on each beat
    if (ch === 0) {
      // far down in one corner, the ronin stands at the foot of the dark window
      walker(ctx, w * 0.5, ground + m * 0.05, s * 0.8, LEAD);
    }
    if (ch === 1) {
      suv(ctx, w * 0.14, ground, m * 0.03, LEAD, { glass: '#22387a' });
      if (!pov) walker(ctx, w * fig.x, ground - (1 - bob) * m * 0.006, s, LEAD);
      for (let n = 0; n < 6; n++) { // empty seats: nobody came
        ctx.fillStyle = LEAD;
        ctx.fillRect(w * (0.6 + n * 0.045), ground - m * 0.05, m * 0.03, m * 0.05);
        ctx.fillRect(w * (0.6 + n * 0.045), ground - m * 0.09, m * 0.008, m * 0.04);
      }
    }
    if (ch === 2) {
      ctx.fillStyle = LEAD; // the stage boards
      ctx.fillRect(ax, ground, aw, m * 0.02);
      if (view === 'reverse') {
        // from behind the ronin: the back of the hat big in the foreground, empty rows beyond
        for (let row = 0; row < 3; row++) for (let n = 0; n < 12; n++) {
          const sx = w * (0.15 + n * 0.065) + row * m * 0.02, sy = ground - m * (0.25 - row * 0.07);
          ctx.fillRect(sx, sy, m * 0.035, m * 0.03);
          ctx.fillRect(sx, sy - m * 0.04, m * 0.008, m * 0.04);
        }
        walker(ctx, w * 0.5, h * 1.25 - (1 - bob) * m * 0.01, m * 0.22, LEAD);
      } else {
        walker(ctx, w * fig.x, ground - (1 - bob) * m * 0.005 * (u < 0.5 ? 1 : 0.3), s, LEAD);
        for (let row = 0; row < 2; row++) for (let n = 0; n < 9; n++) {
          const sx = w * (0.12 + n * 0.09), sy = ay + ah * 0.96 - row * m * 0.05;
          ctx.fillRect(sx, sy - m * 0.03, m * 0.04, m * 0.03);
        }
      }
    }
    if ((ch === 3 || ch === 6) && !pov) dancer(ctx, w * 0.5, ground + m * 0.04, m * 0.11, LEAD, bar);
    if (ch === 4 && view === 'side') {
      suv(ctx, w * 0.5 + Math.sin(t * 0.6) * m * 0.02, ground - (1 - bob) * m * 0.004, m * 0.045, LEAD, { glass: '#d9653a', spin: bar * 2, lights: 1, lamp: '#f2d27a' });
    }
    if (ch === 5) {
      // the ronin raises the camera at their own reflection; the flash fires on the bar
      shooter(ctx, w * fig.x, ground, s, LEAD, { dir: 1, flash: down * 0.8 });
      ctx.save();
      ctx.globalAlpha = 0.65;
      shooter(ctx, w * 0.74, ground - m * 0.02, s * 0.9, '#2e3850', { dir: -1, flash: down * 0.5 });
      ctx.restore();
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = m * 0.016;
      ctx.beginPath();
      ctx.ellipse(w * 0.66, h * 0.5, w * 0.17, h * 0.3, 0, 0, TAU);
      ctx.stroke();
    }
    if (ch === 7) {
      // drops of champagne, rising instead of falling, a new burst on every bar
      for (let n = 0; n < 46; n++) {
        const life = (bar * (0.05 + 0.05 * rnd(n, 1)) + rnd(n, 2)) % 1;
        const x = ax + aw * (0.1 + 0.8 * rnd(n, 3)) + Math.sin(t * 2 + n) * m * 0.01, y = ay + ah * (0.95 - life * 0.95);
        ctx.fillStyle = mix('#fff4cf', '#f2d27a', rnd(n, 4));
        ctx.strokeStyle = LEAD;
        ctx.lineWidth = m * 0.004;
        const sz = 1 + 0.4 * beat * (n % 3 === 0);
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.012 * sz, m * 0.018 * sz, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      // arms up, walking forward into the rising light
      dancer(ctx, w * 0.5, ground + m * 0.05, m * 0.085, LEAD, Math.floor(bar / 2) * 2 + 0.5 * bob);
    }
    if (ch === 8) {
      ctx.strokeStyle = mix('#f7e3a0', '#ffffff', beat * 0.5);
      ctx.lineWidth = m * 0.012 * (1 + 0.5 * beat);
      ctx.beginPath();
      ctx.arc(w * 0.5, ay + ah * 0.46 - m * 0.05, m * (0.075 + 0.02 * down), 0, TAU);
      ctx.stroke();
      if (view === 'halo' || view === 'wide') walker(ctx, w * 0.5, ay + ah * 0.46 + m * 0.17 - (1 - bob) * m * 0.006, m * 0.075, LEAD);
      else if (!pov) dancer(ctx, w * 0.5, ay + ah * 0.46 + m * 0.2, m * 0.085, LEAD, bar);
    }
    if (ch === 9) {
      suv(ctx, w * 0.24, ground, m * 0.035, LEAD, { glass: '#f2b8a8', open: 1 });
      ctx.save(); // sitting on the sill of the open tailgate, nodding along
      ctx.translate(w * fig.x, ground);
      ctx.scale(1, 0.72);
      ctx.rotate(Math.sin(bar * Math.PI) * 0.03);
      walker(ctx, 0, 0, s * 0.9, LEAD);
      ctx.restore();
    }
    ctx.restore();

    // the stone frame and the lead around it
    arch();
    ctx.strokeStyle = '#2a241d';
    ctx.lineWidth = m * 0.03;
    ctx.stroke();
    ctx.strokeStyle = LEAD;
    ctx.lineWidth = m * 0.012;
    ctx.stroke();
    // light through the glass falls on the sill
    ctx.fillStyle = `rgb(255 220 150 / ${0.05 + 0.07 * beat * heat})`;
    ctx.fillRect(ax - w, ay + ah, aw + w * 2, h);
    ctx.restore();

    // ---------- first person, in lead, over the glass ----------
    if (view === 'wheel' || view === 'hands') {
      // through the ronin's own eyes: dash, the wheel and both hands, tapping on the beat
      const z = view === 'hands' ? 1.5 : 1;
      const sway = Math.sin(t * 0.7) * 0.05;
      ctx.save();
      ctx.translate(w / 2, h);
      ctx.scale(z, z);
      ctx.translate(-w / 2, -h);
      ctx.fillStyle = LEAD;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.74);
      ctx.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + sx * w * 0.5, 0);
        ctx.lineTo(w * 0.5 + sx * w * 0.42, 0);
        ctx.lineTo(w * 0.5 + sx * w * 0.47, h * 0.74);
        ctx.lineTo(w * 0.5 + sx * w * 0.5, h * 0.74);
        ctx.fill();
      }
      // the dash lights, cut from amber glass, pulse on the beat
      for (let n = 0; n < 3; n++) {
        ctx.fillStyle = mix('#7a4a1a', '#f2bd74', beat * 0.8);
        ctx.beginPath();
        ctx.arc(w * (0.62 + n * 0.05), h * 0.8, m * 0.018, 0, TAU);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(w * 0.42, h * 0.98);
      ctx.rotate(sway);
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.3, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      for (const sx of [-1, 1]) { // the hands on the wheel, fingers drumming on the beat
        const tap = sx > 0 ? (1 - bob) * m * 0.012 : 0;
        ctx.save();
        ctx.translate(sx * m * 0.25, -m * 0.17 - tap);
        ctx.rotate(sx * 0.6);
        ctx.fillStyle = '#5a3a2a';
        ctx.strokeStyle = LEAD;
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.04, m * 0.055, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        for (let k = 0; k < 4; k++) { // knuckles, a lead line each
          ctx.beginPath();
          ctx.moveTo(-m * 0.03 + k * m * 0.02, -m * 0.045);
          ctx.lineTo(-m * 0.03 + k * m * 0.02, -m * 0.015);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      ctx.restore();
    }
    if (view === 'feet') {
      // looking down: the ronin's own feet stepping on the lit floor, one step per beat
      const left = Math.floor(bar) % 2 === 0;
      for (const sx of [-1, 1]) {
        const up = (sx < 0) === left ? (1 - bob) * 0.06 : 0;
        const fx = w * 0.5 + sx * m * 0.22, fy = h * (0.74 - up);
        ctx.fillStyle = LEAD;
        ctx.beginPath(); // the leg, from below the frame
        ctx.moveTo(fx - m * 0.11, h);
        ctx.lineTo(fx - m * 0.075, fy + m * 0.06);
        ctx.lineTo(fx + m * 0.075, fy + m * 0.06);
        ctx.lineTo(fx + m * 0.11, h);
        ctx.fill();
        ctx.beginPath(); // the shoe, toe up the frame
        ctx.ellipse(fx, fy, m * 0.09, m * 0.16, sx * 0.08, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = mix('#5a4a38', '#f2d27a', beat * 0.6);
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.ellipse(fx, fy - m * 0.02, m * 0.06, m * 0.11, sx * 0.08, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
    if (view === 'finder') {
      // through the viewfinder: brackets, a focus mark that snaps on the bar
      ctx.strokeStyle = 'rgb(255 255 255 / 0.75)';
      ctx.lineWidth = 2;
      const c = m * 0.06;
      for (const [ex, ey] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        const x = w * (0.12 + 0.76 * ex), y = h * (0.12 + 0.76 * ey);
        ctx.beginPath();
        ctx.moveTo(x, y + (ey ? -c : c));
        ctx.lineTo(x, y);
        ctx.lineTo(x + (ex ? -c : c), y);
        ctx.stroke();
      }
      const r = m * (0.05 + 0.05 * (1 - (bar % 4) / 4));
      ctx.strokeRect(w / 2 - r, h / 2 - r, r * 2, r * 2);
      ctx.fillStyle = 'rgb(0 0 0 / 0.85)';
      ctx.fillRect(0, 0, w, h * 0.06);
      ctx.fillRect(0, h * 0.94, w, h * 0.06);
    }

    // a soft gold flash as each chapter opens, and a sweep of lead on every cut
    const open = Math.exp(-chSec * 3);
    if (ch > 0 && open > 0.02) {
      ctx.fillStyle = `rgb(255 225 160 / ${0.4 * open})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (run.hit > 0.05 && chBeats > 1) {
      const x = (1 - run.hit) * w * 1.4 - w * 0.2;
      ctx.fillStyle = LEAD;
      ctx.globalAlpha = run.hit * 0.8;
      ctx.fillRect(x, 0, m * 0.05, h);
      ctx.globalAlpha = 1;
    }
  },
};
