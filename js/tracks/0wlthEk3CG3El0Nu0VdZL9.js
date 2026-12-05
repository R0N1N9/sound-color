// everything's worth it — quiet gratitude: a calm morning after a long road,
// and the feeling that every hard mile was worth this.
// STYLE: a lo-fi anime cel. Flat colour, one shadow tone, soft dark outlines,
// puffy clouds, everything breathing gently and nodding along to the beat.
// STORY: the ronin wakes in the back of the SUV, sits on the tailgate with a
// coffee, remembers the hard nights on the road that got them here, laces up
// and climbs the green hill, pushes through the steep part, photographs the
// valley from the top, dances a little where nobody can see, and watches the
// sun go down, sure it was worth it.
//   0 through the back window from inside (title, first person)
//   1 waking up in the back of the SUV          2 the tailgate, a coffee, steam
//   3 remembering: night rain on the windscreen, the hard miles
//   4 lacing up, the camera on its strap         5 the path: own feet, then wide
//   6 the steep part, wind and cloud             7 the ground levels out, light breaks
//   8 the top: photographing the valley          9 a small dance, the SUV far below (climax)
//   10 sundown on the hill: it was worth it
// Inside each chapter the view cuts on the music (every CAD beats).
import { rnd, clamp, walker, dancer, shooter, suv, TAU, smooth, lerp, cut, every } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.32, 0.41, 0.5, 0.6, 0.69, 0.78, 0.88];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 16];
const RED = '#b53d2b', RED2 = '#8e2f22', SKY = '#9fd0e4', SKY2 = '#cfeaf0', SUN = '#ffd85a';
const HILL = '#7fbf6a', HILL2 = '#5e9e55', FAR = '#a9d49a', LINE = '#2b1d1a', SKIN = '#e9b48c', CLOTH = '#2f3a4a';
const NIGHT = '#1d2440', NIGHT2 = '#2d3760', DUSK1 = '#f4a46a', DUSK2 = '#8d6aa8';

