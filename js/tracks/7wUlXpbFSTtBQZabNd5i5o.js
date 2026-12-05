// Beam — looking inward until you find the way out.
// STYLE: luminous particle CG; nothing solid but the door, the car and the one who walks to it.
// STORY: a traveller lost inside their own head of stars finds the one lit doorway, goes through,
// and drives off into a sky full of other people's heads.
//   0 a hollow head of stars, far off (title)    1 inside: a traveller, small under their own thoughts
//   2 memories light up as they pass: the car, the camera, a dance
//   3 wandering in circles while the vault turns  4 the lights go out, one by one
//   5 across the dark, one blue door             6 running to it, each step lighting the next
//   7 at the threshold, pulled back              8 through it, hands into the light (climax)
//   9 outside: dancing beside the car under the moons (climax)
//   10 driving away; the head is one small sky among many
// Within each chapter the camera cuts on the music; every bar a wave of light climbs the vault.
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.6, 0.69, 0.78, 0.88];
const CAD = [16, 8, 8, 8, 8, 8, 4, 8, 4, 4, 16];

export default {
  kind: '3d',
  look: { fg: '#eaf8ff', accent: '#7fd8ff', scrim: '#06182a' },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.2 },
  style: { overlay: '', type: 'caps' },
  acts: [
    { at: 0.055, until: 0.135, text: 'Every light in here is something you once paid attention to.' },
    { at: 0.145, until: 0.225, text: 'The good days were kept here, like photographs.' },
    { at: 0.235, until: 0.315, text: 'It is easy to wander in here for years.' },
    { at: 0.325, until: 0.405, text: 'Then, one by one, the lights went out.' },
    { at: 0.415, until: 0.495, text: 'But there is always a door.' },
    { at: 0.505, until: 0.595, text: 'Every step lit the next one.' },
    { at: 0.605, until: 0.685, text: 'At the threshold, the old lights pulled them back.' },
    { at: 0.695, until: 0.775, text: 'Walk through it.' },
    { at: 0.785, until: 0.875, text: 'Outside, the air was enormous.' },
    { at: 0.885, until: 0.97, text: 'From out here it was only ever one small sky among others.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU, cut, every, clamp } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040b17');
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1600);
    scene.add(camera); // so the flash, hands and wheel ride with it (the player re-parents it to its rig)
    const dot = kit.dot(THREE);

    // the shell: a hollow head of stars, open on the side facing you
    const R = 30, N = 9000;
    const pos = new Float32Array(N * 3), base = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const tw = new Float32Array(N), ph = new Float32Array(N), key = new Float32Array(N);
    const palette = ['#135c7f', '#17799b', '#2399b2', '#2399b2', '#9fe8ff', '#7d6bff', '#dff6ff'].map((h) => new THREE.Color(h));
    for (let i = 0, n = 0; n < N; i++) {
      const y = rnd(i, 1) * 2 - 1, a = rnd(i, 2) * TAU, r = Math.sqrt(1 - y * y);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > 0.86) continue;
      const jaw = y < 0 ? 1 + y * 0.32 : 1;
      const th = 1 + (rnd(i, 3) - 0.5) * 0.12 - (rnd(i, 4) < 0.15 ? rnd(i, 5) * 0.5 : 0);
      pos.set([x * R * jaw * th, y * R * 1.22 * th, z * R * 1.08 * jaw * th], n * 3);
      const c = palette[Math.floor(rnd(i, 6) * palette.length)];
      base.set([c.r, c.g, c.b], n * 3);
      tw[n] = 0.6 + rnd(i, 7) * 2.2;
      ph[n] = rnd(i, 8) * TAU;
      key[n] = rnd(i, 9);
      n++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const shellMat = new THREE.PointsMaterial({
      size: 0.5, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const shell = new THREE.Points(geo, shellMat);
    shell.frustumCulled = false;
    scene.add(shell);
    // other people's heads, far off, sharing the same stars
    const others = [];
    const otherMat = new THREE.PointsMaterial({ size: 1.2, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    for (const [x, y, z, s] of [[-160, 40, -120, 0.5], [190, -30, -200, 0.6], [-90, -70, -320, 0.7], [120, 90, -420, 0.8], [-260, 10, -500, 0.9]]) {
      const o = new THREE.Points(geo, otherMat);
      o.position.set(x, y, z);
      o.scale.setScalar(s);
      o.frustumCulled = false;
      scene.add(o);
      others.push(o);
    }

    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(2600 * 3);
    for (let i = 0; i < 2600; i++) {
      const y = rnd(i, 11) * 2 - 1, a = rnd(i, 12) * TAU, r = Math.sqrt(1 - y * y);
      sp.set([Math.cos(a) * r * 700, y * 700, Math.sin(a) * r * 700], i * 3);
    }
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#bcd8ff', size: 2.2, map: dot, transparent: true, depthWrite: false }));
    scene.add(stars);

    const moonA = kit.glow(THREE, '#cfefff', 10), moonB = kit.glow(THREE, '#cfefff', 7);
    moonA.position.set(-75, 22, -40);
    moonB.position.set(82, -8, -30);
    scene.add(moonA, moonB);

    // the door, and someone standing in it
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.8), new THREE.MeshBasicMaterial({ color: '#2a6a8e', transparent: true }));
    const frameMat = new THREE.MeshBasicMaterial({ color: '#e9fbff', transparent: true });
    for (const [w2, h2, x2, y2] of [[2.36, 0.08, 0, 1.94], [0.08, 3.9, -1.14, 0], [0.08, 3.9, 1.14, 0]]) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), frameMat);
      bar.position.set(x2, y2, 0.01);
      door.add(bar);
    }
    const doorGlow = kit.glow(THREE, '#9fe8ff', 7);
    doorGlow.position.z = -0.3;
    const figure = kit.walker3d(THREE, 0x02060c);
    const skin = figure.children[0].material; // shared by hat, cloak and sword
    const lit = new THREE.Color('#4fa9d6'), shade = new THREE.Color('#24597a'), night = new THREE.Color('#2b6a8e');
    const halo = kit.glow(THREE, '#7fd8ff', 3.2);
    scene.add(door, doorGlow, figure, halo);
    // a path of lights from the traveller to the door
    const PN = 48;
    const pathGeo = new THREE.BufferGeometry();
    const pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3);
    for (let i = 0; i < PN; i++) pp.set([Math.sin(i * 1.7) * 0.25, -1.9, 1.5 + i * 0.6], i * 3);
    pathGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    pathGeo.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    const path = new THREE.Points(pathGeo, new THREE.PointsMaterial({ size: 0.3, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    path.frustumCulled = false;
    scene.add(path);

    // memories, drawn in light: the car, the camera, a dance
    const memCar = kit.suv3d(THREE, { paint: 0x1f86a8, glass: 0x9fe8ff, lights: false });
    const memCam = new THREE.Group();
    const camLight = new THREE.MeshBasicMaterial({ color: '#7fd8ff' });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 0.6), camLight);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 20), new THREE.MeshBasicMaterial({ color: '#dff6ff' }));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = 0.5;
    const finder = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), camLight);
    finder.position.y = 0.62;
    memCam.add(body, lens, finder);
    const memDance = kit.walker3d(THREE, 0x7fd8ff);
    const memGlow = kit.glow(THREE, '#9fe8ff', 9);
    const memories = [memCar, memCam, memDance];
    scene.add(memCar, memCam, memDance, memGlow);

    // outside: a rock to stand on, the real car with its lamps lit
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(7, 4, 1.4, 24), new THREE.MeshBasicMaterial({ color: '#06121f' }));
    rock.position.set(1, -2.6, 200);
    const car = kit.suv3d(THREE, { paint: 0x02060c, glass: 0x1b3a52, lights: true, head: 0xdff6ff });
    scene.add(rock, car);
    // a road of light the car drives off along, out among the other heads
    const RN = 160;
    const roadGeo = new THREE.BufferGeometry();
    const rp = new Float32Array(RN * 3);
    for (let i = 0; i < RN; i++) rp.set([(i % 2 ? 1.3 : -1.3) + 3, -1.9 + i * 0.05, 200 - i * 2.2], i * 3);
    roadGeo.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    const road = new THREE.Points(roadGeo, new THREE.PointsMaterial({ color: '#9fe8ff', size: 0.35, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    road.frustumCulled = false;
    scene.add(road);

    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({
      color: '#e9fbff', transparent: true, depthTest: false, opacity: 0,
    }));
    flash.position.z = -0.5;
    flash.renderOrder = 998;
    camera.add(flash);

    // the traveller's own hands, seen from their eyes
    const handMat = new THREE.MeshBasicMaterial({ color: '#02060c' });
    const box = (bw, bh, bd, x, y, z, mat = handMat) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      b.position.set(x, y, z);
      return b;
    };
    const hands = [-1, 1].map((side) => {
      const g = new THREE.Group();
      g.add(box(0.3, 0.26, 1.4, 0, -0.05, 0.72)); // sleeve
      g.add(box(0.34, 0.08, 0.4, 0, 0, -0.18)); // the back of the hand
      g.fingers = [0, 1, 2, 3].map((n) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * (-0.135 + n * 0.09), 0, -0.36);
        pivot.add(box(0.048, 0.055, 0.3 - Math.abs(n - 1.4) * 0.04, 0, 0, -0.14));
        g.add(pivot);
        return pivot;
      });
      const thumb = new THREE.Group();
      thumb.position.set(-side * 0.17, 0, -0.16);
      thumb.rotation.y = side * 0.5;
      thumb.add(box(0.065, 0.06, 0.2, 0, 0, -0.1));
      g.add(thumb);
      g.side = side;
      camera.add(g);
      return g;
    });
    // a steering wheel and dash for the drive out
    const wheel = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 32), handMat);
    const spoke = box(0.8, 0.05, 0.04, 0, 0, 0);
    wheel.add(rim, spoke);
    const dash = box(4, 0.5, 0.6, 0, -0.95, -1.3);
    camera.add(wheel, dash);

    const VIEWS = [
      ['far', 'skin'],
      ['low', 'vault', 'side', 'above'],
      ['memwide', 'memclose', 'memreach', 'memdetail'],
      ['spiral', 'low', 'lookaround', 'side'],
      ['above', 'face', 'vault', 'side'],
      ['doorwide', 'doorfp', 'face', 'doordetail'],
      ['runback', 'runside', 'runfp', 'runfront'],
      ['threshold', 'insilhouette', 'face', 'reverse'],
      ['reach', 'into', 'emerge', 'reach'],
      ['outwide', 'dancer', 'armsup', 'moonlow'],
      ['drivefp', 'drivewide', 'pullback'],
    ];

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const px = f.px || 0, py = f.py || 0;
        const en = 0.6 + 0.6 * (f.energy ?? 0.7);
        const down = f.down ?? 0;
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch];
        const E = every(f, cad);
        const b = f.bar - E.i * cad;
        const list = VIEWS[ch];
        const view = list[(E.i + ch) % list.length];
        const climax = ch === 8 || ch === 9;
        const out = ch >= 9;
        const step = Math.abs(Math.sin(bar * Math.PI)); // one step on each beat

        // the vault: breathes on the beat, a wave of light climbs it every bar
        const breathe = 1 + 0.015 * Math.sin(t * 0.6) + 0.014 * beat * en;
        shell.scale.setScalar(breathe);
        shell.rotation.y = ch === 3 ? t * 0.06 + Math.sin(t * 0.3) * 0.1 : Math.sin(t * 0.05) * 0.08;
        shellMat.size = (ch === 0 ? 0.45 : out ? 0.9 : 0.7) * (1 + 0.35 * beat * en);
        const waveY = lerp(-40, 40, (bar % 4) / 4);
        let dark = 0;
        if (ch === 4) dark = 0.15 + 0.75 * Math.floor(u * 32) / 32; // a little more goes out on each beat
        else if (ch === 5 || ch === 6) dark = 0.82;
        else if (ch === 7) dark = lerp(0.82, 0.55, u);
        const memHit = ch === 2 ? E.hit : 0;
        for (let i = 0; i < N; i++) {
          let v = 0.45 + 0.4 * Math.sin(t * tw[i] + ph[i]) + 0.4 * beat * en * (i % 7 === 0);
          const dy = pos[i * 3 + 1] - waveY;
          v += 0.9 * down * en * Math.exp(-(dy * dy) / 30);
          v += memHit * 0.5 * (i % 5 === 0);
          if (key[i] < dark) v *= ch === 4 && key[i] > dark - 0.03 ? 1.6 * beat : 0.04; // the newest go out with a last flare
          col[i * 3] = base[i * 3] * v;
          col[i * 3 + 1] = base[i * 3 + 1] * v;
          col[i * 3 + 2] = base[i * 3 + 2] * v;
        }
        geo.attributes.color.needsUpdate = true;
        stars.rotation.y = t * 0.004;
        others.forEach((o, k) => { o.visible = out; o.rotation.y = t * 0.02 * (k % 2 ? 1 : -1); });
        otherMat.size = 1.2 * (1 + 0.3 * beat);

        // where the traveller is
        let fx = 0, fz = 20, fy = -1.9;
        figure.rotation.set(0, 0, 0);
        if (ch === 0) fz = 40;
        else if (ch === 1) { fx = -0.6; fz = lerp(24, 19, u); }
        else if (ch === 2) { fx = -0.6; fz = lerp(19, 15, u); }
        else if (ch === 3) {
          const a = u * TAU * 2.5; // in circles
          fx = Math.sin(a) * 3;
          fz = 16 + Math.cos(a) * 3;
          figure.rotation.y = a + Math.PI / 2;
        } else if (ch === 4) { fx = 0.4; fz = 15; figure.rotation.y = Math.sin(t * 0.4) * 0.6; }
        else if (ch === 5) { fx = 0; fz = lerp(30, 27, u); }
        else if (ch === 6) { fz = lerp(27, 4, u); }
        else if (ch === 7) { fz = lerp(3.2, 1.6, smooth(0, 1, u)) + Math.sin(t * 0.8) * 0.15; }
        else if (ch === 8) { fz = lerp(1.4, -1.5, u); }
        else if (out) { fx = 1.6; fz = 200; }
        const walking = ch === 1 || ch === 2 || ch === 3 || ch === 5 || ch === 6 || ch === 8;
        figure.position.set(fx, fy + (walking ? step * (ch === 6 ? 0.14 : 0.06) : 0), fz);
        if (walking) figure.rotation.z = Math.sin(bar * Math.PI) * (ch === 6 ? 0.1 : 0.04);
        if (ch === 9) kit.dance3d(figure, bar, Math.sin(t * 0.2));
        const fpView = ['vault', 'memreach', 'lookaround', 'doorfp', 'runfp', 'reach', 'armsup', 'drivefp'].includes(view);
        figure.visible = ch !== 0 && !fpView && ch !== 10;
        skin.color.copy(ch === 7 ? shade : ch === 4 ? night : lit);
        halo.position.set(fx, -0.9, fz - 0.2);
        halo.visible = figure.visible;
        halo.material.opacity = (ch === 4 ? 0.12 : 0.25) + 0.12 * beat * en;

        door.visible = ch >= 5 && ch <= 8;
        door.scale.setScalar(ch === 8 ? 1 + 0.06 * beat * en : 1);
        doorGlow.visible = door.visible;
        doorGlow.scale.setScalar((ch === 5 ? 9 : ch === 8 ? 12 : 7) * (1 + 0.15 * down * en));
        doorGlow.material.opacity = (0.35 + 0.25 * beat * en) * (ch === 7 ? 0.6 : 1);

        // the path lights up behind the runner, the newest stone on each beat
        path.visible = ch === 5 || ch === 6 || ch === 7;
        for (let i = 0; i < PN; i++) {
          const z = 1.5 + i * 0.6;
          const reached = ch === 6 ? z > fz : ch === 7;
          const near = Math.exp(-Math.abs(z - fz) * 0.8);
          const v = ch === 5 ? 0.15 + 0.2 * Math.sin(t * 2 + i) : reached ? 0.8 + 0.4 * beat * near : 0.15;
          pc[i * 3] = 0.62 * v; pc[i * 3 + 1] = 0.9 * v; pc[i * 3 + 2] = v;
        }
        pathGeo.attributes.color.needsUpdate = true;

        // the memory on show changes every eight beats; it blooms on arrival and turns slowly
        const mi = E.i % 3;
        memories.forEach((m, k) => { m.visible = ch === 2 && k === mi; });
        memGlow.visible = ch === 2;
        const mpos = [-3.5 + Math.sin(t * 0.3), 0.4 + Math.sin(t * 0.7) * 0.3, fz - 6];
        const pop = 1 + 0.25 * E.hit + 0.05 * beat;
        memCar.position.set(...mpos);
        memCar.rotation.set(0.1, t * 0.25, 0);
        memCar.scale.setScalar(0.8 * pop);
        memCam.position.set(...mpos);
        memCam.rotation.set(0.2, -0.6 + Math.sin(t * 0.4) * 0.5, 0);
        memCam.scale.setScalar(1.3 * pop);
        memDance.position.set(mpos[0], mpos[1] - 0.8, mpos[2]);
        memDance.scale.setScalar(1.2 * pop);
        kit.dance3d(memDance, bar, 0.5);
        memGlow.position.set(mpos[0], mpos[1], mpos[2] - 0.6);
        memGlow.material.opacity = 0.35 + 0.4 * E.hit + 0.15 * beat;

        // outside: the rock, the car, the road
        rock.visible = out;
        car.visible = out;
        const drive = ch === 10 ? smooth(0.05, 1, u) : 0;
        car.position.set(4 - drive * 1.5, -1.9 + drive * 6, 202 - drive * 300 * drive);
        car.rotation.set(-drive * 0.02, 0, 0);
        car.userData.gate.rotation.x = ch === 9 ? 1.2 : 0;
        car.userData.wheels.forEach((w) => { w.rotation.x = -t * 8 * (ch === 10 ? 1 : 0); });
        road.visible = ch === 10;
        road.material.opacity = 0.5 + 0.4 * beat;

        // the hands: reaching (into the light, for a memory), raised to the moons, or on the wheel
        const reach = view === 'reach' ? smooth(0, 1.5, b) : view === 'memreach' ? 0.6 * smooth(0, 2, b) : 0;
        const up = view === 'armsup';
        const wheelOn = view === 'drivefp';
        for (const g of hands) {
          g.visible = reach > 0 || up || wheelOn;
          g.fingers.forEach((fi, n) => { fi.rotation.y = g.side * (n - 1.5) * 0.1 * (1 + reach); fi.rotation.x = -0.1 + 0.08 * Math.sin(t * 2 + n) + (wheelOn ? 1.2 : 0); });
          if (wheelOn) {
            g.position.set(g.side * 0.42, -0.42 + 0.02 * beat, -1.0);
            g.rotation.set(0.9, 0, -g.side * 0.6);
          } else if (up) {
            // up toward the moons, waving on the beat
            const sw = Math.sin(bar * Math.PI + (g.side > 0 ? 0 : Math.PI));
            g.position.set(g.side * (0.75 + 0.3 * sw), -0.55 + 0.35 * Math.abs(sw), -1.9);
            g.rotation.set(1.2, 0, -g.side * 0.35 + sw * 0.45);
          } else {
            g.position.set(g.side * lerp(0.7, 0.3, reach), lerp(-1.1, -0.55, reach) + Math.sin(t * 3 + g.side) * 0.015 + 0.03 * beat, -1.3);
            g.rotation.set(lerp(0.4, 1.45, reach), 0, -g.side * 0.18); // palms up to the light
          }
        }
        wheel.visible = dash.visible = wheelOn;
        wheel.position.set(0, -0.5, -1.05);
        wheel.rotation.set(-0.5, 0, Math.sin(t * 0.6) * 0.25);

        // the camera
        const sway = Math.sin(t * 0.5) * 0.3, lift = Math.sin(t * 0.8) * 0.12;
        const hop = 0.05 * beat * en * (climax || ch === 6 ? 2 : 1);
        let fov = 58;
        const at = (x, y, z, tx, ty, tz, fv) => {
          camera.position.set(x, y, z);
          camera.lookAt(tx, ty, tz);
          fov = fv;
        };
        switch (view) {
          case 'far': at(px * 1.2 + Math.sin(t * 0.25) * 20, 0.2 - py * 0.8 + Math.sin(t * 0.4) * 6, lerp(150, 80, u) - 6 * beat, 0, 0, 0, 58); break;
          case 'skin': at(10 + sway, 18 + lift, 40, -4, 10, 0, 30); break;
          case 'low': at(fx + 1.8 + px * 0.4, -1.4 + lift * 0.3, fz + 5.5, fx - 0.4, 5 - py, fz - 12, 58); break;
          case 'vault': at(fx, -0.3, fz, fx + Math.sin(t * 0.3) * 6, 18, fz - 8, 70); break;
          case 'side': at(fx + 6 + sway, -0.8 + lift, fz + 1, fx, -1, fz, 46); break;
          case 'above': at(fx + sway, 10 + lift, fz + 8, fx, -1.9, fz, 50); break;
          case 'memwide': at(fx + 4 + sway, 0.5 + lift, fz + 6, -2, 0, fz - 5, 54); break;
          case 'memclose': at(fx + 1.2, -0.6 + lift * 0.3, fz - 1.8, fx - 0.2, -0.7, fz + 0.5, 40); break;
          case 'memreach': at(fx, -0.3 + hop, fz, mpos[0], mpos[1], mpos[2], 60); break;
          case 'memdetail': at(mpos[0] + 3 * Math.sin(t * 0.4), mpos[1] + 1, mpos[2] + 4, mpos[0], mpos[1], mpos[2], 40); break;
          case 'spiral':
            camera.up.set(0, 0, -1);
            at(Math.sin(t * 0.2), 14 + lift, 16, 0, -1.9, 16, 56);
            break;
          case 'lookaround': at(fx, -0.3, fz, fx + Math.sin(t * 0.9) * 10, 2 + Math.sin(t * 0.5) * 3, fz + Math.cos(t * 0.9) * 10, 64); break;
          case 'face': at(fx + Math.sin(0.35 + b * 0.09) * 3.5, -0.5 + lift * 0.2, fz - Math.cos(0.35 + b * 0.09) * 3.5, fx, -0.9, fz, 40); break;
          case 'doorwide': at(3.5 + sway, 1.2 + lift, fz + 7, 0, -0.6, 0, 46); break;
          case 'doorfp': at(fx, -0.3 + hop, fz, 0, 0, 0, 30 + 8 * Math.sin(t * 0.3)); break;
          case 'doordetail': at(1.5 + sway * 0.3, 0.4, 3.5, 0, 0, 0, 34); break;
          case 'runback': at(fx + 1.2, -0.6 + hop, fz + 4, 0, 0, 0, 56); break;
          case 'runside': at(fx + 5, -1 + lift * 0.3, fz - 1, fx, -1, fz - 2, 50); break;
          case 'runfp': at(fx + Math.sin(bar * Math.PI) * 0.05, -0.3 + step * 0.12, fz - 0.2, 0, -0.2, 0, 64); break;
          case 'runfront': at(0.5, -0.5 + lift * 0.3, 1.5, fx, -0.8, fz, 40); break;
          case 'threshold': at(1.5 - u * 0.5, -0.5, lerp(7.5, 5.2, u), 0, -0.1, 0, 58); break;
          case 'insilhouette': at(0.6 + sway * 0.3, 0.2, fz + 5, 0, -0.3, 0, 44); break;
          case 'reverse': at(0.2 + sway * 0.2, -0.2, -2.5, fx, -0.6, fz, 44); break;
          case 'reach': at(0, 0.1 + hop, lerp(3.2, 0.25, smooth(0, cad, b)), 0, 0, -30, 58); break;
          case 'into': at(fx + 0.6, -0.4 + hop, fz + 3.2, 0, 0, -6, 52); break;
          case 'emerge': at(0.4 + sway * 0.2, -0.3, -6, 0, -0.5, 0, 46); break;
          case 'outwide': at(fx - 7 + sway, 1 + lift + hop, 214, fx - 6, 4, 0, 50); break;
          case 'dancer': at(fx - 2.4, -0.4 + lift * 0.3, 203.5, fx, -0.8, 200, 40); break;
          case 'armsup': at(fx, -0.2 + hop, fz, -75, 22, -40, 62); break;
          case 'moonlow': at(fx + 2.5, -2.2, 204, fx, 0, 196, 56); break;
          case 'drivefp': {
            const cx = car.position.x - 0.4, cz = car.position.z - 0.2;
            at(cx, car.position.y + 1.6 + 0.02 * beat, cz, cx + Math.sin(t * 0.2) * 3, car.position.y + 1.2, cz - 40, 64);
            break;
          }
          case 'drivewide': at(car.position.x + 6 + sway, car.position.y + 3, car.position.z + 12, car.position.x, car.position.y, car.position.z - 4, 50); break;
          case 'pullback': at(px * 0.6, 6, lerp(215, 380, u), -20, 0, -120, 58); break;
          default: at(0, 0, 40, 0, 0, 0, 58);
        }
        if (view !== 'spiral') camera.up.set(0, 1, 0);
        // the edit: each cut punches in and settles; a phrase change swings across
        camera.translateZ(-b * (view === 'pullback' || view === 'far' ? 0 : 0.12)); // always drifting in through a shot
        camera.rotateZ(Math.sin(t * 0.37) * 0.03);
        const sincePh = f.bar % 16;
        camera.rotateY(0.3 * Math.exp(-5 * sincePh) * (f.ph % 2 ? 1 : -1));
        if (climax) camera.rotateZ(Math.sin(bar * Math.PI) * 0.02 * en);
        camera.fov = fov * (1 - 0.07 * Math.exp(-3 * b) * en);
        camera.updateProjectionMatrix();

        // soft flashes only: the bar's downbeat going through the door, a phrase change, the way out
        let fl = 0.16 * Math.exp(-4 * sincePh);
        if (ch === 8) fl = Math.max(fl, 0.45 * down * (view === 'reach' ? 1 : 0.6));
        if (ch === 9) fl = Math.max(fl, 0.5 * (1 - smooth(0, 0.06, u)));
        flash.material.opacity = clamp(fl, 0, 0.5);
      },
    };
  },
};
