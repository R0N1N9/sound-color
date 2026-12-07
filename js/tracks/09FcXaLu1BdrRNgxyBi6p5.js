// Meridian (Dave, Tiakola) — Jaga Jaga, film 2: the first weeks on the medication.
// STYLE: a long-exposure photograph of a city at night, drawn only in glowing
// lines on black. Buildings, signs, lamps and people are wireframe neon in warm
// orange, coral and peach with electric accents; everything that moves drags a
// light trail behind it. The man is the one solid thing: a black shape with a
// single dim outline that the lines disappear behind.
// STORY (over the whole song): he swallows the first pill and walks out into a
// city of neon. Street by street the colour drains out of it: the signs go
// grey-white behind him, the trails thin, the lights pass straight through him.
// People dance in a doorway; he stands among them and nothing reaches him. At
// the climax the whole city is lit and pounding on the beat, colourless, and he
// is the one dark, still shape in it. Then he walks on alone under grey lamps.
// Chapters:
//  0  title: the capsule turning beside a glass of water (insert)
//  1  the first one goes down (insert, close, first person, the empty glass)
//  2  out into the city, everything in colour, his own trail still behind him
//  3  street by street the signs go pale; colour only survives far ahead
//  4  the trails thin; cars and lights pass straight through him
//  5  a doorway, people dancing in pink and cyan
//  6  he stands among them; their colour goes too
//  7  walking on; the city speeds up as it whitens
//  8  climax: everything lit and moving on the beat, colourless; he is still
//  9  coda: alone under grey lamps
// 10  far behind him as he goes
// Each chapter cycles its own list of framings on the music (every 16/8/4
// beats): wide down the street, low on the road, side, overhead, close, sign
// inserts, and first person under the brim of his hat.
const MARKS = [0, 0.05, 0.13, 0.23, 0.33, 0.43, 0.53, 0.63, 0.72, 0.88, 0.95];
const CAD = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8, 16];
const SHOTS = [
  ['pill', 'pillclose'],
  ['pill', 'close', 'povpill', 'front', 'glass'],
  ['wide', 'front', 'pov', 'sign', 'side', 'low', 'close'],
  ['sign', 'close', 'wide', 'pov', 'top', 'side', 'front'],
  ['low', 'top', 'pov', 'close', 'wide', 'front', 'side'],
  ['doorwide', 'povdoor', 'among', 'feet', 'close', 'doorwide'],
  ['among', 'close', 'povdoor', 'feet', 'top', 'doorwide'],
  ['front', 'side', 'pov', 'wide', 'low', 'top', 'close', 'sign'],
  ['crane', 'close', 'pov', 'low', 'among', 'top', 'front', 'side', 'wide', 'feet'],
  ['wide', 'side', 'front', 'pov', 'top'],
  ['far'],
];
// where he is not walking (as p): the pill, the doorway, the climax
const STOPS = [[0, 0.13], [0.43, 0.63], [0.72, 0.88]];
const SPEED = 1.3; // units per second on foot
const L = 120; // the street repeats every L units; fog hides the seam

