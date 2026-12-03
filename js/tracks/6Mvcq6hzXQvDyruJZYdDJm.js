// Sukidakara — gentle, unconditional love: no reason needed beyond liking someone.
// STYLE: a soft gouache field: flat, chalky colour, no texture, thousands of
// small wildflowers swaying, warm ochre light going slowly to evening.
// STORY: the SUV is camped in a dry flower field; the ronin sits beside it;
// petals lift; someone walks through the flowers and sits down too.
//   0 the field, the SUV small in it (title)  1 low in the flowers: sitting beside the SUV
//   2 close: petals lift off around them      3 someone comes through the field
//   4 side by side, the sun going down         5 evening from above, a light on in the SUV
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#3b2c1c', accent: '#b5622f', scrim: '#e9dcc2' },
  style: { overlay: 'grain', grade: 'sepia(0.15) saturate(1.1)', type: 'serif' },
  acts: [
    { at: 0.16, until: 0.31, text: 'Nowhere to be. The engine ticks as it cools.' },
    { at: 0.32, until: 0.47, text: 'The field lets go of a little of itself.' },
    { at: 0.48, until: 0.63, text: 'Someone comes through the flowers, not hurrying.' },
    { at: 0.64, until: 0.81, text: 'No reason needed. You like them. That is the reason.' },
    { at: 0.84, until: 0.97, text: 'Stay a while. The light is in no rush either.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 400);
    const DAY = [new THREE.Color('#f2e3c0'), new THREE.Color('#e8c58c')];
    const DUSK = [new THREE.Color('#e7a77e'), new THREE.Color('#c86e5a')];
    const EVE = [new THREE.Color('#3a3354'), new THREE.Color('#a0607a')];
    scene.fog = new THREE.Fog('#e8c58c', 18, 70);

    // the sky: a dome painted top to horizon, repainted as the evening comes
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

    // the ground: dry ochre, darker in the hollows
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
      // thicker near camp, thinning out with distance
      const r = 2.3 + Math.pow(rnd(i, 1), 1.6) * 28, a = rnd(i, 2) * TAU;
      flower.push({ x: Math.cos(a) * r, z: Math.sin(a) * r - 2, h: 0.35 + rnd(i, 3) * 0.55, ph: rnd(i, 4) * TAU, lean: (rnd(i, 5) - 0.5) * 0.3 });
      heads.setColorAt(i, col.set(HEADS[i % HEADS.length]));
    }
    scene.add(stems, heads);

    // camp: the SUV, tailgate up, a lamp inside for later
    const truck = kit.suv3d(THREE, { paint: 0x9a7552, glass: 0xc9b48e, lights: false });
    truck.position.set(2.6, 0, -3.8);
    truck.rotation.y = -0.5;
    truck.userData.gate.rotation.x = 1.2;
    truck.traverse((o) => { if (o.material) o.material.fog = false; });
    const lamp = kit.glow(THREE, '#ffcf87', 3.2);
    lamp.position.set(2.6, 1.4, -3.8);
    scene.add(truck, lamp);

    // the two of them; sitting is a figure folded down
    const me = kit.walker3d(THREE, 0x3b2c1c), them = kit.walker3d(THREE, 0x7a3e2a);
    scene.add(me, them);

    // petals lifting off and drifting
    const P = 260, petalPos = new Float32Array(P * 3), petalCol = new Float32Array(P * 3);
    for (let i = 0; i < P; i++) {
      col.set(HEADS[(i * 3) % HEADS.length]);
      petalCol.set([col.r, col.g, col.b], i * 3);
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
    petalGeo.setAttribute('color', new THREE.BufferAttribute(petalCol, 3));
    const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(petals);

    // the ronin's own body, for the shots seen through their eyes: lit (the rest of the film is flat
    // gouache) so knuckles and fingers read; it rides on the camera
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#fff1d8', '#6b5030', 1.6));
    const sunLight = new THREE.DirectionalLight('#ffe2b8', 1.6);
    sunLight.position.set(-3, 5, 3);
    scene.add(sunLight);
    const skin = new THREE.MeshLambertMaterial({ color: '#c99470' }), sleeve = new THREE.MeshLambertMaterial({ color: '#4a3826' });
    const box = (sx, sy, sz, mat, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); b.position.set(x, y, z); return b; };
    const makeHand = (side) => {
      const g = new THREE.Group();
      g.add(box(0.085, 0.026, 0.09, skin, 0, 0, 0)); // palm
      for (let n = 0; n < 4; n++) {
        const len = 0.07 - Math.abs(n - 1.4) * 0.009;
        const f = box(0.017, 0.018, len, skin, (n - 1.5) * 0.022, 0.004, -0.045 - len / 2);
        f.rotation.x = 0.12; // a little cupped
        g.add(f);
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
    camera.add(hands, knees);
    const look = new THREE.Vector3(), top = new THREE.Color(), bot = new THREE.Color();
    const SEAT = new THREE.Vector3(-0.4, 0, -1.2);

    return {
      scene,
      camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);
        // the hour: afternoon, then dusk over shots 4–5
        const dusk = shot === 4 ? smooth(0, 1, u) : shot === 5 ? 1 : 0;
        const eve = shot === 5 ? smooth(0, 0.8, u) : 0;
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
        stars.material.opacity = eve * (0.7 + 0.3 * beat);
        ground.material.color.setScalar(1 - 0.55 * eve - 0.1 * dusk);
        stems.material.color.set('#7d7a3c').multiplyScalar(1 - 0.55 * eve);
        heads.material.color.setScalar(1 - 0.5 * eve);
        lamp.material.opacity = eve * (0.85 + 0.15 * Math.sin(t * 2));

        // the breeze: slow, warm, with a soft swell on each bar
        const breeze = 0.12 + 0.05 * Math.sin(t * 0.4) + 0.04 * beat;
        for (let i = 0; i < N; i++) {
          const f = flower[i];
          const sway = Math.sin(t * 1.1 + f.ph + f.x * 0.15) * breeze + f.lean;
          dummy.position.set(f.x, 0, f.z);
          dummy.rotation.set(0, 0, sway);
          dummy.scale.set(1, f.h, 1);
          dummy.updateMatrix();
          stems.setMatrixAt(i, dummy.matrix);
          dummy.position.set(f.x - Math.sin(sway) * f.h, Math.cos(sway) * f.h, f.z);
          dummy.rotation.set(t * 0.2 + f.ph, 0, 0);
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
        }
        stems.instanceMatrix.needsUpdate = true;
        heads.instanceMatrix.needsUpdate = true;

        // petals: none at first, a lift in shot 2, a slow drift after
        const lift = shot === 2 ? smooth(0, 0.6, u) : shot >= 3 ? 0.6 : 0;
        const pp = petalGeo.attributes.position.array;
        for (let i = 0; i < P; i++) {
          const life = (t * (0.05 + 0.05 * rnd(i, 1)) + rnd(i, 2)) % 1;
          const a = rnd(i, 3) * TAU, r = 0.5 + rnd(i, 4) * 4;
          pp[i * 3] = SEAT.x + Math.cos(a) * r + life * 3 + Math.sin(t + i) * 0.2;
          pp[i * 3 + 1] = 0.5 + life * 4 * lift;
          pp[i * 3 + 2] = SEAT.z + Math.sin(a) * r - life;
        }
        petalGeo.attributes.position.needsUpdate = true;
        petals.material.opacity = lift * (1 - eve * 0.5);
        petals.visible = lift > 0;

        // the ronin sits beside the SUV the whole film
        const sitting = (fig) => { fig.scale.set(1, 0.6, 1); fig.rotation.set(0, 0, 0); };
        sitting(me);
        me.position.copy(SEAT);
        me.rotation.y = 0.4;
        // the other one: absent, then walking in from across the field, then sitting alongside
        them.visible = shot >= 3;
        if (shot === 3) {
          const q = smooth(0, 0.92, u);
          them.scale.set(1, 1, 1);
          // seen from where the ronin sits, so they stop a couple of steps off rather than walk into the lens
          const end = [SEAT.x - 2.0, SEAT.z - 2.2];
          them.position.set(lerp(-14, end[0], q), Math.abs(Math.sin(u * 40)) * 0.03 * (1 - q), lerp(-16, end[1], q));
          them.rotation.set(0, Math.atan2(end[0] + 14, end[1] + 16) + Math.PI, 0);
        } else if (shot > 3) {
          sitting(them);
          them.position.set(SEAT.x - 0.95, 0, SEAT.z - 0.25);
          them.rotation.y = 0.4;
        }

        // first person: shot 2's second half looks down into the ronin's own open hands as the petals lift;
        // shot 3 is seen from where they sit, knees up, watching someone come through the field
        const pov = (shot === 2 && u >= 0.45) || shot === 3;
        me.visible = !pov;
        hands.visible = pov;
        knees.visible = shot === 3;
        if (shot === 2) {
          // palms up, cupped, held out low in front; the breeze rocks them a touch
          const rock = Math.sin(t * 0.9) * 0.03;
          handL.position.set(-0.08, -0.11, -0.4); handL.rotation.set(0.55, 0.25, -0.35 + rock);
          handR.position.set(0.08, -0.11, -0.4); handR.rotation.set(0.55, -0.25, 0.35 - rock);
        } else {
          // resting on the knees, palms down, fingers over the kneecaps
          handL.position.set(-0.14, -0.15, -0.78); handL.rotation.set(0.35, 0.15, 0);
          handR.position.set(0.14, -0.15, -0.78); handR.rotation.set(0.35, -0.15, 0);
        }
        // palms up shows the palm's underside: flip the hand over so the palm face is the lit one
        if (shot === 2) { handL.rotation.z += Math.PI; handR.rotation.z -= Math.PI; }

        camera.fov = pov ? 62 : [42, 40, 34, 46, 32, 50][shot];
        if (shot === 0) { camera.position.set(lerp(-16, -13, u), 3.2, 16); look.set(0, 0.6, -2); }
        if (shot === 1) { camera.position.set(lerp(-4.6, -3.8, u), 1.25, 3.4); look.set(SEAT.x + 0.8, 0.55, SEAT.z - 0.4); }
        const EYE = new THREE.Vector3(SEAT.x, 0.98, SEAT.z);
        if (shot === 2 && !pov) { camera.position.set(SEAT.x - 1.6, 0.9, SEAT.z + 2.4); look.set(SEAT.x, lerp(0.6, 1.2, u / 0.45), SEAT.z - 0.5); }
        if (shot === 2 && pov) {
          // eyes down at the hands, then lifting to follow the petals up
          const up = smooth(0.6, 1, u);
          camera.position.copy(EYE);
          look.set(SEAT.x - 0.6, lerp(0.2, 1.6, up), SEAT.z - 1.4);
        }
        if (shot === 3) {
          // the head turns slowly as they come closer
          const q = smooth(0, 0.92, u);
          camera.position.copy(EYE);
          look.set(lerp(-9, SEAT.x - 2.0, q), lerp(0.75, 0.85, q), lerp(-11, SEAT.z - 2.2, q));
        }
        if (shot === 4) { camera.position.set(SEAT.x - 0.4 + Math.sin(t * 0.2) * 0.1, 1.15, SEAT.z + lerp(2.6, 2.2, u)); look.set(SEAT.x - 0.5, 0.55, SEAT.z); }
        if (shot === 5) { camera.position.set(lerp(-6, -7, u), lerp(6, 8, u), lerp(9, 11, u)); look.set(0, 0.4, -2); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
