// My Way — Frank Sinatra. Looking back over a whole life near its end,
// owning every choice, storms included; proud, unhurried, no apology.
// STYLE: a 1950s Technicolor matte painting — saturated painted skies,
// soft-edged painted mountains, brushy glows, theatre velvet framing it all.
// The camera breathes with the beat rather than punching it; cuts land on
// the phrase, and quicken into a montage for the last big swell.
// STORY: an old ronin steps into a spotlight and remembers the road:
// leaving the farm, the long plains, nights at the tailgate, a storm in the
// mountains, the city photographed from above, a breakdown in the desert
// that nearly ended it, a dawn climb back onto the road. At the swell the
// whole road flashes past between the lights; then a bow, and the curtain.
//   0 the curtain opens on a painted valley (title)   1 the stage: the spotlight, the old ronin
//   2 leaving the farm                                 3 the plains, mile after mile
//   4 nights at the tailgate                           5 the storm in the mountains
//   6 the city photographed from an overlook           7 broken down in the desert at night
//   8 dawn: back on the road, climbing                 9 the swell: the whole road in a montage (climax)
//  10 the bow, the curtain closes
import { rnd, clamp, mix, walker, suv, shooter, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.5, 0.59, 0.67, 0.75, 0.88];
const STEP = [32, 16, 16, 16, 16, 12, 16, 16, 12, 8, 16]; // beats per framing (the count runs fast: 152)
const VELVET = '#7a0f1c', VELVET_D = '#3e060d', GILT = '#d8b25a', SKIN = '#b07a58';

