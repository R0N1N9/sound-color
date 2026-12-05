// I Don't Know — Kat Edmonson. Sweet, wistful uncertainty: half in love and
// not sure what to do about it, said with a shrug and a smile.
// STYLE: a smoky jazz-club lithograph, greasy crayon on stone, drawn on tens.
// Every angle gets its own stone: ink-dark rooms, cream daylight-bright
// close-ups, whole frames flooded red, sepia streets. A red velvet curtain
// sweeps between angles.
// STORY: a rainy night. The ronin parks the SUV outside a small club, sits
// through the late set and keeps glancing at someone in a red hat across the
// room. The drink goes warm deciding. They step outside instead, lean on the
// SUV, photograph the window, and the music leaks out to them; their feet
// decide before they do. They dance alone under the lamp while the someone
// watches from the glass, smiling, and they drive off still not knowing.
//   0 the sign in the rain (title)   1 arriving: wipers, the kerb, boots in the door
//   2 the late set: singer, band, the room from above   3 the red hat across the room
//   4 deciding: the glass, the clock, the empty chair    5 out the door instead
//   6 leaning on the SUV, the camera at the window       7 the music leaks out, feet tapping
//   8 dancing alone under the lamp (climax)              9 driving off, the sign in the mirror
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.87];
const HEAT = [0.3, 0.4, 0.5, 0.5, 0.55, 0.6, 0.65, 0.8, 1, 0.45];
const RUN = [8, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });
const CREAM = '#efe6d2', SEPIA = '#5a4330', INK = '#24180f', RED = '#b8432f', GOLD = '#f3d38e', DEEP = '#0d0905';

