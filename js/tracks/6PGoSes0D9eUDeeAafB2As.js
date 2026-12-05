// LOVE. (feat. Zacari) — tender and plain-spoken: asking someone to stay the
// same when nobody is looking. Soft, sure, a little shy.
// STYLE: instant photographs. Everything is seen as polaroids: shot, spat out,
// developing from murky blue-grey into warm colour, then dropped on the stack.
// Phrases open by stepping into a print, its white border falling away.
// STORY: a red brick wall, a white shirt. The ronin photographs them, and the
// pose gives way to the real one. They take the road together and the prints
// pile up on the dash; at camp nobody is watching and nothing changes. Then
// one print will not come up, and the passenger seat is empty. The ronin looks
// back through the stack, turns round and drives back to the wall. They dance
// by the SUV on the self-timer, flash after flash, and the last print shows
// the two of them. They drive on, the photo tucked in the visor.
//   0 a print develops: brick (title)        1 the wall, the shirt, the camera raised
//   2 POV viewfinder: pose, then the laugh   3 the road together, prints on the dash
//   4 camp at dusk, tailgate up              5 a print that will not develop; rain, empty seat
//   6 alone at night, looking back through them   7 turning round, driving back fast
//   8 climax: dancing on the self-timer      9 the last print develops: us
//   10 coda: driving on, the print in the visor
import { rnd, mix, walker, suv, dancer, shooter, TAU, smooth, lerp, cut, every, clamp } from '../kit.js';

const BRICK = '#9e2d2f', MORTAR = '#d5d6e5', SHIRT = '#eef0f6', DARK = '#3f2b34';
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.43, 0.52, 0.62, 0.71, 0.85, 0.93];

