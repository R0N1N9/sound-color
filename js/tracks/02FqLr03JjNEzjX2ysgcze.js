// Trust — Ane Brun. Letting yourself be held: the fear of falling, and the
// cloth that catches you anyway.
// STYLE: a tin-type photograph come to life. Silver and sepia, a long
// exposure that leaves ghosts, the plate's dark edges, light through cloth.
// STORY: camped alone, the ronin hangs a veil from the SUV's tailgate. The
// wind lifts it; they let go and fall back into it; it holds. By morning the
// veil is a roof over the camp.
//   0 the veil alone, breathing (title)     1 camp at night, the ronin sits by the SUV
//   2 wind: the cloth billows, the ronin stands at its edge
//   3 they let go and fall back             4 through their own eyes: caught, looking up through the lit cloth
//   5 morning: the veil spread over the camp like a roof
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f3e6cf', accent: '#c9a46a', scrim: '#140f0a' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.85) contrast(1.25) brightness(0.95)', type: 'serif' },
  bloom: { strength: 0.35, radius: 0.6, threshold: 0.7 },
  acts: [
    { at: 0.16, until: 0.31, text: 'You keep a small camp. You keep it guarded.' },
    { at: 0.32, until: 0.47, text: 'Something asks you to lean on it.' },
    { at: 0.48, until: 0.63, text: 'So you let go, and you fall.' },
    { at: 0.64, until: 0.81, text: 'It holds. It was always going to hold.' },
    { at: 0.84, until: 0.97, text: 'Morning, under a softer roof.' },
  ],
  setup({ THREE, kit }) {
    const { smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0a10');
    scene.fog = new THREE.Fog('#0a0a10', 12, 40);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    scene.add(camera);

    const hemi = new THREE.HemisphereLight('#9fb4d8', '#120c08', 0.5);
    const key = new THREE.DirectionalLight('#fff1d6', 1.2);
    key.position.set(-4, 6, 3);
    const back = new THREE.PointLight('#ffe6b0', 0, 30, 1.5); // the light that comes through the cloth
    scene.add(hemi, key, back);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshLambertMaterial({ color: '#2a241e' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    // a few stones around the camp, for scale
    const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.3, 0), new THREE.MeshLambertMaterial({ color: '#4a4036', flatShading: true }), 40);
    const d = new THREE.Object3D();
    for (let i = 0; i < 40; i++) {
      const a = kit.rnd(i, 1) * Math.PI * 2, r = 4 + kit.rnd(i, 2) * 14;
      d.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r - 2);
      d.scale.setScalar(0.5 + kit.rnd(i, 3) * 1.5);
      d.updateMatrix();
      stones.setMatrixAt(i, d.matrix);
    }
    scene.add(stones);

    const truck = kit.suv3d(THREE, { paint: '#1c1712', glass: '#3a3530', lights: false });
    truck.rotation.y = Math.PI; // tailgate faces the camera side (+z becomes -z)
    truck.position.set(0, 0, -3.2);
    scene.add(truck);

    // the veil: a cloth grid, its vertices moved every frame
    const W = 5.2, Hh = 3.6, SX = 40, SY = 28;
    const veilGeo = new THREE.PlaneGeometry(W, Hh, SX, SY);
    const rest = veilGeo.attributes.position.array.slice();
    const veil = new THREE.Mesh(veilGeo, new THREE.MeshLambertMaterial({ color: '#c4ad8e', side: THREE.DoubleSide, transparent: true, opacity: 0.82 }));
    scene.add(veil);

    const me = kit.walker3d(THREE, 0x0e0b08);
    scene.add(me);
    const ghost = kit.walker3d(THREE, 0x0e0b08); // the long exposure leaves a trace of where they were
    ghost.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.25; } });
    scene.add(ghost);
    const fire = kit.glow(THREE, '#ffcf8a', 2.2);
    fire.position.set(2.2, 0.35, -0.4);
    scene.add(fire);

    const look = new THREE.Vector3();
    const pos = veilGeo.attributes.position;

    return {
      scene,
      camera,
      update({ t, p, beat, px }) {
        const { i: shot, u } = cut(p, MARKS);
        // how the veil hangs: a curtain from the tailgate, a billow, a hammock, a roof
        const wind = shot === 2 ? 0.6 + 0.4 * smooth(0, 0.6, u) : shot === 3 ? 1 : shot === 0 ? 0.35 : 0.15;
        const catchIt = shot === 4 ? 1 : shot === 3 ? smooth(0.4, 1, u) : 0;
        const roof = shot === 5 ? smooth(0, 0.5, u) : 0;
        for (let k = 0; k < pos.count; k++) {
          const x = rest[k * 3], y = rest[k * 3 + 1];
          const v = (y + Hh / 2) / Hh; // 0 at the bottom edge, 1 at the top
          const free = 1 - v;
          let z = Math.sin(x * 1.3 + t * 1.6) * 0.25 * wind * free + Math.sin(x * 0.7 - t * 0.9 + y) * 0.35 * wind * free * free;
          z += free * free * 1.4 * wind; // billows out from where it is tied
          z -= catchIt * Math.exp(-((x * x) / 2.5 + ((y + 0.4) ** 2) / 1.2)) * 0.9; // the hollow where the body lands
          z += beat * 0.03 * free;
          pos.setXYZ(k, x, y, z);
        }
        pos.needsUpdate = true;
        veilGeo.computeVertexNormals();
        // where it hangs: from the open tailgate, then spread overhead
        veil.position.set(0, lerp(2.0, 2.6, roof), lerp(-0.6, -2.2, roof));
        veil.rotation.set(lerp(0, -Math.PI / 2 + 0.15, roof), 0, 0);
        truck.visible = shot !== 0;
        truck.userData.gate.rotation.x = -1.2; // tailgate up (truck is turned around)

        // the ronin
        me.visible = shot >= 1;
        me.rotation.set(0, 0, 0);
        ghost.visible = false;
        if (shot === 1) { me.position.set(1.4, 0, 0.6); me.rotation.set(0, -0.6, 0); me.scale.set(1, 0.62, 1); }
        else me.scale.set(1, 1, 1);
        if (shot === 2) { me.position.set(0.3, 0, 1.6 - u * 0.4); me.rotation.y = Math.PI; }
        if (shot === 3) {
          // the fall backward, slow, as the plate exposes
          const fall = smooth(0.15, 0.85, u);
          me.position.set(0.1, 0.1 * fall, lerp(1.2, 0.1, fall));
          me.rotation.set(lerp(0, -1.25, fall), Math.PI, 0);
          ghost.visible = true;
          ghost.position.set(0.1, 0, 1.2);
          ghost.rotation.set(0, Math.PI, 0);
        }
        if (shot === 4) me.visible = false; // first person: we are the one being held
        if (shot === 5) { me.position.set(1.5, 0, 0.8); me.rotation.set(0, -0.4, 0); me.scale.set(1, 0.62, 1); }

        // light: a hard night, then light through the cloth, then morning
        back.position.set(0, 1.6, -1.2);
        back.intensity = shot === 4 ? 2.5 + beat : shot === 3 ? 1.5 * catchIt : 0;
        key.intensity = shot === 5 ? 1.8 : shot === 0 ? 0.7 : 1.1;
        hemi.intensity = shot === 5 ? 0.9 : 0.45;
        scene.background.set(shot === 5 ? '#6d6a66' : '#0a0a10');
        scene.fog.color.copy(scene.background);
        fire.visible = shot === 1 || shot === 5;
        fire.material.opacity = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3);

        // camera: a portrait photographer's setups, all slow
        camera.fov = [40, 42, 36, 32, 70, 46][shot];
        if (shot === 0) { camera.position.set(0, 1.9, lerp(5.5, 4.6, u)); look.set(0, 1.9, -1); }
        if (shot === 1) { camera.position.set(5.5, 1.6, 6.5); look.set(0.5, 0.9, -1); }
        if (shot === 2) { camera.position.set(-1.2 + px * 0.2, 1.3, 5.5); look.set(0, 1.4, 0); }
        if (shot === 3) { camera.position.set(3.6, 1.2, 1.8); look.set(0, 0.9, 0.6); }
        if (shot === 4) { camera.position.set(0.05 + Math.sin(t * 0.5) * 0.04, 0.55, 0.35); look.set(px * 0.6, 2.6, -1.4); }
        if (shot === 5) { camera.position.set(-4, 2.4, lerp(8, 9.5, u)); look.set(0.2, 1.2, -1.5); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
