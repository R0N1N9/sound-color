// Something Good — hope that something good is on its way, even if it
// cannot last; patient, bright, a little bittersweet.
// STYLE: oil pastel on toned paper. Thick waxy strokes laid side by side,
// colours scumbled over each other, paper showing through the gaps.
// STORY (over the whole song): the ronin drives a river road at dusk toward a
// braided delta; the channels split under a bridge; the light starts leaving
// and the SUV races uphill against the sunset; they leave the car and climb the
// last bit on foot, camera in hand; from the top the channels rejoin, wider,
// and catch the light one by one; the ronin dances, then photographs the whole
// delta as every channel blazes at once (the climax); then sits on the
// tailgate as it fades, and holds the picture in the dark.
// Each chapter cuts between framings on the music (every 16/8/4 beats): wide,
// close on the ronin, first-person (hands on the wheel, own feet climbing, the
// viewfinder), inserts (the sun, the mirror, the water up close).
import { rnd, clamp, mix, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.86, 0.94];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const SHOTS = [
  ['title'],
  ['road', 'wheel', 'window', 'road'],
  ['delta', 'wheel', 'water', 'road'],
  ['bridge', 'mirror', 'wheel', 'bridge'],
  ['climb', 'sun', 'window', 'wheel'],
  ['walk', 'feet', 'camera', 'walk'],
  ['view', 'top', 'finder', 'view'],
  ['dance', 'view', 'finder', 'top'],
  ['shoot', 'finder', 'dance', 'view', 'shoot', 'finder', 'sun', 'top'],
  ['gate', 'view', 'window', 'gate'],
  ['print'],
];
const TEAL = '#4f8b8c', VIOLET = '#6b5a8e', SILVER = '#c9d3d6', SKY = '#e8b98a', DUSK = '#b0617a', LAND = '#3e4850', PAPER = '#d9cdb6', INK = '#15181b';

