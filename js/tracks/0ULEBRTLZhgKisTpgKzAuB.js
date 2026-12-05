// Insane — Flume, Moon Holiday. Being knocked sideways by someone: woozy,
// euphoric, a little unhinged, and happy to be.
// STYLE: kaleidoscope 3D: mirrored shards in six-fold symmetry, magenta, cyan
// and violet light in a dark room.
// STORY: the ronin walks into a dark room where a machine of light tubes is
// breathing, raises the camera, and looks too long: the world folds into a
// kaleidoscope. Every surface hands the ronin back to themselves; the room
// tumbles; mirror copies dance alongside; it pulls them in until the whole floor
// is a mandala and the ronin is dancing at its centre. Then it lets go, and
// outside by the SUV there is one photograph to prove it.
//   0 the machine breathing (title)   1 walking in            2 the camera comes up
//   3 it starts to fold               4 every surface, yourself 5 the room tumbles
//   6 mirror copies dance along       7 it pulls you in (build) 8 the mandala (climax)
//   9 it lets you go                  10 outside by the SUV, the one photo
// First-person shots: the viewfinder (2, 3), the tumbling room (5, 7, 8), the photograph
// in hand (10).
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.73, 0.86, 0.93];
const SHOTS = [
  ['machine'],
  ['walk', 'machine', 'back'],
  ['shoot', 'finder', 'machine'],
  ['finder', 'shoot', 'fold'],
  ['kal', 'echo', 'close'],
  ['tumble', 'kal', 'close'],
  ['hall', 'close', 'kal'],
  ['top', 'kal', 'tumble', 'hall'],
  ['top', 'close', 'kal', 'tumble', 'hall'],
  ['unfold', 'machine', 'back'],
  ['street', 'photo'],
];

