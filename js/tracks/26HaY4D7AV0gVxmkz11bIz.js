// Sound & Color — waking in the dark, and colour arriving one struck note at a time.
// STORY (over the whole song): a grey room, one pale window, a spiral of
// silent bars. A first note rings and a forgotten colour flickers back, then
// fades. Struck notes start to stay lit and colour climbs the spiral; then the
// grey pulls back in. The ronin reaches up and strikes the bars themselves,
// rides the floor up through the spiral, dancing, faster and higher, until the
// bars burst open into a ring of light all around (the climax). Calm inside
// the ring; a photograph to keep it; the window again, coloured now.
// Each chapter cuts between framings on the music (every 16/8/4 beats): wide
// outside the spiral, close on the ronin, first person (a hand reaching up into
// the spiral, both hands opening in the ring), looking up the spiral from the
// floor, down from above, the window as an insert.
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.86, 0.94];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const SHOTS = [
  ['window'],
  ['wide', 'close', 'window', 'pov'],
  ['pov', 'up', 'close', 'wide'],
  ['up', 'wide', 'pov', 'close'],
  ['window', 'close', 'up', 'wide'],
  ['pov', 'close', 'up', 'top'],
  ['close', 'wide', 'top', 'up'],
  ['wide', 'close', 'pov', 'top'],
  ['hands', 'wide', 'close', 'top', 'hands', 'up', 'close', 'wide'],
  ['close', 'hands', 'wide', 'close'],
  ['far'],
];

