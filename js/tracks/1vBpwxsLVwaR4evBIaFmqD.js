// Drinkin' Problem — wry heartbreak in a honky-tonk: everybody blames the
// bottle, but the trouble is the empty spot on the dance floor.
// STYLE: a western letterpress poster. Wood type, two inks (black and rust)
// on cream stock, the rust pass landing a little off (and jumping on the beat),
// ink worn thin in specks. Cuts land like a fresh plate pulled across the press.
// STORY: the ronin drives into a desert town at dusk, parks at the bar, sits
// alone at the end of the counter while the room talks, keeps an old photo of
// a two-step in the cloak, gets pulled onto the floor anyway, dances until the
// whole room carries them, stays to last call and ends on the tailgate under
// the stars as the sign switches off.
//   0 the poster (title)                 1 the drive in: hands on the wheel, the road
//   2 pulling up, the sign buzzing       3 alone at the counter; the room talks
//   4 the band; the stool beside is empty  5 the photograph: the space on the floor
//   6 pulled up out of the seat          7 the two-step builds
//   8 the whole room carries them (climax)  9 last call, an empty room
//   10 the tailgate under the stars; the sign goes dark
// Inside each chapter the view cuts on the music (every CAD beats).
import { rnd, clamp, walker, dancer, suv, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.5, 0.6, 0.7, 0.82, 0.9];
const CAD = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8, 16];
const CREAM = '#efe4cc', INK = '#1b1512', RUST = '#b5482a', GOLD = '#c99a3a', DUSK = '#2a211b';
const WOOD = '"Familjen Grotesk", Impact, "Arial Black", sans-serif';

