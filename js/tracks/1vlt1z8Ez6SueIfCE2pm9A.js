// Going Home (Ásgeir) — the first telling: a long pull back toward where you
// come from; quiet, clear, a little afraid of how it will feel.
// STYLE: a Nordic woodblock print made 3D. Paper-white snow, carved ink
// outlines on every facet, two blue-greys, one warm window. No soft gradients.
// STORY: the ronin drives north through falling snow, marker posts ticking past
// on the beat, into a storm that nearly stops the car. It clears; the northern
// lights come out over a fjord, and across the water there is one light. A
// photograph of it. The road ends; the ronin takes the pack and walks the last
// stretch, up the last hill, to a small house whose door opens. Inside, warm;
// outside, the snow keeps falling on the SUV left at the road's end.
//   0 mountains under snow (title)        1 the road north
//   2 POV: wheel, wipers, posts on the beat   3 the storm: whiteout, hazards
//   4 it clears: the lights, one far window   5 the photograph, the viewfinder
//   6 the road ends; the pack, the tailgate   7 on foot: footprints, own boots
//   8 the last hill (rising)                  9 the door opens (climax)
//   10 the warm window; the SUV under snow
const MARKS = [0, 0.05, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.66, 0.76, 0.87];
const CAD = [16, 8, 8, 4, 8, 8, 8, 8, 4, 4, 16];
const HEAT = [0.3, 0.45, 0.5, 0.8, 0.45, 0.5, 0.5, 0.6, 0.85, 1, 0.35];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 0.99) - 0.004, text });

