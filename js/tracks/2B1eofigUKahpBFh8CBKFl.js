// Cactus Flower — independence: something beautiful that grows wild and will
// not be kept. Easy, unhurried, a long plain under a big sky.
// STYLE: desert at low sun in 3D. Long gold light, flat-shaded cacti, grass
// that never stops moving, a storm wall that rolls over and moves on.
// STORY: the ronin drives across the plain into a storm, pulls over beside a
// barrel cactus, photographs the one flower on it as the light breaks, and
// drives on alone, leaving it where it grew.
//   0 the plain, the storm wall on the horizon (title)
//   1 alongside the SUV, cacti and grass sliding past
//   2 the driver's seat: rain, wipers, lightning through the windscreen
//   3 parked, the ronin raising the camera to the flower
//   4 through the viewfinder: the flower opens as the light breaks
//   5 high and wide: the SUV small on the plain, the clouds parting
const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];
const STORM = [0.25, 0.45, 1, 0.65, 0.3, 0.1];

export default {
  kind: '3d',
  look: { fg: '#f6efd9', accent: '#e8a25a', scrim: '#28241b' },
  style: { overlay: 'grain', grade: 'saturate(1.08)', type: 'serif' },
  bloom: { strength: 0.4, radius: 0.5, threshold: 0.78 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Out here nothing asks permission to grow.' },
    { at: 0.32, until: 0.49, text: 'The weather does what it likes. So do you.' },
    { at: 0.5, until: 0.65, text: 'Some things only bloom where nobody tends them.' },
    { at: 0.66, until: 0.81, text: 'Beautiful, and not for keeping.' },
    { at: 0.84, until: 0.97, text: 'Leave it wild where you found it. Drive on.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#c99a6a', 80, 900);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 3000);
    scene.add(camera);
    const look = new THREE.Vector3();

    // sky: gold low on the horizon toward the sun, bruised overhead in the storm
    const skyGeo = new THREE.SphereGeometry(1500, 32, 16);
    const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const GOLD = new THREE.Color('#f2b26a'), BLUE = new THREE.Color('#7f9cae'), BRUISE = new THREE.Color('#3a3530'), DARK = new THREE.Color('#1c1b1d');
    const sunDir = new THREE.Vector3(0.25, 0.06, -1).normalize();
    const sunGlow = kit.glow(THREE, '#ffcf8a', 420);
    sunGlow.position.copy(sunDir).multiplyScalar(1400);
    sunGlow.material.fog = false;
    scene.add(sunGlow);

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
    scene.add(new THREE.Mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })));
    const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 3000), new THREE.MeshLambertMaterial({ color: '#3b3129' }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.03, -700);
    scene.add(road);

    // saguaros: trunks and arms, instanced
    const N = 240, green = new THREE.MeshLambertMaterial({ color: '#4f6a4a', flatShading: true });
    const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.65, 1, 7), green, N);
    const arms = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.38, 0.42, 1, 6), green, N * 4);
    const d = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const side = rnd(i, 1) < 0.5 ? -1 : 1, x = side * (10 + rnd(i, 2) ** 1.6 * 320), z = 60 - rnd(i, 3) * 1400, H = 5 + rnd(i, 4) * 7;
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

    // grass: thin blades along the road that lean with the wind
    const G = 5000, grassPos = new Float32Array(G * 6), base = new Float32Array(G * 3);
    for (let i = 0; i < G; i++) {
      const side = rnd(i, 11) < 0.5 ? -1 : 1;
      base.set([side * (4 + rnd(i, 12) * 40), 0, 40 - rnd(i, 13) * 760], i * 3);
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.BufferAttribute(grassPos, 3));
    scene.add(new THREE.LineSegments(grassGeo, new THREE.LineBasicMaterial({ color: '#b9a46a' })));

    // storm clouds: heavy flattened stones of vapour
    const C = 160;
    const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#4a4542', flatShading: true }), C);
    scene.add(clouds);

    // rain around whoever is looking
    const R = 1400, rainPos = new Float32Array(R * 6);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#c8ccd2', transparent: true, opacity: 0.5 }));
    scene.add(rain);

    // the barrel cactus by the road, and its one flower
    const barrel = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), green);
    barrel.scale.set(1.1, 1.4, 1.1);
    barrel.position.set(7, 1.1, -604);
    const flower = new THREE.Group();
    flower.position.set(7, 2.55, -604);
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

    const truck = kit.suv3d(THREE, { paint: 0x2a241d, glass: 0x5a5a52 });
    const me = kit.walker3d(THREE, 0x1a140f);
    scene.add(truck, me);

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
    for (const s of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a2a20', fog: false }));
      hand.position.set(-0.35 + s * 0.3, -0.36, -0.72);
      cab.add(hand);
    }
    const wiper = box(0.9, 0.025, 0.02, 0, 0, -1.12);
    camera.add(cab);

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

    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const storm = lerp(STORM[shot], STORM[Math.min(5, shot + 1)], smooth(0.7, 1, u) * 0.3);
        const flash = storm > 0.6 && rnd(Math.floor(bar), 5) > 0.72 ? Math.exp(-6 * (bar % 1)) : 0;

        // sky colours
        const sp = skyGeo.attributes.position, v = new THREE.Vector3();
        for (let i = 0; i < sp.count; i++) {
          v.fromBufferAttribute(sp, i).normalize();
          const toward = Math.max(0, v.dot(sunDir)), up = Math.max(0, v.y);
          c.copy(BLUE).lerp(GOLD, Math.pow(toward, 3) * 0.9 + (1 - up) * 0.4);
          c.lerp(BRUISE, storm * smooth(0.05, 0.5, up) * 0.95);
          c.lerp(DARK, storm * storm * 0.35 * up);
          c.offsetHSL(0, 0, flash * 0.35);
          skyCol.set([c.r, c.g, c.b], i * 3);
        }
        skyGeo.attributes.color.needsUpdate = true;
        sunGlow.material.opacity = 1 - storm * 0.85;
        sun.intensity = 1.4 * (1 - storm * 0.75) + flash * 2;
        hemi.intensity = 0.7 * (1 - storm * 0.4) + flash * 1.5;
        scene.fog.color.set('#c99a6a').lerp(new THREE.Color('#4a4644'), storm * 0.8);

        // clouds: far wall at first, rolling overhead in the storm, parting after
        const over = storm;
        for (let i = 0; i < C; i++) {
          const a = rnd(i, 21), b = rnd(i, 22), sz = 30 + rnd(i, 23) * 60;
          const z = lerp(-1100 - b * 300, -900 + b * 1500 - 400, over) + Math.sin(t * 0.05 + i) * 10;
          d.position.set((a - 0.5) * 1600 + t * 2 * (b - 0.3), 110 + rnd(i, 24) * 60 - over * 30, z);
          d.rotation.set(0, a * TAU, 0);
          d.scale.set(sz * 1.6, sz * 0.35, sz);
          d.updateMatrix();
          clouds.setMatrixAt(i, d.matrix);
        }
        clouds.instanceMatrix.needsUpdate = true;
        clouds.material.color.set('#8a7a68').lerp(new THREE.Color('#2e2c2c'), storm).offsetHSL(0, 0, flash * 0.3);

        // grass in the wind; harder in the storm
        const gust = 0.25 + storm * 0.6;
        for (let i = 0; i < G; i++) {
          const x = base[i * 3], z = base[i * 3 + 2], hgt = 0.5 + rnd(i, 14) * 0.7;
          const lean = Math.sin(t * 1.8 + x * 0.1 + z * 0.07) * gust + gust;
          grassPos.set([x, 0, z, x + lean * 0.5, hgt, z + lean * 0.2], i * 6);
        }
        grassGeo.attributes.position.needsUpdate = true;

        // where the SUV is in each shot
        const zc = [-40 - u * 12, -200 - u * 60, -400 - u * 80, -600, -600, -610 - smooth(0.1, 1, u) * 120][shot];
        truck.position.set(-1.6, 0, zc);
        truck.rotation.set(0, 0, 0);
        const moving = shot !== 3 && shot !== 4 && !(shot === 5 && u < 0.1);
        for (const wh of truck.userData.wheels) wh.rotation.x = moving ? -t * 8 : 0;
        truck.visible = shot !== 2;
        cab.visible = shot === 2;
        vf.visible = shot === 4;

        // the ronin, out by the cactus
        me.visible = shot === 3;
        me.position.set(4.6, 0, -602.5);
        me.rotation.set(0, -Math.PI / 2 + 0.5, 0);
        const shutter = kit.shoot3d(THREE, me, bar);
        me.userData.cam.visible = shot === 3;

        // the flower opens with the light
        const open = shot < 3 ? 0.15 : shot === 3 ? 0.25 + 0.2 * u : shot === 4 ? lerp(0.45, 1, smooth(0.05, 0.8, u)) : 1;
        petals.forEach((hold, i) => { hold.children[0].rotation.x = -lerp(1.35, 0.2, open) + Math.sin(t + i) * 0.03; });
        heart.scale.setScalar(0.5 + open * 0.6);

        // rain
        const wet = shot === 2 ? 1 : shot === 3 ? 0.5 : 0;
        rain.visible = wet > 0;
        if (wet) {
          camera.getWorldPosition(v);
          for (let i = 0; i < R; i++) {
            const fall = (t * (14 + rnd(i, 31) * 6) + rnd(i, 32) * 30) % 30;
            const x = v.x + (rnd(i, 33) - 0.5) * 40, z = v.z - rnd(i, 34) * 50, y = v.y + 20 - fall;
            rainPos.set([x, y, z, x + 0.15, y - 0.9, z], i * 6);
          }
          rainGeo.attributes.position.needsUpdate = true;
          rain.material.opacity = 0.5 * wet;
        }

        // cameras
        camera.fov = 50;
        if (shot === 0) { camera.position.set(lerp(-30, -18, u), 9, 20); look.set(30, 6, -400); }
        if (shot === 1) { camera.position.set(5.5, 1.3, zc - 1.5); look.set(-1.6, 1.3, zc - 4); }
        if (shot === 2) {
          // the driver's eye, swaying slightly on the road; the wiper sweeps on the beat
          camera.position.set(-2.0, 1.75, zc - 0.4);
          look.set(-2.0 + Math.sin(t * 0.6) * 0.3, 1.6, zc - 30);
          wiper.rotation.z = -0.9 + Math.abs(Math.sin(bar * Math.PI * 0.5)) * 1.8;
          wiper.position.x = -0.5 + Math.cos(wiper.rotation.z) * 0.3;
        }
        if (shot === 3) { camera.position.set(lerp(9.5, 10.2, u), 1.5, -596.5); look.set(5.6, 1.3, -603.5); }
        if (shot === 4) {
          camera.fov = lerp(32, 22, smooth(0, 1, u));
          camera.position.set(4.9, 2.2, -602.6);
          look.set(7, 2.5, -604);
          vfMat.opacity = 0.85 * (1 - shutter * 0.5);
          hemi.intensity += shutter * 0.8;
        }
        if (shot === 5) { camera.position.set(lerp(40, 60, u), lerp(25, 45, u), -560); look.set(-1.6, 0, zc - 30); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
