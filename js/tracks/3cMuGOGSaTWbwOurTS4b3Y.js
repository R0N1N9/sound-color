// Talk Show Host — Radiohead. Alienation and waiting to be found; wanting
// to be someone else, then deciding to walk off the set.
// STYLE: a CRT TV studio in 3D — a wall of humming monitors standing alone in
// an empty lot at night, blue static, scanlines, cold light.
// STORY: the ronin finds their own image on every screen, delayed and
// breaking up. They watch it, turn away, sit by the SUV, and drive off past
// the wall as the screens go dark one by one.
//   0 the monitor wall hums (title)             1 the ronin small before it, on every screen
//   2 POV: one screen, their own face turning     3 overhead: walking off the set to the SUV
//   4 sitting beside the SUV in the blue glow     5 POV from the driver's seat: past the wall, screens dying
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#e6f1fb', accent: '#6597ae', scrim: '#05080b' },
  style: { overlay: 'grain', grade: 'saturate(0.85)', type: 'mono' },
  bloom: { strength: 0.55, radius: 0.5, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Every screen is showing you, a second late.' },
    { at: 0.32, until: 0.47, text: 'Waiting for someone to tune in and find you.' },
    { at: 0.48, until: 0.63, text: 'Nobody is coming to change the channel.' },
    { at: 0.64, until: 0.81, text: 'So sit with it. Out here the signal is quiet.' },
    { at: 0.84, until: 0.97, text: 'Then drive. Let them broadcast to the dark.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, walker } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020407');
    scene.fog = new THREE.Fog('#020407', 18, 70);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);

    // what every screen shows: drawn fresh each frame into one small canvas
    const tv = document.createElement('canvas');
    tv.width = 160;
    tv.height = 120;
    const tx = tv.getContext('2d');
    const tvTex = new THREE.CanvasTexture(tv);
    tvTex.colorSpace = THREE.SRGBColorSpace;
    tvTex.magFilter = THREE.NearestFilter;

    // the wall: eight across, four high, stood in the open
    const COLS = 8, ROWS = 4, screens = [];
    const caseMat = new THREE.MeshLambertMaterial({ color: '#1b2228' });
    const caseGeo = new THREE.BoxGeometry(1.25, 0.95, 1.0), faceGeo = new THREE.PlaneGeometry(1.05, 0.78);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const box = new THREE.Mesh(caseGeo, caseMat);
      const x = (c - (COLS - 1) / 2) * 1.32, y = 0.55 + r * 1.0;
      box.position.set(x, y, -0.5);
      const face = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: tvTex, color: '#ffffff' }));
      face.position.set(x, y, 0.01);
      face.userData.k = r * COLS + c;
      scene.add(box, face);
      screens.push(face);
    }
    // light spilling from the wall onto the lot
    const spill = kit.glow(THREE, '#6fa8d0', 22);
    spill.position.set(0, 2, 1.5);
    spill.material.opacity = 0.35;
    scene.add(spill);
    const hemi = new THREE.HemisphereLight('#5d86a8', '#020304', 0.6);
    const key = new THREE.PointLight('#9cc8ff', 30, 25);
    key.position.set(0, 2.2, 3);
    scene.add(hemi, key);

    const lot = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: '#0b1014' }));
    lot.rotation.x = -Math.PI / 2;
    scene.add(lot);
    // parking lines and cables snaking from the wall
    const lineMat = new THREE.MeshBasicMaterial({ color: '#33424c' });
    for (let i = 0; i < 9; i++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 4.5), lineMat);
      l.rotation.x = -Math.PI / 2;
      l.position.set(-6 + i * 3, 0.01, 15);
      scene.add(l);
    }
    const cableMat = new THREE.MeshBasicMaterial({ color: '#05070a' });
    for (let i = 0; i < 6; i++) {
      const pts = [];
      for (let j = 0; j < 8; j++) pts.push(new THREE.Vector3((i - 2.5) * 1.4 + Math.sin(j + i) * 0.6, 0.02, j * 1.2));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.04, 5), cableMat);
      scene.add(tube);
    }
    // two studio lamps on stands
    for (const sx of [-6.5, 6.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), caseMat);
      pole.position.set(sx, 1.6, 1.5);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.4), caseMat);
      head.position.set(sx, 3.3, 1.5);
      const g = kit.glow(THREE, '#cfe4ff', 2.2);
      g.position.set(sx * 0.95, 3.3, 1.8);
      scene.add(pole, head, g);
    }

    const ronin = kit.walker3d(THREE, 0x05080b);
    const truck = kit.suv3d(THREE, { paint: '#10161c', glass: '#28465a' });
    scene.add(ronin, truck);

    // the driver's seat, carried by the camera for the last shot
    const cockpit = new THREE.Group();
    const dashMat = new THREE.MeshBasicMaterial({ color: '#141b22', fog: false });
    const rimMat = new THREE.MeshBasicMaterial({ color: '#3a4b58', fog: false });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 0.6), dashMat);
    dash.position.set(0, -0.47, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 28), rimMat);
    wheel.position.set(-0.3, -0.36, -0.62);
    wheel.rotation.x = -0.35;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), dashMat);
    pillar.position.set(0.72, 0, -0.85);
    pillar.rotation.z = -0.35;
    const pillarL = pillar.clone();
    pillarL.position.x = -0.72;
    pillarL.rotation.z = 0.35;
    const roofEdge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.4), dashMat);
    roofEdge.position.set(0, 0.42, -0.8);
    const gauge = kit.glow(THREE, '#6fd0ff', 0.12);
    gauge.position.set(-0.3, -0.36, -0.66);
    const hands = [-0.47, -0.17].map((x) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#6b5a52', fog: false }));
      h.position.set(x + 0.02, -0.3, -0.6);
      return h;
    });
    cockpit.add(dash, wheel, pillar, pillarL, roofEdge, gauge, ...hands);
    camera.add(cockpit);

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);

        // ---- what the screens show
        const k = Math.floor(t * 24);
        const self = shot >= 1 && shot <= 3;
        tx.fillStyle = '#0c1a24';
        tx.fillRect(0, 0, 160, 120);
        for (let y = 0; y < 30; y++) for (let x = 0; x < 40; x++) {
          const v = rnd(x + y * 40, k) * (self ? 0.45 : 0.9);
          tx.fillStyle = `rgb(${120 * v + 20} ${170 * v + 30} ${210 * v + 40})`;
          tx.fillRect(x * 4, y * 4, 4, 4);
        }
        if (self) {
          // the ronin on screen, a beat behind, turning toward the lens in close-up
          const close = shot === 2 ? 1 : 0;
          const sway = Math.sin(t * 0.6 - 0.8) * 6;
          tx.globalAlpha = 0.85;
          walker(tx, 80 + sway * (1 - close), close ? 150 : 104, close ? 27 : 13, '#e9f3fb');
          tx.globalAlpha = 1;
        }
        // rolling bar and scanlines
        const roll = ((t * 30) % 160) - 20;
        tx.fillStyle = 'rgb(255 255 255 / 0.08)';
        tx.fillRect(0, roll, 160, 14);
        tx.fillStyle = 'rgb(0 0 0 / 0.35)';
        for (let y = 0; y < 120; y += 2) tx.fillRect(0, y, 160, 1);
        // the signal tears now and then
        if (rnd(k, 7) < 0.15) {
          const y = rnd(k, 8) * 110;
          tx.drawImage(tv, 0, y, 160, 10, (rnd(k, 9) - 0.5) * 40, y, 160, 10);
        }
        tvTex.needsUpdate = true;

        // ---- screens die one by one at the end
        const dying = shot === 5 ? smooth(0.05, 0.9, u) : 0;
        for (const s of screens) {
          const off = rnd(s.userData.k, 3) < dying;
          const pulse = 0.85 + 0.15 * beat + 0.1 * Math.sin(t * 9 + s.userData.k);
          s.material.color.setScalar(off ? 0.02 : pulse);
        }
        spill.material.opacity = 0.35 * (1 - dying * 0.9);
        key.intensity = 30 * (1 - dying * 0.85);

        // ---- people and the truck
        ronin.visible = shot >= 1 && shot <= 4;
        ronin.rotation.set(0, 0, 0);
        const PARK = new THREE.Vector3(5, 0, 14);
        truck.position.copy(PARK);
        truck.rotation.y = 0.35;
        truck.userData.gate.rotation.x = 0;
        truck.userData.wheels.forEach((w) => { w.rotation.x = 0; });
        truck.visible = shot >= 3;
        if (shot === 1) ronin.position.set(0.4, 0, lerp(4.5, 3.6, u));
        if (shot === 2) ronin.position.set(0, 0, 3.2);
        if (shot === 3) {
          const q = smooth(0, 0.95, u);
          ronin.position.set(lerp(0.4, PARK.x - 1.9, q), 0, lerp(3.6, PARK.z + 0.6, q));
          ronin.position.y = Math.abs(Math.sin(u * 30)) * 0.04;
          ronin.rotation.y = Math.atan2(-(PARK.x - 0.4), -(PARK.z - 3.6)) + Math.PI;
        }
        if (shot === 4) {
          // sitting on the ground against the door, knees up
          ronin.position.set(PARK.x - 2.3, -0.3, PARK.z + 1.6);
          ronin.rotation.set(0.18, -1.2, 0);
          ronin.scale.set(1, 0.82, 1);
        } else ronin.scale.set(1, 1, 1);

        cockpit.visible = shot === 5;
        if (shot === 5) {
          // driving past the wall, left to right, as it goes dark
          const dx = lerp(-12, 9, u);
          camera.position.set(dx, 1.2, 7.5);
          camera.fov = 60;
          look.set(dx + 2.5, 2.2, 0);
          wheel.rotation.z = Math.sin(t * 0.7) * 0.1;
          hands.forEach((h, n) => { h.position.y = -0.3 + Math.sin(t * 0.7 + n * Math.PI) * 0.01; });
        }
        if (shot === 0) { camera.position.set(lerp(-1.5, 1.5, u), 2.0, lerp(10, 7.5, u)); camera.fov = 48; look.set(0, 2.1, 0); }
        if (shot === 1) { camera.position.set(-3.2, 1.3, 11); camera.fov = 42; look.set(0.2, 1.9, 0); }
        if (shot === 2) { camera.position.set(0.66, 2.05 + Math.sin(t) * 0.01, lerp(1.9, 1.5, u)); camera.fov = 38; look.set(0.66, 2.05, 0); }
        if (shot === 3) { camera.position.set(-6, 6.5, 19); camera.fov = 45; look.set(2.4, 0.6, 8); }
        if (shot === 4) { camera.position.set(PARK.x - 6.5, 1.1, PARK.z + 6.5); camera.fov = 44; look.set(PARK.x - 1.6, 0.8, PARK.z + 0.6); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
