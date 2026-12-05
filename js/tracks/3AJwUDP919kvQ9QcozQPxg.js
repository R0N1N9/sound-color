// Yellow — a dark shore, a sky that fills the longer you look, and something warm rising.
// STORY: the ronin parks the SUV on a black beach at night and walks down to
// the water. They stop and look up; a few stars become thousands. From the
// open tailgate they watch the sky fill, then trace lines between the stars,
// one line on each beat. Cloud rolls in and hides it all; they wait, then run
// along the shore to the point as it clears, and through the viewfinder the
// globe comes up and turns everything yellow. They dance in it, slow, at the end.
//   0 a black beach, a few stars (title)    1 walking down from the SUV to the water
//   2 stop, look up                          3 on the tailgate: the sky filling
//   4 thousands                              5 lines drawn between them, one a beat
//   6 cloud rolls in; waiting                7 it clears: running to the point
//   8 the globe rises, all yellow (climax)   9 dancing slow in the yellow light
// First person: the ronin's own eyes with a hand tracing the stars, the view
// out of the open tailgate, and the camera's viewfinder as the globe comes up.
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.61, 0.7, 0.86];
const STEP = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8]; // beats per framing, chapter by chapter
export default {
  kind: '3d',
  look: { fg: '#f6ead2', accent: '#f0b53a', scrim: '#000000' },
  bloom: { strength: 0.7, radius: 0.5, threshold: 0.35 },
  style: { kick: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Park at the edge of the dark and walk down.' },
    { at: 0.14, until: 0.225, text: 'Stop walking. Look up.' },
    { at: 0.23, until: 0.315, text: 'Tailgate open, the night coming into focus.' },
    { at: 0.32, until: 0.415, text: 'The longer you look, the more there are.' },
    { at: 0.42, until: 0.515, text: 'People drew lines between them to find their way.' },
    { at: 0.52, until: 0.605, text: 'Then it all goes under cloud. You wait.' },
    { at: 0.61, until: 0.695, text: 'It clears. Run for the point.' },
    { at: 0.7, until: 0.855, text: 'Everything turns gold at once.' },
    { at: 0.86, until: 0.97, text: 'Beauty asks nothing of you but your attention.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU, clamp, every, cut } = kit;
    const scene = new THREE.Scene();
    const black = new THREE.Color('#010101'), amber = new THREE.Color('#1c0e02');
    scene.background = black.clone();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

    const dir = (a, y, R) => {
      const r = Math.sqrt(1 - Math.min(1, y * y));
      return [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R];
    };
    const N = 4200;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set(dir(rnd(i, 1) * TAU, 0.02 + rnd(i, 2) * 0.98, 150 + rnd(i, 3) * 60), i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.1, transparent: true, depthWrite: false }));
    // a second, brighter handful that pulses on the beat
    const twGeo = new THREE.BufferGeometry();
    twGeo.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, 600 * 3), 3));
    const twinkle = new THREE.Points(twGeo, new THREE.PointsMaterial({ size: 2.2, color: '#fff6dd', transparent: true, depthWrite: false }));

    // constellations: a few bright stars joined by lines
    const lines = [], bright = [];
    for (let k = 0; k < 16; k++) {
      const a0 = -Math.PI / 2 + (rnd(k, 5) - 0.5) * 2.6, y0 = 0.3 + rnd(k, 6) * 0.55;
      let prev = null;
      for (let j = 0; j < 5 + Math.floor(rnd(k, 7) * 3); j++) {
        const v = dir(a0 + (rnd(j, k + 20) - 0.5) * 0.32, Math.min(0.98, y0 + (rnd(j, k + 40) - 0.5) * 0.24), 148);
        bright.push(...v);
        if (prev) lines.push(...prev, ...v);
        prev = v;
      }
    }
    const SEGS = lines.length / 6;
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const figures = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.55 }));
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bright, 3));
    const anchors = new THREE.Points(bg, new THREE.PointsMaterial({ size: 2.6, color: '#fff3c4', transparent: true, depthWrite: false }));
    const sky = new THREE.Group();
    sky.add(stars, twinkle, figures, anchors);
    scene.add(sky);

    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    const streak = new THREE.Line(streakGeo, new THREE.LineBasicMaterial({ color: '#fff8dd', transparent: true }));
    streak.frustumCulled = false;
    scene.add(streak);

    // the cloud bank: dark slabs that grow across the sky and slide away
    const clouds = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: '#06070a' });
    for (let i = 0; i < 12; i++) {
      const c = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), cloudMat);
      c.userData = { x: (rnd(i, 70) - 0.5) * 240, y: 18 + rnd(i, 71) * 70, w: 50 + rnd(i, 72) * 60, h: 10 + rnd(i, 73) * 14, z: -95 - rnd(i, 74) * 15 };
      scene.add(c);
      clouds.push(c);
    }
    const rim = kit.glow(THREE, '#4a4a66', 220);
    rim.position.set(0, 40, -110);
    scene.add(rim);

    const globe = new THREE.Group();
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(14, 48, 32), new THREE.MeshBasicMaterial({ color: '#c7700c' })));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(14.08, 18, 12), new THREE.MeshBasicMaterial({ color: '#5a2c0c', wireframe: true, transparent: true, opacity: 0.5 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(14.1, 0.14, 6, 90), new THREE.MeshBasicMaterial({ color: '#2a1404' }));
    band.rotation.x = Math.PI / 2 + 0.12;
    const halo = kit.glow(THREE, '#d58712', 70);
    globe.add(mesh, band, halo);
    scene.add(globe);

    const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 420), new THREE.MeshBasicMaterial({ color: '#0b0906' }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.z = -100;
    scene.add(sea);
    const glints = [];
    for (let i = 0; i < 26; i++) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), new THREE.MeshBasicMaterial({
        color: '#f0a52a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      g.rotation.x = -Math.PI / 2;
      g.position.set(0, 0.02, -3 - i * 2.1);
      scene.add(g);
      glints.push(g);
    }
    const surf = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.05), new THREE.MeshBasicMaterial({ color: '#6f6a5c', transparent: true }));
      s.rotation.x = -Math.PI / 2;
      scene.add(s);
      surf.push(s);
    }
    // a faint band of sky-light on the horizon, so the ronin reads before the globe rises
    const dusk = kit.glow(THREE, '#7a5428', 160);
    dusk.position.set(0, 2, -110);
    dusk.scale.set(320, 70, 1);
    scene.add(dusk);

    // the SUV, parked up the beach with its tailgate toward the water
    // the SUV, parked up the beach nose to the water: its headlights light the walk down,
    // then go off so the stars can come out; the open tailgate faces inland
    const CAR = new THREE.Vector3(-4.5, 0, 9);
    const truck = kit.suv3d(THREE, { paint: 0x050403, glass: 0x1a140c, head: 0xffe6b0 });
    truck.position.copy(CAR);
    scene.add(truck);
    const halos = truck.children.filter((o) => o.isSprite);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beams = [];
    for (const sx of [-0.66, 0.66]) {
      const b = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 20, 1, true), beamMat);
      b.rotation.x = -Math.PI / 2;
      b.rotation.z = sx * 0.02;
      b.position.set(CAR.x + sx, 0.9, CAR.z - 2.4 - 7);
      scene.add(b);
      beams.push(b);
    }
    const pool = kit.glow(THREE, '#ffdca0', 16);
    pool.position.set(CAR.x + 1, 0.3, CAR.z - 9);
    pool.scale.set(16, 5, 1);
    scene.add(pool);
    const GATE = new THREE.Vector3(CAR.x, 0, CAR.z + 2.4);
    const lamp = kit.glow(THREE, '#ffcf80', 3.2); // a camp lantern hung on the open gate
    lamp.position.set(CAR.x + 0.6, 1.6, GATE.z + 0.2);
    scene.add(lamp);

    const figure = kit.walker3d(THREE, 0x000000);
    scene.add(figure);

    // first-person props carried in front of the eye: a pointing hand, and the viewfinder frame
    const skin = new THREE.MeshBasicMaterial({ color: '#3b2a1b', depthTest: false, transparent: true });
    const cloth = new THREE.MeshBasicMaterial({ color: '#0b0806', depthTest: false, transparent: true });
    const part = (w, h, d, m, x, y, z, rz = 0) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.rotation.z = rz;
      b.renderOrder = 10;
      return b;
    };
    const hand = new THREE.Group();
    hand.add(
      part(0.085, 0.09, 0.022, skin, 0, 0, 0),
      part(0.019, 0.1, 0.018, skin, -0.028, 0.09, 0, 0.08), // pointing finger
      part(0.07, 0.03, 0.03, skin, 0.008, 0.05, 0.01), // curled fingers
      part(0.018, 0.05, 0.018, skin, -0.052, 0.01, 0.006, 0.8), // thumb
      part(0.1, 0.4, 0.07, cloth, 0, -0.24, 0.01), // sleeve
    );
    const finder = new THREE.Group();
    const fm = new THREE.LineBasicMaterial({ color: '#fff3d0', depthTest: false, transparent: true, opacity: 0.85 });
    const fv = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) fv.push(sx, sy, 0, sx - sx * 0.18, sy, 0, sx, sy, 0, sx, sy - sy * 0.22, 0);
    fv.push(-0.06, 0, 0, 0.06, 0, 0, 0, -0.06, 0, 0, 0.06, 0); // focus cross
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fv, 3));
    const frame = new THREE.LineSegments(fg, fm);
    frame.renderOrder = 10;
    const shutter = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#fff6e0', depthTest: false, transparent: true, opacity: 0 }));
    shutter.renderOrder = 11;
    finder.add(frame, shutter);
    finder.position.z = -1;
    // a dip to black between chapters, carried in front of the lens
    const dip = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#000000', depthTest: false, transparent: true, opacity: 0 }));
    dip.position.z = -0.5;
    dip.renderOrder = 12;
    camera.add(hand, finder, dip);
    scene.add(camera);

    const white = new THREE.Color('#fff8ee'), yellow = new THREE.Color('#ffd23a');
    const F = new THREE.Vector3(), look = new THREE.Vector3();
    const SHORE = new THREE.Vector3(0.5, 0, 1.6), POINT = new THREE.Vector3(5.5, 0, 0.6);
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f, px = f.px || 0, py = f.py || 0;
        const E = clamp(f.energy ?? 0.5, 0.3, 1);
        const len = f.len || 267, bpm = f.bpm || 86.5, B = (q) => (q * len * bpm) / 60;
        const { i: ch, u } = cut(p, MARKS);
        const cad = STEP[ch], ev = every(f, cad);
        const fr = Math.max(0, ev.i - Math.floor(B(MARKS[ch]) / cad));
        const since = bar - ev.i * cad, sinceCh = bar - B(MARKS[ch]);
        const bb = Math.abs(Math.sin(Math.PI * bar));

        const more = smooth(0.12, 0.42, p);
        const drawn = clamp((Math.floor(bar) - B(0.42)) / (B(0.515) - B(0.42))); // one more line on every beat
        const cloud = smooth(0.52, 0.56, p) * (1 - smooth(0.6, 0.65, p));
        const rise = smooth(0.7, 0.85, p);

        scene.background.copy(black).lerp(amber, rise);
        sky.rotation.y = t * 0.006;
        geo.setDrawRange(0, Math.floor(N * (0.05 + 0.95 * more)));
        stars.material.color.copy(white).lerp(yellow, smooth(0.4, 0.9, p));
        stars.material.opacity = (0.5 + 0.3 * more + 0.2 * beat) * (1 - 0.8 * cloud);
        twGeo.setDrawRange(0, Math.floor(600 * more));
        twinkle.material.opacity = (0.15 + 0.6 * beat * E) * (1 - cloud) * more;
        twinkle.material.color.copy(white).lerp(yellow, rise);
        lg.setDrawRange(0, Math.floor(SEGS * drawn) * 2);
        figures.material.opacity = (0.45 + 0.3 * beat) * (drawn > 0 ? 1 : 0) * (1 - rise * 0.6) * (1 - cloud);
        anchors.material.opacity = (0.3 + 0.7 * drawn) * (1 - cloud) * (0.8 + 0.2 * beat);

        // the cloud bank grows in, then slides off
        clouds.forEach((c, i) => {
          const d = c.userData, grow = smooth(0, 0.6 + rnd(i, 75) * 0.4, cloud);
          c.visible = grow > 0.01;
          c.position.set(d.x + t * 0.6 * (1 + rnd(i, 76)) % 60 - 30 + (p > 0.58 ? (p - 0.58) * 2400 * (i % 2 ? 1 : -1) : 0), d.y, d.z);
          c.scale.set(d.w * grow, d.h * grow, 1);
        });
        rim.material.opacity = cloud * (0.25 + 0.15 * Math.sin(t * 0.7));

        // a falling star every eight beats
        const k = Math.floor(bar / 8), ph = (bar / 8) % 1;
        const a = -Math.PI / 2 + (rnd(k, 60) - 0.5) * 1.6, y = 0.35 + rnd(k, 61) * 0.4;
        const head = Math.min(1, ph * 5), tail = Math.max(0, head - 0.35);
        const A = dir(a + tail * 0.25, y - tail * 0.2, 140), Bv = dir(a + head * 0.25, y - head * 0.2, 140);
        streakGeo.attributes.position.array.set([...A, ...Bv]);
        streakGeo.attributes.position.needsUpdate = true;
        streak.material.opacity = ph < 0.2 ? Math.max(0.3, more) * (1 - cloud) : 0;

        globe.position.set(0, lerp(-16, 17, rise), -120);
        mesh.rotation.y = t * 0.04;
        halo.material.opacity = (0.45 + 0.35 * beat * E) * rise;
        glints.forEach((g, i) => {
          g.scale.x = (1.5 + i * 0.45) * (0.5 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 1.7))) * (1 + 0.3 * beat);
          g.position.x = Math.sin(t * 0.7 + i) * 0.4;
          g.material.opacity = rise * (0.25 + 0.5 * rnd(i, 9));
        });
        surf.forEach((s, i) => { // a wave line comes in every two bars
          const w = (bar / 8 + i / 4) % 1;
          s.position.set(0, 0.01, -1 - (1 - w) * 9);
          s.material.opacity = w * 0.4 + 0.1 * beat;
        });
        dusk.material.opacity = (0.75 + 0.25 * more) * (1 - rise * 0.5) * (1 - 0.5 * cloud) + 0.12 * beat * E;
        truck.userData.gate.rotation.x = ch >= 3 ? 1.15 : lerp(0, 1.15, smooth(0.5, 1, ch === 2 ? u : 0));
        lamp.material.opacity = ch >= 3 ? 0.7 + 0.2 * beat : 0;
        const lightsOn = ch <= 1 || (ch === 2 && u < 0.12); // off when they stop to look up
        halos.forEach((o) => { o.visible = lightsOn; });
        beams.forEach((b) => { b.visible = lightsOn; });
        beamMat.opacity = 0.05 + 0.02 * beat;
        pool.visible = lightsOn;

        // where the ronin is, and what they are doing
        figure.rotation.set(0, 0, 0);
        figure.scale.set(1, 1, 1);
        let step = 0;
        if (ch === 0) F.copy(SHORE);
        else if (ch === 1) { const q = smooth(0, 0.92, u); F.set(CAR.x + 1.7, 0, CAR.z - 1).lerp(SHORE, q); step = u < 0.92 ? 1 : 0; }
        else if (ch === 3) F.set(GATE.x + 0.3, 0.62, GATE.z + 0.15);
        else if (ch === 7) { F.copy(SHORE).lerp(POINT, smooth(0, 0.9, u)); step = u < 0.9 ? 1.6 : 0; }
        else if (ch >= 8) F.copy(POINT);
        else F.copy(SHORE);
        figure.position.copy(F);
        figure.position.y += step * (1 - bb) * 0.06;
        figure.rotation.z = step * Math.sin(Math.PI * bar) * 0.06;
        figure.rotation.y = ch === 1 ? -2.6 : ch === 7 ? -1.6 : ch === 3 ? Math.PI : 0;
        if (ch === 3) figure.scale.set(1, 0.66, 1);
        if (ch === 6) { figure.scale.set(1, 0.62, 1); figure.rotation.x = 0.12; } // sitting in the sand, waiting
        if (ch === 2 || ch === 4 || ch === 5) figure.rotation.x = -0.12 - 0.04 * (1 - bb) * E; // head back, nodding along
        const shooting = ch === 8 && u < 0.55;
        if (shooting) kit.shoot3d(THREE, figure, bar);
        if (figure.userData.cam) figure.userData.cam.visible = shooting;
        if (ch === 8 && u >= 0.55) kit.dance3d(figure, bar, 0);
        if (ch === 9) kit.dance3d(figure, bar / 2, 0);

        // framings: which camera is on, cycling on the music
        const setups = [
          ['low'],
          ['side', 'front', 'high'],
          ['pov', 'low', 'front'],
          ['sit', 'gate', 'high'],
          ['pov', 'low', 'front'],
          ['hand', 'low', 'high'],
          ['low', 'front', 'pov'],
          ['side', 'front', 'high', 'low'],
          ['finder', 'low', 'tele', 'glint'],
          ['tele', 'low', 'high', 'front'],
        ][ch];
        const cam = setups[fr % setups.length];
        hand.visible = cam === 'hand';
        if (cam === 'gate') lamp.material.opacity = 0;
        finder.visible = cam === 'finder';
        figure.visible = ch > 0 && cam !== 'hand' && cam !== 'finder' && cam !== 'pov' && cam !== 'gate';
        camera.fov = 60;
        const eye = 1.5, drift = ev.u;
        // a whip pan into the new framing on each phrase change
        const whip = since < 0.6 && (ev.i * cad) % 16 === 0 ? (1 - smooth(0, 0.6, since)) * (rnd(ev.i, 9) < 0.5 ? -1 : 1) : 0;
        if (cam === 'low') {
          camera.position.set(F.x - 1.1 + px * 0.5 - drift * (ch ? 0.6 : 1.6), 0.55, F.z + 4.9 - drift * (ch ? 0.5 : 1.5));
          look.set(F.x * 2 + px * 30, 10 + rise * 9 - py * 14, -120);
        } else if (cam === 'side') {
          camera.position.set(F.x + 3.4 - drift * 0.8, 1.0, F.z + 2.4);
          look.set(F.x - 3, 3 + 3 * rise, F.z - 8);
        } else if (cam === 'front') {
          camera.fov = 48;
          camera.position.set(F.x + 0.6 + drift * 0.4, 1.35, F.z - 3.4 + drift * 0.4);
          look.set(F.x, 1.2, F.z);
        } else if (cam === 'high') {
          camera.position.set(F.x + 3 - drift * 2, 6.5 + drift, F.z + 15);
          look.set(F.x - 1, 4 + rise * 8, -40);
        } else if (cam === 'sit') {
          camera.position.set(GATE.x + 3.8 - drift * 0.6, 1.3, GATE.z + 2.2);
          look.set(GATE.x - 0.2, 1.2 + drift * 0.5, GATE.z - 0.2);
        } else if (cam === 'gate') {
          // out of the open tailgate from the bed: the gate overhead, the beach, the filling sky
          camera.position.set(GATE.x + 0.3, 1.45, GATE.z - 0.5);
          look.set(GATE.x + 4 + px * 10, 5 + drift * 8 - py * 6, GATE.z + 40);
        } else if (cam === 'pov' || cam === 'hand') {
          camera.position.set(F.x, eye, F.z);
          look.set(px * 20 + Math.sin(t * 0.08) * 6, lerp(40, 95, smooth(0, 0.9, drift)) - py * 14, -120);
          if (cam === 'hand') { // the finger moves to the next star on each beat
            const trace = Math.floor(bar) * 0.9 + smooth(0, 0.4, bar % 1) * 0.9;
            hand.position.set(0.12 + Math.sin(trace) * 0.06, -0.2 + Math.cos(trace * 0.7) * 0.04, -0.5);
            hand.rotation.set(-0.2, 0, -0.35 + Math.sin(trace) * 0.1);
          }
        } else if (cam === 'finder') {
          camera.fov = 22;
          camera.position.set(F.x - 0.2, eye, F.z + 0.4);
          look.set(px * 6 + Math.sin(t * 1.1) * 0.6, lerp(-6, 16, rise) - py * 6, -120);
          const hh = Math.tan((camera.fov / 2) * Math.PI / 180), ww = hh * camera.aspect;
          frame.scale.set(ww * 0.72, hh * 0.7, 1);
          const sp = (bar / 4) % 1;
          shutter.material.opacity = sp < 0.06 ? 0.45 * (1 - sp / 0.06) : 0;
        } else if (cam === 'tele') {
          // a long lens from far down the beach: the ronin small against the huge globe
          camera.fov = 11;
          camera.position.set(F.x * 1.22 + 0.3 - drift * 0.6, 0.35, F.z + 26);
          look.set(F.x * 0.25, clamp(globe.position.y * 0.35, 1.3, 5), -60);
        } else if (cam === 'glint') {
          // down on the sand, the gold path on the water running out to the globe
          camera.position.set(F.x - 5 + drift, 0.25, F.z - 0.5);
          look.set(0, 3 + rise * 10, -120);
        }
        camera.position.y += beat * 0.02 * E;
        look.x += whip * 40;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        dip.material.opacity = ch > 0 ? 1 - smooth(0, 0.75, sinceCh) : 0;
      },
    };
  },
};
