// Fais rien (Petit Biscuit Remix) — the pleasure of doing nothing at all.
// STYLE: French New Wave black and white. Handheld, jump cuts on the bar, a
// hard sun, the sea flat and bright, an intertitle card between chapters.
// STORY: the ronin drives to a seaside town with nowhere to be, parks, lets a
// coffee go cold, photographs nothing in particular, wanders the sea wall. The
// wind takes the hat; chasing it leads to a bandstand where a song is playing.
// The ronin dances on the promenade for no one, then for the few who stop and
// join in, and ends lying on the hood watching the water.
//   0 the town from the hill (title)   1 the coast road: wheel, side, behind
//   2 parking by the lamps              3 the café: cup, spoon, passers-by
//   4 a photograph of nothing           5 the sea wall, walking in jump cuts
//   6 the wind takes the hat            7 the bandstand, feet start tapping
//   8 a dance for no one (climax)       9 others stop and join (climax)
//   10 on the hood, the sea, Fin
// Inside each chapter the camera cuts on the music between three or four
// framings; every bar the handheld frame jumps, every beat something lands.
import { rnd, walker, suv, dancer, shooter, smooth, lerp, cut, every, bounce, clamp, TAU } from '../kit.js';

const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.77, 0.87];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 4, 16];
const HEAT = [0.3, 0.4, 0.45, 0.45, 0.55, 0.6, 0.75, 0.8, 1, 1, 0.35];
const W = '#f2f0ea', G1 = '#b8b6b0', G2 = '#76746f', G3 = '#3a3936', K = '#0d0d0c';

const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 0.99) - 0.004, text });

