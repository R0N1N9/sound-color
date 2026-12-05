// XO — JayO. Affection given freely by someone who stays their own person:
// light, sure of itself, unbothered.
// STYLE: a dot-matrix printout. Every frame is struck onto fan-fold paper by a
// nine-pin head, row by row, with tractor holes down the sides. Each cut is the
// head printing a new frame down the sheet; the paper feeds a notch every beat.
// STORY: the ronin drives with nowhere to be and meets someone on the road who
// is going nowhere in particular either. They play noughts and crosses in the
// dust, game after game, nobody keeping score; the radio comes on and they
// dance; the ronin takes their picture; then they part, each their own way,
// and the photograph rides on the dash.
//   0 a heart printed line by line (title)   1 first person: hands on the wheel
//   2 the SUV small on the long road         3 someone at the roadside
//   4 X and O traded in the dust             5 game after game, nobody minds
//   6 the radio on, the two of them dancing  7 the dance builds
//   8 the photographs (climax)               9 the sheet torn off; separate roads
import { rnd, smooth, lerp, cut, every, walker, suv, shooter, dancer, clamp, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.41, 0.51, 0.61, 0.71, 0.86];
const STEP = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const BW = 168, BH = 94; // the print grid: one dot per cell
let buf = null;

function heart(x, cx, cy, r) {
  x.beginPath();
  x.moveTo(cx, cy + r * 0.9);
  x.bezierCurveTo(cx - r * 1.6, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.45);
  x.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.6, cy - r * 0.2, cx, cy + r * 0.9);
  x.fill();
}
const X = (x, cx, cy, r) => { x.beginPath(); x.moveTo(cx - r, cy - r); x.lineTo(cx + r, cy + r); x.moveTo(cx + r, cy - r); x.lineTo(cx - r, cy + r); x.stroke(); };
const O = (x, cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); };
const ORDERS = [[4, 0, 8, 2, 6, 1, 7, 3, 5], [0, 4, 2, 1, 7, 6, 3, 5, 8], [4, 2, 6, 0, 8, 7, 1, 3, 5], [1, 4, 7, 0, 2, 6, 8, 3, 5]];

function grid(x, gx, gy, c, moves, game) {
  x.lineWidth = Math.max(1, c * 0.11);
  for (const k of [-0.5, 0.5]) {
    x.beginPath(); x.moveTo(gx + k * c, gy - 1.5 * c); x.lineTo(gx + k * c, gy + 1.5 * c); x.stroke();
    x.beginPath(); x.moveTo(gx - 1.5 * c, gy + k * c); x.lineTo(gx + 1.5 * c, gy + k * c); x.stroke();
  }
  const order = ORDERS[game % 4];
  for (let m = 0; m < Math.min(9, moves); m++) {
    const cell = order[m], cx = gx + ((cell % 3) - 1) * c, cy = gy + (Math.floor(cell / 3) - 1) * c;
    if ((m + game) % 2 === 0) X(x, cx, cy, c * 0.3); else O(x, cx, cy, c * 0.32);
  }
}

