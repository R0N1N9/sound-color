// Dust — weightless, nostalgic drift; silver light and slow arpeggios.
// STYLE: ASCII terminal art. Each frame is drawn small and then printed as
// characters, denser where it is brighter; a new phrase scrolls a band of
// glyphs down the screen like a terminal redraw.
// STORY: a terminal wakes and a moon resolves out of characters. The ronin
// drives the SUV across a desert of dots chasing it, climbs a dune, and is
// swallowed by a dust storm. When it settles they camp, dance alone under the
// moon, set up the camera, and at the height of the night take the picture.
// The print comes apart into dust and the terminal goes to sleep.
//   0 boot, the moon forming (title)    1 the moon, close, turning
//   2 the SUV crossing the dunes        3 the road ends; climbing a dune on foot
//   4 the dust storm                    5 it settles: camp, tailgate up
//   6 dancing alone on the dune         7 the tripod; waiting for the moon to line up
//   8 CLIMAX: the shot, frame after frame   9 the print drifts away as dust; sleep
import { rnd, walker, suv, shooter, dancer, TAU, smooth, lerp, cut, every, bounce } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.23, 0.33, 0.43, 0.53, 0.63, 0.72, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 4, 4, 4, 8];
const RAMP = ' .\'`,:;-~=+*o#%@';
let buf = null; // a scratch canvas, reused each frame (no state is kept in it)

