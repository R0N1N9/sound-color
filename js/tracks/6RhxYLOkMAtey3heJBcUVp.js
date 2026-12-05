// Going Home (reprise) — Ásgeir. The homecoming: the same road as before, the other way,
// in the other light. Quiet relief, slow and clear.
// STYLE: mist and mountains in 3D: ridge behind ridge fading into pale fog, cold blue-grey,
// one warm window. Daylight and soft edges (the first telling of this song is a night
// woodcut in snow; this one is grey morning air).
// STORY: the ronin drives back through the mountains, wipers going, stops once to photograph
// the valley, knows every turn after that, finds the house with its light still on, walks the
// last steps up the path, and the door opens into warm light as the mist lifts and the sun
// comes through. Evening: the tailgate up beside the house, nowhere else to be.
//   0 ridges appear out of the mist (title)  1 the SUV small on the winding road
//   2 first person: wheel, hands, wipers      3 headlights coming through the fog
//   4 the overlook: one photograph            5 knowing every turn now
//   6 the house, its window lit; the SUV stops
//   7 first person: own feet on the path      8 the door opens; warm light (climax)
//   9 the mist lifts, the sun comes through  10 evening, the tailgate up beside the house
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.5, 0.59, 0.68, 0.79, 0.9];
const HEAT = [0.3, 0.35, 0.45, 0.5, 0.45, 0.6, 0.6, 0.7, 1, 0.75, 0.4];
const RUN = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const FRAMES = [
  ['ridges', 'ridges'],
  ['aerial', 'side', 'chase'],
  ['pov', 'hands', 'pov', 'side'],
  ['front', 'side', 'top'],
  ['shooter', 'finder', 'overlook'],
  ['pov', 'chase', 'low', 'aerial'],
  ['house', 'arrive', 'window'],
  ['feet', 'feet', 'behind'],
  ['door', 'close', 'feet', 'rise', 'glow'],
  ['high', 'ridges', 'close'],
  ['evening', 'gate', 'sitting'],
];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

// a hand, palm down, fingers forward along -z; curl bends the fingers under
function hand(THREE, mat, curl = 0.9, side = 1) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.03, 0.085), mat);
  g.add(palm);
  for (let n = 0; n < 4; n++) {
    const len = [0.05, 0.058, 0.055, 0.044][n];
    const k = new THREE.Group();
    k.position.set((n - 1.5) * 0.019 * side, 0, -0.042);
    k.rotation.x = -curl;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, len * 0.55), mat);
    a.position.z = -len * 0.27;
    const j = new THREE.Group();
    j.position.z = -len * 0.55;
    j.rotation.x = -curl * 1.2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.016, len * 0.5), mat);
    b.position.z = -len * 0.24;
    j.add(b);
    k.add(a, j);
    g.add(k);
  }
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.05), mat);
  th.position.set(-0.048 * side, -0.006, -0.015);
  th.rotation.y = 0.7 * side;
  g.add(th);
  return g;
}

// two legs from the shin down, boots along -z: what you see looking down at your own feet
function legs(THREE, cloth, boot, sole) {
  const g = new THREE.Group();
  g.userData.feet = [-1, 1].map((d) => {
    const leg = new THREE.Group();
    leg.position.x = d * 0.14;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.85, 14, 1, true), cloth);
    shin.position.set(0, 0.48, 0.27);
    shin.rotation.x = 0.7;
    const shoe = new THREE.Group();
    shoe.position.set(0, 0.06, 0.04); // pivot at the heel
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.22), boot);
    upper.position.set(0, 0.03, -0.06);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10), boot);
    toe.scale.set(1, 0.75, 1.3);
    toe.position.set(0, 0.0, -0.2);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.36), sole);
    base.position.set(0, -0.045, -0.12);
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.12), sole);
    lace.position.set(0, 0.1, -0.07);
    shoe.add(upper, toe, base, lace);
    leg.add(shin, shoe);
    g.add(leg);
    return { leg, shoe, d };
  });
  return g;
}

