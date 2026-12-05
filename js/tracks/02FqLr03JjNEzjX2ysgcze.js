// Trust — Ane Brun. Letting yourself be held: the fear of falling, and the
// cloth that catches you anyway.
// STYLE: a tin-type photograph come to life. Silver and sepia, a long
// exposure that leaves ghosts, the plate's dark edges, light through cloth.
// STORY: the ronin drives in alone at night and makes a careful camp, a veil
// hung from the SUV's tailgate. Alone by the fire they photograph it. The
// wind comes; they fight to hold the cloth down, then stop fighting, stand at
// its edge, and let themselves fall back into it. It holds. They sway under
// it, and by morning the veil is a roof over the camp.
//   0 the veil alone, breathing (title)     1 driving in at night, headlights
//   2 making camp: tailgate up, veil hung   3 alone by the fire, a photograph
//   4 the wind rises                        5 holding it all down
//   6 at the edge, back to the cloth        7 the fall, long exposure
//   8 caught: through their own eyes, light through the cloth (climax)
//   9 swaying under it by the fire          10 morning, a softer roof
// First person: the wheel and the dark road, the viewfinder at the fire,
// looking up from inside the held cloth.
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.67, 0.76, 0.86, 0.93];
const STEP = [16, 16, 16, 16, 8, 8, 8, 4, 4, 8, 16]; // beats per framing, chapter by chapter

