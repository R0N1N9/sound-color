// Modern Man — restless unease with the way you are supposed to live: the queue, the same
// houses, the feeling of not fitting the shape that was cut for you. The piano keeps driving.
// STYLE: a cardboard diorama. Corrugated board, cut-out houses and palms on sticks, a painted
// paper sky; everything is a set built on a table.
// STORY: the ronin sits in the SUV in a queue of identical cars through identical houses, gets
// out, walks between the cut-outs, finds the edge of the set and camps there.
//   0 the set from above (title)   1 the SUV in the queue   2 first person: the wheel, the queue
//   3 out of the car, the houses are flat   4 the edge of the table, camped   5 the whole table
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f3ead8', accent: '#c25b4a', scrim: '#2a231b' },
  style: { fps: 15, overlay: 'paper', grade: 'saturate(0.95) contrast(1.05)', type: 'sans' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Same street, same houses, same line of cars.' },
    { at: 0.32, until: 0.47, text: 'You wait your turn. You are not sure what for.' },
    { at: 0.48, until: 0.63, text: 'Step out and look: it is all cut from the same card.' },
    { at: 0.64, until: 0.81, text: 'Past the last house, the world just stops. So you stop there.' },
    { at: 0.84, until: 0.97, text: 'Not the shape they made for you. Your own.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1d1914');
    const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 400);
    scene.add(camera);

    // corrugated card: a stripe texture, tinted per piece
    const tc = document.createElement('canvas');
    tc.width = 64;
    tc.height = 64;
    const tx = tc.getContext('2d');
    tx.fillStyle = '#ffffff';
    tx.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 64; i += 8) {
      tx.fillStyle = 'rgba(0,0,0,0.08)';
      tx.fillRect(i, 0, 3, 64);
    }
    for (let i = 0; i < 300; i++) {
      tx.fillStyle = `rgba(80,50,20,${rnd(i, 1) * 0.08})`;
      tx.fillRect(rnd(i, 2) * 64, rnd(i, 3) * 64, 2, 2);
    }
    const tex = new THREE.CanvasTexture(tc);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    const card = (c, r = 1) => {
      const t = tex.clone();
      t.repeat.set(r, r);
      t.needsUpdate = true;
      return new THREE.MeshLambertMaterial({ color: c, map: t });
    };

    scene.add(new THREE.HemisphereLight('#fff1dc', '#3a2a1c', 0.9));
    const lamp = new THREE.DirectionalLight('#ffe2b8', 1.2);
    lamp.position.set(-30, 50, 20);
    scene.add(lamp);

    // the table and the set on it
    const table = new THREE.Mesh(new THREE.BoxGeometry(80, 2, 60), card('#5a4330', 8));
    table.position.y = -1;
    scene.add(table);
    const base = new THREE.Mesh(new THREE.BoxGeometry(44, 0.2, 30), card('#a1a790', 6));
    base.position.set(-6, 0.1, 0);
    scene.add(base);
    const road = new THREE.Mesh(new THREE.BoxGeometry(44, 0.22, 3.2), card('#494b41', 10));
    road.position.set(-6, 0.12, 0);
    scene.add(road);

    // a painted paper sky, red, propped up at the back
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), card('#b9584a', 2));
    sky.position.set(0, 14, -24);
    scene.add(sky);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(3, 24), card('#e8b38a'));
    sun.position.set(14, 12, -23.8);
    scene.add(sun);

    // identical cut-out houses: a flat front on a stick brace, and identical palms
    const houses = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, x = -26 + Math.floor(i / 2) * 7;
      const h = new THREE.Group();
      const front = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3, 0.06), card('#c6cbba'));
      front.position.y = 1.5;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 1.6, 3), card('#8c524a'));
      roof.scale.z = 0.02;
      roof.position.y = 3.75;
      roof.rotation.y = Math.PI / 6;
      const win = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 0.08), card('#494b41'));
      win.position.set(-1, 1.8, 0.02 * side);
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.08), card('#717963'));
      door.position.set(1, 0.7, 0.02 * side);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 1.6), card('#978471'));
      brace.position.set(0, 1.3, -0.8 * side);
      brace.rotation.x = 0.5 * side;
      h.add(front, roof, win, door, brace);
      h.position.set(x, 0.2, side * 4.2);
      if (side < 0) h.rotation.y = Math.PI;
      houses.add(h);
      const palm = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.25, 5, 0.06), card('#978471'));
      trunk.position.y = 2.5;
      palm.add(trunk);
      for (let f = 0; f < 5; f++) {
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.05), card('#717963'));
        leaf.position.set(Math.cos(f * 1.3) * 0.9, 5, 0);
        leaf.rotation.z = Math.cos(f * 1.3) * 0.5 - 0.2;
        palm.add(leaf);
      }
      palm.position.set(x + 3.5, 0.2, side * 2.4);
      houses.add(palm);
    }
    scene.add(houses);

    // the queue: identical cardboard cars, inching forward on the beat
    const cars = [];
    for (let i = 0; i < 9; i++) {
      const car = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 1.2), card('#8c524a'));
      body.position.y = 0.55;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 1.1), card('#a1a790'));
      cab.position.set(-0.1, 1.1, 0);
      car.add(body, cab);
      for (const [x, z] of [[-0.8, 0.62], [0.8, 0.62], [-0.8, -0.62], [0.8, -0.62]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), card('#2a2622'));
        w.rotation.x = Math.PI / 2;
        w.position.set(x, 0.3, z);
        car.add(w);
      }
      scene.add(car);
      cars.push(car);
    }

    // the SUV, in card, nose toward +x down the road
    const truck = kit.suv3d(THREE, { lights: false });
    const tones = ['#3a3530', '#5d564e', '#2c2925'];
    let n = 0;
    truck.traverse((o) => { if (o.isMesh) o.material = card(tones[n++ % 3]); });
    truck.scale.setScalar(0.5);
    scene.add(truck);

    // the ronin, a cut-out on a little stand
    const me = kit.walker3d(THREE, 0x141210);
    me.scale.setScalar(0.5);
    scene.add(me);

    // the dashboard, wheel and hands, for the view from the driver's seat
    const dash = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.4), card('#2a2622'));
    board.position.set(0, -0.42, -0.6);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), card('#141210'));
    wheel.position.set(-0.18, -0.34, -0.45);
    wheel.rotation.x = -0.4;
    const hands = [-0.36, 0].map((x) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), card('#c79a7c'));
      h.position.set(x, -0.3, -0.43);
      return h;
    });
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), card('#2a2622'));
    pillar.position.set(0.55, -0.05, -0.55);
    pillar.rotation.z = -0.35;
    dash.add(board, wheel, pillar, ...hands);
    camera.add(dash);

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        // the queue moves in little jerks, one car-length every four beats
        const creep = Math.floor(bar / 4) * 0.6 + smooth(0, 0.3, (bar / 4) % 1) * 0.6;
        cars.forEach((car, i) => {
          const x = ((i * 3.2 + creep) % 28) - 9.5;
          car.position.set(x, 0.2, -0.75);
          car.visible = shot >= 1 && shot <= 3;
        });

        const camped = shot >= 4;
        // in the queue: the SUV sits behind the cars; at the edge it is parked, tailgate up
        if (camped) {
          truck.position.set(18.5, 0.2, 4);
          truck.rotation.y = 2.2;
          truck.userData.gate.rotation.x = 1.2;
        } else {
          truck.position.set(-15 + (creep % 3.2) * 0.2, 0.2, -0.75);
          truck.rotation.y = -Math.PI / 2;
          truck.userData.gate.rotation.x = 0;
        }
        dash.visible = shot === 2;
        me.visible = shot === 3 || camped;
        me.rotation.set(0, 0, 0);
        if (shot === 3) {
          const x = lerp(-11, 6, u);
          me.position.set(x, 0.2 + Math.abs(Math.sin(u * 40)) * 0.05, 1.8);
          me.rotation.y = -Math.PI / 2;
        } else if (camped) {
          me.position.set(17.2, 0.05, 5.4);
          me.scale.set(0.5, 0.38, 0.5); // sitting against the bumper
          me.rotation.y = 0.9;
        }
        if (!camped) me.scale.setScalar(0.5);
        wheel.rotation.z = Math.sin(t * 0.8) * 0.15;

        if (shot === 0) { camera.position.set(lerp(-20, -10, u), 34, 26); look.set(-6, 0, 0); camera.fov = 40; }
        if (shot === 1) { camera.position.set(-20.5, 1.5, 2.6); look.set(-12, 0.7, -0.75); camera.fov = 42; }
        if (shot === 2) {
          // first person, in the driver's seat: the cars ahead, the houses sliding by at a crawl
          camera.position.set(truck.position.x + 0.3, 0.82, -0.95);
          look.set(truck.position.x + 10, 0.7, -0.6 + Math.sin(t * 0.3) * 0.3);
          camera.fov = 60;
        }
        if (shot === 3) { camera.position.set(me.position.x - 2.6, 2.4, 0.6); look.set(me.position.x + 1, 0.5, 2); camera.fov = 48; }
        if (shot === 4) { camera.position.set(24, 1.2, 9); look.set(16, 1.2, 3); camera.fov = 38; }
        if (shot === 5) { camera.position.set(lerp(30, 40, u), lerp(16, 28, u), 34); look.set(4, 0, 0); camera.fov = 40; }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
