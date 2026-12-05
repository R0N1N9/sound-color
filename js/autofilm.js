// The stand-in film: any track without a film of its own in js/tracks/ gets
// one assembled here, on the spot, from what is known about it: its world
// (js/worlds.js), its cover colours, tempo and energy, and the value it is
// tied to. Six shots across the whole song, the same journey every time, but the style, the
// landscape, the colours, the weather and the subtitles change per song.
// A new song added to the playlist gets one without anyone writing code.
// To replace it with a real film, add js/tracks/<spotify id>.js and list it
// in js/tracks/index.js.
import { scenes, rnd, clamp, mix, walker } from './scenes.js';
import { TAU, smooth, lerp, cut, suv, dancer, shooter } from './kit.js';

const MARKS = [0, 0.05, 0.24, 0.43, 0.62, 0.81];

const STYLES = [
  { overlay: 'grain', type: 'serif' },
  { fps: 8, overlay: 'paper', grade: 'sepia(0.2)', type: 'hand' },
  { fps: 12, overlay: 'halftone', type: 'sans' },
  { fps: 12, overlay: 'glass', grade: 'saturate(1.15)', type: 'serif' },
  { pixel: 4, fps: 12, overlay: 'pixel', type: 'mono' },
  { overlay: 'vhs', grade: 'saturate(1.3)', type: 'sans' },
  { fps: 6, overlay: 'photocopy', grade: 'contrast(1.2) saturate(0.6)', type: 'mono' },
];

// subtitles: one line per shot, picked per song
const LINES = [
  ['Every song starts somewhere small.', 'It begins a long way off.', 'First, only the place.', 'Before anything happens: this.', 'You can see the whole road from here.'],
  ['Then you are in it.', 'One step, and it has you.', 'Closer. It was always about one person.', 'You carry less than you think.', 'Keep your own pace.'],
  ['The miles go by in time.', 'Count the markers. Lose count.', 'The road keeps its own rhythm.', 'Everything passes. You keep walking.', 'Somewhere in the middle, it gets easy.'],
  null, // the trial: chosen by how hard the song pushes
  null, // the sign: chosen by the value the song is tied to
  ['And then the road goes on.', 'You leave it a little different.', 'It ends where the next one starts.', 'Keep this one. Walk on.', 'Nothing left to do but carry it with you.'],
];
const TRIAL = {
  loud: ['It pushes back. Lean in.', 'Everything comes at once.', 'Head down. Through it.', 'The wind has an opinion. Ignore it.'],
  quiet: ['Sit with it a while.', 'Nothing to prove out here.', 'Let it get quiet.', 'Stay until the light settles.'],
};
const SIGN = {
  Independence: 'Nobody sent you. That is the point.',
  Adaptability: 'The road changed. So did you.',
  Resourcefulness: 'Use what is already in your hands.',
  Safety: 'Know where the exits are. Then rest.',
  Clarity: 'For a moment, everything is plain.',
  Mobility: 'Stay light enough to leave.',
  Flexibility: 'Bend first. Never break.',
  Variety: 'No two miles of this are alike.',
  Beauty: 'Stop. This is worth looking at.',
  Authenticity: 'No mask fits out here.',
};

