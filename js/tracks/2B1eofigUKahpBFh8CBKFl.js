// Cactus Flower — independence: something beautiful that grows wild and will
// not be kept. Easy, rolling, a long plain under a big sky.
// STYLE: desert at low sun in 3D. Long gold light, flat-shaded cacti, grass
// that never stops moving, a storm wall that rolls over and moves on.
// STORY: the ronin drives across the plain toward a storm, glimpses a flower
// by the road, drives into the weather and pulls over to let it pass. The
// light breaks; they walk back to the barrel cactus, photograph its one flower
// as it opens, dance beside it in the gold, and drive on alone, leaving it
// where it grew.
//   0 the plain, the storm wall on the horizon (title)
//   1 the drive: alongside, ahead, behind        2 the driver's seat; a flash of pink by the road
//   3 the storm arrives: rain, wipers, lightning  4 pulled over under the storm wall
//   5 the light breaks; walking back to the cactus 6 the flower, the camera raised
//   7 through the viewfinder, a frame on every beat  8 dancing beside it in the gold (climax)
//   9 driving on; the flower small out of the open tailgate
// Inside each chapter the camera cuts on the music (every CAD beats), landing
// each cut with a short whip.
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const STORM = [0.3, 0.35, 0.45, 0.9, 1, 0.5, 0.2, 0.1, 0.05, 0.05];
const CACTUS_Z = -604;

