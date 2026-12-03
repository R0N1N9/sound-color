// Perkys Calling — numb, heavy, late; the night slowed to syrup. Under it, the
// only thing that matters is getting home safe.
// STYLE: syrup-purple slow motion: violet rain falling at half speed, lamps
// smeared into long streaks, the SUV leaving ghosts of itself behind.
// STORY: the ronin crawls through a purple downpour, the rain stops in mid-air,
// they step out into it, then pull into a lot and sleep in the back with the
// tailgate up until the violet goes grey.
//   0 purple rain on a black street (title)   1 the SUV crawls past, its ghosts behind it
//   2 POV: driver's seat, wheel and hands, lamps streaking   3 the rain stops; standing among the drops
//   4 POV: lying in the back, out through the open tailgate   5 dawn, grey-violet, parked at the edge of town
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#efe2ff', accent: '#b07cff', scrim: '#0b0612' },
  style: { overlay: 'grain', grade: 'saturate(1.25)', type: 'caps' },
  bloom: { strength: 0.6, radius: 0.55, threshold: 0.3 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Everything moves slower than it should.' },
    { at: 0.32, until: 0.47, text: 'Both hands on the wheel. Just get there.' },
    { at: 0.48, until: 0.63, text: 'For a second the whole night holds still.' },
    { at: 0.64, until: 0.81, text: 'Lock the doors. Lie down. You are allowed to stop.' },
    { at: 0.84, until: 0.97, text: 'Morning finds you. That was the whole job.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const BG = new THREE.Color('#0b0612');
    scene.background = BG;
    scene.fog = new THREE.Fog(BG, 8, 70);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 300);
    scene.add(camera);
    scene.add(new THREE.HemisphereLight('#5a2a8a', '#000000', 0.6));

    // the wet street: dark, with every lamp mirrored faintly beneath it
    const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 300), new THREE.MeshLambertMaterial({ color: '#0d0814' }));
    street.rotation.x = -Math.PI / 2;
    street.position.z = -100;
    scene.add(street);
    const lamps = [];
    for (let i = 0; i < 16; i++) {
      const z = 10 - i * 14, x = i % 2 ? 6 : -6;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), new THREE.MeshBasicMaterial({ color: '#05030a' }));
      post.position.set(x, 3, z);
      const head = kit.glow(THREE, '#c58cff', 4);
      head.position.set(x * 0.85, 6, z);
      const smear = kit.glow(THREE, '#9a5cff', 3);
      smear.position.set(x * 0.85, 6, z);
      const mirror = kit.glow(THREE, '#7a3cff', 3);
      mirror.material.opacity = 0.35;
      mirror.position.set(x * 0.85, -0.2, z);
      mirror.scale.set(1.2, 6, 1);
      scene.add(post, head, smear, mirror);
      lamps.push(smear);
    }
    // buildings either side, a few lit windows
    for (let i = 0; i < 30; i++) {
      const hgt = 6 + rnd(i, 1) * 18, side = i % 2 ? 1 : -1;
      const b = new THREE.Mesh(new THREE.BoxGeometry(6, hgt, 8), new THREE.MeshLambertMaterial({ color: '#120a1c' }));
      b.position.set(side * 14, hgt / 2, 10 - Math.floor(i / 2) * 10);
      scene.add(b);
      if (rnd(i, 2) < 0.6) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), new THREE.MeshBasicMaterial({ color: '#d4a0ff' }));
        win.position.set(side * 10.95, 2 + rnd(i, 3) * (hgt - 3), b.position.z + (rnd(i, 4) - 0.5) * 5);
        win.rotation.y = -side * Math.PI / 2;
        scene.add(win);
      }
    }

    // the rain: long violet streaks, falling slow
    const N = 2500;
    const rainPos = new Float32Array(N * 6);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#b98cff', transparent: true, opacity: 0.55 }));
    scene.add(rain);

    // the SUV and its ghosts, each a moment behind
    const truck = kit.suv3d(THREE, { paint: '#140c1f', glass: '#3a2458', head: '#f0d8ff', tail: '#ff3a8a' });
    scene.add(truck);
    const ghosts = [0.35, 0.7, 1.05].map((lag, k) => {
      const g = kit.suv3d(THREE, { paint: '#6a3aa8', glass: '#6a3aa8', head: '#b07cff', tail: '#b07cff' });
      g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.22 - k * 0.06; o.material.depthWrite = false; } });
      g.userData.lag = lag;
      scene.add(g);
      return g;
    });
    const me = kit.walker3d(THREE, 0x05030a);
    const halo = kit.glow(THREE, '#9a5cff', 5);
    halo.position.set(0, 1.2, -0.6);
    me.add(halo);
    scene.add(me);

    // the cabin for the driver's POV: dash, wheel, two hands
    const cabin = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: '#1c1028', fog: false });
    const rim = new THREE.MeshBasicMaterial({ color: '#7a4cc0', fog: false });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 0.6), dark);
    dash.position.set(0, -0.42, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 32), rim);
    wheel.position.set(-0.32, -0.36, -0.6);
    wheel.rotation.x = -0.5;
    const handMat = new THREE.MeshBasicMaterial({ color: '#8a5a6a', fog: false });
    const hands = [-1, 1].map((s) => {
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), handMat);
      hd.scale.set(1.3, 0.8, 1);
      hd.position.set(-0.32 + s * 0.2, -0.3, -0.62);
      return hd;
    });
    const glowDash = kit.glow(THREE, '#b07cff', 0.3);
    glowDash.position.set(0.1, -0.3, -0.85);
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), dark);
    pillarL.position.set(-0.85, 0.2, -0.9);
    pillarL.rotation.z = 0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.85;
    pillarR.rotation.z = -0.35;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.8), dark);
    roof.position.set(0, 0.62, -0.7);
    cabin.add(dash, wheel, ...hands, glowDash, pillarL, pillarR, roof);
    camera.add(cabin);
    // the open tailgate frame, for lying in the back looking out
    const gateView = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.1), dark);
    top.position.set(0, 0.55, -0.9);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.1), dark);
    bed.position.set(0, -0.6, -0.9);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 0.1), dark);
    sideL.position.set(-1.0, 0, -0.9);
    const sideR = sideL.clone();
    sideR.position.x = 1.0;
    const lampIn = kit.glow(THREE, '#f0d8ff', 0.5);
    lampIn.position.set(0, 0.5, -0.85);
    gateView.add(lampIn);
    const feet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), handMat);
    feet.scale.set(1, 0.7, 1.6);
    feet.position.set(0.15, -0.42, -0.7);
    const feet2 = feet.clone();
    feet2.position.x = -0.12;
    gateView.add(top, bed, sideL, sideR, feet, feet2);
    camera.add(gateView);

    const look = new THREE.Vector3();
    const SLOW = 0.45;
    return {
      scene, camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);
        const st = t * SLOW;
        // rain falls slow, and stops dead in shot 3
        const hold = shot === 3 ? smooth(0, 0.3, u) : 0;
        const rt = shot === 3 ? (0.48 * 84 * SLOW) + u * 3 * (1 - hold) : st;
        const dawn = shot === 5 ? smooth(0, 0.8, u) : 0;
        const len = lerp(0.9, 0.08, hold);
        for (let i = 0; i < N; i++) {
          const x = (rnd(i, 1) - 0.5) * 30, z = 12 - rnd(i, 2) * 80;
          const y = 14 - (((rnd(i, 3) * 14 + rt * 9) % 14));
          rainPos.set([x, y, z, x - 0.05, y + len, z], i * 6);
        }
        rainGeo.attributes.position.needsUpdate = true;
        rain.material.opacity = 0.55 * (1 - dawn * 0.7);
        lamps.forEach((l) => { l.scale.set(3, 3 + (shot === 2 ? 14 : 4) * (0.6 + 0.4 * beat), 1); });
        scene.background.set('#0b0612').lerp(new THREE.Color('#6f6680'), dawn);
        scene.fog.color.copy(scene.background);

        // the SUV crawls; ghosts are where it was a moment ago
        const zAt = (tt) => 6 - ((tt * 2.2) % 120);
        const driving = shot === 1 || shot === 2;
        const tz = driving ? zAt(st) : shot === 0 ? -40 : -30;
        truck.position.set(1.8, 0, tz);
        truck.rotation.set(0, 0, 0);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = -st * 4; });
        truck.userData.gate.rotation.x = shot >= 4 ? 1.2 : 0;
        truck.visible = shot !== 2 && shot !== 4;
        ghosts.forEach((g) => {
          g.visible = shot === 1;
          g.position.set(1.8, 0, zAt(st - g.userData.lag));
        });

        cabin.visible = shot === 2;
        gateView.visible = shot === 4;
        me.visible = shot === 3;
        if (shot === 3) {
          me.position.set(0, 0, tz + 3.5);
          me.rotation.set(0, Math.sin(t * 0.3) * 0.6, 0);
        }

        if (shot === 0) {
          camera.fov = 45;
          camera.position.set(-2, 1.2, 8);
          look.set(0, 3, -20);
        } else if (shot === 1) {
          camera.fov = 50;
          camera.position.set(-4, 1.1, tz + 4);
          look.set(1.8, 1, tz);
        } else if (shot === 2) {
          camera.fov = 70;
          camera.position.set(1.4, 1.5, tz - 0.4);
          look.set(1.4 + Math.sin(st * 0.5) * 0.3, 1.3, tz - 20);
        } else if (shot === 3) {
          const a = u * 0.9 - 0.4;
          camera.fov = 45;
          camera.position.set(Math.sin(a) * 6, 1.6, tz + 3.5 + Math.cos(a) * 6);
          look.set(0, 1.3, tz + 3.5);
        } else if (shot === 4) {
          // lying in the back of the SUV, looking out of the open tailgate at the lot
          camera.fov = 65;
          camera.position.set(1.8, 1.0, tz + 1.2);
          look.set(1.8, 1.6, tz + 20);
        } else {
          camera.fov = 40;
          camera.position.set(-12, 6, tz + 22);
          look.set(1.8, 1, tz);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
