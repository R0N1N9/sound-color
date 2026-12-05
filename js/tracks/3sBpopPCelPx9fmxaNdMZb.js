// muse — the last track, and the end of the road for now. Alone, suspended,
// and at peace with it: a tower on a floating rock in a red sky.
// STYLE: dreamlike soft clay in 3D: everything rounded and thumb-pressed,
// matte, lit warm, clouds made of clay puffs boiling slowly past.
// STORY: the ronin drives a road of floating stones up to an island in the
// sky and climbs the stair that winds round the black tower. At the top,
// every song of the journey arrives as a small light, one per beat. Weather
// boils up and scatters them; the ronin photographs what they can, then
// starts to dance, and the lights come back and wheel faster and faster
// round the tower until they are let go into the sky. Morning: sitting by
// the SUV, the red sky turning gold, a new road of light opening ahead.
//   0 the island in the red sky (title)      1 driving up the road of stones
//   2 parked at the edge; the walk            3 the stair round the tower
//   4 the top: the lights arrive, one a beat  5 weather boils up, the lights scatter
//   6 the camera: keeping what can be kept    7 dancing, the lights come back
//   8 the whole journey wheeling, let go (climax)
//   9 morning by the SUV                      10 the road of light, driving on
const MARKS = [0, 0.05, 0.15, 0.25, 0.35, 0.45, 0.53, 0.62, 0.7, 0.84, 0.92];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];