export default {
  kind: '3d',
  look: { fg: '#f6efd9', accent: '#e8a25a', scrim: '#28241b' },
  style: { overlay: 'grain', grade: 'saturate(1.08)', type: 'serif', kick: 0.5 },
  bloom: { strength: 0.4, radius: 0.5, threshold: 0.78 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Out here nothing asks permission to grow.' },
    { at: 0.145, until: 0.235, text: 'A long road, and nobody waiting at the end of it.' },
    { at: 0.245, until: 0.335, text: 'The weather does what it likes. So do you.' },
    { at: 0.345, until: 0.435, text: 'Pull over. Let it roll on past.' },
    { at: 0.445, until: 0.535, text: 'Then the light comes back through.' },
    { at: 0.545, until: 0.635, text: 'Some things only bloom where nobody tends them.' },
    { at: 0.645, until: 0.735, text: 'Beautiful, and not for keeping.' },
    { at: 0.745, until: 0.855, text: 'Wild things know how to stay wild.' },
    { at: 0.865, until: 0.975, text: 'Leave it where you found it. Drive on.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU, every } = kit;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#c99a6a', 80, 900);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 3000);
    scene.add(camera);
    const look = new THREE.Vector3();

    // sky: gold low on the horizon toward the sun, bruised overhead in the storm
    const skyGeo = new THREE.SphereGeometry(1500, 32, 16);
    const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    scene.add(sky);
    const GOLD = new THREE.Color('#f2b26a'), BLUE = new THREE.Color('#7f9cae'), BRUISE = new THREE.Color('#3a3530'), DARK = new THREE.Color('#1c1b1d');
    const sunDir = new THREE.Vector3(0.25, 0.06, -1).normalize();
    const sunGlow = kit.glow(THREE, '#ffcf8a', 420);
    sunGlow.position.copy(sunDir).multiplyScalar(1400);
    sunGlow.material.fog = false;
    scene.add(sunGlow);
    // sky directions, precomputed
    const sp = skyGeo.attributes.position, dirs = [];
    for (let i = 0; i < sp.count; i++) dirs.push(new THREE.Vector3().fromBufferAttribute(sp, i).normalize());

    const hemi = new THREE.HemisphereLight('#f5d6a8', '#4a3a28', 0.7);
    const sun = new THREE.DirectionalLight('#ffbf7a', 1.4);
    sun.position.copy(sunDir).multiplyScalar(100);
    scene.add(hemi, sun);

    // the ground: sand and olive scrub, flat around the road
    const ground = new THREE.PlaneGeometry(3000, 3000, 90, 90);
    ground.rotateX(-Math.PI / 2);
    const gp = ground.attributes.position, gc = new Float32Array(gp.count * 3);
    const SAND = new THREE.Color('#a8865a'), SCRUB = new THREE.Color('#657266'), c = new THREE.Color();
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i), z = gp.getZ(i);
      const n = Math.sin(x * 0.013) * Math.cos(z * 0.011) + 0.5 * Math.sin(x * 0.041 + z * 0.03);
      gp.setY(i, Math.abs(x) < 14 ? 0 : n * 3 * Math.min(1, (Math.abs(x) - 14) / 60));
      c.copy(SAND).lerp(SCRUB, 0.5 + 0.35 * n);
      gc.set([c.r, c.g, c.b], i * 3);
    }
    ground.setAttribute('color', new THREE.BufferAttribute(gc, 3));
    ground.computeVertexNormals();
    const groundMesh = new THREE.Mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    groundMesh.position.z = -700;
    scene.add(groundMesh);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 3000), new THREE.MeshLambertMaterial({ color: '#3b3129' }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.03, -900);
    scene.add(road);
    // the centre dashes, so the speed reads
    const D = 260, dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.18, 2.4), new THREE.MeshLambertMaterial({ color: '#d9c48a' }), D);
    const d = new THREE.Object3D();
    for (let i = 0; i < D; i++) {
      d.position.set(0, 0.05, 80 - i * 8);
      d.rotation.set(-Math.PI / 2, 0, 0);
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      dashes.setMatrixAt(i, d.matrix);
    }
    scene.add(dashes);

    // saguaros: trunks and arms, instanced
    const N = 300, green = new THREE.MeshLambertMaterial({ color: '#4f6a4a', flatShading: true });
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.65, 1, 7), green, N);
    const arms = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.38, 0.42, 1, 6), green, N * 4);
    for (let i = 0; i < N; i++) {
      const side = rnd(i, 1) < 0.5 ? -1 : 1, x = side * (10 + rnd(i, 2) ** 1.6 * 320), z = 80 - rnd(i, 3) * 1900, H = 5 + rnd(i, 4) * 7;
      d.position.set(x, H / 2, z);
      d.rotation.set(0, 0, 0);
      d.scale.set(1, H, 1);
      d.updateMatrix();
      trunks.setMatrixAt(i, d.matrix);
      for (let a = 0; a < 2; a++) {
        const s = a ? 1 : -1, y = H * (0.45 + 0.2 * rnd(i, 5 + a)), up = H * (0.25 + 0.15 * rnd(i, 7 + a));
        d.position.set(x + s * 1.1, y, z);
        d.rotation.set(0, 0, Math.PI / 2);
        d.scale.set(1, 1.6, 1);
        d.updateMatrix();
        arms.setMatrixAt(i * 4 + a * 2, d.matrix);
        d.position.set(x + s * 1.8, y + up / 2, z);
        d.rotation.set(0, 0, 0);
        d.scale.set(1, up, 1);
        d.updateMatrix();
        arms.setMatrixAt(i * 4 + a * 2 + 1, d.matrix);
      }
    }
    scene.add(trunks, arms);

    // grass: thin blades that lean with the wind; the patch follows the camera
    const G = 4000, grassPos = new Float32Array(G * 6), base = new Float32Array(G * 3);
    for (let i = 0; i < G; i++) {
      const side = rnd(i, 11) < 0.5 ? -1 : 1;
      base.set([side * (4 + rnd(i, 12) * 40), 0, 60 - rnd(i, 13) * 160], i * 3);
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.BufferAttribute(grassPos, 3));
    const grass = new THREE.LineSegments(grassGeo, new THREE.LineBasicMaterial({ color: '#b9a46a' }));
    grass.frustumCulled = false;
    scene.add(grass);

    // storm clouds: heavy flattened stones of vapour
    const C = 160;
    const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#4a4542', flatShading: true }), C);
    scene.add(clouds);

    // rain around whoever is looking
    const R = 1400, rainPos = new Float32Array(R * 6);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#c8ccd2', transparent: true, opacity: 0.5 }));
    rain.frustumCulled = false;
    scene.add(rain);

    // the barrel cactus by the road, and its one flower
    const barrel = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), green);
    barrel.scale.set(1.1, 1.4, 1.1);
    barrel.position.set(8, 1.1, CACTUS_Z);
    const flower = new THREE.Group();
    flower.position.set(8, 2.55, CACTUS_Z);
    const petals = [];
    for (let i = 0; i < 10; i++) {
      const pet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshLambertMaterial({ color: i % 2 ? '#ff6f8a' : '#ff8fa0', emissive: '#5a1020' }));
      pet.scale.set(0.5, 0.2, 1.4);
      const hold = new THREE.Group();
      hold.rotation.y = (i / 10) * TAU;
      pet.position.z = 0.25;
      hold.add(pet);
      flower.add(hold);
      petals.push(hold);
    }
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd35a' }));
    flower.add(heart);
    scene.add(barrel, flower);

    // pollen and loose petals that swirl round the cactus in the gold
    const P = 220, pPos = new Float32Array(P * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pollen = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#ffb0c0', size: 0.14, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    pollen.frustumCulled = false;
    scene.add(pollen);

    const truck = kit.suv3d(THREE, { paint: 0x2a241d, glass: 0x5a5a52 });
    const me = kit.walker3d(THREE, 0x1a140f);
    scene.add(truck, me);
    kit.shoot3d(THREE, me, 0);

    // the driver's seat, carried in front of the eye: dash, wheel, hands, pillars, wiper
    const cab = new THREE.Group(), cabMat = new THREE.MeshBasicMaterial({ color: '#16120e', fog: false });
    const box = (w, h, dd, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), cabMat);
      b.position.set(x, y, z);
      cab.add(b);
      return b;
    };
    box(3, 0.5, 0.8, 0, -0.62, -1.1);
    box(0.12, 1.6, 0.1, -1.05, 0.2, -1.2).rotation.z = -0.35;
    box(0.12, 1.6, 0.1, 1.05, 0.2, -1.2).rotation.z = 0.35;
    box(3, 0.18, 0.1, 0, 0.82, -1.15);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 24), cabMat);
    wheel.position.set(-0.35, -0.42, -0.75);
    wheel.rotation.x = -0.5;
    cab.add(wheel);
    const handsG = [];
    for (const s of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a2a20', fog: false }));
      hand.position.set(-0.35 + s * 0.3, -0.36, -0.72);
      cab.add(hand);
      handsG.push(hand);
    }
    const wipers = [box(0.9, 0.025, 0.02, -0.45, -0.3, -1.12), box(0.9, 0.025, 0.02, 0.45, -0.3, -1.12)];
    camera.add(cab);

    // the open tailgate, framing the road behind (looking back from the load bay)
    const rear = new THREE.Group();
    const rbox = (w, h, dd, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), cabMat);
      b.position.set(x, y, z);
      rear.add(b);
    };
    rbox(3, 0.25, 0.1, 0, 0.5, -1.1); // the lifted gate
    rbox(0.25, 2, 0.1, -0.85, 0, -1.1);
    rbox(0.25, 2, 0.1, 0.85, 0, -1.1);
    rbox(3, 0.6, 1.4, 0, -0.75, -0.9); // the bed, a bedroll on it
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 10), new THREE.MeshBasicMaterial({ color: '#6a3b2a', fog: false }));
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0.4, -0.38, -0.8);
    rear.add(roll);
    camera.add(rear);

    // the viewfinder: four bracket corners and a focus mark, in front of the eye
    const vf = new THREE.Group(), vfMat = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.85, depthTest: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.012), vfMat), b = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.12), vfMat);
      a.position.set(sx * 0.4 - sx * 0.06, sy * 0.24, -1);
      b.position.set(sx * 0.4, sy * 0.24 - sy * 0.06, -1);
      vf.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.025, 0.03, 24), vfMat);
    focus.position.z = -1;
    vf.add(focus);
    vf.renderOrder = 999;
    camera.add(vf);

    // where the SUV is along the road: rolling in, stopped beside the cactus, rolling off
    const driveZ = (p) => (p < 0.44 ? 40 - 638 * (1 - Math.pow(1 - p / 0.44, 1.7)) : p < 0.86 ? -598 : -598 - 700 * Math.pow(smooth(0.86, 1, p), 1.4));
    const v3 = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, bar } = f;
        const beat = f.beat ?? 0, down = f.down ?? 0, en = f.energy ?? 0.8;
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch], E = every(f, cad), v = E.i, b = bar - E.i * cad;
        const push = 0.35 + 0.65 * smooth(0.2, 0.76, p) * (1 - 0.6 * smooth(0.86, 0.93, p));
        const amp = (0.5 + 0.5 * en) * push;
        const step = Math.abs(Math.sin(bar * Math.PI));
        const storm = lerp(STORM[ch], STORM[Math.min(9, ch + 1)], smooth(0.75, 1, u));
        const flash = storm > 0.6 && rnd(Math.floor(bar / 4), 5) > 0.3 ? down * 0.8 : 0;

        // sky colours
        for (let i = 0; i < dirs.length; i++) {
          const vv = dirs[i];
          const toward = Math.max(0, vv.dot(sunDir)), up = Math.max(0, vv.y);
          c.copy(BLUE).lerp(GOLD, Math.pow(toward, 3) * 0.9 + (1 - up) * 0.4);
          c.lerp(BRUISE, storm * smooth(0.05, 0.5, up) * 0.95);
          c.lerp(DARK, storm * storm * 0.35 * up);
          c.offsetHSL(0, 0, flash * 0.25);
          skyCol.set([c.r, c.g, c.b], i * 3);
        }
        skyGeo.attributes.color.needsUpdate = true;
        const gold = ch >= 7 ? 1 : 0;
        sunGlow.material.opacity = (1 - storm * 0.85) * (1 + 0.15 * beat * gold);
        sun.intensity = 1.4 * (1 - storm * 0.75) + flash * 1.5 + gold * 0.3 * beat * amp;
        hemi.intensity = 0.7 * (1 - storm * 0.4) + flash * 1.1;
        scene.fog.color.set('#c99a6a').lerp(new THREE.Color('#4a4644'), storm * 0.8);

        // clouds: far wall at first, rolling overhead in the storm, parting after
        for (let i = 0; i < C; i++) {
          const a = rnd(i, 21), bb = rnd(i, 22), sz = 30 + rnd(i, 23) * 60;
          const z = lerp(-1300 - bb * 300, -1100 + bb * 1500 - 400, storm) + Math.sin(t * 0.05 + i) * 10;
          d.position.set((a - 0.5) * 1600 + t * 3 * (bb - 0.3), 110 + rnd(i, 24) * 60 - storm * 30, z);
          d.rotation.set(0, a * TAU, 0);
          d.scale.set(sz * 1.6, sz * 0.35, sz);
          d.updateMatrix();
          clouds.setMatrixAt(i, d.matrix);
        }
        clouds.instanceMatrix.needsUpdate = true;
        clouds.material.color.set('#8a7a68').lerp(new THREE.Color('#2e2c2c'), storm).offsetHSL(0, 0, flash * 0.25);

        flower.position.set(8, 2.55, CACTUS_Z);
        // the SUV
        const zc = driveZ(p);
        const speed = Math.abs(driveZ(Math.min(1, p + 0.002)) - zc) / (0.002 * (f.len || 194));
        truck.position.set(-1.6, speed > 0.5 ? Math.sin(t * 9) * 0.02 : 0, zc);
        truck.rotation.set(0, 0, 0);
        for (const wh of truck.userData.wheels) wh.rotation.x = zc / 0.46;
        const parked = ch >= 4 && ch <= 8 && speed < 0.5;
        truck.userData.gate.rotation.x = ch === 9 ? 1.2 : parked ? 1.2 * smooth(0, 0.3, ch === 5 ? u : 1) : 0;

        // the ronin: out of the truck, walking to the cactus, shooting, dancing
        me.visible = ch >= 5 && ch <= 8;
        me.rotation.set(0, -Math.PI / 2 + 0.5, 0);
        me.userData.cam.visible = ch === 6 || ch === 7;
        if (ch === 5) {
          const walk = smooth(0.1, 0.9, u);
          me.position.set(lerp(0.2, 4.2, walk), step * 0.06, lerp(-597, -601.5, walk));
          me.rotation.set(0, -Math.PI / 2 + 0.6, Math.sin(bar * Math.PI) * 0.06);
        } else me.position.set(4.2, 0, -601.5);
        let shutter = 0;
        if (ch === 6 || ch === 7) {
          shutter = ch === 7 ? beat : kit.shoot3d(THREE, me, bar);
          me.userData.cam.userData.bulb.material.opacity = shutter;
          me.position.y = step * 0.02;
        }
        if (ch === 8) kit.dance3d(me, bar, -Math.PI / 2 + 0.5);

        // the flower opens with the light, and breathes on the beat once it has
        const open = ch < 6 ? 0.15 : ch === 6 ? 0.25 + 0.2 * u : ch === 7 ? lerp(0.45, 1, smooth(0.05, 0.8, u)) : 1;
        petals.forEach((hold, i) => { hold.children[0].rotation.x = -lerp(1.35, 0.2, open) + Math.sin(t * 2 + i) * 0.04 + (ch >= 7 ? beat * 0.12 * amp : 0); });
        heart.scale.setScalar(0.5 + open * 0.6 + (ch >= 7 ? beat * 0.2 : 0));

        // pollen swirling in the climax and the coda
        pollen.visible = ch >= 7;
        if (pollen.visible) {
          for (let i = 0; i < P; i++) {
            const a = rnd(i, 41) * TAU + t * (0.3 + rnd(i, 42) * 0.5) + bar * 0.05, r = 1 + rnd(i, 43) * (ch === 8 ? 7 : 4) + beat * 0.3 * amp;
            pPos.set([6.5 + Math.cos(a) * r, 0.4 + ((rnd(i, 44) * 5 + t * 0.3 * rnd(i, 45)) % 5), CACTUS_Z + Math.sin(a) * r], i * 3);
          }
          pGeo.attributes.position.needsUpdate = true;
        }

        // ---------- the camera, cut on the music ----------
        cab.visible = false;
        rear.visible = false;
        vf.visible = false;
        truck.visible = true;
        let fov = 50;
        const nv = (n) => v % n;
        const walkZ = me.position.z;
        if (ch === 0) {
          camera.position.set(lerp(-30, -14, u), 9 - 3 * u, 30 + zc);
          look.set(30, 6, -500);
        } else if (ch === 1 || ch === 2) {
          const k = nv(4);
          if (k === 0) { camera.position.set(5.5 + Math.sin(t * 0.4), 1.3, zc - 1.5 + E.u * 3); look.set(-1.6, 1.2, zc - 4); }
          if (k === 1) { cab.visible = true; truck.visible = false; camera.position.set(-2.0, 1.75 + beat * 0.02 * amp, zc - 0.4); look.set(-2.0 + Math.sin(t * 0.6) * 0.3, 1.6, zc - 30); }
          if (k === 2) { camera.position.set(-1.6 + Math.sin(t * 0.3) * 2, 0.6, zc - 14 + E.u * 4); look.set(-1.6, 1, zc); }
          if (k === 3) { camera.position.set(-6, 7 - E.u * 2, zc + 16); look.set(-1.6, 1, zc - 8); }
          // the glimpse: one pink speck by the road, slipping past the window
          if (ch === 2 && k === 1) flower.position.set(4.5, 0.6, zc - 30 + ((bar * 2) % 16) * 2);
          
        } else if (ch === 3 || ch === 4) {
          const k = nv(4);
          if (k === 0) {
            cab.visible = true;
            truck.visible = false;
            camera.position.set(-2.0, 1.75 + beat * 0.02 * amp, zc - 0.4);
            look.set(-2.0 + Math.sin(t * 0.6) * 0.3, 1.6, zc - 30);
          }
          if (k === 1) { camera.position.set(-40 + E.u * 6, 3, zc + 30); look.set(-1.6, 6, zc - 40); fov = 60; }
          if (k === 2) { camera.position.set(-4.5, 0.7, zc - 4 - E.u); look.set(-1.6, 0.8, zc - 1.6); fov = 42; }
          if (k === 3) { camera.position.set(-1.6 + Math.sin(t * 0.5), 3, zc + 11 - E.u * 2); look.set(-1.6, 1.2, zc - 10); }
        } else if (ch === 5) {
          const k = nv(4);
          if (k === 0) { camera.position.set(lerp(18, 22, E.u), 3, -588); look.set(3, 1.5, -602); fov = 55; }
          if (k === 1) {
            // first person, walking to the cactus: eye height, a bob on every step
            camera.position.set(me.position.x - 0.6, 1.6 + step * 0.05, walkZ + 0.8);
            look.set(8, 1.9, CACTUS_Z);
            me.visible = false;
          }
          if (k === 2) { camera.position.set(me.position.x + 2.5, 1.2, walkZ + 3); look.set(me.position.x, 1.1, walkZ); fov = 40; }
          if (k === 3) { camera.position.set(10.5, 2.2, CACTUS_Z + 4); look.set(8, 2.4, CACTUS_Z); fov = 30; }
        } else if (ch === 6 || ch === 7) {
          const k = ch === 7 ? nv(4) : nv(4);
          const viewfinder = () => {
            vf.visible = true;
            me.visible = false;
            fov = lerp(32, 20, smooth(0, 1, ch === 7 ? u : E.u)) - beat * 1.2 * amp;
            camera.position.set(4.5, 2.1, -601.8);
            look.set(8, 2.45, CACTUS_Z);
            vfMat.opacity = 0.85 * (1 - shutter * 0.5);
            hemi.intensity += shutter * 0.5;
          };
          if (k === 0) { camera.position.set(lerp(7.5, 8.5, E.u), 1.5, -595.5); look.set(5.6, 1.3, -603); }
          if (k === 1) viewfinder();
          if (k === 2) { camera.position.set(10 + Math.sin(t * 0.5) * 0.4, 3, CACTUS_Z - 2.5); look.set(5, 1.6, -601.5); fov = 40; }
          if (k === 3) {
            if (ch === 7) viewfinder();
            else { camera.position.set(8.4, 4.2, CACTUS_Z + 1.6); look.set(8, 2.5, CACTUS_Z); fov = 38; }
          }
        } else if (ch === 8) {
          const k = nv(4);
          const a = t * 0.6 + v * 1.3;
          const sw = 2.56 + Math.sin(t * 0.5 + v) * 1.1;
          if (k === 0) { camera.position.set(4.2 + Math.cos(sw) * 4.5, 1.5, -601.5 + Math.sin(sw) * 4.5); look.set(5.5, 1.4, -602.3); }
          if (k === 1) { camera.position.set(3.6 + Math.sin(t * 0.4) * 0.5, 0.4, -597.8); look.set(4.4, 1.9, -603); fov = 58; }
          if (k === 2) { camera.position.set(4.2 + Math.cos(-sw) * 3, 2.2, -601.5 - Math.abs(Math.sin(-sw)) * 3); look.set(4.2, 1.2, -601.5); fov = 45; }
          if (k === 3) { camera.position.set(10.5 + Math.sin(t * 0.6) * 0.4, 4.6, -608); look.set(4.2, 1.1, -601.5); fov = 36; }
          fov -= down * 5 * amp;
        } else {
          const k = nv(3);
          if (k === 0) { camera.position.set(lerp(40, 60, u), lerp(25, 45, u), -560); look.set(-1.6, 0, zc - 30); }
          if (k === 1) {
            // looking back out of the open tailgate: the cactus shrinking behind
            rear.visible = true;
            truck.visible = false;
            camera.position.set(-1.6, 1.5 + Math.sin(t * 9) * 0.01 + beat * 0.015, zc + 2.6);
            look.set(-1.6, 1.3, zc + 60);
          }
          if (k === 2) { camera.position.set(9.5, 1.6, CACTUS_Z + 3); look.set(-1.6, 1, zc); fov = 38; }
        }
        // grass follows the camera, harder in the storm, leaning on every beat
        camera.getWorldPosition(v3);
        const gust = 0.25 + storm * 0.6;
        for (let i = 0; i < G; i++) {
          const x = base[i * 3], z = ((base[i * 3 + 2] - (v3.z - 100) + 1600) % 160) + v3.z - 100, hgt = 0.5 + rnd(i, 14) * 0.7;
          const lean = Math.sin(t * 1.8 + x * 0.1 + z * 0.07) * gust + gust + beat * 0.25 * amp;
          grassPos.set([x, 0, z, x + lean * 0.5, hgt, z + lean * 0.2], i * 6);
        }
        grassGeo.attributes.position.needsUpdate = true;

        // wipers sweep on the beat
        for (const [j, wp] of wipers.entries()) wp.rotation.z = (j ? -1 : 1) * (-0.2 + Math.abs(Math.sin(bar * Math.PI * 0.5)) * 1.4);
        handsG[1].position.y = -0.36 + beat * 0.02;

        // rain
        const wet = clamp((storm - 0.4) * 2);
        rain.visible = wet > 0.02;
        if (rain.visible) {
          for (let i = 0; i < R; i++) {
            const fall = (t * (14 + rnd(i, 31) * 6) + rnd(i, 32) * 30) % 30;
            const x = v3.x + (rnd(i, 33) - 0.5) * 40, z = v3.z + 10 - rnd(i, 34) * 60, y = v3.y + 20 - fall;
            rainPos.set([x, y, z, x + 0.15, y - 0.9, z], i * 6);
          }
          rainGeo.attributes.position.needsUpdate = true;
          rain.material.opacity = 0.5 * wet;
        }

        camera.position.y += beat * 0.03 * amp;
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        // the cut lands with a short whip that settles inside half a beat
        if (ch > 0 && b < 0.5) camera.rotateY((v % 2 ? 1 : -1) * 0.25 * Math.pow(1 - b / 0.5, 2));
      },
    };
  },
};
