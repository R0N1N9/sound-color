// Banana Pancakes — Jack Johnson. A rainy morning as an excuse to slow down,
// stay in, and pretend the world can wait.
// STYLE: Saul-Bass-style flat cut shapes: yellow, black and brown paper,
// angular hand-cut edges, hard diagonals, bars sliding like a title sequence.
// STORY (over the whole song): waking in the back of the SUV to rain on the
// roof; craving pancakes; lighting the stove under the tailgate; mixing batter;
// the world knocks (the phone, the road) and gets ignored; flipping a stack;
// the rain leans in harder; radio on, a small dance in the dry square; then
// out into the rain itself, dancing, soaked (the climax); the rain stops, sun,
// sitting by the SUV with the stack; the bars slide away.
// Each chapter cuts between framings on the music (every 16/8/4 beats):
// wide camp, close on the ronin, first-person (looking out of the tailgate,
// own hands, own feet), inserts (pan, flame, phone, puddles).
import { rnd, mix, suv, dancer, walker, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.43, 0.53, 0.63, 0.72, 0.86, 0.95];
// beats per framing in each chapter: spacious, then busier, fastest at the climax
const CAD = [16, 16, 16, 8, 8, 8, 8, 8, 4, 8, 16];
const SHOTS = [
  ['title'],
  ['roof', 'camp', 'drops', 'camp'],
  ['camp', 'flame', 'close', 'gate'],
  ['bowl', 'close', 'camp', 'bowl'],
  ['phone', 'close', 'road', 'phone'],
  ['pan', 'stack', 'camp', 'pan'],
  ['camp', 'tarp', 'gate', 'close'],
  ['dry', 'feet', 'camp', 'dry'],
  ['rain', 'feet', 'puddle', 'dry', 'rain', 'close'],
  ['sun', 'stack', 'sit', 'sun'],
  ['sun'],
];
const Y = '#ffd401', K = '#211c08', B = '#504413', W = '#f6f0dc', O = '#c5a60e';

