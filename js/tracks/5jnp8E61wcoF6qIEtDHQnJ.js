// All We Need — warm longing that turns hopeful; the feeling that the little you have is enough.
// STYLE: claymation. Rounded, thumb-pressed shapes, soft light, animated on twelves so
// everything boils very slightly from frame to frame.
// STORY: camped in red ruins at dusk, the ronin notices a light hanging over the stones and
// walks to it through the arches. It drifts away; they keep on. At the far end they photograph
// it, it comes down to meet them, pours over them, and they dance in it while shards of it
// wheel round. Then the long walk back in the dark, and camp, which turns out to be plenty.
//   0 the ruins at dusk (title)      1 camp: sitting by the SUV      2 the light appears
//   3 through the arches             4 it drifts; hurrying after it  5 the viewfinder: the photograph
//   6 it comes down                  7 light pours down              8 dancing in it (climax)
//   9 the walk back at nightfall     10 camp at night
const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.53, 0.62, 0.71, 0.84, 0.92];

export default {
  kind: '3d',
  look: { fg: '#fbe9dc', accent: '#eda87f', scrim: '#2a1418' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1)', type: 'hand' },
  bloom: { strength: 0.5, radius: 0.6, threshold: 0.8 },
  acts: [
    { at: 0.05, until: 0.135, text: 'The day is nearly spent. Camp is enough.' },
    { at: 0.14, until: 0.225, text: 'Something up there is shining, and it will not wait.' },
    { at: 0.23, until: 0.325, text: 'Through the old arches, one at a time.' },
    { at: 0.33, until: 0.425, text: 'It slips further off. You keep going anyway.' },
    { at: 0.43, until: 0.525, text: 'Keep it. Not for anyone else. Just to remember.' },
    { at: 0.53, until: 0.615, text: 'And then it comes down to meet you.' },
    { at: 0.62, until: 0.705, text: 'Stand in it a while. Let it find you.' },
    { at: 0.71, until: 0.835, text: 'Every bit of it, all at once.' },
    { at: 0.84, until: 0.915, text: 'Walk back with your hands full of nothing.' },
    { at: 0.92, until: 0.995, text: 'It is plenty.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#5b2d33', 30, 170);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
    scene.add(camera);
    const clay = (c) => new THREE.MeshLambertMaterial({ color: c });

    // the sky: a dome from deep plum to coral at the horizon
    const skyGeo = new THREE.SphereGeometry(400, 32, 16);
    const col = new Float32Array(skyGeo.attributes.position.count * 3);
    const top = new THREE.Color('#222029'), low = new THREE.Color('#cb685d'), c = new THREE.Color();
    for (let i = 0; i < col.length / 3; i++) {
      c.copy(low).lerp(top, Math.min(1, Math.max(0, skyGeo.attributes.position.getY(i) / 220)));
      col.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    scene.add(sky);
    // stars for nightfall
    const SP = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const a = rnd(i, 21) * TAU, el = 0.15 + rnd(i, 22) * 1.3;
      SP.set([Math.cos(a) * Math.cos(el) * 380, Math.sin(el) * 380, Math.sin(a) * Math.cos(el) * 380], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(SP, 3));
    const starMat = new THREE.PointsMaterial({ color: '#fff1e0', size: 2.2, map: kit.dot(THREE), transparent: true, opacity: 0, depthWrite: false, fog: false });
    scene.add(new THREE.Points(starGeo, starMat));

    const hemi = new THREE.HemisphereLight('#eda87f', '#3a1a20', 0.9);
    const key = new THREE.DirectionalLight('#ffd2a8', 1.4);
    key.position.set(-20, 30, -40);
    scene.add(hemi, key);
    // the light's own glow on the clay around it
    const shine = new THREE.PointLight('#ffcf9e', 0, 40, 1.5);
    scene.add(shine);

    // the ground: rolled sand and half-buried lumps
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), clay('#9b494d'));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const lumps = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), clay('#a85a55'), 120);
    const d = new THREE.Object3D();
    for (let i = 0; i < 120; i++) {
      let x = (rnd(i, 1) - 0.5) * 160;
      const z = 10 - rnd(i, 2) * 150;
      if (Math.abs(x) < 18 && z > -95) x += Math.sign(x || 1) * 18; // keep the camp and the path clear
      d.position.set(x, -0.6, z);
      d.scale.set(2 + rnd(i, 3) * 6, 1 + rnd(i, 4) * 2, 2 + rnd(i, 5) * 6);
      d.updateMatrix();
      lumps.setMatrixAt(i, d.matrix);
    }
    scene.add(lumps);

    // the ruins: a row of rounded arches and broken columns; they warm on the beat at the height of it
    const legMat = clay('#753333'), topMat = clay('#7f3a39');
    const ruins = new THREE.Group();
    for (let k = 0; k < 7; k++) {
      const z = -6 - k * 9, side = k % 2 ? 1 : -1;
      const arch = new THREE.Group();
      for (const x of [-2.6, 2.6]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 4.5 - (k === 3 && x > 0 ? 2.5 : 0), 6, 12), legMat);
        leg.position.set(x, 2.4, 0);
        arch.add(leg);
      }
      if (k !== 3) {
        const tp = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.7, 10, 20, Math.PI), topMat);
        tp.position.y = 4.9;
        arch.add(tp);
      }
      arch.position.set(side * 0.4, 0, z);
      arch.rotation.y = (rnd(k, 6) - 0.5) * 0.3;
      ruins.add(arch);
    }
    scene.add(ruins);

    // the light: a fat clay crystal, lit from within
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), new THREE.MeshBasicMaterial({ color: '#ffe2c4' }));
    const halo = kit.glow(THREE, '#ffcf9e', 26);
    const pour = new THREE.Mesh(new THREE.ConeGeometry(4.5, 30, 24, 1, true), new THREE.MeshBasicMaterial({
      color: '#ffd9b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    }));
    scene.add(crystal, halo, pour);
    // shards of it that wheel round the dancer
    const NS = 28;
    const shards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.28, 0), new THREE.MeshBasicMaterial({ color: '#ffe8cc' }), NS);
    scene.add(shards);

    // camp: the SUV, re-made in clay
    const truck = kit.suv3d(THREE, { lights: false });
    const tones = ['#3b2a2e', '#5c4a4a'];
    let n = 0;
    truck.traverse((o) => { if (o.isMesh) o.material = clay(tones[n++ % 2]); });
    truck.position.set(-4.5, 0, 2);
    truck.rotation.y = 1.2;
    truck.userData.gate.rotation.x = 1.2;
    const lamp = kit.glow(THREE, '#ffcf8a', 3);
    lamp.position.set(-1.9, 1.7, 2.6);
    scene.add(truck, lamp);

    // the ronin in clay: rounded body, ball head, soft hat
    const me = new THREE.Group();
    const cloak = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.9, 6, 12), clay('#2a1f22'));
    cloak.position.y = 0.85;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), clay('#e2b29a'));
    head.position.y = 1.62;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.32, 20), clay('#d9b26a'));
    hat.position.y = 1.86;
    const sword = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 1, 4, 6), clay('#1a1214'));
    sword.position.set(0.3, 0.9, 0.2);
    sword.rotation.z = 1.25;
    // two clay arms, so they can reach up and wave in the light
    const arms = [-1, 1].map((sx) => {
      const pivotArm = new THREE.Group();
      pivotArm.position.set(sx * 0.36, 1.35, 0);
      const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), clay('#2a1f22'));
      a.position.y = -0.3;
      pivotArm.add(a);
      pivotArm.userData.sx = sx;
      return pivotArm;
    });
    me.add(cloak, head, hat, sword, ...arms);
    scene.add(me);

    // the viewfinder: corner brackets and a flash, riding in front of the lens
    const finder = new THREE.Group();
    const fp = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = sx * 0.62, y = sy * 0.36;
      fp.push(x, y, 0, x - sx * 0.12, y, 0, x, y, 0, x, y - sy * 0.12, 0);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    const brackets = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: '#fff4e8', depthTest: false, fog: false }));
    finder.add(brackets);
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#fff3e6', transparent: true, opacity: 0, depthTest: false, fog: false }));
    finder.add(flash);
    finder.position.z = -1;
    finder.renderOrder = 999;
    camera.add(finder);

    const look = new THREE.Vector3(), eye = new THREE.Vector3(), L = new THREE.Vector3();
    const CAMP = new THREE.Vector3(-1.5, -0.35, 3.2), END = -72;
    return {
      scene,
      camera,
      update(f) {
        const { t, p, bar } = f;
        const { i: ch, u } = cut(p, MARKS);
        const cad = ch === 0 ? 16 : ch === 8 ? 4 : 8;
        const e = every(f, cad);
        const E = 0.5 + 0.5 * f.energy, beat = f.beat * E, down = f.down * E;
        const k = Math.floor(t * 12);
        const boil = (s) => (rnd(k, s) - 0.5) * 0.03; // thumbprints shifting between frames
        const hop = Math.abs(Math.sin(bar * Math.PI));

        // dusk, then night on the walk home
        const night = ch === 9 ? smooth(0, 1, u) : ch === 10 ? 1 : 0;
        sky.material.color.setScalar(1 - night * 0.7);
        starMat.opacity = night * (0.7 + 0.3 * Math.sin(t * 0.7));
        hemi.intensity = 0.9 - night * 0.55;
        key.intensity = 1.4 - night * 1.1;

        // the light: faint, then bright; it drifts off, then comes down and pours
        const bright = ch === 0 ? 0.15 : ch === 1 ? 0.25 : ch === 2 ? smooth(0, 0.5, u) : ch <= 8 ? 1 : ch === 9 ? 1 - smooth(0, 1, u) * 0.6 : 0.4;
        if (ch <= 3) L.set(0, 16, -66);
        else if (ch === 4) L.set(Math.sin(u * 4) * 3, lerp(16, 19, u), lerp(-66, -84, u));
        else if (ch === 5) L.set(0, 19, -84);
        else if (ch === 6) L.set(0, lerp(19, 9, smooth(0, 1, u)), lerp(-84, -76, u));
        else if (ch <= 8) L.set(0, 9 + Math.sin(bar * Math.PI / 8) * 0.5, -76);
        else L.set(0, lerp(9, 22, smooth(0, 1, ch === 9 ? u : 1)), -76);
        crystal.position.copy(L);
        halo.position.copy(L);
        crystal.rotation.set(t * 0.2, t * (0.35 + (ch === 8 ? 0.6 : 0)), 0);
        crystal.scale.setScalar((0.6 + 0.4 * bright) * (1 + 0.1 * beat));
        halo.material.opacity = (0.3 + 0.6 * bright) * (0.85 + 0.15 * beat);
        halo.scale.setScalar(26 * (1 + 0.12 * down));
        const pouring = ch === 7 ? smooth(0, 0.4, u) : ch === 8 ? 1 : ch === 9 ? 1 - smooth(0, 0.3, u) : 0;
        pour.material.opacity = pouring * (0.18 + 0.08 * beat);
        pour.position.set(0, L.y - 6, END - 0.5);
        pour.scale.set(1 + 0.08 * down, 0.6, 1 + 0.08 * down);
        shine.position.copy(L);
        shine.intensity = bright * (ch >= 6 && ch <= 8 ? 30 : 6) * (1 + 0.3 * beat);
        lamp.material.opacity = ch <= 2 || ch >= 9 ? 0.8 + 0.2 * beat : 0.2;
        // the ruins warm a little with each downbeat once the light is close
        const warm = ch >= 6 && ch <= 8 ? down * 0.5 + beat * 0.2 : 0;
        legMat.emissive.setRGB(warm * 0.6, warm * 0.3, warm * 0.15);
        topMat.emissive.copy(legMat.emissive);

        // shards wheel round the dancer, flung wider on each downbeat
        const sh = ch === 8 ? smooth(0, 0.15, u) * (1 - smooth(0.9, 1, u)) : ch === 7 ? smooth(0.6, 1, u) * 0.5 : 0;
        shards.visible = sh > 0;
        if (sh > 0) {
          for (let s = 0; s < NS; s++) {
            const a = (s / NS) * TAU + bar * 0.12 * (s % 2 ? 1 : -1.3), r = (2 + rnd(s, 30) * 3) * (1 + 0.25 * down) * sh;
            d.position.set(Math.cos(a) * r, 0.6 + rnd(s, 31) * 4 + Math.sin(bar * Math.PI / 2 + s) * 0.4, END + Math.sin(a) * r);
            d.rotation.set(t + s, t * 1.3 + s, 0);
            d.scale.setScalar(sh * (0.8 + 0.6 * beat));
            d.updateMatrix();
            shards.setMatrixAt(s, d.matrix);
          }
          shards.instanceMatrix.needsUpdate = true;
        }

        // where the ronin is and what they are doing
        me.rotation.set(0, 0, 0);
        me.scale.setScalar(1);
        if (me.userData.cam) me.userData.cam.visible = ch === 5;
        arms.forEach((a) => a.rotation.set(0, 0, a.userData.sx * 0.15));
        const sit = () => {
          me.position.copy(CAMP);
          me.scale.set(1, 0.78, 1); // sitting against the bumper
          me.rotation.y = 0.6;
          head.position.y = 1.62 + hop * 0.03; // nodding along
        };
        const walk = (z0, z1, q, fast = 0) => {
          const z = lerp(z0, z1, q);
          me.position.set(Math.sin(z * 0.3) * 0.3, hop * (0.08 + fast * 0.08), z);
          me.rotation.y = Math.PI + (z1 > z0 ? Math.PI : 0);
          me.rotation.z = Math.sin(bar * Math.PI) * 0.06;
          arms.forEach((a) => { a.rotation.x = Math.sin(bar * Math.PI) * 0.5 * a.userData.sx; });
        };
        head.position.y = 1.62;
        if (ch <= 1) sit();
        else if (ch === 2) {
          sit();
          const st = smooth(0.5, 0.9, u);
          me.scale.set(1, lerp(0.78, 1, st), 1);
          me.position.y = lerp(CAMP.y, 0, st);
          me.rotation.y = lerp(0.6, Math.PI, smooth(0.2, 0.6, u));
          arms[1].rotation.z = st * 2.2; // shading the eyes, pointing
        } else if (ch === 3) walk(0, -30, u);
        else if (ch === 4) walk(-30, END, u, 1);
        else if (ch === 5) {
          // camera up to the eye, shutter on the bar, swaying a little on the beat
          me.position.set(0, 0, END);
          me.rotation.y = Math.PI;
          me.rotation.z = Math.sin(bar * Math.PI) * 0.03;
          kit.shoot3d(THREE, me, bar);
          me.userData.cam.position.set(0, 1.62, -0.36);
          arms.forEach((a) => { a.rotation.x = 1.3; a.rotation.z = -a.userData.sx * 0.3; });
        }
        else if (ch === 6) {
          me.position.set(0, 0, END); me.rotation.y = Math.PI;
          arms.forEach((a) => { a.rotation.z = a.userData.sx * smooth(0.2, 0.8, u) * 2.6; a.rotation.x = 0; });
        } else if (ch === 7 || ch === 8) {
          me.position.set(0, 0, END);
          kit.dance3d(me, ch === 8 ? bar : bar / 2, Math.PI);
          arms.forEach((a) => { a.rotation.z = a.userData.sx * (1.6 + Math.sin(bar * Math.PI + a.userData.sx) * 0.9); });
        } else if (ch === 9) walk(END, 0, u);
        else sit();
        me.position.x += boil(1);
        me.position.y += boil(2);

        // the camera: each chapter cycles its framings on the music
        const v = e.u, z = me.position.z;
        let fov = 45, vf = false, fpv = false;
        const shots = [
          [() => { eye.set(lerp(20, 4, u), lerp(18, 5, u), 30 - u * 8); look.set(0, 4, -30); }],
          [
            () => { eye.set(6, 2.2, 9); look.set(-3, 1, 2.5); fov = 40; },
            () => { eye.set(0.8, 1.1, 4.9); look.set(-1.5, 0.9, 3.2); fov = 35; },
            () => { fpv = true; eye.set(-1.5, 1.15, 3.2); look.set(0, 3 + v, -30); fov = 55; }, // their view: the ruins, the faint light
            () => { eye.set(1.2, 0.5, 0.6); look.set(-1.8, 1.1, 3.4); fov = 42; },
          ],
          [
            () => { eye.set(3.5, 1.6, 7.5); look.set(-1.5, 1.4, 3); fov = 40; },
            () => { fpv = true; eye.set(-1.5, 1.4, 3.2); look.set(L.x, L.y, L.z); fov = 30 - v * 8; },
            () => { eye.set(7, 9, -12); look.set(-1.5, 1, 3); fov = 40; }, // reverse: from the light down to the camp
            () => { eye.set(0.4, 1.7, 5); look.set(-1.5, 1.5, 3.2); fov = 30; },
          ],
          [
            () => { eye.set(3.5, 1.6, z + 6); look.set(0, 2, z - 8); },
            () => { fpv = true; eye.set(0, 1.55 + hop * 0.05, z - 0.2); look.set(Math.sin(t * 0.5) * 0.6, 4 + v * 2, z - 30); fov = 55; },
            () => { eye.set(-1.2, 0.5, z - 4); look.set(0, 1.5, z); fov = 38; },
            () => { eye.set(0, 14, z + 10); look.set(0, 0, z - 6); fov = 50; },
          ],
          [
            () => { eye.set(-3.5, 1.2, z + 4); look.set(0, 2, z - 10); fov = 50; },
            () => { fpv = true; eye.set(0, 1.55 + hop * 0.08, z - 0.2); look.set(L.x, L.y, L.z); fov = 50; },
            () => { eye.set(2.5, 0.4, z - 3.5); look.set(0, 1.2, z); fov = 42; },
            () => { eye.set(6, 8, z - 14); look.set(0, 1, z); fov = 50; },
          ],
          [
            () => { fpv = true; eye.set(0, 1.62, END); look.set(Math.sin(t * 0.5) * 0.6, L.y - 2 + v * 2, L.z); fov = 30; vf = true; },
            () => { eye.set(3, 1.4, END + 3.5); look.set(0, 1.6, END); fov = 40; },
            () => { fpv = true; eye.set(0, 1.62, END); look.set(Math.sin(t * 0.5) * 0.6, L.y, L.z); fov = 18; vf = true; },
            () => { eye.set(-4, 3, END + 6); look.set(0, 8, END - 6); fov = 55; },
          ],
          [
            () => { eye.set(lerp(5, 4, u), 1.2, END + 3.5); look.set(0, 2.6, END); },
            () => { fpv = true; eye.set(0, 1.62, END + 0.1); look.set(0, L.y, L.z); fov = 60; },
            () => { eye.set(0, 0.6, END + 9); look.set(0, 5, END - 4); fov = 50; },
            () => { eye.set(3.5, 1.2, END + 0.5); look.set(0, 3, END - 2); fov = 45; },
          ],
          [
            () => { eye.set(lerp(5, 4, v), 1.2, END + 4.5); look.set(0, 2.4, END); },
            () => { fpv = true; eye.set(0, 1.62, END + 0.1); look.set(0, 20, END - 4); fov = 70; },
            () => { eye.set(-6, 5, END + 8); look.set(0, 3, END); fov = 48; },
            () => { eye.set(1.6, 0.6, END + 2); look.set(0, 1.8, END); fov = 45; },
          ],
          [
            () => { const a = t * 0.5; eye.set(Math.sin(a) * 6, 2, END + Math.cos(a) * 6); look.set(0, 1.6, END); fov = 50; },
            () => { fpv = true; eye.set(0, 1.62, END + 0.1); look.set(Math.sin(bar * Math.PI / 4) * 4, 6, END - 6); fov = 70; },
            () => { eye.set(2.2, 1.8, END + 2.2); look.set(0, 1.6, END); fov = 38; },
            () => { eye.set(0, 16, END + 0.1); look.set(0, 0, END); fov = 50; },
            () => { const a = -t * 0.8; eye.set(Math.sin(a) * 3.5, 0.5, END + Math.cos(a) * 3.5); look.set(0, 2.6, END); fov = 55; },
            () => { eye.set(-8, 3, END + 14); look.set(0, 5, END); fov = 40; },
          ],
          [
            () => { eye.set(-3.5, 2, z - 6); look.set(0, 1.5, z + 6); fov = 45; },
            () => { fpv = true; eye.set(0, 1.55 + hop * 0.05, z + 0.2); look.set(-1.5, 1.4, 4); fov = 55; },
            () => { eye.set(0, 5, z - 18); look.set(0, 1, z); fov = 40; },
          ],
          [
            () => { eye.set(lerp(12, 18, u), lerp(6, 10, u), 24); look.set(-3, 1, 0); },
            () => { eye.set(0.8, 1.1, 4.9); look.set(-1.5, 0.9, 3.2); fov = 35; },
            () => { fpv = true; eye.set(-1.5, 1.15, 3.2); look.set(0, 10, -60); fov = 55; },
          ],
        ][ch];
        shots[((e.i % shots.length) + shots.length) % shots.length]();
        // every framing dollies in a touch while it holds
        if (!vf) { eye.lerp(look, 0.14 * v); eye.x += Math.sin(t * 0.4) * 0.25; }

        // editing: a whip pan into some shots, a soft glow on others, a hard cut on the rest
        const hit = Math.exp(-4 * (bar - e.i * cad)), kind = e.i % 3;
        if (kind === 0) look.x += hit * 12 * (e.i % 2 ? 1 : -1);
        brackets.visible = vf;
        brackets.scale.setScalar(Math.tan((fov * Math.PI) / 360) / 0.42); // keep the corners inside the frame at any zoom
        me.visible = !fpv; // through their own eyes
        // the shutter fires once a bar through the viewfinder; cuts get a soft warm glow
        flash.material.opacity = Math.max(kind === 1 ? hit * 0.35 : 0, vf ? f.down * 0.45 : 0);
        eye.y += Math.sin(bar * Math.PI) * 0.015 + boil(4);
        eye.x += boil(3);
        camera.position.copy(eye);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