export default {
  kind: '3d',
  look: { fg: '#f3e6cf', accent: '#c9a46a', scrim: '#140f0a' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.85) contrast(1.25) brightness(0.95)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.35, radius: 0.6, threshold: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Late, alone, headlights on an empty road.' },
    { at: 0.14, until: 0.235, text: 'You keep a small camp. You keep it guarded.' },
    { at: 0.24, until: 0.335, text: 'Quiet is safe. Quiet is enough, mostly.' },
    { at: 0.34, until: 0.445, text: 'Something asks you to lean on it.' },
    { at: 0.45, until: 0.555, text: 'You hold on. You hold everything down.' },
    { at: 0.56, until: 0.665, text: 'What if nothing is there when you let go?' },
    { at: 0.67, until: 0.755, text: 'So you let go, and you fall.' },
    { at: 0.76, until: 0.855, text: 'It holds. It was always going to hold.' },
    { at: 0.86, until: 0.925, text: 'You can rest your weight here.' },
    { at: 0.93, until: 0.99, text: 'Morning, under a softer roof.' },
  ],
  setup({ THREE, kit }) {
    const { smooth, lerp, cut, every, rnd, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a0a10');
    scene.fog = new THREE.Fog('#0a0a10', 12, 40);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
    scene.add(camera);

    const hemi = new THREE.HemisphereLight('#9fb4d8', '#120c08', 0.5);
    const key = new THREE.DirectionalLight('#fff1d6', 1.2);
    key.position.set(-4, 6, 3);
    const back = new THREE.PointLight('#ffe6b0', 0, 30, 1.5); // the light that comes through the cloth
    back.position.set(0, 1.6, -1.2);
    const fireLight = new THREE.PointLight('#ffb766', 0, 14, 1.6);
    fireLight.position.set(-1.9, 0.6, 1.4);
    scene.add(hemi, key, back, fireLight);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshLambertMaterial({ color: '#2a241e' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    // stones around the camp and along the track in
    const stones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.3, 0), new THREE.MeshLambertMaterial({ color: '#4a4036', flatShading: true }), 90);
    const d = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const a = rnd(i, 1) * TAU, r = 4 + rnd(i, 2) * 14;
      if (i < 40) d.position.set(Math.cos(a) * r, 0.1, Math.sin(a) * r - 2);
      else d.position.set((rnd(i, 4) < 0.5 ? -1 : 1) * (2.6 + rnd(i, 5) * 5), 0.1, -6 - rnd(i, 6) * 60);
      d.scale.setScalar(0.5 + rnd(i, 3) * 1.5);
      d.updateMatrix();
      stones.setMatrixAt(i, d.matrix);
    }
    scene.add(stones);
    // stars over the camp, a few of them catching each beat
    const SN = 500, spos = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) {
      const a = rnd(i, 7) * TAU, y = 0.08 + rnd(i, 8) * 0.9, r = Math.sqrt(1 - y * y) * 90;
      spos.set([Math.cos(a) * r, y * 90, Math.sin(a) * r], i * 3);
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const stars = new THREE.Points(sgeo, new THREE.PointsMaterial({ size: 1.4, sizeAttenuation: false, color: '#f6ecd8', transparent: true, fog: false, depthWrite: false }));
    scene.add(stars);

    const truck = kit.suv3d(THREE, { paint: '#3a3128', glass: '#57504a', lights: true, head: '#fff2cc' });
    scene.add(truck);
    const lamps = [];
    truck.traverse((o) => { if (o.isSprite || (o.material && [0xfff2cc, 0xff2a3a].includes(o.material.color.getHex()))) lamps.push(o); });
    // the steering wheel and our own two hands, for the drive in
    const dash = new THREE.Group();
    const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), new THREE.MeshBasicMaterial({ color: '#0d0a08' }));
    dash.add(wheelRing);
    const handMat = new THREE.MeshBasicMaterial({ color: '#3a2a1e' });
    const hands = [];
    for (const sd of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), handMat);
      h.userData.sd = sd;
      hands.push(h);
      dash.add(h);
    }
    const dashTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.5), new THREE.MeshBasicMaterial({ color: '#0d0a08' }));
    dashTop.position.set(0.3, -0.18, -0.25);
    dash.add(dashTop);
    camera.add(dash);
    // the viewfinder's corner marks
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#f3e6cf', depthTest: false, transparent: true, opacity: 0.85 });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), fm), b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), fm);
      a.position.set(sx * 0.2 - sx * 0.03, sy * 0.11, 0);
      b.position.set(sx * 0.2, sy * 0.11 - sy * 0.03, 0);
      finder.add(a, b);
    }
    finder.position.z = -0.5;
    finder.renderOrder = 10;
    camera.add(finder);
    // a soft exposure flash, for downbeats and the changes between sections
    const flashMat = new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.3;
    flash.renderOrder = 20;
    camera.add(flash);

    // the veil: a cloth grid, its vertices moved every frame
    const W = 5.2, Hh = 3.6, SX = 40, SY = 28;
    const veilGeo = new THREE.PlaneGeometry(W, Hh, SX, SY);
    const rest = veilGeo.attributes.position.array.slice();
    const veil = new THREE.Mesh(veilGeo, new THREE.MeshLambertMaterial({ color: '#c4ad8e', side: THREE.DoubleSide, transparent: true, opacity: 0.82 }));
    scene.add(veil);

    const me = kit.walker3d(THREE, 0x0e0b08);
    scene.add(me);
    // the long exposure leaves traces of where they were
    const ghosts = [];
    for (let k = 0; k < 3; k++) {
      const g = kit.walker3d(THREE, 0x0e0b08);
      g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.28 - k * 0.07; } });
      scene.add(g);
      ghosts.push(g);
    }
    const fire = kit.glow(THREE, '#ffcf8a', 2.2);
    fire.position.set(-1.9, 0.35, 1.4);
    scene.add(fire);
    const sparks = [];
    for (let k = 0; k < 8; k++) {
      const s = kit.glow(THREE, '#ffd9a0', 0.18);
      scene.add(s);
      sparks.push(s);
    }

    const look = new THREE.Vector3();
    const pos = veilGeo.attributes.position;
    const pose = (o, x, y, z, rx = 0, ry = 0, sy = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.scale.set(1, sy, 1); };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, px = 0 } = f;
        const E = 0.6 + 0.4 * (f.energy ?? 0.7);
        const { i: ch, u } = cut(p, MARKS);
        const step = STEP[ch];
        const run = every(f, step), k = run.i, since = bar - k * step;
        const settle = Math.exp(-2.2 * since); // each new framing slides in and settles
        // how hard the song is pushing: a quiet start, the climax, a calm close
        const I = (0.35 + 0.65 * smooth(0.1, 0.78, p)) * (1 - 0.55 * smooth(0.86, 0.97, p));
        const bob = Math.abs(Math.sin(Math.PI * bar));

        // ----- the veil -----
        const windBy = [0.3, 0.15, 0.12, 0.15, 0.35 + 0.55 * u, 1, 0.8, 1, 0.3, 0.2, 0.12][ch];
        const wind = windBy * (1 + 0.25 * down);
        const hung = ch === 2 ? smooth(0.1, 0.7, u) : ch === 1 ? 0 : 1;
        const catchIt = ch === 8 ? 1 : ch === 7 ? smooth(0.45, 0.85, u) : ch === 9 ? 0.5 : 0;
        const roof = ch === 10 ? smooth(0, 0.5, u) : 0;
        const pulse = beat * (0.04 + 0.12 * I) * E;
        for (let n = 0; n < pos.count; n++) {
          const x = rest[n * 3], y = rest[n * 3 + 1];
          const v = (y + Hh / 2) / Hh;
          const free = 1 - v;
          let z = Math.sin(x * 1.3 + t * 1.6) * 0.25 * wind * free + Math.sin(x * 0.7 - t * 0.9 + y) * 0.35 * wind * free * free;
          z += free * free * 1.4 * wind;
          z -= catchIt * Math.exp(-((x * x) / 2.5 + ((y + 0.4) ** 2) / 1.2)) * 0.9;
          z += pulse * free * Math.sin(x * 2 + bar * Math.PI);
          pos.setXYZ(n, x, y, z);
        }
        pos.needsUpdate = true;
        veilGeo.computeVertexNormals();
        veil.visible = ch === 0 || hung > 0.01;
        veil.scale.set(1, ch === 2 ? Math.max(0.02, hung) : 1, 1);
        veil.position.set(0, lerp(2.0, 2.6, roof) + (ch === 2 ? (1 - hung) * Hh * 0.5 : 0), lerp(-0.6, -2.2, roof));
        veil.rotation.set(lerp(0, -Math.PI / 2 + 0.15, roof), 0, 0);

        // ----- the SUV -----
        let drive = 1;
        if (ch === 1) drive = smooth(0, 0.85, u);
        truck.position.set(0, 0, lerp(-46, -3.2, drive));
        truck.rotation.y = 0;
        const rolling = ch === 1 ? (1 - smooth(0.7, 0.9, u)) : 0;
        for (const wl of truck.userData.wheels) wl.rotation.x = -t * 6 * rolling;
        truck.position.y = rolling * bob * 0.025;
        truck.userData.gate.rotation.x = ch === 1 ? 0 : ch === 2 ? 1.2 * smooth(0, 0.15, u) : 1.2;
        truck.visible = ch !== 0;
        // headlights on only while driving in
        for (const l of lamps) l.visible = ch === 1;

        // ----- the ronin -----
        me.visible = ch >= 1;
        for (const g of ghosts) g.visible = false;
        const nod = beat * 0.06 * E;
        if (ch === 1) { pose(me, -0.45, 0.5, truck.position.z - 0.4, 0, 0, 0.75); me.visible = false; }
        if (ch === 2) {
          // walking between the tailgate and the tie points, a step on every beat
          const legs = [[1.4, 1.2], [-1.2, 0.2], [1.2, 0.2], [0, 1.6]];
          const a = legs[k % 4], b = legs[(k + 1) % 4], w = smooth(0, 1, Math.min(1, since / step * 1.6));
          const mx = lerp(a[0], b[0], w), mz = lerp(a[1], b[1], w);
          pose(me, mx, bob * 0.06, mz, 0, Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI);
          me.rotation.z = Math.sin(Math.PI * bar) * 0.05;
        }
        if (ch === 3) { pose(me, -0.6, 0, 1.9, nod, -2.4, 0.62); kit.shoot3d(THREE, me, bar); }
        if (me.userData.cam) me.userData.cam.visible = ch === 3;
        if (ch === 4) { pose(me, 0.3, bob * 0.03, 1.6 - u * 0.4, nod, Math.PI); }
        if (ch === 5) {
          // dragged one way, then the other, by the corners of the cloth
          const tug = Math.sin(bar * Math.PI * 0.5) * 0.5;
          pose(me, 1.2 * Math.sign(Math.sin(k + 1)) + tug, 0, 1.3 + bob * 0.15, -0.25 - 0.1 * beat, Math.PI + tug * 0.6);
        }
        if (ch === 6) {
          pose(me, 0.1, 0, 1.2, 0.05 * Math.sin(t * 1.1) + nod * 0.5, 0);
          // the exposure starts to trace where they sway
          ghosts[0].visible = true;
          pose(ghosts[0], 0.1 + Math.sin(t * 1.3) * 0.12, 0, 1.2, 0, Math.sin(t * 0.7) * 0.3);
        }
        if (ch === 7) {
          const fall = smooth(0.15, 0.8, u);
          pose(me, 0.1, 0.1 * fall, lerp(1.2, 0.1, fall), lerp(0, -1.25, fall), Math.PI);
          ghosts.forEach((g, n) => {
            const gf = smooth(0.15, 0.8, u - (n + 1) * 0.08);
            g.visible = true;
            pose(g, 0.1, 0.1 * gf, lerp(1.2, 0.1, gf), lerp(0, -1.25, gf), Math.PI);
          });
        }
        if (ch === 8) {
          // held, rocking with the beat
          pose(me, 0.1, 0.1 + bob * 0.04, 0.12, -1.25 + beat * 0.05, Math.PI);
        }
        if (ch === 9) {
          me.position.set(1.1, 0, 1.3);
          me.rotation.set(0, 0, 0);
          me.scale.set(1, 1, 1);
          kit.dance3d(me, bar / 2, -0.6);
          me.position.y = me.position.y * 0.5;
        }
        if (ch === 10) pose(me, 1.5, 0, 0.8, nod * 0.5, -0.4, 0.62);

        // ----- light -----
        const morning = ch === 10 ? smooth(0, 0.5, u) : ch === 9 ? 0.25 * u : 0;
        back.intensity = ch === 8 ? (2.2 + 1.6 * beat * E) : ch === 7 ? 1.5 * catchIt : ch === 9 ? 1 : 0;
        key.intensity = lerp(ch === 0 ? 0.7 : 1.1, 1.8, morning);
        hemi.intensity = lerp(0.45, 0.9, morning);
        scene.background.set('#0a0a10').lerp(new THREE.Color('#6d6a66'), morning);
        scene.fog.color.copy(scene.background);
        stars.visible = morning < 0.8;
        stars.material.opacity = (0.55 + 0.45 * beat) * (1 - morning);
        fire.visible = ch >= 2;
        const flick = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3);
        fire.material.opacity = flick * (0.75 + 0.25 * beat);
        fire.scale.setScalar(2.2 * (1 + 0.25 * beat * E));
        fireLight.intensity = fire.visible ? (1.2 + 1.2 * beat) * flick * (1 - morning * 0.7) : 0;
        sparks.forEach((s, n) => {
          const life = ((bar + n * 0.5) % 4) / 4; // a spark lifts off on each beat
          s.visible = fire.visible;
          s.position.set(-1.9 + Math.sin(n * 2.1 + t) * 0.3 * life, 0.4 + life * 2.4, 1.4 + Math.cos(n * 1.7) * 0.2 * life);
          s.material.opacity = (1 - life) * 0.9;
        });

        // ----- camera: a portrait photographer's setups, cut on the music -----
        const fr = [];
        const add = (fov, cx, cy, cz, lx, ly, lz) => fr.push([fov, cx, cy, cz, lx, ly, lz]);
        const tz = truck.position.z;
        if (ch === 0) { add(40, 0, 1.9, 5.2 - u * 0.6, 0, 1.9, -1); }
        if (ch === 1) {
          add(42, 5.5, 1.4, -8, 0, 0.8, tz); // wide: the track, the car coming on
          add(62, -0.42, 1.38, tz - 0.35, -0.42 + Math.sin(t * 0.4) * 0.2, 1.1, tz - 12); // our eyes over the wheel
          add(34, 2.6, 0.7, tz + 8, 0, 0.9, tz); // low behind, tail lights
          add(48, -3, 3.5, tz - 9, 0, 0.8, tz); // ahead, looking back at the lamps
        }
        if (ch === 2) {
          add(42, 4.2, 1.6, 6.2, 0.4, 1.1, -1);
          add(34, me.position.x + 2.2, 1.5, me.position.z + 2.6, me.position.x, 1.2, me.position.z);
          add(60, me.position.x * 0.8 + 0.4, 1.55, me.position.z + 1.6, 0, 2.2, -0.6); // through their eyes: the cloth going up
          add(40, -5, 0.6, 3, 0, 1.4, -1); // low, side on, the cloth going up
        }
        if (ch === 3) {
          add(42, 4.2, 1.6, 6.2, -0.8, 1, 0);
          add(58, -0.65, 1.0, 2.05, 0.2, 1.3, -0.8); // through the viewfinder, at the veil
          add(30, -3.2, 0.9, 3.4, -0.9, 0.7, 1.6); // close: the fire and the hat
          add(46, 1.5, 4.5, 6.5, 0, 0.5, 0); // high, the camp small in the dark
        }
        if (ch === 4 || ch === 5) {
          add(36, -1.2 + px * 0.2, 1.3, 5.5, 0, 1.4, 0);
          add(52, 0.4, 1.5, 3.0, 0.2, 1.8, -0.6); // over their shoulder into the cloth
          add(26, 3.5, 0.5, 2.5, 0, 1.2, 0.5); // low, side on, the billow
          add(38, -2.5, 3.2, 4.5, 0.3, 1.2, 0); // high, over the camp
        }
        if (ch === 6) {
          add(34, 0.1, 1.5, 4.6, 0.1, 1.3, 1);
          add(28, 0.3, 1.6, 3.0, 0.1, 1.5, 1.2); // their face, eyes shut
          add(40, 3.8, 1.2, 2.2, 0, 1.2, 0.5);
          add(38, -2.5, 2.4, -1.4, 0.1, 1.0, 1.2);
        }
        if (ch === 7) {
          add(32, 3.6, 1.2, 1.8, 0, 0.9, 0.6);
          add(48, -3, 0.4, 0.8, 0, 1.0, 0.6);
          add(36, 1.6, 5.2, 3.8, 0.1, 0.6, 0.6); // above, looking down the fall
          add(40, 0.1, 1.2, 4.6, 0.1, 1.0, 0.6);
        }
        if (ch === 8) {
          add(70, 0.05 + Math.sin(t * 0.5) * 0.04, 0.55, 0.6, px * 0.6, 1.7, -1.5); // looking up from inside it
          add(36, 3.2, 1.6, 2.6, 0, 0.6, 0.2);
          add(76, 0.5, 0.5, 0.6, -0.8 + Math.sin(t * 0.3) * 0.4, 2.0, -1.3);
          add(44, -2.8, 2.6, 3.8, 0, 0.8, 0);
        }
        if (ch === 9) {
          add(46, -4, 2.4, 6.5, 0.2, 1.2, 0);
          add(34, 2.8, 1.3, 3.4, 1.1, 1.1, 1.3);
          add(56, 0.6, 1.0, 0.6, 1.1, 1.3, 1.6); // from beside the fire
        }
        if (ch === 10) {
          add(46, -4, 2.4, 8 + u * 1.5, 0.2, 1.2, -1.5);
          add(40, 4.5, 3.2, 5.5, 0, 1.6, -1.2);
        }
        const c = fr[k % fr.length];
        const firstPerson = (ch === 2 && k % 4 === 2) || (ch === 1 && k % 4 === 1) || (ch === 8 && k % 4 !== 1 && k % 4 !== 3) || (ch === 3 && k % 4 === 1);
        camera.fov = c[0] * (1 + 0.04 * settle);
        // a slow drift, a breath on every beat, and the settle of each new setup
        const drift = Math.sin(t * 0.37) * 0.12, side = (k % 2 ? 1 : -1) * settle * 0.5;
        camera.position.set(c[1] + drift + side, c[2] + bob * 0.015 * I + beat * 0.02 * E, c[3] + Math.cos(t * 0.29) * 0.1);
        look.set(c[4], c[5], c[6]);
        if (ch === 1 && k % 4 === 1) camera.position.y += bob * 0.01;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        dash.visible = ch === 1 && k % 4 === 1;
        if (dash.visible) {
          dash.position.set(0, -0.32, -0.55);
          dash.rotation.set(-0.5, 0, 0);
          wheelRing.rotation.z = Math.sin(t * 0.4) * 0.15;
          for (const h of hands) h.position.set(h.userData.sd * 0.17, 0.05 + (h.userData.sd > 0 ? beat * 0.02 : 0), 0.01);
        }
        finder.visible = ch === 3 && k % 4 === 1;
        me.visible = me.visible && !firstPerson;
        if (ch === 8 && firstPerson) truck.visible = false; // nothing but the lit cloth above us

        // ----- the exposure flash: soft, at most once a bar, bigger in the climax -----
        const phaseHit = Math.exp(-3 * (bar - f.ph * 16));
        const shutter = ch === 3 ? Math.exp(-6 * ((bar / 4) % 1) * 4) * 0.25 : 0;
        flashMat.opacity = Math.min(0.45, down * 0.12 * I * E + phaseHit * 0.25 + shutter + (ch === 7 || ch === 8 ? down * 0.18 : 0));
      },
    };
  },
};
