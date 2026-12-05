// Biking (Solo) — life goes in circles; ride anyway.
// STYLE: a three-colour screenprint poster. Flat shapes, each colour pulled
// separately and slightly out of register; the screens jolt on the beat and a
// squeegee drags a fresh colour across the sheet at every new phrase.
// STORY: a morning at the SUV, the bike off the rack; out through the town of
// blocks; a hill they have always meant to climb, photographed from the road;
// the grind; the road loops back past the same sign; they stand on the pedals;
// the crest and the long coast down; night at the SUV, dancing it off; the
// stars wheel overhead like the wheel.
//   0 the wheel (title)       1 morning at the SUV        2 leaving the town of blocks
//   3 the hill, photographed  4 the grind                 5 round again: the loop
//   6 standing on it          7 the crest and the coast (climax)
//   8 night, dancing by the SUV                            9 the stars wheel overhead
import { rnd, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every } from '../kit.js';

const CREAM = '#f1e6c8', ORANGE = '#e8552d', TEAL = '#1d5c63', DARK = '#1b1b22', GOLD = '#f0b441';
const MARKS = [0, 0.05, 0.14, 0.25, 0.35, 0.46, 0.56, 0.68, 0.82, 0.92];
const CAD = [8, 8, 8, 8, 8, 8, 8, 4, 8, 16]; // beats per framing, chapter by chapter

