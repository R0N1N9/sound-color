// Canaima — calm wonder at a place far older than you; stillness that the beat
// barely ripples.
// STYLE: jungle tepui in 3D: sheer flat-topped mesas, a thread of waterfall,
// palms and their perfect reflection in a still lagoon. Soft blue haze.
// STORY: the ronin drives the SUV across the savanna to the lagoon and wades
// out to photograph the mesas in the mirror of the water. A storm comes off
// the tepuis and breaks the mirror before the picture is made; the ronin
// waits it out knee-deep. The clouds part, the water stills, the light comes
// in gold and every beat rings across the lagoon as the shutter fires. Camp
// at the shore as the light goes rose; the photograph kept.
//   0 the tepuis rising out of haze (title)   1 the SUV crossing the savanna
//   2 at the lagoon: palms and their double     3 wading out, a ring on every step
//   4 POV through the viewfinder                 5 the storm breaks the mirror
//   6 waiting it out in the rain                 7 the clouds part, the light comes
//   8 the mirror rings with every beat (climax)  9 camp at the shore, rose light
//  10 night over the water, the picture kept
const MARKS = [0, 0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.72, 0.86, 0.94];
const CADENCE = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8, 8];

export default {
  kind: '3d',
  look: { fg: '#f4f1ea', accent: '#e8a6a0', scrim: '#22324a' },
  style: { overlay: 'grain', grade: 'saturate(1.05)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.8 },
  acts: [
    { at: 0.055, until: 0.145, text: 'Some places you drive toward for days.' },
    { at: 0.155, until: 0.245, text: 'The water holds a second sky, upside down.' },
    { at: 0.255, until: 0.345, text: 'Walk in slowly. Do not wake it.' },
    { at: 0.355, until: 0.445, text: 'Stand very still. Let it come to you.' },
    { at: 0.455, until: 0.545, text: 'The mountain sends its weather first.' },
    { at: 0.555, until: 0.645, text: 'Stay. The rain is only passing through.' },
    { at: 0.655, until: 0.715, text: 'And then the light, all at once.' },
    { at: 0.725, until: 0.855, text: 'Even the quiet has a pulse here.' },
    { at: 0.865, until: 0.935, text: 'Older than every road. Stay the night.' },
    { at: 0.945, until: 0.995, text: 'You brought one picture back. It is enough.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    const HAZE = new THREE.Color('#9fb2c8'), ROSE = new THREE.Color('#d9a7a4'), STORM = new THREE.Color('#4d5866'), GOLD = new THREE.Color('#e9cf9c'), NIGHT = new THREE.Color('#1d2438');
    scene.background = HAZE.clone();
    scene.fog = new THREE.Fog(HAZE.clone(), 90, 700);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1500);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#dfe6f0', '#3a4a3c', 1.1);
    const sun = new THREE.DirectionalLight('#fff1dc', 1.2);
    sun.position.set(-60, 80, 40);
    scene.add(hemi, sun);

    // everything above the water is built once, then mirrored below it
    const world = new THREE.Group();
    const rock = new THREE.MeshLambertMaterial({ color: '#7a6f74', flatShading: true });
    const green = new THREE.MeshLambertMaterial({ color: '#3f5f45', flatShading: true });
    const tepui = (x, z, r, hgt, seed) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, hgt, 9, 3), rock);
      const pos = body.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const k = 1 + (rnd(i, seed) - 0.5) * 0.12;
        pos.setX(i, pos.getX(i) * k);
        pos.setZ(i, pos.getZ(i) * k);
      }
      body.geometry.computeVertexNormals();
      body.position.y = hgt / 2;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, hgt * 0.04, 9), green);
      top.position.y = hgt;
      g.add(body, top);
      g.position.set(x, -2, z);
      g.rotation.y = rnd(seed, 3) * TAU;
      return g;
    };
    world.add(tepui(-60, -280, 46, 120, 1), tepui(70, -330, 60, 150, 2), tepui(190, -270, 34, 95, 3), tepui(-190, -340, 50, 135, 4));
    // a thread of waterfall off the big one
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(4, 140), new THREE.MeshBasicMaterial({ color: '#eef3f6', transparent: true, opacity: 0.85 }));
    fall.position.set(36, 70, -268);
    world.add(fall);
    const mist = kit.glow(THREE, '#ffffff', 16);
    mist.position.set(36, 2, -268);
    world.add(mist);
    // palms around the lagoon
    const trunk = new THREE.MeshLambertMaterial({ color: '#4a3b30' });
    const leaf = new THREE.MeshLambertMaterial({ color: '#2f4f36', side: THREE.DoubleSide, flatShading: true });
    const palms = [];
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group(), hgt = 6 + rnd(i, 5) * 6, lean = (rnd(i, 6) - 0.5) * 0.4;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, hgt, 6), trunk);
      tr.position.y = hgt / 2;
      g.add(tr);
      const crown = new THREE.Group();
      crown.position.y = hgt;
      for (let k = 0; k < 7; k++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), leaf);
        f.geometry.translate(0, 2.1, 0);
        f.rotation.set(1.1 + rnd(k, i) * 0.4, (k / 7) * TAU, 0, 'YXZ');
        crown.add(f);
      }
      g.add(crown);
      g.rotation.z = lean;
      const side = i % 2 ? 1 : -1, d = 16 + rnd(i, 7) * 40;
      g.position.set(side * (14 + rnd(i, 8) * 30), 0, 2 + rnd(i, 9) * 30 - (i < 8 ? 0 : 140 + d));
      palms.push(crown);
      world.add(g);
    }
    // savanna banks either side of the water, scattered with shrubs for the drive
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(800, 250), new THREE.MeshLambertMaterial({ color: '#7c8a5a' }));
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(0, 0.05, 125);
    world.add(bank);
    const shrubs = new THREE.InstancedMesh(new THREE.ConeGeometry(0.7, 1.6, 6), new THREE.MeshLambertMaterial({ color: '#4f6340', flatShading: true }), 90);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      dummy.position.set(-120 + rnd(i, 21) * 200, 0.7, 14 + rnd(i, 22) * 150);
      const s = 0.6 + rnd(i, 23) * 1.4;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      shrubs.setMatrixAt(i, dummy.matrix);
    }
    world.add(shrubs);
    const truck = kit.suv3d(THREE, { paint: 0x2c3a3a, glass: 0x5a6c7a, head: 0xfff0d8 });
    const ronin = kit.walker3d(THREE, 0x1b1f22);
    kit.shoot3d(THREE, ronin, 0); // give the ronin a camera once, before mirroring
    world.add(truck, ronin);
    scene.add(world);
    const mirror = world.clone(true);
    mirror.scale.y = -1;
    mirror.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } });
    scene.add(mirror);
    const mirrorTruck = mirror.children[world.children.indexOf(truck)];
    const mirrorRonin = mirror.children[world.children.indexOf(ronin)];
    // the water: a translucent skin over the reflection
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 260, 120, 40), new THREE.MeshLambertMaterial({ color: '#4f698b', transparent: true, opacity: 0.38, depthWrite: false }));
    water.rotation.x = -Math.PI / 2;
    water.position.z = -130;
    scene.add(water);
    const wpos = water.geometry.attributes.position;

    // rings on the water: one is born on every beat
    const RINGS = 8;
    const rings = [];
    for (let i = 0; i < RINGS; i++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#eef3f6', transparent: true, opacity: 0, depthWrite: false, fog: false }));
      r.rotation.x = -Math.PI / 2;
      scene.add(r);
      rings.push(r);
    }
    // rain: thin streaks around the lagoon
    const DROPS = 500;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(DROPS * 6);
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#dfe6ee', transparent: true, opacity: 0.5 }));
    rain.frustumCulled = false;
    scene.add(rain);
    // storm clouds: dark glows drifting off the tepuis
    const clouds = [];
    for (let i = 0; i < 9; i++) {
      const c = kit.glow(THREE, '#39424e', 160 + rnd(i, 31) * 120);
      c.material.blending = THREE.NormalBlending;
      clouds.push(c);
      scene.add(c);
    }
    // god-rays when the clouds part
    const rays = [];
    for (let i = 0; i < 5; i++) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(14, 300), new THREE.MeshBasicMaterial({ color: '#ffe6b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      r.position.set(-80 + i * 45, 120, -230);
      r.rotation.z = 0.35;
      rays.push(r);
      scene.add(r);
    }
    // stars for the last chapter
    const starGeo = new THREE.BufferGeometry();
    const sp = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const a = rnd(i, 41) * TAU, e = 0.08 + rnd(i, 42) * 1.2;
      sp.set([Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, Math.sin(a) * Math.cos(e) * 900 - 200], i * 3);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false }));
    scene.add(stars);

    // the driver's seat: dash, wheel and two hands, carried by the camera
    const cab = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: '#141a1c', fog: false });
    const skin = new THREE.MeshBasicMaterial({ color: '#7d5a44', fog: false });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.6), dark);
    dash.position.set(0.35, -0.45, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 28), dark);
    wheel.position.set(0, -0.3, -0.55);
    wheel.rotation.x = -0.35;
    const hands = [-1, 1].map((d) => {
      const hd = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.08, 4, 8), skin);
      hd.position.set(d * 0.2, -0.26, -0.52);
      hd.rotation.z = d * 0.8;
      return hd;
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), dark);
    pillarL.position.set(-0.75, 0.1, -0.85);
    pillarL.rotation.z = -0.35;
    const roofEdge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.3), dark);
    roofEdge.position.set(0.35, 0.5, -0.8);
    cab.add(dash, wheel, ...hands, pillarL, roofEdge);
    cab.traverse((o) => { o.renderOrder = 998; });
    camera.add(cab);
    // the viewfinder: corner brackets in front of the lens
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthTest: false, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), fm), b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), fm);
      a.position.set(sx * 0.103, sy * 0.075, 0);
      b.position.set(sx * 0.13, sy * 0.048, 0);
      a.renderOrder = b.renderOrder = 999;
      finder.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.02, 32), fm);
    focus.renderOrder = 999;
    finder.add(focus);
    const dotRec = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), new THREE.MeshBasicMaterial({ color: '#ff3b30', depthTest: false, fog: false }));
    dotRec.position.set(-0.11, 0.06, 0);
    finder.add(dotRec);
    const shutters = [1, -1].map((d) => {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ color: '#05070a', depthTest: false, fog: false }));
      s.renderOrder = 1000;
      s.userData.d = d;
      finder.add(s);
      return s;
    });
    finder.position.z = -0.3;
    camera.add(finder);
    // a veil in front of the lens for soft flashes and dips at the cuts
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 1001;
    camera.add(veil);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), c = new THREE.Color(), FLASH = new THREE.Color('#cfd8e4'), PEACH = new THREE.Color('#ffb59a');
    const START = new THREE.Vector3(-60, 0.05, 120), PARK = new THREE.Vector3(-6, 0.05, 6);
    const HEAD = Math.atan2(-(PARK.x - START.x), -(PARK.z - START.z));
    const WADE = new THREE.Vector3(1.5, 0, -9);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const E = f.energy ?? 0.66;
        const { i: ch, u } = cut(p, MARKS);
        const run = every(f, CADENCE[ch]);
        const k = (run.i + ch) % 4;

        // weather and light through the story
        const storm = ch === 5 ? smooth(0, 0.5, u) : ch === 6 ? 1 - 0.4 * smooth(0.3, 1, u) : ch === 7 ? 0.6 * (1 - smooth(0, 0.6, u)) : 0;
        const gold = ch === 7 ? smooth(0.2, 1, u) : ch === 8 ? 1 - 0.4 * smooth(0.6, 1, u) : 0;
        const rose = ch === 8 ? smooth(0.6, 1, u) * 0.6 : ch === 9 ? 0.6 + 0.4 * smooth(0, 0.5, u) : 0;
        const night = ch === 10 ? smooth(0, 0.6, u) : 0;
        c.copy(HAZE).lerp(STORM, storm).lerp(GOLD, gold * 0.6).lerp(ROSE, rose).lerp(NIGHT, night);
        // lightning in the storm: a soft flicker of the sky on the odd downbeat
        if (storm > 0.6 && f.n % 16 === 0) c.lerp(FLASH, 0.5 * beat);
        scene.background.copy(c);
        scene.fog.color.copy(c);
        scene.fog.far = 700 - storm * 420;
        sun.color.set('#fff1dc').lerp(GOLD, gold).lerp(PEACH, rose);
        sun.intensity = 1.2 - storm * 0.7 + gold * 0.5 - night * 0.9;
        hemi.intensity = 1.1 - storm * 0.4 - night * 0.6;
        clouds.forEach((cl, i) => {
          cl.visible = storm > 0.01;
          cl.material.opacity = storm * 0.85;
          cl.position.set(-260 + ((i * 70 + t * 4) % 560), 130 + rnd(i, 32) * 60 - storm * 30, -240 - rnd(i, 33) * 60);
        });
        rays.forEach((r, i) => {
          r.visible = gold > 0.01;
          r.material.opacity = gold * (0.1 + 0.08 * Math.sin(t * 0.7 + i)) * (1 + 0.6 * down * (ch === 8 ? 1 : 0));
        });
        stars.material.opacity = night;

        // the SUV: crossing the savanna, then parked on the bank
        const driving = ch === 1;
        const T = truck.position;
        truck.visible = ch !== 0;
        if (driving) T.lerpVectors(START, PARK, smooth(0, 1, u * 1.05));
        else T.copy(PARK);
        T.y = 0.05 + (driving ? Math.abs(Math.sin(Math.PI * bar)) * 0.06 * E : 0);
        truck.rotation.set(driving ? Math.sin(Math.PI * bar) * 0.015 : 0, HEAD, 0);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 8 : 0; });
        truck.userData.gate.rotation.x = ch >= 9 ? 1.1 : 0;

        // the ronin: out of the SUV, wading, shooting, waiting, sitting at camp
        const R = ronin.position;
        ronin.scale.set(1, 1, 1);
        ronin.rotation.set(0, Math.PI, 0);
        ronin.visible = ch >= 2;
        let wade = 0;
        if (ch === 2) R.set(PARK.x + 2.2, 0.05, PARK.z - 1.5);
        else if (ch === 3) {
          // one step per beat: steps land on the beat, the body bobs between
          const steps = Math.floor(bar) + smooth(0, 0.6, bar % 1);
          const along = Math.min(1, (steps - Math.floor(MARKS[3] * f.len * f.bpm / 60)) / 40);
          wade = Math.max(0, along);
          R.set(lerp(PARK.x + 2.2, WADE.x, wade), 0, lerp(PARK.z - 1.5, WADE.z, wade));
          R.y = -0.35 * smooth(0.25, 0.6, wade) + Math.abs(Math.sin(Math.PI * bar)) * 0.06;
          ronin.rotation.y = Math.PI + 0.2;
        } else if (ch >= 4 && ch <= 8) {
          R.set(WADE.x, -0.35, WADE.z);
          if (ch === 6) { R.y += Math.abs(Math.sin(Math.PI * bar)) * 0.03; ronin.rotation.z = Math.sin(Math.PI * bar / 2) * 0.04; }
          else ronin.rotation.z = 0;
        } else if (ch >= 9) {
          R.set(PARK.x + 2.6, 0.05, PARK.z + 3.2);
          ronin.rotation.set(0, 2.6, 0);
          ronin.scale.set(1, 0.7, 1);
        }
        if (ch < 3 || ch > 8) ronin.rotation.z = 0;
        // the camera: raised in the water, flashing on the downbeat in the climax
        const cam = ronin.userData.cam;
        cam.visible = ch === 4 || ch === 5 || ch >= 7 && ch <= 9;
        const shoot = ch === 8 ? Math.exp(-((bar % 4) * 7)) : ch === 4 || ch === 7 ? Math.exp(-((bar % 8) * 7)) : 0;
        cam.userData.bulb.material.opacity = shoot;
        cam.userData.bulb.scale.setScalar(0.4 + 4 * shoot);
        if (ch >= 9) cam.position.set(0.2, 0.9, -0.3);
        else cam.position.set(0, 1.32, -0.42);

        // keep the reflection in step with the world
        for (const [a, b] of [[truck, mirrorTruck], [ronin, mirrorRonin]]) {
          b.position.copy(a.position);
          b.rotation.copy(a.rotation);
          b.scale.copy(a.scale);
          b.visible = a.visible;
        }
        mirrorTruck.children.forEach((o, i) => { o.rotation.copy(truck.children[i].rotation); });

        // the water: still, until the beat runs through it
        const amp = [0.02, 0.02, 0.02, 0.05, 0.03, 0.3, 0.35, 0.12, 0.2, 0.03, 0.02][ch] * (1 + (ch >= 7 && ch <= 8 ? 1.5 * beat * E : 0)) + storm * 0.2 * beat;
        const cx = R.x, cz = -(R.z + 130);
        for (let i = 0; i < wpos.count; i++) {
          const x = wpos.getX(i), y = wpos.getY(i), d = Math.hypot(x - cx, y - cz);
          wpos.setZ(i, Math.sin(d * 0.6 - t * 3) * amp * Math.exp(-d * 0.02) + (storm > 0 ? Math.sin(x * 1.3 + t * 5) * Math.cos(y * 1.1 - t * 4) * storm * 0.12 : 0));
        }
        wpos.needsUpdate = true;
        water.geometry.computeVertexNormals();
        water.material.opacity = 0.38 + storm * 0.35;
        mirror.position.x = Math.sin(t * 2) * amp * 0.6;
        mirror.scale.x = 1 + amp * 0.01 * Math.sin(t * 3);
        mirror.visible = storm < 0.95;
        palms.forEach((cr, i) => { cr.rotation.y = Math.sin(t * 0.4 + i) * 0.08 + storm * Math.sin(t * 2.3 + i) * 0.25; cr.rotation.z = storm * Math.sin(t * 1.7 + i) * 0.12; });
        fall.material.opacity = 0.7 + 0.15 * Math.sin(t * 5) + 0.1 * beat;
        fall.scale.x = 1 + storm * 1.5 + gold * 0.3;

        // rings: one per beat at the ronin's feet once in the water, scattered by the rain
        const ringsOn = ch >= 3 && ch <= 8;
        for (let i = 0; i < RINGS; i++) {
          const born = Math.floor(bar) - i, age = bar - born;
          const r = rings[i];
          r.visible = ringsOn;
          if (!ringsOn) continue;
          const atFeet = ch === 3 || ch === 4 || ch >= 7;
          const big = ch === 8 && born % 4 === 0 ? 2.5 : 1;
          const x = atFeet ? R.x : R.x + (rnd(born, 51) - 0.5) * 30, z = atFeet ? R.z : R.z - rnd(born, 52) * 30 + 6;
          r.position.set(x, 0.03, z);
          r.scale.setScalar((0.3 + age * (ch === 8 ? 2.2 : 1.4)) * big);
          r.material.opacity = Math.max(0, 1 - age / RINGS) * (ch === 8 ? 0.8 : 0.5) * (0.5 + 0.5 * E);
        }
        // the rain
        rain.visible = storm > 0.05;
        if (rain.visible) {
          rain.material.opacity = 0.55 * storm;
          for (let i = 0; i < DROPS; i++) {
            const x = R.x + (rnd(i, 61) - 0.5) * 60, z = R.z + (rnd(i, 62) - 0.5) * 60 + 5;
            const y = 30 - ((t * 0.9 + rnd(i, 63)) % 1) * 32;
            rainPos.set([x, y, z, x + 0.15, y - 1.2, z], i * 6);
          }
          rainGeo.attributes.position.needsUpdate = true;
        }

        // ---------- the camera: framings cut on the music ----------
        let fov = 45, pov = 'none';
        const bob = beat * (ch === 8 ? 0.14 : 0.04) * E;
        const dx = Math.sin(t * 0.31) * 0.6, dy = Math.cos(t * 0.27) * 0.25;
        if (ch === 0) {
          camera.position.set(lerp(-6, 6, u) + dx, lerp(4, 8, u), 60);
          look.set(20, 60, -280);
          fov = 40;
        } else if (ch === 1) {
          const fx = -Math.sin(HEAD), fz = -Math.cos(HEAD);
          if (k === 0) { camera.position.set(T.x - 16 + dx, 2.4 + bob, T.z + 6); look.set(T.x, 1.3, T.z - 2); }
          else if (k === 1) {
            // the driver's seat: the tepuis ahead through the windscreen
            pov = 'cab';
            camera.position.set(T.x - 0.45 * Math.cos(HEAD) + fx * 0.3, 1.55 + T.y + bob * 0.5, T.z + 0.45 * Math.sin(HEAD) + fz * 0.3);
            look.set(T.x + fx * 40, 6, T.z + fz * 40);
            fov = 62;
          } else if (k === 2) { camera.position.set(T.x + fx * 9 + 2, 0.6, T.z + fz * 9); look.set(T.x, 1.2, T.z); fov = 50; }
          else { camera.position.set(T.x + 18, 22 + dy, T.z + 18); look.set(T.x, 0, T.z - 4); fov = 40; }
        } else if (ch === 2) {
          if (k === 0) { camera.position.set(lerp(-8, 6, run.u) + dx, 1.2, -2); look.set(10, 2, -200); }
          else if (k === 1) { camera.position.set(R.x + 3.5, 1.5 + bob, R.z - 4); look.set(R.x, 1.2, R.z); fov = 40; }
          else if (k === 2) { camera.position.set(-22 + 8 * run.u, 0.25 + run.u, -12); look.set(-14, -3, -160); fov = 42; }
          else { camera.position.set(R.x - 1 + dx * 0.3, 1.7, R.z + 3); look.set(30, 30, -268); fov = 38; }
        } else if (ch === 3) {
          if (k === 0) { camera.position.set(R.x - 1.5 + dx * 0.3, 1.8, R.z + 4.5); look.set(R.x, 1.0, R.z - 4); }
          else if (k === 1) { camera.position.set(R.x + 6, 0.5 + bob, R.z - 1); look.set(R.x, 0.6, R.z); fov = 38; }
          else if (k === 2) {
            // the ronin's own eyes, looking down into the rings around their legs
            pov = 'eyes';
            camera.position.set(R.x, 1.5 + R.y + Math.abs(Math.sin(Math.PI * bar)) * 0.04, R.z);
            look.set(R.x + 0.3 + dx * 0.2, 0, R.z - 2.2);
            fov = 60;
          } else { camera.position.set(R.x + 2 + dx, 0.4, R.z - 22); look.set(R.x, 1.2, R.z); fov = 32; }
        } else if (ch === 4 || ch === 7 || ch === 8) {
          // the viewfinder against wide, reverse and close angles; climax cuts every four beats and orbits
          const kk = ch === 8 ? [0, 1, 2, 3, 4, 1][run.i % 6] : k;
          if (kk === 0 || kk === 4) {
            pov = 'finder';
            camera.position.set(R.x + dx * 0.05, 1.45 + Math.sin(t * 1.1) * 0.02, R.z);
            const tilt = ch === 8 ? (kk === 4 ? -0.6 : 0.4) : smooth(0, 1, run.u);
            look.set(lerp(10, 36, tilt), lerp(40, 4, tilt), -268);
            fov = ch === 8 ? 34 - 6 * run.u : 42;
          } else if (kk === 1) { camera.position.set(R.x + 1, 0.45, R.z - 15 + dx); look.set(R.x, 1.4, R.z); fov = 50; }
          else if (kk === 2) {
            const a = t * (ch === 8 ? 0.35 : 0.12);
            camera.position.set(R.x + Math.cos(a) * 7, 1.6 + dy, R.z + Math.sin(a) * 7);
            look.set(R.x, 1.2, R.z);
          } else { camera.position.set(R.x - 1.6, 1.7, R.z + 2.2); look.set(36, 50, -268); fov = 40; }
        } else if (ch === 5 || ch === 6) {
          if (k === 0) { camera.position.set(dx * 2, 3 + dy, 18); look.set(R.x, 4, -60); fov = 50; }
          else if (k === 1) { camera.position.set(R.x + 3, 1.6 + bob, R.z - 3); look.set(R.x, 1.3, R.z); fov = 40; }
          else if (k === 2) { camera.position.set(R.x + 0.2, 0.35, R.z - 5); look.set(R.x + 3 + dx, 0, R.z - 16); fov = 55; }
          else {
            // the ronin's eyes, hat brim low, looking up into the weather
            pov = 'eyes';
            camera.position.set(R.x, 1.45 + R.y + 0.35, R.z);
            look.set(R.x + 10 + dx * 4, 40 + dy * 10, R.z - 100);
            fov = 58;
          }
        } else if (ch === 9) {
          if (k === 0) { camera.position.set(-14 + dx, 3.5, 26); look.set(-4, 3, -40); fov = 48; }
          else if (k === 1) { camera.position.set(R.x + 3.5, 1.1 + bob, R.z - 1.5); look.set(R.x, 0.9, R.z); fov = 40; }
          else if (k === 2) {
            // over the ronin's shoulder, looking out of the open tailgate at the mesa
            camera.position.set(PARK.x + 0.5, 1.6, PARK.z + 3.4);
            look.set(10 + dx * 3, 20, -268);
            fov = 46;
          } else { camera.position.set(PARK.x - 9, 0.4, PARK.z - 12); look.set(PARK.x, 1.4, PARK.z); fov = 44; }
        } else {
          const back = smooth(0, 1, u);
          camera.position.set(lerp(-12, 0, back) + dx, lerp(3, 10, back), lerp(24, 60, back));
          look.set(-4, lerp(3, 40, back), -200);
          fov = 48;
        }
        camera.position.y += bob * 0.5;
        // every framing creeps in while it holds, so no frame is ever still
        if (pov === 'none') {
          tmp.subVectors(look, camera.position);
          const dist = tmp.length();
          camera.position.addScaledVector(tmp.normalize(), Math.min(dist * 0.25, 2.2) * run.u);
          fov *= 1 - 0.06 * run.u;
        }
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        cab.visible = pov === 'cab';
        wheel.rotation.z = Math.sin(t * 0.9) * 0.15;
        hands[1].position.y = -0.26 + beat * 0.01;
        finder.visible = pov === 'finder';
        dotRec.visible = Math.floor(t * 2) % 2 === 0;
        focus.scale.setScalar(1 + 0.3 * beat);
        // the shutter closes on the photograph's beat
        const close = ch === 8 ? Math.exp(-((bar % 4) * 9)) : Math.exp(-((bar % 8) * 9));
        shutters.forEach((s) => { s.position.y = s.userData.d * (0.1 + 0.15 * (1 - close)); });
        if (pov === 'finder' || pov === 'eyes') ronin.visible = mirrorRonin.visible = false;

        // the cuts: a soft white flash in the light, a dark dip in the storm
        const flash = (pov === 'finder' && ch === 8 ? 0.3 * close : 0) + run.hit * (ch === 8 ? 0.4 : ch === 7 ? 0.3 : ch >= 5 && ch <= 6 ? 0 : 0.15) + (storm > 0.6 && f.n % 16 === 0 ? 0.25 * beat : 0);
        veil.material.color.set(storm > 0.3 ? '#cfd8e4' : '#fff4e0');
        veil.material.opacity = Math.min(0.45, flash);
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