export default {
  kind: '3d',
  look: { fg: '#f5ecf0', accent: '#ff9ec4', scrim: '#0b090a' },
  style: { kick: 0.6 },
  bloom: { strength: 0.75, radius: 0.65, threshold: 0.3 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Wake slowly. Let the room stay grey a moment longer.' },
    { at: 0.14, until: 0.235, text: 'One note, and a colour you had forgotten.' },
    { at: 0.24, until: 0.335, text: 'Each note stays lit a little longer.' },
    { at: 0.34, until: 0.435, text: 'Then the grey comes creeping back.' },
    { at: 0.44, until: 0.535, text: 'So strike them yourself. Keep climbing.' },
    { at: 0.54, until: 0.635, text: 'It was all here before you could see it.' },
    { at: 0.64, until: 0.715, text: 'Higher. Every colour at once.' },
    { at: 0.72, until: 0.855, text: 'The walls fall open into light.' },
    { at: 0.86, until: 0.935, text: 'Beauty is a kind of attention.' },
    { at: 0.94, until: 0.995, text: 'Wake like this tomorrow.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    const dark = new THREE.Color('#0b090a'), plum = new THREE.Color('#24101f');
    scene.background = dark.clone();
    scene.fog = new THREE.Fog(scene.background, 6, 26);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);

    const N = 64, TOP = N * 0.19 - 5.2;
    const grey = new THREE.Color('#4b4749'), white = new THREE.Color('#ffffff');
    const tubeGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 10, 1, true);
    const bars = [];
    for (let i = 0; i < N; i++) {
      const hue = new THREE.Color().setHSL((0.92 + (i / N) * 0.9) % 1, 0.85, 0.6);
      const len = 2.4 - i * 0.021;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, len), new THREE.MeshBasicMaterial());
      const tube = new THREE.Mesh(tubeGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
      tube.scale.y = 0.6 + len * 0.9;
      tube.position.y = -0.1 - tube.scale.y / 2;
      const g = new THREE.Group();
      g.add(bar, tube);
      scene.add(g);
      const a = i * 0.42;
      const ringA = (i / N) * TAU;
      bars.push({
        g, bar, tube, hue,
        from: new THREE.Vector3(Math.cos(a) * 3.3, i * 0.19 - 5.2, Math.sin(a) * 3.3), fromRot: -a,
        to: new THREE.Vector3(Math.cos(ringA) * 10, TOP + 2.6 + Math.sin(ringA * 3) * 0.7, Math.sin(ringA) * 10), toRot: -ringA,
      });
    }

    // the window: the only light in the room at first
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.8), new THREE.MeshBasicMaterial({ color: '#8f8a92', fog: false, transparent: true }));
    pane.position.set(-9, -3.2, -9);
    pane.lookAt(0, -3.5, 0);
    const bar1 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.08), new THREE.MeshBasicMaterial({ color: '#0b090a', fog: false }));
    const bar2 = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 3.8), bar1.material);
    bar1.position.z = bar2.position.z = 0.01;
    pane.add(bar1, bar2);
    scene.add(pane);

    const spark = kit.glow(THREE, '#ffffff', 3);
    const spark2 = kit.glow(THREE, '#ffffff', 2);
    scene.add(spark, spark2);

    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) pos.set([(rnd(i, 1) - 0.5) * 26, (rnd(i, 2) - 0.5) * 30 + 2, (rnd(i, 3) - 0.5) * 26], i * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffd9e8', size: 0.05, transparent: true, opacity: 0.5 }));
    scene.add(motes);

    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshBasicMaterial({ color: '#1b1719' }));
    floor.rotation.x = -Math.PI / 2;
    const floorRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.25, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide }));
    floorRing.rotation.x = -Math.PI / 2;
    const figure = kit.walker3d(THREE, 0x2e282b);
    figure.traverse((o) => o.material && (o.material.fog = false));
    scene.add(floor, floorRing, figure);

    // the ronin's own hands and sleeves, carried in front of the eye for the first-person shots
    const skin = new THREE.MeshBasicMaterial({ color: '#3e2f34', fog: false, depthTest: false, transparent: true });
    const cloth = new THREE.MeshBasicMaterial({ color: '#1d1719', fog: false, depthTest: false, transparent: true });
    const part = (w, h, d, m, x, y, z, rz = 0) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      b.rotation.z = rz;
      b.renderOrder = 10;
      return b;
    };
    const makeHand = (side) => {
      const g = new THREE.Group();
      g.add(part(0.085, 0.09, 0.022, skin, 0, 0, 0));
      [-0.03, -0.01, 0.01, 0.03].forEach((x, n) => g.add(part(0.017, n === 0 || n === 3 ? 0.06 : 0.075, 0.018, skin, x, 0.075 - (n === 0 || n === 3 ? 0.008 : 0), 0, -x * 2.5)));
      g.add(part(0.018, 0.055, 0.018, skin, side * 0.055, 0.005, 0.004, side * -0.9));
      g.add(part(0.1, 0.36, 0.07, cloth, 0, -0.22, 0.01)); // sleeve
      return g;
    };
    const hands = [makeHand(-1), makeHand(1)];
    hands.forEach((hd) => camera.add(hd));
    // a soft colour flash frame for chapter changes, carried in front of the lens
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, depthTest: false, transparent: true, opacity: 0 }));
    veil.position.z = -0.6;
    veil.renderOrder = 20;
    camera.add(veil);
    scene.add(camera);

    // how much colour has come back, chapter by chapter: a flicker, a climb, a setback, the rush
    const wakeAt = (p) => {
      if (p < 0.24) return 0.08 * smooth(0.14, 0.24, p);
      if (p < 0.34) return lerp(0.08, 0.45, smooth(0.24, 0.34, p));
      if (p < 0.44) return lerp(0.45, 0.2, smooth(0.34, 0.4, p));
      return lerp(0.2, 1, smooth(0.44, 0.7, p));
    };

    const c = new THREE.Color(), look = new THREE.Vector3(), eye = new THREE.Vector3();
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, px = 0, py = 0 } = f;
        const { i: ch } = cut(p, MARKS);
        const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad, u = run.u;
        const list = SHOTS[ch], shot = list[(run.i + ch) % list.length];
        const sinceCh = bar - (MARKS[ch] * f.len * f.bpm) / 60;
        const I = 0.35 + 0.45 * smooth(0.05, 0.7, p) + 0.2 * smooth(0.7, 0.75, p) - 0.45 * smooth(0.86, 0.96, p);
        const hop = Math.abs(Math.sin(bar * Math.PI));
        const wake = wakeAt(p);
        const open = smooth(0.72, 0.77, p);
        const n = Math.floor(bar);
        // which bar rings on this beat: near the colour's leading edge, a second one at the climax
        const front = Math.floor(clamp(wake * 1.1) * (N - 1));
        const struck = ch <= 2 ? (n * 7) % 20 : (front + ((n * 7) % 12) - 6 + N) % N;
        const struck2 = ch >= 7 ? (struck + 29 + (n % 5)) % N : -1;
        scene.background.copy(dark).lerp(plum, smooth(0.4, 0.9, p) * (ch === 4 ? 0.4 : 1));
        scene.fog.color.copy(scene.background);
        scene.fog.far = 26 + open * 30;

        bars.forEach((b, i) => {
          const woke = smooth(i / N - 0.1, i / N + 0.08, wake * 1.25);
          const hit = i === struck ? beat : i === struck2 ? beat * 0.8 : 0;
          // in the climax the whole ring swells on each downbeat, a wave running round it on each beat
          const wave = open * Math.max(0, Math.cos((i / N) * TAU * 2 - bar * Math.PI * 0.5)) * 0.4 * I;
          c.copy(grey).lerp(b.hue, Math.max(woke, hit * 0.9)).lerp(white, hit * 0.6);
          b.bar.material.color.copy(c).multiplyScalar(0.45 + 0.55 * woke + hit + wave + open * down * 0.3);
          b.tube.material.color.copy(b.hue).multiplyScalar(0.25 * woke + hit * 0.6 + wave * 0.5);
          b.g.position.lerpVectors(b.from, b.to, open);
          b.g.position.y += Math.sin(t * 0.8 + i * 0.5) * 0.06 - hit * 0.14 + open * Math.sin(bar * Math.PI * 0.5 + i * 0.3) * 0.25;
          b.g.rotation.y = lerp(b.fromRot, b.toRot, open);
          b.g.rotation.z = open * Math.sin(t * 0.5 + i) * 0.15;
          if (i === struck) spark.position.copy(b.g.position).y += 0.2;
          if (i === struck2) spark2.position.copy(b.g.position).y += 0.2;
        });
        spark.material.color.copy(bars[struck].hue);
        spark.material.opacity = beat * (0.4 + 0.6 * I);
        spark2.visible = struck2 >= 0;
        if (struck2 >= 0) { spark2.material.color.copy(bars[struck2].hue); spark2.material.opacity = beat * 0.8; }
        // the window: grey, dims during the setback, comes back coloured at the end
        pane.material.opacity = ch === 10 ? smooth(0.94, 0.98, p) : 1 - smooth(0.3, 0.6, p);
        pane.material.color.set('#8f8a92').lerp(bars[10].hue, ch === 10 ? 1 : wake * 0.6).multiplyScalar(1 + 0.15 * beat * (ch <= 1 ? 1 : 0));
        motes.rotation.y = t * 0.02 + bar * 0.004 * I;
        motes.material.opacity = 0.2 + 0.5 * wake;
        motes.material.size = 0.05 + 0.03 * beat * I;

        // the ronin rides the floor up through the spiral
        const climb = smooth(0.24, 0.34, p) * 0.25 + smooth(0.44, 0.72, p) * 0.75;
        const lift = lerp(-5.44, TOP - 3.2, climb);
        figure.position.set(0, lift, 0);
        floor.position.y = lift - 0.01;
        floorRing.position.y = lift;
        floorRing.material.opacity = 0.2 + 0.6 * down * I;
        floorRing.material.color.copy(bars[struck].hue);
        const a = p * TAU * 1.15 + t * 0.03 + 2.2 + px * 0.25;
        figure.rotation.set(0, -a + Math.PI / 2, 0);
        figure.scale.set(1, ch === 1 ? 0.75 + 0.25 * smooth(0, 16, sinceCh) : 1, 1);
        if (ch >= 6 && ch <= 8) kit.dance3d(figure, ch === 8 ? bar : bar / 2, -a + Math.PI / 2);
        else if (ch >= 2 && ch <= 5) figure.rotation.x = hop * 0.05; // nodding with each note
        const cam = figure.userData.cam;
        if (ch === 9) kit.shoot3d(THREE, figure, bar);
        else if (cam) cam.visible = false;
        if (ch === 9 && figure.userData.cam) figure.userData.cam.visible = true;

        const firstPerson = shot === 'pov' || shot === 'hands';
        figure.visible = floor.visible = !firstPerson && shot !== 'up';
        floorRing.visible = !firstPerson;
        hands.forEach((hd) => (hd.visible = firstPerson));
        const fy = figure.position.y;
        // a bar a few turns above where the ronin stands: what the first-person shots reach for
        const reachBar = bars[clamp(Math.floor((fy + 5.2) / 0.19) + 10 + (run.i % 3) * 4, 0, N - 1)].g.position;
        let fov = 55;

        if (shot === 'close') {
          // close on the ronin, the bars a wall of colour behind
          const r = 2.4 + 0.4 * Math.sin(u * Math.PI);
          eye.set(Math.cos(a + u * 0.6) * r, fy + 1.5 - py * 0.6, Math.sin(a + u * 0.6) * r);
          camera.position.copy(eye);
          camera.lookAt(look.set(0, fy + 1.1, 0));
          fov = 50;
        } else if (shot === 'wide') {
          // outside the spiral, circling, the whole tower in view
          const b2 = a * 0.5 + u * 0.5 + run.i;
          const r = open > 0.5 ? 16 : 8.5;
          camera.position.set(Math.cos(b2) * r, fy + 1.5 + (open > 0.5 ? 2 : 0), Math.sin(b2) * r);
          camera.lookAt(look.set(0, fy + 1.5, 0));
        } else if (shot === 'up') {
          // from the floor, looking straight up the spiral at the colour climbing
          camera.position.set(Math.cos(a) * 0.9, fy + 0.3, Math.sin(a) * 0.9);
          camera.lookAt(look.set(Math.cos(a + 2) * 1.5, fy + 9, Math.sin(a + 2) * 1.5));
          camera.rotateZ(u * 0.6);
          fov = 70;
        } else if (shot === 'top') {
          // from above, looking down the well of bars to the tiny floor
          camera.position.set(0.4 + open * 6, TOP + 3 + open * 12, 0.4);
          camera.lookAt(look.set(0, fy, 0));
          camera.rotateZ(bar * 0.05);
          fov = 60;
        } else if (shot === 'window') {
          // insert: the pale window, the room dim around it
          camera.position.set(-4 + u * 2.5, -3.4 + Math.sin(t * 0.4) * 0.3, -4.5 + u * 1.2);
          camera.lookAt(look.set(-9 + Math.sin(t * 0.5) * 0.6, -3.2 + Math.sin(t * 0.3) * 0.3, -9));
          fov = 45;
        } else if (shot === 'far') {
          // coda: far out, the ring turning slowly, the window glowing below
          const b2 = t * 0.05 + 1;
          camera.position.set(Math.cos(b2) * 22, TOP + 4, Math.sin(b2) * 22);
          camera.lookAt(look.set(0, TOP - 1, 0));
        } else if (shot === 'pov') {
          // first person: looking up the spiral, a hand reaching for (and striking) the note
          camera.position.set(0, fy + 1.5, 0);
          camera.lookAt(look.copy(reachBar).add(eye.set(Math.cos(t * 0.3 + u) * 0.6 + px * 2, 0.3 - py * 2 + u * 0.5, Math.sin(t * 0.3 + u) * 0.6)));
          const reach = smooth(0, 4, since) * 0.7 + beat * (ch >= 5 ? 0.35 : 0.15);
          hands[0].position.set(-0.13, lerp(-0.4, -0.2, ch >= 5 ? hop : 0), -0.4);
          hands[0].rotation.set(-0.3, 0, 0.25);
          hands[0].visible = ch >= 5;
          hands[1].position.set(0.03 - px * 0.04, lerp(-0.3, -0.06, reach), -0.32);
          hands[1].rotation.set(-0.3, 0, -0.25);
        } else {
          // first person: inside the ring, both hands opening toward the light, pulsing with the beat
          const b2 = 2.2 + t * 0.05 + px * 0.3 + run.i;
          // (until the ring has opened, looking up into the last turns of the spiral)
          camera.position.set(Math.cos(b2) * 1.5, lerp(fy + 1.5, TOP + 1.2, open), Math.sin(b2) * 1.5);
          look.set(-Math.cos(b2) * 10, TOP + 2.6 - py * 2, -Math.sin(b2) * 10).lerp(reachBar, 1 - open);
          camera.lookAt(look);
          const spread = smooth(0, 3, since) * (0.85 + 0.15 * beat);
          hands.forEach((hd, k) => {
            const side = k ? 1 : -1;
            hd.position.set(side * lerp(0.08, 0.19, spread), -0.17 + hop * 0.02, -0.5);
            hd.rotation.set(-0.5, 0, side * lerp(-0.1, -0.45, spread));
          });
        }
        if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        // a whip into each new framing; a small bob on every beat
        if (bar > 1) camera.rotateY((1 - smooth(0, 0.6, since)) * 0.3 * (run.i % 2 ? 1 : -1));
        camera.position.y += hop * 0.03 * I;
        // a soft flash of the new chapter's colour (never brighter than half)
        const fl = ch > 0 && sinceCh >= 0 && sinceCh < 1 ? 0.35 * (1 - sinceCh) : ch === 8 ? 0.12 * down : 0;
        veil.visible = fl > 0.01;
        veil.material.opacity = fl;
        veil.material.color.copy(bars[(front + 8) % N].hue).lerp(white, 0.4);
      },
    };
  },
};
