// Stop the Dams — quiet grief for a valley, and a plea to let the water run.
// STYLE: flat-shaded low poly in thick, rust-coloured fog.
// STORY: the ronin drives the SUV down into a valley of red stone heads,
// photographs them, and climbs out ahead of the rising water to the last high
// ground, where they sit and watch the heads go under.
//   0 the valley from above (title)
//   1 the SUV winds down the side, then from the driver's seat: wheel, gloved hands, the road down
//   2 among the heads, a photograph, then through the ronin's own viewfinder
//   3 at water level: the surface breathes and rises
//   4 climbing out, water behind          5 parked on the last high ground, sitting beside it
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f1dfd6', accent: '#d9846f', scrim: '#2a1517' },
  style: { overlay: 'grain', grade: 'saturate(0.85)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'The road goes down to where the river runs.' },
    { at: 0.32, until: 0.47, text: 'Someone carved these faces to listen to it.' },
    { at: 0.48, until: 0.63, text: 'Now the water keeps rising, and they keep listening.' },
    { at: 0.64, until: 0.81, text: 'Take what you can carry. Climb.' },
    { at: 0.84, until: 0.97, text: 'Let the river run. It was never ours to hold.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    const FOG = new THREE.Color('#5e3a38');
    scene.background = FOG.clone();
    scene.fog = new THREE.Fog(FOG, 14, 95);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);
    scene.add(camera);

    scene.add(new THREE.HemisphereLight('#e7b7a3', '#2a1414', 1.4));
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

    // the heads: red stone, brow and nose and chin, standing in the river bed
    const stone = new THREE.MeshLambertMaterial({ color: '#8c3b33', flatShading: true });
    const heads = [];
    const spots = [[-2.5, -30], [3, -36], [-4, -44], [1.5, -50], [5, -58], [-3, -63], [0.5, -72]];
    for (const [hx, hz] of spots) {
      const g = new THREE.Group();
      const part = (geo, x, y, z) => { const mm = new THREE.Mesh(geo, stone); mm.position.set(x, y, z); g.add(mm); };
      part(new THREE.CylinderGeometry(0.9, 1.1, 5.2, 6), 0, 2.6, 0);
      part(new THREE.BoxGeometry(1.9, 0.5, 0.7), 0, 4.1, 0.75);
      part(new THREE.ConeGeometry(0.42, 1.8, 4), 0, 3.25, 1.1);
      const hollow = new THREE.MeshLambertMaterial({ color: '#2a1010', flatShading: true });
      for (const ex of [-0.45, 0.45]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.2), hollow); e.position.set(ex, 3.75, 1.0); g.add(e); }
      part(new THREE.BoxGeometry(1.3, 0.8, 0.8), 0, 1.8, 0.7);
      part(new THREE.BoxGeometry(2.0, 0.6, 1.8), 0, 5.35, 0);
      g.position.set(hx + bend(hz), H(hx + bend(hz), hz) - 0.4, hz);
      g.rotation.y = rnd(hx, 4) * 0.6 - 0.3;
      g.scale.setScalar(1 + rnd(hz, 5) * 0.3);
      scene.add(g);
      heads.push(g);
    }

    const truck = kit.suv3d(THREE, { paint: 0x2a1a1a, glass: 0x5a3a3e, head: 0xffe0c0 });
    scene.add(truck);
    const ronin = kit.walker3d(THREE, 0x1c0f0f);
    scene.add(ronin);

    // first person, the driver's seat: built in camera space and carried by the camera
    const cab = new THREE.Group();
    camera.add(cab);
    {
      const dark = new THREE.MeshLambertMaterial({ color: '#241414', flatShading: true });
      const cloak = new THREE.MeshLambertMaterial({ color: '#1c0f0f', flatShading: true });
      const glove = new THREE.MeshLambertMaterial({ color: '#7a4632', flatShading: true });
      const add = (geo, mat, x, y, z, par = cab) => { const mm = new THREE.Mesh(geo, mat); mm.position.set(x, y, z); par.add(mm); return mm; };
      add(new THREE.BoxGeometry(3, 0.4, 0.6), dark, 0, -0.47, -1.0); // dashboard
      add(new THREE.BoxGeometry(2.2, 0.08, 1.6), new THREE.MeshLambertMaterial({ color: '#2a1a1a', flatShading: true }), 0, -0.42, -2.1); // hood
      add(new THREE.BoxGeometry(3.4, 0.25, 1.2), dark, 0, 0.5, -0.8); // roof liner
      for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.2, 0.06), dark, sx * 0.86, 0.05, -0.9).rotation.z = sx * 0.3; // pillars
      add(new THREE.BoxGeometry(0.15, 0.045, 0.02), dark, 0.12, 0.27, -0.6); // mirror
      add(new THREE.BoxGeometry(0.13, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: '#7a5a5a', fog: false }), 0.12, 0.27, -0.588);
      const wheel = new THREE.Group();
      wheel.position.set(-0.02, -0.25, -0.62);
      wheel.rotation.x = 0.25;
      cab.add(wheel);
      cab.userData.wheel = wheel;
      add(new THREE.TorusGeometry(0.22, 0.022, 6, 24), dark, 0, 0, 0, wheel);
      add(new THREE.BoxGeometry(0.42, 0.03, 0.02), dark, 0, -0.04, 0, wheel);
      add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10), dark, 0, -0.04, 0, wheel).rotation.x = Math.PI / 2;
      // two gloved hands at ten and two: palm, four fingers curled over the rim, thumb, sleeve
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
    const OFF = new THREE.Vector3(), AHEAD = new THREE.Vector3();

    // rain for the last shot
    const RAIN = 500, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(RAIN * 6);
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#d9b9b0', transparent: true, opacity: 0.35 }));
    scene.add(rain);

    // the road down, and the climb out
    const down = (s) => { const x = lerp(24, 8, s), z = lerp(8, -24, s); return [x, H(x, z), z]; };
    const up = (s) => { const x = lerp(12, 21, s), z = lerp(-27, -6, s); return [x, H(x, z), z]; };
    const place = (path, s) => {
      const [x, y, z] = path(s), [x2, , z2] = path(Math.min(1, s + 0.02));
      const [x0, , z0] = path(Math.max(0, s - 0.02));
      truck.position.set(x, y, z);
      truck.rotation.y = Math.atan2(-(x2 - x0), -(z2 - z0));
      truck.userData.wheels.forEach((wh) => { wh.rotation.x = -s * 60; });
    };
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);

        // how high the water stands, shot by shot
        const level = [0.15, 0.2, 0.6, lerp(1.2, 3.6, smooth(0, 1, u)), lerp(3.6, 4.6, u), 5.9][shot];
        const breath = 0.18 * Math.sin(t * 1.1) + 0.12 * beat; // the accordion's breath
        const wp = water.attributes.position.array;
        for (let i = 0; i < wp.length; i += 3) {
          const x = base[i], z = base[i + 2];
          wp[i + 1] = level + breath * (0.6 + 0.4 * Math.sin(z * 0.08)) + 0.22 * Math.sin(x * 0.9 + t * 1.7 + z * 0.4) + 0.12 * Math.sin(z * 1.3 - t * 1.1);
        }
        water.attributes.position.needsUpdate = true;
        water.computeVertexNormals();

        // where the SUV and the ronin are
        truck.visible = true;
        ronin.visible = shot === 2 || shot === 5;
        ronin.scale.set(1, 1, 1);
        ronin.rotation.set(0, 0, 0);
        truck.userData.gate.rotation.x = shot === 5 ? 1.2 : 0;
        if (shot <= 1) place(down, shot === 0 ? 0.02 : smooth(0, 1, u));
        if (shot === 2 || shot === 3) {
          place(down, 1);
          const [x, , z] = [4.2, 0, -27.5];
          ronin.position.set(x, H(x, z), z);
          ronin.rotation.y = 0.15; // facing the heads, upstream
        }
        if (shot === 4) place(up, smooth(0, 1, u));
        if (shot === 5) {
          place(up, 1);
          truck.rotation.y = Math.PI / 2 + 0.3; // nose out over the valley
          const x = 21.5, z = -3.7;
          ronin.position.set(x, H(x, z), z);
          ronin.rotation.y = Math.PI / 2 + 0.3;
          ronin.scale.set(1, 0.62, 1); // sitting against the wheel
        }

        // the photograph: a flash between the heads
        let flash = 0;
        if (shot === 2) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = shot === 2;
        sun.intensity = 1.6 + 2.2 * flash;

        rain.visible = shot === 5;
        if (shot === 5) {
          for (let i = 0; i < RAIN; i++) {
            const x = 6 + rnd(i, 1) * 26, z = -18 + rnd(i, 2) * 26;
            const y = 14 - (((t * (8 + rnd(i, 3) * 4)) + rnd(i, 4) * 14) % 14);
            rainPos.set([x, y, z, x - 0.05, y - 0.5, z], i * 6);
          }
          rainGeo.attributes.position.needsUpdate = true;
        }

        // the fog thickens with the water
        const fogC = FOG.clone().lerp(new THREE.Color('#3e2a30'), smooth(2, 6, level));
        scene.background.copy(fogC);
        scene.fog.color.copy(fogC);
        scene.fog.near = shot === 0 ? 30 : 12;
        scene.fog.far = shot === 0 ? 150 : 90;

        camera.fov = [50, 48, 40, 52, 55, 46][shot];
        const T = truck.position;
        if (shot === 0) { camera.position.set(lerp(-6, -2, u), lerp(36, 32, u), 34); look.set(0, 0, -40); }
        if (shot === 1) { camera.position.set(T.x + 7, T.y + 4, T.z + 9); look.set(T.x - 2, T.y + 0.5, T.z - 6); }
        if (shot === 2) { camera.position.set(lerp(9, 8, u), 1.9, lerp(-19, -21, u)); look.set(0, 3.2, -40); }
        if (shot === 3) { camera.position.set(Math.sin(t * 0.2) * 0.6, level + 0.45 + breath * 0.5, -18); look.set(0.5, level + 2.2, -50); }
        if (shot === 4) { camera.position.set(T.x - 14, T.y + 12, T.z + 10); look.copy(T); }
        if (shot === 5) { camera.position.set(lerp(27, 28, u), H(20, -6) + 2.6, lerp(3, 5, u)); look.set(2, 3, -45); }
        // first-person cuts inside shots 1 and 2
        const drive = shot === 1 && u >= 0.45, finderOn = shot === 2 && u >= 0.5;
        cab.visible = drive;
        finder.visible = finderOn;
        if (drive) {
          truck.visible = false;
          truck.updateMatrixWorld();
          camera.fov = 62;
          camera.position.copy(truck.localToWorld(OFF.set(-0.45, 1.55, 0.2)));
          look.copy(truck.localToWorld(AHEAD.set(-0.45, 0.6, -20)));
          camera.position.y += Math.sin(t * 7) * 0.02 + beat * 0.015; // the road under the tyres
          cab.userData.wheel.rotation.z = Math.sin(t * 0.7) * 0.18;
        }
        if (finderOn) {
          ronin.visible = false;
          camera.fov = 30;
          camera.position.set(4.2, H(4.2, -27.5) + 1.45, -27.5);
          const pan = smooth(0.5, 1, u);
          look.set(lerp(0.5, 3.5, pan), 3.4, -45);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
