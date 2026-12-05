// Lose Yourself to Dance — Daft Punk, Pharrell Williams. A warm, insistent
// invitation: stop thinking, let the groove carry you; joy that needs no reason.
// STYLE: disco mirrorball 3D: a faceted ball throwing spots, a floor of light
// tiles, chrome and gold on desert night.
// STORY: camped alone in the desert, the ronin sits on the tailgate, one foot
// tapping. A mirrorball comes down out of the stars and the sand lights up in
// tiles. The ronin hangs back behind the camera at first, then walks out and
// dances; people made of light arrive one by one, even the SUV flashes its
// lights in time, and at the top of the night everyone is moving together. At
// dawn the ball rises and the light people fade, and the ronin is back on the
// tailgate, still keeping time.
//   0 the camp, a glint in the sky (title)  1 on the tailgate      2 the ball comes down
//   3 the ground keeps time                 4 hanging back, camera  5 out onto the floor
//   6 others arrive, made of light          7 even the car joins    8 faster (build)
//   9 everyone together (climax)            10 dawn, still moving   11 back on the tailgate
// First-person shots: out of the open tailgate, boots over the edge (1, 2, 11), own feet
// and clapping hands on the floor (5-9).
const MARKS = [0, 0.05, 0.13, 0.21, 0.3, 0.39, 0.48, 0.58, 0.68, 0.78, 0.88, 0.95];
const SHOTS = [
  ['camp'],
  ['gate', 'out', 'camp'],
  ['up', 'out', 'camp', 'gate'],
  ['wide', 'gate', 'top'],
  ['photo', 'wide', 'close'],
  ['pov', 'orbit', 'close'],
  ['orbit', 'wide', 'pov', 'close'],
  ['truck', 'orbit', 'top', 'pov'],
  ['top', 'close', 'orbit', 'pov', 'truck'],
  ['orbit', 'top', 'close', 'pov', 'wide'],
  ['wide', 'close', 'up'],
  ['gate', 'out', 'camp'],
];