export default {
  kind: '2d',
  look: { fg: '#1b1512', accent: '#b5482a', scrim: '#efe4cc' },
  style: { fps: 8, overlay: 'paper', grade: 'contrast(1.05)', type: 'caps', kick: 0.5 },
  acts: [
    { at: 0.055, until: 0.125, text: 'Another town at sundown. Same old road in.' },
    { at: 0.135, until: 0.215, text: 'The sign is humming like it was expecting you.' },
    { at: 0.225, until: 0.305, text: 'Everybody in here has a theory about you.' },
    { at: 0.315, until: 0.395, text: 'They point at the glass. It is not the glass.' },
    { at: 0.405, until: 0.495, text: 'It is the empty space beside you on the floor.' },
    { at: 0.505, until: 0.595, text: 'Somebody pulls you up anyway.' },
    { at: 0.605, until: 0.695, text: 'One more song. Then one more after that.' },
    { at: 0.705, until: 0.815, text: 'For a minute the whole room carries you.' },
    { at: 0.825, until: 0.895, text: 'Last call comes around for everyone.' },
    { at: 0.905, until: 0.975, text: 'Out here the stars keep the tab, and they never ask.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const beat = f.beat ?? 0, down = f.down ?? 0, en = f.energy ?? 0.8;
    const m = Math.min(w, h), k = Math.floor(t * 8);
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch], E = every(f, cad), v = E.i;
    const b = bar - E.i * cad; // beats since the last cut
    // the shape of the song: spacious, then building, biggest in the climax, then easing off
    const push = 0.35 + 0.65 * smooth(0.2, 0.72, p) * (1 - 0.7 * smooth(0.82, 0.9, p));
    const amp = (0.5 + 0.5 * en) * push;
    const step = Math.abs(Math.sin(bar * Math.PI)); // 0 on each beat

    // the rust pass never quite lines up with the black one; it jumps on the beat
    const ox = m * (0.004 + 0.002 * rnd(k, 1) + 0.01 * beat * amp), oy = m * (0.002 * (rnd(k, 2) - 0.5) - 0.004 * beat * amp);
    const two = (fn) => {
      ctx.save();
      ctx.translate(ox, oy);
      fn(RUST);
      ctx.restore();
      fn(INK);
    };
    const wood = (text, x, y, size, color, { align = 'center', squash = 0.72 } = {}) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(squash, 1);
      ctx.font = `900 ${size}px ${WOOD}`;
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    const rays = (cx, cy, n, r, color, spin = 0) => {
      ctx.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const a = spin + (i / n) * TAU;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a - 0.06) * r, cy + Math.sin(a - 0.06) * r);
        ctx.lineTo(cx + Math.cos(a + 0.06) * r, cy + Math.sin(a + 0.06) * r);
        ctx.fill();
      }
    };
    // a framing: look at (cx, cy) with zoom z, creeping in through the shot, bobbing on the beat
    const frame = (cx, cy, z, fn, drift = 1) => {
      const zz = z * (1 + 0.07 * E.u * drift);
      ctx.save();
      ctx.translate(w / 2 + Math.sin(t * 0.7) * m * 0.02 * drift, h / 2 + beat * amp * m * 0.012);
      ctx.scale(zz, zz);
      ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    };
    // a figure walking: steps once per beat
    const stroll = (x, y, s, color, dir = 1) => {
      const lift = step * s * 0.25;
      walker(ctx, x, y - lift, s, color);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, s * 0.2);
      ctx.lineCap = 'round';
      const sw = Math.sin(bar * Math.PI) * 0.4 * s * dir;
      ctx.beginPath();
      ctx.moveTo(x - 0.25 * s, y - 0.4 * s - lift);
      ctx.lineTo(x - 0.25 * s + sw, y);
      ctx.moveTo(x + 0.25 * s, y - 0.4 * s - lift);
      ctx.lineTo(x + 0.25 * s - sw, y);
      ctx.stroke();
    };

    const ground = h * 0.76;
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);

    // ---------- places ----------
    const desert = ({ sun = GOLD, barX = w * 0.66, barW = m * 0.22, lit = true, title = false, scroll = 0 } = {}) => {
      rays(w * 0.5, ground, 28, Math.hypot(w, h) * 1.5, sun, t * 0.02 + Math.floor(bar / 4) * 0.02 * amp);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(w * 0.5, ground, m * 0.16 * (1 + 0.04 * down * amp), 0, TAU);
      ctx.fill();
      const bh = barW * 0.36;
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(-w, ground, w * 3, h);
        ctx.fillRect(barX, ground - bh, barW, bh);
        ctx.fillRect(barX + barW * 0.12, ground - bh * 2.4, barW * 0.04, bh * 1.4);
        for (const [x, s] of [[0.12, 1], [0.3, 0.6], [0.9, 0.8]]) {
          const cx = ((w * x - scroll) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1, hh = m * 0.2 * s;
          ctx.fillRect(cx - m * 0.012 * s, ground - hh, m * 0.024 * s, hh);
          ctx.fillRect(cx - m * 0.045 * s, ground - hh * 0.65, m * 0.012 * s, hh * 0.35);
          ctx.fillRect(cx + m * 0.033 * s, ground - hh * 0.8, m * 0.012 * s, hh * 0.4);
        }
      });
      ctx.fillStyle = lit ? RUST : INK;
      ctx.fillRect(barX + barW * 0.02, ground - bh * 2.9, barW * 0.5, bh * 0.6);
      wood('OPEN', barX + barW * 0.27, ground - bh * 2.42, bh * 0.5, lit ? CREAM : '#5c4a3a');
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 10; i++) {
        const x = ((i * w) / 8 - scroll * 1.6) % (w * 1.25);
        ctx.fillRect(x < -w * 0.1 ? x + w * 1.25 : x, ground + (h - ground) * 0.5, w * 0.05, m * 0.01);
      }
      if (title) wood('HONKY TONK', w * 0.5, h * 0.2, m * 0.13, INK);
    };
    const room = () => {
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, h * 0.18, w, m * 0.012);
        ctx.fillRect(0, h * 0.4, w, m * 0.012);
        for (let i = 0; i < 26; i++) {
          const x = w * (0.03 + i * 0.037), bh = m * (0.07 + 0.05 * rnd(i, 9));
          ctx.fillRect(x, h * 0.4 - bh, m * 0.022, bh);
          ctx.fillRect(x + m * 0.006, h * 0.4 - bh - m * 0.03, m * 0.01, m * 0.03);
        }
        ctx.fillRect(0, ground, w, h - ground);
      });
      // bottles catch the light one at a time, on the beat
      const lit = Math.floor(bar) % 26;
      ctx.fillStyle = GOLD;
      ctx.globalAlpha = 0.4 + 0.6 * beat;
      ctx.fillRect(w * (0.03 + lit * 0.037), h * 0.4 - m * 0.07, m * 0.022, m * 0.07);
      ctx.globalAlpha = 1;
    };
    const counter = (y = h * 0.62) => {
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, y, w, m * 0.035);
        ctx.fillRect(w * 0.02, y + m * 0.035, w * 0.96, ground - y);
      });
      ctx.fillStyle = CREAM;
      for (let i = 0; i < 9; i++) ctx.fillRect(w * (0.06 + i * 0.11), y + m * 0.06, m * 0.004, ground - y - m * 0.08);
    };
    const stage = (n = 3, x0 = 0.62) => {
      ctx.fillStyle = INK;
      ctx.fillRect(w * (x0 - 0.05), ground - m * 0.03, w * 0.4, m * 0.03);
      for (let bnd = 0; bnd < n; bnd++) {
        const x = w * (x0 + bnd * 0.1), s = m * 0.05;
        ctx.save();
        ctx.translate(x, ground - m * 0.03);
        ctx.rotate(Math.sin(bar * Math.PI + bnd) * 0.06 * amp);
        walker(ctx, 0, 0, s, INK);
        ctx.restore();
        for (let sq = 0; sq < 14; sq++) {
          if (rnd(sq + bnd * 20, Math.floor(bar * 2)) > 0.25 + 0.5 * beat) continue;
          ctx.fillStyle = sq % 2 ? CREAM : GOLD;
          ctx.fillRect(x + (rnd(sq, bnd + 4) - 0.5) * s, ground - m * (0.05 + rnd(sq, bnd + 8) * 0.12), m * 0.008, m * 0.008);
        }
      }
    };
    const couples = (spread = 1, skip = 3) => {
      for (let i = 0; i < 7; i++) {
        if (i === skip) continue;
        const x = w * (0.5 + (i - 3) * 0.15 * spread) + Math.sin(bar * Math.PI * 0.5 + i) * m * 0.03, lean = Math.sin(bar * Math.PI + i) * 0.14 * (0.5 + amp);
        ctx.save();
        ctx.translate(x, ground - step * m * 0.01 * amp);
        ctx.rotate(lean);
        walker(ctx, -m * 0.02, 0, m * 0.05, INK);
        walker(ctx, m * 0.03, 0, m * 0.048, RUST);
        ctx.restore();
      }
    };
    const hands = (gx, gy) => {
      two((c) => {
        ctx.fillStyle = c;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(gx + d * m * 0.045, gy + h * 0.05);
          ctx.lineTo(gx + d * m * 0.1, gy + h * 0.09);
          ctx.lineTo(gx + d * m * 0.4, gy + h * 0.35);
          ctx.lineTo(gx + d * m * 0.22, gy + h * 0.35);
          ctx.lineTo(gx + d * m * 0.04, gy + h * 0.16);
          ctx.fill();
        }
      });
    };
    const glass = (gx, gy, s = 1) => {
      ctx.fillStyle = GOLD;
      ctx.fillRect(gx - m * 0.05 * s, gy, m * 0.1 * s, h * 0.19 * s);
      ctx.fillStyle = CREAM;
      ctx.fillRect(gx - m * 0.05 * s, gy, m * 0.1 * s, m * 0.025 * s);
      // the ice knocks on the beat
      ctx.fillRect(gx - m * 0.02 * s + Math.sin(bar * Math.PI) * m * 0.01 * s, gy + m * 0.04 * s + beat * m * 0.01, m * 0.03 * s, m * 0.03 * s);
    };
    const boots = (y0, s = 1) => {
      // first person: own boots on the floorboards, one step per beat
      two((c) => {
        ctx.fillStyle = c;
        for (let i = 0; i < 9; i++) ctx.fillRect(0, y0 + i * h * 0.06 + ((bar * h * 0.03) % (h * 0.06)), w, m * 0.006);
      });
      for (const d of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI)));
        const x = w * (0.5 + d * 0.12) + d * lift * m * 0.04 * s, y = h * 0.78 - lift * h * 0.14 * s;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.06, h * 1.05);
        ctx.lineTo(x - m * 0.04, y);
        ctx.lineTo(x + m * 0.04, y);
        ctx.lineTo(x + m * 0.06, h * 1.05);
        ctx.fill();
        ctx.fillStyle = RUST;
        ctx.beginPath();
        ctx.ellipse(x, y - m * 0.03, m * 0.06, m * 0.08, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = GOLD;
        ctx.fillRect(x - m * 0.05, y + m * 0.02, m * 0.1, m * 0.012);
      }
    };
    const stars = (n, top) => {
      for (let i = 0; i < n; i++) {
        ctx.globalAlpha = rnd(i, Math.floor(bar)) < 0.15 ? 0.4 : 1;
        ctx.fillStyle = i % 5 ? CREAM : GOLD;
        const x = rnd(i, 21) * w, y = rnd(i, 22) * top, s = m * (0.003 + 0.006 * rnd(i, 23)) * (i % 9 === Math.floor(bar) % 9 ? 1 + beat : 1);
        ctx.fillRect(x - s, y, s * 2, s * 0.4);
        ctx.fillRect(x - s * 0.2, y - s * 0.8, s * 0.4, s * 2);
      }
      ctx.globalAlpha = 1;
    };
    const windscreen = (signGrow) => {
      // first person, driving: the road rushing in, the sign growing on the horizon
      const hz = h * 0.48;
      rays(w * 0.5, hz, 24, Math.hypot(w, h), GOLD, t * 0.03);
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(w * 0.5, hz, m * 0.1, 0, TAU);
      ctx.fill();
      two((c) => {
        ctx.fillStyle = c;
        ctx.fillRect(0, hz, w, h - hz);
        const s = m * (0.03 + 0.1 * signGrow);
        ctx.fillRect(w * 0.6, hz - s * 0.4, s, s * 0.4);
        ctx.fillRect(w * 0.6 + s * 0.1, hz - s, s * 0.05, s * 0.6);
      });
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.moveTo(w * 0.47, hz);
      ctx.lineTo(w * 0.53, hz);
      ctx.lineTo(w * 0.95, h);
      ctx.lineTo(w * 0.05, h);
      ctx.fill();
      ctx.fillStyle = RUST;
      for (let i = 0; i < 6; i++) {
        const q = ((i + bar * 0.5) % 6) / 6, z = q * q;
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + 8 * z), lerp(hz, h, z), m * 0.008 * (1 + 8 * z), (h - hz) * 0.05 * (0.2 + z));
      }
      // the dash, the wheel, two hands that tap it on the beat
      ctx.fillStyle = INK;
      ctx.fillRect(0, h * 0.82, w, h * 0.18);
      ctx.fillRect(0, 0, w, h * 0.06);
      ctx.fillRect(0, 0, w * 0.05, h);
      ctx.fillRect(w * 0.95, 0, w * 0.05, h);
      ctx.strokeStyle = INK;
      ctx.lineWidth = m * 0.03;
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 1.02, m * 0.26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.fillStyle = RUST;
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * 0.32 + d * m * 0.2, h * 0.83 - (d > 0 ? beat * m * 0.02 : 0), m * 0.035, m * 0.045, 0, 0, TAU);
        ctx.fill();
      }
      wood(`${Math.round(55 + 5 * Math.sin(t * 0.3))}`, w * 0.68, h * 0.93, m * 0.06, GOLD);
    };

    // ---------- chapters ----------
    if (ch === 0) {
      frame(w * 0.5, h * 0.5, 1 + 0.08 * u, () => {
        desert({ title: true, scroll: t * m * 0.02, lit: rnd(Math.floor(bar * 2), 7) > 0.2 });
        // far off on the road, headlights coming in, a tumbleweed bouncing on the beat
        suv(ctx, lerp(-m * 0.1, w * 0.3, u), ground + m * 0.012, m * 0.012, INK, { lights: 1, spin: t * 4 });
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.003;
        ctx.beginPath();
        ctx.arc((t * m * 0.05) % (w * 1.2), ground - m * 0.02 - step * m * 0.03, m * 0.018, 0, TAU);
        ctx.stroke();
      }, 0.8);
    }

    if (ch === 1) {
      const f4 = v % 4;
      if (f4 === 0) frame(w * 0.5, h * 0.55, 1, () => {
        desert({ sun: RUST, barX: w * 1.2, scroll: bar * m * 0.08 });
        suv(ctx, w * 0.45, ground + m * 0.02 - step * m * 0.004, m * 0.04, INK, { glass: GOLD, lights: 1, spin: bar * 2 });
      });
      if (f4 === 1) frame(w * 0.5, h * 0.5, 1, () => windscreen(u));
      if (f4 === 2) frame(w * 0.45, ground - m * 0.08, 2.2, () => {
        desert({ sun: GOLD, barX: w * 1.2, scroll: bar * m * 0.12 });
        suv(ctx, w * 0.45, ground + m * 0.02 - step * m * 0.006, m * 0.04, INK, { glass: GOLD, lights: 1, spin: bar * 3 });
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = `rgba(181,72,42,${0.5 - i * 0.04})`;
          ctx.beginPath();
          ctx.arc(w * 0.45 - m * 0.2 - ((i * m * 0.03 + bar * m * 0.04) % (m * 0.3)), ground - rnd(i, 4) * m * 0.05, m * (0.01 + rnd(i, 5) * 0.02), 0, TAU);
          ctx.fill();
        }
      });
      if (f4 === 3) frame(w * 0.5, h * 0.5, 1, () => {
        // the rear-view mirror: the road behind, the sun going down in it
        windscreen(u * 0.5);
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.3, h * 0.08, w * 0.4, h * 0.2);
        ctx.fillStyle = RUST;
        ctx.fillRect(w * 0.31, h * 0.095, w * 0.38, h * 0.17);
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.265, m * 0.06, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = CREAM;
        ctx.fillRect(w * 0.495, h * 0.2 + ((bar * 0.5) % 1) * h * 0.06, w * 0.01, h * 0.01);
      });
    }

    if (ch === 2) {
      const f4 = v % 4;
      const flick = rnd(Math.floor(bar * 2), 7) > 0.25 || beat > 0.5;
      if (f4 === 0) frame(w * 0.5, h * 0.55, 1, () => {
        desert({ sun: RUST, barX: w * 0.62, barW: m * 0.5, lit: flick });
        const x = lerp(-m * 0.3, w * 0.38, smooth(0, 0.7, E.u));
        suv(ctx, x, ground + m * 0.02, m * 0.04, INK, { glass: GOLD, lights: 1 - smooth(0.7, 0.9, E.u), spin: E.u * 30 });
      });
      if (f4 === 1) frame(w * 0.62 + m * 0.13, ground - m * 0.42, 3, () => desert({ sun: RUST, barX: w * 0.62, barW: m * 0.5, lit: flick }));
      if (f4 === 2) frame(w * 0.5, h * 0.5, 1, () => {
        // first person: boots crunching across the gravel toward the door
        ctx.fillStyle = RUST;
        ctx.fillRect(0, 0, w, h * 0.5);
        two((c) => {
          ctx.fillStyle = c;
          ctx.fillRect(w * 0.35, h * 0.08, w * 0.3 * (1 + 0.3 * E.u), h * 0.42);
        });
        ctx.fillStyle = flick ? GOLD : INK;
        ctx.fillRect(w * 0.44, h * 0.18, w * 0.12, h * 0.25);
        ctx.fillStyle = DUSK;
        ctx.fillRect(0, h * 0.5, w, h * 0.5);
        ctx.fillStyle = '#5c4a3a';
        for (let i = 0; i < 80; i++) ctx.fillRect(rnd(i, 3) * w, h * 0.5 + ((rnd(i, 4) * h * 0.5 + bar * h * 0.06) % (h * 0.5)), m * 0.008, m * 0.005);
        boots(h * 2);
      });
      if (f4 === 3) frame(w * 0.3, ground - m * 0.1, 2.4, () => {
        desert({ sun: GOLD, barX: w * 0.62, barW: m * 0.5, lit: flick });
        suv(ctx, w * 0.2, ground + m * 0.02, m * 0.04, INK, { glass: GOLD });
        stroll(w * 0.3 + E.u * m * 0.15, ground, m * 0.035, RUST);
      });
    }

    if (ch === 3) {
      const f4 = v % 4;
      if (f4 === 0) frame(w * 0.5, h * 0.5, 1, () => {
        room();
        counter();
        // the ronin alone at the end; the others bunched up the other end, leaning in
        walker(ctx, w * 0.12, h * 0.62, m * 0.05, INK);
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(w * (0.66 + i * 0.07), h * 0.62);
          ctx.rotate(-0.15 - 0.1 * step * (i % 2));
          walker(ctx, 0, 0, m * 0.05, i % 2 ? RUST : INK);
          ctx.restore();
        }
      });
      if (f4 === 1) frame(w * 0.5, h * 0.5, 1, () => {
        room();
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
        ctx.fillStyle = CREAM;
        ctx.fillRect(0, h * 0.66, w, m * 0.008);
        const gx = w * 0.46 + Math.sin(bar * Math.PI * 0.25) * m * 0.03;
        glass(gx, h * 0.47);
        hands(gx, h * 0.47);
      });
      if (f4 === 2) frame(w * 0.72, h * 0.5, 2.2, () => {
        // the reverse: the talkers, and their question marks set in wood type
        room();
        counter();
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(w * (0.62 + i * 0.07), h * 0.62);
          ctx.rotate(0.15 + 0.1 * Math.sin(bar * Math.PI + i));
          walker(ctx, 0, 0, m * 0.05, i % 2 ? RUST : INK);
          ctx.restore();
          if ((Math.floor(bar) + i) % 4 === 0) wood('?', w * (0.62 + i * 0.07), h * 0.42 - beat * m * 0.03, m * 0.06, RUST);
        }
      });
      if (f4 === 3) frame(w * 0.5, h * 0.6, 1, () => {
        // the insert: a glass slid down the counter, stopping on the downbeat
        room();
        counter(h * 0.6);
        const gx = lerp(w * 0.9, w * 0.2, smooth(0, 1, (bar % 4) / 4));
        glass(gx, h * 0.48, 0.6);
        ctx.fillStyle = RUST;
        for (let i = 0; i < 5; i++) ctx.fillRect(gx + m * (0.04 + i * 0.03), h * 0.58, m * 0.015, m * 0.004);
      });
    }

    if (ch === 4) {
      const f4 = v % 4;
      if (f4 === 0) frame(w * 0.6, h * 0.55, 1.1, () => {
        room();
        stage();
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.66, w * 0.4, h * 0.34);
        glass(w * 0.22, h * 0.5, 0.8);
      });
      if (f4 === 1) frame(w * 0.5, h * 0.5, 1, () => {
        // close on the fiddle bow and the guitar hand, both on the beat
        rays(w * 0.5, h * 0.5, 20, m, GOLD, bar * 0.05);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.62, m * 0.28, m * 0.22, 0.2, 0, TAU);
        ctx.fill();
        ctx.fillRect(w * 0.5, h * 0.48, w * 0.5, m * 0.06);
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.6, m * 0.06, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = m * 0.004;
        for (let s = 0; s < 6; s++) {
          const y = h * 0.5 + s * m * 0.01 + Math.sin(s + bar * 20) * beat * m * 0.006;
          ctx.beginPath();
          ctx.moveTo(w * 0.35, y + m * 0.08);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
        ctx.fillStyle = RUST;
        ctx.beginPath();
        ctx.ellipse(w * 0.48 + step * m * 0.06, h * 0.55 - step * m * 0.08, m * 0.06, m * 0.08, 0.5, 0, TAU);
        ctx.fill();
      });
      if (f4 === 2) frame(w * 0.2, h * 0.6, 2.6, () => {
        // the stool beside the ronin, empty
        room();
        counter();
        walker(ctx, w * 0.12, h * 0.62, m * 0.05, INK);
        ctx.fillStyle = RUST;
        ctx.fillRect(w * 0.2, h * 0.67, m * 0.06, m * 0.012);
        ctx.fillRect(w * 0.2 + m * 0.025, h * 0.67, m * 0.01, m * 0.1);
        ctx.globalAlpha = 0.25 + 0.2 * beat;
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        ctx.moveTo(w * 0.23, h * 0.18);
        ctx.lineTo(w * 0.17, h * 0.7);
        ctx.lineTo(w * 0.3, h * 0.7);
        ctx.fill();
        ctx.globalAlpha = 1;
      });
      if (f4 === 3) frame(w * 0.55, ground - m * 0.1, 1.5, () => {
        room();
        stage(3, 0.55);
        walker(ctx, w * 0.3, h * 0.9, m * 0.09, INK);
      });
    }

    if (ch === 5) {
      const f4 = v % 4;
      const photo = (x, y, s, rot) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = CREAM;
        ctx.fillRect(-s, -s * 0.75, s * 2, s * 1.6);
        ctx.fillStyle = RUST;
        ctx.fillRect(-s * 0.88, -s * 0.65, s * 1.76, s * 1.2);
        rays(0, s * 0.1, 14, s, GOLD, 0.2);
        ctx.beginPath();
        ctx.rect(-s * 0.88, -s * 0.65, s * 1.76, s * 1.2);
        ctx.save();
        ctx.clip();
        walker(ctx, -s * 0.18, s * 0.5, s * 0.17, INK);
        walker(ctx, s * 0.18, s * 0.5, s * 0.16, CREAM);
        ctx.restore();
        ctx.restore();
      };
      if (f4 === 0) frame(w * 0.5, h * 0.5, 1, () => {
        room();
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
        photo(w * 0.5, h * 0.55 - smooth(0, 0.5, E.u) * h * 0.08, m * 0.22, -0.08 + Math.sin(t * 0.5) * 0.02);
        hands(w * 0.5, h * 0.62);
      });
      if (f4 === 1) frame(w * 0.5, ground - m * 0.15, 1.3, () => {
        // the floor: the ronin's ghost two-step with nobody, a dotted outline for a partner
        room();
        couples(1.2, 3);
        dancer(ctx, w * 0.45, ground, m * 0.06, INK, bar / 2);
        ctx.setLineDash([m * 0.01, m * 0.01]);
        ctx.strokeStyle = RUST;
        ctx.lineWidth = m * 0.005;
        ctx.save();
        ctx.translate(w * 0.56, ground - step * m * 0.01);
        ctx.beginPath();
        ctx.moveTo(-m * 0.057, -m * 0.16);
        ctx.lineTo(0, -m * 0.19);
        ctx.lineTo(m * 0.057, -m * 0.16);
        ctx.lineTo(m * 0.037, 0);
        ctx.lineTo(-m * 0.037, 0);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        ctx.setLineDash([]);
      });
      if (f4 === 2) frame(w * 0.5, h * 0.6, 1.8, () => {
        // close: the photo in the hand, the flash of the night it was taken on the downbeat
        photo(w * 0.5, h * 0.55, m * 0.3, 0.05);
        ctx.fillStyle = `rgba(239,228,204,${0.45 * down})`;
        ctx.fillRect(0, 0, w, h);
      });
      if (f4 === 3) frame(w * 0.5, h * 0.55, 1, () => {
        // the spot on the floor where nobody is, a spotlight swinging over it
        room();
        couples(1.4, 3);
        ctx.fillStyle = 'rgba(201,154,58,0.5)';
        const sx = w * 0.5 + Math.sin(bar * Math.PI * 0.25) * m * 0.1;
        ctx.beginPath();
        ctx.moveTo(sx - m * 0.01, 0);
        ctx.lineTo(sx - m * 0.12, ground);
        ctx.lineTo(sx + m * 0.12, ground);
        ctx.lineTo(sx + m * 0.01, 0);
        ctx.fill();
        ctx.fillStyle = RUST;
        ctx.beginPath();
        ctx.ellipse(sx, ground + m * 0.01, m * 0.12, m * 0.02, 0, 0, TAU);
        ctx.fill();
      });
    }

    if (ch === 6) {
      const f4 = v % 4;
      if (f4 === 0) frame(w * 0.5, h * 0.5, 1, () => {
        room();
        couples(1.2, 1);
        // a partner tugs the ronin off the stool, a little more each bar
        const pull = smooth(0, 1, u);
        stroll(lerp(w * 0.08, w * 0.32, pull), ground, m * 0.05, INK);
        walker(ctx, lerp(w * 0.14, w * 0.38, pull) + step * m * 0.01, ground, m * 0.048, RUST);
      });
      if (f4 === 1) frame(w * 0.5, h * 0.5, 1, () => {
        // first person: a hand held out, swinging on the beat; the floor behind
        room();
        couples(1, -1);
        ctx.fillStyle = RUST;
        const hx = w * 0.55 + Math.sin(bar * Math.PI) * m * 0.03;
        ctx.beginPath();
        ctx.moveTo(w * 1.05, h * 0.3);
        ctx.lineTo(hx + m * 0.05, h * 0.5);
        ctx.lineTo(hx + m * 0.05, h * 0.6);
        ctx.lineTo(w * 1.05, h * 0.55);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(hx, h * 0.55, m * 0.07, m * 0.05, -0.3, 0, TAU);
        ctx.fill();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 1.05);
        ctx.lineTo(w * 0.35 + E.u * m * 0.1, h * 0.7);
        ctx.lineTo(w * 0.42 + E.u * m * 0.1, h * 0.74);
        ctx.lineTo(w * 0.35, h * 1.05);
        ctx.fill();
      });
      if (f4 === 2) frame(w * 0.5, h * 0.5, 1, () => {
        // the room claps on the beat
        room();
        for (let i = 0; i < 8; i++) {
          const x = w * (0.08 + i * 0.12), clap = step;
          walker(ctx, x, ground, m * 0.055, i % 2 ? RUST : INK);
          ctx.fillStyle = GOLD;
          ctx.fillRect(x - m * 0.012 + clap * m * 0.015, ground - m * 0.13, m * 0.008, m * 0.02);
          ctx.fillRect(x + m * 0.004 - clap * m * 0.015, ground - m * 0.13, m * 0.008, m * 0.02);
        }
      });
      if (f4 === 3) frame(w * 0.5, h * 0.5, 1, () => boots(h * 0.5, 0.6));
    }

    if (ch === 7 || ch === 8) {
      const big = ch === 8;
      const f4 = big ? v % 5 : v % 4;
      if (f4 === 0) frame(w * 0.5, ground - m * 0.12, big ? 1.1 : 1, () => {
        room();
        rays(w * 0.5, h * 0.3, 18, m * (big ? 1.2 : 0.5), GOLD, bar * (big ? 0.35 : 0.2));
        couples(1, 3);
        dancer(ctx, w * 0.5, ground, m * 0.07, INK, bar / 2);
      });
      if (f4 === 1) frame(w * 0.5, h * 0.5, 1, () => boots(h * 0.4, big ? 1.2 : 0.9));
      if (f4 === 2) frame(w * 0.5, ground - m * 0.16, 2.4, () => {
        rays(w * 0.5, ground - m * 0.2, 24, m, big ? RUST : GOLD, -bar * 0.3);
        dancer(ctx, w * 0.5, ground, m * 0.07, INK, bar / 2);
        walker(ctx, w * 0.5 + m * 0.12 + Math.sin(bar * Math.PI) * m * 0.02, ground - step * m * 0.01, m * 0.066, RUST);
      });
      if (f4 === 3) frame(w * 0.5, h * 0.5, 1, () => {
        // overhead: the floor as a turning wheel of couples
        ctx.fillStyle = RUST;
        ctx.fillRect(0, 0, w, h);
        rays(w * 0.5, h * 0.5, 16, m, GOLD, bar * 0.12);
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU + bar * 0.3 + (big ? bar * 0.2 : 0), r = m * (0.3 + 0.05 * (i % 2));
          ctx.fillStyle = i % 2 ? INK : CREAM;
          ctx.beginPath();
          ctx.arc(w * 0.5 + Math.cos(a) * r, h * 0.5 + Math.sin(a) * r, m * 0.04 * (1 + 0.2 * beat), 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * 0.06 * (1 + 0.3 * beat), 0, TAU);
        ctx.fill();
      });
      if (f4 === 4) frame(w * 0.5, h * 0.5, 1, () => {
        // a wood-type bill, set fresh on the downbeat
        rays(w * 0.5, h * 0.55, 28, m * 1.4, GOLD, bar * 0.2);
        const words = ['TWO STEP', 'ONE MORE', 'ALL NIGHT', 'DANCE'];
        wood(words[Math.floor(bar / 4) % 4], w * 0.5, h * 0.58, m * (0.2 + 0.03 * down), INK);
        wood('★', w * 0.5, h * 0.3, m * 0.1 * (1 + 0.3 * beat), RUST);
      });
    }

    if (ch === 9) {
      const f4 = v % 4;
      const stools = Math.min(8, Math.floor(bar) % 16);
      const lastRoom = () => {
        room();
        two((c) => {
          ctx.fillStyle = c;
          ctx.fillRect(w * 0.05, h * 0.62, w * 0.9, m * 0.03);
          for (let i = 0; i < stools; i++) ctx.fillRect(w * (0.1 + i * 0.1), h * 0.62 - m * 0.06, m * 0.012, m * 0.06);
        });
        ctx.fillStyle = RUST;
        ctx.fillRect(w * 0.34, h * 0.45, w * 0.32, h * 0.11);
        wood('LAST CALL', w * 0.5, h * 0.54, m * 0.08, CREAM);
      };
      if (f4 === 0) frame(w * 0.5, h * 0.5, 1, () => {
        lastRoom();
        ctx.fillStyle = INK;
        ctx.fillRect(w * 0.08, h * 0.44, m * 0.16, ground - h * 0.44);
        stroll(w * 0.08 + m * 0.2 + E.u * m * -0.1, ground, m * 0.07, INK, -1);
      });
      if (f4 === 1) frame(w * 0.85, h * 0.27, 3, () => {
        // the clock: the minute hand ticks on every beat
        lastRoom();
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(w * 0.85, h * 0.27, m * 0.05, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = m * 0.006;
        ctx.stroke();
        const a = -Math.PI / 2 + Math.floor(bar) * (TAU / 60);
        ctx.beginPath();
        ctx.moveTo(w * 0.85, h * 0.27);
        ctx.lineTo(w * 0.85, h * 0.27 - m * 0.025);
        ctx.moveTo(w * 0.85, h * 0.27);
        ctx.lineTo(w * 0.85 + Math.cos(a) * m * 0.04, h * 0.27 + Math.sin(a) * m * 0.04);
        ctx.stroke();
      });
      if (f4 === 2) frame(w * 0.5, h * 0.62, 1.8, () => lastRoom());
      if (f4 === 3) frame(w * 0.5, h * 0.5, 1, () => {
        // first person: the empty glass set down, the tab paid
        room();
        ctx.fillStyle = INK;
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
        glass(w * 0.4, h * 0.55, 0.6);
        ctx.fillStyle = CREAM;
        ctx.fillRect(w * 0.55, h * 0.7 - smooth(0, 0.3, E.u) * h * 0.04, m * 0.15, m * 0.07);
        wood('PAID', w * 0.55 + m * 0.075, h * 0.75 - smooth(0, 0.3, E.u) * h * 0.04, m * 0.045, RUST);
      });
    }

    if (ch === 10) {
      const f4 = v % 3;
      const off = smooth(0.35, 0.45, u);
      const night = () => {
        ctx.fillStyle = INK;
        ctx.fillRect(-w, -h, w * 3, h * 3);
        stars(70, ground * 0.85);
        // a shooting star on every bar
        const sq = (bar % 4) / 4, sx0 = rnd(Math.floor(bar / 4), 3) * w;
        ctx.strokeStyle = CREAM;
        ctx.globalAlpha = 1 - sq;
        ctx.lineWidth = m * 0.004;
        ctx.beginPath();
        ctx.moveTo(sx0 + sq * m * 0.4, h * 0.1 + sq * m * 0.15);
        ctx.lineTo(sx0 + sq * m * 0.4 - m * 0.08, h * 0.1 + sq * m * 0.15 - m * 0.03);
        ctx.stroke();
        ctx.globalAlpha = 1;
        rays(w * 0.82, h * 0.2, 16, m * 0.08, GOLD, t * 0.1);
        ctx.fillStyle = CREAM;
        ctx.beginPath();
        ctx.arc(w * 0.82, h * 0.2, m * 0.045, 0, TAU);
        ctx.fill();
        ctx.fillStyle = DUSK;
        ctx.fillRect(-w, ground, w * 3, h);
        ctx.fillRect(w * 0.04, ground - m * 0.09, m * 0.24, m * 0.09);
        ctx.fillRect(w * 0.04 + m * 0.03, ground - m * 0.22, m * 0.012, m * 0.13);
        ctx.fillStyle = off > 0.5 ? '#3a2e26' : RUST;
        ctx.fillRect(w * 0.04 + m * 0.02, ground - m * 0.25, m * 0.16, m * 0.06);
        wood('OPEN', w * 0.04 + m * 0.1, ground - m * 0.205, m * 0.05, off > 0.5 ? '#4a3b30' : CREAM);
      };
      const leaving = smooth(0.78, 0.98, u);
      const cx = w * 0.56 + leaving * w * 0.6, sc = m * 0.055;
      if (f4 === 0) frame(w * 0.5, h * 0.5, 1, () => {
        night();
        suv(ctx, cx, ground + m * 0.01, sc, CREAM, { dir: -1, glass: INK, open: 1 - leaving, lights: leaving, spin: leaving * 40 });
        if (leaving < 0.05) walker(ctx, cx + sc * 4.9, ground - sc * 1.3 - step * m * 0.003, m * 0.035, RUST);
        wood('GOODNIGHT', w * 0.3, h * 0.95, m * 0.06, '#5c4a3a', { align: 'left' });
      }, 1);
      if (f4 === 1) frame(cx + sc * 4.9, ground - sc * 2, 3, () => {
        night();
        suv(ctx, cx, ground + m * 0.01, sc, CREAM, { dir: -1, glass: INK, open: 1 - leaving });
        // a boot swinging off the tailgate on the beat
        ctx.save();
        ctx.translate(cx + sc * 4.9, ground - sc * 1.3);
        walker(ctx, 0, -step * m * 0.006, m * 0.035, RUST);
        ctx.strokeStyle = RUST;
        ctx.lineWidth = m * 0.008;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.sin(bar * Math.PI) * m * 0.02, m * 0.035);
        ctx.stroke();
        ctx.restore();
      }, 1);
      if (f4 === 2) frame(w * 0.5, h * 0.45, 1, () => {
        // looking up out of the open tailgate: the stars, a slow wheel
        ctx.fillStyle = INK;
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(t * 0.03);
        ctx.translate(-w / 2, -h / 2);
        stars(120, h);
        ctx.restore();
        ctx.fillStyle = CREAM;
        ctx.fillRect(0, 0, w, h * 0.08);
        ctx.fillRect(0, h * 0.85, w, h * 0.15);
        ctx.fillRect(0, 0, w * 0.05, h);
        ctx.fillRect(w * 0.95, 0, w * 0.05, h);
      }, 1);
    }

    // a fresh plate pulled across on the cut: a rust bar sweeping through in half a beat
    if (ch > 0 && b < 0.5 && (ch !== 10 || v % 3 !== 0)) {
      const q = b / 0.5;
      ctx.fillStyle = RUST;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(lerp(-w * 0.4, w * 1.1, q), 0, w * 0.3, h);
      ctx.globalAlpha = 1;
    }
    // the downbeat lands as a light second impression in the loud chapters
    if (ch >= 6 && ch <= 8) {
      ctx.fillStyle = `rgba(201,154,58,${clamp(0.3 * down * amp, 0, 0.35)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // worn wood type: specks where the ink did not take
    ctx.fillStyle = CREAM;
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 160; i++) ctx.fillRect(rnd(i, 31 + (k % 3)) * w, rnd(i, 32) * h, m * 0.003, m * 0.003);
    ctx.globalAlpha = 1;
  },
};
