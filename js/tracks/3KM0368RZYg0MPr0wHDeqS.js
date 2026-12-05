// Mutombo — unhurried confidence; your own space, your own rules, a groove nobody can take.
// STYLE: a children's picture book painted in gouache, made 3D: soft round
// trees, flat colour, teal dusk, one amber lantern; no hard edges anywhere.
// STORY: the ronin drives into a clearing at dusk and makes camp. The open
// tailgate becomes a little lit room with curtains; the ronin looks out from
// it, photographs the first fireflies, rides out a gust that rocks the whole
// wood, then finds the groove: a foot taps, a head nods, and the ronin dances
// in the lantern light until the round trees themselves bounce along. Then
// sits beside the SUV as night settles: one warm room in the dark wood.
//   0 the wood at dusk (title)              1 driving into the clearing
//   2 gate up, lantern hung, curtains        3 POV from the tailgate; the reverse
//   4 fireflies, the camera, the viewfinder  5 the gust: trees lean, the lantern swings
//   6 a foot taps, a head nods               7 dancing in the lantern light
//   8 the whole wood bounces along (climax)  9 sitting by the SUV; from above
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.62, 0.72, 0.84];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];
const HEAT = [0.3, 0.4, 0.45, 0.45, 0.55, 0.7, 0.7, 0.9, 1, 0.4];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 0.99) - 0.004, text });

