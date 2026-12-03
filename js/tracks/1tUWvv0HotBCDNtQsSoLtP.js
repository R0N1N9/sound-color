// Iceland — euphoric, weightless movement in cold clean air.
// STYLE: aurora 3D. A dark ice plain under moving curtains of green and
// violet light; everything else stays quiet so the sky can do the work.
// STORY: a night drive north on an ice road, seen from the driver's seat.
// The ronin stops, climbs out, and dances under the aurora until breathing
// out splits them into red and cyan ghosts. Then on toward the dawn.
//   0 the ice plain, a faint glow (title)    1 driver's seat: wheel, dash, the road ahead
//   2 stopped; out under a swelling sky      3 dancing, the camera circling
//   4 the red and cyan ghosts breathe apart  5 driving on into a pale dawn
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#effcff', accent: '#7dffc8', scrim: '#061018' },
  style: { overlay: 'grain', type: 'sans' },
  bloom: { strength: 0.45, radius: 0.55, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'North until the road turns white.' },
    { at: 0.32, until: 0.47, text: 'Stop the engine. The sky is already moving.' },
    { at: 0.48, until: 0.63, text: 'Nobody out here is watching. Move anyway.' },
    { at: 0.64, until: 0.81, text: 'Breathe out and you come apart, then back together.' },
    { at: 0.84, until: 0.97, text: 'Keep driving. The light comes with you.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040a12');
    scene.fog = new THREE.Fog('#071420', 40, 420);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 2000);
    scene.add(camera);

    const hemi = new THREE.HemisphereLight('#5d8fb0', '#0a1420', 0.5);
    const moon = new THREE.DirectionalLight('#9fd8ff', 0.6);
    moon.position.set(-60, 80, -40);
    scene.add(hemi, moon);

    const stars = new Float32Array(1200 * 3);
    for (let i = 0; i < 1200; i++) {
      const a = rnd(i, 1) * TAU, e = 0.04 + rnd(i, 2) * 1.45;
      stars.set([Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(stars, 3));
    const starPts = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#e6f4ff', size: 1.8, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(starPts);

    // the ice: a pale plain, a darker road, low mountains far off
    const ice = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshLambertMaterial({ color: '#cfe6ea' }));
    ice.rotation.x = -Math.PI / 2;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 1600), new THREE.MeshLambertMaterial({ color: '#3a4a56' }));
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.02;
    scene.add(ice, road);
    const peaks = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshLambertMaterial({ color: '#7c9aab', flatShading: true }), 60);
    const d = new THREE.Object3D();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU + rnd(i, 3) * 0.1, r = 330 + rnd(i, 4) * 60, s = 30 + rnd(i, 5) * 60;
      d.position.set(Math.cos(a) * r, s * 0.4, Math.sin(a) * r);
      d.scale.set(s * 1.6, s, s * 1.6);
      d.rotation.y = rnd(i, 6) * 3;
      d.updateMatrix();
      peaks.setMatrixAt(i, d.matrix);
    }
    scene.add(peaks);

    // the aurora: three long curtains whose folds travel along them
    const SEG = 90, curtains = [];
    for (let k = 0; k < 3; k++) {
      const geo = new THREE.PlaneGeometry(900, 60 + k * 15, SEG, 1);
      const col = new Float32Array(geo.attributes.position.count * 3);
      const pos = geo.attributes.position;
      const low = new THREE.Color(k === 1 ? '#c66bff' : '#3dffb0'), high = new THREE.Color(k === 1 ? '#3dffb0' : '#8a5cff');
      for (let i = 0; i < pos.count; i++) {
        const c = pos.getY(i) > 0 ? high : low;
        col.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false,
      }));
      mesh.userData.base = Float32Array.from(pos.array);
      mesh.position.set(-40 + k * 60, 55 + k * 15, -200 - k * 50);
      curtains.push(mesh);
      scene.add(mesh);
    }

    const truck = kit.suv3d(THREE, { paint: 0x0d1822, glass: 0x26414f, head: 0xf2fbff });
    scene.add(truck);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(6, 30), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.05, -17);
    truck.add(beam);
    const ronin = kit.walker3d(THREE, 0x0b1420);
    scene.add(ronin);
    const ghost = (hex) => {
      const g = kit.walker3d(THREE, hex);
      g.children[0].material.transparent = true;
      g.children[0].material.opacity = 0.65;
      g.children[0].material.blending = THREE.AdditiveBlending;
      g.children[0].material.depthWrite = false;
      scene.add(g);
      return g;
    };
    const red = ghost(0xff3b4a), cyan = ghost(0x3bf0ff);

    // the driver's seat, carried by the camera: dash, wheel, pillars, roof edge
    const cab = new THREE.Group();
    const cabMat = new THREE.MeshBasicMaterial({ color: '#05090d', fog: false });
    const box = (w, h, dd, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), cabMat);
      b.position.set(x, y, z);
      cab.add(b);
      return b;
    };
    box(3.2, 0.5, 0.9, 0, -0.78, -1.1);
    box(3.2, 0.25, 1.6, 0, 0.72, -0.9);
    for (const sx of [-1, 1]) box(0.14, 1.8, 0.14, sx * 1.15, 0, -1.25).rotation.z = sx * -0.25;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), cabMat);
    wheel.position.set(-0.32, -0.46, -0.72);
    wheel.rotation.x = -0.45;
    cab.add(wheel);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.03), cabMat);
    wheel.add(spoke);
    const gauge = kit.glow(THREE, '#7dffc8', 0.12);
    gauge.position.set(-0.32, -0.52, -0.95);
    cab.add(gauge);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(5, 26), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
    lamp.rotation.x = -Math.PI / 2;
    lamp.position.set(0, -1.5, -15);
    cab.add(lamp);
    camera.add(cab);

    const look = new THREE.Vector3(), PARK = -120;

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // how strong the sky is: faint, building, full, full, breathing, fading to dawn
        const sky = [0.25, 0.45, lerp(0.5, 1, smooth(0, 0.8, u)), 1, 0.9 + 0.1 * beat, lerp(0.7, 0.2, u)][shot];
        curtains.forEach((c, k) => {
          const pos = c.geometry.attributes.position, base = c.userData.base;
          for (let i = 0; i < pos.count; i++) {
            const x = base[i * 3], top = base[i * 3 + 1] > 0 ? 1 : 0;
            pos.array[i * 3 + 2] = Math.sin(x * 0.012 + t * 0.35 + k) * 40 + Math.sin(x * 0.03 - t * 0.6) * 12 * (0.5 + top);
            pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(x * 0.02 + t * 0.5 + k * 2) * 8 * top;
          }
          pos.needsUpdate = true;
          c.material.opacity = sky * (0.2 + 0.08 * Math.sin(t * 0.8 + k * 1.7));
        });
        const dawn = shot === 5 ? u : 0;
        scene.background.set('#040a12').lerp(new THREE.Color('#8fb2c4'), dawn * 0.6);
        scene.fog.color.copy(scene.background);
        starPts.material.opacity = 1 - dawn;
        hemi.intensity = 0.45 + 0.25 * sky + dawn * 0.8;

        // the SUV: driving, parked, then away
        let z = PARK;
        if (shot === 1) z = lerp(-30, -90, u);
        if (shot === 5) z = lerp(PARK, PARK - 90, smooth(0.1, 1, u));
        truck.position.set(1.2, shot === 1 || shot === 5 ? beat * 0.02 : 0, z);
        const driving = shot === 1 || shot === 5;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 9 : 0; });
        beam.visible = driving || shot === 2;
        truck.visible = shot !== 1; // in the driver's seat you cannot see your own SUV

        // the ronin: out on the ice beside the SUV, then dancing
        ronin.visible = shot >= 2 && shot <= 4;
        ronin.position.set(-4, 0, PARK - 3);
        ronin.rotation.set(0, 0, 0);
        if (shot === 2) ronin.position.x = lerp(0, -4, smooth(0, 0.5, u));
        if (shot >= 3) kit.dance3d(ronin, bar / 2, Math.PI);
        // breathing out: the ghosts drift apart on the out-breath and fold back in
        const breath = shot === 4 ? 0.5 - 0.5 * Math.cos(t * 1.6) : 0;
        for (const [g, side] of [[red, -1], [cyan, 1]]) {
          g.visible = shot === 4;
          g.position.copy(ronin.position);
          g.position.x += side * breath * 0.9;
          g.position.y += breath * 0.15;
          g.rotation.copy(ronin.rotation);
        }

        cab.visible = shot === 1;
        wheel.rotation.z = Math.sin(t * 0.7) * 0.12;
        camera.fov = [55, 70, 60, 60, 40, 50][shot];
        const T = truck.position;
        if (shot === 0) { camera.position.set(-20, 5, 10); look.set(0, 60, -300); }
        if (shot === 1) {
          // eyes of the driver: the road ahead through the windscreen, the sky above
          camera.position.set(T.x - 0.35, 1.55, T.z - 0.2);
          look.set(T.x - 0.35 + Math.sin(t * 0.7) * 0.6, 3 + py * 2, T.z - 40);
        }
        if (shot === 2) { camera.position.set(-6.5, 0.3, PARK + 3); look.set(-3, lerp(1.5, 5, smooth(0.2, 1, u)), PARK - 4); }
        if (shot === 3) {
          // low, looking up: the dancer against the moving sky
          const a = Math.sin(t * 0.2) * 0.5;
          camera.position.set(-4 + Math.sin(a) * 4, 0.3, PARK - 3 + Math.cos(a) * 4);
          look.set(-4, 1.8, PARK - 3);
        }
        if (shot === 4) { camera.position.set(-4 + px * 0.3, 1.1, PARK + 2.8); look.set(-4, 1.1, PARK - 3); }
        if (shot === 5) { camera.position.set(8, 3, PARK + 20); look.set(T.x, 2, T.z - 10); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
