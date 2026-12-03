// Our Special Place — a swaggering, defiant soul stomp. This place is yours
// and you'll stand up for it, with brass and attitude.
// STYLE: a 1930s rubber-hose cartoon. Bouncy noodle limbs, everything bobs on
// the beat, round pie-cut eyes on the objects; hot pink and black on cream.
// STORY: the ronin's camp by the SUV; trouble marches in carrying a lit
// match; the ronin struts and stomps and the whole scene stomps along;
// trouble is blown out, and the camp is lit up and safe.
//   0 iris in on the camp (title)        1 camp: SUV, tent, a sleepy fire, all bobbing
//   2 trouble marches in, match lit
//   3 first person: the ronin's own gloves swinging as they strut up to trouble
//   4 the stomp, first through the ronin's eyes (own boots slamming down), then wide:
//     everything jumps, trouble's match blows out
//   5 camp lit with lanterns, the SUV winks; iris out
import { rnd, suv, TAU, smooth, lerp, cut } from '../kit.js';

const CREAM = '#f4ead2', INK = '#151010', PINK = '#ed1d8f', DEEP = '#6f0b3a';
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '2d',
  look: { fg: '#fff3e6', accent: '#ed1d8f', scrim: '#2a0a1a' },
  style: { fps: 12, overlay: 'cel', grade: 'sepia(0.2)', type: 'caps' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Small place. Ours.' },
    { at: 0.32, until: 0.47, text: 'Here comes somebody who wants it gone.' },
    { at: 0.48, until: 0.63, text: 'Stand up slow. Let them see you.' },
    { at: 0.64, until: 0.81, text: 'Stamp your feet till the ground agrees.' },
    { at: 0.84, until: 0.97, text: 'Still here. Still ours. Lights on.' },
  ],
  draw(ctx, w, h, { t, p, beat, bar }) {
    const m = Math.min(w, h);
    const { i: shot, u } = cut(p, MARKS);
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
      const sw = Math.sin(bar * Math.PI + ph), hop = pose === 'stomp' ? Math.abs(sw) * s * 0.6 : pose === 'strut' ? Math.abs(sw) * s * 0.15 : 0;
      const by = y - hop;
      // legs
      const kick = pose === 'strut' ? sw * s * 0.5 : pose === 'stomp' ? sw * s * 0.3 : 0;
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
      const up = pose === 'stomp' ? 1 : pose === 'strut' ? 0.5 + 0.5 * sw : 0;
      noodle(x - s * 0.4, by - s * 2.1, x - s * 1.1, by - s * (1.5 + 1.4 * up), -s * 0.4, 'glove', s / (m * 0.1));
      noodle(x + s * 0.4, by - s * 2.1, x + s * 1.1, by - s * (1.5 + 1.4 * (pose === 'stomp' ? 1 - Math.max(0, sw) : up)), s * 0.4, 'glove', s / (m * 0.1));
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

    if (shot === 0 || shot === 1) {
      // camp at dusk: the SUV, the tent, a sleepy fire, everything bobbing on the beat
      stars(1);
      groundLine(gy);
      const close = shot === 1 ? 1 : 0;
      const s = m * (close ? 0.06 : 0.045);
      truck(w * 0.28, gy + bob(1), s, 0, 0);
      tent(w * 0.72, gy + bob(2), m * (close ? 0.16 : 0.12), 0);
      fire(w * 0.5, gy + bob(3), m * (close ? 0.09 : 0.07), 0);
      ronin(w * 0.56, gy, m * (close ? 0.07 : 0.055), 'stand');
      if (shot === 0) iris(smooth(0, 0.9, u));
    }

    if (shot === 2) {
      // trouble marches in from the right, swinging the lit match in time
      stars(1);
      groundLine(gy);
      truck(w * 0.2, gy + bob(1), m * 0.045, 0);
      fire(w * 0.38, gy + bob(3), m * 0.06, 0);
      ronin(w * 0.44, gy, m * 0.055, 'stand');
      const x = lerp(w * 1.15, w * 0.74, smooth(0, 0.85, u));
      trouble(x, gy + bob(), m * 0.075, 1);
    }

    if (shot === 3) {
      // first person: through the ronin's eyes, strutting up to trouble; the hat brim
      // across the top, the ronin's own noodle arms and white gloves swinging on the beat
      const sw = Math.sin(bar * Math.PI), near = smooth(0, 1, u);
      ctx.save();
      ctx.translate(0, Math.abs(sw) * m * 0.012);
      stars(2);
      groundLine(h * 0.86);
      trouble(w * 0.55, h * 0.86, m * lerp(0.1, 0.15, near), 1, smooth(0.45, 1, u) * 0.6);
      ctx.restore();
      // own arms: from the bottom corners, swinging in opposition, gloves big and close
      for (const d of [-1, 1]) {
        const swing = sw * d, gx = w * 0.5 + d * w * (0.27 - 0.06 * swing), gyy = h * (0.66 - 0.12 * swing);
        noodle(w * 0.5 + d * w * 0.42, h + m * 0.05, gx, gyy, d * m * 0.08, 'glove', 3.2);
        // glove cuff and three finger lines, so the hands read as hands
        line(0.004);
        ctx.beginPath();
        for (let f2 = -1; f2 <= 1; f2++) { ctx.moveTo(gx + f2 * m * 0.022, gyy - m * 0.05); ctx.lineTo(gx + f2 * m * 0.022, gyy - m * 0.02); }
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(gx - m * 0.05, gyy + m * 0.04, m * 0.1, m * 0.025);
        ctx.strokeRect(gx - m * 0.05, gyy + m * 0.04, m * 0.1, m * 0.025);
      }
      // the underside of the straw hat's brim, with its pink band, framing the top
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(w + 10, -10);
      ctx.lineTo(w + 10, h * 0.3);
      ctx.quadraticCurveTo(w * 0.5, h * 0.1, -10, h * 0.3);
      ctx.fill();
      ctx.strokeStyle = PINK;
      ctx.lineWidth = m * 0.01;
      ctx.beginPath();
      ctx.moveTo(w * 0.04, h * 0.22);
      ctx.quadraticCurveTo(w * 0.5, h * 0.04, w * 0.96, h * 0.22);
      ctx.stroke();
    }

    if (shot === 4 && u < 0.4) {
      // first person, looking down: the ronin's own boots stamping the ground in turn
      ctx.fillStyle = '#e6d6b2';
      ctx.fillRect(0, 0, w, h);
      const sw = Math.sin(bar * Math.PI);
      // cracks spreading from where the last boot landed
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
        // noodle leg rising out of the cloak to the boot
        line(0.045);
        ctx.beginPath(); ctx.moveTo(w * 0.5 + d * w * 0.06, h + 10); ctx.quadraticCurveTo(bx + d * m * 0.06, h * 0.75, bx, by + m * 0.06); ctx.stroke();
        // the boot, toe pointing up the frame, with a pink lace and a white sole edge
        ctx.fillStyle = INK;
        ctx.beginPath(); ctx.ellipse(bx, by, m * 0.075 * sc, m * 0.12 * sc, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = m * 0.005; ctx.stroke();
        ctx.strokeStyle = PINK; ctx.lineWidth = m * 0.008;
        ctx.beginPath(); ctx.moveTo(bx - m * 0.03 * sc, by + m * 0.03 * sc); ctx.lineTo(bx + m * 0.03 * sc, by + m * 0.05 * sc); ctx.moveTo(bx + m * 0.03 * sc, by + m * 0.03 * sc); ctx.lineTo(bx - m * 0.03 * sc, by + m * 0.05 * sc); ctx.stroke();
      }
      // pink impact stars on every beat
      if (beat > 0.5) {
        ctx.fillStyle = PINK;
        for (let n = 0; n < 8; n++) {
          const a = (n / 8) * TAU, r = m * 0.22 * beat;
          ctx.beginPath(); ctx.arc(w * 0.5 + Math.cos(a) * r * 1.4, h * 0.5 + Math.sin(a) * r * 0.7, m * 0.012, 0, TAU); ctx.fill();
        }
      }
      // the cloak's bell hem across the bottom of the view
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(-10, h + 10); ctx.lineTo(-10, h * 0.84); ctx.quadraticCurveTo(w * 0.5, h * 0.72, w + 10, h * 0.84); ctx.lineTo(w + 10, h + 10); ctx.fill();
    }

    if (shot === 4 && u >= 0.4) {
      // the stomp: everything jumps; the ground cracks; the match blows out on the big beat
      groundLine(gy);
      const quake = beat * m * 0.01;
      ctx.save();
      ctx.translate((rnd(Math.floor(t * 12), 1) - 0.5) * quake, (rnd(Math.floor(t * 12), 2) - 0.5) * quake);
      stars(3);
      truck(w * 0.14, gy - Math.abs(bob(1)) * 3, m * 0.04, 0);
      tent(w * 0.27, gy - Math.abs(bob(2)) * 3, m * 0.1, 1);
      ronin(w * 0.47, gy, m * 0.085, 'stomp');
      const out = u > 0.62;
      trouble(lerp(w * 0.76, w * 0.95, smooth(0.65, 1, u)), gy - Math.abs(bob()) * 2, m * 0.07, out ? 0 : 1, 1);
      // impact stars at the boots
      if (beat > 0.6) {
        ctx.fillStyle = PINK;
        for (let n = 0; n < 6; n++) {
          const a = (n / 6) * TAU, r = m * 0.07 * beat;
          ctx.beginPath();
          ctx.arc(w * 0.47 + Math.cos(a) * r, gy - m * 0.01 + Math.sin(a) * r * 0.4, m * 0.008, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    if (shot === 5) {
      // the camp lit up: lanterns on a string, fire roaring and grinning, the SUV winks; iris out
      ctx.fillStyle = '#f7dde8';
      ctx.fillRect(0, 0, w, h);
      stars(4);
      groundLine(gy);
      line(0.004);
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.28);
      ctx.quadraticCurveTo(w * 0.5, h * 0.42, w * 0.9, h * 0.28);
      ctx.stroke();
      for (let n = 0; n < 7; n++) {
        const f = (n + 0.5) / 7, x = lerp(w * 0.1, w * 0.9, f), y = h * 0.28 + h * 0.14 * (1 - Math.pow(2 * f - 1, 2)) * 0.5 + bob(n);
        ctx.fillStyle = n % 2 ? PINK : '#ffd23f';
        ctx.beginPath();
        ctx.ellipse(x, y + m * 0.03, m * 0.02, m * 0.028, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      truck(w * 0.24, gy + bob(1), m * 0.05, 1, Math.max(0, Math.sin(t * 2)) > 0.9 ? 1 : 0);
      tent(w * 0.78, gy + bob(2), m * 0.13, 1);
      fire(w * 0.52, gy + bob(3), m * 0.09, 1);
      ronin(w * 0.62, gy, m * 0.06, 'strut', 1);
      iris(1 - smooth(0.75, 1, u));
    }
  },
};
