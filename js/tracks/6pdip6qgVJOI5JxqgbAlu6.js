// JA ARA E — an elder's warning: the world is full of tricksters, so stay
// sharp. Pride and vigilance, and drums that keep pushing.
// STYLE: molten gold line on black lacquer, drawn on twelves.
// STORY: a young ronin is warned by an elder, takes the road in the SUV, walks
// into a market of smiling masks, reads them through the camera, is circled by
// lions, holds steady as the tricksters close in, cuts through them on the
// drums, dances in a ring of gold, and rests by the open tailgate, one eye open.
//   0 a gold ring is drawn (title)     1 the elder points; an eye opens
//   2 the road: SUV, driver's seat, the eye charm on the mirror
//   3 the market of smiles             4 first person: camera up, viewfinder, a print
//   5 two lions circle as one ring     6 the masks close in; the sword comes out
//   7 the cut: every smile splits on the drum   8 dancing in the ring of gold
//   9 the tailgate up under a gold moon
import { rnd, clamp, walker, dancer, shooter, suv, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.81, 0.91];
// how hard the film leans on the beat, chapter by chapter
const HEAT = [0.3, 0.4, 0.55, 0.6, 0.65, 0.7, 0.85, 1, 0.85, 0.4];
// beats per framing, chapter by chapter: tighter as it builds
const RUN = [16, 8, 8, 8, 8, 8, 4, 4, 8, 8];

