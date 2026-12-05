// Skyscrapers — OK Go. Something built high between two people starts to
// come down, and it is sad and grand at the same time.
// STYLE: isometric pixel art, chunky pixels, a prism in a grey sky. The city keeps time:
// floors go up one per beat, windows blink on the beat, the tops fall on the beat. Cuts are
// a pixel dissolve (big squares flipping to the next frame) or a hard handheld-game wipe.
// STORY (over the whole song): driving into an empty lot, pacing it out and staking plots,
// the towers rising floor by floor, dancing on the finished roof, the tops starting to lean,
// the top floors giving way, climbing what is left with the camera, the dusk shot from the
// roof with the prism throwing every colour, then starting again small and driving off.
import { rnd, mix, walker, dancer, TAU, smooth, lerp, clamp, cut, every } from '../kit.js';

//              0 title 1 drive 2 stake 3 rise 4 roof 5 lean 6 fall 7 climb 8 photo 9 again 10 road
const MARKS = [0, 0.05, 0.13, 0.22, 0.33, 0.43, 0.52, 0.62, 0.72, 0.86, 0.94];
const TEXT = [
  'We came in with nothing but the plan.',
  'Pace it out. Stake a corner. Say: here.',
  'Floor by floor, it got taller than us.',
  'Up top, you could see everything we meant.',
  'Then something up there started to lean.',
  'The top gave way, the way tall things do.',
  'Climb what is left. Bring the camera.',
  'Still. Look how high it went.',
  'Keep the picture. Start again, smaller.',
  'Build somewhere else. Leave the light on.',
];
const CAD = [8, 8, 8, 8, 8, 8, 4, 8, 4, 8, 8];
const SKY = '#848874', SKY2 = '#d4d9bf', INK = '#2a2b24';
const LOTS = [];
for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 6; gy++) {
  if (gy === 3) continue; // the road runs through here
  const i = gx * 6 + gy;
  LOTS.push({ gx, gy, h: 3 + Math.floor(rnd(i, 1) * 7), hue: Math.floor(rnd(i, 2) * 6), delay: rnd(i, 3) });
}
LOTS.sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
const HUES = ['#e8504a', '#f0a03a', '#f2d24a', '#5fbf6a', '#4a8fd8', '#9a6ad0'];