export default {
  kind: '3d',
  look: { fg: '#e5e6ef', accent: '#ffcf8a', scrim: '#0b0b0c' },
  style: { fps: 12, overlay: 'paper', grade: 'contrast(1.12) saturate(0.85)', type: 'serif', kick: 0.5 },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.8 },
  acts: [
    act(1, 'North, for as long as the road goes.'),
    act(2, 'Every mile clears something you forgot you carried.'),
    act(3, 'The snow closes in. Keep the wheels turning.'),
    act(4, 'Then it clears. One light across the water.'),
    act(5, 'You know which window that is.'),
    act(6, 'The road ends here. The rest is on foot.'),
    act(7, 'Step after step, the light gets bigger.'),
    act(8, 'The last hill is the steepest one.'),
    act(9, 'Someone kept the door. It opens.'),
    act(10, 'Home is a light someone leaves on.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, clamp, TAU } = kit;
    const INK = '#0b0b0c', PAPER = '#e5e6ef', BLUE = '#7a8399', SLATE = '#383b48', WARM = '#ffcf8a';
    const scene = new THREE.Scene();
    const BG = new THREE.Color(SLATE), STORM = new THREE.Color('#9da3b4');
    scene.background = BG.clone();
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
    const field = new THREE.Mesh(new THREE.PlaneGeometry(900, 1100, 30, 36), snowMat);
    field.rotation.x = -Math.PI / 2;
    field.position.z = -250;
    const fp = field.geometry.attributes.position;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i);
      if (Math.abs(x) > 6) fp.setZ(i, (rnd(i, 3) - 0.3) * 1.5 * Math.min(1, Math.abs(x) / 30));
    }
    field.geometry.computeVertexNormals();
    scene.add(carve(field, 40));
    for (let i = 0; i < 30; i++) {
      const side = i % 2 ? 1 : -1, hgt = 30 + rnd(i, 1) * 60;
      const peak = carve(new THREE.Mesh(new THREE.ConeGeometry(20 + rnd(i, 2) * 25, hgt, 5 + (i % 3)), snowMat));
      peak.position.set(side * (60 + rnd(i, 4) * 140), hgt / 2 - 2, 40 - i * 20);
      if (side > 0 && peak.position.z < -380 && peak.position.z > -520) peak.position.x += 160; // leave the fjord open
      peak.rotation.y = rnd(i, 5) * TAU;
      scene.add(peak);
    }
    // the last hill before the house
    const hill = carve(new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), snowMat));
    const HILL = { x: 6, z: -444, r: 8, hgt: 5, y0: -1.2 };
    hill.scale.set(HILL.r, HILL.hgt, HILL.r);
    hill.position.set(HILL.x, HILL.y0, HILL.z);
    const hillY = (x, z) => {
      const d = ((x - HILL.x) ** 2 + (z - HILL.z) ** 2) / HILL.r ** 2;
      return Math.max(0, HILL.hgt * Math.sqrt(Math.max(0, 1 - d)) + HILL.y0);
    };
    scene.add(hill);

    // the road north to where it ends, and marker posts that tick past one per beat
    const END = -424;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 60 - END), new THREE.MeshLambertMaterial({ color: BLUE }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.05, (60 + END) / 2);
    scene.add(road);
    const POSTS = 30;
    const postGeo = new THREE.BoxGeometry(0.12, 1, 0.12), postMat = new THREE.MeshBasicMaterial({ color: INK });
    const posts = Array.from({ length: POSTS }, () => {
      const post = new THREE.Mesh(postGeo, postMat);
      scene.add(post);
      return post;
    });

    // the fjord, the one light across it, and the northern lights above
    const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), new THREE.MeshLambertMaterial({ color: '#4a5064' }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(210, 0.2, -450);
    scene.add(water);
    const farLight = kit.glow(THREE, WARM, 5);
    farLight.position.set(150, 3, -470);
    scene.add(farLight);
    const auroraGeo = new THREE.PlaneGeometry(420, 60, 60, 1);
    const ap = auroraGeo.attributes.position, aBase = Float32Array.from(ap.array);
    const aurora = new THREE.Mesh(auroraGeo, new THREE.MeshBasicMaterial({ color: '#a9d9c8', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    aurora.position.set(120, 110, -620);
    scene.add(aurora);
    const aurora2 = new THREE.Mesh(auroraGeo, aurora.material.clone());
    aurora2.material.color.set('#c9d3f2');
    aurora2.position.set(60, 140, -680);
    aurora2.rotation.y = 0.3;
    scene.add(aurora2);

    // the house at the end of the walk
    const HOUSE = new THREE.Vector3(18, 0, -458);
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
    doorway.position.set(-0.85, 1.05, 2.012);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6), new THREE.MeshBasicMaterial({ color: WARM, transparent: true, opacity: 0, depthWrite: false }));
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(-0.85, 0.08, 5);
    const homeGlow = kit.glow(THREE, WARM, 3);
    homeGlow.position.set(1.3, 1.9, 2.3);
    const keeper = kit.walker3d(THREE, '#2a2219'); // whoever kept the door
    keeper.position.set(-0.85, 0, 2.2);
    keeper.scale.setScalar(0.95);
    house.add(doorPivot, doorway, spill, homeGlow, keeper);
    house.position.copy(HOUSE);
    house.rotation.y = -0.5;
    scene.add(house);
    const doorStep = new THREE.Vector3(-0.85, 0, 3.4).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.5).add(HOUSE);

    // the SUV, the ronin, and their footprints
    const truck = kit.suv3d(THREE, { paint: '#22242c', glass: '#4a5064', head: '#fff3d6' });
    scene.add(truck);
    const lamps = [];
    truck.traverse((o) => { if (o.isSprite) lamps.push(o); });
    const ronin = kit.walker3d(THREE, INK);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.3), new THREE.MeshBasicMaterial({ color: '#2a2b33' }));
    pack.position.set(0, 1.05, 0.3);
    ronin.add(pack);
    scene.add(ronin);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4, 22, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1cc', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, 1, -13);
    truck.add(beam);
    const snowCap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 4.4), snowMat); // the snow that settles on the parked car
    snowCap.position.y = 2.26;
    truck.add(snowCap);

    // the walk: from the parked SUV over the last hill to the door
    const PARK = new THREE.Vector3(-3, 0, END + 2);
    const WALK = [new THREE.Vector3(1, 0, END - 4), new THREE.Vector3(2, 0, END - 10), new THREE.Vector3(6, 0, -444), doorStep.clone()];
    const walkAt = (s, out) => {
      const k = Math.min(2, Math.floor(s * 3)), q = s * 3 - k;
      out.lerpVectors(WALK[k], WALK[k + 1], q);
      out.y = hillY(out.x, out.z); // over the hill
      return out;
    };
    const STEPS = 140;
    const prints = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.04, 0.3), new THREE.MeshBasicMaterial({ color: '#59607a' }), STEPS);
    const d0 = new THREE.Object3D(), A = new THREE.Vector3(), B = new THREE.Vector3();
    for (let k = 0; k < STEPS; k++) {
      walkAt(k / STEPS, A);
      walkAt(Math.min(1, (k + 1) / STEPS), B);
      d0.position.copy(A);
      d0.rotation.set(0, Math.atan2(B.x - A.x, B.z - A.z), 0);
      d0.translateX(k % 2 ? 0.14 : -0.14);
      d0.position.y += 0.05;
      d0.updateMatrix();
      prints.setMatrixAt(k, d0.matrix);
    }
    prints.count = 0;
    scene.add(prints);

    // the driver's own view: dash, wheel, gloved hands, wipers, all riding with the camera
    const cabMat = new THREE.MeshBasicMaterial({ color: '#111216' });
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 1), cabMat);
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
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.12), cabMat);
      pl.position.set(d * 0.95 + 0.3, 0.1, -1.05);
      pl.rotation.z = d * 0.35;
      return pl;
    });
    const roofBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.2), cabMat);
    roofBar.position.set(0.3, 0.62, -1.0);
    const wipers = [0, 1].map((k) => {
      const wp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: INK }));
      wp.geometry.translate(0.37, 0, 0);
      wp.position.set(-0.3 + k * 0.75, -0.32, -1.1);
      cab.add(wp);
      return wp;
    });
    const hazard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: '#ff8a3a' }));
    hazard.position.set(0.3, -0.19, -0.6);
    cab.add(dash, wheel, ...pillars, roofBar, hazard);
    camera.add(cab);
    // own boots in the snow, for the walking POV
    const feet = new THREE.Group();
    const boots = [-1, 1].map((d) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: INK }));
      b.position.set(d * 0.16, -0.42, -0.75);
      feet.add(b);
      return b;
    });
    camera.add(feet);
    // the viewfinder for the photograph
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: INK, depthTest: false });
    for (const [x, y, sw, sh] of [[0, 0.22, 1, 0.12], [0, -0.22, 1, 0.12], [0.39, 0, 0.2, 0.6], [-0.39, 0, 0.2, 0.6]]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), fm);
      pl.position.set(x, y, -0.6);
      pl.renderOrder = 10;
      finder.add(pl);
    }
    const mark = new THREE.MeshBasicMaterial({ color: PAPER, depthTest: false });
    for (const [x, y] of [[-0.25, 0.13], [0.25, -0.13], [0.25, 0.13], [-0.25, -0.13]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.005), mark), b = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.05), mark);
      a.position.set(x + Math.sign(-x) * 0.025, y, -0.59);
      b.position.set(x, y + Math.sign(-y) * 0.025, -0.59);
      a.renderOrder = b.renderOrder = 11;
      finder.add(a, b);
    }
    camera.add(finder);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    wash.position.z = -0.3;
    wash.renderOrder = 20;
    camera.add(wash);

    // snow, kept in a box around the camera
    const S = 1800, snowPos = new Float32Array(S * 3);
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.14, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    snow.frustumCulled = false;
    scene.add(snow);

    const look = new THREE.Vector3(), V = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3();
    const OVER = new THREE.Vector3(9, 0, END - 12); // the overlook, facing the far light

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, n, down, px = 0, py = 0 } = f;
        const E = f.energy ?? 0.8, bpm = f.bpm || 90, len = f.len || 291;
        const { i: shot, u } = cut(p, MARKS);
        const run = every(f, CAD[shot]), heat = HEAT[shot], v = run.i, bob = bounce(f);
        const beatOf = (q) => (q * len * bpm) / 60;

        // driving: one marker post passes every beat, and the car arrives where the road ends
        const b0 = beatOf(MARKS[1]), b1 = beatOf(MARKS[4]);
        const speed = (60 - 8 - (END + 6)) / (b1 - b0); // units per beat
        const driveZ = shot === 0 ? 52 : 52 - speed * clamp(bar - b0, 0, b1 - b0);
        const driving = shot >= 1 && shot <= 3;
        if (shot <= 3) { truck.position.set(-1.4, 0, driveZ); truck.rotation.y = 0; }
        else { truck.position.copy(PARK); truck.rotation.y = -1.2; }
        truck.position.y = driving ? Math.abs(Math.sin(bar * Math.PI)) * 0.03 : 0;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -bar * 3 : 0; });
        beam.visible = shot <= 3;
        beam.material.opacity = shot === 3 ? 0.14 : 0.08;
        const blink = shot === 3 ? (n % 2 ? 0.2 : 1) * (0.5 + 0.5 * beat) : 1;
        lamps.forEach((s) => { s.visible = shot <= 4; s.material.opacity = blink; });
        truck.userData.gate.rotation.x = shot === 6 ? 1.2 * smooth(0, 0.3, u) : shot > 6 ? 1.2 : 0;
        snowCap.visible = shot >= 7;
        snowCap.scale.y = shot === 10 ? 1 + u * 0.8 : 1;
        const postZ0 = Math.floor(driveZ / speed) * speed;
        posts.forEach((post, k) => {
          const z = postZ0 + 14 * speed - k * speed;
          const idx = Math.round(z / speed);
          post.position.set(idx % 2 ? 3.6 : -3.6, 0.5, z);
          post.visible = z > END + 2;
        });

        // weather: the storm closes the world in, then clears into the northern lights
        const storm = shot === 3 ? smooth(0, 0.2, u) * (1 - smooth(0.85, 1, u)) : 0;
        scene.background.copy(BG).lerp(STORM, storm * 0.85);
        scene.fog.color.copy(scene.background);
        scene.fog.near = lerp(40, 2, storm);
        scene.fog.far = lerp(260, 45, storm);
        const lights = shot >= 4 ? smooth(0, 0.4, shot === 4 ? u : 1) : 0;
        aurora.visible = aurora2.visible = lights > 0;
        aurora.material.opacity = lights * (0.25 + 0.15 * beat * heat + 0.1 * Math.sin(t * 0.5));
        aurora2.material.opacity = lights * (0.18 + 0.1 * Math.sin(t * 0.37));
        if (lights > 0) {
          for (let i = 0; i < ap.count; i++) {
            const x = aBase[i * 3];
            ap.setY(i, aBase[i * 3 + 1] + Math.sin(x * 0.02 + t * 0.6) * 8);
            ap.setZ(i, Math.sin(x * 0.015 + t * 0.4) * 25 + Math.cos(x * 0.03 - t * 0.3) * 10);
          }
          ap.needsUpdate = true;
        }

        // the ronin
        ronin.visible = shot >= 4;
        ronin.rotation.set(0, 0, 0);
        pack.visible = shot >= 6;
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        let walkS = 0;
        if (shot === 4) {
          ronin.position.lerpVectors(V.copy(PARK).add(Q.set(1.8, 0, 0)), OVER, smooth(0, 0.6, u));
          ronin.position.y = (1 - bob) * 0.03;
          ronin.rotation.y = -1.34;
        }
        if (shot === 5) {
          ronin.position.copy(OVER);
          ronin.rotation.y = -1.34; // facing out over the water, toward the light
          kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = true;
        }
        if (shot === 6) {
          // at the open tailgate, then setting off
          V.copy(PARK).add(Q.set(2.2, 0, 0.8));
          ronin.position.lerpVectors(V, WALK[0], smooth(0.55, 1, u));
          ronin.position.y = u > 0.55 ? (1 - bob) * 0.04 : 0;
          ronin.rotation.y = u > 0.55 ? Math.atan2(-(WALK[0].x - V.x), -(WALK[0].z - V.z)) : 1.9;
          ronin.rotation.x = u < 0.55 ? Math.sin(bar * Math.PI * 0.5) * 0.1 : 0;
        }
        if (shot >= 7 && shot <= 9) {
          // the walk: one step a beat; the last hill; the door
          walkS = shot === 7 ? lerp(0, 0.45, u) : shot === 8 ? lerp(0.45, 0.85, u) : lerp(0.85, 1, smooth(0, 0.6, u));
          walkAt(walkS, ronin.position);
          walkAt(Math.min(1, walkS + 0.01), P);
          ronin.rotation.y = Math.atan2(-(P.x - ronin.position.x), -(P.z - ronin.position.z));
          ronin.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.06 - 0.12;
          ronin.rotation.z = Math.sin(bar * Math.PI) * 0.05;
          ronin.rotation.x = shot === 8 ? 0.15 : 0; // leaning into the climb
          if (shot === 9 && u > 0.8) ronin.visible = false; // inside
        }
        if (shot === 10) ronin.visible = false;
        prints.count = shot >= 7 ? Math.floor((shot === 10 ? 1 : walkS) * STEPS) : 0;

        // the door, the keeper in it; the far light breathes on the beat
        const open = shot === 9 ? smooth(0.15, 0.45, u) : shot === 10 ? 1 - smooth(0, 0.2, u) : 0;
        doorPivot.rotation.y = -open * 1.6;
        doorway.visible = open > 0.02;
        keeper.visible = open > 0.3;
        keeper.rotation.z = Math.sin(bar * Math.PI) * 0.03 * open;
        spill.material.opacity = open * (0.5 + 0.15 * beat);
        farLight.material.opacity = 0.6 + 0.4 * beat;
        farLight.scale.setScalar(5 * (1 + 0.25 * beat * heat));
        homeGlow.material.opacity = 0.6 + 0.3 * beat * heat;

        // the cab, the boots and the viewfinder ride with the camera when they are used
        cab.visible = feet.visible = finder.visible = false;
        const wipe = Math.abs(Math.sin(bar * Math.PI * 0.5));
        wipers.forEach((wp) => { wp.rotation.z = 0.15 + wipe * 1.6; });
        wheel.rotation.z = Math.sin(t * 0.5) * 0.12 + (shot === 3 ? Math.sin(t * 3) * 0.1 : 0);
        hands[1].position.y = 0.02 + beat * 0.02; // a thumb keeps time on the wheel
        hazard.visible = shot === 3 && n % 2 === 0;
        boots.forEach((b, k) => {
          const step = Math.sin((bar + k) * Math.PI);
          b.position.z = -0.75 - Math.max(0, step) * 0.2;
          b.position.y = -0.42 + Math.max(0, step) * 0.05;
        });

        // cameras: three or four framings a chapter, cut on the music
        let fov = 48, dolly = 1;
        truck.visible = true;
        const T = truck.position;
        const views = {
          0: [
            () => { fov = 48; camera.position.set(lerp(-14, -10, run.u), lerp(12, 10, run.u), 60); look.set(0, 18, -200); },
            () => { fov = 40; camera.position.set(2, 1.2, 50 - run.u * 4); look.set(-1, 1, 0); },
          ],
          1: [
            () => { fov = 40; camera.position.set(-22, 9, T.z + 14); look.set(-1.4, 1, T.z - 6); },
            () => { fov = 50; camera.position.set(-1.4, 3.2, T.z + 9); look.set(-1.4, 1.2, T.z - 10); },
            () => { fov = 44; camera.position.set(1.8, 0.6, T.z - 14); look.set(-1.4, 1, T.z); },
            () => { fov = 68; cab.visible = true; camera.position.set(-1.8 + px * 0.04, 1.55 + py * -0.02, T.z); look.set(-1.6, 1.1, T.z - 30); },
          ],
          2: [
            () => { fov = 68; cab.visible = true; camera.position.set(-1.8 + px * 0.04, 1.55 + py * -0.02, T.z); look.set(-1.6 + Math.sin(t * 0.3) * 0.6, 1.1, T.z - 30); },
            () => { fov = 50; camera.position.set(-1.4 + Math.sin(t * 0.4) * 8, 26, T.z + 10); look.set(-1.4, 0, T.z - 8); },
            () => { fov = 40; camera.position.set(4.2, 0.9, T.z - 1); look.set(-1.4, 0.8, T.z + 1.5); },
          ],
          3: [
            () => { fov = 68; cab.visible = true; camera.position.set(-1.8 + Math.sin(t * 7) * 0.02, 1.55, T.z); look.set(-1.6 + Math.sin(t * 2) * 0.8, 1.1, T.z - 30); },
            () => { fov = 50; camera.position.set(-0.6, 2, T.z + 6.5); look.set(-1.4, 1, T.z - 4); },
            () => { fov = 46; camera.position.set(-5, 1.2, T.z - 3); look.set(-1.4, 1.1, T.z + 1); },
          ],
          4: [
            () => { fov = 44; camera.position.set(OVER.x - 5.6, 2.1, OVER.z + 6); look.set(150, 2, -470); },
            () => { fov = 14; camera.position.set(OVER.x, 1.6, OVER.z); look.set(150, 4 + Math.sin(t * 0.2), -470); },
            () => { fov = 62; camera.position.set(OVER.x - 3, 2.5, OVER.z + 1.5); look.set(90, 110, -600); },
          ],
          5: [
            () => { fov = 40; camera.position.set(OVER.x - 3, 1.9, OVER.z + 3.4); look.set(OVER.x + 2, 1.3, OVER.z - 0.4); },
            () => { fov = 18; finder.visible = true; ronin.visible = false; dolly = 0; finder.scale.set(Math.tan(0.157) / Math.tan(0.297), Math.tan(0.157) / Math.tan(0.297), 1); camera.position.set(OVER.x, 1.45, OVER.z); look.set(150 + Math.sin(t * 0.5) * 16, 3 + Math.sin(t * 0.7) * 4, -470); },
            () => { fov = 38; camera.position.set(OVER.x + 3.5, 1.4, OVER.z - 1.2); look.set(OVER.x, 1.4, OVER.z); },
          ],
          6: [
            () => { fov = 42; camera.position.copy(PARK).add(V.set(6, 1.8, 5)); look.copy(PARK).add(V.set(1.5, 1, 0.5)); },
            () => { fov = 36; camera.position.copy(PARK).add(V.set(4.4, 1.2, -1.8)); look.copy(ronin.position).setY(1.1); },
            () => { fov = 50; camera.position.copy(PARK).add(V.set(-4, 3, 9)); look.copy(WALK[1]); },
          ],
          7: [
            () => { fov = 50; camera.position.copy(ronin.position).add(V.set(-3, 2.2, 5.5)); look.copy(HOUSE).setY(2); },
            () => {
              fov = 62; feet.visible = true; ronin.visible = false;
              camera.position.copy(ronin.position).setY(ronin.position.y + 1.6 + bob * 0.04);
              look.copy(HOUSE).setY(1.2 + Math.sin(bar * Math.PI) * 0.15);
            },
            () => { fov = 55; camera.position.set(WALK[0].x - 20, 14, WALK[0].z + 10); look.copy(ronin.position); },
            () => { fov = 40; camera.position.copy(ronin.position).add(V.set(5, 1.2, -1)); look.copy(ronin.position).setY(ronin.position.y + 1.2); },
          ],
          8: [
            () => { fov = 44; camera.position.copy(ronin.position).add(V.set(2, -0.2, -4)); look.copy(ronin.position).setY(ronin.position.y + 2.6); },
            () => {
              fov = 66; feet.visible = true; ronin.visible = false;
              camera.position.copy(ronin.position).setY(ronin.position.y + 1.6 + bob * 0.06);
              look.copy(HOUSE).setY(2 + Math.sin(bar * Math.PI) * 0.3);
            },
            () => { fov = 52; camera.position.copy(ronin.position).add(V.set(-8, 4, 7)); look.copy(ronin.position).setY(ronin.position.y + 1); },
            () => { fov = 30; camera.position.copy(HOUSE).add(V.set(-2, 2.4, 9)); look.copy(ronin.position).setY(ronin.position.y + 1); },
          ],
          9: [
            () => { fov = 50; camera.position.set(HOUSE.x - 6, 2, HOUSE.z + 12); look.set(HOUSE.x, 1.8, HOUSE.z); },
            () => { fov = 40; camera.position.copy(doorStep).add(V.set(-1.5, 1.6, 4.5)); look.copy(doorStep).setY(1.3); },
            () => {
              // from inside the doorway, looking out at the ronin coming in
              fov = 52; keeper.visible = false;
              camera.position.copy(doorStep).add(V.set(0.45, 1.5, -2.2)); look.copy(ronin.position).setY(1.3 + ronin.position.y);
            },
            () => {
              fov = 62; feet.visible = true; ronin.visible = false;
              camera.position.copy(ronin.position).setY(ronin.position.y + 1.6 + bob * 0.04); look.copy(doorStep).add(V.set(0.6, 1.2, -1.5));
            },
          ],
          10: [
            () => { fov = 40; camera.position.copy(HOUSE).add(V.set(2, 1.8, 7)); look.copy(HOUSE).add(V.set(0.5, 1.9, 0)); },
            () => { fov = 50; camera.position.copy(HOUSE).add(V.set(lerp(-8, -30, run.u), lerp(3, 14, run.u), lerp(14, 40, run.u))); look.copy(HOUSE).setY(2); },
            () => { fov = 40; camera.position.copy(PARK).add(V.set(5 + Math.sin(t * 0.25) * 4, 1.6, 6)); look.copy(PARK).setY(1); },
            () => { fov = 16; camera.position.set(OVER.x, 1.6, OVER.z); look.set(150, 3, -470); },
          ],
        }[shot];
        views[v % views.length]();
        if (cab.visible || feet.visible) { dolly = 0; truck.visible = !cab.visible; }
        // every framing creeps in (or out) while it holds, so nothing sits still
        V.subVectors(look, camera.position);
        camera.position.addScaledVector(V, (v % 2 ? run.u - 0.5 : 0.5 - run.u) * 0.12 * dolly);
        camera.position.y += Math.sin(t * 0.8) * 0.03 + beat * 0.025 * heat * E;
        camera.position.x += Math.sin(t * 0.45) * 0.06;
        camera.fov = fov * (1 - 0.03 * down * heat * E) * (1 + 0.04 * (1 - run.u));
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // snow falls in a box around the camera; it rushes in the headlights and the storm
        const c = camera.position, rush = shot >= 1 && shot <= 3 ? (shot === 3 ? 2.2 : 1) : 0;
        const gust = 1 + 0.6 * beat * heat;
        snow.material.size = shot === 3 ? 0.2 : 0.14;
        for (let i = 0; i < S; i++) {
          const fall = t * (0.8 + rnd(i, 3) * 0.6) * gust;
          const y = 12 - ((rnd(i, 2) * 14 + fall) % 14);
          const z = ((rnd(i, 4) * 40 + t * 18 * rush) % 40) - 30;
          snowPos[i * 3] = c.x + (rnd(i, 1) - 0.5) * 30 + Math.sin(t * 0.7 + i) * 0.3 + storm * Math.sin(t * 2 + i) * 2;
          snowPos[i * 3 + 1] = c.y - 6 + y;
          snowPos[i * 3 + 2] = c.z + z;
        }
        snowGeo.attributes.position.needsUpdate = true;

        // editing: a dip to ink at each chapter; a soft warm flash on climax phrases
        const beatP = 60 / bpm / len;
        const into = shot > 0 ? clamp((p - MARKS[shot]) / (beatP * 1.2)) : 1;
        let wa = (1 - into) * 0.9, wc = 0x0b0b0c;
        if (shot === 9 && n % 16 === 0) { wa = Math.max(wa, 0.35 * down); wc = 0xffcf8a; }
        if (shot === 3 && n % 8 === 0) { wa = Math.max(wa, 0.3 * down); wc = 0xe5e6ef; } // a gust whites the glass
        wash.material.color.setHex(wc);
        wash.material.opacity = wa;
        wash.visible = wa > 0.01;
      },
    };
  },
};
