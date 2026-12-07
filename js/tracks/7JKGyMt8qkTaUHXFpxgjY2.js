// Après Minuit (feat. Tiakola) — Wizkid, Tiakola. Wired and exhausted: the night gets stranger,
// seductive and frightening at once.
// STYLE: shadow-puppet theatre. A warm backlit cloth screen in a wooden frame, everything a jointed
// black puppet on visible rods with cut-out holes, soft-edged where it sits further from the cloth.
// The lamp behind the screen is a hot spot that swings on the beat, so every shadow sways with it.
// STORY: sleep stops coming. He lies down and gets up, again and again, while a clock crawls past
// midnight, one, two, three. He paces, drinks water, sits on the tailgate under a moon. The lamp
// swings wider and the shadows stop matching what casts them: a chair's shadow stretches, his own
// lags a beat behind, then moves when he does not. Shadows peel off the wall and lean in. At the
// darkest hour his shadow stands up by itself and opens two white eyes. Grey dawn; he has not
// slept; the shadow is still there.
//   0 the lamp is lit, the puppet is raised (title)   1 lying down, getting up, again
//   2 the clock crawls past midnight                  3 pacing, a glass of water
//   4 outside on the tailgate, a moon                 5 the chair's shadow stretches
//   6 his shadow lags a beat behind                   7 it moves alone; shadows lean in, whispering
//   8 the darkest hour: the shadow stands up, eyes open (climax)
//   9 grey dawn, no sleep, the shadow still there
import { rnd, mix, suv, soul, hat, demon, TAU, smooth, lerp, clamp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.62, 0.73, 0.88];
const NIGHT = [0.1, 0.15, 0.25, 0.35, 0.5, 0.55, 0.65, 0.8, 1, 0.55]; // how far the dark has closed in
const SWING = [0.03, 0.04, 0.05, 0.07, 0.08, 0.12, 0.16, 0.2, 0.26, 0.04]; // how wide the lamp swings
const HOURS = [11.7, 11.8, 12, 13, 14, 14.6, 15, 15.4, 16, 17.7, 18.2]; // the clock at each chapter start
const RUN = [8, 8, 8, 4, 8, 8, 4, 4, 4, 8];
const FRAMES = [
  ['wide', 'lamp', 'close'],
  ['wide', 'close', 'clock', 'low'],
  ['clock', 'wide', 'hands', 'close'],
  ['wide', 'pov', 'close', 'feet', 'wide', 'low'],
  ['wide', 'moon', 'pov', 'close'],
  ['wide', 'chair', 'close', 'low'],
  ['wide', 'shadow', 'pov', 'close', 'feet', 'low'],
  ['wide', 'close', 'shadow', 'low', 'lamp', 'wide', 'whisper'],
  ['wide', 'eyes', 'close', 'pov', 'low', 'two'],
  ['wide', 'close', 'eyes', 'clock'],
];
const INK = '#0b0706', CLOTH = '#f9e1ae', SHADE = '#4a2f47', ROD = 'rgb(38 22 16 / 0.8)';
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });
const tri = (x) => 1 - Math.abs(2 * (x - Math.floor(x)) - 1);

// ---------- the puppets ----------
// where a puppet's local point lands once it is tipped, flipped and squashed
const at = (pl, lx, ly) => {
  const x = lx * pl.dir, y = ly * pl.sy, c = Math.cos(pl.ang), s = Math.sin(pl.ang);
  return [pl.X + x * c - y * s, pl.Y + x * s + y * c];
};

// The man as a jointed puppet: kit.soul, plus feet, a pinned two-piece arm, cut-out holes and rods.
function man(ctx, pl, s, st, col, crisp, rodEnd) {
  const a = st.arm || 0;
  const el = [lerp(0.55, 0.8, a) * s, lerp(-1.5, -1.95, a) * s], hd = [lerp(0.66, 0.5, a) * s, lerp(-0.8, -2.62, a) * s];
  if (crisp) { // the rods first, so the puppet sits on them
    ctx.strokeStyle = ROD;
    ctx.lineWidth = Math.max(1, s * 0.055);
    ctx.lineCap = 'round';
    const b = at(pl, 0, -1.3 * s), g = at(pl, hd[0], hd[1]);
    ctx.beginPath();
    ctx.moveTo(b[0], b[1]);
    ctx.lineTo(b[0] - s * 0.25, rodEnd);
    ctx.moveTo(g[0], g[1]);
    ctx.lineTo(g[0] + pl.dir * s * 0.5, rodEnd);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(pl.X, pl.Y);
  ctx.rotate(pl.ang);
  ctx.scale(pl.dir, pl.sy);
  ctx.fillStyle = ctx.strokeStyle = col;
  if ((st.lie || 0) < 0.5) for (const k of [0, 1]) { // feet, stepping when he walks
    const ph = Math.PI * st.step + k * Math.PI;
    const up = st.walk ? Math.max(0, Math.sin(ph)) * 0.2 * s : 0;
    ctx.beginPath();
    ctx.ellipse((k ? 0.34 : -0.22) * s + (st.walk ? Math.cos(ph) * 0.22 * s : 0), 0.03 * s - up, 0.27 * s, 0.1 * s, 0, 0, TAU);
    ctx.fill();
  }
  soul(ctx, 0, 0, s, col, { hat: 1, split: 0 });
  ctx.lineWidth = Math.max(1, s * 0.16); // the arm: shoulder, elbow, hand
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0.2 * s, -2.25 * s);
  ctx.lineTo(el[0], el[1]);
  ctx.lineTo(hd[0], hd[1]);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hd[0], hd[1], 0.13 * s, 0, TAU);
  ctx.fill();
  if (st.glass) { // a glass in the hand: an outline, the cloth showing through
    ctx.lineWidth = Math.max(1, s * 0.07);
    ctx.beginPath();
    ctx.moveTo(hd[0] + 0.06 * s, hd[1] - 0.42 * s);
    ctx.lineTo(hd[0] + 0.12 * s, hd[1] + 0.05 * s);
    ctx.lineTo(hd[0] + 0.4 * s, hd[1] + 0.05 * s);
    ctx.lineTo(hd[0] + 0.46 * s, hd[1] - 0.42 * s);
    ctx.stroke();
  }
  if (crisp) { // holes punched in the hide: joint pins, a hem, a seam on the hat
    ctx.fillStyle = 'rgb(250 226 176 / 0.9)';
    const hole = (x, y, r) => { ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, TAU); ctx.fill(); };
    hole(0.2, -2.25, 0.06);
    ctx.beginPath(); ctx.arc(el[0], el[1], 0.05 * s, 0, TAU); ctx.fill();
    for (let k = 0; k < 5; k++) hole(-0.42 + k * 0.21, -0.3, 0.05);
    for (let k = 0; k < 3; k++) { // diamonds down the cloak
      const y = (-2.0 + k * 0.5) * s, r = 0.09 * s;
      ctx.beginPath();
      ctx.moveTo(-0.08 * s, y - r); ctx.lineTo(-0.08 * s + r * 0.7, y); ctx.lineTo(-0.08 * s, y + r); ctx.lineTo(-0.08 * s - r * 0.7, y);
      ctx.fill();
    }
    for (let k = -2; k <= 2; k++) hole(k * 0.3, -2.82 - (2 - Math.abs(k)) * 0.03, 0.035);
  }
  ctx.restore();
}

