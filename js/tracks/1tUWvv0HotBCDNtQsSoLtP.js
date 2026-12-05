// Iceland — euphoric, weightless movement in cold clean air.
// STYLE: aurora 3D. A dark ice plain under moving curtains of green and
// violet light that brighten on every beat and ripple on every bar; the camera
// whips to a new angle at each phrase.
// STORY: a night drive north on an ice road while the sky begins to move. The
// ronin parks with the tailgate to the aurora, steps out, tries to photograph
// it, and starts, shyly, to dance. A squall blows in and the sky goes out;
// they keep moving through it, and the light comes back brighter than before,
// until breathing out splits them into red and cyan ghosts. They lie back on
// the ice under it, then drive on toward the dawn.
//   0 the ice plain, a faint glow (title)    1 the road north (driver's seat)
//   2 the sky begins to move                 3 parked; stepping out, tailgate up
//   4 trying to photograph it                5 a first shy dance
//   6 the squall: snow, the sky goes out     7 dancing through it; the light returns
//   8 CLIMAX: red and cyan ghosts            9 lying back on the ice
//  10 driving on into a pale dawn
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.82, 0.9];
const CAD = [16, 16, 16, 16, 8, 8, 8, 8, 4, 16, 16];

export default {
  kind: '3d',
  look: { fg: '#effcff', accent: '#7dffc8', scrim: '#061018' },
  style: { overlay: 'grain', type: 'sans', kick: 0.6 },
  bloom: { strength: 0.45, radius: 0.55, threshold: 0.55 },
  acts: [
    { at: 0.05, until: 0.135, text: 'North until the road turns white.' },
    { at: 0.14, until: 0.225, text: 'The sky starts moving before you stop.' },
    { at: 0.23, until: 0.315, text: 'Engine off. Tailgate up. Step out into it.' },
    { at: 0.32, until: 0.405, text: 'Try to keep it. It will not hold still.' },
    { at: 0.41, until: 0.495, text: 'Nobody out here is watching. Move anyway.' },
    { at: 0.5, until: 0.585, text: 'Then the wind comes, and the sky goes out.' },
    { at: 0.59, until: 0.675, text: 'Keep moving. It comes back brighter.' },
    { at: 0.68, until: 0.815, text: 'Breathe out and you come apart, then back together.' },
    { at: 0.82, until: 0.895, text: 'Lie back on the ice. Let it pour over you.' },
    { at: 0.9, until: 0.985, text: 'Keep driving. The light comes with you.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040a12');
    scene.fog = new THREE.Fog('#071420', 40, 420);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 2000);
    scene.add(camera);
    const NIGHT = new THREE.Color('#040a12'), DAWN = new THREE.Color('#8fb2c4'), SQUALL = new THREE.Color('#5d7286');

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
    // reflector posts along the road: they tick past the camera like a metronome
    const postMat = new THREE.MeshBasicMaterial({ color: '#ff6a5a' });
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.9, 0.12), postMat, 400);
    const d = new THREE.Object3D();
    for (let i = 0; i < 400; i++) {
      const z = 300 - Math.floor(i / 2) * 4;
      // no posts where the SUV parks
      d.position.set(i % 2 ? 3.2 : -3.2, z < -85 && z > -175 ? -5 : 0.45, z);
      d.updateMatrix();
      posts.setMatrixAt(i, d.matrix);
    }
    scene.add(posts);
    const peaks = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), new THREE.MeshLambertMaterial({ color: '#7c9aab', flatShading: true }), 60);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU + rnd(i, 3) * 0.1, r = 330 + rnd(i, 4) * 60, s = 30 + rnd(i, 5) * 60;
      d.position.set(Math.cos(a) * r, s * 0.4, Math.sin(a) * r);
      d.scale.set(s * 1.6, s, s * 1.6);
      d.rotation.set(0, rnd(i, 6) * 3, 0);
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
    // breath: a pale puff in front of the face on the out-breath
    const breathPuff = kit.glow(THREE, '#dff6ff', 0.9);
    scene.add(breathPuff);

    // snow for the squall: one box of flakes, carried along with the camera
    const SN = 1400, snowBase = new Float32Array(SN * 3), snowPos = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) snowBase.set([rnd(i, 31) * 40, rnd(i, 32) * 20, rnd(i, 33) * 40], i * 3);
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#eef8ff', size: 0.2, transparent: true, opacity: 0.85, depthWrite: false }));
    snow.frustumCulled = false;
    scene.add(snow);

    // the driver's seat, carried by the camera: dash, wheel, pillars, roof edge
    const cab = new THREE.Group();
    const cabMat = new THREE.MeshBasicMaterial({ color: '#05090d', fog: false });
    const box = (grp, w, h, dd, x, y, z, mat = cabMat) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), mat);
      b.position.set(x, y, z);
      grp.add(b);
      return b;
    };
    box(cab, 3.2, 0.5, 0.9, 0, -0.78, -1.1);
    box(cab, 3.2, 0.25, 1.6, 0, 0.72, -0.9);
    for (const sx of [-1, 1]) box(cab, 0.14, 1.8, 0.14, sx * 1.15, 0, -1.25).rotation.z = sx * -0.25;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), cabMat);
    wheel.position.set(-0.32, -0.46, -0.72);
    wheel.rotation.x = -0.45;
    cab.add(wheel);
    wheel.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.03), cabMat));
    // gloved hands on the wheel at ten and two
    const gloveMat = new THREE.MeshBasicMaterial({ color: '#1a2a36', fog: false });
    const hands = [];
    for (const sd of [-1, 1]) {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), gloveMat);
      hnd.scale.set(1.2, 0.8, 1);
      hnd.position.set(sd * 0.24, 0.14, 0);
      wheel.add(hnd);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 8), cabMat);
      sleeve.position.set(sd * 0.1, -0.25, 0.25);
      sleeve.rotation.set(0.9, 0, sd * 0.5);
      hnd.add(sleeve);
      hands.push(hnd);
    }
    const gauge = kit.glow(THREE, '#7dffc8', 0.12);
    gauge.position.set(-0.32, -0.52, -0.95);
    cab.add(gauge);
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(5, 26), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
    lamp.rotation.x = -Math.PI / 2;
    lamp.position.set(0, -1.5, -15);
    cab.add(lamp);
    camera.add(cab);

    // out of the open tailgate: the gate above, the bumper below, two boots swinging
    const gateView = new THREE.Group();
    box(gateView, 3, 0.5, 0.1, 0, 0.62, -1);
    box(gateView, 3, 0.4, 0.1, 0, -0.62, -1);
    for (const sx of [-1, 1]) box(gateView, 0.5, 2, 0.1, sx * 1.12, 0, -1);
    const boots = [];
    for (const sx of [-1, 1]) boots.push(box(gateView, 0.13, 0.3, 0.13, sx * 0.16, -0.52, -0.9, gloveMat));
    camera.add(gateView);

    // the viewfinder: a dark mask with bright corner marks
    const finder = new THREE.Group();
    const maskMat = new THREE.MeshBasicMaterial({ color: '#020406', transparent: true, opacity: 0.85, fog: false });
    box(finder, 3, 0.4, 0.01, 0, 0.6, -1, maskMat);
    box(finder, 3, 0.4, 0.01, 0, -0.6, -1, maskMat);
    for (const sx of [-1, 1]) box(finder, 0.8, 1, 0.01, sx * 1.1, 0, -1, maskMat);
    const markMat = new THREE.MeshBasicMaterial({ color: '#effcff', fog: false });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      box(finder, 0.1, 0.008, 0.01, sx * 0.65, sy * 0.4, -0.99, markMat);
      box(finder, 0.008, 0.1, 0.01, sx * 0.7, sy * 0.35, -0.99, markMat);
    }
    const focus = new THREE.Group();
    for (const [x, y, w, h] of [[0, 0.04, 0.08, 0.006], [0, -0.04, 0.08, 0.006], [0.04, 0, 0.006, 0.08], [-0.04, 0, 0.006, 0.08]]) box(focus, w, h, 0.01, x, y, -0.99, markMat);
    finder.add(focus);
    camera.add(finder);

    // first person feet: two boots at the bottom of the view, stepping
    const feetView = new THREE.Group();
    const feet = [];
    for (const sx of [-1, 1]) feet.push(box(feetView, 0.16, 0.1, 0.34, sx * 0.17, -0.3, -0.75, gloveMat));
    const hem = box(feetView, 1.4, 0.06, 0.05, 0, -0.33, -0.62);
    camera.add(feetView);

    const look = new THREE.Vector3(), PARK = -120, R = new THREE.Vector3(-6, 0, PARK - 4);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, pu } = f;
        const px = f.px || 0, py = f.py || 0, en = f.energy ?? 0.7;
        const { i: ch, u } = cut(p, MARKS);
        const E = every(f, CAD[ch]);
        let a = E.i % 4;
        if (ch === 7 && u > 0.5) a = every(f, 4).i % 4;
        const bob = Math.abs(Math.sin(Math.PI * bar));

        // how strong the sky is through the story
        const sky = [0.2, 0.3, lerp(0.4, 0.8, u), 0.85, 0.9, 0.95, lerp(0.6, 0.08, smooth(0, 0.3, u)), lerp(0.3, 1.2, smooth(0, 0.6, u)), 1.25, 0.9, lerp(0.6, 0.15, u)][ch];
        const pulse = sky * (1 + 0.25 * beat * en + 0.35 * down * en);
        curtains.forEach((c, k) => {
          const pos = c.geometry.attributes.position, base = c.userData.base;
          // a ripple runs along the folds from each downbeat
          const rip = down * 10 * (ch >= 7 && ch <= 8 ? 1.5 : 1);
          for (let i = 0; i < pos.count; i++) {
            const x = base[i * 3], top = base[i * 3 + 1] > 0 ? 1 : 0;
            pos.array[i * 3 + 2] = Math.sin(x * 0.012 + t * 0.35 + k) * 40 + Math.sin(x * 0.03 - t * 0.6) * 12 * (0.5 + top) + Math.sin(x * 0.05 - bar * 1.5) * rip;
            pos.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(x * 0.02 + t * 0.5 + k * 2) * 8 * top;
          }
          pos.needsUpdate = true;
          c.material.opacity = Math.min(0.6, pulse * (0.2 + 0.08 * Math.sin(t * 0.8 + k * 1.7)));
        });
        const dawn = ch === 10 ? u : 0, squall = ch === 6 ? smooth(0, 0.25, u) : ch === 7 ? 1 - smooth(0, 0.5, u) : 0;
        scene.background.copy(NIGHT).lerp(DAWN, dawn * 0.6).lerp(SQUALL, squall * 0.55);
        scene.fog.color.copy(scene.background);
        scene.fog.near = lerp(40, 2, squall);
        scene.fog.far = lerp(420, 45, squall);
        starPts.material.opacity = (1 - dawn) * (1 - squall) * (0.75 + 0.25 * beat);
        hemi.intensity = 0.45 + 0.25 * sky + dawn * 0.8 + squall * 0.3;

        // the SUV: arriving along the road, parked tail to the sky, then away at dawn
        const driving = ch <= 2 || ch === 10;
        let z = PARK, ry = Math.PI;
        if (ch <= 2) { z = lerp(260, PARK + 6, smooth(0.0, 0.23, p)); ry = 0; }
        if (ch === 10) { z = lerp(PARK, PARK - 160, smooth(0.05, 1, u)); ry = 0; }
        truck.position.set(1.2, driving ? bob * 0.03 : 0, z);
        truck.rotation.y = ry;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 9 : 0; });
        truck.userData.gate.rotation.x = ch >= 3 && ch <= 9 ? (ch === 3 ? 1.15 * smooth(0, 0.3, u) : 1.15) : 0;
        beam.visible = driving;
        const T = truck.position;

        // the ronin
        ronin.visible = ch >= 3 && ch <= 9;
        ronin.rotation.set(0, Math.PI, 0);
        ronin.position.copy(R);
        if (ch === 3) {
          // stepping out from the tailgate onto the ice: a step on every beat
          const walk = smooth(0.15, 0.85, u);
          ronin.position.set(lerp(T.x, R.x, walk), bob * 0.06 * (walk > 0 && walk < 1 ? 1 : 0), lerp(T.z - 3, R.z, walk));
          ronin.rotation.z = Math.sin(bar * Math.PI) * 0.05;
        }
        let flash = 0;
        if (ch === 4) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = ch === 4;
        if (ch === 5) kit.dance3d(ronin, bar / 2, Math.PI);
        if (ch === 6) {
          // bent into the wind, trudging in place
          ronin.rotation.x = -0.25;
          ronin.position.y = bob * 0.04;
          ronin.rotation.z = Math.sin(bar * Math.PI) * 0.06;
        }
        if (ch === 7 || ch === 8) kit.dance3d(ronin, bar, Math.PI);
        if (ch === 9) {
          ronin.rotation.set(-Math.PI / 2, Math.PI, 0);
          ronin.position.set(R.x, 0.15, R.z + 0.8);
        }
        moon.intensity = 0.6 + flash * 1.5;
        // breathing out: the ghosts drift apart on the out-breath (two bars long) and fold back in
        const breath = ch === 8 ? 0.5 - 0.5 * Math.cos((bar / 8) * TAU) : 0;
        for (const [g, side] of [[red, -1], [cyan, 1]]) {
          g.visible = ch === 8;
          g.position.copy(ronin.position);
          g.position.x += side * breath * 1.1;
          g.position.y += breath * 0.2;
          g.rotation.copy(ronin.rotation);
        }
        breathPuff.visible = ch >= 3 && ch <= 8 && ch !== 6;
        const out = Math.max(0, Math.sin((bar / 4) * TAU));
        breathPuff.position.set(ronin.position.x, ronin.position.y + 1.45, ronin.position.z - 0.4 - out * 0.4);
        breathPuff.material.opacity = out * 0.5;

        // overlays carried by the camera
        cab.visible = (ch === 1 && a === 0) || (ch === 2 && a === 0) || (ch === 10 && a === 0);
        gateView.visible = (ch === 3 && a === 1) || (ch === 9 && a === 2);
        finder.visible = ch === 4 && a === 1;
        feetView.visible = (ch === 5 && a === 1) || (ch === 6 && a === 1) || (ch === 7 && a === 1);
        wheel.rotation.z = Math.sin(t * 0.7) * 0.12;
        hands.forEach((hnd, k) => { hnd.position.y = 0.14 + (k ? (1 - beat) * bob * 0.02 : 0); });
        boots.forEach((b, k) => { b.position.z = -0.9 + Math.sin(bar * Math.PI + k * Math.PI) * 0.06; b.rotation.x = Math.sin(bar * Math.PI + k * Math.PI) * 0.4; });
        feet.forEach((b, k) => {
          const st = Math.sin(bar * Math.PI + k * Math.PI);
          b.position.set((k ? 1 : -1) * 0.17 + (ch !== 6 ? st * 0.04 : 0), -0.3 + Math.max(0, st) * 0.05, -0.75 - st * 0.08);
        });
        hem.position.x = Math.sin(bar * Math.PI) * 0.03;
        focus.scale.setScalar(1 + (1 - beat) * 0.4);
        // when the camera rides inside the SUV, its body would block the view; the same for the ronin
        truck.visible = !(cab.visible || gateView.visible);
        const pov = finder.visible || feetView.visible || (ch === 8 && a === 3) || (ch === 9 && a === 1);
        if (pov) ronin.visible = red.visible = cyan.visible = breathPuff.visible = false;

        // ---- cameras ----
        camera.up.set(0, 1, 0);
        let fov = 55;
        const Rp = ronin.position;
        if (ch === 0) {
          if (a % 2 === 0) { camera.position.set(-20 + t * 0.4, 5, 10); look.set(0, 60, -300); }
          else { camera.position.set(30, 2, -40 - t * 0.5); look.set(-40, 50, -260); fov = 45; }
        }
        if (ch === 1 || ch === 2 || ch === 10) {
          const up = ch === 2 ? 1 : 0;
          if (a === 0) {
            // eyes of the driver: the road ahead through the windscreen, the sky above
            camera.position.set(T.x - 0.35, 1.55 + bob * 0.015, T.z - 0.2);
            look.set(T.x - 0.35 + Math.sin(t * 0.7) * 0.6, 3 + py * 2 + up * 18, T.z - 40);
            fov = 70;
          } else if (a === 1) {
            // chase: low behind the SUV, the posts ticking past
            camera.position.set(T.x - 1.5, 2.4 + up, T.z + 9);
            look.set(T.x, 1.2 + up * 12, T.z - 20);
          } else if (a === 2) {
            // side on, tracking with it, low over the ice
            camera.position.set(T.x + 9, 0.8, T.z + 2);
            look.set(T.x - 2, 1.2 + up * 8, T.z - 4);
            fov = 50;
          } else {
            // from high: a small light crawling under the curtains
            camera.position.set(T.x + 40, 34, T.z + 36);
            look.set(T.x, 4, T.z - 30);
            fov = 40;
          }
        }
        if (ch === 3) {
          if (a === 0) { camera.position.set(-10, 1.4, PARK + 8); look.set(-1, 2, PARK - 6); }
          else if (a === 1) { camera.position.set(T.x, 1.35, T.z + 0.6); look.set(T.x, 3 + py, T.z - 30); fov = 60; }
          else if (a === 2) { camera.position.set(Rp.x + 1.2, 0.4, Rp.z + 2.4); look.set(Rp.x, 2.6, Rp.z - 1); fov = 45; }
          else { camera.position.set(-30, 22, PARK + 30); look.set(-2, 2, PARK - 8); fov = 40; }
        }
        if (ch === 4) {
          if (a === 0) { camera.position.set(Rp.x - 6, 1.2, Rp.z + 2); look.set(Rp.x, 1.6, Rp.z - 2); }
          else if (a === 1) {
            // through the viewfinder: a curtain framed, the frame drifting as hands try to hold it
            camera.position.set(Rp.x, 1.4, Rp.z);
            look.set(Rp.x + Math.sin(t * 0.4) * 30, 70 + Math.sin(t * 0.3) * 10, Rp.z - 200);
            fov = 32;
          } else if (a === 2) { camera.position.set(Rp.x + 0.6, 1.3, Rp.z - 2.6); look.set(Rp.x, 1.3, Rp.z); fov = 40; }
          else { camera.position.set(Rp.x + 1, 1.0, Rp.z + 3); look.set(Rp.x - 6, 25, Rp.z - 80); fov = 60; }
        }
        if (ch === 5 || ch === 7) {
          const spin = ch === 7 ? 0.35 : 0.15;
          if (a === 0) {
            const an = t * spin;
            camera.position.set(Rp.x + Math.sin(an) * 5, 0.35, Rp.z + Math.cos(an) * 5);
            look.set(Rp.x, 2.2, Rp.z);
          } else if (a === 1) {
            camera.position.set(Rp.x, 1.6, Rp.z);
            look.set(Rp.x + Math.sin(t * 0.3) * 3, 0.9, Rp.z - 6);
          } else if (a === 2) {
            camera.position.set(Rp.x - 2.5, 1.1, Rp.z - 3.2);
            look.set(Rp.x, 1.1, Rp.z);
            fov = 42;
          } else {
            camera.position.set(Rp.x + 14, 9, Rp.z + 10);
            look.set(Rp.x, 4, Rp.z - 20);
          }
        }
        if (ch === 6) {
          if (a === 0) { camera.position.set(Rp.x - 7, 1.3, Rp.z + 3); look.set(Rp.x, 1.3, Rp.z); }
          else if (a === 1) { camera.position.set(Rp.x, 1.6, Rp.z); look.set(Rp.x + 1, 0.6, Rp.z - 5); }
          else if (a === 2) { camera.position.set(Rp.x + 0.5, 1.6, Rp.z - 2.2); look.set(Rp.x, 1.2, Rp.z); fov = 40; }
          else { camera.position.set(T.x - 2, 1.2, T.z - 9); look.set(T.x, 1.2, T.z); fov = 50; }
        }
        if (ch === 8) {
          if (a === 0) {
            const an = bar * 0.25;
            camera.position.set(Rp.x + Math.sin(an) * 4.5, 0.3, Rp.z + Math.cos(an) * 4.5);
            look.set(Rp.x, 2.6, Rp.z);
            fov = 62;
          } else if (a === 1) { camera.position.set(Rp.x + 0.8, 0.5, Rp.z + 3.2); look.set(Rp.x, 2.4, Rp.z - 2); fov = 50; }
          else if (a === 2) {
            camera.position.set(Rp.x + 10 * Math.sin(t * 0.2), 9, Rp.z + 10);
            look.set(Rp.x, 1, Rp.z - 8);
            fov = 50;
          } else {
            // the ronin's own eyes, head thrown back, turning under it
            camera.position.set(Rp.x, 1.5, Rp.z);
            look.set(Rp.x + Math.sin(bar * 0.3) * 25, 28, Rp.z - 60);
            fov = 75;
          }
          fov *= 1 - 0.06 * down * en;
        }
        if (ch === 9) {
          if (a === 0) { camera.position.set(Rp.x, 9 - u * 2, Rp.z); look.set(Rp.x, 0, Rp.z - 0.01); camera.up.set(0, 0, -1); fov = 40; }
          else if (a === 1) {
            // lying on the ice: the sky straight up, slowly turning
            camera.position.set(Rp.x, 0.3, Rp.z + 0.8);
            look.set(Rp.x, 60, Rp.z - 90);
            camera.up.set(Math.sin(t * 0.08), 0, -Math.cos(t * 0.08));
            fov = 80;
          } else if (a === 2) { camera.position.set(T.x, 1.35, T.z + 0.6); look.set(T.x - 2, 2, T.z - 30); fov = 60; }
          else { camera.position.set(Rp.x - 5, 0.8, Rp.z + 0.2); look.set(Rp.x, 0.4, Rp.z + 0.2); fov = 45; }
        }

        // phrase changes: the camera whips round to the new angle
        const pb = pu * 16;
        if (pb < 0.6 && f.ph > 0) {
          const k = (1 - pb / 0.6) ** 2, dir = f.ph % 2 ? 1 : -1;
          const dx = look.x - camera.position.x, dz = look.z - camera.position.z, an = dir * k * 0.8;
          look.set(camera.position.x + dx * Math.cos(an) - dz * Math.sin(an), look.y, camera.position.z + dx * Math.sin(an) + dz * Math.cos(an));
        }
        // a slow hand-held drift, scaled to how far the camera stands from what it watches
        const dist = camera.position.distanceTo(look) * (pov || cab.visible || gateView.visible ? 0.004 : 0.05);
        camera.position.x += Math.sin(t * 0.41) * dist + px * 0.3;
        camera.position.y = Math.max(0.15, camera.position.y + Math.sin(t * 0.53) * dist * 0.4);
        camera.position.z += Math.cos(t * 0.37) * dist;
        // snow, wrapped round the camera, blowing sideways
        snow.visible = squall > 0.02;
        snow.material.opacity = 0.85 * squall;
        if (snow.visible) {
          const c = camera.position;
          for (let i = 0; i < SN; i++) {
            const x = (((snowBase[i * 3] + t * 14) % 40) + 40) % 40 - 20, y = (((snowBase[i * 3 + 1] - t * 3) % 20) + 20) % 20 - 4, zz = (((snowBase[i * 3 + 2] + t * 2) % 40) + 40) % 40 - 20;
            snowPos[i * 3] = c.x + x;
            snowPos[i * 3 + 1] = Math.max(0.02, c.y + y);
            snowPos[i * 3 + 2] = c.z + zz;
          }
        }

        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
