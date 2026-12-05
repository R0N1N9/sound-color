// Station — waiting for someone who is not coming, and knowing it before
// the train has even passed. Low, patient, a voice doubled against itself.
// STYLE: a night platform lit only by paper lanterns, pink and violet haze,
// soft and slow; in the last shots the ronin is doubled, as if two exposures
// of the same night drift apart.
// STORY (first telling; the reprise later in the playlist picks it up): the
// ronin drives to a small station at night, photographs the lanterns, and
// waits, and waits. A light comes down the line; the train comes through and
// does not stop. Through the camera, one window and one face. The ronin runs
// alongside until the platform ends, then stands there doubled while the
// lanterns go out one by one, and drives away.
//   0 the empty platform, lanterns swaying (title)
//   1 the drive in: hands on the wheel, then the SUV pulling into the lot
//   2 onto the platform; the camera comes up at the lanterns
//   3 the wait: jump cuts, the ronin in a new place each time, time going by
//   4 a light far down the line; the ronin steps to the edge
//   5 the train comes through, and does not slow
//   6 POV through the viewfinder: a face in a window, a flash each bar
//   7 climax: running alongside as it pulls away, to the end of the platform
//   8 alone, doubled; the lanterns going out
//   9 coda: from above, the SUV leaves the station
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.8, 0.9];