export default {
  kind: '2d',
  look: { fg: '#211c08', accent: '#211c08', scrim: '#ffd401' },
  style: { fps: 12, overlay: 'grain', grade: 'contrast(1.05)', type: 'caps', kick: 0.5 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Rain on the roof. Nowhere to be.' },
    { at: 0.14, until: 0.235, text: 'A craving, and all morning to answer it.' },
    { at: 0.24, until: 0.325, text: 'Make something slow. Let the clock wait.' },
    { at: 0.33, until: 0.425, text: 'The world knocks. Pretend you did not hear.' },
    { at: 0.43, until: 0.525, text: 'One more. Then one more.' },
    { at: 0.53, until: 0.625, text: 'The rain leans in. Pull everything close.' },
    { at: 0.63, until: 0.715, text: 'Turn a lazy day into a small celebration.' },
    { at: 0.72, until: 0.855, text: 'Step out. Let it soak you.' },
    { at: 0.86, until: 0.945, text: 'The sky clears. The stack is still warm.' },
    { at: 0.95, until: 0.995, text: 'Tomorrow can have the next morning.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), { i: ch } = cut(p, MARKS);
    const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad;
    const list = SHOTS[ch], shot = list[(run.i + ch) % list.length];
    // song shape: quiet start, building middle, peak at the climax, calm coda
    const I = 0.35 + 0.45 * smooth(0.05, 0.7, p) + 0.2 * smooth(0.7, 0.75, p) - 0.45 * smooth(0.85, 0.95, p);
    const chStart = (MARKS[ch] * f.len * f.bpm) / 60, sinceCh = bar - chStart;
    const storm = ch >= 6 && ch <= 8 ? 1 : 0;
    const rainAmt = ch === 0 ? 0.1 : ch === 1 ? 0.5 + 0.5 * smooth(0.05, 0.12, p) : ch >= 9 ? 1 - smooth(0.86, 0.9, p) : storm ? 1.4 : 1;
    // the climax swaps paper: black ground, yellow figures, every other 8 beats
    const inv = ch === 8 && Math.floor(bar / 8) % 2 === 1;
    const BG = inv ? K : Y, FG = inv ? Y : K;

    // hand-cut paper: every corner nudged a little, the same way every frame
    const shape = (pts, fill, seed = 0) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], n) => ctx[n ? 'lineTo' : 'moveTo'](x + (rnd(seed + n, 1) - 0.5) * m * 0.008, y + (rnd(seed + n, 2) - 0.5) * m * 0.008));
      ctx.closePath();
      ctx.fill();
    };
    const disc = (x, y, r, fill, sides = 18, seed = 0) => {
      const pts = [];
      for (let n = 0; n < sides; n++) pts.push([x + Math.cos((n / sides) * TAU) * r, y + Math.sin((n / sides) * TAU) * r]);
      shape(pts, fill, seed);
    };
    // rain as slashes; each beat gives them a shove
    const rain = (amount, color = FG, area = [-w * 0.1, -h * 0.1, w * 1.1, h * 1.1]) => {
      const [x0, y0, x1, y1] = area, push = (1 - beat) * 0.12 * I;
      for (let n = 0; n < 90 * amount; n++) {
        const sp = 0.8 + rnd(n, 1) * 0.6;
        const x = x0 + ((rnd(n, 2) * (x1 - x0) + t * m * 0.08 * (1 + storm)) % (x1 - x0));
        const y = y0 + ((rnd(n, 3) * (y1 - y0) + (t * sp * 0.9 + Math.floor(bar) * 0.07 + push) * h) % (y1 - y0));
        const len = m * (0.05 + 0.03 * storm);
        shape([[x, y], [x + m * 0.006, y], [x - m * 0.012 * (1 + storm), y + len], [x - m * 0.018 * (1 + storm), y + len]], color, n * 3);
      }
    };
    const tree = (x, y, s, col = FG) => {
      const sway = Math.sin(t * 1.3) * s * 0.02 + (1 - bar % 1) * s * 0.015 * storm;
      shape([[x - s * 0.06, y], [x + s * 0.06, y], [x + s * 0.03, y - s * 0.55], [x - s * 0.03, y - s * 0.55]], col, 10);
      shape([[x - s * 0.7 + sway, y - s * 0.5], [x - s * 0.2 + sway, y - s * 0.9], [x + s * 0.35 + sway, y - s * 0.95], [x + s * 0.8 + sway, y - s * 0.55], [x + s * 0.3, y - s * 0.42], [x - s * 0.3, y - s * 0.44]], col, 20);
      shape([[x - s * 0.02, y - s * 0.55], [x - s * 0.35 + sway, y - s * 0.75], [x - s * 0.3 + sway, y - s * 0.73]], col, 30);
    };
    const ground = (yl, yr, col = B) => shape([[-w * 0.2, yl], [w * 1.2, yr], [w * 1.2, h * 1.2], [-w * 0.2, h * 1.2]], col, 1);
    // the ronin in each pose; steps and nods land on the beat
    const ronin = (x, y, s, pose, col = FG) => {
      const hop = Math.abs(Math.sin(bar * Math.PI));
      if (pose === 'dance') return dancer(ctx, x, y, s, col, bar);
      ctx.save();
      ctx.translate(x, y);
      if (pose === 'walk') {
        ctx.translate(0, -hop * s * 0.25);
        ctx.strokeStyle = col;
        ctx.lineWidth = s * 0.3;
        ctx.lineCap = 'round';
        const st = Math.sin(bar * Math.PI) * s * 0.5;
        ctx.beginPath();
        ctx.moveTo(-s * 0.2, -s * 0.2);
        ctx.lineTo(-s * 0.2 + st, s * 0.2);
        ctx.moveTo(s * 0.2, -s * 0.2);
        ctx.lineTo(s * 0.2 - st, s * 0.2);
        ctx.stroke();
      }
      if (pose === 'crouch' || pose === 'sit') ctx.scale(1, pose === 'sit' ? 0.7 : 0.75);
      ctx.rotate((pose === 'nod' ? 0.05 : 0.02) * Math.sin(bar * Math.PI));
      walker(ctx, 0, 0, s, col);
      ctx.restore();
    };
    const pose = ch <= 1 ? 'walk' : ch <= 3 ? 'crouch' : ch === 4 ? 'nod' : ch <= 6 ? 'crouch' : ch <= 8 ? 'dance' : 'sit';

    // the camera: a slow drift, a punch on every bar's downbeat, a nudge on each beat
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // each framing also creeps in and slides a little, so no frame is ever still
    const zoom = 1.04 + 0.03 * down * I + 0.008 * beat * I + 0.02 * Math.sin(t * 0.2) + 0.07 * run.u;
    ctx.translate(w / 2 + Math.sin(t * 0.37) * m * 0.01 + (run.u - 0.5) * m * 0.06 * (run.i % 2 ? 1 : -1), h / 2 + Math.cos(t * 0.29) * m * 0.008);
    ctx.scale(zoom, zoom);
    ctx.rotate(Math.sin(t * 0.23) * 0.01 + (ch === 8 ? Math.sin(bar * Math.PI * 0.5) * 0.02 : 0));
    ctx.translate(-w / 2, -h / 2);

    if (shot === 'title') {
      // the title bars slide in on hard diagonals; drops fall on each bar
      for (let n = 0; n < 5; n++) {
        const go = smooth(n * 2, n * 2 + 6, bar) + beat * 0.04 * (n % 2 ? 1 : -1) + Math.sin(t * 0.8 + n) * 0.02, y = h * (0.15 + n * 0.17);
        shape([[-w * 0.3 + go * w * 0.4 - n * 20, y], [w * 0.2 + go * w * 0.6, y - h * 0.04], [w * 0.2 + go * w * 0.6, y + h * 0.04], [-w * 0.3 + go * w * 0.4 - n * 20, y + h * 0.08]], n % 2 ? K : B, n * 40);
      }
      for (let n = 0; n < 3; n++) {
        const q = ((bar / 4 + n / 3) % 1), dx = w * (0.55 + n * 0.15);
        const dy = lerp(-h * 0.1, h * 1.1, q);
        shape([[dx, dy - m * 0.05], [dx + m * 0.025, dy + m * 0.01], [dx, dy + m * 0.03], [dx - m * 0.025, dy + m * 0.01]], K, 99 + n);
      }
    }

    if (shot === 'roof') {
      // POV, waking in the back: the roof above, the rear window full of rain, the blanket rising and falling
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], K, 2);
      shape([[w * 0.18, h * 0.12], [w * 0.82, h * 0.1], [w * 0.8, h * 0.62], [w * 0.2, h * 0.64]], Y, 3);
      tree(w * 0.62, h * 0.66, m * 0.55, B);
      rain(0.6, B, [w * 0.2, h * 0.1, w * 0.8, h * 0.64]);
      // drops landing on the glass, one per beat
      for (let n = 0; n < 6; n++) {
        const k = Math.floor(bar) - n, age = bar - Math.floor(bar) + n;
        const x = w * (0.24 + rnd(k, 5) * 0.52), y = h * (0.16 + rnd(k, 6) * 0.3) + age * h * 0.03;
        disc(x, y, m * (0.012 + 0.012 * Math.exp(-age * 2)), W, 8, k * 7);
      }
      ctx.save();
      ctx.globalAlpha = 0.45;
      shape([[w * 0.2, h * 0.64], [w * 0.8, h * 0.62], [w * 0.82, h * 0.68], [w * 0.18, h * 0.7]], B, 4);
      ctx.restore();
      const breathe = Math.sin(bar * Math.PI * 0.25) * h * 0.015;
      shape([[-w * 0.1, h * 0.82 - breathe], [w * 0.35, h * 0.74 - breathe], [w * 0.7, h * 0.78 - breathe], [w * 1.1, h * 0.72], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], B, 5);
      shape([[w * 0.3, h * 0.78 - breathe], [w * 0.4, h * 0.74 - breathe], [w * 0.44, h * 0.8 - breathe]], O, 6);
    }

    if (shot === 'camp' || shot === 'road') {
      const far = shot === 'road';
      if (ch >= 9) disc(w * 0.78, lerp(h * 0.7, h * 0.3, smooth(0.86, 0.92, p)), m * 0.22, W, 28, 1);
      ground(h * 0.72, h * 0.66);
      if (far) {
        // the road out there: the world going past fast, the camp small and turned away
        shape([[-w * 0.2, h * 0.6], [w * 1.2, h * 0.56], [w * 1.2, h * 0.6], [-w * 0.2, h * 0.64]], FG, 7);
        for (let n = 0; n < 4; n++) {
          const x = ((bar * 0.25 + n * 0.27) % 1) * w * 1.4 - w * 0.2;
          suv(ctx, x, h * 0.6 - 2, m * 0.012, FG, { dir: -1, lights: 0.5 });
        }
        tree(w * 0.2, h * 0.72, m * 0.4);
        suv(ctx, w * 0.12, h * 0.72, m * 0.014, FG, { glass: BG, open: 1 });
        ronin(w * 0.26, h * 0.72, m * 0.012, 'crouch');
      } else {
        tree(w * 0.62, h * 0.7, m * 0.9);
        suv(ctx, w * 0.42, h * 0.72, m * 0.035, FG, { dir: 1, glass: BG, open: ch >= 2 ? 1 : 0.2 * Math.sin(t) + 0.2 });
        // a tarp off the tailgate from the stove chapters on, flapping in the storm
        if (ch >= 2 && ch <= 8) {
          const fl = Math.sin(bar * Math.PI) * m * 0.02 * (1 + storm);
          shape([[w * 0.27, h * 0.59], [w * 0.13, h * 0.56 + fl], [w * 0.12, h * 0.6 + fl], [w * 0.27, h * 0.62]], B, 8);
        }
        if (ch >= 2 && ch <= 6) {
          // the stove: a flame jumps on every beat
          shape([[w * 0.2, h * 0.72], [w * 0.26, h * 0.72], [w * 0.26, h * 0.68], [w * 0.2, h * 0.68]], FG, 9);
          const fl = m * (0.02 + 0.02 * beat);
          shape([[w * 0.215, h * 0.68], [w * 0.23, h * 0.68 - fl], [w * 0.245, h * 0.68]], O, 11);
        }
        ronin(w * (ch === 1 ? lerp(0.1, 0.28, run.u) : ch >= 7 ? 0.3 : 0.32), h * 0.72, m * 0.03, ch === 1 ? 'walk' : pose);
        if (ch === 7) for (let n = 0; n < 4; n++) disc(w * (0.22 + n * 0.04), h * 0.56, m * 0.008, Math.floor(bar) % 4 === n ? W : B, 6, 40 + n);
      }
      rain(rainAmt);
    }

    if (shot === 'drops') {
      // close on the side window: drops slide down, one more lands each beat
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], K, 2);
      shape([[w * 0.08, h * 0.12], [w * 0.92, h * 0.1], [w * 0.9, h * 0.88], [w * 0.1, h * 0.9]], Y, 3);
      tree(w * 0.4, h * 0.9, m * 1.1, B);
      for (let n = 0; n < 14; n++) {
        const k = Math.floor(bar) - n, age = bar - Math.floor(bar) + n;
        const x = w * (0.12 + rnd(k, 5) * 0.76), y = h * (0.14 + rnd(k, 6) * 0.3) + age * age * h * 0.01;
        if (y > h * 0.86) continue;
        disc(x, y, m * (0.018 + 0.02 * Math.exp(-age * 3)), n === 0 ? W : O, 9, k * 7);
        shape([[x - m * 0.004, y], [x + m * 0.004, y], [x + m * 0.002, y - m * 0.06 * Math.min(age, 2)], [x - m * 0.002, y - m * 0.06 * Math.min(age, 2)]], O, k * 7 + 3);
      }
    }

    if (shot === 'flame') {
      // insert: the camp stove catches; the flame leaps on each beat
      ground(h * 0.6, h * 0.58, B);
      shape([[w * 0.25, h * 0.64], [w * 0.75, h * 0.62], [w * 0.78, h * 0.9], [w * 0.22, h * 0.92]], FG, 3);
      disc(w * 0.5, h * 0.6, m * 0.16, '#3a3010', 20, 4);
      for (let n = 0; n < 9; n++) {
        const a = (n / 9) * TAU + t * 0.4, ht = m * (0.06 + 0.08 * beat * I + 0.02 * rnd(n, Math.floor(t * 12)));
        const x = w * 0.5 + Math.cos(a) * m * 0.12, y = h * 0.6 + Math.sin(a) * m * 0.04;
        shape([[x - m * 0.02, y], [x, y - ht], [x + m * 0.02, y]], n % 2 ? O : W, 20 + n);
      }
      // the match, still in the hand, coming away
      const away = smooth(0, 8, since);
      shape([[w * (0.62 + away * 0.2), h * 0.4 - away * h * 0.1], [w * (0.9 + away * 0.2), h * 0.25 - away * h * 0.1], [w * (0.92 + away * 0.2), h * 0.3 - away * h * 0.1], [w * (0.64 + away * 0.2), h * 0.44 - away * h * 0.1]], FG, 30);
      rain(0.5, FG, [-w * 0.1, -h * 0.1, w * 1.1, h * 0.3]);
    }

    if (shot === 'close' || shot === 'sit') {
      // close on the ronin under the hat brim; the hat dips on the beat, drips fall off it
      const sitting = shot === 'sit';
      if (sitting || ch >= 9) disc(w * 0.8, h * 0.3, m * 0.3, W, 28, 1);
      ground(h * 0.86, h * 0.84);
      if (!sitting) rain(rainAmt * 0.7);
      const s = m * (sitting ? 0.12 : 0.2), x = w * (sitting ? 0.42 : 0.45), y = h * (sitting ? 0.9 : 1.15);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(bar * Math.PI) * 0.03 * I + (ch === 4 ? -0.1 * smooth(0, 4, since) : 0));
      ctx.translate(0, -Math.abs(Math.sin(bar * Math.PI)) * s * 0.06);
      if (sitting) ctx.scale(1, 0.75);
      walker(ctx, 0, 0, s, FG);
      ctx.restore();
      // drips off the brim, one per beat
      for (let n = 0; n < 3; n++) {
        const q = bar % 1 + n, dx = x + (n - 1) * s * 0.6 + s * 0.2;
        disc(dx, y - s * 2.5 + q * s * 0.8, m * 0.008, FG, 6, n);
      }
      if (sitting) {
        // the plate on the knee, the stack on it
        shape([[x + s * 0.8, y - s * 1.2], [x + s * 2.2, y - s * 1.25], [x + s * 2.1, y - s * 1.1], [x + s * 0.9, y - s * 1.05]], W, 50);
        for (let n = 0; n < 4; n++) shape([[x + s * 1.0, y - s * (1.27 + n * 0.12)], [x + s * 2.0, y - s * (1.3 + n * 0.12)], [x + s * 2.0, y - s * (1.2 + n * 0.12)], [x + s * 1.0, y - s * (1.17 + n * 0.12)]], n % 2 ? O : '#e8c040', 60 + n);
      } else if (ch === 2 || ch === 3) {
        // a whisk or a spatula in hand, tapping in time
        const tap = Math.sin(bar * Math.PI) * s * 0.2;
        shape([[x + s * 1.3, y - s * 1.1 + tap], [x + s * 2.4, y - s * 1.8 + tap], [x + s * 2.5, y - s * 1.7 + tap], [x + s * 1.4, y - s * 1.0 + tap]], FG, 51);
      }
    }

    if (shot === 'gate') {
      // POV: sitting in the open tailgate, looking out at the rain; feet swinging on the beat
      ground(h * 0.7, h * 0.66);
      tree(w * 0.75, h * 0.68, m * 0.7);
      rain(rainAmt, FG, [-w * 0.1, -h * 0.1, w * 1.1, h * 0.85]);
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 0.12], [-w * 0.1, h * 0.16]], K, 2);
      shape([[-w * 0.1, -h * 0.1], [w * 0.07, -h * 0.1], [w * 0.05, h * 1.1], [-w * 0.1, h * 1.1]], K, 3);
      shape([[w * 1.1, -h * 0.1], [w * 0.93, -h * 0.1], [w * 0.95, h * 1.1], [w * 1.1, h * 1.1]], K, 4);
      shape([[-w * 0.1, h * 0.82], [w * 1.1, h * 0.8], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], K, 5);
      // the tarp edge drips along the top, a bead falling each beat
      for (let n = 0; n < 5; n++) disc(w * (0.15 + n * 0.17), h * 0.14 + ((bar + n * 0.2) % 1) * h * 0.5, m * 0.008, B, 6, 80 + n);
      for (const s of [-1, 1]) {
        const sw = Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)) * m * 0.04;
        const fx = w * 0.5 + s * m * 0.1;
        shape([[fx - m * 0.03, h * 0.8], [fx + m * 0.03, h * 0.8], [fx + m * 0.03 + sw, h * 0.92], [fx - m * 0.05 + sw, h * 0.95], [fx - m * 0.05 + sw, h * 0.9]], Y, 10 + s);
      }
      shape([[w * 0.62, h * 0.72], [w * 0.68, h * 0.72], [w * 0.675, h * 0.81], [w * 0.625, h * 0.81]], W, 20);
      for (let n = 0; n < 2; n++) shape([[w * 0.64 + n * m * 0.02, h * 0.71], [w * 0.645 + n * m * 0.02 + Math.sin(t * 3 + n) * m * 0.01, h * 0.6], [w * 0.65 + n * m * 0.02, h * 0.71]], W, 21 + n);
    }

    if (shot === 'bowl') {
      // from above: the bowl, flour, a whisk going round, a turn per beat
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], B, 1);
      disc(w * 0.5, h * 0.5, m * 0.38, K, 24, 2);
      disc(w * 0.5, h * 0.5, m * 0.32, W, 24, 3);
      disc(w * 0.5, h * 0.5, m * 0.26, '#efdc9c', 20, 4);
      const a = bar * Math.PI, r = m * 0.12;
      for (let n = 0; n < 4; n++) {
        const q = a - n * 0.35;
        disc(w * 0.5 + Math.cos(q) * r, h * 0.5 + Math.sin(q) * r * 0.9, m * (0.05 - n * 0.008), n ? '#e2c86a' : O, 10, 30 + n);
      }
      shape([[w * 0.5 + Math.cos(a) * r - m * 0.01, h * 0.5 + Math.sin(a) * r], [w * 1.1, h * 0.1], [w * 1.1, h * 0.16], [w * 0.5 + Math.cos(a) * r + m * 0.01, h * 0.5 + Math.sin(a) * r + m * 0.02]], FG, 40);
      // the banana, sliced on each downbeat
      const sl = Math.floor(bar / 4) % 6;
      shape([[w * 0.06, h * 0.75], [w * 0.2, h * 0.6], [w * 0.24, h * 0.62], [w * 0.1, h * 0.8]], Y, 50);
      for (let n = 0; n < sl; n++) disc(w * (0.12 + n * 0.035), h * 0.88, m * 0.02, W, 8, 60 + n);
    }

    if (shot === 'phone') {
      // insert: the phone on the dash lights up and buzzes on the beat; then it is turned over
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], K, 2);
      shape([[-w * 0.1, h * 0.55], [w * 1.1, h * 0.5], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], B, 3);
      shape([[w * 0.1, h * 0.05], [w * 0.9, h * 0.04], [w * 0.88, h * 0.45], [w * 0.12, h * 0.47]], Y, 4);
      rain(0.6, K, [w * 0.1, h * 0.04, w * 0.9, h * 0.46]);
      const over = smooth(10, 12, since) * (run.i % 2);
      const buzz = (1 - over) * (bar % 2 < 1 ? Math.sin(bar * Math.PI * 8) * m * 0.006 * beat : 0);
      ctx.save();
      ctx.translate(w * 0.5 + buzz, h * 0.72);
      ctx.rotate(-0.12);
      ctx.scale(1, Math.cos(over * Math.PI));
      shape([[-m * 0.12, -m * 0.2], [m * 0.12, -m * 0.2], [m * 0.12, m * 0.2], [-m * 0.12, m * 0.2]], K, 5);
      if (over < 0.5) {
        shape([[-m * 0.1, -m * 0.17], [m * 0.1, -m * 0.17], [m * 0.1, m * 0.17], [-m * 0.1, m * 0.17]], mix(B, W, 0.3 + 0.7 * beat), 6);
        for (let n = 0; n < 3; n++) shape([[-m * 0.07, -m * (0.1 - n * 0.06)], [m * 0.07, -m * (0.1 - n * 0.06)], [m * 0.07, -m * (0.08 - n * 0.06)], [-m * 0.07, -m * (0.08 - n * 0.06)]], K, 7 + n);
      }
      ctx.restore();
      // buzz marks
      if (over < 0.5) for (const s of [-1, 1]) shape([[w * 0.5 + s * m * 0.16, h * 0.62], [w * 0.5 + s * m * (0.2 + 0.03 * beat), h * 0.6], [w * 0.5 + s * m * (0.2 + 0.03 * beat), h * 0.64]], K, 70 + s);
    }

    if (shot === 'pan' || shot === 'stack') {
      if (shot === 'pan') {
        // the stove, the pan, a pancake turned over every bar
        shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], BG, 0);
        disc(w * 0.5, h * 0.62, m * 0.36, K, 24, 1);
        disc(w * 0.5, h * 0.62, m * 0.28, '#3a3010', 24, 2);
        shape([[w * 0.5 + m * 0.34, h * 0.6], [w * 1.1, h * 0.48], [w * 1.1, h * 0.56], [w * 0.5 + m * 0.34, h * 0.66]], K, 3);
        const flip = (bar / 4) % 1, up = Math.sin(Math.min(1, flip * 2) * Math.PI);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.62 - up * h * 0.3);
        ctx.rotate(Math.min(1, flip * 2) * Math.PI * 0.2);
        ctx.scale(1, Math.cos(Math.min(1, flip * 2) * Math.PI));
        disc(0, 0, m * 0.18, flip < 0.5 ? O : '#e8c040', 16, 4);
        disc(-m * 0.05, -m * 0.03, m * 0.04, '#a88a10', 8, 5);
        ctx.restore();
        for (let n = 0; n < 3; n++) {
          const x = w * (0.4 + n * 0.1), s = Math.sin(t * 2 + n) * m * 0.03;
          shape([[x, h * 0.3], [x + m * 0.02, h * 0.3], [x + s + m * 0.02, h * 0.12], [x + s, h * 0.12]], W, 50 + n);
        }
        // sizzle: little sparks off the pan on the beat
        for (let n = 0; n < 6; n++) {
          const a = rnd(n, Math.floor(bar)) * Math.PI + Math.PI, r = m * (0.3 + 0.08 * (1 - beat));
          if (beat > 0.3) disc(w * 0.5 + Math.cos(a) * r, h * 0.62 + Math.sin(a) * r * 0.6, m * 0.008, W, 5, 90 + n);
        }
        shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 0.06], [-w * 0.1, h * 0.1]], K, 60);
      } else {
        // the stack on the plate grows by one each bar
        shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], ch >= 9 ? Y : B, 0);
        shape([[-w * 0.1, h * 0.75], [w * 1.1, h * 0.73], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], K, 1);
        shape([[w * 0.18, h * 0.76], [w * 0.82, h * 0.74], [w * 0.78, h * 0.8], [w * 0.22, h * 0.82]], W, 2);
        const n0 = ch >= 9 ? 9 : 2 + Math.floor((bar - chStart) / 4) % 8;
        for (let n = 0; n < n0; n++) {
          const y = h * 0.74 - n * m * 0.055, land = n === n0 - 1 && ch < 9 ? (1 - smooth(0, 0.5, bar % 4)) * h * 0.2 : 0;
          shape([[w * 0.3, y - land], [w * 0.7, y - m * 0.01 - land], [w * 0.71, y - m * 0.06 - land], [w * 0.29, y - m * 0.05 - land]], n % 2 ? O : '#e8c040', 20 + n);
        }
        const top = h * 0.74 - n0 * m * 0.055;
        // banana coins on top, then the syrup running down on the beat
        for (let n = 0; n < 3; n++) disc(w * (0.42 + n * 0.08), top - m * 0.01, m * 0.025, W, 8, 40 + n);
        const drip = (bar % 2) / 2;
        shape([[w * 0.66, top], [w * 0.69, top], [w * 0.69, top + drip * m * 0.25], [w * 0.66, top + drip * m * 0.2]], '#8a5a10', 50);
      }
    }

    if (shot === 'tarp') {
      // close on the tarp corner snapping in the wind, the rope straining on each beat
      shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], BG, 0);
      rain(1.6);
      const fl = Math.sin(bar * Math.PI) * h * 0.08, gust = down * h * 0.06;
      shape([[-w * 0.1, h * 0.05], [w * 0.7, h * 0.2 + fl - gust], [w * 0.75, h * 0.35 + fl * 1.4 - gust], [w * 0.4, h * 0.42 + fl * 0.6], [-w * 0.1, h * 0.4]], B, 3);
      shape([[w * 0.72, h * 0.3 + fl - gust], [w * 0.74, h * 0.28 + fl - gust], [w * 0.95, h * 1.1], [w * 0.92, h * 1.1]], K, 4);
      // the ronin's hand grabbing the rope
      shape([[w * 0.8, h * 0.62], [w * 0.88, h * 0.6], [w * 0.9, h * 0.68], [w * 0.82, h * 0.7]], K, 5);
      shape([[w * 0.88, h * 0.64], [w * 1.1, h * 0.7], [w * 1.1, h * 0.8], [w * 0.86, h * 0.7]], K, 6);
      ground(h * 0.9, h * 0.88);
    }

    if (shot === 'dry') {
      // a dry square under the raised tailgate; the ronin dancing in it; rain all round
      rain(rainAmt);
      shape([[w * 0.2, h * 0.24], [w * 0.8, h * 0.18], [w * 0.82, h * 0.26], [w * 0.2, h * 0.3]], FG, 1);
      shape([[w * 0.24, h * 0.3], [w * 0.78, h * 0.27], [w * 0.8, h * 0.86], [w * 0.24, h * 0.86]], BG, 2);
      ground(h * 0.86, h * 0.84);
      dancer(ctx, w * 0.5, h * 0.86, m * 0.09, FG, bar);
      // the radio's lights, one per beat
      for (let n = 0; n < 4; n++) disc(w * (0.32 + n * 0.12), h * 0.34, m * 0.012, Math.floor(bar) % 4 === n ? W : B, 8, 40 + n);
    }

    if (shot === 'feet') {
      // POV: looking down at their own feet stepping, one step per beat, rain hitting around them
      ground(-h * 0.1, -h * 0.1, ch === 8 ? (inv ? '#2b250c' : B) : B);
      for (let n = 0; n < 5; n++) {
        const k = Math.floor(bar) - n, age = bar - Math.floor(bar) + n;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - age / 3);
        const x = w * rnd(k, 3), y = h * (0.2 + rnd(k, 4) * 0.5), r = m * 0.05 * (1 + age);
        ctx.strokeStyle = W;
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.4, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const fx = w * 0.5 + s * m * 0.16 + Math.sin(bar * Math.PI * 0.5) * m * 0.05, fy = h * 0.72 - lift * h * 0.1;
        shape([[fx - m * 0.06, fy - m * 0.14], [fx + m * 0.06, fy - m * 0.14], [fx + m * 0.08, fy + m * 0.1], [fx - m * 0.08, fy + m * 0.12]], FG, 10 + s);
        shape([[fx - m * 0.08, h * 1.2], [fx + m * 0.08, h * 1.2], [fx + m * 0.06, fy - m * 0.1], [fx - m * 0.06, fy - m * 0.1]], FG, 20 + s);
        if (lift < 0.15) for (let n = 0; n < 4; n++) disc(fx + (n - 1.5) * m * 0.05, fy + m * 0.12 - (1 - lift) * m * 0.03, m * 0.01, W, 5, 30 + n);
      }
      shape([[-w * 0.1, h * 1.1], [w * 1.1, h * 1.1], [w * 1.1, h * 0.95], [-w * 0.1, h * 0.92]], FG, 40); // cloak hem
      rain(rainAmt * 0.6);
    }

    if (shot === 'rain' || shot === 'puddle') {
      if (shot === 'rain') {
        // out in the open: the ronin dances in the downpour, splashes on each beat, the SUV behind
        ground(h * 0.8, h * 0.76);
        tree(w * 0.86, h * 0.78, m * 0.7);
        suv(ctx, w * 0.2, h * 0.78, m * 0.03, FG, { dir: 1, glass: BG, open: 1, lights: 0.6 + 0.4 * beat });
        const x = w * 0.55 + Math.sin(bar * Math.PI * 0.25) * w * 0.08;
        dancer(ctx, x, h * 0.79, m * 0.08, FG, bar);
        for (let n = 0; n < 8; n++) {
          const a = Math.PI + (n / 7) * Math.PI, r = m * (0.08 + 0.12 * (bar % 1));
          disc(x + Math.cos(a) * r * 1.6, h * 0.79 + Math.sin(a) * r, m * 0.012 * (1 - bar % 1), W, 5, 200 + n);
        }
      } else {
        // insert: a puddle, the rings opening one per beat, the hat reflected in it
        shape([[-w * 0.1, -h * 0.1], [w * 1.1, -h * 0.1], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]], B, 0);
        disc(w * 0.5, h * 0.55, m * 0.42, FG, 26, 1);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.52);
        ctx.scale(1, -1);
        dancer(ctx, 0, 0, m * 0.05, mix(BG, FG, 0.5), bar);
        ctx.restore();
        for (let n = 0; n < 4; n++) {
          const k = Math.floor(bar) - n, age = bar - Math.floor(bar) + n;
          ctx.strokeStyle = mix(W, FG, age / 4);
          ctx.lineWidth = m * 0.008;
          ctx.beginPath();
          ctx.ellipse(w * (0.35 + rnd(k, 1) * 0.3), h * (0.45 + rnd(k, 2) * 0.2), m * 0.06 * (0.3 + age), m * 0.025 * (0.3 + age), 0, 0, TAU);
          ctx.stroke();
        }
      }
      rain(rainAmt);
    }

    if (shot === 'sun') {
      // the rain lets up, a huge sun, sitting beside the SUV; bars slide away at the end
      disc(w * 0.72, lerp(h * 0.7, h * 0.36, smooth(0.86, 0.93, p)) + Math.sin(bar * Math.PI * 0.5) * h * 0.01, m * (0.3 + 0.01 * beat), W, 28, 1);
      for (let n = 0; n < 8; n++) {
        const a = (n / 8) * TAU + t * 0.1, r0 = m * 0.36, r1 = m * (0.42 + 0.04 * beat);
        shape([[w * 0.72 + Math.cos(a) * r0, h * 0.4 + Math.sin(a) * r0], [w * 0.72 + Math.cos(a + 0.05) * r1, h * 0.4 + Math.sin(a + 0.05) * r1], [w * 0.72 + Math.cos(a - 0.05) * r1, h * 0.4 + Math.sin(a - 0.05) * r1]], O, 300 + n);
      }
      ground(h * 0.72, h * 0.66);
      tree(w * 0.2, h * 0.72, m * 0.8);
      suv(ctx, w * 0.5, h * 0.72, m * 0.035, K, { dir: -1, glass: Y, open: 1 });
      ronin(w * 0.72, h * 0.72, m * 0.03, 'sit', K);
      shape([[w * 0.75, h * 0.66], [w * 0.8, h * 0.66], [w * 0.8, h * 0.64], [w * 0.75, h * 0.64]], W, 77);
      rain(rainAmt);
      if (ch === 10) {
        const u = smooth(0.95, 0.99, p);
        for (let n = 0; n < 5; n++) {
          const go = smooth(n * 0.1, 0.5 + n * 0.1, u), y = h * (0.1 + n * 0.2);
          shape([[w * (1 - go) * 1.2, y], [w * 1.2, y - h * 0.02], [w * 1.2, y + h * 0.06], [w * (1 - go) * 1.2, y + h * 0.08]], n % 2 ? K : B, 70 + n);
        }
      }
    }
    ctx.restore();

    // editing: a black bar sweeps across on every cut; a chapter change slides the title bars through
    if (since < 0.6 && bar > 1) {
      const q = since / 0.6, x = lerp(-w * 0.5, w * 1.2, q);
      shape([[x, -h * 0.1], [x + w * 0.35, -h * 0.1], [x + w * 0.2, h * 1.1], [x - w * 0.15, h * 1.1]], ch === 8 ? (inv ? Y : K) : K, 500);
    }
    if (sinceCh >= 0 && sinceCh < 1.5 && ch > 0) {
      const q = sinceCh / 1.5;
      for (let n = 0; n < 5; n++) {
        const go = clamp(q * 1.6 - n * 0.12), x = lerp(-w * 1.2, w * 1.2, go), y = h * (n * 0.2);
        shape([[x, y], [x + w * 1.1, y - h * 0.03], [x + w * 1.1, y + h * 0.2], [x, y + h * 0.22]], n % 2 ? K : B, 600 + n);
      }
    }
  },
};