export default {
  kind: '2d',
  look: { fg: '#f4f2ec', accent: '#ffffff', scrim: '#161615' },
  style: { fps: 12, overlay: 'grain', grade: 'grayscale(1) contrast(1.15)', type: 'serif', kick: 0.4 },
  acts: [
    act(1, 'No plan today. That is the plan.'),
    act(2, 'Park where the road runs out. Stay a while.'),
    act(3, 'Let the coffee go cold. Watch who walks by.'),
    act(4, 'A picture of nothing in particular.'),
    act(5, 'Walk somewhere. Forget why. Keep walking.'),
    act(6, 'The wind wants the hat. Fine. Follow it.'),
    act(7, 'Somewhere close, a song is playing.'),
    act(8, 'Nobody is watching. Dance anyway.'),
    act(9, 'A few people stop. Then they start moving too.'),
    act(10, 'An afternoon spent on nothing is not wasted.'),
  ],
  draw(ctx, w, h, f) {
    const { t, p, bar, n, beat, down, len, bpm } = f;
    const E = f.energy ?? 0.75;
    const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
    const run = every(f, CAD[shot]), heat = HEAT[shot];
    const v = run.i, bob = bounce(f), side = n % 2 ? 1 : -1;

    ctx.fillStyle = K;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    // handheld: drift all the time, jump on every bar, a nod on every beat,
    // a push on the downbeat, and the frame slides in when the angle changes
    const jump = Math.floor(bar / 4);
    ctx.translate(w / 2, h / 2);
    const z = 1 + 0.035 * down * E * heat + (rnd(jump, 6) - 0.5) * 0.04 + (v % 2 ? run.u : 1 - run.u) * 0.07;
    ctx.scale(z, z);
    ctx.translate(-w / 2, -h / 2);
    ctx.translate(
      Math.sin(t * 0.7) * m * 0.008 + (run.u - 0.5) * w * 0.05 * (rnd(v, 12) > 0.5 ? 1 : -1) + (rnd(jump, 3) - 0.5) * m * 0.03 + (rnd(v, 11) > 0.5 ? 1 : -1) * w * 0.18 * run.hit * heat,
      Math.cos(t * 0.9) * m * 0.005 + beat * m * 0.006 * E * heat,
    );

    const sky = (top = W, low = G1) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, top);
      g.addColorStop(1, low);
      ctx.fillStyle = g;
      ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);
      // long flat clouds, always crossing
      ctx.fillStyle = 'rgba(150,148,142,0.35)';
      for (let k = 0; k < 4; k++) {
        const x = ((rnd(k, 21) * 1.6 + t * 0.035 * (0.6 + rnd(k, 22))) % 1.6) * w - w * 0.3;
        ctx.beginPath();
        ctx.ellipse(x, h * (0.06 + 0.2 * rnd(k, 23)), w * (0.08 + 0.08 * rnd(k, 24)), h * 0.025, 0, 0, TAU);
        ctx.fill();
      }
    };
    const sun = (x, y, r) => {
      ctx.fillStyle = W;
      ctx.beginPath();
      ctx.arc(x, y, r * (1 + 0.04 * beat * heat), 0, TAU);
      ctx.fill();
    };
    // the sea: its glitter re-scatters on every beat
    const sea = (y, glitter = 1, drift = 0.02) => {
      ctx.fillStyle = G2;
      ctx.fillRect(-w * 0.2, y, w * 1.4, h * 1.3);
      for (let k = 0; k < 70; k++) {
        const x = ((rnd(k, 1) * w * 1.4 + t * m * drift * (0.5 + rnd(k, 2))) % (w * 1.4)) - w * 0.2;
        const yy = y + (rnd(k, 4) ** 2) * (h * 1.1 - y);
        ctx.fillStyle = `rgba(255,255,255,${(0.25 + 0.75 * rnd(k, n)) * glitter * (0.55 + 0.45 * beat)})`;
        ctx.fillRect(x, yy, m * (0.01 + 0.03 * rnd(k, 5)), 1.5);
      }
    };
    const ground = (y, c = G1, line = K) => {
      ctx.fillStyle = c;
      ctx.fillRect(-w * 0.2, y, w * 1.4, h * 1.3);
      ctx.fillStyle = line;
      ctx.fillRect(-w * 0.2, y, w * 1.4, h * 0.008);
    };
    // gulls beat their wings on the beat
    const gulls = (count, y0, s = 1) => {
      ctx.strokeStyle = K;
      ctx.lineWidth = m * 0.004 * s;
      for (let k = 0; k < count; k++) {
        const gx = ((k * 0.23 + t * 0.03 * (1 + rnd(k, 2))) % 1.3 - 0.15) * w, gy = h * (y0 + 0.08 * Math.sin(t * 0.8 + k));
        const lift = m * 0.016 * s * (0.3 + bob);
        ctx.beginPath();
        ctx.moveTo(gx - m * 0.022 * s, gy - lift * 0.4);
        ctx.quadraticCurveTo(gx - m * 0.01 * s, gy - lift, gx, gy);
        ctx.quadraticCurveTo(gx + m * 0.01 * s, gy - lift, gx + m * 0.022 * s, gy - lift * 0.4);
        ctx.stroke();
      }
    };
    // the ronin walking: one step per beat
    const walk = (x, y, s, c = K) => {
      ctx.save();
      ctx.translate(x, y - bob * s * 0.18);
      ctx.rotate(side * 0.05);
      walker(ctx, 0, 0, s, c);
      ctx.restore();
    };
    // without the hat: a round head, hair blown
    const bare = (x, y, s, c = K, lean = 0) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lean);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-0.3 * s, -2.5 * s);
      ctx.lineTo(0.3 * s, -2.5 * s);
      ctx.lineTo(0.62 * s, 0);
      ctx.lineTo(-0.62 * s, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -2.85 * s, 0.36 * s, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    const hat = (x, y, s, rot = 0, c = K) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-0.95 * s, 0.3 * s);
      ctx.lineTo(0, -0.35 * s);
      ctx.lineTo(0.95 * s, 0.3 * s);
      ctx.fill();
      ctx.restore();
    };
    // a straw hat seen from straight above: a disc, its crown, a shadow
    const top = (x, y, s, c) => {
      ctx.fillStyle = 'rgba(13,13,12,0.25)';
      ctx.beginPath();
      ctx.arc(x + s * 0.25, y + s * 0.25, s, 0, TAU);
      ctx.fill();
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = G1;
      ctx.lineWidth = Math.max(1, s * 0.08);
      ctx.beginPath();
      ctx.arc(x, y, s * 0.35, 0, TAU);
      ctx.stroke();
    };
    const town = (y0, k0 = 0) => {
      for (let k = 0; k < 28; k++) {
        const x = k * w * 0.05 - w * 0.12, bh = h * (0.12 + 0.18 * rnd(k + k0, 7)), y = h * (y0 + 0.1 * rnd(k + k0, 8));
        ctx.fillStyle = k % 3 ? G3 : K;
        ctx.fillRect(x, y - bh * 0.4, w * 0.052, h);
        ctx.beginPath();
        ctx.moveTo(x - w * 0.004, y - bh * 0.4);
        ctx.lineTo(x + w * 0.026, y - bh * 0.4 - h * 0.05);
        ctx.lineTo(x + w * 0.056, y - bh * 0.4);
        ctx.fill();
        // windows wink on and off, one per beat
        ctx.fillStyle = W;
        if (rnd(k + k0, 9 + (k === n % 28 ? 1 : 0)) > 0.4) ctx.fillRect(x + w * 0.015, y - bh * 0.25, w * 0.008, h * 0.02);
      }
    };
    const lamps = (y, s = 1, scroll = 0) => {
      ctx.fillStyle = K;
      for (let k = -1; k < 6; k++) {
        const x = ((k * 0.3 + scroll) % 1.8 + 1.8) % 1.8 * w - w * 0.2;
        ctx.fillRect(x, y - h * 0.38 * s, m * 0.008 * s, h * 0.38 * s);
        ctx.beginPath();
        ctx.arc(x + m * 0.004, y - h * 0.38 * s, m * 0.018 * s, 0, TAU);
        ctx.fill();
      }
    };
    const promenade = (vy = 0.45, spin = 0) => {
      sky(W, G1);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.75);
      ctx.rotate(spin);
      ctx.translate(-w * 0.5, -h * 0.75);
      ctx.fillStyle = G1;
      ctx.beginPath();
      ctx.moveTo(-w * 0.4, h * 1.3);
      ctx.lineTo(w * 0.4, h * vy);
      ctx.lineTo(w * 0.62, h * vy);
      ctx.lineTo(w * 1.4, h * 1.3);
      ctx.fill();
      ctx.strokeStyle = G2;
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 12; k++) {
        const ph = (k + (bar % 1)) / 12; // the tiles run toward us a little on each beat
        const yy = h * vy + h * (1.3 - vy) * ph ** 1.7;
        ctx.beginPath();
        ctx.moveTo(-w * 0.4, yy);
        ctx.lineTo(w * 1.4, yy);
        ctx.stroke();
      }
      ctx.fillStyle = G3;
      ctx.fillRect(-w * 0.3, h * (vy - 0.09), w * 0.7, h * 0.1);
      ctx.fillRect(w * 0.62, h * (vy - 0.09), w * 0.7, h * 0.1);
      ctx.restore();
    };
    const pigeons = (count, y, scatter = 0) => {
      ctx.fillStyle = K;
      for (let k = 0; k < count; k++) {
        const fly = scatter * (0.5 + rnd(k, 3));
        const x = w * (0.1 + 0.8 * rnd(k, 1)) + fly * (rnd(k, 4) - 0.5) * w * 0.6, yy = y + h * 0.04 * rnd(k, 2) - fly * h * 0.5;
        const peck = (n + k) % 2 ? 0 : m * 0.004;
        ctx.beginPath();
        ctx.ellipse(x, yy, m * 0.016, m * 0.01, 0, 0, TAU);
        ctx.arc(x + m * 0.013, yy - m * 0.012 + peck, m * 0.006, 0, TAU);
        ctx.fill();
      }
    };

    // ---------- the chapters ----------
    if (shot === 0) {
      sky(W, '#dcdad4');
      if (v % 2 === 0) {
        // the town from the hill, the sea beyond
        sea(h * 0.42);
        sun(w * 0.78, h * 0.18, m * 0.06);
        gulls(3, 0.28, 0.8);
        town(0.62);
      } else {
        // close on the water and the sun
        sea(h * 0.55, 1.5, 0.05);
        sun(w * 0.3, h * 0.3, m * 0.12);
        gulls(4, 0.2, 1.4);
      }
    }

    if (shot === 1) {
      const view = v % 3;
      if (view === 0) {
        // through the ronin's own eyes: the windscreen, the wheel, the road
        sky();
        sea(h * 0.46, 1.2);
        ctx.fillStyle = G1;
        ctx.beginPath();
        ctx.moveTo(w * 0.44, h * 0.5);
        ctx.lineTo(w * 0.56, h * 0.5);
        ctx.lineTo(w * 1.2, h * 1.1);
        ctx.lineTo(-w * 0.2, h * 1.1);
        ctx.fill();
        for (let k = 0; k < 4; k++) {
          const zz = ((k / 4 + t * 0.9) % 1) ** 2; // the dashes rush past
          ctx.fillStyle = K;
          ctx.fillRect(w * 0.5 - zz * w * 0.02, h * (0.5 + zz * 0.5), m * (0.004 + zz * 0.012), h * 0.2 * zz);
        }
        // posts at the roadside rush out past the pillars
        for (let k = 0; k < 3; k++) {
          const zz = ((k / 3 + t * 0.7) % 1) ** 2.2;
          ctx.fillStyle = K;
          ctx.fillRect(w * (0.42 - zz * 0.7), h * (0.5 - zz * 0.45), m * (0.006 + zz * 0.06), h * zz * 0.6);
        }
        ctx.fillStyle = K;
        ctx.fillRect(-w * 0.2, h * 0.74, w * 1.4, h);
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 0.22);
        ctx.fillRect(w * 0.44, h * 0.02, w * 0.12, h * 0.07);
        ctx.fillStyle = G2;
        ctx.fillRect(w * 0.45, h * 0.03, w * 0.1, h * 0.05);
        ctx.save();
        ctx.translate(w * 0.36, h * 1.02);
        ctx.rotate(Math.sin(t * 0.8) * 0.08);
        ctx.strokeStyle = G3;
        ctx.lineWidth = m * 0.035;
        ctx.beginPath();
        ctx.arc(0, 0, m * 0.32, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.fillStyle = G1;
        for (const [k, a] of [[0, Math.PI * 1.22], [1, Math.PI * 1.78]]) {
          const tap = k ? beat * m * 0.02 : 0; // a finger drums the wheel on the beat
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * m * 0.32, Math.sin(a) * m * 0.32 - tap, m * 0.035, m * 0.05, a, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      } else if (view === 1) {
        // side on, the coast road scrolling past
        sky();
        sea(h * 0.5);
        lamps(h * 0.72, 0.8, -bar * 0.15);
        ground(h * 0.72, G1);
        suv(ctx, w * 0.45, h * 0.84 - bob * m * 0.005, m * 0.06, K, { glass: G2, spin: -bar * 2 });
      } else {
        // following behind: the road pours toward us, posts stream past, the SUV ahead
        sky();
        sea(h * 0.45, 0.9);
        ctx.fillStyle = G3;
        ctx.beginPath();
        ctx.moveTo(-w * 0.3, h * 1.2);
        ctx.lineTo(w * 0.48, h * 0.45);
        ctx.lineTo(w * 0.52, h * 0.45);
        ctx.lineTo(w * 1.3, h * 1.2);
        ctx.fill();
        for (let k = 0; k < 6; k++) {
          const zz = ((k / 6 + t * 0.6) % 1) ** 2.2;
          ctx.fillStyle = W;
          ctx.fillRect(w * 0.5 - m * 0.003 * (1 + 8 * zz), h * (0.45 + zz * 0.75), m * 0.006 * (1 + 8 * zz), h * 0.1 * zz);
          ctx.fillStyle = K;
          ctx.fillRect(w * (0.53 + zz * 0.75), h * (0.45 + zz * 0.5) - h * 0.25 * zz, m * (0.004 + 0.03 * zz), h * 0.25 * zz);
        }
        const s = m * lerp(0.05, 0.02, run.u), y0 = h * lerp(0.75, 0.6, run.u) - bob * s * 0.4;
        ctx.fillStyle = K;
        ctx.fillRect(w * 0.5 - s * 2, y0 - s * 3.6, s * 4, s * 3.2);
        ctx.fillRect(w * 0.5 - s * 1.6, y0 - s * 4.1, s * 3.2, s * 0.4);
        ctx.fillStyle = '#5a5955';
        ctx.fillRect(w * 0.5 - s * 1.5, y0 - s * 3.3, s * 3, s * 1.2);
        ctx.fillStyle = W;
        ctx.fillRect(w * 0.5 - s * 1.9, y0 - s * 1.4, s * 0.5, s * 0.3 * (0.6 + beat));
        ctx.fillRect(w * 0.5 + s * 1.4, y0 - s * 1.4, s * 0.5, s * 0.3 * (0.6 + beat));
      }
    }

    if (shot === 2) {
      const view = v % 3;
      if (view === 0) {
        // the front: the SUV rolls in and stops under the lamps
        sky();
        sea(h * 0.5);
        lamps(h * 0.66);
        ground(h * 0.66);
        const stop = smooth(0, 0.7, run.u);
        suv(ctx, lerp(-w * 0.25, w * 0.46, stop), h * 0.82, m * 0.05, K, { glass: G2, spin: stop * 30 });
        if (run.u > 0.75) walk(w * 0.46 + m * 0.32, h * 0.82, m * 0.05);
      } else if (view === 1) {
        // the door open, the ronin standing, stretching, looking out
        sky();
        sea(h * 0.48, 1.3);
        gulls(3, 0.22);
        ground(h * 0.78, G3, K);
        suv(ctx, w * 0.2, h * 0.95, m * 0.08, K, { glass: G2 });
        ctx.save();
        ctx.translate(w * 0.66, h * 0.9);
        ctx.rotate(Math.sin(bar * Math.PI * 0.5) * 0.08);
        walker(ctx, 0, 0, m * 0.08, K);
        ctx.restore();
      } else {
        // close on the hat brim from behind, the horizon level with it
        sky();
        sea(h * 0.55, 1.4, 0.04);
        sun(w * 0.75, h * 0.25, m * 0.05);
        ctx.save();
        ctx.translate(w * 0.38, h * 1.2 + bob * m * 0.01);
        walker(ctx, 0, 0, m * 0.2, K);
        ctx.restore();
      }
    }

    if (shot === 3) {
      const view = v % 4;
      // the street out of focus: people pass, one step per beat
      const street = (a = 1) => {
        sky(G1, G2);
        for (let k = 0; k < 7; k++) {
          const dir = k % 2 ? 1 : -1;
          const x = ((k * 0.18 + dir * (bar * 0.012 + rnd(k, 5))) % 1.3 + 1.3) % 1.3 * w - w * 0.15;
          ctx.fillStyle = `rgba(13,13,12,${(0.2 + 0.2 * rnd(k, 2)) * a})`;
          ctx.beginPath();
          ctx.ellipse(x, h * 0.5, m * 0.05, m * 0.16 - bounce(f) * m * 0.006, 0, 0, TAU);
          ctx.fill();
        }
      };
      const cup = (cx, cy, s, cool) => {
        ctx.fillStyle = G1;
        ctx.beginPath();
        ctx.ellipse(cx, cy + s * 1.2, s * 1.1, s * 0.35, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = W;
        ctx.fillRect(cx - s * 0.5, cy, s, s);
        ctx.fillStyle = K;
        ctx.beginPath();
        ctx.ellipse(cx, cy, s * 0.5, s * 0.14, 0, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - cool)})`;
        ctx.lineWidth = m * 0.004;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          for (let j = 0; j < 20; j++) ctx.lineTo(cx - s * 0.1 + k * s * 0.15 + Math.sin(t * 2 + j * 0.4 + k + beat) * s * 0.1, cy - s * 0.2 - j * s * 0.1);
          ctx.stroke();
        }
      };
      if (view === 0) {
        street();
        ctx.fillStyle = W;
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.84, w * 0.45, h * 0.16, 0, 0, TAU);
        ctx.fill();
        cup(w * 0.46, h * 0.66, m * 0.1, u);
        ctx.save();
        ctx.translate(w * 0.78, h * 0.88);
        ctx.rotate(-0.12 + bob * 0.03); // leaning back, nodding along
        walker(ctx, 0, 0, m * 0.11, K);
        ctx.restore();
      } else if (view === 1) {
        // POV: the ronin's own hand stirring, the spoon going round once a bar
        street(0.6);
        ctx.fillStyle = W;
        ctx.fillRect(-w * 0.2, h * 0.6, w * 1.4, h);
        cup(w * 0.5, h * 0.5, m * 0.24, u);
        const a = (bar / 4) * TAU;
        const sx = w * 0.5 + Math.cos(a) * m * 0.06, sy = h * 0.5 + Math.sin(a) * m * 0.015;
        ctx.strokeStyle = G2;
        ctx.lineWidth = m * 0.012;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + m * 0.25, sy - m * 0.3);
        ctx.stroke();
        ctx.fillStyle = G3;
        ctx.beginPath();
        ctx.ellipse(sx + m * 0.3, sy - m * 0.34, m * 0.07, m * 0.1, -0.7, 0, TAU);
        ctx.fill();
      } else if (view === 2) {
        // the street in focus: strangers cross, a cyclist, a dog
        sky(W, G1);
        town(0.5, 40);
        ground(h * 0.78);
        for (let k = 0; k < 4; k++) {
          const dir = k % 2 ? 1 : -1, x = ((rnd(k, 7) + dir * bar * 0.02) % 1.3 + 1.3) % 1.3 * w - w * 0.15;
          walk(x, h * 0.86, m * 0.045, k % 2 ? G3 : K);
        }
        ctx.strokeStyle = K;
        ctx.lineWidth = m * 0.006;
        const cx = ((bar * 0.05) % 1.4) * w - w * 0.2;
        for (const d of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(cx + d * m * 0.05, h * 0.84, m * 0.035, 0, TAU);
          ctx.stroke();
        }
      } else {
        // reverse: the ronin's face under the hat, eyes on the street, a slow blink on the bar
        street(0.8);
        ctx.save();
        ctx.translate(w * 0.5, h * 1.15);
        walker(ctx, 0, 0, m * 0.22, K);
        ctx.restore();
        ctx.fillStyle = W;
        const blink = down > 0.8 ? 0.2 : 1;
        ctx.fillRect(w * 0.47, h * 0.62, m * 0.02, m * 0.012 * blink);
        ctx.fillRect(w * 0.52, h * 0.62, m * 0.02, m * 0.012 * blink);
      }
    }

    if (shot === 4) {
      const view = v % 3, flash = run.i % 2 ? Math.exp(-6 * (bar % 4)) : beat * 0.5;
      if (view === 0) {
        sky();
        town(0.48, 80);
        ground(h * 0.8);
        pigeons(6, h * 0.84);
        shooter(ctx, w * 0.3, h * 0.9, m * 0.07, K, { dir: 1, flash });
      } else if (view === 1) {
        // through the viewfinder: a bench, a pigeon, the shutter on the bar
        sky();
        sea(h * 0.45);
        ground(h * 0.72);
        ctx.fillStyle = K;
        ctx.fillRect(w * 0.35, h * 0.62, w * 0.3, h * 0.03);
        ctx.fillRect(w * 0.37, h * 0.65, w * 0.01, h * 0.07);
        ctx.fillRect(w * 0.62, h * 0.65, w * 0.01, h * 0.07);
        pigeons(3, h * 0.74);
        ctx.fillStyle = K;
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 0.32, h * 1.4);
        ctx.fillRect(w * 0.88, -h * 0.2, w * 0.32, h * 1.4);
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 0.3);
        ctx.fillRect(-w * 0.2, h * 0.88, w * 1.4, h * 0.4);
        ctx.strokeStyle = W;
        ctx.lineWidth = 2;
        ctx.strokeRect(w * 0.48, h * 0.46, w * 0.04, h * 0.07);
        const shut = Math.exp(-8 * (bar % 4));
        ctx.fillStyle = K;
        ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.78 * shut);
      } else {
        // the print, held up against the sea: nothing in particular, perfectly
        sky();
        sea(h * 0.5, 1.2);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.52);
        ctx.rotate(-0.06 + Math.sin(t) * 0.02);
        ctx.fillStyle = W;
        ctx.fillRect(-m * 0.3, -m * 0.24, m * 0.6, m * 0.48);
        ctx.fillStyle = mix2(smooth(0, 0.6, run.u));
        ctx.fillRect(-m * 0.26, -m * 0.2, m * 0.52, m * 0.34);
        ctx.restore();
        ctx.fillStyle = G1;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 - m * 0.3, h * 0.6, m * 0.05, m * 0.07, 0.4, 0, TAU);
        ctx.fill();
      }
    }

    if (shot === 5) {
      const view = v % 4;
      if (view === 0 || view === 2) {
        // the sea wall, a long flat line; the ronin skips ahead on every bar
        sky();
        sea(h * 0.55, 1.2);
        gulls(5, 0.2);
        ctx.fillStyle = G3;
        ctx.fillRect(-w * 0.2, h * 0.7, w * 1.4, h * 0.05);
        ctx.fillStyle = K;
        ctx.fillRect(-w * 0.2, h * 0.75, w * 1.4, h);
        const x = view ? 1 - ((jump % 8) / 8) : (jump % 8) / 8;
        walk(w * (0.1 + 0.8 * x), h * 0.7, m * (view ? 0.07 : 0.045));
      } else if (view === 1) {
        // POV: own feet on the stones of the wall, one per beat
        sky(G1, G2);
        sea(h * 0.25, 0.8);
        ctx.fillStyle = G3;
        ctx.fillRect(-w * 0.2, h * 0.45, w * 1.4, h);
        ctx.strokeStyle = K;
        ctx.lineWidth = 2;
        for (let k = 0; k < 10; k++) {
          const yy = h * 0.45 + h * 0.6 * ((k + (bar % 1)) / 10) ** 1.5;
          ctx.beginPath();
          ctx.moveTo(-w * 0.2, yy);
          ctx.lineTo(w * 1.2, yy);
          ctx.stroke();
        }
        for (const d of [-1, 1]) {
          const fwd = (d === side ? 1 - bob : bob);
          ctx.fillStyle = K;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * 0.12, h * (0.72 + 0.14 * fwd), m * 0.06, m * 0.11, 0, 0, TAU);
          ctx.fill();
        }
      } else {
        // a gull close, keeping pace on the wind
        sky();
        sea(h * 0.7, 1);
        ctx.save();
        ctx.translate(w * 0.5, h * 0.4);
        ctx.scale(5, 5);
        ctx.translate(-w * 0.5, -h * 0.4);
        gulls(1, 0.4);
        ctx.restore();
        walk(w * 0.8, h * 0.72, m * 0.03);
      }
    }

    if (shot === 6) {
      // the wind: the hat lifts off and tumbles along the promenade, one bounce per beat
      const view = v % 3;
      const hop = bob * m * 0.08;
      if (view === 0) {
        sky();
        sea(h * 0.5, 1.1, 0.06);
        ground(h * 0.7);
        lamps(h * 0.7, 1, -bar * 0.05);
        const hx = ((run.u * 0.8 + 0.1)) * w;
        hat(hx, h * 0.68 - hop, m * 0.05, bar * Math.PI);
        bare(hx - w * 0.35 + run.u * w * 0.1, h * 0.86, m * 0.05, K, 0.2);
      } else if (view === 1) {
        // POV: running, a hand reaching, the hat always just ahead
        promenade(0.42);
        hat(w * 0.5 + Math.sin(bar * 0.9) * w * 0.1, h * 0.58 - hop * 0.6, m * 0.06, bar * Math.PI);
        ctx.fillStyle = G1;
        ctx.save();
        ctx.translate(w * 0.62, h * 1.05 - bob * m * 0.05);
        ctx.rotate(-0.5);
        ctx.fillStyle = K;
        ctx.fillRect(-m * 0.04, -m * 0.4, m * 0.08, m * 0.5);
        ctx.fillStyle = G1;
        ctx.beginPath();
        ctx.ellipse(0, -m * 0.42, m * 0.05, m * 0.065, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else {
        // high and wide: the long promenade, a small figure chasing a small hat
        sky(W, G1);
        sea(h * 0.3, 0.8);
        ground(h * 0.55, G1);
        pigeons(8, h * 0.7, smooth(0.3, 0.7, run.u));
        const hx = w * lerp(0.4, 0.9, run.u);
        hat(hx, h * 0.62 - hop * 0.3, m * 0.025, bar * Math.PI);
        bare(hx - w * 0.15, h * 0.66, m * 0.025, K, 0.25);
      }
    }

    if (shot === 7) {
      // the bandstand: the hat lands at its steps; the music, the feet start tapping
      const view = v % 3;
      const band = (x, y, s) => {
        ctx.fillStyle = K;
        ctx.beginPath();
        ctx.moveTo(x - s * 1.3, y - s * 1.2);
        ctx.lineTo(x, y - s * 1.8);
        ctx.lineTo(x + s * 1.3, y - s * 1.2);
        ctx.fill();
        for (const d of [-1.1, -0.4, 0.4, 1.1]) ctx.fillRect(x + d * s - s * 0.03, y - s * 1.2, s * 0.06, s * 1.2);
        ctx.fillRect(x - s * 1.25, y - s * 0.1, s * 2.5, s * 0.15);
        for (let k = 0; k < 3; k++) {
          ctx.save();
          ctx.translate(x + (k - 1) * s * 0.55, y - s * 0.1 - ((n + k) % 2 ? bob : 1 - bob) * s * 0.05);
          walker(ctx, 0, 0, s * 0.18, G3);
          ctx.restore();
        }
      };
      if (view === 0) {
        sky();
        sea(h * 0.5);
        ground(h * 0.74);
        band(w * 0.55, h * 0.74, m * 0.3);
        hat(w * 0.25, h * 0.78, m * 0.035);
        bare(w * 0.15, h * 0.88, m * 0.05, K, Math.sin(bar * Math.PI) * 0.1);
      } else if (view === 1) {
        // POV: own feet beside the hat, tapping on the beat
        promenade(0.3);
        hat(w * 0.3, h * 0.66, m * 0.08);
        for (const d of [-1, 1]) {
          const lift = d > 0 ? Math.exp(-6 * (bar % 1)) : Math.exp(-6 * ((bar + 0.5) % 1));
          ctx.fillStyle = K;
          ctx.beginPath();
          ctx.ellipse(w * 0.55 + d * m * 0.13, h * 0.82 - lift * m * 0.05, m * 0.065, m * 0.12, 0, 0, TAU);
          ctx.fill();
        }
      } else {
        // the hat back on, rings of sound off the bandstand on every beat
        sky();
        sea(h * 0.55);
        ground(h * 0.8);
        band(w * 0.7, h * 0.8, m * 0.2);
        ctx.strokeStyle = G2;
        ctx.lineWidth = m * 0.005;
        for (let k = 0; k < 3; k++) {
          const r = ((bar + k) % 3) / 3;
          ctx.globalAlpha = 1 - r;
          ctx.beginPath();
          ctx.arc(w * 0.7, h * 0.6, m * (0.1 + r * 0.5), Math.PI * 0.9, Math.PI * 1.4);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(w * 0.28, h * 0.98);
        ctx.rotate(Math.sin(bar * Math.PI) * 0.08);
        walker(ctx, 0, 0, m * 0.12, K);
        ctx.restore();
      }
    }

    if (shot === 8 || shot === 9) {
      // the dance; then, in the second half, others stop and join in
      const view = v % 4, join = shot === 9;
      if (view === 0) {
        promenade(0.45);
        dancer(ctx, w * 0.5, h * 0.84, m * 0.09, K, bar);
        if (join) for (let k = 0; k < 4; k++) dancer(ctx, w * (0.15 + k * 0.23 + (k > 1 ? 0.1 : 0)), h * 0.66, m * 0.04, G3, bar + k * 0.5);
        else pigeons(5, h * 0.84, down * 0.4);
      } else if (view === 1) {
        // low angle against the sun, the sea glittering hard
        sky(W, W);
        sun(w * 0.5, h * 0.45, m * 0.3);
        sea(h * 0.72, 1.6, 0.05);
        dancer(ctx, w * 0.5, h * 0.98, m * 0.16, K, bar);
      } else if (view === 2) {
        // POV: own feet on the tiles, the floor turning under them
        promenade(0.2, Math.sin(bar * Math.PI * 0.25) * 0.25);
        for (const d of [-1, 1]) {
          const lift = Math.exp(-5 * ((bar + (d > 0 ? 0 : 0.5)) % 1));
          ctx.fillStyle = K;
          ctx.beginPath();
          ctx.ellipse(w * 0.5 + d * m * (0.13 + 0.05 * bob), h * 0.8 - lift * m * 0.08, m * 0.07, m * 0.12, d * 0.3 * lift, 0, TAU);
          ctx.fill();
        }
        if (join) for (let k = 0; k < 3; k++) dancer(ctx, w * (0.2 + k * 0.3), h * 0.4, m * 0.05, G3, bar + k);
      } else {
        // overhead, spinning: the ronin a small hat on the tiles, pigeons bursting away on the bar
        ctx.save();
        ctx.translate(w * 0.5, h * 0.5);
        ctx.rotate(bar * 0.2);
        ctx.fillStyle = G1;
        ctx.fillRect(-w, -w, w * 2, w * 2);
        ctx.strokeStyle = G2;
        for (let k = -10; k <= 10; k++) {
          ctx.beginPath();
          ctx.moveTo(k * m * 0.1, -w);
          ctx.lineTo(k * m * 0.1, w);
          ctx.moveTo(-w, k * m * 0.1);
          ctx.lineTo(w, k * m * 0.1);
          ctx.stroke();
        }
        const ring = join ? 6 : 0;
        for (let k = 0; k < ring; k++) {
          const a = (k / ring) * TAU - bar * 0.4;
          top(Math.cos(a) * m * 0.3, Math.sin(a) * m * 0.3, m * 0.05 * (1 + 0.15 * bob), G3);
        }
        top(0, 0, m * 0.09 * (1 + 0.2 * beat), K);
        ctx.restore();
        pigeons(7, h * 0.5, 0.2 + down);
      }
    }

    if (shot === 10) {
      // on the hood of the SUV, the sea all the way out; then Fin
      const view = v % 3;
      if (view === 0) {
        sky();
        sea(h * 0.46, 1.4);
        sun(w * 0.8, h * 0.2, m * 0.05);
        ctx.fillStyle = G3;
        ctx.fillRect(-w * 0.2, h * 0.78, w * 1.4, h);
        suv(ctx, w * 0.42, h * 0.9, m * 0.07, K, { glass: G2 });
        ctx.save();
        ctx.translate(w * 0.42 + m * 0.07 * 4.3, h * 0.9 - m * 0.07 * 2.35 - bob * m * 0.003);
        ctx.rotate(-1.5);
        walker(ctx, 0, 0, m * 0.05, G1);
        ctx.restore();
      } else if (view === 1) {
        // POV lying back: the sky, the brim of the hat, gulls crossing
        sky(W, G1);
        ctx.fillStyle = 'rgba(118,116,111,0.45)';
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          ctx.ellipse(((rnd(k, 31) + t * 0.06) % 1.6) * w - w * 0.3, h * (0.2 + 0.2 * k), w * 0.22, h * 0.06, 0, 0, TAU);
          ctx.fill();
        }
        gulls(4, 0.35, 1.2);
        gulls(2, 0.15, 2.2);
        hat(w * (0.5 + 0.08 * Math.sin(t * 0.5)), h * 1.05 + Math.sin(t * 0.6) * m * 0.05, m * 0.6, Math.sin(t * 0.4) * 0.12, K);
      } else {
        // past the boots crossed on the bonnet: the water close, a boat crossing
        sky();
        sea(h * 0.3, 1.6, 0.03);
        const bx = ((t * 0.02) % 1.4) * w - w * 0.2;
        ctx.fillStyle = K;
        ctx.beginPath();
        ctx.moveTo(bx - m * 0.06, h * 0.3);
        ctx.lineTo(bx + m * 0.06, h * 0.3);
        ctx.lineTo(bx + m * 0.04, h * 0.32);
        ctx.lineTo(bx - m * 0.04, h * 0.32);
        ctx.fill();
        ctx.fillRect(bx - m * 0.003, h * 0.3 - m * 0.07, m * 0.006, m * 0.07);
        ctx.fillStyle = G3;
        ctx.fillRect(-w * 0.2, h * 0.82, w * 1.4, h);
        for (const d of [0, 1]) {
          ctx.save();
          ctx.translate(w * (0.42 + d * 0.12), h * 0.86);
          ctx.rotate(-0.4 + (d ? Math.sin(bar * Math.PI) * 0.12 : 0)); // one foot keeps time
          ctx.fillStyle = K;
          ctx.beginPath();
          ctx.ellipse(0, 0, m * 0.06, m * 0.12, 0, 0, TAU);
          ctx.fill();
          ctx.restore();
        }
      }
      const fin = smooth(0.84, 0.94, u);
      if (fin > 0) {
        ctx.fillStyle = `rgba(13,13,12,${fin * 0.82})`;
        ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);
        ctx.fillStyle = `rgba(242,240,234,${fin})`;
        ctx.font = `italic 600 ${m * 0.09}px "Shippori Mincho", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('Fin', w * 0.5, h * 0.48);
      }
    }
    ctx.restore();

    // the climax gets a soft flash on each phrase, never more than once a bar
    if ((shot === 8 || shot === 9) && n % 16 === 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.4 * down})`;
      ctx.fillRect(0, 0, w, h);
    }
    // an intertitle card for the first beat and a half of each chapter
    const beatP = 60 / (bpm || 117.5) / (len || 228);
    if (shot > 0 && p - MARKS[shot] < beatP * 1.5) {
      ctx.fillStyle = K;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = W;
      ctx.font = `600 ${m * 0.05}px "Shippori Mincho", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][shot], w * 0.5, h * 0.52);
    }
    void clamp;
  },
};

// the print coming up in the tray: grey to a scene
function mix2(x) {
  const c = Math.round(lerp(200, 90, x));
  return `rgb(${c},${c},${c - 3})`;
}
