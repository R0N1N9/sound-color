// Odd Look — night drive. Blue light through blinds, lamp posts streaking by,
// a lone silhouette waiting ahead.
export default {
  kind: '3d',
  look: { fg: '#dfe9ff', accent: '#ff4f8b', scrim: '#020206' },
  setup({ THREE, kit }) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020208');
    scene.fog = new THREE.FogExp2('#020208', 0.012);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 600), new THREE.MeshBasicMaterial({ color: '#06060e' }));
    road.rotation.x = -Math.PI / 2;
    road.position.z = -250;
    scene.add(road);

    const LOOP = 320;
    const dashes = [], posts = [];
    const dashGeo = new THREE.BoxGeometry(0.16, 0.02, 3);
    const dashMat = new THREE.MeshBasicMaterial({ color: '#9fb8e8' });
    for (let i = 0; i < 40; i++) {
      const d = new THREE.Mesh(dashGeo, dashMat);
      scene.add(d);
      dashes.push(d);
    }
    const poleGeo = new THREE.BoxGeometry(0.12, 6, 0.12);
    const headGeo = new THREE.BoxGeometry(1.6, 0.12, 0.3);
    const poleMat = new THREE.MeshBasicMaterial({ color: '#0d1024' });
    const headMat = new THREE.MeshBasicMaterial({ color: '#7fb0ff' });
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const g = new THREE.Group();
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 3;
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(-side * 0.7, 6, 0);
      const halo = kit.glow(THREE, '#3f7fff', 5);
      halo.position.set(-side * 0.9, 5.9, 0);
      g.add(pole, head, halo);
      g.position.x = side * 7.5;
      scene.add(g);
      posts.push(g);
    }

    // the window of blinds, and whoever is standing in it
    const win = new THREE.Group();
    const slats = [];
    for (let i = 0; i < 16; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(46, 1.15), new THREE.MeshBasicMaterial({
        color: '#4f8fdc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      s.position.y = 2 + i * 1.7;
      win.add(s);
      slats.push(s);
    }
    const figure = kit.walker3d(THREE, 0x010103);
    figure.scale.setScalar(9);
    figure.position.z = 2;
    figure.traverse((o) => { if (o.material) o.material.fog = false; });
    win.add(figure);
    // a pink line of neon handwriting across the glass
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      pts.push(new THREE.Vector3(-16 + u * 32, 15 + Math.sin(u * 15) * 2.2 * (1 - u * 0.4) + u * 3, 3));
    }
    const sign = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.16, 6),
      new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }),
    );
    win.add(sign);
    scene.add(win);

    return {
      scene,
      camera,
      update({ t, p, beat, bpm }) {
        const dist = t * (bpm / 60) * 9;
        dashes.forEach((d, i) => d.position.set(0, 0.02, ((i * 8 + dist) % LOOP) - LOOP + 8));
        posts.forEach((g, i) => { g.position.z = ((Math.floor(i / 2) * 16 + dist) % LOOP) - LOOP + 8; });
        win.position.z = -210 + p * 120;
        slats.forEach((s, i) => {
          const open = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.35 + i * 0.12));
          s.scale.y = open;
          s.material.opacity = 0.35 + 0.3 * beat + 0.25 * p;
        });
        sign.material.color.set('#ff4f8b').multiplyScalar(0.55 + 0.45 * Math.abs(Math.sin(t * 3)) + 0.3 * beat);
        camera.position.set(Math.sin(t * 0.3) * 0.5, 1.3 + beat * 0.03, 6);
        camera.lookAt(0, 4 + p * 4, -100);
      },
    };
  },
};
