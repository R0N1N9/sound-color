// In My Life — Jake Shimabukuro. Tender nostalgia, played on four strings:
// the places and people you remember, the ones gone and the ones still here,
// and a quiet thank-you to all of them.
// STYLE: an aloha print. Flat hibiscus, palms and waves in indigo, coral and
// leaf green on cream, laid out like shirt fabric; the pattern drifts, and a
// band of the print is pulled across the frame like cloth between angles.
// STORY: strumming on the SUV's tailgate at the beach at dusk; a stack of old
// photographs opens two memories (the coast road with the windows down, a
// bonfire where friends danced). Walking the shore, those friends fade into
// the print; alone on the tailgate in the rain, the ukulele goes quiet. Then
// someone still here comes down the sand. They dance, take the sunset's
// picture together, and the whole life folds into one repeating pattern.
//   0 the print drifting (title)    1 tailgate, dusk, a small ukulele
//   2 the photographs in their hands   3 remembered: the coast road
//   4 remembered: the bonfire dance    5 the shore: friends fade into flowers
//   6 alone in the rain                7 someone still here
//   8 sunset: dancing, the photograph (climax)   9 one repeating pattern
import { rnd, mix, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.6, 0.7, 0.86];
const HEAT = [0.3, 0.4, 0.45, 0.6, 0.7, 0.5, 0.35, 0.6, 1, 0.4];
const RUN = [8, 8, 8, 8, 4, 8, 8, 8, 4, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });
const SEA = '#5577a8', DUSK = '#6a4a78', CREAM = '#f4ecd8', INDIGO = '#1f2d5c', CORAL = '#e8734a', LEAF = '#3f8a5a', SAND = '#e9cf9a', NIGHT = '#13203f', SKIN = '#c9956c';