export default {
  kind: '2d',
  look: { fg: '#fff8ec', accent: '#e8b98a', scrim: '#2b3138' },
  style: { fps: 12, overlay: 'paper', grade: 'saturate(1.1)', type: 'hand', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Something good is up ahead. You can feel it in the road.' },
    { at: 0.14, until: 0.235, text: 'Water finding a hundred ways to the same sea.' },
    { at: 0.24, until: 0.335, text: 'Everything splits. Every path is still the river.' },
    { at: 0.34, until: 0.435, text: 'The light is leaving. Drive a little faster.' },
    { at: 0.44, until: 0.535, text: 'Leave the car. The last bit is on foot.' },
    { at: 0.54, until: 0.635, text: 'And then it all comes back together, wider.' },
    { at: 0.64, until: 0.715, text: 'The light finds each channel in turn.' },
    { at: 0.72, until: 0.855, text: 'Keep the good part while it is here.' },
    { at: 0.86, until: 0.935, text: 'It will not last. That is not the point.' },
    { at: 0.94, until: 0.995, text: 'You were there. You have the picture.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), { i: ch } = cut(p, MARKS);
    const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad;
    const list = SHOTS[ch], shot = list[(run.i + ch) % list.length];
    const chStart = (MARKS[ch] * f.len * f.bpm) / 60, sinceCh = bar - chStart;
    const I = 0.35 + 0.45 * smooth(0.05, 0.7, p) + 0.2 * smooth(0.7, 0.75, p) - 0.45 * smooth(0.85, 0.95, p);
    const k = Math.floor(t * 12);
    // the light over the song: dusk, a late glow at the climax, then night
    const dusk = smooth(0.3, 0.6, p), night = smooth(0.86, 0.97, p);
    const sky0 = mix(DUSK, '#3a2c4a', night), sky1 = mix(mix(SKY, '#f0a070', dusk), '#5a4060', night);
    // how many channels are lit: one per beat as the light finds them, all at the climax
    const lit = ch === 7 ? Math.floor(bar - chStart) % 8 : ch === 8 ? 99 : -1;

    // one waxy stroke: a fat rounded line, drawn in layers with broken edges
    const stroke = (x0, y0, x1, y1, wd, col, n, a = 0.85) => {
      ctx.lineCap = 'round';
      for (let j = 0; j < 3; j++) {
        ctx.strokeStyle = mix(col, j === 2 ? '#ffffff' : col, j === 2 ? 0.25 : 0, a * (j === 2 ? 0.4 : 0.7));
        ctx.lineWidth = wd * (j === 2 ? 0.35 : 1 - j * 0.3);
        const jx = (rnd(n + j, k % 3) - 0.5) * wd * 0.4, jy = (rnd(n + j + 7, k % 3) - 0.5) * wd * 0.4;
        ctx.beginPath();
        ctx.moveTo(x0 + jx, y0 + jy);
        ctx.lineTo(x1 + jx, y1 + jy);
        ctx.stroke();
      }
    };
    // fill an area with short pastel dabs at a loose angle, paper showing between them
    const hatch = (x, y, bw, bh, col, n, ang = -0.15, dens = 1) => {
      const count = Math.floor(((bw * bh) / (m * m)) * 270 * dens);
      for (let j = 0; j < count; j++) {
        const cx = x + rnd(n + j, 1) * bw, cy = y + rnd(n + j, 2) * bh;
        const a = ang + (rnd(n + j, 3) - 0.5) * 0.7, len = m * (0.03 + rnd(n + j, 4) * 0.05);
        const c = mix(col, rnd(n + j, 5) > 0.5 ? '#ffffff' : '#000000', 0.12 * rnd(n + j, 6));
        stroke(cx - (Math.cos(a) * len) / 2, cy - (Math.sin(a) * len) / 2, cx + (Math.cos(a) * len) / 2, cy + (Math.sin(a) * len) / 2, m * 0.016, c, n + j, 0.8);
      }
    };
    // a channel of the delta: a wavering band of teal/violet/silver strokes; lit ones blaze
    const channel = (pts, wd, n, glow = 0) => {
      const cols = glow > 0 ? [SKY, '#fff0c8', SILVER] : [TEAL, VIOLET, SILVER];
      for (let s = 0; s < pts.length - 1; s++) {
        const [x0, y0] = pts[s], [x1, y1] = pts[s + 1];
        for (let c = 0; c < 3; c++) {
          const off = (c - 1) * wd * 0.3;
          stroke(x0, y0 + off, x1, y1 + off, wd * (c === 2 ? 0.35 : 0.6) * (1 + glow * 0.4), cols[(c + s + n) % 3], n + s * 7 + c, 0.85);
        }
      }
    };
    const braid = (y, amp, phase, n, wd, x0 = -0.15, x1 = 1.15, glow = 0) => {
      const pts = [];
      for (let s = 0; s <= 10; s++) pts.push([lerp(x0, x1, s / 10) * w, y + Math.sin(s * 0.9 + phase + t * 0.25) * amp]);
      channel(pts, wd, n, glow);
    };
    const skyBand = (top, bot) => { for (let j = 0; j < 5; j++) hatch(-w * 0.1, top + (j / 5) * (bot - top), w * 1.2, (bot - top) / 5 + m * 0.02, mix(sky0, sky1, j / 4), 2000 + j * 300, 0.12 * (j % 2 ? 1 : -1), 1.4); };
    const sunAt = (x, y, r) => {
      for (let j = 0; j < 7; j++) {
        const a = (j / 7) * Math.PI;
        stroke(x - Math.cos(a) * r, y - Math.sin(a) * r * 0.3, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.3, r * 0.55, j % 2 ? '#f6d08a' : '#f0a070', 3000 + j, 0.9);
      }
    };
    // the delta seen from the hilltop: channels braiding, lit as the light finds them
    const delta = (top, join, count = 7) => {
      hatch(-w * 0.1, top, w * 1.2, h * 1.1 - top, mix(LAND, DUSK, 0.15 + 0.2 * night), 5, 0.02, 0.8);
      for (let n = 0; n < count; n++) {
        const y = top + (h - top) * (0.15 + (n / count) * 0.8 * (1 - join * 0.6)) + join * (h - top) * 0.15;
        const glow = lit >= n ? (ch === 8 ? 0.7 + 0.3 * beat : 1) : 0;
        braid(y, m * 0.02 * (1 - join * 0.5), n * 1.3, 500 + n * 30, m * (0.025 + 0.01 * join), -0.15, 1.15, glow);
      }
    };
    // the hill seen side-on, the ronin on its crest
    const hill = (col = '#2b3138') => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, h * 1.1);
      ctx.lineTo(-w * 0.1, h * 0.9);
      ctx.quadraticCurveTo(w * 0.25, h * 0.6, w * 0.6, h * 1.1);
      ctx.fill();
      hatch(-w * 0.1, h * 0.75, w * 0.6, h * 0.35, '#22272c', 4, -0.4, 1.2);
    };

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    // camera: creeping through every framing, a nudge on the beat, a bump on the downbeat
    ctx.save();
    const zoom = 1.04 + 0.06 * run.u + 0.03 * down * I + 0.008 * beat * I;
    ctx.translate(w / 2 + (run.u - 0.5) * m * 0.07 * (run.i % 2 ? 1 : -1), h / 2 + Math.sin(t * 0.3) * m * 0.006);
    ctx.scale(zoom, zoom);
    ctx.rotate(Math.sin(t * 0.21) * 0.008);
    ctx.translate(-w / 2, -h / 2);

    if (shot === 'title') {
      // the first strokes: water laid in across the paper, one more each bar
      for (let n = 0; n < 7; n++) braid(h * (0.3 + n * 0.08), m * 0.03, n * 1.3, n * 40, m * 0.035, -0.15, -0.15 + 1.3 * clamp(bar / 14 - n * 0.08));
    }

    if (shot === 'road' || shot === 'climb') {
      // the SUV on the river road (or climbing the hill road against the sun), delta strokes below
      const climb = shot === 'climb';
      skyBand(-h * 0.1, h * 0.55);
      if (climb) sunAt(w * 0.8, lerp(h * 0.3, h * 0.5, smooth(0.34, 0.44, p)), m * 0.09);
      ctx.save();
      if (climb) { ctx.translate(w / 2, h / 2); ctx.rotate(-0.12); ctx.translate(-w / 2, -h / 2); }
      hatch(-w * 0.2, h * 0.5, w * 1.4, h * 0.65, LAND, 1, 0.03, 0.8);
      for (let n = 0; n < 3; n++) braid(h * (0.72 + n * 0.08), m * 0.015, n, 100 + n * 30, m * 0.03);
      stroke(-w * 0.2, h * 0.62, w * 1.2, h * 0.6, m * 0.035, '#2b3138', 200);
      // dashes rushing past on the beat
      for (let n = 0; n < 6; n++) {
        const x = ((n / 6 - bar * 0.12) % 1 + 1) % 1 * w * 1.3 - w * 0.15;
        stroke(x, h * 0.61, x + m * 0.04, h * 0.61, m * 0.006, '#e8dcc0', 210 + n, 0.7);
      }
      const x = lerp(w * 0.15, w * 0.6, run.u), bump = Math.abs(Math.sin(bar * Math.PI)) * m * 0.006;
      suv(ctx, x, h * 0.615 - bump, m * 0.04, '#1e2328', { glass: SKY, lights: 0.6 + 0.4 * dusk, spin: bar * Math.PI, lamp: '#ffe2b0' });
      ctx.restore();
    }

    if (shot === 'wheel' || shot === 'window' || shot === 'mirror') {
      // inside the cab. 'wheel' is first person; 'window' looks in at the ronin; 'mirror' is the road behind
      skyBand(-h * 0.1, h * 0.45);
      hatch(-w * 0.1, h * 0.45, w * 1.2, h * 0.6, LAND, 2, 0.02, 0.6);
      const join = ch >= 6 ? 1 : 0;
      for (let n = 0; n < 4; n++) braid(h * (0.55 + n * 0.05) - join * n * m * 0.01, m * 0.015, n * 1.7, 300 + n * 20, m * 0.03, -0.15, 1.15, lit >= n ? 1 : 0);
      // the road rushing under: posts flick past on every beat
      const q = bar % 1;
      stroke(w * (0.95 - q * 0.6), h * 0.42, w * (0.97 - q * 0.6), h * 0.6, m * 0.02 * (1 + q * 2), INK, 330, 0.9);
      if (shot === 'wheel') {
        const D = '#1a1d21', sway = Math.sin(bar * Math.PI * 0.25) * m * 0.02;
        ctx.fillStyle = D;
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 0.17);
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 0.15, h * 1.2);
        ctx.fillRect(w * 0.95, -h * 0.1, w * 0.15, h * 1.2);
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, h * 1.1);
        ctx.lineTo(-w * 0.1, h * 0.74);
        ctx.quadraticCurveTo(w * 0.5, h * 0.68, w * 1.1, h * 0.74);
        ctx.lineTo(w * 1.1, h * 1.1);
        ctx.fill();
        hatch(0, h * 0.74, w, h * 0.26, '#25292e', 460, 0.0, 0.5);
        ctx.fillStyle = '#121417';
        ctx.fillRect(w * 0.42, h * 0.07, w * 0.16, h * 0.07);
        stroke(w * 0.43, h * 0.11, w * 0.57, h * 0.105, m * 0.02, SKY, 470, 0.7);
        ctx.strokeStyle = '#0e1012';
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(w * 0.34 + sway, h * 1.02, m * 0.26, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        for (const d of [-1, 1]) {
          ctx.fillStyle = '#5a4436';
          ctx.beginPath();
          ctx.ellipse(w * 0.34 + sway + d * m * 0.2, h * 0.86 - (d > 0 ? beat * m * 0.012 : 0), m * 0.035, m * 0.025, d * 0.6, 0, TAU);
          ctx.fill();
        }
      } else if (shot === 'window') {
        // looking in through the side window: the ronin's profile, nodding to the radio
        ctx.fillStyle = '#1a1d21';
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 0.22);
        ctx.fillRect(-w * 0.1, h * 0.78, w * 1.2, h * 0.35);
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 0.22, h * 1.2);
        ctx.fillRect(w * 0.88, -h * 0.1, w * 0.22, h * 1.2);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.95);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.04);
        walker(ctx, 0, -Math.abs(Math.sin(bar * Math.PI)) * m * 0.01, m * 0.17, '#121518');
        ctx.restore();
        stroke(w * 0.12, h * 0.25, w * 0.88, h * 0.2, m * 0.01, '#fff3dc', 480, 0.35);
      } else {
        // the rear-view mirror: the split channels falling away behind
        ctx.fillStyle = '#1a1d21';
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.48, w * 0.36, h * 0.28, 0, 0, TAU);
        ctx.clip();
        skyBand(h * 0.1, h * 0.45);
        hatch(w * 0.1, h * 0.45, w * 0.8, h * 0.35, LAND, 6, 0.02, 0.7);
        for (let n = 0; n < 5; n++) braid(h * (0.5 + n * 0.05), m * 0.02 * (1 + n * 0.5), n * 1.4 + bar * 0.2, 340 + n * 20, m * 0.02);
        ctx.restore();
        ctx.strokeStyle = '#0e1012';
        ctx.lineWidth = m * 0.03;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.48, w * 0.36, h * 0.28, 0, 0, TAU);
        ctx.stroke();
        // a charm hanging from the mirror, swinging on the beat
        const sw = Math.sin(bar * Math.PI) * 0.4;
        stroke(w * 0.5, h * 0.76, w * 0.5 + Math.sin(sw) * m * 0.12, h * 0.76 + Math.cos(sw) * m * 0.12, m * 0.006, '#c9a060', 490, 0.9);
        stroke(w * 0.5 + Math.sin(sw) * m * 0.12, h * 0.76 + Math.cos(sw) * m * 0.12, w * 0.5 + Math.sin(sw) * m * 0.13, h * 0.76 + Math.cos(sw) * m * 0.15, m * 0.03, SKY, 491, 0.9);
      }
    }

    if (shot === 'delta' || shot === 'bridge') {
      // from above: channels braid out under the road; at the bridge they split apart, beat by beat
      skyBand(-h * 0.1, h * 0.2);
      hatch(-w * 0.1, h * 0.2, w * 1.2, h * 0.9, LAND, 2, 0.02, 0.7);
      const split = shot === 'bridge' ? clamp((bar - chStart) / 32) : 0.3;
      const N = 6;
      for (let n = 0; n < N; n++) {
        const spread = (n - (N - 1) / 2) * m * 0.075 * (0.3 + split);
        const pts = [];
        for (let s = 0; s <= 12; s++) {
          const x = (s / 12) * w * 1.3 - w * 0.15, fan = Math.sin((s / 12) * Math.PI);
          pts.push([x, h * 0.6 + spread * fan + Math.sin(s * 1.1 + n * 1.7 + t * 0.4) * m * 0.02 * fan]);
        }
        channel(pts, m * 0.03, 300 + n * 20);
      }
      // ripples landing one per beat
      for (let n = 0; n < 3; n++) {
        const kk = Math.floor(bar) - n, q = (bar % 1) + n;
        ctx.strokeStyle = `rgb(255 245 225 / ${0.5 - q * 0.15})`;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.ellipse(w * (0.2 + rnd(kk, 1) * 0.6), h * (0.5 + rnd(kk, 2) * 0.25), m * 0.02 * (1 + q * 2), m * 0.008 * (1 + q * 2), 0, 0, TAU);
        ctx.stroke();
      }
      stroke(w * 0.42, h * 0.15, w * 0.48, h * 1.1, m * 0.045, '#2b3138', 450);
      suv(ctx, w * 0.45, lerp(h * 0.3, h * 0.9, run.u) + m * 0.02, m * 0.018, '#14181c', { glass: SKY, lights: 1, dir: 1, spin: bar * Math.PI });
    }

    if (shot === 'water') {
      // insert: the water up close, strokes rippling; a dab of light rides each beat
      ctx.fillStyle = TEAL;
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
      for (let n = 0; n < 12; n++) braid(h * (n / 11), m * 0.05, n * 0.9 + bar * 0.25, 700 + n * 13, m * 0.06);
      for (let n = 0; n < 5; n++) {
        const q = (bar % 1) + n;
        stroke(w * (0.1 + n * 0.2) + q * m * 0.1, h * 0.5 + Math.sin(n + q) * h * 0.2, w * (0.15 + n * 0.2) + q * m * 0.1, h * 0.5 + Math.sin(n + q) * h * 0.2, m * 0.04 * (1 - q / 5), '#fff3dc', 760 + n, 0.7 * (1 - q / 5));
      }
    }

    if (shot === 'sun') {
      // insert: the sun sliding toward the horizon, a bar at a time
      skyBand(-h * 0.1, h * 1.1);
      const y = ch === 8 ? h * 0.62 : lerp(h * 0.35, h * 0.65, clamp((bar - chStart) / 40));
      sunAt(w * 0.5, y, m * (0.22 + 0.01 * beat));
      hatch(-w * 0.1, h * 0.7, w * 1.2, h * 0.4, '#2b3138', 7, 0.02, 1);
      for (let n = 0; n < 4; n++) stroke(w * (0.2 + n * 0.15), h * 0.75, w * (0.3 + n * 0.15), h * 0.75, m * 0.02, '#f6d08a', 3100 + n, 0.5 * (0.5 + 0.5 * beat));
    }

    if (shot === 'walk' || shot === 'feet' || shot === 'camera') {
      skyBand(-h * 0.1, h * 0.5);
      sunAt(w * 0.85, h * 0.45, m * 0.08);
      if (shot === 'walk') {
        // the ronin climbs the last slope on foot, a step per beat, the SUV parked below
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-0.25);
        ctx.translate(-w / 2, -h / 2);
        hatch(-w * 0.3, h * 0.66, w * 1.6, h * 0.7, '#2b3138', 8, -0.1, 0.8);
        const x = lerp(w * 0.3, w * 0.6, run.u), y = h * 0.67 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.015;
        walker(ctx, x, y, m * 0.05, INK);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.012;
        ctx.lineCap = 'round';
        const st = Math.sin(bar * Math.PI) * m * 0.025;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.01, y - m * 0.005);
        ctx.lineTo(x - m * 0.01 + st, y + m * 0.02);
        ctx.moveTo(x + m * 0.01, y - m * 0.005);
        ctx.lineTo(x + m * 0.01 - st, y + m * 0.02);
        ctx.stroke();
        suv(ctx, w * 0.08, h * 0.72, m * 0.02, INK, { glass: SKY });
        ctx.restore();
      } else if (shot === 'feet') {
        // first person: own feet on the slope, a step per beat, grass dabs flicking
        hatch(-w * 0.1, h * 0.3, w * 1.2, h * 0.8, '#3a4238', 9, -0.6, 1.2);
        for (const s of [-1, 1]) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
          const fx = w * 0.5 + s * m * 0.14, fy = h * 0.75 - lift * h * 0.12 - (bar % 2) * h * 0.02;
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.ellipse(fx, fy, m * 0.06, m * 0.1, s * 0.15, 0, TAU);
          ctx.fill();
          ctx.fillRect(fx - m * 0.05, fy + m * 0.04, m * 0.1, h);
        }
        for (let n = 0; n < 6; n++) {
          const q = (bar % 1) + n * 0.2;
          stroke(w * rnd(n + Math.floor(bar), 1), h * (0.3 + q * 0.5), w * rnd(n + Math.floor(bar), 1) + m * 0.01, h * (0.3 + q * 0.5) - m * 0.04, m * 0.012, '#8a9a6a', 900 + n, 0.8);
        }
      } else {
        // insert: the camera taken out of the bag, the lens cap off on the downbeat
        hatch(-w * 0.1, h * 0.5, w * 1.2, h * 0.6, '#2b3138', 10, 0.1, 0.7);
        const cx = w * 0.5, cy = h * 0.55 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.01;
        ctx.fillStyle = INK;
        ctx.fillRect(cx - m * 0.22, cy - m * 0.13, m * 0.44, m * 0.26);
        ctx.fillRect(cx - m * 0.16, cy - m * 0.18, m * 0.12, m * 0.06);
        ctx.fillStyle = '#2a3036';
        ctx.beginPath();
        ctx.arc(cx, cy, m * 0.11, 0, TAU);
        ctx.fill();
        ctx.fillStyle = mix(TEAL, SKY, 0.5 + 0.5 * beat);
        ctx.beginPath();
        ctx.arc(cx, cy, m * 0.06, 0, TAU);
        ctx.fill();
        stroke(cx - m * 0.03, cy - m * 0.03, cx - m * 0.01, cy - m * 0.04, m * 0.015, '#ffffff', 920, 0.7);
        for (const d of [-1, 1]) {
          ctx.fillStyle = '#5a4436';
          ctx.beginPath();
          ctx.ellipse(cx + d * m * 0.24, cy + m * 0.05, m * 0.05, m * 0.07, 0, 0, TAU);
          ctx.fill();
        }
      }
    }

    if (shot === 'view' || shot === 'top' || shot === 'dance' || shot === 'shoot' || shot === 'gate') {
      // the hilltop over the delta
      const join = shot === 'gate' ? 1 : ch === 6 ? clamp((bar - chStart) / 24) : ch > 6 ? 1 : 0.2;
      skyBand(-h * 0.1, h * 0.5);
      sunAt(w * 0.78, lerp(h * 0.42, h * 0.56, clamp((p - 0.54) / 0.32)), m * (0.07 + 0.005 * beat));
      delta(h * 0.48, join, 7);
      if (ch >= 7 && ch <= 8) stroke(-w * 0.1, h * 0.66, w * 1.1, h * 0.68, m * (0.04 + 0.04 * down * I), '#fff0c8', 3200, 0.35);
      // the sun's road across the water, flaring on each beat
      const sx = w * 0.78;
      for (let j = 0; j < 6; j++) {
        const y = h * (0.56 + j * 0.07), half = m * (0.02 + j * 0.012) * (1 + beat * 0.6 * I);
        stroke(sx - half, y, sx + half, y, m * 0.02, j % 2 ? '#fff0c8' : SKY, 3210 + j, 0.5 + 0.4 * beat);
      }
      // a flock crossing, wings beating on the beat
      for (let j = 0; j < 7; j++) {
        const bx = ((rnd(j, 1) + (bar - chStart) * 0.012 + j * 0.03) % 1.2) * w - w * 0.1, by = h * (0.12 + rnd(j, 2) * 0.2) + Math.sin(bar * 0.5 + j) * m * 0.01;
        const flap = (Math.abs(Math.sin(bar * Math.PI + j * 0.4)) - 0.5) * m * 0.025;
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.006;
        ctx.beginPath();
        ctx.moveTo(bx - m * 0.02, by - flap);
        ctx.lineTo(bx, by);
        ctx.lineTo(bx + m * 0.02, by - flap);
        ctx.stroke();
      }
      if (shot === 'top') {
        // the ronin small on the crest, cloak lifting in the wind
        hill();
        const sway = Math.sin(bar * Math.PI * 0.5) * 0.05;
        ctx.save();
        ctx.translate(w * 0.25, h * 0.76);
        ctx.rotate(sway);
        walker(ctx, 0, 0, m * 0.05, INK);
        ctx.restore();
      } else if (shot === 'dance') {
        hill();
        dancer(ctx, w * 0.25, h * 0.76, m * (ch === 8 ? 0.08 : 0.06), INK, bar);
      } else if (shot === 'shoot') {
        hill();
        const flash = Math.exp(-((bar / 4) % 1) * 10);
        shooter(ctx, w * 0.27, h * 0.76, m * (ch === 8 ? 0.08 : 0.06), INK, { dir: 1, flash });
      } else if (shot === 'gate') {
        // tailgate up, sitting on the back; the delta glows below in the last light
        ctx.fillStyle = '#1d2226';
        ctx.fillRect(-w * 0.1, h * 0.84, w * 1.2, h * 0.3);
        suv(ctx, w * 0.55, h * 0.86, m * 0.06, '#121518', { glass: DUSK, dir: -1, open: 1 });
        ctx.save();
        ctx.translate(w * 0.55 + m * 0.06 * 4.3, h * 0.86 - m * 0.06 * 0.9);
        walker(ctx, 0, 0, m * 0.035, '#121518');
        ctx.strokeStyle = '#121518';
        ctx.lineWidth = m * 0.008;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -m * 0.01);
        ctx.lineTo(m * 0.03 + Math.sin(bar * Math.PI) * m * 0.012, m * 0.035);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (shot === 'finder') {
      // first person through the viewfinder: the delta framed; the frame snaps on each bar
      const join = ch > 6 ? 1 : clamp((bar - chStart) / 24);
      skyBand(-h * 0.1, h * 0.45);
      sunAt(w * 0.7, h * 0.44, m * 0.08);
      delta(h * 0.42, join, 7);
      ctx.fillStyle = 'rgb(10 12 14 / 0.88)';
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 0.18);
      ctx.fillRect(-w * 0.1, h * 0.88, w * 1.2, h * 0.22);
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 0.18, h * 1.2);
      ctx.fillRect(w * 0.92, -h * 0.1, w * 0.18, h * 1.2);
      const snap = Math.exp(-((bar / 4) % 1) * 8);
      ctx.strokeStyle = `rgb(255 248 236 / ${0.6 + 0.4 * snap})`;
      ctx.lineWidth = 2;
      const ins = m * 0.04 * (1 - snap * 0.3);
      for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const x = lerp(w * 0.08 + ins, w * 0.92 - ins, sx), y = lerp(h * 0.08 + ins, h * 0.88 - ins, sy), dx = sx ? -1 : 1, dy = sy ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(x + dx * m * 0.06, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * m * 0.06);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, m * 0.03, 0, TAU);
      ctx.stroke();
      // the frame counter ticking on each bar
      ctx.fillStyle = '#fff8ec';
      ctx.font = `${m * 0.035}px sans-serif`;
      ctx.fillText(String(1 + (Math.floor(bar / 4) % 36)).padStart(2, '0'), w * 0.85, h * 0.95);
      if (ch === 8 && snap > 0.5) {
        ctx.fillStyle = `rgb(255 250 235 / ${(snap - 0.5) * 0.7})`;
        ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
      }
    }

    if (shot === 'print') {
      // night: the print held in two hands, the bright delta on it; stars coming out
      ctx.fillStyle = '#2a2236';
      ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
      hatch(-w * 0.1, -h * 0.1, w * 1.2, h * 0.7, '#3a2c4a', 11, 0.1, 0.8);
      for (let n = 0; n < 30; n++) {
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.7 + n + (Math.floor(bar) === n % 16 ? 1 : 0)));
        ctx.fillStyle = `rgb(255 245 220 / ${tw * smooth(n * 2, n * 2 + 4, bar - chStart)})`;
        ctx.fillRect(rnd(n, 1) * w, rnd(n, 2) * h * 0.5, 2, 2);
      }
      ctx.save();
      ctx.translate(w * 0.5, h * 0.56 + Math.sin(t * 0.8) * m * 0.006);
      ctx.rotate(-0.04 + Math.sin(bar * Math.PI * 0.25) * 0.015);
      ctx.fillStyle = '#f4ecdc';
      ctx.fillRect(-m * 0.36, -m * 0.26, m * 0.72, m * 0.52);
      ctx.beginPath();
      ctx.rect(-m * 0.32, -m * 0.22, m * 0.64, m * 0.36);
      ctx.save();
      ctx.clip();
      ctx.fillStyle = SKY;
      ctx.fillRect(-m * 0.32, -m * 0.22, m * 0.64, m * 0.36);
      for (let n = 0; n < 5; n++) stroke(-m * 0.34, -m * 0.02 + n * m * 0.035, m * 0.34, -m * 0.01 + n * m * 0.035 + Math.sin(n) * m * 0.01, m * 0.02, n % 2 ? '#fff0c8' : SKY, 3300 + n, 0.9);
      ctx.restore();
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#5a4436';
        ctx.beginPath();
        ctx.ellipse(d * m * 0.36, m * 0.18, m * 0.06, m * 0.08, d * 0.3, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();

    // editing: on each cut a broad pastel swipe crosses the frame; a new chapter gets a soft warm wash
    if (since < 0.6 && bar > 1) {
      const q = since / 0.6, x = lerp(-w * 0.6, w * 1.3, q);
      for (let j = 0; j < 4; j++) stroke(x - j * m * 0.12, -h * 0.1, x - j * m * 0.12 + w * 0.2, h * 1.1, m * 0.16, j % 2 ? sky1 : sky0, 4000 + j, 0.9);
    }
    const wash = (ch > 0 && sinceCh >= 0 && sinceCh < 1 ? 0.35 * (1 - sinceCh) : 0) + (ch === 8 && shot !== 'finder' ? 0.15 * down : 0);
    if (wash > 0.01) {
      ctx.fillStyle = `rgb(255 236 205 / ${Math.min(0.45, wash)})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
