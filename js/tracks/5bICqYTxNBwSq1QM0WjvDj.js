// Our Special Place — a swaggering, defiant soul stomp. This place is yours
// and you'll stand up for it, with brass and attitude.
// STYLE: a 1930s rubber-hose cartoon. Bouncy noodle limbs, everything bobs on
// the beat, round pie-cut eyes on the objects; hot pink and black on cream.
// STORY: the ronin's camp by the SUV, everything in it alive and dancing; the
// ronin photographs their friends there. Smoke on the hill: trouble marches in
// carrying a lit match. A stare-down, a strut, a spark thrown at the tent; the
// ronin stomps and the whole camp stomps along until the match goes out and
// trouble runs over the hill. Lanterns up, the camp dances on.
//   0 iris in on the camp (title)        1 camp: SUV, tent, fire, all bobbing; the ronin dances
//   2 snapshots of home (viewfinder)     3 smoke on the hill, trouble far off
//   4 trouble marches in, match lit      5 the stare-down, close and reverse
//   6 the strut (first person gloves)    7 a spark flies at the tent
//   8 the stomp (climax): own boots, then everything jumps, the match blows out
//   9 trouble runs over the hill         10 lanterns up, dancing; iris out
import { rnd, suv, TAU, smooth, lerp, cut, every } from '../kit.js';

const CREAM = '#f4ead2', INK = '#151010', PINK = '#ed1d8f', DEEP = '#6f0b3a', YEL = '#ffd23f';
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.61, 0.7, 0.84, 0.9];

