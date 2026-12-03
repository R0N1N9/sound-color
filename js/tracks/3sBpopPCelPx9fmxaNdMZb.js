// muse — the last track, and the end of the road for now. Alone, suspended,
// and at peace with it: a tower on a floating rock in a red sky.
// STYLE: dreamlike soft clay in 3D: everything rounded and thumb-pressed,
// matte, lit warm, clouds made of clay puffs boiling slowly past.
// STORY: the ronin drives a road of floating stones up to an island in the
// sky, climbs the black tower, and finds every song of the journey circling
// it as small lights. They dance with them, let them go, and sit by the SUV
// as the red sky turns to morning and a new road of light opens ahead.
//   0 the island in the red sky (title)         1 POV: driving up the road of stones, hands on the wheel
//   2 parked at the edge; the walk to the tower    3 the top: a hundred lights circle; the ronin dances
//   4 POV: own hands opening, the lights rising     5 morning: sitting by the SUV, a new road of light
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fff1e6', accent: '#ff7a59', scrim: '#3a0806' },
  style: { overlay: 'grain', grade: 'saturate(1.05)', type: 'serif' },
  bloom: { strength: 0.45, radius: 0.55, threshold: 0.75 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Every road you took was climbing toward this.' },
    { at: 0.32, until: 0.47, text: 'Nobody up here but you. That was always the deal.' },
    { at: 0.48, until: 0.63, text: 'All of it was still with you. Every song.' },
    { at: 0.64, until: 0.81, text: 'Hold them a moment. Then let them go up.' },
    { at: 0.84, until: 0.97, text: 'The sky is turning. The road goes on.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const RED = new THREE.Color('#8a1408'), DEEP = new THREE.Color('#3a0806'), GOLD = new THREE.Color('#f2b07a'), DAWN = new THREE.Color('#f7d9b0');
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
    scene.add(island);

    // the road of floating stones, climbing up to the island's edge
    const stones = new THREE.Group();
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Mesh(lumpy(new THREE.CylinderGeometry(2.6, 1.6, 1.2, 10), 0.15, 10 + i), clay(i % 2 ? '#6a2a1e' : '#5e2419'));
      s.position.set(Math.sin(i * 0.35) * 3, -14 + i * 0.55, 14 + (26 - i) * 4.2);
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

    // one light for every song on the road
    const N = 100;
    const lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N);
    const warm = ['#ffd27a', '#ff9a6a', '#ffe6b8', '#f7b0c0', '#9fd4ff', '#c8f0a8'];
    for (let i = 0; i < N; i++) lights.setColorAt(i, new THREE.Color(warm[i % warm.length]));
    scene.add(lights);
    const dummy = new THREE.Object3D();

    // the road of light that opens at the end
    const ahead = new THREE.Mesh(new THREE.PlaneGeometry(3, 220), new THREE.MeshBasicMaterial({ color: '#ffe2b8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    ahead.rotation.x = -Math.PI / 2;
    ahead.position.set(0, 0.3, -125);
    scene.add(ahead);

    const truck = kit.suv3d(THREE, { paint: 0x2b3a46, glass: 0x7a8f9e, head: 0xfff0d8 });
    claify(truck, [0xfff0d8, 0xff2a3a]);
    const ronin = kit.walker3d(THREE, 0x1a1210);
    claify(ronin);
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

    const TOWER = new THREE.Vector3(4, 16.2, -3);
    // the height of the grass cap at a point, so feet and wheels sit on it
    const ground = (x, z) => 2.61 * Math.sqrt(Math.max(0, 1 - (x * x + z * z) / (14.5 * 14.5)));
    const look = new THREE.Vector3(), c = new THREE.Color();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        // the sky: red, deepening, then turning to morning at the end
        const morning = shot === 5 ? smooth(0, 0.9, u) : shot === 4 ? 0.15 * u : 0;
        c.copy(RED).lerp(DEEP, shot === 3 ? 0.35 : 0.1).lerp(GOLD, morning * 0.7).lerp(DAWN, morning * morning * 0.5);
        scene.background.copy(c);
        scene.fog.color.copy(c);
        hemi.color.set('#ffb38a').lerp(DAWN, morning);
        pane.material.color.set('#ffcf8a').multiplyScalar(0.8 + 0.4 * beat);

        island.position.y = Math.sin(t * 0.4) * 0.4;
        island.rotation.y = Math.sin(t * 0.1) * 0.05;
        puffs.forEach((g) => {
          const d = g.userData;
          g.position.set(((d.x0 + t * d.sp * 3 + 130) % 260) - 130, d.y, d.z);
        });
        stones.children.forEach((s, i) => { s.position.y = -14 + i * 0.55 + Math.sin(t * 0.8 + i) * 0.15; });
        stones.visible = shot <= 2;

        // the lights: hidden until the top, then circling, then rising away
        const shown = shot >= 3;
        lights.visible = shown;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * TAU * 3 + t * (0.3 + (i % 5) * 0.04), ring = 3 + (i % 7) * 0.6;
          const rise = shot === 4 ? smooth(0.2, 1, u) * (8 + (i % 9) * 3) : shot === 5 ? 40 + (i % 9) * 4 : 0;
          dummy.position.set(TOWER.x + Math.cos(a) * ring * (1 + rise * 0.05), TOWER.y + 0.6 + Math.sin(i * 1.7 + t) * 0.6 + (i % 4) * 0.4 + rise, TOWER.z + Math.sin(a) * ring * (1 + rise * 0.05));
          dummy.scale.setScalar((0.8 + 0.6 * beat * ((i % 3) === 0 ? 1 : 0.3)) * (shot === 5 ? 1.5 : 1));
          dummy.updateMatrix();
          lights.setMatrixAt(i, dummy.matrix);
        }
        lights.instanceMatrix.needsUpdate = true;
        ahead.material.opacity = shot === 5 ? smooth(0.3, 1, u) * 0.5 : 0;

        // the SUV: driving the stones (we are inside it), then parked at the edge
        const driving = shot === 1;
        truck.visible = !driving && shot !== 4;
        truck.position.set(-6, ground(-6, 9) - 0.15 + island.position.y, 9);
        truck.rotation.y = 0.5;
        truck.userData.gate.rotation.x = shot === 5 ? 1.1 : 0;
        cab.visible = driving;
        palms.visible = shot === 4;

        ronin.visible = shot === 2 || shot === 3 || shot === 5;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (shot === 2) {
          const rx = lerp(-4, 2.2, u), rz = lerp(7, 0.2, u);
          ronin.position.set(rx, ground(rx, rz) + island.position.y + Math.abs(Math.sin(u * 30)) * 0.04, rz);
          ronin.rotation.y = Math.atan2(-(2.2 + 4), -(-0.5 - 7)) + Math.PI;
        }
        if (shot === 3) {
          ronin.position.set(TOWER.x, TOWER.y + island.position.y, TOWER.z);
          kit.dance3d(ronin, bar / 2);
        }
        if (shot === 5) {
          ronin.position.set(-3.4, ground(-3.4, 11.2) + island.position.y, 11.2);
          ronin.rotation.y = 0.5;
          ronin.scale.set(1, 0.72, 1);
        }

        camera.fov = [45, 62, 44, 50, 58, 50][shot];
        if (shot === 0) { camera.position.set(lerp(-40, -30, u), 6, 70); look.set(2, 4, -3); }
        if (shot === 1) {
          // the driver's seat: climbing the stones toward the island
          const k = lerp(0, 0.92, u), z = lerp(14 + 26 * 4.2, 18, k), y = lerp(-12, 1.4, k);
          camera.position.set(Math.sin(k * 9) * 1.5 - 0.35, y + 1.55 + beat * 0.02, z);
          look.set(0, y + 1.2 + (1 - k) * 4, z - 20);
          wheel.rotation.z = Math.cos(k * 9) * 0.3;
        }
        if (shot === 2) { camera.position.set(-20, 4.5, 3); look.set(0, 3, 3); }
        if (shot === 3) {
          const a = t * 0.15;
          camera.position.set(TOWER.x + Math.cos(a) * 6.5, TOWER.y + 1.8 + py * 0.5, TOWER.z + Math.sin(a) * 6.5);
          look.copy(TOWER).setY(TOWER.y + 1.3);
        }
        if (shot === 4) {
          // the ronin's own eyes, at the top of the tower: hands open, the lights going up
          camera.position.set(TOWER.x, TOWER.y + 1.5 + island.position.y, TOWER.z + 1);
          look.set(TOWER.x + px, TOWER.y + lerp(0.3, 8, smooth(0.1, 0.9, u)), TOWER.z - 6);
        }
        if (shot === 5) { camera.position.set(lerp(-24, -30, u), lerp(6, 9, u), lerp(30, 38, u)); look.set(-2, 3, -10); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
