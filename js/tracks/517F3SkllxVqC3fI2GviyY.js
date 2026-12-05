// Wat Ik Like — Idaly. The comfort of knowing what you like and who you like:
// an old friend, a familiar place, no need to explain.
// STYLE: a tile mosaic. Every frame is laid in small glazed tiles with grout
// between them; each cut re-sets the picture in a sweep of tiles, and the
// glaze catches the light on every beat.
// STORY: the ronin drives out to the same field, the same bench, the same
// friend. They sit and talk; the weather turns and they run for the SUV; rain
// on the roof, wipers keeping time; it clears, and they dance in the wet
// grass. One afternoon kept in photographs, then dusk against the SUV.
//   0 the field set tile by tile (title)   1 first person: driving, the field through the windscreen
//   2 the SUV pulls in; the friend waves   3 side by side on the bench
//   4 the weather turns; running           5 rain on the roof, the wipers on the beat
//   6 it clears; puddles, sun              7 dancing in the wet grass
//   8 the photographs (climax)             9 dusk: both against the SUV, gold-tile stars
import { rnd, mix, smooth, lerp, cut, every, walker, suv, dancer, shooter, clamp, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.73, 0.87];
const STEP = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const BW = 112, BH = 63;
let buf = null;

export default {
  kind: '2d',
  look: { fg: '#26303a', accent: '#5f7ea8', scrim: '#efe8dc' },
  style: { fps: 10, overlay: 'paper', grade: 'saturate(1.05)', type: 'sans', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Windows down. A road you already know.' },
    { at: 0.14, until: 0.235, text: 'Same bench. Same friend. Same field.' },
    { at: 0.24, until: 0.335, text: 'No need to explain yourself here.' },
    { at: 0.34, until: 0.435, text: 'Then the weather turns, the way it does.' },
    { at: 0.44, until: 0.535, text: 'Rain on the roof. Nobody minds the wait.' },
    { at: 0.54, until: 0.635, text: 'It clears. It always clears out here.' },
    { at: 0.64, until: 0.725, text: 'Wet grass, bare feet, nobody grown up.' },
    { at: 0.73, until: 0.865, text: 'Some days you want to keep exactly as they are.' },
    { at: 0.87, until: 0.98, text: 'You like what you like. That is allowed.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const { i: ch, u } = cut(p, MARKS);
    const step = STEP[ch], run = every(f, step), k = run.i, since = bar - k * step;
    const E = 0.6 + 0.4 * (f.energy ?? 0.7);
    const I = (0.4 + 0.6 * smooth(0.1, 0.78, p)) * (1 - 0.5 * smooth(0.88, 0.98, p));
    const bob = Math.abs(Math.sin(Math.PI * bar));
    const fr = k % 4;
    if (!buf) {
      buf = document.createElement('canvas');
      buf.width = BW;
      buf.height = BH;
    }
    const x = buf.getContext('2d', { willReadFrequently: true });
    x.setTransform(1, 0, 0, 1, 0, 0);
    const dusk = ch === 9 ? smooth(0, 0.6, u) : 0;
    const grey = ch === 4 ? smooth(0, 0.5, u) : ch === 5 ? 1 : ch === 6 ? 1 - smooth(0, 0.6, u) : 0; // the weather
    const wet = ch === 6 || ch === 7 ? 1 : 0;
    const INK = '#26303a', FRIEND = '#4a3a5c';

    // the field: sky, blue flowers, the bench
    const field = (hz, scale = 1, shift = 0) => {
      x.fillStyle = mix(mix('#f2ece2', '#8d939e', grey), '#2a3048', dusk);
      x.fillRect(0, 0, BW, hz);
      x.fillStyle = mix(mix('#e8b48a', '#a4a8b0', grey), '#c97a54', dusk, 0.7 * (dusk + (ch === 9 ? 0.3 : 0)));
      x.fillRect(0, hz - 6, BW, 6);
      x.fillStyle = mix(mix('#b9c4d6', '#7d8898', grey), '#3d4a66', dusk);
      x.fillRect(0, hz, BW, BH - hz);
      for (let n = 0; n < 160; n++) {
        const fx = ((rnd(n, 1) * BW * 1.5 - shift * scale) % (BW * 1.5) + BW * 1.5) % (BW * 1.5) - BW * 0.25;
        const fy = hz + 2 + rnd(n, 2) ** 1.6 * (BH - hz);
        const nod = Math.sin(bar * Math.PI + n) * (0.4 + 0.8 * beat);
        const big = 1 + (fy - hz) / 14;
        x.fillStyle = n % 5 ? mix('#7f9cc8', '#38507c', dusk) : mix('#ffffff', '#9aa6c0', dusk);
        x.fillRect(fx + nod, fy - (n % 7 === Math.floor(bar) % 7 ? beat * 1.5 : 0), big, big);
      }
      if (wet) for (let n = 0; n < 6; n++) { // puddles catching the sky
        x.fillStyle = mix('#e9f0fa', '#c7d4e6', 0.5 + 0.5 * Math.sin(t * 2 + n));
        x.fillRect(rnd(n, 21) * BW, hz + 4 + rnd(n, 22) * (BH - hz - 6), 6 + rnd(n, 23) * 8, 1.5);
      }
    };
    const bench = (bx, by, s) => {
      x.fillStyle = '#6b4a36';
      x.fillRect(bx - 7 * s, by - 3 * s, 14 * s, 1.2 * s);
      x.fillRect(bx - 7 * s, by - 6 * s, 14 * s, 1 * s);
      x.fillRect(bx - 6 * s, by - 3 * s, 1 * s, 3 * s);
      x.fillRect(bx + 5 * s, by - 3 * s, 1 * s, 3 * s);
    };
    const rain = (amt, slant = 1) => {
      x.fillStyle = 'rgba(230,238,250,0.8)';
      for (let n = 0; n < 70 * amt; n++) {
        const yy = ((rnd(n, 31) + t * 1.4) % 1) * BH, xx = (rnd(n, 32) * BW + yy * 0.3 * slant) % BW;
        x.fillRect(xx, yy, 1, 3);
      }
    };
    const cloud = (cx, cy, s) => {
      x.fillStyle = mix('#cfd3da', '#6c7380', grey);
      for (let n = 0; n < 5; n++) { x.beginPath(); x.ellipse(cx + (n - 2) * 5 * s, cy - (n % 2) * 2 * s, 6 * s, 4 * s, 0, 0, TAU); x.fill(); }
    };
    // through our own windscreen
    const cockpit = (wipers) => {
      x.fillStyle = '#1a1d22';
      x.fillRect(0, 0, BW, 5);
      x.fillRect(0, 0, 6, BH);
      x.fillRect(BW - 6, 0, 6, BH);
      x.fillRect(0, BH * 0.74, BW, BH);
      x.fillRect(BW * 0.66, 6, 14, 5);
      if (wipers) { // one sweep across and back every two beats
        x.strokeStyle = '#111418';
        x.lineWidth = 1.5;
        for (const base of [BW * 0.3, BW * 0.66]) {
          const a = Math.PI * (1.05 + 0.75 * bob);
          x.beginPath(); x.moveTo(base, BH * 0.74); x.lineTo(base + Math.cos(a) * 34, BH * 0.74 + Math.sin(a) * 34); x.stroke();
        }
      }
      x.strokeStyle = '#6a707a';
      x.lineWidth = 4;
      x.beginPath(); x.arc(BW * 0.4, BH * 1.12, 22, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
      x.fillStyle = '#8a5a3e';
      for (const sd of [-1, 1]) {
        const tap = Math.exp(-5 * ((bar + (sd > 0 ? 0 : 1)) % 2));
        x.beginPath(); x.ellipse(BW * 0.4 + sd * 18, BH * 0.86 - tap * 1.5, 3.5, 2.6, 0, 0, TAU); x.fill();
      }
    };
    let flash = 0;

    if (ch === 0) {
      field(BH * 0.5);
      bench(BW * 0.5, BH * 0.72, 1.4);
    }

    if (ch === 1) {
      if (fr % 3 === 0) {
        field(BH * 0.46, 1, t * 18);
        bench(BW * (0.95 - (t * 0.05) % 0.6), BH * 0.6, 0.8);
        cockpit(false);
      } else if (fr % 3 === 1) {
        // side on: the SUV rolling along the field's edge, posts ticking past on the beat
        field(BH * 0.55, 1, t * 30);
        x.fillStyle = '#6b4a36';
        for (let n = 0; n < 5; n++) { const px = BW - (((n + bar) / 5) % 1) * (BW + 10); x.fillRect(px, BH * 0.5, 1.5, 10); }
        suv(x, BW * 0.5, BH * 0.86 - bob * 0.6, 3.6, '#3b4452', { glass: '#cfd6e0', spin: bar * Math.PI });
      } else {
        // an arm out of the window, hand riding the wind, rising on the beat
        field(BH * 0.4, 1, t * 40);
        x.fillStyle = '#3b4452';
        x.fillRect(0, BH * 0.62, BW, BH);
        x.fillStyle = '#1a1d22';
        x.fillRect(0, BH * 0.6, BW, 3);
        x.strokeStyle = '#1c2026';
        x.lineWidth = 5;
        const hy = BH * 0.42 - Math.sin(bar * Math.PI * 0.5) * 6;
        x.beginPath(); x.moveTo(BW * 0.15, BH * 0.66); x.lineTo(BW * 0.55, hy); x.stroke();
        x.fillStyle = '#8a5a3e';
        x.beginPath(); x.ellipse(BW * 0.6, hy - 1, 6, 2.5, -0.3 + beat * 0.2, 0, TAU); x.fill();
      }
    }

    if (ch === 2) {
      const arrive = smooth(0, 0.6, u);
      if (fr === 0 || fr === 2) {
        field(BH * 0.48);
        bench(BW * 0.66, BH * 0.8, 1.2);
        walker(x, BW * 0.63, BH * 0.78, 3, FRIEND);
        x.strokeStyle = FRIEND; x.lineWidth = 1;
        if (arrive > 0.6) { x.beginPath(); x.moveTo(BW * 0.64, BH * 0.7); x.lineTo(BW * 0.66 + bob * 2, BH * 0.62); x.stroke(); }
        suv(x, lerp(-BW * 0.1, BW * 0.24, arrive), BH * 0.84, 2.4, '#3b4452', { glass: '#cfd6e0', spin: (1 - arrive) * t * 6 });
      } else if (fr === 1) {
        // the friend close, hat lifted, waving with the beat
        field(BH * 0.3);
        walker(x, BW * 0.5, BH * 1.25, 14, FRIEND);
        x.strokeStyle = FRIEND; x.lineWidth = 4;
        const a = -1.1 + Math.sin(bar * Math.PI) * 0.5;
        x.beginPath(); x.moveTo(BW * 0.57, BH * 0.62); x.lineTo(BW * 0.57 + Math.cos(a) * 24, BH * 0.62 + Math.sin(a) * 24); x.stroke();
      } else {
        // our own boots stepping down out of the car into the flowers
        field(BH * 0.15);
        x.fillStyle = '#3b4452';
        x.fillRect(0, 0, BW * 0.22, BH);
        x.fillStyle = '#1e2430';
        const st = Math.floor(bar) % 2;
        for (const sd of [-1, 1]) {
          const up = (sd < 0) === (st === 0) ? bob * 5 : 0;
          x.beginPath(); x.ellipse(BW * 0.5 + sd * 12, BH * 0.8 - up, 6, 9, sd * 0.2, 0, TAU); x.fill();
        }
      }
    }

    if (ch === 3) {
      const talk = Math.sin(bar * Math.PI) * 0.7;
      if (fr === 0 || fr === 2) {
        field(BH * 0.38);
        bench(BW * 0.5, BH * 0.95, 2.6);
        walker(x, BW * 0.4, BH * 0.9 + talk, 6, INK);
        walker(x, BW * 0.6, BH * 0.9 - talk * 0.5, 5.8, FRIEND);
      } else if (fr === 1) {
        // from behind the bench: two backs, the long field, a bird crossing on the beat
        field(BH * 0.5);
        bench(BW * 0.5, BH * 1.05, 3.4);
        walker(x, BW * 0.38, BH * 1.1 - bob * 0.5, 8, INK);
        walker(x, BW * 0.62, BH * 1.1 - (1 - bob) * 0.5, 7.6, FRIEND);
        x.fillStyle = INK;
        const bx = ((bar / 8) % 1) * BW, wing = bob * 2;
        x.fillRect(bx, BH * 0.2 - wing, 3, 1); x.fillRect(bx + 3, BH * 0.2, 3, 1);
      } else {
        // the friend talking with their hands: a close on the two hats, nodding on the beat
        field(BH * 0.2);
        walker(x, BW * 0.28, BH * 1.4 + beat * 1.5, 16, INK);
        walker(x, BW * 0.75, BH * 1.4 + (1 - bob) * 1.5, 15, FRIEND);
      }
    }

    if (ch === 4) {
      // the clouds roll in; on the beat the first drops; they run for the SUV
      const runAway = smooth(0.4, 1, u);
      if (fr === 0 || fr === 2) {
        field(BH * 0.48);
        for (let n = 0; n < 4; n++) cloud(((n * 34 + t * 4) % (BW + 40)) - 20, BH * 0.18 + (n % 2) * 6, 1 + grey);
        bench(BW * 0.7, BH * 0.8, 1.2);
        suv(x, BW * 0.24, BH * 0.84, 2.4, '#3b4452', { glass: '#cfd6e0' });
        walker(x, lerp(BW * 0.66, BW * 0.34, runAway) - bob, BH * 0.8 - bob * 1.2, 3, INK);
        walker(x, lerp(BW * 0.74, BW * 0.4, runAway) - bob, BH * 0.8 - (1 - bob) * 1.2, 2.9, FRIEND);
        rain(runAway);
      } else if (fr === 1) {
        // looking up: the sky going grey, drops striking the lens on the beat
        x.fillStyle = mix('#dde2ea', '#6c7380', grey);
        x.fillRect(0, 0, BW, BH);
        for (let n = 0; n < 6; n++) cloud(((n * 26 + t * 8) % (BW + 40)) - 20, BH * (0.2 + (n % 3) * 0.25), 2);
        x.fillStyle = 'rgba(240,246,255,0.9)';
        for (let n = 0; n < Math.floor(bar) % 8 + 1; n++) { x.beginPath(); x.arc(rnd(n, 41) * BW, rnd(n, 42) * BH, 2 + rnd(n, 43) * 2, 0, TAU); x.fill(); }
      } else {
        // running feet, splashing on every beat
        field(BH * 0.2, 1, t * 50);
        const st = Math.floor(bar) % 2;
        x.fillStyle = INK;
        for (const sd of [-1, 1]) {
          const up = (sd < 0) === (st === 0) ? bob * 7 : 0;
          x.beginPath(); x.ellipse(BW * 0.5 + sd * 10, BH * 0.78 - up, 6, 4, 0, 0, TAU); x.fill();
        }
        x.fillStyle = '#e9f0fa';
        for (let n = 0; n < 8; n++) x.fillRect(BW * 0.5 + (rnd(n, 51) - 0.5) * 30 * beat, BH * 0.85 - rnd(n, 52) * 12 * beat, 1.5, 1.5);
        rain(0.8, -1);
      }
    }

    if (ch === 5) {
      if (fr % 2 === 0) {
        // first person from the driver's seat: rain on the glass, wipers keeping time
        field(BH * 0.46);
        bench(BW * 0.7, BH * 0.62, 0.8);
        rain(1);
        x.fillStyle = 'rgba(235,240,248,0.75)';
        for (let n = 0; n < 30; n++) { // drops on the glass, cleared each sweep
          if (rnd(n, 61) > (bar % 1) * 1.2) continue;
          x.fillRect(8 + rnd(n, 62) * (BW - 16), 6 + rnd(n, 63) * BH * 0.65, 1.5, 1.5);
        }
        cockpit(true);
      } else if (fr === 1) {
        // outside: the SUV in the rain, lamps on, two shapes inside
        field(BH * 0.45);
        suv(x, BW * 0.5, BH * 0.86, 4.2, '#3b4452', { glass: '#f0d8a8', lights: 0.6 + 0.4 * beat });
        x.fillStyle = INK; x.fillRect(BW * 0.43, BH * 0.56, 3, 4);
        x.fillStyle = FRIEND; x.fillRect(BW * 0.54, BH * 0.56 - bob, 3, 4);
        rain(1.4);
      } else {
        // the two of them in the cab, laughing, heads bobbing to the radio
        x.fillStyle = '#2b313c';
        x.fillRect(0, 0, BW, BH);
        x.fillStyle = mix('#8d939e', '#b9c4d6', 0.3);
        x.fillRect(BW * 0.1, BH * 0.1, BW * 0.8, BH * 0.4);
        rain(0.6);
        walker(x, BW * 0.33, BH * 1.2 + bob * 1.5, 12, '#14181e');
        walker(x, BW * 0.67, BH * 1.2 + (1 - bob) * 1.5, 11.5, FRIEND);
      }
    }

    if (ch === 6) {
      // it clears: sun, puddles, a rainbow laid in tiles
      if (fr === 0 || fr === 2) {
        field(BH * 0.5);
        const arc = smooth(0, 0.7, u);
        ['#d95c4a', '#e8b448', '#7fb07a', '#5f7ea8'].forEach((c, n) => {
          x.strokeStyle = c; x.lineWidth = 2;
          x.beginPath(); x.arc(BW * 0.5, BH * 0.62, 36 - n * 2.2, Math.PI, Math.PI + Math.PI * arc); x.stroke();
        });
        suv(x, BW * 0.22, BH * 0.86, 2.4, '#3b4452', { glass: '#cfd6e0', open: smooth(0.2, 0.6, u) });
        walker(x, BW * 0.5, BH * 0.84 - bob, 3, INK);
        walker(x, BW * 0.58, BH * 0.84 - (1 - bob), 2.9, FRIEND);
      } else if (fr === 1) {
        // a puddle close: the sky in it, a ring on every beat
        field(BH * 0.15);
        x.fillStyle = '#e4ecf6';
        x.beginPath(); x.ellipse(BW / 2, BH * 0.6, 40, 14, 0, 0, TAU); x.fill();
        x.strokeStyle = '#8fa4c4'; x.lineWidth = 1;
        for (let n = 0; n < 3; n++) { const r = ((bar + n) % 3) / 3; x.globalAlpha = 1 - r; x.beginPath(); x.ellipse(BW / 2, BH * 0.6, 4 + r * 34, 1.5 + r * 12, 0, 0, TAU); x.stroke(); }
        x.globalAlpha = 1;
        walker(x, BW / 2, BH * 0.62, -4, INK); // our reflection, upside down
      } else {
        // the sun coming through, rays turning a notch each beat
        x.fillStyle = '#f2ece2'; x.fillRect(0, 0, BW, BH);
        x.fillStyle = '#f0c868';
        for (let n = 0; n < 12; n++) {
          const a = n * TAU / 12 + Math.floor(bar) * 0.13;
          x.beginPath(); x.moveTo(BW / 2, BH * 0.45); x.lineTo(BW / 2 + Math.cos(a) * 90, BH * 0.45 + Math.sin(a) * 90); x.lineTo(BW / 2 + Math.cos(a + 0.12) * 90, BH * 0.45 + Math.sin(a + 0.12) * 90); x.fill();
        }
        x.fillStyle = '#e8a03c'; x.beginPath(); x.arc(BW / 2, BH * 0.45, 8 + beat * 1.5, 0, TAU); x.fill();
        cloud(BW * 0.2 - t * 2 % 40, BH * 0.3, 1.5);
      }
    }

    if (ch === 7) {
      // dancing in the wet field; the flowers jump on every beat
      if (fr % 2 === 0) {
        field(BH * 0.5);
        dancer(x, BW * 0.42, BH * 0.86, 4.2, INK, bar);
        dancer(x, BW * 0.6, BH * 0.86, 4, FRIEND, bar + 1);
        suv(x, BW * 0.12, BH * 0.86, 1.8, '#3b4452', { glass: '#cfd6e0', open: 1 });
      } else if (fr === 1) {
        // first person: our own feet in the grass, splashing a puddle each beat
        field(BH * 0.05);
        x.fillStyle = '#e4ecf6';
        x.beginPath(); x.ellipse(BW / 2, BH * 0.7, 34, 10, 0, 0, TAU); x.fill();
        const st = Math.floor(bar) % 2;
        x.fillStyle = '#8a5a3e';
        for (const sd of [-1, 1]) {
          const up = (sd < 0) === (st === 0) ? bob * 8 : 0;
          x.beginPath(); x.ellipse(BW * 0.5 + sd * 12, BH * 0.72 - up, 5, 8, sd * 0.2, 0, TAU); x.fill();
        }
        x.fillStyle = '#ffffff';
        for (let n = 0; n < 10; n++) x.fillRect(BW / 2 + (rnd(n, 71) - 0.5) * 50 * beat, BH * 0.7 - rnd(n, 72) * 20 * beat, 1.5, 1.5);
      } else {
        // close: the friend spinning, arms out
        field(BH * 0.25);
        dancer(x, BW * 0.5, BH * 1.08, 11, FRIEND, bar);
      }
    }

    if (ch === 8) {
      // the photographs: viewfinder, flash on every bar, the prints laid out like tiles
      const view = k % 4;
      if (view === 0 || view === 2) {
        flash = Math.exp(-6 * ((bar / 4) % 1));
        field(BH * 0.42);
        const sc = view === 0 ? 7.5 : 5.5;
        if (view === 0) dancer(x, BW * 0.5, BH * 0.95, sc, FRIEND, bar);
        else { bench(BW * 0.5, BH * 0.95, 3); walker(x, BW * 0.43, BH * 0.92 - bob, sc, INK); walker(x, BW * 0.58, BH * 0.92 - (1 - bob), sc, FRIEND); }
        x.strokeStyle = INK;
        x.lineWidth = 1;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const ex = BW / 2 + sx * 44, ey = BH / 2 + sy * 24;
          x.beginPath(); x.moveTo(ex, ey - sy * 6); x.lineTo(ex, ey); x.lineTo(ex - sx * 8, ey); x.stroke();
        }
        x.fillStyle = '#d23a2a';
        if (Math.floor(bar * 2) % 2) x.fillRect(BW * 0.08, BH * 0.1, 3, 3);
      } else if (view === 1) {
        // the prints of the day, one dropping onto the pile each beat
        x.fillStyle = '#d9cfc0'; x.fillRect(0, 0, BW, BH);
        const shots = [['#b9c4d6', 0], ['#8d939e', 1], ['#e4ecf6', 2], ['#f0c868', 3]];
        const shown = Math.min(4, Math.floor(since) + 1);
        for (let n = 0; n < shown; n++) {
          const px = BW * (0.14 + n * 0.21), py = BH * 0.2 + (n % 2) * 6, land = n === shown - 1 ? 1 - beat : 1;
          x.save(); x.translate(px + 10, py + 14 - (1 - land) * 6); x.rotate((rnd(n, 81) - 0.5) * 0.3);
          x.fillStyle = '#ffffff'; x.fillRect(-11, -14, 22, 28);
          x.fillStyle = shots[n][0]; x.fillRect(-9, -12, 18, 18);
          walker(x, -3, 5, 1.6, INK); walker(x, 3, 5, 1.5, FRIEND);
          x.restore();
        }
      } else {
        // third person: the ronin with the camera, the friend posing, the flash
        field(BH * 0.5);
        shooter(x, BW * 0.3, BH * 0.9, 4.2, INK, { dir: 1, flash: Math.exp(-6 * ((bar / 4) % 1)) });
        dancer(x, BW * 0.7, BH * 0.9, 4, FRIEND, bar);
      }
    }

    if (ch === 9) {
      field(BH * 0.56);
      if (fr % 2 === 0) {
        bench(BW * 0.18, BH * 0.8, 1);
        suv(x, BW * 0.62, BH * 0.86, 3, '#1e2430', { glass: '#e8b48a', open: 1 });
        walker(x, BW * 0.42, BH * 0.86 + Math.sin(bar * Math.PI) * 0.3, 2.6, '#0e1218');
        walker(x, BW * 0.48, BH * 0.86 - Math.sin(bar * Math.PI) * 0.3, 2.5, '#0e1218');
      } else {
        // first person: out of the open tailgate, the field going dark, a print in hand
        x.fillStyle = '#0e1218';
        x.fillRect(0, 0, BW, 5); x.fillRect(0, 0, 8, BH); x.fillRect(BW - 8, 0, 8, BH); x.fillRect(0, BH * 0.82, BW, BH);
        x.save(); x.translate(BW * 0.7, BH * 0.8); x.rotate(-0.15 + Math.sin(bar * Math.PI) * 0.03);
        x.fillStyle = '#f2ece2'; x.fillRect(-10, -14, 20, 24);
        x.fillStyle = '#b9c4d6'; x.fillRect(-8, -12, 16, 15);
        x.restore();
      }
      for (let n = 0; n < 30; n++) {
        if (rnd(n, 5) > dusk) continue;
        x.fillStyle = (Math.floor(bar) + n) % 5 === 0 ? '#fff2b0' : '#e8c35a';
        x.fillRect(rnd(n, 6) * BW, rnd(n, 7) * BH * 0.45, 1, 1);
      }
    }

    // ---------- lay it in tiles ----------
    const img = x.getImageData(0, 0, BW, BH).data;
    ctx.fillStyle = '#d9d2c4'; // the grout
    ctx.fillRect(0, 0, w, h);
    const tw = w / BW, th = h / BH, gap = Math.max(1, Math.min(tw, th) * 0.14);
    const set = ch === 0 ? smooth(0.0, 0.9, u) : 1;
    // each cut re-sets the picture in a sweep of tiles, from a new side each time
    const sweep = ch === 0 ? 1 : clamp(since / 0.8), diag = k % 4;
    const pop = beat * 0.1 * I * E, ripple = (bar % 4) / 4; // the glaze catches each beat; a wave of light each bar
    for (let r = 0; r < BH; r++) for (let c = 0; c < BW; c++) {
      const id = r * BW + c;
      if (set < 1 && rnd(id, 11) > set) continue;
      let back = false; // tiles not yet turned over show their dark blue backs
      if (sweep < 1) {
        const q = diag === 0 ? (c + r) / (BW + BH) : diag === 1 ? 1 - (c + r) / (BW + BH) : diag === 2 ? c / BW : Math.hypot(c - BW / 2, r - BH / 2) / 64;
        back = q + rnd(id, 12) * 0.08 > sweep * 1.08;
      }
      const wave = Math.exp(-(((c / BW) - ripple * 1.4 + 0.2) ** 2) * 60) * 0.12 * down;
      const o = id * 4, glaze = 0.9 + rnd(id, 3) * 0.18 + flash * 0.5 + pop * (rnd(id, 13) > 0.6 ? 1 : 0.3) + wave;
      let R = Math.min(255, img[o] * glaze), Gc = Math.min(255, img[o + 1] * glaze), B = Math.min(255, img[o + 2] * glaze);
      if (back) { R = R * 0.3 + 20; Gc = Gc * 0.32 + 34; B = B * 0.35 + 70; }
      ctx.fillStyle = `rgb(${R | 0} ${Gc | 0} ${B | 0})`;
      const jx = (rnd(id, 4) - 0.5) * gap, jy = (rnd(id, 5) - 0.5) * gap;
      ctx.fillRect(c * tw + gap / 2 + jx, r * th + gap / 2 + jy, tw - gap, th - gap);
    }
    // a glint across the glaze
    const gx = ((t * 0.08 + p) % 1) * w * 1.6 - w * 0.3;
    const gl = ctx.createLinearGradient(gx - w * 0.15, 0, gx + w * 0.15, h);
    gl.addColorStop(0, 'rgba(255,255,255,0)');
    gl.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(0, 0, w, h);
  },
};
