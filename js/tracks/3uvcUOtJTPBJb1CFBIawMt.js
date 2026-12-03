// Odd Look — being watched, and driving on anyway.
// STYLE: neon VHS: scanlines, soft focus, colours pushed too far.
// STORY: a night drive past a window where someone is always looking.
//   0 the car idles under a lamp (title)   1 alongside: lamps streak past
//   2 over the hood, into the city         3 the window, and the watcher in it
//   4 from ahead: the car keeps coming, the window shrinks behind it
//   5 out past the city: parked, out of the car, moon and stars
const MARKS = [0, 0.16, 0.34, 0.52, 0.68, 0.84];

export default {
  kind: '3d',
  look: { fg: '#dfe9ff', accent: '#ff4f8b', scrim: '#020206' },
  style: { pixel: 2, overlay: 'vhs', grade: 'saturate(1.5) contrast(1.1) blur(0.4px)', type: 'sans' },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.3 },
  acts: [
    { at: 0.16, until: 0.33, text: 'Late. The road knows where you are going.' },
    { at: 0.34, until: 0.51, text: 'The city has a thousand lit windows.' },
    { at: 0.52, until: 0.67, text: 'One of them is always looking back.' },
    { at: 0.68, until: 0.83, text: 'Let them look. Keep your foot down.' },
    { at: 0.85, until: 0.97, text: 'Out here, nobody is watching but the moon.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020208');
    scene.fog = new THREE.FogExp2('#020208', 0.011);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
    const LOOP = 320;
    let shift = 0;
    const wrap = (z) => ((z % LOOP) + LOOP) % LOOP - LOOP + 8 + shift;

    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 900), new THREE.MeshBasicMaterial({ color: '#05050c' }));
    road.rotation.x = -Math.PI / 2;
    road.position.z = -400;
    scene.add(road);

    const dashes = [];
    const dashGeo = new THREE.BoxGeometry(0.16, 0.02, 3);
    const dashMat = new THREE.MeshBasicMaterial({ color: '#8fa6d6' });
    for (let i = 0; i < 40; i++) dashes.push(scene.add(new THREE.Mesh(dashGeo, dashMat)).children.at(-1));

    const posts = [];
    const poleGeo = new THREE.BoxGeometry(0.12, 6, 0.12), headGeo = new THREE.BoxGeometry(1.6, 0.12, 0.3);
    const poleMat = new THREE.MeshBasicMaterial({ color: '#0d1024' }), headMat = new THREE.MeshBasicMaterial({ color: '#7fb0ff' });
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const g = new THREE.Group();
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 3;
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(-side * 0.7, 6, 0);
      const halo = kit.glow(THREE, '#3f7fff', 4);
      halo.position.set(-side * 0.9, 5.9, 0);
      g.add(pole, head, halo);
      g.position.x = side * 7.5;
      scene.add(g);
      posts.push(g);
    }

    // the city: dark blocks with a scatter of lit windows
    const tex = document.createElement('canvas');
    tex.width = 128;
    tex.height = 256;
    const x2 = tex.getContext('2d');
    x2.fillStyle = '#04040a';
    x2.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 16 * 40; i++) {
      if (rnd(i, 40) < 0.86) continue;
      x2.fillStyle = ['#3f6fc0', '#b8336a', '#8fa8d8', '#2f4f9a', '#3f6fc0'][i % 5];
      x2.fillRect(4 + (i % 16) * 7.6, 5 + Math.floor(i / 16) * 6.2, 3.5, 2.5);
    }
    const map = new THREE.CanvasTexture(tex);
    const N = 150;
    const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ map }), N);
    scene.add(city);
    const dummy = new THREE.Object3D();

    // the window of blinds, and whoever is standing in it
    const win = new THREE.Group();
    const slats = [];
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(52, 1.2), new THREE.MeshBasicMaterial({
        color: '#4f8fdc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      s.position.y = 1.5 + i * 1.75;
      win.add(s);
      slats.push(s);
    }
    const watcher = kit.walker3d(THREE, 0x000002);
    watcher.scale.setScalar(10);
    watcher.position.z = 2;
    watcher.traverse((o) => { if (o.material) o.material.fog = false; });
    win.add(watcher);
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      pts.push(new THREE.Vector3(-17 + u * 34, 17 + Math.sin(u * 15) * 2.4 * (1 - u * 0.4) + u * 3, 3));
    }
    const sign = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.18, 6),
      new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }),
    );
    win.add(sign);
    scene.add(win);

    // the car you are in: a hood, and a line of dashboard light
    const hood = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 2.6), new THREE.MeshBasicMaterial({ color: '#05050b', fog: false }));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }));
    strip.position.set(0, 0.27, 1.2);
    hood.add(strip);
    scene.add(hood);

    // the driver's seat, carried with the camera: pillars, mirror, wheel, two gloved hands
    const cabin = new THREE.Group();
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const frameMat = flat('#03030a');
    for (const sx of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.05), frameMat);
      pillar.position.set(sx * 0.98, 0.05, -1);
      pillar.rotation.z = sx * 0.42;
      cabin.add(pillar);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.05), frameMat);
    roof.position.set(0, 0.62, -1);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.05), frameMat);
    dash.position.set(0, -0.6, -1);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.01), flat('#3f7fff'));
    glow.position.set(0.45, -0.5, -0.97);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.03), flat('#0a0a16'));
    mirror.position.set(0.12, 0.5, -0.98);
    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.06), flat('#4a1a3a'));
    mirrorGlass.position.set(0.12, 0.5, -0.96);
    cabin.add(roof, dash, glow, mirror, mirrorGlass);
    const wheelG = new THREE.Group();
    wheelG.position.set(-0.05, -0.43, -0.7);
    wheelG.rotation.x = -0.5;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.032, 8, 40), flat('#0b0c18'));
    const rimLine = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.006, 4, 40, Math.PI * 0.7), flat('#ff4f8b'));
    rimLine.position.z = 0.03;
    rimLine.rotation.z = Math.PI * 0.15;
    wheelG.add(rim, rimLine);
    const gloveMat = flat('#4a5690'), knuckle = flat('#7a8ad0');
    for (const sx of [-1, 1]) {
      const hand = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.05), gloveMat);
      hand.add(palm);
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 0.03), knuckle);
        finger.position.x = (f - 1.5) * 0.025;
        finger.rotation.x = -0.9;
        hand.add(finger);
      }
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.06, 0.03), knuckle);
      thumb.position.set(sx * 0.055, 0.02, 0.03);
      thumb.rotation.z = sx * -0.6;
      hand.add(thumb);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.06), flat('#151a33'));
      cuff.position.set(sx * 0.03, -0.13, -0.01);
      cuff.rotation.z = sx * 0.3;
      hand.add(cuff);
      hand.position.set(sx * 0.22, 0.19, 0.02);
      hand.rotation.z = sx * -0.75;
      wheelG.add(hand);
    }
    cabin.add(wheelG);
    camera.add(cabin);

    // after the window: a moon, some stars, one traveller on the shoulder
    const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshBasicMaterial({ color: '#cfdcff', fog: false, transparent: true }));
    moon.position.set(40, 70, -500);
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) sp.set([(rnd(i, 1) - 0.5) * 900, 20 + rnd(i, 2) * 300, -300 - rnd(i, 3) * 300], i * 3);
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe9ff', size: 1.6, fog: false, transparent: true }));
    const traveller = kit.walker3d(THREE, 0x232c52);
    traveller.traverse((o) => { if (o.material) o.material.fog = false; });
    traveller.scale.setScalar(1.3);
    scene.add(moon, stars, traveller);


    // the SUV, seen from outside: tall, boxy, racked, lit at both ends
    const car = kit.suv3d(THREE, { paint: '#11142c', glass: '#141f3c', head: '#fff6d0' });
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.04, 4.9), new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }));
    under.position.y = 0.42;
    car.add(under);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 16), new THREE.MeshBasicMaterial({
      color: '#3a5a9a', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.03, -10.5);
    car.add(beam);
    scene.add(car);
    scene.add(camera);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bpm }) {
        const { i: shot, u } = cut(p, MARKS);
        const go = shot === 0 || shot === 5 ? 0 : 1;
        const after = shot === 5 ? 1 : shot === 4 ? smooth(0.2, 1, u) * 0.75 : 0;
        const dist = t * (bpm / 60) * 10 * go;
        shift = shot === 4 ? 170 : 0; // seen from ahead, the road has to run on behind the car

        dashes.forEach((d, i) => d.position.set(0, 0.02, wrap(i * 8 + dist)));
        posts.forEach((g, i) => {
          g.position.z = wrap(Math.floor(i / 2) * 16 + dist);
          g.visible = shot < 5 || i % 10 < 2;
        });
        for (let i = 0; i < N; i++) {
          const side = i % 2 ? 1 : -1;
          const hgt = (6 + rnd(i, 1) * 34) * (1 - after);
          const wd = 5 + rnd(i, 2) * 7;
          dummy.position.set(side * (15 + rnd(i, 3) * 26 + wd / 2), hgt / 2, wrap(i * (LOOP / N) * 2 + dist * 0.999));
          dummy.scale.set(wd, Math.max(hgt, 0.001), 6 + rnd(i, 4) * 8);
          dummy.updateMatrix();
          city.setMatrixAt(i, dummy.matrix);
        }
        city.instanceMatrix.needsUpdate = true;

        // the window: far ahead, then all there is, then behind
        win.visible = shot >= 2 && shot <= 4;
        win.rotation.y = shot === 4 ? Math.PI : 0;
        win.position.z = shot === 2 ? lerp(-330, -150, u) : shot === 3 ? lerp(-52, -24, u) : lerp(70, 260, u);
        const lit = shot === 2 ? 0.45 : 1;
        slats.forEach((s, i) => {
          s.scale.y = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.35 + i * 0.12));
          s.material.opacity = (0.3 + 0.35 * lit + 0.25 * beat) * lit;
        });
        sign.material.color.set('#ff4f8b').multiplyScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 3)) + 0.3 * beat);

        moon.material.opacity = shot === 5 ? 1 : 0;
        stars.material.opacity = shot === 5 ? 0.6 + 0.4 * beat : 0;
        traveller.visible = shot === 5;
        traveller.position.set(-0.75, 0, 5);
        kit.dance3d(traveller, (t * bpm) / 120); // out of the SUV and dancing where nobody can see

        // who is in frame
        const pov = shot === 2 || shot === 3;
        hood.visible = pov;
        cabin.visible = pov;
        wheelG.rotation.z = Math.sin(t * 0.3) * 0.12; // small corrections, like a real hand on the wheel
        glow.material.color.set('#3f7fff').multiplyScalar(0.5 + 0.4 * beat);
        car.visible = !pov;
        const idle = (1 - go) * Math.sin(t * 9) * 0.006;
        car.position.set(shot === 5 ? 3.4 : 0, idle + go * beat * 0.015, 5);
        beam.visible = shot !== 5;
        strip.material.color.set('#ff4f8b').multiplyScalar(0.25 + 0.2 * beat);
        under.material.color.set('#ff4f8b').multiplyScalar(0.6 + 0.4 * beat);

        camera.fov = [38, 58, 62, 70, 46, 55][shot];
        if (shot === 0) { camera.position.set(lerp(6, 4.6, u), 1.1, 12); look.set(0, 0.9, 4.5); }
        if (shot === 1) { camera.position.set(-5.2, 0.7, lerp(2.5, 4, u)); look.set(1, 1.0, 5.5); }
        if (shot === 2) { camera.position.set(Math.sin(t * 0.3) * 0.3, 1.35 + beat * 0.02, 6); look.set(0, lerp(3, 7, u), -100); }
        if (shot === 3) { camera.position.set(0, 1.35, 6); look.set(0, lerp(10, 15, u), win.position.z); }
        if (shot === 4) { camera.position.set(lerp(2.6, 1.2, u), lerp(1.6, 3.4, u), -9); look.set(0, 1.2 + u * 3, 30); }
        if (shot === 5) { camera.position.set(-1.5, 1.0, lerp(13, 11, u)); look.set(3, lerp(4.5, 6, u), -40); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        hood.position.set(camera.position.x * 0.6, 0.55, 3.9);
      },
    };
  },
};
