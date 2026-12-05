// (Sittin' On) the Dock of the Bay — far from home, resting in a resignation
// that is almost peace: the tide comes and goes, and the water does not mind.
// STYLE: a 1960s soul record sleeve. A duotone photograph in navy and warm
// paper, printed in big halftone dots, one spot colour, a round sticker. The
// dots swell on the beat; cuts land like a page of the sleeve turning.
// STORY: the ronin drives the coast road to the end of a pier, walks out on
// the planks, sits at the edge with boots over the water, watches the boats
// come and go, photographs one, thinks of the road home and does not take it,
// stands and sways with the evening as the sun goes down gold, and ends
// sitting beside the SUV under the dock lamp.
//   0 the sleeve (title)                    1 the coast road in: through the windscreen
//   2 the SUV parked; walking out on the planks  3 sitting down: boots over the water
//   4 boats in and out, gulls                 5 the camera raised to a passing boat
//   6 the road home on a postcard, left unsent  7 standing; a slow sway as the tide goes out
//   8 sundown: the whole bay moving with them (climax)
//   9 night: beside the SUV under the dock lamp
// Inside each chapter the view cuts on the music (every CAD beats).
import { rnd, clamp, walker, shooter, dancer, suv, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.06, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.74, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const NAVY = '#1f262b', PAPER = '#e9dcc2', MID = '#8c8273', SPOT = '#d96b2b';

export default {
  kind: '2d',
  look: { fg: '#1f262b', accent: '#d96b2b', scrim: '#e9dcc2' },
  style: { fps: 8, overlay: 'halftone', grade: 'sepia(0.25) contrast(1.05)', type: 'serif' },
  acts: [
    { at: 0.065, until: 0.145, text: 'A long way from where all this started.' },
    { at: 0.155, until: 0.245, text: 'The road runs out where the water begins.' },
    { at: 0.255, until: 0.345, text: 'Sit down. The water keeps its own time.' },
    { at: 0.355, until: 0.445, text: 'Boats arrive and leave. You do not have to.' },
    { at: 0.455, until: 0.545, text: 'Keep one or two of them, on film.' },
    { at: 0.555, until: 0.645, text: 'The road back is right there. You let it wait.' },
    { at: 0.655, until: 0.735, text: 'The tide goes out. You stand up and sway with it.' },
    { at: 0.745, until: 0.855, text: 'For a while the whole bay moves with you.' },
    { at: 0.865, until: 0.975, text: 'Let the evening go by. It owes you nothing, and you owe it less.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const beat = f.beat ?? 0, down = f.down ?? 0, en = f.energy ?? 0.85;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch], E = every(f, cad), v = E.i, b = bar - E.i * cad;
    const push = 0.35 + 0.65 * smooth(0.2, 0.76, p) * (1 - 0.6 * smooth(0.86, 0.92, p));
    const amp = (0.5 + 0.5 * en) * push;
    const step = Math.abs(Math.sin(bar * Math.PI));
    const night = ch === 9, eve = ch === 7 || ch === 8;
    const BG = night ? NAVY : PAPER;
    const swell = 1 + 0.25 * beat * amp; // halftone dots grow on the beat

    const frame = (cx, cy, z, fn) => {
      const zz = z * (1.03 + 0.1 * E.u);
      ctx.save();
      ctx.translate(w / 2 + Math.sin(t * 0.4) * m * 0.035, h / 2 + Math.cos(t * 0.3) * m * 0.015 + beat * amp * m * 0.01);
      ctx.scale(zz, zz);
      ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    };
    const dots = (x0, y0, x1, y1, tone, color) => {
      const sp = m * 0.02;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let y = y0; y < y1; y += sp) for (let x = x0 + ((y / sp) % 2) * sp * 0.5; x < x1; x += sp) {
        const r = sp * 0.5 * Math.sqrt(Math.max(0, Math.min(1, tone(x, y) * swell)));
        if (r < 0.4) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
      }
      ctx.fill();
    };
    const water = (top, drop = 0, dark = night) => {
      ctx.fillStyle = dark ? '#141a1e' : MID;
      ctx.fillRect(-w, top + drop, w * 3, h * 2);
      ctx.strokeStyle = dark ? 'rgba(233,220,194,0.35)' : 'rgba(233,220,194,0.7)';
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let i = 0; i < 26; i++) {
        const y = top + drop + ((i / 26) ** 1.5) * (h - top) + Math.sin(bar * Math.PI * 0.5 + i) * m * 0.003, x = (rnd(i, 1) * w + t * m * 0.03 * (1 + i * 0.1)) % (w * 1.2) - w * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + m * (0.03 + 0.08 * (i / 26)), y);
        ctx.stroke();
      }
    };
    const boat = (x, y, s, color, bob = true) => {
      y += bob ? Math.sin(t * 1.3 + x * 0.01) * s * 0.15 : 0;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - s * 3, y);
      ctx.lineTo(x + s * 3, y);
      ctx.lineTo(x + s * 2.4, y + s * 0.8);
      ctx.lineTo(x - s * 2.6, y + s * 0.8);
      ctx.fill();
      ctx.fillRect(x - s * 1.2, y - s * 1.1, s * 1.8, s * 1.1);
      ctx.fillRect(x - s * 0.2, y - s * 2.2, s * 0.25, s * 1.2);
    };
    const pilings = (y, n, x0, x1, len, color) => {
      ctx.fillStyle = color;
      for (let i = 0; i < n; i++) ctx.fillRect(lerp(x0, x1, i / (n - 1)) - m * 0.006, y, m * 0.012, len);
    };
    const gulls = (n, y0, color = NAVY) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.2, m * 0.004);
      for (let i = 0; i < n; i++) {
        const x = ((t * m * (0.04 + 0.01 * i) + i * w * 0.23) % (w * 1.3)) - w * 0.15, y = y0 + h * 0.04 * Math.sin(i * 2 + t * 0.5), fl = Math.sin(bar * Math.PI * 2 + i) * m * 0.012;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.02, y + fl);
        ctx.quadraticCurveTo(x - m * 0.01, y - m * 0.008, x, y);
        ctx.quadraticCurveTo(x + m * 0.01, y - m * 0.008, x + m * 0.02, y + fl);
        ctx.stroke();
      }
    };
    const sunset = (cx, cy, r) => {
      ctx.fillStyle = SPOT;
      ctx.beginPath();
      ctx.arc(cx, cy, r * (1 + 0.04 * beat * amp), Math.PI, 0);
      ctx.fill();
    };

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);
    const hor = h * 0.55;

    // ---------- places ----------
    const sleeve = () => {
      ctx.fillStyle = PAPER;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = SPOT;
      ctx.fillRect(-w, -h, w * 3, h * 1.12);
      const px = w * 0.08, py = h * 0.16, pw = w * 0.84, ph = h * 0.74;
      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();
      dots(px, py, px + pw, py + ph * 0.55, (x, y) => 0.15 + 0.7 * ((y - py) / (ph * 0.55)) ** 1.4, NAVY);
      ctx.fillStyle = PAPER;
      ctx.beginPath();
      ctx.arc(px + pw * 0.7, py + ph * 0.35, m * 0.08, 0, TAU);
      ctx.fill();
      water(py + ph * 0.55, 0, false);
      ctx.fillStyle = NAVY;
      ctx.fillRect(px + pw * 0.45, py + ph * 0.62, pw * 0.6, m * 0.025);
      pilings(py + ph * 0.62, 7, px + pw * 0.48, px + pw * 0.98, m * 0.12, NAVY);
      boat(px + pw * 0.2 + p * 20 * pw * 0.05, py + ph * 0.52, m * 0.012, NAVY);
      gulls(2, py + ph * 0.2);
      ctx.restore();
      ctx.save();
      ctx.translate(w * 0.86, h * 0.2);
      ctx.rotate(t * 0.5);
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.07, 0, TAU);
      ctx.fill();
      ctx.fillStyle = PAPER;
      ctx.font = `700 ${m * 0.03}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('MONO', 0, m * 0.01);
      ctx.restore();
      ctx.fillStyle = NAVY;
      ctx.font = `600 ${m * 0.022}px "Familjen Grotesk", Arial, sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillText('RN-075  ·  SIDE A', w * 0.92, h * 0.96);
      ctx.textAlign = 'left';
    };
    const coastRoad = () => {
      // first person through the windscreen: the coast road, the bay opening on the right
      dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.1 + 0.6 * (y / hor) ** 1.6, NAVY);
      water(hor);
      ctx.fillStyle = '#b8aa90';
      ctx.beginPath();
      ctx.moveTo(-w * 0.1, hor);
      ctx.lineTo(w * 0.45, hor);
      ctx.lineTo(w * 0.7, h);
      ctx.lineTo(-w * 0.1, h);
      ctx.fill();
      ctx.fillStyle = PAPER;
      for (let i = 0; i < 6; i++) {
        const q = ((i + bar * 0.5) % 6) / 6, z = q * q;
        ctx.fillRect(lerp(w * 0.4, w * 0.2, z), lerp(hor, h, z), m * 0.006 * (1 + 6 * z), h * 0.03 * (0.2 + z));
      }
      boat(w * 0.75 + Math.sin(t * 0.2) * m * 0.05, hor - m * 0.005, m * 0.01, NAVY);
      ctx.fillStyle = NAVY;
      ctx.fillRect(-w, h * 0.82, w * 3, h);
      ctx.fillRect(-w, -h, w * 3, h * 1.05);
      ctx.fillRect(-w, -h, w * 1.04, h * 3);
      ctx.fillRect(w * 0.96, -h, w, h * 3);
      ctx.strokeStyle = NAVY;
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 1.05, m * 0.27, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      // a hand drumming the wheel on the beat; the radio dial glowing
      ctx.fillStyle = '#2c3640';
      ctx.beginPath();
      ctx.ellipse(w * 0.52, h * 0.85 - beat * m * 0.025, m * 0.035, m * 0.045, 0, 0, TAU);
      ctx.ellipse(w * 0.12, h * 0.86, m * 0.035, m * 0.045, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = SPOT;
      ctx.fillRect(w * 0.7, h * 0.9, m * 0.12, m * 0.025);
      ctx.fillStyle = PAPER;
      ctx.fillRect(w * 0.7 + ((t * 0.05) % 1) * m * 0.12, h * 0.9, m * 0.004, m * 0.025);
    };
    const pier = (walk) => {
      dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.1 + 0.6 * (y / hor) ** 1.6, NAVY);
      water(hor);
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 1.1);
      ctx.lineTo(w * 0.47, hor + m * 0.01);
      ctx.lineTo(w * 0.53, hor + m * 0.01);
      ctx.lineTo(w * 0.9, h * 1.1);
      ctx.fill();
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(1, m * 0.002);
      for (let i = 1; i < 18; i++) {
        const q = (i / 18) ** 2, y = lerp(hor + m * 0.01, h, q);
        ctx.beginPath();
        ctx.moveTo(lerp(w * 0.47, w * 0.1, q), y);
        ctx.lineTo(lerp(w * 0.53, w * 0.9, q), y);
        ctx.stroke();
      }
      suv(ctx, w * 0.2, h * 0.98, m * 0.05, NAVY, { glass: MID });
      const d = lerp(0.82, 0.25, walk);
      walker(ctx, w * 0.5 + Math.sin(bar * Math.PI) * m * 0.004, lerp(hor, h, d) - step * m * 0.01 * d, m * 0.09 * d, PAPER);
      gulls(3, h * 0.2);
    };
    const planks = () => {
      // first person: own boots on the planks, a step on every beat, the bay at the end
      dots(-w * 0.1, 0, w * 1.1, h * 0.3, (x, y) => 0.1 + 0.4 * (y / (h * 0.3)), NAVY);
      water(h * 0.3);
      ctx.fillStyle = '#6b5f50';
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 1.1);
      ctx.lineTo(w * 0.44, h * 0.3);
      ctx.lineTo(w * 0.56, h * 0.3);
      ctx.lineTo(w * 0.8, h * 1.1);
      ctx.fill();
      ctx.strokeStyle = NAVY;
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let i = 0; i < 14; i++) {
        const q = ((i / 14 + bar * 0.03) % 1) ** 2, y = lerp(h * 0.3, h * 1.1, q);
        ctx.beginPath();
        ctx.moveTo(lerp(w * 0.44, w * 0.2, q), y);
        ctx.lineTo(lerp(w * 0.56, w * 0.8, q), y);
        ctx.stroke();
      }
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const x = w * (0.5 + s * 0.08), y = h * 0.78 - lift * h * 0.12;
        ctx.fillStyle = '#2c3640';
        ctx.beginPath();
        ctx.moveTo(x - m * 0.06, h * 1.1);
        ctx.lineTo(x - m * 0.045, y);
        ctx.lineTo(x + m * 0.045, y);
        ctx.lineTo(x + m * 0.06, h * 1.1);
        ctx.fill();
        ctx.fillStyle = NAVY;
        ctx.beginPath();
        ctx.ellipse(x, y - m * 0.03, m * 0.055, m * 0.08, 0, 0, TAU);
        ctx.fill();
      }
    };
    const edge = (whistle) => {
      // first person, looking down past own knees: boots over the water, the bay ahead
      dots(-w * 0.1, 0, w * 1.1, h * 0.35, (x, y) => 0.08 + 0.4 * (y / (h * 0.35)), NAVY);
      water(h * 0.35);
      boat(((t * m * 0.03) % (w * 1.3)) - w * 0.15, h * 0.33, m * 0.01, NAVY);
      if (whistle > 0) {
        ctx.strokeStyle = SPOT;
        ctx.lineWidth = Math.max(1.5, m * 0.004);
        ctx.beginPath();
        const n = Math.floor(200 * whistle);
        for (let i = 0; i <= n; i++) {
          const a = i * 0.16, x = w * 0.08 + i * w * 0.0042 + Math.cos(a) * m * 0.03, y = h * 0.16 + Math.sin(a) * m * 0.03 + Math.sin(i * 0.03) * m * 0.03;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = NAVY;
      ctx.fillRect(-w, h * 0.5, w * 3, m * 0.04);
      for (const s of [-1, 1]) {
        // the boots swing, one kick on each beat
        const swing = Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)) * m * 0.025;
        const x = w * (0.5 + s * 0.11);
        ctx.fillStyle = '#2c3640';
        ctx.beginPath();
        ctx.moveTo(x - m * 0.05, h * 0.46);
        ctx.lineTo(x + m * 0.05, h * 0.46);
        ctx.lineTo(x + m * 0.04 + swing, h * 0.7);
        ctx.lineTo(x - m * 0.04 + swing, h * 0.7);
        ctx.fill();
        ctx.fillStyle = NAVY;
        ctx.beginPath();
        ctx.ellipse(x + swing, h * 0.73, m * 0.06, m * 0.035, 0, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#2c3640';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * (0.5 + s * 0.11), h * 0.46, m * 0.08, m * 0.06, 0, 0, TAU);
        ctx.fill();
      }
    };
    const dock = (bx, figure, tone = 0.12, drop = 0) => {
      // the ronin at the dock edge from the side; the bay, a boat, gulls
      dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => tone + 0.55 * (y / hor) ** 1.3, NAVY);
      if (eve) sunset(w * 0.68, hor - m * 0.02, m * (0.12 + 0.04 * (ch === 8 ? u : 0)));
      if (drop > 0) {
        ctx.fillStyle = '#6b5f50';
        ctx.fillRect(-w, hor, w * 3, drop + m * 0.01);
      }
      water(hor, drop);
      if (bx !== null) boat(bx, hor - m * 0.005 + drop, m * 0.03, NAVY);
      ctx.fillStyle = NAVY;
      ctx.fillRect(-w, h * 0.72, w * 1.55, m * 0.035);
      pilings(h * 0.72, 5, w * 0.04, w * 0.5, h * 0.4, NAVY);
      gulls(3, h * 0.18);
      figure(w * 0.4, h * 0.72);
    };
    const sitting = (x, y) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, 0.75);
      walker(ctx, 0, 0, m * 0.07, NAVY);
      ctx.restore();
      ctx.strokeStyle = NAVY;
      ctx.lineWidth = m * 0.014;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + m * 0.04 + Math.sin(bar * Math.PI) * m * 0.015, y + m * 0.08);
      ctx.stroke();
    };
    const viewfinder = () => {
      // through the camera: the boat crossing the frame, a frame on every downbeat
      dots(-w * 0.1, 0, w * 1.1, h * 0.5, (x, y) => 0.12 + 0.5 * (y / (h * 0.5)), NAVY);
      water(h * 0.5);
      boat(lerp(w * 1.0, w * 0.1, E.u), h * 0.5, m * 0.07, NAVY);
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.rect(-w, -h, w * 3, h * 3);
      ctx.rect(w * 0.12, h * 0.1, w * 0.76, h * 0.78);
      ctx.fill('evenodd');
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = Math.max(1, m * 0.003);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.49, m * 0.05, 0, TAU);
      ctx.moveTo(w / 2 - m * 0.07, h * 0.49);
      ctx.lineTo(w / 2 + m * 0.07, h * 0.49);
      ctx.stroke();
      ctx.fillStyle = PAPER;
      ctx.font = `${m * 0.035}px serif`;
      ctx.fillText(`${(Math.floor(bar / 4) % 36) + 1}`, w * 0.82, h * 0.95);
      if (down > 0.05) {
        ctx.fillStyle = `rgba(233,220,194,${0.45 * down})`;
        ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.78);
      }
    };
    const postcard = () => {
      // the postcard: the highway home, a stamp, nothing written yet
      water(h * 0.0);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.06 + Math.sin(t * 0.4) * 0.02);
      ctx.fillStyle = PAPER;
      ctx.fillRect(-m * 0.5, -m * 0.32, m, m * 0.64);
      ctx.save();
      ctx.beginPath();
      ctx.rect(-m * 0.46, -m * 0.28, m * 0.5, m * 0.56);
      ctx.clip();
      dots(-m * 0.46, -m * 0.28, m * 0.04, m * 0.05, (x, y) => 0.2 + 0.5 * ((y + m * 0.28) / (m * 0.33)), NAVY);
      ctx.fillStyle = NAVY;
      ctx.beginPath();
      ctx.moveTo(-m * 0.44, m * 0.28);
      ctx.lineTo(-m * 0.22, m * 0.05);
      ctx.lineTo(-m * 0.18, m * 0.05);
      ctx.lineTo(m * 0.02, m * 0.28);
      ctx.fill();
      ctx.fillStyle = PAPER;
      for (let i = 0; i < 5; i++) {
        const q = ((i / 5 + bar * 0.05) % 1) ** 2;
        ctx.fillRect(lerp(-m * 0.2, -m * 0.21, q), lerp(m * 0.05, m * 0.28, q), m * 0.004 * (1 + 4 * q), m * 0.02 * q + 1);
      }
      ctx.restore();
      ctx.fillStyle = SPOT;
      ctx.fillRect(m * 0.34, -m * 0.26, m * 0.1, m * 0.12);
      ctx.strokeStyle = MID;
      ctx.lineWidth = Math.max(1, m * 0.003);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(m * 0.1, m * (0.0 + i * 0.07));
        ctx.lineTo(m * 0.45, m * (0.0 + i * 0.07));
        ctx.stroke();
      }
      ctx.restore();
    };
    const lamp = () => {
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = PAPER;
        ctx.globalAlpha = 0.4 + 0.6 * rnd(i, Math.floor(bar));
        ctx.fillRect(rnd(i, 41) * w, rnd(i, 42) * hor * 0.8, m * 0.003, m * 0.003);
      }
      ctx.globalAlpha = 1;
      water(hor);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? SPOT : PAPER;
        ctx.fillRect(w * (0.1 + i * 0.22) + Math.sin(t * 0.2 + i) * m * 0.03, hor - m * 0.006, m * 0.006, m * 0.006);
      }
      const g = ctx.createRadialGradient(w * 0.3, h * 0.42, 0, w * 0.3, h * 0.42, m * (0.45 + 0.03 * beat));
      g.addColorStop(0, 'rgba(233,220,194,0.45)');
      g.addColorStop(1, 'rgba(233,220,194,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = '#0d1114';
      ctx.fillRect(-w, h * 0.78, w * 3, h);
      ctx.fillRect(w * 0.3 - m * 0.006, h * 0.42, m * 0.012, h * 0.36);
      ctx.fillStyle = PAPER;
      ctx.fillRect(w * 0.3 - m * 0.02, h * 0.41, m * 0.04, m * 0.015);
      suv(ctx, w * 0.6, h * 0.8, m * 0.055, '#3a434b', { dir: -1, glass: '#8c8273' });
      ctx.save();
      ctx.translate(w * 0.38, h * 0.8);
      ctx.scale(1, 0.8);
      walker(ctx, 0, -step * m * 0.004, m * 0.05, '#3a434b');
      ctx.restore();
    };

    // ---------- chapters ----------
    if (ch === 0) frame(w / 2, h / 2, 1, sleeve);

    if (ch === 1) {
      const kk = v % 3;
      if (kk === 0) frame(w / 2, h / 2, 1, coastRoad);
      if (kk === 1) frame(w / 2, h * 0.6, 1, () => {
        dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.1 + 0.6 * (y / hor) ** 1.6, NAVY);
        water(hor);
        ctx.fillStyle = NAVY;
        ctx.fillRect(-w, hor - m * 0.01, w * 3, m * 0.03);
        suv(ctx, lerp(-m * 0.3, w * 1.1, E.u), hor - m * 0.0, m * 0.03, NAVY, { glass: MID, spin: bar * 2, lights: 0.6 });
        gulls(3, h * 0.2);
      });
      if (kk === 2) frame(w * 0.45, h * 0.7, 1.7, coastRoad);
    }

    if (ch === 2) {
      const kk = v % 3;
      if (kk === 0) frame(w / 2, h / 2, 1, () => pier(smooth(0, 1, u)));
      if (kk === 1) frame(w / 2, h / 2, 1, planks);
      if (kk === 2) frame(w * 0.25, h * 0.85, 2.2, () => pier(smooth(0, 1, u)));
    }

    if (ch === 3) {
      const kk = v % 3;
      if (kk === 0) frame(w / 2, h / 2, 1, () => edge(smooth(0, 0.9, u)));
      if (kk === 1) frame(w / 2, h / 2, 1, () => dock(lerp(w * 1.1, w * 0.8, u), sitting));
      if (kk === 2) frame(w * 0.4, h * 0.68, 2.6, () => dock(null, sitting));
    }

    if (ch === 4) {
      const kk = v % 4;
      if (kk === 0) frame(w / 2, h / 2, 1, () => dock(lerp(w * 1.1, -w * 0.1, E.u), sitting));
      if (kk === 1) frame(w / 2, h / 2, 1, () => edge(1));
      if (kk === 2) frame(w / 2, h * 0.5, 1, () => {
        // wide on the bay: boats crossing each other, gulls over the masts
        dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.1 + 0.55 * (y / hor) ** 1.3, NAVY);
        water(hor);
        boat(lerp(-w * 0.1, w * 1.1, E.u), hor + m * 0.03, m * 0.02, NAVY);
        boat(lerp(w * 1.1, -w * 0.1, E.u), hor + m * 0.005, m * 0.012, '#3a434b');
        gulls(5, h * 0.25);
      });
      if (kk === 3) frame(w * 0.6, h * 0.3, 2.4, () => {
        dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.1 + 0.55 * (y / hor) ** 1.3, NAVY);
        water(hor);
        gulls(6, h * 0.3);
        ctx.fillStyle = NAVY;
        ctx.fillRect(w * 0.55, h * 0.4, m * 0.012, h * 0.3);
        // a gull landing on a piling on the downbeat
        const land = smooth(0, 0.7, (bar % 4) / 4);
        ctx.beginPath();
        ctx.ellipse(w * 0.55 + (1 - land) * m * 0.2, h * 0.4 - m * 0.015 - (1 - land) * m * 0.1, m * 0.025, m * 0.012, 0, 0, TAU);
        ctx.fill();
      });
    }

    if (ch === 5) {
      const kk = v % 3;
      const fl = Math.exp(-((bar / 4) % 1) * 12);
      if (kk === 0) frame(w / 2, h / 2, 1, () => dock(lerp(w * 0.9, w * 0.35, E.u), (x, y) => shooter(ctx, x, y, m * 0.07, NAVY, { flash: fl })));
      if (kk === 1) frame(w / 2, h / 2, 1, viewfinder);
      if (kk === 2) frame(w * 0.45, h * 0.6, 2.4, () => dock(null, (x, y) => shooter(ctx, x, y, m * 0.07, NAVY, { flash: fl })));
    }

    if (ch === 6) {
      const kk = v % 3;
      if (kk === 0) frame(w / 2, h / 2, 1, postcard);
      if (kk === 1) frame(w / 2, h / 2, 1, () => dock(null, sitting, 0.25));
      if (kk === 2) frame(w / 2, h / 2, 1, () => {
        // over the shoulder: the SUV back up the pier, the road climbing away inland
        dots(-w * 0.1, 0, w * 1.1, h * 0.5, (x, y) => 0.25 + 0.5 * (y / (h * 0.5)), NAVY);
        ctx.fillStyle = MID;
        ctx.fillRect(-w, h * 0.5, w * 3, h);
        ctx.fillStyle = PAPER;
        ctx.beginPath();
        ctx.moveTo(w * 0.45, h * 1.1);
        ctx.quadraticCurveTo(w * 0.6, h * 0.6, w * 0.9, h * 0.5);
        ctx.lineTo(w * 0.92, h * 0.5);
        ctx.quadraticCurveTo(w * 0.65, h * 0.62, w * 0.6, h * 1.1);
        ctx.fill();
        suv(ctx, w * 0.62, h * 0.72, m * 0.03, NAVY, { glass: MID });
        ctx.fillStyle = NAVY;
        ctx.beginPath();
        ctx.ellipse(w * 0.15, h * 0.95, m * 0.25, m * 0.3, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w * 0.15 - m * 0.3, h * 0.66);
        ctx.lineTo(w * 0.15, h * 0.5 - step * m * 0.005);
        ctx.lineTo(w * 0.15 + m * 0.3, h * 0.66);
        ctx.fill();
      });
    }

    if (eve) {
      const kk = v % 4;
      const drop = h * 0.12 * (ch === 7 ? smooth(0, 1, u) : 1);
      const sway = (x, y) => (ch === 8 ? dancer(ctx, x, y, m * 0.06, NAVY, bar) : (() => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(bar * Math.PI * 0.5) * 0.12);
        walker(ctx, 0, -step * m * 0.006, m * 0.06, NAVY);
        ctx.restore();
      })());
      if (kk === 0) frame(w / 2, h / 2, 1, () => dock(null, sway, 0.35, drop));
      if (kk === 1) frame(w * 0.4, h * 0.6, 2.6, () => dock(null, sway, 0.35, drop));
      if (kk === 2) frame(w / 2, h / 2, 1, () => {
        // the sun on the water, a road of light, the pilings bare and long
        dots(-w * 0.1, 0, w * 1.1, hor, (x, y) => 0.35 + 0.5 * (y / hor), NAVY);
        sunset(w * 0.5, hor, m * 0.18);
        ctx.fillStyle = '#6b5f50';
        ctx.fillRect(-w, hor, w * 3, drop + m * 0.01);
        water(hor, drop);
        ctx.fillStyle = SPOT;
        for (let i = 0; i < 14; i++) {
          const y = hor + drop + i * m * 0.02, wd = m * (0.12 - i * 0.006) * (0.6 + 0.4 * Math.abs(Math.sin(bar * Math.PI * 0.5 + i)));
          ctx.fillRect(w * 0.5 - wd / 2, y, wd, m * 0.006);
        }
        pilings(hor - m * 0.04, 8, w * 0.05, w * 0.95, h * 0.5, NAVY);
        ctx.fillStyle = NAVY;
        ctx.fillRect(-w, hor - m * 0.05, w * 0.45 + w, m * 0.02);
        sway(w * 0.3, hor - m * 0.05);
        gulls(ch === 8 ? 7 : 4, h * 0.2);
      });
      if (kk === 3) frame(w / 2, h / 2, 1, () => {
        // first person: own boots stepping on the planks at the edge, the sun beyond
        dots(-w * 0.1, 0, w * 1.1, h * 0.4, (x, y) => 0.3 + 0.5 * (y / (h * 0.4)), NAVY);
        sunset(w * 0.5, h * 0.4, m * 0.14);
        water(h * 0.4);
        ctx.fillStyle = '#6b5f50';
        ctx.fillRect(-w, h * 0.62, w * 3, h);
        for (const s of [-1, 1]) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
          const x = w * (0.5 + s * 0.1) + s * lift * m * (ch === 8 ? 0.05 : 0.02), y = h * 0.82 - lift * h * 0.1;
          ctx.fillStyle = '#2c3640';
          ctx.fillRect(x - m * 0.045, y, m * 0.09, h);
          ctx.fillStyle = NAVY;
          ctx.beginPath();
          ctx.ellipse(x, y, m * 0.055, m * 0.08, s * lift * 0.3, 0, TAU);
          ctx.fill();
        }
      });
    }

    if (night) {
      const kk = v % 3;
      if (kk === 0) frame(w / 2, h / 2, 1, lamp);
      if (kk === 1) frame(w * 0.38, h * 0.7, 2.4, lamp);
      if (kk === 2) frame(w / 2, h / 2, 1, () => {
        // the bay at night: boat lights going out one by one, the lighthouse beam turning
        const ba = t * 0.6, lx = w * 0.85, ly = hor - m * 0.06;
        ctx.fillStyle = 'rgba(233,220,194,0.22)';
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + Math.cos(ba) * w * 1.2, ly + Math.sin(ba) * m * 0.12 - m * 0.05);
        ctx.lineTo(lx + Math.cos(ba) * w * 1.2, ly + Math.sin(ba) * m * 0.12 + m * 0.05);
        ctx.fill();
        ctx.fillStyle = PAPER;
        ctx.fillRect(lx - m * 0.008, ly, m * 0.016, m * 0.06);
        for (let i = 0; i < 70; i++) {
          ctx.fillStyle = PAPER;
          ctx.globalAlpha = 0.3 + 0.7 * rnd(i, Math.floor(bar));
          ctx.fillRect(rnd(i, 41) * w, rnd(i, 42) * hor, m * 0.003, m * 0.003);
        }
        ctx.globalAlpha = 1;
        water(hor);
        for (let i = 0; i < 6; i++) {
          if (i / 6 < u * 0.8) continue;
          const x = w * (0.08 + i * 0.16) + Math.sin(t * 0.2 + i) * m * 0.03;
          ctx.fillStyle = i % 2 ? SPOT : PAPER;
          ctx.fillRect(x, hor - m * 0.006, m * 0.008, m * 0.008);
          ctx.globalAlpha = 0.5;
          ctx.fillRect(x, hor + m * 0.01, m * 0.008, m * 0.05);
          ctx.globalAlpha = 1;
        }
      });
    }

    // a page of the sleeve turning on the cut: a paper edge sweeping across in half a beat
    if (ch > 0 && b < 0.5) {
      const q = b / 0.5;
      ctx.fillStyle = night ? NAVY : PAPER;
      ctx.fillRect(lerp(w, -w * 0.3, q), 0, w * 0.3, h);
      ctx.fillStyle = SPOT;
      ctx.fillRect(lerp(w, -w * 0.3, q), 0, m * 0.01, h);
    }
    if (eve) {
      ctx.fillStyle = `rgba(217,107,43,${clamp(0.18 * down * amp, 0, 0.3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
