// Gooey — lazy, sticky, intimate; a slow summer night where everything is
// soft and a little strange, and that is the appeal.
// STYLE: metaball / blob 3D. Everything is soft, swollen and wobbling, lit
// warm amber from below like peanut butter and honey, violet in the shadows.
// STORY: the ronin leaves the SUV's lights and pushes into a jungle of gooey
// leaves, finds a clearing of glowing fruit, and goes back to camp to sway
// slowly by the open tailgate, then lies in the back looking out.
//   0 blobs breathing in the dark (title)
//   1 the ronin walks in among swollen plants, the SUV lights behind
//   2 first person: their own hands push the gooey leaves apart
//   3 the clearing: glowing fruit hanging, the ronin reaching up
//   4 camp: tailgate up, swaying slowly with the fruit lights drifting
//   5 first person from the back of the SUV, looking out the open tailgate
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#ffe9c7', accent: '#e9a24a', scrim: '#1d1424' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'hand' },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Leave the lights on. Walk in slow.' },
    { at: 0.32, until: 0.47, text: 'Everything here gives a little when you touch it.' },
    { at: 0.48, until: 0.63, text: 'Something sweet, glowing, just out of reach.' },
    { at: 0.64, until: 0.81, text: 'No hurry tonight. Sway like the trees do.' },
    { at: 0.84, until: 0.97, text: 'Lie back. Let the dark stay soft.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2a1c30');
    scene.fog = new THREE.FogExp2('#2a1c30', 0.03);
    const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 300);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#9a6a9a', '#e9a24a', 1.8));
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
      fruit.push(f);
    }

    const ronin = kit.walker3d(THREE, 0x0c0810);
    const rim = kit.glow(THREE, '#ffcf80', 3);
    rim.position.set(0, 1.1, -0.4);
    ronin.add(rim);
    scene.add(ronin);
    const truck = kit.suv3d(THREE, { paint: 0x15101a, glass: 0x3a2a3a, head: 0xffd59a });
    truck.position.set(0, 0, 6);
    truck.rotation.y = Math.PI;
    scene.add(truck);
    const tailLamp = kit.glow(THREE, '#ffcf80', 5);
    tailLamp.position.set(0, 1.8, 3.4);
    scene.add(tailLamp);

    // first-person hands
    const hands = [-1, 1].map((d) => {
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
    const feet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), dark);
    feet.position.set(0.1, -0.6, -1.2);
    boot.add(feet);
    camera.add(boot);

    const look = new THREE.Vector3();
    const dummy = new THREE.Object3D();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        // the whole jungle breathes
        leafData.forEach((L, i) => {
          const swell = 1 + 0.12 * Math.sin(t * 1.2 + L.ph) + 0.06 * beat;
          dummy.position.set(L.x + Math.sin(t * 0.5 + L.ph) * 0.15, L.y, L.z);
          dummy.scale.set(L.s * swell * 1.3, L.s * swell * 0.55, L.s * swell);
          dummy.rotation.set(Math.sin(t * 0.4 + L.ph) * 0.3, L.ph, 0);
          dummy.updateMatrix();
          leaves.setMatrixAt(i, dummy.matrix);
        });
        leaves.instanceMatrix.needsUpdate = true;
        blobs.forEach((b) => wobble(b, t, b.userData.r < 0.5 ? 0.12 : 0.2));
        fruit.forEach((f, i) => { f.position.y = 2.4 + rnd(i, 11) * 1.4 + Math.sin(t * 0.8 + i) * 0.15; });

        front.forEach((b) => { b.visible = shot === 2 || shot === 0; });
        hands.forEach((hnd) => { hnd.visible = shot === 2; });
        boot.visible = shot === 5;
        ronin.visible = shot === 1 || shot === 3 || shot === 4;
        truck.visible = tailLamp.visible = shot === 1 || shot >= 4;
        truck.userData.gate.rotation.x = shot >= 4 ? 1.25 : 0;
        truck.rotation.y = shot === 1 ? 0 : Math.PI; // headlights into the jungle, then tailgate to it
        rim.visible = shot === 1 || shot === 4;
        ronin.rotation.set(0, 0, 0);

        if (shot === 0) {
          camera.position.set(0, 1.6, 1 + u);
          look.set(0, 1.8, -5);
          warm.position.set(0, 0.5, -1);
        }
        if (shot === 1) {
          // walking in, away from the SUV's lights
          ronin.position.set(0, 0, lerp(3.5, -1, u));
          ronin.rotation.y = 0;
          ronin.position.y = Math.abs(Math.sin(u * 20)) * 0.04;
          camera.position.set(4.2, 1.5, 0.5);
          look.set(0, 1.1, -1.5);
          warm.position.set(0, 1, 3.8);
        }
        if (shot === 2) {
          // first person: hands come up and press the leaves apart
          const part = smooth(0.1, 0.8, u);
          front[0].position.set(lerp(-0.5, -1.9, part), 1.5, -1.3);
          front[1].position.set(lerp(0.55, 1.9, part), 1.55, -1.35);
          front[2].position.set(0, lerp(1.9, 3.4, part), -3);
          hands[0].position.set(lerp(-0.12, -0.5, part), -0.18, -0.55);
          hands[1].position.set(lerp(0.12, 0.5, part), -0.18, -0.55);
          camera.position.set(0, 1.55, lerp(0.2, -0.6, u));
          look.set(0, 1.6, -10);
          warm.position.set(0, 2.5, -14);
        }
        if (shot === 3) {
          // the clearing; the ronin reaches toward the fruit
          ronin.position.set(0, 0, -12);
          ronin.rotation.set(0, Math.PI, -0.05 + Math.sin(t) * 0.03);
          camera.position.set(-3, 0.8, -8);
          look.set(0, 2.6, -14);
          warm.position.set(0, 2.8, -14);
        }
        if (shot === 4) {
          // camp at the tailgate: slow sway, the fruit lights drifted here
          ronin.position.set(1.2, 0, 2.6);
          kit.dance3d(ronin, (bar / 4), Math.PI);
          fruit.forEach((f, i) => f.position.set(Math.cos(i + t * 0.2) * 3, 2 + Math.sin(t * 0.6 + i) * 0.4, 3 + Math.sin(i + t * 0.2) * 2));
          camera.position.set(-3.5, 1.4, -1.5);
          look.set(0.5, 1.2, 3.5);
          warm.position.set(0, 1.8, 3.2);
        }
        if (shot === 5) {
          // lying in the back, looking out of the open tailgate into the soft jungle
          fruit.forEach((f, i) => f.position.set((rnd(i, 10) - 0.5) * 7, 1.2 + rnd(i, 11) * 2.5 + Math.sin(t * 0.5 + i) * 0.2, -4 - rnd(i, 12) * 8));
          truck.visible = tailLamp.visible = false;
          camera.position.set(0, 1.2, 4.6 - u * 0.2);
          look.set(0, 1.4, -6);
          warm.position.set(0, 2, -6);
        }
        camera.lookAt(look);
      },
    };
  },
};
