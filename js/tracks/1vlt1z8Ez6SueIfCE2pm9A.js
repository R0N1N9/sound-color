// Going Home (Ásgeir) — the first telling: a long pull back toward where you
// come from; quiet, clear, a little afraid of how it will feel.
// STYLE: a Nordic woodblock print made 3D. Paper-white snow, carved ink
// outlines on every facet, two blue-greys, one warm window. No soft gradients.
// STORY: the ronin drives north through falling snow, sees one light across a
// fjord, photographs it, leaves the SUV where the road ends and walks the last
// stretch to a small house whose door opens.
//   0 mountains under snow, night (title)     1 the SUV on the road, seen from the slope
//   2 POV: the wheel, the wipers, snow in the beams   3 the overlook: a photograph of one far light
//   4 on foot, the last stretch through deep snow     5 the house; the door opens; warm light on snow
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#e5e6ef', accent: '#ffcf8a', scrim: '#0b0b0c' },
  style: { fps: 12, overlay: 'paper', grade: 'contrast(1.12) saturate(0.85)', type: 'serif' },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.8 },
  acts: [
    { at: 0.16, until: 0.31, text: 'North, for as long as the road goes.' },
    { at: 0.32, until: 0.47, text: 'Every mile clears something you forgot you carried.' },
    { at: 0.48, until: 0.63, text: 'One light across the water. You know which one.' },
    { at: 0.64, until: 0.81, text: 'The last part you walk.' },
    { at: 0.84, until: 0.97, text: 'Someone kept the door. Come in out of the snow.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const INK = '#0b0b0c', PAPER = '#e5e6ef', BLUE = '#7a8399', SLATE = '#383b48', WARM = '#ffcf8a';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SLATE);
    scene.fog = new THREE.Fog(SLATE, 40, 260);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 900);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#c9cfe0', '#2a2d38', 0.75));
    const moon = new THREE.DirectionalLight('#dfe4f2', 0.9);
    moon.position.set(-60, 80, 40);
    scene.add(moon);

    const inkMat = new THREE.LineBasicMaterial({ color: INK });
    const carve = (mesh, angle = 25) => {
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, angle), inkMat));
      return mesh;
    };
    const snowMat = new THREE.MeshLambertMaterial({ color: PAPER, flatShading: true });

    // the snowfield and the mountains, cut like a block
    const field = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 30, 30), snowMat);
    field.rotation.x = -Math.PI / 2;
    const fp = field.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i), y = fp.getY(i);
      if (Math.abs(x) > 6) fp.setZ(i, (rnd(i, 3) - 0.3) * 1.5 * Math.min(1, Math.abs(x) / 30));
    }
    field.geometry.computeVertexNormals();
    scene.add(carve(field, 40));
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, hgt = 30 + rnd(i, 1) * 60;
      const peak = carve(new THREE.Mesh(new THREE.ConeGeometry(20 + rnd(i, 2) * 25, hgt, 5 + (i % 3)), snowMat));
      peak.position.set(side * (60 + rnd(i, 4) * 140), hgt / 2 - 2, 40 - i * 22);
      peak.rotation.y = rnd(i, 5) * TAU;
      scene.add(peak);
    }

    // the road north, with marker posts
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 600), new THREE.MeshLambertMaterial({ color: BLUE }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.05, -240);
    scene.add(road);
    const postGeo = new THREE.BoxGeometry(0.12, 1, 0.12), postMat = new THREE.MeshBasicMaterial({ color: INK });
    for (let i = 0; i < 60; i++) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(i % 2 ? 3.6 : -3.6, 0.5, 30 - i * 10);
      scene.add(post);
    }

    // the fjord, black water, and the one light across it
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshLambertMaterial({ color: '#4a5064' }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(210, 0.2, -150);
    scene.add(water);
    const farLight = kit.glow(THREE, WARM, 5);
    farLight.position.set(150, 3, -170);
    scene.add(farLight);

    // the house at the end of the walk
    const HOUSE = new THREE.Vector3(18, 0, -158);
    const house = new THREE.Group();
    house.add(carve(new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 4), new THREE.MeshLambertMaterial({ color: SLATE, flatShading: true }))));
    house.children[0].position.y = 1.6;
    const roof = carve(new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.4, 4), snowMat));
    roof.position.y = 4.4;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1, 1, 0.85);
    house.add(roof);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ color: WARM }));
    win.position.set(1.3, 1.9, 2.01);
    house.add(win);
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.35, 0, 2.02);
    const door = carve(new THREE.Mesh(new THREE.BoxGeometry(1, 2.1, 0.08), new THREE.MeshLambertMaterial({ color: INK })));
    door.position.set(0.5, 1.05, 0);
    doorPivot.add(door);
    const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1, 2.1), new THREE.MeshBasicMaterial({ color: WARM }));
    doorway.position.set(-0.85, 1.05, 2.0);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 5), new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0, depthWrite: false }));
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(-0.85, 0.08, 4.5);
    const homeGlow = kit.glow(THREE, WARM, 3);
    homeGlow.position.set(1.3, 1.9, 2.3);
    house.add(doorPivot, doorway, spill, homeGlow);
    house.position.copy(HOUSE);
    house.rotation.y = -0.5;
    scene.add(house);

    // the SUV, the ronin, and their footprints
    const truck = kit.suv3d(THREE, { paint: '#22242c', glass: '#4a5064', head: '#fff3d6' });
    scene.add(truck);
    const ronin = kit.walker3d(THREE, INK);
    scene.add(ronin);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 22, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1cc', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 1, -13);
    truck.add(beam);

    // the driver's own view: dash, wheel, gloved hands, wipers, all riding with the camera
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 1), new THREE.MeshBasicMaterial({ color: '#111216' }));
    dash.position.set(0.3, -0.5, -0.8);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 28), new THREE.MeshBasicMaterial({ color: INK }));
    wheel.position.set(0, -0.3, -0.55);
    wheel.scale.setScalar(1.3);
    wheel.rotation.x = -0.35;
    const hands = [-1, 1].map((d) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: '#2a2b33' }));
      hnd.position.set(d * 0.19, 0.02, 0);
      wheel.add(hnd);
      return hnd;
    });
    const pillars = [-1, 1].map((d) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), new THREE.MeshBasicMaterial({ color: '#111216' }));
      pl.position.set(d * 0.95 + 0.3, 0.1, -1.05);
      pl.rotation.z = d * 0.35;
      return pl;
    });
    const roofBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.2), new THREE.MeshBasicMaterial({ color: '#111216' }));
    roofBar.position.set(0.3, 0.62, -1.0);
    const wipers = [0, 1].map((k) => {
      const wp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: INK }));
      wp.geometry.translate(0.37, 0, 0);
      wp.position.set(-0.3 + k * 0.75, -0.32, -1.1);
      cab.add(wp);
      return wp;
    });
    cab.add(dash, wheel, ...pillars, roofBar);
    camera.add(cab);
    void hands;

    // snow, kept in a box around the camera
    const S = 1800, snowPos = new Float32Array(S * 3);
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.14, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(snow);

    const look = new THREE.Vector3();
    const PARK = new THREE.Vector3(-3, 0, -124);

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // where the SUV is: driving north, then parked at the overlook
        const driveZ = shot === 1 ? lerp(10, -40, u) : shot === 2 ? lerp(-50, -120, u) : 0;
        truck.visible = shot !== 0 && shot !== 2;
        if (shot <= 2) { truck.position.set(-1.4, 0, driveZ); truck.rotation.y = 0; }
        else { truck.position.copy(PARK); truck.rotation.y = -1.2; }
        beam.visible = shot <= 2;
        truck.traverse((o) => { if (o.isSprite) o.visible = shot <= 3; });

        // the ronin
        ronin.visible = shot >= 3;
        ronin.rotation.set(0, 0, 0);
        if (ronin.userData.cam) ronin.userData.cam.visible = shot === 3;
        if (shot === 3) {
          ronin.position.set(9, 0, -136);
          ronin.rotation.y = -1.34; // facing out over the water, toward the light
          kit.shoot3d(THREE, ronin, bar);
        }
        if (shot === 4) {
          const q = smooth(0, 1, u);
          ronin.position.set(lerp(10, HOUSE.x - 3.5, q), Math.abs(Math.sin(t * 3)) * 0.04 - 0.15, lerp(-138, HOUSE.z + 7, q));
          ronin.rotation.y = Math.atan2(-(HOUSE.x - 3.5 - 10), -(HOUSE.z + 7 + 138));
        }
        if (shot === 5) {
          const q = smooth(0.35, 0.95, u);
          ronin.position.set(lerp(HOUSE.x - 2.4, HOUSE.x - 1.6, q), 0, lerp(HOUSE.z + 4.2, HOUSE.z + 1.8, q));
          ronin.rotation.y = -0.32;
          ronin.visible = q < 0.98;
        }

        // the door opens in the last shot; the far light breathes
        const open = shot === 5 ? smooth(0.1, 0.4, u) : 0;
        doorPivot.rotation.y = -open * 1.6;
        doorway.visible = open > 0.02;
        spill.material.opacity = open * 0.55;
        farLight.material.opacity = 0.7 + 0.3 * beat;
        homeGlow.material.opacity = 0.6 + 0.2 * Math.sin(t);

        // the cab only exists from the driver's seat
        cab.visible = shot === 2;
        wipers.forEach((wp, k) => { wp.rotation.z = 0.15 + Math.abs(Math.sin(t * 1.7)) * 1.6 * (k ? 1 : 1); });
        wheel.rotation.z = Math.sin(t * 0.5) * 0.12;

        // cameras
        camera.fov = [48, 40, 68, 44, 46, 50][shot];
        if (shot === 0) { camera.position.set(lerp(-14, -10, u), lerp(12, 10, u), 60); look.set(0, 18, -200); }
        if (shot === 1) { camera.position.set(-22, 9, driveZ + 14); look.set(-1.4, 1, driveZ - 6); }
        if (shot === 2) { camera.position.set(-1.8 + px * 0.04, 1.55 + py * -0.02, driveZ); look.set(-1.6, 1.1, driveZ - 30); }
        if (shot === 3) { camera.position.set(3.4, 2.1, -132.4); look.set(150, 2, -172); }
        if (shot === 4) {
          camera.position.copy(ronin.position).add(new THREE.Vector3(-3, 2.2, 5.5));
          look.set(HOUSE.x, 2, HOUSE.z);
        }
        if (shot === 5) { camera.position.set(HOUSE.x - 6, 2, HOUSE.z + 12); look.set(HOUSE.x, 1.8, HOUSE.z); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // snow falls in a box around wherever the camera is; faster in the headlights
        const c = camera.position, rush = shot === 2 ? 1 : 0;
        for (let i = 0; i < S; i++) {
          const fall = t * (0.8 + rnd(i, 3) * 0.6);
          const y = 12 - ((rnd(i, 2) * 14 + fall) % 14);
          const z = ((rnd(i, 4) * 40 + t * 18 * rush) % 40) - 30;
          snowPos.set([c.x + (rnd(i, 1) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 0.3, c.y - 6 + y, c.z + z], i * 3);
        }
        snowGeo.attributes.position.needsUpdate = true;
      },
    };
  },
};