export default {
  kind: '3d',
  look: { fg: '#fff1e6', accent: '#ff7a59', scrim: '#3a0806' },
  style: { overlay: 'grain', grade: 'saturate(1.05)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.45, radius: 0.55, threshold: 0.75 },
  acts: [
    { at: 0.055, until: 0.145, text: 'Every road you took was climbing toward this.' },
    { at: 0.155, until: 0.245, text: 'Nobody up here but you. That was always the deal.' },
    { at: 0.255, until: 0.345, text: 'One stair for every mile behind you.' },
    { at: 0.355, until: 0.445, text: 'All of it was still with you. Every song.' },
    { at: 0.455, until: 0.525, text: 'Then the weather, and they scatter.' },
    { at: 0.535, until: 0.615, text: 'Keep what you can. A frame at a time.' },
    { at: 0.625, until: 0.695, text: 'They come back when you move.' },
    { at: 0.705, until: 0.835, text: 'Hold them a moment. Then let them go up.' },
    { at: 0.845, until: 0.915, text: 'The sky is turning.' },
    { at: 0.925, until: 0.995, text: 'The road goes on. So do you.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    const RED = new THREE.Color('#8a1408'), DEEP = new THREE.Color('#3a0806'), GOLD = new THREE.Color('#f2b07a'), DAWN = new THREE.Color('#f7d9b0'), STORM = new THREE.Color('#2a0a10');
    scene.background = RED.clone();
    scene.fog = new THREE.Fog(RED.clone(), 30, 260);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1200);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#ffb38a', '#3a0806', 1.0);
    const sun = new THREE.DirectionalLight('#ffd0a8', 1.5);
    sun.position.set(30, 50, 20);
    scene.add(hemi, sun);

    // clay: matte, slightly lumpy
    const clay = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 });
    const lumpy = (geo, amt, seed) => {
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const k = 1 + (rnd(Math.floor(pos.getX(i) * 7 + pos.getY(i) * 13 + pos.getZ(i) * 3), seed) - 0.5) * amt;
        pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const claify = (obj, skip = []) => obj.traverse((o) => {
      if (o.isMesh && o.material.isMeshBasicMaterial && !skip.includes(o.material.color.getHex())) o.material = clay(o.material.color.clone());
    });

    // the island: a rounded rock that tapers to a point, grass cap, the black tower
    const island = new THREE.Group();
    const under = new THREE.Mesh(lumpy(new THREE.ConeGeometry(14, 22, 18, 6), 0.12, 1), clay('#5a1f16'));
    under.rotation.x = Math.PI;
    under.position.y = -11;
    const cap = new THREE.Mesh(lumpy(new THREE.SphereGeometry(14.5, 24, 10, 0, TAU, 0, Math.PI / 2), 0.05, 2), clay('#6d6a3e'));
    cap.scale.y = 0.18;
    const tower = new THREE.Mesh(lumpy(new THREE.CylinderGeometry(1.6, 2.1, 16, 14, 4), 0.06, 3), clay('#141010'));
    tower.position.set(4, 8, -3);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.4, 16), clay('#1e1715'));
    top.position.set(4, 16, -3);
    const pane = new THREE.Mesh(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({ color: '#ffcf8a' }));
    pane.position.set(4, 11, -1.2);
    island.add(under, cap, tower, top, pane);
    // the stair winding round the tower: clay steps, two turns to the top
    const STEPS = 40;
    const stepGeo = new THREE.BoxGeometry(1.1, 0.18, 0.6), stepMat = clay('#2a1d1a');
    const stairAt = (s, out) => {
      const a = s * 0.33 + 1.2, r = 2.6;
      return out.set(4 + Math.cos(a) * r, 2.6 + (s / STEPS) * 13.4, -3 + Math.sin(a) * r);
    };
    const tmpV = new THREE.Vector3();
    for (let s = 0; s < STEPS; s++) {
      const st = new THREE.Mesh(stepGeo, stepMat);
      stairAt(s, st.position);
      st.rotation.y = -(s * 0.33 + 1.2);
      island.add(st);
    }
    scene.add(island);

    // the road of floating stones, climbing up to the island's edge
    const stones = new THREE.Group();
    const stoneAt = (i) => new THREE.Vector3(Math.sin(i * 0.35) * 3, -14 + i * 0.55, 14 + (26 - i) * 4.2);
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Mesh(lumpy(new THREE.CylinderGeometry(2.6, 1.6, 1.2, 10), 0.15, 10 + i), clay(i % 2 ? '#6a2a1e' : '#5e2419'));
      s.position.copy(stoneAt(i));
      stones.add(s);
    }
    scene.add(stones);

    // clouds of clay puffs, drifting through
    const puffs = [];
    for (let c = 0; c < 22; c++) {
      const g = new THREE.Group();
      for (let n = 0; n < 6; n++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd(n, c) * 2.5, 12, 8), clay('#e7a08a'));
        b.position.set((n - 2.5) * 2.2, rnd(n, c + 50) * 1.5, rnd(n, c + 90) * 2);
        b.scale.y = 0.7;
        g.add(b);
      }
      g.userData = { x0: (rnd(c, 1) - 0.5) * 260, y: -30 + rnd(c, 2) * 60, z: -40 - rnd(c, 3) * 160, sp: 1 + rnd(c, 4) * 2 };
      puffs.push(g);
      scene.add(g);
    }
    const puffMats = [];
    puffs.forEach((g) => g.children.forEach((b) => puffMats.push(b.material)));

    // one light for every song on the road
    const N = 100;
    const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N);
    const warm = ['#ffd27a', '#ff9a6a', '#ffe6b8', '#f7b0c0', '#9fd4ff', '#c8f0a8'];
    for (let i = 0; i < N; i++) lights.setColorAt(i, new THREE.Color(warm[i % warm.length]));
    lights.frustumCulled = false;
    scene.add(lights);
    const dummy = new THREE.Object3D();

    // the road of light that opens at the end
    const ahead = new THREE.Mesh(new THREE.PlaneGeometry(3, 220), new THREE.MeshBasicMaterial({ color: '#ffe2b8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    ahead.rotation.x = -Math.PI / 2;
    ahead.position.set(-6, 1.2, -120);
    scene.add(ahead);

    const truck = kit.suv3d(THREE, { paint: 0x2b3a46, glass: 0x7a8f9e, head: 0xfff0d8 });
    claify(truck, [0xfff0d8, 0xff2a3a]);
    const ronin = kit.walker3d(THREE, 0x1a1210);
    claify(ronin);
    kit.shoot3d(THREE, ronin, 0);
    scene.add(truck, ronin);

    // in the driver's seat: dash, wheel and two clay hands, carried by the camera
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), clay('#1d2630'));
    dash.position.set(0.35, -0.4, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 10, 28), clay('#151b22'));
    wheel.position.set(0, -0.3, -0.55);
    wheel.rotation.x = -0.35;
    const hands = [-1, 1].map((d) => {
      const hd = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.08, 6, 10), clay('#c98b6a'));
      hd.position.set(d * 0.2, -0.26, -0.52);
      hd.rotation.z = d * 0.8;
      return hd;
    });
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.6), clay('#2b3a46'));
    hood.position.set(0.35, -0.62, -2.1);
    cab.add(dash, wheel, ...hands, hood);
    // looking down at two open hands, for the release
    const palms = new THREE.Group();
    [-1, 1].forEach((d) => {
      const pm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), clay('#c98b6a'));
      pm.scale.set(1, 0.45, 1.3);
      pm.position.set(d * 0.13, -0.19, -0.5);
      pm.rotation.z = -d * 0.4;
      palms.add(pm);
      for (let f = 0; f < 4; f++) {
        const fg = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.07, 4, 8), clay('#c98b6a'));
        fg.position.set(d * (0.08 + f * 0.035), -0.17, -0.63);
        fg.rotation.x = -1.2;
        palms.add(fg);
      }
    });
    camera.add(cab, palms);
    // the viewfinder brackets and a shutter, for the photographs
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#fff1e6', transparent: true, opacity: 0.85, depthTest: false, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), fm), b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), fm);
      a.position.set(sx * 0.103, sy * 0.075, 0);
      b.position.set(sx * 0.13, sy * 0.048, 0);
      a.renderOrder = b.renderOrder = 999;
      finder.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.02, 32), fm);
    focus.renderOrder = 999;
    finder.add(focus);
    const shutters = [1, -1].map((d) => {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshBasicMaterial({ color: '#120404', depthTest: false, fog: false }));
      s.renderOrder = 1000;
      s.userData.d = d;
      finder.add(s);
      return s;
    });
    finder.position.z = -0.3;
    camera.add(finder);
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: '#ffe8d0', transparent: true, opacity: 0, depthTest: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 1001;
    camera.add(veil);

    const TOWER = new THREE.Vector3(4, 16.2, -3);
    // the height of the grass cap at a point, so feet and wheels sit on it
    const ground = (x, z) => 2.61 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (14.5 * 14.5)));
    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), c = new THREE.Color();
    const PARK = new THREE.Vector3(-6, 0, 9);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const E = f.energy ?? 0.8;
        const { i: ch, u } = cut(p, MARKS);
        const run = every(f, CADENCE[ch]);
        const k = (run.i + ch) % 4;
        const beat0 = Math.floor(MARKS[ch] * f.len * f.bpm / 60); // the beat each chapter starts on

        // the sky: red, a storm in the middle, deepening at the climax, then morning
        const storm = ch === 5 ? smooth(0, 0.4, u) : ch === 6 ? 1 - smooth(0.2, 1, u) * 0.7 : ch === 7 ? 0.3 * (1 - u) : 0;
        const morning = ch === 9 ? smooth(0, 0.9, u) : ch === 10 ? 1 : ch === 8 ? 0.12 * smooth(0.7, 1, u) : 0;
        c.copy(RED).lerp(DEEP, ch === 8 ? 0.35 : ch === 7 ? 0.25 : 0.1).lerp(STORM, storm * 0.7).lerp(GOLD, morning * 0.7).lerp(DAWN, morning * morning * 0.5);
        if (ch === 8) c.lerp(GOLD, 0.12 * down * E);
        scene.background.copy(c);
        scene.fog.color.copy(c);
        scene.fog.near = 30 - storm * 20;
        scene.fog.far = 260 - storm * 150;
        hemi.color.set('#ffb38a').lerp(DAWN, morning);
        hemi.intensity = 1 - storm * 0.4;
        pane.material.color.set('#ffcf8a').multiplyScalar(0.8 + 0.4 * beat);

        const iy = Math.sin(t * 0.4) * 0.4;
        island.position.y = iy;
        const puffSpeed = 1 + storm * 5;
        puffs.forEach((g) => {
          const d = g.userData;
          g.position.set(((d.x0 + t * d.sp * 3 * puffSpeed + 130) % 260 + 260) % 260 - 130, d.y + storm * (25 - d.y * 0.4), d.z * (1 - storm * 0.5));
        });
        puffMats.forEach((mt) => mt.color.set('#e7a08a').lerp(STORM, storm * 0.8));
        stones.children.forEach((s, i) => { s.position.y = -14 + i * 0.55 + Math.sin(t * 0.8 + i) * 0.15; });
        stones.visible = ch <= 2;

        // the lights: arriving one per beat, scattering in the weather, wheeling at the climax, let go
        const arrived = ch < 4 ? 0 : ch === 4 ? Math.min(N, Math.floor(bar) - beat0) : N;
        lights.visible = ch >= 4;
        const orbit = ch === 8 ? 0.9 : ch === 7 ? 0.55 : 0.3;
        const release = ch === 8 ? smooth(0.6, 1, u) : ch >= 9 ? 1 : 0;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU * 3 + t * (orbit + (i % 5) * 0.04) + (ch === 8 ? f.n * 0.05 : 0);
          let ring = 3 + (i % 7) * 0.6;
          ring *= 1 + storm * (1 + rnd(i, 71) * 2) + (ch === 8 ? 0.25 * beat * E : 0);
          const rise = release * (12 + (i % 9) * 4) + (ch >= 9 ? 30 : 0);
          dummy.position.set(TOWER.x + Math.cos(a) * ring, TOWER.y + 0.6 + Math.sin(i * 1.7 + t) * 0.6 + (i % 4) * 0.4 + rise + storm * (rnd(i, 72) - 0.5) * 12 + iy, TOWER.z + Math.sin(a) * ring);
          const born = ch > 4 ? 1 : i < arrived ? Math.min(1, (bar - beat0 - i) * 2) : 0;
          const pulse = 1 + (ch >= 7 ? 0.9 : 0.4) * beat * ((i % 3) === f.n % 3 ? 1 : 0.3);
          dummy.scale.setScalar(Math.max(0, born) * pulse * (1 - storm * 0.3) * (ch >= 9 ? 1.5 : ch >= 7 ? 1.7 : 1.2));
          dummy.updateMatrix();
          lights.setMatrixAt(i, dummy.matrix);
        }
        lights.instanceMatrix.needsUpdate = true;
        ahead.material.opacity = ch === 10 ? smooth(0, 0.4, u) * (0.5 + 0.15 * beat) : ch === 9 ? smooth(0.6, 1, u) * 0.3 : 0;

        // the SUV: driving the stones, parked at the edge, then onto the road of light
        const T = truck.position;
        truck.rotation.set(0, 0.5, 0);
        let driving = false;
        if (ch === 1) {
          driving = true;
          const sIdx = lerp(0, 25, smooth(0, 1, u));
          const i0 = Math.floor(sIdx), fr = sIdx - i0;
          T.lerpVectors(stoneAt(i0), stoneAt(Math.min(25, i0 + 1)), fr);
          T.y += 0.6 + Math.abs(Math.sin(Math.PI * bar)) * 0.25 * E; // hopping stone to stone on the beat
          truck.rotation.set(-0.12, Math.sin(i0 * 0.35) * 0.3, Math.sin(Math.PI * bar) * 0.04);
        } else if (ch === 10) {
          driving = true;
          const go = smooth(0.15, 1, u);
          T.set(PARK.x, ground(PARK.x, PARK.z) - 0.15 + iy + go * 1.2, lerp(PARK.z, -80, go));
          truck.rotation.set(0, 0, 0);
        } else T.set(PARK.x, ground(PARK.x, PARK.z) - 0.15 + iy, PARK.z);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 8 : 0; });
        truck.userData.gate.rotation.x = ch === 9 ? 1.1 : 0;

        // the ronin
        const R = ronin.position;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        ronin.visible = ch >= 2 && ch <= 9;
        if (ch === 2) {
          const wu = Math.min(1, (bar - beat0) / 28);
          const rx = lerp(-4, 1.2, wu), rz = lerp(7, 0.4, wu);
          R.set(rx, ground(rx, rz) + iy + Math.abs(Math.sin(Math.PI * bar)) * 0.08, rz);
          ronin.rotation.y = Math.atan2(-(1.2 + 4), -(0.4 - 7)) + Math.PI;
        } else if (ch === 3) {
          // one stair per beat
          const s = Math.min(STEPS - 1, Math.max(0, bar - beat0 - 2));
          const s0 = Math.floor(s), fr = smooth(0, 0.6, s - s0);
          stairAt(s0, R);
          stairAt(Math.min(STEPS - 1, s0 + 1), tmpV);
          R.lerp(tmpV, fr);
          R.y += 0.09 + iy + Math.abs(Math.sin(Math.PI * bar)) * 0.06;
          ronin.rotation.y = -(s * 0.33 + 1.2) + Math.PI;
        } else if (ch >= 4 && ch <= 8) {
          R.set(TOWER.x, TOWER.y + iy, TOWER.z);
          if (ch === 7 || ch === 8) kit.dance3d(ronin, ch === 8 ? bar : bar / 2, 0);
          else if (ch === 5) { ronin.rotation.z = Math.sin(t * 2.3) * 0.08 * storm; ronin.rotation.y = Math.sin(t * 0.5) * 0.6; }
          else ronin.rotation.y = Math.sin(t * 0.4) * 0.5 + (ch === 6 ? Math.floor(bar / 4) * 0.9 : 0);
        } else if (ch === 9) {
          R.set(-3.4, ground(-3.4, 11.6) + iy, 11.6);
          ronin.rotation.y = 0.5 + Math.PI;
          ronin.scale.set(1, 0.72, 1);
        }
        const cam = ronin.userData.cam;
        cam.visible = ch === 6;
        const shot = ch === 6 ? Math.exp(-((bar % 4) * 7)) : 0;
        cam.userData.bulb.material.opacity = shot;
        cam.userData.bulb.scale.setScalar(0.4 + 4 * shot);

        // ---------- the camera, cut on the music ----------
        let fov = 50, pov = 'none';
        const bob = beat * (ch === 8 ? 0.12 : 0.04) * E;
        const dx = Math.sin(t * 0.31) * 0.8, dy = Math.cos(t * 0.27) * 0.3;
        const TW = tmp.set(TOWER.x, TOWER.y + iy, TOWER.z);
        if (ch === 0) { camera.position.set(lerp(-44, -22, u) + dx * 2, lerp(4, 10, u) + dy, lerp(74, 60, u)); look.set(2, 4, -3); fov = 45; }
        else if (ch === 1) {
          if (k === 0 || k === 2) {
            // the driver's seat: climbing the stones toward the island
            pov = 'cab';
            camera.position.set(T.x - 0.35, T.y + 1.0 + bob * 0.4, T.z - 0.3);
            look.set(T.x * 0.5 + Math.sin(t * 0.7) * 4, T.y + 1.2 + (k === 2 ? 3 : 0.5) + Math.sin(t * 0.5), T.z - 20);
            fov = 62;
            wheel.rotation.z = Math.sin(t * 0.9) * 0.3;
          } else if (k === 1) { camera.position.set(T.x + 12 + dx, T.y + 2 + dy, T.z + 4); look.set(T.x, T.y + 1, T.z - 2); fov = 45; }
          else { camera.position.set(T.x - 3, T.y + 14, T.z + 16); look.set(T.x, T.y, T.z - 10); fov = 50; }
        } else if (ch === 2) {
          if (k === 0) { camera.position.set(-20 + dx, 4.5 + iy, 3); look.set(0, 3 + iy, 3); fov = 44; }
          else if (k === 1) { camera.position.set(R.x - 1.5, R.y + 2.2, R.z + 4); look.set(TW.x, TW.y - 3, TW.z); fov = 48; }
          else if (k === 2) { camera.position.set(R.x + 2.5, R.y + 1.3 + bob, R.z - 1.5); look.set(R.x, R.y + 1.2, R.z); fov = 40; }
          else {
            // the ronin's own eyes, tilting up the black tower
            pov = 'eyes';
            camera.position.set(R.x, R.y + 1.5, R.z);
            look.set(TW.x, lerp(TW.y - 10, TW.y + 4, run.u), TW.z);
            fov = 58;
          }
        } else if (ch === 3) {
          if (k === 0) { camera.position.set(TW.x + 14 + dx, R.y + 1 + dy, TW.z + 10); look.set(TW.x, R.y + 0.5, TW.z); fov = 44; }
          else if (k === 1) { camera.position.set(R.x + (R.x - TW.x) * 2.6, R.y + 2.4 + bob, R.z + (R.z - TW.z) * 2.6); look.set(R.x, R.y + 1, R.z); fov = 45; }
          else if (k === 2) { camera.position.set(TW.x + 1, R.y - 6, TW.z + 9); look.set(R.x, R.y + 2, R.z); fov = 50; }
          else { camera.position.set(TW.x - 4, TW.y + 10, TW.z + 6); look.set(R.x, R.y, R.z); fov = 45; }
        } else if (ch >= 4 && ch <= 8) {
          // the top of the tower: orbit, close, low, the viewfinder, own open hands
          const kk = ch === 8 ? [0, 1, 4, 2, 3, 1][run.i % 6] : ch === 6 ? [3, 0, 3, 1][run.i % 4] : k;
          if (kk === 0) {
            const a = t * (ch === 8 ? 0.4 : 0.15);
            camera.position.set(TW.x + Math.cos(a) * 7, TW.y + 1.8 + dy, TW.z + Math.sin(a) * 7);
            look.set(TW.x, TW.y + 1.3, TW.z);
          } else if (kk === 1) { camera.position.set(TW.x + 2.4, TW.y + 1.6 + bob, TW.z + 2.4); look.set(TW.x, TW.y + 1.3, TW.z); fov = 42; }
          else if (kk === 2) { camera.position.set(TW.x - 16 + dx, TW.y - 9, TW.z + 18); look.set(TW.x, TW.y + 2, TW.z); fov = 40; }
          else if (kk === 3) {
            // through the ronin's viewfinder (or, out of the storm, their own eyes)
            pov = ch === 6 ? 'finder' : 'eyes';
            const a = ch === 6 ? Math.floor(bar / 4) * 0.9 : t * 0.2;
            camera.position.set(TW.x, TW.y + 1.45, TW.z);
            look.set(TW.x + Math.cos(a) * 6, TW.y + 1.4 + Math.sin(t * 0.7) * 0.6, TW.z + Math.sin(a) * 6);
            fov = 55;
          } else {
            // own hands open, the lights going up out of them
            pov = 'hands';
            camera.position.set(TW.x, TW.y + 1.5, TW.z + 1);
            look.set(TW.x + dx * 0.5, TW.y + lerp(0.3, 8, smooth(0.1, 0.9, ch === 8 ? Math.max(run.u, release) : run.u)), TW.z - 6);
            fov = 58;
          }
        } else if (ch === 9) {
          if (k === 0) { camera.position.set(lerp(-24, -30, u), lerp(6, 9, u), lerp(30, 38, u)); look.set(-2, 3, -10); }
          else if (k === 1) { camera.position.set(R.x + 2.4, R.y + 1.1 + bob, R.z + 2.2); look.set(R.x, R.y + 0.9, R.z); fov = 42; }
          else if (k === 2) {
            // over the ronin's shoulder, out past the island's edge into the turning sky
            camera.position.set(R.x - 0.4, R.y + 1.6, R.z + 1.4);
            look.set(-10 + dx * 3, 10, -80);
            fov = 55;
          } else { camera.position.set(PARK.x + 6, ground(PARK.x, PARK.z) + 0.6 + iy, PARK.z - 6); look.set(PARK.x, 1.5 + iy, PARK.z); fov = 44; }
        } else {
          if (k % 2 === 0) {
            pov = 'cab';
            camera.position.set(T.x - 0.35, T.y + 1.8 + bob * 0.4, T.z - 0.3);
            look.set(-6 + Math.sin(t * 0.5) * 2, T.y + 0.6, T.z - 30);
            fov = 62;
            wheel.rotation.z = Math.sin(t * 0.6) * 0.1;
          } else { camera.position.set(T.x - 9 + dx, T.y + 4, T.z + 12); look.set(T.x, T.y, T.z - 20); fov = 50; }
        }
        camera.position.y += bob * 0.5;
        if (pov === 'none') {
          tmp.subVectors(look, camera.position);
          const dist = tmp.length();
          camera.position.addScaledVector(tmp.normalize(), Math.min(dist * 0.25, 2.5) * run.u);
          fov *= 1 - 0.05 * run.u;
        }
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (pov === 'eyes' || pov === 'finder' || pov === 'hands') ronin.visible = false;
        if (pov === 'cab') truck.visible = false;
        else truck.visible = true;
        cab.visible = pov === 'cab';
        palms.visible = pov === 'hands';
        palms.position.y = beat * 0.012;
        finder.visible = pov === 'finder';
        focus.scale.setScalar(1 + 0.3 * beat);
        const close = Math.exp(-((bar % 4) * 9));
        shutters.forEach((s) => { s.position.y = s.userData.d * (0.1 + 0.15 * (1 - close)); });

        // a soft flash at the cuts in the build and climax, a dip elsewhere
        const flash = run.hit * (ch === 8 ? 0.4 : ch === 7 ? 0.25 : 0.12) + (pov === 'finder' ? 0.3 * close : 0);
        veil.material.color.set(ch >= 7 && ch <= 8 || pov === 'finder' ? '#ffe8d0' : '#200404');
        veil.material.opacity = Math.min(0.45, ch === 0 ? 0 : flash);
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