export default {
  kind: '2d',
  look: { fg: '#fff8ea', accent: '#e8734a', scrim: '#1f2d5c' },
  style: { fps: 12, overlay: 'felt', type: 'serif', kick: 0.5 },
  acts: [
    act(1, 'Some places stay with you longer than you stayed in them.'),
    act(2, 'Every picture is a door you can still open.'),
    act(3, 'A road you drove with the windows down.'),
    act(4, 'A night of fire and friends and bad dancing.'),
    act(5, 'Some of them have gone on ahead. You loved them all the same.'),
    act(6, 'Some evenings the strings go quiet.'),
    act(7, 'And some are still right here.'),
    act(8, 'Watching the same sun, in the same picture.'),
    act(9, 'All of it, one pattern. You would wear it again.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
    const run = every(f, RUN[ch]);
    const k = run.i, ru = run.u, since = bar - k * RUN[ch];
    const bob = bounce(f), step = 1 - bob;

    const hibiscus = (x, y, r, rot, col, centre = CREAM) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      for (let q = 0; q < 5; q++) {
        ctx.rotate(TAU / 5);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.6, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = centre;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    const palm = (x, y, s, col, lean = 0.15, wind = 0) => {
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = s * 0.08;
      ctx.lineCap = 'round';
      const tx = x + s * lean * 3, ty = y - s * 2.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + s * lean, y - s * 1.4, tx, ty);
      ctx.stroke();
      for (let q = 0; q < 7; q++) {
        const a = -Math.PI + (q / 6) * Math.PI + Math.sin(t * 1.2 + q) * 0.05 + wind;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(tx + Math.cos(a) * s * 0.7, ty + Math.sin(a) * s * 0.7 - s * 0.2, tx + Math.cos(a) * s * 1.2, ty + Math.sin(a) * s * 0.6 + s * 0.3);
        ctx.lineTo(tx + Math.cos(a) * s * 1.0, ty + Math.sin(a) * s * 0.6 + s * 0.2);
        ctx.fill();
      }
    };
    const waves = (y, col, amp, n = 9, speed = 1.3) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let q = 0; q <= n * 8; q++) {
        const x = (q / (n * 8)) * w, ph = x / w * n * TAU + t * speed;
        ctx.lineTo(x, y + Math.sin(ph) * amp - Math.max(0, Math.sin(ph - 0.8)) * amp * 0.8);
      }
      ctx.lineTo(w, h);
      ctx.fill();
    };
    const fabric = (bg, scale = 1, alpha = 1, drift = 1) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = alpha;
      const tile = m * 0.3 * scale, ox = (t * m * 0.03 * drift) % tile, oy = (t * m * 0.018 * drift) % tile;
      for (let y = -1; y < h / tile + 1; y++) for (let x = -1; x < w / tile + 1; x++) {
        const cx = x * tile + ox + (y % 2) * tile * 0.5, cy = y * tile + oy;
        palm(cx + tile * 0.25, cy + tile * 0.9, tile * 0.22, LEAF, 0.1);
        hibiscus(cx + tile * 0.6, cy + tile * 0.35, tile * 0.18 * (1 + 0.08 * beat), (x + y) * 0.7 + t * 0.15, CORAL);
        hibiscus(cx + tile * 0.15, cy + tile * 0.2, tile * 0.1, (x - y) * 0.9, CREAM, CORAL);
      }
      ctx.globalAlpha = 1;
    };
    const sky = (top, low, hor = h * 0.6) => {
      const g = ctx.createLinearGradient(0, 0, 0, hor);
      g.addColorStop(0, top);
      g.addColorStop(1, low);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };
    const uke = (x, y, s, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = CORAL;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.72, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-s * 0.9, 0, s * 0.75, s * 0.6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = INDIGO;
      ctx.beginPath();
      ctx.arc(-s * 0.35, 0, s * 0.22, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8a4a2a';
      ctx.fillRect(s * 0.2, -s * 0.1, s * 2.4, s * 0.2);
      ctx.restore();
    };
    const petals = (n, a, seed = 0, col = CORAL) => {
      for (let q = 0; q < n; q++) {
        const life = (t * (0.12 + 0.08 * rnd(q, seed + 1)) + rnd(q, seed + 2)) % 1;
        hibiscus(w * (rnd(q, seed + 3) + Math.sin(t * 0.7 + q) * 0.05), h * (life * 1.1 - 0.05), m * 0.018 * (1 + 0.3 * beat), t + q, q % 3 ? col : CREAM, INDIGO);
        if (a <= 0) break;
      }
    };
    const c = (n) => k % n;

    ctx.save();
    const zoom = 1 + 0.07 * ru * (0.4 + heat) + 0.015 * beat * heat;
    ctx.translate(w / 2 + Math.sin(t * 0.3) * m * 0.02, h / 2 + step * m * 0.005 * heat);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    if (ch === 0) {
      if (c(2) === 0) fabric(INDIGO);
      else {
        fabric(CREAM, 1.8, 1, 0.6);
        hibiscus(w * 0.5, h * 0.5, m * (0.25 + 0.03 * beat), t * 0.2, CORAL, INDIGO);
      }
    }

    if (ch === 1) {
      const a = c(3);
      if (a === 0) {
        sky(mix(CORAL, INDIGO, 0.3), mix(CORAL, CREAM, 0.4));
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(w * 0.72, h * 0.5, m * 0.13, Math.PI, TAU);
        ctx.fill();
        waves(h * 0.52, SEA, m * 0.012);
        ctx.fillStyle = SAND;
        ctx.fillRect(0, h * 0.7, w, h * 0.3);
        palm(w * 0.1, h * 0.72, m * 0.12, LEAF);
        palm(w * 0.9, h * 0.74, m * 0.09, LEAF, -0.15);
        suv(ctx, w * 0.42, h * 0.84, m * 0.065, INDIGO, { dir: -1, glass: mix(CORAL, CREAM, 0.6), open: 1 });
        const sx = w * 0.42 + m * 0.065 * 4.6, sy = h * 0.84 - m * 0.065 * 1.3;
        walker(ctx, sx, sy - step * m * 0.004, m * 0.065, NIGHT);
        uke(sx + m * 0.02, sy - m * 0.07, m * 0.02, -0.5 + 0.05 * beat);
        for (let q = 0; q < 6; q++) {
          const life = ((bar / 2 + q / 6) % 1);
          hibiscus(sx + m * (0.05 + life * 0.15), sy - m * (0.1 + life * 0.25), m * 0.012 * (1 - life), q, CREAM, CORAL);
        }
      } else if (a === 1) {
        // first person: looking down at their own hands on the ukulele; the strings shiver on each strum
        fabric(mix(INDIGO, '#000000', 0.3), 1.2, 0.25);
        uke(w * 0.62, h * 0.62, m * 0.22, -0.25);
        ctx.save();
        ctx.translate(w * 0.62, h * 0.62);
        ctx.rotate(-0.25);
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 1.5;
        for (let s2 = 0; s2 < 4; s2++) {
          const vib = Math.sin(t * 50 + s2) * beat * m * 0.006;
          ctx.beginPath();
          ctx.moveTo(-m * 0.3, (s2 - 1.5) * m * 0.018 + vib);
          ctx.lineTo(m * 0.58, (s2 - 1.5) * m * 0.018 - vib);
          ctx.stroke();
        }
        ctx.restore();
        const strum = Math.sin(bar * Math.PI) * m * 0.05;
        ctx.fillStyle = SKIN;
        ctx.beginPath();
        ctx.ellipse(w * 0.55, h * 0.58 + strum, m * 0.05, m * 0.07, 0.4, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(w * 0.92, h * 0.5, m * 0.045, m * 0.06, -0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INDIGO;
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.62 + strum);
        ctx.lineTo(w * 0.2, h);
        ctx.lineTo(w * 0.45, h);
        ctx.fill();
      } else {
        // the tailgate and palms close, the sky going pink, the sea breathing behind
        sky(mix(INDIGO, CORAL, 0.5), mix(CORAL, CREAM, 0.6), h * 0.5);
        waves(h * 0.48, INDIGO, m * 0.015, 7, 2);
        palm(w * 0.2, h * 1.05, m * 0.2, NIGHT, 0.12, Math.sin(t * 0.8) * 0.1);
        suv(ctx, w * 0.75, h * 1.1, m * 0.16, INDIGO, { dir: -1, glass: mix(CORAL, CREAM, 0.5), open: 1 });
        for (let q = 0; q < 5; q++) {
          const life = ((bar / 4 + q / 5) % 1);
          hibiscus(w * (0.5 - life * 0.2), h * (0.5 - life * 0.3), m * 0.02 * (1 - life), q, CREAM, CORAL);
        }
      }
    }

    if (ch === 2) {
      const a = c(3);
      const scenes = [
        (x, y, pw, ph) => { ctx.fillStyle = SAND; ctx.fillRect(x, y + ph * 0.6, pw, ph * 0.4); ctx.fillStyle = mix(CORAL, CREAM, 0.5); ctx.fillRect(x, y, pw, ph * 0.6); palm(x + pw * 0.3, y + ph * 0.75, pw * 0.1, LEAF); },
        (x, y, pw, ph) => { ctx.fillStyle = '#8fb4c9'; ctx.fillRect(x, y, pw, ph); walker(ctx, x + pw * 0.35, y + ph * 0.9, pw * 0.08, INDIGO); walker(ctx, x + pw * 0.55, y + ph * 0.9, pw * 0.075, CORAL); },
        (x, y, pw, ph) => { ctx.fillStyle = CREAM; ctx.fillRect(x, y, pw, ph); suv(ctx, x + pw * 0.5, y + ph * 0.85, pw * 0.05, INDIGO, { glass: CORAL }); },
        (x, y, pw, ph) => { ctx.fillStyle = NIGHT; ctx.fillRect(x, y, pw, ph); ctx.fillStyle = CORAL; ctx.beginPath(); ctx.arc(x + pw * 0.5, y + ph * 0.75, pw * 0.08, 0, TAU); ctx.fill(); for (let q = 0; q < 3; q++) walker(ctx, x + pw * (0.25 + q * 0.25), y + ph * 0.9, pw * 0.05, LEAF); },
      ];
      if (a === 0 || a === 2) {
        // their own hands, flipping one photograph a beat
        fabric(mix(INDIGO, '#000000', 0.2), 1.4, 0.35);
        const flip = Math.floor(bar), turn = smooth(0.6, 1, bar % 1);
        const pw = m * 0.62, ph = pw * 0.72, y = h * 0.26;
        for (let q = 2; q >= 0; q--) {
          ctx.save();
          ctx.translate(w * 0.5, y + ph / 2);
          ctx.rotate((rnd(flip + q, 3) - 0.5) * 0.12 + (q === 0 ? -turn * 0.6 : 0));
          ctx.translate(q === 0 ? -turn * w * 0.5 : 0, q * m * 0.01);
          ctx.fillStyle = '#fffaf0';
          ctx.fillRect(-pw / 2 - m * 0.02, -ph / 2 - m * 0.02, pw + m * 0.04, ph + m * 0.07);
          scenes[(flip + q) % scenes.length](-pw / 2, -ph / 2, pw, ph);
          ctx.restore();
        }
        for (const d of [-1, 1]) {
          ctx.fillStyle = SKIN;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * pw * 0.48, y + ph * 1.02, m * 0.035, m * 0.06, d * 0.4, 0, TAU);
          ctx.fill();
          ctx.fillStyle = INDIGO;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + d * pw * 0.45, y + ph * 1.08);
          ctx.lineTo(w * 0.5 + d * w * 0.45, h);
          ctx.lineTo(w * 0.5 + d * pw * 0.25, h);
          ctx.fill();
        }
      } else {
        // the reverse: the ronin on the tailgate, head bowed over the stack, lantern swinging
        ctx.fillStyle = NIGHT;
        ctx.fillRect(0, 0, w, h);
        for (let q = 0; q < 40; q++) {
          ctx.fillStyle = `rgba(244,236,216,${0.3 + 0.4 * rnd(q, Math.floor(bar / 2))})`;
          ctx.fillRect(rnd(q, 5) * w, rnd(q, 6) * h * 0.5, 2, 2);
        }
        ctx.fillStyle = '#f7e6c4';
        ctx.beginPath();
        ctx.arc(w * 0.35 + m * 0.09 * 4.6, h * 0.5, m * 0.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = mix(SAND, NIGHT, 0.5);
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
        suv(ctx, w * 0.35, h * 0.86, m * 0.09, INDIGO, { dir: -1, glass: mix(CORAL, NIGHT, 0.5), open: 1 });
        const sx = w * 0.35 + m * 0.09 * 4.6, sy = h * 0.86 - m * 0.09 * 1.3;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(0.15);
        walker(ctx, 0, 0, m * 0.08, NIGHT);
        ctx.restore();
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(sx + m * 0.05, sy - m * 0.1, m * 0.05, m * 0.04);
        const sw = Math.sin(bar * Math.PI * 0.5) * 0.3;
        const lx = sx - m * 0.15 + Math.sin(sw) * m * 0.08, ly = sy - m * 0.3 + Math.cos(sw) * m * 0.08;
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, m * 0.35);
        g.addColorStop(0, 'rgba(255,213,154,0.6)');
        g.addColorStop(1, 'rgba(255,213,154,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffd59a';
        ctx.beginPath();
        ctx.arc(lx, ly, m * 0.015, 0, TAU);
        ctx.fill();
      }
    }

    if (ch === 3) {
      // remembered: the coast road, windows down
      const a = c(3);
      if (a === 0) {
        // out of the side window: palms whipping past on the beat, the sea flickering behind
        sky('#9fc6d6', CREAM, h * 0.4);
        waves(h * 0.42, INDIGO, m * 0.01, 14, 6);
        ctx.fillStyle = SAND;
        ctx.fillRect(0, h * 0.6, w, h * 0.4);
        for (let q = 0; q < 5; q++) {
          const x = w * 1.3 - (((bar / 2 + q / 5) % 1) * w * 1.8);
          palm(x, h * 0.9, m * 0.2, LEAF, 0.1, 0.2);
        }
        ctx.fillStyle = INDIGO;
        ctx.fillRect(0, 0, w, h * 0.12);
        ctx.fillRect(0, h * 0.82, w, h * 0.18);
        ctx.fillRect(0, 0, w * 0.06, h);
        ctx.fillStyle = SKIN; // an arm out in the air
        ctx.beginPath();
        ctx.ellipse(w * 0.35, h * 0.8 - step * m * 0.03, m * 0.18, m * 0.04, -0.1 - 0.1 * step, 0, TAU);
        ctx.fill();
      } else if (a === 1) {
        // wide: the SUV small on the cliff road, the whole coast drawn like the shirt
        sky('#8fb4c9', CREAM, h * 0.5);
        ctx.fillStyle = LEAF;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.55);
        for (let q = 0; q <= 10; q++) ctx.lineTo(w * q / 10, h * (0.45 + 0.08 * Math.sin(q * 1.3)));
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.fill();
        waves(h * 0.78, INDIGO, m * 0.012, 9, 1.6);
        const x = lerp(w * 0.1, w * 0.9, ru);
        suv(ctx, x, h * (0.5 + 0.08 * Math.sin(x / w * 13)) - step * m * 0.003, m * 0.025, CORAL, { glass: CREAM, spin: -bar * 3 });
        for (let q = 0; q < 5; q++) hibiscus(w * (0.1 + q * 0.2), h * 0.62, m * 0.025, t * 0.3 + q, CORAL, CREAM);
      } else {
        // the wing mirror: the road unspooling behind, a palm swinging through on the bar
        sky(CORAL, CREAM, h);
        ctx.fillStyle = INDIGO;
        ctx.beginPath();
        ctx.ellipse(w * 0.55, h * 0.5, m * 0.36, m * 0.26, -0.05, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(w * 0.55, h * 0.5, m * 0.33, m * 0.23, -0.05, 0, TAU);
        ctx.clip();
        sky('#9fc6d6', CREAM, h * 0.5);
        waves(h * 0.48, INDIGO, m * 0.01, 10, 4);
        ctx.fillStyle = '#7a7466';
        ctx.beginPath();
        ctx.moveTo(w * 0.3, h * 0.8);
        ctx.lineTo(w * 0.55, h * 0.5);
        ctx.lineTo(w * 0.6, h * 0.5);
        ctx.lineTo(w * 0.7, h * 0.8);
        ctx.fill();
        palm(w * (0.4 + ((bar / 4) % 1) * 0.4), h * 0.75, m * 0.08 * (1 - (bar / 4) % 1 + 0.3), LEAF);
        ctx.restore();
        ctx.fillStyle = INDIGO;
        ctx.fillRect(0, h * 0.45, w * 0.22, m * 0.04);
      }
    }

    if (ch === 4) {
      // remembered: the bonfire, friends dancing, the fire jumping on the beat
      const a = c(4);
      const fire = (x, y, s) => {
        for (let q = 0; q < 6; q++) {
          const fl = s * (0.6 + 0.6 * beat * rnd(q, Math.floor(bar)) + 0.2 * Math.sin(t * 9 + q));
          ctx.fillStyle = q % 2 ? CORAL : '#ffd59a';
          ctx.beginPath();
          ctx.moveTo(x + (q - 2.5) * s * 0.18 - s * 0.15, y);
          ctx.quadraticCurveTo(x + (q - 2.5) * s * 0.18, y - fl * 1.8, x + (q - 2.5) * s * 0.18 + s * 0.15, y);
          ctx.fill();
        }
        for (let q = 0; q < 10; q++) {
          const life = (t * 0.6 + rnd(q, 7)) % 1;
          ctx.fillStyle = `rgba(255,213,154,${1 - life})`;
          ctx.fillRect(x + Math.sin(t * 3 + q) * s * 0.5, y - s * 1.5 - life * s * 4, 2, 2);
        }
      };
      if (a === 0) {
        sky('#2b2348', '#b0584a', h * 0.75);
        ctx.fillStyle = mix(SAND, NIGHT, 0.6);
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        const g = ctx.createRadialGradient(w * 0.5, h * 0.75, 0, w * 0.5, h * 0.75, m * 0.6);
        g.addColorStop(0, `rgba(232,115,74,${0.45 + 0.2 * beat})`);
        g.addColorStop(1, 'rgba(232,115,74,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        fire(w * 0.5, h * 0.8, m * 0.06);
        for (let q = 0; q < 5; q++) dancer(ctx, w * (0.15 + q * 0.175 + (q > 1 ? 0.05 : 0)), h * 0.85, m * 0.055, ['#0b1020', '#123a24', '#3a1d2a', '#0b1020', '#123a24'][q], bar + q * 0.5);
      } else if (a === 1) {
        // their own feet in the sand, kicking it up a beat at a time
        ctx.fillStyle = mix(SAND, NIGHT, 0.45);
        ctx.fillRect(0, 0, w, h);
        const g = ctx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, m);
        g.addColorStop(0, 'rgba(232,115,74,0.5)');
        g.addColorStop(1, 'rgba(232,115,74,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (const d of [-1, 1]) {
          const up = (Math.floor(bar) % 2 === (d > 0 ? 0 : 1)) ? step : 0;
          ctx.fillStyle = NIGHT;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.14, h * 0.72 - up * m * 0.06, m * 0.06, m * 0.13, d * 0.2, 0, TAU);
          ctx.fill();
          for (let q = 0; q < 6; q++) {
            ctx.fillStyle = `rgba(233,207,154,${up * 0.8})`;
            ctx.fillRect(w * 0.5 + d * m * (0.1 + rnd(q, 9) * 0.15), h * (0.85 - up * rnd(q, 10) * 0.2), 3, 3);
          }
        }
        ctx.fillStyle = INDIGO;
        ctx.beginPath();
        ctx.moveTo(w * 0.2, 0); ctx.lineTo(w * 0.8, 0); ctx.lineTo(w * 0.7, h * 0.4); ctx.lineTo(w * 0.3, h * 0.4);
        ctx.fill();
      } else if (a === 2) {
        // close on the fire, the friends' shadows dancing over it
        ctx.fillStyle = '#2a1830';
        ctx.fillRect(0, 0, w, h);
        fire(w * 0.5, h * 0.95, m * 0.22);
        for (let q = 0; q < 3; q++) dancer(ctx, w * (0.2 + q * 0.3), h * 0.95, m * 0.1, 'rgba(19,32,63,0.8)', bar + q);
      } else {
        // a print of that night: one of the friends mid-laugh, coral on cream
        fabric(CREAM, 0.9, 0.5);
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(w * 0.25, h * 0.12, w * 0.5, h * 0.74);
        ctx.fillStyle = NIGHT;
        ctx.fillRect(w * 0.28, h * 0.16, w * 0.44, h * 0.56);
        fire(w * 0.5, h * 0.7, m * 0.05);
        dancer(ctx, w * 0.4, h * 0.7, m * 0.06, CORAL, bar);
        dancer(ctx, w * 0.6, h * 0.7, m * 0.06, LEAF, bar + 1);
      }
    }

    if (ch === 5) {
      // the shore at noon: walking past old friends standing in the surf, each fading into flowers
      const a = c(3);
      if (a === 0) {
        sky('#9fc6d6', CREAM, h * 0.55);
        waves(h * 0.55, SEA, m * 0.015, 7);
        ctx.fillStyle = SAND;
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        const walk = lerp(0.1, 0.9, ru);
        for (let q = 0; q < 4; q++) {
          const fx = w * (0.2 + q * 0.2), gone = smooth(0, 0.12, walk - (fx / w) + 0.05);
          ctx.globalAlpha = 1 - gone;
          walker(ctx, fx, h * 0.73, m * 0.045, q % 2 ? CORAL : LEAF);
          ctx.globalAlpha = 1;
          for (let j = 0; j < 4; j++) {
            if (gone <= 0) break;
            hibiscus(fx + (rnd(q * 9 + j, 1) - 0.5) * m * 0.06, h * 0.7 - gone * m * (0.05 + j * 0.05), m * 0.025 * gone, j + t * 0.5, q % 2 ? CORAL : CREAM, INDIGO);
          }
        }
        walker(ctx, w * walk, h * 0.86 - step * m * 0.006, m * 0.06, INDIGO);
      } else if (a === 1) {
        // close: one friend, smiling at us, coming apart into petals from the edges
        sky(CREAM, '#9fc6d6', h);
        const gone = smooth(0, 1, ru);
        ctx.globalAlpha = 1 - gone * 0.8;
        walker(ctx, w * 0.5, h * 1.15, m * 0.28, LEAF);
        ctx.globalAlpha = 1;
        for (let q = 0; q < 24; q++) {
          const life = clamp01(gone * 1.5 - rnd(q, 4) * 0.5);
          if (life <= 0) continue;
          hibiscus(w * (0.4 + rnd(q, 5) * 0.2) + life * m * (rnd(q, 6) - 0.3) * 0.8, h * (0.3 + rnd(q, 7) * 0.6) - life * m * 0.4, m * 0.03, q + t, q % 2 ? CORAL : LEAF, CREAM);
        }
      } else {
        // footprints in the sand, and the waves taking them a beat at a time
        ctx.fillStyle = SAND;
        ctx.fillRect(0, 0, w, h);
        for (let q = 0; q < 10; q++) {
          const x = w * (0.08 + q * 0.09), y = h * (0.6 + (q % 2) * 0.08);
          const washed = (q + 1) / 10 < ((bar / 8) % 1) + ru * 0.3 ? 1 : 0;
          ctx.fillStyle = mix(SAND, INDIGO, 0.25, 1 - washed * 0.8);
          ctx.beginPath();
          ctx.ellipse(x, y, m * 0.02, m * 0.035, 0.3, 0, TAU);
          ctx.fill();
        }
        const reach = h * (0.2 + 0.25 * Math.sin(bar * Math.PI * 0.25) ** 2);
        ctx.fillStyle = 'rgba(159,198,214,0.85)';
        ctx.fillRect(0, 0, w, reach);
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = m * 0.01;
        ctx.beginPath();
        for (let q = 0; q <= 40; q++) ctx.lineTo(w * q / 40, reach + Math.sin(q * 0.8 + t * 2) * m * 0.01);
        ctx.stroke();
      }
    }

    if (ch === 6) {
      // alone on the tailgate in the rain; the ukulele goes quiet
      const a = c(3);
      const rain = (al = 0.5) => {
        ctx.strokeStyle = `rgba(244,236,216,${al})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let q = 0; q < 60; q++) {
          const x = rnd(q, 21) * w, y = ((rnd(q, 22) + t * 0.9) % 1) * h;
          ctx.moveTo(x, y);
          ctx.lineTo(x - m * 0.01, y + m * 0.04);
        }
        ctx.stroke();
      };
      if (a === 0) {
        sky('#4a5a7a', '#8a96aa', h * 0.55);
        waves(h * 0.55, '#56657f', m * 0.01, 7, 0.7);
        ctx.fillStyle = '#b9a98a';
        ctx.fillRect(0, h * 0.75, w, h * 0.25);
        suv(ctx, w * 0.45, h * 0.86, m * 0.075, NIGHT, { dir: -1, glass: '#8a96aa', open: 1 });
        const sx = w * 0.45 + m * 0.075 * 4.6, sy = h * 0.86 - m * 0.075 * 1.3;
        walker(ctx, sx, sy, m * 0.065, NIGHT);
        uke(sx + m * 0.04, sy + m * 0.02, m * 0.022, 0.6);
        rain();
      } else if (a === 1) {
        // close: one hand flat on the strings, rain beading on the wood
        ctx.fillStyle = '#3a4560';
        ctx.fillRect(0, 0, w, h);
        uke(w * 0.55, h * 0.55, m * 0.25, 0.1);
        ctx.fillStyle = SKIN;
        ctx.beginPath();
        ctx.ellipse(w * 0.62, h * 0.55, m * 0.1, m * 0.07, 0.2, 0, TAU);
        ctx.fill();
        for (let q = 0; q < 14; q++) {
          const life = (t * 0.5 + rnd(q, 30)) % 1;
          ctx.fillStyle = `rgba(244,236,216,${0.8 * (1 - life)})`;
          ctx.beginPath();
          ctx.arc(w * (0.3 + rnd(q, 31) * 0.5), h * (0.35 + rnd(q, 32) * 0.4), m * 0.006 * (1 + life), 0, TAU);
          ctx.fill();
        }
        rain(0.35);
      } else {
        // the empty sand where the fire was, rings in the puddles on the beat
        ctx.fillStyle = '#6f7a8f';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#8f8a78';
        ctx.fillRect(0, h * 0.45, w, h * 0.55);
        ctx.fillStyle = '#3a3a3a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.7, m * 0.15, m * 0.04, 0, 0, TAU);
        ctx.fill();
        for (let q = 0; q < 5; q++) {
          const r = ((bar + q / 5) % 1) * m * 0.08;
          ctx.strokeStyle = `rgba(244,236,216,${0.6 * (1 - r / (m * 0.08))})`;
          ctx.beginPath();
          ctx.ellipse(w * (0.15 + q * 0.18), h * (0.6 + (q % 2) * 0.2), r, r * 0.3, 0, 0, TAU);
          ctx.stroke();
        }
        rain(0.4);
      }
    }

    if (ch === 7) {
      // someone still here comes down the sand
      const a = c(3);
      if (a === 0) {
        sky(mix(CORAL, INDIGO, 0.5), mix(CORAL, CREAM, 0.5), h * 0.55);
        waves(h * 0.55, DUSK, m * 0.012, 8);
        ctx.fillStyle = SAND;
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        suv(ctx, w * 0.3, h * 0.86, m * 0.06, INDIGO, { dir: -1, glass: mix(CORAL, CREAM, 0.6), open: 1 });
        walker(ctx, w * 0.3 + m * 0.06 * 4.6, h * 0.86 - m * 0.06 * 1.3, m * 0.055, NIGHT);
        const near = smooth(0, 1, (u * 2 + ru) / 3);
        walker(ctx, w * lerp(0.95, 0.62, near), h * 0.86 - step * m * 0.008, m * 0.055, CORAL);
      } else if (a === 1) {
        // first person from the tailgate: they come closer each beat, a hand raised
        sky(mix(CORAL, CREAM, 0.3), SAND, h * 0.5);
        waves(h * 0.5, mix(INDIGO, CORAL, 0.2), m * 0.01, 9);
        ctx.fillStyle = SAND;
        ctx.fillRect(0, h * 0.62, w, h * 0.38);
        const near = smooth(0, 1, ru);
        walker(ctx, w * 0.55, h * lerp(0.66, 1.05, near) - step * m * 0.01, m * lerp(0.04, 0.17, near), CORAL);
        ctx.fillStyle = INDIGO;
        ctx.fillRect(0, h * 0.88, w, h * 0.12);
        ctx.fillStyle = SKIN;
        ctx.beginPath();
        ctx.ellipse(w * 0.2, h * 0.88, m * 0.05, m * 0.04, 0, 0, TAU);
        ctx.fill();
      } else {
        // two pairs of feet in the sand, side by side, a flower print tossed between them
        ctx.fillStyle = SAND;
        ctx.fillRect(0, 0, w, h);
        fabric(SAND, 0.6, 0.15, 0.5);
        const cols = [INDIGO, INDIGO, CORAL, CORAL];
        for (let q = 0; q < 4; q++) {
          const tap = Math.floor(bar) % 4 === q ? step : 0;
          ctx.fillStyle = cols[q];
          ctx.beginPath();
          ctx.ellipse(w * (0.3 + q * 0.13), h * 0.6 - tap * m * 0.03, m * 0.045, m * 0.1, (q - 1.5) * 0.1, 0, TAU);
          ctx.fill();
        }
        hibiscus(w * 0.5, h * 0.85, m * (0.05 + 0.01 * beat), t * 0.5, CORAL, CREAM);
      }
    }

    if (ch === 8) {
      // the sunset: dancing, petals on the beat, the picture taken together
      const a = c(4);
      const sunset = () => {
        sky(INDIGO, CORAL, h * 0.6);
        ctx.fillStyle = '#ffd59a';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.6, m * lerp(0.15, 0.1, u) * (1 + 0.03 * beat), Math.PI, TAU);
        ctx.fill();
        waves(h * 0.6, DUSK, m * 0.01, 11);
        ctx.fillStyle = mix(SAND, INDIGO, 0.5);
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
      };
      if (a === 0) {
        sunset();
        palm(w * 0.88, h * 0.8, m * 0.14, NIGHT, -0.2);
        dancer(ctx, w * 0.42, h * 0.86, m * 0.07, NIGHT, bar);
        dancer(ctx, w * 0.58, h * 0.86, m * 0.07, '#3a1d2a', bar + 1);
        suv(ctx, w * 0.15, h * 0.84, m * 0.04, NIGHT, { glass: mix(CORAL, INDIGO, 0.5), open: 1 });
      } else if (a === 1) {
        // through the viewfinder: the two of them and the sun, the shutter on the bar
        sunset();
        walker(ctx, w * 0.44, h * 0.9, m * 0.09, NIGHT);
        walker(ctx, w * 0.58, h * 0.9 - step * m * 0.01, m * 0.088, '#3a1d2a');
        ctx.fillStyle = `rgba(255,248,230,${0.45 * down})`;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h * 0.1);
        ctx.fillRect(0, h * 0.9, w, h * 0.1);
        ctx.fillRect(0, 0, w * 0.12, h);
        ctx.fillRect(w * 0.88, 0, w * 0.12, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * (0.06 + 0.02 * (1 - beat)), 0, TAU);
        ctx.stroke();
      } else if (a === 2) {
        // wide: the shooter on a timer, both of them in front of the SUV, the flash on the bar
        sunset();
        const flash = Math.exp(-((bar / 4) % 1) * 9);
        suv(ctx, w * 0.3, h * 0.84, m * 0.06, NIGHT, { glass: mix(CORAL, INDIGO, 0.5), open: 1 });
        walker(ctx, w * 0.6, h * 0.86, m * 0.065, '#3a1d2a');
        shooter(ctx, w * 0.72, h * 0.86, m * 0.065, NIGHT, { dir: -1, flash: flash * 0.5 });
      } else {
        // close: hibiscus bursting out of the print on every beat
        fabric(CORAL, 1.1, 0.5, 2);
        for (let q = 0; q < 7; q++) {
          const an = (q / 7) * TAU + Math.floor(bar) * 0.4, r = m * (0.1 + 0.3 * (bar % 1));
          hibiscus(w * 0.5 + Math.cos(an) * r, h * 0.5 + Math.sin(an) * r, m * 0.05 * (1 - (bar % 1) * 0.6), an, q % 2 ? CREAM : INDIGO, CORAL);
        }
        dancer(ctx, w * 0.5, h * 0.75, m * 0.09, NIGHT, bar);
      }
      petals(16, 1, 60, CORAL);
    }

    if (ch === 9) {
      // the whole life becomes the shirt
      const a = c(3);
      if (a === 0 || a === 2) {
        const z = lerp(1.6, 0.7, smooth(0, 1, u));
        fabric(CREAM, z * 0.8, 1, 0.6);
        const tile = m * 0.3 * z;
        for (let y = 0; y < h / tile + 1; y++) for (let x = 0; x < w / tile + 1; x++) {
          if ((x + y) % 3) continue;
          const cx = x * tile + tile * 0.5, cy = y * tile + tile * 0.75;
          ctx.fillStyle = INDIGO;
          ctx.beginPath();
          ctx.arc(cx, cy - tile * 0.12, tile * 0.22 * (1 + 0.05 * beat), 0, TAU);
          ctx.fill();
          const sc = (x * 3 + y + Math.floor(bar / 4)) % 4;
          if (sc === 0) suv(ctx, cx, cy - tile * 0.02, tile * 0.025, CREAM, { open: 1 });
          else if (sc === 1) dancer(ctx, cx, cy - tile * 0.02, tile * 0.04, CREAM, bar);
          else if (sc === 2) uke(cx, cy - tile * 0.12, tile * 0.05, 0.5);
          else walker(ctx, cx, cy - tile * 0.02, tile * 0.05, CREAM);
        }
      } else {
        // the tailgate under the stars, two figures, a quiet strum
        ctx.fillStyle = NIGHT;
        ctx.fillRect(0, 0, w, h);
        for (let q = 0; q < 60; q++) {
          ctx.fillStyle = `rgba(244,236,216,${0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + q))})`;
          ctx.fillRect(rnd(q, 5) * w, rnd(q, 6) * h * 0.55, 2, 2);
        }
        ctx.fillStyle = '#f7e6c4';
        ctx.beginPath();
        ctx.arc(w * 0.4 + m * 0.08 * 4.9, h * 0.6, m * 0.17, 0, TAU);
        ctx.fill();
        waves(h * 0.62, SEA, m * 0.008, 8, 0.8);
        ctx.fillStyle = mix(SAND, NIGHT, 0.6);
        ctx.fillRect(0, h * 0.78, w, h * 0.22);
        suv(ctx, w * 0.4, h * 0.88, m * 0.08, '#0b1430', { dir: -1, glass: mix(CORAL, NIGHT, 0.6), open: 1 });
        const sx = w * 0.4 + m * 0.08 * 4.6, sy = h * 0.88 - m * 0.08 * 1.3;
        walker(ctx, sx - m * 0.02, sy, m * 0.06, '#0b1430');
        walker(ctx, sx + m * 0.08, sy, m * 0.057, '#3a1d2a');
        for (let q = 0; q < 5; q++) {
          const life = ((bar / 4 + q / 5) % 1);
          hibiscus(sx + m * (0.08 + life * 0.15), sy - m * (0.12 + life * 0.25), m * 0.012 * (1 - life), q, CREAM, CORAL);
        }
      }
    }
    ctx.restore();

    // sunlight off the water wanders over the print, so the frame is never quite still
    const lx = w * (0.5 + 0.42 * Math.sin(t * 0.85)), ly = h * (0.4 + 0.25 * Math.sin(t * 0.63 + 1));
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, m * 0.75);
    lg.addColorStop(0, `rgba(255,236,200,${0.16 + 0.05 * beat})`);
    lg.addColorStop(1, 'rgba(255,236,200,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);

    // the cloth pull: a band of the print sweeps across on each new angle
    if (ch > 0 && (k > 0 && since < 0.7)) {
      const x = lerp(-0.6, 1.3, smooth(0, 0.7, since)) * w;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + w * 0.35, 0);
      ctx.lineTo(x + w * 0.2, h);
      ctx.lineTo(x - w * 0.15, h);
      ctx.clip();
      fabric(k % 2 ? INDIGO : CORAL, 0.8, 1, 3);
      ctx.restore();
    }
    // a little sunlight on the bar's downbeat when things are full
    if (heat > 0.55) {
      ctx.fillStyle = `rgba(255,236,200,${0.12 * down * heat})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};

function clamp01(v) { return Math.min(1, Math.max(0, v)); }
