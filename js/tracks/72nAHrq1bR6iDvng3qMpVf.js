// Stop the Dams — quiet grief for a valley, and a plea to let the water run.
// STYLE: flat-shaded low poly in thick, rust-coloured fog.
// STORY: the ronin drives the SUV down into a valley of red stone heads, walks
// among them, photographs them, camps one night beside them. In the morning
// the water starts to climb; they pack, drive out ahead of it, and from the
// last high ground watch the heads go under, then sit in the rain by the open
// tailgate and take one last picture of a lake that was a river.
//   0 the valley from above (title)     1 the drive down (wide, driver's seat, chase, wheel)
//   2 walking in among the heads        3 photographs, and the viewfinder
//   4 a night camp by the river         5 the water starts to climb
//   6 packing up in a hurry             7 the climb out
//   8 the heads go under                9 the last high ground, in the rain
const MARKS = [0, 0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.87];
const HEAT = [0.3, 0.4, 0.45, 0.5, 0.35, 0.6, 0.75, 0.85, 1, 0.45];
const RUN = [8, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '3d',
  look: { fg: '#f1dfd6', accent: '#d9846f', scrim: '#2a1517' },
  style: { overlay: 'grain', grade: 'saturate(0.85)', type: 'serif', kick: 0.5 },
  acts: [
    act(1, 'The road goes down to where the river runs.'),
    act(2, 'Someone carved these faces to listen to it.'),
    act(3, 'You take their pictures, so someone remembers.'),
    act(4, 'One night beside them, by the water.'),
    act(5, 'By morning the river has stopped running. It is rising.'),
    act(6, 'Take what you can carry.'),
    act(7, 'Climb. Do not look back yet.'),
    act(8, 'Now look. One face at a time, it takes them.'),
    act(9, 'Let the river run. It was never ours to hold.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, clamp } = kit;
    const scene = new THREE.Scene();
    const FOG = new THREE.Color('#5e3a38'), NIGHT = new THREE.Color('#1d1622'), WET = new THREE.Color('#3e2a30');
    scene.background = FOG.clone();
    scene.fog = new THREE.Fog(FOG, 14, 95);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    scene.add(camera);

    const hemi = new THREE.HemisphereLight('#e7b7a3', '#2a1414', 1.4);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#ffd2b8', 1.6);
    sun.position.set(-30, 40, 20);
    scene.add(sun);

    // the valley: a river bed between two long slopes
    const bend = (z) => 3 * Math.sin(z * 0.05);
    const H = (x, z) => {
      const d = Math.abs(x - bend(z));
      const side = 11 * smooth(3, 22, d);
      const n = 0.5 * Math.sin(x * 0.7 + z * 0.3) * Math.sin(z * 0.45 - x * 0.2) + 0.35 * Math.sin(x * 1.9 + z * 1.3);
      return side + n * (0.3 + 0.7 * smooth(2, 10, d));
    };
    const terrain = new THREE.PlaneGeometry(110, 170, 55, 85).toNonIndexed();
    terrain.rotateX(-Math.PI / 2);
    terrain.translate(0, 0, -55);
    {
      const pos = terrain.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
      const low = new THREE.Color('#5a2a26'), high = new THREE.Color('#a8665c'), dust = new THREE.Color('#c9958a');
      for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
      for (let f = 0; f < pos.count; f += 3) {
        const y = (pos.getY(f) + pos.getY(f + 1) + pos.getY(f + 2)) / 3;
        c.copy(low).lerp(high, smooth(0, 10, y)).lerp(dust, rnd(f, 3) * 0.18);
        for (let v = 0; v < 3; v++) col.set([c.r, c.g, c.b], (f + v) * 3);
      }
      terrain.setAttribute('color', new THREE.BufferAttribute(col, 3));
      terrain.computeVertexNormals();
    }
    scene.add(new THREE.Mesh(terrain, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));

    // the water: a low-poly sheet that breathes and climbs
    const water = new THREE.PlaneGeometry(110, 170, 30, 46).toNonIndexed();
    water.rotateX(-Math.PI / 2);
    water.translate(0, 0, -55);
    const base = water.attributes.position.array.slice();
    const sea = new THREE.Mesh(water, new THREE.MeshLambertMaterial({ color: '#9a6f78', emissive: '#2a1a22', flatShading: true, transparent: true, opacity: 0.82 }));
    scene.add(sea);

    // the heads: red stone, brow and nose and chin; their eye hollows glow faintly, listening
    const stone = new THREE.MeshLambertMaterial({ color: '#8c3b33', flatShading: true });
    const hollow = new THREE.MeshBasicMaterial({ color: '#2a1010' });
    const heads = [];
    const spots = [[-2.5, -30], [3, -36], [-4, -44], [1.5, -50], [5, -58], [-3, -63], [0.5, -72]];
    for (const [hx, hz] of spots) {
      const g = new THREE.Group();
      const part = (geo, x, y, z) => { const mm = new THREE.Mesh(geo, stone); mm.position.set(x, y, z); g.add(mm); };
      part(new THREE.CylinderGeometry(0.9, 1.1, 5.2, 6), 0, 2.6, 0);
      part(new THREE.BoxGeometry(1.9, 0.5, 0.7), 0, 4.1, 0.75);
      part(new THREE.ConeGeometry(0.42, 1.8, 4), 0, 3.25, 1.1);
      for (const ex of [-0.45, 0.45]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.2), hollow); e.position.set(ex, 3.75, 1.0); g.add(e); }
      part(new THREE.BoxGeometry(1.3, 0.8, 0.8), 0, 1.8, 0.7);
      part(new THREE.BoxGeometry(2.0, 0.6, 1.8), 0, 5.35, 0);
      g.position.set(hx + bend(hz), H(hx + bend(hz), hz) - 0.4, hz);
      g.rotation.y = rnd(hx, 4) * 0.6 - 0.3;
      g.scale.setScalar(1 + rnd(hz, 5) * 0.3);
      scene.add(g);
      heads.push(g);
    }
    const HOLLOW = new THREE.Color('#2a1010'), EMBER = new THREE.Color('#c86a3a');

    const truck = kit.suv3d(THREE, { paint: 0x2a1a1a, glass: 0x5a3a3e, head: 0xffe0c0 });
    scene.add(truck);
    const ronin = kit.walker3d(THREE, 0x1c0f0f);
    scene.add(ronin);
    // a small fire for the night camp
    const fire = kit.glow(THREE, '#ff9a4a', 2.2);
    scene.add(fire);

    // first person, the driver's seat: built in camera space and carried by the camera
    const cab = new THREE.Group();
    camera.add(cab);
    {
      const dark = new THREE.MeshLambertMaterial({ color: '#241414', flatShading: true });
      const cloak = new THREE.MeshLambertMaterial({ color: '#1c0f0f', flatShading: true });
      const glove = new THREE.MeshLambertMaterial({ color: '#7a4632', flatShading: true });
      const add = (geo, mat, x, y, z, par = cab) => { const mm = new THREE.Mesh(geo, mat); mm.position.set(x, y, z); par.add(mm); return mm; };
      add(new THREE.BoxGeometry(3, 0.4, 0.6), dark, 0, -0.47, -1.0);
      add(new THREE.BoxGeometry(2.2, 0.08, 1.6), new THREE.MeshLambertMaterial({ color: '#2a1a1a', flatShading: true }), 0, -0.42, -2.1);
      add(new THREE.BoxGeometry(3.4, 0.25, 1.2), dark, 0, 0.5, -0.8);
      for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.2, 0.06), dark, sx * 0.86, 0.05, -0.9).rotation.z = sx * 0.3;
      add(new THREE.BoxGeometry(0.15, 0.045, 0.02), dark, 0.12, 0.27, -0.6);
      const glass = add(new THREE.BoxGeometry(0.13, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: '#7a5a5a', fog: false }), 0.12, 0.27, -0.588);
      cab.userData.mirror = glass;
      const wheel = new THREE.Group();
      wheel.position.set(-0.02, -0.25, -0.62);
      wheel.rotation.x = 0.25;
      cab.add(wheel);
      cab.userData.wheel = wheel;
      add(new THREE.TorusGeometry(0.22, 0.022, 6, 24), dark, 0, 0, 0, wheel);
      add(new THREE.BoxGeometry(0.42, 0.03, 0.02), dark, 0, -0.04, 0, wheel);
      add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), dark, 0, -0.04, 0, wheel).rotation.x = Math.PI / 2;
      for (const sx of [-1, 1]) {
        const hand = new THREE.Group();
        hand.position.set(sx * 0.19, 0.11, 0.02);
        hand.rotation.z = -sx * 0.5;
        wheel.add(hand);
        add(new THREE.BoxGeometry(0.075, 0.085, 0.045), glove, 0, -0.01, 0.03, hand);
        for (let f = 0; f < 4; f++) add(new THREE.BoxGeometry(0.017, 0.022, 0.06), glove, -0.027 + f * 0.018, 0.035, -0.0, hand);
        add(new THREE.BoxGeometry(0.02, 0.05, 0.02), glove, -sx * 0.045, 0.02, 0.04, hand).rotation.z = sx * 0.6;
        const sleeve = add(new THREE.CylinderGeometry(0.05, 0.08, 0.6, 7), cloak, sx * 0.08, -0.3, 0.2, hand);
        sleeve.rotation.x = -0.9;
        sleeve.rotation.z = -sx * 0.2;
      }
    }
    cab.visible = false;

    // the viewfinder: four corner brackets and a centre ring, laid over the lens
    const finder = new THREE.Group();
    camera.add(finder);
    {
      const fm = new THREE.MeshBasicMaterial({ color: '#f1dfd6', fog: false, depthTest: false, transparent: true, opacity: 0.85 });
      const bar2 = (w2, h2, x, y) => { const mm = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), fm); mm.position.set(x, y, -0.5); mm.renderOrder = 10; finder.add(mm); };
      const X = 0.2, Y = 0.105, L = 0.03, T2 = 0.0025;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        bar2(L, T2, sx * (X - L / 2), sy * Y);
        bar2(T2, L, sx * X, sy * (Y - L / 2));
      }
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.008, 0.0095, 24), fm);
      ring.position.z = -0.5;
      ring.renderOrder = 10;
      finder.add(ring);
    }
    finder.visible = false;

    // a veil over the lens, for dips, the shutter and soft flashes
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.25;
    veil.renderOrder = 20;
    camera.add(veil);

    // rain, and dust in the air
    const RAIN = 600, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN * 6);
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d9b9b0', transparent: true, opacity: 0.35 }));
    rain.frustumCulled = false;
    scene.add(rain);
    const DUST = 260, dustPos = new Float32Array(DUST * 3), dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#f1c9b4', size: 0.09, map: kit.dot(THREE), transparent: true, depthWrite: false, opacity: 0.6 }));
    dust.frustumCulled = false;
    scene.add(dust);

    // the road down, and the climb out
    const down = (s) => { const x = lerp(24, 8, s), z = lerp(8, -24, s); return [x, H(x, z), z]; };
    const up = (s) => { const x = lerp(12, 21, s), z = lerp(-27, -6, s); return [x, H(x, z), z]; };
    const place = (path, s, spin) => {
      const [x, y, z] = path(s), [x2, , z2] = path(Math.min(1, s + 0.02));
      const [x0, , z0] = path(Math.max(0, s - 0.02));
      truck.position.set(x, y, z);
      truck.rotation.set(0, Math.atan2(-(x2 - x0), -(z2 - z0)), 0);
      truck.userData.wheels.forEach((wh) => { wh.rotation.x = -spin; });
    };
    const look = new THREE.Vector3(), OFF = new THREE.Vector3(), AHEAD = new THREE.Vector3(), V = new THREE.Vector3();
    const onGround = (x, z, lift = 0) => ronin.position.set(x, H(x, z) + lift, z);
    const fogC = new THREE.Color();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down: dn } = f;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
        const run = every(f, RUN[ch]);
        const fr = run.i, ru = run.u;
        const bob = bounce(f);

        // how high the water stands, chapter by chapter
        const level = [0.15, 0.15, 0.2, 0.3, 0.4, lerp(0.6, 1.9, u), lerp(1.9, 3.1, u), lerp(3.1, 4.2, u), lerp(4.2, 7.2, smooth(0, 0.9, u)), 7.4][ch];
        const breath = 0.18 * Math.sin(t * 1.1) + 0.16 * beat * heat; // the accordion's breath, and the beat
        const wp = water.attributes.position.array;
        for (let i = 0; i < wp.length; i += 3) {
          const x = base[i], z = base[i + 2];
          wp[i + 1] = level + breath * (0.6 + 0.4 * Math.sin(z * 0.08)) + 0.22 * Math.sin(x * 0.9 + t * 1.7 + z * 0.4) + 0.12 * Math.sin(z * 1.3 - t * 1.1);
        }
        water.attributes.position.needsUpdate = true;
        water.computeVertexNormals();
        hollow.color.copy(HOLLOW).lerp(EMBER, 0.6 * dn * heat + 0.2 * beat);

        // night for the camp; the light comes back grey and wet
        const night = ch === 4 ? 1 - smooth(0.85, 1, u) * 0.5 : 0;
        fogC.copy(FOG).lerp(WET, smooth(1, 6, level)).lerp(NIGHT, night);
        // lightning over the climax, once a bar at most, soft
        const storm = ch >= 7 && ch <= 8 ? dn * (rnd(Math.floor(bar / 4), 9) > 0.5 ? 1 : 0.3) : 0;
        scene.background.copy(fogC);
        scene.fog.color.copy(fogC);
        scene.fog.near = ch === 0 ? 30 : 12;
        scene.fog.far = ch === 0 ? 150 : 90 - 20 * smooth(5, 7, level);
        sun.intensity = (1.6 - 1.3 * night - 0.5 * smooth(2, 6, level)) + 0.25 * dn * heat + 1.2 * storm * heat;
        hemi.intensity = 1.4 - 0.9 * night + 0.6 * storm * heat;

        // default places
        truck.visible = true;
        ronin.visible = false;
        ronin.scale.set(1, 1, 1);
        ronin.rotation.set(0, 0, 0);
        truck.userData.gate.rotation.x = 0;
        fire.visible = false;
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        let flash = 0;

        // ---------- where everyone is ----------
        if (ch <= 1) place(down, ch === 0 ? 0.02 + 0.03 * u : u, t * 6);
        else if (ch <= 6) place(down, 1, 0);
        else if (ch === 7) place(up, smooth(0, 1, u), t * 7);
        else { place(up, 1, 0); truck.rotation.y = Math.PI / 2 + 0.3; }
        if (ch === 2) {
          // stepping in among the heads, one step a beat
          ronin.visible = true;
          const s = smooth(0, 1, u);
          onGround(lerp(7.2, 3.8, s), lerp(-25.5, -31.5, s), (1 - bob) * 0.08);
          ronin.rotation.set(0, 0.5, Math.sin(bar * Math.PI) * 0.06);
          truck.userData.gate.rotation.x = 0.0;
        }
        if (ch === 3) {
          ronin.visible = true;
          onGround(3.8, -31.5);
          ronin.rotation.y = 0.15 + Math.sin(Math.floor(fr / 2) * 1.7) * 0.4; // turning from face to face
          flash = kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = true;
        }
        if (ch === 4) {
          // night camp: tailgate up, sitting against the bumper, a small fire
          truck.userData.gate.rotation.x = 1.2;
          truck.rotation.y += Math.PI; // turned round, tail to the heads
          truck.updateMatrixWorld();
          ronin.visible = true;
          ronin.position.copy(truck.localToWorld(OFF.set(0.4, 0, 3.4)));
          ronin.position.y = H(ronin.position.x, ronin.position.z);
          ronin.rotation.y = truck.rotation.y + Math.PI + 0.5;
          ronin.scale.set(1, 0.62 + 0.02 * bob, 1);
          fire.visible = true;
          fire.position.copy(truck.localToWorld(OFF.set(-0.6, 0, 5.2)));
          fire.position.y = H(fire.position.x, fire.position.z) + 0.4;
          fire.material.opacity = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3) + 0.3 * beat;
          hemi.intensity += 0.25 * beat + 0.1 * Math.sin(t * 7);
          fire.scale.setScalar(1.8 + 0.8 * beat);
        }
        if (ch === 5) {
          // on the bank, watching the river climb
          ronin.visible = true;
          onGround(6.2, -28);
          ronin.rotation.y = 0.4;
          ronin.position.y += (1 - bob) * 0.02;
        }
        if (ch === 6) {
          // running back to the truck, then the gate comes down
          ronin.visible = u < 0.85;
          const s = smooth(0, 0.8, u);
          onGround(lerp(5.5, 8.6, s), lerp(-29, -24.8, s), Math.abs(Math.sin(bar * Math.PI * 2)) * 0.12);
          ronin.rotation.set(0, -2.4, Math.sin(bar * Math.PI * 2) * 0.1);
          truck.userData.gate.rotation.x = 1.2 * (1 - smooth(0.6, 0.85, u));
        }
        if (ch >= 8) {
          truck.userData.gate.rotation.x = ch === 9 ? 1.2 : 0;
          ronin.visible = true;
          if (ch === 8) { onGround(18.5, -9.5); ronin.rotation.y = 0.9; }
          else {
            // sitting beside the truck, out of its shadow, facing the lake
            truck.updateMatrixWorld();
            const sp = truck.localToWorld(OFF.set(1.7, 0, 0.6));
            onGround(sp.x, sp.z);
            ronin.rotation.y = Math.PI / 2 + 0.3;
            ronin.scale.set(1, 0.62, 1);
          }
        }

        // rain: from the morning on, harder through the climb
        const wet = [0, 0, 0, 0, 0, 0.4, 0.7, 1, 1, 0.8][ch];
        rain.visible = wet > 0;
        if (wet > 0) {
          const cx = camera.position.x, cz = camera.position.z, cy = camera.position.y;
          for (let i = 0; i < RAIN; i++) {
            const x = cx + (rnd(i, 1) - 0.5) * 30, z = cz + (rnd(i, 2) - 0.5) * 30;
            const y = cy + 8 - (((t * (9 + rnd(i, 3) * 4)) + rnd(i, 4) * 14) % 14);
            rainPos.set([x, y, z, x - 0.05, y - 0.5 - 0.3 * wet, z], i * 6);
          }
          rainGeo.attributes.position.needsUpdate = true;
          rain.material.opacity = 0.2 + 0.25 * wet + 0.15 * beat * heat;
        }

        // ---------- the framings ----------
        let fov = 50, fp = null, push = 1; // fp: first-person rig to show
        const T = truck.position, R = ronin.position;
        const k = fr;
        if (ch === 0) {
          // two aerials of the valley, the little truck crawling in at the top of the road
          fov = 50;
          if (k % 2 === 0) { camera.position.set(lerp(-14, 6, u), lerp(36, 30, u), 34 - 6 * ru); look.set(0, 0, -40); }
          else { camera.position.set(T.x + 10 - 4 * ru, T.y + 9, T.z + 16); look.set(0, 2, -35); }
        }
        if (ch === 1) {
          const c = k % 4;
          if (c === 0) { fov = 48; camera.position.set(T.x + 7 - ru, T.y + 4, T.z + 9); look.set(T.x - 2, T.y + 0.5, T.z - 6); }
          if (c === 1) fp = 'cab';
          if (c === 2) { fov = 55; camera.position.set(T.x + 2, T.y + 18 - 3 * ru, T.z + 14); look.set(T.x - 3, T.y, T.z - 12); }
          if (c === 3) {
            truck.updateMatrixWorld();
            fov = 42;
            camera.position.copy(truck.localToWorld(OFF.set(1.8 + ru, 0.5, -6.5)));
            look.copy(truck.localToWorld(AHEAD.set(0, 1, 0)));
          }
        }
        if (ch === 2) {
          const c = k % 3;
          if (c === 0) { fov = 46; const cx = R.x + 4.5, cz = R.z - 1 - ru; camera.position.set(cx, H(cx, cz) + 1.6, cz); look.set(R.x - 1, R.y + 1.2, R.z - 1.5); }
          if (c === 1) { fov = 44; camera.position.set(R.x + 0.8, R.y + 0.5, R.z - 2.4); look.set(R.x, R.y + 1.4, R.z); } // reverse: low, from among the heads
          if (c === 2) { const hd = heads[0].position; fov = 32; camera.position.set(hd.x + 3, hd.y + 3.6 + ru * 0.3, hd.z + 5); look.set(hd.x, hd.y + 3.8, hd.z); }
        }
        if (ch === 3) {
          const c = k % 4;
          if (c === 0) { fov = 42; camera.position.set(R.x + 3.5 - ru, R.y + 1.4, R.z + 3.5); look.set(R.x - 1, R.y + 1.6, R.z - 8); }
          if (c === 1 || c === 3) fp = 'finder';
          if (c === 2) { const hd = heads[1].position; fov = 38; camera.position.set(hd.x - 0.5, hd.y + 4.2, hd.z + 1.2); look.set(R.x, R.y + 1.3, R.z); } // from the stone's point of view
        }
        if (ch === 4) {
          const c = k % 3;
          if (c === 0) { fov = 46; camera.position.set(T.x + 6 + ru, T.y + 2.5, T.z + 9); look.set(R.x, R.y + 0.8, R.z); }
          if (c === 1) {
            // first person, sitting at the tailgate: knees down there, the fire, the heads beyond
            fov = 60;
            camera.position.set(R.x, R.y + 1.0 + bob * 0.01, R.z);
            look.set(heads[0].position.x, 3.2, heads[0].position.z);
          }
          if (c === 2) { const hd = heads[0].position; fov = 34; camera.position.set(hd.x + 1.5, hd.y + 2.2, hd.z + 6); look.set(hd.x, hd.y + 3.7, hd.z); }
        }
        if (ch === 5) {
          const c = k % 4;
          if (c === 0) { fov = 52; camera.position.set(Math.sin(t * 0.2) * 0.6, level + 0.45 + breath * 0.5, -18); look.set(0.5, level + 2.2, -50); }
          if (c === 1) { const hd = heads[k % 3].position; fov = 36; camera.position.set(hd.x + 2, level + 0.6, hd.z + 5.5); look.set(hd.x, level + 1.8, hd.z); }
          if (c === 2) { fov = 44; camera.position.set(R.x + 1.2, R.y + 1.8, R.z + 3.2); look.set(R.x - 4, level + 1, R.z - 12); } // over the shoulder
          if (c === 3) { fov = 60; camera.position.set(2, level + 5, -30); look.set(2.5, level, -36); } // down at the rings in the water
        }
        if (ch === 6) {
          const c = k % 3;
          if (c === 0) { fov = 50; camera.position.set(R.x + 4, R.y + 1.6, R.z + 4); look.set(R.x, R.y + 1, R.z); }
          if (c === 1) { fov = 40; camera.position.set(T.x - 1.5, T.y + 1.2, T.z + 7); look.set(T.x, T.y + 1.3, T.z + 2); } // the tailgate
          if (c === 2) { const hd = heads[k % 4].position; fov = 36; camera.position.set(hd.x + 2, level + 0.5, hd.z + 5); look.set(hd.x, level + 1.3, hd.z); }
        }
        if (ch === 7) {
          const c = k % 4;
          if (c === 0) { fov = 55; camera.position.set(T.x - 14, T.y + 12, T.z + 10); look.copy(T); }
          if (c === 1) fp = 'cab';
          if (c === 2) { fov = 48; camera.position.set(T.x - 7, level + 0.6, T.z - 2); look.set(T.x, T.y + 1, T.z); } // from the water, looking up
          if (c === 3) {
            truck.updateMatrixWorld();
            fov = 50;
            camera.position.copy(truck.localToWorld(OFF.set(0.5, 2.6, 7)));
            look.copy(truck.localToWorld(AHEAD.set(0, 0.5, -6)));
          }
        }
        if (ch === 8) {
          const c = k % 4;
          // each framing, the next head
          const hd = heads[Math.min(heads.length - 1, Math.floor(u * heads.length))].position;
          if (c === 0 || c === 2) { fov = 36 + (c ? 6 : 0); camera.position.set(hd.x + (c ? -2.5 : 2.5), level + 0.5 + breath * 0.4, hd.z + 5); look.set(hd.x, level + 1.6, hd.z); }
          if (c === 1) { fov = 46; camera.position.set(R.x - 1.5, R.y + 2.6, R.z + 4); look.set(lerp(R.x, hd.x, 0.05), R.y + 0.4, lerp(R.z, hd.z, 0.05)); push = 0.3; } // over their shoulder
          if (c === 3) { fov = 40; camera.position.set(R.x - 2.5, R.y + 1.2, R.z - 2.5); look.set(R.x, R.y + 1.4, R.z); } // their face, in the rain
        }
        if (ch === 9) {
          const c = k % 4;
          if (c === 0) { fov = 46; camera.position.set(lerp(27, 28, u), H(20, -6) + 2.6, lerp(3, 5, u)); look.set(2, 3, -45); }
          if (c === 1) fp = 'finder';
          if (c === 2) { fov = 38; camera.position.set(R.x - 2.6, R.y + 1.3, R.z - 1.4); look.set(R.x, R.y + 0.8, R.z); }
          if (c === 3) { fov = 50; camera.position.set(T.x + 8 - 3 * ru, T.y + 14, T.z + 12); look.set(T.x - 12, 2, T.z - 14); } // the crane up: a small truck over a new lake
        }

        // the camera: a slow push through each framing, a nod on every beat
        camera.fov = fov;
        cab.visible = fp === 'cab';
        finder.visible = fp === 'finder';
        if (fp === 'cab') {
          truck.visible = false;
          truck.updateMatrixWorld();
          camera.fov = 62;
          camera.position.copy(truck.localToWorld(OFF.set(-0.45, 1.55, 0.2)));
          look.copy(truck.localToWorld(AHEAD.set(-0.45, 0.6, -20)));
          camera.position.y += Math.sin(t * 7) * 0.02 + beat * 0.02 * heat;
          cab.userData.wheel.rotation.z = Math.sin(t * 0.7) * 0.18 + (1 - bob) * 0.03;
          cab.userData.mirror.material.color.set(ch === 7 ? '#9a6f78' : '#7a5a5a'); // the water, in the mirror
        }
        if (fp === 'finder') {
          ronin.visible = false;
          camera.fov = 30 - 4 * ru;
          camera.position.set(R.x, R.y + 1.45 * ronin.scale.y, R.z);
          const target = ch === 9 ? null : heads[1 + ((k >> 1) % (heads.length - 1))].position;
          if (target) look.set(target.x, target.y + 3.6, target.z);
          else look.set(lerp(-2, 4, ru), 3.5, -45);
        }
        if (fp) {
          // first person shakes a little with the breath
          camera.position.x += Math.sin(t * 1.3) * 0.01;
        } else {
          camera.position.x += Math.sin(t * 0.37) * 0.15;
          camera.position.y += Math.sin(t * 0.29) * 0.08 + (1 - bob) * 0.04 * heat;
          V.subVectors(look, camera.position).normalize();
          camera.position.addScaledVector(V, ru * (1 + heat) * push); // the push
        }
        camera.fov *= 1 - 0.02 * beat * heat;
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // dust drifts through every shot
        dust.visible = ch < 5;
        if (dust.visible) {
          for (let i = 0; i < DUST; i++) {
            const x = camera.position.x + (((rnd(i, 1) * 24 + t * 0.4) % 24) - 12);
            const y = camera.position.y + (rnd(i, 2) - 0.5) * 8 + Math.sin(t * 0.5 + i) * 0.3;
            const z = camera.position.z + (rnd(i, 3) - 0.5) * 24;
            dustPos.set([x, y, z], i * 3);
          }
          dustGeo.attributes.position.needsUpdate = true;
          dust.material.opacity = 0.35 + 0.3 * beat * heat;
        }

        // the veil: a quick dip in from black on each new framing, the shutter in the viewfinder,
        // and a soft flash on new phrases in the loud chapters
        const since = bar - fr * RUN[ch];
        let dip = ch > 0 && u > 0.01 ? Math.exp(-6 * since) * 0.85 : 0;
        if (ch > 0 && u < 0.04) dip = Math.max(dip, 1 - smooth(0, 0.04, u));
        let white = fp === 'finder' ? dn * 0.45 : 0;
        if (ch === 3) white = Math.max(white, flash * 0.15);
        if (f.pu * 16 < 1 && heat > 0.6) white = Math.max(white, 0.3 * dn * heat);
        white = Math.max(white, 0.35 * storm * heat);
        if (white > dip) { veil.material.color.set('#fff0e6'); veil.material.opacity = Math.min(0.5, white); }
        else { veil.material.color.set('#000000'); veil.material.opacity = dip; }
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
