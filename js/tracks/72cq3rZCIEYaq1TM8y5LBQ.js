// Your Dog Loves You — Colde, Crush. Warm, plain comfort: love that asks for
// nothing and is there on the bad days too.
// STYLE: a flat-vector picture book. Soft rounded shapes, no outlines, a
// cream page, a few warm inks, drawn on twelves.
// STORY: one day of the ronin and a small dog living out of the SUV, from
// waking to sleeping. A walk, a photograph, a drive, a grey day on the bumper,
// the dog's forgiveness, the chase when the rain gives up, a dance at sunset.
//   0 morning camp, the dog asleep on the tailgate (title)
//   1 waking: a nose at the tailgate, a stretch, the dog bouncing
//   2 the trail: the dog trots ahead and looks back
//   3 the lookout: a photograph; through the viewfinder the dog walks into the shot
//   4 the drive: hands on the wheel, the dog's head out of the window
//   5 the grey day: rain, sitting alone on the bumper
//   6 the dog leans in; a head on the lap; nothing asked
//   7 the rain stops; a stick
//   8 the chase in circles round the SUV under the rainbow (climax)
//   9 sunset: dancing badly, the dog jumping on every beat (climax)
//   10 night, a cutaway of the SUV: both asleep, stars in the window
// Inside each chapter the camera cuts on the music between a wide shot, the
// ronin, the dog and the ronin's own eyes.
import { rnd, TAU, smooth, lerp, clamp, cut, every, walker, suv, shooter, dancer } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.61, 0.7, 0.8, 0.9];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const FR = [
  ['wide', 'dog'],
  ['wide', 'pov', 'ron', 'dog'],
  ['wide', 'dog', 'pov', 'ron'],
  ['wide', 'ron', 'pov', 'dog'],
  ['wide', 'pov', 'dog', 'rev'],
  ['wide', 'ron', 'pov', 'rev'],
  ['wide', 'pov', 'dog', 'ron'],
  ['wide', 'pov', 'dog', 'ron'],
  ['wide', 'dog', 'pov', 'rev', 'ron'],
  ['wide', 'pov', 'dog', 'ron', 'rev'],
  ['wide', 'pov', 'dog'],
];
const PAGE = '#f4ecdc', INK = '#48413a', TEAL = '#7fb1ad', MUSTARD = '#e3b04b', CLAY = '#c9785a', LEAF = '#8fae6b', SKY = '#cfe3e0', DOG = '#b0703e', EAR = '#8a5530', SKIN = '#d9a77e';
const TEXT = [
  'A new day, and someone is already glad you woke up.',
  'Wherever you go, someone small is already going too.',
  'You look at the view. They look at you.',
  'The road is better with a head out of the window.',
  'Then a grey day, and nothing goes right.',
  'Nothing is asked of you. They just stay.',
  'The rain gives up before they do.',
  'Forgiven before you knew you needed it.',
  'Dance badly. They think you are wonderful.',
  'Home is wherever the two of you park.',
];

