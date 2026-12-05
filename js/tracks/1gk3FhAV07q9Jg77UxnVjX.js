// Gooey — lazy, sticky, intimate; a slow summer night where everything is
// soft and a little strange, and that is the appeal.
// STYLE: metaball / blob 3D. Everything is soft, swollen and wobbling, lit
// warm amber from below like peanut butter and honey, violet in the shadows.
// STORY: the ronin parks at the edge of a jungle of gooey leaves and walks in,
// pushes through, loses the way, follows the drifting lights to a clearing of
// glowing fruit, dances there, carries one back to camp and sways by the open
// tailgate, then lies in the back looking out.
//   0 blobs breathing in the dark (title)
//   1 the SUV noses up to the jungle, lights on; the ronin gets out
//   2 walking in among swollen plants, the SUV lights behind
//   3 first person: their own hands push the gooey leaves apart
//   4 lost: the fog thickens, the path closes, the ronin turns and turns
//   5 a drifting light; the camera comes up, viewfinder, a flash per bar
//   6 the clearing: glowing fruit hanging, the ronin reaching up; one drops
//   7 climax: dancing in the clearing, fruit lights orbiting, the jungle pulsing
//   8 back at camp: tailgate up, swaying slowly with the fruit lights drifting
//   9 coda: first person from the back of the SUV, looking out the open tailgate
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.8, 0.9];