const hash = (id) => {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

export function autoFilm({ id, scene, value, energy = 0.6 }) {
  const seed = hash(id || 'x');
  const pick = (list, n) => list[(seed >>> (n * 3)) % list.length];
  const world = scenes[scene] || scenes.moon;
  const loud = energy >= 0.62;
  const shape = seed % 3; // what stands along the road: peaks, posts or hills
  // how the ronin travels in this one: 0 on foot, 1 driving, 2 camping out of the SUV, 3 sitting beside it
  const mode = (seed >>> 9) % 4;
  // what the ronin does when the sign appears: 0 stands and looks, 1 photographs it, 2 dances under it
  const doing = (seed >>> 13) % 3;
  const texts = [
    pick(LINES[1], 1), pick(LINES[2], 2), pick(loud ? TRIAL.loud : TRIAL.quiet, 3),
    SIGN[value] || 'Something here is worth keeping.', pick(LINES[5], 5),
  ];

  return {
    kind: '2d',
    auto: true,
    style: STYLES[(seed >>> 5) % STYLES.length],
    acts: texts.map((text, n) => ({ at: MARKS[n + 1] + (n === 4 ? 0.02 : 0), until: (MARKS[n + 2] ?? 0.98) - 0.01, text })),
    draw(ctx, w, h, f) {
      const { t, p, beat, bar, pal, cover } = f;
      const m = Math.min(w, h), { i: shot, u } = cut(p, MARKS);
      const ground = h * 0.74;
      const dark = mix(pal.ink, '#000000', 0.5), glass = mix(pal.mid, pal.bg, 0.4), spin = t * (3 + energy * 6);
      const backdrop = (lift = 0) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, mix(pal.bg, pal.ink, 0.25 - lift * 0.25));
        g.addColorStop(0.75, mix(pal.bg, pal.mid, 0.55));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      const land = (y = ground) => {
        ctx.fillStyle = pal.ink;
        ctx.fillRect(0, y, w, h - y);
      };

      if (shot === 0 || shot === 5) {
        // the song's own world, wide: where it starts, and where it is left
        world(ctx, w, h, { ...f, p: shot ? 0.6 + 0.4 * u : 0.35 * u });
        if (shot === 5) {
          // the cover's colours settle over it like weather clearing
          const a = smooth(0.15, 0.8, u);
          cover.forEach((c, n) => {
            ctx.fillStyle = mix(c, c, 0, 0.5 * a * (1 - n / 8));
            ctx.fillRect(0, h * 0.05 * n * a, w, h * 0.05 * a + 1);
          });
        }
        return;
      }

      if (shot === 1) {
        // close on the walker, the song's sun behind them
        backdrop(u);
        const sx = w * 0.68, sy = h * (0.5 - 0.12 * u), R = m * 0.19;
        for (let n = 5; n >= 0; n--) {
          ctx.fillStyle = cover[n];
          ctx.beginPath();
          ctx.arc(sx, sy, R * (0.4 + n * 0.12) * (1 + 0.04 * beat), 0, TAU);
          ctx.fill();
        }
        land();
        const step = Math.sin(bar * Math.PI);
        for (let n = 0; n < 14; n++) {
          const x = ((rnd(n, seed) * w * 1.4 - t * m * 0.22) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * 0.2;
          ctx.fillStyle = mix(pal.ink, pal.mid, 0.5);
          ctx.fillRect(x, ground + h * (0.04 + rnd(n, 2) * 0.2), m * (0.05 + rnd(n, 3) * 0.1), 2);
        }
        if (mode === 1) {
          // behind the wheel: the SUV fills the frame, lamps on
          suv(ctx, w * 0.42, h * 0.9 + step * m * 0.004, m * 0.085, dark, { glass, lights: 1, spin });
        } else {
          if (mode) suv(ctx, w * 0.74, ground + h * 0.03, m * 0.028, dark, { glass, dir: -1, open: mode === 2 ? 1 : 0 });
          walker(ctx, w * 0.36, h * 0.96 + step * m * 0.006, m * 0.2, mix(pal.ink, '#000000', 0.4));
        }
      }

      if (shot === 2) {
        // tracking alongside: three layers of country slide past in time
        backdrop(0.5);
        for (let L = 0; L < 3; L++) {
          const depth = (L + 1) / 3, base = ground - h * 0.1 * (2 - L), gap = w * (0.16 + 0.1 * L);
          ctx.fillStyle = mix(pal.mid, pal.ink, 0.25 + 0.3 * L);
          const off = (t * m * 0.12 * depth * (0.6 + energy)) % gap;
          for (let n = -1; n < w / gap + 2; n++) {
            const idx = n + Math.floor((t * m * 0.12 * depth * (0.6 + energy)) / gap);
            const x = n * gap - off, s = m * (0.08 + 0.16 * rnd(idx, L + seed % 97)) * (0.5 + depth * 0.7);
            ctx.beginPath();
            if (shape === 0) { ctx.moveTo(x - s * 0.6, base + h * 0.3); ctx.lineTo(x, base - s); ctx.lineTo(x + s * 0.6, base + h * 0.3); }
            else if (shape === 1) ctx.rect(x - s * 0.12, base - s * 1.2, s * 0.24, s * 1.2 + h * 0.3);
            else ctx.ellipse(x, base + s * 0.2, s * 1.3, s * 0.8, 0, 0, TAU);
            ctx.fill();
            if (shape === 1) {
              // a lamp on each post, lit on the beat
              ctx.fillStyle = mix(cover[(idx % 6 + 6) % 6], pal.accent, 0.3, 0.5 + 0.5 * beat);
              ctx.fillRect(x - s * 0.3, base - s * 1.25, s * 0.6, s * 0.1);
              ctx.fillStyle = mix(pal.mid, pal.ink, 0.25 + 0.3 * L);
            }
          }
          ctx.fillRect(0, base + h * 0.06, w, h);
        }
        land(ground + h * 0.08);
        if (mode === 1 || mode === 2) suv(ctx, w * 0.5, ground + h * 0.09 + Math.sin(bar * Math.PI) * m * 0.002, m * 0.03, dark, { glass, lights: 1, spin });
        else walker(ctx, w * 0.5, ground + h * 0.09 + Math.sin(bar * Math.PI) * m * 0.004, m * 0.055, dark);
      }

      if (shot === 3 && loud) {
        // the trial, loud: the cover's colours come at the walker like weather
        backdrop(0);
        land();
        const lean = 0.18 + 0.05 * beat;
        for (let n = 0; n < 70; n++) {
          const sp = 0.5 + rnd(n, 1) * 1.2;
          const x = w * 1.2 - ((t * sp * w * 0.9 + rnd(n, 2) * w * 1.5) % (w * 1.5));
          const y = h * rnd(n, 3) * 0.95, len = m * (0.05 + 0.25 * rnd(n, 4)) * (0.6 + 0.4 * beat);
          ctx.strokeStyle = mix(cover[n % 6], pal.accent, 0.2, 0.75);
          ctx.lineWidth = m * (0.003 + 0.008 * rnd(n, 5));
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + len, y - len * 0.12);
          ctx.stroke();
        }
        if (mode === 1) {
          suv(ctx, w * 0.42, ground + beat * m * 0.003, m * 0.045, dark, { glass, lights: 1, spin });
        } else {
          if (mode) suv(ctx, w * 0.2, ground, m * 0.04, dark, { glass });
          ctx.save();
          ctx.translate(w * 0.46, ground);
          ctx.rotate(lean);
          walker(ctx, 0, 0, m * 0.08, dark);
          ctx.restore();
        }
      }

      if (shot === 3 && !loud) {
        // the trial, quiet: a small light, and staying beside it
        ctx.fillStyle = mix(pal.ink, pal.bg, 0.25);
        ctx.fillRect(0, 0, w, h);
        const fx = w * 0.56, fy = ground;
        for (let n = 5; n >= 0; n--) {
          ctx.fillStyle = mix(cover[n], pal.accent, 0.4, 0.1 + 0.05 * beat);
          ctx.beginPath();
          ctx.arc(fx, fy, m * (0.08 + n * 0.07) * (1 + 0.05 * Math.sin(t * 1.3 + n)), 0, TAU);
          ctx.fill();
        }
        land();
        for (let n = 0; n < 26; n++) {
          const life = (t * (0.12 + 0.2 * rnd(n, 1)) + rnd(n, 2)) % 1;
          ctx.fillStyle = mix(pal.accent, cover[n % 6], 0.5, 1 - life);
          ctx.beginPath();
          ctx.arc(fx + (rnd(n, 3) - 0.5) * m * 0.3 * life + Math.sin(t + n) * m * 0.01, fy - life * h * 0.5, m * 0.004, 0, TAU);
          ctx.fill();
        }
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.arc(fx, fy - m * 0.012, m * 0.014 * (1 + 0.25 * beat), 0, TAU);
        ctx.fill();
        // camp: the SUV parked by the fire, tailgate up, its windows catching the light
        if (mode) suv(ctx, fx - m * 0.52, fy, m * 0.05, '#000000', { glass: mix(pal.accent, pal.ink, 0.7), open: 1 });
        if (doing === 2) dancer(ctx, fx - m * 0.16, fy, m * 0.045, '#000000', bar / 2);
        else walker(ctx, fx - m * 0.16, fy, m * 0.045, '#000000');
      }

      if (shot === 4) {
        // the sign: the cover's six colours open into rings over the rise
        backdrop(1);
        const cx = w * 0.5, cy = h * 0.52, open = smooth(0, 0.7, u);
        for (let n = 0; n < 6; n++) {
          ctx.strokeStyle = cover[n];
          ctx.lineWidth = m * 0.028;
          ctx.lineCap = 'round';
          const r = m * (0.1 + n * 0.055) * (1 + 0.03 * beat), a0 = -TAU / 4 + t * 0.15 * (n % 2 ? 1 : -1) * (1 + n * 0.2);
          ctx.beginPath();
          ctx.arc(cx, cy, r, a0, a0 + TAU * clamp(open * 1.3 - n * 0.05));
          ctx.stroke();
        }
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.quadraticCurveTo(cx, h * lerp(0.62, 0.56, u), w, h);
        ctx.fill();
        if (mode) suv(ctx, cx - m * 0.22, h * lerp(0.835, 0.805, u), m * 0.032, '#000000', { glass: mix(pal.bg, pal.ink, 0.6), open: mode === 2 ? 1 : 0 });
        const fy = h * lerp(0.81, 0.78, u);
        if (doing === 1) {
          // the photographer: step back, frame it, wait, take it
          const click = (bar / 8) % 1, flash = Math.exp(-click * 14);
          shooter(ctx, cx + m * 0.3, fy + h * 0.035, m * 0.05, '#000000', { dir: -1, flash });
          const r = m * 0.42, c = m * 0.05;
          ctx.strokeStyle = mix(pal.fg, '#ffffff', 0.5, 0.5 + 0.5 * flash);
          ctx.lineWidth = Math.max(1.5, m * 0.004);
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            ctx.beginPath();
            ctx.moveTo(cx + sx * r, cy + sy * (r * 0.72 - c));
            ctx.lineTo(cx + sx * r, cy + sy * r * 0.72);
            ctx.lineTo(cx + sx * (r - c), cy + sy * r * 0.72);
            ctx.stroke();
          }
          if (flash > 0.5) {
            ctx.fillStyle = `rgba(255,255,255,${(flash - 0.5) * 0.9})`;
            ctx.fillRect(0, 0, w, h);
          }
        } else if (doing === 2) dancer(ctx, cx, fy, m * 0.05, '#000000', bar / 2);
        else walker(ctx, cx, fy, m * 0.035, '#000000');
      }
    },
  };
}