export default {
  kind: '2d',
  look: { fg: '#f6efe0', accent: '#d9734f', scrim: '#24180f' },
  style: { fps: 10, overlay: 'paper', grade: 'sepia(0.2) contrast(1.15) brightness(1.1)', type: 'hand', kick: 0.5 },
  acts: [
    act(1, 'Rain, a parking spot, a door with music behind it.'),
    act(2, 'A late set. Nobody here knows you.'),
    act(3, 'Except, maybe, someone across the room.'),
    act(4, 'Cross the room, or don\'t. The drink goes warm deciding.'),
    act(5, 'Some air, then. The street is easier to talk to.'),
    act(6, 'Take a picture of the window. Safer than walking back in.'),
    act(7, 'The tune finds you anyway.'),
    act(8, 'You still don\'t know. Your feet seem to.'),
    act(9, 'Not knowing, and smiling about it.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), kf = Math.floor(t * 10);
    const { i: ch, u } = cut(p, MARKS);
    const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
    const run = every(f, RUN[ch]);
    const k = run.i, ru = run.u, since = bar - k * RUN[ch];
    const bob = bounce(f), nod = (1 - bob) * heat;

    // crayon on stone: every fill is laid down as grainy strokes that re-draw each frame
    const crayon = (x, y, cw, ch2, color, density = 1, seed = 0) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, cw, ch2);
      ctx.strokeStyle = mix(color, CREAM, 0.3, 0.3);
      ctx.lineWidth = 1;
      const n = Math.floor((cw * ch2) / 3000 * density);
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const sx = x + rnd(i, seed + kf) * cw, sy = y + rnd(i, seed + kf + 7) * ch2;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + m * 0.02, sy - m * 0.012);
      }
      ctx.stroke();
    };
    const smoke = (cx, cy, r, a = 0.18, col = '239,230,210') => {
      for (let i = 0; i < 7; i++) {
        const ang = t * 0.25 + i * 0.9, d = r * (0.3 + 0.7 * rnd(i, 4));
        const x = cx + Math.cos(ang) * d, y = cy + Math.sin(ang * 0.7) * d * 0.5;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 0.6);
        g.addColorStop(0, `rgba(${col},${a})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    };
    const spot = (cx, top, bottom, spread, a = 0.32) => {
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, `rgba(255,236,190,${a})`);
      g.addColorStop(1, 'rgba(255,236,190,0.04)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - spread * 0.1, top);
      ctx.lineTo(cx + spread * 0.1, top);
      ctx.lineTo(cx + spread, bottom);
      ctx.lineTo(cx - spread, bottom);
      ctx.fill();
    };
    const rain = (a = 0.35, col = '239,230,210', slant = 0.25) => {
      ctx.strokeStyle = `rgba(${col},${a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 70; i++) {
        const x = rnd(i, 21) * w * 1.2 - w * 0.1, y = ((rnd(i, 22) + t * (1.2 + rnd(i, 23))) % 1) * h * 1.1 - h * 0.05;
        ctx.moveTo(x, y);
        ctx.lineTo(x - slant * m * 0.05, y + m * 0.05);
      }
      ctx.stroke();
    };
    // the someone: a red hat, a long coat
    const redhat = (x, y, s, col = INK) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.55, y);
      ctx.lineTo(x - s * 0.3, y - s * 2.4);
      ctx.lineTo(x + s * 0.3, y - s * 2.4);
      ctx.lineTo(x + s * 0.55, y);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y - s * 2.7, s * 0.32, 0, TAU);
      ctx.fill();
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.ellipse(x, y - s * 2.95, s * 0.75, s * 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(x - s * 0.35, y - s * 3.35, s * 0.7, s * 0.42);
    };
    const sign = (x, y, sw, sh, lit = 1) => {
      ctx.strokeStyle = RED;
      ctx.lineWidth = m * 0.008;
      ctx.strokeRect(x, y, sw, sh);
      for (let i = 0; i < 14; i++) {
        const on = ((i + Math.floor(bar)) % 3) && i / 14 < lit;
        ctx.fillStyle = on ? GOLD : 'rgba(243,211,142,0.2)';
        ctx.beginPath();
        ctx.arc(x + (i / 13) * sw, y, m * 0.007, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = lit > 0.5 ? CREAM : 'rgba(239,230,210,0.4)';
      ctx.font = `italic 600 ${sh * 0.48}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText('late set', x + sw / 2, y + sh * 0.65);
    };
    const notes = (x0, y0, n, col = '243,211,142', spread = 0.15) => {
      for (let i = 0; i < n; i++) {
        const life = (t * 0.18 + rnd(i, 12)) % 1;
        ctx.fillStyle = `rgba(${col},${0.7 * (1 - life)})`;
        const x = x0 + (Math.sin(t + i * 2.1) * spread + (rnd(i, 13) - 0.5) * spread) * w, y = y0 - life * h * 0.6;
        ctx.beginPath();
        ctx.ellipse(x, y, m * 0.008, m * 0.006, -0.4, 0, TAU);
        ctx.fill();
        ctx.fillRect(x + m * 0.006, y - m * 0.03, m * 0.0025, m * 0.03);
      }
    };
    const skin = '#c99a72';

    // a gentle camera: drifting, nodding on the beat, leaning in through each angle
    ctx.save();
    const zoom = 1 + 0.08 * ru * (0.5 + heat) + 0.015 * beat * heat;
    ctx.translate(w / 2 + Math.sin(t * 0.4) * m * 0.006, h / 2 + nod * m * 0.004);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    const c = (n) => k % n;

    // ---------------- 0: the sign in the rain ----------------
    if (ch === 0) {
      if (c(2) === 0) {
        crayon(0, 0, w, h, INK, 0.6, 1);
        smoke(w * 0.5, h * 0.45, m * 0.4, 0.12);
        sign(w * 0.3, h * 0.32, w * 0.4, h * 0.2);
        rain(0.25);
      } else {
        // the wet street, the sign upside down in a puddle
        crayon(0, 0, w, h, '#120d08', 0.5, 2);
        ctx.save();
        ctx.translate(0, h * 1.25);
        ctx.scale(1, -0.6);
        ctx.globalAlpha = 0.55 + 0.2 * beat;
        sign(w * 0.3, h * 0.45, w * 0.4, h * 0.2);
        ctx.restore();
        for (let i = 0; i < 8; i++) {
          const r = ((bar / 2 + i / 8) % 1) * m * 0.12;
          ctx.strokeStyle = `rgba(243,211,142,${0.4 * (1 - r / (m * 0.12))})`;
          ctx.beginPath();
          ctx.ellipse(w * (0.2 + rnd(i, 3) * 0.6), h * (0.6 + rnd(i, 4) * 0.3), r, r * 0.25, 0, 0, TAU);
          ctx.stroke();
        }
      }
    }

    // ---------------- 1: arriving ----------------
    if (ch === 1) {
      const a = c(3);
      if (a === 0) {
        // the street, sepia: the SUV rolls up to the kerb under the sign
        crayon(0, 0, w, h, '#6b5238', 0.5, 6);
        crayon(0, h * 0.74, w, h * 0.26, '#17110b', 0.6, 7);
        ctx.fillStyle = '#3d2c1c';
        ctx.fillRect(w * 0.05, h * 0.1, w * 0.4, h * 0.64);
        ctx.fillStyle = GOLD;
        ctx.globalAlpha = 0.7 + 0.3 * beat;
        ctx.fillRect(w * 0.12, h * 0.4, w * 0.1, h * 0.34);
        ctx.globalAlpha = 1;
        sign(w * 0.08, h * 0.16, w * 0.3, h * 0.13);
        const x = lerp(w * 1.1, w * 0.68, smooth(0, 0.7, ru));
        suv(ctx, x, h * 0.8, m * 0.06, INK, { dir: -1, glass: '#6b5642', lights: 1 - smooth(0.7, 0.9, ru), spin: -ru * 30 });
        rain(0.3);
      } else if (a === 1) {
        // first person at the wheel: the club a red blur through the wet glass, wipers on the beat
        crayon(0, 0, w, h, '#2a1d12', 0.4, 8);
        for (let i = 0; i < 6; i++) {
          const g = ctx.createRadialGradient(w * (0.2 + i * 0.13), h * 0.38, 0, w * (0.2 + i * 0.13), h * 0.38, m * 0.12);
          g.addColorStop(0, i === 2 ? 'rgba(184,67,47,0.7)' : 'rgba(243,211,142,0.35)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = 'rgba(239,230,210,0.35)';
          ctx.beginPath();
          ctx.arc(rnd(i, 30 + Math.floor(bar)) * w, rnd(i, 31 + Math.floor(bar)) * h * 0.65, m * 0.004, 0, TAU);
          ctx.fill();
        }
        // the wiper sweeps once a beat
        const sw = Math.sin(bar * Math.PI) * 1.1;
        ctx.save();
        ctx.translate(w * 0.3, h * 0.72);
        ctx.rotate(-Math.PI / 2 + sw);
        ctx.fillStyle = DEEP;
        ctx.fillRect(-m * 0.006, -m * 0.55, m * 0.012, m * 0.55);
        ctx.restore();
        ctx.fillStyle = DEEP;
        ctx.fillRect(0, h * 0.7, w, h * 0.3);
        ctx.fillRect(0, 0, w, h * 0.06);
        ctx.lineWidth = m * 0.04;
        ctx.strokeStyle = '#140e08';
        ctx.beginPath();
        ctx.arc(w * 0.38, h * 1.12, m * 0.34, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.fillStyle = skin;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(w * 0.38 + d * m * 0.3, h * 0.88 + (d > 0 ? nod : 0) * m * 0.01, m * 0.035, m * 0.05, 0, 0, TAU);
          ctx.fill();
        }
      } else {
        // close and low: boots on the wet step, the door spilling gold
        crayon(0, 0, w, h, '#1a120b', 0.5, 9);
        const open = smooth(0, 0.5, ru);
        ctx.fillStyle = GOLD;
        ctx.globalAlpha = 0.85 * open;
        ctx.fillRect(w * 0.3, 0, w * 0.4, h * 0.7);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#3a2516';
        ctx.fillRect(w * 0.3, 0, w * 0.4 * (1 - open * 0.8), h * 0.7);
        crayon(0, h * 0.7, w, h * 0.3, SEPIA, 0.7, 10);
        // two boots, one step a beat toward the door
        for (const d of [0, 1]) {
          const lift = (Math.floor(bar) % 2 === d ? 1 - bob : 0) * m * 0.04;
          const x = w * (0.42 + d * 0.14) + ru * w * 0.05;
          ctx.fillStyle = DEEP;
          ctx.beginPath();
          ctx.ellipse(x, h * 0.84 - lift, m * 0.09, m * 0.04, 0, 0, TAU);
          ctx.fill();
          ctx.fillRect(x - m * 0.05, h * 0.5 - lift, m * 0.07, h * 0.34);
        }
        ctx.fillStyle = INK; // the cloak's hem
        ctx.beginPath();
        ctx.moveTo(w * 0.3, h * 0.25);
        ctx.lineTo(w * 0.75, h * 0.25);
        ctx.lineTo(w * 0.72 + Math.sin(t * 3) * m * 0.01, h * 0.6);
        ctx.lineTo(w * 0.33, h * 0.6);
        ctx.fill();
        rain(0.2, '243,211,142', 0.1);
      }
    }

    // ---------------- 2: the late set ----------------
    if (ch === 2) {
      const a = c(3);
      if (a === 0) {
        // the singer in the spot; the ronin's hat among the backs of heads
        crayon(0, 0, w, h, '#4a3524', 0.5, 12);
        spot(w * 0.5, 0, h * 0.85, w * 0.22, 0.3 + 0.08 * down);
        crayon(0, h * 0.78, w, h * 0.22, SEPIA, 0.8, 13);
        const sway = Math.sin(bar * Math.PI * 0.5) * m * 0.015;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + sway - m * 0.07, h * 0.8);
        ctx.quadraticCurveTo(w * 0.5 + sway, h * 0.45, w * 0.5 + sway + m * 0.07, h * 0.8);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w * 0.5 + sway, h * 0.42, m * 0.035, 0, TAU);
        ctx.fill();
        ctx.fillRect(w * 0.5 + m * 0.06, h * 0.45, m * 0.006, h * 0.35);
        smoke(w * 0.5, h * 0.3, m * 0.3, 0.1 + 0.05 * beat);
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = DEEP;
          ctx.beginPath();
          ctx.arc(w * (0.08 + i * 0.14), h * 0.98 - (i % 2) * nod * m * 0.01, m * 0.06, 0, TAU);
          ctx.fill();
        }
        walker(ctx, w * 0.36, h * 1.12 - nod * m * 0.01, m * 0.07, DEEP);
      } else if (a === 1) {
        // the band, close and red: a double bass's scroll and strings, brushes on a snare
        crayon(0, 0, w, h, RED, 0.8, 14);
        ctx.save();
        ctx.translate(w * 0.32, h * 0.55);
        ctx.rotate(-0.25);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(0, h * 0.35, m * 0.28, m * 0.38, 0, 0, TAU);
        ctx.fill();
        ctx.fillRect(-m * 0.03, -h * 0.6, m * 0.06, h * 0.9);
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 1.5;
        for (let s2 = 0; s2 < 4; s2++) {
          const vib = Math.sin(t * 40 + s2) * beat * m * 0.006;
          ctx.beginPath();
          ctx.moveTo(-m * 0.018 + s2 * m * 0.012 + vib, -h * 0.55);
          ctx.lineTo(-m * 0.018 + s2 * m * 0.012 - vib, h * 0.5);
          ctx.stroke();
        }
        ctx.restore();
        // the snare and two brushes sweeping on the beat
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.ellipse(w * 0.72, h * 0.78, m * 0.22, m * 0.06, 0, 0, TAU);
        ctx.fill();
        for (const d of [-1, 1]) {
          const sw = Math.sin(bar * Math.PI + (d > 0 ? 0 : 1.2)) * 0.5;
          ctx.save();
          ctx.translate(w * 0.72 + d * m * 0.12, h * 0.4);
          ctx.rotate(sw * d);
          ctx.strokeStyle = INK;
          ctx.lineWidth = m * 0.012;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, h * 0.34);
          ctx.stroke();
          ctx.lineWidth = 1;
          for (let b = 0; b < 9; b++) {
            ctx.beginPath();
            ctx.moveTo(0, h * 0.34);
            ctx.lineTo((b - 4) * m * 0.006, h * 0.4);
            ctx.stroke();
          }
          ctx.restore();
        }
      } else {
        // the room from above: round tables in pools of light, the hat at one of them
        crayon(0, 0, w, h, '#1d140c', 0.4, 15);
        for (let i = 0; i < 9; i++) {
          const x = w * (0.12 + (i % 3) * 0.36 + (Math.floor(i / 3) % 2) * 0.12), y = h * (0.2 + Math.floor(i / 3) * 0.32);
          const g = ctx.createRadialGradient(x, y, 0, x, y, m * 0.16);
          g.addColorStop(0, `rgba(243,211,142,${0.35 + 0.1 * (i % 2 ? beat : 0)})`);
          g.addColorStop(1, 'rgba(243,211,142,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x - m * 0.2, y - m * 0.2, m * 0.4, m * 0.4);
          ctx.fillStyle = '#6b5238';
          ctx.beginPath();
          ctx.arc(x, y, m * 0.05, 0, TAU);
          ctx.fill();
          // heads from above, nodding
          for (let j = 0; j < 2; j++) {
            if (rnd(i, j + 40) < 0.4) continue;
            const an = rnd(i, j + 41) * TAU;
            ctx.fillStyle = DEEP;
            ctx.beginPath();
            ctx.arc(x + Math.cos(an) * m * (0.08 + 0.004 * nod), y + Math.sin(an) * m * 0.08, m * 0.022, 0, TAU);
            ctx.fill();
          }
        }
        // our hat: a straw cone from above, and across the room a red one
        const hx = w * 0.12 + m * 0.08, hy = h * 0.52;
        ctx.fillStyle = '#c8a86a';
        ctx.beginPath();
        ctx.arc(hx, hy, m * 0.035, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = SEPIA;
        ctx.beginPath();
        ctx.arc(hx, hy, m * 0.012, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.84 - m * 0.08, h * 0.2, m * 0.032, 0, TAU);
        ctx.fill();
      }
    }

    // ---------------- 3: the red hat across the room ----------------
    if (ch === 3) {
      const a = c(3);
      if (a === 0) {
        // first person: their hands round a glass; across the room, under a lamp, the red hat
        crayon(0, 0, w, h, '#8a6a4a', 0.6, 16);
        spot(w * 0.7, 0, h * 0.55, w * 0.16, 0.3);
        redhat(w * 0.7, h * 0.52, m * 0.06);
        crayon(0, h * 0.55, w, h * 0.45, INK, 0.5, 17);
        const gx = w * 0.36, gy = h * 0.6, gw = m * 0.12, gh = m * 0.22;
        ctx.fillStyle = 'rgba(239,230,210,0.15)';
        ctx.fillRect(gx - gw / 2, gy, gw, gh);
        ctx.fillStyle = RED;
        ctx.fillRect(gx - gw / 2, gy + gh * 0.2, gw, gh * 0.8);
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = m * 0.004;
        ctx.strokeRect(gx - gw / 2, gy, gw, gh);
        for (const d of [-1, 1]) {
          const tap = (Math.floor(bar * 2) % 2 === (d > 0 ? 1 : 0)) ? m * 0.008 : 0;
          ctx.fillStyle = skin;
          ctx.beginPath();
          ctx.ellipse(gx + d * gw * 0.62, gy + gh * 0.6 - tap, m * 0.045, m * 0.06, d * 0.3, 0, TAU);
          ctx.fill();
        }
      } else if (a === 1) {
        // cream and close: the red hat's brim, a small smile under it
        crayon(0, 0, w, h, CREAM, 0.6, 18);
        const tilt = Math.sin(bar * Math.PI * 0.5) * 0.06;
        ctx.save();
        ctx.translate(w * 0.5, h * 0.62);
        ctx.rotate(tilt);
        ctx.fillStyle = '#d8b892';
        ctx.beginPath();
        ctx.ellipse(0, 0, m * 0.2, m * 0.28, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.ellipse(0, -m * 0.12, m * 0.55, m * 0.08, 0, 0, TAU);
        ctx.fill();
        ctx.fillRect(-m * 0.24, -m * 0.4, m * 0.48, m * 0.28);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.01;
        ctx.beginPath();
        ctx.arc(0, m * 0.08, m * 0.07, 0.3, Math.PI - 0.3);
        ctx.stroke();
        ctx.restore();
        smoke(w * 0.3, h * 0.4, m * 0.25, 0.15, '90,67,48');
      } else {
        // the ronin in profile, huge in ink, hat tipping to look, then not to look
        crayon(0, 0, w, h, SEPIA, 0.6, 19);
        spot(w * 0.2, 0, h, w * 0.15, 0.25);
        const look = Math.sin(t * 1.3) > 0 ? 1 : 0;
        ctx.save();
        ctx.translate(w * 0.42, h * 1.05);
        ctx.rotate(-0.05 + look * 0.08 + nod * 0.02);
        walker(ctx, 0, 0, m * 0.32, INK);
        ctx.restore();
        ctx.fillStyle = RED;
        ctx.globalAlpha = 0.5 + 0.3 * look;
        ctx.beginPath();
        ctx.arc(w * 0.88, h * 0.3, m * 0.025, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // ---------------- 4: deciding ----------------
    if (ch === 4) {
      const a = c(4);
      if (a === 0) {
        // the glass from above, going warm: rings of condensation, the level dropping
        crayon(0, 0, w, h, '#3a2a1c', 0.5, 20);
        for (let i = 0; i < 5; i++) {
          ctx.strokeStyle = 'rgba(239,230,210,0.18)';
          ctx.lineWidth = m * 0.004;
          ctx.beginPath();
          ctx.arc(w * (0.3 + rnd(i, 3) * 0.4), h * (0.3 + rnd(i, 4) * 0.4), m * 0.09, 0, TAU);
          ctx.stroke();
        }
        const r = m * 0.17;
        ctx.fillStyle = 'rgba(239,230,210,0.3)';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, r * lerp(0.9, 0.55, u), 0, TAU);
        ctx.fill();
        // a ripple every beat from the drumming fingers
        const rr = (bar % 1) * r * 0.9;
        ctx.strokeStyle = `rgba(243,211,142,${0.6 * (1 - bar % 1)})`;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, rr, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = skin;
        for (let i = 0; i < 4; i++) {
          const up = Math.floor(bar) % 4 === i ? m * 0.015 : 0;
          ctx.beginPath();
          ctx.ellipse(w * 0.74 + i * m * 0.035, h * 0.72 - up, m * 0.014, m * 0.03, 0, 0, TAU);
          ctx.fill();
        }
      } else if (a === 1) {
        // the clock over the bar, big and red, ticking a beat at a time
        crayon(0, 0, w, h, RED, 0.7, 21);
        const cx = w * 0.5, cy = h * 0.5, r = m * 0.36;
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.012;
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const an = (i / 12) * TAU;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(an) * r * 0.85, cy + Math.sin(an) * r * 0.85);
          ctx.lineTo(cx + Math.cos(an) * r * 0.95, cy + Math.sin(an) * r * 0.95);
          ctx.stroke();
        }
        const tick = Math.floor(bar) + smooth(0, 0.15, bar % 1);
        for (const [len, rate, wd] of [[0.55, 1 / 240, 0.02], [0.8, 1 / 20, 0.012], [0.9, 1 / 4, 0.005]]) {
          const an = tick * rate * TAU - Math.PI / 2 + 1.7;
          ctx.lineWidth = m * wd;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(an) * r * len, cy + Math.sin(an) * r * len);
          ctx.stroke();
        }
      } else if (a === 2) {
        // wide, sepia: the empty chair between the two tables; the camera tracks across it
        crayon(0, 0, w, h, '#6b5238', 0.5, 22);
        ctx.save();
        ctx.translate(-ru * w * 0.15, 0);
        spot(w * 0.6, 0, h * 0.8, w * 0.18, 0.3 + 0.1 * down);
        crayon(-w * 0.1, h * 0.8, w * 1.4, h * 0.2, '#2a1d12', 0.5, 23);
        walker(ctx, w * 0.18, h * 0.85, m * 0.08, INK);
        redhat(w * 1.0, h * 0.85, m * 0.075, INK);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.014;
        ctx.beginPath();
        ctx.moveTo(w * 0.56, h * 0.5);
        ctx.lineTo(w * 0.56, h * 0.84);
        ctx.moveTo(w * 0.56, h * 0.68);
        ctx.lineTo(w * 0.66, h * 0.68);
        ctx.lineTo(w * 0.66, h * 0.84);
        ctx.stroke();
        ctx.restore();
      } else {
        // close: the ronin's hand half-rising off the table, then settling back on the downbeat
        crayon(0, 0, w, h, CREAM, 0.5, 24);
        crayon(0, h * 0.62, w, h * 0.38, SEPIA, 0.6, 25);
        const rise = Math.sin(ru * Math.PI) * (1 - down * 0.5);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(-w * 0.05, h * 0.9);
        ctx.quadraticCurveTo(w * 0.3, h * 0.6 - rise * m * 0.2, w * 0.5, h * 0.62 - rise * m * 0.22);
        ctx.lineTo(w * 0.5, h * 0.76 - rise * m * 0.22);
        ctx.quadraticCurveTo(w * 0.3, h * 0.85, -w * 0.05, h * 1.05);
        ctx.fill();
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(w * 0.56, h * 0.69 - rise * m * 0.22, m * 0.08, m * 0.05, -0.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = RED;
        ctx.fillRect(w * 0.76, h * 0.38, m * 0.08, m * 0.2);
      }
    }

    // ---------------- 5: out the door instead ----------------
    if (ch === 5) {
      const a = c(3);
      if (a === 0) {
        // the door from inside: a rectangle of blue-black street, the ronin a cutout against it
        crayon(0, 0, w, h, '#4a3524', 0.5, 26);
        spot(w * 0.3, 0, h, w * 0.2, 0.2);
        ctx.fillStyle = '#1b2228';
        ctx.fillRect(w * 0.52, h * 0.15, w * 0.26, h * 0.7);
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.52, h * 0.15, w * 0.26, h * 0.7);
        ctx.clip();
        rain(0.4);
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(w * 0.7, h * 0.3, m * 0.02, 0, TAU);
        ctx.fill();
        ctx.restore();
        walker(ctx, w * lerp(0.4, 0.65, smooth(0, 1, ru)), h * 0.85 - nod * m * 0.012, m * 0.1, DEEP);
      } else if (a === 1) {
        // the street: walking to the SUV, a step per beat, puddles flashing
        crayon(0, 0, w, h, '#2a2017', 0.5, 27);
        crayon(0, h * 0.75, w, h * 0.25, '#120d08', 0.6, 28);
        suv(ctx, w * 0.72, h * 0.8, m * 0.06, INK, { dir: -1, glass: '#6b5642' });
        const x = lerp(w * 0.1, w * 0.45, ru);
        walker(ctx, x, h * 0.8 - nod * m * 0.015, m * 0.06, DEEP);
        for (let i = 0; i < 6; i++) {
          ctx.strokeStyle = `rgba(243,211,142,${0.15 + 0.3 * (i === Math.floor(bar) % 6 ? beat : 0)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(w * (0.05 + i * 0.16), h * 0.88);
          ctx.lineTo(w * (0.13 + i * 0.16), h * 0.88);
          ctx.stroke();
        }
        rain(0.3);
      } else {
        // the puddle: the ronin upside down in it, the sign trembling, rings on the beat
        crayon(0, 0, w, h, '#100b07', 0.4, 29);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.25);
        ctx.scale(1, -1);
        ctx.globalAlpha = 0.6;
        walker(ctx, 0, -h * 0.1, m * 0.14, '#6b5642');
        ctx.restore();
        ctx.globalAlpha = 0.5;
        sign(w * 0.1, h * 0.7, w * 0.25, h * 0.12);
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) {
          const r = ((bar + i / 4) % 1) * m * 0.3;
          ctx.strokeStyle = `rgba(239,230,210,${0.4 * (1 - r / (m * 0.3))})`;
          ctx.beginPath();
          ctx.ellipse(w * 0.5, h * 0.5, r, r * 0.35, 0, 0, TAU);
          ctx.stroke();
        }
        // the boots at the top of the frame, standing in it
        ctx.fillStyle = DEEP;
        ctx.fillRect(w * 0.42, 0, m * 0.06, h * 0.12);
        ctx.fillRect(w * 0.52, 0, m * 0.06, h * 0.12);
      }
    }

    // ---------------- 6: leaning on the SUV; the camera at the window ----------------
    if (ch === 6) {
      const a = c(3);
      if (a === 0) {
        crayon(0, 0, w, h, '#3c2d1e', 0.5, 30);
        spot(w * 0.55, h * 0.08, h * 0.9, w * 0.26, 0.38 + 0.08 * down);
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.55 - m * 0.006, h * 0.06, m * 0.012, h * 0.84);
        ctx.fillStyle = '#f7e2a8';
        ctx.beginPath();
        ctx.arc(w * 0.55, h * 0.08, m * 0.02, 0, TAU);
        ctx.fill();
        crayon(0, h * 0.82, w, h * 0.18, '#120d08', 0.6, 31);
        suv(ctx, w * 0.42, h * 0.84, m * 0.07, INK, { glass: '#8a7058' });
        ctx.save();
        ctx.translate(w * 0.72, h * 0.84);
        ctx.rotate(-0.1 + nod * 0.02);
        walker(ctx, 0, 0, m * 0.07, INK);
        ctx.restore();
        rain(0.25);
      } else if (a === 1) {
        // through the viewfinder: the club window, the red hat in it; the shutter on the bar
        crayon(0, 0, w, h, '#2a1d12', 0.4, 32);
        ctx.fillStyle = GOLD;
        ctx.fillRect(w * 0.25, h * 0.2, w * 0.5, h * 0.55);
        for (let i = 0; i < 4; i++) walker(ctx, w * (0.32 + i * 0.12), h * 0.78, m * 0.07, i === 2 ? SEPIA : '#7a5a3a');
        redhat(w * 0.56, h * 0.78, m * 0.075, '#3a2516');
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.02;
        ctx.strokeRect(w * 0.25, h * 0.2, w * 0.5, h * 0.55);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.2);
        ctx.lineTo(w * 0.5, h * 0.75);
        ctx.stroke();
        rain(0.3);
        // the finder: black surround, corner marks, a focus circle that breathes with the beat
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h * 0.1);
        ctx.fillRect(0, h * 0.9, w, h * 0.1);
        ctx.fillRect(0, 0, w * 0.1, h);
        ctx.fillRect(w * 0.9, 0, w * 0.1, h);
        ctx.strokeStyle = 'rgba(239,230,210,0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w * 0.56, h * 0.5, m * (0.05 + 0.02 * (1 - beat)), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,248,230,${0.45 * down})`;
        ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
      } else {
        // the print, on the wet bonnet: the window developing, a red dot in it
        crayon(0, 0, w, h, '#17110b', 0.5, 33);
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(0, h * 0.5, w, h * 0.5);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.6);
        ctx.rotate(-0.08 + Math.sin(t * 0.5) * 0.02);
        ctx.fillStyle = CREAM;
        ctx.fillRect(-m * 0.3, -m * 0.25, m * 0.6, m * 0.52);
        const dev = smooth(0, 1, ru);
        ctx.fillStyle = mix('#8a8170', GOLD, dev);
        ctx.fillRect(-m * 0.26, -m * 0.21, m * 0.52, m * 0.38);
        ctx.globalAlpha = dev;
        for (let i = 0; i < 4; i++) walker(ctx, -m * 0.18 + i * m * 0.1, m * 0.15, m * 0.035, SEPIA);
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(m * 0.03, m * 0.025, m * 0.02, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = 'rgba(239,230,210,0.4)';
          ctx.fillRect(rnd(i, 50 + Math.floor(bar)) * w, rnd(i, 51 + Math.floor(bar)) * h, 2, 2);
        }
      }
    }

    // ---------------- 7: the music leaks out; feet start tapping ----------------
    if (ch === 7) {
      const a = c(3);
      if (a === 0) {
        // looking down at their own feet on the wet pavement, tapping, then shuffling
        crayon(0, 0, w, h, '#241a11', 0.5, 34);
        for (let i = 0; i < 8; i++) {
          ctx.strokeStyle = 'rgba(239,230,210,0.12)';
          ctx.beginPath();
          ctx.moveTo(0, h * (i / 8) + ((t * 20) % (h / 8)));
          ctx.lineTo(w, h * (i / 8) + ((t * 20) % (h / 8)));
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(w * 0.5, h * 0.2, 0, w * 0.5, h * 0.2, m * 0.6);
        g.addColorStop(0, `rgba(243,211,142,${0.3 + 0.15 * beat})`);
        g.addColorStop(1, 'rgba(243,211,142,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        for (const d of [-1, 1]) {
          const tap = (Math.floor(bar) % 2 === (d > 0 ? 0 : 1)) ? (1 - bob) : 0;
          ctx.save();
          ctx.translate(w * 0.5 + d * m * 0.15, h * 0.72);
          ctx.rotate(d * 0.1 - tap * 0.3 * d);
          ctx.fillStyle = DEEP;
          ctx.beginPath();
          ctx.ellipse(0, -tap * m * 0.03, m * 0.07, m * 0.15, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
          if (tap > 0.6) {
            ctx.strokeStyle = `rgba(243,211,142,${tap * 0.6})`;
            ctx.beginPath();
            ctx.ellipse(w * 0.5 + d * m * 0.15, h * 0.85, m * 0.12 * (1.2 - tap), m * 0.03, 0, 0, TAU);
            ctx.stroke();
          }
        }
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(w * 0.2, 0);
        ctx.lineTo(w * 0.8, 0);
        ctx.lineTo(w * 0.72 + Math.sin(t * 2) * m * 0.01, h * 0.42);
        ctx.lineTo(w * 0.28, h * 0.42);
        ctx.fill();
      } else if (a === 1) {
        // the window from outside, cream-bright: couples dancing behind the glass, notes spilling out
        crayon(0, 0, w, h, '#1b130c', 0.4, 35);
        ctx.fillStyle = CREAM;
        ctx.fillRect(w * 0.1, h * 0.12, w * 0.8, h * 0.66);
        for (let i = 0; i < 5; i++) dancer(ctx, w * (0.2 + i * 0.15), h * 0.76, m * 0.06, i === 3 ? RED : SEPIA, bar + i * 0.5);
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.02;
        ctx.strokeRect(w * 0.1, h * 0.12, w * 0.8, h * 0.66);
        notes(w * 0.5, h * 0.75, 14, '239,230,210', 0.3);
        walker(ctx, w * 0.9, h * 1.05, m * 0.12, DEEP);
      } else {
        // close on the ronin by the lamp: the hat nods, then a shoulder joins in
        crayon(0, 0, w, h, RED, 0.6, 36);
        spot(w * 0.5, 0, h, w * 0.3, 0.35);
        ctx.save();
        ctx.translate(w * 0.5, h * 1.25);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.06 * (0.3 + ru));
        ctx.translate(0, -nod * m * 0.02);
        walker(ctx, 0, 0, m * 0.3, INK);
        ctx.restore();
        notes(w * 0.5, h * 0.6, 10);
      }
    }

    // ---------------- 8: dancing alone under the lamp ----------------
    if (ch === 8) {
      const a = c(4);
      if (a === 0) {
        crayon(0, 0, w, h, '#4a3826', 0.5, 37);
        spot(w * 0.5, 0, h * 0.92, w * 0.3, 0.42 + 0.1 * down);
        crayon(0, h * 0.82, w, h * 0.18, '#120d08', 0.6, 38);
        suv(ctx, w * 0.15, h * 0.84, m * 0.04, INK, { glass: '#8a7058' });
        ctx.fillStyle = 'rgba(13,9,5,0.4)';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.84, m * 0.08, m * 0.015, 0, 0, TAU);
        ctx.fill();
        dancer(ctx, w * 0.5, h * 0.84, m * 0.09, INK, bar);
        notes(w * 0.85, h * 0.8, 14, '243,211,142', 0.05);
        rain(0.2);
      } else if (a === 1) {
        // their own feet spinning: the pavement and the lamp wheel round
        crayon(0, 0, w, h, '#1c140c', 0.4, 39);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.55);
        ctx.rotate(bar * 0.6);
        for (let i = 0; i < 10; i++) {
          ctx.strokeStyle = 'rgba(239,230,210,0.15)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-m, (i - 5) * m * 0.12);
          ctx.lineTo(m, (i - 5) * m * 0.12);
          ctx.stroke();
        }
        ctx.fillStyle = GOLD;
        ctx.globalAlpha = 0.5 + 0.3 * beat;
        ctx.beginPath();
        ctx.arc(m * 0.45, 0, m * 0.05, 0, TAU);
        ctx.fill();
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.arc(-m * 0.5, m * 0.2, m * 0.04, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.restore();
        for (const d of [-1, 1]) {
          const up = (Math.floor(bar) % 2 === (d > 0 ? 0 : 1)) ? 1 - bob : 0;
          ctx.fillStyle = DEEP;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.13, h * 0.72 - up * m * 0.05, m * 0.07, m * 0.14, d * 0.25, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(w * 0.15, 0);
        ctx.lineTo(w * 0.85, 0);
        ctx.lineTo(w * 0.75 + Math.sin(bar * Math.PI) * m * 0.04, h * 0.45);
        ctx.lineTo(w * 0.25 + Math.sin(bar * Math.PI) * m * 0.04, h * 0.45);
        ctx.fill();
      } else if (a === 2) {
        // the shadow on the brick wall, huge and red-lit, dancing bigger than they are
        crayon(0, 0, w, h, RED, 0.7, 40);
        for (let r = 0; r < 12; r++) for (let q = 0; q < 10; q++) {
          ctx.strokeStyle = 'rgba(36,24,15,0.3)';
          ctx.strokeRect(q * w / 9 - (r % 2) * w / 18, r * h / 11, w / 9, h / 11);
        }
        dancer(ctx, w * 0.5, h * 1.02, m * 0.28, 'rgba(13,9,5,0.85)', bar);
        dancer(ctx, w * 0.82, h * 0.98, m * 0.06, DEEP, bar);
      } else {
        // the red hat at the window, watching, smiling, a hand tapping the glass on the beat
        crayon(0, 0, w, h, CREAM, 0.5, 41);
        ctx.fillStyle = GOLD;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(239,230,210,0.5)';
        ctx.fillRect(0, 0, w, h);
        redhat(w * 0.42, h * 1.25, m * 0.2, SEPIA);
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(w * 0.66, h * 0.5 - (1 - bob) * m * 0.02, m * 0.05, m * 0.07, 0, 0, TAU);
        ctx.fill();
        // rain on the outside of the glass, and the dancer reflected small
        ctx.globalAlpha = 0.35;
        dancer(ctx, w * 0.75, h * 0.9, m * 0.07, INK, bar);
        ctx.globalAlpha = 1;
        rain(0.35, '90,67,48', 0);
      }
      // more light on the bar's downbeat, a little dust of gold on every beat
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = `rgba(243,211,142,${0.6 * beat})`;
        ctx.beginPath();
        ctx.arc(rnd(i, Math.floor(bar)) * w, rnd(i, Math.floor(bar) + 9) * h, m * 0.006, 0, TAU);
        ctx.fill();
      }
    }

    // ---------------- 9: driving off, still not knowing ----------------
    if (ch === 9) {
      const a = c(3);
      if (a === 0) {
        // on the bumper with the tailgate up, catching breath, smiling at nothing
        crayon(0, 0, w, h, '#3c2d1e', 0.5, 42);
        spot(w * 0.75, 0, h * 0.9, w * 0.2, 0.3);
        crayon(0, h * 0.82, w, h * 0.18, '#120d08', 0.6, 43);
        suv(ctx, w * 0.45, h * 0.84, m * 0.08, INK, { glass: '#8a7058', open: 1 });
        ctx.save();
        ctx.translate(w * 0.45 - m * 0.08 * 4.7, h * 0.84 - m * 0.08 * 1.1);
        ctx.scale(1, 0.75);
        walker(ctx, 0, 0, m * 0.07, DEEP);
        ctx.restore();
        notes(w * 0.75, h * 0.7, 8);
      } else if (a === 1) {
        // the rear-view mirror: the sign shrinking behind, the wipers going
        crayon(0, 0, w, h, '#1c140c', 0.4, 44);
        rain(0.3);
        ctx.fillStyle = DEEP;
        ctx.fillRect(w * 0.25, h * 0.15, w * 0.5, h * 0.3);
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.27, h * 0.17, w * 0.46, h * 0.26);
        ctx.clip();
        crayon(w * 0.27, h * 0.17, w * 0.46, h * 0.26, '#3a2516', 0.5, 45);
        const sz = lerp(1, 0.4, ru);
        sign(w * 0.5 - w * 0.15 * sz, h * 0.24, w * 0.3 * sz, h * 0.1 * sz);
        ctx.restore();
        ctx.fillRect(w * 0.48, 0, w * 0.04, h * 0.15);
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.ellipse(w * 0.2, h * 0.92 + nod * m * 0.01, m * 0.04, m * 0.05, 0, 0, TAU);
        ctx.fill();
      } else {
        // wide: the SUV pulling away down the wet street, the sign's bulbs going out behind
        crayon(0, 0, w, h, '#2a2017', 0.5, 46);
        crayon(0, h * 0.74, w, h * 0.26, '#120d08', 0.6, 47);
        sign(w * 0.06, h * 0.2, w * 0.3, h * 0.13, 1 - u);
        suv(ctx, lerp(w * 0.5, w * 1.2, smooth(0, 1, ru)), h * 0.8, m * 0.06, INK, { glass: '#6b5642', lights: 1, spin: ru * 40 });
        rain(0.25);
      }
    }

    ctx.restore();

    // a swaying lamp somewhere off frame: its warm pool wanders, so nothing ever sits still
    const lx = w * (0.5 + 0.4 * Math.sin(t * 0.9)), ly = h * (0.4 + 0.25 * Math.sin(t * 0.67 + 1));
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, m * 0.8);
    lg.addColorStop(0, `rgba(255,226,170,${0.14 + 0.04 * beat})`);
    lg.addColorStop(1, 'rgba(255,226,170,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, w, h);

    // the curtain: a red velvet sweep between angles, an iris at each new chapter
    const fresh = ch > 0 && u < 0.03;
    if (fresh) {
      const r = smooth(0, 0.03, u) * Math.hypot(w, h) * 0.6;
      ctx.fillStyle = DEEP;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w / 2, h / 2, Math.max(1, r), 0, TAU, true);
      ctx.fill('evenodd');
    } else if (since < 0.6 && k > 0) {
      const dir = k % 2 ? 1 : -1;
      ctx.save();
      ctx.translate(smooth(0, 0.6, since) * w * 1.1 * dir, 0);
      ctx.fillStyle = '#5a130d';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 10; i++) {
        const g = ctx.createLinearGradient(i * w / 10, 0, (i + 1) * w / 10, 0);
        g.addColorStop(0, 'rgba(0,0,0,0.35)');
        g.addColorStop(0.5, 'rgba(184,67,47,0.35)');
        g.addColorStop(1, 'rgba(0,0,0,0.35)');
        ctx.fillStyle = g;
        ctx.fillRect(i * w / 10, 0, w / 10, h);
      }
      ctx.restore();
    }
    // a soft warm bloom on the bar's downbeat in the big moments
    if (heat > 0.6) {
      ctx.fillStyle = `rgba(255,236,190,${0.14 * down * heat})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
