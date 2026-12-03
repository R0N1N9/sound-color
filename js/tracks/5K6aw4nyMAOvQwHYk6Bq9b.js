// Station — waiting for someone who is not coming, and knowing it before
// the train has even passed. Low, patient, a voice doubled against itself.
// STYLE: a night platform lit only by paper lanterns, pink and violet haze,
// soft and slow; in the last shots the ronin is doubled, as if two exposures
// of the same night drift apart.
// STORY (first telling; the reprise later in the playlist picks it up): the
// ronin drives to a small station at night and waits under the lanterns. A
// train comes through and does not stop. Through the camera, one window and
// one face. Then the lanterns go out one by one, and the ronin drives away.
//   0 the empty platform, lanterns swaying (title)  1 the SUV pulls into the lot
//   2 waiting under the lanterns; the train comes   3 POV through the viewfinder: a face in a window
//   4 alone, doubled, lanterns going out            5 from above: the SUV leaves the station
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fbeef6', accent: '#e7a4cf', scrim: '#2a1830' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif' },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.6 },
  acts: [
    { at: 0.16, until: 0.31, text: 'You drove all this way to stand somewhere and wait.' },
    { at: 0.32, until: 0.47, text: 'Every light that comes might be the one.' },
    { at: 0.48, until: 0.63, text: 'For one frame, there they are.' },
    { at: 0.64, until: 0.81, text: 'Part of you stays on the platform. Part of you goes.' },
    { at: 0.84, until: 0.97, text: 'Not tonight. Maybe not ever. Drive.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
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
    // the platform, the edge, the rails, the canopy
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
    // a bench, a sign post
    box(2.2, 0.12, 0.6, lam('#6d4c6d'), 2.5, 1.4, 1.4);
    box(2.2, 0.6, 0.1, lam('#6d4c6d'), 2.5, 1.75, 1.7);
    box(0.1, 2.4, 0.1, lam('#3d2840'), -6, 2.1, 1.8);
    box(1.6, 0.5, 0.08, new THREE.MeshBasicMaterial({ color: '#dcd9f5' }), -6, 3.1, 1.8);
    // the lot behind the platform
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), lam('#24182c'));
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(2, 0.01, 10);
    scene.add(lot);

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
    // the face in one window
    const face = kit.walker3d(THREE, 0x2a1830);
    face.scale.setScalar(0.62);
    face.position.set(2 * 12 + 0.05, 1.0, 1.0);
    train.add(face);
    train.position.set(200, 0, -4.8);
    scene.add(train);

    // the ronin, and the second exposure of the ronin
    const me = kit.walker3d(THREE, 0x0c060f);
    const rim = kit.glow(THREE, '#ff9cc8', 2.6);
    rim.position.set(0, 1.0, -0.3);
    me.add(rim); // lantern light caught behind the figure, so it reads against the dark
    scene.add(me);
    const ghost = kit.walker3d(THREE, 0xe7a4cf);
    ghost.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; o.material.depthWrite = false; } });
    scene.add(ghost);
    const truck = kit.suv3d(THREE, { paint: 0x231a2a, glass: 0x3a2a44, head: 0xfff0dd });
    scene.add(truck);

    // a viewfinder held up to the eye: brackets and a flash, riding on the camera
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
    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, fog: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flashMat);
    flash.position.z = -0.45;
    vf.add(dotRec, flash);
    vf.renderOrder = 999;
    vf.traverse((o) => { o.renderOrder = 999; });
    camera.add(vf);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // lanterns: sway on the line; in shot 4 they go out one by one, end to end
        lanterns.forEach((g, n) => {
          g.rotation.z = Math.sin(t * 0.9 + n * 0.7) * 0.08;
          g.rotation.x = Math.sin(t * 0.7 + n) * 0.05;
          let on = 1;
          if (shot === 4) on = 1 - smooth(n / LN * 0.85, n / LN * 0.85 + 0.12, u);
          if (shot === 5) on = n % 5 === 2 ? 0.6 : 0;
          const breathe = 0.85 + 0.15 * Math.sin(t * 1.3 + n) + 0.1 * beat;
          g.userData.mat.color.set(n % 3 ? '#ffd9e6' : '#f6c6a8').multiplyScalar(0.25 + 0.75 * on * breathe);
          g.userData.halo.material.opacity = on * 0.8 * breathe;
        });
        const lit = shot === 4 ? 1 - smooth(0.2, 1, u) * 0.7 : shot === 5 ? 0.45 : 1;
        lamps.forEach((l) => { l.intensity = 6 * lit; });

        // the train comes through on shots 2 and 3, and does not stop
        const tx = shot === 2 ? lerp(120, -40, smooth(0.35, 1, u)) : shot === 3 ? lerp(18, -30, u) : 200;
        train.position.x = tx;
        winMat.color.set('#fff0d8').multiplyScalar(0.8 + 0.2 * beat);

        // the ronin: waits on the platform, and doubles in shot 4
        me.visible = shot >= 2 && shot !== 3 && shot !== 5;
        me.position.set(shot === 4 ? -1 : 2.6, 0.9, shot === 4 ? -0.8 : -0.9);
        me.rotation.set(0, shot === 2 ? -Math.PI / 2 + Math.sin(t * 0.3) * 0.2 : 0, 0);
        ghost.visible = shot === 4;
        const drift = smooth(0, 1, u);
        ghost.position.set(-1 + drift * 2.6, 0.9, -0.8 + drift * 0.6);
        ghost.rotation.y = -drift * 0.8;
        ghost.traverse((o) => { if (o.material) o.material.opacity = 0.4 * (1 - drift * 0.6); });

        // the SUV: arrives in shot 1, waits, leaves in shot 5
        truck.visible = shot === 1 || shot === 2 || shot === 5;
        if (shot === 1) {
          const arrive = smooth(0, 0.8, u);
          truck.position.set(lerp(-14, 2, arrive), 0, 10);
          truck.rotation.y = Math.PI / 2;
        } else if (shot === 2) {
          truck.position.set(2, 0, 10);
          truck.rotation.y = Math.PI / 2;
        } else {
          const go = smooth(0.15, 1, u);
          truck.position.set(lerp(2, 18, go), 0, lerp(10, 6, go));
          truck.rotation.y = Math.PI / 2 + go * 0.4;
        }
        for (const wh of truck.userData.wheels) wh.rotation.x = shot === 1 || shot === 5 ? -t * 4 : 0;

        // the viewfinder, only through the ronin's eyes
        vf.visible = shot === 3;
        const click = (bar / 4) % 1;
        flashMat.opacity = shot === 3 ? Math.exp(-click * 18) * 0.7 : 0;
        dotRec.visible = shot === 3 && Math.floor(t * 2) % 2 === 0;

        camera.fov = 50;
        if (shot === 0) {
          camera.position.set(lerp(-12, -6, u), 2.2, 9);
          look.set(4, 2.4, 0);
        } else if (shot === 1) {
          camera.position.set(-6, 2.4, 24);
          look.set(truck.position.x, 1, 10);
        } else if (shot === 2) {
          camera.position.set(8 + px * 0.3, 2.0, 4.2);
          look.set(0, 1.6, -2.5);
        } else if (shot === 3) {
          // through the ronin's eyes, the camera raised, panning with the window
          camera.fov = 32;
          camera.position.set(1.2, 2.45, -1.1);
          look.set(train.position.x + 24, 2.2, -4.8);
        } else if (shot === 4) {
          camera.position.set(lerp(-0.2, 0.6, u), 1.7, 5.4);
          look.set(0, 1.7, -1);
        } else {
          camera.position.set(-6, lerp(16, 22, u), 22);
          look.set(4, 0, 4);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