export default {
  kind: '3d',
  look: { fg: '#f6ead8', accent: '#ca8245', scrim: '#052735' },
  style: { fps: 12, overlay: 'paper', grade: 'saturate(1.1)', type: 'hand', kick: 0.5 },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.62 },
  acts: [
    act(1, 'Pick your spot. Make it yours.'),
    act(2, 'Lift the gate. Hang the light.'),
    act(3, 'A door that opens onto the whole wood.'),
    act(4, 'Catch the little lights while they are out.'),
    act(5, 'The wind leans on everything. The camp holds.'),
    act(6, 'Something in the dark is keeping time.'),
    act(7, 'Nobody gets to tell you how to move here.'),
    act(8, 'Even the trees cannot sit still.'),
    act(9, 'One small lit room, and it is enough.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    const FOG = new THREE.Color('#0e3a44'), FOG_N = new THREE.Color('#041a22');
    scene.fog = new THREE.Fog(FOG, 18, 90);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
    scene.add(camera);

    // the sky: a painted wash from teal overhead to amber at the treeline
    const skyGeo = new THREE.SphereGeometry(200, 24, 12);
    const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const TOP_D = new THREE.Color('#1b5566'), LOW_D = new THREE.Color('#e3a463'), TOP_N = new THREE.Color('#031620'), LOW_N = new THREE.Color('#0e3a44');
    const skyY = Array.from({ length: skyGeo.attributes.position.count }, (_, i) => smooth(-0.05, 0.6, skyGeo.attributes.position.getY(i) / 200));

    const starPos = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const a = rnd(i, 1) * TAU, e = 0.15 + rnd(i, 2) * 1.3;
      starPos.set([Math.cos(a) * Math.cos(e) * 180, Math.sin(e) * 180, Math.sin(a) * Math.cos(e) * 180], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#f6ead8', size: 2, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    const hemi = new THREE.HemisphereLight('#9fd0c8', '#20302a', 0.9);
    const sun = new THREE.DirectionalLight('#ffc27a', 0.8);
    sun.position.set(-30, 12, -40);
    scene.add(hemi, sun);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 48), new THREE.MeshLambertMaterial({ color: '#4d6b3c' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    for (let i = 0; i < 7; i++) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshLambertMaterial({ color: i % 2 ? '#3d5e3a' : '#58764a' }));
      const a = (i / 7) * TAU + 0.4;
      hill.position.set(Math.cos(a) * 70, -6, Math.sin(a) * 70);
      hill.scale.set(28, 14, 20);
      scene.add(hill);
    }

    // the SUV's way in: a pale track through the trees
    const ROT = 0.7;
    const back = new THREE.Vector3(Math.sin(ROT), 0, Math.cos(ROT)); // which way the tailgate faces
    const side = new THREE.Vector3(Math.cos(ROT), 0, -Math.sin(ROT));
    const at = (b, s, y = 0, out = new THREE.Vector3()) => out.copy(back).multiplyScalar(b).addScaledVector(side, s).setY(y);
    const track = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 60), new THREE.MeshLambertMaterial({ color: '#8a8a5c' }));
    track.rotation.x = -Math.PI / 2;
    track.rotation.z = ROT;
    track.position.copy(at(-30, 0, 0.02));
    scene.add(track);

    // round picture-book trees; they lean in the gust and bounce in the dance
    const T = 140;
    const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 2.4, 8), new THREE.MeshLambertMaterial({ color: '#59423d' }), T);
    const crownMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshLambertMaterial({ color: '#ffffff' }), T);
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const greens = ['#2f6b4f', '#3f7d4a', '#557f3b', '#2a5a4d', '#6b8a3e'];
    const trees = [];
    for (let i = 0; i < T; i++) {
      const a = rnd(i, 4) * TAU, r = 11 + rnd(i, 5) * 40, s = 0.8 + rnd(i, 6) * 1.2;
      let x = Math.cos(a) * r, z = Math.sin(a) * r;
      // keep the track clear
      const along = -(x * back.x + z * back.z), across = x * side.x + z * side.z;
      if (along > 6 && Math.abs(across) < 3) { x += side.x * 5 * Math.sign(across || 1); z += side.z * 5 * Math.sign(across || 1); }
      trees.push({ x, z, s, ph: rnd(i, 9) });
      dummy.position.set(x, 1.2 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);
      crownMesh.setColorAt(i, col.set(greens[i % greens.length]));
    }
    scene.add(trunkMesh, crownMesh);
    const placeCrowns = (hop, lean, t) => {
      for (let i = 0; i < T; i++) {
        const { x, z, s, ph } = trees[i];
        const sway = lean * (0.6 + 0.4 * Math.sin(t * 2.2 + ph * 6)) * s;
        dummy.position.set(x + sway * 0.5, 2.9 * s + hop * (0.5 + ph * 0.5) * s, z + sway * 0.3);
        dummy.scale.set(1.5 * s * (1 + hop * 0.06), 1.7 * s * (1 - hop * 0.05), 1.5 * s * (1 + hop * 0.06));
        dummy.updateMatrix();
        crownMesh.setMatrixAt(i, dummy.matrix);
      }
      crownMesh.instanceMatrix.needsUpdate = true;
    };

    const truck = kit.suv3d(THREE, { paint: '#a05d3d', glass: '#382c32', lights: true, head: '#ffe2a8', tail: '#ff5a3a' });
    truck.rotation.y = ROT;
    scene.add(truck);
    const truckLights = [];
    truck.traverse((o) => { if (o.isSprite) truckLights.push(o); });

    const curtains = [-1, 1].map((d) => {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), new THREE.MeshLambertMaterial({ color: '#2f7a5a', side: THREE.DoubleSide }));
      truck.add(c);
      c.position.set(d * 0.52, 1.52, 2.34);
      return c;
    });
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd59a' }));
    const halo = kit.glow(THREE, '#ffb15a', 2.4);
    const lamp = new THREE.PointLight('#ffb15a', 0, 14, 1.6);
    scene.add(lantern, halo, lamp);

    const ronin = kit.walker3d(THREE, '#2b1f24');
    scene.add(ronin);
    const boots = new THREE.Group();
    const bootL = [];
    for (const d of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.3), new THREE.MeshLambertMaterial({ color: '#2b1f24' }));
      b.position.set(d * 0.13, 0, 0);
      boots.add(b);
      bootL.push(b);
    }
    scene.add(boots);
    const M = 40, mothPos = new Float32Array(M * 3);
    const mothGeo = new THREE.BufferGeometry();
    mothGeo.setAttribute('position', new THREE.BufferAttribute(mothPos, 3));
    const moths = new THREE.Points(mothGeo, new THREE.PointsMaterial({ color: '#ffe6b8', size: 0.07, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(moths);
    // fireflies across the clearing, blinking on the beat
    const FF = 90, ffPos = new Float32Array(FF * 3);
    const ffGeo = new THREE.BufferGeometry();
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    const flies = new THREE.Points(ffGeo, new THREE.PointsMaterial({ color: '#e8ff9a', size: 0.22, map: kit.dot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(flies);

    // the ronin's own view from the tailgate: curtains at either side, gate overhead
    const sill = new THREE.Group();
    for (const d of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.4), new THREE.MeshBasicMaterial({ color: '#1f5a44', side: THREE.DoubleSide }));
      c.position.set(d * 0.62, 0, -0.6);
      c.rotation.y = -d * 0.5;
      sill.add(c);
    }
    const gateEdge = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.35), new THREE.MeshBasicMaterial({ color: '#4a2a22' }));
    gateEdge.position.set(0, 0.42, -0.6);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.3), new THREE.MeshBasicMaterial({ color: '#6b3d2c' }));
    floor.position.set(0, -0.38, -0.6);
    sill.add(gateEdge, floor);
    camera.add(sill);
    // the viewfinder: dark edges and two corner marks
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#0a0d10', depthTest: false });
    for (const [x, y, sw, sh] of [[0, 0.22, 1, 0.12], [0, -0.22, 1, 0.12], [0.39, 0, 0.2, 0.6], [-0.39, 0, 0.2, 0.6]]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), fm);
      pl.position.set(x, y, -0.6);
      pl.renderOrder = 10;
      finder.add(pl);
    }
    const mark = new THREE.MeshBasicMaterial({ color: '#f6ead8', depthTest: false });
    for (const [x, y] of [[-0.25, 0.13], [0.25, -0.13], [0.25, 0.13], [-0.25, -0.13]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.005), mark), b = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.05), mark);
      a.position.set(x + Math.sign(-x) * 0.025, y, -0.59);
      b.position.set(x, y + Math.sign(-y) * 0.025, -0.59);
      a.renderOrder = b.renderOrder = 11;
      finder.add(a, b);
    }
    camera.add(finder);
    // a wash over the lens for dips and the soft flash on a phrase
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
    wash.position.z = -0.3;
    wash.renderOrder = 20;
    camera.add(wash);

    const look = new THREE.Vector3(), tmp = new THREE.Color(), low = new THREE.Color(), top = new THREE.Color(), L = new THREE.Vector3(), V = new THREE.Vector3(), C = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, n, down, px = 0, py = 0 } = f;
        const E = f.energy ?? 0.86;
        const { i: shot, u } = cut(p, MARKS);
        const run = every(f, CAD[shot]), heat = HEAT[shot], v = run.i, bob = bounce(f);
        const night = lerp(0.12, 1, smooth(0.04, 0.6, p));

        // sky and light go from dusk to night
        top.copy(TOP_D).lerp(TOP_N, night);
        low.copy(LOW_D).lerp(LOW_N, Math.min(1, night * 1.3));
        for (let i = 0; i < skyY.length; i++) {
          tmp.copy(low).lerp(top, skyY[i]);
          skyCol[i * 3] = tmp.r;
          skyCol[i * 3 + 1] = tmp.g;
          skyCol[i * 3 + 2] = tmp.b;
        }
        skyGeo.attributes.color.needsUpdate = true;
        stars.material.opacity = smooth(0.5, 1, night) * (shot === 8 ? 0.6 + 0.4 * beat : 1);
        hemi.intensity = lerp(0.9, 0.38, night);
        sun.intensity = lerp(0.8, 0, night);
        scene.fog.color.copy(FOG).lerp(FOG_N, night);

        // the trees: a lean in the gust, a hop on every beat in the climax
        const gust = shot === 5 ? (0.35 + 0.65 * Math.exp(-2 * (bar % 4))) * 0.8 : 0;
        const hop = shot === 8 ? (1 - bob) * 0.5 * E : shot === 7 ? (1 - bob) * 0.12 : 0;
        placeCrowns(hop, gust, t);

        // the SUV drives in during the first two chapters
        const arrive = shot === 0 ? 0 : shot === 1 ? smooth(0, 0.6, u) : 1;
        at(lerp(-28, 0, arrive), 0, 0, truck.position);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = -lerp(-28, 0, arrive) * 2.2; });
        truck.position.y = arrive < 1 ? Math.abs(Math.sin(t * 7)) * 0.03 : 0;
        truckLights.forEach((s) => { s.visible = arrive < 1 || shot === 9; });

        // the camp: gate up, curtains, lantern
        const open = shot < 2 ? 0 : shot === 2 ? smooth(0, 0.25, u) : 1;
        truck.userData.gate.rotation.x = 1.2 * open;
        const blow = gust * 0.8;
        curtains.forEach((c, k) => {
          c.visible = open > 0.5;
          c.rotation.y = Math.sin(t * 0.9 + k * 2) * 0.12 + blow * (k ? 1 : -1);
          c.position.x = (k ? 1 : -1) * (0.52 + 0.08 * Math.sin(t * 0.6 + k));
        });
        const lit = shot < 2 ? 0 : shot === 2 ? smooth(0.3, 0.5, u) : 1;
        at(3.1, 0, 2.15, L);
        const swing = Math.sin(t * 1.3) * 0.03 + gust * Math.sin(bar * Math.PI * 0.5) * 0.35 + (shot >= 6 ? Math.sin(bar * Math.PI) * 0.06 : 0);
        lantern.position.copy(L).addScaledVector(side, swing);
        halo.position.copy(lantern.position);
        lamp.position.copy(lantern.position);
        lantern.visible = halo.visible = lit > 0.05;
        const pulse = 0.2 + 0.5 * heat * E;
        lamp.intensity = lit * (2.2 + pulse * beat) * (0.6 + night * 0.6);
        halo.material.opacity = lit * (0.65 + 0.3 * beat * heat);
        halo.scale.setScalar(2.4 * (1 + 0.15 * beat * heat));

        // the ronin
        ronin.visible = true;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        if (shot <= 1) {
          ronin.visible = shot === 1 && u > 0.65;
          at(0.2, 1.6 + smooth(0.65, 1, u) * 1.2, 0, ronin.position);
          ronin.position.y = (1 - bob) * 0.04;
          ronin.rotation.y = ROT + Math.PI / 2;
        }
        if (shot === 2) {
          at(3.6, 0.4 + Math.sin(bar * Math.PI * 0.25) * 0.4, (1 - bob) * 0.04, ronin.position);
          ronin.rotation.y = ROT + Math.sin(t * 0.5) * 0.4;
        }
        if (shot === 3 || shot === 6) {
          // sat on the tailgate floor, legs out
          at(2.55, shot === 6 ? 0.1 : 0.35, 0.45, ronin.position);
          ronin.position.y += (shot === 6 ? (1 - bob) * 0.05 : 0);
          ronin.rotation.y = ROT + Math.PI;
          ronin.rotation.x = shot === 6 ? Math.sin(bar * Math.PI) * 0.08 : 0; // nodding
          ronin.scale.set(1, 0.72, 1);
        }
        if (shot === 4) {
          at(7, -1.5, 0, ronin.position);
          ronin.rotation.y = ROT + Math.PI + 0.6;
          kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = true;
        }
        if (shot === 5) {
          // steadying the lantern, braced against the wind
          at(3.5, 0.5, 0, ronin.position);
          ronin.rotation.y = ROT;
          ronin.rotation.z = -gust * 0.15;
        }
        if (shot === 7 || shot === 8) {
          at(5.2, 0.2, 0, ronin.position);
          kit.dance3d(ronin, bar, ROT);
          if (shot === 8) ronin.position.y += (1 - bob) * 0.12 * E;
        }
        if (shot === 9) {
          at(2.2, 1.9, -0.05, ronin.position);
          ronin.rotation.y = ROT + Math.PI;
          ronin.rotation.x = Math.sin(bar * Math.PI) * 0.03;
          ronin.scale.set(1, 0.75, 1);
        }

        // moths wheel about the lantern; fireflies blink across the clearing
        for (let i = 0; i < M; i++) {
          const a = t * (0.6 + rnd(i, 1)) + rnd(i, 2) * TAU, r = 0.3 + rnd(i, 3) * (1.2 + (shot >= 7 ? 0.6 * beat : 0));
          mothPos[i * 3] = L.x + Math.cos(a) * r;
          mothPos[i * 3 + 1] = L.y + Math.sin(t * 2 + i) * 0.4 - 0.3;
          mothPos[i * 3 + 2] = L.z + Math.sin(a) * r;
        }
        mothGeo.attributes.position.needsUpdate = true;
        moths.visible = lit > 0.5;
        const ffOn = shot >= 4 ? (shot === 9 ? 0.5 : 1) : smooth(0.6, 1, u) * (shot === 3 ? 1 : 0);
        for (let i = 0; i < FF; i++) {
          const a = rnd(i, 5) * TAU, r = 2 + rnd(i, 6) * 12;
          ffPos[i * 3] = Math.cos(a) * r + Math.sin(t * 0.4 + i) * 0.6 - gust * 2;
          ffPos[i * 3 + 1] = 0.4 + rnd(i, 7) * 2.5 + Math.sin(t * 0.7 + i * 1.7) * 0.3;
          ffPos[i * 3 + 2] = Math.sin(a) * r + Math.cos(t * 0.3 + i) * 0.6;
        }
        ffGeo.attributes.position.needsUpdate = true;
        flies.visible = ffOn > 0.02;
        flies.material.opacity = ffOn * (0.35 + 0.65 * beat);
        flies.material.size = 0.18 + 0.12 * beat;

        // cameras: three or four framings per chapter, cut on the music
        sill.visible = finder.visible = boots.visible = false;
        truck.visible = true;
        let fov = 46;
        const R = at(5.2, 0.2, 0, C); // the dance spot
        const views = {
          0: [
            () => { fov = 42; at(lerp(-19, -21, run.u), 3.5, 2.6, camera.position); at(-28, 0, 1.2, look); },
            () => { fov = 48; camera.position.set(lerp(20, 15, run.u), 8, lerp(18, 13, run.u)); look.set(0, 0.5, 0); },
          ],
          1: [
            () => { fov = 44; at(-6, -7, 1.6, camera.position); look.copy(truck.position).setY(1); },
            () => { fov = 55; V.copy(truck.position).addScaledVector(back, -6.5); camera.position.copy(V).setY(2.4); look.copy(truck.position).setY(1.2); },
            () => { fov = 48; V.copy(truck.position).addScaledVector(side, 3).addScaledVector(back, 1); camera.position.copy(V).setY(0.6); look.copy(truck.position).addScaledVector(back, -2).setY(0.6); },
          ],
          2: [
            () => { fov = 44; at(5.8, -3.2, 1.7, camera.position); at(2.6, 0, 1.6, look); },
            () => { fov = 38; at(4.4, 1.2, 1.8, camera.position); look.copy(L); },
            () => { fov = 50; at(9, 2.5, 2.4, camera.position); at(1.5, 0, 1.2, look); },
          ],
          3: [
            () => {
              fov = 62; sill.visible = boots.visible = true; truck.visible = false; ronin.visible = false;
              at(2.5, 0, 1.3, camera.position).add(V.set(px * 0.05, py * -0.03, 0));
              at(12, Math.sin(t * 0.2) * 1.5, 0.6, look);
              at(3.15, 0, 0.78 + Math.sin(bar * Math.PI) * 0.04, boots.position);
              boots.rotation.y = ROT;
              bootL[0].rotation.x = Math.sin(bar * Math.PI) * 0.4;
              bootL[1].rotation.x = -Math.sin(bar * Math.PI) * 0.4;
            },
            () => { fov = 42; at(6.5, -1.2, 1.2, camera.position); at(2.5, 0.3, 1.1, look); },
            () => { fov = 50; at(lerp(9, 6.5, run.u), lerp(4, 2, run.u), 2.6, camera.position); at(2, 0, 1, look); },
          ],
          4: [
            () => { fov = 44; at(9.5, -4.5, 1.4, camera.position); look.copy(ronin.position).setY(1.2); },
            () => {
              fov = 34; finder.visible = true; ronin.visible = false;
              V.copy(ronin.position).setY(1.35); camera.position.copy(V);
              look.set(Math.cos(t * 0.15) * 8, 1.4, Math.sin(t * 0.15) * 8 - 2);
            },
            () => { fov = 40; V.copy(ronin.position).addScaledVector(back, -2.2).addScaledVector(side, 0.8); camera.position.copy(V).setY(1.4); look.copy(ronin.position).addScaledVector(back, 6).setY(1.3); },
          ],
          5: [
            () => { fov = 52; at(7, -3, 2.2, camera.position); at(1.5, 0, 1.5, look); },
            () => { fov = 36; at(5.5, 1.5, 1.6, camera.position); look.copy(L); },
            () => { fov = 46; at(16, 6, 6, camera.position); look.set(0, 3, 0); },
          ],
          6: [
            () => { fov = 40; at(5.5, -1.5, 1, camera.position); at(2.5, 0, 0.8, look); },
            () => {
              // POV from the tailgate again: the boots tap on the beat now
              fov = 62; sill.visible = boots.visible = true; truck.visible = false; ronin.visible = false;
              at(2.5, 0, 1.3, camera.position);
              at(12, Math.sin(t * 0.25) * 2, 0.6, look);
              at(3.15, 0, 0.78, boots.position);
              boots.rotation.y = ROT;
              bootL[0].rotation.x = -0.7 * Math.exp(-6 * (bar % 1));
              bootL[1].rotation.x = -0.7 * Math.exp(-6 * ((bar + 0.5) % 1));
            },
            () => { fov = 38; at(4.5, 0.2, 2.2, camera.position); look.copy(L); },
            () => { fov = 52; at(10, -4, 2.5, camera.position); at(2, 0, 1.2, look); },
          ],
          7: [
            () => { const a = t * 0.35; fov = 48; camera.position.copy(R).addScaledVector(back, 3 + 1.2 * Math.cos(a)).addScaledVector(side, 3.4 * Math.sin(a)).setY(1.5); look.set(R.x, 1.1, R.z); },
            () => { fov = 40; V.copy(R).addScaledVector(back, 2.4); camera.position.copy(V).setY(0.35); look.copy(R).setY(1.4); },
            () => {
              // POV: own boots on the grass, stepping on every beat
              fov = 64; boots.visible = true; ronin.visible = false;
              boots.position.copy(R).addScaledVector(back, 0.3).setY(Math.abs(Math.sin(bar * Math.PI)) * 0.08); boots.rotation.y = ROT + Math.sin(bar * Math.PI * 0.5) * 0.4;
              bootL[0].position.z = Math.sin(bar * Math.PI) * 0.15; bootL[1].position.z = -Math.sin(bar * Math.PI) * 0.15;
              V.copy(R).addScaledVector(back, 0.85); camera.position.copy(V).setY(1.5); look.copy(R).addScaledVector(back, -2.2).setY(0.5);
            },
            () => { fov = 50; at(8.5, -3.5, 1.4, camera.position); look.copy(R).setY(1); },
          ],
          8: [
            () => { const a = t * 0.8; fov = 52; camera.position.copy(R).addScaledVector(back, 2.6 + 1 * Math.cos(a)).addScaledVector(side, 3 * Math.sin(a)).setY(1.3); look.set(R.x, 1.1, R.z); },
            () => { fov = 55; at(9.5, 4, 4.5, camera.position); at(-6, -2, 2.5, look); },
            () => { fov = 40; V.copy(R).addScaledVector(back, 2.6).addScaledVector(side, 1.2); camera.position.copy(V).setY(1.0); look.copy(R).setY(1.3); },
            () => { fov = 60; camera.position.copy(R).setY(17).addScaledVector(back, 7).addScaledVector(side, Math.sin(t * 0.3) * 3); look.copy(R).addScaledVector(back, -3); },
          ],
          9: [
            () => { fov = 40; at(8.5, 7, 1.8, camera.position); at(1.6, 0.6, 0.9, look); },
            () => { fov = 50; at(lerp(6, 22, run.u), lerp(2, 8, run.u), lerp(2, 14, run.u), camera.position); at(2, 0, 0.8, look); },
            () => { fov = 38; at(4.8, 4.6, 0.9, camera.position); at(2.2, 1.9, 0.8, look); },
          ],
        }[shot];
        views[v % views.length]();
        // the hand-held breath, a lift on the beat, a push on the downbeat
        camera.position.y += Math.sin(t * 0.9) * 0.04 + beat * 0.03 * heat * E;
        camera.position.x += Math.sin(t * 0.5) * 0.08;
        camera.fov = fov * (1 - 0.035 * down * heat * E) * (1 + 0.04 * (1 - run.u));
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // a dip to dark on each new chapter; a soft amber flash on climax phrases
        const beatP = 60 / (f.bpm || 83.5) / (f.len || 222);
        const into = shot > 0 ? clamp((p - MARKS[shot]) / (beatP * 1.2)) : 1;
        let wa = (1 - into) * 0.9, wc = 0x000000;
        if ((shot === 7 || shot === 8) && n % 16 === 0) { wa = Math.max(wa, 0.35 * down); wc = 0xffb15a; }
        wash.material.color.setHex(wc);
        wash.material.opacity = wa;
        wash.visible = wa > 0.01;
      },
    };
  },
};
