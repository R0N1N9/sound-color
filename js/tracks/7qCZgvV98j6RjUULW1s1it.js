// Inside Out — calm introspection; not chasing what was or what's next, holding what is here.
// STYLE: glitch datamosh. Soft violet haze, then the picture breaks into blocks that drag and
// smear as if the frame forgot where its pixels belonged. Cuts are made of that same glitch:
// the new frame arrives through blocks of the old one, torn on the beat.
// STORY (over the whole song): driving out at dusk, camping in a field with the tailgate up,
// a small light crossing the dark, following it on foot, trying to photograph it and
// breaking the picture, the light splitting into many when chased, giving up the chase and
// moving slowly among them, all of it coming to rest in an open hand, letting it go, and
// staying out by the SUV as the sky turns.
import { rnd, walker, suv, TAU, smooth, lerp, clamp, cut, every } from '../kit.js';

const DEEP = '#1a1440', VIO = '#4c3a7e', HAZE = '#7b8bae', PALE = '#c4d4de', SIL = '#0c0920';
//              0 title 1 drive 2 camp 3 light 4 follow 5 photo 6 scatter 7 slow 8 hold 9 let go 10 stay
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.41, 0.51, 0.61, 0.71, 0.85, 0.93];
const TEXT = [
  'Drive until the road gives up.',
  'Night. Nowhere to be. The engine ticks as it cools.',
  'A small light, taking its time across the field.',
  'You want to see it up close.',
  'You try to keep it. The picture comes apart.',
  'The harder you chase, the more it scatters.',
  'So stop. Move slowly. Let it come around.',
  'It was never for keeping. It was for holding a while.',
  'Open your hand. Watch it go.',
  'Stay a little longer.',
];
const CAD = [8, 8, 8, 8, 8, 8, 4, 8, 4, 8, 8];

