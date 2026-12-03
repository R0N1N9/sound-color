// Sound & Color — waking in the dark, and colour arriving one struck note at a time.
//   1 a grey room and one pale window   2 notes strike; colour climbs the spiral
//   3 rising through the middle of it   4 the bars open into a ring of light around you
export default {
  kind: '3d',
  look: { fg: '#f5ecf0', accent: '#ff9ec4', scrim: '#0b090a' },
  bloom: { strength: 0.75, radius: 0.65, threshold: 0.3 },
  acts: [
    { at: 0.16, text: 'Wake slowly. Let the room stay grey a moment longer.' },
    { at: 0.34, text: 'One note, and a colour you had forgotten comes back.' },
    { at: 0.56, text: 'Keep climbing. It was all here before you could see it.' },
    { at: 0.8, until: 0.97, text: 'Beauty is a kind of attention.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU } = kit;
    const scene = new THREE.Scene();
    const dark = new THREE.Color('#0b090a'), plum = new THREE.Color('#24101f');
    scene.background = dark.clone();
    scene.fog = new THREE.Fog(scene.background, 6, 26);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);

    const N = 64, TOP = N * 0.19 - 5.2;
    const grey = new THREE.Color('#4b4749'), white = new THREE.Color('#ffffff');
    const tubeGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 10, 1, true);
    const bars = [];
    for (let i = 0; i < N; i++) {
      const hue = new THREE.Color().setHSL((0.92 + (i / N) * 0.9) % 1, 0.85, 0.6);
      const len = 2.4 - i * 0.021;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, len), new THREE.MeshBasicMaterial());
      const tube = new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
      tube.scale.y = 0.6 + len * 0.9;
      tube.position.y = -0.1 - tube.scale.y / 2;
      const g = new THREE.Group();
      g.add(bar, tube);
      scene.add(g);
      const a = i * 0.42;
      const ringA = (i / N) * TAU;
      bars.push({
        g, bar, tube, hue,
        from: new THREE.Vector3(Math.cos(a) * 3.3, i * 0.19 - 5.2, Math.sin(a) * 3.3), fromRot: -a,
        to: new THREE.Vector3(Math.cos(ringA) * 10, TOP + 2.6 + Math.sin(ringA * 3) * 0.7, Math.sin(ringA) * 10), toRot: -ringA,
      });
    }

    // the window: the only light in the room at first
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.8), new THREE.MeshBasicMaterial({ color: '#8f8a92', fog: false, transparent: true }));
    pane.position.set(-9, -3.2, -9);
    pane.lookAt(0, -3.5, 0);
    const bar1 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.08), new THREE.MeshBasicMaterial({ color: '#0b090a', fog: false }));
    const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 3.8), bar1.material);
    bar1.position.z = bar2.position.z = 0.01;
    pane.add(bar1, bar2);
    scene.add(pane);

    const spark = kit.glow(THREE, '#ffffff', 3);
    scene.add(spark);

    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) pos.set([(rnd(i, 1) - 0.5) * 26, (rnd(i, 2) - 0.5) * 30 + 2, (rnd(i, 3) - 0.5) * 26], i * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd9e8', size: 0.05, transparent: true, opacity: 0.5 }));
    scene.add(motes);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: '#1b1719' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -5.45;
    const figure = kit.walker3d(THREE, 0x2e282b);
    figure.position.y = -5.44;
    scene.add(floor, figure);

    const c = new THREE.Color(), look = new THREE.Vector3(), eye = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const wake = smooth(0.14, 0.72, p);
        const open = smooth(0.72, 0.9, p);
        const struck = (Math.floor(bar) * 7) % N;
        scene.background.copy(dark).lerp(plum, smooth(0.4, 0.9, p));
        scene.fog.color.copy(scene.background);
        scene.fog.far = 26 + open * 30;

        bars.forEach((b, i) => {
          const woke = smooth(i / N - 0.1, i / N + 0.08, wake * 1.25);
          const hit = i === struck ? beat : 0;
          c.copy(grey).lerp(b.hue, woke).lerp(white, hit * 0.7);
          b.bar.material.color.copy(c).multiplyScalar(0.45 + 0.55 * woke + hit);
          b.tube.material.color.copy(b.hue).multiplyScalar(0.25 * woke + hit * 0.6);
          b.g.position.lerpVectors(b.from, b.to, open);
          b.g.position.y += Math.sin(t * 0.8 + i * 0.5) * 0.06 - hit * 0.14;
          b.g.rotation.y = lerp(b.fromRot, b.toRot, open);
          b.g.rotation.z = open * Math.sin(t * 0.5 + i) * 0.15;
          if (i === struck) spark.position.copy(b.g.position).y += 0.2;
        });
        spark.material.color.copy(bars[struck].hue);
        spark.material.opacity = beat * (0.3 + 0.7 * wake);
        pane.material.opacity = 1 - smooth(0.3, 0.6, p);
        pane.material.color.set('#8f8a92').lerp(bars[10].hue, wake * 0.6);
        motes.rotation.y = t * 0.02;
        motes.material.opacity = 0.2 + 0.5 * wake;

        // orbit up the spiral, then stand in the middle of the ring
        const a = p * TAU * 1.15 + t * 0.03 + 2.2 + px * 0.25;
        const y = lerp(-4.7, TOP - 1, smooth(0.12, 0.72, p));
        const r = lerp(8.5, 5.5, smooth(0.3, 0.72, p));
        eye.set(Math.cos(a) * r, y + 1.4 - py * 0.8, Math.sin(a) * r);
        look.set(0, y + 0.2, 0);
        const b2 = a * 0.5 + t * 0.05;
        camera.position.copy(eye).lerp(new THREE.Vector3(Math.cos(b2) * 1.5, TOP + 1.2, Math.sin(b2) * 1.5), open);
        look.lerp(new THREE.Vector3(-Math.cos(b2) * 10, TOP + 2.6 - py * 2, -Math.sin(b2) * 10), open);
        camera.lookAt(look);
      },
    };
  },
};