export default {
  kind: '3d',
  look: { fg: '#f2f4f8', accent: '#f0c070', scrim: '#1c2028' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif', kick: 0.4 },
  bloom: { strength: 0.5, radius: 0.6, threshold: 0.7 },
  acts: [
    act(1, 'The same road, the other way round.'),
    act(2, 'Slower now. Nothing left to prove out there.'),
    act(3, 'The fog thins where you shine into it.'),
    act(4, 'One picture of the valley, for the wall.'),
    act(5, 'You know the turns before you see them.'),
    act(6, 'Somebody kept the light on.'),
    act(7, 'The last few steps, the ones you dreamed about.'),
    act(8, 'And the door is already opening.'),
    act(9, 'The mist goes up like it was waiting too.'),
    act(10, 'This is where the road finally rests.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce } = kit;
    const scene = new THREE.Scene();
    const MIST = new THREE.Color('#b9bdc8'), DUSK = new THREE.Color('#8a8aa0');
    scene.background = MIST.clone();
    scene.fog = new THREE.FogExp2(MIST.clone(), 0.012);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1500);
    scene.add(new THREE.HemisphereLight('#e8e9ef', '#353843', 1.1));
    const sunLight = new THREE.DirectionalLight('#ffe2b0', 0.2);
    sunLight.position.set(-60, 40, -120);
    scene.add(sunLight);

    // ridges: jagged silhouettes, layer behind layer
    for (let r = 0; r < 6; r++) {
      const shape = new THREE.Shape(), wdt = 900, z = -175 - r * 60;
      shape.moveTo(-wdt / 2, -10);
      for (let x = -wdt / 2; x <= wdt / 2; x += 18) {
        const hgt = 18 + r * 9 + 22 * Math.sin(x * 0.012 + r * 2) + 14 * rnd(Math.floor(x), r + 3);
        shape.lineTo(x, hgt);
      }
      shape.lineTo(wdt / 2, -10);
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshLambertMaterial({ color: new THREE.Color('#353843').lerp(MIST, r * 0.08) }));
      mesh.position.z = z;
      scene.add(mesh);
    }

    // the valley floor and the winding road
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#5a606c' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -200;
    scene.add(floor);
    const roadX = (z) => 7 * Math.sin(z * 0.035);
    const roadMat = new THREE.MeshLambertMaterial({ color: '#2c2f37' });
    const lineMat = new THREE.MeshLambertMaterial({ color: '#d8d8d0' });
    for (let z = 40; z > -160; z -= 2) {
      const ang = Math.atan(7 * 0.035 * Math.cos(z * 0.035));
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), roadMat);
      seg.rotation.set(-Math.PI / 2, 0, ang);
      seg.position.set(roadX(z), 0.02, z);
      scene.add(seg);
      if ((z / 2) % 2 === 0) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.0), lineMat);
        dash.rotation.set(-Math.PI / 2, 0, ang);
        dash.position.set(roadX(z), 0.03, z);
        scene.add(dash);
      }
    }
    // pines along the road, dark cones going grey in the mist
    const pine = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 4, 6), new THREE.MeshLambertMaterial({ color: '#2a3036' }), 240);
    const d = new THREE.Object3D();
    const HOUSE_X = roadX(-120) - 9, HOUSE_Z = -124;
    for (let i = 0; i < 240; i++) {
      const z = 40 - rnd(i, 1) * 200, side = rnd(i, 2) < 0.5 ? -1 : 1;
      const s = 0.6 + rnd(i, 3) * 1.2;
      d.position.set(roadX(z) + side * (4 + rnd(i, 4) * 30), 2 * s, z);
      if (Math.hypot(d.position.x - HOUSE_X, z - HOUSE_Z) < 30) d.position.y = -50; // keep the clearing open
      if (Math.hypot(d.position.x - roadX(-60) - 4, z + 60) < 6) d.position.y = -50; // and the overlook
      d.scale.setScalar(s);
      d.updateMatrix();
      pine.setMatrixAt(i, d.matrix);
    }
    scene.add(pine);

    // mist: soft sheets drifting across
    const mc = document.createElement('canvas');
    mc.width = mc.height = 128;
    const mx = mc.getContext('2d'), mg = mx.createRadialGradient(64, 64, 0, 64, 64, 64);
    mg.addColorStop(0, 'rgba(235,238,245,0.85)');
    mg.addColorStop(1, 'rgba(235,238,245,0)');
    mx.fillStyle = mg;
    mx.fillRect(0, 0, 128, 128);
    const mistTex = new THREE.CanvasTexture(mc);
    const sheets = [];
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.6 }));
      s.userData = { x: (rnd(i, 5) - 0.5) * 200, y: 2 + rnd(i, 6) * 18, z: 20 - rnd(i, 7) * 220, v: 0.5 + rnd(i, 8) };
      sheets.push(s);
      scene.add(s);
    }

    // the house on the slope, one warm window, a door that opens
    const house = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 4), new THREE.MeshLambertMaterial({ color: '#7c8697' }));
    walls.position.y = 1.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.2, 4), new THREE.MeshLambertMaterial({ color: '#353843' }));
    roof.position.y = 4.3;
    roof.rotation.y = Math.PI / 4;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: '#ffc870' }));
    win.position.set(1.4, 1.9, 2.01);
    const winGlow = kit.glow(THREE, '#ffb860', 4);
    winGlow.position.set(1.4, 1.9, 2.2);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshBasicMaterial({ color: '#ffd890' }));
    door.position.set(-0.8, 0.95, 2.01);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.06), new THREE.MeshLambertMaterial({ color: '#353843' }));
    const hinge = new THREE.Group();
    hinge.position.set(-1.25, 0.95, 2.04);
    doorLeaf.position.x = 0.45;
    hinge.add(doorLeaf);
    const spill = kit.glow(THREE, '#ffcc80', 5);
    spill.position.set(-0.8, 1, 2.6);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 14), new THREE.MeshLambertMaterial({ color: '#8a8478' }));
    path.rotation.x = -Math.PI / 2;
    path.position.set(-0.8, 0.03, 9);
    // stepping stones on the path, one under each footfall
    const stoneMat = new THREE.MeshLambertMaterial({ color: '#a39d90' });
    for (let n = 0; n < 16; n++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.05, 9), stoneMat);
      st.position.set(-0.8 + (n % 2 ? 0.16 : -0.16), 0.05, 2.6 + n * 0.42);
      house.add(st);
    }
    house.add(walls, roof, win, winGlow, door, hinge, spill, path);
    house.position.set(HOUSE_X, 0, HOUSE_Z);
    house.rotation.y = 0.5;
    scene.add(house);
    house.updateMatrixWorld(true);

    const suv = kit.suv3d(THREE, { paint: 0x23262e, glass: 0x50586a, head: 0xfff0d0 });
    scene.add(suv);
    // the beams through the fog
    const beamMat = new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beams = [-0.66, 0.66].map((x) => {
      const b = new THREE.Mesh(new THREE.ConeGeometry(1.8, 12, 18, 1, true), beamMat);
      b.rotation.x = -Math.PI / 2;
      b.position.set(x, 1, -2.4 - 6);
      suv.add(b);
      return b;
    });
    const sun = kit.glow(THREE, '#fff0d0', 90);
    sun.position.set(-120, 60, -400);
    sun.material.fog = false;
    scene.add(sun);

    // the ronin, a dark shape in the pale air
    const me = kit.walker3d(THREE, 0x1c1f26);
    scene.add(me);

    // first person in the car: dash, wheel, two gripping hands in gloves, wipers
    const cab = new THREE.Group();
    const dashMat = new THREE.MeshLambertMaterial({ color: '#23262e' });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 0.7), dashMat);
    dash.position.set(0, -0.56, -0.95);
    const wheel = new THREE.Group();
    wheel.position.set(-0.05, -0.29, -0.55);
    wheel.rotation.x = -0.45;
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.026, 12, 48), new THREE.MeshLambertMaterial({ color: '#2c2f37' })));
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.02), new THREE.MeshLambertMaterial({ color: '#2c2f37' }));
    wheel.add(spoke);
    const glove = new THREE.MeshLambertMaterial({ color: '#6a5446' });
    const hands = [-1, 1].map((s) => {
      const hd = hand(THREE, glove, 0.95, s);
      // at ten and two, palms on the rim, fingers wrapped over it
      hd.position.set(s * 0.18, 0.16, 0.035);
      hd.rotation.order = 'ZXY';
      hd.rotation.set(Math.PI / 2, 0, s * 0.6);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.045, 0.22, 12), new THREE.MeshLambertMaterial({ color: '#3a3f4a' }));
      cuff.rotation.x = Math.PI / 2;
      cuff.position.z = 0.14;
      hd.add(cuff);
      wheel.add(hd);
      return hd;
    });
    const wipers = [-0.35, 0.35].map((x) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, -0.22, -1.15);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.018, 0.02), new THREE.MeshLambertMaterial({ color: '#15171c' }));
      arm.position.x = -0.35;
      pivot.add(arm);
      cab.add(pivot);
      return pivot;
    });
    for (const s of [-1, 1]) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.3, 0.09), dashMat);
      pl.position.set(s * 1.0, 0.1, -1.0);
      pl.rotation.z = s * 0.35;
      cab.add(pl);
    }
    cab.add(dash, wheel);
    camera.add(cab);
    // first person on foot: the ronin's own boots
    const feet = legs(THREE, new THREE.MeshLambertMaterial({ color: '#3a3f4a', side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ color: '#4a3a30' }), new THREE.MeshLambertMaterial({ color: '#1c1f26' }));
    scene.add(feet);
    // through the viewfinder: corner brackets and a focus square
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false });
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.005), fm);
      a.position.set(x * 0.16, y * 0.1, 0);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.06), fm);
      b.position.set(x * 0.19, y * 0.1 - y * 0.03, 0);
      a.position.x = x * 0.16;
      finder.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.025, 4, 1), fm);
    focus.rotation.z = Math.PI / 4;
    finder.add(focus);
    finder.position.z = -0.3;
    camera.add(finder);
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.25;
    veil.renderOrder = 999;
    camera.add(veil);
    scene.add(camera);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), doorAt = new THREE.Vector3();
    door.getWorldPosition(doorAt);
    const place = (z) => {
      const ahead = roadX(z - 1) - roadX(z);
      suv.position.set(roadX(z), 0, z);
      suv.rotation.set(0, Math.atan2(-ahead, 1), 0);
    };
    // where along the road the car is, through the song
    const carZ = (ch, u, t) => {
      if (ch <= 1) return lerp(30, -10, ch === 1 ? u : 0);
      if (ch === 2) return lerp(-10, -30, u);
      if (ch === 3) return lerp(-30, -55, u);
      if (ch === 4) return -60;
      if (ch === 5) return lerp(-62, -100, u);
      if (ch === 6) return lerp(-100, -116, smooth(0, 0.6, u));
      return -116;
    };
    const OVERLOOK = new THREE.Vector3(roadX(-60) + 3.5, 0, -61);
    return {
      scene, camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const down = f.down ?? 0, energy = f.energy ?? 0.4, bpm = f.bpm ?? 90, len = f.len ?? 291;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * energy);
        const run = every(f, RUN[ch]);
        const startBeat = (MARKS[ch] * len * bpm) / 60;
        const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
        const view = FRAMES[ch][li % FRAMES[ch].length];
        const chBeats = Math.max(0, bar - startBeat), chSec = (chBeats * 60) / bpm;
        const bob = bounce(f);

        // the mist thins from the climax on, and the evening greys it again
        const lift = ch === 8 ? smooth(0.3, 1, u) * 0.5 : ch === 9 ? 0.5 + 0.5 * smooth(0, 0.6, u) : ch === 10 ? 0.8 : 0;
        scene.fog.density = lerp(ch === 0 ? lerp(0.03, 0.014, u) : ch === 3 ? 0.02 : 0.012, 0.004, lift);
        const evening = ch === 10 ? smooth(0, 0.8, u) : 0;
        scene.background.copy(MIST).lerp(DUSK, evening);
        scene.fog.color.copy(scene.background);
        sheets.forEach((s) => {
          const ud = s.userData;
          s.position.set(((ud.x + t * ud.v * 2 + 100) % 200) - 100, ud.y + lift * 25, ud.z);
          s.material.opacity = 0.6 * (1 - lift * 0.8) * Math.min(1, Math.max(0, (s.position.distanceTo(camera.position) - 12) / 25));
          s.lookAt(camera.position);
        });
        sun.visible = ch === 9 || ch === 8;
        sun.material.opacity = ch === 8 ? lift : 1 - evening * 0.5;
        sunLight.intensity = 0.2 + 1.2 * lift * (1 - evening * 0.6);
        winGlow.scale.setScalar(4 * (0.9 + 0.1 * Math.sin(t * 3) + 0.15 * beat * heat));

        const open = ch === 8 ? smooth(0, 0.35, u) : ch >= 9 ? 1 : 0;
        hinge.rotation.y = -open * 1.6;
        spill.visible = open > 0;
        spill.material.opacity = open;
        spill.scale.setScalar(5 * (1 + open * 1.2 + 0.2 * beat * heat));

        // ---------- the car ----------
        const Z = carZ(ch, u, t);
        place(Z);
        if (ch === 10) { // parked beside the house, the back open to the valley
          house.localToWorld(suv.position.set(3.2, 0, 6.5));
          suv.rotation.set(0, house.rotation.y + Math.PI * 0.85, 0);
        }
        suv.position.y = ch >= 1 && ch <= 5 && ch !== 4 ? (1 - bob) * 0.02 * heat : 0;
        suv.userData.gate.rotation.x = ch === 10 ? 1.2 : 0;
        suv.visible = ch >= 1 && view !== 'pov' && view !== 'hands' && view !== 'gate';
        if (view === 'gate') suv.visible = true;
        suv.userData.wheels.forEach((w) => { w.rotation.x = -Z * 2; });
        beams.forEach((b) => { b.visible = ch === 3 || ch === 5 || (ch === 6 && u < 0.6); });
        beamMat.opacity = 0.1 + 0.08 * beat * heat;

        // ---------- the ronin ----------
        me.visible = (ch === 4 || ch === 6 || ch === 8 || ch === 9 || ch === 10 || (ch === 7 && view === 'behind')) && view !== 'feet' && view !== 'gate' && view !== 'finder';
        me.rotation.set(0, 0, 0);
        me.scale.set(1, 1, 1);
        if (me.userData.cam) me.userData.cam.visible = false;
        let flash = 0;
        // the walk up the path, a step on every beat
        const walkS = ch === 7 ? lerp(13, 4.2, smooth(0, 1, u)) : ch === 8 ? lerp(4.2, 2.6, smooth(0.2, 0.6, u)) : 2.6;
        if (ch === 4) {
          me.position.copy(OVERLOOK);
          me.rotation.y = 0.2;
          flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
        } else if (ch === 6) {
          const out = smooth(0.65, 0.85, u);
          house.localToWorld(me.position.set(-0.8, 0, 16));
          me.position.lerp(suv.position, 1 - out);
          me.visible = me.visible && out > 0.05;
          me.rotation.y = house.rotation.y;
        } else if (ch === 7 || ch === 8) {
          house.localToWorld(me.position.set(-0.8, 0, walkS));
          me.position.y = (1 - bob) * 0.04 * (ch === 7 || u < 0.6 ? 1 : 0);
          me.rotation.y = house.rotation.y;
        } else if (ch === 9) {
          house.localToWorld(me.position.set(-0.8, 0, 3.2));
          me.rotation.y = house.rotation.y + Math.PI + Math.sin(t * 0.3) * 0.3; // turned round, looking at the valley
        } else if (ch === 10) {
          suv.updateMatrixWorld(true);
          suv.localToWorld(me.position.set(0.5, 0.38, 2.6));
          me.scale.y = 0.8;
          me.rotation.y = suv.rotation.y + Math.sin(bar * Math.PI) * 0.04;
        }

        // ---------- first-person rigs ----------
        cab.visible = view === 'pov' || view === 'hands';
        wheel.rotation.z = Math.sin(t * 0.5) * 0.2 + Math.sin(Z * 0.035 + 1) * 0.15;
        hands.forEach((hd, i) => { hd.position.z = 0.035 + (i ? (1 - bob) * 0.012 * heat : 0); }); // a thumb-tap on the beat
        if (view === 'hands') cab.position.set(0, 0.1, 0.16); else cab.position.set(0, 0, 0);
        // the wipers cross the glass once every two beats, landing on the beat
        const sweep = Math.sin(((bar % 2) / 2) * Math.PI);
        wipers.forEach((w) => { w.rotation.z = -0.1 + sweep * 2.2; });
        finder.visible = view === 'finder';
        focus.scale.setScalar(1 + 0.6 * (1 - (bar % 4) / 4));
        feet.visible = view === 'feet';

        // ---------- the camera ----------
        const M = me.position, S = suv.position;
        const sway = Math.sin(t * 0.37) * 0.3, nod = (1 - bob) * 0.02 * heat;
        if (view === 'ridges') {
          camera.position.set(sway * 3, lerp(6, 12, ch === 0 ? u : run.u), ch === 9 ? -60 : 40);
          look.set(0, 20 + (ch === 9 ? 10 : 0), -150);
        } else if (view === 'aerial') {
          camera.position.set(S.x + 38, 26, S.z + 10);
          look.copy(S);
        } else if (view === 'side') {
          camera.position.set(S.x + 7 + sway, 1.6, S.z - 2 + run.u * 4);
          look.set(S.x, 1, S.z - 1);
        } else if (view === 'chase') {
          camera.position.set(roadX(Z + 8), 2.6, Z + 8);
          look.set(S.x, 1.1, Z - 4);
        } else if (view === 'pov' || view === 'hands') {
          camera.position.set(S.x + 0.4, 1.55 + nod * 0.2, Z);
          fwd.set(roadX(Z - 12) - roadX(Z), 0, -12).normalize();
          if (view === 'hands') look.set(S.x + 0.4, 0.4, Z - 1.4);
          else look.set(S.x + 0.4 + fwd.x * 30, 1.3, Z + fwd.z * 30);
        } else if (view === 'front') {
          const az = Z - 14;
          camera.position.set(roadX(az) + 0.8, 0.9, az);
          look.set(S.x, 1, S.z);
        } else if (view === 'top') {
          camera.position.set(S.x + 4, 14, S.z - 6);
          look.set(S.x, 0, S.z - 2);
        } else if (view === 'low') {
          camera.position.set(roadX(Z - 3) - 2.3, 0.35, Z - 3);
          look.set(S.x, 1, S.z + 2);
        } else if (view === 'shooter') {
          camera.position.set(M.x + 2.5, 1.5, M.z + 2.5);
          look.set(M.x - 0.5, 1.3, M.z - 1);
        } else if (view === 'finder') {
          camera.position.set(OVERLOOK.x, 1.55, OVERLOOK.z - 0.5);
          look.set(OVERLOOK.x - 10 + Math.sin(t * 0.25) * 6, 14, -200);
        } else if (view === 'overlook') {
          camera.position.set(OVERLOOK.x + 6, 3.5, OVERLOOK.z + 8);
          look.set(OVERLOOK.x - 4, 3, OVERLOOK.z - 30);
        } else if (view === 'house') {
          camera.position.set(HOUSE_X + 16, 4, HOUSE_Z + 18);
          look.set(HOUSE_X + 2, 2, HOUSE_Z);
        } else if (view === 'arrive') {
          camera.position.set(S.x - 4, 1.2, S.z - 6);
          look.set(S.x, 1, S.z);
        } else if (view === 'window') {
          house.localToWorld(camera.position.set(2.6, 1.9, 6 - run.u));
          house.localToWorld(look.set(1.4, 1.9, 2));
        } else if (view === 'feet') {
          // looking down at your own boots on the stones, then up at the door
          house.localToWorld(camera.position.set(-0.8, 1.62 + nod, walkS + 0.75));
          house.localToWorld(feet.position.set(-0.8, 0, walkS - 0.05));
          feet.rotation.y = house.rotation.y;
          const left = Math.floor(bar) % 2 === 0;
          feet.userData.feet.forEach(({ leg, shoe, d: s }) => {
            const up = (s < 0) === left ? 1 - bob : 0;
            leg.position.y = up * 0.05; // the lifted boot swings forward, toe down, and lands on the beat
            leg.position.z = -up * 0.2;
            shoe.rotation.x = -up * 0.25;
          });
          house.localToWorld(look.set(-0.8 + Math.sin(t * 0.4) * 0.1, 0, walkS - 1.0));
          tmp.copy(doorAt);
          look.lerp(tmp, ch === 8 ? 0.6 * smooth(0.3, 1, run.u) : 0);
        } else if (view === 'behind') {
          house.localToWorld(camera.position.set(-0.4 + sway * 0.3, 1.7, walkS + 3.2));
          look.copy(doorAt);
        } else if (view === 'door') {
          // behind the ronin, the door opening into warm light
          house.localToWorld(camera.position.set(-0.6 + sway * 0.2, 1.5, walkS + 2.2));
          look.copy(doorAt).setY(1.1);
        } else if (view === 'close') {
          house.localToWorld(camera.position.set(1.8, 1.4, (ch === 8 ? walkS : 3.2) + 2.6));
          look.set(M.x, 1.25 * me.scale.y, M.z);
          if (ch === 9) house.localToWorld(camera.position.set(-2.6, 1.5, 5));
        } else if (view === 'rise') {
          house.localToWorld(camera.position.set(6, lerp(3, 12, run.u), 12));
          look.set(HOUSE_X, 2, HOUSE_Z);
        } else if (view === 'glow') {
          house.localToWorld(camera.position.set(0.4, 0.8, walkS + 2.2));
          look.copy(doorAt).setY(1.5);
        } else if (view === 'high') {
          camera.position.set(HOUSE_X + lerp(30, 45, u), lerp(14, 34, u), HOUSE_Z + lerp(30, 55, u));
          look.set(HOUSE_X - 10, 8, HOUSE_Z - 60);
        } else if (view === 'evening') {
          house.localToWorld(camera.position.set(10 + sway, 3, 14));
          look.set(S.x, 1, S.z);
        } else if (view === 'sitting') {
          suv.localToWorld(camera.position.set(2.2, 1.3, 4.2));
          look.set(M.x, 1, M.z);
        } else if (view === 'gate') {
          suv.updateMatrixWorld(true);
          suv.localToWorld(camera.position.set(0.1, 1.45, 1.35));
          suv.localToWorld(look.set(0, 1.0 + nod * 4, 30));
        }
        if (view !== 'feet' && view !== 'pov' && view !== 'hands' && view !== 'gate') camera.position.y += nod;
        camera.lookAt(look);

        // a soft white veil as each chapter opens, and for the shutter at the overlook
        const opening = ch > 0 ? Math.exp(-chSec * 2.5) : 0;
        const shutter = view === 'finder' ? down * 0.45 : ch === 4 ? flash * 0.15 : 0;
        veil.material.color.set(ch === 8 ? '#ffd890' : '#ffffff');
        veil.material.opacity = Math.min(0.5, Math.max(0.3 * opening, shutter, ch === 8 && view === 'glow' ? 0.25 * open : 0));
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