// the dog: round body, round head, one floppy ear, a wagging tail. Faces right (dir -1 flips).
function dog(ctx, x, y, s, { dir = 1, wag = 0, sit = 0, sleep = 0, look = 0, run = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  ctx.fillStyle = DOG;
  ctx.save();
  ctx.translate(-1.1, -1.3 + sit * 0.5);
  ctx.rotate(-0.9 + Math.sin(wag) * 0.6 * (1 - sleep));
  ctx.beginPath();
  ctx.ellipse(0, -0.45, 0.16, 0.5, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  if (!sleep) {
    const legs = sit ? [0.5, 0.8] : [-0.8, -0.45, 0.45, 0.8];
    legs.forEach((lx, k) => {
      const sw = sit ? 0 : Math.sin(run + (k % 2) * Math.PI) * 0.25;
      ctx.save();
      ctx.translate(lx, -0.9);
      ctx.rotate(sw);
      ctx.fillRect(-0.12, 0, 0.24, 0.9);
      ctx.restore();
    });
  }
  ctx.beginPath();
  if (sleep) ctx.ellipse(0, -0.55, 1.35, 0.6, 0, 0, TAU);
  else ctx.ellipse(sit ? 0.1 : 0, -1.25 + sit * 0.15, 1.2, 0.62 + sit * 0.2, sit * -0.5, 0, TAU);
  ctx.fill();
  const hx = sleep ? 1.1 : 1.15, hy = sleep ? -0.7 : -2.0 - sit * 0.35 + look * 0.1;
  ctx.beginPath();
  ctx.arc(hx, hy, 0.62, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(hx + 0.55, hy + 0.15, 0.36, 0.26, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = EAR;
  ctx.beginPath();
  ctx.ellipse(hx - 0.3, hy + 0.15, 0.22, 0.5, 0.35, 0, TAU);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(hx + 0.88, hy + 0.08, 0.1, 0, TAU);
  ctx.fill();
  if (sleep) ctx.fillRect(hx + 0.12, hy - 0.08, 0.26, 0.05);
  else {
    ctx.beginPath();
    ctx.arc(hx + 0.25, hy - 0.12, 0.08, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// the dog's face filling a close shot: ears flop on the beat, the tongue lolls
function face(ctx, x, y, s, { tilt = 0, tongue = 0, flap = 0, blink = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.fillStyle = EAR;
  for (const d of [-1, 1]) {
    ctx.save();
    ctx.translate(d * 0.78, -0.55);
    ctx.rotate(d * (0.35 + flap * 0.5));
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 0.32, 0.72, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = DOG;
  ctx.beginPath();
  ctx.ellipse(0, 0, 1, 0.92, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d29a68';
  ctx.beginPath();
  ctx.ellipse(0, 0.42, 0.52, 0.4, 0, 0, TAU);
  ctx.fill();
  if (tongue > 0) {
    ctx.fillStyle = '#e07b7b';
    ctx.beginPath();
    ctx.ellipse(0.04, 0.78 + tongue * 0.18, 0.18, 0.18 + tongue * 0.22, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(0, 0.22, 0.17, 0.12, 0, 0, TAU);
  ctx.fill();
  for (const d of [-1, 1]) {
    ctx.beginPath();
    if (blink > 0.5) ctx.fillRect(d * 0.38 - 0.12, -0.2, 0.24, 0.05);
    else ctx.arc(d * 0.38, -0.18, 0.1, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = PAGE;
  for (const d of [-1, 1]) {
    if (blink > 0.5) continue;
    ctx.beginPath();
    ctx.arc(d * 0.38 + 0.03, -0.21, 0.03, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// a mitten-round hand in the picture-book style with the cloak sleeve behind it
function hand(ctx, x, y, s, rot, { grip = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(-0.62, 0.45, 1.24, 3, 0.35);
  ctx.fill();
  ctx.fillStyle = '#5b5248';
  ctx.fillRect(-0.62, 0.5, 1.24, 0.16);
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(0, 0, 0.52, 0.6, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.ellipse(-0.33 + k * 0.22, -0.55 + grip * 0.3, 0.12, 0.3 - grip * 0.12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-0.55, 0.12, 0.17, 0.34, -0.7, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  ctx.fill();
}

function tree(ctx, x, y, s, sway = 0) {
  ctx.fillStyle = '#8b6a4c';
  ctx.fillRect(x - s * 0.08, y - s, s * 0.16, s);
  const k = sway * s * 0.04;
  blob(ctx, x + k, y - s * 1.15, s * 0.5, s * 0.42, LEAF);
  blob(ctx, x - s * 0.3 + k, y - s * 0.95, s * 0.32, s * 0.28, '#7a9c5b');
  blob(ctx, x + s * 0.32 + k, y - s * 1.0, s * 0.3, s * 0.27, '#9dbb76');
}

function hills(ctx, w, h, y, colors, off = 0) {
  colors.forEach((c, n) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-w, h * 2);
    for (let x = -w * 0.2; x <= w * 1.2; x += w / 24) ctx.lineTo(x, y + n * h * 0.06 - Math.sin((x + off * (n + 1)) / w * 3 + n * 1.7) * h * 0.04);
    ctx.lineTo(w * 2, h * 2);
    ctx.fill();
  });
}

function fill(ctx, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(-w, -h, w * 3, h * 3);
}

function sky(ctx, w, h, top, bot) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.8);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(-w, -h, w * 3, h * 3);
}

function ground(ctx, w, h, y, c) {
  ctx.fillStyle = c;
  ctx.fillRect(-w, y, w * 3, h * 2);
}

function heart(ctx, x, y, s, c = CLAY) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x - s * 0.5, y, s * 0.6, 0, TAU);
  ctx.arc(x + s * 0.5, y, s * 0.6, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - s * 1.1, y + s * 0.2);
  ctx.lineTo(x, y + s * 1.4);
  ctx.lineTo(x + s * 1.1, y + s * 0.2);
  ctx.fill();
}

function arms(ctx, x, y, s, a, b) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, s * 0.18);
  ctx.lineCap = 'round';
  for (const [d, ang] of [[-1, a], [1, b]]) {
    ctx.beginPath();
    ctx.moveTo(x + d * 0.3 * s, y - 2.1 * s);
    ctx.lineTo(x + d * 0.3 * s + Math.sin(ang) * d * 1.2 * s, y - 2.1 * s - Math.cos(ang) * 1.2 * s);
    ctx.stroke();
  }
}

function rain(ctx, w, h, m, t, n, a = 0.55) {
  ctx.strokeStyle = `rgba(70,90,100,${a})`;
  ctx.lineWidth = Math.max(1, m * 0.003);
  for (let k = 0; k < n; k++) {
    const x = rnd(k, 1) * w * 1.2 - w * 0.1, y = ((rnd(k, 2) + t * 0.9) % 1) * h * 1.1 - h * 0.05;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - m * 0.006, y + m * 0.03);
    ctx.stroke();
  }
}

// ---- the chapters, each drawn after L(...) places the camera on it ----

function camp(ctx, w, h, f, u, L, ch) {
  const m = Math.min(w, h), gy = h * 0.84, sx = w * 0.6, s = m * 0.05;
  const awake = ch === 1 ? smooth(0, 0.15, u) : 0;
  const hop = ch === 1 ? Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.025 : 0;
  const dx = ch === 0 ? sx - s * 4.9 : lerp(sx - s * 4.9, w * 0.42 + Math.sin(f.bar * Math.PI / 4) * m * 0.08, awake);
  const dy = ch === 0 ? gy - s * 1.8 : lerp(gy - s * 1.8, gy - hop, awake);
  const rx = w * 0.3, ry = gy;
  L(rx, ry - m * 0.1, dx, dy);
  const sun = ch === 0 ? lerp(0.45, 0.3, u) : 0.22;
  sky(ctx, w, h, ch === 0 ? '#f6d9b8' : SKY, ch === 0 ? '#f9ecd6' : '#eef4e8');
  blob(ctx, w * 0.8, h * sun, m * 0.08, m * 0.08, MUSTARD);
  for (let k = 0; k < 3; k++) blob(ctx, ((rnd(k, 9) * w + f.t * m * 0.01 * (k + 1)) % (w * 1.4)) - w * 0.2, h * (0.12 + k * 0.07), m * 0.1, m * 0.03, '#fbf6ec');
  for (let k = 0; k < 5; k++) {
    const bx = ((f.t * m * 0.06 + k * w * 0.23) % (w * 1.3)) - w * 0.15, by = h * (0.2 + 0.05 * Math.sin(k * 2.1 + f.t * 0.3)), fl = Math.sin(f.bar * Math.PI + k) * m * 0.01;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx - m * 0.015, by - fl);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + m * 0.015, by - fl);
    ctx.stroke();
  }
  hills(ctx, w, h, h * 0.62, ['#b9d3a3', '#a3c38a']);
  ground(ctx, w, h, h * 0.8, '#c9b48f');
  tree(ctx, w * 0.14, gy, m * 0.42, Math.sin(f.t * 0.9));
  suv(ctx, sx, gy, s, TEAL, { glass: '#e9f2ef', open: 1 });
  // the ronin: a hat in the back of the car, then up and stretching on the downbeats
  if (ch === 0) {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(sx - s * 3.6, gy - s * 2.5);
    ctx.lineTo(sx - s * 3.1, gy - s * 2.9);
    ctx.lineTo(sx - s * 2.6, gy - s * 2.5);
    ctx.fill();
    dog(ctx, dx, dy, m * 0.03, { sleep: 1, dir: -1 });
    ctx.fillStyle = INK;
    ctx.font = `600 ${m * 0.03}px Georgia, serif`;
    for (let k = 0; k < 2; k++) {
      const z = (f.bar / 4 + k * 0.5) % 1;
      ctx.globalAlpha = 1 - z;
      ctx.fillText('z', dx - m * 0.02 + z * m * 0.03, dy - m * 0.08 - z * m * 0.1);
    }
    ctx.globalAlpha = 1;
  } else {
    const st = f.down;
    walker(ctx, rx, ry, m * 0.065, INK);
    arms(ctx, rx, ry, m * 0.065, 2.4 - st * 1.9, 2.4 - st * 1.9);
    dog(ctx, dx, dy, m * 0.032, { wag: f.bar * TAU, dir: Math.floor(f.bar / 4) % 2 ? 1 : -1, look: 1, run: f.bar * Math.PI });
    if (awake > 0.5) heart(ctx, dx, dy - m * 0.12 - f.beat * m * 0.02, m * 0.012 * (1 + f.beat * 0.5));
  }
}

function trail(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.86, step = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.012;
  const rx = w * 0.36, dx = w * 0.6;
  L(rx, gy - m * 0.1, dx, gy);
  sky(ctx, w, h, '#dbeadf', '#eef3e6');
  hills(ctx, w, h, h * 0.5, ['#c4dbab', '#acc98f', '#94b778'], f.t * m * 0.05);
  const slide = (f.t * m * 0.12) % (w * 0.4);
  for (let n = -1; n < 5; n++) tree(ctx, n * w * 0.4 - slide + w * 0.15, h * 0.74, m * (0.22 + 0.06 * rnd(n + Math.floor(f.t * m * 0.12 / (w * 0.4)), 2)), Math.sin(f.t + n));
  ground(ctx, w, h, h * 0.8, '#d8c39b');
  for (let n = 0; n < 12; n++) {
    const x = ((n * w * 0.11 - f.t * m * 0.2) % (w * 1.3) + w * 1.3) % (w * 1.3) - w * 0.1;
    blob(ctx, x, h * 0.9 + rnd(n, 4) * h * 0.06, m * 0.012, m * 0.006, '#c4ad84');
  }
  walker(ctx, rx, gy - step * 0.5, m * 0.07, INK);
  const back = f.down > 0.4;
  dog(ctx, dx, gy - step, m * 0.035, { wag: f.bar * TAU, dir: back ? -1 : 1, run: f.bar * Math.PI, look: back ? 1 : 0 });
  if (back) heart(ctx, dx + m * 0.01, gy - m * 0.13, m * 0.01 * (1 + f.down));
}

function lookout(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), rx = w * 0.7, ry = h * 0.76, dx = w * 0.86;
  L(rx, ry - m * 0.12, dx, ry);
  sky(ctx, w, h, '#f7c99a', '#f7d7a8');
  blob(ctx, w * 0.3, h * (0.46 - u * 0.06), m * 0.12, m * 0.12, '#f2a65a');
  hills(ctx, w, h, h * 0.52, ['#e3b98a', '#c99a72', '#a77a5c']);
  ctx.fillStyle = '#8b6a4c';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 2);
  ctx.lineTo(w * 0.62, h * 0.74);
  ctx.lineTo(w * 2, h * 0.72);
  ctx.lineTo(w * 2, h * 2);
  ctx.fill();
  for (let k = 0; k < 4; k++) {
    const bx = ((f.t * m * 0.03 + k * w * 0.3) % (w * 1.2)) - w * 0.1;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const fl = Math.sin(f.bar * Math.PI + k) * m * 0.008;
    ctx.moveTo(bx - m * 0.015, h * 0.3 + k * h * 0.03 - fl);
    ctx.lineTo(bx, h * 0.3 + k * h * 0.03);
    ctx.lineTo(bx + m * 0.015, h * 0.3 + k * h * 0.03 - fl);
    ctx.stroke();
  }
  const flash = Math.exp(-((f.bar / 4) % 1) * 12);
  shooter(ctx, rx, ry, m * 0.06, INK, { dir: -1, flash: flash * 0.8 });
  dog(ctx, dx, ry - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.006, m * 0.03, { sit: 1, dir: -1, wag: f.bar * TAU, look: 1 });
  heart(ctx, dx - m * 0.02, h * 0.6 - f.beat * m * 0.01, m * 0.012 * (1 + f.beat * 0.4));
}

function drive(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.8, s = m * 0.06, sx = w * 0.5;
  const bump = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.006;
  const dx = sx + s * 1.6, dy = gy - s * 3.3 - bump;
  L(sx - s, gy - s * 2.6, dx, dy);
  sky(ctx, w, h, '#bfe0e4', '#e8f1e4');
  blob(ctx, w * 0.82, h * 0.18, m * 0.07, m * 0.07, MUSTARD);
  hills(ctx, w, h, h * 0.48, ['#c4dbab', '#a8c68c'], f.t * m * 0.2);
  const roll = f.t * m * 0.9;
  for (let n = -1; n < 6; n++) {
    const x = ((n * w * 0.3 - roll * 0.6) % (w * 1.5) + w * 1.5) % (w * 1.5) - w * 0.2;
    tree(ctx, x, h * 0.72, m * 0.18, 0);
  }
  ground(ctx, w, h, h * 0.72, '#a3c38a');
  ctx.fillStyle = '#8c8577';
  ctx.fillRect(-w, gy - m * 0.03, w * 3, m * 0.2);
  ctx.fillStyle = PAGE;
  for (let n = -1; n < 10; n++) {
    const x = ((n * w * 0.18 - roll) % (w * 1.8) + w * 1.8) % (w * 1.8) - w * 0.3;
    ctx.fillRect(x, gy + m * 0.05, m * 0.07, m * 0.012);
  }
  // the dog's head out of the passenger window, ears streaming; the ronin's hat at the wheel
  ctx.save();
  ctx.translate(0, -bump);
  suv(ctx, sx, gy, s, TEAL, { glass: '#e9f2ef', spin: -f.t * 9 });
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(sx - s * 0.3, gy - s * 2.75);
  ctx.lineTo(sx + s * 0.25, gy - s * 3.25);
  ctx.lineTo(sx + s * 0.8, gy - s * 2.75);
  ctx.fill();
  ctx.restore();
  face(ctx, dx + s * 0.6, dy + s * 0.4, s * 0.55, { tilt: 0.2, tongue: 0.5 + 0.5 * f.beat, flap: 0.6 + 0.4 * Math.sin(f.t * 20) });
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 4; k++) {
    const y = h * (0.3 + k * 0.1), x = ((f.t * m * 2 + k * w * 0.37) % (w * 1.4)) - w * 0.2;
    ctx.beginPath();
    ctx.moveTo(w - x, y);
    ctx.lineTo(w - x + m * 0.12, y);
    ctx.stroke();
  }
}

function bumper(ctx, w, h, f, u, L, close) {
  // the grey day: sitting on the bumper; later (close) the dog leans in
  const m = Math.min(w, h), gy = h * 0.86, rx = w * 0.27;
  const lean = close ? smooth(0, 0.3, u) : 0;
  const dx = close ? lerp(w * 0.5, w * 0.335, lean) : w * 0.52 - smooth(0.3, 1, u) * w * 0.08;
  L(rx, gy - m * 0.1, dx, gy - m * 0.04);
  const clear = close ? smooth(0.6, 1, u) : 0;
  sky(ctx, w, h, mix3('#9eabad', '#c6d6d6', clear), mix3('#b9c4c6', '#dde6e2', clear));
  for (let n = 0; n < 6; n++) blob(ctx, ((w * (0.05 + n * 0.2) + f.t * m * 0.04) % (w * 1.3)) - w * 0.1, h * 0.16 + rnd(n, 3) * h * 0.06, m * 0.16, m * 0.06, '#a3aeb1');
  hills(ctx, w, h, h * 0.6, ['#9fb09b', '#8ba087']);
  ground(ctx, w, h, h * 0.82, '#8f8a7c');
  // puddle rings land on every beat
  for (let k = 0; k < 3; k++) {
    const age = (f.bar - Math.floor(f.bar)) + k, px = w * (0.15 + rnd(Math.floor(f.bar) - k, 5) * 0.7);
    ctx.strokeStyle = `rgba(220,230,232,${Math.max(0, 0.6 - age * 0.2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(px, h * 0.93, m * (0.01 + age * 0.03), m * (0.004 + age * 0.01), 0, 0, TAU);
    ctx.stroke();
  }
  suv(ctx, w * 0.58, gy, m * 0.06, '#5f8f8b', { glass: '#cfdcdc', open: 1 });
  ctx.save();
  ctx.translate(rx, gy);
  ctx.rotate(0.25 - lean * 0.18 + Math.sin(f.bar * Math.PI / 2) * 0.03 + Math.sin(f.t * 0.8) * 0.03);
  walker(ctx, 0, 0, m * 0.06, INK);
  if (close) arms(ctx, 0, 0, m * 0.06, 1.2, 2.2 - lean * 0.6);
  ctx.restore();
  dog(ctx, dx, gy, m * 0.03, { sit: 1, dir: -1, wag: f.bar * TAU * (close ? 1 : 0.2), look: close ? 1 : 0 });
  if (close && lean > 0.9) heart(ctx, (rx + dx) / 2, gy - m * 0.24 - f.beat * m * 0.015, m * 0.014 * (1 + f.beat * 0.4));
  rain(ctx, w, h, m, f.t, Math.round(lerp(90, 0, clear)));
}

function stick(ctx, w, h, f, u, L) {
  // the sky clears; a stick goes up on every bar and the dog bounds after it
  const m = Math.min(w, h), gy = h * 0.86, rx = w * 0.3;
  const q = (f.bar / 4) % 1, k = Math.floor(f.bar / 4);
  const far = w * (0.62 + 0.12 * rnd(k, 2));
  const sxp = lerp(rx + m * 0.05, far, q), syp = gy - m * 0.16 - Math.sin(q * Math.PI) * m * 0.32;
  const dx = lerp(rx + m * 0.12, far, smooth(0.15, 0.9, q)) - (q > 0.9 ? 0 : 0);
  L(rx, gy - m * 0.1, dx, gy);
  sky(ctx, w, h, '#cfe6ea', '#eef5ef');
  blob(ctx, w * 0.8, h * 0.2, m * 0.09, m * 0.09, MUSTARD);
  [CLAY, MUSTARD, LEAF, TEAL].forEach((c, n) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = m * 0.022;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.95, m * (0.62 - n * 0.022), Math.PI, Math.PI + Math.PI * smooth(0, 0.8, u));
    ctx.stroke();
  });
  hills(ctx, w, h, h * 0.66, ['#b8d39f', '#a3c38a']);
  ground(ctx, w, h, h * 0.84, '#d4bf95');
  suv(ctx, w * 0.86, gy, m * 0.04, TEAL, { glass: '#e9f2ef', open: 1 });
  walker(ctx, rx, gy, m * 0.065, INK);
  arms(ctx, rx, gy, m * 0.065, 0.6, lerp(3.4, 0.4, smooth(0, 0.2, q)));
  ctx.save();
  ctx.translate(sxp, syp);
  ctx.rotate(f.bar * 2.5);
  ctx.fillStyle = '#8b6a4c';
  ctx.fillRect(-m * 0.04, -m * 0.006, m * 0.08, m * 0.012);
  ctx.restore();
  dog(ctx, dx, gy - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.03, m * 0.03, { wag: f.bar * TAU, run: f.bar * Math.PI * 2, dir: q < 0.92 ? 1 : -1 });
}

function chase(ctx, w, h, f, u, L) {
  // round and round the SUV, one lap every two bars, leaves thrown up on the beat
  const m = Math.min(w, h), a = (f.bar / 8) * TAU, rxr = w * 0.3;
  const px = (v) => w * 0.5 + Math.cos(v) * rxr, py = (v) => h * 0.88 + Math.sin(v) * h * 0.04;
  L(px(a), py(a) - m * 0.1, px(a - 0.6), py(a - 0.6));
  sky(ctx, w, h, '#cde7ee', '#f0f3e6');
  blob(ctx, w * 0.8, h * 0.2, m * 0.09 * (1 + f.down * 0.08), m * 0.09 * (1 + f.down * 0.08), MUSTARD);
  [CLAY, MUSTARD, LEAF, TEAL].forEach((c, n) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = m * 0.022;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.95, m * (0.62 - n * 0.022), Math.PI, TAU);
    ctx.stroke();
  });
  hills(ctx, w, h, h * 0.66, ['#b8d39f', '#a3c38a']);
  ground(ctx, w, h, h * 0.84, '#d4bf95');
  suv(ctx, w * 0.5, h * 0.86, m * 0.045, TEAL, { glass: '#e9f2ef', open: 1 });
  const hop = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.015;
  const runner = () => walker(ctx, px(a), py(a) - hop, m * 0.055, INK);
  const pup = () => dog(ctx, px(a - 0.6), py(a - 0.6) - hop * 1.5, m * 0.03, { wag: f.bar * TAU, run: f.bar * Math.PI * 2, dir: Math.sin(a - 0.6) > 0 ? -1 : 1 });
  if (Math.sin(a) <= 0) runner();
  if (Math.sin(a - 0.6) <= 0) pup();
  if (Math.sin(a) > 0) runner();
  if (Math.sin(a - 0.6) > 0) pup();
  // leaves kicked up on every beat
  const n0 = Math.floor(f.bar);
  for (let b = 0; b < 3; b++) for (let k = 0; k < 5; k++) {
    const age = f.bar - (n0 - b), sd = (n0 - b) * 7 + k;
    const x = px((n0 - b) / 8 * TAU) + (rnd(sd, 1) - 0.5) * m * 0.2 * age;
    const y = h * 0.86 - Math.sin(Math.min(1, age / 2.5) * Math.PI) * m * (0.1 + rnd(sd, 2) * 0.15);
    blob(ctx, x, y, m * 0.008, m * 0.004, [CLAY, MUSTARD, LEAF][k % 3]);
  }
}

function sunset(ctx, w, h, f, u, L) {
  const m = Math.min(w, h), gy = h * 0.82, rx = w * 0.42, dx = w * 0.58;
  const jump = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.06;
  L(rx, gy - m * 0.12, dx, gy - jump);
  sky(ctx, w, h, '#e98d6a', '#f7cf8f');
  blob(ctx, w * 0.5, h * (0.6 + u * 0.1), m * 0.16 * (1 + f.down * 0.04), m * 0.16 * (1 + f.down * 0.04), '#f8e1a6');
  hills(ctx, w, h, h * 0.66, ['#c98a63', '#a86b52']);
  ground(ctx, w, h, h * 0.8, '#7d5444');
  suv(ctx, w * 0.8, gy, m * 0.05, '#4c3a3a', { open: 1, lights: 0.5 + 0.5 * f.beat });
  dancer(ctx, rx, gy, m * 0.07, '#3b2a27', f.bar);
  dog(ctx, dx, gy - jump, m * 0.033, { wag: f.bar * TAU, dir: -1, look: 1, run: f.bar * Math.PI });
  for (let k = 0; k < 8; k++) {
    const ph = (f.t * 0.2 + rnd(k, 3)) % 1;
    blob(ctx, rnd(k, 4) * w, h * (0.8 - ph * 0.6), m * 0.004 * (1 + f.beat), m * 0.004 * (1 + f.beat), '#fff2c8');
  }
}

function night(ctx, w, h, f, u, L, inside) {
  const m = Math.min(w, h), cx = w * 0.5, cy = h * 0.8, bw = m * 0.95, bh = m * 0.36;
  L(cx - bw * 0.3, cy - m * 0.12, cx + bw * 0.3, cy - m * 0.06);
  fill(ctx, w, h, '#2c3a55');
  for (let n = 0; n < 70; n++) {
    const tw = 0.5 + 0.5 * Math.sin(f.bar * Math.PI * 0.5 + n);
    blob(ctx, rnd(n, 1) * w, rnd(n, 2) * h * 0.6, m * 0.003 * (1 + tw), m * 0.003 * (1 + tw), PAGE);
  }
  const shoot = (f.bar / 16) % 1;
  if (shoot < 0.2) {
    ctx.strokeStyle = PAGE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * (0.2 + shoot * 2), h * (0.1 + shoot));
    ctx.lineTo(w * (0.14 + shoot * 2), h * (0.07 + shoot));
    ctx.stroke();
  }
  blob(ctx, w * 0.82, h * 0.18, m * 0.05, m * 0.05, PAGE);
  blob(ctx, w * 0.84, h * 0.17, m * 0.045, m * 0.045, '#2c3a55');
  ground(ctx, w, h, h * 0.8, '#1f2a40');
  if (!inside) {
    suv(ctx, cx, cy, m * 0.07, '#5f8f8b', { glass: '#f2d58a' });
    tree(ctx, w * 0.15, cy, m * 0.4, Math.sin(f.t * 0.5));
    return;
  }
  ctx.fillStyle = '#5f8f8b';
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - bh, bw, bh * 0.9, m * 0.04);
  ctx.fill();
  ctx.fillStyle = '#e8d9b6';
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2 + m * 0.03, cy - bh + m * 0.03, bw - m * 0.06, bh * 0.9 - m * 0.06, m * 0.03);
  ctx.fill();
  ctx.fillStyle = '#2c3a55';
  ctx.beginPath();
  ctx.roundRect(cx + bw * 0.12, cy - bh + m * 0.06, bw * 0.28, bh * 0.32, m * 0.02);
  ctx.fill();
  blob(ctx, cx + bw * 0.24, cy - bh + m * 0.12, m * 0.006, m * 0.006, PAGE);
  blob(ctx, cx + bw * 0.31, cy - bh + m * 0.15, m * 0.004, m * 0.004, PAGE);
  for (const wx of [-0.3, 0.3]) blob(ctx, cx + bw * wx, cy, m * 0.05, m * 0.05, '#1f2a40');
  // a blanket that breathes in time, a hat on the pillow, the dog curled at the feet
  const breathe = Math.sin(f.bar * Math.PI / 4) * m * 0.006;
  blob(ctx, cx - bw * 0.05, cy - m * 0.11 - breathe, bw * 0.3, m * 0.05, CLAY);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(cx - bw * 0.42, cy - m * 0.13);
  ctx.lineTo(cx - bw * 0.33, cy - m * 0.19);
  ctx.lineTo(cx - bw * 0.24, cy - m * 0.13);
  ctx.fill();
  dog(ctx, cx + bw * 0.3, cy - m * 0.06 - breathe * 0.5, m * 0.028, { sleep: 1, dir: -1 });
  ctx.fillStyle = PAGE;
  ctx.font = `600 ${m * 0.025}px Georgia, serif`;
  const z = (f.bar / 4) % 1;
  ctx.globalAlpha = 1 - z;
  ctx.fillText('z', cx + bw * 0.3, cy - m * 0.12 - z * m * 0.08);
  ctx.globalAlpha = 1;
}

function mix3(a, b, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}

// ---- first-person shots: the ronin's own eyes and hands ----

function pov(ctx, w, h, f, u, ch) {
  const m = Math.min(w, h), bob = Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.012;
  if (ch === 1) {
    // lying in the back, looking out of the open tailgate: a nose arrives on the beat
    sky(ctx, w, h, SKY, '#eef4e8');
    blob(ctx, w * 0.7, h * 0.25, m * 0.06, m * 0.06, MUSTARD);
    hills(ctx, w, h, h * 0.55, ['#b9d3a3', '#a3c38a']);
    ground(ctx, w, h, h * 0.75, '#c9b48f');
    const pop = smooth(0, 0.25, ((f.bar / 8) % 1));
    face(ctx, w * 0.5 + Math.sin(f.bar * Math.PI / 2) * m * 0.05, h * (1.05 - 0.4 * pop) - f.beat * m * 0.02, m * 0.22, { tilt: Math.sin(f.bar * Math.PI / 2) * 0.25, tongue: f.beat, flap: f.beat });
    ctx.fillStyle = '#2f3b3a';
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.roundRect(w * 0.12, h * 0.12, w * 0.76, h * 0.8, m * 0.05);
    ctx.fill('evenodd');
    ctx.fillStyle = CLAY;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 1.05, w * 0.5, h * 0.16, 0, 0, TAU);
    ctx.fill();
    return;
  }
  if (ch === 2 || ch === 8) {
    // own boots on the path, the dog trotting (or racing) ahead and looking back
    const fast = ch === 8;
    sky(ctx, w, h, '#dbeadf', '#eef3e6');
    hills(ctx, w, h, h * 0.3, ['#c4dbab', '#acc98f'], f.t * m * 0.1);
    ground(ctx, w, h, h * 0.4, '#d8c39b');
    const speed = fast ? 1.4 : 0.5;
    for (let n = 0; n < 16; n++) {
      const z = ((n / 16 + f.t * speed * 0.25) % 1);
      blob(ctx, w * 0.5 + (rnd(n, 3) - 0.5) * w * (0.2 + z), h * (0.42 + z * 0.6), m * 0.01 * (1 + z * 3), m * 0.004 * (1 + z * 3), '#c4ad84');
    }
    const dx = w * 0.5 + Math.sin(f.bar * Math.PI / 4) * w * 0.12;
    dog(ctx, dx, h * 0.6 - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.03, m * 0.05, { wag: f.bar * TAU, run: f.bar * Math.PI * 2, dir: f.down > 0.4 ? -1 : 1, look: 1 });
    const n = Math.floor(f.bar), fr = f.bar - n;
    for (const side of [-1, 1]) {
      const up = side === (n % 2 ? 1 : -1) ? Math.sin(fr * Math.PI) : 0;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + side * m * 0.13, h * 0.98 - up * m * 0.1, m * 0.07, m * 0.14, side * 0.1, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 1.25, w * 0.4, h * 0.2 + bob, 0, 0, TAU);
    ctx.fill();
    return;
  }
  if (ch === 3) {
    // through the viewfinder: the valley, framed, and then a nose walks into the shot
    const u8 = (f.bar / 8) % 1;
    sky(ctx, w, h, '#f7c99a', '#f7d7a8');
    blob(ctx, w * 0.42, h * 0.38, m * 0.2, m * 0.2, '#f2a65a');
    hills(ctx, w, h, h * 0.5, ['#e3b98a', '#c99a72', '#a77a5c'], Math.sin(f.t * 0.3) * m * 0.1);
    const peek = smooth(0.2, 0.6, u8);
    face(ctx, w * (1.25 - 0.45 * peek), h * (0.95 - 0.1 * peek), m * 0.2, { tilt: -0.3 + 0.15 * Math.sin(f.bar * Math.PI), tongue: f.beat, flap: f.beat * 0.5 });
    ctx.strokeStyle = PAGE;
    ctx.lineWidth = Math.max(2, m * 0.005);
    const fx = w * 0.12, fy = h * 0.14, fw = w * 0.76, fh = h * 0.66, c = m * 0.06;
    for (const [sx, sy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = fx + sx * fw, y = fy + sy * fh, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y + dy * c);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * c, y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.47, m * (0.02 + f.beat * 0.008), 0, TAU);
    ctx.stroke();
    ctx.fillStyle = PAGE;
    ctx.font = `600 ${m * 0.022}px ui-monospace, Menlo, monospace`;
    ctx.fillText(peek > 0.9 ? '1/250  f8   ♥' : '1/250  f8', fx + c * 0.4, fy + fh - c * 0.4);
    const shut = Math.exp(-((f.bar / 4) % 1) * 14);
    ctx.fillStyle = `rgba(40,30,25,${0.5 * shut})`;
    ctx.fillRect(0, 0, w, h);
    return;
  }
  if (ch === 4) {
    // behind the wheel: the road coming at you, the dog's head out of the passenger side
    sky(ctx, w, h, '#bfe0e4', '#eef3e6');
    hills(ctx, w, h, h * 0.42, ['#c4dbab', '#a8c68c'], f.t * m * 0.05);
    ground(ctx, w, h, h * 0.5, '#a3c38a');
    ctx.fillStyle = '#8c8577';
    ctx.beginPath();
    ctx.moveTo(w * 0.48, h * 0.5);
    ctx.lineTo(w * 0.52, h * 0.5);
    ctx.lineTo(w * 0.95, h);
    ctx.lineTo(w * 0.05, h);
    ctx.fill();
    for (let n = 0; n < 6; n++) {
      const z = ((n / 6 + f.bar / 4) % 1), zz = z * z;
      ctx.fillStyle = PAGE;
      ctx.fillRect(w * 0.5 - m * 0.004 * (1 + zz * 6), h * (0.5 + zz * 0.5), m * 0.008 * (1 + zz * 6), m * 0.02 * (1 + zz * 5));
    }
    for (let n = 0; n < 5; n++) {
      const z = ((n / 5 + f.t * 0.3) % 1), zz = z * z;
      for (const d of [-1, 1]) tree(ctx, w * 0.5 + d * w * (0.06 + zz * 0.7), h * (0.5 + zz * 0.45), m * (0.04 + zz * 0.5), 0);
    }
    ctx.fillStyle = '#3e4a49';
    ctx.beginPath();
    ctx.rect(-w, -h, w * 3, h * 3);
    ctx.roundRect(w * 0.06, h * 0.08, w * 0.88, h * 0.62, m * 0.06);
    ctx.fill('evenodd');
    ctx.fillStyle = '#56625f';
    ctx.fillRect(-w, h * 0.68, w * 3, h);
    face(ctx, w * 0.86, h * 0.48 + Math.sin(f.bar * Math.PI) * m * 0.01, m * 0.13, { tilt: 0.4, tongue: 0.6 + 0.4 * f.beat, flap: 0.5 + 0.5 * Math.sin(f.t * 22) });
    // the wheel and two hands on it, tapping along
    const steer = Math.sin(f.t * 0.6) * 0.12;
    ctx.save();
    ctx.translate(w * 0.38, h * 1.02);
    ctx.rotate(steer);
    ctx.strokeStyle = '#2a2622';
    ctx.lineWidth = m * 0.04;
    ctx.beginPath();
    ctx.arc(0, 0, m * 0.3, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.restore();
    const tap = f.beat * m * 0.015;
    hand(ctx, w * 0.38 + Math.cos(Math.PI * 1.18 + steer) * m * 0.3, h * 1.02 + Math.sin(Math.PI * 1.18 + steer) * m * 0.3 - tap, m * 0.07, -0.5 + steer, { grip: 0.6 });
    hand(ctx, w * 0.38 + Math.cos(Math.PI * 1.82 + steer) * m * 0.3, h * 1.02 + Math.sin(Math.PI * 1.82 + steer) * m * 0.3, m * 0.07, 0.5 + steer, { grip: 0.6 });
    return;
  }
  if (ch === 5 || ch === 6) {
    // looking down from the bumper: knees, a puddle taking the rain; then a head on the lap
    const lean = ch === 6 ? smooth(0, 0.2, u) : 0, clear = ch === 6 ? smooth(0.6, 1, u) : 0;
    fill(ctx, w, h, mix3('#8f8a7c', '#a69e88', clear));
    blob(ctx, w * 0.5, h * 0.3, w * 0.42, h * 0.17, mix3('#6f7a7c', '#9fbfc4', clear));
    // in the puddle: the ronin's own hat, upside down, wobbling with the rain
    const wob = Math.sin(f.t * 3) * m * 0.006 + f.beat * m * 0.006 * (1 - clear);
    ctx.fillStyle = 'rgba(72,65,58,0.55)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - m * 0.12 + wob, h * 0.2);
    ctx.lineTo(w * 0.5 + m * 0.12 - wob, h * 0.2);
    ctx.lineTo(w * 0.5, h * 0.2 + m * 0.08);
    ctx.fill();
    const n0 = Math.floor(f.bar);
    for (let b = 0; b < 3; b++) {
      const age = f.bar - (n0 - b), x = w * (0.3 + rnd(n0 - b, 8) * 0.4), y = h * (0.24 + rnd(n0 - b, 9) * 0.12);
      ctx.strokeStyle = `rgba(230,236,236,${Math.max(0, 0.8 - age * 0.3) * (1 - clear)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, m * (0.01 + age * 0.05), m * (0.004 + age * 0.018), 0, 0, TAU);
      ctx.stroke();
    }
    // two thighs running up from the bottom of the frame to the knees
    ctx.fillStyle = INK;
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + d * w * 0.06, h * 1.05);
      ctx.lineTo(w * 0.5 + d * w * 0.44, h * 1.05);
      ctx.lineTo(w * 0.5 + d * w * 0.24, h * 0.6);
      ctx.lineTo(w * 0.5 + d * w * 0.1, h * 0.6);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + d * w * 0.17, h * 0.6, w * 0.075, m * 0.06, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#5b5248';
    for (const d of [-1, 1]) ctx.fillRect(w * 0.5 + d * w * 0.17 - w * 0.06, h * 0.56, w * 0.12, m * 0.01);
    if (ch === 6) {
      face(ctx, w * 0.5, h * lerp(1.3, 0.74, lean) + Math.sin(f.bar * Math.PI / 2) * m * 0.01, m * 0.2, { tilt: 0.25, blink: (f.bar % 8) < 0.6 ? 1 : 0 });
      const stroke = Math.sin(f.bar * Math.PI / 2) * m * 0.1;
      hand(ctx, w * 0.5 + stroke, h * 0.5 + Math.abs(stroke) * 0.3, m * 0.09, -1.6 + stroke / m, { grip: 0.2 });
    } else {
      // hands clasped between the knees, thumbs turning over each other
      const tw = Math.sin(f.bar * Math.PI / 2) * 0.15;
      hand(ctx, w * 0.47, h * 0.74, m * 0.08, 0.5 + tw, { grip: 0.9 });
      hand(ctx, w * 0.53, h * 0.75, m * 0.08, -0.5 + tw, { grip: 0.9 });
      const peek = smooth(0.15, 0.8, (f.bar / 8) % 1) * smooth(0.2, 0.6, u);
      if (peek > 0) dog(ctx, w * (1.15 - 0.33 * peek), h * 0.52, m * 0.06, { sit: 1, dir: -1, look: 1, wag: f.bar * Math.PI });
    }
    rain(ctx, w, h, m, f.t, Math.round(lerp(60, 0, clear)), 0.35);
    return;
  }
  if (ch === 7) {
    // own hand holding up the stick; the dog's eyes follow it side to side on the beat
    sky(ctx, w, h, '#cfe6ea', '#eef5ef');
    hills(ctx, w, h, h * 0.55, ['#b8d39f', '#a3c38a']);
    ground(ctx, w, h, h * 0.75, '#d4bf95');
    const swing = Math.sin(f.bar * Math.PI / 2);
    face(ctx, w * 0.5, h * 0.72 - Math.abs(Math.sin(f.bar * Math.PI)) * m * 0.04, m * 0.24, { tilt: swing * 0.3, tongue: 0.7, flap: f.beat });
    const hx = w * 0.5 + swing * w * 0.25, hy = h * 0.3;
    ctx.save();
    ctx.translate(hx, hy - m * 0.05);
    ctx.rotate(0.2 + swing * 0.3);
    ctx.fillStyle = '#8b6a4c';
    ctx.beginPath();
    ctx.roundRect(-m * 0.2, -m * 0.018, m * 0.4, m * 0.036, m * 0.018);
    ctx.fill();
    ctx.restore();
    hand(ctx, hx, hy, m * 0.11, swing * 0.3, { grip: 0.9 });
    return;
  }
  if (ch === 9) {
    // dancing at sunset: own arms up, the dog jumping up into the frame on every beat
    sky(ctx, w, h, '#e98d6a', '#f7cf8f');
    blob(ctx, w * 0.5, h * 0.62, m * 0.2, m * 0.2, '#f8e1a6');
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(Math.sin(f.bar * Math.PI / 2) * 0.08);
    ctx.translate(-w / 2, -h / 2);
    hills(ctx, w, h, h * 0.7, ['#c98a63', '#a86b52']);
    ground(ctx, w, h, h * 0.85, '#7d5444');
    ctx.restore();
    const j = Math.abs(Math.sin(f.bar * Math.PI));
    face(ctx, w * 0.5 + Math.sin(f.bar * Math.PI / 4) * w * 0.15, h * (1.1 - j * 0.45), m * 0.2, { tilt: Math.sin(f.bar) * 0.2, tongue: 1, flap: j });
    const up = Math.sin(f.bar * Math.PI);
    hand(ctx, w * 0.2 - up * m * 0.03, h * (0.32 + up * 0.08), m * 0.1, -0.4 + up * 0.2);
    hand(ctx, w * 0.8 + up * m * 0.03, h * (0.32 - up * 0.08), m * 0.1, 0.4 + up * 0.2);
    return;
  }
  // ch 10: lying in the back at night: the window full of stars, a dog ear rising with each breath
  fill(ctx, w, h, '#2c3a55');
  for (let n = 0; n < 90; n++) {
    const tw = 0.5 + 0.5 * Math.sin(f.bar * Math.PI * 0.5 + n);
    blob(ctx, ((rnd(n, 5) * w + f.t * m * 0.06) % w), rnd(n, 6) * h * 0.7, m * 0.003 * (1 + tw), m * 0.003 * (1 + tw), PAGE);
  }
  const mx = w * (0.75 - f.p * 0.3);
  blob(ctx, mx, h * 0.25, m * 0.06, m * 0.06, PAGE);
  blob(ctx, mx + w * 0.02, h * 0.24, m * 0.054, m * 0.054, '#2c3a55');
  // a shooting star across the window every bar, and a slow aurora wash
  const sq = (f.bar / 4) % 1, sk = Math.floor(f.bar / 4);
  const sx0 = w * (0.2 + rnd(sk, 3) * 0.4), sy0 = h * (0.12 + rnd(sk, 4) * 0.2);
  ctx.strokeStyle = `rgba(244,236,220,${1 - sq})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(sx0 + sq * w * 0.3, sy0 + sq * h * 0.15);
  ctx.lineTo(sx0 + sq * w * 0.3 - w * 0.08, sy0 + sq * h * 0.15 - h * 0.04);
  ctx.stroke();
  const ag = ctx.createLinearGradient(0, h * 0.1, 0, h * 0.6);
  ag.addColorStop(0, `rgba(127,177,173,${0.18 + 0.12 * Math.sin(f.t * 0.5)})`);
  ag.addColorStop(1, 'rgba(127,177,173,0)');
  ctx.fillStyle = ag;
  ctx.fillRect(w * (0.1 + 0.1 * Math.sin(f.t * 0.3)), 0, w * 0.6, h * 0.7);
  ctx.fillStyle = '#3f5a5c';
  ctx.beginPath();
  ctx.rect(-w, -h, w * 3, h * 3);
  ctx.roundRect(w * 0.15, h * 0.08, w * 0.7, h * 0.6, m * 0.05);
  ctx.fill('evenodd');
  const breathe = Math.sin(f.bar * Math.PI / 4);
  blob(ctx, w * 0.5, h * (1.02 - breathe * 0.015), w * 0.55, h * 0.24, CLAY);
  ctx.save();
  ctx.translate(w * 0.66, h * (0.82 - breathe * 0.02));
  ctx.fillStyle = DOG;
  ctx.beginPath();
  ctx.ellipse(0, 0, m * 0.14, m * 0.09, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = EAR;
  ctx.beginPath();
  ctx.ellipse(-m * 0.05, -m * 0.06, m * 0.035, m * 0.07, 0.6 + breathe * 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export default {
  kind: '2d',
  look: { fg: '#3b342e', accent: '#c9785a', scrim: '#f4ecdc' },
  style: { fps: 12, overlay: 'paper', type: 'serif' },
  acts: TEXT.map((text, k) => ({ at: MARKS[k + 1] + 0.004, until: (MARKS[k + 2] ?? 0.985) - 0.004, text })),
  draw(ctx, w, h, f) {
    const m = Math.min(w, h), { i: ch, u } = cut(f.p, MARKS);
    const cad = CAD[ch], e = every(f, cad), list = FR[ch];
    const fr = list[(e.i + ch) % list.length];
    const E = 0.4 + 0.6 * (f.energy ?? 0.6);
    const into = f.bar - e.i * cad;
    fill(ctx, w, h, PAGE);
    ctx.save();
    // a little whip into every other new framing
    const whip = e.i % 2 ? Math.exp(-6 * into) * w * 0.18 * (e.i % 4 === 1 ? 1 : -1) : 0;
    ctx.translate(whip, -f.beat * m * 0.004 * E);

    if (fr === 'pov' || (ch === 10 && fr === 'pov')) {
      const k = 1.04 + 0.06 * e.u + 0.02 * Math.sin(f.t * 0.7);
      ctx.translate(w / 2 + Math.sin(f.t * 0.5) * w * 0.02, h / 2);
      ctx.scale(k, k);
      ctx.rotate(Math.sin(f.t * 0.37) * 0.03);
      ctx.translate(-w / 2, -h / 2);
      pov(ctx, w, h, f, u, ch);
    } else {
      // the camera: wide, on the ronin, on the dog, or the reverse angle
      const L = (rx, ry, dx, dy) => {
        let z = 1.04, cx = w / 2, cy = h / 2, flip = 1;
        if (fr === 'ron') { z = 2.1; cx = rx; cy = ry; }
        if (fr === 'dog') { z = 2.7; cx = dx; cy = dy - m * 0.05; }
        if (fr === 'rev') { z = 1.5; cx = (rx + dx) / 2; cy = (ry + dy) / 2 - m * 0.02; flip = -1; }
        z *= 1 + 0.1 * e.u + 0.03 * Math.sin(f.t * 0.6);
        cx += Math.sin(f.t * 0.45) * w * 0.035 * (fr === 'wide' ? 1 : 0.5);
        cy += Math.cos(f.t * 0.31) * h * 0.015;
        cx = clamp(cx, w / (2 * z), w - w / (2 * z));
        cy = clamp(cy, h / (2 * z), h - h / (2 * z));
        ctx.translate(w / 2, h / 2);
        ctx.scale(z * flip, z);
        ctx.translate(-cx, -cy);
      };
      if (ch <= 1) camp(ctx, w, h, f, u, L, ch);
      else if (ch === 2) trail(ctx, w, h, f, u, L);
      else if (ch === 3) lookout(ctx, w, h, f, u, L);
      else if (ch === 4) drive(ctx, w, h, f, u, L);
      else if (ch === 5) bumper(ctx, w, h, f, u, L, false);
      else if (ch === 6) bumper(ctx, w, h, f, u, L, true);
      else if (ch === 7) stick(ctx, w, h, f, u, L);
      else if (ch === 8) chase(ctx, w, h, f, u, L);
      else if (ch === 9) sunset(ctx, w, h, f, u, L);
      else night(ctx, w, h, f, u, L, fr !== 'wide' || u > 0.5);
    }
    ctx.restore();

    // a paper iris opens each new chapter; a soft page-coloured breath on each phrase
    const since = (f.p - MARKS[ch]) * f.len * f.bpm / 60;
    if (ch > 0 && since < 3) {
      const r = Math.hypot(w, h) * smooth(0, 2.5, since);
      ctx.fillStyle = PAGE;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.max(1, r), 0, TAU);
      ctx.fill('evenodd');
    } else if (f.pu < 0.0625) {
      ctx.fillStyle = `rgba(244,236,220,${0.3 * (1 - f.pu * 16) * E})`;
      ctx.fillRect(0, 0, w, h);
    }
    // the last seconds: the page closes like a book
    if (f.p > 0.975) {
      ctx.fillStyle = PAGE;
      ctx.globalAlpha = smooth(0.975, 0.995, f.p);
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }
  },
};