export default {
  kind: '3d',
  look: { fg: '#ffe9c7', accent: '#e9a24a', scrim: '#1d1424' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'hand', kick: 0.6 },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.55 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Pull up where the road goes soft.' },
    { at: 0.145, until: 0.235, text: 'Leave the lights on. Walk in slow.' },
    { at: 0.245, until: 0.335, text: 'Everything here gives a little when you touch it.' },
    { at: 0.345, until: 0.445, text: 'Which way was back? It all looks the same.' },
    { at: 0.455, until: 0.555, text: 'Follow the warm one. Keep a picture of it.' },
    { at: 0.565, until: 0.675, text: 'Something sweet, glowing, just within reach.' },
    { at: 0.685, until: 0.795, text: 'No hurry. Sway like the trees do.' },
    { at: 0.805, until: 0.895, text: 'Bring a little of the glow back to camp.' },
    { at: 0.91, until: 0.985, text: 'Lie back. Let the dark stay soft.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2a1c30');
    scene.fog = new THREE.FogExp2('#2a1c30', 0.03);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 300);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#9a6a9a', '#e9a24a', 1.8);
    scene.add(hemi);
    const warm = new THREE.PointLight('#ffb35a', 80, 40, 1.4);
    warm.position.set(0, 1.2, 0);
    scene.add(warm);

    // a gooey blob: an icosphere whose vertices swell and sag each frame
    const blobs = [];
    const blob = (r, color, x, y, z, seed) => {
      const geo = new THREE.IcosahedronGeometry(r, 3);
      const base = geo.attributes.position.array.slice();
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color }));
      m.position.set(x, y, z);
      m.userData = { base, r, seed };
      blobs.push(m);
      scene.add(m);
      return m;
    };
    const wobble = (m, t, amt = 0.18) => {
      const { base, r, seed } = m.userData, pos = m.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        const x = base[i], y = base[i + 1], z = base[i + 2];
        const n = Math.sin(x * 3 / r + t * 1.3 + seed) * Math.sin(y * 2.6 / r - t * 1.1 + seed * 2) * Math.cos(z * 2.8 / r + t * 0.9);
        const sag = y < 0 ? 1 + (-y / r) * 0.25 : 1; // heavy at the bottom, like a drop
        const k = (1 + amt * n) * sag;
        pos[i] = x * k;
        pos[i + 1] = y * (1 + amt * n);
        pos[i + 2] = z * k;
      }
      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.computeVertexNormals();
    };

    // the jungle: swollen leaf blobs on stalks, instanced so there can be many
    const N = 260;
    const leafGeo = new THREE.SphereGeometry(1, 14, 10);
    const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: '#ffffff' }), N);
    const leafData = [];
    const cols = ['#4a3a52', '#583b43', '#38283f', '#5e4a3a', '#3f4a3a'].map((c) => new THREE.Color(c));
    for (let i = 0; i < N; i++) {
      const a = rnd(i, 1) * TAU, d = 2.5 + rnd(i, 2) * 26;
      let x = Math.cos(a) * d;
      const z = Math.sin(a) * d - 6;
      if (Math.abs(x) < 3.2 && z > -17 && z < 9) x = Math.sign(x || 1) * (3.2 + rnd(i, 6) * 3); // keep the path and the clearing open
      leafData.push({ x, z, y: 0.4 + rnd(i, 3) * 3.5, s: 0.5 + rnd(i, 4) * 1.4, ph: rnd(i, 5) * TAU });
      leaves.setColorAt(i, cols[i % cols.length]);
    }
    scene.add(leaves);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 32), new THREE.MeshLambertMaterial({ color: '#2a1d24' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // a few big gooey blobs that really deform: foreground leaves and the glowing fruit
    const front = [blob(0.9, '#8a5a6e', -0.7, 1.3, -1.2, 1), blob(0.9, '#7a5a48', 0.75, 1.4, -1.3, 2), blob(1.3, '#6a4a5e', 0, 2.6, -3, 3)];
    const fruit = [];
    for (let i = 0; i < 7; i++) {
      const f = blob(0.22 + rnd(i, 9) * 0.15, '#ffbb55', (rnd(i, 10) - 0.5) * 4, 2.4 + rnd(i, 11) * 1.4, -14 + (rnd(i, 12) - 0.5) * 3, 10 + i);
      f.material = new THREE.MeshBasicMaterial({ color: '#ffc46a' });
      const g = kit.glow(THREE, '#ffb04a', 1.6);
      f.add(g);
      f.userData.home = f.position.clone();
      fruit.push(f);
    }
    // the drifting light the ronin follows when lost
    const wisp = kit.glow(THREE, '#ffcf80', 2.2);
    scene.add(wisp);

    const ronin = kit.walker3d(THREE, 0x0c0810);
    const rim = kit.glow(THREE, '#ffcf80', 3);
    rim.position.set(0, 1.1, -0.4);
    ronin.add(rim);
    scene.add(ronin);
    // the fruit the ronin carries back, held in front of the chest
    const carried = kit.glow(THREE, '#ffb04a', 1.4);
    carried.position.set(0, 1.0, -0.45);
    ronin.add(carried);
    const truck = kit.suv3d(THREE, { paint: 0x15101a, glass: 0x3a2a3a, head: 0xffd59a });
    truck.position.set(0, 0, 6);
    scene.add(truck);
    const tailLamp = kit.glow(THREE, '#ffcf80', 5);
    tailLamp.position.set(0, 1.8, 3.4);
    scene.add(tailLamp);

    // first-person hands
    const hands = [-1, 1].map(() => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: '#b07a58' }));
      hnd.scale.set(1, 0.7, 1.4);
      camera.add(hnd);
      return hnd;
    });
    // the inside of the SUV, framing the view out of the tailgate
    const boot = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: '#0a070c' });
    for (const [w, h, x, y] of [[3, 0.4, 0, -0.62], [3, 0.4, 0, 0.6], [0.5, 2, -0.98, 0], [0.5, 2, 0.98, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), dark);
      b.position.set(x, y, -0.9);
      boot.add(b);
    }
    const feet = [-1, 1].map((d) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.45), dark);
      b.position.set(0.1 + d * 0.13, -0.6, -1.2);
      boot.add(b);
      return b;
    });
    camera.add(boot);
    // a viewfinder and a soft flash card, riding on the camera
    const vf = new THREE.Group();
    const vfMat = new THREE.MeshBasicMaterial({ color: '#ffe9c7', depthTest: false, transparent: true, opacity: 0.85, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), vfMat);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), vfMat);
      a.position.set(sx * 0.17, sy * 0.1, -0.5);
      b.position.set(sx * 0.2, sy * 0.073, -0.5);
      vf.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.034, 32), vfMat);
    focus.position.z = -0.5;
    vf.add(focus);
    vf.traverse((o) => { o.renderOrder = 998; });
    camera.add(vf);
    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffe2b8', transparent: true, opacity: 0, depthTest: false, fog: false });
    const flashCard = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flashCard.position.z = -0.4;
    flashCard.renderOrder = 999;
    camera.add(flashCard);

    const look = new THREE.Vector3();
    const dummy = new THREE.Object3D();
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const en = f.energy ?? 0.5;
        const { i: ch, u } = cut(p, MARKS);
        const per = ch === 0 ? 16 : ch === 7 ? 4 : ch === 6 && u > 0.6 ? 4 : 8;
        const run = every(f, per), ang = run.i % 4;
        const phrase = every(f, 16);
        // the swell of the whole jungle follows the song: lazy at first, heavy at the peak
        const push = ch === 7 ? 1 : ch === 6 ? 0.6 : ch >= 4 ? 0.45 : 0.3;
        const bob = Math.abs(Math.sin(bar * Math.PI));
        leafData.forEach((L, i) => {
          const near = Math.exp(-((L.z + 14) ** 2 + L.x ** 2) / 200);
          const swell = 1 + 0.12 * Math.sin(t * 1.2 + L.ph) + (0.05 + 0.15 * push * near) * beat * (0.6 + en) + (ch === 4 ? 0.12 * down : 0);
          dummy.position.set(L.x + Math.sin(t * 0.5 + L.ph) * 0.15, L.y + 0.08 * push * Math.sin(bar * Math.PI + L.ph), L.z);
          dummy.scale.set(L.s * swell * 1.3, L.s * swell * 0.55, L.s * swell);
          dummy.rotation.set(Math.sin(t * 0.4 + L.ph) * 0.3, L.ph, 0);
          dummy.updateMatrix();
          leaves.setMatrixAt(i, dummy.matrix);
        });
        leaves.instanceMatrix.needsUpdate = true;
        // fog closes in when lost, opens in the clearing
        scene.fog.density = ch === 4 ? lerp(0.04, 0.09, smooth(0, 0.6, u)) - 0.05 * smooth(0.85, 1, u) : ch === 5 ? 0.05 : 0.03;
        hemi.intensity = 1.6 + 0.4 * down * push;

        const showFront = ch === 0 || ch === 3;
        front.forEach((b) => { b.visible = showFront; if (showFront) wobble(b, t, 0.2 + 0.08 * beat); });
        fruit.forEach((fr, i) => {
          fr.visible = ch >= 5;
          fr.position.copy(fr.userData.home);
          fr.position.y += Math.sin(t * 0.8 + i) * 0.15;
          if (fr.visible) wobble(fr, t, 0.12 + 0.1 * beat);
          fr.children[0].material.opacity = 0.6 + 0.4 * beat;
        });
        hands.forEach((hnd) => { hnd.visible = false; });
        boot.visible = vf.visible = false;
        wisp.visible = ch === 4 || ch === 5;
        carried.visible = ch === 8;
        ronin.visible = true;
        ronin.rotation.set(0, 0, 0);
        ronin.position.set(0, 0, 0);
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        rim.visible = true;
        truck.visible = tailLamp.visible = ch <= 2 || ch >= 8;
        truck.userData.gate.rotation.x = ch >= 8 ? 1.25 : 0;
        truck.rotation.y = ch <= 2 ? 0 : Math.PI; // headlights into the jungle, then tailgate to it
        truck.position.set(0, 0, 6);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = 0; });
        tailLamp.material.opacity = 0.7 + 0.3 * beat;
        camera.fov = 60;
        let flash = 0.22 * phrase.hit;
        const C = camera.position;

        if (ch === 0) {
          ronin.visible = false;
          C.set(Math.sin(t * 0.3) * 0.4, 1.6 + Math.sin(t * 0.5) * 0.1, 1 + u);
          look.set(Math.sin(t * 0.2) * 0.6, 1.8, -5);
          warm.position.set(0, 0.5 + 0.4 * beat, -1);
        }

        if (ch === 1) {
          // arriving: the SUV rolls up to the jungle's edge and stops, the ronin steps out
          const roll = smooth(0, 0.4, u);
          truck.position.set(0, 0, lerp(16, 6, roll));
          truck.userData.wheels.forEach((wh) => { wh.rotation.x = -lerp(16, 6, roll) * 2; });
          const out = smooth(0.45, 0.7, u);
          ronin.visible = out > 0;
          ronin.position.set(lerp(-1.1, -1.8, out), bob * 0.03, 5.4 - smooth(0.7, 1, u) * 1.2);
          warm.position.set(0, 1, 3.8);
          if (ang === 0) { C.set(-2.6 + Math.sin(t * 0.2) * 0.3, 2.2, 15); look.set(0, 1, truck.position.z - 3); }
          if (ang === 1) { C.set(-3.4, 1.4, 3.4); look.set(-1.3, 1.3, 5.5); }
          if (ang === 2) { C.set(0.6, 0.9, truck.position.z - 4); look.set(0, 1, truck.position.z); }
          if (ang === 3) { C.set(-1.5, 1.7, truck.position.z + 1.5); look.set(0, 2.4, -14); } // over the shoulder, at the far glow
          if (ang === 3) fruit.forEach((fr) => { fr.visible = true; });
        }

        if (ch === 2) {
          // walking in, away from the SUV's lights: one step per beat
          const z = lerp(3.5, -2, u);
          ronin.position.set(Math.sin(bar * Math.PI) * 0.05, bob * 0.05, z);
          ronin.rotation.z = Math.sin(bar * Math.PI) * 0.05;
          warm.position.set(0, 1, 3.8);
          if (ang === 0) { C.set(4.2, 1.5, z + 1.5); look.set(0, 1.1, z - 1); }
          if (ang === 1) { C.set(0.4, 1.8, z + 3.5); look.set(0, 1.4, z - 6); }
          if (ang === 2) { C.set(-1.5, 0.9, z - 3); look.set(0, 1.2, z); }
          if (ang === 3) { C.set(0, 9, z + 4); look.set(0, 0, z - 2); }
        }

        if (ch === 3) {
          // pushing through: the leaves part on each downbeat, hands in first person, cut against the body doing it
          const part = 0.5 + 0.5 * Math.sin(((bar % 8) / 8) * Math.PI);
          front[0].position.set(lerp(-0.5, -1.9, part), 1.5, -1.3);
          front[1].position.set(lerp(0.55, 1.9, part), 1.55, -1.35);
          front[2].position.set(0, lerp(1.9, 3.4, part), -3);
          warm.position.set(0, 2.5, -14);
          if (ang === 0 || ang === 2) {
            ronin.visible = false;
            hands.forEach((hnd, j) => { hnd.visible = true; hnd.position.set((j ? 1 : -1) * lerp(0.12, 0.5, part), -0.18 + 0.03 * beat, -0.55); });
            C.set(0, 1.55 + bob * 0.03, lerp(0.2, -0.6, run.u));
            look.set(0, 1.6, -10);
          }
          if (ang === 1) {
            ronin.position.set(0, 0, -0.4);
            ronin.rotation.y = 0;
            C.set(0, 1.4, -4.5);
            look.set(0, 1.2, -0.4);
          }
          if (ang === 3) {
            ronin.position.set(0, 0, -0.4);
            C.set(3, 3.2, 1.2);
            look.set(0, 1.2, -1.2);
          }
        }

        if (ch === 4) {
          // lost: turning in the fog, the path gone; a wisp of light appears at the end
          ronin.position.set(0, 0, -6);
          ronin.rotation.y = Math.floor(f.bar / 4) * 1.3 + smooth(0, 1, (f.bar % 4) / 1.2) * 1.3;
          wisp.position.set(Math.sin(t * 0.6) * 4, 1.6 + Math.sin(t) * 0.3, -11);
          wisp.material.opacity = smooth(0.5, 0.9, u);
          warm.position.set(0, 1, -6);
          if (ang === 0) { C.set(Math.sin(t * 0.4) * 2.5, 9, -6 + Math.cos(t * 0.4) * 2.5); look.set(0, 0, -6); }
          if (ang === 1) { C.set(1.6, 1.5, -4.2); look.set(0, 1.4, -6); }
          if (ang === 2) {
            ronin.visible = false;
            C.set(0, 1.55, -6);
            look.set(Math.sin(t * 0.7) * 6, 1.4, -6 - Math.cos(t * 0.7) * 6);
          }
          if (ang === 3) { C.set(-4, 0.5, -3); look.set(0, 1.5, -6); }
        }

        if (ch === 5) {
          // following the wisp; the camera comes up and a soft flash goes off once a bar
          const z = lerp(-6, -10, u);
          ronin.position.set(0, bob * 0.04, z);
          ronin.rotation.y = 0;
          wisp.position.set(Math.sin(t * 0.5) * 1.5, 2 + Math.sin(t * 0.9) * 0.3, z - 3);
          warm.position.set(0, 2.5, z - 4);
          const fl = kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = ang !== 2;
          if (ang === 0) { C.set(3, 1.3, z + 1); look.set(0, 1.6, z - 2); }
          if (ang === 1 || ang === 3) {
            ronin.visible = false;
            vf.visible = true;
            focus.scale.setScalar(1 + 0.4 * beat);
            camera.fov = 36;
            C.set(0, 1.5, z);
            look.copy(wisp.position);
            flash = Math.max(flash, 0.35 * fl);
          }
          if (ang === 2) { C.set(-0.5, 1.5, z - 5.5); look.set(0, 1.4, z); }
        }

        if (ch === 6) {
          // the clearing; the ronin reaches toward the fruit, and on the last downbeats one drops
          ronin.position.set(0, 0, -12);
          ronin.rotation.set(0, Math.PI, -0.05 + Math.sin(t) * 0.03 + 0.04 * beat);
          ronin.position.y = 0.06 * down;
          const drop = smooth(0.8, 0.95, u);
          fruit[0].position.set(lerp(fruit[0].userData.home.x, 0, drop), lerp(fruit[0].userData.home.y, 1.0, drop), lerp(fruit[0].userData.home.z, -12.4, drop));
          warm.position.set(0, 2.8, -14);
          if (ang === 0) { C.set(-3, 0.8, -8); look.set(0, 2.6, -14); }
          if (ang === 1) { C.set(0.3, 0.4, -11); look.set(0, 3, -14); }
          if (ang === 2) { C.set(Math.sin(t * 0.3) * 6, 3.5, -12 + Math.cos(t * 0.3) * 6); look.set(0, 2, -13); }
          if (ang === 3) { camera.fov = 35; C.set(1.2, 2.5, -10); look.copy(fruit[(run.i >> 2) % 7].position); }
        }

        if (ch === 7) {
          // climax: dancing in the clearing, the fruit lights circling on the beat
          ronin.position.set(0, 0, -13);
          kit.dance3d(ronin, bar, Math.PI);
          fruit.forEach((fr, i) => {
            const a = (i / 7) * TAU + f.bar * 0.25;
            fr.position.set(Math.cos(a) * (2 + 0.3 * beat), 1.2 + Math.sin(bar * Math.PI + i) * 0.4, -13 + Math.sin(a) * 2);
          });
          warm.position.set(0, 1.5 + beat, -13);
          warm.intensity = 80 + 60 * beat;
          if (ang === 0) { C.set(Math.sin(t * 0.8) * 5, 1.6, -13 + Math.cos(t * 0.8) * 5); look.set(0, 1.2, -13); }
          if (ang === 1) { C.set(0, 8 + 2 * down, -12.9); look.set(0, 0, -13); }
          if (ang === 2) { C.set(1.4, 0.4, -11.2); look.set(0, 1.6, -13); }
          if (ang === 3) { C.set(-Math.sin(t * 0.5) * 3, 2.4, -13 - Math.cos(t * 0.5) * 3); look.set(0, 1.4, -13); }
        } else warm.intensity = 80;

        if (ch === 8) {
          // camp at the tailgate: slow sway with the carried fruit, the lights drifted here
          ronin.position.set(1.2, 0, 2.6);
          kit.dance3d(ronin, bar / 2, Math.PI);
          fruit.forEach((fr, i) => fr.position.set(Math.cos(i + t * 0.2) * 3, 2 + Math.sin(t * 0.6 + i) * 0.4, 3 + Math.sin(i + t * 0.2) * 2));
          warm.position.set(0, 1.8, 3.2);
          if (ang === 0) { C.set(-3.5, 1.4, -1.5); look.set(0.5, 1.2, 3.5); }
          if (ang === 1) { C.set(2.2, 1.3, 0.8); look.set(1.2, 1.2, 2.6); }
          if (ang === 2) { C.set(5, 4, -2); look.set(0, 1, 4); }
          if (ang === 3) { C.set(0.3, 0.5, 0); look.set(1.2, 1.4, 2.6); }
        }

        if (ch === 9) {
          // lying in the back, looking out of the open tailgate into the soft jungle
          ronin.visible = false;
          boot.visible = true;
          feet.forEach((b, j) => { b.position.y = -0.6 + Math.sin(bar * Math.PI / 2 + j) * 0.02; });
          fruit.forEach((fr, i) => fr.position.set((rnd(i, 10) - 0.5) * 7, 1.2 + rnd(i, 11) * 2.5 + Math.sin(t * 0.5 + i) * 0.2, -4 - rnd(i, 12) * 8));
          truck.visible = tailLamp.visible = false;
          C.set(Math.sin(t * 0.15) * 0.15, 1.2, 4.6 - u * 0.4);
          look.set(Math.sin(t * 0.1), 1.4, -6);
          warm.position.set(0, 2, -6);
          if (ang % 2 === 1) {
            // and once in a while from outside: sitting on the open back, glowing
            boot.visible = false;
            truck.visible = tailLamp.visible = ronin.visible = true;
            ronin.position.set(0.3, 0.55, 3.3);
            ronin.rotation.set(0.04 * beat, Math.PI, 0);
            C.set(Math.sin(t * 0.2) * 2, 2.2, -2);
            look.set(0, 1, 4.5);
          }
        }

        // a slow breath of the camera on every beat, more at the peak
        C.y += bob * 0.025 * (ch === 7 ? 2 : 1);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        flashMat.opacity = Math.min(0.4, flash);
      },
    };
  },
};
