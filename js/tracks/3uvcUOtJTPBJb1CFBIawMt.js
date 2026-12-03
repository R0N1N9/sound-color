// Odd Look — a night drive toward a window where someone is watching.
//   1 parked, engine idling   2 the city streaks past   3 the window of blinds fills the sky   4 through it: open road, a moon, nobody
export default {
  kind: '3d',
  look: { fg: '#dfe9ff', accent: '#ff4f8b', scrim: '#020206' },
  bloom: { strength: 0.55, radius: 0.6, threshold: 0.3 },
  acts: [
    { at: 0.16, text: 'Late, and you know exactly where you are driving.' },
    { at: 0.34, text: 'Speed feels like a decision. It is not.' },
    { at: 0.56, text: 'There is always a window, and someone in it, watching back.' },
    { at: 0.8, until: 0.97, text: 'Some looks you only survive by leaving.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020208');
    scene.fog = new THREE.FogExp2('#020208', 0.011);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
    const LOOP = 320;
    const wrap = (z) => ((z % LOOP) + LOOP) % LOOP - LOOP + 8;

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

    // after the window: a moon, some stars, one traveller on the shoulder
    const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshBasicMaterial({ color: '#cfdcff', fog: false, transparent: true }));
    moon.position.set(40, 70, -500);
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) sp.set([(rnd(i, 1) - 0.5) * 900, 20 + rnd(i, 2) * 300, -300 - rnd(i, 3) * 300], i * 3);
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#dfe9ff', size: 1.6, fog: false, transparent: true }));
    const traveller = kit.walker3d(THREE, 0x0a0c18);
    traveller.scale.setScalar(1.3);
    scene.add(moon, stars, traveller);

    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({
      color: '#9fc4ff', transparent: true, depthTest: false, fog: false, blending: THREE.AdditiveBlending,
    }));
    flash.position.z = -0.5;
    camera.add(flash);
    scene.add(camera);

    return {
      scene,
      camera,
      update({ t, p, beat, bpm, px, py }) {
        const go = smooth(0.12, 0.32, p);
        const near = smooth(0.34, 0.76, p);
        const through = smooth(0.74, 0.8, p);
        const after = smooth(0.78, 0.9, p);
        const dist = t * (bpm / 60) * 10 * go;

        dashes.forEach((d, i) => d.position.set(0, 0.02, wrap(i * 8 + dist)));
        posts.forEach((g, i) => {
          g.position.z = wrap(Math.floor(i / 2) * 16 + dist);
          g.visible = after < 0.6 || i % 6 < 2;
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

        win.position.z = lerp(-330, -16, near) + through * 60;
        win.visible = through < 1;
        slats.forEach((s, i) => {
          const open = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.35 + i * 0.12));
          s.scale.y = lerp(open, 0.04, through);
          s.material.opacity = (0.15 + 0.5 * near + 0.25 * beat) * smooth(0.2, 0.36, p);
        });
        watcher.visible = through < 0.5;
        sign.material.color.set('#ff4f8b').multiplyScalar((0.5 + 0.5 * Math.abs(Math.sin(t * 3)) + 0.3 * beat) * smooth(0.2, 0.36, p));
        flash.material.opacity = Math.sin(through * Math.PI) * 0.9;

        moon.material.opacity = after;
        stars.material.opacity = after * (0.6 + 0.4 * beat);
        traveller.position.set(5.2, 0, wrap(60 + dist * 0.35));
        traveller.visible = after > 0.3;

        const idle = (1 - go) * Math.sin(t * 9) * 0.006;
        camera.position.set(Math.sin(t * 0.3) * 0.4 * go + px * 0.6, 1.35 + idle + beat * 0.02 * go, 6);
        camera.lookAt(px * 14, lerp(3, 9, near) * (1 - after) + after * 14 - py * 4, -100);
        hood.position.set(camera.position.x * 0.6, 0.55 + idle, 3.9);
        strip.material.color.set('#ff4f8b').multiplyScalar(0.25 + 0.2 * beat);
      },
    };
  },
};