export default {
  kind: '2d',
  look: { fg: '#dfe6e6', accent: '#f2c46b', scrim: '#050707' },
  style: { fps: 12, overlay: 'pixel', type: 'mono' },
  acts: [
    { at: 0.05, until: 0.125, text: 'Some places only exist at night.' },
    { at: 0.13, until: 0.225, text: 'Drive until the road turns to sand.' },
    { at: 0.23, until: 0.325, text: 'The rest of the way on foot.' },
    { at: 0.33, until: 0.425, text: 'Then the wind takes everything.' },
    { at: 0.43, until: 0.525, text: 'Stop. Let it settle around you.' },
    { at: 0.53, until: 0.625, text: 'Nobody out here. Move anyway.' },
    { at: 0.63, until: 0.715, text: 'Wait for it to line up.' },
    { at: 0.72, until: 0.855, text: 'Hold still. One frame of it.' },
    { at: 0.86, until: 0.98, text: 'Everything drifts. Even this.' },
  ],
  draw(ctx, w, h, f) {
    const { t, p, beat, bar, down } = f;
    const m = Math.min(w, h), { i: ch, u } = cut(p, MARKS);
    const en = f.energy ?? 0.56;
    const bpm = f.bpm || 99.5, len = f.len || 302;
    const cb = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60);
    const v = every(f, CAD[ch]).i;
    const hop = bounce(f);
    const cw = Math.max(7, m / 62), chh = cw * 1.7;
    const cols = Math.ceil(w / cw), rows = Math.ceil(h / chh);
    buf ||= document.createElement('canvas');
    if (buf.width !== cols || buf.height !== rows) { buf.width = cols; buf.height = rows; }
    const b = buf.getContext('2d', { willReadFrequently: true });
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.fillStyle = '#000';
    b.fillRect(0, 0, cols, rows);
    b.setTransform(1 / cw, 0, 0, 1 / chh, 0, 0);

    // ---------- drawing tools, in screen coordinates ----------
    const cam = (z, cx, cy, draw) => {
      b.save();
      z *= 1 + 0.03 * Math.sin(t * 0.27);
      b.translate(w / 2 + Math.sin(t * 0.31) * m * 0.03, h / 2 + beat * m * 0.006 * en);
      b.scale(z, z);
      b.translate(-cx, -cy);
      draw();
      b.restore();
    };
    const moon = (x, y, r, turn = 0) => {
      const g = b.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#777');
      b.fillStyle = g;
      b.beginPath();
      b.arc(x, y, r, 0, TAU);
      b.fill();
      for (let n = 0; n < 9; n++) {
        const a = rnd(n, 1) * TAU + turn, d = rnd(n, 2) * 0.8;
        const cx = x + Math.cos(a) * d * r, cy = y + Math.sin(a * 0.7) * d * r * 0.8;
        if (Math.hypot(cx - x, cy - y) > r * 0.85) continue;
        b.fillStyle = '#555';
        b.beginPath();
        b.arc(cx, cy, r * (0.06 + rnd(n, 3) * 0.12), 0, TAU);
        b.fill();
      }
      // a faint halo that breathes with the beat
      b.strokeStyle = `rgb(180 180 180 / ${0.25 + 0.35 * beat})`;
      b.lineWidth = chh * 0.8;
      b.beginPath();
      b.arc(x, y, r * (1.25 + 0.08 * beat), 0, TAU);
      b.stroke();
    };
    const dunes = (hz, shift) => {
      for (let L = 0; L < 3; L++) {
        b.fillStyle = ['#4a4a4a', '#363636', '#242424'][L];
        b.beginPath();
        b.moveTo(-w, h * 2);
        for (let x = -w; x <= w * 2; x += w / 40) b.lineTo(x, hz + L * h * 0.08 + Math.sin(x * 0.006 + L * 2 + shift * (L + 1)) * h * 0.03);
        b.lineTo(w * 2, h * 2);
        b.fill();
      }
    };
    const stars = (a) => {
      for (let n = 0; n < 70; n++) {
        const tw = n % 8 === f.n % 8 ? 1 : 0.5 + 0.5 * Math.sin(t * 1.3 + n);
        b.fillStyle = `rgb(255 255 255 / ${a * tw})`;
        b.fillRect(rnd(n, 9) * w * 1.4 - w * 0.2, rnd(n, 10) * h * 0.6 - h * 0.05, cw, chh);
      }
    };
    const motes = (cx, cy, spread, rise, n0 = 40) => {
      for (let n = 0; n < n0; n++) {
        const life = (t * (0.05 + rnd(n, 20) * 0.08) + rnd(n, 21)) % 1;
        b.fillStyle = `rgb(220 220 220 / ${0.8 * (1 - life)})`;
        b.fillRect(cx + (rnd(n, 22) - 0.5) * spread + Math.sin(t + n) * cw * 2, cy - life * rise, cw, chh);
      }
    };
    const dustTrail = (x, y, n0, reach) => {
      for (let n = 0; n < n0; n++) {
        const d = ((rnd(n, 30) + bar * 0.25) % 1) * reach;
        b.fillStyle = `rgb(200 200 200 / ${0.5 * (1 - d / reach)})`;
        b.fillRect(x - m * 0.2 - d, y - rnd(n, 31) * m * 0.08 - d * 0.12, cw * 1.5, chh);
      }
    };
    const ronin = (x, y, s, walk = 0) => walker(b, x, y - (1 - hop) * s * 0.12 * walk, s, '#fff');
    const storm = (amt) => {
      if (amt <= 0) return;
      b.fillStyle = `rgb(120 120 120 / ${0.45 * amt})`;
      b.fillRect(-w, -h, w * 3, h * 3);
      for (let n = 0; n < 140 * amt; n++) {
        const y = rnd(n, 50) * h, sp = 0.6 + rnd(n, 51);
        const x = ((rnd(n, 52) * w * 1.5 - t * m * 0.9 * sp) % (w * 1.5) + w * 1.5) % (w * 1.5) - w * 0.25;
        b.fillStyle = `rgb(230 230 230 / ${0.7 * amt})`;
        b.fillRect(x, y + Math.sin(t * 3 + n) * chh, m * 0.08 * sp, chh);
      }
    };

    let lines = [], flash = 0;
    const SUVX = w * 0.42, SUVY = h * 0.84;

    if (ch === 0) {
      const form = smooth(0, 0.85, u);
      cam(1, w / 2, h / 2, () => {
        stars(0.2 + form * 0.4);
        moon(w * 0.62, h * 0.42, m * 0.22 * form, t * 0.05);
        // loose characters falling in toward the moon, a wave on every beat
        for (let n = 0; n < 90; n++) {
          const q = ((bar % 1) + rnd(n, 5)) % 1, a = rnd(n, 6) * TAU, d = m * (0.7 - 0.5 * q);
          b.fillStyle = `rgb(230 230 230 / ${q * (1 - form * 0.6)})`;
          b.fillRect(w * 0.62 + Math.cos(a) * d * 1.4, h * 0.42 + Math.sin(a) * d, cw, chh);
        }
      });
      lines = ['> wake', '> mount /dust', '> scan sky ........ ok', `> resolve moon ${Math.floor(form * 100)}%`].slice(0, 1 + Math.floor(cb / 2));
    }
    if (ch === 1) {
      const kind = v % 3;
      if (kind === 0) cam(1, w / 2, h / 2, () => { stars(0.5); moon(w * 0.5, h * 0.5, m * lerp(0.36, 0.42, u), t * 0.08); });
      else if (kind === 1) cam(2.6, w * 0.45, h * 0.45, () => { moon(w * 0.5, h * 0.5, m * 0.4, t * 0.08); });
      else cam(1, w / 2, h / 2, () => { stars(0.9); moon(w * 0.85, h * 0.25, m * 0.1, t * 0.08); dunes(h * 0.8, t * 0.05); });
      lines = ['> track moon', `  alt ${(20 + u * 9).toFixed(1)}  az ${(118 + u * 4).toFixed(1)}`];
    }
    if (ch === 2) {
      // across the dunes; the car bucks over each beat
      const kind = v % 4, jolt = (1 - hop) * m * 0.006;
      if (kind === 0) cam(1, w / 2, h / 2, () => {
        stars(0.6); moon(w * 0.82, h * 0.18, m * 0.08); dunes(h * 0.62, t * 0.15);
        const x = w * lerp(0.2, 0.6, (cb % 16) / 16), y = h * 0.74 - jolt;
        dustTrail(x, y, 30, m * 0.4);
        suv(b, x, y, m * 0.07, '#fff', { glass: '#555', lights: 1, spin: bar * 2, lamp: '#ffd27a' });
      });
      else if (kind === 1) {
        // POV through the windscreen: dunes rolling at us, the moon ahead
        cam(1, w / 2, h / 2 - jolt, () => {
          stars(0.7); moon(w * 0.6, h * 0.25, m * 0.09);
          for (let r = 0; r < 8; r++) {
            const y = h * 0.45 + Math.pow(((r / 8) + bar * 0.06) % 1, 2) * h * 0.6;
            b.fillStyle = '#2a2a2a';
            b.fillRect(-w, y, w * 3, chh);
          }
          b.fillStyle = '#ffd27a';
          b.globalAlpha = 0.25;
          b.beginPath(); b.moveTo(w * 0.3, h); b.lineTo(w * 0.47, h * 0.5); b.lineTo(w * 0.53, h * 0.5); b.lineTo(w * 0.7, h); b.fill();
          b.globalAlpha = 1;
        });
        b.fillStyle = '#444';
        b.fillRect(0, h * 0.8, w, h);
        b.fillRect(0, 0, w * 0.08, h); b.fillRect(w * 0.92, 0, w, h); b.fillRect(0, 0, w, h * 0.06);
        b.strokeStyle = '#888'; b.lineWidth = chh * 1.2;
        b.beginPath(); b.arc(w * 0.38, h * 1.08, m * 0.3, Math.PI * 1.15, Math.PI * 1.85); b.stroke();
        b.fillStyle = '#aaa';
        for (const s of [-1, 1]) { b.beginPath(); b.ellipse(w * 0.38 + s * m * 0.25 + Math.sin(t * 0.7) * m * 0.01, h * 0.84, m * 0.04, m * 0.03, 0, 0, TAU); b.fill(); }
        b.fillStyle = '#f2c46b'; b.fillRect(w * 0.7, h * 0.85, m * 0.03 * (1 + beat), chh);
      } else if (kind === 2) cam(2.2, w * 0.5, h * 0.72, () => {
        stars(0.6); dunes(h * 0.62, t * 0.3);
        dustTrail(w * 0.5, h * 0.74 - jolt, 40, m * 0.5);
        suv(b, w * 0.5, h * 0.74 - jolt, m * 0.05, '#fff', { glass: '#555', lights: 1, spin: bar * 2, lamp: '#ffd27a' });
      });
      else cam(1.4, w / 2, h / 2, () => {
        // from ahead: headlights coming at us out of the dark
        stars(0.6); dunes(h * 0.6, t * 0.1);
        const s = lerp(0.6, 1.4, (cb % 8) / 8);
        for (const sx of [-1, 1]) { b.fillStyle = '#ffd27a'; b.beginPath(); b.arc(w * 0.5 + sx * m * 0.06 * s, h * 0.66 - jolt, m * 0.025 * s * (1 + 0.3 * beat), 0, TAU); b.fill(); }
        b.fillStyle = '#777'; b.fillRect(w * 0.5 - m * 0.1 * s, h * 0.6 - jolt - m * 0.06 * s, m * 0.2 * s, m * 0.04 * s);
      });
      lines = ['> drive --toward moon', `  odo ${(312 + cb * 0.1).toFixed(1)} km`];
    }
    if (ch === 3) {
      // the car stops at a ridge; up the dune on foot, a step a beat, footprints behind
      const kind = v % 3, q = smooth(0, 1, u);
      if (kind === 0) cam(1, w / 2, h / 2, () => {
        stars(0.7); moon(w * 0.75, h * 0.2, m * 0.1, t * 0.03);
        b.fillStyle = '#2e2e2e';
        b.beginPath(); b.moveTo(-w, h); b.lineTo(w * 0.2, h * 0.85); b.quadraticCurveTo(w * 0.6, h * 0.45, w * 2, h * 0.5); b.lineTo(w * 2, h * 2); b.lineTo(-w, h * 2); b.fill();
        suv(b, w * 0.12, h * 0.9, m * 0.03, '#ccc', { glass: '#555' });
        const x = lerp(w * 0.2, w * 0.62, q), y = lerp(h * 0.85, h * 0.56, q);
        for (let n = 1; n < 12; n++) { const fx = lerp(w * 0.2, x, n / 12); b.fillStyle = '#666'; b.fillRect(fx, lerp(h * 0.85, y, n / 12) + (n % 2) * chh * 0.5, cw, chh * 0.6); }
        ronin(x, y, m * 0.09, 1);
      });
      else if (kind === 1) cam(1, w / 2, h / 2, () => {
        // own feet in the sand, sinking with each step
        b.fillStyle = '#2a2a2a'; b.fillRect(0, 0, w, h);
        for (let n = -1; n < 6; n++) { const y = ((n * 0.22 + (bar * 0.11)) % 1.2) * h; b.fillStyle = '#111'; b.fillRect(w * (0.4 + (n % 2) * 0.14), y, m * 0.06, m * 0.1); }
        for (const s of [-1, 1]) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
          b.fillStyle = '#ddd'; b.beginPath(); b.ellipse(w * (0.5 + s * 0.09), h * (0.8 - lift * 0.1), m * 0.05, m * 0.1, 0, 0, TAU); b.fill();
          if (lift < 0.15) { b.fillStyle = '#888'; for (let n = 0; n < 8; n++) b.fillRect(w * (0.5 + s * 0.09) + (rnd(n, f.n) - 0.5) * m * 0.2, h * 0.9 - rnd(n, f.n + 1) * m * 0.08, cw, chh); }
        }
      });
      else cam(2.4, lerp(w * 0.2, w * 0.62, q), lerp(h * 0.8, h * 0.52, q), () => {
        stars(0.7); moon(w * 0.75, h * 0.2, m * 0.1);
        b.fillStyle = '#2e2e2e';
        b.beginPath(); b.moveTo(-w, h); b.lineTo(w * 0.2, h * 0.85); b.quadraticCurveTo(w * 0.6, h * 0.45, w * 2, h * 0.5); b.lineTo(w * 2, h * 2); b.lineTo(-w, h * 2); b.fill();
        ronin(lerp(w * 0.2, w * 0.62, q), lerp(h * 0.85, h * 0.56, q), m * 0.09, 1);
      });
      lines = ['> road: none', '> continue on foot'];
    }
    if (ch === 4) {
      // the storm: wind builds, everything goes to noise, the car rocks
      const amt = smooth(0, 0.35, u) * (1 - smooth(0.85, 1, u) * 0.5), kind = v % 3;
      const rock = Math.sin(bar * Math.PI) * 0.04 * amt;
      if (kind === 0) cam(1, w / 2, h / 2, () => {
        stars(0.6 * (1 - amt)); moon(w * 0.75, h * 0.2, m * 0.1 * (1 - amt * 0.5));
        dunes(h * 0.66, t * 0.5 * amt);
        b.save(); b.translate(SUVX, SUVY); b.rotate(rock); suv(b, 0, 0, m * 0.075, '#ddd', { glass: '#555' }); b.restore();
        ronin(SUVX + m * 0.45, SUVY, m * 0.1);
        storm(amt);
      });
      else if (kind === 1) cam(2.2, SUVX + m * 0.45, SUVY - m * 0.16, () => {
        dunes(h * 0.66, t * 0.5 * amt);
        ronin(SUVX + m * 0.45, SUVY, m * 0.1);
        // the cloak whipped sideways
        b.fillStyle = '#bbb';
        for (let n = 0; n < 6; n++) b.fillRect(SUVX + m * 0.5, SUVY - m * (0.05 + n * 0.02), m * (0.03 + Math.sin(t * 9 + n) * 0.015) * (1 + amt), chh);
        storm(amt);
      });
      else {
        // inside the car, sand hissing against the glass
        cam(1, w / 2, h / 2, () => { storm(amt * 1.2); });
        b.fillStyle = '#333'; b.fillRect(0, h * 0.78, w, h); b.fillRect(0, 0, w * 0.1, h); b.fillRect(w * 0.9, 0, w, h);
        b.fillStyle = '#999'; b.beginPath(); b.ellipse(w * 0.3, h * 0.85, m * 0.04, m * 0.03, 0, 0, TAU); b.fill();
      }
      lines = [`> wind ${Math.floor(20 + amt * 46)} km/h`, amt > 0.6 ? '> signal lost' : '> holding'];
    }
    if (ch === 5) {
      // it settles: camp, tailgate up, motes rising
      const kind = v % 3;
      if (kind === 0) cam(1, w / 2, h / 2, () => {
        stars(0.7); moon(w * 0.25, h * 0.2, m * 0.07, t * 0.02); dunes(h * 0.7, 0);
        suv(b, w * 0.4, h * 0.84, m * 0.075, '#ddd', { glass: '#666', open: smooth(0, 0.3, u), dir: -1 });
        b.save(); b.translate(w * 0.62, h * 0.84); b.scale(1, 0.75); walker(b, 0, (1 - hop) * m * 0.004, m * 0.1, '#fff'); b.restore();
        motes(w * 0.55, h * 0.78, m * 0.5, h * 0.5);
      });
      else if (kind === 1) {
        // POV lying in the back, out through the open tailgate
        cam(1, w / 2, h / 2, () => { stars(0.9); moon(w * 0.5 + Math.sin(t * 0.2) * m * 0.05, h * 0.35, m * 0.08); dunes(h * 0.7, t * 0.02); motes(w * 0.5, h * 0.8, w, h * 0.6, 30); });
        b.fillStyle = '#3a3a3a';
        b.fillRect(0, 0, w, h * 0.14); b.fillRect(0, 0, w * 0.12, h); b.fillRect(w * 0.88, 0, w, h); b.fillRect(0, h * 0.82, w, h);
        b.fillStyle = '#888';
        for (const s of [-1, 1]) { b.beginPath(); b.ellipse(w * (0.5 + s * 0.1), h * 0.86 - (s > 0 ? beat * chh * 0.5 : 0), m * 0.05, m * 0.08, 0, 0, TAU); b.fill(); }
      } else cam(2.6, w * 0.62, h * 0.76, () => {
        stars(0.7); dunes(h * 0.7, 0);
        b.save(); b.translate(w * 0.62, h * 0.84); b.rotate(Math.sin(bar * Math.PI * 0.5) * 0.03); b.scale(1, 0.75); walker(b, 0, 0, m * 0.1, '#fff'); b.restore();
        motes(w * 0.6, h * 0.8, m * 0.3, h * 0.4, 25);
      });
      lines = ['> settle', `> dust ${Math.max(0, Math.floor(40 - cb))} ppm`];
    }
    if (ch === 6) {
      // dancing alone on the crest, the moon behind
      const kind = v % 4;
      if (kind === 0) cam(1, w / 2, h / 2, () => { stars(0.7); moon(w * 0.5, h * 0.4, m * 0.24, t * 0.03); dunes(h * 0.72, 0); dancer(b, w * 0.5, h * 0.78, m * 0.09, '#fff', bar); });
      else if (kind === 1) cam(2.2, w * 0.5, h * 0.62, () => { moon(w * 0.5, h * 0.4, m * 0.24); dunes(h * 0.72, 0); dancer(b, w * 0.5, h * 0.78, m * 0.09, '#fff', bar); });
      else if (kind === 2) cam(1, w / 2, h / 2, () => {
        // own feet kicking sand up on each beat
        b.fillStyle = '#2a2a2a'; b.fillRect(0, 0, w, h);
        for (const s of [-1, 1]) {
          const lift = Math.max(0, Math.sin(bar * Math.PI + (s > 0 ? 0 : Math.PI)));
          const x = w * (0.5 + s * 0.1) + Math.sin(bar * Math.PI * 0.5) * m * 0.05;
          b.fillStyle = '#ddd'; b.beginPath(); b.ellipse(x, h * (0.75 - lift * 0.14), m * 0.05, m * 0.1, s * 0.3, 0, TAU); b.fill();
        }
        for (let n = 0; n < 30; n++) { const l = (bar % 1 + rnd(n, 60)) % 1; b.fillStyle = `rgb(200 200 200 / ${1 - l})`; b.fillRect(w * (0.3 + rnd(n, 61) * 0.4), h * 0.9 - l * h * 0.4, cw, chh); }
      });
      else cam(1, w / 2, h / 2, () => { stars(0.9); dunes(h * 0.82, 0); moon(w * 0.8, h * 0.2, m * 0.07); dancer(b, w * 0.3, h * 0.86, m * 0.08, "#fff", bar); suv(b, w * 0.7, h * 0.88, m * 0.05, '#999', { open: 1, dir: -1 }); });
      lines = ['> play', `  bpm ${Math.round(bpm)}`];
    }
    if (ch === 7) {
      // the tripod goes up; the moon slides into the frame lines
      const kind = v % 3, aim = smooth(0, 0.9, u);
      if (kind === 0) cam(1, w / 2, h / 2, () => {
        stars(0.7); moon(w * lerp(0.9, 0.65, aim), h * lerp(0.15, 0.3, aim), m * 0.12); dunes(h * 0.74, 0);
        b.strokeStyle = '#bbb'; b.lineWidth = chh * 0.7;
        for (const s of [-1, 0, 1]) { b.beginPath(); b.moveTo(w * 0.38, h * 0.62); b.lineTo(w * (0.38 + s * 0.05), h * 0.8); b.stroke(); }
        b.fillStyle = '#ddd'; b.fillRect(w * 0.36, h * 0.59, m * 0.07, m * 0.04);
        ronin(w * 0.47, h * 0.8, m * 0.1);
      });
      else if (kind === 1) {
        cam(1, w / 2, h / 2, () => { stars(0.5); moon(w * lerp(0.85, 0.5, aim), h * lerp(0.2, 0.45, aim), m * 0.22, t * 0.03); });
        flash = 0;
        lines = [`> align ${Math.floor(aim * 100)}%`];
      } else cam(3, w * 0.4, h * 0.6, () => {
        dunes(h * 0.74, 0);
        b.fillStyle = '#ddd'; b.fillRect(w * 0.36, h * 0.59, m * 0.07, m * 0.04);
        b.fillStyle = '#fff'; b.beginPath(); b.arc(w * 0.36, h * 0.61, m * 0.015 * (1 + 0.4 * beat), 0, TAU); b.fill();
        b.fillStyle = '#aaa'; b.beginPath(); b.ellipse(w * 0.44, h * 0.6, m * 0.02, m * 0.015, 0, 0, TAU); b.fill();
      });
      if (!lines.length) lines = ['> mount tripod', `> focus ${(aim * 100).toFixed(0)}`];
    }
    if (ch === 8) {
      // the shot: the shutter on each downbeat, the moon in the frame, alternating with the ronin
      const kind = v % 4;
      flash = Math.exp(-3 * (bar % 4)); // the shutter: soft, once a bar, gone within a beat
      if (kind === 2) {
        // reverse: the ronin and the camera, close, the bulb firing at us on the downbeat
        cam(2.3, w * 0.42, h * 0.68, () => {
          stars(0.8); dunes(h * 0.8, 0);
          shooter(b, w * 0.35, h * 0.86, m * 0.1, '#ddd', { dir: 1, flash: flash });
        });
      } else if (kind === 0) {
        cam(1 + 0.2 * smooth(0, 4, cb % 4), w / 2, h * 0.45, () => { stars(0.6); moon(w * 0.5, h * 0.45, m * 0.26 * (1 + 0.03 * beat), t * 0.03); });
        b.strokeStyle = '#fff';
        b.lineWidth = chh * 0.9;
        const fw = w * 0.34, fh = h * 0.34, c = m * 0.06;
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          b.beginPath();
          b.moveTo(w / 2 + sx * fw, h * 0.45 + sy * (fh - c));
          b.lineTo(w / 2 + sx * fw, h * 0.45 + sy * fh);
          b.lineTo(w / 2 + sx * (fw - c), h * 0.45 + sy * fh);
          b.stroke();
        }
        lines = ['ISO 3200   1/30   f2.0', bar % 4 < 1 ? `[ CAPTURED ${String(Math.floor(cb / 4) + 1).padStart(2, '0')} ]` : '[ hold still ]'];
      } else if (kind === 1) {
        cam(1, w / 2, h / 2, () => {
          stars(0.8); moon(w * 0.62, h * 0.32, m * 0.16); dunes(h * 0.74, 0);
          shooter(b, w * 0.35, h * 0.82, m * 0.1, '#ddd', { dir: 1, flash });
          suv(b, w * 0.12, h * 0.86, m * 0.05, '#999', { open: 1 });
        });
      } else {
        // the moon breaking into glyphs on every beat
        cam(1.3, w / 2, h / 2, () => {
          moon(w * 0.5, h * 0.5, m * 0.3);
          for (let n = 0; n < 80; n++) {
            const a = rnd(n, 70) * TAU, d = m * (0.32 + ((bar % 1) * 0.3 + rnd(n, 71) * 0.4));
            b.fillStyle = `rgb(240 240 240 / ${1 - (bar % 1)})`;
            b.fillRect(w * 0.5 + Math.cos(a) * d, h * 0.5 + Math.sin(a) * d, cw, chh);
          }
        });
      }
    }
    if (ch === 9) {
      // the print in its frame, coming apart into dust from the right; then sleep
      const go = smooth(0.1, 0.8, u), kind = u > 0.8 ? 3 : v % 3;
      if (kind === 0 || kind === 2) {
        cam(kind === 2 ? 1.8 : 1, kind === 2 ? w * 0.55 : w / 2, kind === 2 ? h * 0.42 : h / 2, () => {
          dunes(h * 0.8, 0);
          shooter(b, w * 0.18, h * 0.86, m * 0.035, '#ddd', { dir: 1 });
          b.fillStyle = '#ccc';
          b.fillRect(w * 0.38, h * 0.18, w * 0.34, h * 0.48);
          b.fillStyle = '#000';
          b.fillRect(w * 0.39, h * 0.2, w * 0.32, h * 0.38);
          moon(w * 0.55, h * 0.39, m * 0.12);
        });
        b.setTransform(1, 0, 0, 1, 0, 0);
        const edge = cols * (0.74 - 0.38 * go);
        for (let y = 0; y < rows; y++) for (let x = Math.floor(edge); x < cols; x++) {
          if (rnd(x * 97 + y, 1) > 0.15) { b.fillStyle = '#000'; b.fillRect(x, y, 1, 1); }
        }
        for (let n = 0; n < 160 * go; n++) {
          const life = (t * 0.08 + rnd(n, 40)) % 1;
          b.fillStyle = `rgb(220 220 220 / ${1 - life})`;
          b.fillRect(edge + rnd(n, 41) * 4 + life * cols * 0.4, rows * (0.2 + rnd(n, 42) * 0.5) - life * rows * 0.2, 1, 1);
        }
        lines = ['> print ok', '> release'];
      } else if (kind === 1) {
        cam(1, w / 2, h / 2, () => {
          stars(0.7); moon(w * 0.7, h * 0.3, m * 0.1); dunes(h * 0.78, 0);
          suv(b, w * lerp(0.3, 0.9, go), h * 0.86, m * 0.06, '#ccc', { glass: '#555', lights: 1, spin: bar * 2 });
          dustTrail(w * lerp(0.3, 0.9, go), h * 0.86, 20, m * 0.3);
        });
        lines = ['> drive'];
      } else {
        const fade = smooth(0.8, 1, u);
        cam(1, w / 2, h / 2, () => { stars(0.5 * (1 - fade)); moon(w * 0.62, h * 0.42, m * 0.22 * (1 - fade * 0.9), t * 0.05); });
        lines = ['> sleep'];
      }
    }

    // ---------- print the buffer as characters ----------
    const img = b.getImageData(0, 0, cols, rows).data;
    // the shutter lifts the background softly (never a full white strobe)
    const bgA = Math.min(0.45, 0.45 * flash);
    ctx.fillStyle = '#050707';
    ctx.fillRect(0, 0, w, h);
    if (bgA > 0.01) { ctx.fillStyle = `rgb(223 230 230 / ${bgA})`; ctx.fillRect(0, 0, w, h); }
    ctx.font = `${chh * 0.92}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textBaseline = 'top';
    const fg = '#dfe6e6', warm = '#f2c46b';
    const shimmer = Math.floor(bar) % 2; // glyphs shift one step on alternate beats
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4, r = img[i], g = img[i + 1], bl = img[i + 2];
      const lum = (r * 0.3 + g * 0.59 + bl * 0.11) / 255;
      if (lum < 0.04) continue;
      // phosphor: each lit cell glows faintly behind its glyph
      ctx.fillStyle = r - bl > 40 ? `rgb(242 196 107 / ${lum * 0.22})` : `rgb(150 190 190 / ${lum * 0.22})`;
      ctx.fillRect(x * cw, y * chh, cw, chh);
      ctx.fillStyle = r - bl > 40 ? warm : fg;
      const idx = Math.min(RAMP.length - 1, Math.floor(lum * RAMP.length) + ((x + y + shimmer) % 7 === 0 ? 1 : 0));
      ctx.fillText(RAMP[idx], x * cw, y * chh);
    }
    // a new phrase redraws the screen: a band of glyphs scrolls down
    const pu = f.pu ?? 0;
    if (ch > 0 && pu < 0.08) {
      const y0 = Math.floor((pu / 0.08) * rows * 1.3) - 4;
      for (let y = y0; y < y0 + 4; y++) for (let x = 0; x < cols; x++) {
        if (rnd(x + y * 131, f.ph ?? 0) < 0.6) { ctx.fillStyle = y === y0 + 3 ? warm : fg; ctx.fillText(RAMP[1 + Math.floor(rnd(x, y) * (RAMP.length - 1))], x * cw, y * chh); }
      }
    }
    ctx.fillStyle = fg;
    const top = Math.ceil(h * 0.12 / chh) + 1;
    lines.forEach((l, n) => ctx.fillText(l, cw * 2, chh * (top + n)));
    if (beat > 0.4) ctx.fillRect(cw * 2, chh * (top + lines.length), cw, chh * 0.9); // the cursor blinks on the beat
  },
};
