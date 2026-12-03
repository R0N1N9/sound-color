// Insane — Flume, Moon Holiday. Being knocked sideways by someone: woozy,
// euphoric, a little unhinged, and happy to be.
// STYLE: kaleidoscope 3D: mirrored shards in six-fold symmetry, magenta, cyan
// and violet light in a dark room.
// STORY: the ronin finds a machine of light tubes breathing in the dark,
// raises the camera, and looks too long: the world folds into a kaleidoscope
// with the ronin inside it. Afterward, by the SUV, one photograph to prove it.
//   0 the machine breathing in the dark (title)   1 the ronin before it, camera raised
//   2 through the viewfinder: it starts to fold     3 the kaleidoscope, the ronin repeated in it
//   4 from above: dancing at the centre of a mandala   5 outside by the SUV, the one photo
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f3efff', accent: '#ff5fa2', scrim: '#05060c' },
  style: { fps: 12, overlay: '', grade: 'saturate(1.3)', type: 'mono' },
  bloom: { strength: 0.55, radius: 0.55, threshold: 0.6 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Something in here breathes in sequence.' },
    { at: 0.32, until: 0.47, text: 'You look a little longer than you should.' },
    { at: 0.48, until: 0.63, text: 'Then every surface gives you back to yourself.' },
    { at: 0.64, until: 0.81, text: 'Dizzy. You would not trade it for anything.' },
    { at: 0.84, until: 0.97, text: 'One picture, so you know it was real.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04060a');
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 800);
    scene.add(camera);
    const INK = ['#ff5fa2', '#5fd0ff', '#9b7bff', '#f2f2ff', '#57576c'].map((h) => new THREE.Color(h));
    const col = new THREE.Color();

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#090d14' }));
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // the machine: three hexagons of light tubes and their spokes, lit in turn like a lung
    const machine = new THREE.Group(), tubes = [];
    const tube = (a, b, ring) => {
      const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      m.userData.ring = ring;
      tubes.push(m);
      machine.add(m);
    };
    const hex = (r, k) => new THREE.Vector3(Math.cos((k / 6) * TAU) * r, Math.sin((k / 6) * TAU) * r, 0);
    for (let ring = 1; ring <= 3; ring++) for (let k = 0; k < 6; k++) {
      tube(hex(ring, k), hex(ring, k + 1), ring);
      if (ring < 3) tube(hex(ring, k), hex(ring + 1, k), ring + 0.5);
    }
    const core = kit.glow(THREE, '#ff5fa2', 2.5);
    machine.add(core);
    machine.position.set(0, 3.4, -10);
    scene.add(machine);

    // the kaleidoscope: 36 shards, each folded into twelve mirrored copies
    const B = 36, kal = new THREE.Group();
    const shards = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true }), B * 12);
    kal.add(shards);
    const echoes = [];
    for (let k = 0; k < 6; k++) {
      const e = kit.walker3d(THREE, 0xf2f2ff);
      const a = (k / 6) * TAU + Math.PI / 6;
      e.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5, 0.05);
      e.rotation.z = a - Math.PI / 2;
      e.scale.setScalar(0.45);
      echoes.push(e);
      kal.add(e);
    }
    scene.add(kal);
    const d = new THREE.Object3D();

    const ronin = kit.walker3d(THREE, 0x020306);
    // a pool of light on the floor, so the dancer reads from above
    const pool = kit.glow(THREE, '#f2f2ff', 5);
    pool.position.set(0, 0.2, -3);
    scene.add(ronin, pool);

    // the viewfinder, seen through the ronin's own eye
    const vf = new THREE.Group(), white = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 });
    const bar = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), white); m.position.set(x, y, -1); vf.add(m); };
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { bar(0.12, 0.006, sx * 0.44, sy * 0.26); bar(0.006, 0.08, sx * 0.5, sy * 0.23); }
    bar(0.05, 0.004, 0, 0);
    bar(0.004, 0.05, 0, 0);
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), new THREE.MeshBasicMaterial({ color: '#ff2a4a' }));
    rec.position.set(-0.44, 0.2, -1);
    vf.add(rec);
    vf.traverse((o) => { o.renderOrder = 10; if (o.material) o.material.depthTest = false; });
    camera.add(vf);

    // outside: a street, a lamp, the SUV, the ronin sitting with one photo
    const street = new THREE.Group();
    street.position.set(200, 0, 0);
    const truck = kit.suv3d(THREE, { paint: 0x111622, glass: 0x2a3550, lights: false });
    truck.position.set(1.5, 0, 0);
    truck.rotation.y = Math.PI / 2;
    const lamp = kit.glow(THREE, '#ffd9a0', 9);
    lamp.position.set(-3, 6, -2);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 6, 6), new THREE.MeshBasicMaterial({ color: '#141822' }));
    pole.position.set(-3, 3, -2);
    const sitter = kit.walker3d(THREE, 0x05060a);
    sitter.position.set(-0.5, -0.5, 1.2);
    sitter.scale.set(1, 0.7, 1);
    sitter.rotation.y = 0.5;
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), new THREE.MeshBasicMaterial({ color: '#ff9cc8' }));
    photo.position.set(-0.3, 0.95, 1.65);
    photo.rotation.set(-0.5, 0.5, 0);
    const pglow = kit.glow(THREE, '#ff5fa2', 1.2);
    pglow.position.copy(photo.position);
    street.add(truck, lamp, pole, sitter, photo, pglow);
    scene.add(street);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar: beats, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // the machine breathes outward ring by ring
        const breath = (beats / 4) % 1;
        tubes.forEach((m) => {
          const glowAt = Math.exp(-12 * Math.abs(m.userData.ring / 3 - breath) ** 2 * 6);
          m.material.color.copy(INK[Math.floor(m.userData.ring) % 3]).multiplyScalar(0.25 + 1.1 * glowAt);
        });
        core.material.opacity = 0.5 + 0.5 * beat;
        machine.rotation.z = t * 0.05;
        machine.visible = shot <= 2;

        // fold the shards
        const fold = [0, 0, smooth(0.45, 1, u), 1, 1, 0][shot];
        kal.visible = fold > 0;
        for (let i = 0; i < B; i++) {
          const a = rnd(i, 1) * (Math.PI / 6), r = (0.2 + rnd(i, 2) * 3.4) * (1 + 0.25 * Math.sin(t * 0.7 + i)) * fold;
          const s = (0.15 + rnd(i, 3) * 0.5) * (1 + 0.3 * beat) * (shot === 4 ? 1.7 : 1), spin = t * (rnd(i, 4) - 0.5) * 2;
          col.copy(INK[Math.floor(rnd(i, Math.floor(beats / 2)) * 4)]).multiplyScalar(0.38 + 0.32 * rnd(i, 6));
          for (let k = 0; k < 6; k++) for (const m of [1, -1]) {
            const ang = (k / 3) * Math.PI + m * a, n = i * 12 + k * 2 + (m > 0 ? 0 : 1);
            d.position.set(Math.cos(ang) * r, Math.sin(ang) * r, -rnd(i, 5) * 0.3);
            d.rotation.set(0, 0, ang + m * spin);
            d.scale.set(s * m, s, 1);
            d.updateMatrix();
            shards.setMatrixAt(n, d.matrix);
            shards.setColorAt(n, col);
          }
        }
        shards.instanceMatrix.needsUpdate = true;
        shards.instanceColor.needsUpdate = true;
        shards.material.opacity = 0.85;
        echoes.forEach((e) => { e.visible = shot === 3; });
        kal.rotation.set(0, 0, 0);
        kal.scale.setScalar(1);
        if (shot === 2 || shot === 3) {
          kal.position.set(0, shot === 2 ? 3.4 : 1.6, shot === 2 ? -9.8 : -8);
          kal.rotation.z = t * 0.12;
          kal.scale.setScalar(shot === 2 ? 1.2 : 1.7);
        }
        if (shot === 4) {
          kal.position.set(0, 0.03, -3);
          kal.rotation.set(-Math.PI / 2, 0, t * 0.15);
          kal.scale.setScalar(2.6);
        }
        pool.visible = shot === 4;
        pool.material.opacity = 0.6 + 0.3 * beat;

        ronin.visible = shot === 1 || shot === 4;
        ronin.position.set(0, 0, -3);
        ronin.rotation.set(0, 0, 0);
        let flash = 0;
        if (shot === 1) { flash = kit.shoot3d(THREE, ronin, beats); ronin.userData.cam.visible = true; }
        else if (ronin.userData.cam) ronin.userData.cam.visible = false;
        if (shot === 4) kit.dance3d(ronin, beats / 2, t * 0.3);

        vf.visible = shot === 2;
        rec.visible = Math.floor(t * 2) % 2 === 0;
        const snap = shot === 2 ? Math.exp(-10 * ((beats / 4) % 1)) : 0;
        scene.background.set('#04060a').lerp(INK[3], (flash * 0.15 + snap * 0.5) * (shot <= 2 ? 1 : 0));
        photo.material.color.copy(INK[Math.floor(t) % 3]).lerp(INK[3], 0.4);

        camera.fov = [50, 46, 40, 60, 55, 42][shot];
        const wob = shot === 2 ? 0.02 : 0;
        if (shot === 0) { camera.position.set(0, 2.5, lerp(4, 1, u)); look.set(0, 3.4, -10); }
        if (shot === 1) { camera.position.set(1.8, 1.2, 0.2); look.set(0, 2.8, -10); }
        if (shot === 2) { camera.position.set(Math.sin(t * 1.7) * wob, 1.6 + Math.sin(t * 1.3) * wob, -2.8); look.set(px * 0.3, 3.4 + py * 0.3, -10); }
        if (shot === 3) { camera.position.set(0, 1.6, lerp(0, -1.5, u)); look.set(0, 1.6, -8); }
        if (shot === 4) { camera.position.set(0, lerp(12, 8, u), -1.2); look.set(0, 0, -3); }
        if (shot === 5) { camera.position.set(196, 1.5, 6); look.set(199.8, 0.9, 1); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