export default {
  kind: '2d',
  look: { fg: '#eef2f8', accent: '#c4d4de', scrim: '#120e2c' },
  style: { fps: 15, overlay: 'grain', grade: 'saturate(1.1)', type: 'sans', kick: 0.5 },
  acts: TEXT.map((text, n) => ({ at: MARKS[n + 1] + 0.004, until: (MARKS[n + 2] ?? 1) - 0.008, text })),
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f, px = f.px || 0, py = f.py || 0;
    const m = Math.min(w, h), k = Math.floor(t * 15), energy = f.energy ?? 0.5, len = f.len ?? 302, bpm = f.bpm ?? 88;
    const { i: ch, u } = cut(p, MARKS);
    const inten = p < 0.71 ? lerp(0.3, 0.8, p / 0.71) : p < 0.85 ? 1 : lerp(0.6, 0.25, (p - 0.85) / 0.15);
    const punch = inten * (0.5 + 0.6 * energy);
    const cad = CAD[ch], E = every(f, cad), k0 = Math.floor((MARKS[ch] * len * bpm) / 60 / cad);
    const fr = Math.max(0, E.i - k0), fu = E.u;

    const haze = (top = DEEP, low = VIO) => {
      const g = ctx.createLinearGradient(0, -h * 0.2, 0, h * 1.2);
      g.addColorStop(0, top);
      g.addColorStop(0.7, low);
      g.addColorStop(1, '#2a2050');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let n = 0; n < 4; n++) { // slow bands of lit haze crossing the sky
        const cx = ((rnd(n, 31) * 1.6 + t * (0.025 + 0.02 * rnd(n, 32))) % 1.6 - 0.3) * w, cy = h * (0.12 + 0.35 * rnd(n, 33));
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, m * (0.3 + 0.2 * rnd(n, 34)));
        g.addColorStop(0, 'rgb(150 160 210 / 0.28)');
        g.addColorStop(1, 'rgb(150 160 210 / 0)');
        ctx.fillStyle = g;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(2.2, 0.6);
        ctx.translate(-cx, -cy);
        ctx.fillRect(cx - m * 0.5, cy - m * 0.5, m, m);
        ctx.restore();
      }
      for (let n = 0; n < 60; n++) { // stars, a few winking on each beat
        const wink = rnd(n, Math.floor(bar)) < 0.15 ? beat : 0;
        ctx.fillStyle = `rgb(196 212 222 / ${0.2 + 0.5 * rnd(n, 2) + 0.3 * wink})`;
        ctx.fillRect(rnd(n, 3) * w, rnd(n, 4) * h * 0.55, 1.5 + wink * 2, 1.5 + wink * 2);
      }
    };
    // the field; the grass leans on each beat as if a breath went through it
    const field = (y, tall = 1) => {
      ctx.fillStyle = '#140f30';
      ctx.beginPath();
      ctx.moveTo(-w, y);
      for (let x = -w; x <= w * 2; x += w / 30) ctx.lineTo(x, y + Math.sin(x * 0.01) * m * 0.02);
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(-w, h * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgb(123 139 174 / 0.4)';
      ctx.lineWidth = 1;
      const lean = (Math.sin(t * 0.7) * 0.4 + beat * 0.8 * punch) * m * 0.008;
      for (let n = 0; n < 90; n++) {
        const x = rnd(n, 5) * w, gy = y + m * 0.02 + rnd(n, 6) * (h - y), gl = m * (0.01 + rnd(n, 7) * 0.025) * tall * (1 + (gy - y) / h);
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + Math.sin(t + n) * m * 0.004 + lean, gy - gl);
        ctx.stroke();
      }
    };
    const light = (x, y, r, glow = 1) => {
      const breathe = 1 + 0.12 * Math.sin(t * 1.4) + 0.22 * beat * punch;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6 * breathe * glow);
      g.addColorStop(0, 'rgb(255 255 255 / 0.95)');
      g.addColorStop(0.15, 'rgb(220 230 245 / 0.6)');
      g.addColorStop(1, 'rgb(196 212 222 / 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 9 * glow, y - r * 9 * glow, r * 18 * glow, r * 18 * glow);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, r * breathe, 0, TAU);
      ctx.fill();
    };
    // many lights: n of them, spread (1) or gathered to (cx, cy) (0)
    const lights = (n, spread, cx, cy, r, seed = 1) => {
      for (let q = 0; q < n; q++) {
        const a = rnd(q, seed) * TAU + t * (0.2 + rnd(q, seed + 1) * 0.3) * (q % 2 ? 1 : -1);
        const d = spread * m * (0.15 + rnd(q, seed + 2) * 0.55);
        const hop = Math.floor(bar) % n === q ? beat * m * 0.02 : 0;
        light(cx + Math.cos(a) * d * 1.6, cy + Math.sin(a) * d * 0.6 - hop, r * (0.5 + rnd(q, seed + 3) * 0.6), 0.7);
      }
    };
    const drift = (y0) => ({ x: w * (0.35 + 0.3 * Math.sin(t * 0.15)), y: y0 + Math.sin(t * 0.4) * m * 0.03 });
    const hand = (x, y, s, curl, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 1.1, s * 0.8, 0, 0, TAU);
      ctx.fill();
      for (let q = 0; q < 4; q++) {
        const fx = x + (q - 1.5) * s * 0.5, l = s * (1.1 - Math.abs(q - 1.5) * 0.15);
        ctx.save();
        ctx.translate(fx, y - s * 0.5);
        ctx.rotate((q - 1.5) * 0.12 + curl * 0.2 * (q - 1.5));
        ctx.beginPath();
        ctx.ellipse(0, -l * 0.5 * (1 - curl * 0.55), s * 0.2, l * 0.55 * (1 - curl * 0.5), 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath(); // thumb
      ctx.ellipse(x - s * 1.05, y - s * 0.1, s * 0.22, s * 0.6, -0.9 + curl * 0.5, 0, TAU);
      ctx.fill();
      ctx.fillRect(x - s * 0.7, y, s * 1.4, h); // the wrist, down out of frame
    };
    // the ronin, a soft violet rim so the silhouette reads against the dark field
    const ronin = (x, y, s, { step = 0, sit = 0, turn = 0 } = {}) => {
      const lift = step ? Math.abs(Math.sin(bar * Math.PI)) * s * 0.15 * step : 0;
      ctx.save();
      ctx.translate(x, y - lift);
      if (sit) ctx.scale(1, 0.75);
      if (turn) ctx.scale(Math.cos(turn) || 0.01, 1);
      ctx.shadowColor = 'rgb(196 212 222 / 0.7)';
      ctx.shadowBlur = s * 0.6;
      walker(ctx, 0, 0, s, SIL);
      ctx.restore();
    };
    // a slow dance: arms out, a half-turn every eight beats
    const slowDance = (x, y, s) => {
      const sway = Math.sin(bar * Math.PI * 0.5), turn = Math.cos(smooth(0, 2, bar % 8) * Math.PI);
      ctx.save();
      ctx.translate(x, y - Math.abs(Math.sin(bar * Math.PI)) * s * 0.12);
      ctx.rotate(sway * 0.1);
      ctx.scale(turn < 0 ? Math.min(-0.3, turn) : Math.max(0.3, turn), 1);
      ctx.shadowColor = 'rgb(196 212 222 / 0.7)';
      ctx.shadowBlur = s * 0.6;
      walker(ctx, 0, 0, s, SIL);
      ctx.strokeStyle = SIL;
      ctx.lineWidth = s * 0.16;
      ctx.lineCap = 'round';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(d * 0.3 * s, -2.0 * s);
        ctx.lineTo(d * 1.3 * s, (-2.1 - 0.4 * Math.sin(bar * Math.PI * 0.5 + d)) * s);
        ctx.stroke();
      }
      ctx.restore();
    };
    // the datamosh: blocks of the frame copied from where they used to be, dragged along
    const mosh = (amount, seed) => {
      if (amount <= 0.02) return;
      const C = ctx.canvas, sx = C.width / w, B = Math.round(m * 0.06);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (let by = 0; by < h; by += B) for (let bx = 0; bx < w; bx += B) {
        const r = rnd(bx * 7 + by, seed + Math.floor(bar * 2));
        if (r > amount * 0.6) continue;
        const dx = Math.sin(by * 0.02 + t) * B * 2 * amount, dy = (rnd(bx, by + seed) - 0.5) * B * amount;
        ctx.globalAlpha = 0.85;
        ctx.drawImage(C, (bx + dx) * sx, (by + dy) * sx, B * sx, B * sx, bx * sx, by * sx, B * sx * (1 + amount), B * sx);
      }
      ctx.globalCompositeOperation = 'lighter'; // a few horizontal tears, colour-shifted
      for (let n = 0; n < 6 * amount; n++) {
        const y = rnd(n, k + seed) * h, hh = m * 0.01 * (1 + rnd(n, k + 1) * 4);
        ctx.globalAlpha = 0.25;
        ctx.drawImage(C, 0, y * sx, C.width, hh * sx, (rnd(n, k + 2) - 0.5) * m * 0.1 * sx, y * sx, C.width, hh * sx);
      }
      ctx.restore();
    };
    const tailgate = () => { // first person from the back of the SUV: the gate frames the field
      ctx.fillStyle = '#07051a';
      ctx.fillRect(-w, -h, w * 3, h * 1.12);
      ctx.fillRect(-w, h * 0.84, w * 3, h);
      ctx.fillRect(-w, -h, w * 1.1, h * 3);
      ctx.fillRect(w * 0.9, -h, w, h * 3);
      ctx.fillStyle = '#100c2a';
      ctx.fillRect(w * 0.1, h * 0.12, w * 0.8, m * 0.02);
      ctx.beginPath(); // your knees
      ctx.ellipse(w * 0.3, h * 0.98 - beat * m * 0.006, m * 0.2, m * 0.1, 0.1, 0, TAU);
      ctx.ellipse(w * 0.62, h * 1.0, m * 0.2, m * 0.1, -0.1, 0, TAU);
      ctx.fill();
    };
    const viewfinder = (count, shutter) => {
      ctx.strokeStyle = PALE;
      ctx.lineWidth = Math.max(1.5, m * 0.003);
      const fx = w * 0.18, fy = h * 0.16, fw = w * 0.64, fh = h * 0.6, c = m * 0.05;
      for (const [x, y, sx, sy] of [[fx, fy, 1, 1], [fx + fw, fy, -1, 1], [fx + fw, fy + fh, -1, -1], [fx, fy + fh, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * c, y);
        ctx.stroke();
      }
      ctx.strokeRect(w * 0.5 - m * 0.03, h * 0.46 - m * 0.03, m * 0.06, m * 0.06);
      ctx.fillStyle = PALE;
      ctx.font = `${m * 0.022}px ui-monospace, Menlo, monospace`;
      ctx.fillText(`REC  ${String(count % 100).padStart(2, '0')}`, fx, fy - m * 0.02);
      if (shutter > 0.05) { // the shutter blades closing, not a white flash
        ctx.fillStyle = `rgb(7 5 26 / ${0.85 * shutter})`;
        ctx.fillRect(0, 0, w, h * 0.5 * shutter);
        ctx.fillRect(0, h * (1 - 0.5 * shutter), w, h);
      }
    };
    const feet = () => { // first person: your own feet in the long grass, a step per beat
      for (const side of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (side > 0 ? 0 : Math.PI)));
        ctx.fillStyle = SIL;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + side * m * 0.12, h * 0.85 - lift * m * 0.06, m * 0.06, m * 0.11, side * 0.1, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = SIL; // the cloak hem
      ctx.beginPath();
      ctx.moveTo(-w, h * 1.2);
      ctx.lineTo(-w, h * 0.98);
      ctx.quadraticCurveTo(w * 0.5, h * 0.9 + Math.sin(bar * Math.PI) * m * 0.015, w * 2, h * 0.98);
      ctx.lineTo(w * 2, h * 1.2);
      ctx.fill();
    };

    // ---------- the camera: a slow float, a nudge on the beat, a push on the bar ----------
    ctx.fillStyle = DEEP;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    const zoom = 1.09 + 0.06 * fu + 0.012 * down * punch, pan = (fu - 0.5) * w * 0.07 * (fr % 2 ? 1 : -1);
    ctx.translate(w / 2 + pan + Math.sin(t * 0.25 + fr) * w * 0.015 + px * m * 0.01, h / 2 + Math.sin(t * 0.19) * h * 0.012 + beat * m * 0.004 * punch + py * m * 0.01);
    ctx.scale(zoom, zoom);
    ctx.rotate(Math.sin(t * 0.17 + fr) * 0.01);
    ctx.translate(-w / 2, -h / 2);

    let moshAmt = 0;
    const d = drift(h * 0.47);
    const shots = {
      0: [() => { haze(); field(h * 0.72); light(d.x, d.y, m * 0.012); }],
      1: [ // driving out at dusk
        () => { // the SUV on the track, headlights sweeping, wheels on the beat
          haze('#2c2160', '#7b6a9e'); field(h * 0.7);
          suv(ctx, lerp(-w * 0.1, w * 0.8, fu), h * 0.72 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.004, m * 0.035, SIL, { glass: '#2a2a5a', lights: 1, spin: bar * 2 });
        },
        () => { // first person through the windscreen: the track in the beams, hands on the wheel
          haze('#2c2160', '#7b6a9e'); field(h * 0.5, 0.6);
          const beam = ctx.createRadialGradient(w * 0.5, h * 0.9, 0, w * 0.5, h * 0.7, m * 0.6);
          beam.addColorStop(0, 'rgb(255 236 200 / 0.35)'); beam.addColorStop(1, 'rgb(255 236 200 / 0)');
          ctx.fillStyle = beam; ctx.fillRect(-w, h * 0.45, w * 3, h);
          for (let n = 0; n < 5; n++) { const z = ((n + bar) / 5) % 1; ctx.fillStyle = `rgb(196 212 222 / ${0.5 * z})`; ctx.fillRect(w * 0.5 - z * m * 0.02, h * 0.52 + z * z * h * 0.35, z * m * 0.04, m * 0.01 * z + 1); }
          ctx.fillStyle = '#07051a'; ctx.fillRect(-w, h * 0.8, w * 3, h); ctx.fillRect(-w, -h, w * 3, h * 1.06); ctx.fillRect(-w, -h, w * 1.05, h * 3); ctx.fillRect(w * 0.95, -h, w, h * 3);
          ctx.strokeStyle = '#100c2a'; ctx.lineWidth = m * 0.04; ctx.beginPath(); ctx.arc(w * 0.4, h * 1.05, m * 0.28, Math.PI + Math.sin(t * 0.6) * 0.1, TAU + Math.sin(t * 0.6) * 0.1); ctx.stroke();
          ctx.fillStyle = '#9a8fb8'; ctx.fillRect(w * 0.62, h * 0.86, m * 0.01, m * 0.01 * (1 + 2 * beat));
        },
        () => { haze('#2c2160', '#7b6a9e'); field(h * 0.6); const wx = w * 0.5, wy = h * 0.7; ctx.fillStyle = SIL; ctx.beginPath(); ctx.arc(wx, wy, m * 0.2, 0, TAU); ctx.fill(); ctx.strokeStyle = HAZE; ctx.lineWidth = m * 0.01; for (let a = 0; a < 5; a++) { const r = bar * 1.5 + (a * TAU) / 5; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(r) * m * 0.12, wy + Math.sin(r) * m * 0.12); ctx.stroke(); } }, // the wheel turning
      ],
      2: [ // camp: the gate up, sitting on the bumper, the engine ticking
        () => { haze(); field(h * 0.7); suv(ctx, w * 0.42, h * 0.74, m * 0.05, SIL, { glass: '#2a2a5a', dir: -1, open: 1 }); ctx.fillStyle = `rgb(255 214 150 / ${0.2 + 0.1 * beat})`; ctx.fillRect(w * 0.42 + m * 0.2, h * 0.74 - m * 0.17, m * 0.03, m * 0.12); ronin(w * 0.64, h * 0.735, m * 0.045, { sit: 1 }); },
        () => { haze(); field(h * 0.66); tailgate(); },
        () => { // close: the warm bonnet, heat shimmer ticking on the beat
          haze('#241a52', VIO); ctx.fillStyle = SIL; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 1.1, w * 0.7, h * 0.45, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgb(196 212 222 / 0.25)'; ctx.lineWidth = 1.5;
          for (let n = 0; n < 8; n++) { const y = h * 0.6 - ((bar * 0.25 + n / 8) % 1) * h * 0.4; ctx.beginPath(); ctx.moveTo(w * (0.2 + n * 0.08), y); ctx.quadraticCurveTo(w * (0.24 + n * 0.08), y - m * 0.03, w * (0.2 + n * 0.08), y - m * 0.06); ctx.stroke(); }
        },
        () => { haze(); field(h * 0.8); ronin(w * 0.5, h * 1.45, m * 0.3, { sit: 1 }); },
      ],
      3: [ // the light appears
        () => { haze('#241a52', VIO); field(h * 0.66); light(d.x, d.y, m * 0.01); tailgate(); },
        () => { haze(); field(h * 0.7); light(w * 0.85 + (d.x - w * 0.5) * 0.2, d.y, m * 0.007); suv(ctx, w * 0.42, h * 0.74, m * 0.05, SIL, { glass: '#2a2a5a', dir: -1, open: 1 }); ronin(w * 0.64, h * 0.735, m * 0.045, { sit: 1, turn: smooth(0.2, 0.6, fu) * 0.6 }); },
        () => { haze(); field(h * 0.8); light(w * 0.75, h * 0.35, m * 0.02); ronin(w * 0.35, h * 1.3, m * 0.28, { turn: smooth(0, 0.5, fu) * 0.5 }); },
      ],
      4: [ // following it on foot
        () => { haze(); field(h * 0.66); light(lerp(w * 0.55, w * 0.8, fu), h * 0.5, m * 0.012); ronin(lerp(w * 0.2, w * 0.5, fu), h * 0.82, m * 0.04, { step: 1 }); suv(ctx, w * 0.05, h * 0.72, m * 0.02, SIL, { dir: -1, open: 1 }); },
        () => { haze(); field(h * 0.3, 1.8); light(w * 0.5 + Math.sin(t * 0.5) * w * 0.1, h * 0.22, m * 0.015); feet(); },
        () => { haze(); field(h * 0.75); light(w * 0.3 + Math.sin(t * 0.3) * w * 0.05, h * 0.4, m * 0.025); ronin(w * 0.75, h * 1.3, m * 0.28, { step: 0.5 }); },
      ],
      5: [ // the camera: shutter on the bar, the picture coming apart more with each try
        () => { haze(); field(h * 0.7); light(d.x, d.y, m * 0.015); viewfinder(fr * 4 + Math.floor(bar / 4) % 4, down * (fr > 0 ? 1 : 0)); moshAmt = 0.15 + 0.15 * fr + 0.3 * down; },
        () => { haze(); field(h * 0.72); light(w * 0.7, h * 0.42, m * 0.012); ctx.fillStyle = SIL; ctx.save(); ctx.translate(w * 0.35, h * 0.75); walker(ctx, 0, 0, m * 0.06, SIL); ctx.fillRect(m * 0.04, -m * 0.17, m * 0.05, m * 0.035); ctx.restore(); moshAmt = 0.2 + 0.4 * down; },
        () => { haze(); light(w * 0.5, h * 0.45, m * 0.03); viewfinder(99, 0); moshAmt = 0.5 + 0.3 * beat; },
      ],
      6: [ // chased, it scatters: many lights, the frame unstable, cut every four beats
        () => { haze(); field(h * 0.72); lights(9, 0.6 + 0.4 * fu, w * 0.5, h * 0.48, m * 0.01); ronin(w * 0.5, h * 0.84, m * 0.045, { turn: Math.sin(bar * Math.PI * 0.5) }); moshAmt = 0.25 + 0.35 * down; },
        () => { haze(); field(h * 0.3, 1.8); lights(7, 0.8, w * 0.5, h * 0.25, m * 0.012, 7); feet(); moshAmt = 0.3; },
        () => { haze(); lights(12, 1, w * 0.5, h * 0.5, m * 0.012, 3); viewfinder(Math.floor(bar), down); moshAmt = 0.5 + 0.3 * down; },
        () => { haze(); field(h * 0.8); lights(6, 0.9, w * 0.5, h * 0.4, m * 0.01, 5); ronin(w * 0.5, h * 1.3, m * 0.28, { turn: Math.sin(bar * Math.PI * 0.5) * 1.2 }); moshAmt = 0.3 + 0.3 * beat; },
      ],
      7: [ // stop chasing: a slow dance; the lights come around on their own
        () => { haze(); field(h * 0.72); lights(8, 0.5 - 0.15 * fu, w * 0.5, h * 0.62, m * 0.009, 11); slowDance(w * 0.5, h * 0.82, m * 0.05); moshAmt = 0.12 * (1 - u); },
        () => { haze(); field(h * 0.55); ctx.fillStyle = SIL; ctx.fillRect(w * 0.42, h * 0.72, m * 0.12, m * 0.07); ctx.fillRect(w * 0.42 + m * 0.12, h * 0.735, m * 0.03, m * 0.04); lights(4, 0.35, w * 0.5, h * 0.55, m * 0.008, 12); }, // the camera set down in the grass
        () => { haze(); field(h * 0.8); lights(5, 0.3, w * 0.5, h * 0.45, m * 0.01, 13); slowDance(w * 0.5, h * 1.3, m * 0.26); },
      ],
      8: [ // they come to rest in an open hand; the brightest part of the song
        () => { haze('#1f1748', '#3d2f70'); const curl = 0.1 + 0.12 * Math.sin(t * 0.6); hand(w * 0.5, h * 0.78, m * 0.2, curl, '#0e0a24'); lights(6, 0.4 * (1 - smooth(0, 0.8, u)), w * 0.5, h * 0.6, m * 0.01, 21); light(w * 0.5, h * 0.66 - curl * m * 0.03, m * (0.018 + 0.012 * smooth(0, 0.6, u)), 1.4); },
        () => { haze(); field(h * 0.72); lights(8, 0.25 * (1 - u), w * 0.6, h * 0.62, m * 0.008, 22); light(w * 0.6, h * 0.62, m * 0.012, 1.2); ronin(w * 0.52, h * 0.82, m * 0.055); },
        () => { haze('#2c2160', '#5b4a90'); light(w * 0.5, h * 0.5, m * (0.05 + 0.02 * down), 1.6); }, // the light itself, close, pulsing on the bar
        () => { haze(); field(h * 0.8); ronin(w * 0.36, h * 1.3, m * 0.28); light(w * 0.6, h * 0.5, m * 0.02, 1.3); },
      ],
      9: [ // letting it go
        () => { haze(); field(h * 0.74); const rise = smooth(0, 1, u); light(w * 0.5, lerp(h * 0.6, h * 0.12, rise), m * lerp(0.014, 0.006, rise)); suv(ctx, w * 0.3, h * 0.77, m * 0.035, SIL, { glass: '#2a2a5a', dir: -1, open: 1 }); ronin(w * 0.5, h * 0.775, m * 0.035); },
        () => { haze('#1f1748', '#3d2f70'); const open = smooth(0, 0.5, fu); hand(w * 0.5, h * 0.8, m * 0.2, 0.25 - open * 0.25, '#0e0a24'); light(w * 0.5, lerp(h * 0.64, h * 0.05, smooth(0.2, 1, fu)), m * 0.02); },
        () => { haze(); field(h * 0.85); light(w * 0.5, lerp(h * 0.5, h * 0.1, u), m * 0.01); ronin(w * 0.5, h * 1.3, m * 0.28); },
      ],
      10: [ // staying: the sky turning, sat in the tailgate
        () => { haze('#2a2060', '#8a6a9e'); field(h * 0.74); suv(ctx, w * 0.42, h * 0.77, m * 0.045, SIL, { glass: '#3a3a6a', dir: -1, open: 1 }); ronin(w * 0.6, h * 0.765, m * 0.04, { sit: 1 }); },
        () => { haze('#2a2060', '#8a6a9e'); field(h * 0.66); tailgate(); light(w * 0.7, h * 0.2, m * 0.004, 0.6); },
      ],
    };
    const list = shots[ch];
    list[fr % list.length]();
    ctx.restore();

    // ---------- the edit: every cut arrives through a glitch of the frame before ----------
    const hit = E.hit * (ch === 0 && fr === 0 ? 0 : 1);
    mosh(Math.max(moshAmt, hit * (0.5 + 0.4 * inten)), 300 + fr);
    for (let n = 0; n < 2; n++) { // the signal tears a little on every beat, wherever it likes
      const y = rnd(n, Math.floor(bar) * 3 + 1) * h, hh = m * (0.006 + 0.02 * rnd(n, Math.floor(bar) + 7)) * (0.5 + inten);
      ctx.fillStyle = `rgb(160 170 220 / ${0.12 + 0.14 * beat * punch})`;
      ctx.fillRect(0, y, w, hh);
    }
    if (hit > 0.05) { // a colour-split band across the cut
      ctx.fillStyle = `rgb(123 139 174 / ${0.3 * hit})`;
      ctx.fillRect(0, h * rnd(E.i, 9) * 0.8, w, h * 0.12 * hit);
    }
    if (ch === 8 || ch === 6) { // soft violet bloom on the bar, never white
      ctx.fillStyle = `rgb(196 180 230 / ${0.18 * down * punch})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
