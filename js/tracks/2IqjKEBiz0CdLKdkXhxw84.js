// Retrograde — tender devotion while the world tilts; a quiet plea, a siren swelling under it.
// STYLE: wireframe vector lines, teal and bone on black, like an old vector display.
// STORY: alone in a snowfield before a teal wall, the ronin waits by the SUV. Someone walks
// out of the white. The ground leans and the wall comes apart; the two hold on and slow-dance
// until it settles.
//   0 the field and the wall (title)   1 through the ronin's eyes: the wall, alone   2 by the SUV, someone arrives
//   3 the ground leans, the wall unravels   4 a slow dance while it turns   5 high and level again
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#dfe9e6', accent: '#3fb7c4', scrim: '#020607' },
  style: { overlay: '', type: 'serif' },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.35 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Snow, a wall, nobody watching. You can be honest here.' },
    { at: 0.32, until: 0.47, text: 'Someone walks out of the white toward you.' },
    { at: 0.48, until: 0.63, text: 'Then the ground starts to lean.' },
    { at: 0.64, until: 0.81, text: 'Hold on to each other while it turns.' },
    { at: 0.84, until: 0.97, text: 'When it settles, you are both still standing.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const TEAL = '#3fb7c4', BONE = '#c8ccc6', WARM = '#f0d9c4';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020405');
    scene.fog = new THREE.Fog('#020405', 20, 140);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
    scene.add(camera);

    // turn any mesh group into its outline: every solid becomes edges
    const wire = (obj, color) => {
      const mat = new THREE.LineBasicMaterial({ color });
      const meshes = [];
      obj.traverse((o) => { if (o.isMesh) meshes.push(o); if (o.isSprite) o.visible = false; });
      for (const m of meshes) {
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), mat);
        l.position.copy(m.position);
        l.rotation.copy(m.rotation);
        l.scale.copy(m.scale);
        m.parent.add(l);
        m.visible = false;
      }
      return obj;
    };

    const world = new THREE.Group();
    scene.add(world);

    // the snowfield: a line grid over soft drifts
    const hgt = (x, z) => Math.sin(x * 0.15) * Math.cos(z * 0.11) * 0.6 + Math.sin(x * 0.04 + z * 0.07) * 1.2;
    const pts = [];
    for (let z = -120; z <= 20; z += 2.5) for (let x = -80; x < 80; x += 2.5) pts.push(x, hgt(x, z), z, x + 2.5, hgt(x + 2.5, z), z);
    for (let x = -80; x <= 80; x += 2.5) for (let z = -120; z < 20; z += 2.5) pts.push(x, hgt(x, z), z, x, hgt(x, z + 2.5), z + 2.5);
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    world.add(new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: '#1d4a52' })));

    // the teal wall: a lattice of panels that will come apart
    const wall = new THREE.Group();
    const panels = [];
    for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) {
      const p = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.4, 2.4)), new THREE.LineBasicMaterial({ color: TEAL }));
      p.userData.home = new THREE.Vector3((i - 5.5) * 2.5, 1.3 + j * 2.5, 0);
      p.position.copy(p.userData.home);
      wall.add(p);
      panels.push(p);
    }
    wall.position.set(0, hgt(0, -22), -22);
    world.add(wall);

    // the SUV and the two of them, all in outline
    const truck = wire(kit.suv3d(THREE, { lights: false }), BONE);
    truck.position.set(3.2, hgt(3.2, -8), -8);
    truck.rotation.y = -0.5;
    const me = wire(kit.walker3d(THREE), BONE);
    const you = wire(kit.walker3d(THREE), WARM);
    world.add(truck, me, you);

    // snow falling everywhere
    const S = 1500, snowPos = new Float32Array(S * 3), snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: BONE, size: 0.12, map: kit.dot(THREE), transparent: true, depthWrite: false })));

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        for (let k = 0; k < S; k++) {
          const y = 20 - ((t * (0.6 + rnd(k, 1) * 0.6) + rnd(k, 2) * 20) % 20);
          snowPos.set([(rnd(k, 3) - 0.5) * 70 + Math.sin(t * 0.3 + k) * 0.6, y - 2, 10 - rnd(k, 4) * 60], k * 3);
        }
        snowGeo.attributes.position.needsUpdate = true;

        // the lean: the whole world tilts, then rights itself
        const lean = shot === 3 ? smooth(0, 1, u) * 0.32 : shot === 4 ? lerp(0.32, -0.1, smooth(0, 1, u)) : shot === 5 ? -0.1 * (1 - smooth(0, 0.6, u)) : 0;
        world.rotation.z = lean + (shot === 3 ? Math.sin(t * 2) * 0.02 * beat : 0);

        // the wall unravels when the siren comes, panel by panel, and drifts
        const undo = shot === 3 ? smooth(0.1, 1, u) : shot === 4 ? 1 : shot === 5 ? 1 - smooth(0.2, 1, u) * 0.6 : 0;
        panels.forEach((pn, k) => {
          const d = undo * (0.5 + rnd(k, 5));
          pn.position.set(pn.userData.home.x + (rnd(k, 6) - 0.5) * 14 * d, pn.userData.home.y + d * (2 + rnd(k, 7) * 8) + Math.sin(t + k) * 0.2 * d, d * (rnd(k, 8) * 12));
          pn.rotation.set(d * rnd(k, 9) * 3, d * rnd(k, 10) * 3, d * rnd(k, 11) * 2);
          pn.material.opacity = 1;
        });

        // where the two of them are
        const gy = (x, z) => hgt(x, z);
        me.rotation.set(0, 0, 0);
        you.rotation.set(0, 0, 0);
        you.visible = shot >= 2;
        me.visible = shot !== 1;
        if (shot <= 1) {
          me.position.set(0, gy(0, -12), -12);
          me.rotation.y = Math.PI;
          me.scale.setScalar(1);
        } else if (shot === 2) {
          // sitting low against the SUV while the other walks in
          me.position.set(1.6, gy(1.6, -7.2) - 0.55, -7.2);
          me.scale.set(1, 0.7, 1);
          const z = lerp(-40, -11, smooth(0, 0.95, u));
          you.position.set(-2 + Math.sin(z) * 0.1, gy(-2, z) + Math.abs(Math.sin(u * 40)) * 0.06, z);
          me.rotation.y = 0.3;
        } else {
          me.scale.setScalar(1);
          me.position.set(-0.55, gy(-0.55, -9), -9);
          you.position.set(0.55, gy(0.55, -9), -9);
          me.rotation.y = -Math.PI / 2;
          you.rotation.y = Math.PI / 2;
          if (shot === 4 || shot === 5) {
            // slow, half time, turning together
            const sway = bar / 4;
            kit.dance3d(me, sway, -Math.PI / 2);
            kit.dance3d(you, sway, Math.PI / 2);
            const a = sway * 0.5;
            me.position.x = -Math.cos(a) * 0.55;
            me.position.z = -9 - Math.sin(a) * 0.55;
            you.position.x = Math.cos(a) * 0.55;
            you.position.z = -9 + Math.sin(a) * 0.55;
          }
        }

        // the camera
        if (shot === 0) { camera.position.set(lerp(-4, 4, u), 5, 18); look.set(0, 4, -22); camera.fov = 45; }
        // first person: standing in the snow, looking up at the wall, breath-slow sway
        if (shot === 1) { camera.position.set(Math.sin(t * 0.7) * 0.04, gy(0, -12) + 1.62, -12); look.set(px * 4, 3 + py * -2 + u * 2, -22); camera.fov = 62; }
        if (shot === 2) { camera.position.set(-6, 1.3, -2); look.set(0, 1, -12); camera.fov = 45; }
        if (shot === 3) { camera.position.set(Math.sin(t * 0.2) * 2, 2.2, -1); look.set(0, 3 + u * 3, -15); camera.fov = 58; }
        if (shot === 4) { const a = t * 0.25; camera.position.set(Math.sin(a) * 4.5, 1.6, -9 + Math.cos(a) * 4.5); look.set(0, 1.1, -9); camera.fov = 45; }
        if (shot === 5) { camera.position.set(0, lerp(6, 22, smooth(0, 1, u)), lerp(4, 14, u)); look.set(0, 0, -12); camera.fov = 50; }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