export default {
  kind: '2d',
  look: { fg: '#fff3e6', accent: '#ed1d8f', scrim: '#2a0a1a' },
  style: { fps: 12, overlay: 'cel', grade: 'sepia(0.2)', type: 'caps', kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Small place. Ours.' },
    { at: 0.14, until: 0.225, text: 'Snap it. Keep it. This is home.' },
    { at: 0.23, until: 0.315, text: 'Smoke on the hill. Somebody coming.' },
    { at: 0.32, until: 0.415, text: 'Here comes somebody who wants it gone.' },
    { at: 0.42, until: 0.515, text: 'Stand up slow. Let them see you.' },
    { at: 0.52, until: 0.605, text: 'Walk up like you own the ground.' },
    { at: 0.61, until: 0.695, text: 'They throw the first spark.' },
    { at: 0.7, until: 0.835, text: 'Stamp your feet till the ground agrees.' },
    { at: 0.84, until: 0.895, text: 'Over the hill, and not coming back.' },
    { at: 0.9, until: 0.995, text: 'Still here. Still ours. Lights on.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar } = f;
    const m = Math.min(w, h);
    const { i: ch, u } = cut(p, MARKS);
    const cad = ch === 0 ? 16 : ch === 8 ? 4 : ch === 7 || ch === 6 ? 4 : 8;
    const e = every(f, cad);
    const beat = f.beat * (0.5 + 0.5 * f.energy), down = f.down * (0.5 + 0.5 * f.energy);
    const bob = (n = 0) => Math.sin(bar * Math.PI + n) * m * 0.008; // everything bobs on the beat
    const squash = 1 - 0.08 * beat;

    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, w, h);
    const line = (wd = 0.006) => { ctx.strokeStyle = INK; ctx.lineWidth = m * wd; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
    // pie-cut cartoon eyes
    const eyes = (x, y, r, look = 0, shut = 0) => {
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(x + d * r * 1.1, y, r, r * 1.3 * (1 - shut), 0, 0, TAU);
        ctx.fill();
        line(0.003);
        ctx.stroke();
        if (shut > 0.8) continue;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(x + d * r * 1.1 + look * r * 0.4, y + r * 0.2, r * 0.5, r * 0.75 * (1 - shut), 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x + d * r * 1.1 + look * r * 0.4, y + r * 0.2);
        ctx.arc(x + d * r * 1.1 + look * r * 0.4, y + r * 0.2, r * 0.5, -1.2, -0.6);
        ctx.fill();
      }
    };
    // a noodle limb: a smooth curve with a white glove or a boot
    const noodle = (x0, y0, x1, y1, bend, end = 'glove', s = 1) => {
      line(0.012 * s);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2 - Math.abs(bend) * 0.4, x1, y1);
      ctx.stroke();
      if (end === 'glove') {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x1, y1, m * 0.018 * s, 0, TAU);
        ctx.fill();
        line(0.004);
        ctx.stroke();
      } else {
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(x1 + m * 0.015 * s, y1, m * 0.028 * s, m * 0.014 * s, 0, 0, TAU);
        ctx.fill();
      }
    };
    // the ronin, rubber-hose: straw hat, bell cloak, noodle arms and legs, sword at the hip
    const ronin = (x, y, s, pose = 'stand', ph = 0) => {
      const sw = Math.sin(bar * Math.PI + ph), hop = pose === 'stomp' ? Math.abs(sw) * s * 0.6 : pose === 'dance' ? Math.abs(sw) * s * 0.35 : pose === 'strut' ? Math.abs(sw) * s * 0.15 : pose === 'stand' ? Math.abs(sw) * s * 0.04 : 0;
      const by = y - hop;
      // legs
      const kick = pose === 'strut' || pose === 'dance' ? sw * s * 0.5 : pose === 'stomp' ? sw * s * 0.3 : 0;
      noodle(x - s * 0.25, by - s * 1.1, x - s * 0.35 - kick, y, -s * 0.3, 'boot', s / (m * 0.1));
      noodle(x + s * 0.25, by - s * 1.1, x + s * 0.35 + kick, y - (pose === 'stomp' && sw > 0 ? s * 0.3 : 0), s * 0.3, 'boot', s / (m * 0.1));
      // cloak, a bell shape
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.25, by - s * 2.5);
      ctx.quadraticCurveTo(x - s * 0.75, by - s * 1.4, x - s * 0.7, by - s * 0.9);
      ctx.lineTo(x + s * 0.7, by - s * 0.9);
      ctx.quadraticCurveTo(x + s * 0.75, by - s * 1.4, x + s * 0.25, by - s * 2.5);
      ctx.fill();
      // sword
      line(0.008);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, by - s * 1.3);
      ctx.lineTo(x + s * 0.9, by - s * 1.0);
      ctx.stroke();
      // arms
      const up = pose === 'stomp' ? 1 : pose === 'strut' ? 0.5 + 0.5 * sw : pose === 'dance' ? Math.max(0, sw) * 1.2 : 0;
      noodle(x - s * 0.4, by - s * 2.1, x - s * 1.1, by - s * (1.5 + 1.4 * up), -s * 0.4, 'glove', s / (m * 0.1));
      noodle(x + s * 0.4, by - s * 2.1, x + s * 1.1, by - s * (1.5 + 1.4 * (pose === 'stomp' ? 1 - Math.max(0, sw) : pose === 'dance' ? Math.max(0, -sw) * 1.2 : up)), s * 0.4, 'glove', s / (m * 0.1));
      // head and hat
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(x, by - s * 2.75, s * 0.42, 0, TAU);
      ctx.fill();
      line(0.005);
      ctx.stroke();
      eyes(x + s * 0.05, by - s * 2.7, s * 0.12, pose === 'stand' ? -0.5 : 0.6);
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(x - s * 1.0, by - s * 2.95);
      ctx.quadraticCurveTo(x, by - s * 4.0, x + s * 1.0, by - s * 2.95);
      ctx.quadraticCurveTo(x, by - s * 3.15, x - s * 1.0, by - s * 2.95);
      ctx.fill();
      ctx.fillStyle = PINK;
      ctx.fillRect(x - s * 0.5, by - s * 3.2, s, s * 0.1);
    };
    // trouble: a lumpy black brute with a big lit match
    const trouble = (x, y, s, lit, scared = 0) => {
      const sw = Math.sin(bar * Math.PI), sh = scared * Math.sin(t * 40) * s * 0.05;
      noodle(x - s * 0.3, y - s * 1, x - s * 0.5 + sw * s * 0.3, y, -s * 0.3, 'boot', s / (m * 0.1));
      noodle(x + s * 0.3, y - s * 1, x + s * 0.5 - sw * s * 0.3, y, s * 0.3, 'boot', s / (m * 0.1));
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(x + sh, y - s * 2, s * 0.95, s * 1.15 * squash, 0, 0, TAU);
      ctx.fill();
      eyes(x + sh - s * 0.1, y - s * 2.4, s * 0.17, -1, scared * 0.3);
      // grin or gulp
      line(0.006);
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      if (scared > 0.5) ctx.arc(x - s * 0.15, y - s * 1.8, s * 0.15, 0, TAU);
      else ctx.arc(x - s * 0.15, y - s * 2.0, s * 0.35, 0.3, Math.PI - 0.3);
      ctx.stroke();
      // the match, held up high
      const mx = x - s * 1.4, my = y - s * 3.4;
      noodle(x - s * 0.8, y - s * 2.2, mx, my + s * 0.3, -s * 0.4, 'glove', s / (m * 0.1));
      ctx.fillStyle = '#c8a070';
      ctx.fillRect(mx - s * 0.05, my - s * 0.6, s * 0.1, s * 0.9);
      if (lit > 0) {
        const fl = 1 + 0.25 * Math.sin(t * 30);
        ctx.fillStyle = PINK;
        ctx.beginPath();
        ctx.ellipse(mx, my - s * 0.85, s * 0.2 * lit, s * 0.38 * lit * fl, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffd23f';
        ctx.beginPath();
        ctx.ellipse(mx, my - s * 0.78, s * 0.09 * lit, s * 0.18 * lit * fl, 0, 0, TAU);
        ctx.fill();
      } else {
        // a curl of smoke
        line(0.004);
        ctx.strokeStyle = 'rgb(21 16 16 / 0.6)';
        ctx.beginPath();
        for (let q = 0; q < 20; q++) ctx.lineTo(mx + Math.sin(q * 0.6 + t * 3) * s * 0.15, my - s * 0.7 - q * s * 0.06);
        ctx.stroke();
      }
    };
    const tent = (x, y, s, lit) => {
      ctx.fillStyle = lit ? PINK : DEEP;
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.6, x, y - s * 1.3 * squash);
      ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.6, x + s, y);
      ctx.fill();
      line(0.005);
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.25, y);
      ctx.lineTo(x, y - s * 0.6 * squash);
      ctx.lineTo(x + s * 0.25, y);
      ctx.fill();
      eyes(x - s * 0.05, y - s * 0.85 * squash, s * 0.1, 0.4, lit ? 0 : 0.85);
    };
    const fire = (x, y, s, big) => {
      line(0.008);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.6, y);
      ctx.lineTo(x + s * 0.6, y - s * 0.2);
      ctx.moveTo(x + s * 0.6, y);
      ctx.lineTo(x - s * 0.6, y - s * 0.2);
      ctx.stroke();
      const fl = (0.6 + 0.4 * big) * (1 + 0.15 * Math.sin(t * 20) + 0.2 * beat);
      ctx.fillStyle = PINK;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5 * fl, y - s * 0.1);
      ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.9 * fl, x, y - s * 1.4 * fl);
      ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.9 * fl, x + s * 0.5 * fl, y - s * 0.1);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(x, y - s * 0.45 * fl, s * 0.22 * fl, s * 0.4 * fl, 0, 0, TAU);
      ctx.fill();
      eyes(x, y - s * 0.55 * fl, s * 0.08, 0, big ? 0 : 0.85);
    };
    const groundLine = (y) => {
      ctx.fillStyle = '#e6d6b2';
      ctx.fillRect(0, y, w, h - y);
      line(0.005);
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += w / 40) ctx.lineTo(x, y + Math.sin(x * 0.02 + bar * Math.PI) * m * 0.004);
      ctx.stroke();
    };
    // a bouncing cartoon SUV: squashes on each beat, with eyes in its windows
    const truck = (x, y, s, lit, wink = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1 + 0.05 * beat, squash);
      suv(ctx, 0, 0, s, INK, { glass: lit ? '#ffd23f' : '#fff', dir: -1, lights: lit ? 1 : 0, lamp: '#ffd23f', open: 1 });
      ctx.restore();
      eyes(x - s * 0.3, y - s * 3.0 * squash, s * 0.35, -0.6, wink);
    };
    // stars that twinkle with little cross shapes
    const stars = (n0) => {
      ctx.fillStyle = INK;
      for (let n = 0; n < 14; n++) {
        const x = rnd(n, n0) * w, y = rnd(n, n0 + 1) * h * 0.35, r = m * 0.01 * (0.6 + 0.4 * Math.sin(t * 4 + n));
        ctx.beginPath();
        for (let q = 0; q < 8; q++) ctx.lineTo(x + Math.cos((q / 8) * TAU) * r * (q % 2 ? 0.3 : 1), y + Math.sin((q / 8) * TAU) * r * (q % 2 ? 0.3 : 1));
        ctx.fill();
      }
    };
    // the classic iris
    const iris = (open) => {
      const r = Math.hypot(w, h) * 0.6 * open;
      ctx.save();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.arc(w * 0.5, h * 0.55, Math.max(0.1, r), 0, TAU, true);
      ctx.fill('evenodd');
      ctx.restore();
    };

    const gy = h * 0.8;
    const bg = (c = CREAM) => { ctx.fillStyle = c; ctx.fillRect(-w, -h, w * 3, h * 3); };
    // a little cartoon camera held up, flash popping on the bar
    const camera = (x, y, s, fl) => {
      ctx.fillStyle = INK;
      ctx.fillRect(x - s * 0.5, y - s * 0.3, s, s * 0.6);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, s * 0.2, 0, TAU); ctx.fill();
      if (fl > 0.05) {
        ctx.fillStyle = `rgba(255,210,63,${fl})`;
        for (let n = 0; n < 8; n++) { const a = (n / 8) * TAU; ctx.beginPath(); ctx.moveTo(x + s * 0.4, y - s * 0.5); ctx.lineTo(x + s * 0.4 + Math.cos(a) * s * 1.6 * fl, y - s * 0.5 + Math.sin(a) * s * 1.6 * fl); ctx.lineTo(x + s * 0.4 + Math.cos(a + 0.2) * s * 0.6, y - s * 0.5 + Math.sin(a + 0.2) * s * 0.6); ctx.fill(); }
      }
    };
    // pink impact stars around a point
    const pops = (x, y, r, a) => {
      if (a < 0.2) return;
      ctx.fillStyle = PINK;
      for (let n = 0; n < 8; n++) { const q = (n / 8) * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(q) * r * a, y + Math.sin(q) * r * a * 0.5, m * 0.01, 0, TAU); ctx.fill(); }
    };
    const lanterns = (on) => {
      line(0.004);
      ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.28); ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.9, h * 0.28); ctx.stroke();
      for (let n = 0; n < 7; n++) {
        const q = (n + 0.5) / 7, x = lerp(w * 0.1, w * 0.9, q), y = h * 0.28 + h * 0.07 * (1 - Math.pow(2 * q - 1, 2)) + bob(n);
        ctx.fillStyle = n < on ? (n % 2 ? PINK : YEL) : '#d8c8a8';
        ctx.beginPath(); ctx.ellipse(x, y + m * 0.03, m * 0.02 * (1 + 0.15 * beat), m * 0.028, 0, 0, TAU); ctx.fill(); ctx.stroke();
      }
    };
    const hill = (y, lift = 0) => {
      ctx.fillStyle = '#e6d6b2';
      ctx.beginPath(); ctx.moveTo(-10, h + 10); ctx.lineTo(-10, y + h * 0.1); ctx.quadraticCurveTo(w * 0.5, y - h * 0.18 - lift, w + 10, y + h * 0.1); ctx.lineTo(w + 10, h + 10); ctx.fill();
      line(0.005); ctx.stroke();
    };

    // ---- framings ----
    const camp = (close = 0, lit = 0, pose = 'stand', wink = 0) => {
      bg(lit ? '#f7dde8' : CREAM);
      stars(1);
      groundLine(gy);
      if (lit) lanterns(7);
      const s = m * (close ? 0.06 : 0.045);
      truck(w * 0.28, gy + bob(1), s, lit, wink);
      tent(w * 0.74, gy + bob(2), m * (close ? 0.16 : 0.12), lit);
      fire(w * 0.5, gy + bob(3), m * (close ? 0.09 : 0.07), lit);
      ronin(w * 0.6, gy, m * (close ? 0.07 : 0.055), pose);
    };
    // close on the fire's face, sparks hopping up on each beat
    const fireClose = (awake = 1) => {
      bg('#2a0a1a');
      ctx.fillStyle = '#e6d6b2'; ctx.fillRect(0, h * 0.82, w, h);
      fire(w * 0.5, h * 0.84, m * 0.42, awake);
      ctx.fillStyle = YEL;
      for (let n = 0; n < 10; n++) { const y = h * 0.5 - ((bar * 0.5 + rnd(n, 4)) % 1) * h * 0.5; ctx.beginPath(); ctx.arc(w * (0.3 + rnd(n, 5) * 0.4) + Math.sin(t * 3 + n) * m * 0.02, y, m * 0.006 * (1 + beat), 0, TAU); ctx.fill(); }
    };
    const tentClose = (scared = 0, jump = 0) => {
      bg(CREAM);
      stars(5);
      groundLine(h * 0.9);
      ctx.save(); ctx.translate((scared ? Math.sin(t * 40) : 0) * m * 0.006, -Math.abs(Math.sin(bar * Math.PI)) * m * 0.08 * jump);
      tent(w * 0.5, h * 0.9 + bob(1), m * 0.55, !scared);
      ctx.restore();
      if (scared) { ctx.fillStyle = '#7ec8ff'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(w * 0.5 + d * m * 0.2, h * 0.4 + ((bar % 1) * m * 0.1), m * 0.015, m * 0.025, 0, 0, TAU); ctx.fill(); } }
    };
    const truckClose = (wink = 0, lit = 0) => {
      bg(lit ? '#f7dde8' : CREAM);
      groundLine(h * 0.86);
      truck(w * 0.5, h * 0.86 + bob(1) - Math.abs(Math.sin(bar * Math.PI)) * m * 0.03 * lit, m * 0.1, lit, wink);
    };
    const danceClose = (lit = 0) => {
      bg(lit ? '#f7dde8' : PINK);
      // a sunburst of stripes turning on the beat behind the dancer
      ctx.fillStyle = lit ? '#f0c4d8' : '#f45aab';
      for (let n = 0; n < 12; n++) { const a = (n / 12) * TAU + bar * 0.13; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.6); ctx.arc(w * 0.5, h * 0.6, m * 2, a, a + 0.18); ctx.fill(); }
      groundLine(h * 0.9);
      ronin(w * 0.5, h * 0.9, m * 0.15, 'dance');
      pops(w * 0.5, h * 0.9, m * 0.3, beat);
    };
    // through the viewfinder: a subject, the frame corners, the shutter snaps on each downbeat
    const finder = (which) => {
      [() => truckClose(f.down > 0.5 ? 1 : 0), () => tentClose(0), () => fireClose(1), () => camp(1, 0, 'stand')][which % 4]();
      ctx.save();
      line(0.008); ctx.strokeStyle = INK;
      const c = m * 0.08, x0 = w * 0.14, y0 = h * 0.14, x1 = w * 0.86, y1 = h * 0.86;
      for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * c, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * c); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, m * 0.03, 0, TAU); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.rect(-10, -10, w + 20, h + 20); ctx.ellipse(w * 0.5, h * 0.5, w * 0.48, h * 0.48, 0, 0, TAU); ctx.fill('evenodd');
      // the shutter blades closing for an instant on the bar
      const sh = f.down;
      if (sh > 0.6) { ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h * 0.5 * (sh - 0.6) * 2.5); ctx.fillRect(0, h - h * 0.5 * (sh - 0.6) * 2.5, w, h); }
      ctx.restore();
    };
    // the ronin, side on, snapping a picture of the dancing camp
    const snapper = () => {
      bg(CREAM); stars(2); groundLine(gy);
      tent(w * 0.78, gy + bob(2), m * 0.12, 0);
      fire(w * 0.58, gy + bob(3), m * 0.07, 0);
      ronin(w * 0.3, gy, m * 0.07, 'stand');
      camera(w * 0.3 + m * 0.1, gy - m * 0.17, m * 0.06, f.down);
    };
    // smoke rising over the hill, trouble small on top of it
    const horizon = (near = 0, look = 0) => {
      bg(CREAM);
      stars(3);
      hill(h * 0.6);
      line(0.005); ctx.strokeStyle = 'rgb(21 16 16 / 0.5)';
      for (let q = 0; q < 3; q++) { ctx.beginPath(); for (let n = 0; n < 30; n++) ctx.lineTo(w * (0.6 + q * 0.06) + Math.sin(n * 0.5 + t * 2 + q) * m * 0.03, h * 0.46 - n * h * 0.015); ctx.stroke(); }
      trouble(w * 0.62, h * 0.47 + bob(), m * lerp(0.02, 0.04, near), 1);
      if (look) { // the camp's heads turning to look
        truck(w * 0.14, h * 0.95 + bob(1), m * 0.04, 0);
        tent(w * 0.88, h * 0.98, m * 0.14, 0);
      }
    };
    const march = (from, to) => {
      bg(CREAM); stars(1); groundLine(gy);
      truck(w * 0.2, gy + bob(1), m * 0.045, 0);
      fire(w * 0.38, gy + bob(3), m * 0.06, 0);
      ronin(w * 0.44, gy, m * 0.055, 'stand');
      trouble(lerp(from, to, smooth(0, 1, e.u)), gy + bob(), m * 0.075, 1);
    };
    // trouble's big boots stomping in, close on the ground
    const troubleFeet = () => {
      bg(CREAM); groundLine(h * 0.75);
      const x = lerp(w * 1.1, w * 0.2, e.u);
      for (const d of [-1, 1]) {
        const lift = Math.max(0, Math.sin(bar * Math.PI) * d) * h * 0.12;
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(x + d * m * 0.18, h * 0.75 - lift, m * 0.16, m * 0.07, 0, 0, TAU); ctx.fill();
        line(0.03); ctx.beginPath(); ctx.moveTo(x + d * m * 0.15, -10); ctx.quadraticCurveTo(x + d * m * 0.25, h * 0.4, x + d * m * 0.15, h * 0.72 - lift); ctx.stroke();
      }
      pops(x, h * 0.78, m * 0.3, beat);
    };
    const troubleClose = (lit = 1, scared = 0) => {
      bg(lit ? '#f9e0c8' : CREAM);
      stars(6);
      trouble(w * 0.62, h * 1.12, m * 0.19, lit, scared);
    };
    const roninClose = (pose = 'stand') => {
      bg(CREAM);
      stars(7);
      ronin(w * 0.42, h * 1.15, m * 0.24, pose);
    };
    // the stare-down: both sides of the frame, eyes darting on each beat
    const faceoff = () => {
      bg(PINK);
      ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.55, 0); ctx.lineTo(w * 0.45, h); ctx.lineTo(0, h); ctx.fill();
      ronin(w * 0.24, h * 1.12, m * 0.2, 'stand');
      trouble(w * 0.8, h * 1.3, m * 0.28, 1);
      line(0.01); ctx.beginPath(); ctx.moveTo(w * 0.55, 0); ctx.lineTo(w * 0.45, h); ctx.stroke();
    };
    // first person: the ronin's own gloves swinging on the strut, trouble ahead
    const strutFP = (near) => {
      const sw = Math.sin(bar * Math.PI);
      bg(CREAM);
      ctx.save();
      ctx.translate(0, Math.abs(sw) * m * 0.012);
      stars(2);
      groundLine(h * 0.86);
      trouble(w * 0.55, h * 0.86, m * lerp(0.1, 0.15, near), 1, near * 0.6);
      ctx.restore();
      for (const d of [-1, 1]) {
        const swing = sw * d, gx = w * 0.5 + d * w * (0.27 - 0.06 * swing), gyy = h * (0.66 - 0.12 * swing);
        noodle(w * 0.5 + d * w * 0.42, h + m * 0.05, gx, gyy, d * m * 0.08, 'glove', 3.2);
        line(0.004);
        ctx.beginPath();
        for (let f2 = -1; f2 <= 1; f2++) { ctx.moveTo(gx + f2 * m * 0.022, gyy - m * 0.05); ctx.lineTo(gx + f2 * m * 0.022, gyy - m * 0.02); }
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(gx - m * 0.05, gyy + m * 0.04, m * 0.1, m * 0.025);
        ctx.strokeRect(gx - m * 0.05, gyy + m * 0.04, m * 0.1, m * 0.025);
      }
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(w + 10, -10); ctx.lineTo(w + 10, h * 0.3); ctx.quadraticCurveTo(w * 0.5, h * 0.1, -10, h * 0.3); ctx.fill();
      ctx.strokeStyle = PINK; ctx.lineWidth = m * 0.01;
      ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.22); ctx.quadraticCurveTo(w * 0.5, h * 0.04, w * 0.96, h * 0.22); ctx.stroke();
    };
    const strutSide = () => {
      bg(CREAM); stars(4); groundLine(gy);
      const x = lerp(w * 0.15, w * 0.5, e.u);
      ronin(x, gy, m * 0.07, 'strut');
      trouble(w * 0.8, gy + bob(), m * 0.075, 1, smooth(0.4, 1, e.u) * 0.5);
    };
    // the spark: the match flung in an arc toward the tent, which leaps up in fright
    const spark = () => {
      bg(CREAM); stars(8); groundLine(gy);
      trouble(w * 0.86, gy + bob(), m * 0.07, 0);
      const q = e.u, sx = lerp(w * 0.75, w * 0.3, q), sy = gy - m * 0.35 * Math.sin(q * Math.PI) - m * 0.1;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(q * 12);
      ctx.fillStyle = '#c8a070'; ctx.fillRect(-m * 0.005, -m * 0.03, m * 0.01, m * 0.06);
      ctx.fillStyle = PINK; ctx.beginPath(); ctx.ellipse(0, -m * 0.04, m * 0.014, m * 0.024, 0, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(0, -Math.abs(Math.sin(bar * Math.PI)) * m * 0.05 * q);
      tent(w * 0.26, gy, m * 0.12, 0);
      ctx.restore();
      ronin(w * 0.52, gy, m * 0.06, 'strut');
      pops(w * 0.26, gy - m * 0.05, m * 0.2, beat * q);
    };
    // first person, looking down: own boots stamping the ground in turn
    const stompFP = () => {
      bg('#e6d6b2');
      const sw = Math.sin(bar * Math.PI);
      ctx.save(); ctx.translate(0, beat * m * 0.02);
      line(0.005);
      for (const d of [-1, 1]) {
        const hit = Math.max(0, -sw * d);
        for (let n = 0; n < 5; n++) {
          const a = (n / 5) * TAU + d, r = m * (0.08 + 0.12 * beat);
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + d * w * 0.13, h * 0.5);
          ctx.lineTo(w * 0.5 + d * w * 0.13 + Math.cos(a) * r * 0.6, h * 0.5 + Math.sin(a) * r * 0.4);
          ctx.lineTo(w * 0.5 + d * w * 0.13 + Math.cos(a + 0.3) * r, h * 0.5 + Math.sin(a + 0.3) * r * 0.6);
          ctx.globalAlpha = 0.3 + 0.7 * (1 - hit);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      for (const d of [-1, 1]) {
        const lift = Math.max(0, sw * d), bx = w * 0.5 + d * w * 0.13, by = h * 0.5 - lift * h * 0.06, sc = 1 + lift * 0.35;
        line(0.045);
        ctx.beginPath(); ctx.moveTo(w * 0.5 + d * w * 0.06, h + 10); ctx.quadraticCurveTo(bx + d * m * 0.06, h * 0.75, bx, by + m * 0.06); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(bx, by, m * 0.075 * sc, m * 0.12 * sc, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = m * 0.005; ctx.stroke();
        ctx.strokeStyle = PINK; ctx.lineWidth = m * 0.008;
        ctx.beginPath(); ctx.moveTo(bx - m * 0.03 * sc, by + m * 0.03 * sc); ctx.lineTo(bx + m * 0.03 * sc, by + m * 0.05 * sc); ctx.moveTo(bx + m * 0.03 * sc, by + m * 0.03 * sc); ctx.lineTo(bx - m * 0.03 * sc, by + m * 0.05 * sc); ctx.stroke();
      }
      pops(w * 0.5, h * 0.5, m * 0.3, beat);
      ctx.restore();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(-10, h + 10); ctx.lineTo(-10, h * 0.84); ctx.quadraticCurveTo(w * 0.5, h * 0.72, w + 10, h * 0.84); ctx.lineTo(w + 10, h + 10); ctx.fill();
    };
    // the whole camp stomps; trouble's match blows out partway through the chapter
    const stompWide = (out) => {
      bg(CREAM);
      groundLine(gy);
      const quake = beat * m * 0.012;
      ctx.save();
      ctx.translate((rnd(f.n, 1) - 0.5) * quake, (rnd(f.n, 2) - 0.5) * quake);
      stars(3);
      truck(w * 0.14, gy - Math.abs(bob(1)) * 3, m * 0.04, 0);
      tent(w * 0.27, gy - Math.abs(bob(2)) * 3, m * 0.1, 1);
      fire(w * 0.36, gy - Math.abs(bob(3)) * 2, m * 0.05, 1);
      ronin(w * 0.5, gy, m * 0.085, 'stomp');
      trouble(lerp(w * 0.76, w * 0.9, out ? smooth(0, 1, e.u) : 0), gy - Math.abs(bob()) * 2, m * 0.07, out ? 0 : 1, 1);
      pops(w * 0.5, gy - m * 0.01, m * 0.12, beat);
      ctx.restore();
    };
    const runOff = () => {
      bg(CREAM); stars(9);
      hill(h * 0.62);
      const q = smooth(0, 1, e.u);
      trouble(lerp(w * 0.35, w * 0.7, q), h * (0.6 - 0.1 * q) + bob(), m * lerp(0.07, 0.02, q), 0, 1);
      ronin(w * 0.16, h * 1.02, m * 0.14, 'strut');
    };

    // ---- the cut list ----
    const lit = ch >= 10;
    const frames = [
      [() => camp(0)],
      [() => camp(0, 0, 'dance'), () => fireClose(0), () => danceClose(0), () => camp(1, 0, 'dance'), () => tentClose(0), () => truckClose(0)],
      [() => finder(e.i), () => snapper(), () => finder(e.i + 1), () => danceClose(0)],
      [() => horizon(0), () => camp(1, 0, 'stand'), () => horizon(0.5, 1), () => fireClose(0)],
      [() => march(w * 1.15, w * 0.78), () => troubleFeet(), () => troubleClose(1), () => tentClose(1)],
      [() => faceoff(), () => roninClose('stand'), () => troubleClose(1), () => march(w * 0.8, w * 0.72)],
      [() => strutFP(smooth(0, 1, u)), () => strutSide(), () => roninClose('strut'), () => troubleClose(1, 0.6)],
      [() => spark(), () => tentClose(1), () => troubleClose(1), () => roninClose('stomp')],
      [() => stompFP(), () => stompWide(u > 0.45), () => troubleClose(u < 0.45 ? 1 : 0, 1), () => danceClose(0), () => stompWide(u > 0.45), () => tentClose(0, 1)],
      [() => runOff(), () => troubleClose(0, 1), () => runOff()],
      [() => camp(0, 1, 'dance', Math.max(0, Math.sin(t * 2)) > 0.9 ? 1 : 0), () => danceClose(1), () => truckClose(f.down > 0.5 ? 1 : 0, 1), () => fireClose(1)],
    ][ch];
    ctx.save();
    const z = 1 + 0.045 * e.u; // each framing pushes in while it holds
    ctx.translate(w / 2 + Math.sin(t * 0.35) * m * 0.012, h / 2);
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);
    frames[((e.i % frames.length) + frames.length) % frames.length]();
    ctx.restore();

    // editing: a cartoon iris on some cuts, a soft pink flash or a hard cut on others
    const hit = Math.exp(-5 * (bar - e.i * cad)), kind = e.i % 3;
    if (kind === 0 && hit > 0.03) iris(1 - hit * 0.95);
    else if (kind === 1 && hit > 0.03) { ctx.fillStyle = `rgba(237,29,143,${0.3 * hit})`; ctx.fillRect(0, 0, w, h); }
    if (ch === 0) iris(smooth(0, 0.9, u));
    if (ch === 10) iris(1 - smooth(0.8, 1, u));
    void down;
  },
};