export default {
  kind: '3d',
  look: { fg: '#fff6e2', accent: '#e8c26a', scrim: '#0a0908' },
  style: { overlay: '', grade: 'contrast(1.05)', type: 'sans', kick: 0.6 },
  bloom: { strength: 0.7, radius: 0.5, threshold: 0.55 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Out here nothing asks you to move.' },
    { at: 0.13, until: 0.205, text: 'A light comes down slowly out of the stars.' },
    { at: 0.21, until: 0.295, text: 'Then the ground starts keeping time.' },
    { at: 0.3, until: 0.385, text: 'You hang back behind the camera.' },
    { at: 0.39, until: 0.475, text: 'Stop counting. Let your feet decide.' },
    { at: 0.48, until: 0.575, text: 'Others arrive, made of light.' },
    { at: 0.58, until: 0.675, text: 'Even the car keeps time.' },
    { at: 0.68, until: 0.775, text: 'Faster. Nobody watching but the stars.' },
    { at: 0.78, until: 0.875, text: 'Everyone you ever danced with is here tonight.' },
    { at: 0.88, until: 0.945, text: 'The light comes up. You keep moving anyway.' },
    { at: 0.95, until: 0.995, text: 'Back on the tailgate, still keeping time.' },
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

    const truck = kit.suv3d(THREE, { paint: 0x15151a, glass: 0x2a2a36, lights: true, head: 0xfff2cc, tail: 0xff6a5a });
    truck.position.set(-6, 0, -9);
    truck.rotation.y = 0.6;
    truck.userData.gate.rotation.x = 1.15;
    const halos = [];
    truck.traverse((o) => { if (o.isSprite) halos.push(o); });
    const lantern = kit.glow(THREE, '#ffc070', 2.2);
    lantern.position.set(-4.4, 1.5, -7.0);
    scene.add(truck, lantern);
    const ronin = kit.walker3d(THREE, 0x08080a);
    scene.add(ronin);
    // a pool of warm light under the dancer, so the ronin reads against the floor
    const pool = kit.glow(THREE, '#ffe2a0', 6);
    pool.position.set(0, 0.1, 0);
    scene.add(pool);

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
    const feet = [0, 1].map(() => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.34), dark); me.add(b); return b; });
    const hands = [0, 1].map(() => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), dark); me.add(h); return h; });
    camera.add(me);
    const look = new THREE.Vector3(), tmp = new THREE.Vector3();
    const SIT = new THREE.Vector3(-3.7, 0.55, -6.2), EDGE = new THREE.Vector3(-2.6, 0, -4.2);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, energy } = f;
        const { i: ch, u } = cut(p, MARKS);
        const e = kit.every(f, ch === 8 || ch === 9 ? 4 : 8);
        const list = SHOTS[ch], shot = list[e.i % list.length];
        const amp = (0.6 + 0.4 * energy) * (ch >= 8 && ch <= 9 ? 1.3 : ch >= 5 ? 1 : 0.7);
        const bob = Math.abs(Math.sin(bar * Math.PI));
        const dawn = ch === 10 ? smooth(0, 0.9, u) : ch === 11 ? 1 : 0;
        scene.background.copy(NIGHT).lerp(DAWN, dawn * 0.8);
        stars.material.opacity = 1 - dawn;

        // the ball comes down, hangs, then rises at dawn
        const by = ch <= 1 ? 60 : ch === 2 ? lerp(60, 7, smooth(0, 0.9, u)) : ch <= 9 ? 7 + 0.15 * Math.sin(t) : ch === 10 ? lerp(7, 40, smooth(0.2, 1, u)) : 44;
        ball.position.set(0, by, 0);
        ball.rotation.y = t * (ch >= 8 && ch <= 9 ? 1.1 : 0.5);
        const k2 = Math.floor(bar * 2);
        for (let q = 0; q < faces; q++) {
          const v = 0.25 + 0.75 * (rnd(q, k2) < 0.12 ? 1 : rnd(q, 7) * 0.5) + 0.3 * beat * rnd(q, 3);
          for (let k = 0; k < 3; k++) ballCol.set([v, v * 0.96, v * 0.88], q * 9 + k * 3);
        }
        ballGeo.attributes.color.needsUpdate = true;
        halo.material.opacity = (ch === 0 ? 0.6 : 0.4 + 0.3 * beat) * (1 - dawn * 0.6);

        const lit = ch >= 2 ? (ch === 2 ? smooth(0.5, 1, u) : 1) * (1 - dawn * 0.7) : 0;
        const spin = t * (ch >= 8 && ch <= 9 ? 1.1 : 0.5);
        for (let i = 0; i < SP; i++) {
          const a = rnd(i, 11) * TAU + spin, r = 2 + rnd(i, 12) * 26;
          spotPos.set([Math.cos(a) * r, 0.05, Math.sin(a) * r], i * 3);
        }
        sp.attributes.position.needsUpdate = true;
        spots.material.opacity = lit * (0.5 + 0.5 * beat);
        spots.visible = ch >= 2 && by < 40;

        // tiles light outward from the centre, a new pattern on every beat; rings on the downbeat
        const reach = ch <= 2 ? 0 : ch === 3 ? lerp(0, 12, smooth(0, 0.8, u)) : ch <= 9 ? 12 : ch === 10 ? lerp(12, 3, dawn) : 2;
        const kb = Math.floor(bar), ring = (bar % 4) * 3;
        for (let i = 0; i < G * G; i++) {
          const x = (i % G) - (G - 1) / 2, z = Math.floor(i / G) - (G - 1) / 2, d0 = Math.hypot(x, z);
          const wave = ch >= 7 && ch <= 9 && Math.abs(d0 - ring) < 0.9 ? 1 : 0;
          const on = d0 < reach && (rnd(i, kb) < 0.55 || wave);
          tc.copy(TILE[Math.floor(rnd(i, kb + 99) * 4)]).multiplyScalar(on ? 0.55 + 0.35 * beat + 0.3 * wave : ch <= 2 ? (ch && rnd(i, kb + 7) < 0.03 + 0.05 * (ch === 2 ? u : 0) ? 0.25 * (0.4 + 0.6 * beat) : 0) : 0.02);
          tiles.setColorAt(i, tc);
        }
        tiles.instanceColor.needsUpdate = true;

        // the ronin: on the tailgate, then at the edge with the camera, then out dancing
        ronin.visible = shot !== 'pov' && shot !== 'out';
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        const sitting = ch <= 2 || ch === 11 || (ch === 3 && u < 0.75);
        if (sitting) {
          ronin.position.copy(SIT);
          ronin.scale.set(1, 0.7, 1);
          // a nod on every beat, harder once the ground is keeping time
          ronin.rotation.y = 2.4 - (ch === 2 ? smooth(0.2, 0.9, u) * 0.8 : ch >= 3 && ch < 11 ? 0.8 : 0);
          ronin.rotation.x = 0.06 * (1 - bob) * (ch >= 2 ? 1.6 : 1);
        } else if (ch === 3 || ch === 4) {
          // standing at the edge of the light, hanging back
          const q = ch === 3 ? smooth(0.75, 1, u) : 1;
          ronin.position.lerpVectors(SIT, EDGE, q).setY(0);
          ronin.rotation.y = Math.atan2(ronin.position.x, ronin.position.z);
          if (ch === 4) {
            kit.shoot3d(THREE, ronin, bar);
            ronin.userData.cam.visible = true;
            ronin.rotation.z = Math.sin(bar * Math.PI) * 0.03;
          }
        } else if (ch === 5 && u < 0.3) {
          // the walk out: one step per beat
          const q = smooth(0, 0.3, u);
          ronin.position.lerpVectors(EDGE, tmp.set(0, 0, 0), q);
          ronin.position.y = bob * 0.06;
          ronin.rotation.y = Math.atan2(ronin.position.x, ronin.position.z);
          ronin.rotation.z = Math.sin(bar * Math.PI) * 0.06;
        } else {
          ronin.position.set(0, 0, 0);
          kit.dance3d(ronin, ch >= 8 && ch <= 9 ? bar : bar / 2, t * 0.2);
        }
        pool.visible = !sitting && ch !== 4 && ch < 11;
        pool.material.opacity = 0.35 + 0.35 * beat;

        // the light people arrive one by one, step in and out of the ring on the downbeat
        const many = ch === 6 ? 1 + Math.floor(u * 14) : ch >= 7 && ch <= 10 ? 14 : 0;
        crowd.forEach((c, i) => {
          c.visible = i < many && !(ch === 10 && u > 0.7);
          const { a, r } = c.userData;
          const rr = r * (1 - 0.12 * down * (ch >= 8 ? 1 : 0.5));
          c.position.set(Math.cos(a + t * 0.15) * rr, 0, Math.sin(a + t * 0.15) * rr);
          c.rotation.set(0, 0, 0);
          kit.dance3d(c, (ch >= 8 && ch <= 9 ? bar : bar / 2) + i * 0.37, -a);
          c.children.forEach((o) => { o.material.opacity = ch === 10 ? 0.9 * (1 - smooth(0, 0.7, u)) : 0.9; });
        });

        // the SUV joins in: lights flash on every beat
        const flashing = ch >= 7 && ch <= 9 ? 0.2 + 0.8 * beat : ch === 0 || ch === 1 ? 0 : 0.25;
        halos.forEach((hs) => { hs.material.opacity = flashing; });
        lantern.material.opacity = 0.6 + 0.4 * (ch <= 2 || ch >= 10 ? 0.5 + 0.5 * Math.sin(t * 2) : beat);

        // first person: boots and hands
        me.visible = shot === 'pov' || shot === 'out';
        const step = Math.sin(bar * Math.PI);
        if (shot === 'out') {
          // boots hanging over the tailgate, swinging in time
          feet[0].position.set(-0.2, -0.36 + Math.max(0, step) * 0.05, -0.85 - Math.max(0, step) * 0.1);
          feet[1].position.set(0.2, -0.36 + Math.max(0, -step) * 0.05, -0.85 - Math.max(0, -step) * 0.1);
          hands.forEach((hd) => { hd.visible = false; });
        } else {
          feet[0].position.set(-0.16, -0.46 + Math.max(0, step) * 0.07, -0.95 - Math.max(0, step) * 0.08);
          feet[1].position.set(0.16, -0.46 + Math.max(0, -step) * 0.07, -0.95 - Math.max(0, -step) * 0.08);
          const clap = Math.exp(-6 * ((bar / 2) % 1));
          hands.forEach((hd) => { hd.visible = true; });
          hands[0].position.set(-0.04 - 0.16 * (1 - clap), -0.12, -0.6);
          hands[1].position.set(0.04 + 0.16 * (1 - clap), -0.12, -0.6);
        }

        // framings; each one drifts, and the lens punches in on the downbeat
        const s = e.u, rp = ronin.position;
        let fov = 46;
        if (shot === 'camp') { camera.position.set(0.8 - s * 1.2, 1.6 + Math.sin(t * 0.3) * 0.2, 0.8 - s * 0.5); look.set(-4.2, 2.2, -7); fov = 52; }
        if (shot === 'gate') { camera.position.set(0.6 + Math.sin(t * 0.2) * 0.4, 1.3, -1.2 + s * 0.6); look.set(SIT.x - 0.4, 1.2, SIT.z - 0.4); fov = 40; }
        if (shot === 'out') {
          camera.position.set(-4.35 + Math.sin(t * 0.3) * 0.05, 1.2 + bob * 0.015, -6.75);
          look.set(3 + Math.sin(t * 0.25) * 4, 2.2 + (ch === 2 ? smooth(0, 1, u) * -1 : 0) + Math.sin(t * 0.17) * 0.8, 4);
          fov = 60;
        }
        if (shot === 'up') { camera.position.set(2 + s, 0.7, 6 - s); look.set(0, by * 0.8, 0); fov = 55; }
        if (shot === 'wide') { const a = t * 0.06 + e.i; camera.position.set(Math.cos(a) * 17, 7 - s * 1.5, Math.sin(a) * 17); look.set(0, 0.5, 0); fov = 50; }
        if (shot === 'top') { camera.position.set(3.2 * Math.cos(t * 0.1), 17 - s * 4, 3.2 * Math.sin(t * 0.1)); look.set(0, 0, 0); fov = 55; camera.up.set(Math.sin(t * 0.2), 0, Math.cos(t * 0.2)); }
        else camera.up.set(0, 1, 0);
        if (shot === 'orbit') { const a = t * 0.18 + e.i * 1.7; camera.position.set(Math.cos(a) * 10, 2.5 + Math.sin(t * 0.4) * 0.8, Math.sin(a) * 10); look.set(0, 1.8, 0); fov = 46; }
        if (shot === 'close') {
          const a = e.i * 1.3 + s * 0.6;
          camera.position.set(rp.x + Math.cos(a) * 2.6, 1.0, rp.z + Math.sin(a) * 2.6);
          look.set(rp.x, 1.3, rp.z);
          fov = 42;
        }
        if (shot === 'pov') {
          camera.position.set(Math.sin(bar * Math.PI) * 0.06, 1.62 + bob * 0.05, 0);
          look.set(Math.sin(t * 0.3) * 0.6 + f.px * 0.4, 0, -1.6 + f.py * 0.3);
          fov = 70;
        }
        if (shot === 'truck') { camera.position.set(-1.2 + s, 1.0, -13.5); look.set(-6, 1.2, -8); fov = 44; }
        if (shot === 'photo') {
          tmp.set(rp.x, 0, rp.z).normalize();
          camera.position.set(rp.x + tmp.x * 2.4 + tmp.z * 1.1, 1.5, rp.z + tmp.z * 2.4 - tmp.x * 1.1);
          look.set(rp.x * 0.5, 2.8, rp.z * 0.5);
          fov = 56;
        }
        // a small whip on each cut, and a punch on the downbeat
        camera.position.x += Math.sin(e.i * 2.3) * 0.6 * e.hit;
        camera.fov = fov * (1 - 0.04 * down * amp);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