const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '2d',
  look: { fg: '#f3d48a', accent: '#e9b44c', scrim: '#050403' },
  style: { fps: 12, overlay: 'grain', type: 'caps', kick: 0.6 },
  acts: [
    act(1, 'An old voice says: keep your eyes open.'),
    act(2, 'You take the road with that warning in your ears.'),
    act(3, 'In the market, every face is smiling.'),
    act(4, 'Look again, through the lens. It tells the truth.'),
    act(5, 'Some circle you like friends, and wait.'),
    act(6, 'They close in faster. Stay sharp.'),
    act(7, 'Now nothing gets past you.'),
    act(8, 'Eyes open. Now you can dance.'),
    act(9, 'Rest easy. Keep one eye open.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.55 + 0.45 * (f.energy ?? 0.7));
    const run = every(f, RUN[ch]);
    const fr = run.i; // which framing of this chapter is on screen
    const bob = bounce(f);

    // black lacquer: a deep sheen and a few hairline cracks
    ctx.fillStyle = '#060504';
    ctx.fillRect(0, 0, w, h);
    const sx0 = w * (0.5 + 0.4 * Math.sin(t * 0.45)), sy0 = h * (0.35 + 0.25 * Math.cos(t * 0.31));
    const sheen = ctx.createRadialGradient(sx0, sy0, 0, sx0, sy0, m * 0.9);
    sheen.addColorStop(0, `rgb(130 80 24 / ${0.26 + 0.12 * beat * heat + 0.1 * down * heat})`);
    sheen.addColorStop(1, 'rgb(0 0 0 / 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgb(160 110 40 / 0.07)';
    ctx.lineWidth = 1;
    for (let n = 0; n < 7; n++) {
      ctx.beginPath();
      let x = rnd(n, 1) * w, y = rnd(n, 2) * h;
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (rnd(n, s + 3) - 0.3) * m * 0.12;
        y += (rnd(n, s + 9) - 0.5) * m * 0.08;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // the camera breathes with the drums: a punch on each beat, a lean on each bar
    ctx.save();
    const zoom = 1 + 0.035 * beat * heat + 0.04 * run.u * heat;
    ctx.translate(w / 2 + Math.sin(t * 0.7) * m * 0.01, h / 2 - (1 - bob) * m * 0.006 * heat);
    ctx.rotate(Math.sin(bar * Math.PI / 4) * 0.012 * heat);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // molten gold: a gradient that drifts, a warm glow, widths that breathe
    const gold = ctx.createLinearGradient(0, h * (0.2 + 0.1 * Math.sin(t * 0.4)), w, h);
    gold.addColorStop(0, '#f8dc8a');
    gold.addColorStop(0.35, '#c88a2a');
    gold.addColorStop(0.6, '#f2c66a');
    gold.addColorStop(1, '#8a5412');
    const pen = (width, seed = 0) => {
      ctx.strokeStyle = gold;
      ctx.fillStyle = gold;
      ctx.lineWidth = Math.max(1, width * (1 + 0.22 * Math.sin(t * 3 + seed) + 0.3 * beat * heat));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgb(240 170 60 / 0.55)';
      ctx.shadowBlur = m * (0.012 + 0.012 * beat * heat);
    };
    const noGlow = () => { ctx.shadowBlur = 0; };
    const seg = (x0, y0, x1, y1) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };

    // a band of zigzag and dots around a ring
    const band = (cx, cy, r, rot, reveal = 1) => {
      pen(m * 0.004, 1);
      const N = 36;
      ctx.beginPath();
      for (let n = 0; n <= N * reveal; n++) {
        const a = rot + (n / N) * TAU, rr = r * (n % 2 ? 0.93 : 1.0);
        ctx[n ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.stroke();
      for (let n = 0; n < N * reveal; n += 2) {
        const a = rot + ((n + 0.5) / N) * TAU;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, m * 0.004, 0, TAU);
        ctx.fill();
      }
    };

    // a lion's head in line: a mane of flames, a calm face. faces +x before rotation
    const lion = (cx, cy, r, ang, seed, inward = 0) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      pen(m * 0.005, seed);
      ctx.beginPath();
      const S = 20;
      for (let n = 0; n <= S; n++) {
        const a = (n / S) * TAU, rr = r * (n % 2 ? 0.62 : 1.0 + 0.12 * Math.sin(t * 4 + n + seed) + 0.12 * beat);
        ctx[n ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.5, 0, TAU);
      ctx.stroke();
      const lid = inward ? 0.25 : 1;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(r * 0.16, s * r * 0.2, r * 0.1, r * 0.06 * lid, 0, 0, TAU);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r * 0.08);
      ctx.lineTo(r * 0.42, 0);
      ctx.lineTo(r * 0.3, r * 0.08);
      ctx.moveTo(r * 0.42, 0);
      ctx.lineTo(r * 0.36, r * 0.16);
      ctx.stroke();
      ctx.restore();
    };

    // two lions as one ring: heads chase tails; legs stride once per beat
    const lionRing = (cx, cy, R, rot, inward = 0) => {
      for (const k of [0, 1]) {
        const a = rot + k * Math.PI;
        for (let s = 0; s < 4; s++) {
          pen(m * (0.03 - s * 0.006), k * 7 + s);
          ctx.beginPath();
          ctx.arc(cx, cy, R, a - 2.4 + s * 0.25, a - 0.3 - s * 0.35);
          ctx.stroke();
        }
        pen(m * 0.005, k);
        for (let s = 0; s < 4; s++) {
          const la = a - 0.6 - s * 0.45, step = Math.sin(bar * Math.PI + s * 1.7 + k) * 0.08;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(la) * R * 1.04, cy + Math.sin(la) * R * 1.04);
          ctx.lineTo(cx + Math.cos(la + step) * R * 1.2, cy + Math.sin(la + step) * R * 1.2);
          ctx.stroke();
        }
        const ta = a - 2.75;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(ta) * R, cy + Math.sin(ta) * R, m * 0.025, 0, Math.PI * 1.5);
        ctx.stroke();
        lion(cx + Math.cos(a) * R, cy + Math.sin(a) * R, m * 0.07, inward ? a + Math.PI : a + Math.PI / 2, k * 5, inward);
      }
    };

    // a smiling mask; seen from behind, its grin has teeth
    const mask = (x, y, s, fangs, seed) => {
      pen(m * 0.004, seed);
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.7, s, 0, 0, TAU);
      ctx.stroke();
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + d * s * 0.3, y - s * 0.2, s * 0.16, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
      ctx.beginPath();
      if (!fangs) ctx.arc(x, y + s * 0.1, s * 0.4, 0.2, Math.PI - 0.2);
      else {
        ctx.moveTo(x - s * 0.4, y + s * 0.3);
        for (let n = 1; n <= 8; n++) ctx.lineTo(x - s * 0.4 + (n * s * 0.8) / 8, y + s * (n % 2 ? 0.52 : 0.3));
      }
      ctx.stroke();
    };
    // a mask cut in two: the halves slide apart and fall by `read`
    const split = (x, y, s, read, n) => {
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(d < 0 ? x - s : x, y - s * 1.1, s, s * 2.2);
        ctx.clip();
        ctx.translate(x + d * read * s * 0.6, y + read * s * 0.8 * (0.6 + rnd(n, 1)));
        ctx.rotate(d * read * (0.5 + rnd(n, 2) * 0.5));
        ctx.translate(-x, -y);
        mask(x, y, s, true, n);
        ctx.restore();
      }
    };

    // the eye: an almond that opens
    const eye = (x, y, s, open, look = 0) => {
      pen(m * 0.005, 3);
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x, y - s * 0.8 * open, x + s, y);
      ctx.quadraticCurveTo(x, y + s * 0.8 * open, x - s, y);
      ctx.stroke();
      if (open > 0.2) {
        ctx.beginPath();
        ctx.arc(x + look * s * 0.4, y, s * 0.3 * open, 0, TAU);
        ctx.fill();
      }
      for (let n = 0; n < 9; n++) {
        const a = -Math.PI * 0.1 - (n / 8) * Math.PI * 0.8, L = 1.4 + 0.2 * open + 0.25 * beat * heat;
        seg(x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2, x + Math.cos(a) * s * L, y + Math.sin(a) * s * L);
      }
    };

    const ground = (y) => { pen(m * 0.004, 2); seg(w * 0.02, y, w * 0.98, y); };
    // the ronin, hopping a little on every beat
    const ronin = (x, y, s, hop = 0.25) => { noGlow(); walker(ctx, x, y - (1 - bob) * s * hop * heat, s, gold); };
    // drum rings that push out from a centre on each beat
    const drums = (cx, cy, R, a = 0.25) => {
      for (let n = 0; n < 3; n++) {
        const age = ((bar % 1) + n) / 3;
        ctx.strokeStyle = `rgb(233 180 76 / ${a * (1 - age) * (0.5 + heat)})`;
        ctx.lineWidth = m * 0.003;
        ctx.beginPath();
        ctx.arc(cx, cy, R * (1.2 + age * 0.9), 0, TAU);
        ctx.stroke();
      }
    };
    // sparks that rise on the beat
    const sparks = (cx, cy, spread, count, rise) => {
      noGlow();
      ctx.fillStyle = gold;
      for (let n = 0; n < count; n++) {
        const life = (bar / 2 + rnd(n, 1)) % 1;
        ctx.globalAlpha = clamp(1 - life) * 0.8;
        ctx.beginPath();
        ctx.arc(cx + (rnd(n, 2) - 0.5) * spread, cy - life * rise, m * 0.004 * (1 + beat), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    // first person: two hands on a camera back, seen from behind it
    const cameraBack = (cx, cy) => {
      const bw = m * 0.46, bh = m * 0.26;
      noGlow();
      ctx.fillStyle = '#060504';
      ctx.fillRect(cx - bw / 2 - m * 0.1, cy - bh / 2, bw + m * 0.2, h * 2);
      pen(m * 0.006, 6);
      ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, m * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - bw * 0.36, cy - bh * 0.38, bw * 0.16, bh * 0.22, m * 0.006); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(cx - bw * 0.1, cy - bh * 0.25, bw * 0.38, bh * 0.55, m * 0.006); ctx.stroke();
      mask(cx + bw * 0.09, cy + bh * 0.02, bh * 0.2, (bar % 2) > 1, 4); // the screen shows what it sees
      ctx.beginPath(); ctx.roundRect(cx + bw * 0.28, cy - bh / 2 - m * 0.025, bw * 0.1, m * 0.025, 3); ctx.stroke();
      for (const d of [-1, 1]) {
        const ex = cx + d * bw / 2;
        ctx.beginPath();
        ctx.moveTo(ex + d * m * 0.1, h + 10);
        ctx.quadraticCurveTo(ex + d * m * 0.09, cy + bh * 0.6, ex + d * m * 0.035, cy + bh * 0.3);
        ctx.lineTo(ex + d * m * 0.03, cy - bh * 0.3);
        ctx.moveTo(ex - d * m * 0.06, h + 10);
        ctx.quadraticCurveTo(ex - d * m * 0.03, cy + bh * 0.75, ex - d * m * 0.07, cy + bh * 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ex - d * m * 0.07, cy + bh * 0.3);
        ctx.quadraticCurveTo(ex - d * m * 0.1, cy + bh * 0.05, ex - d * m * 0.06, cy - bh * 0.1);
        ctx.quadraticCurveTo(ex - d * m * 0.03, cy - bh * 0.15, ex - d * m * 0.02, cy - bh * 0.02);
        ctx.stroke();
        for (let k = d > 0 ? 1 : 0; k < 4; k++) {
          ctx.beginPath(); ctx.ellipse(ex + d * m * 0.012, cy - bh * 0.28 + k * bh * 0.17, m * 0.02, m * 0.016, 0, 0, TAU); ctx.stroke();
        }
      }
      // the forefinger presses the shutter on each bar
      const press = down * m * 0.012;
      ctx.beginPath();
      ctx.moveTo(cx + bw / 2 + m * 0.03, cy - bh * 0.3);
      ctx.quadraticCurveTo(cx + bw * 0.42, cy - bh / 2 - m * 0.05 + press, cx + bw * 0.33, cy - bh / 2 - m * 0.03 + press);
      ctx.stroke();
    };
    // viewfinder brackets and a dark edge
    const finder = () => {
      pen(m * 0.005, 7);
      const ix = w * 0.12, iy = h * 0.14, L = m * 0.08;
      for (const [x0, y0, sx, sy] of [[ix, iy, 1, 1], [w - ix, iy, -1, 1], [ix, h - iy, 1, -1], [w - ix, h - iy, -1, -1]]) {
        ctx.beginPath(); ctx.moveTo(x0, y0 + sy * L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + sx * L, y0); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, m * 0.03 * (1 + 0.3 * beat), 0, TAU); ctx.stroke();
      noGlow();
      const v = ctx.createRadialGradient(w / 2, h / 2, m * 0.45, w / 2, h / 2, Math.hypot(w, h) * 0.6);
      v.addColorStop(0, 'rgb(0 0 0 / 0)');
      v.addColorStop(1, 'rgb(0 0 0 / 0.85)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, w, h);
    };
    // the SUV drawn in gold, side on, wheels turning one spoke per beat
    const truck = (x, y, s, opts = {}) => { noGlow(); suv(ctx, x, y, s, gold, { glass: '#060504', spin: bar * Math.PI * 0.5, ...opts }); };

    // ---------------- the chapters ----------------
    if (ch === 0) {
      const cx = w * 0.5, cy = h * 0.5, R = m * 0.3 * (1 + 0.03 * beat), rev = smooth(0, 0.85, u);
      pen(m * 0.008, 0);
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * rev);
      ctx.stroke();
      band(cx, cy, R * 0.85, -Math.PI / 2 + t * 0.1, smooth(0.3, 1, u));
      if (u > 0.5) lion(cx, cy, m * 0.1 * smooth(0.5, 0.9, u), -Math.PI / 2, 0);
      drums(cx, cy, R, 0.15);
    }

    if (ch === 1) {
      const k = fr % 3, gy = h * 0.82;
      if (k === 0) {
        // the elder and the young one; the elder's arm points out at the world, in time
        ground(gy);
        ronin(w * 0.36, gy, m * 0.11, 0.05);
        pen(m * 0.006, 4);
        seg(w * 0.36 - m * 0.12, gy, w * 0.36 - m * 0.14, gy - m * 0.4);
        seg(w * 0.36 + m * 0.03, gy - m * 0.22, w * 0.36 + m * 0.22, gy - m * 0.32 - 0.03 * m * (1 - bob));
        ronin(w * 0.6, gy, m * 0.065, 0.15);
        eye(w * 0.72, h * 0.3, m * 0.09, smooth(0, 0.6, run.u));
      } else if (k === 1) {
        // close: the eye opens, and blinks on every bar
        const open = smooth(0, 0.3, run.u) * (1 - 0.8 * Math.exp(-12 * ((bar % 4) / 4)));
        eye(w * 0.5, h * 0.5, m * 0.28, open, Math.sin(bar * Math.PI / 2) * 0.5);
        drums(w * 0.5, h * 0.5, m * 0.25, 0.12);
      } else {
        // close on the young one under the hat, nodding along as the warning sinks in
        ground(h * 0.98);
        ronin(w * 0.42, h * 1.25, m * 0.3, 0.06);
        pen(m * 0.004, 9);
        for (let n = 0; n < 3; n++) { // the elder's words, as rings of sound
          const r = m * (0.08 + (((bar / 2) + n / 3) % 1) * 0.3);
          ctx.globalAlpha = 1 - ((bar / 2 + n / 3) % 1);
          ctx.beginPath(); ctx.arc(w * 0.95, h * 0.3, r, Math.PI * 0.8, Math.PI * 1.2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    if (ch === 2) {
      const k = fr % 4, gy = h * 0.78;
      if (k === 0 || k === 2) {
        // side on: the SUV rolls through a gold-line town, roadside masks sliding by
        const dir = k === 0 ? 1 : -1;
        ground(gy);
        pen(m * 0.004, 8);
        for (let n = 0; n < 8; n++) { // road dashes, one step per beat
          const x = (((n / 8 - dir * bar * 0.06) % 1) + 1) % 1 * w * 1.2 - w * 0.1;
          seg(x, gy + m * 0.04, x + m * 0.06, gy + m * 0.04);
        }
        for (let n = 0; n < 5; n++) { // posts with smiling masks on top
          const x = (((n / 5 - dir * t * 0.05) % 1) + 1) % 1 * w * 1.3 - w * 0.15;
          pen(m * 0.004, n);
          seg(x, gy, x, gy - m * 0.3);
          mask(x, gy - m * 0.36, m * 0.05, false, n);
        }
        truck(w * 0.5, gy - (1 - bob) * m * 0.006, m * 0.035, { dir, lights: 0.5 });
        if (k === 2) ronin(w * 0.5 + dir * m * 0.33, gy, m * 0.03, 0.1); // a stranger flags them down
      } else if (k === 1) {
        // first person: the road ahead, hands on the wheel, the eye charm swinging from the mirror
        const hz = h * 0.42;
        pen(m * 0.004, 5);
        seg(0, hz, w, hz);
        seg(w * 0.5, hz, w * 0.05, h);
        seg(w * 0.5, hz, w * 0.95, h);
        for (let n = 0; n < 6; n++) { // centre dashes rushing at us, one per beat
          const q = ((n + (bar % 1)) / 6) ** 2;
          seg(w * 0.5, hz + q * h * 0.6, w * 0.5, hz + (q + 0.03) * h * 0.6);
        }
        for (let n = 0; n < 3; n++) { // masks on posts flying past at the edges
          const q = ((n / 3 + t * 0.15) % 1) ** 2, side = n % 2 ? 1 : -1;
          mask(w * 0.5 + side * q * w * 0.9, hz - q * m * 0.3, m * (0.01 + q * 0.12), false, n);
        }
        noGlow();
        ctx.fillStyle = '#060504';
        ctx.fillRect(0, h * 0.78, w, h);
        pen(m * 0.006, 6);
        seg(0, h * 0.78, w, h * 0.78);
        const steer = Math.sin(t * 0.6) * 0.15;
        ctx.beginPath(); ctx.ellipse(w * 0.4, h * 0.98, m * 0.3, m * 0.18, steer, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        for (const d of [-1, 1]) {
          const hx = w * 0.4 + d * m * 0.27 * Math.cos(steer), hy = h * 0.94 + d * m * 0.27 * Math.sin(steer);
          ctx.beginPath(); ctx.ellipse(hx, hy, m * 0.04, m * 0.03, 0, 0, TAU); ctx.stroke(); // a fist on the rim
          seg(hx, hy + m * 0.03, hx + d * m * 0.06, h + 5);
        }
        const sw = Math.sin(bar * Math.PI) * 0.35; // the charm swings on the beat
        seg(w * 0.6, 0, w * 0.6 + Math.sin(sw) * m * 0.14, Math.cos(sw) * m * 0.14);
        eye(w * 0.6 + Math.sin(sw) * m * 0.17, Math.cos(sw) * m * 0.17, m * 0.03, 1);
      } else {
        // detail: the eye charm close, swinging, streaks of passing light behind it
        pen(m * 0.003, 2);
        for (let n = 0; n < 12; n++) {
          const y = rnd(n, 4) * h, x = ((rnd(n, 5) - t * 0.6 * (1 + rnd(n, 6))) % 1 + 1) % 1 * w * 1.4 - w * 0.2;
          ctx.globalAlpha = 0.5;
          seg(x, y, x + m * 0.25, y);
        }
        ctx.globalAlpha = 1;
        const sw = Math.sin(bar * Math.PI) * 0.4;
        pen(m * 0.006, 4);
        seg(w * 0.5, -h * 0.1, w * 0.5 + Math.sin(sw) * m * 0.45, -h * 0.1 + Math.cos(sw) * m * 0.45);
        eye(w * 0.5 + Math.sin(sw) * m * 0.6, -h * 0.1 + Math.cos(sw) * m * 0.6, m * 0.16, 1, -sw);
      }
    }

    if (ch === 3) {
      const k = fr % 4;
      if (k === 0 || k === 2) {
        // masks circle the ronin; the ring steps round once per beat
        const cx = w * 0.5, cy = h * 0.55, back = k === 2;
        ground(h * 0.82);
        const items = [];
        for (let n = 0; n < 6; n++) {
          const a = (Math.floor(bar) + smooth(0, 0.5, bar % 1)) * 0.18 + (n * TAU) / 6;
          items.push({ n, a, z: Math.sin(a) });
        }
        items.sort((A, B) => A.z - B.z);
        const draw = ({ n, a, z }) => mask(cx + Math.cos(a) * m * 0.45, cy - m * 0.1 + z * m * 0.12, m * (0.06 + 0.02 * (z + 1)), back ? z > 0.2 : z < -0.2, n);
        items.filter((it) => it.z < 0).forEach(draw);
        ronin(cx, h * 0.82, m * 0.08);
        items.filter((it) => it.z >= 0).forEach(draw);
      } else if (k === 1) {
        // close: one smile, swaying on the beat; on each bar its teeth flicker through
        const tell = (bar % 4) < 0.35;
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.08);
        mask(0, 0, m * 0.36, tell, 3);
        ctx.restore();
      } else {
        // the ronin close, turning their head from face to face each two beats
        ground(h * 0.95);
        const look = Math.floor(bar / 2) % 2 ? 1 : -1;
        ctx.save();
        ctx.translate(w * 0.5, 0);
        ctx.scale(look, 1);
        ronin(0, h * 1.15, m * 0.25, 0.05);
        ctx.restore();
        for (let n = 0; n < 2; n++) mask(w * (0.12 + n * 0.76), h * 0.45 + Math.sin(t + n) * m * 0.03, m * 0.1, false, n + 2);
      }
    }

    if (ch === 4) {
      const k = fr % 4;
      if (k === 0) {
        ground(h * 0.6);
        for (let n = 0; n < 4; n++) {
          const a = t * 0.6 + (n * TAU) / 4, x = w * 0.5 + Math.cos(a) * w * 0.4;
          if (Math.sin(a) < 0) mask(x, h * 0.4, m * 0.05, false, n);
        }
        cameraBack(w * 0.5, lerp(h * 1.1, h * 0.62, smooth(0, 0.3, run.u)));
      } else if (k === 1 || k === 3) {
        // through the viewfinder: the shutter goes on each bar, and the framed smile splits
        ground(h * 0.78);
        const snap = Math.floor(bar / 4);
        for (let n = 0; n < 3; n++) {
          const x = w * (0.2 + n * 0.3) + Math.sin(t * 0.5 + n) * m * 0.05, y = h * 0.46, sz = m * 0.13;
          if (n === snap % 3) split(x, y, sz, smooth(0, 0.6, (bar % 4) / 4), n);
          else mask(x, y, sz, false, n);
        }
        finder();
        if (down > 0.3) { ctx.fillStyle = `rgb(255 236 190 / ${0.3 * down})`; ctx.fillRect(0, 0, w, h); }
      } else {
        // wide: the ronin photographs a mask; the bulb fires on each bar
        const gy = h * 0.8;
        ground(gy);
        noGlow();
        shooter(ctx, w * 0.3, gy, m * 0.07, gold, { dir: 1, flash: down * 0.8 });
        for (let n = 0; n < 3; n++) mask(w * (0.62 + n * 0.12), h * 0.48 + Math.sin(t + n) * m * 0.02, m * 0.07, down > 0.5, n);
      }
    }

    if (ch === 5) {
      const k = fr % 3, cx = w * 0.5, cy = h * 0.52;
      if (k === 0) {
        const R = m * 0.28 * (1 + 0.04 * beat);
        drums(cx, cy, R);
        lionRing(cx, cy, R, t * 0.7 + beat * 0.08);
        ronin(cx, cy + m * 0.1, m * 0.05);
      } else if (k === 1) {
        // close: a lion's head; its eyes narrow on each bar
        lion(w * 0.5, h * 0.5, m * 0.35, -Math.PI / 2 + Math.sin(bar * Math.PI / 2) * 0.1, 3, down > 0.4 ? 1 : 0);
      } else {
        // low: the ronin stands still while the great ring of lions sweeps past
        ground(h * 0.85);
        lionRing(cx, h * 0.5, m * 0.62, t * 0.9, 1);
        ronin(cx, h * 0.85, m * 0.1, 0.05);
      }
    }

    if (ch === 6) {
      // the build: framings every four beats; the masks keep coming
      const k = fr % 4, tight = u;
      if (k === 0) {
        // masks rushing in at the lens
        for (let n = 0; n < 7; n++) {
          const q = ((n / 7 + run.u * 0.5 + fr * 0.13) % 1) ** 2;
          mask(w * 0.5 + (rnd(n, fr) - 0.5) * w * q * 1.4, h * 0.5 + (rnd(n, fr + 1) - 0.5) * h * q, m * (0.02 + q * 0.45), q > 0.5, n);
        }
      } else if (k === 1) {
        eye(w * 0.5, h * 0.5, m * 0.3, 1, Math.sin(Math.floor(bar) * 2.4) * 0.7); // the pupil darts each beat
      } else if (k === 2) {
        // the sword comes out, a little further each beat
        ground(h * 0.85);
        ronin(w * 0.45, h * 0.85, m * 0.12, 0.05);
        pen(m * 0.008, 5);
        const draw = clamp((bar % 4) / 3);
        seg(w * 0.45 + m * 0.05, h * 0.85 - m * 0.2, w * 0.45 + m * (0.05 + 0.4 * draw), h * 0.85 - m * (0.2 + 0.25 * draw));
      } else {
        // the ring of masks tightening round the ronin
        const R = m * lerp(0.5, 0.26, tight) * (1 - 0.05 * beat);
        for (let n = 0; n < 10; n++) {
          const a = (n / 10) * TAU + t * 0.4;
          mask(w * 0.5 + Math.cos(a) * R * 1.4, h * 0.5 + Math.sin(a) * R, m * 0.05, n % 2 === Math.floor(bar) % 2, n);
        }
        ronin(w * 0.5, h * 0.6, m * 0.06);
      }
      sparks(w * 0.5, h, w, 12, h * 0.6);
    }

    if (ch === 7) {
      // the climax: on each drum hit a slash goes through, and a smile splits
      const k = fr % 4;
      if (k === 0 || k === 2) {
        for (let n = 0; n < 5; n++) {
          const x = w * (0.12 + n * 0.19), y = h * 0.48 + Math.sin(n * 2 + t) * m * 0.04, hit = Math.floor(bar) % 5;
          if (n === hit || n === (hit + 4) % 5) split(x, y, m * 0.1, n === hit ? smooth(0, 0.7, bar % 1) : 1, n);
          else mask(x, y, m * 0.1, k === 2, n);
        }
        pen(m * 0.012, 9);
        const sx = w * (0.12 + (Math.floor(bar) % 5) * 0.19), sweep = smooth(0, 0.35, bar % 1);
        ctx.globalAlpha = 1 - smooth(0.35, 0.9, bar % 1);
        seg(sx - m * 0.18, h * 0.48 - m * 0.18 + 0, sx - m * 0.18 + m * 0.36 * sweep, h * 0.48 - m * 0.18 + m * 0.36 * sweep);
        ctx.globalAlpha = 1;
      } else if (k === 1) {
        // the ronin, sword up, drums pushing out from their feet
        const gy = h * 0.82;
        drums(w * 0.5, gy - m * 0.1, m * 0.25, 0.4);
        ground(gy);
        ronin(w * 0.5, gy, m * 0.12, 0.3);
        pen(m * 0.009, 5);
        const a = -Math.PI / 2 + Math.sin(bar * Math.PI) * 0.6;
        seg(w * 0.5 + m * 0.06, gy - m * 0.24, w * 0.5 + m * 0.06 + Math.cos(a) * m * 0.42, gy - m * 0.24 + Math.sin(a) * m * 0.42);
      } else {
        // the lions turn and bow to the one in the middle
        const R = m * 0.3;
        drums(w * 0.5, h * 0.5, R, 0.35);
        for (let n = 0; n < 6; n++) {
          const a = (n / 6) * TAU + Math.floor(bar / 2) * 0.2;
          lion(w * 0.5 + Math.cos(a) * R * 1.4, h * 0.5 + Math.sin(a) * R, m * 0.06 * (1 - 0.15 * beat), a + Math.PI, n, 1);
        }
        ronin(w * 0.5, h * 0.6, m * 0.07, 0.4);
      }
      sparks(w * 0.5, h, w, 24, h * 0.8);
    }

    if (ch === 8) {
      const k = fr % 3, cx = w * 0.5, cy = h * 0.5, R = m * 0.31;
      if (k === 0) {
        pen(m * 0.01, 5);
        ctx.beginPath(); ctx.arc(cx, cy, R * (1 + 0.03 * beat), 0, TAU); ctx.stroke();
        band(cx, cy, R * 0.9, t * 0.2);
        band(cx, cy, R * 1.12, -t * 0.15);
        lion(cx + Math.cos(t * 0.2) * R, cy + Math.sin(t * 0.2) * R, m * 0.06, t * 0.2 + Math.PI / 2, 1);
        lion(cx - Math.cos(t * 0.2) * R, cy - Math.sin(t * 0.2) * R, m * 0.06, t * 0.2 - Math.PI / 2, 2);
        sparks(cx, cy + R * 0.6, R * 1.4, 30, R * 1.4);
        ground(cy + R * 0.55);
        noGlow();
        dancer(ctx, cx, cy + R * 0.55, m * 0.075, gold, bar / 2);
      } else if (k === 1) {
        // first person: looking down at their own feet, stepping on every beat on a gold floor
        pen(m * 0.004, 2);
        for (let n = 0; n < 7; n++) { const y = h * (0.35 + n * 0.1); seg(0, y, w, y); }
        for (const d of [-1, 1]) {
          const up = d === (Math.floor(bar) % 2 ? 1 : -1) ? 1 - bob : 0;
          const fx = w * 0.5 + d * m * 0.16, fy = h * 0.72 - up * m * 0.12;
          pen(m * 0.007, d);
          ctx.beginPath(); ctx.ellipse(fx, fy, m * 0.07, m * 0.15, d * 0.15, 0, TAU); ctx.stroke();
          seg(fx - d * m * 0.02, fy + m * 0.12, fx - d * m * 0.05, h + 5);
          if (!up) drums(fx, fy + m * 0.12, m * 0.05, 0.3);
        }
        sparks(w * 0.5, h * 0.9, w * 0.8, 20, h * 0.5);
      } else {
        // close: the dancer large, the lions' manes flaring behind on the beat
        lion(w * 0.25, h * 0.4, m * 0.16, -Math.PI / 2, 1);
        lion(w * 0.75, h * 0.4, m * 0.16, -Math.PI / 2, 2);
        ground(h * 0.95);
        noGlow();
        dancer(ctx, w * 0.5, h * 0.95, m * 0.2, gold, bar / 2);
      }
    }

    if (ch === 9) {
      const k = fr % 3, gy = h * 0.8, calm = 1 - smooth(0.5, 1, u);
      if (k === 0 || k === 2) {
        // night: the SUV with its tailgate up, the ronin sitting beside it, a gold moon ring
        const moonX = k === 0 ? w * 0.72 : w * 0.3;
        pen(m * 0.006, 3);
        ctx.beginPath(); ctx.arc(moonX, h * 0.28, m * 0.12, 0, TAU); ctx.stroke();
        band(moonX, h * 0.28, m * 0.1, t * 0.1);
        ground(gy);
        truck(k === 0 ? w * 0.4 : w * 0.62, gy, m * 0.04, { open: 1, dir: k === 0 ? 1 : -1, spin: 0 });
        const sx = k === 0 ? w * 0.18 : w * 0.84;
        ronin(sx, gy, m * 0.045, 0.1 * calm);
        sparks(sx, gy, m * 0.15, 8, m * 0.3);
      } else {
        // first person: looking out of the open tailgate; the eye in the sky closes slowly, then opens a sliver
        noGlow();
        pen(m * 0.008, 4);
        ctx.strokeRect(w * 0.12, h * 0.12, w * 0.76, h * 0.7);
        seg(0, h * 0.95, w * 0.12, h * 0.82);
        seg(w, h * 0.95, w * 0.88, h * 0.82);
        pen(m * 0.004, 2);
        seg(w * 0.12, h * 0.62, w * 0.88, h * 0.62);
        eye(w * 0.5, h * 0.36, m * 0.12, lerp(1, 0.2, smooth(0, 1, run.u)) + 0.1 * bob);
        sparks(w * 0.5, h * 0.62, w * 0.6, 6, h * 0.3);
      }
    }
    noGlow();
    ctx.restore();

    // editing on the music: a gold wipe crosses the frame on each new framing,
    // and a soft warm flash marks each new phrase in the louder chapters
    const since = f.bar - run.i * RUN[ch];
    if (since < 1 && ch > 0 && u > 0.02) {
      const x = w * smooth(0, 1, since);
      const g = ctx.createLinearGradient(x - m * 0.2, 0, x, 0);
      g.addColorStop(0, 'rgb(248 220 138 / 0)');
      g.addColorStop(1, `rgb(248 220 138 / ${0.45 * (1 - since)})`);
      ctx.fillStyle = g;
      ctx.fillRect(x - m * 0.2, 0, m * 0.2, h);
    }
    if (f.pu * 16 < 1 && heat > 0.5) {
      ctx.fillStyle = `rgb(255 220 150 / ${Math.min(0.35, 0.35 * down * heat)})`;
      ctx.fillRect(0, 0, w, h);
    }
    // a new chapter opens as an iris from the centre
    const iris = smooth(0, 0.08, u);
    if (ch > 0 && iris < 1) {
      ctx.fillStyle = '#060504';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.55 * iris + 1, 0, TAU, true);
      ctx.fill('evenodd');
    }
  },
};
