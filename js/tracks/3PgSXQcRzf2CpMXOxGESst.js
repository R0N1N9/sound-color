// Tokyo Family Restaurant — warm nostalgia for a childhood heard from another room.
// STYLE: lo-fi pixel art, chunky pixels and soft teal light, drawn on eights.
// STORY: late, in the rain, the ronin drives into the city and pulls into an
// all-night family restaurant. Alone in the old booth, a small hand from long
// ago draws on the fogged window; then the table fills, one by one, with the
// people who used to sit there, talking over each other. The ronin raises the
// camera to keep it, and in the flashes the table is full, empty, full. At
// first light the sign switches off and the SUV leaves with one photograph.
//   0 the sign in the rain (title)       1 driving in: wipers, the city
//   2 the lot, the door, the chime        3 alone in the booth
//   4 a small hand draws on the glass     5 the table fills, one by one
//   6 everyone talking at once            7 the camera comes up
//   8 flash: full, empty, full (climax)   9 first light, leaving
// The booth and the lot are each drawn once in world space; the framings are
// camera moves over them, cut on the music.
import { rnd, mix, walker, suv, shooter, smooth, lerp, cut, every, bounce, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.6, 0.7, 0.82];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const HEAT = [0.3, 0.4, 0.45, 0.4, 0.5, 0.6, 0.75, 0.85, 1, 0.4];
const NIGHT = '#172525', TEAL = '#5dadc3', SOFT = '#629199', ROSE = '#cda7a6', CREAM = '#dcd1d2', DARK = '#0b1414';
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 0.99) - 0.004, text });