export default {
  kind: '3d',
  look: { fg: '#fbeef6', accent: '#e7a4cf', scrim: '#2a1830' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif', kick: 0.7 },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.6 },
  acts: [
    { at: 0.055, until: 0.135, text: 'You drove all this way to stand somewhere and wait.' },
    { at: 0.145, until: 0.235, text: 'Early. Keep a picture of the quiet.' },
    { at: 0.245, until: 0.335, text: 'Sit. Stand. Sit again. The clock does nothing.' },
    { at: 0.345, until: 0.445, text: 'Every light that comes might be the one.' },
    { at: 0.455, until: 0.555, text: 'It does not slow down.' },
    { at: 0.565, until: 0.675, text: 'For one frame, there they are.' },
    { at: 0.685, until: 0.795, text: 'Run as far as the platform goes.' },
    { at: 0.805, until: 0.895, text: 'Part of you stays here. Part of you goes.' },
    { at: 0.91, until: 0.985, text: 'Not tonight. Maybe not ever. Drive.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1c1026');
    scene.fog = new THREE.Fog('#2a1830', 8, 70);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#c187af', '#120a18', 0.55));
    const lamps = [0, 1, 2].map((n) => {
      const l = new THREE.PointLight('#ffc6dc', 6, 14, 1.6);
      l.position.set(-8 + n * 8, 2.6, 0);
      scene.add(l);
      return l;
    });

    const lam = (c) => new THREE.MeshLambertMaterial({ color: c });
    const box = (w, h, d, m, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      scene.add(b);
      return b;
    };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam('#2b1d33'));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    box(40, 0.9, 5, lam('#5c3d5c'), 0, 0.45, 0);
    box(40, 0.06, 0.4, lam('#dab7d4'), 0, 0.92, -2.3);
    for (const z of [-4.1, -5.5]) box(300, 0.12, 0.14, lam('#896e8f'), 0, 0.08, z);
    for (let n = 0; n < 60; n++) box(0.25, 0.06, 2.2, lam('#3f2a40'), -150 + n * 5, 0.03, -4.8);
    box(32, 0.15, 3.6, lam('#3d2840'), 0, 4.2, 0.6);
    for (let n = 0; n < 6; n++) box(0.15, 3.3, 0.15, lam('#3d2840'), -15 + n * 6, 2.55, 2.0);
    box(2.2, 0.12, 0.6, lam('#6d4c6d'), 2.5, 1.4, 1.4);
    box(2.2, 0.6, 0.1, lam('#6d4c6d'), 2.5, 1.75, 1.7);
    box(0.1, 2.4, 0.1, lam('#3d2840'), -6, 2.1, 1.8);
    box(1.6, 0.5, 0.08, new THREE.MeshBasicMaterial({ color: '#dcd9f5' }), -6, 3.1, 1.8);
    // a station clock on the canopy post, its hand ticking once a beat
    const clock = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ color: '#f3e6f0' }));
    const hand = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.34), new THREE.MeshBasicMaterial({ color: '#2a1830' }));
    hand.geometry.translate(0, 0.15, 0.01);
    const hourHand = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.22), new THREE.MeshBasicMaterial({ color: '#2a1830' }));
    hourHand.geometry.translate(0, 0.09, 0.012);
    clock.add(face, hand, hourHand);
    clock.position.set(3, 3.3, 2.1);
    scene.add(clock);
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), lam('#24182c'));
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(2, 0.01, 10);
    scene.add(lot);
    // the approach road into the lot
    const road = new THREE.Mesh(new THREE.PlaneGeometry(120, 6), lam('#1f1526'));
    road.rotation.x = -Math.PI / 2;
    road.position.set(-60, 0.012, 10);
    scene.add(road);
    const roadDash = [];
    for (let n = 0; n < 24; n++) roadDash.push(box(1.6, 0.02, 0.12, new THREE.MeshBasicMaterial({ color: '#8d6f8f' }), -10 - n * 5, 0.03, 10));

    // paper lanterns on a line under the canopy
    const LN = 14, lanterns = [];
    const paper = new THREE.SphereGeometry(0.32, 14, 10);
    for (let n = 0; n < LN; n++) {
      const g = new THREE.Group();
      g.position.set(-14 + n * (28 / (LN - 1)), 3.55, 0.4);
      const mat = new THREE.MeshBasicMaterial({ color: n % 3 ? '#ffd9e6' : '#f6c6a8', transparent: true });
      const body = new THREE.Mesh(paper, mat);
      body.scale.set(1, 1.3, 1);
      body.position.y = -0.4;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 10), lam('#2a1830'));
      cap.position.y = -0.02;
      const halo = kit.glow(THREE, '#ff9cc8', 1.6);
      halo.position.y = -0.4;
      g.add(body, cap, halo);
      g.userData = { mat, halo };
      scene.add(g);
      lanterns.push(g);
    }

    // the train: a string of carriages with lit windows
    const train = new THREE.Group();
    const winMat = new THREE.MeshBasicMaterial({ color: '#fff0d8' });
    for (let c = 0; c < 6; c++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.8, 2.6), lam('#2e2236'));
      car.position.set(c * 12, 1.8, 0);
      train.add(car);
      for (let wn = 0; wn < 7; wn++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), winMat);
        win.position.set(c * 12 - 4.6 + wn * 1.55, 2.2, 1.31);
        train.add(win);
      }
    }
    const headlamp = kit.glow(THREE, '#fff2e0', 5);
    headlamp.position.set(-6, 1.8, 0);
    train.add(headlamp);
    const tailLamps = [-1, 1].map((d) => {
      const tl = kit.glow(THREE, '#ff4060', 1.6);
      tl.position.set(66, 1.2, d * 0.9);
      train.add(tl);
      return tl;
    });
    const someone = kit.walker3d(THREE, 0x2a1830);
    someone.scale.setScalar(0.62);
    someone.position.set(2 * 12 + 0.05, 1.0, 1.0);
    train.add(someone);
    train.position.set(200, 0, -4.8);
    scene.add(train);
    // the far light down the line, before the train is a train
    const farLight = kit.glow(THREE, '#fff2e0', 2);
    farLight.position.set(140, 1.8, -4.8);
    scene.add(farLight);

    // the ronin, and the second exposure of the ronin
    const me = kit.walker3d(THREE, 0x0c060f);
    const rim = kit.glow(THREE, '#ff9cc8', 2.6);
    rim.position.set(0, 1.0, -0.3);
    me.add(rim);
    scene.add(me);
    const ghost = kit.walker3d(THREE, 0xe7a4cf);
    ghost.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.material.depthWrite = false; } });
    scene.add(ghost);
    const truck = kit.suv3d(THREE, { paint: 0x231a2a, glass: 0x3a2a44, head: 0xfff0dd });
    scene.add(truck);

    // camera-mounted: the wheel and hands, a viewfinder and a soft flash card
    const cab = new THREE.Group();
    const darkM = new THREE.MeshBasicMaterial({ color: '#120a16', fog: false });
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32), darkM);
    wheel.position.set(-0.28, -0.42, -0.65);
    wheel.rotation.x = -0.5;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, 0.6), darkM);
    dash.position.set(0, -0.55, -0.9);
    const hands = [-1, 1].map((d) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#6a4a58', fog: false }));
      hnd.position.set(-0.28 + d * 0.27, -0.36, -0.62);
      return hnd;
    });
    const glowDash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.03), new THREE.MeshBasicMaterial({ color: '#e7a4cf', fog: false }));
    glowDash.position.set(0.25, -0.34, -0.6);
    cab.add(wheel, dash, glowDash, ...hands);
    camera.add(cab);
    const vf = new THREE.Group();
    const vfMat = new THREE.MeshBasicMaterial({ color: '#fbeef6', depthTest: false, transparent: true, opacity: 0.85, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), vfMat);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), vfMat);
      a.position.set(sx * 0.17, sy * 0.1, -0.5);
      b.position.set(sx * 0.2, sy * 0.073, -0.5);
      vf.add(a, b);
    }
    const dotRec = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), new THREE.MeshBasicMaterial({ color: '#ff4060', depthTest: false, fog: false }));
    dotRec.position.set(0.18, 0.085, -0.5);
    vf.add(dotRec);
    vf.traverse((o) => { o.renderOrder = 998; });
    camera.add(vf);
    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffe6f2', transparent: true, opacity: 0, depthTest: false, fog: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.45;
    flash.renderOrder = 999;
    camera.add(flash);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const px = f.px || 0;
        const { i: ch, u } = cut(p, MARKS);
        // a slow song: hold 8 beats for the title, 4 after that, 2 at the peak
        const per = ch === 0 ? 8 : ch === 7 ? 2 : 4;
        const run = every(f, per), ang = run.i % 4;
        const phrase = every(f, 16);
        let fl = 0.2 * phrase.hit;

        // the train's position along the line, by chapter
        const tx = ch === 5 ? lerp(140, -70, smooth(0.1, 1, u)) : ch === 6 ? lerp(18, -30, u) : ch === 7 ? lerp(-30, -110, smooth(0, 1, u)) : 200;
        train.position.x = tx;
        const wind = ch === 5 || ch === 6 ? 1 : ch === 7 ? 1 - u : 0;
        winMat.color.set('#fff0d8').multiplyScalar(0.8 + 0.2 * beat);
        tailLamps.forEach((tl) => { tl.material.opacity = 0.6 + 0.4 * beat; });
        farLight.visible = ch === 4;
        farLight.position.x = lerp(140, 70, u);
        farLight.scale.setScalar(lerp(1, 5, u * u) * (1 + 0.2 * beat));

        // lanterns: sway on the line (harder in the train's wind); in 8 they go out one by one
        lanterns.forEach((g, n) => {
          g.rotation.z = Math.sin(t * 0.9 + n * 0.7) * (0.08 + 0.25 * wind) + Math.sin(bar * Math.PI + n) * 0.03;
          g.rotation.x = Math.sin(t * 0.7 + n) * (0.05 + 0.2 * wind);
          let on = 1;
          if (ch === 8) on = 1 - smooth((n / LN) * 0.85, (n / LN) * 0.85 + 0.12, u);
          if (ch === 9) on = n % 5 === 2 ? 0.45 + 0.5 * beat : 0;
          // one lantern brightens on each beat, walking down the line
          const walk = f.n % LN === n ? beat : 0;
          const breathe = 0.85 + 0.15 * Math.sin(t * 1.3 + n) + 0.1 * beat + 0.3 * walk;
          g.userData.mat.color.set(n % 3 ? '#ffd9e6' : '#f6c6a8').multiplyScalar(0.25 + 0.75 * on * breathe);
          g.userData.halo.material.opacity = on * 0.8 * breathe;
        });
        const lit = ch === 8 ? 1 - smooth(0.2, 1, u) * 0.7 : ch === 9 ? 0.45 : 1;
        lamps.forEach((l) => { l.intensity = 6 * lit * (0.9 + 0.1 * beat); });
        // the clock: the long hand jumps once a beat; in the wait it sweeps whole hours
        hand.rotation.z = -f.n * (TAU / 60) - (ch === 3 ? run.i * 1.4 : 0);
        hourHand.rotation.z = -f.n * (TAU / 720) - (ch === 3 ? run.i * 0.6 : 0);

        // defaults
        cab.visible = vf.visible = false;
        me.visible = true;
        me.rotation.set(0, 0, 0);
        me.position.set(2.6, 0.9, -0.9);
        if (me.userData.cam) me.userData.cam.visible = false;
        ghost.visible = false;
        truck.visible = ch <= 4 || ch === 9;
        truck.position.set(2, 0, 10);
        truck.rotation.y = -Math.PI / 2;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = 0; });
        camera.fov = 50;
        const C = camera.position;
        const step = Math.abs(Math.sin(bar * Math.PI));

        if (ch === 0) {
          me.visible = false;
          C.set(lerp(-12, -6, u), 2.2 + Math.sin(t * 0.4) * 0.1, 9);
          look.set(4, 2.4 + 0.05 * beat, 0);
        }

        if (ch === 1) {
          // the drive in, then the SUV pulling into the lot
          me.visible = false;
          const arrive = smooth(0, 0.85, u);
          const x = lerp(-40, 2, arrive);
          truck.position.set(x, 0, 10);
          for (const wh of truck.userData.wheels) wh.rotation.x = -x * 2; // rolling forward
          if (ang === 0 || ang === 2) {
            // first person: hands on the wheel, the station lanterns growing ahead
            truck.visible = false;
            cab.visible = true;
            wheel.rotation.z = Math.sin(t * 0.5) * 0.06;
            C.set(x - 0.5, 1.45 + step * 0.01, 9.6);
            look.set(x + 30, 1.8, 6 - (x + 40) * 0.08);
          }
          if (ang === 1) { C.set(-6, 2.4, 24); look.set(x, 1, 10); }
          if (ang === 3) { C.set(x + 9, 0.6, 13); look.set(x, 1, 10); }
        }

        if (ch === 2) {
          // onto the platform; the camera comes up at the lanterns, a soft flash each bar
          const walk = smooth(0, 0.45, u);
          me.position.set(lerp(6, 1, walk), 0.9 + step * 0.03 * (walk < 1 ? 1 : 0), lerp(2, 0.2, walk));
          me.rotation.y = walk < 1 ? Math.PI / 2 : Math.PI;
          if (u > 0.45) {
            const b = kit.shoot3d(THREE, me, bar);
            me.userData.cam.visible = true;
            me.rotation.set(0.35, Math.PI + Math.sin(t * 0.3) * 0.4, 0); // tipped back, looking up
            if (ang === 1 || ang === 3) fl = Math.max(fl, 0.35 * b);
          }
          if (ang === 0) { C.set(-4, 2.2, 6); look.set(me.position.x, 1.8, me.position.z); }
          if (ang === 1) {
            if (u > 0.45) {
              me.visible = false;
              vf.visible = true;
              camera.fov = 34;
              C.set(me.position.x, 2.4, me.position.z);
              look.set(me.position.x + Math.sin(t * 0.3) * 5, 3.3, me.position.z - 1);
            } else { C.set(me.position.x - 2, 1.6, 3.2); look.set(me.position.x, 1.6, me.position.z); }
          }
          if (ang === 2) { C.set(me.position.x + 1.6, 1.2, me.position.z - 1.8); look.set(me.position.x, 2.3, me.position.z); }
          if (ang === 3) { C.set(-9, 3.2, 3); look.set(0, 3, 0); }
        }

        if (ch === 3) {
          // the wait in jump cuts: each cut finds the ronin somewhere new, the clock skipped ahead
          const spots = [[2.5, 1.3, Math.PI], [-1, -1.6, 0], [-6, 1.2, Math.PI * 0.5], [5, -1.4, -0.4], [0, 0.2, Math.PI], [-9, -1.8, 0.3]];
          const sp = spots[run.i % spots.length];
          me.position.set(sp[0], sp[0] === 2.5 ? 0.75 : 0.9, sp[1]);
          me.rotation.set(0.06 * beat, sp[2] + Math.sin(t * 0.3) * 0.1, 0);
          if (ang === 0) { C.set(9, 2.6, 6); look.set(-2, 1.4, 0); }
          if (ang === 1) { C.set(2.4, 2.6, 4.6); look.set(3, 3.2, 2.1); camera.fov = 30; } // the clock
          if (ang === 2) { C.set(sp[0] + 2.6, 1.7, sp[1] - 0.4); look.set(sp[0], 1.6, sp[1]); }
          if (ang === 3) { C.set(-14, 1.4, -4.8); look.set(14, 1, -4.8); } // down the empty line
        }

        if (ch === 4) {
          // a light down the line; the ronin steps to the edge, the camera comes up
          me.position.set(1, 0.9, lerp(-0.4, -1.8, smooth(0, 0.4, u)));
          me.rotation.y = -Math.PI / 2;
          if (ang === 0) { C.set(-5, 1.8, 2.2); look.set(20, 1.6, -4); }
          if (ang === 1) { C.set(3.4, 1.75, -1.2); look.set(1, 1.6, -1.8); }
          if (ang === 2) { me.visible = false; C.set(1, 1.9, -1.8); look.set(60, 1.6, -4.8); camera.fov = 30; } // their eyes, down the line
          if (ang === 3) { C.set(-1, 0.5, -3.4); look.set(6, 1.6, -3); }
        }

        if (ch === 5) {
          // the train comes through and does not slow; the ronin's cloak in its wind
          me.position.set(1, 0.9, -1.4);
          me.rotation.set(0, -Math.PI / 2, -0.06 * wind * (0.6 + 0.4 * beat));
          if (ang === 0) { C.set(8, 2, 4.2); look.set(0, 1.6, -2.5); }
          if (ang === 1) { C.set(-2.5, 1.6, -0.9); look.set(4, 1.8, -4.2); }
          if (ang === 2) { C.set(-3, 0.4, -3.2); look.set(2, 2, -4.8); }
          if (ang === 3) { C.set(1.6, 1.7, 0.4); look.set(1, 1.6, -1.4); }
          C.y += Math.sin(t * 23) * 0.02 * (0.5 + beat); // the platform shakes
        }

        if (ch === 6) {
          // through the ronin's eyes, the camera raised, panning with the window, cut against them holding it
          me.position.set(1.2, 0.9, -1.1);
          me.rotation.y = -Math.PI / 2 + 0.3;
          const b = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
          if (ang !== 2) {
            me.visible = false;
            vf.visible = true;
            camera.fov = 32;
            C.set(1.2, 2.45, -1.1);
            look.set(train.position.x + 24, 2.2, -4.8);
            fl = Math.max(fl, 0.4 * b);
          } else { C.set(-0.6, 2, 0.6); look.set(1.5, 1.8, -2.5); }
          dotRec.visible = Math.floor(t * 2) % 2 === 0;
        }

        if (ch === 7) {
          // the climax: running alongside as the train pulls away, until the platform ends
          const x = lerp(1, -18, smooth(0, 0.8, u));
          me.position.set(x, 0.9 + step * 0.08, -1.4);
          me.rotation.set(0, Math.PI / 2, 0.15 * (1 - smooth(0.75, 0.9, u)));
          ghost.visible = u > 0.5;
          ghost.position.set(x + lerp(0, 3, smooth(0.5, 1, u)), 0.9, -1.4);
          ghost.rotation.y = Math.PI / 2;
          ghost.traverse((o) => { if (o.material) o.material.opacity = 0.35 * smooth(0.5, 0.7, u); });
          if (ang === 0) { C.set(x + 6, 1.6, 2.5); look.set(x - 4, 1.5, -2.5); }
          if (ang === 1) { C.set(x - 3, 1.4, -1.8); look.set(x, 1.4, -1.4); }
          if (ang === 2) { me.visible = false; C.set(x, 1.6 + step * 0.06, -1.4); look.set(x - 20, 1.8, -4.8); } // own eyes, the tail lights
          if (ang === 3) { C.set(x + 1.5, 0.5, -0.4); look.set(x - 1, 1.2, -1.6); }
          C.y += step * 0.03;
        }

        if (ch === 8) {
          // alone, doubled, the lanterns going out
          me.position.set(-1, 0.9, -0.8);
          me.rotation.x = 0.03 * beat;
          ghost.visible = true;
          const drift = smooth(0, 1, u);
          ghost.position.set(-1 + drift * 2.6, 0.9, -0.8 + drift * 0.6);
          ghost.rotation.y = -drift * 0.8;
          ghost.traverse((o) => { if (o.material) o.material.opacity = 0.4 * (1 - drift * 0.6) * (0.85 + 0.15 * beat); });
          if (ang === 0) { C.set(lerp(-0.2, 0.6, u), 1.7, 5.4); look.set(0, 1.7, -1); }
          if (ang === 1) { C.set(-3, 1.6, -1.6); look.set(0, 1.5, -0.8); }
          if (ang === 2) { C.set(-1, 6, 3); look.set(-1, 0.9, -0.8); }
          if (ang === 3) { C.set(-4.5, 1.5, 0.9); look.set(2, 2.4, -0.6); } // from behind them, the lanterns down the line
        }

        if (ch === 9) {
          // the SUV leaves; from above, and once more from the lot
          me.visible = false;
          const go = smooth(0.1, 1, u);
          truck.position.set(lerp(2, 30, go), 0, lerp(10, 4, go));
          truck.rotation.y = -Math.PI / 2 + go * 0.25;
          for (const wh of truck.userData.wheels) wh.rotation.x = -go * 40;
          if (ang % 2 === 0) { C.set(-6 + u * 14, lerp(14, 22, u), 20); look.set(4 + u * 14, 0, 4); }
          else { C.set(-2, 1.2, 14); look.set(truck.position.x, 1, truck.position.z); }
        }

        roadDash.forEach((d) => { d.visible = ch === 1; });
        // a hand-held breath under every shot, so no frame is ever still
        C.x += px * 0.3 + Math.sin(t * 0.5) * 0.18;
        C.y += Math.sin(t * 0.37) * 0.07 + step * 0.015;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        flashMat.opacity = Math.min(0.42, fl);
      },
    };
  },
};
