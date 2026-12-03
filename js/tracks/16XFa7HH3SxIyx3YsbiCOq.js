// Candela — The Change. A slow warm burn: one small flame against the dark, and how
// light catches from one to the next until a whole street glows.
// STYLE: a candle-lit street at night, 3D, everything lit only by flames; deep shadow,
// amber pools, soft flicker.
// STORY: the power is out. The ronin walks the street with one candle, lights one on each
// doorstep, windows answer, and they rest by the SUV at the end of a glowing street.
//   0 a dark street, one flame far off (title)   1 the ronin walks toward us, candle in hand
//   2 first person: hands around the flame, steps 3 windows answer, one by one
//   4 the amber room: back turned in the corner  5 high and wide: a lit street, the SUV, rest
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fbe8c8', accent: '#f0a040', scrim: '#120a05' },
  style: { overlay: 'grain', grade: 'contrast(1.05)', type: 'serif' },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'When the lights go out, carry one of your own.' },
    { at: 0.32, until: 0.47, text: 'One small flame is enough to start with.' },
    { at: 0.48, until: 0.63, text: 'Light catches. It wants to.' },
    { at: 0.64, until: 0.81, text: 'Stand in the warm corner a while.' },
    { at: 0.84, until: 0.97, text: 'The whole street glows now. Rest beside it.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050302');
    scene.fog = new THREE.Fog('#050302', 8, 70);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(new THREE.AmbientLight('#5a3a22', 0.9));

    // a flame: a little cylinder of wax and a flickering glow
    const wax = new THREE.MeshLambertMaterial({ color: '#e9dcc0' });
    const waxGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10);
    const flames = [];
    const candle = (x, y, z, size = 1) => {
      const g = new THREE.Group();
      const c = new THREE.Mesh(waxGeo, wax);
      c.position.y = 0.11;
      const f = kit.glow(THREE, '#ffb04a', 0.5 * size);
      f.position.y = 0.3;
      const core = kit.glow(THREE, '#fff2d0', 0.12 * size);
      core.position.y = 0.28;
      g.add(c, f, core);
      g.position.set(x, y, z);
      g.userData = { f, core, size, seed: flames.length };
      flames.push(g);
      return g;
    };

    // the street: houses on both sides, doorsteps, windows
    const street = new THREE.Group();
    scene.add(street);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 140), new THREE.MeshLambertMaterial({ color: '#2b2219' }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -50;
    street.add(ground);
    const wall = new THREE.MeshLambertMaterial({ color: '#6a4a32' });
    const doorsteps = [], windows = [];
    for (let i = 0; i < 18; i++) for (const side of [-1, 1]) {
      const z = 6 - i * 5, hgt = 4.5 + rnd(i * 2 + side, 1) * 3;
      const house = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, 4.6), wall);
      house.position.set(side * 5, hgt / 2, z);
      street.add(house);
      if (i % 2 === (side > 0 ? 0 : 1)) {
        const d = candle(side * 2.85, 0.1, z + 0.6);
        d.userData.order = i;
        doorsteps.push(d);
        street.add(d);
      }
      for (let r = 0; r < 2; r++) {
        const win = candle(side * 2.95, 1.8 + r * 1.6, z - 1 + rnd(i, r + 5) * 2, 0.8);
        win.userData.order = rnd(i * 5 + side * 3, r + 9);
        windows.push(win);
        street.add(win);
      }
    }

    // the ronin, with a candle and the light it throws
    const me = kit.walker3d(THREE, 0x0a0604);
    const held = candle(0.32, 1.0, -0.15);
    me.add(held);
    const hand = new THREE.PointLight('#ffa040', 6, 12, 1.4);
    hand.position.set(0.32, 1.4, -0.2);
    me.add(hand);
    scene.add(me);

    // first person: two hands cupped around the flame, close to the eye
    const pov = new THREE.Group();
    const skin = new THREE.MeshLambertMaterial({ color: '#3a2418' });
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), skin);
      h.scale.set(1, 0.7, 1.5);
      h.position.set(s * 0.07, -0.02, 0);
      h.rotation.z = -s * 0.5;
      pov.add(h);
    }
    const mine = candle(0, -0.04, 0, 0.25);
    mine.scale.setScalar(0.4); // a small candle, close to the eye
    pov.add(mine);
    const povLight = new THREE.PointLight('#ffa040', 0.35, 7, 1.6);
    povLight.position.set(0, 0.2, 0.15);
    pov.add(povLight);
    camera.add(pov);
    scene.add(camera);

    // the amber room, somewhere else entirely
    const room = new THREE.Group();
    room.position.set(200, 0, 0);
    const roomMat = new THREE.MeshLambertMaterial({ color: '#7a4a24', side: THREE.BackSide });
    const box = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), roomMat);
    box.position.y = 2.5;
    room.add(box);
    const roomLight = new THREE.PointLight('#ffa040', 6, 14, 1.4);
    roomLight.position.set(0, 0.8, 0);
    room.add(roomLight);
    const roomCandles = [];
    for (let i = 0; i < 40; i++) {
      const a = rnd(i, 30) * TAU, r = 1 + rnd(i, 31) * 2.6;
      const c = candle(Math.cos(a) * r, 0, Math.sin(a) * r, 0.9);
      roomCandles.push(c);
      room.add(c);
    }
    const back = kit.walker3d(THREE, 0x140a04);
    back.position.set(-3, 0, -3);
    back.rotation.y = Math.PI * 0.75;
    room.add(back);
    scene.add(room);

    // the SUV at the end of the street, tailgate up, a candle on the sill
    const suv = kit.suv3d(THREE, { paint: 0x4a2c1a, glass: 0xe0903a, lights: false }); // candlelight inside the windows
    suv.position.set(1.4, 0, 9);
    suv.rotation.y = 0.2;
    suv.userData.gate.rotation.x = 1.2;
    const sill = candle(0, 0.95, 2.3, 1.2);
    const camp = new THREE.PointLight('#ffa040', 4, 12, 1.4);
    camp.position.set(0, 1.4, 3);
    suv.add(sill, camp);
    scene.add(suv);

    const look = new THREE.Vector3();
    return {
      scene, camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);
        const lit = (g, on) => {
          g.visible = on > 0;
          const n = 0.85 + 0.15 * Math.sin(t * 11 + g.userData.seed * 1.7) * Math.sin(t * 7.3 + g.userData.seed);
          g.userData.f.scale.setScalar(0.5 * g.userData.size * n * (0.9 + 0.1 * beat) * Math.min(1, on));
          g.userData.core.scale.setScalar(0.12 * g.userData.size * n * Math.min(1, on));
        };

        // how far along the street the lighting has got
        // in first person the doorsteps just ahead are catching as you pass
        const progress = shot === 0 ? 0 : shot === 1 ? u * 0.2 : shot === 2 ? ((6 - lerp(-20, -40, u)) / 5 + 2.5) / 18 : shot === 3 ? 0.5 + u * 0.5 : 1;
        doorsteps.forEach((d) => lit(d, shot === 0 ? (d.userData.order === 12 ? 1 : 0) : clamp01((progress * 18 - d.userData.order) * 2)));
        windows.forEach((w) => lit(w, shot < 3 ? 0 : shot === 3 ? clamp01((u * 1.3 - w.userData.order) * 6) : 1));
        roomCandles.forEach((c) => lit(c, 1));
        lit(sill, shot === 5 ? 1 : 0);

        street.visible = shot !== 4;
        pov.visible = shot === 2;
        me.visible = shot === 1 || shot === 3 || shot === 5;
        suv.visible = shot === 5;
        hand.intensity = 6 * (0.9 + 0.1 * Math.sin(t * 9));

        if (shot === 0) {
          camera.position.set(0.6, 1.6, 10);
          look.set(0, 1, -60);
        }
        if (shot === 1) {
          me.position.set(-0.4, Math.abs(Math.sin(t * 3.2)) * 0.03, lerp(-16, -7, u));
          me.rotation.set(0, Math.PI / 2, 0);
          camera.position.set(1.0, 1.35, me.position.z + 4.5);
          look.set(-0.4, 1.1, me.position.z);
        }
        if (shot === 2) {
          const bob = Math.sin(t * 6) * 0.015;
          camera.position.set(0, 1.62 + bob, lerp(-20, -40, u));
          look.set(0.1, 0.9, camera.position.z - 4);
          pov.position.set(0.02, -0.17 + bob * 0.5, -0.5);
        }
        if (shot === 3) {
          me.position.set(0.3, 0, -46);
          me.rotation.set(0, Math.PI, 0);
          camera.position.set(-1.2, lerp(3, 4.5, u), -36);
          look.set(0.5, 1.6, -70);
        }
        if (shot === 4) {
          camera.position.set(202.5, 1.7, 2.5);
          look.set(197, 1.0, -3);
        }
        if (shot === 5) {
          me.position.set(-0.2, 0, 10.5);
          me.rotation.set(0, -Math.PI / 2, 0);
          camera.position.set(-2.5, lerp(4.5, 6, u), lerp(17, 19, u));
          look.set(0.8, 0.4, 0);
        }
        camera.lookAt(look);

        function clamp01(v) { return Math.max(0, Math.min(1, v)); }
      },
    };
  },
};