export default {
  kind: '2d',
  look: { fg: '#e9f4f4', accent: '#5dadc3', scrim: '#0b1414' },
  style: { pixel: 4, fps: 8, overlay: 'pixel', type: 'mono', kick: 0.6 },
  acts: [
    act(1, 'Late. Raining. One place still has its lights on.'),
    act(2, 'Open all night. It always was.'),
    act(3, 'The same booth. The same hum from the kitchen.'),
    act(4, 'Someone small used to draw on this window.'),
    act(5, 'One by one, the seats are not empty anymore.'),
    act(6, 'Everyone talking at once, the way it was.'),
    act(7, 'Keep one picture, before it goes.'),
    act(8, 'Full. Empty. Full again.'),
    act(9, 'You carry the warmth further than the room.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar, n, beat, down } = f;
    const E = f.energy ?? 0.64;
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const run = every(f, CAD[shot]), heat = HEAT[shot], v = run.i, bob = bounce(f);
    const flick = rnd(Math.floor(t * 8), 5) > 0.93 ? 0.4 : 1 - 0.25 * down; // the neon buzzes on the bar

    ctx.fillStyle = DARK;
    ctx.fillRect(0, 0, w, h);
    // a camera over a world drawn once: centre (cx, cy) in 0..1, zoom z; a slow
    // drift through each run, a nudge on the downbeat, a slide-in on each cut
    const cam = (cx, cy, z) => {
      const zz = z * (1 + 0.04 * run.u + 0.02 * down * E * heat);
      ctx.translate(w / 2 + (v % 2 ? 1 : -1) * w * 0.12 * run.hit * heat, h / 2 + beat * m * 0.004 * heat);
      ctx.scale(zz, zz);
      ctx.translate(-cx * w + (run.u - 0.5) * w * 0.04 / z, -cy * h);
    };

    const rain = (k = 90, a = 0.5) => {
      ctx.fillStyle = `rgba(150,210,220,${a})`;
      for (let j = 0; j < k; j++) {
        const x = rnd(j, 1) * w * 1.4 - w * 0.2, y = ((rnd(j, 2) + t * (0.9 + rnd(j, 3))) % 1) * h * 1.2 - h * 0.1;
        ctx.fillRect(x, y, 2, m * 0.03);
      }
    };
    const sign = (x, y, s, on = 1) => {
      ctx.fillStyle = DARK;
      ctx.fillRect(x - s * 0.06, y, s * 0.12, s * 1.6);
      ctx.fillStyle = mix(SOFT, TEAL, on);
      ctx.fillRect(x - s * 0.7, y - s * 0.7, s * 1.4, s * 0.7);
      ctx.fillStyle = mix(DARK, CREAM, on);
      // a bowl and chopsticks, no words
      ctx.fillRect(x - s * 0.25, y - s * 0.35, s * 0.5, s * 0.15);
      ctx.fillRect(x - s * 0.18, y - s * 0.2, s * 0.36, s * 0.08);
      ctx.fillRect(x + s * 0.05, y - s * 0.6, s * 0.04, s * 0.28);
      ctx.fillRect(x + s * 0.14, y - s * 0.6, s * 0.04, s * 0.28);
    };
    const nod = (x, y, s, c, k = 0) => {
      ctx.save();
      ctx.translate(x, y - ((n + k) % 2 ? bob : 0) * s * 0.12);
      ctx.rotate(Math.sin((bar + k) * Math.PI) * 0.03);
      walker(ctx, 0, 0, s, c);
      ctx.restore();
    };

    // the lot at night: the low restaurant, the sign, the puddle; the SUV at sx
    const lot = (sx, lights, dawn = 0, signOn = flick) => {
      const g = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      g.addColorStop(0, mix(NIGHT, '#8fb7c0', dawn));
      g.addColorStop(1, mix('#244040', '#e8c9c3', dawn));
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 2);
      ctx.fillStyle = mix(DARK, '#3d4c4c', dawn * 0.5);
      ctx.fillRect(-w, h * 0.72, w * 3, h);
      ctx.fillStyle = mix('#1f3333', '#516565', dawn * 0.6);
      ctx.fillRect(w * 0.08, h * 0.44, w * 0.6, h * 0.28);
      ctx.fillStyle = '#244040';
      ctx.fillRect(w * 0.06, h * 0.4, w * 0.64, h * 0.05);
      for (let k = 0; k < 6; k++) {
        // the windows warm and dim, one after another down the row, on the beat
        const lit = k === n % 6 ? 1 : 0.85;
        ctx.fillStyle = mix('#f2d9a8', ROSE, k % 2 ? 0.3 : 0, lit * (1 - dawn * 0.6));
        ctx.fillRect(w * (0.11 + k * 0.095), h * 0.5, w * 0.075, h * 0.12);
      }
      ctx.fillStyle = '#3c5555';
      ctx.fillRect(w * 0.6, h * 0.52, w * 0.05, h * 0.2);
      sign(w * 0.82, h * 0.3, m * 0.14, signOn);
      ctx.globalAlpha = 0.35 * signOn;
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = k % 2 ? TEAL : SOFT;
        ctx.fillRect(w * 0.72 + Math.sin(t * 3 + k) * m * 0.01, h * (0.78 + k * 0.012), w * 0.2, h * 0.008);
      }
      ctx.globalAlpha = 1;
      if (sx !== null) suv(ctx, sx, h * 0.86, m * 0.04, DARK, { glass: SOFT, lights, dir: -1, spin: -t * 4 * lights });
    };

    // inside: the booth. fam 0..1 brings the family in one by one; empty
    // hides them (the flash); lit is the laughter
    const booth = (fam = 0, lit = 0, empty = false) => {
      ctx.fillStyle = '#2a3d3d';
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = NIGHT;
      ctx.fillRect(w * 0.18, h * 0.08, w * 0.64, h * 0.42);
      sign(w * 0.7, h * 0.32, m * 0.06, flick);
      ctx.fillStyle = 'rgba(150,210,220,0.35)';
      for (let k = 0; k < 22; k++) {
        const x = w * (0.2 + 0.6 * rnd(k, 1)), y = h * 0.08 + ((rnd(k, 2) + t * 0.15 * (0.4 + rnd(k, 3))) % 1) * h * 0.42;
        ctx.fillRect(x, y, 3, m * 0.025);
      }
      ctx.fillStyle = '#3c5555';
      ctx.fillRect(w * 0.16, h * 0.06, w * 0.68, h * 0.02);
      ctx.fillRect(w * 0.16, h * 0.5, w * 0.68, h * 0.02);
      // the pendant swings a little to the beat
      const sw = Math.sin(bar * Math.PI) * 0.04;
      ctx.strokeStyle = '#111c1c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * (0.5 + sw), h * 0.18);
      ctx.stroke();
      ctx.fillStyle = '#f2d9a8';
      ctx.fillRect(w * (0.47 + sw), h * 0.18, w * 0.06, h * 0.03);
      const g = ctx.createRadialGradient(w * (0.5 + sw), h * 0.55, 0, w * 0.5, h * 0.55, m * 0.6);
      g.addColorStop(0, `rgba(255,220,170,${0.4 + 0.08 * beat * heat})`);
      g.addColorStop(1, 'rgba(255,220,170,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-w, -h, w * 3, h * 3);
      ctx.fillStyle = ROSE;
      ctx.fillRect(w * 0.02, h * 0.42, w * 0.18, h * 0.5);
      ctx.fillRect(w * 0.8, h * 0.42, w * 0.18, h * 0.5);
      ctx.fillStyle = CREAM;
      ctx.fillRect(w * 0.22, h * 0.66, w * 0.56, h * 0.06);
      ctx.fillStyle = '#8a7c7c';
      ctx.fillRect(w * 0.48, h * 0.72, w * 0.04, h * 0.28);
      const bowl = (x) => {
        ctx.fillStyle = '#f5ece9';
        ctx.fillRect(x, h * 0.61, w * 0.08, h * 0.05);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        for (let k = 0; k < 3; k++) ctx.fillRect(x + w * (0.02 + k * 0.02), h * (0.55 - ((bar * 0.25 + k * 0.3) % 1) * 0.08), 4, 6);
      };
      bowl(w * 0.3);
      // the family: a grandmother, a father, the small one beside the ronin
      const who = [
        [w * 0.88, h * 0.86, m * 0.075, mix(ROSE, '#5a4747', 0.5), 0.1],
        [w * 0.78, h * 0.86, m * 0.07, mix(SOFT, '#3a5555', 0.5), 0.35],
        [w * 0.27, h * 0.8, m * 0.035, mix(CREAM, '#6a6060', 0.4), 0.6],
        [w * 0.68, h * 0.84, m * 0.05, mix(TEAL, '#3a5555', 0.6), 0.85],
      ];
      if (!empty) {
        who.forEach(([x, y, s, c, at], k) => {
          const a = smooth(at, at + 0.12, fam);
          if (a <= 0) return;
          ctx.globalAlpha = 0.7 * a;
          nod(x, y, s, c, k);
          ctx.globalAlpha = 1;
          if (a > 0.9 && k < 2) bowl(w * (0.6 - k * 0.12));
        });
      }
      nod(w * 0.14, h * 0.86, m * 0.07, DARK);
      // laughter as little lights rising, a new scatter every beat
      for (let k = 0; k < 14 && !empty; k++) {
        const a = lit * (0.3 + 0.7 * beat) * rnd(k, n);
        if (a < 0.05) continue;
        ctx.fillStyle = `rgba(255,230,190,${a})`;
        ctx.fillRect(w * (0.3 + 0.55 * rnd(k, 7)), h * (0.3 + 0.25 * rnd(k, 8)) - (bar % 1) * h * 0.05, 6, 6);
      }
    };
    const viewfinder = (shut = 0) => {
      ctx.fillStyle = DARK;
      ctx.fillRect(0, 0, w * 0.12, h);
      ctx.fillRect(w * 0.88, 0, w * 0.12, h);
      ctx.fillRect(0, 0, w, h * 0.1);
      ctx.fillRect(0, h * 0.86, w, h * 0.14);
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 3;
      const c = m * 0.06;
      for (const [x, y, sx, sy] of [[w * 0.15, h * 0.14, 1, 1], [w * 0.85, h * 0.14, -1, 1], [w * 0.85, h * 0.82, -1, -1], [w * 0.15, h * 0.82, 1, -1]]) {
        ctx.beginPath();
        ctx.moveTo(x, y + sy * c);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * c, y);
        ctx.stroke();
      }
      ctx.strokeRect(w * 0.49, h * 0.47, w * 0.02, h * 0.04);
      ctx.fillStyle = CREAM;
      for (let k = 0; k < 5; k++) if (k <= n % 5) ctx.fillRect(w * (0.3 + k * 0.03), h * 0.9, w * 0.02, h * 0.02);
      if (shut > 0) {
        ctx.fillStyle = DARK;
        ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.76 * shut);
      }
    };

    ctx.save();
    if (shot === 0) {
      // the sign in the rain, slowly closer
      const view = v % 2;
      if (view) cam(0.82, 0.3, 2.4);
      else cam(0.5, 0.5, 1);
      lot(null, 0);
      rain(90);
    }

    if (shot === 1) {
      const view = v % 3;
      if (view === 0) {
        // POV: the wheel, the wipers sweeping on the beat, the city smeared in the glass
        ctx.fillStyle = NIGHT;
        ctx.fillRect(0, 0, w, h);
        for (let k = 0; k < 16; k++) {
          const x = ((rnd(k, 1) - t * 0.05 * (0.5 + rnd(k, 2))) % 1 + 1) % 1 * w;
          ctx.fillStyle = [TEAL, ROSE, '#f2d9a8', SOFT][k % 4];
          ctx.globalAlpha = 0.5;
          ctx.fillRect(x, h * (0.2 + 0.25 * rnd(k, 3)), m * 0.04, m * 0.04);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#244040';
        ctx.fillRect(0, h * 0.5, w, h * 0.2);
        rain(70, 0.4);
        const sweep = Math.abs(Math.sin(bar * Math.PI / 2));
        ctx.strokeStyle = DARK;
        ctx.lineWidth = m * 0.012;
        for (const bx of [0.3, 0.62]) {
          const a = Math.PI * (1 - sweep * 0.85);
          ctx.beginPath();
          ctx.moveTo(w * bx, h * 0.7);
          ctx.lineTo(w * bx + Math.cos(a) * m * 0.42, h * 0.7 - Math.sin(a) * m * 0.42);
          ctx.stroke();
        }
        ctx.fillStyle = DARK;
        ctx.fillRect(0, h * 0.7, w, h * 0.3);
        ctx.fillRect(0, 0, w, h * 0.06);
        ctx.strokeStyle = '#2c3b3b';
        ctx.lineWidth = m * 0.04;
        ctx.beginPath();
        ctx.arc(w * 0.36, h * 1.05, m * 0.3, Math.PI * 1.1 + Math.sin(t * 0.7) * 0.1, Math.PI * 1.9 + Math.sin(t * 0.7) * 0.1);
        ctx.stroke();
        ctx.fillStyle = TEAL;
        ctx.fillRect(w * 0.62, h * 0.82, w * 0.1, h * 0.05); // the dash clock, its colon on the beat
        ctx.fillStyle = DARK;
        if (beat > 0.5) ctx.fillRect(w * 0.665, h * 0.835, w * 0.01, h * 0.02);
      } else {
        // side on through the city: towers pass, the SUV holds the middle
        cam(view === 2 ? 0.4 : 0.5, view === 2 ? 0.7 : 0.5, view === 2 ? 1.5 : 1);
        ctx.fillStyle = NIGHT;
        ctx.fillRect(-w, -h, w * 3, h * 3);
        for (let k = 0; k < 14; k++) {
          const x = ((k * 0.11 - t * 0.12) % 1.5 + 1.5) % 1.5 * w - w * 0.25, th = h * (0.25 + 0.35 * rnd(k, 4));
          ctx.fillStyle = k % 2 ? '#1f3333' : '#244040';
          ctx.fillRect(x, h * 0.74 - th, w * 0.1, th);
          ctx.fillStyle = 'rgba(242,217,168,0.7)';
          for (let j = 0; j < 6; j++) if (rnd(k * 7 + j, n % 4) > 0.5) ctx.fillRect(x + w * 0.02 + (j % 2) * w * 0.04, h * 0.74 - th + h * 0.04 + Math.floor(j / 2) * h * 0.06, w * 0.02, h * 0.025);
        }
        ctx.fillStyle = DARK;
        ctx.fillRect(-w, h * 0.74, w * 3, h);
        ctx.fillStyle = SOFT;
        for (let k = 0; k < 8; k++) ctx.fillRect(((k * 0.2 - t * 0.5) % 1.6 + 1.6) % 1.6 * w - w * 0.3, h * 0.82, w * 0.06, 3);
        suv(ctx, w * 0.5, h * 0.8 - bob * 2, m * 0.05, DARK, { glass: SOFT, lights: 1, spin: -t * 8, dir: -1 });
        rain(110, 0.45);
      }
    }

    if (shot === 2) {
      const view = v % 3;
      if (view === 0) {
        cam(0.5, 0.5, 1);
        const stop = smooth(0, 0.6, run.u);
        lot(lerp(w * 1.2, w * 0.52, stop), 1 - smooth(0.6, 0.8, run.u));
        if (run.u > 0.7) nod(w * lerp(0.42, 0.62, smooth(0.7, 1, run.u)), h * 0.84, m * 0.04, DARK);
        rain(110);
      } else if (view === 1) {
        // close on the door: it opens, a chime swings on every beat, warm light falls out
        cam(0.625, 0.62, 3.2);
        lot(w * 0.52, 0);
        const open = smooth(0.1, 0.5, run.u);
        ctx.fillStyle = '#f2d9a8';
        ctx.fillRect(w * 0.6, h * 0.52, w * 0.05 * open, h * 0.2);
        const sw = Math.sin(bar * Math.PI) * 0.6;
        ctx.strokeStyle = CREAM;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.625, h * 0.52);
        ctx.lineTo(w * 0.625 + Math.sin(sw) * m * 0.02, h * 0.52 + Math.cos(sw) * m * 0.02);
        ctx.stroke();
        ctx.fillStyle = CREAM;
        ctx.fillRect(w * 0.622 + Math.sin(sw) * m * 0.02, h * 0.52 + Math.cos(sw) * m * 0.02, 4, 4);
        if (run.u > 0.4) nod(w * 0.6, h * 0.72, m * 0.02, DARK);
        rain(60, 0.3);
      } else {
        // the sign close, the rain in its light
        cam(0.82, 0.25, 2.6);
        lot(w * 0.52, 0);
        rain(130, 0.6);
      }
    }

    if (shot === 3) {
      const view = v % 4;
      if (view === 0) { cam(0.5, 0.5, 1); booth(); }
      else if (view === 1) { cam(0.17, 0.66, 2.6); booth(); }
      else if (view === 2) {
        // POV: chopsticks lift noodles out of the bowl, once a bar, steam on the beat
        ctx.fillStyle = CREAM;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b9aead';
        ctx.fillRect(0, 0, w, h * 0.2);
        ctx.fillStyle = '#f5ece9';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.62, m * 0.42, m * 0.2, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#c98f5a';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.6, m * 0.36, m * 0.15, 0, 0, TAU);
        ctx.fill();
        const lift = Math.sin(((bar % 4) / 4) * Math.PI);
        ctx.strokeStyle = '#f3e3a8';
        ctx.lineWidth = 3;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(w * (0.48 + k * 0.01), h * 0.6);
          ctx.lineTo(w * (0.5 + k * 0.01), h * (0.6 - lift * 0.3));
          ctx.stroke();
        }
        ctx.strokeStyle = '#5a3a2a';
        ctx.lineWidth = 5;
        for (const d of [0, 1]) {
          ctx.beginPath();
          ctx.moveTo(w * (0.5 + d * 0.03), h * (0.58 - lift * 0.3));
          ctx.lineTo(w * (0.85 + d * 0.03), h * (0.1 - lift * 0.1));
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        for (let k = 0; k < 6; k++) ctx.fillRect(w * (0.35 + k * 0.06), h * (0.45 - ((bar * 0.5 + k * 0.17) % 1) * 0.3), 6, 8);
      } else { cam(0.5, 0.25, 2); booth(); }
    }

    if (shot === 4) {
      // the window fogs; a small hand from long ago draws a face in it
      const view = v % 3;
      const draw = (k) => smooth(0, 1, k);
      if (view === 1) {
        // POV: close on the glass, the finger drawing a line per beat
        cam(0.5, 0.29, 3);
        booth();
        ctx.fillStyle = 'rgba(200,220,220,0.45)';
        ctx.fillRect(w * 0.18, h * 0.08, w * 0.64, h * 0.42);
        const strokes = Math.min(8, Math.floor(run.u * 8) + 1);
        ctx.strokeStyle = NIGHT;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const cx = w * 0.5, cy = h * 0.28, r = m * 0.07;
        for (let k = 0; k < strokes; k++) {
          if (k < 4) ctx.arc(cx, cy, r, (k / 4) * TAU, ((k + draw(k < strokes - 1 ? 1 : bar % 1)) / 4) * TAU);
          if (k === 4) { ctx.moveTo(cx - r * 0.4, cy - r * 0.2); ctx.lineTo(cx - r * 0.4, cy - r * 0.05); }
          if (k === 5) { ctx.moveTo(cx + r * 0.4, cy - r * 0.2); ctx.lineTo(cx + r * 0.4, cy - r * 0.05); }
          if (k >= 6) { ctx.moveTo(cx - r * 0.5, cy + r * 0.3); ctx.quadraticCurveTo(cx, cy + r * 0.8, cx + r * 0.5, cy + r * 0.3); }
        }
        ctx.stroke();
        ctx.fillStyle = mix(CREAM, '#6a6060', 0.3);
        ctx.fillRect(cx + Math.cos(bar * 1.3) * r, cy + r * 1.2, m * 0.03, m * 0.08);
      } else {
        cam(view ? 0.3 : 0.5, view ? 0.6 : 0.5, view ? 2.2 : 1);
        booth(0.6 * smooth(0.3, 1, u));
        ctx.fillStyle = 'rgba(200,220,220,0.25)';
        ctx.fillRect(w * 0.18, h * 0.08, w * 0.64, h * 0.42);
      }
    }

    if (shot === 5 || shot === 6) {
      // the table fills on the downbeats; then everyone at once
      const fam = shot === 5 ? 0.6 + 0.4 * smooth(0, 0.9, u) : 1, lit = shot === 5 ? u * 0.5 : 1;
      const view = v % 4;
      const frames = [[0.5, 0.5, 1], [0.8, 0.66, 2.2], [0.27, 0.66, 2.6], [0.5, 0.62, 1.6]];
      const [cx, cy, z] = frames[view];
      cam(cx, cy, z);
      booth(fam, lit);
      if (shot === 6 && view === 3) {
        // bowls passed hand to hand along the table, one hand-off per beat
        const k = n % 4, x = w * (0.3 + k * 0.12 + (bar % 1) * 0.12);
        ctx.fillStyle = '#f5ece9';
        ctx.fillRect(x, h * (0.6 - bob * 0.03), w * 0.06, h * 0.04);
      }
    }

    if (shot === 7) {
      const view = v % 3;
      if (view === 0) {
        cam(0.5, 0.5, 1);
        booth(1, 0.6);
        ctx.fillStyle = '#2a3d3d';
        ctx.fillRect(w * 0.06, h * 0.5, w * 0.14, h * 0.4);
        shooter(ctx, w * 0.14, h * 0.86, m * 0.07, DARK, { dir: 1, flash: 0 });
      } else if (view === 1) {
        // the lens close: the family in it, small and bright
        ctx.fillStyle = DARK;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1f2a2a';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * 0.38, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * 0.3, 0, TAU);
        ctx.clip();
        ctx.translate(w * 0.5 + Math.sin(t * 0.6) * m * 0.08, h * 0.5);
        ctx.scale(-0.6 - 0.15 * Math.sin(t * 0.4), 0.6 + 0.15 * Math.sin(t * 0.4));
        ctx.translate(-w * 0.5, -h * 0.5);
        booth(1, 1);
        ctx.restore();
        ctx.strokeStyle = SOFT;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, m * (0.3 + 0.02 * beat), 0, TAU);
        ctx.stroke();
        ctx.fillStyle = CREAM;
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU + t * 0.5; // the focus ring turning
          ctx.fillRect(w * 0.5 + Math.cos(a) * m * 0.34 - 2, h * 0.5 + Math.sin(a) * m * 0.34 - 2, 5, 5);
        }
      } else {
        // through the viewfinder, focusing: the frame breathes in and out of focus on the bar
        cam(0.55 + 0.12 * Math.sin(t * 0.35), 0.6, 1.3 + 0.15 * Math.sin(t * 0.5));
        booth(1, 1);
        ctx.restore();
        ctx.save();
        viewfinder();
      }
    }

    if (shot === 8) {
      // the climax: every flash shows the table empty; between them, full
      const view = v % 4, flash = Math.exp(-5 * (bar % 2));
      const empty = n % 2 === 0 && (bar % 1) < 0.45;
      if (view === 0) { cam(0.5, 0.5, 1); booth(1, 1, empty); }
      else if (view === 1) { cam(0.8, 0.66, 2.4); booth(1, 1, empty); }
      else if (view === 2) {
        cam(0.55, 0.6, 1.2);
        booth(1, 1, empty);
        ctx.restore();
        ctx.save();
        viewfinder(0.85 * Math.exp(-14 * (bar % 2)));
      } else {
        // the print slides out of the camera, the family coming up in it
        ctx.fillStyle = '#2a3d3d';
        ctx.fillRect(0, 0, w, h);
        const out = smooth(0, 0.7, run.u);
        ctx.save();
        ctx.translate(w * 0.5, h * (1.1 - out * 0.6));
        ctx.rotate(-0.05);
        ctx.fillStyle = CREAM;
        ctx.fillRect(-m * 0.36, -m * 0.3, m * 0.72, m * 0.62);
        ctx.beginPath();
        ctx.rect(-m * 0.32, -m * 0.26, m * 0.64, m * 0.46);
        ctx.clip();
        ctx.translate(-m * 0.32, -m * 0.26);
        ctx.scale((m * 0.64) / w, (m * 0.46) / h);
        booth(1, 0.5 * out);
        ctx.fillStyle = `rgba(220,209,210,${1 - out})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      ctx.restore();
      ctx.save();
      // the flash: soft, once every two beats at most, and only half white
      if (view < 2) {
        ctx.fillStyle = `rgba(255,250,240,${0.45 * flash * (n % 2 === 0 ? 1 : 0)})`;
        ctx.fillRect(0, 0, w, h);
      }
    }

    if (shot === 9) {
      // first light: the sign switches off, the SUV pulls away; POV with the photo on the dash
      const view = v % 3, dawn = smooth(0, 0.8, u);
      if (view === 1) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, mix(NIGHT, '#8fb7c0', dawn));
        g.addColorStop(1, mix('#244040', '#e8c9c3', dawn));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = mix(DARK, '#516565', dawn);
        ctx.beginPath();
        ctx.moveTo(w * 0.47, h * 0.5);
        ctx.lineTo(w * 0.53, h * 0.5);
        ctx.lineTo(w * 1.1, h);
        ctx.lineTo(-w * 0.1, h);
        ctx.fill();
        ctx.fillStyle = CREAM;
        for (let k = 0; k < 4; k++) {
          const z = ((k / 4 + t * 0.4) % 1) ** 2;
          ctx.fillRect(w * 0.5 - 2, h * (0.5 + z * 0.5), 4, h * 0.08 * z);
        }
        ctx.fillStyle = DARK;
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
        ctx.fillRect(0, 0, w, h * 0.06);
        // the photograph tucked in the dash, the small one in it waving on the beat
        ctx.fillStyle = CREAM;
        ctx.fillRect(w * 0.6, h * 0.6, m * 0.18, m * 0.14);
        ctx.fillStyle = '#2a3d3d';
        ctx.fillRect(w * 0.6 + 4, h * 0.6 + 4, m * 0.18 - 8, m * 0.1);
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = [ROSE, SOFT, CREAM, TEAL][k];
          ctx.fillRect(w * 0.6 + m * (0.02 + k * 0.04), h * 0.6 + m * 0.05 - (k === 2 ? bob * 3 : 0), m * 0.02, m * 0.05);
        }
        ctx.strokeStyle = '#2c3b3b';
        ctx.lineWidth = m * 0.04;
        ctx.beginPath();
        ctx.arc(w * 0.36, h * 1.05, m * 0.3, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      } else {
        cam(view ? 0.82 : 0.5, view ? 0.3 : 0.5, view ? 2.2 : 1);
        lot(lerp(w * 0.5, -w * 0.25, smooth(0.1, 0.9, run.u)), 1, dawn, 1 - smooth(0.3, 0.45, u));
        ctx.fillStyle = mix('#335555', CREAM, dawn);
        ctx.beginPath();
        ctx.arc(w * 0.2, h * (0.62 - 0.3 * dawn), m * 0.05 * (1 + 0.05 * beat), 0, TAU);
        ctx.fill();
        rain(50 * (1 - dawn), 0.3);
      }
    }
    ctx.restore();

    // a phrase turn is a soft dip to dark, like the tape skipping
    const ph = Math.exp(-6 * ((bar / 16) % 1) * 16);
    if (ph > 0.05 && shot !== 8) {
      ctx.fillStyle = `rgba(11,20,20,${0.5 * ph})`;
      ctx.fillRect(0, 0, w, h);
    }
  },
};