export default {
  kind: '2d',
  look: { fg: '#f4f6ea', accent: '#f2d24a', scrim: '#2a2b24' },
  style: { pixel: 3, fps: 12, overlay: '', type: 'mono', kick: 0.5 },
  acts: TEXT.map((text, n) => ({ at: MARKS[n + 1] + 0.004, until: (MARKS[n + 2] ?? 1) - 0.008, text })),
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), energy = f.energy ?? 0.7, len = f.len ?? 278, bpm = f.bpm ?? 97.5;
    const { i: ch } = cut(p, MARKS);
    const u = cut(p, MARKS).u;
    const inten = p < 0.72 ? lerp(0.35, 0.85, p / 0.72) : p < 0.86 ? 1 : lerp(0.6, 0.3, (p - 0.86) / 0.14);
    const punch = inten * (0.55 + 0.6 * energy);
    const cad = CAD[ch], E = every(f, cad), k0 = Math.floor((MARKS[ch] * len * bpm) / 60 / cad);
    const fr = Math.max(0, E.i - k0), fu = E.u;
    const inBeats = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60); // beats since this chapter began

    // ---------- how tall each tower is, chapter by chapter, counted in beats ----------
    const lost = (L) => Math.floor(L.h * 0.65);
    const floorsOf = (L) => {
      if (ch <= 2) return 0;
      if (ch === 3) return clamp(Math.floor((inBeats - L.delay * 22) / 2), 0, L.h);
      if (ch === 4 || ch === 5) return L.h;
      if (ch === 6) return L.h - clamp(Math.floor((inBeats - L.delay * 24) / 2), 0, lost(L));
      if (ch <= 8) return L.h - lost(L);
      const back = ch === 9 ? clamp(Math.floor(inBeats / 6 - L.delay * 3), 0, Math.ceil(lost(L) / 2)) : Math.ceil(lost(L) / 2);
      return L.h - lost(L) + back;
    };
    const sway = ch === 5 ? 0.02 + 0.08 * u : 0;

    const sky = (dusk = 0) => {
      const g = ctx.createLinearGradient(0, -h * 0.2, 0, h * 1.2);
      g.addColorStop(0, mix(SKY, '#3a2f45', dusk));
      g.addColorStop(1, mix(SKY2, '#e8a070', dusk));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    // the prism, throwing the spectrum; the rays jump forward on every beat
    const prism = (px, py, len, alpha = 0.5) => {
      for (let q = 0; q < 18; q++) {
        const a = t * 0.15 + Math.floor(bar) * 0.06 + (q / 18) * TAU;
        ctx.strokeStyle = mix(HUES[q % 6], HUES[q % 6], 0, alpha * (0.6 + 0.4 * beat));
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(a) * len * (1 + 0.1 * beat * punch), py + Math.sin(a) * len * (1 + 0.1 * beat * punch));
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(px, py - m * 0.025);
      ctx.lineTo(px + m * 0.02, py + m * 0.015);
      ctx.lineTo(px - m * 0.02, py + m * 0.015);
      ctx.fill();
    };

    // isometric projection around (ox, oy) with tile size T
    let ox = w * 0.5, oy = h * 0.42, T = m * 0.07;
    const P = (x, y, z) => [ox + (x - y) * T, oy + (x + y) * T * 0.5 - z * T];
    const face = (pts, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y, z], n) => { const [sx, sy] = P(x, y, z); ctx[n ? 'lineTo' : 'moveTo'](sx, sy); });
      ctx.closePath();
      ctx.fill();
    };
    const box = (x, y, z0, bw, bd, bh, base) => {
      const z1 = z0 + bh;
      face([[x, y + bd, z0], [x + bw, y + bd, z0], [x + bw, y + bd, z1], [x, y + bd, z1]], mix(base, '#000000', 0.35));
      face([[x + bw, y, z0], [x + bw, y + bd, z0], [x + bw, y + bd, z1], [x + bw, y, z1]], mix(base, '#000000', 0.15));
      face([[x, y, z1], [x + bw, y, z1], [x + bw, y + bd, z1], [x, y + bd, z1]], mix(base, '#ffffff', 0.25));
    };
    const ground = (dusk = 0) => {
      face([[-3, -3, 0], [9, -3, 0], [9, 9, 0], [-3, 9, 0]], mix('#5e695e', '#3a3442', dusk));
      face([[-3, 2.9, 0.01], [9, 2.9, 0.01], [9, 3.9, 0.01], [-3, 3.9, 0.01]], '#47463a');
      for (let x = -3; x < 9; x += 0.6) face([[x, 3.37, 0.02], [x + 0.3, 3.37, 0.02], [x + 0.3, 3.43, 0.02], [x, 3.43, 0.02]], '#d4d9bf');
    };
    // a tower floor by floor; sway bends the top, windows blink on the beat
    const tower = (L, floors) => {
      const base = mix('#a3a78d', HUES[L.hue], 0.18);
      for (let q = 0; q < floors; q++) {
        const dx = sway * Math.sin(bar * Math.PI * 0.5 + L.delay * 6) * q * q * 0.05;
        box(L.gx + 0.1 + dx, L.gy + 0.1, q, 0.8, 0.8, 1, base);
        const lit = rnd(L.gx * 31 + L.gy * 7 + q, Math.floor(bar)) < 0.6;
        const [sx, sy] = P(L.gx + 0.9 + dx, L.gy + 0.5, q + 0.5);
        ctx.fillStyle = lit ? '#f8e9a0' : '#3a3c34';
        ctx.fillRect(sx - T * 0.08, sy - T * 0.1, T * 0.16, T * 0.2);
        const [lx, ly] = P(L.gx + 0.5 + dx, L.gy + 0.9, q + 0.5);
        ctx.fillStyle = lit ? '#e0d090' : '#2e3029';
        ctx.fillRect(lx - T * 0.08, ly - T * 0.1, T * 0.16, T * 0.2);
      }
    };
    const city = () => {
      for (const L of LOTS) {
        const n = floorsOf(L);
        if (n > 0) tower(L, n);
        else if (ch === 2 && inBeats > L.delay * 40) { // a stake for every plot, one landing per beat
          box(L.gx + 0.45, L.gy + 0.45, 0, 0.1, 0.1, 0.4, HUES[L.hue]);
          box(L.gx + 0.15, L.gy + 0.15, 0, 0.7, 0.7, 0.03, '#767058');
        }
        if (ch === 6) { // the top floors tumbling, one block per two beats
          const k = (inBeats - L.delay * 24) / 2, kk = Math.floor(k);
          if (k > 0 && kk < lost(L)) {
            const fall = k - kk, z = (L.h - kk) * (1 - fall * fall);
            box(L.gx + 0.2 + rnd(kk, L.gx) * 0.3 + fall * 0.4, L.gy + 0.2, z, 0.5, 0.5, 0.5, '#a3a78d');
            if (fall > 0.8) for (let d = 0; d < 4; d++) box(L.gx + rnd(d, kk) * 1.2 - 0.1, L.gy + rnd(d, kk + 1), (fall - 0.8) * 3, 0.12, 0.12, 0.12, '#cfd2bd');
          }
        }
      }
    };
    const car = (x, lights = 1, bob = 0) => {
      const z = bob * Math.abs(Math.sin(bar * Math.PI)) * 0.04;
      box(x, 3.1, 0.15 + z, 1.0, 0.55, 0.35, '#2a2b24');
      box(x + 0.05, 3.15, 0.5 + z, 0.6, 0.45, 0.28, '#3e4a52');
      box(x + 0.1, 3.18, 0.78 + z, 0.45, 0.4, 0.06, '#2a2b24');
      for (const wx of [0.15, 0.75]) {
        const [sx, sy] = P(x + wx, 3.65, 0.12);
        ctx.fillStyle = '#111';
        ctx.fillRect(sx - T * 0.12, sy - T * 0.12, T * 0.24, T * 0.24);
      }
      if (lights) {
        const [hx, hy] = P(x + 1.0, 3.3, 0.35 + z);
        ctx.fillStyle = '#fff2b0';
        ctx.fillRect(hx - T * 0.06, hy - T * 0.06, T * 0.12, T * 0.12);
      }
    };
    // the ronin, standing on the iso grid at (x, y, z); a pale rim so it reads on any floor
    const figure = (x, y, z, s, { step = 0, dance = 0 } = {}) => {
      const [sx, sy0] = P(x, y, z);
      const sy = sy0 - (step ? Math.abs(Math.sin(bar * Math.PI)) * s * 0.2 : 0);
      if (dance) { dancer(ctx, sx + 1, sy, s, '#f4f6ea', bar); dancer(ctx, sx, sy, s, INK, bar); return; }
      walker(ctx, sx + 1, sy, s, '#f4f6ea');
      walker(ctx, sx, sy, s, INK);
    };
    const roof = (L) => [L.gx + 0.5, L.gy + 0.5, floorsOf(L)];
    const tallest = LOTS.reduce((a, b) => (b.h - lost(b) > a.h - lost(a) ? b : a));
    const focus = (L, size, z = floorsOf(L)) => { T = m * size; const [a, b] = [(L.gx + 0.5 - (L.gy + 0.5)) * T, (L.gx + L.gy + 1) * T * 0.5 - z * T]; ox = w * 0.5 - a; oy = h * 0.6 - b; };

    const windscreen = (speed = 0.6, grow = 0) => {
      sky();
      prism(w * 0.5, h * 0.18, m * 0.5, 0.35);
      const hz = h * 0.52;
      ctx.fillStyle = '#5e695e';
      ctx.fillRect(-w, hz, w * 3, h * 2);
      ctx.fillStyle = '#47463a';
      ctx.beginPath();
      ctx.moveTo(w * 0.47, hz);
      ctx.lineTo(w * 0.53, hz);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      for (let n = 0; n < 8; n++) { // the centre line, a dash on every beat
        const z = ((n + bar) / 8) % 1, y = hz + (h - hz) * z * z;
        ctx.fillStyle = '#d4d9bf';
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + z * 6), y, m * 0.008 * (1 + z * 6), m * 0.01 * (1 + z * 5));
      }
      for (let n = 0; n < 14; n++) { // towers on the horizon, getting bigger as we drive
        const side = n % 2 ? 1 : -1, d = (n / 14 + t * 0.06 * speed) % 1, s = (0.02 + d * d * 0.25) * m;
        const x = w * 0.5 + side * (m * 0.08 + d * d * w * 0.55), hh = s * (2 + rnd(n, 4) * 3) * grow;
        if (hh < 1) continue;
        ctx.fillStyle = mix('#a3a78d', HUES[n % 6], 0.15);
        ctx.fillRect(x - s / 2, hz - hh + d * d * h * 0.2, s, hh);
      }
      ctx.fillStyle = INK; // dash, pillars, mirror, wheel, hands
      ctx.fillRect(-w, h * 0.78, w * 3, h);
      ctx.fillRect(-w, -h, w * 3, h * 1.06);
      ctx.fillRect(-w, -h, w * 1.05, h * 3);
      ctx.fillRect(w * 0.95, -h, w, h * 3);
      ctx.fillStyle = '#7fd08a';
      ctx.fillRect(w * 0.66, h * 0.82, m * 0.012 * (1 + beat * 3), m * 0.012);
      ctx.fillStyle = '#1a1b16';
      ctx.fillRect(w * 0.44, h * 0.07, w * 0.12, h * 0.06);
      const wx = w * 0.4, wy = h * 0.95, wr = m * 0.22, turn = Math.sin(t * 0.7) * 0.15;
      ctx.strokeStyle = '#1a1b16';
      ctx.lineWidth = m * 0.035;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, Math.PI + 0.2 + turn, TAU - 0.2 + turn);
      ctx.stroke();
      for (const s of [-1, 1]) {
        const a = -Math.PI / 2 + s * 0.95 + turn;
        ctx.fillStyle = '#c99a72';
        ctx.fillRect(wx + Math.cos(a) * wr - m * 0.03, wy + Math.sin(a) * wr - m * 0.025 - (s > 0 ? beat * m * 0.01 : 0), m * 0.06, m * 0.05);
      }
    };
    const viewfinder = (flash, count) => {
      ctx.fillStyle = INK;
      ctx.fillRect(-w, -h, w * 3, h * 1.08);
      ctx.fillRect(-w, h * 0.92, w * 3, h);
      ctx.strokeStyle = '#f4f6ea';
      ctx.lineWidth = m * 0.005;
      const r = m * 0.04;
      for (const [x, y, sx, sy] of [[w * 0.12, h * 0.16, 1, 1], [w * 0.88, h * 0.16, -1, 1], [w * 0.88, h * 0.84, -1, -1], [w * 0.12, h * 0.84, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * r);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * r, y);
        ctx.stroke();
      }
      ctx.strokeRect(w * 0.5 - m * 0.02, h * 0.5 - m * 0.02, m * 0.04, m * 0.04);
      ctx.fillStyle = '#f4f6ea';
      ctx.font = `${m * 0.028}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`F2.8  1/60  ${String(count % 36 + 1).padStart(2, '0')}`, w * 0.13, h * 0.89);
      if (flash > 0.05) { ctx.fillStyle = `rgba(255,250,230,${0.45 * flash})`; ctx.fillRect(-w, -h, w * 3, h * 3); }
    };
    // a street-level look up one tower: straight-on pixel facade
    const lookUp = (L, floors, dusk = 0) => {
      sky(dusk);
      prism(w * 0.8, h * 0.12, m * 0.7, 0.4);
      for (let n = 0; n < 5; n++) { // pixel clouds sliding over
        const cx = ((rnd(n, 50) * 1.4 + t * 0.03 * (1 + rnd(n, 51))) % 1.4 - 0.2) * w;
        ctx.fillStyle = mix(SKY2, '#ffffff', 0.4, 0.6);
        ctx.fillRect(cx, h * (0.08 + 0.3 * rnd(n, 52)), m * (0.12 + 0.1 * rnd(n, 53)), m * 0.03);
      }
      ctx.fillStyle = '#5e695e';
      ctx.fillRect(-w, h * 0.98, w * 3, h);
      const base = mix('#a3a78d', HUES[L.hue], 0.18), fw = w * 0.36, fh = h * 0.11, x0 = w * 0.32;
      const lean = Math.sin(bar * Math.PI) * 0.04; // the ronin at the foot of it, head tipped back, nodding
      ctx.save();
      ctx.translate(w * 0.16, h * 1.0);
      ctx.rotate(-0.08 - lean);
      walker(ctx, 1, 0, m * 0.07, '#f4f6ea');
      walker(ctx, 0, 0, m * 0.07, INK);
      ctx.restore();
      for (let q = 0; q < floors; q++) {
        const dx = sway * Math.sin(bar * Math.PI * 0.5 + L.delay * 6) * q * q * w * 0.004, y = h * 1.02 - (q + 1) * fh * (1 - q * 0.04);
        ctx.fillStyle = mix(base, '#000000', 0.1 + q * 0.02);
        ctx.fillRect(x0 + dx + q * w * 0.006, y, fw - q * w * 0.012, fh * (1 - q * 0.04) - 2);
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = rnd(c + q * 5, Math.floor(bar)) < 0.55 ? '#f8e9a0' : '#3a3c34';
          ctx.fillRect(x0 + dx + q * w * 0.006 + fw * (0.1 + c * 0.21), y + fh * 0.25, fw * 0.12, fh * 0.45);
        }
      }
    };

    // ---------- the camera ----------
    ctx.fillStyle = SKY;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const zoom = 1.06 + 0.06 * fu + 0.015 * down * punch, pan = (fu - 0.5) * w * 0.05 * (fr % 2 ? 1 : -1);
    ctx.translate(w / 2 + pan, h / 2 + beat * m * 0.006 * punch);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    const wide = (dusk = 0, pr = 0.5) => { sky(dusk); prism(w * 0.72, h * 0.16, m * 0.9, pr); ground(dusk); city(); };
    const lotA = LOTS[9], lotB = LOTS[20];
    const shots = {
      0: [() => { sky(); prism(w * 0.72, h * 0.2, m * (0.3 + 0.6 * u)); ground(); for (const L of LOTS) if (L.delay < 0.15) box(L.gx + 0.2, L.gy + 0.2, 0, 0.6, 0.6, 0.15, '#767058'); }],
      1: [
        () => windscreen(0.6, 0),
        () => { wide(); car(lerp(-3, 5, fu), 1, 1); },
        () => { T = m * 0.16; ox = w * 0.5 - (lerp(-1, 3, fu) - 3.4) * T; oy = h * 0.2; sky(); ground(); car(lerp(-1, 3, fu), 1, 1); }, // close on the SUV rolling in
      ],
      2: [ // pacing out the plots, a stake on every beat
        () => { wide(); car(5.6, 0); figure(lerp(0, 5, fu), lerp(1, 5, (fu * 3) % 1), 0, m * 0.012, { step: 1 }); },
        () => { focus(lotA, 0.18, 0); sky(); ground(); city(); figure(lotA.gx + 0.2 + fu * 0.6, lotA.gy + 0.9, 0, m * 0.03, { step: 1 }); },
        () => { // first person: the plan, a paper grid with plots being ticked off
          ctx.fillStyle = '#e8e4cc'; ctx.fillRect(-w, -h, w * 3, h * 3);
          ctx.strokeStyle = '#9aa0b8'; ctx.lineWidth = 1;
          for (let x = 0; x < w; x += m * 0.06) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
          for (let y = 0; y < h; y += m * 0.06) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
          LOTS.forEach((L, n) => { ctx.fillStyle = inBeats > L.delay * 40 ? HUES[L.hue] : '#c8c4ac'; ctx.fillRect(w * 0.25 + L.gx * m * 0.12, h * 0.12 + L.gy * m * 0.12, m * 0.1, m * 0.1); });
          ctx.fillStyle = '#c99a72'; ctx.fillRect(w * 0.7 + Math.sin(bar * Math.PI) * m * 0.02, h * 0.6, m * 0.08, m * 0.06); ctx.fillRect(w * 0.72, h * 0.66, m * 0.04, h);
        },
      ],
      3: [ // rising: a floor on every beat
        () => { wide(); figure(5.6, 3.4, 0, m * 0.012); car(5.8, 0); },
        () => { focus(lotA, 0.11, 2); wide(); },
        () => lookUp(lotB, floorsOf(lotB)),
        () => { focus(tallest, 0.2, 0); sky(); prism(w * 0.8, h * 0.15, m * 0.6); ground(); city(); figure(tallest.gx - 0.3, tallest.gy + 1.4, 0, m * 0.04); },
      ],
      4: [ // on the finished roof: dancing, the whole city blinking along
        () => { focus(tallest, 0.17); sky(); prism(w * 0.75, h * 0.15, m * 0.8, 0.6); ground(); city(); figure(...roof(tallest), m * 0.035, { dance: 1 }); },
        () => { wide(0, 0.6); figure(...roof(tallest), m * 0.012, { dance: 1 }); },
        () => lookUp(tallest, tallest.h),
        () => { // first person: your own feet on the roof edge, the street far below
          sky(); prism(w * 0.5, h * 0.1, m * 0.8, 0.5); focus(LOTS[4], 0.05, 0); oy += h * 0.25; ground(); city();
          ctx.fillStyle = INK; ctx.fillRect(-w, h * 0.82, w * 3, h);
          for (const s of [-1, 1]) { const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI))); ctx.fillStyle = '#3a3c34'; ctx.fillRect(w * 0.5 + s * m * 0.1 - m * 0.04, h * 0.8 - lift * m * 0.05, m * 0.08, m * 0.14); }
        },
      ],
      5: [ // leaning
        () => wide(0.1, 0.45),
        () => lookUp(tallest, tallest.h, 0.1),
        () => { focus(tallest, 0.17, 0); sky(0.1); ground(); city(); figure(tallest.gx - 0.4, tallest.gy + 1.5, 0, m * 0.045); },
      ],
      6: [ // falling, cut on every bar
        () => wide(0.2, 0.35),
        () => { focus(lotB, 0.15, 3); sky(0.2); ground(0.2); city(); },
        () => lookUp(lotB, floorsOf(lotB), 0.2),
        () => { focus(LOTS[12], 0.2, 0); sky(0.2); ground(0.2); city(); figure(LOTS[12].gx - 0.5, LOTS[12].gy + 1.2, 0, m * 0.045, { step: 1 }); },
      ],
      7: [ // climbing what is left
        () => { wide(0.4, 0.35); const k = clamp(fu * 1.4, 0, 1); figure(tallest.gx + 0.5, tallest.gy + 1.1, k * floorsOf(tallest), m * 0.012, { step: 1 }); },
        () => { focus(tallest, 0.15, 1.5); sky(0.45); ground(0.4); city(); figure(tallest.gx + 0.95, tallest.gy + 0.6, Math.min(floorsOf(tallest), Math.floor(bar % 8) * 0.5), m * 0.03, { step: 1 }); },
        () => lookUp(tallest, floorsOf(tallest), 0.45),
      ],
      8: [ // the dusk shot from the roof; a frame on every bar, the prism throwing everything
        () => { sky(0.85); prism(w * 0.75, h * 0.25, m * 1.2, 0.6); T = m * 0.12; ox = w * 0.42; oy = h * 0.42; ground(0.8); city(); viewfinder(down, Math.floor(bar / 4)); },
        () => { focus(tallest, 0.17); sky(0.85); prism(w * 0.75, h * 0.2, m * 1.2, 0.7); ground(0.8); city(); const [x, y, z] = roof(tallest); figure(x, y, z, m * 0.035); const [cx, cy] = P(x, y, z); const fl = Math.exp(-((bar % 4) * 4)); ctx.fillStyle = `rgba(255,250,230,${fl})`; ctx.beginPath(); ctx.arc(cx + m * 0.05, cy - m * 0.09, m * 0.06 * fl + 1, 0, TAU); ctx.fill(); },
        () => { // the picture coming up: the city as it was, at full height, held in a hand
          sky(0.85); prism(w * 0.85, h * 0.15, m * 1.6, 0.8);
          const dev = smooth(0, 0.7, fu), tilt = Math.sin(t * 0.6) * 0.04 + Math.sin(bar * Math.PI) * 0.01;
          ctx.save(); ctx.translate(w * 0.5, h * 0.52); ctx.rotate(tilt);
          ctx.fillStyle = '#f4f6ea'; ctx.fillRect(-m * 0.42, -m * 0.38, m * 0.84, m * 0.8);
          ctx.fillStyle = '#3a2f45'; ctx.fillRect(-m * 0.37, -m * 0.33, m * 0.74, m * 0.58);
          ctx.beginPath(); ctx.rect(-m * 0.37, -m * 0.33, m * 0.74, m * 0.58); ctx.clip();
          ctx.globalAlpha = dev; T = m * 0.045; ox = 0; oy = -m * 0.12;
          ground(0.6); for (const L of LOTS) tower(L, L.h);
          ctx.restore();
          ctx.fillStyle = '#c99a72'; ctx.fillRect(w * 0.5 + m * 0.3, h * 0.52 + m * 0.3, m * 0.12, m * 0.1);
        },
        () => { wide(0.85, 0.7); figure(...roof(tallest), m * 0.012); },
      ],
      9: [ // starting again, smaller; the SUV leaving
        () => { wide(0.5, 0.55); car(lerp(4, 9, fu), 1, 1); },
        () => windscreen(0.4, 0.5),
        () => { focus(LOTS[12], 0.18, 0); sky(0.5); ground(0.4); city(); figure(LOTS[12].gx + 0.9, LOTS[12].gy + 0.9, 0, m * 0.04); },
      ],
      10: [ // the road out, the city behind in colour
        () => { sky(0.6); prism(w * 0.3, h * 0.2, m * 1.4, 0.55); T = m * 0.055; ox = w * 0.38; oy = h * 0.32; ground(0.5); city(); car(lerp(5, 12, u), 1, 1); },
        () => windscreen(0.3, 0.2),
      ],
    };
    const list = shots[ch];
    list[fr % list.length]();
    ctx.restore();

    // ---------- the edit: a pixel dissolve, or a handheld-game wipe ----------
    const hit = ch === 0 && fr === 0 ? 0 : E.hit;
    if (hit > 0.03) {
      if ((E.i + ch) % 2) { // squares flipping over to the new frame
        const B = m * 0.08;
        ctx.fillStyle = INK;
        for (let y = 0; y < h; y += B) for (let x = 0; x < w; x += B) if (rnd(x * 3 + y, E.i) < hit) ctx.fillRect(x, y, B + 1, B + 1);
      } else { // a hard sweep, the way a game swaps screens
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h * hit);
        ctx.fillStyle = HUES[E.i % 6];
        ctx.fillRect(0, h * hit, w, m * 0.012);
      }
    }
    if (ch === 6 || ch === 8) { // dust on the bar, never a white strobe
      ctx.fillStyle = `rgba(212,217,191,${0.2 * down * punch})`;
      ctx.fillRect(0, 0, w, h);
    }

    // a pixel counter, like a handheld game: floors standing right now
    const total = LOTS.reduce((s, L) => s + floorsOf(L), 0);
    ctx.fillStyle = '#f4f6ea';
    ctx.fillRect(w * 0.03, h * 0.09, m * 0.2, m * 0.04);
    ctx.fillStyle = INK;
    ctx.font = `${m * 0.022}px ui-monospace, Menlo, monospace`;
    ctx.fillText(`FLOORS ${String(total).padStart(3, '0')}`, w * 0.035, h * 0.09 + m * 0.03);
  },
};