function clock(ctx, X, Y, r, hrs, bar, col, crisp, top) {
  ctx.fillStyle = ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  if (crisp) { // hung from above on a rod
    ctx.strokeStyle = ROD;
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.beginPath(); ctx.moveTo(X, Y - r); ctx.lineTo(X, top); ctx.stroke();
    ctx.strokeStyle = col;
  }
  ctx.beginPath(); // the case: a round head on a waisted box
  ctx.arc(X, Y, r * 1.22, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(X - r * 0.75, Y + r * 0.8); ctx.lineTo(X + r * 0.75, Y + r * 0.8);
  ctx.lineTo(X + r * 0.55, Y + r * 1.7); ctx.lineTo(X - r * 0.55, Y + r * 1.7);
  ctx.fill();
  ctx.beginPath(); // roof
  ctx.moveTo(X - r * 1.1, Y - r * 0.9); ctx.lineTo(X, Y - r * 1.75); ctx.lineTo(X + r * 1.1, Y - r * 0.9);
  ctx.fill();
  const sw = Math.sin(Math.PI * bar) * 0.42; // the pendulum, one swing a beat
  ctx.lineWidth = Math.max(1, r * 0.09);
  ctx.beginPath(); ctx.moveTo(X, Y + r * 1.6); ctx.lineTo(X + Math.sin(sw) * r * 1.5, Y + r * 1.6 + Math.cos(sw) * r * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(X + Math.sin(sw) * r * 1.5, Y + r * 1.6 + Math.cos(sw) * r * 1.5, r * 0.3, 0, TAU); ctx.fill();
  if (!crisp) return;
  ctx.fillStyle = 'rgb(251 230 184 / 0.95)'; // the face, cut out of the hide
  ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = col;
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU, r0 = k % 3 ? 0.86 : 0.76;
    ctx.lineWidth = Math.max(1, r * (k % 3 ? 0.05 : 0.09));
    ctx.beginPath(); ctx.moveTo(X + Math.sin(a) * r * r0, Y - Math.cos(a) * r * r0); ctx.lineTo(X + Math.sin(a) * r * 0.96, Y - Math.cos(a) * r * 0.96); ctx.stroke();
  }
  const hand = (a, len, wd) => { ctx.lineWidth = Math.max(1, r * wd); ctx.beginPath(); ctx.moveTo(X - Math.sin(a) * r * 0.12, Y + Math.cos(a) * r * 0.12); ctx.lineTo(X + Math.sin(a) * r * len, Y - Math.cos(a) * r * len); ctx.stroke(); };
  hand((hrs / 12) * TAU, 0.5, 0.15);
  hand((hrs % 1) * TAU, 0.78, 0.1);
  const tick = Math.floor(bar), over = Math.exp(-6 * (bar - tick)) * 0.5; // a second hand that jumps on the beat
  hand(((tick - over) / 16) * TAU, 0.88, 0.035);
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(X, Y, r * 0.1, 0, TAU); ctx.fill();
}

// a side-on chair, feet at (0, 0), drawn in whatever transform it is given
function chair(ctx, s) {
  const bar = (x, y, bw, bh) => ctx.fillRect(x * s, y * s, bw * s, bh * s);
  bar(-0.7, -3.0, 0.16, 3.0); bar(0.1, -3.0, 0.16, 3.0); // back posts, down to the floor
  bar(-0.78, -3.12, 1.12, 0.2); // top rail
  for (let k = 0; k < 3; k++) bar(-0.6, -2.6 + k * 0.42, 0.76, 0.13); // slats
  ctx.beginPath(); // the seat, coming toward us
  ctx.moveTo(-0.74 * s, -1.38 * s); ctx.lineTo(0.3 * s, -1.38 * s); ctx.lineTo(0.95 * s, -1.12 * s); ctx.lineTo(-0.2 * s, -1.12 * s);
  ctx.fill();
  bar(-0.2, -1.2, 0.15, 1.2); bar(0.8, -1.2, 0.15, 1.2); // front legs
  bar(-0.15, -0.5, 1.05, 0.09);
}

// a shadow that has come off the wall: a tall tapering shape with a head, bent toward lean
function whisper(ctx, X, Y, s, lean) {
  const tx = X + lean * s * 2.2, ty = Y - s * 3.1;
  ctx.beginPath();
  ctx.moveTo(X - 0.75 * s, Y);
  ctx.quadraticCurveTo(X - 0.4 * s + lean * s * 0.4, Y - s * 1.9, tx - 0.22 * s, ty);
  ctx.lineTo(tx + 0.22 * s, ty);
  ctx.quadraticCurveTo(X + 0.5 * s + lean * s * 0.4, Y - s * 1.7, X + 0.75 * s, Y);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tx + lean * s * 0.25, ty - s * 0.25, s * 0.36, 0, TAU);
  ctx.fill();
}

