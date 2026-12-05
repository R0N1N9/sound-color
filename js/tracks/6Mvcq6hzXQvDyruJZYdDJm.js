// Sukidakara — gentle, unconditional love: no reason needed beyond liking someone.
// STYLE: a soft gouache field: flat, chalky colour, no texture, thousands of
// small wildflowers swaying, warm ochre light going slowly to evening.
// STORY: the ronin drives off the road into a dry flower field and camps; sits,
// photographs the small things; petals lift; someone comes through the
// flowers; a shy pause, then the two of them dance, and the field dances with
// them; they sit side by side as the sun goes, and the stars come out.
//   0 the field (title)          1 driving in            2 camp, sitting by the SUV
//   3 photographing the flowers  4 petals lift           5 someone comes through the field
//   6 face to face, the pause    7 dancing               8 the whole field dances (climax)
//   9 side by side at sundown    10 evening from above, stars (coda)
// Every chapter cuts between framings on the music (every 8 beats, 4 at the climax).
const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.42, 0.52, 0.61, 0.71, 0.85, 0.93];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];

export default {
  kind: '3d',
  look: { fg: '#3b2c1c', accent: '#b5622f', scrim: '#e9dcc2' },
  style: { overlay: 'grain', grade: 'sepia(0.15) saturate(1.1)', type: 'serif', kick: 0.5 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Nowhere to be. You turn off into the flowers.' },
    { at: 0.145, until: 0.235, text: 'The engine ticks as it cools.' },
    { at: 0.245, until: 0.325, text: 'You take pictures of small things.' },
    { at: 0.335, until: 0.415, text: 'The field lets go of a little of itself.' },
    { at: 0.425, until: 0.515, text: 'Someone comes through the flowers, not hurrying.' },
    { at: 0.525, until: 0.605, text: 'Neither of you says anything for a while.' },
    { at: 0.615, until: 0.705, text: 'Then you are both laughing, and moving.' },
    { at: 0.715, until: 0.845, text: 'No reason needed. You like them. That is the reason.' },
    { at: 0.855, until: 0.925, text: 'Stay a while. The light is in no rush either.' },
    { at: 0.935, until: 0.995, text: 'Two small shapes in a big field, and a lamp on.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
    const DAY = [new THREE.Color('#f2e3c0'), new THREE.Color('#e8c58c')];
    const DUSK = [new THREE.Color('#e7a77e'), new THREE.Color('#c86e5a')];
    const EVE = [new THREE.Color('#3a3354'), new THREE.Color('#a0607a')];
    scene.fog = new THREE.Fog('#e8c58c', 18, 70);

    const skyGeo = new THREE.SphereGeometry(150, 32, 16);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    scene.add(sky);
    const sun = kit.glow(THREE, '#fff1c8', 30);
    sun.material.fog = false;
    scene.add(sun);
    const starPos = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      const a = rnd(i, 1) * TAU, e = 0.15 + rnd(i, 2) * 1.2;
      starPos.set([Math.cos(a) * Math.cos(e) * 120, Math.sin(e) * 120, Math.sin(a) * Math.cos(e) * 120], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff6e0', size: 0.9, map: kit.dot(THREE), transparent: true, depthWrite: false, fog: false }));
    scene.add(stars);

    const groundGeo = new THREE.PlaneGeometry(160, 160, 60, 60);
    groundGeo.rotateX(-Math.PI / 2);
    const gc = new Float32Array(groundGeo.attributes.position.count * 3), gcol = new THREE.Color();
    for (let i = 0; i < groundGeo.attributes.position.count; i++) {
      const x = groundGeo.attributes.position.getX(i), z = groundGeo.attributes.position.getZ(i);
      const y = Math.sin(x * 0.05) * 0.6 + Math.cos(z * 0.07) * 0.5 - (Math.abs(x) < 12 && Math.abs(z) < 12 ? 0.5 * (1 - Math.hypot(x, z) / 17) : 0);
      groundGeo.attributes.position.setY(i, Math.min(0, y) * 0.6);
      gcol.set('#b39d71').lerp(new THREE.Color('#8a7044'), 0.5 + 0.5 * Math.sin(x * 0.3 + z * 0.2) * rnd(i, 1));
      gc.set([gcol.r, gcol.g, gcol.b], i * 3);
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(gc, 3));
    const ground = new THREE.Mesh(groundGeo, new THREE.MeshBasicMaterial({ vertexColors: true }));
    scene.add(ground);

    // the flowers: a stem and a head each, instanced, swaying from the root
    const N = 1800;
    const stemGeo = new THREE.BoxGeometry(0.02, 1, 0.02);
    stemGeo.translate(0, 0.5, 0);
    const stems = new THREE.InstancedMesh(stemGeo, new THREE.MeshBasicMaterial({ color: '#7d7a3c' }), N);
    const heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.07, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), N);
    const HEADS = ['#e8c36a', '#d9875a', '#f2e6c8', '#c46a4a', '#e7d58f', '#b7c27a', '#f0b9a0'];
    const flower = [], col = new THREE.Color(), dummy = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const r = 2.3 + Math.pow(rnd(i, 1), 1.6) * 28, a = rnd(i, 2) * TAU;
      flower.push({ x: Math.cos(a) * r, z: Math.sin(a) * r - 2, h: 0.35 + rnd(i, 3) * 0.55, ph: rnd(i, 4) * TAU, lean: (rnd(i, 5) - 0.5) * 0.3, d: r });
      heads.setColorAt(i, col.set(HEADS[i % HEADS.length]));
    }
    scene.add(stems, heads);

    // camp: the SUV (it drives in first), a lamp inside for later
    const truck = kit.suv3d(THREE, { paint: 0x9a7552, glass: 0xc9b48e, lights: false });
    truck.traverse((o) => { if (o.material) o.material.fog = false; });
    const CAMP = new THREE.Vector3(2.6, 0, -3.8), START = new THREE.Vector3(2, 0, -36);
    const lamp = kit.glow(THREE, '#ffcf87', 3.2);
    lamp.position.set(2.6, 1.4, -3.8);
    scene.add(truck, lamp);

    const me = kit.walker3d(THREE, 0x3b2c1c), them = kit.walker3d(THREE, 0x7a3e2a);
    scene.add(me, them);
    kit.shoot3d(THREE, me, 0); // builds the camera once; shown only while photographing

    // petals lifting off and drifting (and, at the climax, whirling round the two of them)
    const P = 320, petalPos = new Float32Array(P * 3), petalCol = new Float32Array(P * 3);
    for (let i = 0; i < P; i++) {
      col.set(HEADS[(i * 3) % HEADS.length]);
      petalCol.set([col.r, col.g, col.b], i * 3);
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
    petalGeo.setAttribute('color', new THREE.BufferAttribute(petalCol, 3));
    const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(petals);

    // the ronin's own body, for the shots seen through their eyes; it rides on the camera
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#fff1d8', '#6b5030', 1.6));
    const sunLight = new THREE.DirectionalLight('#ffe2b8', 1.6);
    sunLight.position.set(-3, 5, 3);
    scene.add(sunLight);
    const skin = new THREE.MeshLambertMaterial({ color: '#c99470' }), sleeve = new THREE.MeshLambertMaterial({ color: '#4a3826' });
    const box = (sx, sy, sz, mat, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); b.position.set(x, y, z); return b; };
    const makeHand = (side) => {
      const g = new THREE.Group();
      g.add(box(0.085, 0.026, 0.09, skin, 0, 0, 0));
      for (let n = 0; n < 4; n++) {
        const len = 0.07 - Math.abs(n - 1.4) * 0.009;
        const fg = box(0.017, 0.018, len, skin, (n - 1.5) * 0.022, 0.004, -0.045 - len / 2);
        fg.rotation.x = 0.12;
        g.add(fg);
      }
      const th = box(0.022, 0.02, 0.055, skin, side * 0.055, 0.006, -0.015);
      th.rotation.y = side * 0.7;
      g.add(th);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 10), sleeve);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(0, -0.005, 0.25);
      g.add(arm);
      return g;
    };
    const hands = new THREE.Group(), handL = makeHand(-1), handR = makeHand(1);
    hands.add(handL, handR);
    const knees = new THREE.Group();
    for (const sd of [-1, 1]) {
      const k = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 4, 10), sleeve);
      k.rotation.x = Math.PI / 2 - 0.35;
      k.position.set(sd * 0.14, -0.27, -0.7);
      knees.add(k);
    }
    // the steering wheel and dash, for the drive in
    const dashMat = new THREE.MeshBasicMaterial({ color: '#4a3826', fog: false });
    const cabin = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 32), dashMat);
    rim.position.set(0, -0.3, -0.55);
    rim.rotation.x = -0.35;
    cabin.add(rim, box(1.6, 0.18, 0.4, dashMat, 0, -0.42, -0.8), box(0.04, 0.6, 0.04, dashMat, -0.62, 0.05, -0.75), box(0.04, 0.6, 0.04, dashMat, 0.62, 0.05, -0.75), box(1.4, 0.06, 0.1, dashMat, 0, 0.36, -0.7));
    // the viewfinder: a dark mask with a bright opening, corner marks and a focus ring
    const maskMat = new THREE.MeshBasicMaterial({ color: '#1c140c', depthTest: false, transparent: true, opacity: 0.9, fog: false });
    const lineMat = new THREE.MeshBasicMaterial({ color: '#fff4e0', depthTest: false, transparent: true, opacity: 0.8, fog: false });
    const finder = new THREE.Group();
    finder.add(box(2, 0.4, 0.001, maskMat, 0, 0.32, 0), box(2, 0.4, 0.001, maskMat, 0, -0.32, 0), box(0.6, 0.3, 0.001, maskMat, -0.52, 0, 0), box(0.6, 0.3, 0.001, maskMat, 0.52, 0, 0));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.021, 32), lineMat);
    finder.add(ring);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      finder.add(box(0.04, 0.003, 0.001, lineMat, sx * 0.2, sy * 0.1, 0), box(0.003, 0.03, 0.001, lineMat, sx * 0.218, sy * 0.087, 0));
    }
    finder.position.z = -0.3;
    finder.traverse((o) => { o.renderOrder = 10; });
    // a soft warm veil over the lens for phrase changes and downbeats (never above half strength)
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.25;
    veil.renderOrder = 20;
    camera.add(hands, knees, cabin, finder, veil);

    const look = new THREE.Vector3(), top = new THREE.Color(), bot = new THREE.Color(), tmp = new THREE.Vector3();
    const SEAT = new THREE.Vector3(-0.4, 0, -1.2);
    const MEET = new THREE.Vector3(-1.4, 0, -2.4);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const E = 0.55 + 0.45 * (f.energy ?? 0.5);
        const { i: ch, u } = cut(p, MARKS);
        const sh = every(f, CADENCE[ch]);
        const hop = Math.abs(Math.sin(Math.PI * bar));
        const v = (k) => ((sh.i % k) + k) % k; // which framing of this chapter

        // the hour: afternoon, gold through the climax, dusk at the sit, evening at the end
        const dusk = smooth(0.7, 0.9, p);
        const eve = smooth(0.9, 0.99, p);
        top.copy(DAY[0]).lerp(DUSK[0], dusk).lerp(EVE[0], eve);
        bot.copy(DAY[1]).lerp(DUSK[1], dusk).lerp(EVE[1], eve * 0.8);
        const sc = skyGeo.attributes.color.array, sp = skyGeo.attributes.position;
        for (let i = 0; i < sp.count; i++) {
          const q = Math.max(0, sp.getY(i) / 150);
          col.copy(bot).lerp(top, Math.pow(q, 0.6));
          sc[i * 3] = col.r; sc[i * 3 + 1] = col.g; sc[i * 3 + 2] = col.b;
        }
        skyGeo.attributes.color.needsUpdate = true;
        scene.fog.color.copy(bot);
        sun.position.set(-60, lerp(28, 3, dusk) - eve * 8, -110);
        sun.material.color.set('#fff1c8').lerp(new THREE.Color('#ff9a6a'), dusk);
        sun.material.opacity = 1 - eve;
        sun.scale.setScalar(30 * (1 + 0.12 * down * E));
        stars.material.opacity = eve * (0.6 + 0.4 * beat);
        ground.material.color.setScalar(1 - 0.55 * eve - 0.1 * dusk);
        stems.material.color.set('#7d7a3c').multiplyScalar(1 - 0.55 * eve);
        heads.material.color.setScalar(1 - 0.5 * eve);
        lamp.material.opacity = eve * (0.8 + 0.2 * beat);

        // the breeze: slow and warm, a bow on every beat; at the climax a wave runs out from the dancers
        const wave = ch === 8 ? 1 : ch === 7 ? 0.5 : 0;
        const breeze = 0.12 + 0.05 * Math.sin(t * 0.4) + 0.06 * beat * E;
        const pulse = 1 + 0.3 * beat * E;
        for (let i = 0; i < N; i++) {
          const fl = flower[i];
          const ring = wave ? Math.exp(-Math.pow(Math.hypot(fl.x - MEET.x, fl.z - MEET.z) - ((bar % 4) / 4) * 18, 2) * 0.3) * wave : 0;
          const sway = Math.sin(t * 1.1 + fl.ph + fl.x * 0.15) * breeze + fl.lean + ring * 0.5;
          dummy.position.set(fl.x, 0, fl.z);
          dummy.rotation.set(0, 0, sway);
          dummy.scale.set(1, fl.h, 1);
          dummy.updateMatrix();
          stems.setMatrixAt(i, dummy.matrix);
          dummy.position.set(fl.x - Math.sin(sway) * fl.h, Math.cos(sway) * fl.h + ring * 0.15, fl.z);
          dummy.rotation.set(t * 0.2 + fl.ph, 0, 0);
          dummy.scale.setScalar(pulse + ring * 0.8);
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
        }
        stems.instanceMatrix.needsUpdate = true;
        heads.instanceMatrix.needsUpdate = true;

        // the SUV: driving in through chapter 1, then parked with the gate lifting
        const drive = ch === 0 ? 0.08 * u : ch === 1 ? lerp(0.08, 1, smooth(0, 0.9, u)) : 1;
        truck.position.lerpVectors(START, CAMP, drive);
        const head = Math.atan2(-(CAMP.x - START.x), -(CAMP.z - START.z));
        truck.rotation.y = lerp(head, -0.5, smooth(0.75, 1, drive));
        truck.position.y = ch === 1 && drive < 1 ? Math.abs(Math.sin(bar * Math.PI)) * 0.04 : 0;
        for (const wh of truck.userData.wheels) wh.rotation.x = -drive * 60;
        truck.userData.gate.rotation.x = ch >= 2 ? 1.2 * smooth(0, 0.3, ch === 2 ? u : 1) : 0;

        // petals: none at first; a lift from chapter 4; a whirl round the dancers at the climax
        const lift = ch < 4 ? 0 : ch === 4 ? smooth(0, 0.5, u) : 0.7;
        const whirl = ch === 8 ? smooth(0, 0.2, u) * (1 - smooth(0.85, 1, u)) : ch === 7 ? 0.25 : 0;
        const pp = petalGeo.attributes.position.array;
        for (let i = 0; i < P; i++) {
          const life = (t * (0.05 + 0.05 * rnd(i, 1)) + rnd(i, 2)) % 1;
          const a = rnd(i, 3) * TAU, r = 0.5 + rnd(i, 4) * 4;
          const dx = SEAT.x + Math.cos(a) * r + life * 3 + Math.sin(t + i) * 0.2, dy = 0.5 + life * 4 * lift, dz = SEAT.z + Math.sin(a) * r - life;
          // whirl: a column round the meeting place, spinning faster on the beat
          const wa = a + t * (0.6 + 0.6 * rnd(i, 5)) + bar * 0.3, wr = 1.2 + rnd(i, 6) * 2.4 + beat * 0.3;
          const wx = MEET.x + Math.cos(wa) * wr, wy = 0.2 + rnd(i, 7) * 3 + Math.sin(t + i) * 0.2, wz = MEET.z + Math.sin(wa) * wr;
          pp[i * 3] = lerp(dx, wx, whirl);
          pp[i * 3 + 1] = lerp(dy, wy, whirl);
          pp[i * 3 + 2] = lerp(dz, wz, whirl);
        }
        petalGeo.attributes.position.needsUpdate = true;
        petals.material.opacity = Math.max(lift, whirl) * (1 - eve * 0.5);
        petals.material.size = 0.09 * (1 + whirl * (0.8 + 0.6 * beat));
        petals.visible = lift > 0 || whirl > 0;

        // the figures
        const place = (fig, x, z, ry, sit = false) => {
          fig.visible = true;
          fig.position.set(x, 0, z);
          fig.rotation.set(0, ry, 0);
          fig.scale.set(1, sit ? 0.6 : 1, 1);
        };
        const face = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
        const mePos = tmp.set(MEET.x + 0.55, 0, MEET.z + 0.55), themPos = new THREE.Vector3(MEET.x - 0.55, 0, MEET.z - 0.55);
        me.userData.cam.visible = ch === 3;
        them.visible = ch >= 5;
        if (ch <= 1) me.visible = ch === 1 && drive >= 1;
        if (ch === 1) place(me, CAMP.x - 1.6, CAMP.z + 0.8, 0.4);
        if (ch === 1) me.visible = drive >= 1;
        if (ch === 2 || ch === 4) { place(me, SEAT.x, SEAT.z, 0.4, true); me.position.y = -hop * 0.01; me.rotation.z = Math.sin(bar * Math.PI) * 0.03; }
        if (ch === 3) {
          // standing in the flowers, the camera up; a step to a new subject every eight beats
          const spot = Math.floor(bar / 8);
          place(me, SEAT.x + Math.sin(spot) * 0.8, SEAT.z + Math.cos(spot * 1.3) * 0.6, 1.1 + Math.sin(spot * 2) * 0.6);
          me.position.y = hop * 0.02;
          kit.shoot3d(THREE, me, bar);
        }
        if (ch === 5) {
          place(me, SEAT.x, SEAT.z, 0.4, true);
          const q = smooth(0, 0.92, u), end = [SEAT.x - 2.0, SEAT.z - 2.2];
          place(them, lerp(-14, end[0], q), lerp(-16, end[1], q), Math.atan2(end[0] + 14, end[1] + 16) + Math.PI);
          them.position.y = hop * 0.05 * (1 - q); // a step on every beat
          them.rotation.z = Math.sin(bar * Math.PI) * 0.04 * (1 - q);
        }
        if (ch === 6) {
          // up on their feet, facing; a shy sway, a nod on each downbeat
          const close = smooth(0, 1, u) * 0.25;
          const a = mePos.clone().lerp(MEET, close), b = themPos.clone().lerp(MEET, close);
          place(me, a.x, a.z, face(a, b) + Math.sin(t * 0.7) * 0.1);
          place(them, b.x, b.z, face(b, a) - Math.sin(t * 0.6) * 0.1);
          me.rotation.x = -0.08 * down;
          them.rotation.x = -0.08 * down;
        }
        if (ch === 7 || ch === 8) {
          const r = ch === 8 ? 0.7 : 0.55, a = bar * Math.PI / 16;
          place(me, MEET.x + Math.cos(a) * r, MEET.z + Math.sin(a) * r, 0);
          place(them, MEET.x - Math.cos(a) * r, MEET.z - Math.sin(a) * r, 0);
          kit.dance3d(me, bar, face(me.position, MEET));
          kit.dance3d(them, bar + 0.5, face(them.position, MEET));
          if (ch === 8) { me.position.y += beat * 0.12 * E; them.position.y += beat * 0.12 * E; }
        }
        if (ch >= 9) {
          place(me, SEAT.x, SEAT.z, 0.4, true);
          place(them, SEAT.x - 0.95, SEAT.z - 0.25, 0.4, true);
          const lean = Math.sin(bar * Math.PI / 2) * 0.03;
          me.rotation.z = lean;
          them.rotation.z = lean;
        }

        // ---- framings ----
        hands.visible = false;
        knees.visible = false;
        cabin.visible = false;
        finder.visible = false;
        let fov = 45, pov = false;
        const at = (x, y, z, lx, ly, lz, fv = 45) => { camera.position.set(x, y, z); look.set(lx, ly, lz); fov = fv; };
        const eye = (fig, sit) => tmp.set(fig.position.x, sit ? 0.98 : 1.48, fig.position.z);
        const drift = sh.u; // every framing pushes slowly through its length
        if (ch === 0) at(lerp(-16, -13, u), 3.2, 16, 0, 0.6, -2, 42);
        if (ch === 1) {
          const T = truck.position;
          const k = v(4);
          const hd0 = truck.rotation.y, sx = Math.cos(hd0), sz = -Math.sin(hd0), fx = -Math.sin(hd0), fz = -Math.cos(hd0);
          if (k === 0) at(T.x + sx * 8 - fx * (3 + drift), 2.2, T.z + sz * 8 - fz * (3 + drift), T.x, 0.9, T.z, 38);
          if (k === 1) {
            // behind the wheel: the field coming over the bonnet
            pov = true;
            cabin.visible = true;
            hands.visible = true;
            const hd = truck.rotation.y;
            camera.position.set(T.x - Math.sin(hd) * 0.3 + Math.cos(hd) * -0.45, 1.55 + T.y, T.z - Math.cos(hd) * 0.3 - Math.sin(hd) * -0.45);
            look.set(camera.position.x - Math.sin(hd) * 10, 1.0, camera.position.z - Math.cos(hd) * 10);
            fov = 60;
            const steer = Math.sin(t * 0.8) * 0.04 + Math.sin(bar * Math.PI) * 0.02;
            handL.position.set(-0.18, -0.3 + steer, -0.58); handL.rotation.set(0.5, 0, 0.9);
            handR.position.set(0.18, -0.3 - steer, -0.58); handR.rotation.set(0.5, 0, -0.9);
            rim.rotation.z = steer * 3;
          }
          if (k === 2) at(T.x - sx * 6 + fx * 3, 0.5, T.z - sz * 6 + fz * 3, T.x, 0.7, T.z, 34);
          if (k === 3) at(T.x - fx * 10 + sx * 3, 6 - drift * 2, T.z - fz * 10 + sz * 3, T.x, 0.5, T.z, 40);
        }
        if (ch === 2) {
          const k = v(4);
          if (k === 0) at(lerp(-4.6, -3.8, drift), 1.25, 3.4, SEAT.x + 0.8, 0.55, SEAT.z - 0.4, 40);
          if (k === 1) at(-8 + drift, 3, 6, 1, 0.8, -3, 38);
          if (k === 2) at(SEAT.x - 1.4, 0.75, SEAT.z - 1.6 - drift * 0.2, SEAT.x, 0.75, SEAT.z, 32);
          if (k === 3) {
            pov = true;
            knees.visible = true;
            hands.visible = true;
            handL.position.set(-0.14, -0.15, -0.78); handL.rotation.set(0.35, 0.15, 0);
            handR.position.set(0.14, -0.15 - beat * 0.02, -0.78); handR.rotation.set(0.35, -0.15, 0); // tapping a knee
            camera.position.copy(eye(me, true));
            look.set(SEAT.x - 6 + Math.sin(t * 0.2), 0.7, SEAT.z - 8);
            fov = 62;
          }
        }
        if (ch === 3) {
          const k = v(4), E2 = eye(me, false);
          if (k === 0) at(E2.x - 3.2, 1.2, E2.z + 2.5 - drift * 0.4, E2.x, 1.0, E2.z, 38);
          if (k === 1) at(E2.x - Math.sin(me.rotation.y) * 2.6 + 0.5, 1.2, E2.z - Math.cos(me.rotation.y) * 2.6, E2.x, 1.15, E2.z, 32);
          if (k === 2 || k === 3) {
            // through the viewfinder: a few flower heads close, focus breathing on the beat
            pov = true;
            finder.visible = true;
            camera.position.copy(E2);
            const hd = me.rotation.y;
            look.set(E2.x - Math.sin(hd) * 2.5, 0.55, E2.z - Math.cos(hd) * 2.5);
            fov = k === 2 ? 18 - drift * 3 : 30;
            ring.scale.setScalar(1 + 0.3 * (1 - beat));
          }
          if (k === 3) { camera.position.y = 0.6; look.y = 0.5; }
        }
        if (ch === 4) {
          const k = v(4);
          if (k === 0) at(SEAT.x - 1.6, 1.35, SEAT.z + 2.4, SEAT.x, lerp(0.6, 1.2, drift), SEAT.z - 0.5, 34);
          if (k === 1) {
            pov = true;
            hands.visible = true;
            const rock = Math.sin(t * 0.9) * 0.03 + beat * 0.02;
            handL.position.set(-0.08, -0.11, -0.4); handL.rotation.set(0.55, 0.25, -0.35 + rock + Math.PI);
            handR.position.set(0.08, -0.11, -0.4); handR.rotation.set(0.55, -0.25, 0.35 - rock - Math.PI);
            camera.position.copy(eye(me, true));
            look.set(SEAT.x - 0.6, lerp(0.2, 1.6, smooth(0.3, 1, drift)), SEAT.z - 1.4);
            fov = 62;
          }
          if (k === 2) at(SEAT.x - 2.5, 0.3, SEAT.z + 1.5, SEAT.x - 0.5, 2.2, SEAT.z - 1.5, 55);
          if (k === 3) at(-7, 2.5, 4 + drift, SEAT.x, 1.2, SEAT.z, 36);
        }
        if (ch === 5) {
          const k = v(4), T = them.position;
          if (k === 0 || k === 2) {
            pov = true;
            knees.visible = true;
            hands.visible = true;
            handL.position.set(-0.14, -0.15, -0.78); handL.rotation.set(0.35, 0.15, 0);
            handR.position.set(0.14, -0.15, -0.78); handR.rotation.set(0.35, -0.15, 0);
            camera.position.copy(eye(me, true));
            look.set(T.x, 0.8, T.z);
            fov = k === 0 ? 62 : 40;
          }
          if (k === 1) at(T.x + 2.5, 1.1, T.z + 1.5, T.x, 1.0, T.z, 34);
          if (k === 3) at(SEAT.x - 1.2, 0.8, SEAT.z - 1.8, SEAT.x, 0.7, SEAT.z, 30);
        }
        if (ch === 6) {
          const k = v(4), A = me.position, B = them.position;
          const side = new THREE.Vector3(B.z - A.z, 0, A.x - B.x).normalize();
          if (k === 0) at(MEET.x + side.x * 3.4, 1.2, MEET.z + side.z * 3.4, MEET.x, 1.0, MEET.z, 34);
          if (k === 1) at(A.x + (A.x - B.x) * 0.6 + side.x * 0.4, 1.55, A.z + (A.z - B.z) * 0.6 + side.z * 0.4, B.x, 1.3, B.z, 30);
          if (k === 2) at(B.x + (B.x - A.x) * 0.6 - side.x * 0.4, 1.55, B.z + (B.z - A.z) * 0.6 - side.z * 0.4, A.x, 1.3, A.z, 30);
          if (k === 3) at(MEET.x + side.x * 10, 4, MEET.z + side.z * 10 + drift, MEET.x, 0.6, MEET.z, 36);
        }
        if (ch === 7 || ch === 8) {
          // the orbit stays on the far side from the SUV so it never blocks the view
          const k = v(4), orbit = Math.PI - 0.34 + Math.sin(t * 0.25 + sh.i * 1.3) * 1.5;
          const R = ch === 8 ? 3.2 : 4;
          if (k === 0) at(MEET.x + Math.cos(orbit) * R, 1.3, MEET.z + Math.sin(orbit) * R, MEET.x, 0.9, MEET.z, 40);
          if (k === 1) {
            // through the ronin's eyes: the partner dancing, own hands up
            pov = true;
            hands.visible = true;
            const up = Math.abs(Math.sin(bar * Math.PI)) * 0.06;
            handL.position.set(-0.34, -0.2 + up, -0.8); handL.rotation.set(-1.1, 0, 0.35);
            handR.position.set(0.34, -0.2 + 0.06 - up, -0.8); handR.rotation.set(-1.1, 0, -0.35);
            camera.position.set(me.position.x, 1.48 + me.position.y, me.position.z);
            look.set(them.position.x, 1.1 + them.position.y * 0.5, them.position.z);
            fov = 58;
          }
          if (k === 2) at(them.position.x + 1.2 * Math.cos(orbit), 1.0, them.position.z + 1.2 * Math.sin(orbit), them.position.x, 1.0, them.position.z, 36);
          if (k === 3) at(MEET.x + Math.cos(-orbit) * (ch === 8 ? 9 : 12), ch === 8 ? 5 : 3, MEET.z + Math.sin(-orbit) * (ch === 8 ? 9 : 12), MEET.x, 1, MEET.z, 34);
        }
        if (ch === 9) {
          const k = v(4);
          if (k === 0) at(SEAT.x - 0.4 + Math.sin(t * 0.2) * 0.1, 1.15, SEAT.z + lerp(2.6, 2.2, drift), SEAT.x - 0.5, 0.55, SEAT.z, 32);
          if (k === 1) at(-9, 1.0, -1 + drift, SEAT.x, 0.6, SEAT.z, 32);
          if (k === 2) {
            pov = true;
            knees.visible = true;
            camera.position.copy(eye(me, true));
            look.set(-40, 4 - drift * 2, -80);
            fov = 55;
          }
          if (k === 3) at(SEAT.x + 2, 1.4, SEAT.z + 3, -60, 6, -110, 24);
        }
        if (ch === 10) {
          const k = v(2);
          if (k === 0) at(lerp(-6, -7, u), lerp(6, 8, u), lerp(9, 11, u), 0, 0.4, -2, 50);
          if (k === 1) at(SEAT.x - 3, 0.9, SEAT.z + 3.5, SEAT.x, 0.6, SEAT.z, 38);
        }
        if (pov) me.visible = false;
        // a little bob on the beat for every handheld framing, and a whip on each cut
        if (!pov) camera.position.y += hop * 0.015 * E;
        camera.fov = fov * (1 - 0.04 * drift);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        camera.rotateY((sh.i % 2 ? 1 : -1) * sh.hit * 0.08);
        if (pov && (ch === 7 || ch === 8)) camera.rotateZ(Math.sin(bar * Math.PI) * 0.06 * E); // dancing: the horizon rocks

        // the veil: a warm breath at each phrase, softer on each downbeat
        const pb = f.pu * 16;
        veil.material.opacity = Math.min(0.5, (pb < 1 && ch > 0 ? 0.38 * (1 - pb) : 0) + 0.1 * down * E * (ch === 8 ? 1.6 : 1) + (ch === 3 && (v(4) >= 2) ? 0.35 * down : 0));
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