export default {
  kind: '2d',
  look: { fg: '#1b1b22', accent: '#e8552d', scrim: '#f1e6c8' },
  style: { fps: 12, overlay: 'halftone', type: 'sans', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Same morning, same road out. Get on anyway.' },
    { at: 0.145, until: 0.245, text: 'You leave the same way every time. You pedal.' },
    { at: 0.255, until: 0.345, text: 'Past the last house, the hill you keep meaning to climb.' },
    { at: 0.355, until: 0.455, text: 'The hill does not care who you are.' },
    { at: 0.465, until: 0.555, text: 'Round again. The same corner, the same sign.' },
    { at: 0.565, until: 0.675, text: 'Stand up on it. Lungs and legs and nothing else.' },
    { at: 0.685, until: 0.815, text: 'Then the top, and everything lets go at once.' },
    { at: 0.825, until: 0.915, text: 'Stop. Lay it down. Let the body keep moving.' },
    { at: 0.925, until: 0.99, text: 'That turns too. Round and round, and somehow further on.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const e = f.energy ?? 0.8, n = f.n ?? Math.floor(bar);
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = ch === 6 && u > 0.5 ? 4 : CAD[ch];
    const S = every(f, cad);
    const off = m * 0.008 * (1 + 1.6 * down * e + S.hit); // the screens jolt on the bar
    const pull = (col, dx, dy, fn) => {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(dx * off + (rnd(dx + 3, n) - 0.5) * 2, dy * off + (rnd(dy + 5, n) - 0.5) * 1.5);
      ctx.fillStyle = ctx.strokeStyle = col;
      fn();
      ctx.restore();
    };
    const poly = (pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], q) => ctx[q ? 'lineTo' : 'moveTo'](x, y));
      ctx.closePath();
      ctx.fill();
    };
    const disc = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    const wheel = (cx, cy, R, turn, spokes = 16, fat = 1) => {
      ctx.lineWidth = Math.max(1.5, R * 0.1) * fat;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, TAU);
      ctx.stroke();
      if (R < 10) return;
      ctx.lineWidth = Math.max(1, R * 0.018) * fat;
      ctx.beginPath();
      for (let s = 0; s < spokes; s++) {
        const a = turn + (s / spokes) * TAU;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      ctx.stroke();
      disc(cx, cy, R * 0.09);
    };
    // bike and rider; (x, y) is where the rear wheel touches the ground.
    // stand = rider up off the saddle, rocking with each pedal stroke; arms = flung out
    const bike = (x, y, R, turn, tilt = 0, fat = 1, { stand = 0, arms = 0, rider = true } = {}) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      const B = R * 2.6, cy = -R;
      ctx.lineCap = 'round';
      wheel(0, cy, R, turn, 16, fat);
      wheel(B, cy, R, turn + 1, 16, fat);
      ctx.lineWidth = Math.max(1.5, R * 0.1) * fat;
      ctx.beginPath();
      ctx.moveTo(0, cy); ctx.lineTo(B * 0.42, cy); ctx.lineTo(B * 0.3, cy - R * 1.25); ctx.lineTo(0, cy);
      ctx.moveTo(B * 0.3, cy - R * 1.25); ctx.lineTo(B * 0.82, cy - R * 1.2); ctx.lineTo(B * 0.42, cy);
      ctx.moveTo(B * 0.8, cy - R * 1.45); ctx.lineTo(B, cy);
      // cranks: one stroke a beat
      const ca = bar * Math.PI;
      ctx.moveTo(B * 0.42 + Math.cos(ca) * R * 0.35, cy + Math.sin(ca) * R * 0.35);
      ctx.lineTo(B * 0.42 - Math.cos(ca) * R * 0.35, cy - Math.sin(ca) * R * 0.35);
      ctx.stroke();
      if (rider) {
        const rock = Math.cos(bar * Math.PI) * stand; // side to side over the bars, once a beat
        ctx.save();
        ctx.translate(B * (0.34 + stand * 0.12), cy - R * 1.2 - beat * R * 0.06 * (1 + stand) + (fat - 1) * R * 0.12 - stand * R * 0.35);
        ctx.rotate(0.25 * stand + rock * 0.08);
        walker(ctx, 0, 0, R * 0.62 * (1 + (fat - 1) * 0.07), ctx.fillStyle);
        if (arms > 0) {
          ctx.lineWidth = R * 0.12 * fat;
          ctx.beginPath();
          for (const d of [-1, 1]) {
            ctx.moveTo(0, -R * 1.2);
            ctx.lineTo(d * R * 1.1 * arms, -R * (1.4 + 0.5 * arms) - beat * R * 0.2);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
    };
    // a bike and rider knocked out of the colours in cream, then printed in black
    const printed = (x, y, R, turn, tilt, o) => {
      ctx.fillStyle = ctx.strokeStyle = CREAM;
      bike(x, y, R, turn, tilt, 3.2, o);
      ctx.fillStyle = ctx.strokeStyle = DARK;
      bike(x, y, R, turn, tilt, 1, o);
    };
    const turn = bar * 1.3; // never a whole number of spokes per beat, so the wheel always reads as moving

    // ---------- the scenes ----------
    const bigWheel = (cx, cy, R, sp) => {
      pull(ORANGE, 1, 1, () => disc(cx, cy, R * (1.12 + 0.04 * beat * e)));
      pull(TEAL, -1, 0, () => wheel(cx, cy, R, sp, 28));
      pull(DARK, 0, 0, () => { wheel(cx, cy, R, sp + 0.05, 28); ctx.fillRect(0, cy + R, w, h); });
      // the valve and a strip of reflective tape: the one thing on the rim that shows it turning
      ctx.fillStyle = CREAM;
      for (const [a, r] of [[sp, 0.06], [sp + 2.4, 0.03]]) {
        ctx.save();
        ctx.translate(cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93);
        ctx.rotate(a);
        ctx.fillRect(-m * r * 0.5, -m * 0.012, m * r, m * 0.024);
        ctx.restore();
      }
    };

    const town = (scroll, rx, R, o = {}) => {
      const ground = h * 0.74;
      pull(GOLD, 1, -1, () => disc(w * 0.78, h * 0.3, m * 0.13));
      pull(TEAL, -1, 0, () => {
        for (let q = 0; q < 40; q++) {
          const x = ((q * w * 0.13 - scroll * 0.6) % (w * 1.43) + w * 1.43) % (w * 1.43) - w * 0.15, bh = h * (0.16 + 0.3 * rnd(q % 11, 1));
          ctx.fillRect(x, ground - bh, w * 0.1, bh);
        }
      });
      pull(ORANGE, 1, 1, () => {
        for (let q = 0; q < 9; q++) {
          const x = ((q * w * 0.19 - scroll) % (w * 1.71) + w * 1.71) % (w * 1.71) - w * 0.2, bh = h * (0.1 + 0.22 * rnd(q, 2));
          ctx.fillRect(x, ground - bh, w * 0.13, bh);
          poly([[x, ground - bh], [x + w * 0.065, ground - bh - h * 0.06], [x + w * 0.13, ground - bh]]);
        }
      });
      pull(DARK, 0, 0, () => {
        ctx.fillRect(0, ground, w, h);
        for (let q = 0; q < 9; q++) {
          const x = ((q * w * 0.19 - scroll) % (w * 1.71) + w * 1.71) % (w * 1.71) - w * 0.2;
          // windows blink on, one block a beat
          for (let r = 0; r < 2; r++) if ((q + r + n) % 3) ctx.fillRect(x + w * (0.025 + r * 0.055), ground - h * 0.07, w * 0.025, h * 0.035);
        }
      });
      printed(rx, ground, R, turn, 0, o);
      ctx.fillStyle = CREAM;
      for (let q = 0; q < 9; q++) ctx.fillRect(((q / 9 - scroll / w) % 1 + 1) % 1 * w * 1.2 - w * 0.1, ground + (h - ground) * 0.45, w * 0.06, 4);
    };

    const hill = (q, R, sunR = 0.3, o = {}) => {
      const x0 = -w * 0.1, y0 = h * 0.98, x1 = w * 1.1, y1 = h * 0.3, a = Math.atan2(y1 - y0, x1 - x0);
      const rx = lerp(x0, x1, q), ry = lerp(y0, y1, q);
      pull(ORANGE, 1, 1, () => disc(w * 0.3, h * 0.36, m * sunR * (1 + 0.03 * beat)));
      pull(GOLD, -1, 1, () => { for (let r = 0; r < 5; r++) ctx.fillRect(0, h * (0.2 + r * 0.09) + ((bar * 0.5) % 1) * h * 0.02, w, h * 0.012); });
      pull(TEAL, -1, 0, () => poly([[x0, y0 - h * 0.05], [x1, y1 - h * 0.04], [x1, h], [x0, h]]));
      pull(DARK, 0, 0, () => {
        poly([[x0, y0], [x1, y1], [x1, h], [x0, h]]);
        bike(rx, ry, R, turn * 0.5, a, 1, o);
        // effort: short ticks behind the rider, flicking on the beat
        for (let r = 0; r < 3; r++) if ((n + r) % 3) ctx.fillRect(rx - R * (1.4 + r), ry - R * (3.2 + r * 0.5) - beat * R, R * 0.55, 2);
      });
    };

    // over the bars, through the rider's eyes. vy = horizon (0..1), sp = speed, lean = sway
    const pov = (vy0, sp, lean, sunUp = 0) => {
      const vy = h * vy0, vx = w * 0.5;
      ctx.save();
      ctx.translate(vx, h);
      ctx.rotate(lean);
      ctx.translate(-vx, -h);
      pull(GOLD, 1, -1, () => { for (let r = 0; r < 5; r++) ctx.fillRect(-w * 0.1, vy - h * (0.08 + r * 0.07), w * 1.2, h * 0.012); });
      pull(ORANGE, 1, 1, () => disc(w * 0.74, vy - h * lerp(0.05, 0.22, sunUp), m * 0.12));
      pull(TEAL, -1, 0, () => poly([[-w * 0.1, vy], [w * 1.1, vy], [w * 1.1, h * 1.1], [-w * 0.1, h * 1.1]]));
      pull(DARK, 0, 0, () => {
        poly([[vx - w * 0.01, vy], [vx + w * 0.01, vy], [w * 0.92, h * 1.05], [w * 0.08, h * 1.05]]);
        for (let r = 0; r < 22; r++) {
          const side = r % 2 ? 1 : -1, z = ((rnd(r, 7) + t * (0.3 + sp * 1.8)) % 1);
          const ex = vx + side * w * (0.1 + 0.7 * rnd(r, 8)) * z ** 1.6, ey = vy + (h - vy) * (0.1 + 0.9 * rnd(r, 9)) * z ** 1.6 * 0.6;
          const len = m * 0.25 * z * z * sp;
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(Math.atan2(ey - vy, ex - vx));
          ctx.fillRect(0, 0, len, m * 0.006 * (1 + z * 2));
          ctx.restore();
        }
      });
      pull(CREAM, 0, 0, () => {
        ctx.globalCompositeOperation = 'source-over';
        for (let r = 0; r < 8; r++) {
          const z = ((r / 8 + t * (0.25 + sp * 1.6)) % 1) ** 2;
          const y = lerp(vy, h, z), hw = lerp(1, m * 0.018, z);
          ctx.fillRect(vx - hw, y, hw * 2, lerp(2, h * 0.08, z));
        }
      });
      ctx.restore();
      // the bike under you: front wheel, fork, bars and both hands, squeezing on the beat
      const by = h * 0.76 + beat * m * 0.01 * e, bw = w * 0.34, g = m * 0.012;
      const bars = (pad) => {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        wheel(vx, h * 1.12, m * 0.24, bar * 2.1, 16, 0.6 + pad * 40 / m);
        ctx.lineWidth = m * 0.03 + pad * 2;
        ctx.beginPath();
        ctx.moveTo(vx - m * 0.05, h * 1.05); ctx.lineTo(vx - m * 0.02, by);
        ctx.moveTo(vx + m * 0.05, h * 1.05); ctx.lineTo(vx + m * 0.02, by);
        ctx.stroke();
        ctx.lineWidth = m * 0.035 + pad * 2;
        ctx.beginPath();
        ctx.moveTo(vx - bw, by - m * 0.07);
        ctx.quadraticCurveTo(vx - bw * 0.5, by + m * 0.01, vx, by);
        ctx.quadraticCurveTo(vx + bw * 0.5, by + m * 0.01, vx + bw, by - m * 0.07);
        ctx.stroke();
        disc(vx, by, m * 0.045 + pad);
        for (const d of [-1, 1]) {
          ctx.save();
          ctx.translate(vx + d * bw * 0.86, by - m * 0.065);
          ctx.rotate(d * (0.14 + 0.05 * beat));
          ctx.fillRect(-m * 0.08 - pad, -m * 0.04 - pad, m * 0.16 + pad * 2, m * 0.08 + pad * 2);
          for (let q = 0; q < 4; q++) ctx.fillRect(-m * 0.076 + q * m * 0.039 - pad, -m * 0.085 - pad, m * 0.032 + pad * 2, m * 0.06 + pad * 2);
          ctx.fillRect(-d * m * 0.1 - m * 0.025 - pad, -m * 0.015 - pad, m * 0.05 + pad * 2, m * 0.035 + pad * 2);
          ctx.fillRect(d * m * 0.02 - m * 0.06 - pad, m * 0.02, m * 0.12 + pad * 2, h);
          ctx.restore();
        }
      };
      ctx.fillStyle = ctx.strokeStyle = CREAM;
      bars(g);
      pull(DARK, 0, 0, () => bars(0));
      ctx.fillStyle = CREAM;
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.translate(vx + d * bw * 0.86, by - m * 0.065);
        ctx.rotate(d * (0.14 + 0.05 * beat));
        for (let q = 0; q < 4; q++) ctx.fillRect(-m * 0.07 + q * m * 0.039, -m * 0.078, m * 0.018, m * 0.007);
        ctx.restore();
      }
    };

    // looking straight down past your own knees: cranks turning, a foot driving down each beat
    const feet = (sp, ground = TEAL) => {
      pull(ground, -1, 0, () => ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2));
      pull(DARK, 0, 0, () => {
        for (let r = 0; r < 14; r++) {
          const y = ((r / 14 + t * (0.4 + sp)) % 1) * h * 1.2 - h * 0.1;
          ctx.fillRect(w * (0.08 + 0.8 * rnd(r, 31)), y, m * (0.02 + 0.06 * rnd(r, 32)), m * 0.012);
        }
      });
      pull(ORANGE, 1, 1, () => { ctx.beginPath(); ctx.ellipse(w * 0.55, h * 0.55, m * 0.3, m * 0.42, 0.2, 0, TAU); ctx.fill(); }); // your own shadow
      const cx = w * 0.5, cy = h * 0.62, ca = bar * Math.PI + 0.4;
      pull(DARK, 0, 0, () => {
        ctx.lineCap = 'round';
        ctx.lineWidth = m * 0.05;
        ctx.beginPath();
        ctx.moveTo(cx, cy); ctx.lineTo(cx + m * 0.02, -h * 0.1); // down tube
        ctx.stroke();
        disc(cx, cy, m * 0.11);
        for (const d of [1, -1]) {
          const px = cx + Math.cos(ca) * m * 0.22 * d, py = cy + Math.sin(ca) * m * 0.13 * d;
          ctx.lineWidth = m * 0.03;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
          // thigh up from the bottom edge to the knee, shin back down to the foot on the pedal
          const kx = cx + d * m * 0.3, ky = py - m * 0.3;
          ctx.lineWidth = m * 0.1;
          ctx.beginPath(); ctx.moveTo(cx + d * m * 0.22, h * 1.15); ctx.lineTo(kx, ky); ctx.stroke();
          ctx.lineWidth = m * 0.075;
          ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(px, py); ctx.stroke();
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(-Math.PI / 2 + d * 0.1);
          ctx.fillRect(-m * 0.05, -m * 0.06, m * 0.2, m * 0.11);
          ctx.restore();
        }
      });
      ctx.fillStyle = CREAM;
      for (let q = 0; q < 12; q++) { const a = q / 12 * TAU + bar * 0.8; ctx.fillRect(cx + Math.cos(a) * m * 0.09 - 2, cy + Math.sin(a) * m * 0.09 - 2, 4, 4); }
    };

    // the SUV at camp, side on; open = tailgate, lamp lit at night, bike = on rack / leaning / laid down
    const camp = (night, x, s, { bikeAt = 0, rider = 0, dance = false, rx = 0.6, lights = 0 } = {}) => {
      const ground = h * 0.78;
      if (night) {
        ctx.fillStyle = DARK;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = CREAM;
        for (let q = 0; q < 60; q++) if ((q + n) % 7) ctx.fillRect(rnd(q, 41) * w, rnd(q, 42) * h * 0.6, 2, 2);
      } else {
        pull(GOLD, 1, -1, () => disc(w * 0.82, h * lerp(0.7, 0.32, smooth(0, 1, u)), m * 0.16));
        pull(ORANGE, 1, 1, () => { for (let r = 0; r < 4; r++) ctx.fillRect(0, h * (0.18 + r * 0.1), w, h * 0.014); });
      }
      pull(TEAL, -1, 0, () => poly([[0, ground - h * 0.08], [w * 0.35, ground - h * 0.14], [w * 0.7, ground - h * 0.06], [w, ground - h * 0.12], [w, h], [0, h]]));
      if (lights > 0) {
        // a lamp on the tailgate pools gold on the ground and pulses with the beat
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = GOLD;
        ctx.globalAlpha = 0.35 + 0.25 * beat * e;
        ctx.beginPath();
        ctx.ellipse(x - s * 5, ground, s * (6 + beat), s * 1.4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = night ? '#0c0c10' : DARK;
      ctx.fillRect(0, ground, w, h);
      suv(ctx, x, ground, s, night ? '#0c0c10' : DARK, { glass: night ? '#3a3a2a' : CREAM, open: 1, lights });
      const col = night ? CREAM : DARK;
      ctx.fillStyle = ctx.strokeStyle = col;
      if (bikeAt === 0) bike(x - s * 3.6, ground - s * 4.2, s * 0.8, 0.3, 0, 1, { rider: false }); // up on the roof rack
      if (bikeAt === 1) bike(x - s * 9.5, ground, s * 0.9, turn * 0.6, 0, 1, { rider: false });
      if (bikeAt === 2) {
        const R = s * 0.9;
        ctx.lineWidth = R * 0.1;
        for (const d of [0, R * 2.6]) { ctx.beginPath(); ctx.ellipse(x - s * 12 + d, ground + s * 0.4, R, R * 0.22, 0, 0, TAU); ctx.stroke(); }
        ctx.fillRect(x - s * 12, ground + s * 0.3, R * 2.6, R * 0.1);
      }
      if (rider) {
        if (dance) dancer(ctx, w * rx, ground, s * rider, col, bar);
        else walker(ctx, w * rx, ground - Math.abs(Math.sin(bar * Math.PI)) * s * 0.15, s * rider, col);
      }
    };

    const stars = (ox, oy, sweep, spin) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let q = 0; q < 110; q++) {
        const r = m * (0.04 + rnd(q, 1) * 1.1), a0 = rnd(q, 2) * TAU + t * 0.04 + spin;
        ctx.strokeStyle = [CREAM, GOLD, ORANGE, '#4fa3ab'][q % 4];
        ctx.lineWidth = m * (0.002 + 0.004 * rnd(q, 6)) * (1 + (q % 4 === n % 4 ? beat : 0));
        for (const d of [0, off * 0.5]) {
          ctx.beginPath();
          ctx.arc(ox + d, oy, r, a0, a0 + sweep * (0.5 + 0.5 * rnd(q, 3)));
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    // ---------- the film ----------
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(0, -beat * m * 0.006 * e); // the whole sheet nods on the beat
    // and every framing slowly pushes in and drifts, so nothing ever sits dead still
    const push = 1 + 0.08 * S.u, drift = Math.sin(t * 0.4 + S.i) * m * 0.03;
    ctx.translate(w / 2 + drift, h / 2);
    ctx.scale(push, push);
    ctx.translate(-w / 2, -h / 2);

    const v = S.i; // which framing, advancing on the music
    if (ch === 0) {
      const R = m * lerp(0.3, 0.42, u), sp = turn * (0.3 + 0.7 * smooth(0, 0.6, u));
      bigWheel(w * 0.62, h * 0.52, R, sp);
    }

    if (ch === 1) {
      // morning: tailgate up, the bike comes off the rack
      const fr = v % 4;
      if (fr === 0) camp(false, w * 0.62, m * 0.055, { bikeAt: u < 0.5 ? 0 : 1, rider: 1.1, rx: 0.2 });
      if (fr === 1) {
        // looking out of the open tailgate: the roof and floor frame the morning
        pull(GOLD, 1, -1, () => disc(w * 0.6, h * lerp(0.62, 0.42, u), m * 0.14));
        pull(TEAL, -1, 0, () => poly([[0, h * 0.62], [w * 0.4, h * 0.55], [w, h * 0.64], [w, h], [0, h]]));
        ctx.fillStyle = ctx.strokeStyle = DARK;
        bike(w * 0.52, h * 0.82, m * 0.09, turn, 0, 1, { rider: false });
        walker(ctx, w * 0.3, h * 0.8 - Math.abs(Math.sin(bar * Math.PI)) * m * 0.01, m * 0.08, DARK);
        pull(DARK, 0, 0, () => {
          ctx.beginPath();
          ctx.rect(0, 0, w, h);
          ctx.roundRect(w * 0.12, h * 0.12, w * 0.76, h * 0.68, m * 0.04);
          ctx.fill('evenodd');
        });
        ctx.fillStyle = ORANGE; // the bedroll on the floor of the boot
        ctx.fillRect(w * 0.14, h * 0.84, w * 0.32, h * 0.07);
      }
      if (fr === 2) bigWheel(w * 0.5, h * 0.56, m * 0.38, bar * 0.9); // spun by hand to check it runs true
      if (fr === 3) camp(false, w * 0.85, m * 0.075, { bikeAt: 1, rider: 1.4, rx: 0.32 });
    }

    if (ch === 2) {
      const fr = v % 4, sc = (t - 0.14 * f.len) * w * 0.12;
      if (fr === 0) town(sc, w * (0.3 + 0.15 * S.u), m * 0.06);
      if (fr === 1) feet(0.5);
      if (fr === 2) town(sc * 1.6, w * 0.25, m * 0.13);
      if (fr === 3) pov(0.55, 0.35, Math.sin(t * 1.3) * 0.03);
    }

    if (ch === 3) {
      // the hill on the horizon; they stop and take its picture
      const fr = v % 4;
      const scene = (cam) => {
        pull(ORANGE, 1, 1, () => disc(w * 0.62, h * 0.4, m * 0.2));
        pull(TEAL, -1, 0, () => poly([[w * 0.2, h * 0.72], [w * 0.62, h * 0.3], [w * 1.05, h * 0.72]]));
        pull(DARK, 0, 0, () => ctx.fillRect(0, h * 0.72, w, h));
        if (cam) {
          ctx.fillStyle = ctx.strokeStyle = DARK;
          bike(w * 0.06, h * 0.72, m * 0.05, 0, -0.25, 1, { rider: false });
          shooter(ctx, w * 0.28, h * 0.72, m * 0.07, DARK, { dir: 1, flash: down * 0.8 });
        }
      };
      if (fr === 0) scene(true);
      if (fr === 1) {
        // through the viewfinder: frame lines, focus wobbling in, the shutter blinking on the bar
        ctx.save();
        const z = 1.4 + 0.1 * Math.sin(t * 0.8);
        ctx.translate(w * 0.5, h * 0.5);
        ctx.scale(z, z);
        ctx.translate(-w * 0.62, -h * 0.45);
        scene(false);
        ctx.restore();
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.18, h * 0.16, w * 0.64, h * 0.68);
        ctx.beginPath(); ctx.moveTo(w * 0.47, h * 0.5); ctx.lineTo(w * 0.53, h * 0.5); ctx.moveTo(w * 0.5, h * 0.46); ctx.lineTo(w * 0.5, h * 0.54); ctx.stroke();
        const sh = Math.max(0, 1 - (bar % 4) * 3);
        ctx.fillStyle = DARK;
        ctx.fillRect(0, 0, w, h * 0.5 * sh);
        ctx.fillRect(0, h - h * 0.5 * sh, w, h * 0.5 * sh);
      }
      if (fr === 2) town(t * w * 0.2, w * 0.4, m * 0.07); // riding on toward it
      if (fr === 3) {
        // the print, pinned up: the hill as a poster within the poster
        scene(true);
        pull(DARK, 0, 0, () => {
          ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.rect(w * 0.5, h * 0.08, w * 0.42, h * 0.42); ctx.fill('evenodd');
        });
        ctx.save();
        ctx.translate(w * 0.5, h * 0.08);
        ctx.scale(0.42, 0.42);
        pull(ORANGE, 1, 1, () => disc(w * 0.5, h * 0.4, m * 0.25));
        pull(TEAL, -1, 0, () => poly([[0, h], [w * 0.5, h * 0.2], [w, h]]));
        ctx.restore();
        ctx.fillStyle = CREAM;
        walker(ctx, w * 0.25, h * 0.9, m * 0.12, CREAM);
      }
    }

    if (ch === 4) {
      // the grind: the long slope, slow and heavy
      const fr = v % 4;
      if (fr === 0) hill(lerp(0.15, 0.5, u), m * 0.022);
      if (fr === 1) pov(0.18, 0.08, Math.cos(bar * Math.PI) * 0.03, 0.8);
      if (fr === 2) hill(lerp(0.4, 0.55, u), m * 0.07, 0.42);
      if (fr === 3) feet(0.08, ORANGE);
    }

    if (ch === 5) {
      // the loop: from above, the road is a ring with the SUV in the middle
      const fr = v % 4;
      if (fr === 0) {
        const cx = w * 0.5, cy = h * 0.5, R = m * 0.36, a = bar / 16 * TAU;
        pull(GOLD, 1, -1, () => { for (let r = 0; r < 6; r++) disc(cx + Math.cos(r) * w * 0.42, cy + Math.sin(r * 2) * h * 0.4, m * 0.05); });
        pull(TEAL, -1, 0, () => { ctx.lineWidth = m * 0.1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); });
        pull(DARK, 0, 0, () => {
          ctx.lineWidth = m * 0.006;
          ctx.setLineDash([m * 0.03, m * 0.03]);
          ctx.lineDashOffset = -bar * m * 0.02;
          ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillRect(cx - m * 0.06, cy - m * 0.03, m * 0.12, m * 0.06);
          // the rider, a dash on the ring, a tail of where they have just been
          for (let q = 0; q < 6; q++) {
            ctx.globalAlpha = 1 - q / 6;
            disc(cx + Math.cos(a - q * 0.08) * R, cy + Math.sin(a - q * 0.08) * R, m * 0.018);
          }
        });
        pull(ORANGE, 1, 1, () => disc(cx + R, cy, m * 0.03 * (1 + beat))); // the same sign, every lap
      }
      if (fr === 1 || fr === 3) {
        // side on: the same sign comes past every eight beats
        const ground = h * 0.74, sx = w * (1.15 - ((bar % 8) / 8) * 1.4);
        pull(GOLD, 1, -1, () => disc(w * 0.2, h * 0.3, m * 0.1));
        pull(TEAL, -1, 0, () => poly([[0, ground - h * 0.1], [w * 0.5, ground - h * 0.18], [w, ground - h * 0.08], [w, ground], [0, ground]]));
        pull(DARK, 0, 0, () => { ctx.fillRect(0, ground, w, h); ctx.fillRect(sx, ground - h * 0.3, m * 0.015, h * 0.3); });
        pull(ORANGE, 1, 1, () => disc(sx, ground - h * 0.32, m * 0.06));
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = m * 0.012;
        ctx.beginPath(); ctx.arc(sx, ground - h * 0.32, m * 0.033, 0.3, TAU - 0.6); ctx.stroke();
        printed(w * (fr === 1 ? 0.35 : 0.2), ground, m * (fr === 1 ? 0.06 : 0.1), turn, 0);
      }
      if (fr === 2) bigWheel(w * 0.5, h * 0.55, m * 0.4, turn);
    }

    if (ch === 6) {
      // standing on the pedals: closer, quicker, the sun getting huge behind the crest
      const fr = v % 4;
      if (fr === 0) hill(lerp(0.55, 0.72, u), m * 0.05, 0.36, { stand: 1 });
      if (fr === 1) feet(0.2, ORANGE);
      if (fr === 2) {
        // from below the crest: the rider against the sun
        pull(ORANGE, 1, 1, () => disc(w * 0.5, h * 0.62, m * (0.42 + 0.03 * beat * e)));
        pull(GOLD, -1, 1, () => { for (let r = 0; r < 7; r++) ctx.fillRect(0, h * (0.1 + r * 0.06), w, h * 0.012); });
        pull(DARK, 0, 0, () => poly([[0, h], [0, h * 0.86], [w * 0.5, h * 0.68], [w, h * 0.86], [w, h]]));
        printed(w * 0.36, h * 0.69, m * 0.08, turn, -0.12, { stand: 1 });
      }
      if (fr === 3) pov(0.22, 0.12, Math.cos(bar * Math.PI) * 0.06, 0.9);
    }

    if (ch === 7) {
      // the crest, then the coast: cutting every four beats, the sheet flashing on the bar
      const fr = v % 4, crest = smooth(0, 0.18, u);
      if (fr === 0) pov(lerp(0.6, 0.36, crest), 0.4 + 0.6 * crest, Math.sin(t * 1.3) * 0.05 * crest, crest);
      if (fr === 1) {
        // side on, flat out: the world pulled into streaks, arms flung out
        pull(GOLD, 1, -1, () => disc(w * 0.75, h * 0.3, m * 0.14));
        pull(TEAL, -1, 0, () => { for (let r = 0; r < 18; r++) ctx.fillRect(((rnd(r, 51) - t * 2.5) % 1 + 1) % 1 * w * 1.4 - w * 0.2, h * (0.1 + 0.6 * rnd(r, 52)), w * (0.2 + 0.3 * rnd(r, 53)), m * 0.012); });
        pull(DARK, 0, 0, () => ctx.fillRect(0, h * 0.74, w, h));
        printed(w * 0.32, h * 0.74, m * 0.1, bar * 2.3, 0.08, { arms: crest });
      }
      if (fr === 2) bigWheel(w * (0.5 + 0.04 * Math.cos(bar * Math.PI)), h * 0.55, m * (0.44 + 0.03 * beat), bar * 2.7);
      if (fr === 3) hill(lerp(0.85, 0.15, S.u), m * 0.03, 0.3, { arms: 1 }); // seen from the valley: the long drop
      if (crest > 0.5) { ctx.fillStyle = `rgb(241 230 200 / ${0.4 * down * e})`; ctx.fillRect(0, 0, w, h); }
    }

    if (ch === 8) {
      // night at the SUV: the bike laid down, the lamp on, the body still going
      const fr = v % 4;
      if (fr === 0) camp(true, w * 0.72, m * 0.06, { bikeAt: 2, rider: 1.3, dance: true, rx: 0.3, lights: 1 });
      if (fr === 1) {
        // their own feet on the gravel, stepping on every beat
        ctx.fillStyle = '#0c0c10';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = TEAL;
        for (let q = 0; q < 50; q++) ctx.fillRect(rnd(q, 61) * w + Math.sin(t * 0.7) * m * 0.04, rnd(q, 62) * h, m * 0.012, m * 0.008);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = GOLD;
        ctx.globalAlpha = 0.3 + 0.3 * beat;
        ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.6, w * 0.45, h * 0.35, 0, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.fillStyle = CREAM;
        for (const d of [-1, 1]) {
          const lift = (n % 2 === (d > 0 ? 1 : 0)) ? Math.abs(Math.sin(bar * Math.PI)) : 0;
          ctx.save();
          ctx.translate(w * 0.5 + d * m * 0.17, h * 0.62 - lift * m * 0.12);
          ctx.rotate(d * 0.15 + Math.sin(bar * Math.PI) * 0.15);
          ctx.fillRect(-m * 0.06, -m * 0.6, m * 0.12, m * 0.5); // shin, from the top of the view
          ctx.beginPath();
          ctx.ellipse(0, m * 0.06, m * 0.085, m * 0.17, 0, 0, TAU); // the shoe, toe pointing down the frame
          ctx.fill();
          ctx.fillStyle = DARK;
          ctx.fillRect(-m * 0.07, -m * 0.04, m * 0.14, m * 0.02); // laces
          ctx.fillRect(-m * 0.05, m * 0.0, m * 0.1, m * 0.015);
          ctx.fillStyle = CREAM;
          ctx.restore();
        }
      }
      if (fr === 2) {
        ctx.fillStyle = DARK;
        ctx.fillRect(0, 0, w, h);
        stars(w * 0.5, h * 0.2, 0.3 + 0.2 * u, 0);
        dancer(ctx, w * 0.5, h * 0.95, m * 0.13, CREAM, bar);
      }
      if (fr === 3) camp(true, w * 0.5, m * 0.09, { bikeAt: 2, rider: 1.2, dance: true, rx: 0.85, lights: 1 });
    }

    if (ch === 9) {
      // the stars draw circles; the sky becomes the wheel
      const fr = v % 3, ground = h * 0.86;
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      const ox = w * 0.56, oy = h * (fr === 1 ? 0.48 : 0.24);
      stars(ox, oy, 0.6 + 1.2 * u, 0);
      if (u > 0.4) {
        ctx.save();
        ctx.globalAlpha = smooth(0.4, 0.9, u);
        ctx.strokeStyle = ctx.fillStyle = CREAM;
        wheel(ox, oy, m * 0.44, bar * 0.05, 28);
        ctx.restore();
      }
      if (fr !== 1) {
        ctx.fillStyle = TEAL;
        poly([[0, ground - h * 0.05], [w * 0.3, ground - h * 0.1], [w * 0.7, ground - h * 0.04], [w, ground - h * 0.09], [w, h * 1.1], [0, h * 1.1]]);
        ctx.fillStyle = '#0c0c10';
        ctx.fillRect(0, ground, w, h);
        suv(ctx, w * 0.8, ground, m * 0.035, '#0c0c10', { glass: '#3a3a2a', open: 1, lights: 0.4 + 0.2 * beat });
        walker(ctx, w * (fr === 0 ? 0.5 : 0.3), ground, m * (fr === 0 ? 0.05 : 0.09), CREAM);
      }
    }
    ctx.restore();

    // a new phrase: the squeegee drags a fresh colour across the whole sheet
    const fresh = bar % 16;
    if (ch > 0 && fresh < 1.5) {
      const x = lerp(-w * 0.4, w * 1.1, fresh / 1.5);
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = [ORANGE, TEAL, GOLD][(f.ph ?? 0) % 3];
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, 0, w * 0.3, h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = DARK;
      ctx.fillRect(x + w * 0.3, 0, m * 0.012, h);
      ctx.restore();
    }

    // printer's colour bar along the top edge: one swatch lights per beat
    [ORANGE, TEAL, GOLD, DARK].forEach((c, q) => {
      ctx.fillStyle = c;
      const s = m * 0.022 * (q === n % 4 ? 1 + 0.4 * beat : 1);
      ctx.fillRect(w * 0.04 + q * m * 0.03, h * 0.135, s, s);
    });
  },
};
