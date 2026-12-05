// La Mar (The Ocean) — easy, sun-warmed devotion to the sea; letting the water set the pace.
// STYLE: a two-colour linocut. Ocean-blue ink on cream, with carved gouge marks, chunky rays
// and wobbling cut edges; re-printed on every beat so the ink shifts slightly. Cuts land as
// a fresh pull of the print: an inked roller wipes across, or the sun irises open.
// STORY (over the whole song): dawn by the SUV on the cliff, the coast road, down to the sand,
// the first cold step, a wave steals the straw hat, a chase along the shore, giving in and
// dancing with the water, the big swell under the full sun when the sea hands the hat back,
// a sunset camp, and the tide keeping time through the night.
import { rnd, walker, suv, dancer, TAU, smooth, lerp, clamp, cut, every } from '../kit.js';

const INK = '#1f3d78', PAPER = '#f4ecd8', GOLD = '#e2a43b';
//               0 title  1 dawn  2 road  3 down  4 wade  5 hat   6 chase 7 dance 8 swell 9 sunset 10 night
const MARKS = [0, 0.05, 0.13, 0.23, 0.33, 0.42, 0.51, 0.62, 0.72, 0.86, 0.95];
const TEXT = [
  'Wake up with the sea already talking.',
  'The road keeps the sea on your right the whole way.',
  'Park where the sand starts. Leave the shoes.',
  'Cold first. Then not cold at all.',
  'The sea wants something too. It takes the hat.',
  'Fine. Come and get it, then.',
  'Stop running. Let the water decide how your feet move.',
  'Nobody here to impress. Just the sun and the swell.',
  'It gives the hat back. Call it even.',
  'Sleep where you can hear it.',
];
// how many beats each framing holds, per chapter: spacious at the start, quick at the swell
const CAD = [8, 8, 8, 8, 8, 8, 4, 8, 4, 8, 8];

