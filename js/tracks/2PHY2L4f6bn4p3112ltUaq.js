// One By One — The Black Seeds. Steady, patient reggae: troubles come one at
// a time, so do friends, and you meet both together.
// STYLE: glossy toy-vinyl figures on a wooden dojo floor, lit warm by paper
// lanterns; a tabletop diorama with shallow depth of field feeling.
// STORY: the toy ronin sits alone by the toy SUV; one by one, other toys
// hop in down the long floor; the ronin photographs them all; they bob
// together; seen from above, a ring of friends round the camp.
//   0 lanterns, the SUV, tailgate up (title)   1 the ronin sitting alone by it
//   2 the others arrive, one at a time          3 POV: through the camera, everyone in frame, flash
//   4 all of them bobbing in time               5 from above: a ring round the camp
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const TOYS = ['#e8504a', '#4a8fd8', '#f2c94a', '#5fbf6a', '#c96ad0', '#f08a3a', '#3fc2c2', '#f4f0e8'];

export default {
  kind: '3d',
  look: { fg: '#fff2dc', accent: '#c9904f', scrim: '#171812' },
  style: { overlay: 'grain', grade: 'saturate(1.1) contrast(1.05)', type: 'sans' },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.7 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Trouble shows up the way friends do. One at a time.' },
    { at: 0.32, until: 0.47, text: 'So meet it the same way. One by one.' },
    { at: 0.48, until: 0.63, text: 'Squeeze in. Everyone in the picture.' },
    { at: 0.64, until: 0.81, text: 'Nobody carries the weight alone.' },
    { at: 0.84, until: 0.97, text: 'Slow and steady, and still standing together.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171812');
    scene.fog = new THREE.Fog('#171812', 8, 26);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#ffd8a0', '#2a1a10', 0.55));
    const key = new THREE.DirectionalLight('#ffe6c0', 1.4);
    key.position.set(3, 6, 4);
    scene.add(key);

    const vinyl = (color) => new THREE.MeshPhongMaterial({ color, shininess: 90, specular: '#ffffff' });
    // the dojo floor: planks running away
    const planks = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 40), new THREE.MeshPhongMaterial({ color: i % 2 ? '#875b2f' : '#7a5028', shininess: 30 }));
      b.position.set(-6.3 + i * 0.92, -0.04, -12);
      planks.add(b);
    }
    scene.add(planks);
    // paper lanterns hanging down the corridor, each a real light
    const lanterns = [];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb760' }));
      shade.scale.y = 1.25;
      g.add(shade, kit.glow(THREE, '#ff9a3a', 2.2));
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3, 4), new THREE.MeshBasicMaterial({ color: '#111' }));
      cord.position.y = 1.7;
      g.add(cord);
      const pl = new THREE.PointLight('#ffae5a', 1.2, 6, 1.5);
      g.add(pl);
      g.position.set(i % 2 ? 1.6 : -1.6, 2.6, 1 - i * 3.2);
      lanterns.push(g);
      scene.add(g);
    }

    // a toy: big round head, small body, a hat brim for the ronin
    const toy = (color, hat) => {
      const g = new THREE.Group();
      const m = vinyl(color);
      const bodyM = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.25, 6, 12), m);
      bodyM.position.y = 0.35;
      const headM = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), m);
      headM.position.y = 0.88;
      g.add(bodyM, headM);
      for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), vinyl('#111111'));
        eye.position.set(s * 0.11, 0.92, 0.27);
        g.add(eye);
      }
      if (hat) {
        const brim = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.3, 24), vinyl('#d8b46a'));
        brim.position.y = 1.2;
        const sword = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), vinyl('#2a2a2a'));
        sword.rotation.z = 1.2;
        sword.position.set(0.12, 0.42, -0.2);
        g.add(brim, sword);
      }
      return g;
    };
    const ronin = toy('#1e2230', true);
    scene.add(ronin);
    const friends = TOYS.map((c) => { const f = toy(c, false); scene.add(f); return f; });

    // the toy SUV, shiny like the rest
    const car = kit.suv3d(THREE, { paint: 0x2f5a46, glass: 0x9fc6d8, head: 0xfff2cc });
    car.traverse((o) => { if (o.isMesh && o.material.type === 'MeshBasicMaterial' && !o.material.transparent) o.material = vinyl(o.material.color.getHex()); });
    car.scale.setScalar(0.42);
    car.position.set(-2.9, 0, -1.8);
    car.rotation.y = 0.5;
    car.userData.gate.rotation.x = 1.2;
    scene.add(car);

    // where each friend ends up: a ring round the camp
    const ring = TOYS.map((_, i) => {
      const a = (i / TOYS.length) * TAU + 0.4;
      return [Math.cos(a) * 1.5, Math.sin(a) * 1.5];
    });
    // viewfinder marks, carried in front of the lens for the POV shot
    const finder = new THREE.Group();
    const markM = new THREE.MeshBasicMaterial({ color: '#fff2dc', fog: false, depthTest: false, transparent: true });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), markM), vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), markM);
      hBar.position.set(sx * 0.27, sy * 0.15, 0);
      vBar.position.set(sx * 0.3, sy * 0.12, 0);
      hBar.position.x -= sx * 0.03;
      finder.add(hBar, vBar);
    }
    const dotM = new THREE.Mesh(new THREE.RingGeometry(0.012, 0.016, 24), markM);
    finder.add(dotM);
    finder.position.z = -1;
    finder.renderOrder = 999;
    finder.traverse((o) => { o.renderOrder = 999; });
    camera.add(finder);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        lanterns.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.8 + i) * 0.06; l.children[1].material.opacity = 0.7 + 0.3 * beat; });

        // the ronin: sitting alone, then standing with the others
        ronin.position.set(0.3, 0, 0.2);
        ronin.rotation.set(0, -0.3, 0);
        ronin.scale.set(1, shot === 1 ? 0.8 : 1, 1);
        if (shot === 4) kit.dance3d(ronin, bar / 2, -0.3);
        else if (shot === 5) ronin.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.08;

        // friends: who has arrived, where they are
        friends.forEach((f, i) => {
          const [rx, rz] = ring[i];
          let here = shot >= 3 ? 1 : shot === 2 ? smooth(i / TOYS.length, i / TOYS.length + 0.15, u) : 0;
          if (shot < 2) here = 0;
          f.visible = here > 0;
          // they come hopping up the floor from the far end
          const startZ = -14;
          const z = lerp(startZ, rz + 0.2, here), x = lerp(rx * 0.3, rx, here);
          const hop = here < 1 ? Math.abs(Math.sin(t * 6 + i)) * 0.3 : 0;
          f.position.set(x, hop, z);
          f.rotation.set(0, Math.atan2(-x + 0.3, -z + 0.2) + Math.PI, 0);
          if (shot === 3) { f.position.set(-1 + (i % 4) * 0.7, 0, -0.9 - Math.floor(i / 4) * 0.7); f.rotation.set(0, 0, 0); }
          if (shot >= 4) {
            f.position.set(rx, 0, rz + 0.2);
            kit.dance3d(f, bar / 2 + i * 0.13, Math.atan2(0.3 - rx, 0.2 - rz - 0.2));
          }
        });

        car.visible = shot !== 3;
        finder.visible = shot === 3;
        ronin.visible = shot !== 3; // shot 3 is through the ronin's own camera

        if (shot === 0) { camera.position.set(-0.4 + u * 0.4, 1.0, 3.6); look.set(-1.4, 0.7, -0.6); camera.fov = 40; }
        if (shot === 1) { camera.position.set(1.6, 0.7, 2.2); look.set(0, 0.5, -0.2); camera.fov = 34; }
        if (shot === 2) { camera.position.set(0.6, 1.5, 3.8); look.set(0, 0.5, -5); camera.fov = 44; }
        if (shot === 3) {
          // the viewfinder: everyone squeezed into frame, a flash on the beat
          camera.position.set(0.3, 0.95, 2.4);
          look.set(0.1 + px * 0.1, 0.7, -1.2);
          camera.fov = 38;
        }
        if (shot === 4) { const a = t * 0.25; camera.position.set(Math.sin(a) * 3.6, 1.4, Math.cos(a) * 3.6); look.set(0, 0.6, 0); camera.fov = 42; }
        if (shot === 5) { camera.position.set(0, lerp(5, 8, u), 2.5); look.set(-0.3, 0, -0.2); camera.fov = 45; }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        // the flash: a quick white light from the camera position
        const flash = shot === 3 ? Math.exp(-((bar / 4) % 1) * 14) : 0;
        key.intensity = 1.4 + flash * 6;
      },
    };
  },
};