export default {
  kind: '2d',
  look: { fg: '#fff3dc', accent: '#d8b25a', scrim: '#1c0d10' },
  style: { overlay: 'grain', grade: 'saturate(1.35) contrast(1.05)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.125, text: 'One more time under the lights, looking back.' },
    { at: 0.13, until: 0.215, text: 'It started with a car and a farm road out.' },
    { at: 0.22, until: 0.305, text: 'Mile after mile, the choices piled up behind you.' },
    { at: 0.31, until: 0.395, text: 'Some nights it was just you and the tailgate.' },
    { at: 0.4, until: 0.495, text: 'Some stretches were storms. You drove them anyway.' },
    { at: 0.5, until: 0.585, text: 'You went and saw it with your own eyes.' },
    { at: 0.59, until: 0.665, text: 'Some nights you were sure you had gone too far.' },
    { at: 0.67, until: 0.745, text: 'Morning came anyway. You got back on the road.' },
    { at: 0.75, until: 0.875, text: 'Every mile of it, chosen.' },
    { at: 0.88, until: 0.97, text: 'Take the bow. The lights can go down now.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar } = f;
    const E = clamp(f.energy ?? 0.5, 0.3, 1);
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = STEP[ch], ev = every(f, cad);
    const k0 = Math.floor((MARKS[ch] * (f.len || 276) * (f.bpm || 152)) / 60 / cad);
    const fr = Math.max(0, ev.i - k0);
    const since = bar - ev.i * cad;
    const bb = bounce(f);
    const swell = ch === 9 ? 1 : 0.6; // how hard the frame answers the beat

    // the camera: a slow painted dolly that breathes on the beat
    const view = (cx, cy, z, fn, rot = 0) => {
      ctx.save();
      // each framing is a slow painted push-in with a drift to one side
      const zz = z * (1 + 0.012 * beat * E * swell + 0.02 * ev.hit + 0.1 * ev.u);
      const pan = (rnd(ev.i, 5) - 0.5) * w * 0.1 * ev.u / zz;
      ctx.translate(w / 2 + Math.sin(t * 0.4) * m * 0.008, h / 2 + Math.cos(t * 0.33) * m * 0.006);
      ctx.rotate(rot);
      ctx.scale(zz, zz);
      ctx.translate(-cx - pan, -cy);
      fn();
      ctx.restore();
    };

    // painted sky: a tall gradient plus soft brushy cloud banks
    const sky = (stops, clouds = 0, seed = 0) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      stops.forEach((c, n) => g.addColorStop(n / (stops.length - 1), c));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let c = 0; c < clouds; c++) {
        const cx = ((rnd(c, seed) * 1.4 + t * 0.006 * (1 + rnd(c, seed + 1))) % 1.6 - 0.3) * w;
        const cy = h * (0.08 + rnd(c, seed + 2) * 0.35), r = m * (0.08 + rnd(c, seed + 3) * 0.12);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2);
        cg.addColorStop(0, 'rgba(255,240,225,0.35)');
        cg.addColorStop(1, 'rgba(255,240,225,0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 2.2, r * 0.8, 0, 0, TAU); ctx.fill();
      }
    };
    // a painted range: a ridge line with a soft haze toward its base; shift slides it (parallax)
    const range = (base, amp, col, haze, seed, rough = 6, shift = 0) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-w, h * 2);
      for (let x = -w * 0.5; x <= w * 1.5; x += w / 50) {
        const n = (x + shift) / w;
        const y = base - amp * (0.5 + 0.5 * Math.sin(n * rough + seed) * Math.cos(n * rough * 0.37 + seed * 2)) - amp * 0.12 * Math.sin(n * 40 + seed);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w * 2, h * 2);
      ctx.fill();
      const g = ctx.createLinearGradient(0, base - amp, 0, base + h * 0.05);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, haze);
      ctx.fillStyle = g;
      ctx.fillRect(-w, base - amp, w * 3, h * 2);
    };
    const stars = (n, top = 0.5, seed = 7) => {
      for (let s = 0; s < n; s++) {
        const tw = rnd(s, seed + 2) < 0.25 ? 0.4 + 0.6 * (s % 4 === f.n % 4 ? beat : 0) : 0.7;
        ctx.fillStyle = `rgba(255,250,230,${tw})`;
        const r = m * (0.002 + 0.003 * rnd(s, seed + 3));
        ctx.fillRect(rnd(s, seed) * w * 1.2 - w * 0.1, rnd(s, seed + 1) * h * top, r, r);
      }
    };
    const curtain = (open) => {
      const half = (w / 2) * (1 - open) + m * 0.02;
      for (const side of [0, 1]) {
        const x0 = side ? w - half : 0, sway = Math.sin(t * 0.7 + side) * m * 0.006;
        const g = ctx.createLinearGradient(x0 + sway, 0, x0 + half + sway, 0);
        for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, k % 2 ? VELVET : VELVET_D);
        ctx.fillStyle = g;
        ctx.fillRect(side ? x0 : -w, -h, side ? w * 2 : half + w, h * 3);
      }
      ctx.fillStyle = VELVET_D;
      ctx.beginPath(); ctx.moveTo(-w, -h); ctx.lineTo(w * 2, -h); ctx.lineTo(w * 2, h * 0.1); ctx.lineTo(w, h * 0.1);
      for (let s = 8; s >= 0; s--) ctx.quadraticCurveTo(w * (s + 0.5) / 8, h * 0.16, (w * s) / 8, h * 0.1);
      ctx.lineTo(-w, h * 0.1);
      ctx.fill();
      ctx.strokeStyle = GILT; ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      for (let s = 0; s < 8; s++) { ctx.moveTo((w * s) / 8, h * 0.1); ctx.quadraticCurveTo(w * (s + 0.5) / 8, h * 0.16, (w * (s + 1)) / 8, h * 0.1); }
      ctx.stroke();
    };
    const glowAt = (x, y, r, col) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };

    // ---------- the sets ----------

    // the stage: painted sunset backdrop, boards, footlights flickering on the beat, the old ronin
    const stage = (pose = 'stand', q = 0, lights = 1) => {
      sky(['#2c1b4a', '#a83f6a', '#ffa45a'], 3, 31);
      range(h * 0.62, h * 0.14, '#5b2c50', 'rgba(255,160,100,0.5)', 17);
      ctx.fillStyle = '#4a2a1e'; ctx.fillRect(-w, h * 0.74, w * 3, h * 2);
      ctx.strokeStyle = '#3a2016'; ctx.lineWidth = m * 0.003;
      for (let b = 0; b < 12; b++) { ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.74); ctx.lineTo((b / 11) * w * 1.6 - w * 0.3, h * 1.2); ctx.stroke(); }
      // sweeping lights for the swell
      if (lights > 1) for (let k = 0; k < 3; k++) {
        const a = Math.sin(bar * Math.PI / 8 + k * 2) * 0.5, x0 = w * (0.2 + k * 0.3);
        ctx.fillStyle = `rgba(255,230,190,${0.1 + 0.08 * beat})`;
        ctx.beginPath(); ctx.moveTo(x0, -h * 0.1); ctx.lineTo(x0 + Math.sin(a) * h - m * 0.1, h); ctx.lineTo(x0 + Math.sin(a) * h + m * 0.1, h); ctx.fill();
      }
      const spx = w * (0.5 + Math.sin(t * 0.6) * 0.03), spot = ctx.createRadialGradient(spx, h * 0.78, 0, spx, h * 0.78, m * (0.35 + 0.03 * beat * E + 0.03 * Math.sin(t * 1.3)));
      spot.addColorStop(0, 'rgba(255,245,215,0.75)'); spot.addColorStop(1, 'rgba(255,245,215,0)');
      ctx.fillStyle = spot; ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = 'rgba(255,245,215,0.12)';
      ctx.beginPath(); ctx.moveTo(w * 0.47, -h * 0.1); ctx.lineTo(w * 0.53, -h * 0.1); ctx.lineTo(w * 0.62, h * 0.84); ctx.lineTo(w * 0.38, h * 0.84); ctx.fill();
      // footlights: each one flickers on its own beat
      for (let k = 0; k < 9; k++) {
        const x = w * (0.1 + k * 0.1), on = 0.6 + 0.4 * (k % 3 === f.n % 3 ? beat : 0);
        glowAt(x, h * 0.95, m * 0.06 * on, `rgba(255,220,150,${0.8 * on})`);
      }
      const bow = pose === 'bow' ? smooth(0.1, 0.3, q) * (1 - smooth(0.42, 0.58, q)) + 0.5 * smooth(0.62, 0.75, q) * (1 - smooth(0.82, 0.92, q)) : 0;
      ctx.save();
      ctx.translate(w * 0.5, h * 0.8);
      ctx.rotate(bow * 0.6 + (pose === 'stand' ? Math.sin(bar * Math.PI / 4) * 0.03 : 0));
      walker(ctx, 0, 0, m * 0.07, '#14080b');
      ctx.restore();
      if (pose === 'raise') { // the hat held high on the downbeat
        const up = 0.6 + 0.4 * f.down;
        ctx.strokeStyle = '#14080b'; ctx.lineWidth = m * 0.012; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(w * 0.5 + m * 0.02, h * 0.8 - m * 0.15); ctx.lineTo(w * 0.5 + m * 0.1, h * 0.8 - m * (0.2 + 0.08 * up)); ctx.stroke();
        ctx.fillStyle = '#14080b'; ctx.beginPath(); ctx.ellipse(w * 0.5 + m * 0.11, h * 0.8 - m * (0.22 + 0.08 * up), m * 0.05, m * 0.012, -0.3, 0, TAU); ctx.fill();
      }
      if (bow > 0.3) { ctx.fillStyle = '#14080b'; ctx.beginPath(); ctx.ellipse(w * 0.5 + m * 0.11, h * 0.67, m * 0.05, m * 0.012, 0.3, 0, TAU); ctx.fill(); }
      if (pose === 'bow' || lights > 1) for (let k = 0; k < 14; k++) { // flowers, one landing on each beat
        const j = f.n - k, a = clamp(bar - j, 0, 1);
        const x = w * (0.28 + rnd(j, 15) * 0.44), y = lerp(-h * 0.1, h * (0.82 + rnd(j, 16) * 0.12), smooth(0, 1, a));
        ctx.fillStyle = j % 2 ? '#ffd0dc' : '#ff5a6e';
        ctx.beginPath(); ctx.arc(x, y, m * 0.009, 0, TAU); ctx.fill();
      }
    };
    // from the stage, looking out: footlights, the dark house, a few camera flashes
    const povStage = () => {
      ctx.fillStyle = '#12070a'; ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = 'rgba(255,230,180,0.06)';
      for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(w * (0.1 + k * 0.27), h); ctx.lineTo(w * (0.2 + k * 0.2), -h * 0.1); ctx.lineTo(w * (0.28 + k * 0.2), -h * 0.1); ctx.fill(); }
      for (let r = 0; r < 4; r++) for (let k = 0; k < 16; k++) {
        const x = w * (k / 15) + (r % 2) * w * 0.03, y = h * (0.42 + r * 0.1), s = m * (0.02 + r * 0.008);
        const nod = Math.sin(bar * Math.PI / 2 + k + r) * s * 0.15;
        ctx.fillStyle = mix('#2a1218', '#4a2228', r / 3);
        ctx.beginPath(); ctx.arc(x, y + nod, s, 0, TAU); ctx.fill();
        ctx.fillRect(x - s * 1.3, y + s * 0.8 + nod, s * 2.6, s * 3);
      }
      for (let k = 0; k < 3; k++) { // camera flashes in the house, one a beat
        const j = f.n - k;
        if (rnd(j, 41) < 0.5) continue;
        glowAt(w * rnd(j, 42), h * (0.4 + rnd(j, 43) * 0.3), m * 0.06 * Math.exp(-(bar - j) * 3), 'rgba(255,255,255,0.9)');
      }
      ctx.fillStyle = '#4a2a1e'; ctx.fillRect(-w, h * 0.86, w * 3, h);
      for (let k = 0; k < 9; k++) glowAt(w * (0.1 + k * 0.1), h * 0.88, m * 0.07 * (0.7 + 0.3 * (k % 3 === f.n % 3 ? beat : 0)), 'rgba(255,220,150,0.8)');
      ctx.fillStyle = '#14080b'; // own hat brim at the top of frame
      ctx.beginPath(); ctx.ellipse(w * 0.5, -h * 0.02, w * 0.6, h * 0.1, 0, 0, Math.PI); ctx.fill();
    };
    // leaving the farm: white farmhouse, gold fields, the lane
    const farm = (q, car = true) => {
      sky(['#2f6fc2', '#8fc4ef', '#fff2c8'], 7, 9);
      range(h * 0.55, h * 0.12, '#7d8fbf', 'rgba(255,240,210,0.6)', 5);
      ctx.fillStyle = '#d7b44a'; ctx.fillRect(-w, h * 0.55, w * 3, h * 2);
      for (let r = 0; r < 14; r++) { ctx.strokeStyle = r % 2 ? '#c49b35' : '#e6c860'; ctx.lineWidth = m * 0.01; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.55); ctx.lineTo(w * (r / 13) * 2 - w * 0.5, h * 1.2); ctx.stroke(); }
      // wheat heads nodding on the beat in the foreground
      ctx.strokeStyle = '#a47a22'; ctx.lineWidth = m * 0.004;
      for (let k = 0; k < 40; k++) { const x = w * (k / 39), lean = Math.sin(t * 1.2 + k * 0.4) * 0.15 + (1 - bb) * 0.1 * E; ctx.beginPath(); ctx.moveTo(x, h * 1.02); ctx.lineTo(x + Math.sin(lean) * m * 0.08, h * 1.02 - m * 0.1); ctx.stroke(); }
      ctx.fillStyle = '#f5efe2'; ctx.fillRect(w * 0.12, h * 0.44, w * 0.1, h * 0.12);
      ctx.fillStyle = '#a3322b'; ctx.beginPath(); ctx.moveTo(w * 0.11, h * 0.445); ctx.lineTo(w * 0.17, h * 0.39); ctx.lineTo(w * 0.23, h * 0.445); ctx.fill();
      ctx.fillStyle = '#ffe9a0'; ctx.fillRect(w * 0.15, h * 0.48, w * 0.018, h * 0.03);
      ctx.fillStyle = '#2f5a2c'; ctx.beginPath(); ctx.arc(w * 0.27, h * 0.45, m * 0.05, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e9d7a6'; ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.56); ctx.lineTo(w * 0.24, h * 0.56); ctx.lineTo(w * 0.9, h * 1.2); ctx.lineTo(w * 0.62, h * 1.2); ctx.fill();
      if (car) {
        const qq = smooth(0, 1, q), sx = lerp(w * 0.7, w * 0.3, qq), sy = lerp(h * 0.95, h * 0.58, qq);
        suv(ctx, sx, sy - (1 - bb) * m * 0.003, m * lerp(0.03, 0.008, qq), '#1d2a3a', { dir: -1, glass: '#9cc7e6', spin: -bar * 2 });
        ctx.fillStyle = 'rgba(233,215,166,0.5)';
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(sx + m * (0.04 + k * 0.03) * lerp(1, 0.3, qq), sy - m * 0.01 * k, m * 0.02 * (1 + k * 0.4) * lerp(1, 0.3, qq), 0, TAU); ctx.fill(); }
      }
    };
    // first person behind the wheel; env picks the world through the glass
    const povWheel = (env) => {
      const storm = env === 'storm';
      const flash = storm && f.down > 0.8 && rnd(Math.floor(bar / 4), 4) < 0.5 ? 1 : 0;
      if (env === 'farm') { sky(['#2f6fc2', '#8fc4ef', '#fff2c8'], 6, 9); range(h * 0.6, h * 0.14, '#7d8fbf', 'rgba(255,240,210,0.6)', 5); ctx.fillStyle = '#d7b44a'; ctx.fillRect(-w, h * 0.6, w * 3, h); }
      if (env === 'plain') { sky(['#4a86c8', '#bfe0f0', '#ffe2b0'], 6, 3); range(h * 0.6, h * 0.16, '#b5654a', 'rgba(255,210,160,0.5)', 2, 4, bar * 2); ctx.fillStyle = '#c98a4a'; ctx.fillRect(-w, h * 0.6, w * 3, h); }
      if (storm) { sky(flash ? ['#8f98b8', '#6a7598', '#4a5070'] : ['#141a33', '#2e3858', '#4b4f6a'], 5, 13); range(h * 0.6, h * 0.3, '#232842', 'rgba(70,80,110,0.7)', 7, 5); range(h * 0.75, h * 0.16, '#151a2c', 'rgba(50,55,80,0.6)', 11, 8); }
      if (env === 'dawn') { sky(['#3a3a7a', '#e07a6a', '#ffd08a'], 4, 5); glowAt(w * 0.55, h * 0.58, m * 0.4, 'rgba(255,240,190,0.9)'); range(h * 0.62, h * 0.2, '#4a3550', 'rgba(255,190,140,0.5)', 3, 5); }
      const swing = Math.sin(t * 0.5) * w * 0.12;
      ctx.fillStyle = storm ? '#2a2c36' : '#5a4a44';
      ctx.beginPath(); ctx.moveTo(w * 0.5 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.53 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.95 + swing, h); ctx.lineTo(w * 0.05 + swing, h); ctx.fill();
      ctx.strokeStyle = '#f2e6b0'; ctx.lineWidth = m * 0.005; ctx.setLineDash([m * 0.03, m * 0.04]); ctx.lineDashOffset = -bar * m * 0.07;
      ctx.beginPath(); ctx.moveTo(w * 0.515 + swing * 0.3, h * 0.62); ctx.lineTo(w * 0.5 + swing, h); ctx.stroke(); ctx.setLineDash([]);
      if (env === 'plain' || env === 'farm') for (let k = 0; k < 3; k++) { // fence posts passing, one each beat
        const q = (bar + k / 3) % 1, s = q * q;
        ctx.fillStyle = '#3a2a22';
        ctx.fillRect(w * 0.5 + swing * 0.5 + w * lerp(0.08, 0.9, s), lerp(h * 0.6, h * 0.5, s), m * lerp(0.003, 0.03, s), m * lerp(0.02, 0.3, s));
      }
      if (storm) {
        glowAt(w * 0.5 + swing * 0.6, h * 0.82, m * 0.4, 'rgba(255,240,200,0.35)');
        ctx.strokeStyle = 'rgba(200,215,255,0.35)'; ctx.lineWidth = m * 0.0025;
        for (let r = 0; r < 90; r++) { const x = rnd(r, 5) * w, y = (rnd(r, 6) * h + t * m * 0.6) % h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - m * 0.006, y + m * 0.03); ctx.stroke(); }
      }
      ctx.fillStyle = '#0d0b0c';
      ctx.fillRect(-w, -h, w * 3, h * 1.08);
      ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w * 0.08, 0); ctx.lineTo(w * 0.02, h * 0.78); ctx.lineTo(-w, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w * 2, 0); ctx.lineTo(w * 0.92, 0); ctx.lineTo(w * 0.98, h * 0.78); ctx.lineTo(w * 2, h * 0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-w, h * 0.76); ctx.quadraticCurveTo(w * 0.5, h * 0.7, w * 2, h * 0.76); ctx.lineTo(w * 2, h * 2); ctx.lineTo(-w, h * 2); ctx.fill();
      if (storm) { // the wiper sweeps once a beat
        const wa = -Math.PI / 2 + Math.cos(Math.PI * bar) * 1.1;
        ctx.strokeStyle = '#0d0b0c'; ctx.lineWidth = m * 0.008;
        ctx.beginPath(); ctx.moveTo(w * 0.35, h * 0.74); ctx.lineTo(w * 0.35 + Math.cos(wa) * m * 0.45, h * 0.74 + Math.sin(wa) * m * 0.45); ctx.stroke();
      }
      // a photograph tucked in the visor corner
      ctx.fillStyle = '#f5ecd8'; ctx.fillRect(w * 0.76, h * 0.02, m * 0.09, m * 0.07);
      ctx.fillStyle = '#d7b44a'; ctx.fillRect(w * 0.76 + m * 0.008, h * 0.02 + m * 0.008, m * 0.074, m * 0.045);
      const wx = w * 0.36, wy = h * 0.96, turn = Math.sin(t * 0.5) * 0.35;
      ctx.strokeStyle = '#3a2e30'; ctx.lineWidth = m * 0.03;
      ctx.beginPath(); ctx.ellipse(wx, wy, m * 0.2, m * 0.12, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = SKIN;
      for (const s of [-1, 1]) { const a = -Math.PI / 2 + s * 0.75 + turn; ctx.beginPath(); ctx.ellipse(wx + Math.cos(a) * m * 0.2, wy + Math.sin(a) * m * 0.12, m * 0.035, m * 0.025, a, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#e9a43a'; ctx.beginPath(); ctx.arc(w * 0.62, h * 0.85, m * 0.012 * (1 + 0.3 * beat), 0, TAU); ctx.fill();
    };
    // the plains, side on: mesas sliding by, a telegraph pole passing on every beat
    const plain = (dir = 1) => {
      sky(['#4a86c8', '#bfe0f0', '#ffe2b0'], 8, 3);
      range(h * 0.58, h * 0.2, '#b5654a', 'rgba(255,210,160,0.5)', 2, 4, bar * 3);
      range(h * 0.66, h * 0.08, '#8a4a3a', 'rgba(255,200,150,0.3)', 6, 7, bar * 8);
      ctx.fillStyle = '#c98a4a'; ctx.fillRect(-w, h * 0.66, w * 3, h * 2);
      ctx.fillStyle = '#5a4a44'; ctx.fillRect(-w, h * 0.8, w * 3, h * 0.07);
      for (let k = -1; k < 4; k++) {
        const x = ((k - (bar % 1)) / 2.5) * w * 1.4;
        ctx.fillStyle = '#3a2a22'; ctx.fillRect(x, h * 0.42, m * 0.012, h * 0.4); ctx.fillRect(x - m * 0.04, h * 0.44, m * 0.09, m * 0.008);
      }
      ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = m * 0.002;
      ctx.beginPath(); ctx.moveTo(-w, h * 0.45); ctx.lineTo(w * 2, h * 0.45); ctx.stroke();
      suv(ctx, w * 0.5, h * 0.86 - (1 - bb) * m * 0.004, m * 0.04, '#1d2a3a', { dir, glass: '#9cc7e6', spin: -bar * 3 * dir });
      walker(ctx, w * 0.5 + dir * m * 0.01, h * 0.86 - m * 0.105, m * 0.012, '#1d2a3a');
      ctx.fillStyle = 'rgba(220,170,110,0.45)';
      for (let k = 0; k < 5; k++) { const a = (bar * 0.5 + k / 5) % 1; ctx.beginPath(); ctx.arc(w * 0.5 - dir * m * (0.2 + a * 0.4), h * 0.85 - a * m * 0.05, m * 0.02 * (1 + a * 2), 0, TAU); ctx.fill(); }
    };
    // from high above: the road across the plain, the car small on it
    const aerial = (q) => {
      ctx.fillStyle = '#c98a4a'; ctx.fillRect(-w, -h, w * 3, h * 3);
      for (let k = 0; k < 30; k++) { ctx.fillStyle = mix('#b5654a', '#d9a060', rnd(k, 2), 0.6); ctx.beginPath(); ctx.ellipse(rnd(k, 1) * w, rnd(k, 3) * h, m * 0.12, m * 0.05, rnd(k, 4), 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#5a4a44'; ctx.lineWidth = m * 0.02;
      ctx.beginPath(); for (let x = -0.1; x <= 1.1; x += 0.02) ctx.lineTo(x * w, h * (0.5 + 0.2 * Math.sin(x * 5))); ctx.stroke();
      const x = ((q + bar * 0.004) % 1.2) - 0.1;
      ctx.fillStyle = '#1d2a3a'; ctx.save(); ctx.translate(x * w, h * (0.5 + 0.2 * Math.sin(x * 5))); ctx.rotate(Math.atan(0.2 * 5 * Math.cos(x * 5) * h / w)); ctx.fillRect(-m * 0.02, -m * 0.01, m * 0.04, m * 0.02); ctx.restore();
      for (let k = 0; k < 4; k++) { // cloud shadows drift
        ctx.fillStyle = 'rgba(60,30,30,0.18)';
        ctx.beginPath(); ctx.ellipse(((rnd(k, 9) + t * 0.01) % 1.4 - 0.2) * w, rnd(k, 8) * h, m * 0.2, m * 0.1, 0, 0, TAU); ctx.fill();
      }
    };
    // nights at the tailgate: stars, a fire throwing sparks on the beat, the ronin sitting
    const camp = () => {
      sky(['#0a0f2c', '#1d2a5a', '#3a2a50'], 0);
      stars(90, 0.6, 3);
      range(h * 0.66, h * 0.16, '#141830', 'rgba(40,40,80,0.5)', 9, 5);
      ctx.fillStyle = '#1a1420'; ctx.fillRect(-w, h * 0.7, w * 3, h * 2);
      const fx = w * 0.7, fy = h * 0.86;
      glowAt(fx, fy, m * (0.45 + 0.05 * beat * E + 0.08 * Math.sin(t * 2.3) + 0.04 * Math.sin(t * 5.1)), 'rgba(255,170,80,0.6)');
      suv(ctx, w * 0.36, h * 0.84, m * 0.045, '#0c0a14', { dir: 1, open: 1, glass: '#3a2a50' });
      ctx.save(); ctx.translate(w * 0.36 - m * 0.22, h * 0.84 - m * 0.03); ctx.scale(1, 0.72); walker(ctx, 0, 0, m * 0.04, '#0c0a14'); ctx.restore();
      for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#ffcf6a', '#ff8a3a', '#ff5a2a'][k]; const fl = m * (0.05 - k * 0.012) * (1 + 0.2 * Math.sin(t * 9 + k) + 0.2 * beat); ctx.beginPath(); ctx.moveTo(fx - fl * 0.5, fy); ctx.quadraticCurveTo(fx, fy - fl * 2.2, fx + fl * 0.5, fy); ctx.fill(); }
      for (let k = 0; k < 8; k++) { const j = f.n - k, a = bar - j; ctx.fillStyle = `rgba(255,200,120,${Math.max(0, 1 - a / 8)})`; ctx.fillRect(fx + (rnd(j, 3) - 0.5) * m * 0.05 + Math.sin(a + j) * m * 0.02, fy - m * 0.08 - a * m * 0.035, m * 0.005, m * 0.005); }
    };
    // first person out of the open tailgate at night: the fire, own boots
    const povGate = () => {
      camp();
      ctx.fillStyle = '#07060c';
      ctx.beginPath(); ctx.rect(-w, -h, w * 3, h * 3); ctx.roundRect(w * 0.08, h * 0.08, w * 0.84, h * 0.66, m * 0.04); ctx.fill('evenodd');
      for (const s of [-1, 1]) {
        const sw = Math.sin(Math.PI * bar / 2 + (s > 0 ? 0 : Math.PI)) * m * 0.02;
        ctx.fillStyle = '#2a1a14';
        ctx.beginPath(); ctx.ellipse(w * 0.5 + s * w * 0.1 + sw, h * 0.84, m * 0.05, m * 0.075, 0, 0, TAU); ctx.fill();
      }
    };
    // the storm in the mountains, from outside: switchbacks, the SUV's lights climbing
    const storm = () => {
      const flash = f.down > 0.75 && rnd(Math.floor(bar / 4), 4) < 0.5 ? 0.5 : 0;
      sky(['#141a33', '#2e3858', '#4b4f6a'], 5, 13);
      if (flash) { ctx.fillStyle = `rgba(200,210,240,${flash * 0.6})`; ctx.fillRect(-w, -h, w * 3, h * 3); }
      range(h * 0.5, h * 0.3, '#232842', 'rgba(70,80,110,0.7)', 7, 5);
      ctx.fillStyle = '#1a1f34';
      ctx.beginPath(); ctx.moveTo(-w, h * 2); ctx.lineTo(-w, h * 0.5); ctx.lineTo(w * 0.5, h * 0.3); ctx.lineTo(w * 2, h * 0.6); ctx.lineTo(w * 2, h * 2); ctx.fill();
      const zz = [[0.1, 0.95], [0.85, 0.82], [0.15, 0.68], [0.75, 0.55], [0.45, 0.4]];
      ctx.strokeStyle = '#3a3f58'; ctx.lineWidth = m * 0.012;
      ctx.beginPath(); zz.forEach(([x, y]) => ctx.lineTo(x * w, y * h)); ctx.stroke();
      const q = (t * 0.05 + 0.2) % 1, seg = Math.min(3, Math.floor(q * 4)), sq = q * 4 - seg;
      const cx = lerp(zz[seg][0], zz[seg + 1][0], sq) * w, cy = lerp(zz[seg][1], zz[seg + 1][1], sq) * h, dx = Math.sign(zz[seg + 1][0] - zz[seg][0]);
      glowAt(cx + dx * m * 0.06, cy, m * 0.12, 'rgba(255,240,200,0.5)');
      ctx.fillStyle = '#0a0c18'; ctx.fillRect(cx - m * 0.02, cy - m * 0.015, m * 0.04, m * 0.015);
      if (flash) { ctx.strokeStyle = 'rgba(240,240,255,0.9)'; ctx.lineWidth = m * 0.004; ctx.beginPath(); let x = w * rnd(Math.floor(bar / 4), 5), y = 0; ctx.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(k, Math.floor(bar / 4)) - 0.5) * m * 0.1; y += h * 0.06; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.strokeStyle = 'rgba(200,215,255,0.3)'; ctx.lineWidth = m * 0.002;
      for (let r = 0; r < 120; r++) { const x = rnd(r, 5) * w * 1.2, y = (rnd(r, 6) * h + t * m * 0.9) % h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - m * 0.01, y + m * 0.04); ctx.stroke(); }
    };
    // the city at night from an overlook; the ronin photographs it
    const city = (who = 'shoot') => {
      sky(['#0b1236', '#1d2a6a', '#5b3a6e'], 0);
      stars(60, 0.4, 7);
      for (let b = 0; b < 26; b++) {
        const bx = (b / 26) * w * 1.05, bw = w * 0.035, bh = h * (0.12 + rnd(b, 9) * 0.3);
        ctx.fillStyle = mix('#1a1f3e', '#2c2448', rnd(b, 10));
        ctx.fillRect(bx, h * 0.72 - bh, bw, bh);
        for (let n = 0; n < 30; n++) {
          if (rnd(b * 30 + n, 11) < 0.45) continue;
          const blink = rnd(b * 30 + n, 13) < 0.05 && (f.n + n) % 2 ? 0.3 : 1;
          ctx.fillStyle = rnd(b * 30 + n, 12) < 0.3 ? `rgba(255,210,122,${blink})` : `rgba(255,239,184,${blink})`;
          ctx.fillRect(bx + bw * (0.15 + (n % 3) * 0.28), h * 0.72 - bh + bh * (0.05 + Math.floor(n / 3) * 0.09), bw * 0.16, bh * 0.04);
        }
      }
      for (let k = 0; k < 6; k++) { const x = ((k / 6 + t * 0.03) % 1) * w; ctx.fillStyle = k % 2 ? '#ff5050' : '#fff0c0'; ctx.fillRect(x, h * 0.74, m * 0.006, m * 0.003); }
      const glowC = ctx.createLinearGradient(0, h * 0.5, 0, h * 0.75);
      glowC.addColorStop(0, 'rgba(255,190,120,0)'); glowC.addColorStop(1, 'rgba(255,190,120,0.35)');
      ctx.fillStyle = glowC; ctx.fillRect(-w, h * 0.5, w * 3, h * 0.25);
      ctx.fillStyle = '#0a0a14';
      ctx.beginPath(); ctx.moveTo(-w, h * 2); ctx.lineTo(-w, h * 0.8); ctx.quadraticCurveTo(w * 0.25, h * 0.74, w * 0.42, h * 0.84); ctx.lineTo(w * 0.5, h * 2); ctx.fill();
      if (who === 'shoot') shooter(ctx, w * 0.26, h * 0.775, m * 0.05, '#0a0a14', { dir: 1, flash: f.down * 0.9 });
    };
    // first person through the viewfinder; the shutter fires on the bar
    const finder = (scene) => {
      ctx.save();
      ctx.translate(Math.sin(t * 1.3) * m * 0.03, Math.sin(t * 0.9) * m * 0.02); // handheld
      scene();
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,245,220,0.9)'; ctx.lineWidth = m * 0.004;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const cx = w * 0.5 + sx * w * 0.36, cy = h * 0.5 + sy * h * 0.34;
        ctx.beginPath(); ctx.moveTo(cx - sx * m * 0.07, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy - sy * m * 0.07); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(w * 0.5 - m * 0.03, h * 0.5); ctx.lineTo(w * 0.5 + m * 0.03, h * 0.5); ctx.moveTo(w * 0.5, h * 0.5 - m * 0.03); ctx.lineTo(w * 0.5, h * 0.5 + m * 0.03); ctx.stroke();
      ctx.fillStyle = '#07040a';
      ctx.beginPath(); ctx.rect(-w, -h, w * 3, h * 3); ctx.roundRect(w * 0.08, h * 0.08, w * 0.84, h * 0.84, m * 0.06); ctx.fill('evenodd');
      if (f.down > 0.9) { ctx.fillStyle = 'rgba(7,4,10,0.5)'; ctx.fillRect(-w, -h, w * 3, h * 3); }
    };
    // broken down in the desert at night: hood up, the hazards blinking on the beat
    const desert = (close = false) => {
      sky(['#05060f', '#141a3a', '#2a2040'], 0);
      stars(120, 0.7, 11);
      ctx.fillStyle = '#efe6c8'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.2, m * 0.05, 0, TAU); ctx.fill();
      glowAt(w * 0.78, h * 0.2, m * 0.2, 'rgba(240,230,200,0.3)');
      range(h * 0.7, h * 0.06, '#120f1c', 'rgba(30,30,60,0.3)', 4, 3);
      ctx.fillStyle = '#1a1520'; ctx.fillRect(-w, h * 0.7, w * 3, h * 2);
      for (let k = 0; k < 3; k++) { const x = w * (0.1 + k * 0.38); ctx.fillStyle = '#0e0c14'; ctx.fillRect(x, h * 0.6, m * 0.015, h * 0.12); ctx.fillRect(x - m * 0.03, h * 0.63, m * 0.03, m * 0.01); ctx.fillRect(x - m * 0.03, h * 0.6, m * 0.008, m * 0.04); }
      const sx = w * 0.48, sy = h * 0.84, s = m * 0.045;
      suv(ctx, sx, sy, s, '#0c0a14', { dir: 1, glass: '#2a2040' });
      ctx.fillStyle = '#0c0a14'; ctx.save(); ctx.translate(sx + s * 4.3, sy - s * 2.2); ctx.rotate(-0.9); ctx.fillRect(0, -s * 0.1, s * 2, s * 0.2); ctx.restore(); // the hood, up
      const haz = (f.n % 2 === 0 ? 1 : 0.15) * (0.4 + 0.6 * beat);
      for (const x of [sx - s * 4.5, sx + s * 4.5]) { glowAt(x, sy - s * 2, m * 0.08 * (0.5 + haz), `rgba(255,150,40,${haz})`); glowAt(x, sy, m * 0.3, `rgba(255,140,40,${0.25 * haz})`); }
      glowAt(w * (0.5 + 0.4 * Math.sin(t * 0.21)), h * 0.72, m * 0.5, `rgba(120,110,170,${0.12 + 0.06 * Math.sin(t * 0.9)})`); // moonlit cloud shadow drifting
      ctx.save(); ctx.translate(sx - s * 2.5, sy + s * 0.1); ctx.rotate(-0.15 + Math.sin(t * 0.3) * 0.03); ctx.scale(1, 0.7); walker(ctx, 0, 0, s * 0.9, '#0c0a14'); ctx.restore();
      if (close) for (let k = 0; k < 4; k++) { const a = (t * 0.2 + k / 4) % 1; ctx.fillStyle = `rgba(200,190,220,${0.3 * (1 - a)})`; ctx.beginPath(); ctx.arc(sx + s * 4 + a * m * 0.05, sy - s * 3 - a * m * 0.2, m * (0.01 + a * 0.04), 0, TAU); ctx.fill(); } // steam from the engine
    };
    // first person: lying on the hood, the sky full of stars, a satellite crawling
    const povSkyNight = () => {
      sky(['#03040c', '#0c1230', '#1d1a3a'], 0);
      stars(220, 1, 21);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = 'rgba(200,190,255,0.07)'; ctx.beginPath(); ctx.ellipse(w * (0.5 + Math.sin(t * 0.05) * 0.1), h * 0.35, w * (0.9 - k * 0.2), m * (0.16 - k * 0.04), -0.35, 0, TAU); ctx.fill(); }
      { // a falling star every bar
        const j = Math.floor(bar / 4), q = (bar / 4) % 1, x = w * (0.2 + rnd(j, 10) * 0.7), y = h * (0.05 + rnd(j, 11) * 0.35);
        const a = Math.min(1, q * 4), l = m * 0.3;
        ctx.strokeStyle = `rgba(255,250,230,${0.9 * (1 - q)})`; ctx.lineWidth = m * 0.004;
        ctx.beginPath(); ctx.moveTo(x - l * a, y + l * 0.4 * a); ctx.lineTo(x - l * Math.max(0, a - 0.4), y + l * 0.4 * Math.max(0, a - 0.4)); ctx.stroke();
      }
      const haz = f.n % 2 === 0 ? beat : 0.1;
      ctx.fillStyle = mix('#0c0a14', '#5a3014', haz * 0.8); ctx.beginPath(); ctx.ellipse(w * 0.5, h * 1.0, w * 0.8, h * 0.3, 0, 0, TAU); ctx.fill(); // the hood, lit by the hazards
      glowAt(w * 0.5, h * 0.95, m * 0.9, `rgba(255,140,40,${0.45 * haz})`);
      for (const s of [-1, 1]) { ctx.fillStyle = '#14101a'; ctx.beginPath(); ctx.ellipse(w * 0.5 + s * w * 0.12 + Math.sin(t * 0.7 + s) * m * 0.01, h * 0.8, m * 0.07, m * 0.1, s * 0.15, 0, TAU); ctx.fill(); }
    };
    // dawn: the SUV climbing a ridge road into a rising sun
    const dawn = (q) => {
      sky(['#3a3a7a', '#e07a6a', '#ffd08a'], 6, 5);
      const sy = h * lerp(0.62, 0.38, q);
      glowAt(w * 0.66, sy, m * (0.45 + 0.03 * beat), 'rgba(255,240,190,0.9)');
      ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(w * 0.66, sy, m * 0.07, 0, TAU); ctx.fill();
      for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU + t * 0.05; ctx.strokeStyle = `rgba(255,230,170,${0.15 + 0.1 * beat})`; ctx.lineWidth = m * 0.03; ctx.beginPath(); ctx.moveTo(w * 0.66 + Math.cos(a) * m * 0.12, sy + Math.sin(a) * m * 0.12); ctx.lineTo(w * 0.66 + Math.cos(a) * m * 0.9, sy + Math.sin(a) * m * 0.9); ctx.stroke(); }
      range(h * 0.66, h * 0.22, '#4a3550', 'rgba(255,190,140,0.5)', 3, 5);
      ctx.fillStyle = '#2a1e30';
      ctx.beginPath(); ctx.moveTo(-w, h * 2); ctx.lineTo(-w, h * 1.0); ctx.lineTo(w * 1.2, h * 0.62); ctx.lineTo(w * 2, h * 0.62); ctx.lineTo(w * 2, h * 2); ctx.fill();
      const x = lerp(0.1, 0.85, (q + bar * 0.004) % 1);
      ctx.save(); ctx.translate(w * x, h * (1.0 - (x + 1) / 2.2 * 0.38 + 0.03)); ctx.rotate(-0.2);
      suv(ctx, 0, -(1 - bb) * m * 0.004, m * 0.035, '#140c14', { dir: 1, glass: '#e07a6a', spin: -bar * 3 });
      ctx.restore();
    };
    // the coast at sunset: the ronin beside the SUV, a long shadow, looking out
    const coast = () => {
      sky(['#3b2a6e', '#d4507a', '#ffb25a', '#ffe6a0'], 5, 21);
      const sunY = h * 0.55;
      glowAt(w * 0.68, sunY, m * 0.3, 'rgba(255,220,150,0.9)');
      ctx.fillStyle = '#2b4f86'; ctx.fillRect(-w, h * 0.62, w * 3, h * 0.14);
      ctx.fillStyle = 'rgba(255,220,150,0.6)';
      for (let n = 0; n < 12; n++) ctx.fillRect(w * 0.68 - m * (0.02 + rnd(n, 13) * 0.08) + Math.sin(t + n) * m * 0.01, h * (0.63 + n * 0.01), m * (0.04 + rnd(n, 14) * 0.16) * (0.8 + 0.2 * (n % 2 ? beat : 1)), m * 0.004);
      ctx.fillStyle = '#2a1a1e';
      ctx.beginPath(); ctx.moveTo(-w, h * 2); ctx.lineTo(-w, h * 0.76); ctx.quadraticCurveTo(w * 0.5, h * 0.72, w * 2, h * 0.8); ctx.lineTo(w * 2, h * 2); ctx.fill();
      suv(ctx, w * 0.3, h * 0.76, m * 0.04, '#140c10', { dir: 1, glass: '#d4507a' });
      walker(ctx, w * 0.52, h * 0.765, m * 0.05, '#140c10');
      ctx.fillStyle = 'rgba(20,12,16,0.5)';
      ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.77); ctx.lineTo(w * 0.53, h * 0.77); ctx.lineTo(w * 0.2, h * 0.92); ctx.lineTo(w * 0.12, h * 0.92); ctx.fill();
      for (let k = 0; k < 3; k++) { const x = ((t * 0.02 + k * 0.3) % 1.2) * w, y = h * (0.25 + k * 0.05) + Math.sin(t * 3 + k) * m * 0.01; ctx.strokeStyle = '#2a1a1e'; ctx.lineWidth = m * 0.003; ctx.beginPath(); ctx.moveTo(x - m * 0.015, y); ctx.lineTo(x, y + m * 0.006 * (1 - bb)); ctx.lineTo(x + m * 0.015, y); ctx.stroke(); }
    };

    const W = w / 2, H = h / 2, C = (k) => fr % k;

    if (ch === 0) {
      view(W, H, 1 + u * 0.06, () => {
        sky(['#3a6fb5', '#9cc7e6', '#ffe0b0'], 6, 1);
        range(h * 0.62, h * 0.22, '#6f7fa8', 'rgba(255,225,190,0.6)', 1);
        range(h * 0.72, h * 0.12, '#3f7a4a', 'rgba(255,225,190,0.35)', 3, 9);
        ctx.fillStyle = '#5f9a4a'; ctx.fillRect(-w, h * 0.75, w * 3, h * 2);
        curtain(smooth(0.05, 0.9, u));
      });
    }
    if (ch === 1) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.04 * ev.u, () => { stage('stand'); curtain(0.85); });
      if (k === 1) view(W, h * 0.68, 2.4 - 0.2 * ev.u, () => stage('stand'));
      if (k === 2) view(W, H, 1.04, povStage);
    }
    if (ch === 2) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.04 * ev.u, () => farm(ev.u * 0.6 + 0.1));
      if (k === 1) view(W, H, 1.02, () => povWheel('farm'), Math.sin(t * 0.5) * 0.015);
      if (k === 2) view(W, H, 1.02, () => finder(() => farm(0, false)));
    }
    if (ch === 3) {
      const k = C(3);
      if (k === 0) view(W, H, 1.03, () => plain());
      if (k === 1) view(W, H, 1.02, () => povWheel('plain'), Math.sin(t * 0.5) * 0.015);
      if (k === 2) view(W, H, 1.05 + 0.1 * ev.u, () => aerial(ev.u));
    }
    if (ch === 4) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.04 * ev.u, camp);
      if (k === 1) view(w * 0.5, h * 0.76, 2.4, camp);
      if (k === 2) view(W, H, 1.02, povGate);
    }
    if (ch === 5) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02, () => povWheel('storm'), Math.sin(t * 0.5) * 0.02);
      if (k === 1) view(W, H, 1.04 + 0.05 * ev.u, storm);
      if (k === 2) view(w * 0.5, h * 0.55, 1.8, storm);
    }
    if (ch === 6) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.04 * ev.u, () => city());
      if (k === 1) view(W, H, 1.02, () => finder(() => city('none')));
      if (k === 2) view(w * 0.3, h * 0.66, 2.6, () => city());
    }
    if (ch === 7) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.05 * ev.u, () => desert());
      if (k === 1) view(w * 0.44, h * 0.74, 2.2, () => desert(true));
      if (k === 2) view(W, H, 1.04, povSkyNight, Math.sin(t * 0.4) * 0.06);
    }
    if (ch === 8) {
      const k = C(3);
      if (k === 0) view(W, H, 1.02 + 0.04 * ev.u, () => dawn(u));
      if (k === 1) view(W, H, 1.02, () => povWheel('dawn'), Math.sin(t * 0.5) * 0.015);
      if (k === 2) view(W, H, 1.05, () => coast());
    }
    if (ch === 9) {
      // the swell: the whole road flashes past between the lights
      const reel = [
        () => view(W, H, 1.02, () => stage('raise', 0, 2)),
        () => view(W, H, 1.06, () => farm(0.3)),
        () => view(W, h * 0.68, 2.2, () => stage('raise', 0, 2)),
        () => view(W, H, 1.04, () => plain()),
        () => view(W, H, 1.04, povStage),
        () => view(W, H, 1.04, storm),
        () => view(W, H, 1.02, () => stage('raise', 0, 2)),
        () => view(W, H, 1.04, () => city()),
        () => view(w * 0.5, h * 0.76, 2.2, camp),
        () => view(W, H, 1.04, () => coast()),
        () => view(W, h * 0.68, 2.4, () => stage('raise', 0, 2)),
        () => view(W, H, 1.04, () => dawn(1)),
      ];
      reel[C(reel.length)]();
      // a gilt frame closes in on each memory, the stage opens wide
      if (C(2) === 1) { ctx.strokeStyle = GILT; ctx.lineWidth = m * 0.02; ctx.strokeRect(m * 0.03, m * 0.03, w - m * 0.06, h - m * 0.06); }
    }
    if (ch === 10) {
      const k = u < 0.75 ? C(2) : 0;
      if (k === 0) view(W, H, 1.02, () => { stage('bow', u); curtain(1 - smooth(0.55, 0.98, u)); });
      if (k === 1) view(W, h * 0.66, 2.2, () => stage('bow', u));
    }

    // on a phrase change: a gilt-edged iris sweeps across, like the next painted flat sliding in
    if (ch > 0 && since < 1.5 && ev.i > 0 && (ev.i * cad) % 32 === 0) {
      const q = 0.2 + 0.8 * smooth(0, 1.5, since);
      ctx.fillStyle = VELVET_D;
      ctx.fillRect(w * q * 1.1 - w * 0.1, 0, w, h);
      ctx.fillStyle = GILT;
      ctx.fillRect(w * q * 1.1 - w * 0.1 - m * 0.012, 0, m * 0.012, h);
    }
  },
};