export default {
  kind: '2d',
  look: { fg: '#2b1d1a', accent: '#b53d2b', scrim: '#cfeaf0' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.08)', type: 'sans' },
  acts: [
    { at: 0.055, until: 0.125, text: 'Morning comes in through the back window.' },
    { at: 0.135, until: 0.215, text: 'Nothing has to happen yet. Coffee first.' },
    { at: 0.225, until: 0.315, text: 'It was a long way here. Some nights were hard.' },
    { at: 0.325, until: 0.405, text: 'Lace up. The hill is right there.' },
    { at: 0.415, until: 0.495, text: 'One foot, then the other. The path knows the way.' },
    { at: 0.505, until: 0.595, text: 'The steep part. Keep going anyway.' },
    { at: 0.605, until: 0.685, text: 'And then the ground starts to level out.' },
    { at: 0.695, until: 0.775, text: 'Every hard mile was leading up to this.' },
    { at: 0.785, until: 0.875, text: 'So you dance a little. Nobody needs to see.' },
    { at: 0.885, until: 0.975, text: 'It was worth it. All of it.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const beat = f.beat ?? 0, down = f.down ?? 0, en = f.energy ?? 0.7;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = CAD[ch], E = every(f, cad), v = E.i, b = bar - E.i * cad;
    const push = 0.35 + 0.65 * smooth(0.2, 0.8, p) * (1 - 0.6 * smooth(0.87, 0.93, p));
    const amp = (0.4 + 0.6 * en) * push;
    const step = Math.abs(Math.sin(bar * Math.PI));
    const lw = Math.max(1.5, m * 0.004);
    const breathe = Math.sin(t * 1.2) * 0.5 + 0.5;
    // the light through the day: morning blue, night in memory, gold at the end
    const dusk = ch === 10 ? smooth(0, 0.6, u) : 0;
    const ink = (fill) => {
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      ctx.stroke();
    };
    const frame = (cx, cy, z, fn) => {
      const zz = z * (1.04 + 0.12 * E.u);
      ctx.save();
      ctx.translate(w / 2 + Math.sin(t * 0.45) * m * 0.045, h / 2 + Math.cos(t * 0.3) * m * 0.02 + beat * amp * m * 0.01);
      ctx.scale(zz, zz);
      ctx.translate(-cx, -cy);
      fn();
      ctx.restore();
    };
    // a puffy cloud: outlines first, fills on top, so only the outside edge shows
    const cloud = (x, y, s, fill = '#ffffff', shade = '#dcebf2') => {
      const puffs = [[0, 0, 1], [-1, 0.25, 0.7], [1, 0.2, 0.75], [-0.45, -0.45, 0.7], [0.5, -0.4, 0.65]];
      s *= 1 + 0.03 * beat * amp;
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw * 2;
      for (const [a, c, r] of puffs) { ctx.beginPath(); ctx.arc(x + a * s, y + c * s, r * s, 0, TAU); ctx.stroke(); }
      ctx.fillStyle = fill;
      for (const [a, c, r] of puffs) { ctx.beginPath(); ctx.arc(x + a * s, y + c * s, r * s, 0, TAU); ctx.fill(); }
      ctx.fillStyle = shade;
      ctx.beginPath(); ctx.arc(x + 0.2 * s, y + 0.35 * s, 0.75 * s, 0, Math.PI); ctx.fill();
    };
    const hills = (top, y0, drift, tilt = 0) => {
      for (const [col, off, amp2, fq] of [[FAR, 0, 0.05, 1.3], [HILL, 0.08, 0.06, 0.9], [HILL2, 0.17, 0.05, 1.7]]) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, h * 1.2);
        for (let x = -w * 0.2; x <= w * 1.2; x += w / 40) ctx.lineTo(x, y0 + h * off - h * amp2 * (1 + 0.04 * breathe) * Math.sin(x / w * fq * Math.PI + drift + off * 9) + (x - w / 2) * tilt);
        ctx.lineTo(w * 1.2, h * 1.2);
        ctx.closePath();
        ink(col);
      }
      if (top) {
        ctx.fillStyle = SUN;
        ctx.beginPath();
        ctx.arc(top[0], top[1], m * 0.07 * (1 + 0.03 * breathe + 0.05 * beat * amp), 0, TAU);
        ctx.fill();
      }
    };
    const sky = (k = dusk) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, k > 0 ? mixHex(SKY, DUSK2, k) : SKY);
      g.addColorStop(1, k > 0 ? mixHex(SKY2, DUSK1, k) : SKY2);
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
    };
    const birds = (n, y0, sp = 0.05) => {
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      for (let i = 0; i < n; i++) {
        const x = ((t * m * sp + i * w * 0.12) % (w * 1.2)) - w * 0.1, y = y0 + h * 0.05 * (i % 3), fl = Math.sin(bar * Math.PI * 2 + i) * m * 0.01;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.015, y + fl);
        ctx.quadraticCurveTo(x - m * 0.007, y - m * 0.006, x, y);
        ctx.quadraticCurveTo(x + m * 0.007, y - m * 0.006, x + m * 0.015, y + fl);
        ctx.stroke();
      }
    };
    const cup = (x, y, s) => {
      ctx.beginPath();
      ctx.roundRect(x, y, s * 0.022, s * 0.026, s * 0.004);
      ink('#ffffff');
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = lw;
      for (let q = 0; q < 3; q++) {
        ctx.beginPath();
        for (let k = 0; k < 14; k++) {
          const yy = y - s * 0.01 - k * s * 0.008, xx = x + s * 0.01 + q * s * 0.006 + Math.sin(t * 2 + k * 0.6 + q) * s * 0.006;
          k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
        }
        ctx.stroke();
      }
    };
    // the ronin walking side-on, a step on every beat
    const stroll = (x, y, s, lean = 0) => {
      ctx.save();
      ctx.translate(x, y - step * s * 0.2);
      ctx.rotate(lean);
      walker(ctx, 0, 0, s, LINE);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = Math.max(1, s * 0.22);
      ctx.lineCap = 'round';
      const sw = Math.sin(bar * Math.PI) * 0.45 * s;
      ctx.beginPath();
      ctx.moveTo(-0.2 * s, -0.4 * s);
      ctx.lineTo(-0.2 * s + sw, 0.15 * s);
      ctx.moveTo(0.2 * s, -0.4 * s);
      ctx.lineTo(0.2 * s - sw, 0.15 * s);
      ctx.stroke();
      ctx.restore();
    };

    // ---------- places ----------
    const backWindow = () => {
      sky();
      ctx.fillStyle = SUN;
      ctx.beginPath();
      ctx.arc(w * 0.62, h * 0.38, m * 0.08 * (1 + 0.04 * breathe), 0, TAU);
      ctx.fill();
      cloud(w * 0.35 + t * m * 0.01, h * 0.28, m * 0.05);
      hills(null, h * 0.62, t * 0.05);
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.rect(-w, -h, w * 3, h * 3);
      ctx.roundRect(w * 0.2, h * 0.16, w * 0.6, h * 0.58, m * 0.05);
      ctx.fill('evenodd');
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw * 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.2, h * 0.16, w * 0.6, h * 0.58, m * 0.05);
      ctx.stroke();
      ctx.fillStyle = RED2;
      for (const s of [0, 1]) for (let fo = 0; fo < 4; fo++) {
        const x = s ? w * (0.82 + fo * 0.035) : w * (0.18 - fo * 0.035);
        ctx.fillRect(x + Math.sin(t + fo) * m * 0.004, 0, m * 0.008, h * 0.8);
      }
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.05, w * 0.45, h * 0.2, 0, 0, TAU);
      ink(CLOTH);
      // toes wiggling along to the beat
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * (0.5 + s * 0.06), h * 0.88 - (s > 0 ? beat : 0) * m * 0.012 * amp, m * 0.035, m * 0.05, s * step * 0.15, 0, TAU);
        ink(SKIN);
      }
    };
    const inside = (up) => {
      ctx.fillStyle = RED;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = SKY2;
      ctx.beginPath();
      ctx.roundRect(w * 0.12, h * 0.12, w * 0.3, h * 0.3, m * 0.03);
      ctx.roundRect(w * 0.5, h * 0.12, w * 0.36, h * 0.3, m * 0.03);
      ctx.fill();
      ctx.strokeStyle = LINE;
      ctx.lineWidth = lw;
      ctx.stroke();
      const sh = Math.sin(t * 0.3) * w * 0.08;
      ctx.fillStyle = `rgba(255,230,140,${0.3 + 0.1 * beat})`;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.42);
      ctx.lineTo(w * 0.86, h * 0.42);
      ctx.lineTo(w * 0.7 + sh, h * 0.85);
      ctx.lineTo(w * 0.25 + sh, h * 0.85);
      ctx.fill();
      // dust turning in the light
      ctx.fillStyle = 'rgba(255,250,220,0.9)';
      for (let i = 0; i < 40; i++) {
        const dx = w * (0.35 + 0.4 * rnd(i, 61)) + Math.sin(t * 0.7 + i) * m * 0.05, dy = h * 0.42 + ((rnd(i, 62) * h * 0.43 + t * m * 0.03) % (h * 0.43));
        ctx.beginPath();
        ctx.arc(dx, dy, m * 0.004 * (1 + (i % 3)), 0, TAU);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.rect(-w, h * 0.72, w * 3, h);
      ink(RED2);
      ctx.beginPath();
      const br = Math.sin(t * 1.6) * h * 0.02 * (1 - up);
      ctx.roundRect(w * 0.15, h * 0.6 - br, w * 0.6, h * 0.14 + br, m * 0.05);
      ink(CLOTH);
      ctx.save();
      ctx.translate(w * 0.24, h * 0.66);
      ctx.rotate(lerp(-Math.PI / 2, 0, up) + (up > 0.9 ? Math.sin(bar * Math.PI) * 0.05 : 0));
      walker(ctx, 0, 0, m * 0.06, LINE);
      ctx.restore();
      if (up > 0.9) {
        ctx.strokeStyle = LINE;
        ctx.lineWidth = m * 0.012;
        ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
          const reach = 0.24 + 0.03 * step;
          ctx.beginPath();
          ctx.moveTo(w * 0.24 + s * m * 0.02, h * 0.66 - m * 0.13);
          ctx.lineTo(w * 0.24 + s * m * 0.06, h * 0.66 - m * reach);
          ctx.stroke();
        }
      }
    };
    const tailgate = () => {
      sky();
      cloud(w * 0.2 + t * m * 0.008, h * 0.2, m * 0.06);
      cloud(w * 0.75 - t * m * 0.006, h * 0.14, m * 0.045);
      hills([w * 0.85, h * 0.3], h * 0.6, 0.6);
      const gx = w * 0.42, gy = h * 0.86;
      suv(ctx, gx, gy, m * 0.06, '#e8e2d4', { dir: -1, glass: SKY, open: 1 });
      walker(ctx, gx + m * 0.29, gy - m * 0.075 - step * m * 0.004, m * 0.04, LINE);
      cup(gx + m * 0.31, gy - m * 0.13 - beat * m * 0.006, m);
    };
    const nightRoad = (pov) => {
      ctx.fillStyle = NIGHT;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = NIGHT2;
      ctx.beginPath();
      ctx.moveTo(-w, h * 0.62);
      for (let x = -w; x <= w * 2; x += w / 20) ctx.lineTo(x, h * 0.58 - h * 0.04 * Math.sin(x / w * 3));
      ctx.lineTo(w * 2, h * 2);
      ctx.lineTo(-w, h * 2);
      ctx.fill();
      // rain, falling in lines
      ctx.strokeStyle = 'rgba(207,234,240,0.5)';
      ctx.lineWidth = lw * 0.7;
      for (let i = 0; i < 90; i++) {
        const x = rnd(i, 3) * w, y = ((rnd(i, 4) * h + t * h * 1.6) % (h * 1.1)) - h * 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - m * 0.01, y + m * 0.05);
        ctx.stroke();
      }
      if (pov) {
        // headlights on the wet road, the wipers on the beat, two cold hands on the wheel
        ctx.fillStyle = 'rgba(255,216,90,0.25)';
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * 0.6);
        ctx.lineTo(w * 0.53, h * 0.6);
        ctx.lineTo(w * 0.95, h);
        ctx.lineTo(w * 0.05, h);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const q = ((i + bar * 0.5) % 6) / 6, z = q * q;
          ctx.fillStyle = SUN;
          ctx.fillRect(w * 0.5 - m * 0.003 * (1 + 6 * z), lerp(h * 0.6, h, z), m * 0.006 * (1 + 6 * z), h * 0.03 * (0.2 + z));
        }
        ctx.strokeStyle = LINE;
        ctx.lineWidth = m * 0.012;
        ctx.lineCap = 'round';
        for (const s of [-1, 1]) {
          const a = -Math.PI / 2 + s * (0.2 + Math.abs(Math.sin(bar * Math.PI * 0.5)) * 1.1);
          ctx.beginPath();
          ctx.moveTo(w * (0.5 + s * 0.2), h * 0.84);
          ctx.lineTo(w * (0.5 + s * 0.2) + Math.cos(a) * m * 0.35, h * 0.84 + Math.sin(a) * m * 0.35);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.rect(-w, h * 0.84, w * 3, h);
        ink(LINE);
        ctx.strokeStyle = '#11131f';
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(w * 0.35, h * 1.1, m * 0.3, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(w * 0.35 + s * m * 0.24, h * 0.88, m * 0.035, m * 0.045, 0, 0, TAU);
          ink(SKIN);
        }
      } else {
        // the SUV small on the dark road, its lights pushing into the rain
        suv(ctx, w * 0.2 + ((t * m * 0.04) % (w * 0.8)), h * 0.66, m * 0.025, '#11131f', { lights: 1, glass: NIGHT2, spin: bar * 2 });
      }
    };
    const path = () => {
      // first person, looking down: own boots stepping up a dirt path through the grass
      ctx.fillStyle = HILL;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      const scroll = bar * m * 0.1;
      ctx.strokeStyle = HILL2;
      ctx.lineWidth = lw;
      for (let i = 0; i < 90; i++) {
        const x = rnd(i, 1) * w, y = (rnd(i, 2) * h * 1.2 + scroll) % (h * 1.2) - h * 0.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(t * 2 + i) * m * 0.01, y - m * 0.03);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h);
      ctx.bezierCurveTo(w * 0.4, h * 0.6, w * 0.55, h * 0.4, w * 0.48, 0);
      ctx.lineTo(w * 0.62, 0);
      ctx.bezierCurveTo(w * 0.7, h * 0.4, w * 0.6, h * 0.6, w * 0.72, h);
      ink('#c9a77a');
      for (let i = 0; i < 12; i++) {
        const y = (i * h * 0.12 + scroll * 0.9) % (h * 1.2) - h * 0.1;
        ctx.beginPath();
        ctx.ellipse(w * (0.48 + rnd(i, 3) * 0.14), y, m * 0.012, m * 0.007, 0, 0, TAU);
        ink('#a8865a');
      }
      for (const s of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
        const x = w * (0.5 + s * 0.09), y = h * 0.7 - lift * h * 0.12;
        ctx.beginPath();
        ctx.moveTo(x - m * 0.07, h * 1.05);
        ctx.lineTo(x - m * 0.05, y);
        ctx.lineTo(x + m * 0.05, y);
        ctx.lineTo(x + m * 0.07, h * 1.05);
        ink(CLOTH);
        ctx.beginPath();
        ctx.ellipse(x, y - m * 0.05, m * 0.065, m * 0.09, 0, 0, TAU);
        ink('#3b2a20');
      }
    };
    const climb = (steep, x, wind) => {
      // the hill side-on, the path going up it, the ronin on it
      sky();
      cloud(w * 0.7 - t * m * 0.01 * (1 + wind * 3), h * 0.18, m * 0.06, wind > 0.5 ? '#e8eef2' : '#ffffff');
      cloud(w * 0.25 - t * m * 0.012 * (1 + wind * 3), h * 0.12, m * 0.04);
      ctx.beginPath();
      ctx.moveTo(-w, h * 1.2);
      ctx.lineTo(-w, h * 0.95);
      ctx.lineTo(w * 0.1, h * 0.9);
      ctx.quadraticCurveTo(w * 0.6, h * (0.9 - 0.3 * steep), w * 1.2, h * (0.3 - 0.2 * steep));
      ctx.lineTo(w * 2, h * 0.2);
      ctx.lineTo(w * 2, h * 1.2);
      ctx.closePath();
      ink(HILL);
      const y = (xx) => {
        const q = clamp((xx - w * 0.1) / (w * 1.1));
        return lerp(lerp(h * 0.9, h * (0.9 - 0.3 * steep), q), lerp(h * (0.9 - 0.3 * steep), h * (0.3 - 0.2 * steep), q), q);
      };
      ctx.strokeStyle = HILL2;
      ctx.lineWidth = lw;
      for (let i = 0; i < 40; i++) {
        const gx = rnd(i, 7) * w * 1.2, gy = y(gx) + rnd(i, 8) * h * 0.4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + (Math.sin(t * 2 + i) + wind * 2 + beat * wind) * m * 0.01, gy - m * 0.03);
        ctx.stroke();
      }
      const lean = -Math.atan2(y(x - 5) - y(x + 5), 10) * 0.0 - steep * 0.25;
      stroll(x, y(x) + m * 0.01, m * 0.045, lean > -0.6 ? -steep * 0.25 : -0.4);
    };
    const summit = (fl) => {
      sky();
      cloud(w * 0.3 + t * m * 0.01, h * 0.22, m * 0.07);
      hills([w * 0.2, h * 0.32 + dusk * h * 0.2], h * 0.68, 1.4);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 1.2);
      ctx.quadraticCurveTo(w * 0.78, h * 0.6, w * 1.2, h * 0.7);
      ctx.lineTo(w * 1.2, h * 1.2);
      ink(HILL2);
      shooter(ctx, w * 0.8, h * 0.795, m * 0.07, LINE, { dir: -1, flash: fl });
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = lw;
      for (let s = 0; s < 6; s++) {
        const a = s * 1.05 + t;
        ctx.beginPath();
        ctx.moveTo(w * 0.2 + Math.cos(a) * m * 0.09, h * 0.32 + Math.sin(a) * m * 0.09);
        ctx.lineTo(w * 0.2 + Math.cos(a) * m * (0.12 + 0.02 * beat), h * 0.32 + Math.sin(a) * m * (0.12 + 0.02 * beat));
        ctx.stroke();
      }
    };
    const viewfinder = (fl, zoom) => {
      // through the camera: the valley, the road, the SUV a speck; a frame on every downbeat
      sky();
      cloud(w * 0.4 + t * m * 0.012, h * 0.25, m * 0.08 * zoom);
      hills([w * 0.75, h * 0.3], h * (0.55 - 0.05 * zoom), 2.0 + t * 0.02);
      ctx.strokeStyle = '#c9a77a';
      ctx.lineWidth = m * 0.01 * zoom;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h);
      ctx.bezierCurveTo(w * 0.3, h * 0.75, w * 0.5, h * 0.85, w * 0.62, h * 0.62);
      ctx.stroke();
      suv(ctx, w * 0.58, h * 0.66, m * 0.006 * zoom, '#e8e2d4', { glass: SKY });
      ctx.fillStyle = LINE;
      ctx.beginPath();
      ctx.rect(-w, -h, w * 3, h * 3);
      ctx.roundRect(w * 0.12, h * 0.1, w * 0.76, h * 0.76, m * 0.02);
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = lw;
      ctx.strokeRect(w * 0.47, h * 0.45, w * 0.06, h * 0.06);
      ctx.fillStyle = '#ffffff';
      ctx.font = `${m * 0.035}px sans-serif`;
      ctx.fillText(`${12 + (Math.floor(bar / 4) % 24)}/36`, w * 0.15, h * 0.93);
      if (fl > 0) {
        ctx.fillStyle = `rgba(255,255,255,${0.45 * fl})`;
        ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.76);
      }
    };
    const top = (danceOn) => {
      sky();
      cloud(w * 0.6 + t * m * 0.012, h * 0.18, m * 0.05);
      cloud(w * 0.2 - t * m * 0.008, h * 0.26, m * 0.035);
      hills([w * 0.15, h * 0.2 + dusk * h * 0.25], h * 0.72, 2.2);
      suv(ctx, w * 0.22, h * 0.84, m * 0.014, '#e8e2d4', { glass: SKY });
      ctx.beginPath();
      ctx.moveTo(w * 0.45, h * 1.2);
      ctx.quadraticCurveTo(w * 0.62, h * 0.3, w * 0.82, h * 1.2);
      ink(HILL);
      if (danceOn) dancer(ctx, w * 0.62, h * 0.755, m * 0.045, LINE, bar);
      else walker(ctx, w * 0.62, h * 0.755, m * 0.045, LINE);
      birds(5, h * 0.3, 0.06);
    };

    // ---------- chapters ----------
    if (ch === 0) frame(w / 2, h / 2, 1 + 0.06 * u, backWindow);

    if (ch === 1) {
      const k = v % 3, up = smooth(0.15, 0.6, u);
      if (k === 0) frame(w * 0.4, h * 0.55, 1, () => inside(up));
      if (k === 1) frame(w / 2, h / 2, 1.15, backWindow);
      if (k === 2) frame(w * 0.24, h * 0.55, 2.4, () => inside(up));
    }

    if (ch === 2) {
      const k = v % 4;
      if (k === 0) frame(w / 2, h / 2, 1, tailgate);
      if (k === 1) frame(w * 0.42 + m * 0.3, h * 0.86 - m * 0.13, 4, tailgate);
      if (k === 2) frame(w / 2, h / 2, 1, () => {
        // looking out of the open tailgate, cup in both hands
        sky();
        cloud(w * 0.3 + t * m * 0.01, h * 0.2, m * 0.06);
        hills([w * 0.7, h * 0.3], h * 0.55, 0.9 + t * 0.01);
        ctx.fillStyle = RED;
        ctx.beginPath();
        ctx.rect(-w, -h, w * 3, h * 3);
        ctx.rect(w * 0.08, h * 0.08, w * 0.84, h * 0.66);
        ctx.fill('evenodd');
        ctx.beginPath();
        ctx.rect(-w, h * 0.74, w * 3, h);
        ink(RED2);
        ctx.beginPath();
        ctx.roundRect(w * 0.44, h * 0.68 - beat * m * 0.01, m * 0.12, m * 0.14, m * 0.02);
        ink('#ffffff');
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(w * 0.44 + m * 0.06 + s * m * 0.08, h * 0.76, m * 0.05, m * 0.07, 0, 0, TAU);
          ink(SKIN);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = lw * 1.5;
        for (let q = 0; q < 3; q++) {
          ctx.beginPath();
          for (let k2 = 0; k2 < 16; k2++) {
            const yy = h * 0.66 - k2 * m * 0.015, xx = w * 0.44 + m * (0.03 + q * 0.03) + Math.sin(t * 2 + k2 * 0.5 + q) * m * 0.012;
            k2 ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
          }
          ctx.stroke();
        }
      });
      if (k === 3) frame(w * 0.3, h * 0.7, 1.6, tailgate);
    }

    if (ch === 3) {
      const k = v % 3;
      if (k === 0) frame(w / 2, h / 2, 1, () => nightRoad(true));
      if (k === 1) frame(w / 2, h * 0.6, 1.2, () => nightRoad(false));
      if (k === 2) frame(w / 2, h / 2, 1, () => {
        // asleep sitting up in the driver's seat, rain on the glass
        nightRoad(false);
        ctx.fillStyle = 'rgba(29,36,64,0.6)';
        ctx.fillRect(0, 0, w, h);
        ctx.beginPath();
        ctx.rect(-w, h * 0.7, w * 3, h);
        ink('#11131f');
        ctx.save();
        ctx.translate(w * 0.45, h * 0.82);
        ctx.rotate(-0.2 + Math.sin(t * 0.8) * 0.03);
        walker(ctx, 0, 0, m * 0.09, '#0b0d16');
        ctx.restore();
        // a passing car's lights sweep through once a bar
        const sw = (bar % 4) / 4;
        const lg = ctx.createRadialGradient(w * (1.3 - sw * 1.6), h * 0.4, 0, w * (1.3 - sw * 1.6), h * 0.4, m * 0.5);
        lg.addColorStop(0, 'rgba(255,216,90,0.4)');
        lg.addColorStop(1, 'rgba(255,216,90,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 20; i++) {
          ctx.fillStyle = 'rgba(207,234,240,0.6)';
          ctx.beginPath();
          ctx.arc(rnd(i, 51) * w, (rnd(i, 52) * h + t * m * 0.02 * rnd(i, 53)) % h, m * 0.006, 0, TAU);
          ctx.fill();
        }
      });
    }

    if (ch === 4) {
      const k = v % 4;
      if (k === 0) frame(w / 2, h / 2, 1, () => {
        // lacing up: boot on the bumper, the laces pulled tight on the beat
        ctx.fillStyle = HILL;
        ctx.fillRect(-w, -h, w * 3, h * 3);
        ctx.beginPath();
        ctx.rect(-w, h * 0.55, w * 3, h * 0.12);
        ink('#e8e2d4');
        ctx.beginPath();
        ctx.roundRect(w * 0.35, h * 0.32, m * 0.4, m * 0.28, m * 0.06);
        ink('#3b2a20');
        ctx.strokeStyle = SUN;
        ctx.lineWidth = lw * 1.5;
        for (let i = 0; i < 4; i++) {
          const yy = h * 0.36 + i * m * 0.045;
          ctx.beginPath();
          ctx.moveTo(w * 0.4, yy);
          ctx.lineTo(w * 0.4 + m * 0.12, yy + m * 0.03);
          ctx.stroke();
        }
        const pull = step;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(w * 0.45 + s * m * (0.1 + 0.05 * pull), h * 0.3 - pull * m * 0.04, m * 0.05, m * 0.06, 0, 0, TAU);
          ink(SKIN);
        }
      });
      if (k === 1) frame(w * 0.42 + m * 0.2, h * 0.75, 2.2, () => {
        tailgate();
        // the camera, hanging from the strap, swinging on the beat
        ctx.save();
        ctx.translate(w * 0.42 + m * 0.29, h * 0.86 - m * 0.15);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.3);
        ctx.strokeStyle = LINE;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, m * 0.05);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-m * 0.018, m * 0.05, m * 0.036, m * 0.024, m * 0.004);
        ink(LINE);
        ctx.restore();
      });
      if (k === 2) frame(w / 2, h / 2, 1, () => {
        sky();
        hills([w * 0.8, h * 0.25], h * 0.6, 0.6);
        suv(ctx, w * 0.25, h * 0.86, m * 0.05, '#e8e2d4', { dir: -1, glass: SKY, open: 1 });
        stroll(w * 0.45 + E.u * w * 0.3, h * 0.86, m * 0.045);
      });
      if (k === 3) frame(w / 2, h / 2, 1, () => {
        // the hill itself, what is waiting
        sky();
        cloud(w * 0.7 - t * m * 0.01, h * 0.18, m * 0.06);
        hills([w * 0.25, h * 0.25], h * 0.5, 0.2);
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, h * 1.2);
        ctx.quadraticCurveTo(w * 0.5, h * 0.1, w * 1.2, h * 1.2);
        ink(HILL);
        ctx.strokeStyle = '#c9a77a';
        ctx.lineWidth = m * 0.012;
        ctx.beginPath();
        ctx.moveTo(w * 0.4, h);
        ctx.quadraticCurveTo(w * 0.6, h * 0.7, w * 0.48, h * 0.4);
        ctx.stroke();
      });
    }

    if (ch === 5) {
      const k = v % 3;
      if (k === 0) frame(w / 2, h / 2, 1, path);
      if (k === 1) frame(w / 2, h / 2, 1, () => climb(0.3, w * (0.3 + 0.25 * E.u), 0));
      if (k === 2) frame(w * 0.5, h * 0.6, 2.4, () => climb(0.3, w * 0.5, 0));
    }

    if (ch === 6) {
      const k = v % 4;
      const tilt = 0.12 * Math.sin(t * 0.4);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(tilt * 0.3);
      ctx.translate(-w / 2, -h / 2);
      if (k === 0) frame(w / 2, h / 2, 1, () => climb(0.9, w * (0.25 + 0.2 * E.u), 1));
      if (k === 1) frame(w / 2, h / 2, 1.05, path);
      if (k === 2) frame(w * 0.4, h * 0.6, 2.6, () => climb(0.9, w * 0.4, 1));
      if (k === 3) frame(w / 2, h / 2, 1, () => {
        // looking up the slope: the top still a long way off, cloud racing over
        sky();
        cloud(w * 0.5 - ((t * m * 0.06) % (w * 1.4)) + w * 0.7, h * 0.15, m * 0.08, '#e8eef2');
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, h * 1.2);
        ctx.lineTo(w * 0.45, h * 0.3);
        ctx.lineTo(w * 0.55, h * 0.3);
        ctx.lineTo(w * 1.2, h * 1.2);
        ink(HILL);
        ctx.strokeStyle = HILL2;
        ctx.lineWidth = lw;
        for (let i = 0; i < 50; i++) {
          const gy = h * (0.35 + rnd(i, 2) * 0.65), gx = w * 0.5 + (rnd(i, 1) - 0.5) * (gy / h) * w * 1.2;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx + (2 + beat) * m * 0.01, gy - m * 0.03);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    if (ch === 7) {
      const k = v % 3;
      if (k === 0) frame(w / 2, h / 2, 1, () => climb(0.4, w * (0.45 + 0.3 * E.u), 0));
      if (k === 1) frame(w / 2, h / 2, 1, () => {
        // the light breaking over the crest, rays turning on the beat
        sky();
        ctx.fillStyle = `rgba(255,216,90,${0.35 + 0.15 * beat})`;
        for (let r = 0; r < 12; r++) {
          const a = (r / 12) * TAU + t * 0.1;
          ctx.beginPath();
          ctx.moveTo(w * 0.5, h * 0.62);
          ctx.lineTo(w * 0.5 + Math.cos(a - 0.08) * w, h * 0.62 + Math.sin(a - 0.08) * w);
          ctx.lineTo(w * 0.5 + Math.cos(a + 0.08) * w, h * 0.62 + Math.sin(a + 0.08) * w);
          ctx.fill();
        }
        ctx.fillStyle = SUN;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.62, m * 0.1 * (1 + 0.05 * beat), 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, h * 1.2);
        ctx.quadraticCurveTo(w * 0.5, h * 0.45, w * 1.2, h * 1.2);
        ink(HILL);
        walker(ctx, w * 0.5, h * 0.72 + (1 - E.u) * m * 0.1 - step * m * 0.01, m * 0.05, LINE);
      });
      if (k === 2) frame(w / 2, h / 2, 1, path);
    }

    if (ch === 8) {
      const k = v % 3;
      const fl = Math.exp(-((bar / 4) % 1) * 12);
      if (k === 0) frame(w / 2, h / 2, 1, () => summit(fl));
      if (k === 1) frame(w / 2, h / 2, 1, () => viewfinder(down, 1 + E.u * 0.3));
      if (k === 2) frame(w * 0.8, h * 0.66, 2.4, () => summit(fl));
    }

    if (ch === 9) {
      const k = v % 4;
      if (k === 0) frame(w / 2, h / 2, 1, () => top(true));
      if (k === 1) frame(w * 0.62, h * 0.68, 3, () => top(true));
      if (k === 2) frame(w / 2, h / 2, 1, () => {
        // first person: own feet dancing on the grass at the top, the valley tipping
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(Math.sin(bar * Math.PI * 0.5) * 0.12 * amp);
        ctx.translate(-w / 2, -h / 2);
        sky();
        hills([w * 0.2, h * 0.2], h * 0.3, 2 + bar * 0.05);
        ctx.restore();
        ctx.fillStyle = HILL;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 1.1, w * 0.7, h * 0.5, 0, 0, TAU);
        ink(HILL);
        for (const s of [-1, 1]) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
          const x = w * (0.5 + s * 0.1) + s * lift * m * 0.05, y = h * 0.8 - lift * h * 0.1;
          ctx.beginPath();
          ctx.ellipse(x, y, m * 0.06, m * 0.085, s * lift * 0.4, 0, TAU);
          ink('#3b2a20');
        }
      });
      if (k === 3) frame(w / 2, h / 2, 1, () => {
        // overhead: the ronin spinning on the hilltop, clouds wheeling round
        ctx.fillStyle = HILL;
        ctx.fillRect(-w, -h, w * 3, h * 3);
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, m * 0.3, 0, TAU);
        ink(HILL2);
        for (let i = 0; i < 4; i++) {
          const a = bar * 0.2 + (i * TAU) / 4;
          cloud(w / 2 + Math.cos(a) * m * 0.5, h / 2 + Math.sin(a) * m * 0.4, m * 0.06);
        }
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(bar * Math.PI * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, m * (0.06 + 0.01 * beat), 0, TAU);
        ink(LINE);
        ctx.strokeStyle = LINE;
        ctx.lineWidth = m * 0.015;
        ctx.beginPath();
        ctx.moveTo(-m * 0.1, 0);
        ctx.lineTo(m * 0.1, 0);
        ctx.stroke();
        ctx.restore();
      });
    }

    if (ch === 10) {
      const k = v % 3;
      if (k === 0) frame(w / 2, h / 2, 1, () => top(false));
      if (k === 1) frame(w / 2, h / 2, 1, () => {
        // sitting at the top, the sun going down, the last of the birds
        sky();
        ctx.fillStyle = SUN;
        ctx.beginPath();
        ctx.arc(w * 0.3, h * (0.45 + 0.2 * u), m * 0.1 * (1 + 0.03 * beat), 0, TAU);
        ctx.fill();
        hills(null, h * 0.66, 1.6);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 1.2);
        ctx.quadraticCurveTo(w * 0.75, h * 0.7, w * 1.2, h * 0.75);
        ctx.lineTo(w * 1.2, h * 1.2);
        ink(HILL2);
        ctx.save();
        ctx.translate(w * 0.75, h * 0.79);
        ctx.scale(1, 0.75);
        walker(ctx, 0, 0, m * 0.06, LINE);
        ctx.restore();
        birds(3, h * 0.25, 0.04);
      });
      if (k === 2) frame(w / 2, h / 2, 1, tailgate);
    }

    // a soft wipe of light on the cuts, a breath of gold on the downbeat in the bright chapters
    if (ch > 0 && b < 0.5) {
      const q = b / 0.5;
      ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - q)})`;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.hypot(w, h) * (0.2 + 0.8 * q), 0, TAU);
      ctx.arc(w / 2, h / 2, Math.hypot(w, h) * 0.6 * q, 0, TAU, true);
      ctx.fill();
    }
    if (ch >= 7 && ch <= 9) {
      ctx.fillStyle = `rgba(255,216,90,${0.18 * down * amp})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};

function mixHex(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}