export default {
  kind: '3d',
  look: { fg: '#f3efff', accent: '#ff5fa2', scrim: '#05060c' },
  style: { fps: 12, overlay: '', grade: 'saturate(1.3)', type: 'mono', kick: 0.5 },
  bloom: { strength: 0.55, radius: 0.55, threshold: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Something in here breathes in sequence.' },
    { at: 0.14, until: 0.235, text: 'You raise the camera, just to see.' },
    { at: 0.24, until: 0.335, text: 'You look a little longer than you should.' },
    { at: 0.34, until: 0.435, text: 'Then every surface gives you back to yourself.' },
    { at: 0.44, until: 0.535, text: 'Upside down, and somehow fine with it.' },
    { at: 0.54, until: 0.635, text: 'Every copy of you knows the steps.' },
    { at: 0.64, until: 0.725, text: 'It pulls you further in.' },
    { at: 0.73, until: 0.855, text: 'Dizzy. You would not trade it for anything.' },
    { at: 0.86, until: 0.925, text: 'Then, gently, it lets you go.' },
    { at: 0.93, until: 0.995, text: 'One picture, so you know it was real.' },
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
    // mirror copies for the hall: they dance in a ring around the ronin, a beat apart
    const copies = [];
    for (let k = 0; k < 6; k++) {
      const c = kit.walker3d(THREE, new THREE.Color(INK[k % 3]).multiplyScalar(0.7));
      c.visible = false;
      copies.push(c);
      scene.add(c);
    }
    const look = new THREE.Vector3();
    const CENTRE = new THREE.Vector3(0, 0, -3);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar: beats, down, energy } = f;
        const { i: ch, u } = cut(p, MARKS);
        const e = kit.every(f, ch === 7 || ch === 8 ? 4 : 8);
        const list = SHOTS[ch], shot = list[e.i % list.length];
        const amp = (0.6 + 0.4 * energy) * (ch === 7 || ch === 8 ? 1.3 : ch >= 4 ? 1 : 0.7);
        const bob = Math.abs(Math.sin(beats * Math.PI));
        // the kaleidoscope snaps round a notch on every downbeat
        const notch = Math.floor(beats / 4) + smooth(0, 0.25, (beats % 4) / 4);

        // the machine breathes outward ring by ring, once a bar
        const breath = (beats / 4) % 1;
        tubes.forEach((m) => {
          const glowAt = Math.exp(-12 * Math.abs(m.userData.ring / 3 - breath) ** 2 * 6);
          m.material.color.copy(INK[Math.floor(m.userData.ring) % 3]).multiplyScalar(0.25 + 1.1 * glowAt);
        });
        core.material.opacity = 0.5 + 0.5 * beat;
        machine.rotation.z = t * (ch === 9 ? 0.02 : 0.05) + (ch >= 3 && ch <= 9 ? notch * 0.1 : 0);
        machine.visible = ch <= 3 || ch === 9;

        // fold the shards
        const fold = ch <= 2 ? 0 : ch === 3 ? smooth(0.15, 1, u) : ch <= 8 ? 1 : ch === 9 ? 1 - smooth(0, 0.8, u) : 0;
        const atMachine = ch === 3 || ch === 9 || shot === 'fold' || shot === 'unfold';
        kal.visible = fold > 0 && shot !== 'street' && shot !== 'photo';
        for (let i = 0; i < B; i++) {
          const a = rnd(i, 1) * (Math.PI / 6), r = (0.2 + rnd(i, 2) * 3.4) * (1 + 0.25 * Math.sin(t * 0.7 + i)) * fold;
          const s = (0.15 + rnd(i, 3) * 0.5) * (1 + 0.3 * beat * amp) * (shot === 'top' ? 1.7 : 1), spin = t * (rnd(i, 4) - 0.5) * 2;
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
        echoes.forEach((ec, k) => {
          ec.visible = ch >= 4 && ch <= 8 && shot !== 'top';
          ec.scale.setScalar(0.45 * (1 + 0.15 * (((f.n + k) % 6 === 0) ? beat : 0)));
        });
        kal.rotation.set(0, 0, 0);
        kal.scale.setScalar(1);
        if (shot === 'top') {
          kal.position.set(0, 0.03, -3);
          kal.rotation.set(-Math.PI / 2, 0, t * 0.15 + notch * 0.5);
          kal.scale.setScalar(2.6 * (1 + 0.05 * down));
        } else if (atMachine) {
          kal.position.set(0, 3.4, -9.8);
          kal.rotation.z = t * 0.12 + notch * 0.3;
          kal.scale.setScalar(1.2);
        } else {
          kal.position.set(0, 1.6, -8);
          kal.rotation.z = t * 0.12 + notch * 0.5;
          kal.scale.setScalar(1.7 * (1 + 0.06 * down * amp));
        }
        pool.visible = shot === 'top' || shot === 'hall' || shot === 'close';
        pool.material.opacity = 0.5 + 0.4 * beat;

        // the ronin: walking in, at the camera, adrift, dancing, then still
        ronin.visible = !['finder', 'tumble', 'street', 'photo', 'fold', 'unfold'].includes(shot);
        ronin.rotation.set(0, 0, 0);
        ronin.position.copy(CENTRE);
        let flash = 0;
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        if (ch <= 1) {
          // a step on every beat toward the light
          const q = ch === 0 ? 0 : smooth(0, 1, u);
          ronin.position.set(0, bob * 0.05, lerp(5, -3, q));
          ronin.rotation.z = Math.sin(beats * Math.PI) * 0.05;
        } else if (ch <= 3) {
          flash = kit.shoot3d(THREE, ronin, beats);
          ronin.userData.cam.visible = true;
        } else if (ch === 5) {
          // adrift: lifted, turning slowly
          ronin.position.y = 0.4 + Math.sin(t * 0.8) * 0.2;
          ronin.rotation.z = Math.sin(t * 0.5) * 0.5;
          ronin.rotation.y = t * 0.4;
        } else if (ch === 4 || ch === 9) {
          ronin.rotation.y = Math.sin(t * 0.3) * 0.4;
          ronin.rotation.z = Math.sin(beats * Math.PI) * 0.04;
        } else kit.dance3d(ronin, ch >= 7 ? beats : beats / 2, t * 0.3);

        // the mirror copies, a ring of them, each one a little behind the beat
        copies.forEach((c, k) => {
          c.visible = shot === 'hall';
          const a = (k / 6) * TAU + t * 0.1, r = 2.6 + 0.3 * down;
          c.position.set(CENTRE.x + Math.cos(a) * r, 0, CENTRE.z + Math.sin(a) * r);
          c.rotation.set(0, 0, 0);
          kit.dance3d(c, (ch >= 7 ? beats : beats / 2) - k * 0.12, -a + Math.PI / 2);
        });

        vf.visible = shot === 'finder';
        rec.visible = Math.floor(t * 2) % 2 === 0;
        const snap = shot === 'finder' ? Math.pow(down, 3) : 0;
        scene.background.set('#04060a').lerp(INK[3], Math.min(0.45, flash * 0.15 + snap * 0.4) * (ch <= 3 ? 1 : 0) + (ch === 8 ? 0.12 * down : 0));
        photo.material.color.copy(INK[Math.floor(beats / 2) % 3]).lerp(INK[3], 0.4);
        pglow.material.opacity = 0.5 + 0.4 * beat;
        lamp.material.opacity = 0.75 + 0.25 * Math.sin(t * 5.3) * Math.sin(t * 1.7);
        // turning the photo over in the hand, looking at it again
        photo.rotation.set(-0.5 + Math.sin(t * 0.5) * 0.15, 0.5 + Math.sin(t * 0.35) * 0.3, Math.sin(t * 0.4) * 0.1);
        sitter.rotation.z = Math.sin(beats * Math.PI * 0.5) * 0.03;

        // framings
        const s = e.u, rp = ronin.position;
        let fov = 50;
        camera.up.set(0, 1, 0);
        if (shot === 'machine') { camera.position.set(Math.sin(t * 0.2) * 0.8, 2.5, lerp(5, 2, ch === 0 ? u : s)); look.set(0, 3.4, -10); fov = 50; }
        if (shot === 'walk') { camera.position.set(rp.x + 3.6, 1.3, rp.z + 1.5 - s * 0.5); look.set(rp.x, 1.2, rp.z - 1.5); fov = 46; }
        if (shot === 'back') { camera.position.set(0.7 + Math.sin(t * 0.3) * 0.3, 1.8, rp.z + 3.2); look.set(0, 3, -10); fov = 48; }
        if (shot === 'shoot') { camera.position.set(1.8 - s * 0.6, 1.2, 0.2); look.set(0, 2.8, -10); fov = 46; }
        if (shot === 'finder') {
          const wob = ch === 3 ? 0.03 + 0.05 * u : 0.02;
          camera.position.set(Math.sin(t * 1.7) * wob, 1.6 + Math.sin(t * 1.3) * wob, -2.8);
          look.set(f.px * 0.3, 3.4 + f.py * 0.3, -10);
          fov = 40 - (ch === 3 ? 8 * u : 0);
        }
        if (shot === 'fold' || shot === 'unfold') { camera.position.set(0, 3.4, -3.5 + s); look.set(0, 3.4, -10); fov = 50; camera.up.set(Math.sin(t * 0.2) * 0.3, 1, 0); }
        if (shot === 'kal') { camera.position.set(0, 1.6, lerp(0, -1.8, s)); look.set(0, 1.6, -8); fov = 60; }
        if (shot === 'echo') { camera.position.set(Math.sin(t * 0.4) * 1.5, 1.6 + Math.cos(t * 0.3) * 0.8, -3.5); look.set(0, 1.6, -8); fov = 55; }
        if (shot === 'close') {
          const a = e.i * 1.1 + s * 0.5;
          camera.position.set(rp.x + Math.sin(a) * 1.6, 1.3, rp.z + Math.cos(a) * 0.6 + 2.0);
          look.set(rp.x, 1.25, rp.z);
          fov = 44;
        }
        if (shot === 'tumble') {
          // first person, the room rolling over
          camera.position.set(0, 1.6, -1 + Math.sin(t * 0.5) * 0.5);
          look.set(Math.sin(t * 0.6) * 1.5, 1.6 + Math.cos(t * 0.4), -8);
          const roll = t * (ch === 5 ? 0.6 : 1.1) + notch * 0.4;
          camera.up.set(Math.sin(roll), Math.cos(roll), 0);
          fov = 62;
        }
        if (shot === 'hall') { const a = t * 0.2 + e.i * 1.4; camera.position.set(Math.cos(a) * 6.5, 2.2 + Math.sin(t * 0.3), -3 + Math.sin(a) * 6.5); look.set(0, 1.1, -3); fov = 50; }
        if (shot === 'top') { camera.position.set(0, lerp(12, 7, s), -1.2); look.set(0, 0, -3); fov = 55; }
        if (shot === 'street') { camera.position.set(194.5 + s * 2.5, 1.3 + s * 0.6, 6.5 - s * 1.5); look.set(199.8 + Math.sin(t * 0.3) * 0.4, 1.0, 1); fov = 44; }
        if (shot === 'photo') { camera.position.set(199.55 + Math.sin(t * 0.3) * 0.25, 1.35 + s * 0.15, 2.35 + s * 0.4); look.set(-0.3 + 200, 0.95, 1.65); fov = 40; }
        camera.position.x += Math.sin(e.i * 2.1) * 0.5 * e.hit;
        camera.fov = fov * (1 - 0.05 * down * amp);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