export default {
  kind: '2d',
  look: { fg: '#fbeccb', accent: '#f0b45a', scrim: '#2a1a24' },
  style: { fps: 12, overlay: 'paper', grade: 'contrast(1.05) saturate(1.05)', type: 'serif', kick: 0.35 },
  acts: [
    act(1, 'You lie down. You get up. You lie down again.'),
    act(2, 'Midnight comes and goes. The clock does not care.'),
    act(3, 'You walk the floor. You drink some water. Nothing.'),
    act(4, 'Outside, on the tailgate, the moon is awake too.'),
    act(5, 'The lamp swings wider. The chair throws a shadow that is not its own.'),
    act(6, 'Your shadow starts arriving late.'),
    act(7, 'Then it moves while you stand still. The others lean in to listen.'),
    act(8, 'At the darkest hour your shadow stands up and looks at you.'),
    act(9, 'Grey morning. You did not sleep. It did not leave.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const down = f.down ?? 0, energy = f.energy ?? 0.7, len = f.len ?? 177, bpm = f.bpm ?? 99.5;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const run = every(f, RUN[ch]);
    const startBeat = (MARKS[ch] * len * bpm) / 60;
    const chLen = (((MARKS[ch + 1] ?? 1) - MARKS[ch]) * len * bpm) / 60;
    const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
    const FR = FRAMES[ch], view = FR[li % FR.length];
    const chBeats = Math.max(0, bar - startBeat), chSec = (chBeats * 60) / bpm;
    const bob = bounce(f);
    const night = lerp(NIGHT[ch], NIGHT[Math.min(9, ch + 1)], ch === 8 ? 0 : u * 0.6);
    const hrs = lerp(HOURS[ch], HOURS[ch + 1], u);
    const pov = view === 'pov';

    // the screen, the floor line and the lamp behind the cloth
    const sx0 = w * 0.035, sy0 = h * 0.05, sw = w * 0.93, sh = h * 0.9;
    const G = h * 0.74, s = m * 0.085, rodEnd = sy0 + sh + m * 0.05;
    const amp = lerp(SWING[ch], SWING[Math.min(9, ch + 1)], u) * (0.75 + 0.25 * energy);
    const pend = Math.cos((Math.PI * bar) / 2) + (ch >= 7 && ch < 9 ? 0.35 * Math.cos(Math.PI * bar) : 0); // at one end on every other beat
    const Lx = w * (0.5 + amp * pend) , Ly = h * (0.3 - amp * 0.5 * pend * pend) - beat * m * 0.006;

    // ---------- where the man is, as a function of the beat (so his shadow can run late) ----------
    const state = (b) => {
      const cb = Math.max(0, b - startBeat);
      const o = { x: 0.5, up: 0, lie: 0, sit: 0, dir: 1, arm: 0, lean: 0, walk: 0, step: b, glass: 0 };
      if (ch === 0) { o.up = -(1 - smooth(0, 6, cb)) * 5; o.lean = Math.sin((b * Math.PI) / 2) * 0.06; o.arm = 0.3 * smooth(4, 8, cb); }
      if (ch === 1) { // down, awake, up, a few steps, back down
        const c = (cb % 16) / 16;
        o.lie = smooth(0.05, 0.17, c) - smooth(0.5, 0.62, c);
        o.sit = (smooth(0, 0.05, c) - smooth(0.7, 0.78, c)) * (1 - o.lie);
        o.x = 0.36 + 0.1 * (smooth(0.78, 0.88, c) - smooth(0.92, 1, c));
        o.walk = c > 0.76 ? 1 : 0;
        o.lean = o.lie * Math.sin(b * Math.PI) * 0.05;
        o.arm = o.lie * 0.5 * Math.max(0, Math.sin((b * Math.PI) / 2));
        o.up = o.lie * 0.5;
      }
      if (ch === 2) { // on the edge of the bed, up to look at the clock, down again
        const c = (cb % 16) / 16, st = smooth(0.45, 0.55, c) - smooth(0.88, 0.98, c);
        o.sit = 1 - st; o.x = 0.36 + 0.14 * st; o.walk = st > 0.05 && st < 0.95 ? 1 : 0;
        o.lean = -0.05 + Math.sin(b * Math.PI) * 0.02; o.arm = 0.35 * st;
      }
      if (ch === 3) { // the floor, end to end, with a drink at the table
        const c = (cb / 16) % 1, e = smooth(0.08, 0.36, c) - smooth(0.62, 0.92, c);
        o.x = 0.26 + 0.3 * e; o.dir = c < 0.5 ? 1 : -1; o.walk = e > 0.02 && e < 0.98 ? 1 : 0;
        o.arm = smooth(0.36, 0.44, c) - smooth(0.54, 0.6, c); o.glass = 1; o.lean = -0.12 * o.arm;
      }
      if (ch === 4) { o.x = 0.3; o.sit = 1; o.dir = -1; o.up = 0.55; o.lean = 0.07 + Math.sin((b * Math.PI) / 2) * 0.02; o.walk = 1; o.step = b * 0.5; o.arm = 0.15; }
      if (ch === 5) { o.x = 0.4 - 0.08 * smooth(0.3, 1, cb / chLen); o.lean = -0.05 * smooth(0.3, 1, cb / chLen) + Math.sin(b * Math.PI) * 0.012; }
      if (ch === 6) { // pacing, and lifting a hand to test it
        const c = (cb / 16) % 1, e = smooth(0.05, 0.35, c) - smooth(0.55, 0.85, c);
        o.x = 0.3 + 0.24 * e; o.dir = c < 0.45 || c > 0.9 ? 1 : -1; o.walk = e > 0.02 && e < 0.98 ? 1 : 0;
        o.arm = Math.pow(Math.max(0, Math.sin((b * Math.PI) / 4)), 2);
      }
      if (ch === 7) { o.x = 0.47; o.lean = Math.sin(b * Math.PI) * 0.014; }
      if (ch === 8) { o.x = 0.36 - 0.05 * smooth(0, 0.3, cb / chLen); o.dir = 1; o.lean = -0.1 * smooth(0.05, 0.3, cb / chLen) - 0.03 * Math.exp(-4 * (b - Math.floor(b))); o.arm = 0.45 * smooth(0.2, 0.4, cb / chLen); }
      if (ch === 9) { o.x = 0.36; o.sit = 1; o.lean = 0.06 + 0.04 * Math.sin((b * Math.PI) / 4); }
      return o;
    };
    const place = (o) => ({ X: w * o.x, Y: G - o.up * s, ang: o.lean - o.lie * Math.PI / 2, sy: 1 - 0.26 * o.sit, dir: o.dir });
    const st = state(bar), pl = place(st);
    const head = at(pl, 0, -2.8 * s);
    // his shadow on the wall: thrown from the lamp, so it is larger and slides as the lamp swings
    let sst = st, sk = 1.2 + 0.25 * amp, own = 0;
    if (ch === 6) { sst = state(bar - lerp(0.6, 2.2, u)); sk = 1.28; }
    if (ch === 7) {
      own = smooth(0, 0.25, u);
      sst = { ...st, x: st.x + own * (0.12 + 0.07 * Math.sin((bar * Math.PI) / 4)), arm: own * (0.5 + 0.5 * Math.sin((bar * Math.PI) / 2)), lean: own * 0.16 * Math.sin((bar * Math.PI) / 2), dir: -1, walk: 1 };
      sk = 1.3 + 0.2 * u;
    }
    const spl = place(sst);
    const thrown = (x, y, k) => [Lx + (x - Lx) * k, Ly + (y - Ly) * k];
    const shHead = thrown(...at(spl, 0, -2.8 * s), sk);

    // the shadow that stands up (climax and coda)
    const rise = ch === 8 ? smooth(0, 0.13, u) : 1;
    const dX = ch === 8 ? w * lerp(0.42, 0.63, rise) : w * 0.68, dS = s * (ch === 8 ? 1.45 + 0.35 * smooth(0.3, 1, u) : 1.5);
    const dOpen = ch === 8 ? smooth(0.14, 0.22, u) * (0.8 + 0.2 * beat) : ch === 9 ? 0.55 * (1 - Math.pow(Math.max(0, Math.sin(t * 0.9)), 30)) : 0;
    const dSway = Math.sin(t * 2.3) * 0.12 * dS;
    const dHead = [dX - (0.22 * dS + dSway), G - 3.2 * dS * lerp(0.1, 1, rise)];

    // props
    const clockAt = ch === 2 ? [w * 0.68, h * 0.34, m * 0.085] : [w * 0.8, h * 0.3, m * 0.052];
    const chairX = w * (ch === 5 ? 0.66 : 0.9);
    const moonAt = [w * 0.16, h * 0.25, m * 0.1];

    // ---------- camera ----------
    const hx = head[0] / w, hy = head[1] / h;
    let cam = { z: 1 + 0.04 * run.u, x: 0.5, y: 0.5, r: 0 };
    if (view === 'close') cam = { z: 2.3 + 0.25 * run.u, x: hx + 0.03 * st.dir, y: hy + 0.05, r: 0 };
    if (view === 'clock') cam = { z: 2.7 + 0.3 * run.u, x: clockAt[0] / w, y: clockAt[1] / h + 0.04, r: 0 };
    if (view === 'hands') cam = { z: 5.2, x: clockAt[0] / w, y: clockAt[1] / h, r: 0.04 * Math.sin(run.u * Math.PI) };
    if (view === 'lamp') cam = { z: 1.9 - 0.2 * run.u, x: 0.5, y: 0.36, r: 0 };
    if (view === 'low') cam = { z: 1.55, x: lerp(hx, 0.5, 0.4), y: lerp(0.62, 0.52, run.u), r: (li % 2 ? 1 : -1) * 0.07 };
    if (view === 'feet') cam = { z: 3.4, x: pl.X / w, y: G / h + 0.02, r: 0 };
    if (view === 'moon') cam = { z: 2.5 + 0.3 * run.u, x: moonAt[0] / w + 0.04, y: moonAt[1] / h + 0.04, r: 0 };
    if (view === 'chair') cam = { z: 1.5, x: 0.56, y: lerp(0.6, 0.46, run.u), r: -0.04 };
    if (view === 'shadow') cam = { z: 2.1, x: clamp(shHead[0] / w, 0.2, 0.8), y: clamp(shHead[1] / h + 0.08, 0.25, 0.7), r: 0.03 };
    if (view === 'whisper') cam = { z: 1.8, x: lerp(0.3, 0.7, run.u), y: 0.42, r: 0 };
    if (view === 'eyes') cam = { z: 4.2 + 0.8 * run.u, x: dHead[0] / w, y: dHead[1] / h, r: 0 };
    if (view === 'two') cam = { z: 1.5, x: 0.5, y: 0.5, r: 0.05 * Math.sin(run.u * Math.PI) };
    if (pov) {
      if (ch === 3) cam = { z: 1.5, x: 0.42, y: 0.42, r: 0 };
      if (ch === 4) cam = { z: 2.0 - 0.2 * run.u, x: moonAt[0] / w + 0.06, y: moonAt[1] / h + 0.1, r: 0 };
      if (ch === 6) cam = { z: 1.8, x: clamp(shHead[0] / w, 0.25, 0.75), y: 0.5, r: 0 };
      if (ch === 8) cam = { z: 2.4 + 0.5 * run.u, x: dHead[0] / w, y: dHead[1] / h + 0.09, r: 0 };
    }
    const punch = 1 + 0.03 * down * (0.4 + night);
    cam.x += (Math.sin(t * 0.37) * 0.01) / cam.z;
    cam.y += (Math.cos(t * 0.29) * 0.008 + (1 - bob) * 0.004) / cam.z;

    ctx.fillStyle = '#120a08';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(cam.z * punch, cam.z * punch);
    ctx.rotate(cam.r);
    ctx.translate(-cam.x * w, -cam.y * h);

    // ---------- the cloth, lit from behind ----------
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx0, sy0, sw, sh);
    ctx.clip();
    const edge = mix('#58404f', '#221622', night * 0.75), mid = mix('#61535f', '#33222f', night * 0.7);
    const R = Math.max(w, h) * (0.95 - 0.55 * night) * (1 + 0.03 * beat);
    const bg = ctx.createRadialGradient(Lx, Ly, 0, Lx, Ly, R);
    bg.addColorStop(0, '#fff3cf');
    bg.addColorStop(0.1, '#f9e1ae');
    bg.addColorStop(0.3, mix('#efd1a2', '#d3a98c', night * 0.7));
    bg.addColorStop(0.52, mix('#c39782', '#a07a72', night));
    bg.addColorStop(0.8, mid);
    bg.addColorStop(1, edge);
    ctx.fillStyle = bg;
    ctx.fillRect(sx0, sy0, sw, sh);
    if (ch === 9) { // grey dawn coming in at the edge of the screen
      const dg = ctx.createLinearGradient(sx0 + sw, 0, sx0 + sw * lerp(0.6, 0.1, u), 0);
      dg.addColorStop(0, `rgb(188 196 210 / ${0.55 + 0.4 * u})`);
      dg.addColorStop(1, 'rgb(196 202 212 / 0)');
      ctx.fillStyle = dg;
      ctx.fillRect(sx0, sy0, sw, sh);
    }
    // folds in the cloth, shifting as the lamp moves
    for (let k = 0; k < 5; k++) {
      const fx = sx0 + sw * (0.1 + 0.2 * k + 0.03 * rnd(k, 5)) + (sx0 + sw * 0.5 - Lx) * 0.06 * (k % 2 ? 1 : -1);
      const fg = ctx.createLinearGradient(fx - m * 0.05, 0, fx + m * 0.05, 0);
      fg.addColorStop(0, 'rgb(90 55 60 / 0)');
      fg.addColorStop(0.5, 'rgb(90 55 60 / 0.1)');
      fg.addColorStop(1, 'rgb(255 240 200 / 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(fx - m * 0.05, sy0, m * 0.1, sh);
    }
    // the hot spot of the lamp itself
    const hot = ctx.createRadialGradient(Lx, Ly, 0, Lx, Ly, m * (0.11 + 0.03 * beat));
    hot.addColorStop(0, 'rgb(255 255 240 / 0.95)');
    hot.addColorStop(0.35, 'rgb(255 244 200 / 0.55)');
    hot.addColorStop(1, 'rgb(255 236 180 / 0)');
    ctx.fillStyle = hot;
    ctx.fillRect(Lx - m * 0.16, Ly - m * 0.16, m * 0.32, m * 0.32);
    ctx.strokeStyle = 'rgb(120 80 60 / 0.25)'; // the cord it hangs from, seen faintly through the cloth
    ctx.lineWidth = Math.max(1, m * 0.004);
    ctx.beginPath(); ctx.moveTo(w * 0.5, sy0 - h * 0.4); ctx.lineTo(Lx, Ly); ctx.stroke();

    // soft things: drawn a few times a little apart, like a shadow standing off the cloth
    const soft = (d, alpha, fn) => {
      for (let j = 0; j < 4; j++) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.cos(j * 1.57 + 0.6) * d * m * 0.006, Math.sin(j * 1.57 + 0.6) * d * m * 0.006);
        fn();
        ctx.restore();
      }
    };
    const cast = (k, fn) => { // through the lamp: bigger, and it slides when the lamp does
      ctx.save();
      ctx.translate(Lx, Ly);
      ctx.scale(k, k);
      ctx.translate(-Lx, -Ly);
      fn();
      ctx.restore();
    };
    const shadeA = 0.2 + 0.08 * night;
    const outside = ch === 4;

    // ---------- shadows on the wall ----------
    if (!outside) { // a window far behind, soft
      soft(1.6, 0.12, () => {
        ctx.strokeStyle = SHADE;
        ctx.lineWidth = m * 0.02;
        const wx = w * 0.08, wy = h * 0.2, ww = m * 0.2, wh = m * 0.28;
        ctx.strokeRect(wx, wy, ww, wh);
        ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh * 0.45); ctx.lineTo(wx + ww, wy + wh * 0.45); ctx.stroke();
      });
    }
    ctx.fillStyle = ctx.strokeStyle = SHADE;
    if (!outside && ch !== 0) { // the clock's shadow
      soft(1.2, shadeA, () => cast(1.16 + 0.2 * amp, () => clock(ctx, clockAt[0], clockAt[1], clockAt[2], hrs, bar, SHADE, false)));
    }
    if (ch >= 5 && ch <= 7) { // the chair's shadow, which stops being a chair's
      const g = ch === 5 ? smooth(0.1, 0.9, u) : ch === 6 ? 1 - 0.5 * u : 0.5;
      const sway = Math.sin((bar * Math.PI) / 2);
      soft(1.4, shadeA + 0.05, () => {
        const [cx, cy] = thrown(chairX, G, 1.12);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.transform(1, 0, (0.2 + 0.5 * g) * (0.8 + 0.2 * sway) + amp * pend, 1, 0, 0);
        ctx.scale(1.15 + 0.5 * g, 1.2 + 1.7 * g + 0.12 * g * beat);
        ctx.fillStyle = SHADE;
        chair(ctx, s * 0.95);
        ctx.restore();
      });
    }
    if (ch >= 7 && ch <= 8) { // shadows that have peeled off and lean in to whisper
      const xs = [0.1, 0.22, 0.33, 0.62, 0.75, 0.88];
      const fade = ch === 8 ? 1 - smooth(0.05, 0.35, u) : 1;
      xs.forEach((x, k) => {
        const g = (ch === 8 ? 1 : smooth(0.1 + k * 0.09, 0.45 + k * 0.09, u)) * fade;
        if (g < 0.02) return;
        const toward = Math.sign(st.x - x), near = 1 - Math.abs(st.x - x);
        const lean = toward * (0.25 + 0.5 * near * g) + Math.sin(Math.PI * bar + k * 1.7) * 0.07;
        soft(1.6, 0.2 + 0.06 * (k % 2), () => {
          ctx.fillStyle = mix(SHADE, '#1d1220', 0.3 + 0.4 * (k % 2));
          whisper(ctx, w * x, G + m * 0.01, s * (1.1 + 0.5 * rnd(k, 3)) * (0.3 + 0.9 * g), lean);
        });
      });
    }
    if (ch < 8 && !(pov && ch !== 6) && ch !== 0) { // his own shadow
      soft(1 + own, shadeA + 0.06 + 0.1 * own, () => cast(sk, () => man(ctx, spl, s, sst, mix(SHADE, '#1d1220', 0.6 * own), false, rodEnd)));
    }

    // ---------- the set: black hide on rods ----------
    ctx.fillStyle = ctx.strokeStyle = INK;
    const rod = (x, y, lean = 0, up = false) => {
      ctx.strokeStyle = ROD;
      ctx.lineWidth = Math.max(1, s * 0.055);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, up ? sy0 - m * 0.05 : rodEnd); ctx.stroke();
      ctx.strokeStyle = INK;
    };
    if (outside) {
      // far trees, soft; a moon and stars hung from above; the SUV on its rods
      soft(2, 0.16, () => {
        ctx.fillStyle = SHADE;
        for (let k = 0; k < 5; k++) {
          const tx = w * (0.52 + k * 0.11 + 0.04 * rnd(k, 9)), th = m * (0.2 + 0.14 * rnd(k, 4)), sway = Math.sin((bar * Math.PI) / 2 + k) * m * 0.008;
          ctx.beginPath(); ctx.moveTo(tx - m * 0.05, G); ctx.lineTo(tx + sway, G - th); ctx.lineTo(tx + m * 0.05, G); ctx.fill();
          ctx.beginPath(); ctx.moveTo(tx - m * 0.035, G - th * 0.4); ctx.lineTo(tx + sway * 1.3, G - th * 1.3); ctx.lineTo(tx + m * 0.035, G - th * 0.4); ctx.fill();
        }
      });
      const [mx, my, mr] = moonAt, mb = Math.sin((bar * Math.PI) / 4) * m * 0.006;
      rod(mx, my + mb - mr, 0, true);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(mx, my + mb, mr * 1.18, 0, TAU); ctx.fill();
      ctx.save(); // the crescent, cut out so the lamp shows through
      ctx.beginPath(); ctx.arc(mx, my + mb, mr, 0, TAU); ctx.clip();
      ctx.fillStyle = mix('#fff6da', '#ffffff', 0.4 * beat);
      ctx.fillRect(mx - mr, my + mb - mr, mr * 2, mr * 2);
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(mx + mr * 0.48, my + mb - mr * 0.12, mr * 0.95, 0, TAU); ctx.fill();
      ctx.restore();
      for (let k = 0; k < 9; k++) { // stars on threads, bobbing in turn
        const x = sx0 + sw * (0.3 + 0.07 * k + 0.03 * rnd(k, 2)), y = h * (0.12 + 0.2 * rnd(k, 6)) + Math.sin(Math.PI * bar * 0.5 + k * 2.1) * m * 0.008, r = m * (0.01 + 0.008 * rnd(k, 8)) * (1 + 0.3 * beat * (k % 2));
        ctx.strokeStyle = 'rgb(38 22 16 / 0.45)';
        ctx.lineWidth = Math.max(0.6, m * 0.0025);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, sy0); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        for (let q = 0; q < 8; q++) { const a = (q / 8) * TAU, rr = q % 2 ? r * 0.38 : r; ctx.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr); }
        ctx.fill();
      }
      const ss = m * 0.052, vx = pl.X + 0.6 * s + 4.5 * ss, rock = Math.sin(Math.PI * bar) * 0.004;
      rod(vx - 2.2 * ss, G - 2 * ss, -ss * 0.3); rod(vx + 2.4 * ss, G - 2 * ss, ss * 0.3);
      soft(0.9, shadeA, () => cast(1.14, () => suv(ctx, vx, G, ss, SHADE, { open: 1 })));
      ctx.save();
      ctx.translate(vx, G); ctx.rotate(rock); ctx.translate(-vx, -G);
      suv(ctx, vx, G, ss, INK, { open: 1, glass: 'rgb(250 226 176 / 0.9)' });
      ctx.restore();
    } else {
      // the bed, where it all starts and ends
      if (ch <= 3 || ch === 9 || ch === 5) {
        const bx1 = w * 0.36 + 0.55 * s, bx0 = Math.max(sx0 + 0.1 * s, w * 0.36 - 4.1 * s), bt = G - 0.48 * s;
        {
          rod((bx0 + bx1) / 2, bt);
          ctx.fillStyle = INK;
          ctx.fillRect(bx0, bt, bx1 - bx0, 0.2 * s);
          ctx.fillRect(bx0, bt - 1.2 * s, 0.18 * s, 1.2 * s + (G - bt));
          ctx.fillRect(bx1 - 0.18 * s, bt - 0.35 * s, 0.18 * s, 0.35 * s + (G - bt));
          ctx.beginPath(); ctx.ellipse(bx0 + 0.75 * s, bt - 0.1 * s, 0.6 * s, 0.2 * s, 0, 0, TAU); ctx.fill(); // pillow
          ctx.fillStyle = 'rgb(250 226 176 / 0.85)';
          for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(bx0 + (0.5 + k * 0.48) * s, bt + 0.1 * s, 0.04 * s, 0, TAU); ctx.fill(); }
        }
      }
      if (ch === 3) { // a table with a jug
        const tx = w * 0.69;
        rod(tx, G - 1.5 * s);
        ctx.fillStyle = INK;
        ctx.fillRect(tx - 0.9 * s, G - 1.5 * s, 1.8 * s, 0.14 * s);
        ctx.fillRect(tx - 0.75 * s, G - 1.5 * s, 0.12 * s, 1.5 * s);
        ctx.fillRect(tx + 0.63 * s, G - 1.5 * s, 0.12 * s, 1.5 * s);
        ctx.beginPath();
        ctx.moveTo(tx - 0.1 * s, G - 1.5 * s); ctx.quadraticCurveTo(tx - 0.35 * s, G - 2.0 * s, tx - 0.08 * s, G - 2.45 * s);
        ctx.lineTo(tx + 0.3 * s, G - 2.45 * s); ctx.quadraticCurveTo(tx + 0.6 * s, G - 2.0 * s, tx + 0.38 * s, G - 1.5 * s);
        ctx.fill();
        ctx.lineWidth = s * 0.09; ctx.strokeStyle = INK;
        ctx.beginPath(); ctx.arc(tx + 0.5 * s, G - 2.0 * s, 0.25 * s, -1.2, 1.2); ctx.stroke();
        ctx.fillStyle = 'rgb(250 226 176 / 0.85)'; // the water line, cut through, trembling
        ctx.fillRect(tx - 0.12 * s, G - (2.05 + 0.03 * beat) * s, 0.42 * s, 0.05 * s);
      }
      if (ch >= 5 && ch <= 7) { // the chair itself, which does not move
        rod(chairX, G - 1.2 * s);
        ctx.save(); ctx.translate(chairX, G); ctx.fillStyle = INK; chair(ctx, s * 0.95); ctx.restore();
      }
      if (ch !== 0) clock(ctx, clockAt[0], clockAt[1], clockAt[2], hrs, bar, INK, true, sy0 - m * 0.05);
    }
    // the floor: a strip of hide with a scalloped cut, the cloth going on below it
    ctx.fillStyle = INK;
    if (outside) {
      ctx.beginPath();
      ctx.moveTo(sx0, G + m * 0.03);
      for (let k = 0; k <= 40; k++) { const x = sx0 + (sw * k) / 40; ctx.lineTo(x, G + m * 0.004 * Math.sin(k * 1.3) - (k % 2 ? m * 0.012 * (1 + 0.3 * Math.sin(bar * Math.PI + k)) : 0)); }
      ctx.lineTo(sx0 + sw, G + m * 0.03);
      ctx.fill();
    } else {
      ctx.fillRect(sx0, G, sw, m * 0.022);
      ctx.fillStyle = 'rgb(250 226 176 / 0.8)';
      for (let x = sx0 + m * 0.02; x < sx0 + sw; x += m * 0.04) { ctx.beginPath(); ctx.arc(x, G + m * 0.011, m * 0.0045, 0, TAU); ctx.fill(); }
    }

    // ---------- the shadow that stands up ----------
    if (ch >= 8) {
      const tilt = ch === 8 ? -0.1 * smooth(0.3, 0.9, u) + 0.02 * Math.sin(bar * Math.PI) : 0;
      const reach = ch === 8 ? 0.55 * smooth(0.5, 0.92, u) : 0;
      const body = (col, eyes, open) => {
        ctx.save();
        ctx.translate(dX, G + m * 0.012);
        ctx.rotate(tilt);
        ctx.scale(1 + 0.6 * (1 - rise), lerp(0.1, 1, rise));
        demon(ctx, 0, 0, dS, col, { eyes, open, reach, dir: -1, at: t });
        hat(ctx, -(0.22 * dS + dSway), -3.38 * dS, dS * 1.05, col, 0.12);
        ctx.restore();
      };
      soft(2.2, 0.28, () => body('#1b1019', 'rgb(0 0 0 / 0)', 0));
      body('#150b13', dOpen > 0.02 ? '#ffffff' : 'rgb(0 0 0 / 0)', dOpen);
      if (dOpen > 0.02 && rise > 0.9) { // the eyes carry a little light of their own
        const eg = ctx.createRadialGradient(dHead[0], dHead[1], 0, dHead[0], dHead[1], dS * 0.9);
        eg.addColorStop(0, `rgb(255 255 255 / ${0.22 * dOpen})`);
        eg.addColorStop(1, 'rgb(255 255 255 / 0)');
        ctx.fillStyle = eg;
        ctx.fillRect(dHead[0] - dS, dHead[1] - dS, dS * 2, dS * 2);
      }
    }

    // ---------- the man ----------
    if (!pov) man(ctx, pl, s, st, INK, true, rodEnd);
    ctx.restore(); // end of the cloth

    // the weave of the cloth over everything on it
    ctx.save();
    ctx.beginPath(); ctx.rect(sx0, sy0, sw, sh); ctx.clip();
    const gap = m * 0.011;
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = pass === 2 ? 'rgb(255 244 214 / 0.07)' : `rgb(70 42 40 / ${0.05 + 0.035 * pass})`;
      ctx.lineWidth = Math.max(0.5, m * 0.0016);
      ctx.beginPath();
      let k = 0;
      for (let x = sx0; x < sx0 + sw; x += gap, k++) if (k % 3 === pass) { ctx.moveTo(x + (rnd(k, 1) - 0.5) * gap * 0.5, sy0); ctx.lineTo(x + (rnd(k, 2) - 0.5) * gap * 0.5, sy0 + sh); }
      for (let y = sy0; y < sy0 + sh; y += gap, k++) if (k % 3 === pass) { ctx.moveTo(sx0, y + (rnd(k, 1) - 0.5) * gap * 0.5); ctx.lineTo(sx0 + sw, y + (rnd(k, 2) - 0.5) * gap * 0.5); }
      ctx.stroke();
    }
    ctx.restore();

    // the wooden frame
    ctx.fillStyle = '#150c08';
    ctx.beginPath();
    ctx.rect(-w * 2, -h * 2, w * 5, h * 5);
    ctx.rect(sx0, sy0, sw, sh);
    ctx.fill('evenodd');
    const fw = m * 0.04;
    ctx.fillStyle = '#4a2c1a';
    ctx.beginPath();
    ctx.rect(sx0 - fw, sy0 - fw, sw + fw * 2, sh + fw * 2);
    ctx.rect(sx0, sy0, sw, sh);
    ctx.fill('evenodd');
    ctx.strokeStyle = 'rgb(20 10 6 / 0.5)';
    ctx.lineWidth = Math.max(0.6, m * 0.002);
    ctx.beginPath();
    for (let k = 0; k < 4; k++) { // grain
      const o = fw * (0.2 + 0.2 * k);
      ctx.moveTo(sx0 - fw, sy0 - o); ctx.lineTo(sx0 + sw + fw, sy0 - o - fw * 0.06 * Math.sin(k * 3));
      ctx.moveTo(sx0 - fw, sy0 + sh + o); ctx.lineTo(sx0 + sw + fw, sy0 + sh + o);
      ctx.moveTo(sx0 - o, sy0); ctx.lineTo(sx0 - o, sy0 + sh);
      ctx.moveTo(sx0 + sw + o, sy0); ctx.lineTo(sx0 + sw + o, sy0 + sh);
    }
    ctx.stroke();
    ctx.strokeStyle = `rgb(255 214 150 / ${0.25 + 0.2 * beat})`; // lamp light catching the inner edge
    ctx.lineWidth = Math.max(1, m * 0.004);
    ctx.strokeRect(sx0, sy0, sw, sh);
    ctx.fillStyle = '#1c100a';
    for (const [px, py] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { ctx.beginPath(); ctx.arc(sx0 - fw / 2 + px * (sw + fw), sy0 - fw / 2 + py * (sh + fw), fw * 0.22, 0, TAU); ctx.fill(); }
    ctx.restore(); // end of the camera

    // ---------- through his eyes: the brim of the hat above, his own jointed hands below ----------
    if (pov) {
      const tremble = ch === 8 ? Math.sin(t * 31) * m * 0.004 : 0;
      for (let j = 0; j < 3; j++) { // the brim, close to the eye so its edge is soft
        ctx.fillStyle = `rgb(11 7 6 / ${j === 2 ? 1 : 0.4})`;
        const d = (2 - j) * m * 0.014 + (1 - bob) * m * 0.006;
        ctx.beginPath();
        ctx.moveTo(-w * 0.05, 0); ctx.lineTo(w * 1.05, 0); ctx.lineTo(w * 1.05, h * 0.26 + d);
        ctx.quadraticCurveTo(w * 0.5, -h * 0.04 + d * 2, -w * 0.05, h * 0.26 + d);
        ctx.fill();
      }
      const lift = ch === 6 ? Math.pow(Math.max(0, Math.sin((bar * Math.PI) / 4)), 2) : ch === 8 ? 0.7 : ch === 3 ? 0.35 : 0.3;
      for (const sx of [-1, 1]) {
        const raise = sx > 0 || ch !== 6 ? lift : 0.1;
        const ex = w * 0.5 + sx * w * (0.36 - 0.05 * raise), ey = h * (1.0 - 0.1 * raise);
        const hx2 = w * 0.5 + sx * m * (ch === 3 ? 0.17 : 0.3 - 0.06 * raise), hy2 = h * (0.9 - 0.3 * raise) - (sx > 0 ? (1 - bob) : bob) * m * 0.012 + tremble * sx;
        ctx.strokeStyle = ROD; ctx.lineWidth = m * 0.008;
        ctx.beginPath(); ctx.moveTo(hx2, hy2); ctx.lineTo(hx2 + sx * m * 0.05, h * 1.05); ctx.stroke();
        ctx.strokeStyle = ctx.fillStyle = INK;
        ctx.lineWidth = m * 0.075; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(w * 0.5 + sx * w * 0.5, h * 1.12); ctx.lineTo(ex, ey); ctx.lineTo(hx2, hy2); ctx.stroke();
        ctx.save();
        ctx.translate(hx2, hy2); ctx.rotate(-sx * 0.5);
        ctx.beginPath(); ctx.ellipse(0, -m * 0.03, m * 0.045, m * 0.065, 0, 0, TAU); ctx.fill(); // a mitten of a hand
        ctx.beginPath(); ctx.ellipse(-sx * m * 0.045, -m * 0.01, m * 0.018, m * 0.04, -sx * 0.7, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = 'rgb(250 226 176 / 0.9)';
        ctx.beginPath(); ctx.arc(ex, ey, m * 0.012, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(hx2, hy2, m * 0.01, 0, TAU); ctx.fill();
      }
      if (ch === 3) { // the glass between his hands, the water shaking on the beat
        const gx = w * 0.5, gy = h * 0.86 - 0.35 * 0.3 * h + m * 0.12;
        ctx.strokeStyle = INK; ctx.lineWidth = m * 0.014; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(gx - m * 0.125, gy - m * 0.3); ctx.lineTo(gx - m * 0.095, gy); ctx.lineTo(gx + m * 0.095, gy); ctx.lineTo(gx + m * 0.125, gy - m * 0.3);
        ctx.stroke();
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        for (let k = 0; k <= 8; k++) ctx.lineTo(gx - m * 0.11 + (k / 8) * m * 0.22, gy - m * 0.2 + Math.sin(k * 1.6 + t * 9) * m * 0.006 * (0.4 + beat));
        ctx.stroke();
      }
    }

    // the dark at the edge of the room, closing in through the night
    const vg = ctx.createRadialGradient(w / 2, h / 2, m * (0.5 - 0.15 * night), w / 2, h / 2, Math.hypot(w, h) * 0.62);
    vg.addColorStop(0, 'rgb(40 24 38 / 0)');
    vg.addColorStop(1, `rgb(40 24 38 / ${0.45 + 0.4 * night})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // the lamp gutters as each chapter opens and flares on every cut
    const open = Math.exp(-chSec * 3);
    if (ch > 0 && open > 0.02) {
      ctx.fillStyle = `rgb(30 16 22 / ${0.55 * open})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (run.hit > 0.05 && chBeats > 1) {
      ctx.fillStyle = `rgb(255 226 160 / ${0.16 * run.hit})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (ch === 0) { // the lamp is lit
      ctx.fillStyle = `rgb(18 10 8 / ${1 - smooth(0, 0.5, u)})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
