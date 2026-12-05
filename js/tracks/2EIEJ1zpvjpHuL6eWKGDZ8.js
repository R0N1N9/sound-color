// Modern Man — restless unease with the way you are supposed to live: the queue, the same
// houses, the feeling of not fitting the shape that was cut for you. The piano keeps driving.
// STYLE: a cardboard diorama. Corrugated board, cut-out houses and palms on sticks, a painted
// paper sky; everything is a set built on a table.
// STORY: the ronin sits in the SUV in a queue of identical cars through identical houses; the
// whole line lurches in step. They get out, walk between the cut-outs, photograph one and see
// it is only a front on a stick. A lamp swings round looking for whoever left the line; they
// run, and the fronts fall flat behind them. At the edge of the table the set ends, so they
// dance there while the town pops up and down, then camp at the edge as the queue rolls on.
//   0 the set from above (title)     1 the SUV in the queue       2 first person: the wheel
//   3 the line lurches in step       4 out of the car, walking    5 the viewfinder: only a front
//   6 the lamp searching             7 running; the fronts fall   8 dancing at the edge (climax)
//   9 camped at the edge             10 the whole table, the queue rolling on without them
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.82, 0.91];

export default {
  kind: '3d',
  look: { fg: '#f3ead8', accent: '#c25b4a', scrim: '#2a231b' },
  style: { fps: 15, overlay: 'paper', grade: 'saturate(0.95) contrast(1.05)', type: 'sans' },
  acts: [
    { at: 0.05, until: 0.125, text: 'Same street, same houses, same line of cars.' },
    { at: 0.13, until: 0.215, text: 'You wait your turn. You are not sure what for.' },
    { at: 0.22, until: 0.305, text: 'When the line moves, everyone moves.' },
    { at: 0.31, until: 0.395, text: 'Step out and look: it is all cut from the same card.' },
    { at: 0.4, until: 0.485, text: 'Through the lens: nothing behind the fronts.' },
    { at: 0.49, until: 0.575, text: 'Someone has noticed the empty seat.' },
    { at: 0.58, until: 0.665, text: 'Run. Let the fronts fall flat behind you.' },
    { at: 0.67, until: 0.815, text: 'Past the last house the world just stops. Dance on the edge.' },
    { at: 0.82, until: 0.905, text: 'So you stop there. Make camp.' },
    { at: 0.91, until: 0.995, text: 'Not the shape they made for you. Your own.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every } = kit;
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
    const mats = new Map();
    const card = (c, r = 1) => {
      const key = c + r;
      if (mats.has(key)) return mats.get(key);
      const t = tex.clone();
      t.repeat.set(r, r);
      t.needsUpdate = true;
      const m = new THREE.MeshLambertMaterial({ color: c, map: t });
      mats.set(key, m);
      return m;
    };

    const hemi = new THREE.HemisphereLight('#fff1dc', '#3a2a1c', 1.05);
    scene.add(hemi);
    const lamp = new THREE.DirectionalLight('#ffe2b8', 1.2);
    lamp.position.set(-30, 50, 20);
    scene.add(lamp);
    // the searching lamp: a warm spot on an arm, swinging over the set
    const spot = new THREE.SpotLight('#fff0c8', 0, 80, 0.32, 0.5, 1);
    spot.position.set(0, 26, 10);
    scene.add(spot, spot.target);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 26, 24, 1, true), new THREE.MeshBasicMaterial({
      color: '#fff0c8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    }));
    scene.add(beam);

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
    const skyG = new THREE.Group();
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), card('#b9584a', 2));
    sky.position.y = 15;
    const sun = new THREE.Mesh(new THREE.CircleGeometry(3, 24), card('#e8b38a'));
    sun.position.set(14, 12, 0.2);
    skyG.add(sky, sun);
    skyG.position.set(0, -1, -24);
    scene.add(skyG);

    // identical cut-out houses: a flat front on a stick brace, and identical palms
    const houses = [], palms = [];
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
      h.rotation.order = 'YXZ';
      if (side < 0) h.rotation.y = Math.PI;
      h.userData = { x, side };
      scene.add(h);
      houses.push(h);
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
      scene.add(palm);
      palms.push(palm);
    }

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

    // in front of the lens: viewfinder brackets and a soft flash for cuts
    const hud = new THREE.Group();
    const fp = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = sx * 0.5, y = sy * 0.3;
      fp.push(x, y, 0, x - sx * 0.1, y, 0, x, y, 0, x, y - sy * 0.1, 0);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    const brackets = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: '#f3ead8', depthTest: false, fog: false }));
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#fff4e2', transparent: true, opacity: 0, depthTest: false, fog: false }));
    hud.add(brackets, flash);
    hud.position.z = -0.9;
    hud.renderOrder = 999;
    camera.add(hud);

    const look = new THREE.Vector3(), eye = new THREE.Vector3();
    const EDGE = 17.6; // the last of the set, where the base board ends
    return {
      scene,
      camera,
      update(f) {
        const { t, p, bar } = f;
        const { i: ch, u } = cut(p, MARKS);
        const cad = ch === 0 || ch === 10 ? 16 : ch === 7 || ch === 8 ? 8 : 16;
        const e = every(f, cad);
        const E = 0.5 + 0.5 * f.energy, beat = f.beat * E, down = f.down * E;
        const hop = Math.abs(Math.sin(bar * Math.PI));

        // the queue moves in little jerks, one car-length every four beats
        const creep = Math.floor(bar / 4) * 0.6 + smooth(0, 0.3, (bar / 4) % 1) * 0.6;
        const lurch = ch === 3 || ch === 8 ? 1 : 0.3;
        cars.forEach((car, i) => {
          const x = ((i * 3.2 + creep) % 28.8) - 13; // the line ends where the set does
          car.position.set(x, 0.2 + hop * 0.12 * lurch * (ch === 8 ? 1.5 : 1), -0.75);
          car.rotation.z = -f.down * 0.08 * lurch; // all nod forward together on the bar
          car.visible = ch >= 1;
        });

        // houses: stand; fall flat behind the runner; pop up and down at the edge
        const runX = ch === 7 ? lerp(6, EDGE - 1, u) : ch > 7 ? 99 : -99;
        houses.forEach((hs, i) => {
          const { x } = hs.userData;
          let fall = smooth(0, 3, runX - x) * 1.45;
          if (ch >= 9) fall = 1.45 * (1 - smooth(0, 0.5, ch === 9 ? u : 1)); // stood back up by morning
          if (ch === 8) fall = 1.45 * (0.5 - 0.5 * Math.cos((bar + i * 0.5) * Math.PI / 2)); // a wave on the music
          hs.rotation.x = -fall + (ch < 7 ? Math.sin(bar * Math.PI + i) * 0.015 : 0);
          hs.position.y = 0.2 + (ch === 3 ? hop * 0.06 : 0);
        });
        palms.forEach((pm, i) => {
          pm.rotation.z = Math.sin(bar * Math.PI + i) * (ch === 8 ? 0.25 : 0.05);
          pm.rotation.y = ch === 8 ? bar * 0.4 + i : 0;
        });
        sun.position.y = 12 + hop * (ch === 8 ? 0.8 : 0.2);
        skyG.rotation.x = -f.down * 0.03;

        // the search lamp
        const searching = ch === 6 ? 1 : ch === 7 ? 1 - smooth(0.6, 1, u) : 0;
        const sx = Math.sin(bar * Math.PI / 8) * 16 - 4, sz = Math.cos(bar * Math.PI / 16) * 4;
        spot.intensity = searching * 400;
        spot.target.position.set(sx, 0, sz);
        beam.material.opacity = searching * (0.12 + 0.06 * beat);
        beam.position.set(sx * 0.5, 13, sz * 0.5 + 5);
        beam.lookAt(sx, 0, sz);
        beam.rotateX(-Math.PI / 2);
        hemi.intensity = 1.05 - searching * 0.5;
        lamp.intensity = 1.2 - searching * 0.7;

        // the SUV: in the queue, then parked at the edge with the tailgate up
        const camped = ch >= 9;
        if (camped) {
          truck.position.set(EDGE + 1, 0.2, 4);
          truck.rotation.y = 2.2;
          truck.userData.gate.rotation.x = 1.2;
        } else {
          truck.position.set(-15 + (creep % 3.2) * 0.2 * (ch <= 3 ? 1 : 0), 0.2 + (ch === 3 ? hop * 0.12 : 0), -0.75);
          truck.rotation.y = -Math.PI / 2;
          truck.rotation.z = ch === 3 ? -f.down * 0.08 : 0;
          truck.userData.gate.rotation.x = 0;
        }

        // the ronin
        me.visible = ch >= 4;
        me.rotation.set(0, 0, 0);
        me.scale.setScalar(0.5);
        if (me.userData.cam) me.userData.cam.visible = ch === 5;
        if (ch === 4) {
          me.position.set(lerp(-13, 1.6, u), 0.2 + hop * 0.06, 1.8);
          me.rotation.y = -Math.PI / 2;
          me.rotation.z = Math.sin(bar * Math.PI) * 0.06;
        } else if (ch === 5) {
          me.position.set(2, 0.2, 1.6);
          me.rotation.y = Math.PI; // facing the house across the verge
          kit.shoot3d(THREE, me, bar);
        } else if (ch === 6) {
          // ducking from house to house as the beam passes
          const hide = Math.floor(bar / 8) % 2;
          me.position.set(lerp(2, 6, u), 0.2 + hop * 0.04, hide ? 3.4 : 1.8);
          me.rotation.y = -Math.PI / 2;
          me.scale.set(0.5, hide ? 0.38 : 0.5, 0.5);
        } else if (ch === 7) {
          me.position.set(runX, 0.2 + hop * 0.14, 1.8);
          me.rotation.y = -Math.PI / 2;
          me.rotation.z = -0.25 + Math.sin(bar * Math.PI) * 0.08;
        } else if (ch === 8) {
          me.position.set(EDGE - 0.6, 0.2, 1.8);
          kit.dance3d(me, bar, -Math.PI / 2);
        } else if (camped) {
          me.position.set(EDGE - 0.2, 0.05, 5.4);
          me.scale.set(0.5, 0.38, 0.5); // sitting against the bumper
          me.rotation.y = 0.9;
          me.rotation.z = Math.sin(bar * Math.PI / 2) * 0.05;
        }
        wheel.rotation.z = Math.sin(t * 0.8) * 0.15 + beat * 0.05;
        hands[0].position.y = -0.3 + beat * 0.012;
        hands[1].position.y = -0.3 + f.beat * 0.012 * ((f.n % 2) ? 1 : 0);

        // the camera: each chapter cycles its framings on the music
        const v = e.u, mx = me.position.x, tx = truck.position.x;
        let fov = 42, inCar = false, vf = false, fpv = false;
        const shots = [
          [() => { eye.set(lerp(-24, -6, u), 34 - u * 6, 26); look.set(-6, 0, 0); fov = 40; }],
          [
            () => { eye.set(-20.5, 1.5, 2.6); look.set(-12, 0.7, -0.75); },
            () => { eye.set(-6, 12, 14); look.set(-8, 0, -0.75); fov = 45; },
            () => { eye.set(tx + 2.5, 0.9, -2.2); look.set(tx, 0.8, -0.75); fov = 38; },
            () => { eye.set(0, 1.2, -2.5); look.set(-14, 0.8, -0.75); fov = 40; },
          ],
          [
            () => { eye.set(tx + 0.3, 0.82, -0.95); look.set(tx + 10, 0.7, -0.6 + Math.sin(t * 0.3) * 0.3); fov = 60; inCar = true; },
            () => { eye.set(tx + 0.3, 0.82, -0.95); look.set(tx + 3, 0.6, 4.2); fov = 60; inCar = true; },
            () => { eye.set(tx - 3, 1.8, 1.5); look.set(tx + 4, 0.6, -0.75); fov = 45; },
            () => { eye.set(tx + 0.3, 0.82, -0.95); look.set(tx + 10, 0.7, -0.6); fov = 60; inCar = true; },
          ],
          [
            () => { eye.set(-8, 0.8, -2.0); look.set(6, 0.6, -0.75); fov = 50; },
            () => { eye.set(tx + 0.3, 0.82, -0.95); look.set(tx + 10, 0.7, -0.6); fov = 60; inCar = true; },
            () => { eye.set(-20, 8, -10); look.set(-2, 0, 0); fov = 45; },
            () => { eye.set(6, 0.5, -0.75); look.set(-6, 0.8, -0.75); fov = 40; },
          ],
          [
            () => { eye.set(mx - 2.6, 2.4, 0.6); look.set(mx + 1, 0.5, 2); fov = 48; },
            () => { eye.set(mx + 0.15, 1.05 + hop * 0.03, 1.8); look.set(mx + 8, 1.2, 1.8 + Math.sin(t * 0.4) * 2); fov = 60; fpv = true; },
            () => { eye.set(mx + 1.6, 0.4, 0.4); look.set(mx, 0.6, 1.8); fov = 40; },
            () => { eye.set(mx, 14, 1.9); look.set(mx, 0, 1.8); fov = 40; },
          ],
          [
            () => { eye.set(2, 0.95, 1.4); look.set(2, 1.5, 4.2); fov = 34 - v * 6; vf = true; fpv = true; },
            () => { eye.set(4.6, 0.8, 0.2); look.set(2, 0.8, 1.6); fov = 40; },
            () => { eye.set(3.2, 1.5, 8); look.set(2, 1.3, 4.2); fov = 42; }, // round the back: a stick holding it up
            () => { eye.set(2, 0.95, 1.4); look.set(1.2, 1.6, 4.2); fov = 24; vf = true; fpv = true; },
          ],
          [
            () => { eye.set(-12, 14, 18); look.set(0, 0, 0); fov = 45; },
            () => { eye.set(mx + 2.5, 0.6, 3.6); look.set(mx, 0.6, 2.4); fov = 42; },
            () => { eye.set(mx - 3, 1.5, 0.5); look.set(mx, 0.5, 3); fov = 45; },
            () => { eye.set(mx + 6, 1.2, -1); look.set(mx, 0.6, 2.4); fov = 40; },
          ],
          [
            () => { eye.set(mx - 5, 1.2, 0.6); look.set(mx + 2, 0.6, 1.8); fov = 50; },
            () => { eye.set(mx + 0.2, 1.0 + hop * 0.08, 1.8); look.set(mx + 8, 0.8 + hop * 0.1, 1.8); fov = 65; fpv = true; },
            () => { eye.set(mx + 4, 0.5, 3.2); look.set(mx, 0.7, 1.8); fov = 42; },
            () => { eye.set(mx - 6, 3, 8); look.set(mx, 1, 0); fov = 45; },
          ],
          [
            () => { eye.set(EDGE + 6, 1.2, 8); look.set(EDGE - 2, 1, 1); fov = 40; },
            () => { eye.set(EDGE - 0.6, 1.0, 1.8); look.set(Math.floor(bar / 4) % 2 ? EDGE + 20 : 0, 0.8, 1.8 + Math.sin(bar * Math.PI / 4) * 4); fov = 70; fpv = true; }, // out at nothing, back at the town, turning on the bar
            () => { eye.set(EDGE + 1.4, 0.5, 2.4); look.set(EDGE - 0.6, 0.6, 1.8); fov = 40; },
            () => { eye.set(EDGE - 12, 3, 9); look.set(EDGE - 2, 1, 0); fov = 45; },
            () => { const a = t * 0.6; eye.set(EDGE - 0.6 + Math.cos(a) * 2.5, 0.9, 1.8 + Math.sin(a) * 2.5); look.set(EDGE - 0.6, 0.6, 1.8); fov = 42; },
            () => { eye.set(EDGE - 6, 18, 2); look.set(EDGE - 6, 0, 1.8); fov = 50; },
          ],
          [
            () => { eye.set(EDGE + 6.4, 1.2, 9); look.set(EDGE - 1.6, 1.2, 3); fov = 38; },
            () => { eye.set(EDGE - 0.1, 0.75, 5.4); look.set(0, 1, Math.sin(t * 0.3) * 2); fov = 55; fpv = true; }, // looking back at the line
            () => { eye.set(EDGE + 1.5, 0.6, 7); look.set(EDGE - 0.2, 0.6, 5.4); fov = 35; },
          ],
          [
            () => { eye.set(lerp(30, 44, u), lerp(16, 30, u), 34); look.set(4, 0, 0); fov = 40; },
            () => { eye.set(EDGE + 6.4, 1.2, 9); look.set(EDGE - 1.6, 1.2, 3); fov = 38; },
          ],
        ][ch];
        shots[((e.i % shots.length) + shots.length) % shots.length]();
        // every framing dollies in a touch while it holds
        if (!inCar && !vf) eye.lerp(look, 0.1 * v);

        // editing: a whip pan into some shots, a soft flash on others, a hard cut on the rest
        const hit = Math.exp(-4 * (bar - e.i * cad)), kind = e.i % 3;
        if (kind === 0) look.z += hit * 8 * (e.i % 2 ? 1 : -1);
        flash.material.opacity = Math.max(kind === 1 ? hit * 0.35 : 0, vf ? f.down * 0.4 : 0);
        brackets.visible = vf;
        brackets.scale.setScalar((0.9 * Math.tan((fov * Math.PI) / 360)) / 0.36); // keep the corners inside the frame at any zoom
        dash.visible = inCar;
        if (fpv) me.visible = false;
        eye.y += Math.sin(bar * Math.PI) * 0.01 + (ch === 8 ? beat * 0.04 : 0);
        camera.position.copy(eye);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        void down;
      },
    };
  },
};
