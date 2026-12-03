// Lose Yourself to Dance — Daft Punk, Pharrell Williams. A warm, insistent
// invitation: stop thinking, let the groove carry you; joy that needs no reason.
// STYLE: disco mirrorball 3D: a faceted ball throwing spots, a floor of light
// tiles, chrome and gold on desert night.
// STORY: camped alone in the desert, the ronin sits on the tailgate. A
// mirrorball comes down out of the stars, the sand lights up in tiles, and the
// ronin dances until dawn among people made of light.
//   0 the camp, a glint in the sky (title)   1 on the tailgate, the ball descends
//   2 the sand lights up in tiles             3 the ronin's eyes: feet and hands on the floor
//   4 wide orbit: dancing among light people  5 dawn: the ball rises, still swaying
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fff6e2', accent: '#e8c26a', scrim: '#0a0908' },
  style: { overlay: '', grade: 'contrast(1.05)', type: 'sans' },
  bloom: { strength: 0.7, radius: 0.5, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Out here nothing asks you to move.' },
    { at: 0.32, until: 0.47, text: 'Then the ground starts keeping time.' },
    { at: 0.48, until: 0.63, text: 'Stop counting. Let your feet decide.' },
    { at: 0.64, until: 0.81, text: 'Everyone you ever danced with is here tonight.' },
    { at: 0.84, until: 0.97, text: 'The light comes up. You keep moving anyway.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050508');
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1500);
    scene.add(camera);
    const NIGHT = new THREE.Color('#050508'), DAWN = new THREE.Color('#d9a27a');

    const starPos = [];
    for (let i = 0; i < 900; i++) {
      const a = rnd(i, 1) * TAU, e = 0.04 + rnd(i, 2) * 1.4;
      starPos.push(Math.cos(a) * Math.cos(e) * 600, Math.sin(e) * 600, Math.sin(a) * Math.cos(e) * 600);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f4ecdc', size: 1.8, sizeAttenuation: false, transparent: true }));
    scene.add(stars);

    scene.add(new THREE.HemisphereLight('#c9c3d8', '#1b1712', 0.5));
    const key = new THREE.DirectionalLight('#ffe6b0', 1.2);
    key.position.set(10, 30, 15);
    scene.add(key);
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshLambertMaterial({ color: '#1b1712' }));
    sand.rotation.x = -Math.PI / 2;
    scene.add(sand);
    const dunes = new THREE.Group();
    for (let i = 0; i < 18; i++) {
      const dn = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#241d16' }));
      const a = rnd(i, 3) * TAU, d = 120 + rnd(i, 4) * 200;
      dn.position.set(Math.cos(a) * d, 0, Math.sin(a) * d);
      dn.scale.set(40 + rnd(i, 5) * 60, 8 + rnd(i, 6) * 18, 30 + rnd(i, 7) * 40);
      dunes.add(dn);
    }
    scene.add(dunes);

    // the floor: tiles that light in the sand, spreading out from the dancer
    const G = 17, tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ color: '#ffffff' }), G * G);
    const d = new THREE.Object3D();
    for (let i = 0; i < G * G; i++) {
      d.position.set(((i % G) - (G - 1) / 2) * 1.85, 0.02, (Math.floor(i / G) - (G - 1) / 2) * 1.85);
      d.rotation.x = -Math.PI / 2;
      d.updateMatrix();
      tiles.setMatrixAt(i, d.matrix);
      tiles.setColorAt(i, new THREE.Color('#000000'));
    }
    scene.add(tiles);
    const TILE = ['#e8c26a', '#d86aa0', '#5ec4d8', '#f2efe6'].map((h) => new THREE.Color(h));
    const tc = new THREE.Color();

    // the mirrorball: every facet catches the light on its own beat
    const ballGeo = new THREE.IcosahedronGeometry(1.6, 3);
    const faces = ballGeo.attributes.position.count / 3;
    const ballCol = new Float32Array(faces * 9);
    ballGeo.setAttribute('color', new THREE.BufferAttribute(ballCol, 3));
    const ball = new THREE.Mesh(ballGeo, new THREE.MeshBasicMaterial({ vertexColors: true }));
    const halo = kit.glow(THREE, '#fff2d0', 9);
    ball.add(halo);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 400, 4), new THREE.MeshBasicMaterial({ color: '#c8c0b0' }));
    string.position.y = 201;
    ball.add(string);
    scene.add(ball);

    // spots the ball throws across the sand
    const SP = 320, spotPos = new Float32Array(SP * 3);
    const sp = new THREE.BufferGeometry();
    sp.setAttribute('position', new THREE.BufferAttribute(spotPos, 3));
    const spots = new THREE.Points(sp, new THREE.PointsMaterial({ color: '#fff4dc', size: 0.7, map: kit.dot(THREE), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    scene.add(spots);

    const truck = kit.suv3d(THREE, { paint: 0x15151a, glass: 0x2a2a36, lights: false });
    truck.position.set(-6, 0, -9);
    truck.rotation.y = 0.6;
    truck.userData.gate.rotation.x = 1.15;
    const lantern = kit.glow(THREE, '#ffc070', 2.4);
    lantern.position.set(-4.3, 1.4, -6.6);
    scene.add(truck, lantern);
    const ronin = kit.walker3d(THREE, 0x08080a);
    scene.add(ronin);

    // people made of light, dancing in a ring
    const crowd = [];
    for (let i = 0; i < 14; i++) {
      const f = kit.walker3d(THREE, TILE[i % 4].clone().multiplyScalar(0.55));
      f.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.blending = THREE.AdditiveBlending; o.material.depthWrite = false; } });
      const a = (i / 14) * TAU, r = 4 + (i % 3) * 2.2;
      f.userData = { a, r };
      crowd.push(f);
      scene.add(f);
    }

    // through the ronin's own eyes: boots and clapping hands
    const me = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: '#0a0a0c' });
    const feet = [0, 1].map((k) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.34), dark); me.add(b); return b; });
    const hands = [0, 1].map(() => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), dark); me.add(h); return h; });
    camera.add(me);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const dawn = shot === 5 ? smooth(0, 0.9, u) : 0;
        scene.background.copy(NIGHT).lerp(DAWN, dawn * 0.8);
        stars.material.opacity = 1 - dawn;

        // the ball comes down, hangs, then rises at dawn
        const by = [60, lerp(60, 7, smooth(0, 0.9, u)), 7, 7, 7, lerp(7, 40, smooth(0.2, 1, u))][shot];
        ball.position.set(0, by, 0);
        ball.rotation.y = t * 0.5;
        const k2 = Math.floor(bar * 2);
        for (let f = 0; f < faces; f++) {
          const v = 0.25 + 0.75 * (rnd(f, k2) < 0.12 ? 1 : rnd(f, 7) * 0.5) + 0.3 * beat * rnd(f, 3);
          for (let k = 0; k < 3; k++) ballCol.set([v, v * 0.96, v * 0.88], f * 9 + k * 3);
        }
        ballGeo.attributes.color.needsUpdate = true;
        halo.material.opacity = (shot === 0 ? 0.6 : 0.4 + 0.3 * beat) * (1 - dawn * 0.6);

        const lit = shot >= 1 ? (shot === 1 ? smooth(0.5, 1, u) : 1) * (1 - dawn * 0.7) : 0;
        for (let i = 0; i < SP; i++) {
          const a = rnd(i, 11) * TAU + t * 0.5, r = 2 + rnd(i, 12) * 26;
          spotPos.set([Math.cos(a) * r, 0.05, Math.sin(a) * r], i * 3);
        }
        sp.attributes.position.needsUpdate = true;
        spots.material.opacity = lit * (0.5 + 0.5 * beat);
        spots.visible = shot >= 1 && by < 40;

        // tiles light outward from the centre, on the beat
        const reach = [0, 0, lerp(0, 12, smooth(0, 0.8, u)), 12, 12, lerp(12, 3, dawn)][shot];
        const kb = Math.floor(bar);
        for (let i = 0; i < G * G; i++) {
          const x = (i % G) - (G - 1) / 2, z = Math.floor(i / G) - (G - 1) / 2;
          const on = Math.hypot(x, z) < reach && rnd(i, kb) < 0.55;
          tc.copy(TILE[Math.floor(rnd(i, kb + 99) * 4)]).multiplyScalar(on ? 0.55 + 0.35 * beat : 0.02);
          tiles.setColorAt(i, tc);
        }
        tiles.instanceColor.needsUpdate = true;

        // the ronin: sat on the tailgate, then up, then dancing
        const dancing = shot >= 3;
        ronin.visible = shot !== 3;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (shot <= 1) {
          ronin.position.set(-3.7, 0.55, -6.2);
          ronin.scale.set(1, 0.7, 1);
          ronin.rotation.y = 2.4 + (shot === 1 ? -smooth(0.2, 0.9, u) * 0.8 : 0);
        } else if (shot === 2) {
          ronin.position.set(lerp(-3, 0, smooth(0, 0.7, u)), 0, lerp(-5, 0, smooth(0, 0.7, u)));
          ronin.rotation.y = Math.atan2(-ronin.position.x, -ronin.position.z) + Math.PI;
        } else {
          ronin.position.set(0, 0, 0);
          kit.dance3d(ronin, bar / 2, t * 0.2);
        }
        crowd.forEach((f, i) => {
          f.visible = shot === 4 || (shot === 5 && u < 0.5);
          const { a, r } = f.userData;
          f.position.set(Math.cos(a + t * 0.15) * r, 0, Math.sin(a + t * 0.15) * r);
          f.rotation.set(0, 0, 0);
          kit.dance3d(f, bar / 2 + i * 0.37, -a);
          f.children.forEach((o) => { o.material.opacity = shot === 5 ? 1 - u * 2 : 0.9; });
        });

        // first person: looking down at the floor, boots stepping, hands clapping
        me.visible = shot === 3;
        const step = Math.sin(bar * Math.PI);
        feet[0].position.set(-0.16, -0.46 + Math.max(0, step) * 0.07, -0.95 - Math.max(0, step) * 0.08);
        feet[1].position.set(0.16, -0.46 + Math.max(0, -step) * 0.07, -0.95 - Math.max(0, -step) * 0.08);
        const clap = Math.exp(-6 * ((bar / 2) % 1));
        hands[0].position.set(-0.04 - 0.16 * (1 - clap), -0.12, -0.6);
        hands[1].position.set(0.04 + 0.16 * (1 - clap), -0.12, -0.6);

        camera.fov = [50, 42, 48, 70, 46, 44][shot];
        if (shot === 0) { camera.position.set(9, 2.2, 12); look.set(-4, 4, -10); }
        if (shot === 1) { camera.position.set(-0.5, 1.3, -2.5); look.set(-3.7, lerp(1.2, 2.6, u), -6.2); }
        if (shot === 2) { camera.position.set(lerp(14, 11, u), 7, 14); look.set(0, 0.5, 0); }
        if (shot === 3) {
          camera.position.set(Math.sin(bar * Math.PI) * 0.06, 1.62 + Math.abs(Math.sin(bar * Math.PI)) * 0.05, 0);
          look.set(Math.sin(t * 0.3) * 0.6 + px * 0.4, 0, -1.6 + py * 0.3);
        }
        if (shot === 4) { const a = t * 0.18; camera.position.set(Math.cos(a) * 13, 3.5, Math.sin(a) * 13); look.set(0, 2.5, 0); }
        if (shot === 5) { camera.position.set(4, 1.6, 9); look.set(-1, lerp(1.6, 6, u), -4); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