export default {
  kind: '3d',
  look: { fg: '#f6e9df', accent: '#e5a882', scrim: '#050404' },
  style: { kick: 0.7 },
  bloom: { strength: 1.05, radius: 0.7, threshold: 0.06 },
  acts: [
    { at: 0.05, until: 0.125, text: 'The first one goes down with a glass of water.' },
    { at: 0.13, until: 0.225, text: 'You walk out and the city is still in colour.' },
    { at: 0.23, until: 0.325, text: 'Street by street, the signs go pale.' },
    { at: 0.33, until: 0.425, text: 'Everything passes through you and leaves nothing.' },
    { at: 0.43, until: 0.525, text: 'People are dancing in a doorway.' },
    { at: 0.53, until: 0.625, text: 'You stand among them. Nothing reaches you.' },
    { at: 0.63, until: 0.715, text: 'The city gets faster. You do not.' },
    { at: 0.72, until: 0.875, text: 'Everything is lit, everything is moving, and the sound is off.' },
    { at: 0.88, until: 0.945, text: 'You walk on under grey lamps.' },
    { at: 0.95, until: 0.995, text: 'Those were the first weeks.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020202');
    scene.fog = new THREE.Fog(0x020202, 14, 58);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 200);
    scene.add(camera);

    const WARM = ['#b5724d', '#e5a882', '#a25735', '#ff8a4c', '#ff6f61', '#ffc49b'].map((h) => new THREE.Color(h));
    const ACC = ['#35e0ff', '#ff3d9a', '#ffe45e', '#7d6bff'].map((h) => new THREE.Color(h));
    const GREY = new THREE.Color('#c9c6c3');
    const lineMat = (o = {}) => new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
    const segs = (arr, mat, colors) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3));
      if (colors) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colors), 3));
      const l = new THREE.LineSegments(g, mat);
      l.frustumCulled = false;
      return l;
    };
    // a polyline (in the XY plane at z) pushed as segments
    const poly = (a, pts, closed = true, z = 0) => {
      for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        a.push(p[0], p[1], z, q[0], q[1], z);
      }
    };
    const ngon = (n, r, cx = 0, cy = 0, a0 = 0, sy = 1) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + (i / n) * TAU) * r, cy + Math.sin(a0 + (i / n) * TAU) * r * sy]);
    const wrap = (v, half = L / 2) => ((((v + half) % (half * 2)) + half * 2) % (half * 2)) - half;
    const setC = (mat, hue, sat, b) => mat.color.copy(hue).lerp(GREY, 1 - sat).multiplyScalar(b);
    const glowMap = kit.glow(THREE, '#ffffff', 1).material.map;
    const halo = (size) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      s.scale.set(size, size, 1);
      return s;
    };

    // ---- the street: wire buildings with lit windows, both sides ----
    const builds = [];
    for (const s of [-1, 1]) {
      let z = -L / 2, k = 0;
      while (z < L / 2 - 4) {
        const i = builds.length;
        const w = Math.min(5 + rnd(i, 11) * 5, L / 2 - z), h = 5 + rnd(i, 12) * 13, d = 5 + rnd(i, 13) * 3;
        const a = [], win = [];
        const x0 = 0, x1 = s * d, z0 = -w / 2 + 0.25, z1 = w / 2 - 0.25;
        // box edges
        for (const y of [0, h]) a.push(x0, y, z0, x0, y, z1, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
        for (const [x, zz] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) a.push(x, 0, zz, x, h, zz);
        // a ledge line or two, an antenna
        a.push(x0, 3.2, z0, x0, 3.2, z1);
        if (rnd(i, 14) > 0.5) a.push(s * d * 0.5, h, 0, s * d * 0.5, h + 2 + rnd(i, 15) * 3, 0);
        // windows on the street face: small rectangles, some of them
        const cols = Math.floor((w - 1) / 1.3), rows = Math.floor((h - 3.6) / 1.5);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          if (rnd(i * 97 + r * 13 + c, 16) > 0.42) continue;
          const wz = z0 + 0.5 + c * 1.3, wy = 3.8 + r * 1.5;
          win.push(0, wy, wz, 0, wy, wz + 0.8, 0, wy + 0.9, wz, 0, wy + 0.9, wz + 0.8, 0, wy, wz, 0, wy + 0.9, wz, 0, wy, wz + 0.8, 0, wy + 0.9, wz + 0.8);
        }
        const frame = segs(a, lineMat()), wins = segs(win.length ? win : [0, 0, 0, 0, 0, 0], lineMat());
        const g = new THREE.Group();
        g.add(frame, wins);
        g.position.x = s * 5.4;
        scene.add(g);
        builds.push({ g, frame, wins, base: z + w / 2, hue: [WARM[0], WARM[3], WARM[2], WARM[4]][(i + k) % 4], whue: WARM[3 + (i % 3)], i });
        z += w;
        k++;
      }
    }

    // ---- neon signs: line shapes, doubled so they read as tube ----
    const signs = [];
    const NS = 26;
    for (let i = 0; i < NS; i++) {
      const a = [], type = i % 6, sz = 0.8 + rnd(i, 21) * 0.6;
      const two = (pts, closed = true) => { poly(a, pts, closed); poly(a, pts.map(([x, y]) => [x * 0.9, y * 0.9]), closed); poly(a, pts, closed, 0.06); };
      if (type === 0) {
        two([[-1.2, -0.6], [1.2, -0.6], [1.2, 0.6], [-1.2, 0.6]]);
        poly(a, [[-0.9, -0.3], [-0.45, 0.3], [0, -0.3], [0.45, 0.3], [0.9, -0.3]], false);
      } else if (type === 1) {
        two(ngon(18, 1));
        poly(a, ngon(18, 0.55));
        poly(a, [[-0.3, 0], [0.3, 0]], false);
      } else if (type === 2) {
        two([[-0.35, 1.2], [0.35, 1.2], [0.35, -0.2], [0.8, -0.2], [0, -1.2], [-0.8, -0.2], [-0.35, -0.2]]);
      } else if (type === 3) {
        two([[-0.45, -1.7], [0.45, -1.7], [0.45, 1.7], [-0.45, 1.7]]);
        for (let k = 0; k < 4; k++) {
          const cy = 1.2 - k * 0.8;
          for (let j = 0; j < 3; j++) {
            const r1 = rnd(i * 31 + k * 7 + j, 22), r2 = rnd(i * 31 + k * 7 + j, 23);
            a.push(-0.28 + r1 * 0.3, cy + (r2 - 0.5) * 0.5, 0, 0.28 - r2 * 0.3, cy + (r1 - 0.5) * 0.5, 0);
          }
        }
      } else if (type === 4) {
        two([[-1, -0.8], [1, -0.8], [0, 1]]);
        poly(a, ngon(10, 0.25, 0, -0.25));
      } else {
        two([[-1.1, -0.9], [1.1, -0.9], [1.1, 0.9], [-1.1, 0.9]]);
        for (let k = 0; k < 5; k++) { const x = -0.8 + k * 0.4, hh = 0.2 + rnd(i * 5 + k, 24) * 1.2; a.push(x, -0.7, 0, x, -0.7 + hh, 0, x + 0.08, -0.7, 0, x + 0.08, -0.7 + hh, 0); }
      }
      const line = segs(a, lineMat());
      const s = i % 2 ? 1 : -1;
      const g = new THREE.Group();
      const hl = halo(5 * sz);
      g.add(line, hl);
      g.scale.setScalar(sz);
      // blade signs hang across the pavement; the others lie flat on the facade
      const flat = i % 4 >= 2;
      g.rotation.y = flat ? s * -Math.PI / 2 : 0;
      g.position.set(s * (flat ? 5.2 : 4.1), (type === 3 ? 4.6 : 3.6) + rnd(i, 25) * 4.5, 0);
      scene.add(g);
      const hue = i % 5 === 3 ? ACC[(i >> 1) % 4] : WARM[3 + (i % 3)];
      signs.push({ g, line, hl, base: -L / 2 + (i + 0.5) * (L / NS) + (rnd(i, 26) - 0.5) * 2, hue, s, sz });
    }

    // ---- street lamps: the only things left lit in the coda ----
    const lamps = [];
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1, a = [];
      a.push(0, 0, 0, 0, 4.4, 0, 0.05, 0, 0, 0.05, 4.4, 0, 0, 4.4, 0, -s * 0.9, 4.7, 0);
      poly(a, ngon(4, 0.22, -s * 0.9, 4.5).map(([x, y]) => [x, y]));
      const line = segs(a, lineMat());
      const hl = halo(3.4);
      hl.position.set(-s * 0.9, 4.5, 0);
      const g = new THREE.Group();
      g.add(line, hl);
      g.position.x = s * 3.1;
      scene.add(g);
      lamps.push({ g, line, hl, base: -L / 2 + i * 12 + 3 });
    }

    // ---- the road: kerbs, a dashed centre line (he walks it), paving joints ----
    const roadA = [];
    for (const x of [-2.7, 2.7, -2.78, 2.78]) roadA.push(x, 0, -64, x, 0, 64);
    for (let z = -64; z < 64; z += 4) {
      roadA.push(0, 0, z, 0, 0, z + 2);
      for (const s of [-1, 1]) { roadA.push(s * 2.78, 0, z, s * 5.4, 0, z); roadA.push(s * 2.78, 0, z + 2, s * 5.4, 0, z + 2); }
    }
    const road = segs(roadA, lineMat());
    scene.add(road);

    // ---- light trails: cars on the road, stray lights down the canyon ----
    const ST = [];
    for (let c = 0; c < 9; c++) {
      const dir = c % 2 ? 1 : -1, x = c === 0 ? 0 : dir * (0.9 + (c % 3) * 0.45), sp = 5 + rnd(c, 31) * 4, base = rnd(c, 32) * L;
      // two lamps and a roof line per car; red going away, warm white coming on
      for (const [dx, y] of [[-0.4, 0.38], [0.4, 0.38], [0, 0.95]]) ST.push({ x: x + dx, y, dir, sp, len: y > 0.5 ? 9 : 16, base, hue: dir < 0 ? WARM[4] : WARM[5], car: 1, k: c });
    }
    for (let i = 0; i < 44; i++) {
      const y = 1.2 + rnd(i, 33) * 10;
      ST.push({ x: (rnd(i, 34) - 0.5) * (y > 6 ? 22 : 9), y, dir: i % 2 ? 1 : -1, sp: 3 + rnd(i, 35) * 7, len: 5 + rnd(i, 36) * 9, base: rnd(i, 37) * L, hue: i % 4 === 0 ? ACC[i % 3] : WARM[3 + (i % 3)], car: 0, k: i });
    }
    const streaks = segs(new Float32Array(ST.length * 6), lineMat({ vertexColors: true }), new Float32Array(ST.length * 6));
    const stPos = streaks.geometry.attributes.position.array, stCol = streaks.geometry.attributes.color.array;
    const hdPos = new Float32Array(ST.length * 3), hdCol = new Float32Array(ST.length * 3);
    const hdGeo = new THREE.BufferGeometry();
    hdGeo.setAttribute('position', new THREE.BufferAttribute(hdPos, 3));
    hdGeo.setAttribute('color', new THREE.BufferAttribute(hdCol, 3));
    const heads = new THREE.Points(hdGeo, new THREE.PointsMaterial({ size: 0.45, map: kit.dot(THREE), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    heads.frustumCulled = false;
    scene.add(streaks, heads);

    // ---- line people: a pose is written into the buffer each frame, with two echoes behind ----
    const ECHO = 3;
    const makeFig = (hue, sd) => {
      const g = new THREE.Group(), parts = [];
      for (let k = 0; k < ECHO; k++) {
        const l = segs(new Float32Array(15 * 6), lineMat());
        g.add(l);
        parts.push({ l, arr: l.geometry.attributes.position.array });
      }
      scene.add(g);
      return { g, parts, hue, sd };
    };
    const J = { hip: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], hand: [[0, 0, 0], [0, 0, 0]], elbow: [[0, 0, 0], [0, 0, 0]], foot: [[0, 0, 0], [0, 0, 0]], knee: [[0, 0, 0], [0, 0, 0]] };
    const set = (v, x, y, z) => { v[0] = x; v[1] = y; v[2] = z; };
    const pose = (arr, dance, b, sd, amp) => {
      const hop = Math.abs(Math.sin(Math.PI * b));
      if (dance) {
        const y0 = -0.15 * amp * (1 - hop), sway = 0.16 * amp * Math.sin((Math.PI * b) / 2 + sd * 6), kind = Math.floor(sd * 3);
        set(J.hip, sway, 0.92 + y0, 0);
        set(J.neck, sway * 1.7, 1.46 + y0, 0.03);
        set(J.head, sway * 2, 1.63 + y0, 0.04);
        for (let s = 0; s < 2; s++) {
          const sg = s ? 1 : -1, ph = Math.PI * b + (kind === 1 && s ? Math.PI : 0) + sd * 3;
          const up = 0.5 + 0.5 * Math.sin(ph);
          set(J.hand[s], J.neck[0] + sg * (0.26 + (kind === 2 ? 0.32 : 0.12 * up)), J.neck[1] + lerp(-0.5, lerp(-0.2, 0.6, up), amp), 0.16);
          set(J.elbow[s], (J.neck[0] + J.hand[s][0]) / 2 + sg * 0.16, (J.neck[1] + J.hand[s][1]) / 2 - 0.12, 0.05);
          const step = Math.max(0, Math.sin(Math.PI * b + (s ? Math.PI : 0) + sd * 2));
          set(J.foot[s], sg * (0.15 + 0.16 * step * amp), 0.14 * step * amp, 0.12 * step);
          set(J.knee[s], (J.hip[0] + J.foot[s][0]) / 2 + sg * 0.07, (J.hip[1] + J.foot[s][1]) / 2, 0.16 + 0.1 * (1 - hop) * amp);
        }
      } else {
        const sw = Math.sin(Math.PI * b + sd * 6), cw = Math.cos(Math.PI * b + sd * 6);
        set(J.hip, 0, 0.92 + 0.03 * hop, 0);
        set(J.neck, 0, 1.46 + 0.03 * hop, 0.05);
        set(J.head, 0, 1.63 + 0.03 * hop, 0.07);
        for (let s = 0; s < 2; s++) {
          const sg = s ? 1 : -1;
          set(J.foot[s], sg * 0.1, 0.1 * Math.max(0, -sg * cw), sg * sw * 0.34);
          set(J.knee[s], sg * 0.1, 0.48 + 0.05 * Math.max(0, -sg * cw), sg * sw * 0.17 + 0.1);
          set(J.hand[s], sg * 0.22, 0.9, -sg * sw * 0.26);
          set(J.elbow[s], sg * 0.2, 1.17, -sg * sw * 0.1 - 0.05);
        }
      }
      let o = 0;
      const seg = (p, q) => { arr[o++] = p[0]; arr[o++] = p[1]; arr[o++] = p[2]; arr[o++] = q[0]; arr[o++] = q[1]; arr[o++] = q[2]; };
      seg(J.hip, J.neck);
      for (let s = 0; s < 2; s++) { seg(J.neck, J.elbow[s]); seg(J.elbow[s], J.hand[s]); seg(J.hip, J.knee[s]); seg(J.knee[s], J.foot[s]); }
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * TAU, a1 = ((k + 1) / 6) * TAU;
        arr[o++] = J.head[0] + Math.cos(a0) * 0.13; arr[o++] = J.head[1] + Math.sin(a0) * 0.15; arr[o++] = J.head[2];
        arr[o++] = J.head[0] + Math.cos(a1) * 0.13; arr[o++] = J.head[1] + Math.sin(a1) * 0.15; arr[o++] = J.head[2];
      }
    };
    const drawFig = (fig, dance, b, amp, sat, bright, trail) => {
      for (let k = 0; k < ECHO; k++) {
        const pt = fig.parts[k];
        pose(pt.arr, dance, b - k * (dance ? 0.17 : 0.1), fig.sd, amp);
        pt.l.geometry.attributes.position.needsUpdate = true;
        pt.l.position.z = dance ? 0 : -0.2 * k * (0.4 + trail);
        setC(pt.l.material, fig.hue, sat, bright * (k ? Math.pow(0.42, k) * trail : 1));
      }
    };
    const peds = [];
    for (let i = 0; i < 10; i++) {
      const fg = makeFig(i % 3 === 0 ? ACC[i % 4] : WARM[3 + (i % 3)], rnd(i, 41));
      peds.push({ ...fg, x: (i % 2 ? 1 : -1) * (3.4 + rnd(i, 42) * 1.3), dir: i % 3 ? 1 : -1, base: (i / 10) * 60 + rnd(i, 43) * 4 });
    }

    // ---- the doorway: an arch of pink and cyan tube, light spilling out, dancers ----
    const door = new THREE.Group();
    scene.add(door);
    const archPts = [[-1.6, 0], [-1.6, 3]];
    for (let k = 1; k < 10; k++) archPts.push([-Math.cos((k / 10) * Math.PI) * 1.6, 3 + Math.sin((k / 10) * Math.PI) * 1.3]);
    archPts.push([1.6, 3], [1.6, 0]);
    const archA = [], innerA = [], raysA = [];
    poly(archA, archPts, false); poly(archA, archPts.map(([x, y]) => [x * 1.05, y * 1.03]), false); poly(archA, archPts, false, 0.08);
    poly(innerA, archPts.map(([x, y]) => [x * 0.8, y * 0.86]), false); poly(innerA, archPts.map(([x, y]) => [x * 0.76, y * 0.83]), false);
    poly(innerA, ngon(14, 0.5, 0, 5.3)); poly(innerA, ngon(14, 0.42, 0, 5.3));
    for (let k = 0; k < 11; k++) { const a = (k / 10) * Math.PI; raysA.push(Math.cos(a) * 2.1, 3 + Math.sin(a) * 1.8, 0, Math.cos(a) * 3.2, 3 + Math.sin(a) * 2.9, 0); }
    const arch = segs(archA, lineMat()), inner = segs(innerA, lineMat()), rays = segs(raysA, lineMat());
    const doorFrame = new THREE.Group();
    doorFrame.add(arch, inner, rays);
    const doorHalo = halo(9);
    doorHalo.position.y = 2.4;
    doorFrame.add(doorHalo);
    doorFrame.position.set(-5, 0, 0);
    doorFrame.rotation.y = Math.PI / 2;
    door.add(doorFrame);
    // rings of light running out across the ground from the door, through him
    const spill = [];
    for (let k = 0; k < 5; k++) {
      const a = [];
      ngon(40, 1).forEach(([x, z], j, all) => { const q = all[(j + 1) % 40]; a.push(x, 0, z, q[0], 0, q[1]); });
      const r = segs(a, lineMat());
      r.position.set(-5, 0.03, 0);
      door.add(r);
      spill.push(r);
    }
    // beams sweeping from above the door
    const beamA = [], beamC = [];
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; beamA.push(0, 0, 0, Math.cos(a) * 16, -5.2, Math.sin(a) * 16); beamC.push(1, 1, 1, 0, 0, 0); }
    const beams = segs(beamA, lineMat({ vertexColors: true }), beamC);
    beams.position.set(-4.8, 5.3, 0);
    door.add(beams);
    const DPOS = [[-3.5, -1.3], [-3.2, 1.1], [-2.3, -2.5], [-2.0, 0.3], [-1.6, 2.0], [-0.5, -2.1], [1.5, -1.4], [1.8, 1.3], [0.3, 2.4], [-2.8, 3.1], [1.2, -3.2]];
    const dancers = DPOS.map(([x, z], i) => {
      const fg = makeFig(ACC[i % 4], rnd(i, 51));
      scene.remove(fg.g);
      door.add(fg.g);
      fg.g.position.set(x, 0, z);
      fg.g.rotation.y = Math.atan2(-x, -z) + (rnd(i, 52) - 0.5) * 1.6;
      return fg;
    });

    // ---- the man: black, solid, one dim outline; he leaves no light behind ----
    const man = kit.soul3d(THREE, { color: 0x000000, hat: true });
    man.userData.twin.visible = false;
    const body = man.userData.material;
    body.polygonOffset = true; body.polygonOffsetFactor = 1; body.polygonOffsetUnits = 1;
    body.fog = false;
    const outline = new THREE.MeshBasicMaterial({ color: 0x8a7d74, fog: false, side: THREE.BackSide });
    const meshes = [];
    man.traverse((o) => o.isMesh && !o.material.wireframe && meshes.push(o));
    // a slightly larger back-face copy of each part: one clean line round a black shape
    meshes.forEach((o) => {
      o.geometry.computeBoundingBox();
      const sz = o.geometry.boundingBox.getSize(new THREE.Vector3());
      const hull = new THREE.Mesh(o.geometry, outline);
      hull.scale.set((sz.x + 0.05) / sz.x, (sz.y + 0.05) / sz.y, (sz.z + 0.05) / sz.z);
      o.add(hull);
    });
    scene.add(man);
    // the last of his own trail, in the first street only
    const mtA = [], mtC = [];
    for (const [x, y] of [[-0.55, 1.66], [0.55, 1.66], [0, 1.93], [-0.2, 1.4], [0.2, 1.4], [-0.36, 0.05], [0.36, 0.05], [0.7, 0.62]]) { mtA.push(x, y, 0.1, x, y, 5.5); mtC.push(1, 1, 1, 0, 0, 0); }
    const manTrail = segs(mtA, lineMat({ vertexColors: true }), mtC);
    scene.add(manTrail);
    // the pill, still glowing inside him for a while
    const inside = halo(0.7);
    inside.material.depthTest = false;
    inside.material.fog = false;
    inside.renderOrder = 5;
    scene.add(inside);

    // ---- the capsule and the glass (insert set, far above the street) ----
    const P0 = new THREE.Vector3(0, 300, 0);
    const capTop = [], capBot = [];
    const CA = 0.26, CR = 0.2;
    for (let j = 0; j < 8; j++) {
      const ph = (j / 8) * TAU, cx = Math.cos(ph), cz = Math.sin(ph);
      let prevT = null, prevB = null;
      for (let k = 0; k <= 6; k++) {
        const th = (k / 6) * (Math.PI / 2), r = Math.sin(th) * CR, y = CA + Math.cos(th) * CR;
        const pt = [cx * r, y, cz * r], pb = [cx * r, -y, cz * r];
        if (prevT) { capTop.push(...prevT, ...pt); capBot.push(...prevB, ...pb); }
        prevT = pt; prevB = pb;
      }
      capTop.push(cx * CR, CA, cz * CR, cx * CR, 0.01, cz * CR);
      capBot.push(cx * CR, -CA, cz * CR, cx * CR, -0.01, cz * CR);
    }
    const ringXZ = (a, r, y, n = 20) => { for (let k = 0; k < n; k++) { const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU; a.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r); } };
    ringXZ(capTop, CR, 0.01); ringXZ(capTop, CR, CA); ringXZ(capTop, CR * 0.7, CA + CR * 0.71);
    ringXZ(capBot, CR, -0.01); ringXZ(capBot, CR, -CA); ringXZ(capBot, CR * 0.7, -CA - CR * 0.71);
    const capsule = new THREE.Group();
    const capMatT = lineMat({ color: 0xff6f61, fog: false }), capMatB = lineMat({ color: 0xffe2c8, fog: false });
    const capHalo = halo(1.8);
    capHalo.material.color.set('#ff8a4c');
    capHalo.material.fog = false;
    capsule.add(segs(capTop, capMatT), segs(capBot, capMatB), capHalo);
    scene.add(capsule);
    const glassA = [], waterA = [], tableA = [];
    ringXZ(glassA, 0.42, 0, 28); ringXZ(glassA, 0.46, 1.25, 28); ringXZ(glassA, 0.47, 1.27, 28);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; glassA.push(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, Math.cos(a) * 0.46, 1.25, Math.sin(a) * 0.46); }
    ringXZ(waterA, 0.44, 0, 28); ringXZ(waterA, 0.3, 0, 20); ringXZ(waterA, 0.15, 0, 12);
    for (let k = 0; k < 4; k++) ringXZ(tableA, 0.9 + k * 0.55, 0, 40);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; tableA.push(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9, Math.cos(a) * 2.55, 0, Math.sin(a) * 2.55); }
    const glass = segs(glassA, lineMat({ color: 0xe5a882, fog: false }));
    const water = segs(waterA, lineMat({ color: 0x35e0ff, fog: false }));
    const table = segs(tableA, lineMat({ color: 0x6b4330, fog: false }));
    const pillSet = new THREE.Group();
    glass.position.x = water.position.x = -0.55;
    pillSet.add(glass, water, table);
    pillSet.position.copy(P0);
    scene.add(pillSet);

    // ---- first person: the brim of his hat across the top of the frame ----
    const brim = new THREE.Group();
    const brimFill = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false, depthTest: false }));
    const brimA = [];
    poly(brimA, ngon(40, 1));
    poly(brimA, ngon(40, 0.985));
    const brimLine = segs(brimA, new THREE.LineBasicMaterial({ color: 0x8a7d74, fog: false, depthTest: false }));
    brimFill.renderOrder = 30; brimLine.renderOrder = 31;
    brim.add(brimFill, brimLine);
    brim.scale.set(1.25, 0.2, 1);
    brim.position.set(0, 0.44, -0.6);
    camera.add(brim);

    const distAt = (p, len) => {
      let w = p;
      for (const [a, b] of STOPS) w -= clamp(p - a, 0, b - a);
      return SPEED * len * w;
    };
    const c = new THREE.Color(), look = new THREE.Vector3(), tmp = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, len, bpm, px = 0, py = 0 } = f;
        const { i: ch } = cut(p, MARKS);
        const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad, u = run.u;
        const chBar = (MARKS[ch] * len * bpm) / 60;
        const list = SHOTS[ch], shot = list[Math.max(0, run.i - Math.floor(chBar / cad + 1e-6)) % list.length];
        const n = Math.floor(bar), fr = bar - n;
        const hop = Math.abs(Math.sin(bar * Math.PI));
        const climax = ch === 8, coda = ch >= 9;
        const dist = distAt(p, len);
        // a clock that lurches forward on every beat: the city moves in pulses
        const pulse = lerp(bar, n + (1 - Math.exp(-5 * fr)) / (1 - Math.exp(-5)), 0.75);

        // how much colour is left, how bright, how long the trails, how hard it moves
        const satG = clamp(1 - 0.32 * smooth(0.2, 0.33, p) - 0.28 * smooth(0.33, 0.43, p) - 0.25 * smooth(0.45, 0.62, p) - 0.15 * smooth(0.63, 0.71, p));
        const aheadW = smooth(0.18, 0.24, p) * (1 - smooth(0.5, 0.66, p));
        const satAt = (z) => (p >= 0.71 ? 0 : clamp(satG + 0.6 * aheadW * clamp((z + 6) / -34)));
        const cityB = coda ? 1 - 0.92 * smooth(0.88, 0.915, p) : 1;
        const B = (climax ? 1.35 : 1 - 0.4 * smooth(0.22, 0.4, p) - 0.1 * smooth(0.43, 0.5, p) + 0.3 * smooth(0.63, 0.72, p)) * (coda ? 0.8 : 1);
        const trailF = coda ? 0.15 : climax ? 1.35 : 1 - 0.78 * smooth(0.28, 0.43, p) + 0.45 * smooth(0.63, 0.72, p);
        const E = coda ? 0.25 : 0.7 + 0.3 * smooth(0.4, 0.7, p) + (climax ? 0.6 : 0);
        const satD = p >= 0.72 ? 0 : 1 - smooth(0.5, 0.625, p);

        // ---- the street ----
        builds.forEach((b) => {
          const z = wrap(b.base + dist), s = satAt(z), alt = (b.i + n) % 2 ? 1 : 0.3;
          b.g.position.z = z;
          b.g.scale.y = 1 + E * (0.05 * beat * alt + (climax ? 0.16 * Math.max(0, Math.sin(bar * Math.PI + b.i * 2.1)) : 0));
          setC(b.frame.material, b.hue, s, B * cityB * (0.75 + 0.5 * beat * alt * E));
          const flick = rnd(b.i + Math.floor(bar / 2) * 13, 5) > 0.45 ? 1 : 0.3;
          setC(b.wins.material, b.whue, s, B * cityB * (climax ? 0.5 + 0.9 * ((b.i + n) % 3 === 0 ? 1 : beat) : 0.35 + 0.65 * flick));
        });
        const signDim = 1 - 0.45 * smooth(0.23, 0.33, p) * (1 - smooth(0.63, 0.72, p));
        signs.forEach((sg, i) => {
          const z = wrap(sg.base + dist), s = satAt(z);
          sg.g.position.z = z;
          const on = climax ? ((i + n) % 3 === 0 ? 1.5 : 0.45 + 0.8 * beat) : 0.6 + 0.4 * ((i + n) % 2 ? beat : 1 - 0.4 * beat);
          // going pale: they stutter as the colour leaves
          const stutter = s < 0.9 && s > 0.05 && rnd(i + n * 7, 6) > 0.8 ? 0.35 : 1;
          setC(sg.line.material, sg.hue, s, B * cityB * signDim * on * stutter * 1.2);
          setC(sg.hl.material, sg.hue, s, (climax ? 0.1 : 0.22) * B * cityB * signDim * on * stutter);
          sg.g.scale.setScalar(sg.sz * (1 + 0.06 * beat * E * ((i + n) % 2)));
        });
        lamps.forEach((lp, i) => {
          const z = wrap(lp.base + dist), s = satAt(z);
          lp.g.position.z = z;
          const b = coda ? 0.75 + 0.15 * beat * ((i + n) % 2) : B * (0.7 + 0.3 * beat);
          setC(lp.line.material, WARM[1], s, b);
          setC(lp.hl.material, WARM[5], s, 0.4 * b);
        });
        road.position.z = dist % 4;
        setC(road.material, WARM[2], satG, (coda ? 0.5 : B * 0.75) * (0.75 + 0.25 * beat));

        // ---- trails ----
        const countF = clamp(trailF, 0.35, 1);
        ST.forEach((s, i) => {
          const hz = wrap(s.base + dist + s.dir * s.sp * pulse * (0.6 + 0.4 * E));
          const vis = rnd(s.k, s.car ? 38 : 39) < countF && !(coda && s.car) ? 1 : 0;
          const ln = s.len * trailF * vis;
          const o = i * 6;
          stPos[o] = s.x; stPos[o + 1] = s.y; stPos[o + 2] = hz;
          stPos[o + 3] = s.x; stPos[o + 4] = s.y; stPos[o + 5] = hz - s.dir * ln;
          c.copy(s.hue).lerp(GREY, 1 - satAt(hz)).multiplyScalar(vis * B * cityB * (0.8 + 0.5 * beat));
          stCol[o] = c.r; stCol[o + 1] = c.g; stCol[o + 2] = c.b;
          stCol[o + 3] = stCol[o + 4] = stCol[o + 5] = 0;
          hdPos[i * 3] = s.x; hdPos[i * 3 + 1] = s.y; hdPos[i * 3 + 2] = hz;
          hdCol[i * 3] = c.r; hdCol[i * 3 + 1] = c.g; hdCol[i * 3 + 2] = c.b;
        });
        streaks.geometry.attributes.position.needsUpdate = true;
        streaks.geometry.attributes.color.needsUpdate = true;
        hdGeo.attributes.position.needsUpdate = true;
        hdGeo.attributes.color.needsUpdate = true;

        // ---- people on the pavements: walking past, all dancing at the climax ----
        peds.forEach((pd, i) => {
          const z = wrap(pd.base + dist + (climax ? 0 : pd.dir * 1.3 * t), 30);
          pd.g.position.set(climax ? pd.x * (0.45 + 0.6 * rnd(i, 44)) : pd.x, 0, z);
          pd.g.rotation.y = climax ? Math.atan2(-pd.g.position.x, -z) : pd.dir > 0 ? 0 : Math.PI;
          pd.g.visible = !coda || p < 0.9;
          drawFig(pd, climax, climax ? bar : bar * 0.9, 1, satAt(z), B * cityB * 1.1, trailF);
        });

        // ---- the doorway and its dancers ----
        const doorZ = p < 0.72 ? dist - distAt(0.43, len) : dist - distAt(0.72, len);
        door.position.z = doorZ;
        door.visible = Math.abs(doorZ) < 56 && p < 0.93;
        if (door.visible) {
          const db = (climax ? 1.4 : 1) * cityB;
          setC(arch.material, ACC[1], satD, db * (0.8 + 0.5 * beat));
          setC(inner.material, ACC[0], satD, db * (0.6 + 0.6 * ((n % 2) ? beat : 1 - beat)));
          setC(rays.material, ACC[2], satD, db * (0.3 + 0.9 * down));
          setC(doorHalo.material, ACC[1], satD, (climax ? 0.1 : 0.35) * (0.7 + 0.3 * beat) * cityB);
          rays.scale.setScalar(1 + 0.08 * beat);
          spill.forEach((r, k) => {
            const q = (k + (bar / 2) % 1) / spill.length;
            r.scale.setScalar(0.6 + q * 13);
            setC(r.material, ACC[k % 2], satD, db * (1 - q) * 0.9);
          });
          beams.rotation.y = bar * 0.4;
          setC(beams.material, ACC[3], satD * 0.8, db * (0.5 + 0.5 * beat));
          dancers.forEach((d, i) => {
            const amp = ch === 6 ? lerp(1, 0.9, satD) : 1;
            drawFig(d, true, climax ? bar : bar * (i % 3 === 0 ? 0.5 : 1), amp, satD, db * 1.15, Math.max(trailF, ch === 5 ? 1 : 0.5));
          });
        }

        // ---- the man: he does not bob, he does not dance ----
        man.position.set(0, 0, 0);
        man.rotation.set(0, 0, 0);
        outline.color.set(climax ? 0x4c4541 : 0x8a7d74);
        const walking = STOPS.every(([a, b]) => p < a || p >= b);
        manTrail.visible = walking && p < 0.3;
        setC(manTrail.material, WARM[5], 1, 0.8 * (1 - smooth(0.15, 0.29, p)));
        const lit = smooth(0.097, 0.101, p) * (1 - smooth(0.17, 0.27, p));
        inside.position.set(0, lerp(1.42, 0.95, smooth(0.098, 0.15, p)), 0);
        inside.material.color.set('#ff7a55').lerp(GREY, smooth(0.16, 0.26, p)).multiplyScalar(lit * (0.6 + 0.4 * beat));
        inside.scale.setScalar(0.55 + 0.25 * beat);

        // ---- camera ----
        const pov = shot === 'pov' || shot === 'povdoor' || shot === 'povpill';
        const insert = shot === 'pill' || shot === 'pillclose' || shot === 'glass';
        man.visible = !pov;
        inside.visible = !pov && !insert && lit > 0.01;
        if (pov) manTrail.visible = false;
        brim.visible = pov;
        capsule.visible = shot === 'pill' || shot === 'pillclose' || shot === 'povpill';
        let fov = 55;
        const sd = run.i % 2 ? 1 : -1;
        if (insert) {
          // insert: the capsule turning beside a glass of water
          const closeUp = shot === 'pillclose';
          const a = t * 0.22 + run.i * 1.3 + px * 0.3;
          const r = closeUp ? 1.7 : 2.9;
          camera.position.set(P0.x + Math.cos(a) * r, P0.y + (closeUp ? 0.5 : 1.1) + 0.2 * Math.sin(t * 0.3) - py * 0.4, P0.z + Math.sin(a) * r);
          camera.lookAt(look.set(P0.x + (closeUp ? 0.35 : 0), P0.y + 0.6, P0.z));
          fov = closeUp ? 34 : 42;
          const lift = ch === 1 ? smooth(0, 8, since) * 0.7 : 0;
          capsule.position.set(P0.x + 0.55, P0.y + 0.6 + 0.1 * hop + lift, P0.z);
          capsule.rotation.set(0.5 + bar * 0.25, bar * 0.4, 0.9);
          capsule.scale.setScalar(1 + 0.08 * beat);
        } else if (shot === 'povpill') {
          // first person: the capsule comes up to the mouth and is gone
          camera.position.set(0, 1.62, -0.25);
          camera.lookAt(look.set(Math.sin(t * 0.3) * 0.6 + px * 2, 2 - py * 2, -30));
          fov = 65;
          const k = smooth(1, 7.2, since);
          capsule.position.set(0.02, 1.62 + lerp(-0.2, -0.05, smooth(0, 0.7, k)) - smooth(0.75, 1, k) * 0.3, -0.25 + lerp(-0.75, -0.2, k));
          capsule.rotation.set(1.2, bar * 0.3, 0.4 + 0.1 * Math.sin(bar));
          capsule.scale.setScalar(0.16 * (1 + 0.1 * beat));
        } else if (shot === 'close') {
          const a = 0.5 * sd + u * 0.5 * sd + px * 0.2;
          camera.position.set(Math.sin(a) * 3.3, 1.5 - py * 0.4, -Math.cos(a) * 3.3);
          camera.lookAt(look.set(0, 1.3, 0));
          fov = 42;
        } else if (shot === 'wide') {
          // behind him, down the street: the colour that is still ahead
          camera.position.set(1.9 * sd + px, 3.4 - u * 0.7, 8.5 - u * 2);
          camera.lookAt(look.set(0, 2.6, -14));
        } else if (shot === 'front') {
          // low in front of him: everything behind is already pale
          camera.position.set(-1.5 * sd, 0.8, -6.6 + u * 1.3);
          camera.lookAt(look.set(0, 1.9, 0));
          fov = 52;
        } else if (shot === 'pov') {
          // through his eyes, under the brim: he does not turn his head
          camera.position.set(0, 1.62, -0.25);
          camera.lookAt(look.set(Math.sin(t * 0.25) * 1.2 + px * 3, 2.6 - py * 2, -30));
          fov = 66;
        } else if (shot === 'side') {
          // from the pavement, tracking with him
          camera.position.set(4.3 * sd, 1.2, 2.2 - u * 3.2);
          camera.lookAt(look.set(0, 1.7, -0.8));
        } else if (shot === 'low') {
          // on the tarmac: the trails come down the road and through him
          camera.position.set(0.9 * sd, 0.2, 4.6 - u * 0.8);
          camera.lookAt(look.set(0, 2.5, -8));
          fov = 72;
        } else if (shot === 'top') {
          // high over the street, looking down on him and the traffic
          camera.position.set(3.5 * sd, 11 - u * 2, 7);
          camera.lookAt(look.set(0, 0.5, -3));
          camera.rotateZ(0.12 * sd * (1 - u));
          fov = 52;
        } else if (shot === 'sign') {
          // insert: one sign, close, going out
          const d0 = distAt((run.i * cad * 60) / bpm / len, len);
          let best = 0, bd = 1e9;
          signs.forEach((sg, i) => { const d = Math.abs(wrap(sg.base + d0) + 13 + (run.i % 3) * 3); if (d < bd) { bd = d; best = i; } });
          const sg = signs[best];
          camera.position.set(sg.g.position.x - sg.s * (3.2 + u * 0.6), sg.g.position.y - 1.2, sg.g.position.z + 3.2);
          camera.lookAt(look.copy(sg.g.position));
          fov = 46;
        } else if (shot === 'doorwide') {
          // across the street: the doorway, the dancers, and him in the road
          camera.position.set(7.2, 2.3 + u * 0.6, (4.5 - u * 2.5) * sd);
          camera.lookAt(look.set(-1.6, 1.9, 0));
          fov = 52;
        } else if (shot === 'povdoor') {
          // first person: the dancers and the door, all of it at arm's length
          camera.position.set(0, 1.62, 0);
          camera.lookAt(look.set(-6, 1.7 - py, Math.sin(t * 0.3) * 1.2 + px * 2));
          fov = 68;
        } else if (shot === 'among') {
          // circling: they move, he does not
          const a = run.i * 1.9 + u * 1.1 * sd;
          camera.position.set(Math.cos(a) * 3.6, 1.5 + 0.4 * Math.sin(a * 2), Math.sin(a) * 3.6);
          camera.lookAt(look.set(0, 1.35, 0));
        } else if (shot === 'feet') {
          // insert: stamping feet around the still hem of his cloak
          camera.position.set(2.3 * sd, 0.28, 2.6 - u * 0.6);
          camera.lookAt(look.set(-0.6, 0.75, 0));
          fov = 50;
        } else if (shot === 'crane') {
          camera.position.set(2.5 * Math.sin(u * 2) * sd, 7.5 + u * 2.5, 14);
          camera.lookAt(look.set(0, 4.2, -12));
          fov = 62;
        } else {
          // coda: the camera stays; he goes on down the road under the lamps
          const away = dist - distAt(0.95, len);
          man.position.z = -away;
          manTrail.visible = false;
          camera.position.set(0.6, 2.2, 5);
          camera.lookAt(look.set(0, 2.2, -away - 6));
          // the street stays with the camera, not with him
          tmp.set(0, 0, away);
          builds.forEach((b) => (b.g.position.z = wrap(b.g.position.z - away)));
          lamps.forEach((lp) => (lp.g.position.z = wrap(lp.g.position.z - away)));
          signs.forEach((sg) => (sg.g.position.z = wrap(sg.g.position.z - away)));
          road.position.z = (dist - away) % 4;
          fov = 50;
        }
        if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        // a whip into each new framing; the frame is knocked by every beat while he is not
        if (bar > 1 && !insert) camera.rotateY((1 - smooth(0, 0.5, since)) * 0.22 * sd);
        if (!pov && !insert) {
          camera.position.y += (1 - hop) * 0.035 * E;
          camera.rotateZ((n % 2 ? 1 : -1) * beat * 0.012 * E);
        }
      },
    };
  },
};
