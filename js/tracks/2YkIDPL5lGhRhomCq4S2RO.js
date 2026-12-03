// My Way — Frank Sinatra. Looking back over a whole life near its end,
// owning every choice, storms included; proud, unhurried, no apology.
// STYLE: a 1950s Technicolor matte painting — saturated painted skies,
// soft-edged painted mountains, brushy glows, theatre velvet framing it all.
// STORY: the curtain opens on the road the ronin has driven: leaving home,
// a storm in the mountains seen from behind the wheel, the city lights
// photographed from above, the coast at sunset, and a last bow on stage.
//   0 the curtain opens on a painted valley (title)   1 leaving home: the SUV small on a farm road
//   2 POV behind the wheel: switchbacks in a storm      3 the city at night, photographed from an overlook
//   4 the coast at sunset, standing by the SUV          5 the stage: a painted sunset, a bow, the curtain
import { rnd, mix, walker, suv, shooter, TAU, smooth, lerp, cut } from '../kit.js';

const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const VELVET = '#7a0f1c', VELVET_D = '#3e060d', GILT = '#d8b25a';

export default {
  kind: '2d',
  look: { fg: '#fff3dc', accent: '#d8b25a', scrim: '#1c0d10' },
  style: { overlay: 'grain', grade: 'saturate(1.35) contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'From here, the whole road is visible at once.' },
    { at: 0.32, until: 0.47, text: 'Some stretches were storms. You drove them anyway.' },
    { at: 0.48, until: 0.63, text: 'You went and saw it with your own eyes.' },
    { at: 0.64, until: 0.81, text: 'You would take most of the same turns again.' },
    { at: 0.84, until: 0.97, text: 'Curtain. Every mile of it chosen.' },
  ],
  draw(ctx, w, h, { t, p, beat }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);

    // painted sky: a tall gradient plus soft brushy cloud banks
    const sky = (stops, clouds = 0, seed = 0) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      stops.forEach((c, n) => g.addColorStop(n / (stops.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let c = 0; c < clouds; c++) {
        const cx = ((rnd(c, seed) * 1.4 - 0.2) * w + t * m * 0.004 * (1 + rnd(c, seed + 1))) % (w * 1.4) - w * 0.2;
        const cy = h * (0.1 + rnd(c, seed + 2) * 0.35), r = m * (0.08 + rnd(c, seed + 3) * 0.12);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2);
        cg.addColorStop(0, 'rgba(255,240,225,0.35)');
        cg.addColorStop(1, 'rgba(255,240,225,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 2.2, r * 0.8, 0, 0, TAU); ctx.fill();
      }
    };
    // a painted range: a ridge line with a soft haze toward its base
    const range = (base, amp, col, haze, seed, rough = 6) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += w / 60) {
        const n = x / w;
        const y = base - amp * (0.5 + 0.5 * Math.sin(n * rough + seed) * Math.cos(n * rough * 0.37 + seed * 2)) - amp * 0.15 * rnd(Math.floor(n * 60), seed);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.fill();
      const g = ctx.createLinearGradient(0, base - amp, 0, base + h * 0.05);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, haze);
      ctx.fillStyle = g;
      ctx.fillRect(0, base - amp, w, h - base + amp);
    };
    const curtain = (open) => {
      const half = (w / 2) * (1 - open);
      for (const side of [0, 1]) {
        const x0 = side ? w - half : 0;
        const g = ctx.createLinearGradient(x0, 0, x0 + half, 0);
        for (let f = 0; f <= 8; f++) g.addColorStop(f / 8, f % 2 ? VELVET : VELVET_D);
        ctx.fillStyle = g;
        ctx.fillRect(x0, 0, half + 1, h);
      }
      // the valance and gilt trim
      ctx.fillStyle = VELVET_D;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.1);
      for (let s = 8; s >= 0; s--) ctx.quadraticCurveTo(w * (s + 0.5) / 8, h * 0.16, (w * s) / 8, h * 0.1);
      ctx.fill();
      ctx.strokeStyle = GILT; ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      for (let s = 0; s < 8; s++) { ctx.moveTo((w * s) / 8, h * 0.1); ctx.quadraticCurveTo(w * (s + 0.5) / 8, h * 0.16, (w * (s + 1)) / 8, h * 0.1); }
      ctx.stroke();
    };

    if (shot === 0) {
      sky(['#3a6fb5', '#9cc7e6', '#ffe0b0'], 6, 1);
      range(h * 0.62, h * 0.22, '#6f7fa8', 'rgba(255,225,190,0.6)', 1);
      range(h * 0.72, h * 0.12, '#3f7a4a', 'rgba(255,225,190,0.35)', 3, 9);
      ctx.fillStyle = '#5f9a4a'; ctx.fillRect(0, h * 0.75, w, h);
      curtain(smooth(0.05, 0.9, u));
    }

    if (shot === 1) {
      // leaving home: a white farmhouse, gold fields, the SUV pulling away down the lane
      sky(['#2f6fc2', '#8fc4ef', '#fff2c8'], 7, 9);
      range(h * 0.55, h * 0.12, '#7d8fbf', 'rgba(255,240,210,0.6)', 5);
      ctx.fillStyle = '#d7b44a'; ctx.fillRect(0, h * 0.55, w, h);
      for (let r = 0; r < 14; r++) { ctx.strokeStyle = r % 2 ? '#c49b35' : '#e6c860'; ctx.lineWidth = m * 0.01; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.55); ctx.lineTo(w * (r / 13) * 2 - w * 0.5, h); ctx.stroke(); }
      // the farmhouse and a tree
      ctx.fillStyle = '#f5efe2'; ctx.fillRect(w * 0.12, h * 0.44, w * 0.1, h * 0.12);
      ctx.fillStyle = '#a3322b'; ctx.beginPath(); ctx.moveTo(w * 0.11, h * 0.445); ctx.lineTo(w * 0.17, h * 0.39); ctx.lineTo(w * 0.23, h * 0.445); ctx.fill();
      ctx.fillStyle = '#2f5a2c'; ctx.beginPath(); ctx.arc(w * 0.27, h * 0.45, m * 0.05, 0, TAU); ctx.fill();
      // the lane and the car
      ctx.fillStyle = '#e9d7a6'; ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.56); ctx.lineTo(w * 0.24, h * 0.56); ctx.lineTo(w * 0.9, h); ctx.lineTo(w * 0.62, h); ctx.fill();
      const q = smooth(0, 1, u), sx = lerp(w * 0.66, w * 0.3, q), sy = lerp(h * 0.92, h * 0.58, q);
      suv(ctx, sx, sy, m * lerp(0.03, 0.008, q), '#1d2a3a', { dir: -1, glass: '#9cc7e6' });
    }

    if (shot === 2) {
      // through the windscreen: a storm over switchbacks, wipers, hands on the wheel
      const flash = rnd(Math.floor(t * 3), 4) < 0.12 ? 1 : 0;
      sky(flash ? ['#cfd8f0', '#8a95b8', '#4a5070'] : ['#141a33', '#2e3858', '#4b4f6a'], 5, 13);
      range(h * 0.6, h * 0.3, '#232842', 'rgba(70,80,110,0.7)', 7, 5);
      range(h * 0.75, h * 0.16, '#151a2c', 'rgba(50,55,80,0.6)', 11, 8);
      // the road ahead, swinging with the bends
      const swing = Math.sin(t * 0.5) * w * 0.12;
      ctx.fillStyle = '#2a2c36';
      ctx.beginPath(); ctx.moveTo(w * 0.5 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.53 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.95 + swing, h); ctx.lineTo(w * 0.05 + swing, h); ctx.fill();
      ctx.strokeStyle = '#f2e6b0'; ctx.lineWidth = m * 0.005; ctx.setLineDash([m * 0.03, m * 0.04]); ctx.lineDashOffset = -t * m * 0.3;
      ctx.beginPath(); ctx.moveTo(w * 0.515 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.5 + swing, h); ctx.stroke(); ctx.setLineDash([]);
      // headlight pool
      const hg = ctx.createRadialGradient(w * 0.5 + swing * 0.6, h * 0.82, 0, w * 0.5 + swing * 0.6, h * 0.82, m * 0.4);
      hg.addColorStop(0, 'rgba(255,240,200,0.35)'); hg.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, h * 0.6, w, h);
      // rain on the glass
      ctx.strokeStyle = 'rgba(200,215,255,0.35)'; ctx.lineWidth = m * 0.0025;
      for (let r = 0; r < 90; r++) { const x = rnd(r, 5) * w, y = (rnd(r, 6) * h + t * m * 0.6) % h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - m * 0.006, y + m * 0.03); ctx.stroke(); }
      // the cab: roof edge, pillars, dashboard, wheel, two hands, a wiper sweeping
      ctx.fillStyle = '#0d0b0c';
      ctx.fillRect(0, 0, w, h * 0.08);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.08, 0); ctx.lineTo(w * 0.02, h * 0.78); ctx.lineTo(0, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.92, 0); ctx.lineTo(w * 0.98, h * 0.78); ctx.lineTo(w, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, h * 0.76); ctx.quadraticCurveTo(w * 0.5, h * 0.7, w, h * 0.76); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
      const wa = -Math.PI / 2 + Math.sin(t * 2.4) * 1.1;
      ctx.strokeStyle = '#0d0b0c'; ctx.lineWidth = m * 0.008;
      ctx.beginPath(); ctx.moveTo(w * 0.35, h * 0.74); ctx.lineTo(w * 0.35 + Math.cos(wa) * m * 0.45, h * 0.74 + Math.sin(wa) * m * 0.45); ctx.stroke();
      const wx = w * 0.36, wy = h * 0.96, turn = Math.sin(t * 0.5) * 0.35;
      ctx.strokeStyle = '#3a2e30'; ctx.lineWidth = m * 0.03;
      ctx.beginPath(); ctx.ellipse(wx, wy, m * 0.2, m * 0.12, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = '#b07a58';
      for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * 0.75 + turn; ctx.beginPath(); ctx.ellipse(wx + Math.cos(a) * m * 0.2, wy + Math.sin(a) * m * 0.12, m * 0.035, m * 0.025, a, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e9a43a'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.85, m * 0.012, 0, TAU); ctx.fill();
    }

    if (shot === 3) {
      // the city at night from an overlook; the ronin photographs it
      sky(['#0b1236', '#1d2a6a', '#5b3a6e'], 0);
      for (let s = 0; s < 60; s++) { ctx.fillStyle = 'rgba(255,250,230,0.8)'; ctx.fillRect(rnd(s, 7) * w, rnd(s, 8) * h * 0.4, m * 0.003, m * 0.003); }
      // towers, each a painted block full of warm windows
      for (let b = 0; b < 26; b++) {
        const bx = (b / 26) * w * 1.05, bw = w * 0.035, bh = h * (0.12 + rnd(b, 9) * 0.3);
        ctx.fillStyle = mix('#1a1f3e', '#2c2448', rnd(b, 10));
        ctx.fillRect(bx, h * 0.72 - bh, bw, bh);
        for (let n = 0; n < 30; n++) {
          if (rnd(b * 30 + n, 11) < 0.45) continue;
          ctx.fillStyle = rnd(b * 30 + n, 12) < 0.3 ? '#ffd27a' : '#ffefb8';
          ctx.fillRect(bx + bw * (0.15 + (n % 3) * 0.28), h * 0.72 - bh + bh * (0.05 + Math.floor(n / 3) * 0.09), bw * 0.16, bh * 0.04);
        }
      }
      const glowC = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.75);
      glowC.addColorStop(0, 'rgba(255,190,120,0)'); glowC.addColorStop(1, 'rgba(255,190,120,0.35)');
      ctx.fillStyle = glowC; ctx.fillRect(0, h * 0.5, w, h * 0.25);
      // the overlook rock in the foreground, and the photographer on it
      ctx.fillStyle = '#0a0a14';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.8); ctx.quadraticCurveTo(w * 0.25, h * 0.74, w * 0.42, h * 0.84); ctx.lineTo(w * 0.5, h); ctx.fill();
      const click = (t / 3) % 1;
      shooter(ctx, w * 0.26, h * 0.775, m * 0.05, '#0a0a14', { dir: 1, flash: Math.exp(-click * 14) });
    }

    if (shot === 4) {
      // the coast at sunset: the ronin beside the SUV, a long shadow, looking out
      sky(['#3b2a6e', '#d4507a', '#ffb25a', '#ffe6a0'], 5, 21);
      const sunY = h * lerp(0.52, 0.6, u);
      const sg = ctx.createRadialGradient(w * 0.68, sunY, 0, w * 0.68, sunY, m * 0.3);
      sg.addColorStop(0, 'rgba(255,245,200,1)'); sg.addColorStop(0.2, 'rgba(255,200,120,0.7)'); sg.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2b4f86'; ctx.fillRect(0, h * 0.62, w, h * 0.14);
      ctx.fillStyle = 'rgba(255,220,150,0.6)';
      for (let n = 0; n < 12; n++) ctx.fillRect(w * 0.68 - m * (0.02 + rnd(n, 13) * 0.08), h * (0.63 + n * 0.01), m * (0.04 + rnd(n, 14) * 0.16), m * 0.004);
      ctx.fillStyle = '#2a1a1e';
      ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.76); ctx.quadraticCurveTo(w * 0.5, h * 0.72, w, h * 0.8); ctx.lineTo(w, h); ctx.fill();
      suv(ctx, w * 0.3, h * 0.76, m * 0.04, '#140c10', { dir: 1, glass: '#d4507a' });
      walker(ctx, w * 0.52, h * 0.765, m * 0.05, '#140c10');
      ctx.fillStyle = 'rgba(20,12,16,0.5)';
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.77); ctx.lineTo(w * 0.53, h * 0.77); ctx.lineTo(w * 0.2, h * 0.92); ctx.lineTo(w * 0.12, h * 0.92); ctx.fill();
    }

    if (shot === 5) {
      // the stage: a painted sunset backdrop, a spotlight, a bow, the curtain closing
      sky(['#2c1b4a', '#a83f6a', '#ffa45a'], 3, 31);
      range(h * 0.62, h * 0.14, '#5b2c50', 'rgba(255,160,100,0.5)', 17);
      ctx.fillStyle = '#4a2a1e'; ctx.fillRect(0, h * 0.74, w, h); // boards
      ctx.strokeStyle = '#3a2016'; ctx.lineWidth = m * 0.003;
      for (let b = 0; b < 12; b++) { ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.74); ctx.lineTo((b / 11) * w * 1.6 - w * 0.3, h); ctx.stroke(); }
      const spot = ctx.createRadialGradient(w * 0.5, h * 0.78, 0, w * 0.5, h * 0.78, m * 0.35);
      spot.addColorStop(0, 'rgba(255,245,215,0.75)'); spot.addColorStop(1, 'rgba(255,245,215,0)');
      ctx.fillStyle = spot; ctx.fillRect(0, 0, w, h);
      const bow = smooth(0.2, 0.45, u) * (1 - smooth(0.6, 0.8, u));
      ctx.save();
      ctx.translate(w * 0.5, h * 0.8);
      ctx.rotate(bow * 0.6);
      walker(ctx, 0, 0, m * 0.07, '#14080b');
      ctx.restore();
      // the hat comes off in hand for the bow
      if (bow > 0.3) { ctx.fillStyle = '#14080b'; ctx.beginPath(); ctx.ellipse(w * 0.5 + m * 0.11, h * 0.67, m * 0.05, m * 0.012, 0.3, 0, TAU); ctx.fill(); }
      // flowers thrown onto the stage
      for (let f = 0; f < 10; f++) {
        if (u < 0.3 + f * 0.03) continue;
        ctx.fillStyle = f % 2 ? '#ffd0dc' : '#ff5a6e';
        ctx.beginPath(); ctx.arc(w * (0.3 + rnd(f, 15) * 0.4), h * (0.82 + rnd(f, 16) * 0.12), m * 0.008, 0, TAU); ctx.fill();
      }
      curtain(1 - smooth(0.78, 1, u));
    }
  },
};