export default {
  kind: '2d',
  look: { fg: '#fbf4e4', accent: GOLD, scrim: '#132650' },
  style: { fps: 12, overlay: 'paper', type: 'serif', kick: 0.6 },
  acts: TEXT.map((text, n) => ({ at: MARKS[n + 1] + 0.004, until: (MARKS[n + 2] ?? 1) - 0.008, text })),
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), energy = f.energy ?? 0.6, len = f.len ?? 238, bpm = f.bpm ?? 92.5;
    const { i: ch, u } = cut(p, MARKS);
    // musical intensity: quiet open, building middle, the swell at 0.72-0.86, a calm coda
    const inten = p < 0.72 ? lerp(0.3, 0.85, p / 0.72) : p < 0.86 ? 1 : lerp(0.65, 0.3, (p - 0.86) / 0.14);
    const punch = inten * (0.55 + 0.6 * energy);
    const cad = CAD[ch], E = every(f, cad), k0 = Math.floor((MARKS[ch] * len * bpm) / 60 / cad);
    const fr = Math.max(0, E.i - k0), fu = E.u; // framing number inside this chapter, and progress through it
    const pk = Math.floor(bar * 2); // the print is re-pulled twice a beat
    const j = (n, a = 1) => (rnd(n, pk) - 0.5) * m * 0.004 * a; // the cut edge, never quite still

    // ---------- the carved pieces ----------
    const gouge = (x0, y0, x1, y1, count, seed, len = 0.03) => {
      ctx.strokeStyle = PAPER;
      ctx.lineCap = 'round';
      for (let n = 0; n < count; n++) {
        const x = lerp(x0, x1, rnd(n, seed)), y = lerp(y0, y1, rnd(n, seed + 1)), l = m * len * (0.4 + rnd(n, seed + 2));
        ctx.lineWidth = m * (0.002 + rnd(n, seed + 3) * 0.003);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + l * 0.5, y - l * 0.15, x + l, y + j(n));
        ctx.stroke();
      }
    };
    // a band of curling waves; each row lurches forward on the beat
    const waves = (y, amp, rows, drift, seed, lurch = 1) => {
      ctx.fillStyle = INK;
      ctx.fillRect(-w, y, w * 3, h * 2);
      for (let r = 0; r < rows; r++) {
        const yy = y + r * amp * 1.4, step = m * (0.09 + r * 0.03);
        const travel = t * drift * (1 + r * 0.3) + (Math.floor(bar) + smooth(0, 0.4, bar % 1)) * step * 0.18 * lurch;
        const off = ((travel % step) + step) % step;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = m * (0.004 + r * 0.0015);
        for (let x = -step * 2 + off; x < w + step * 2; x += step) {
          ctx.beginPath();
          ctx.arc(x + j(x + r), yy + Math.sin(x * 0.01 + t + r) * amp * 0.3 - beat * amp * 0.25 * lurch, step * 0.45, Math.PI * 1.05, Math.PI * 1.95);
          ctx.stroke();
        }
      }
      gouge(0, y + amp, w, h, 40, seed);
    };
    const sunRays = (cx, cy, r, n, spin = 0.05) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * spin + down * 0.04 * punch);
      for (let a = 0; a < n; a++) {
        ctx.fillStyle = a % 2 ? INK : GOLD;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.max(w, h) * 1.6, (a / n) * TAU, ((a + 1) / n) * TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(cx + j(1), cy + j(2), r * 1.12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(cx + j(3), cy + j(4), r * (1 + 0.06 * beat * punch), 0, TAU);
      ctx.fill();
    };
    const plainSky = () => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.003;
      for (let n = 0; n < 7; n++) { // carved cloud lines, drifting
        const y = h * (0.08 + rnd(n, 7) * 0.3), x = ((rnd(n, 8) * w * 1.5 + t * m * 0.01) % (w * 1.5)) - w * 0.25;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + m * (0.08 + rnd(n, 9) * 0.12), y + j(n));
        ctx.stroke();
      }
    };
    // gulls: wings beat down on the beat
    const birds = (n, seed, scale = 1) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.004 * scale;
      for (let b = 0; b < n; b++) {
        const x = ((rnd(b, seed) * w * 1.4 + t * m * 0.05 * (0.5 + rnd(b, seed + 1))) % (w * 1.4)) - w * 0.2, y = h * (0.1 + rnd(b, seed + 2) * 0.3) + Math.sin(t + b) * m * 0.01;
        const s = m * 0.018 * scale * (0.6 + rnd(b, seed + 3)), flap = Math.cos((bar + rnd(b, seed + 4) * 0.3) * Math.PI) * 0.6;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s * flap);
        ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.6, x, y);
        ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.6, x + s, y - s * flap);
        ctx.stroke();
      }
    };
    // the straw hat on its own, as a carved cone
    const hat = (x, y, s, rot = 0, col = GOLD) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-s * 1.05, s * 0.05);
      ctx.lineTo(0, -s * 0.72);
      ctx.lineTo(s * 1.05, s * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-s * 0.85, -s * 0.02);
      ctx.lineTo(0, -s * 0.6);
      ctx.lineTo(s * 0.85, -s * 0.02);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = s * 0.06;
      for (let n = -2; n <= 2; n++) {
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.55);
        ctx.lineTo(n * s * 0.32, -s * 0.05);
        ctx.stroke();
      }
      ctx.restore();
    };
    // the ronin, with or without the hat, stepping on the beat when walking
    const ronin = (x, y, s, { hat: on = true, step = 0, col = INK } = {}) => {
      const lift = step ? Math.abs(Math.sin(bar * Math.PI)) * s * 0.18 * step : 0;
      ctx.save();
      if (!on) {
        ctx.beginPath();
        ctx.rect(x - s * 3, y - s * 2.62 - lift, s * 6, s * 4);
        ctx.clip();
      }
      const o = Math.max(1.5, s * 0.12);
      for (const [ox, oy] of [[o, 0], [-o, 0], [0, o], [0, -o]]) walker(ctx, x + ox, y - lift + oy, s, PAPER);
      walker(ctx, x, y - lift, s, col);
      ctx.restore();
      if (!on) { // a head where the hat was
        ctx.fillStyle = col;
        ctx.strokeStyle = PAPER;
        ctx.lineWidth = Math.max(1.5, s * 0.12);
        ctx.beginPath();
        ctx.arc(x, y - lift - s * 2.85, s * 0.36, 0, TAU);
        ctx.stroke();
        ctx.fill();
      }
    };
    // dancing, with or without the hat (the sea has it from chapter 5 until the swell returns it)
    const hatOn = ch < 5 || ch > 8 || (ch === 8 && u > 0.55);
    const dance = (x, y, s) => {
      const o = Math.max(1.5, s * 0.12);
      for (const [ox, oy] of [[o, 0], [-o, 0], [0, o], [0, -o]]) dancer(ctx, x + ox, y + oy, s, PAPER, bar);
      if (hatOn) return dancer(ctx, x, y, s, INK, bar);
      const hop = Math.abs(Math.sin(bar * Math.PI)) * s * 0.35, a = Math.sin(bar * Math.PI) * 0.16;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - s * 4, y - hop - s * 2.55, s * 8, s * 5);
      ctx.clip();
      dancer(ctx, x, y, s, INK, bar);
      ctx.restore();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(x + Math.sin(a) * s * 2.85, y - hop - Math.cos(a) * s * 2.85, s * 0.36, 0, TAU);
      ctx.fill();
    };
    const sand = (y, seed, slope = 0) => {
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      for (let x = -w; x <= w * 2; x += w / 12) ctx.lineTo(x, y + slope * (x / w) * h + Math.sin(x * 0.015 + seed) * m * 0.01);
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(-w, h * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.003;
      for (let n = 0; n < 16; n++) {
        ctx.beginPath();
        ctx.arc(rnd(n, seed) * w, y + m * 0.03 + rnd(n, seed + 1) * (h - y), m * 0.018, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    };
    // foam sliding up the sand and back, once every two beats
    const foam = (y, reach, seed) => {
      const swash = Math.sin(((bar % 2) / 2) * Math.PI);
      const yy = y + reach * swash;
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-w, y - m * 0.02);
      for (let x = -w; x <= w * 2; x += w / 20) ctx.lineTo(x, yy + Math.sin(x * 0.03 + seed + t) * m * 0.012 + j(x, 2));
      ctx.lineTo(w * 2, y - m * 0.02);
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = m * 0.004;
      for (let n = 0; n < 12; n++) {
        const x = rnd(n, seed) * w;
        ctx.beginPath();
        ctx.arc(x, yy - m * 0.012, m * 0.01, 0, TAU);
        ctx.stroke();
      }
    };
    // first person: two bare feet from above, stepping on the beat
    const feet = (cx, cy, s, twist = 0) => {
      for (const side of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (side > 0 ? 0 : Math.PI)));
        const x = cx + side * s * 1.1 + Math.sin(bar * Math.PI * 0.5) * s * 0.5 * twist, y = cy - lift * s * 0.45;
        ctx.save();
        ctx.translate(x + j(side), y);
        ctx.rotate(side * 0.15 + Math.sin(bar * Math.PI) * 0.25 * twist);
        ctx.scale(1 + lift * 0.12, 1 + lift * 0.12);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.5, s, 0, 0, TAU);
        ctx.fill();
        for (let toe = 0; toe < 5; toe++) {
          ctx.beginPath();
          ctx.arc((toe - 2) * s * 0.22, -s * 1.18 + Math.abs(toe - 2) * s * 0.11, s * (0.18 - Math.abs(toe - 2) * 0.027), 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.fillStyle = INK; // the cloak's hem at the bottom edge of what you can see
      ctx.beginPath();
      ctx.moveTo(-w, h * 1.2);
      ctx.lineTo(-w, h);
      ctx.quadraticCurveTo(w * 0.5, h * 0.92 + Math.sin(bar * Math.PI) * m * 0.015, w * 2, h);
      ctx.lineTo(w * 2, h * 1.2);
      ctx.fill();
    };
    // first person behind the wheel: dash, two hands, the sea out of the right window
    const driverPOV = (roll) => {
      plainSky();
      birds(4, 21, 1.2);
      waves(h * 0.45, m * 0.025, 5, -m * 0.25, 22, 0.4);
      ctx.fillStyle = PAPER; // the cliff top the road runs along
      ctx.beginPath();
      ctx.moveTo(-w, h * 0.45);
      ctx.lineTo(w * 0.56, h * 0.45);
      ctx.lineTo(w * 1.3, h);
      ctx.lineTo(-w, h);
      ctx.fill();
      ctx.fillStyle = INK; // the road running at you
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 0.45);
      ctx.lineTo(w * 0.53, h * 0.45);
      ctx.lineTo(w * 1.0, h);
      ctx.lineTo(-w * 0.1, h);
      ctx.fill();
      for (let n = 0; n < 5; n++) { // the centre line, a dash per beat
        const z = ((n + bar) / 5) % 1, z2 = z * z;
        ctx.fillStyle = GOLD;
        ctx.fillRect(lerp(w * 0.49, w * 0.45, z2) - m * 0.004 * (1 + z * 4), lerp(h * 0.45, h, z2), m * 0.008 * (1 + z * 4), m * 0.03 * z2 + 1);
      }
      for (let n = 0; n < 6; n++) { // posts flicking past on the beat
        const z = ((n + bar * 0.5) / 6) % 1, x = lerp(w * 0.44, -w * 0.3, z * z), y = lerp(h * 0.45, h, z * z);
        ctx.fillStyle = PAPER;
        ctx.fillRect(x, y - m * 0.12 * z * z - m * 0.01, m * 0.012 * (1 + z * 5), m * 0.12 * z * z + m * 0.01);
      }
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 1.08); // roof
      ctx.fillStyle = PAPER;
      ctx.fillRect(w * 0.06, h * 0.08 - h, w * 0.88, h);
      ctx.fillStyle = INK;
      ctx.fillRect(-w, h * 0.78, w * 3, h); // dash
      ctx.fillRect(-w, -h, w * 1.06, h * 3); // pillars
      ctx.fillRect(w * 0.94, -h, w, h * 3);
      gouge(0, h * 0.82, w, h, 20, 23, 0.04);
      const wx = w * 0.38, wy = h * 1.0, r = m * 0.3;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(roll);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.05;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, TAU);
      ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = m * 0.012;
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI + 0.3, TAU - 0.3);
      ctx.stroke();
      for (const s of [-1, 1]) { // hands, a finger tapping on the beat
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.ellipse(s * r * 0.75, -r * 0.68 - (s > 0 ? beat * m * 0.012 : 0), m * 0.045, m * 0.035, s * 0.6, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.004;
        ctx.stroke();
      }
      ctx.restore();
    };
    const cliffRoad = (x, scale, yRoad = 0.64) => {
      plainSky();
      birds(5, 20);
      waves(h * (yRoad - 0.09), m * 0.03, 6, m * 0.05, 30);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-w, h * (yRoad - 0.02));
      for (let xx = -w; xx <= w * 2; xx += w / 24) ctx.lineTo(xx, h * (yRoad - 0.02 + 0.03 * Math.sin(xx * 0.02)) + j(xx));
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(-w, h * 2);
      ctx.fill();
      gouge(0, h * (yRoad + 0.06), w, h, 60, 40, 0.05);
      ctx.fillStyle = PAPER;
      ctx.fillRect(-w, h * yRoad, w * 3, m * 0.008);
      const bob = Math.abs(Math.sin(bar * Math.PI)) * m * 0.004;
      suv(ctx, x, h * yRoad - bob, m * scale, INK, { glass: PAPER, spin: bar * 2.5 });
    };

    // ---------- the camera: drift between beats, a bob on each beat, a push on each bar ----------
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const zoom = 1.04 + 0.05 * fu + 0.015 * down * punch;
    const dx = Math.sin(t * 0.3 + fr) * w * 0.015, dy = Math.sin(t * 0.23) * h * 0.012 + beat * m * 0.006 * punch;
    ctx.translate(w / 2 + dx, h / 2 + dy);
    ctx.scale(zoom, zoom);
    ctx.rotate(Math.sin(t * 0.2 + fr) * 0.008);
    ctx.translate(-w / 2, -h / 2);

    const pick = (list) => list[fr % list.length];
    const shots = {
      0: [() => { sunRays(w * 0.5, h * lerp(0.7, 0.58, u), m * 0.16, 28); waves(h * 0.6, m * 0.04, 6, m * 0.04, 10); }],
      1: [ // dawn on the cliff: the SUV with the gate up, the ronin waking in the back
        () => { sunRays(w * 0.72, h * lerp(0.66, 0.56, u), m * 0.08, 22, 0.03); waves(h * 0.62, m * 0.03, 5, m * 0.02, 51, 0.4); sand(h * 0.7, 52, -0.03); suv(ctx, w * 0.42, h * 0.72, m * 0.045, INK, { glass: PAPER, dir: -1, open: smooth(0, 0.6, fu) }); ronin(w * 0.42 + m * 0.22, h * 0.705, m * 0.03, { hat: false }); birds(3, 53); },
        () => { // inside: the open gate framing the sea, a foot poking out of the bedroll
          plainSky(); sunRays(w * 0.5, h * 0.62, m * 0.07, 18, 0.03); waves(h * 0.6, m * 0.03, 5, m * 0.03, 54, 0.4);
          ctx.fillStyle = INK; ctx.fillRect(-w, -h, w * 3, h * 1.15); ctx.fillRect(-w, h * 0.82, w * 3, h); ctx.fillRect(-w, -h, w * 1.08, h * 3); ctx.fillRect(w * 0.92, -h, w, h * 3);
          gouge(0, h * 0.85, w, h, 30, 55, 0.05);
          ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(w * 0.3 + Math.sin(bar * Math.PI) * m * 0.01, h * 0.86, m * 0.05, m * 0.03, 0.3, 0, TAU); ctx.fill();
        },
        () => { plainSky(); hat(w * 0.5, h * 0.56 + Math.sin(t) * m * 0.01, m * 0.2, Math.sin(bar * Math.PI) * 0.03); ctx.fillStyle = INK; ctx.fillRect(-w, h * 0.62, w * 3, h); gouge(0, h * 0.66, w, h, 40, 56, 0.05); birds(2, 57, 1.5); },
      ],
      2: [ // the coast road
        () => cliffRoad(lerp(-w * 0.1, w * 1.1, fu), 0.03),
        () => driverPOV(Math.sin(t * 0.7) * 0.12 + Math.sin(bar * Math.PI) * 0.02),
        () => cliffRoad(w * 0.5 + Math.sin(t * 0.5) * w * 0.04, 0.07, 0.72),
        () => { // reverse: the sea out of the window, gulls keeping pace
          plainSky(); sunRays(w * 0.3, h * 0.5, m * 0.07, 20); waves(h * 0.55, m * 0.03, 6, -m * 0.3, 58, 0.6); birds(5, 59, 1.6);
          ctx.fillStyle = INK; ctx.fillRect(-w, -h, w * 3, h * 1.12); ctx.fillRect(-w, h * 0.82, w * 3, h); ctx.fillRect(-w, -h, w * 1.05, h * 3); ctx.fillRect(w * 0.95, -h, w, h * 3);
        },
      ],
      3: [ // parked; down the dune barefoot
        () => { sunRays(w * 0.78, h * 0.42, m * 0.08, 20); waves(h * 0.52, m * 0.03, 5, m * 0.03, 50); sand(h * 0.56, 60, 0.3); suv(ctx, w * 0.1, h * 0.57, m * 0.022, INK, { glass: PAPER }); ronin(lerp(w * 0.18, w * 0.6, fu), lerp(h * 0.64, h * 0.82, fu), m * 0.03, { step: 1 }); birds(4, 70); },
        () => { // the shoes left on the sand
          plainSky(); waves(h * 0.4, m * 0.03, 4, m * 0.03, 61); sand(h * 0.48, 62);
          for (const s of [-1, 1]) { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(w * 0.5 + s * m * 0.09, h * 0.75, m * 0.06, m * 0.13, s * 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(w * 0.5 + s * m * 0.09, h * 0.72, m * 0.035, m * 0.07, s * 0.2, 0, TAU); ctx.fill(); }
          ronin(lerp(w * 0.6, w * 0.9, fu), h * 0.6, m * 0.025, { step: 1 });
        },
        () => { plainSky(); waves(h * 0.38, m * 0.03, 5, m * 0.03, 63); sand(h * 0.45, 64); feet(w * 0.5, h * 0.68 + Math.sin(bar * Math.PI) * m * 0.02, m * 0.06); },
        () => { sunRays(w * 0.5, h * 0.45, m * 0.1, 24); waves(h * 0.55, m * 0.035, 5, m * 0.03, 65); sand(h * 0.7, 66); ronin(w * 0.5, h * 0.9, m * 0.11, { step: 1 }); },
      ],
      4: [ // the first cold step
        () => { plainSky(); sand(-h * 0.2, 80); foam(h * 0.12, h * 0.38, 81); feet(w * 0.5, h * 0.78, m * 0.06); },
        () => { sunRays(w * 0.3, h * 0.45, m * 0.07, 20); waves(h * 0.5, m * 0.03, 4, m * 0.03, 82); sand(h * 0.62, 83); foam(h * 0.62, h * 0.06, 84); ronin(w * 0.55, h * 0.72, m * 0.05, { step: 0.5 }); },
        () => { // close: the ronin's shoulders, a shiver on each beat
          sunRays(w * 0.7, h * 0.4, m * 0.1, 24); waves(h * 0.66, m * 0.04, 4, m * 0.03, 85);
          ronin(w * 0.38 + Math.sin(bar * Math.PI * 2) * m * 0.004 * punch, h * 1.25, m * 0.2);
        },
      ],
      5: [ // a wave lifts the hat off and carries it out
        () => { plainSky(); birds(3, 90); waves(h * 0.5, m * 0.035, 5, m * 0.05, 91); sand(h * 0.7, 92); foam(h * 0.7, h * 0.08, 93);
          const off = smooth(0.25, 0.55, fu);
          ronin(w * 0.45, h * 0.8, m * 0.05, { hat: off < 0.5 });
          hat(lerp(w * 0.45, w * 0.78, off), lerp(h * 0.8 - m * 0.17, h * 0.5, off) - Math.sin(off * Math.PI) * h * 0.15, m * 0.05, off * 4);
        },
        () => { // the hat riding the crest
          plainSky(); sunRays(w * 0.8, h * 0.3, m * 0.06, 18); waves(h * 0.55, m * 0.05, 6, m * 0.08, 94, 1.4);
          hat(w * 0.5 + Math.sin(t * 0.6) * w * 0.1, h * 0.53 - beat * m * 0.03, m * 0.08, Math.sin(bar * Math.PI) * 0.4);
        },
        () => { sunRays(w * 0.5, h * 0.35, m * 0.08, 20); waves(h * 0.5, m * 0.04, 5, m * 0.05, 95); ronin(w * 0.5, h * 1.25, m * 0.2, { hat: false }); }, // close: bare-headed, stunned
      ],
      6: [ // the chase along the shore, cut every four beats
        () => { plainSky(); waves(h * 0.45, m * 0.035, 5, m * 0.06, 100); sand(h * 0.66, 101); foam(h * 0.66, h * 0.05, 102);
          hat(lerp(w * 0.2, w * 0.95, fu), h * 0.47 - beat * m * 0.02, m * 0.035, bar);
          ronin(lerp(w * 0.05, w * 0.7, fu), h * 0.8, m * 0.04, { hat: false, step: 1.6 });
        },
        () => { plainSky(); sand(-h * 0.1, 103); foam(h * 0.2, h * 0.25, 104); feet(w * 0.5 + Math.sin(bar * Math.PI) * w * 0.05, h * 0.75, m * 0.065, 1.4); },
        () => { plainSky(); waves(h * 0.3, m * 0.04, 6, m * 0.12, 105, 1.4); hat(w * 0.5, h * 0.28 - beat * m * 0.04, m * 0.12, Math.sin(bar * Math.PI) * 0.5); },
        () => { sunRays(w * 0.5, h * 0.4, m * 0.08, 26, 0.15); waves(h * 0.6, m * 0.035, 4, m * 0.06, 106); ronin(w * 0.5, h * 1.0, m * 0.12, { hat: false, step: 2 }); birds(6, 107, 1.3); },
      ],
      7: [ // giving in: dancing with the water
        () => { sunRays(w * 0.5, h * 0.55, m * 0.18, 30); waves(h * 0.62, m * 0.035, 3, m * 0.05, 110); sand(h * 0.76, 111); foam(h * 0.76, h * 0.04, 112); dance(w * 0.5, h * 0.8, m * 0.06); birds(5, 113, 1.2); },
        () => { plainSky(); sand(-h * 0.2, 114); foam(h * 0.1, h * 0.35, 115); feet(w * 0.5, h * 0.78, m * 0.06, 1); },
        () => { sunRays(w * 0.3, h * 0.35, m * 0.1, 24); waves(h * 0.4, m * 0.06, 6, m * 0.08, 116, 1.5); hat(w * 0.7, h * 0.38 - beat * m * 0.04, m * 0.05, Math.sin(bar * Math.PI) * 0.3); },
        () => { sunRays(w * 0.5, h * 0.3, m * 0.12, 28); waves(h * 0.7, m * 0.04, 3, m * 0.05, 117); dance(w * 0.5, h * 1.2, m * 0.16); },
      ],
      8: [ // the swell: everything at full, the hat comes back on the biggest wave
        () => { sunRays(w * 0.5, h * 0.5, m * 0.22, 36, 0.12); waves(h * 0.6, m * 0.045, 4, m * 0.08, 120, 1.6); sand(h * 0.8, 121); foam(h * 0.8, h * 0.05, 122); dance(w * 0.5, h * 0.86, m * 0.07); birds(8, 123, 1.4); },
        () => { plainSky(); sunRays(w * 0.5, -h * 0.1, m * 0.1, 30, 0.2); const crest = h * (0.75 - 0.35 * smooth(0, 1, fu)); waves(crest, m * 0.07, 7, m * 0.15, 124, 2); hat(w * 0.5, crest - m * 0.04 - beat * m * 0.04, m * 0.1, Math.sin(bar * Math.PI) * 0.6); },
        () => { plainSky(); sand(-h * 0.2, 125); foam(h * 0.2, h * 0.3, 126); feet(w * 0.5, h * 0.76, m * 0.065, 1.6); },
        () => { // the catch: hands up, the hat drops into them, back on the head
          sunRays(w * 0.5, h * 0.4, m * 0.14, 32, 0.15); waves(h * 0.72, m * 0.04, 3, m * 0.06, 127);
          const back = u > 0.55 ? 1 : smooth(0, 1, fu);
          ronin(w * 0.5, h * 1.15, m * 0.16, { hat: back >= 1 });
          if (back < 1) hat(w * 0.5, lerp(-h * 0.1, h * 1.15 - m * 0.48, back), m * 0.16, (1 - back) * 3);
        },
      ],
      9: [ // sunset camp: tailgate up, sitting beside the SUV
        () => { sunRays(w * 0.62, h * lerp(0.55, 0.66, u), m * 0.14, 24, 0.02); waves(h * 0.56, m * 0.03, 4, m * 0.02, 130, 0.5); sand(h * 0.7, 131);
          suv(ctx, w * 0.3, h * 0.7, m * 0.04, INK, { glass: GOLD, dir: -1, open: 1 });
          ctx.save(); ctx.translate(w * 0.45, h * 0.695); ctx.scale(1, 0.75); walker(ctx, 0, 0, m * 0.035, INK); ctx.restore(); birds(3, 132);
        },
        () => { // looking out of the open tailgate at the sun going down
          sunRays(w * 0.5, h * lerp(0.58, 0.68, u), m * 0.1, 22, 0.02); waves(h * 0.6, m * 0.03, 5, m * 0.02, 133, 0.5);
          ctx.fillStyle = INK; ctx.fillRect(-w, -h, w * 3, h * 1.12); ctx.fillRect(-w, h * 0.84, w * 3, h); ctx.fillRect(-w, -h, w * 1.1, h * 3); ctx.fillRect(w * 0.9, -h, w, h * 3);
          hat(w * 0.25, h * 0.86, m * 0.07, -0.1);
        },
        () => { sunRays(w * 0.5, h * 0.75, m * 0.2, 24, 0.02); waves(h * 0.72, m * 0.03, 3, m * 0.02, 134, 0.5); ronin(w * 0.72, h * 1.2, m * 0.15); },
      ],
      10: [ // night: moon over the water, the tide keeping time, a lamp in the tailgate
        () => {
          ctx.fillStyle = INK; ctx.fillRect(-w, -h, w * 3, h * 3);
          for (let n = 0; n < 40; n++) { ctx.fillStyle = PAPER; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(bar * 0.5 + n)); ctx.fillRect(rnd(n, 140) * w, rnd(n, 141) * h * 0.5, m * 0.004, m * 0.004); }
          ctx.globalAlpha = 1;
          ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(w * 0.75, h * 0.22, m * 0.06, 0, TAU); ctx.fill();
          ctx.strokeStyle = PAPER; ctx.lineWidth = m * 0.004;
          for (let r = 0; r < 5; r++) { const yy = h * (0.55 + r * 0.06), sw = ((bar * 0.25 + r * 0.3) % 1) * w * 0.1; ctx.beginPath(); ctx.moveTo(w * 0.62 - sw, yy); ctx.lineTo(w * 0.88 + sw, yy); ctx.stroke(); }
          ctx.fillStyle = '#132650'; ctx.fillRect(-w, h * 0.78, w * 3, h);
          suv(ctx, w * 0.3, h * 0.8, m * 0.035, '#0c1a38', { glass: GOLD, dir: -1, open: 1 });
          const g = ctx.createRadialGradient(w * 0.3 + m * 0.16, h * 0.72, 0, w * 0.3 + m * 0.16, h * 0.72, m * (0.1 + 0.02 * beat));
          g.addColorStop(0, 'rgba(226,164,59,0.6)'); g.addColorStop(1, 'rgba(226,164,59,0)'); ctx.fillStyle = g; ctx.fillRect(0, h * 0.5, w, h * 0.5);
        },
      ],
    };
    const list = shots[ch];
    pick(list)();
    ctx.restore();

    // ---------- the edit: each new framing is a fresh pull of the print ----------
    const hit = fr > 0 || ch === 0 ? E.hit : 0;
    if (hit > 0.02) {
      const kind = (E.i + ch) % 3;
      if (kind === 0) { // an inked roller wiping off to the right
        const x = w * (1 - hit) * 1.1;
        ctx.fillStyle = INK;
        ctx.fillRect(x, 0, w, h);
        ctx.fillStyle = GOLD;
        ctx.fillRect(x - m * 0.015, 0, m * 0.015, h);
      } else if (kind === 1) { // the sun irises the new frame open
        ctx.save();
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.55 * (1 - hit), 0, TAU, true);
        ctx.fill('evenodd');
        ctx.restore();
      } else { // paper lifting off the block: a cream band sliding up
        ctx.fillStyle = PAPER;
        ctx.fillRect(0, h * (1 - hit) * 1.05, w, h);
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * (1 - hit) * 1.05, w, m * 0.01);
      }
    }
    // the swell's downbeats: a soft gold wash, never a white strobe
    if (ch === 8 || ch === 7) {
      ctx.fillStyle = `rgba(226,164,59,${0.22 * down * punch})`;
      ctx.fillRect(0, 0, w, h);
    }
    // the chapter change itself: a short ink frame like the edge of the block
    if (u < 0.01 && ch > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.05 * (1 - u / 0.01);
      ctx.strokeRect(0, 0, w, h);
    }
  },
};