// the road through the windscreen, the dash, the wheel, two hands
function cockpit(x, t, beat, bar, extra) {
  x.lineWidth = 1.5;
  const hz = BH * 0.42, sway = Math.sin(t * 0.7) * 6;
  x.beginPath(); x.moveTo(0, hz); x.lineTo(BW, hz); x.stroke();
  x.beginPath(); x.moveTo(BW / 2 + sway, hz); x.lineTo(BW * 0.05, BH); x.moveTo(BW / 2 + sway, hz); x.lineTo(BW * 0.95, BH); x.stroke();
  // lane dashes, one passing under us every beat
  for (let k = 0; k < 4; k++) {
    const z = (((k + bar) / 4) % 1), y = hz + (BH - hz) * z * z;
    x.fillRect(BW / 2 + sway * (1 - z * z) - 0.5 - z * 2, y, 1 + z * 4, 1 + z * 5);
  }
  for (let k = 0; k < 3; k++) { // telegraph poles, one every couple of beats
    const z = ((k + bar / 2) / 3) % 1, px = BW / 2 + sway + (BW * 0.9) * z * z;
    x.fillRect(px, hz - 34 * z * z, 1 + z * 2, 34 * z * z + 2);
  }
  if (extra) extra(hz, sway);
  x.fillStyle = '#000';
  x.fillRect(0, BH * 0.72, BW, BH);
  x.fillStyle = '#fff';
  x.fillRect(0, BH * 0.72, BW, 1.5);
  x.lineWidth = 6;
  const turn = Math.sin(t * 0.7) * 0.08;
  x.beginPath(); x.arc(BW / 2, BH * 1.18, 42, Math.PI * 1.12 + turn, Math.PI * 1.88 + turn); x.stroke();
  x.lineWidth = 3;
  x.beginPath(); x.moveTo(BW / 2, BH * 1.18); x.lineTo(BW / 2 + Math.sin(turn) * 30, BH * 0.86); x.stroke();
  for (const sd of [-1, 1]) { // hands, tapping the wheel on alternate beats
    const tap = Math.exp(-5 * ((bar + (sd > 0 ? 0 : 1)) % 2));
    const hx = BW / 2 + sd * 34, hy = BH * 0.8 - tap * 3;
    x.beginPath(); x.ellipse(hx, hy, 6, 4.5, sd * 0.5, 0, TAU); x.fill();
  }
  x.fillRect(BW - 26, BH * 0.08, 20, 7); // the mirror
}