export default {
  kind: '2d',
  look: { fg: '#fbf7f2', accent: '#e05a5f', scrim: '#3f2b34' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.05) contrast(1.05)', type: 'sans', kick: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Stand there. Just like that.' },
    { at: 0.14, until: 0.235, text: 'No pose. The real one.' },
    { at: 0.24, until: 0.335, text: 'Every mile, another one for the pile.' },
    { at: 0.34, until: 0.425, text: 'Nobody watching, and you are the same.' },
    { at: 0.43, until: 0.515, text: 'Then one picture would not come up.' },
    { at: 0.52, until: 0.615, text: 'Look back through them. Not one of them lies.' },
    { at: 0.62, until: 0.705, text: 'Turn round. Go and ask again.' },
    { at: 0.71, until: 0.845, text: 'No act. Just us, all the way.' },
    { at: 0.85, until: 0.925, text: 'This is the one. The honest one.' },
    { at: 0.93, until: 0.99, text: 'Keep the honest ones.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down, energy = 0.8 } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const fast = ch === 8 || (ch === 7 && u > 0.4);
    const run = every(f, fast ? 4 : ch <= 1 || ch === 10 ? 16 : 8), k = run.i, rk = k % 4;
    const punch = 0.5 + 0.5 * energy;
    const bob = Math.abs(Math.sin(Math.PI * bar));

    const bricks = (x0, y0, bw, bh, s) => {
      ctx.fillStyle = MORTAR;
      ctx.fillRect(x0, y0, bw, bh);
      const rh = s * 0.5, rw = s * 1.4;
      for (let r = 0, y = y0; y < y0 + bh; r++, y += rh) {
        for (let c = -1, x = x0 - (r % 2) * rw * 0.5; x < x0 + bw; c++, x += rw) {
          ctx.fillStyle = mix(BRICK, '#6c3946', rnd(r * 50 + c, 3) * 0.6);
          ctx.fillRect(Math.max(x0, x + s * 0.05), y + s * 0.05, Math.min(rw - s * 0.1, x0 + bw - x), rh - s * 0.1);
        }
      }
    };
    // the other one: white shirt, dark head; nods on the beat
    const them = (x, y, s, { smile = 1, turn = 0 } = {}) => {
      const nod = bob * s * 0.03;
      ctx.fillStyle = SHIRT;
      ctx.beginPath();
      ctx.ellipse(x, y - s * 0.55, s * 0.24, s * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = DARK;
      ctx.fillRect(x - s * 0.17, y - s * 0.12, s * 0.12, s * 0.14);
      ctx.fillRect(x + s * 0.05, y - s * 0.12, s * 0.12, s * 0.14);
      ctx.beginPath();
      ctx.arc(x + turn * s * 0.05, y - s * 1.2 + nod, s * 0.17, 0, TAU);
      ctx.fill();
      if (smile > 0 && turn === 0) {
        ctx.strokeStyle = '#e6e6f1';
        ctx.lineWidth = Math.max(1, s * 0.02);
        ctx.beginPath();
        ctx.arc(x, y - s * 1.17 + nod, s * 0.07, 0.3, Math.PI - 0.3);
        ctx.stroke();
      }
    };
    // the picture inside every print
    const picture = (kind, x, y, pw, ph) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, pw, ph);
      ctx.clip();
      const s = Math.min(pw, ph);
      if (kind === 'wall' || kind === 'them') {
        bricks(x, y, pw, ph, s * 0.12);
        if (kind === 'them') them(x + pw * 0.5, y + ph * 1.02, s * 0.7);
      } else if (kind === 'road') {
        const g = ctx.createLinearGradient(0, y, 0, y + ph);
        g.addColorStop(0, '#f2b38a');
        g.addColorStop(0.55, '#e7d7c8');
        g.addColorStop(0.56, '#6c5a55');
        g.addColorStop(1, '#3f2b34');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#e6e6f1';
        ctx.beginPath();
        ctx.moveTo(x + pw * 0.49, y + ph * 0.56);
        ctx.lineTo(x + pw * 0.51, y + ph * 0.56);
        ctx.lineTo(x + pw * 0.62, y + ph);
        ctx.lineTo(x + pw * 0.38, y + ph);
        ctx.fill();
      } else if (kind === 'sunset') {
        ctx.fillStyle = '#d97c6a';
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#ffd7a0';
        ctx.beginPath();
        ctx.arc(x + pw * 0.5, y + ph * 0.6, s * 0.18, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#3f2b34';
        ctx.fillRect(x, y + ph * 0.68, pw, ph);
        suv(ctx, x + pw * 0.3, y + ph * 0.7, s * 0.035, '#2a1d22', { open: 1 });
      } else if (kind === 'us') {
        ctx.fillStyle = '#e7c3b2';
        ctx.fillRect(x, y, pw, ph);
        ctx.fillStyle = '#9b8692';
        ctx.fillRect(x, y + ph * 0.78, pw, ph);
        suv(ctx, x + pw * 0.24, y + ph * 0.8, s * 0.04, '#3f2b34', { glass: '#d5d6e5' });
        dancer(ctx, x + pw * 0.56, y + ph * 0.84, s * 0.07, DARK, 0.5);
        dancer(ctx, x + pw * 0.76, y + ph * 0.84, s * 0.07, '#b22229', 1.5);
      } else {
        // a blank: it never came up
        ctx.fillStyle = '#5a6270';
        ctx.fillRect(x, y, pw, ph);
      }
      ctx.restore();
    };
    const print = (x, y, pw, kind, dev, rot = 0, note = '') => {
      const ph = pw * 1.06, b = pw * 0.06;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(-pw / 2 + pw * 0.02, -ph / 2 + pw * 0.03, pw, ph * 1.12);
      ctx.fillStyle = '#f7f5ef';
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph * 1.12);
      const ix = -pw / 2 + b, iy = -ph / 2 + b, iw = pw - b * 2, ih = iw;
      picture(kind, ix, iy, iw, ih);
      if (dev < 1) {
        ctx.fillStyle = `rgba(52,64,80,${1 - smooth(0, 0.85, dev)})`;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.fillStyle = `rgba(255,220,180,${0.25 * Math.sin(dev * Math.PI)})`;
        ctx.fillRect(ix, iy, iw, ih);
      }
      if (note) {
        ctx.fillStyle = '#4a3a44';
        ctx.font = `italic ${pw * 0.08}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText(note, 0, iy + ih + pw * 0.15);
      }
      ctx.restore();
    };
    const KINDS = ['wall', 'road', 'them', 'sunset'];
    // a framing: centre on (cx, cy) at zoom z, drifting and pushing through the cut
    const cam = (cx, cy, z, fn) => {
      const zz = z * (1 + 0.05 * run.u + 0.015 * beat * punch);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(zz, zz);
      ctx.translate(-cx - Math.sin(t * 0.4) * m * 0.02, -cy - Math.cos(t * 0.31) * m * 0.012);
      fn();
      ctx.restore();
    };

    // ---- the wall: the white shirt, the ronin with the camera ----
    const wall = ({ shoot = 0, real = 1, night = 0 }) => {
      bricks(-w * 0.3, -h * 0.3, w * 1.6, h * 1.12, m * 0.08);
      ctx.fillStyle = mix('#5a4a50', '#241a1f', night);
      ctx.fillRect(-w * 0.3, h * 0.82, w * 1.6, h * 0.6);
      if (night) {
        ctx.fillStyle = `rgba(20,12,24,${0.55 * night})`;
        ctx.fillRect(-w * 0.3, -h * 0.3, w * 1.6, h * 1.6);
      }
      them(w * 0.66, h * 0.86, m * 0.24, { smile: real });
      const fl = shoot * Math.exp(-6 * ((bar / 4) % 1));
      shooter(ctx, w * 0.3, h * 0.86, m * 0.075, '#1d1418', { dir: 1, flash: fl });
    };

    // ---- POV through the viewfinder: the face, posed or laughing ----
    const viewfinder = ({ real = 0, flashEvery = 8 }) => {
      bricks(0, 0, w, h, m * 0.12);
      const lb = real * bob * m * 0.02;
      ctx.fillStyle = SHIRT;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 1.0 - lb, m * 0.22, m * 0.42, 0, 0, TAU);
      ctx.fill();
      const hx = w * 0.5 + Math.sin(t * 0.8) * m * 0.01 + real * Math.sin(Math.PI * bar / 2) * m * 0.03;
      ctx.fillStyle = DARK;
      ctx.beginPath();
      ctx.arc(hx, h * 0.42 - lb, m * 0.13, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#e6e6f1';
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      if (real > 0.5) ctx.arc(hx, h * 0.44 - lb, m * 0.05, 0.2, Math.PI - 0.2);
      else { ctx.moveTo(hx - m * 0.035, h * 0.47); ctx.lineTo(hx + m * 0.035, h * 0.47); }
      ctx.stroke();
      // the mask
      ctx.fillStyle = '#0e0b0d';
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      const vw = w * 0.62, vh = h * 0.7, r = m * 0.06, vx = (w - vw) / 2, vy = (h - vh) / 2;
      ctx.moveTo(vx + r, vy);
      ctx.arcTo(vx, vy, vx, vy + r, r);
      ctx.arcTo(vx, vy + vh, vx + r, vy + vh, r);
      ctx.arcTo(vx + vw, vy + vh, vx + vw, vy + vh - r, r);
      ctx.arcTo(vx + vw, vy, vx + vw - r, vy, r);
      ctx.closePath();
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      const fz = 1 + 0.3 * (1 - (bar % 1));
      ctx.strokeRect(w * 0.5 - w * 0.03 * fz, h * 0.5 - h * 0.03 * fz, w * 0.06 * fz, h * 0.06 * fz);
      // frame counter ticking
      ctx.fillStyle = '#e05a5f';
      ctx.font = `${m * 0.04}px monospace`;
      ctx.fillText(String(12 - (Math.floor(bar / flashEvery) % 12)).padStart(2, '0'), vx + vw + m * 0.03, vy + vh);
      const fl = Math.exp(-5 * ((bar / flashEvery) % 1) * flashEvery / 2);
      if (fl > 0.02) {
        ctx.fillStyle = `rgba(255,255,255,${0.5 * fl})`;
        ctx.fillRect(0, 0, w, h);
      }
    };

    // ---- POV: a print in the ronin's own hands ----
    const inHands = (kind, dev, { dark = 0, shake = 1 } = {}) => {
      ctx.fillStyle = mix('#4a3a40', '#1a1420', dark);
      ctx.fillRect(0, 0, w, h);
      if (!dark) bricks(0, 0, w, h * 0.5, m * 0.1);
      ctx.fillStyle = `rgba(30,20,25,${0.55 + dark * 0.3})`;
      ctx.fillRect(0, 0, w, h);
      const lx = ((t * 0.12) % 1) * w * 1.8 - w * 0.4;
      const lg = ctx.createRadialGradient(lx, h * 0.3, 0, lx, h * 0.3, m * 0.6);
      lg.addColorStop(0, `rgba(255,190,140,${0.3 * (1 - dark * 0.5)})`);
      lg.addColorStop(1, 'rgba(255,190,140,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      // flapped on every beat to hurry the chemistry along
      const sh = Math.sin(Math.PI * bar) * m * 0.012 * shake * (1 - dev * 0.6) + Math.sin(t * 0.9) * m * 0.02;
      print(w * 0.5 + sh, h * 0.52 - Math.abs(sh) * 0.5, m * 0.5, kind, dev, 0.03 + sh / m);
      ctx.fillStyle = '#2a1d22';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + d * m * 0.24 + sh, h * 0.86, m * 0.05, m * 0.09, d * 0.4, 0, TAU);
        ctx.fill();
      }
    };

    // ---- POV from the driver's seat: the road, the wheel, the seat beside ----
    const drive = ({ passenger = 1, stack = 3, rain = 0, night = 0, speed = 1, visor = 0 }) => {
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.55);
      g.addColorStop(0, mix('#f2b38a', '#1c1830', night));
      g.addColorStop(1, mix('#e7d7c8', '#3a2e48', night));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h * 0.55);
      ctx.fillStyle = mix('#6c5a55', '#221c28', night);
      ctx.fillRect(0, h * 0.42, w, h * 0.2);
      // a dash passes under the car on every beat
      for (let n = 0; n < 6; n++) {
        const z = ((n + bar * speed) / 6) % 1;
        ctx.fillStyle = mix('#e6e6f1', '#8a8a9a', night);
        ctx.fillRect(w * 0.5 - m * 0.004 * (1 + z * 6), lerp(h * 0.42, h * 0.62, z * z), m * 0.008 * (1 + z * 6), m * 0.02 * (1 + z * 3));
      }
      // roadside posts, whipping past
      for (let n = 0; n < 4; n++) {
        const z = ((n + bar * speed * 0.5) / 4) % 1, sx = n % 2 ? 1 : -1;
        ctx.fillStyle = mix('#3f2b34', '#0e0a12', night);
        ctx.fillRect(w * 0.5 + sx * lerp(m * 0.05, w * 0.7, z * z), lerp(h * 0.4, h * 0.2, z * z), m * 0.01 * (1 + z * 8), m * 0.05 * (1 + z * 8));
      }
      if (night) {
        for (let n = 0; n < 2; n++) {
          ctx.fillStyle = `rgba(255,240,200,${0.4 * night})`;
          ctx.beginPath();
          ctx.ellipse(w * (0.4 + n * 0.2), h * 0.55, m * 0.25, m * 0.04, 0, 0, TAU);
          ctx.fill();
        }
      }
      if (rain) {
        for (let n = 0; n < 70; n++) {
          const x = rnd(n, 7) * w, y = ((rnd(n, 8) + t * (0.05 + rnd(n, 9) * 0.1)) % 1) * h * 0.6;
          ctx.fillStyle = `rgba(220,225,240,${0.35 * rain})`;
          ctx.beginPath();
          ctx.ellipse(x, y, m * 0.004, m * 0.006, 0, 0, TAU);
          ctx.fill();
        }
        // a wiper on every second beat
        const sw = Math.abs(Math.sin(Math.PI * bar / 2));
        ctx.save();
        ctx.translate(w * 0.35, h * 0.58);
        ctx.rotate(-Math.PI * (0.5 + 0.42 * sw));
        ctx.fillStyle = '#0e0a0c';
        ctx.fillRect(0, -m * 0.005, m * 0.55, m * 0.01);
        ctx.restore();
      }
      ctx.fillStyle = '#241a1f';
      ctx.fillRect(0, h * 0.55, w, h);
      ctx.fillRect(0, 0, w, h * 0.06);
      ctx.fillRect(0, 0, w * 0.05, h);
      ctx.fillRect(w * 0.95, 0, w * 0.05, h);
      // the visor, with the last print tucked into it
      if (visor) {
        ctx.fillRect(w * 0.08, 0, w * 0.36, h * 0.14);
        print(w * 0.3, h * 0.12, m * 0.16, 'us', 1, -0.08 + Math.sin(Math.PI * bar) * 0.02);
      }
      // the stack on the dash, the newest landing on the downbeat
      for (let n = 0; n < stack; n++) {
        const landing = n === stack - 1 ? 1 - 0.6 * down : 1;
        print(w * (0.3 + rnd(n, 9) * 0.3), lerp(h * 0.4, h * (0.62 + rnd(n, 10) * 0.06), landing), m * 0.15, KINDS[n % 4], 1, (rnd(n, 11) - 0.5) * 0.6);
      }
      // the seat beside: them, or an empty headrest
      if (passenger) {
        ctx.save();
        ctx.translate(w * 0.84, h * 0.98);
        them(0, 0, m * 0.42, { smile: 1, turn: Math.sin(t * 0.3) > 0.6 ? 0 : 1 });
        ctx.restore();
      } else {
        ctx.fillStyle = '#1a1216';
        ctx.fillRect(w * 0.76, h * 0.5, m * 0.18, m * 0.3);
      }
      // the wheel and both hands on it
      const turn = Math.sin(t * 0.35) * 0.06;
      ctx.save();
      ctx.translate(w * 0.3, h * 1.25);
      ctx.rotate(turn);
      ctx.strokeStyle = '#0e0a0c';
      ctx.lineWidth = m * 0.04;
      ctx.beginPath();
      ctx.arc(0, 0, m * 0.42, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.fillStyle = '#3a2a2a';
      for (const a of [Math.PI * 1.25, Math.PI * 1.75]) {
        // a thumb tapping on the beat
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * m * 0.42, Math.sin(a) * m * 0.42 - (a > 4.5 ? beat * m * 0.01 : 0), m * 0.045, m * 0.03, a + 0.4, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    };

    // ---- outside: the SUV side on, on the road ----
    const roadSide = ({ night = 0, both = 1, speed = 1 }) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, mix('#f2b38a', '#181428', night));
      g.addColorStop(0.7, mix('#e7c3b2', '#3a2e48', night));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      if (night) for (let n = 0; n < 40; n++) {
        ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.5 * rnd(n, Math.floor(bar / 2))})`;
        ctx.fillRect(rnd(n, 1) * w, rnd(n, 2) * h * 0.5, 2, 2);
      }
      // hills sliding by slow, posts fast (one per beat)
      ctx.fillStyle = mix('#b77a74', '#2a2236', night);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += w / 40) ctx.lineTo(x, h * 0.6 - Math.sin((x / w) * 5 + t * 0.15 * speed) * h * 0.06 - Math.sin((x / w) * 13 + t * 0.3 * speed) * h * 0.02);
      ctx.lineTo(w, h);
      ctx.fill();
      ctx.fillStyle = mix('#6c5a55', '#1c1622', night);
      ctx.fillRect(0, h * 0.74, w, h);
      for (let n = 0; n < 3; n++) {
        const x = w * (1.1 - (((bar * speed) / 5 + n / 3) % 1) * 1.3);
        ctx.fillStyle = mix('#3f2b34', '#0b0810', night);
        ctx.fillRect(x, h * 0.5, m * 0.012, h * 0.26);
      }
      ctx.fillStyle = mix('#e6e6f1', '#5a5468', night);
      for (let n = 0; n < 8; n++) ctx.fillRect(w * (((n / 8) - t * 0.4 * speed) % 1 + 1) % 1 * 1.1 - w * 0.05, h * 0.82, m * 0.08, m * 0.008);
      const jog = bob * m * 0.004;
      suv(ctx, w * 0.5, h * 0.8 - jog, m * 0.05, '#2a1d22', { glass: night ? '#ffd7a0' : '#d5d6e5', spin: -t * 8 * speed, lights: night });
      if (!both) {
        ctx.fillStyle = '#2a1d22';
        ctx.fillRect(w * 0.5 - m * 0.06, h * 0.8 - m * 0.16 - jog, m * 0.1, m * 0.035);
      }
    };

    // ---- camp at dusk ----
    const camp = ({ both = 1 }) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#d97c6a');
      g.addColorStop(0.6, '#ffd7a0');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = '#ffe9c0';
      ctx.beginPath();
      ctx.arc(w * 0.66, h * 0.62, m * 0.12 * (1 + 0.03 * beat), 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3f2b34';
      ctx.fillRect(-w, h * 0.7, w * 3, h);
      suv(ctx, w * 0.34, h * 0.78, m * 0.06, '#2a1d22', { open: 1 });
      // prints pegged on a line from the open gate, swinging on the beat
      for (let n = 0; n < 5; n++) {
        const x = w * (0.42 + n * 0.08), sw = Math.sin(Math.PI * bar + n) * 0.12;
        print(x, h * 0.42 + Math.sin(n * 0.7) * m * 0.02, m * 0.07, KINDS[n % 4], 1, sw);
      }
      ctx.strokeStyle = '#2a1d22';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.36, h * 0.38);
      ctx.lineTo(w * 0.8, h * 0.39);
      ctx.stroke();
      // the two of them on the tailgate, legs swinging
      const tg = w * 0.34 - m * 0.29;
      ctx.save();
      ctx.translate(tg, h * 0.74);
      ctx.scale(1, 0.75);
      walker(ctx, 0, 0, m * 0.04, '#1d1418');
      ctx.restore();
      if (both) {
        ctx.save();
        ctx.translate(tg - m * 0.1, h * 0.74 + Math.sin(Math.PI * bar) * m * 0.004);
        them(0, 0, m * 0.11);
        ctx.restore();
      }
    };

    // ---- the dance: night by the SUV, the camera on a tripod blinking ----
    const dance = ({ near = 0 }) => {
      bricks(-w * 0.3, -h * 0.3, w * 1.6, h * 1.1, m * 0.08);
      ctx.fillStyle = 'rgba(30,14,30,0.5)';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      // a string of bulbs along the wall, chasing on the beat
      for (let n = 0; n < 14; n++) {
        const x = w * (n / 13), on = (n + f.n) % 3 === 0 ? 1 : 0.35;
        ctx.fillStyle = `rgba(255,214,150,${on})`;
        ctx.beginPath();
        ctx.arc(x, h * 0.12 + Math.sin(n) * h * 0.02, m * (0.01 + 0.006 * on), 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#241a1f';
      ctx.fillRect(-w, h * 0.82, w * 3, h);
      suv(ctx, w * 0.18, h * 0.84, m * 0.04, '#140d12', { glass: '#ffd7a0', open: 1 });
      dancer(ctx, w * 0.5, h * 0.86, m * 0.07, '#1d1418', bar);
      ctx.save();
      ctx.translate(w * 0.68, h * 0.86 - bob * m * 0.03);
      ctx.rotate(Math.sin(Math.PI * bar) * 0.12);
      them(0, 0, m * 0.24);
      ctx.restore();
      // the tripod; its light blinks every beat and fires on every bar
      const tx = w * 0.9, ty = h * 0.86;
      ctx.strokeStyle = '#140d12';
      ctx.lineWidth = m * 0.006;
      ctx.beginPath();
      for (const d of [-1, 0, 1]) { ctx.moveTo(tx, ty - m * 0.16); ctx.lineTo(tx + d * m * 0.05, ty); }
      ctx.stroke();
      ctx.fillStyle = '#140d12';
      ctx.fillRect(tx - m * 0.04, ty - m * 0.21, m * 0.08, m * 0.05);
      ctx.fillStyle = `rgba(255,60,60,${0.3 + 0.7 * beat})`;
      ctx.beginPath();
      ctx.arc(tx + m * 0.025, ty - m * 0.2, m * 0.008, 0, TAU);
      ctx.fill();
      // prints spat out on each downbeat, flying up and spinning
      for (let j = 0; j < 3; j++) {
        const L = Math.floor(bar / 4) - j, age = (bar / 4 - L) / 3;
        const sx = tx - age * w * (0.3 + rnd(L, 30) * 0.5), sy = ty - m * 0.2 - Math.sin(age * Math.PI) * h * 0.5 + age * h * 0.2;
        print(sx, sy, m * (0.07 + near * 0.05), KINDS[((L % 4) + 4) % 4], age * 2, age * 5 + L);
      }
    };

    // ---- the stack on a dark table ----
    const pile = (count, top, dev, note) => {
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      for (let n = 0; n < count; n++) print(w * (0.2 + rnd(n, 20) * 0.6), h * (0.3 + rnd(n, 21) * 0.4), m * 0.24, KINDS[n % 4], 1, (rnd(n, 22) - 0.5) * 0.9);
      ctx.fillStyle = 'rgba(30,20,25,0.45)';
      ctx.fillRect(0, 0, w, h);
      if (top) print(w * 0.55, h * 0.47, m * 0.5, top, dev, -0.03 + Math.sin(t * 0.5) * 0.02, note);
    };

    // ======== the chapters ========
    if (ch === 0) {
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w, h);
      // a light leak sweeping the table
      const lx = ((t * 0.08) % 1) * w * 1.6 - w * 0.3;
      const g = ctx.createRadialGradient(lx, h * 0.4, 0, lx, h * 0.4, m * 0.7);
      g.addColorStop(0, 'rgba(255,170,120,0.35)');
      g.addColorStop(1, 'rgba(255,170,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      print(w * 0.62, h * 0.48 - bob * m * 0.01, m * 0.42, 'wall', smooth(0.05, 1, u), -0.06 + Math.sin(Math.PI * bar / 4) * 0.02);
    } else if (ch === 1) {
      // the wall: wide, close on them, the ronin raising the camera, their side
      if (rk === 0) cam(w / 2, h / 2, 1, () => wall({ shoot: 0, real: 0 }));
      else if (rk === 1) cam(w * 0.66, h * 0.62, 2.6, () => wall({ shoot: 0, real: 0 }));
      else if (rk === 2) cam(w * 0.3, h * 0.7, 2.6, () => wall({ shoot: 1, real: 0 }));
      else inHands('wall', clamp(run.u * 1.4));
    } else if (ch === 2) {
      // viewfinder: the pose, flash, the print; then the laugh breaks through
      const real = u > 0.4 ? 1 : 0;
      if (rk === 0 || rk === 2) viewfinder({ real });
      else if (rk === 1) inHands('them', clamp(run.u * 1.3));
      else cam(w * 0.5, h * 0.6, 1.4, () => wall({ shoot: 1, real }));
    } else if (ch === 3) {
      // the road together
      if (rk === 0) drive({ stack: 2 + Math.floor(u * 5) });
      else if (rk === 1) roadSide({});
      else if (rk === 2) cam(w * 0.45, h * 0.62, 1.8, () => drive({ stack: 2 + Math.floor(u * 5) }));
      else inHands('road', clamp(run.u * 1.3));
    } else if (ch === 4) {
      // camp at dusk: wide, close on the two, the line of prints, a print of it
      if (rk === 0) cam(w / 2, h / 2, 1, () => camp({}));
      else if (rk === 1) cam(w * 0.2, h * 0.66, 3, () => camp({}));
      else if (rk === 2) cam(w * 0.58, h * 0.44, 3.2, () => camp({}));
      else inHands('sunset', clamp(run.u * 1.3));
    } else if (ch === 5) {
      // a print that never comes up; rain; the empty seat
      if (rk === 0) inHands('blank', clamp(run.u * 1.2), { dark: 0.5 });
      else if (rk === 1) drive({ passenger: 0, stack: 6, rain: 1, night: 0.4 });
      else if (rk === 2) cam(w * 0.82, h * 0.7, 2.4, () => drive({ passenger: 0, stack: 6, rain: 1, night: 0.4 }));
      else roadSide({ night: 0.5, both: 0, speed: 0.7 });
    } else if (ch === 6) {
      // alone at night, looking back through the stack: every one still true
      if (rk === 0) roadSide({ night: 1, both: 0, speed: 0.8 });
      else if (rk === 1) inHands(KINDS[k % 4], 1, { dark: 1, shake: 0.4 });
      else if (rk === 2) pile(6, KINDS[(k + 2) % 4], 1);
      else drive({ passenger: 0, stack: 6, night: 1, speed: 0.8 });
    } else if (ch === 7) {
      // turning round: faster and faster back toward the wall
      const sp = 1 + u * 1.5;
      if (rk === 0) drive({ passenger: 0, stack: 6, night: 1 - u, speed: sp });
      else if (rk === 1) roadSide({ night: 1 - u, both: 0, speed: sp });
      else if (rk === 2) cam(w * 0.45, h * 0.5, 2.2, () => drive({ passenger: 0, stack: 6, night: 1 - u, speed: sp }));
      else cam(w * 0.66, h * 0.62, 2.2, () => wall({ real: 1, night: 0.6 }));
    } else if (ch === 8) {
      // climax: dancing on the self-timer
      const r5 = k % 5;
      if (r5 === 0) cam(w / 2, h / 2, 1, () => dance({}));
      else if (r5 === 1) cam(w * 0.6, h * 0.66, 2.4, () => dance({ near: 1 }));
      else if (r5 === 2) viewfinder({ real: 2, flashEvery: 4 });
      else if (r5 === 3) cam(w * 0.86, h * 0.62, 2.8, () => dance({ near: 1 }));
      else pile(7, KINDS[k % 4], 1);
      // a soft flash on each bar's downbeat from the self-timer
      if (r5 !== 2) {
        ctx.fillStyle = `rgba(255,250,240,${0.4 * down * punch})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (ch === 9) {
      // the last print develops: the two of them
      const dev = smooth(0.05, 0.7, u);
      if (rk === 0 || rk === 2) pile(7, 'us', dev, dev > 0.9 ? 'us' : '');
      else if (rk === 1) inHands('us', dev, { shake: 0.5 });
      else cam(w / 2, h / 2, 1.1, () => dance({}));
    } else {
      // coda: driving on, the print in the visor
      if (rk === 0 || rk === 2) drive({ stack: 7, visor: 1, speed: 0.6 });
      else if (rk === 1) roadSide({ speed: 0.6 });
      else cam(w * 0.3, h * 0.14, 2.6, () => drive({ stack: 7, visor: 1, speed: 0.6 }));
    }

    // ======== editing ========
    // a new phrase opens on a print: its white border falls away past the edges of the frame
    const into = f.pu * 16;
    if (ch > 0 && into < 1.2) {
      const e = smooth(0, 1.2, into), sc = lerp(0.62, 1.35, e);
      const pw = w * sc, ph = h * sc, x0 = (w - pw) / 2, y0 = (h - ph) / 2 - h * 0.04 * (1 - e);
      ctx.fillStyle = mix('#f7f5ef', '#f7f5ef', 0, 1 - e * 0.3);
      ctx.beginPath();
      ctx.rect(-w, -h, w * 3, h * 3);
      ctx.rect(x0, y0, pw, ph);
      ctx.fill('evenodd');
      ctx.fillStyle = `rgba(52,64,80,${0.6 * (1 - e)})`;
      ctx.fillRect(x0, y0, pw, ph);
    }
    // the cut lands with a small shutter blink
    if (ch > 0 && run.hit > 0.05) {
      ctx.fillStyle = `rgba(14,11,13,${0.5 * run.hit})`;
      ctx.fillRect(0, 0, w, h * 0.5 * run.hit);
      ctx.fillRect(0, h * (1 - 0.5 * run.hit), w, h * 0.5 * run.hit);
    }
  },
};
