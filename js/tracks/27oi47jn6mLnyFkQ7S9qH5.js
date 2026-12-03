// Pound Cake / Paris Morton Music 2 — earned, unhurried pride; the long game,
// a choir lifting under the boast.
// STYLE: marble statuary under an open blue sky: veined white stone, soft
// clouds, one ring of gold.
// STORY: the ronin walks a colonnade of statues of their past selves, carves
// the next one out of a raw block, photographs it, and leaves down the steps
// to the SUV.
//   0 a marble head against the sky (title)   1 the colonnade of past selves
//   2 small between the plinths, looking up    3 carving: the block falls away
//   4 POV through the viewfinder at the new statue, flash   5 down the steps to the SUV
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#e7c46a', scrim: '#1b4f78' },
  style: { overlay: 'grain', type: 'serif' },
  bloom: { strength: 0.25, radius: 0.4, threshold: 0.88 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Every one of these took years nobody saw.' },
    { at: 0.32, until: 0.47, text: 'You walk past the old ones without stopping.' },
    { at: 0.48, until: 0.63, text: 'The next one is already in the stone. Cut toward it.' },
    { at: 0.64, until: 0.81, text: 'One picture. Not to show. To remember the work.' },
    { at: 0.84, until: 0.97, text: 'Then leave it standing, and drive.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#5ea7dc');
    scene.fog = new THREE.Fog('#9cc9ea', 40, 160);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
    scene.add(camera);

    // sky dome, deep blue overhead to pale at the horizon
    const skyGeo = new THREE.SphereGeometry(400, 24, 12);
    const col = new Float32Array(skyGeo.attributes.position.count * 3), A = new THREE.Color('#1c78b8'), B = new THREE.Color('#bfe0f5'), c = new THREE.Color();
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      c.copy(B).lerp(A, Math.max(0, skyGeo.attributes.position.getY(i) / 400) ** 0.6);
      col.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    const clouds = Array.from({ length: 14 }, (_, i) => {
      const g = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const s = kit.glow(THREE, 0xffffff, 18 + rnd(i * 4 + k, 1) * 16);
        s.material.blending = THREE.NormalBlending;
        s.material.opacity = 0.85;
        s.material.fog = false;
        s.position.set((k - 1.5) * 8, rnd(k, i) * 3, 0);
        g.add(s);
      }
      g.position.set((rnd(i, 2) - 0.5) * 300, 40 + rnd(i, 3) * 50, -60 - rnd(i, 4) * 200);
      g.userData.x = g.position.x;
      scene.add(g);
      return g;
    });

    scene.add(new THREE.HemisphereLight('#cfe8ff', '#b9a98f', 1.1));
    const sun = new THREE.DirectionalLight('#fff2dc', 2.2);
    sun.position.set(30, 50, 20);
    scene.add(sun);

    // marble: white with grey veins drawn once
    const vc = document.createElement('canvas');
    vc.width = vc.height = 256;
    const vx = vc.getContext('2d');
    vx.fillStyle = '#f3f1ec';
    vx.fillRect(0, 0, 256, 256);
    for (let n = 0; n < 14; n++) {
      vx.strokeStyle = `rgba(120,120,128,${0.15 + rnd(n, 5) * 0.3})`;
      vx.lineWidth = 0.6 + rnd(n, 6) * 1.6;
      vx.beginPath();
      let x = rnd(n, 7) * 256, y = 0;
      vx.moveTo(x, y);
      while (y < 256) { x += (rnd(n, y) - 0.5) * 30; y += 12; vx.lineTo(x, y); }
      vx.stroke();
    }
    const vein = new THREE.CanvasTexture(vc);
    vein.colorSpace = THREE.SRGBColorSpace;
    vein.wrapS = vein.wrapT = THREE.RepeatWrapping;
    const marble = new THREE.MeshStandardMaterial({ map: vein, roughness: 0.35, metalness: 0 });
    const gold = new THREE.MeshStandardMaterial({ color: '#e7c46a', roughness: 0.25, metalness: 1, emissive: '#5a4210', emissiveIntensity: 0.4 });

    const stone = (fig) => { fig.traverse((o) => { if (o.isMesh) o.material = marble; }); return fig; };

    // the hall: a floor, two rows of columns, plinths with past selves
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 120), marble);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -50.5; // ends at the top of the steps
    scene.add(floor);
    const colGeo = new THREE.CylinderGeometry(0.7, 0.8, 12, 20), capGeo = new THREE.BoxGeometry(2, 0.5, 2);
    for (let i = 0; i < 9; i++) for (const sx of [-7, 7]) {
      const cl = new THREE.Mesh(colGeo, marble);
      cl.position.set(sx, 6, 6 - i * 9);
      const cap = new THREE.Mesh(capGeo, marble);
      cap.position.set(sx, 12.2, 6 - i * 9);
      scene.add(cl, cap);
    }
    const plinthGeo = new THREE.BoxGeometry(1.8, 2.2, 1.8);
    const poses = [];
    for (let i = 0; i < 8; i++) {
      const sx = i % 2 ? 4 : -4, z = 1.5 - Math.floor(i / 2) * 9 - (i % 2) * 4.5;
      const pl = new THREE.Mesh(plinthGeo, marble);
      pl.position.set(sx, 1.1, z);
      const st = stone(kit.walker3d(THREE));
      st.scale.setScalar(1.4);
      st.position.set(sx, 2.2, z);
      st.rotation.set(0, sx > 0 ? -1.2 : 1.2, [0, 0.18, -0.12, 0.25][i % 4]);
      scene.add(pl, st);
      poses.push(st);
    }
    // the new statue at the end of the hall, the block it comes out of, and its gold ring
    const endZ = -40;
    const tallPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 2.6), marble);
    tallPlinth.position.set(0, 1.7, endZ);
    const hero = stone(kit.walker3d(THREE));
    hero.scale.setScalar(2.1);
    hero.position.set(0, 3.4, endZ);
    const block = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 2.2), marble);
    const laurel = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 48), gold);
    laurel.rotation.x = Math.PI / 2;
    laurel.position.set(0, 7.2, endZ);
    scene.add(tallPlinth, hero, block, laurel);
    const chipGeo = new THREE.TetrahedronGeometry(0.12);
    const chips = Array.from({ length: 24 }, () => { const ch = new THREE.Mesh(chipGeo, marble); scene.add(ch); return ch; });

    // the ronin, the SUV, the steps outside
    const me = kit.walker3d(THREE, 0x15161a);
    scene.add(me);
    const steps = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 1.2), marble);
      st.position.set(0, -i * 0.5 - 0.25, 10 + i * 1.2);
      steps.add(st);
    }
    scene.add(steps);
    const truck = kit.suv3d(THREE, { paint: 0x15161a, glass: 0x2b5d84, lights: false });
    truck.position.set(3, -4, 24);
    truck.rotation.y = 1.4;
    scene.add(truck);
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.9 }));
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(0, -4, 32);
    scene.add(lot);

    // the viewfinder, carried on the camera for the POV shot
    const finder = new THREE.Group();
    const barMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const hbar = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.005), barMat), vbar = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.08), barMat);
      hbar.position.set(sx * 0.26, sy * 0.15, 0);
      hbar.position.x -= sx * 0.04;
      vbar.position.set(sx * 0.26, sy * 0.15, 0);
      vbar.position.y -= sy * 0.04;
      finder.add(hbar, vbar);
    }
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false }));
    flashPlane.position.z = -0.1;
    finder.add(flashPlane);
    finder.position.z = -1;
    finder.renderOrder = 999;
    camera.add(finder);

    const look = new THREE.Vector3();
    return {
      scene, camera,
      update({ t, p, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        clouds.forEach((g, i) => { g.position.x = ((g.userData.x + t * (0.6 + rnd(i, 8)) + 150) % 300) - 150; });
        laurel.rotation.z = t * 0.3;

        const carved = shot < 3 ? 0 : shot === 3 ? smooth(0.1, 0.9, u) : 1;
        block.visible = carved < 1;
        block.scale.set(1 - carved * 0.6, 1 - carved * 0.75, 1 - carved * 0.6);
        block.position.set(0, 3.4 + 2.1 * (1 - carved * 0.75), endZ);
        hero.visible = carved > 0.15 || shot === 0;
        laurel.visible = carved >= 1 || shot === 0;
        chips.forEach((ch, i) => {
          const age = (bar % 1) + rnd(i, 1) * 0.3;
          ch.visible = shot === 3;
          ch.position.set(Math.cos(i) * (0.8 + age * 1.5), 5 - age * age * 4 + rnd(i, 2) * 2, endZ + Math.sin(i) * (0.8 + age * 1.5) + 1);
          ch.rotation.set(age * 6, i, age * 4);
        });

        me.visible = shot !== 0 && shot !== 1;
        me.rotation.set(0, 0, 0);
        finder.visible = shot === 4;
        flashPlane.material.opacity = 0;

        if (shot === 0) {
          // from below, a marble head against moving sky
          hero.visible = true;
          camera.fov = 32;
          camera.position.set(2.2, 4.2, endZ + 6);
          look.set(0, 6.6, endZ);
        } else if (shot === 1) {
          camera.fov = 50;
          camera.position.set(lerp(-1.5, 1.5, u), 3, lerp(8, -10, u));
          look.set(0, 3, -30);
        } else if (shot === 2) {
          const z = lerp(-6, -14, u);
          me.position.set(0, 0, z);
          me.rotation.y = Math.PI;
          camera.fov = 60;
          camera.position.set(0, 0.6, z + 5);
          look.set(0, 5, z - 6);
        } else if (shot === 3) {
          me.position.set(1.8, 0, endZ + 2);
          me.rotation.y = 2.4 + Math.sin(bar * Math.PI) * 0.2;
          camera.fov = 45;
          camera.position.set(6, 3.5, endZ + 8);
          look.set(0, 3.5, endZ);
        } else if (shot === 4) {
          // through the camera: the statue, a flash on the bar
          me.visible = false;
          camera.fov = 38;
          camera.position.set(lerp(-0.6, 0.6, u), 1.7, endZ + 9);
          look.set(0, 5, endZ);
          const flash = Math.exp(-7 * ((bar / 4) % 1) * 4);
          flashPlane.material.opacity = flash * 0.8;
        } else {
          // outside: down the steps to the SUV in the sun
          const walk = smooth(0, 0.8, u);
          me.position.set(lerp(0, 2.5, walk), lerp(0, -4, walk), lerp(9, 20, walk));
          me.rotation.y = Math.PI + 0.2;
          camera.fov = 50;
          camera.position.set(-12, 2, 40);
          look.set(1, -2.5, 18);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