export default {
  kind: '2d',
  look: { fg: '#111111', accent: '#1a1a1a', scrim: '#efeee6' },
  style: { fps: 10, overlay: 'paper', grade: 'contrast(1.1)', type: 'mono', kick: 0.5 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Hands on the wheel. Nowhere you have to be.' },
    { at: 0.13, until: 0.215, text: 'You go where you like, and like where you go.' },
    { at: 0.22, until: 0.305, text: 'Someone by the road, in no hurry either.' },
    { at: 0.31, until: 0.405, text: 'They play the game back. X, then O.' },
    { at: 0.41, until: 0.505, text: 'Nobody keeps score. Nobody minds.' },
    { at: 0.51, until: 0.605, text: 'The radio comes on. Of course you dance.' },
    { at: 0.61, until: 0.705, text: 'Nothing owed. Everything given.' },
    { at: 0.71, until: 0.855, text: 'Hold still. This one is worth keeping.' },
    { at: 0.86, until: 0.98, text: 'Love handed out freely is still yours.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const { i: ch, u } = cut(p, MARKS);
    const step = STEP[ch], run = every(f, step), k = run.i, since = bar - k * step;
    const E = 0.6 + 0.4 * (f.energy ?? 0.7);
    const I = (0.4 + 0.6 * smooth(0.1, 0.78, p)) * (1 - 0.5 * smooth(0.87, 0.98, p));
    const bob = Math.abs(Math.sin(Math.PI * bar));
    if (!buf) {
      buf = document.createElement('canvas');
      buf.width = BW;
      buf.height = BH;
    }
    const x = buf.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.fillStyle = '#000';
    x.fillRect(0, 0, BW, BH);
    x.fillStyle = '#fff';
    x.strokeStyle = '#fff';
    x.lineCap = 'round';
    let flash = 0;
    const W = (fn) => { x.save(); fn(); x.restore(); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; };
    const ground = (y) => { x.lineWidth = 1; x.beginPath(); x.moveTo(0, y); x.lineTo(BW, y); x.stroke(); };
    const hills = (y, drift) => {
      for (let n = 0; n < 6; n++) {
        const hx = ((n * 44 - drift) % (BW + 44) + BW + 44) % (BW + 44) - 22;
        x.beginPath(); x.arc(hx, y, 18 + rnd(n, 2) * 14, Math.PI, 0); x.stroke();
      }
    };
    const fr = k % 4;

    if (ch === 0) {
      heart(x, BW / 2, BH * 0.5, 24 + 4 * beat + 3 * down);
      x.fillStyle = '#000';
      heart(x, BW / 2, BH * 0.5, 18 + 3 * beat);
      x.fillStyle = '#fff';
      x.lineWidth = 2;
      if (bob > 0.5) X(x, BW / 2 - 6, BH * 0.47, 4); else O(x, BW / 2 + 6, BH * 0.47, 4);
    }

    if (ch === 1) {
      if (fr % 3 === 0) cockpit(x, t, beat, bar);
      if (fr % 3 === 1) {
        // side on: the SUV big, poles flicking past behind it on the beat
        ground(BH * 0.78);
        for (let n = 0; n < 5; n++) {
          const px = BW - (((n + bar) / 5) % 1) * (BW + 20);
          x.fillRect(px, BH * 0.3, 2, BH * 0.48);
          x.fillRect(px - 6, BH * 0.33, 14, 1);
        }
        suv(x, BW * 0.5, BH * 0.8 - bob * 1.2, 9, '#fff', { glass: '#000', spin: bar * Math.PI, lights: 1 });
      }
      if (fr % 3 === 2) {
        // detail: the radio dial, the needle twitching on every beat, one hand drumming
        x.lineWidth = 2;
        x.strokeRect(BW * 0.15, BH * 0.3, BW * 0.7, BH * 0.36);
        for (let n = 0; n <= 20; n++) x.fillRect(BW * 0.18 + n * BW * 0.032, BH * 0.36, 1, n % 5 ? 4 : 8);
        const needle = BW * (0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.4))) + beat * 3;
        x.fillRect(needle, BH * 0.33, 2, BH * 0.3);
        O(x, BW * 0.25, BH * 0.8, 6 + beat * 2);
        O(x, BW * 0.75, BH * 0.8, 6);
        x.beginPath(); x.ellipse(BW * 0.75 + 8, BH * 0.86 - beat * 5, 9, 6, 0.4, 0, TAU); x.fill();
      }
    }

    if (ch === 2) {
      if (fr === 0) {
        ground(BH * 0.7);
        for (let n = 0; n < 9; n++) x.fillRect(((n * 26 - bar * 13) % (BW + 26) + BW + 26) % (BW + 26) - 13, BH * 0.78, 10, 1);
        hills(BH * 0.7, t * 6);
        suv(x, lerp(BW * 0.15, BW * 0.85, run.u), BH * 0.72 - bob * 0.5, 3, '#fff', { glass: '#000', spin: bar * 2, lights: 1 });
        heart(x, BW * 0.85, BH * 0.22, 5 + beat * 2);
      }
      if (fr === 1) {
        // from above: the road winding off the sheet, the car a dot crawling along it
        x.lineWidth = 6;
        x.beginPath();
        for (let n = 0; n <= 40; n++) { const yy = (n / 40) * BH; x.lineTo(BW / 2 + Math.sin(n / 40 * 5 + t * 0.2) * 40, yy); }
        x.stroke();
        x.fillStyle = '#000';
        const cy = BH * (1 - run.u), cx = BW / 2 + Math.sin((1 - run.u) * 5 + t * 0.2) * 40;
        x.fillRect(cx - 2, cy - 3, 4, 6);
        x.fillStyle = '#fff';
        for (let n = 0; n < 14; n++) { const bx = rnd(n, 3) * BW, by = rnd(n, 4) * BH; x.fillRect(bx, by, 2, 2 + (Math.floor(bar) + n) % 2); }
      }
      if (fr === 2) cockpit(x, t, beat, bar, () => {
        // the rear-view mirror, big: the road running away behind
        x.save();
        x.translate(0, 0);
        x.fillStyle = '#000';
        x.fillRect(BW * 0.3, BH * 0.04, BW * 0.4, BH * 0.26);
        x.strokeRect(BW * 0.3, BH * 0.04, BW * 0.4, BH * 0.26);
        x.fillStyle = '#fff';
        for (let n = 0; n < 4; n++) { const z = 1 - (((n + bar) / 4) % 1); x.fillRect(BW * 0.5 - z * 2, BH * (0.12 + z * 0.16), 1 + z * 4, 1 + z * 2); }
        x.restore();
      });
      if (fr === 3) {
        // the wheel, close: spokes turning, dust kicked up on the beat
        const sp = bar * Math.PI * 0.75;
        x.lineWidth = 5;
        O(x, BW * 0.4, BH * 0.55, 26);
        x.lineWidth = 3;
        for (let a = 0; a < 5; a++) { x.beginPath(); x.moveTo(BW * 0.4, BH * 0.55); x.lineTo(BW * 0.4 + Math.cos(sp + a * TAU / 5) * 22, BH * 0.55 + Math.sin(sp + a * TAU / 5) * 22); x.stroke(); }
        ground(BH * 0.86);
        for (let n = 0; n < 12; n++) { const d = (bar % 1) * 30 + n * 3; x.fillRect(BW * 0.4 - 26 - d * (0.5 + rnd(n, 1)), BH * 0.86 - rnd(n, 2) * d * 0.6, 2, 2); }
      }
    }

    if (ch === 3) {
      const stop = smooth(0, 0.6, u);
      if (fr === 0) {
        ground(BH * 0.76);
        hills(BH * 0.76, 20);
        // the stranger, sitting on a post, kicking a heel on each beat
        walker(x, BW * 0.75, BH * 0.76 - bob * 1.5, 6, '#fff');
        x.fillRect(BW * 0.74, BH * 0.62, 4, BH * 0.14);
        suv(x, lerp(BW * 0.05, BW * 0.5, stop), BH * 0.78, 3.4, '#fff', { glass: '#000', spin: (1 - stop) * bar * 2, lights: 1 });
      }
      if (fr === 1) cockpit(x, t, beat, bar, (hz, sway) => {
        // through the windscreen: the figure grows, waving on the beat
        const z = 0.3 + 0.7 * run.u, fx = BW / 2 + sway + 20 + z * 40;
        walker(x, fx, hz + 6 + z * 18, 3 + z * 7, '#fff');
        x.lineWidth = 2;
        x.beginPath(); x.moveTo(fx + 2, hz + z * 6); x.lineTo(fx + 5 + bob * 4, hz - 6 - z * 8); x.stroke();
      });
      if (fr === 2) {
        // close: the stranger, hat tipped, one hand up, waving with the beat
        walker(x, BW * 0.5, BH * 1.25, 26, '#fff');
        x.lineWidth = 6;
        const a = -1.2 + Math.sin(bar * Math.PI) * 0.5;
        x.beginPath(); x.moveTo(BW * 0.58, BH * 0.55); x.lineTo(BW * 0.58 + Math.cos(a) * 34, BH * 0.55 + Math.sin(a) * 34); x.stroke();
      }
      if (fr === 3) {
        // the SUV stopped, door open, the two of them face to face
        ground(BH * 0.8);
        suv(x, BW * 0.35, BH * 0.82, 5, '#fff', { glass: '#000', open: 1 });
        walker(x, BW * 0.62, BH * 0.82 - bob, 7, '#fff');
        walker(x, BW * 0.78, BH * 0.82 - (1 - bob), 6.5, '#fff');
        if (beat > 0.4) heart(x, BW * 0.7, BH * 0.3, 4 * beat);
      }
    }

    if (ch === 4 || ch === 5) {
      // a game every sixteen beats, a mark every beat and a half
      const g = every(f, 16), moves = Math.floor(g.u * 16 / 1.5) + 1, game = g.i;
      if (fr === 0 || (ch === 5 && fr === 2)) {
        if (ch === 5) { // the dust full of old games
          for (let n = 0; n < 6; n++) { x.globalAlpha = 0.45; grid(x, (n % 3) * 56 + 28, n < 3 ? 22 : 72, 10, 9, game + n + 1); }
          x.globalAlpha = 1;
        }
        grid(x, BW / 2, BH * 0.5, ch === 5 ? 18 : 22, moves, game);
      }
      if (fr === 1) {
        // side on: both crouched over the dust, scratching on the beat
        ground(BH * 0.8);
        for (const [sx, sc, dir] of [[0.32, 7, 1], [0.68, 6.5, -1]]) {
          x.save(); x.translate(BW * sx, BH * 0.8); x.scale(1, 0.75); walker(x, 0, 0, sc, '#fff'); x.restore();
          x.lineWidth = 2;
          const sc2 = (Math.floor(bar) % 2 === (dir > 0 ? 0 : 1)) ? beat : 0;
          x.beginPath(); x.moveTo(BW * sx + dir * 4, BH * 0.62); x.lineTo(BW * sx + dir * (14 + sc2 * 4), BH * 0.8 - sc2 * 2); x.stroke();
        }
        grid(x, BW / 2, BH * 0.86, 4, moves, game);
      }
      if (fr === 2 && ch === 4) {
        // close: the stick in a hand, drawing this beat's mark
        grid(x, BW * 0.4, BH * 0.5, 28, moves - 1, game);
        const order = ORDERS[game % 4], cell = order[Math.min(8, moves - 1)];
        const cx = BW * 0.4 + ((cell % 3) - 1) * 28, cy = BH * 0.5 + (Math.floor(cell / 3) - 1) * 28;
        x.lineWidth = 3;
        x.beginPath(); x.moveTo(cx + 4 - bob * 3, cy + 4 - bob * 3); x.lineTo(cx + 50, cy - 40); x.stroke();
        x.beginPath(); x.ellipse(cx + 44, cy - 34, 9, 6, -0.7, 0, TAU); x.fill();
      }
      if (fr === 3) {
        // the two faces, laughing: heads bobbing on alternate beats
        walker(x, BW * 0.3, BH * 1.3 - bob * 3, 22, '#fff');
        walker(x, BW * 0.72, BH * 1.3 - (1 - bob) * 3, 21, '#fff');
        x.lineWidth = 2;
        if (ch === 5) for (let n = 0; n < 3; n++) { const yy = BH * 0.2 - ((bar + n / 3) % 1) * 12; X(x, BW * 0.5 - 6 + n * 6, yy, 2); }
        else grid(x, BW / 2, BH * 0.28, 7, moves, game);
      }
    }

    if (ch === 6 || ch === 7 || ch === 8) {
      const loud = ch === 6 ? 0 : ch === 7 ? 0.5 : 1;
      const view = ch === 8 ? k % 4 : fr;
      if (ch === 8 && view === 0) {
        // through the viewfinder: the other one dancing, the shutter on every bar
        flash = Math.exp(-6 * ((bar / 4) % 1)) * 0.9;
        dancer(x, BW / 2 + Math.sin(t * 0.8) * 4, BH * 0.86, 12, '#fff', bar + 0.5);
        x.lineWidth = 1.5;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const ex = BW / 2 + sx * 62, ey = BH / 2 + sy * 36;
          x.beginPath(); x.moveTo(ex, ey - sy * 9); x.lineTo(ex, ey); x.lineTo(ex - sx * 12, ey); x.stroke();
        }
        O(x, BW / 2, BH / 2, 4);
        x.fillRect(BW * 0.08, BH * 0.1, 18, 2); // the frame counter, ticking on
        x.fillRect(BW * 0.08, BH * 0.14, (Math.floor(bar / 4) % 9) * 2, 2);
        if (flash > 0) { x.globalAlpha = flash * 0.6; x.fillRect(0, 0, BW, BH); x.globalAlpha = 1; }
      } else if (ch === 8 && view === 2) {
        // the strip of four frames printing out, one a beat
        const shown = Math.floor(since) + 1;
        for (let n = 0; n < 4; n++) {
          const fx = BW * 0.14 + n * BW * 0.19;
          x.lineWidth = 1.5;
          x.strokeRect(fx, BH * 0.18, BW * 0.16, BH * 0.62);
          if (n >= shown) continue;
          if (n === 3) heart(x, fx + BW * 0.08, BH * 0.48, 9);
          else {
            walker(x, fx + BW * 0.05, BH * 0.74, 3.4, '#fff');
            dancer(x, fx + BW * 0.11, BH * 0.74, 3.2, '#fff', bar + n);
          }
        }
      } else if (view === 1) {
        // first person: our own feet stepping on the beat, the dust, their shoes opposite
        ground(BH * 0.25);
        for (let n = 0; n < 20; n++) x.fillRect(rnd(n, 9) * BW, BH * 0.3 + rnd(n, 10) * BH * 0.7, 1, 1);
        const st = Math.floor(bar) % 2;
        for (const sd of [-1, 1]) {
          const up = (sd < 0) === (st === 0) ? bob : 0;
          x.beginPath(); x.ellipse(BW / 2 + sd * 22, BH * 0.86 - up * 10, 11, 16, sd * 0.15, 0, TAU); x.fill();
          const theirs = (sd < 0) !== (st === 0) ? bob : 0;
          x.beginPath(); x.ellipse(BW / 2 + sd * 10, BH * 0.36 - theirs * 4, 5, 3.5, 0, 0, TAU); x.fill();
        }
      } else if (view === 3) {
        // hearts rising off the radio, one a beat, more as it builds
        for (let n = 0; n < 6 + loud * 8; n++) {
          const life = ((bar + n * 0.37) % 3) / 3;
          heart(x, (rnd(n, 4) * 0.8 + 0.1) * BW + Math.sin(life * 6 + n) * 6, BH * (0.95 - life * 0.9), 3 + rnd(n, 5) * 4 + beat * 1.5);
        }
        x.fillStyle = '#fff';
        x.fillRect(BW * 0.4, BH * 0.82, BW * 0.2, BH * 0.12);
        x.fillStyle = '#000';
        O(x, BW * 0.45, BH * 0.88, 3 + beat * 2); O(x, BW * 0.55, BH * 0.88, 3 + beat * 2);
      } else {
        // wide: two dancers by the open SUV, the radio on the bumper
        ground(BH * 0.82);
        suv(x, BW * 0.22, BH * 0.84, 4, '#fff', { glass: '#000', open: 1 });
        dancer(x, BW * 0.55, BH * 0.82, 7, '#fff', bar);
        dancer(x, BW * 0.75, BH * 0.82, 6.6, '#fff', bar + 1);
        if (ch === 8) { heart(x, BW * 0.65, BH * 0.3, 10 + beat * 4 + down * 4); x.fillStyle = '#000'; heart(x, BW * 0.65, BH * 0.3, 6 + beat * 3); x.fillStyle = '#fff'; }
        if (ch === 8 && view === 3) shooter(x, BW * 0.2, BH * 0.82, 5, '#fff', { flash: Math.exp(-6 * ((bar / 4) % 1)) });
        for (let n = 0; n < loud * 6; n++) heart(x, rnd(n, 7) * BW, BH * (0.15 + rnd(n, 8) * 0.3) - bob * 3, 2 + beat * 2);
      }
    }

    if (ch === 9) {
      if (fr % 3 === 0) {
        // the keepsake: a heart with two small figures inside, the SUV waiting
        heart(x, BW / 2, BH * 0.48, 30 + beat * 2);
        x.fillStyle = '#000';
        heart(x, BW / 2, BH * 0.48, 26);
        x.fillStyle = '#fff';
        walker(x, BW / 2 - 7, BH * 0.62 - bob * 0.6, 4.2, '#fff');
        walker(x, BW / 2 + 7, BH * 0.62 - (1 - bob) * 0.6, 4, '#fff');
        suv(x, BW * 0.82, BH * 0.9, 2.6, '#fff', { glass: '#000', dir: -1 });
        shooter(x, BW * 0.16, BH * 0.9, 4, '#fff', { dir: 1 });
      }
      if (fr % 3 === 1) cockpit(x, t, beat, bar, () => {
        // the photograph taped to the dash, swaying on the beat
        W(() => {
          x.translate(BW * 0.2, BH * 0.62);
          x.rotate(Math.sin(bar * Math.PI) * 0.08);
          x.fillRect(-12, -16, 24, 20);
          x.fillStyle = '#000';
          x.fillRect(-10, -14, 20, 15);
          walker(x, -3, 0, 2, '#fff');
          walker(x, 4, 0, 2, '#fff');
        });
      });
      if (fr % 3 === 2) {
        // the parting: the SUV going one way, the stranger walking the other, both waving
        ground(BH * 0.76);
        hills(BH * 0.76, t * 3);
        suv(x, lerp(BW * 0.4, BW * 0.05, run.u), BH * 0.78, 3, '#fff', { glass: '#000', dir: -1, spin: -bar * 2 });
        walker(x, lerp(BW * 0.6, BW * 0.9, run.u), BH * 0.76 - bob, 5, '#fff');
        x.lineWidth = 2;
        x.beginPath(); x.moveTo(lerp(BW * 0.6, BW * 0.9, run.u) + 1, BH * 0.62); x.lineTo(lerp(BW * 0.6, BW * 0.9, run.u) + 4 + bob * 3, BH * 0.52); x.stroke();
        heart(x, BW * 0.5, BH * 0.25, 6 + beat * 2);
      }
    }

    // ---------- strike it onto paper ----------
    const img = x.getImageData(0, 0, BW, BH).data;
    const tear = ch === 9 ? smooth(0.6, 1, u) : 0;
    ctx.fillStyle = '#efeee6';
    ctx.fillRect(0, 0, w, h);
    // the paper feeds a notch every beat, and a line on every bar's downbeat
    const notch = h / 16, feed = ((Math.floor(bar) + smooth(0, 0.25, bar % 1)) * notch * 0.5) % notch;
    const rowH = h / 12;
    ctx.fillStyle = 'rgb(160 200 160 / 0.18)';
    for (let r = -1; r < 13; r += 2) ctx.fillRect(0, r * rowH + (feed * 2) % (rowH * 2), w, rowH);
    const margin = Math.max(18, w * 0.035);
    ctx.fillStyle = '#c9c7bd';
    for (let n = -1; n < 18; n++) for (const hx of [margin / 2, w - margin / 2]) {
      ctx.beginPath(); ctx.arc(hx, n * notch + feed, margin * 0.18, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#d8d6cc';
    ctx.fillRect(margin, 0, 1, h);
    ctx.fillRect(w - margin, 0, 1, h);

    // each new framing prints down the sheet in under a beat; the title prints slowly
    const printed = ch === 0 ? smooth(0.05, 0.6, u) : clamp(since / (step <= 4 ? 0.5 : 0.9));
    const lastRow = Math.floor(printed * BH);
    const cw = (w - margin * 2) / BW, chh = h / BH, dr = Math.min(cw, chh) * 0.5;
    const jump = down * chh * 0.6 * I * E; // the platen jolts on the bar
    ctx.fillStyle = '#141414';
    ctx.save();
    ctx.translate(0, -jump);
    if (tear > 0) { ctx.translate(0, -tear * h * 0.04); ctx.rotate(-tear * 0.02); }
    const pulse = 1 + beat * 0.12 * I;
    for (let r = 0; r < lastRow; r++) {
      const jog = (rnd(r, Math.floor(t * 10)) - 0.5) * cw * 0.25;
      for (let c = 0; c < BW; c++) {
        const v = img[(r * BW + c) * 4] / 255;
        if (v < 0.25) continue;
        ctx.beginPath();
        ctx.arc(margin + (c + 0.5) * cw + jog, (r + 0.5) * chh, dr * (0.55 + 0.45 * v) * pulse, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    if (printed < 1) { // the print head, riding just below the last row
      ctx.fillStyle = 'rgb(30 30 30 / 0.85)';
      const hx = margin + ((t * 2.6) % 1) * (w - margin * 2);
      ctx.fillRect(hx - cw * 3, lastRow * chh - chh * 0.5, cw * 6, chh * 2.4);
    }
    if (flash > 0.3) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.45, flash * 0.5)})`; ctx.fillRect(0, 0, w, h); }
    if (tear > 0) {
      ctx.fillStyle = '#9c9a90';
      for (let n = 0; n < w; n += 10) ctx.fillRect(n, h * (1 - 0.06 * tear), 5, 1);
    }
  },
};
