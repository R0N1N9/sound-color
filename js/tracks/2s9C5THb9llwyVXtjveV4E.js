// Firefly — giddy, glowing infatuation: someone lights you up and you glow back.
// STYLE: chunky pixel-art night, twelve frames a second.
// STORY: alone in a dark field, one light, then hundreds; someone else is out
// there too; the lights fall into time; one is held, then let go; they become
// the stars over two small figures.
//   0 alone in the field (title)   1 low in the grass, the field wakes
//   2 wide: a second figure across the field   3 through their eyes: cupped hands, one light
//   4 letting go, the lights rise   5 two figures under the stars
const MARKS = [0, 0.16, 0.32, 0.5, 0.68, 0.84];

export default {
  kind: '3d',
  look: { fg: '#f4ffe0', accent: '#d9ff7a', scrim: '#050605' },
  style: { pixel: 5, fps: 12, overlay: 'pixel', type: 'mono' },
  bloom: { strength: 0.45, radius: 0.3, threshold: 0.35 },
  acts: [
    { at: 0.16, until: 0.31, text: 'One small light. Then the whole field answers.' },
    { at: 0.32, until: 0.49, text: 'Someone else came out here to see it too.' },
    { at: 0.5, until: 0.67, text: 'Hold it gently. It glows because you do.' },
    { at: 0.68, until: 0.83, text: 'Open your hands.' },
    { at: 0.85, until: 0.97, text: 'Two people, and a sky that was not there before.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a1626');
    scene.fog = new THREE.Fog('#0a1626', 14, 60);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 300);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: '#030603' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // grass, swaying
    const BLADES = 1600;
    const gp = new Float32Array(BLADES * 6), gx = new Float32Array(BLADES), gz = new Float32Array(BLADES), gh = new Float32Array(BLADES);
    for (let i = 0; i < BLADES; i++) {
      gx[i] = (rnd(i, 1) - 0.5) * 34;
      gz[i] = 5 - rnd(i, 2) * 30;
      gh[i] = 0.35 + rnd(i, 3) * 1.1;
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const grass = new THREE.LineSegments(grassGeo, new THREE.LineBasicMaterial({ color: '#12301c' }));
    grass.frustumCulled = false;
    scene.add(grass);

    // the fireflies: square points, so each one lands as a pixel or two
    const N = 720;
    const fp = new Float32Array(N * 3), fc = new Float32Array(N * 3);
    const fx = new Float32Array(N), fy = new Float32Array(N), fz = new Float32Array(N), phase = new Float32Array(N);
    const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      fx[i] = i === 0 ? -0.6 : (rnd(i, 4) - 0.5) * 28;
      fy[i] = i === 0 ? 2.0 : 0.3 + rnd(i, 5) * 3.6;
      fz[i] = i === 0 ? -5.2 : 3 - rnd(i, 6) * 24;
      phase[i] = rnd(i, 7);
      const a = rnd(i, 11) * TAU, el = 0.15 + rnd(i, 12) * 1.25;
      sx[i] = Math.cos(a) * Math.cos(el) * 70;
      sy[i] = Math.sin(el) * 70;
      sz[i] = Math.sin(a) * Math.cos(el) * 70 - 20;
    }
    const flyGeo = new THREE.BufferGeometry();
    flyGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    flyGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    const flyMat = new THREE.PointsMaterial({ size: 0.3, vertexColors: true, depthWrite: false, fog: false });
    const flies = new THREE.Points(flyGeo, flyMat);
    flies.frustumCulled = false;
    scene.add(flies);

    // two people
    const A = kit.walker3d(THREE, 0x010201), B = kit.walker3d(THREE, 0x010201);
    B.rotation.y = Math.PI;
    scene.add(A, B);
    // the SUV, parked at the edge of the field: this is camp for the night
    const truck = kit.suv3d(THREE, { paint: 0x010201, glass: 0x0a1410, lights: false });
    truck.position.set(-6.5, 0, -10);
    truck.rotation.y = 1.1;
    truck.userData.gate.rotation.x = 1.2;
    scene.add(truck);

    // the ronin's own cupped hands, seen through their eyes, lit from inside by the light they hold
    const W = new THREE.Vector3(0, 3.0, -6.3), L = new THREE.Vector3(0, 1.75, -6);
    const hands = new THREE.Group();
    const skin = new THREE.MeshBasicMaterial({ color: '#b07a4a' }), shade = new THREE.MeshBasicMaterial({ color: '#5a3820' });
    const sleeve = new THREE.MeshBasicMaterial({ color: '#0d1410' });
    const box = (bw, bh, bd, x, y, z, mat) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      b.position.set(x, y, z);
      return b;
    };
    for (const side of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(side * 0.27, -0.12, 0.05);
      g.rotation.z = side * 0.55; // palms tilt in to make a bowl
      g.add(box(0.36, 0.3, 1.6, side * 0.02, -0.12, 0.95, sleeve));
      g.add(box(0.32, 0.07, 0.36, 0, 0, 0, skin)); // palm, facing up
      for (let n = 0; n < 4; n++) {
        const f = new THREE.Group();
        f.position.set(side * (0.12 - n * 0.075), 0.01, -0.18);
        f.rotation.x = 0.9 + n * 0.05; // fingers curl up around the light
        f.add(box(0.06, 0.06, 0.26 - Math.abs(n - 1.3) * 0.03, 0, 0, -0.13, n % 2 ? shade : skin));
        g.add(f);
      }
      const th = new THREE.Group();
      th.position.set(side * 0.17, 0.02, -0.02);
      th.rotation.set(0.6, side * 0.5, 0);
      th.add(box(0.07, 0.07, 0.22, 0, 0, -0.11, skin));
      g.add(th);
      hands.add(g);
    }
    hands.position.copy(L);
    hands.scale.setScalar(1.7);
    scene.add(hands);
    const light = kit.glow(THREE, '#fff1a8', 3.2);
    light.position.copy(L);
    scene.add(light);

    const warm = new THREE.Color('#d9ff7a'), star = new THREE.Color('#fff6d8'), c = new THREE.Color();
    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const count = shot === 0 ? 1 : shot === 1 ? 1 + Math.floor((N - 1) * smooth(0.05, 0.75, u)) : N;
        const sync = shot < 2 ? 0 : shot === 2 ? smooth(0.1, 0.9, u) : 1;
        const leave = shot < 4 ? 0 : shot === 4 ? smooth(0.15, 1, u) : 1;

        for (let i = 0; i < BLADES; i++) {
          const sway = Math.sin(t * 0.9 + gx[i] * 0.3 + gz[i] * 0.2) * 0.14 * gh[i];
          gp.set([gx[i], 0, gz[i], gx[i] + sway, gh[i], gz[i] + sway * 0.3], i * 6);
        }
        grassGeo.attributes.position.needsUpdate = true;

        flyGeo.setDrawRange(0, count);
        for (let i = 0; i < count; i++) {
          const ax = fx[i] + Math.sin(t * 0.35 + i) * 0.7, ay = fy[i] + Math.sin(t * 0.5 + i * 1.3) * 0.35, az = fz[i] + Math.cos(t * 0.3 + i * 0.7) * 0.7;
          const rise = smooth(rnd(i, 20) * 0.4, 0.6 + rnd(i, 20) * 0.4, leave);
          fp.set([lerp(ax, sx[i], rise), lerp(ay, sy[i], rise), lerp(az, sz[i], rise)], i * 3);
          const ft = ((bar / 2 + phase[i] * (1 - sync)) % 1 + 1) % 1;
          let b = 0.05 + 1.1 * Math.exp(-ft * 6);
          if (shot === 0) b = 0.5 + 0.5 * Math.sin(t * 3);
          b = lerp(b, 0.45 + 0.4 * Math.sin(t * 2 + i), leave);
          c.copy(warm).lerp(star, leave).multiplyScalar(b);
          fc.set([c.r, c.g, c.b], i * 3);
        }
        flyGeo.attributes.position.needsUpdate = true;
        flyGeo.attributes.color.needsUpdate = true;
        flyMat.size = shot === 3 ? 0.16 : 0.3 + 0.5 * leave;

        // where everyone stands
        A.position.set(-1.3, 0, -6);
        A.rotation.y = shot >= 3 ? Math.PI / 2 : 0;
        B.visible = shot >= 2 && shot !== 3;
        A.visible = truck.visible = shot !== 3;
        const come = shot === 2 ? smooth(0, 1, u) : 1;
        B.position.set(lerp(9, 1.3, come * (shot === 2 ? 0.65 : 1)), 0, lerp(-13, -6, come * (shot === 2 ? 0.65 : 1)));
        B.rotation.y = shot >= 4 ? -Math.PI / 2 : Math.PI;
        // the newcomer came out here with a camera: a flash now and then across the field
        kit.shoot3d(THREE, B, bar);
        B.userData.cam.visible = shot === 2;

        const held = shot === 3 ? 1 : 0;
        hands.visible = held > 0;
        light.visible = shot >= 3;
        const up = shot === 4 ? smooth(0, 0.9, u) : shot === 5 ? 1 : 0;
        light.position.set(L.x, L.y + up * up * 16, L.z);
        light.material.opacity = (0.65 + 0.35 * beat) * (shot === 5 ? 0.8 : 1);
        light.scale.setScalar((shot === 3 ? 0.45 : 1.4) + (shot === 3 ? 0.12 : 0.4) * beat);
        hands.position.y = L.y - 0.05 + Math.sin(t * 1.2) * 0.03;

        // one camera set-up per shot
        camera.fov = [52, 60, 48, 40, 62, 72][shot];
        if (shot === 0) { camera.position.set(1.6, 1.5, lerp(2.5, 0.5, u)); look.set(-1.3, 1.5, -6); }
        if (shot === 1) { camera.position.set(lerp(-6.5, -5, u), 0.45, -1.5); look.set(-1.3, 1.9, -6); }
        if (shot === 2) { camera.position.set(lerp(-2, -1, u), 0.6, 1.5); look.set(1.2, 1.7, -8); }
        if (shot === 3) { camera.position.set(0, 2.0, lerp(-2.6, -3.2, u)); look.copy(L).setY(L.y + 0.15); }
        if (shot === 4) { camera.position.set(0, 0.9, 0.5); look.set(0, lerp(1.8, 10, smooth(0.1, 1, u)), -6); }
        if (shot === 5) { camera.position.set(0, 0.35, lerp(0.5, 2, u)); look.set(0, 4.2, -6); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
