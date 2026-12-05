// 17 — Youth Lagoon. Nostalgia for being young; a parent's voice telling you
// to keep making things up; tender, faded, a little afraid of forgetting.
// STYLE: voxel 3D — a valley built of blocks like a game you played at
// seventeen, washed in faded home-movie colour, animated on twelves.
// STORY: years later the grown ronin drives back into the valley under its
// rainbow and walks up the hill. The memory comes back as a child in the same
// straw hat, stacking a tower one block at a time. The ronin photographs
// them; for a moment they dance together. Then it slips: blocks float off
// the valley, the child flickers, the rainbow falls in a rain of coloured
// blocks and the child goes with it. At dusk the ronin sits by the SUV,
// the tower still standing, and sets one more block on top.
//   0 the valley and its rainbow (title)   1 the drive back in        2 up the hill on foot
//   3 the child, stacking blocks           4 POV through the viewfinder 5 dancing together
//   6 it starts to slip                    7 running for it            8 the rainbow falls (climax)
//   9 dusk: one more block on the tower
const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.53, 0.62, 0.71, 0.85];
const STEP = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8]; // beats per framing, chapter by chapter
const BANDS = ['#e98a8a', '#f0b07a', '#efd88a', '#9fcf8f', '#86aed6', '#a99ad0'];

export default {
  kind: '3d',
  look: { fg: '#fff1ea', accent: '#efd88a', scrim: '#3f2e39' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.3) saturate(0.9) contrast(0.95)', type: 'hand' },
  bloom: { strength: 0.35, radius: 0.45, threshold: 0.78 },
  acts: [
    { at: 0.05, until: 0.135, text: 'You come back older, by road.' },
    { at: 0.14, until: 0.225, text: 'The valley is smaller than you remember.' },
    { at: 0.23, until: 0.325, text: 'Back then you built things just to watch them stand.' },
    { at: 0.33, until: 0.425, text: 'Hold still. Let me keep this one.' },
    { at: 0.43, until: 0.525, text: 'For a moment you are both that age.' },
    { at: 0.53, until: 0.615, text: 'Then it starts to slip, block by block.' },
    { at: 0.62, until: 0.705, text: 'You run for it before it goes.' },
    { at: 0.71, until: 0.845, text: 'It comes apart the moment you reach it.' },
    { at: 0.85, until: 0.97, text: 'Build something anyway. That part was always yours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp } = kit;
    const scene = new THREE.Scene();
    const DAY = new THREE.Color('#d9b8b0'), DUSK = new THREE.Color('#5a4058'), GLITCH = new THREE.Color('#9a8aa8');
    scene.background = DAY.clone();
    scene.fog = new THREE.Fog(DAY.clone(), 28, 75);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#fff0e0', '#5a4a48', 1.0);
    const sun = new THREE.DirectionalLight('#ffe2c0', 1.4);
    sun.position.set(-10, 20, 12);
    scene.add(hemi, sun);

    // the valley: columns of blocks, low along the middle, stepping up to the sides
    const S = 44;
    const H = (x, z) => {
      if (Math.abs(x + 1.5) < 1.1 && z > 4) return 1; // the road in
      const d = Math.abs(x);
      return Math.max(1, Math.min(13, Math.floor(1 + Math.pow(d / 4.2, 1.6) + rnd(Math.round(x * 7 + z * 13), 2) * 1.3 + Math.max(0, -z - 6) * 0.25)));
    };
    const ground = (x, z) => H(Math.round(x), Math.round(z));
    const clearance = (x, z) => { // the tallest column around a point, so the camera never ends up inside one
      let top = 0;
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) top = Math.max(top, H(Math.round(x) + dx, Math.round(z) + dz));
      return top;
    };
    const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), S * S);
    const dummy = new THREE.Object3D(), c = new THREE.Color();
    const colInfo = [];
    let n = 0;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
      const x = i - S / 2, z = j - S / 2, hh = H(x, z);
      dummy.position.set(x, hh / 2, z);
      dummy.scale.set(1, hh, 1);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      cols.setMatrixAt(n, dummy.matrix);
      colInfo.push([x, z, hh]);
      const road = Math.abs(x + 1.5) < 1.1 && z > 4;
      c.set(road ? '#8f8478' : hh > 9 ? '#9a8f88' : hh > 5 ? '#6f9a6a' : ['#86b47a', '#7aa86f', '#93bd85'][(i + j) % 3]);
      cols.setColorAt(n++, c);
    }
    scene.add(cols);
    // a loose top block on some columns: these lift off when the memory slips
    const LOOSE = 260;
    const loose = new THREE.InstancedMesh(new THREE.BoxGeometry(0.98, 0.98, 0.98), new THREE.MeshLambertMaterial(), LOOSE);
    const looseAt = [];
    for (let k = 0; k < LOOSE; k++) {
      let idx = Math.floor(rnd(k, 31) * S * S), tries = 0;
      // keep the loose blocks off the road and away from the hill where the story happens
      while (tries++ < 20 && (Math.abs(colInfo[idx][0] - 2) + Math.abs(colInfo[idx][1] - 7) < 9 || Math.abs(colInfo[idx][0] + 1.5) < 2)) idx = Math.floor(rnd(k * 31 + tries, 35) * S * S);
      const [x, z, hh] = colInfo[idx];
      looseAt.push([x, hh + 0.49, z, rnd(k, 32), rnd(k, 33)]);
      loose.setColorAt(k, c.set(rnd(k, 34) < 0.25 ? BANDS[k % 6] : ['#86b47a', '#7aa86f', '#93bd85', '#9a8f88'][k % 4]));
    }
    scene.add(loose);

    // the hill where the child plays, the tower, and a little house
    const HILL = new THREE.Vector3(4, H(4, 5), 5);
    const blockGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const tower = [];
    for (let b = 0; b < 12; b++) {
      const m = new THREE.Mesh(blockGeo, new THREE.MeshLambertMaterial({ color: BANDS[b % 6] }));
      m.userData.home = new THREE.Vector3(HILL.x + 0.7 + (rnd(b, 3) - 0.5) * 0.08, HILL.y + 0.21 + b * 0.42, HILL.z - 0.4);
      m.userData.spin = (rnd(b, 4) - 0.5) * 0.3;
      scene.add(m);
      tower.push(m);
    }
    const house = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 2), new THREE.MeshLambertMaterial({ color: '#efe1d0' }));
    wall.position.y = 0.8;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.1, 4), new THREE.MeshLambertMaterial({ color: '#b5655e' }));
    roof.position.y = 2.15;
    roof.rotation.y = Math.PI / 4;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ color: '#ffe6a0' }));
    win.position.set(0, 0.9, 1.01);
    house.add(wall, roof, win);
    house.position.set(7.5, H(7.5, 2), 2);
    scene.add(house);

    // the rainbow: six bands of blocks in an arch over the far end of the valley
    const PER = 34, rainbow = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ fog: false }), PER * BANDS.length);
    const arc = [], land = [];
    for (let b = 0; b < BANDS.length; b++) for (let k = 0; k < PER; k++) {
      const a = Math.PI * (k / (PER - 1)), r = 15 - b * 0.95;
      arc.push(new THREE.Vector3(Math.cos(a) * r, 1 + Math.sin(a) * r, -14));
      const lx = (rnd(b * PER + k, 5) - 0.5) * 12, lz = -8 + rnd(b * PER + k, 6) * 18;
      land.push(new THREE.Vector3(lx, H(Math.round(lx), Math.round(lz)) + 0.45, lz));
      rainbow.setColorAt(b * PER + k, c.set(BANDS[b]));
    }
    scene.add(rainbow);

    // the ronin and the child they were: same straw hat, so both read against the grass
    const hatMat = new THREE.MeshLambertMaterial({ color: '#f1d27a', emissive: '#5a4418' });
    const child = kit.walker3d(THREE, 0x5a3f52);
    const ronin = kit.walker3d(THREE, 0x241820);
    child.children[0].material = hatMat;
    ronin.children[0].material = hatMat;
    const truck = kit.suv3d(THREE, { paint: '#4a3b46', glass: '#8fa3b8', lights: true });
    scene.add(child, ronin, truck);

    // the viewfinder, carried by the camera for the ronin's own view
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#fff6ee', fog: false, depthTest: false, transparent: true });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.001), fm), b = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.08, 0.001), fm);
      a.position.set(sx * 0.36 - sx * 0.04, sy * 0.19, -1);
      b.position.set(sx * 0.36, sy * 0.19 - sy * 0.04, -1);
      finder.add(a, b);
    }
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: '#ff4a4a', fog: false, depthTest: false, transparent: true }));
    rec.position.set(-0.3, 0.15, -1);
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, depthTest: false }));
    flashPlane.position.z = -0.9;
    finder.add(rec, flashPlane);
    finder.children.forEach((o) => { o.renderOrder = 999; });
    camera.add(finder);
    // the driver's seat, seen through the ronin's own eyes
    const cab = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: '#2a1f27', fog: false });
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.024, 8, 28), dark);
    wheel.position.set(-0.12, -0.36, -0.6);
    wheel.rotation.x = -0.5;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.5), dark);
    dash.position.set(0.2, -0.47, -0.75);
    const roofEdge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.3), dark);
    roofEdge.position.set(0.1, 0.46, -0.8);
    cab.add(wheel, dash, roofEdge);
    const handMat = new THREE.MeshBasicMaterial({ color: '#b07a62', fog: false });
    for (const sx of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), handMat);
      hand.position.set(-0.12 + sx * 0.19, -0.33, -0.59);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.4, 0.08), dark);
      pillar.position.set(sx > 0 ? 0.85 : -0.7, 0.05, -0.85);
      pillar.rotation.z = sx * 0.35;
      cab.add(hand, pillar);
    }
    const charm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: BANDS[0], fog: false })); // a toy block hanging from the mirror
    charm.position.set(0.15, 0.25, -0.75);
    cab.add(charm);
    cab.traverse((o) => { o.renderOrder = 10; if (o.material) o.material.depthTest = false; });
    camera.add(cab);
    // a dip to the faded white of old film between chapters
    const dip = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#f3e6dc', transparent: true, opacity: 0, fog: false, depthTest: false }));
    dip.position.z = -0.5;
    dip.renderOrder = 1000;
    camera.add(dip);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), R = new THREE.Vector3(), K = new THREE.Vector3();
    const PARK = new THREE.Vector3(-1.5, 1, 9);
    const TOP = new THREE.Vector3(2.7, 0, 6.3); // where the ronin stands on the hill
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const E = clamp(f.energy ?? 0.4, 0.3, 1);
        const len = f.len || 236, bpm = f.bpm || 80, B = (q) => (q * len * bpm) / 60;
        const { i: ch, u } = cut(p, MARKS);
        const cad = STEP[ch], ev = every(f, cad);
        const fr = Math.max(0, ev.i - Math.floor(B(MARKS[ch]) / cad));
        const since = bar - ev.i * cad, sinceCh = bar - B(MARKS[ch]);
        const bb = Math.abs(Math.sin(Math.PI * bar)); // 0 on each beat
        const hop = 1 - bb;

        // light: a faded afternoon, a cold wash as it slips, dusk at the end
        const slip = ch === 6 ? smooth(0, 1, u) : ch === 7 || ch === 8 ? 1 : 0;
        const dusk = ch === 9 ? smooth(0, 0.7, u) : 0;
        scene.background.copy(DAY).lerp(GLITCH, slip * (0.4 + 0.2 * beat)).lerp(DUSK, dusk);
        scene.fog.color.copy(scene.background);
        sun.intensity = 1.4 * (1 - dusk * 0.7) * (1 - 0.3 * slip) + 0.15 * beat;
        hemi.intensity = 1.0 - dusk * 0.5;
        win.material.color.set(dusk > 0.3 ? '#ffd27a' : '#e8d8b0');

        // the rainbow: standing, then falling block by block, then lying in the grass
        const fall = ch === 7 ? u * 0.3 : ch === 8 ? lerp(0.3, 1, smooth(0, 0.8, u)) : ch === 9 ? 1 : 0;
        for (let k = 0; k < arc.length; k++) {
          const q = smooth(rnd(k, 7) * 0.55, rnd(k, 7) * 0.55 + 0.35, fall);
          tmp.copy(arc[k]).lerp(land[k], q);
          tmp.y += Math.sin(q * Math.PI) * 2 + (q >= 1 ? (k % 4 === f.n % 4 ? hop * 0.35 * (ch === 8 ? 1 : 0.4) : 0) : 0);
          dummy.position.copy(tmp);
          dummy.rotation.set(q * rnd(k, 8) * 4, q * rnd(k, 9) * 4, 0);
          dummy.scale.setScalar(1 - q * 0.45 + 0.06 * beat * E);
          dummy.updateMatrix();
          rainbow.setMatrixAt(k, dummy.matrix);
        }
        rainbow.instanceMatrix.needsUpdate = true;

        // loose blocks: sit still, then float up off the valley as the memory slips
        for (let k = 0; k < LOOSE; k++) {
          const [x, y, z, r1, r2] = looseAt[k];
          const go = smooth(r1 * 0.7, r1 * 0.7 + 0.3, slip) * (ch === 9 ? 0 : 1);
          const lift = go * (1.5 + r2 * 9 + ((t * 0.3 + r1 * 5) % 6));
          dummy.position.set(x, y + lift + go * (k % 3 === f.n % 3 ? hop * 0.2 : 0), z);
          dummy.rotation.set(go * t * r2, go * t * r1, 0);
          dummy.scale.setScalar(go > 0 ? 1 - go * 0.4 : 1);
          dummy.updateMatrix();
          loose.setMatrixAt(k, dummy.matrix);
        }
        loose.instanceMatrix.needsUpdate = true;

        // the tower: grows a block every three beats while the child stacks it; the top block hops on the beat
        const built = ch < 3 ? 0 : ch === 3 ? Math.min(11, 1 + Math.floor(sinceCh / 3)) : ch === 9 && u > 0.6 ? 12 : 11;
        tower.forEach((m, b) => {
          m.visible = b < built;
          m.position.copy(m.userData.home);
          m.rotation.set(0, m.userData.spin, 0);
          if (b === built - 1 && ch >= 3) {
            const land = ch === 3 ? clamp((sinceCh % 3) * 2) : ch === 9 ? smooth(0.6, 0.66, u) : 1;
            m.position.y += (1 - land) * 0.8 + hop * 0.05;
          }
          if (ch === 8 || (ch === 7 && b > 7)) m.position.x += Math.sin(t * 9 + b) * 0.03 * slip; // trembling
        });

        // the child: appears with the memory, flickers as it slips, gone in the fall
        const flick = ch === 6 ? (rnd(f.n, 50) < u * 0.6 ? 0 : 1) : ch === 7 ? (rnd(f.n, 51) < 0.5 ? 0 : 1) : 1;
        const childOn = ch >= 3 && ch <= 8 && flick > 0 && !(ch === 8 && u > 0.5);
        child.visible = childOn;
        child.rotation.set(0, -0.6, 0);
        child.scale.setScalar(0.62 * (ch === 8 ? 1 - smooth(0.2, 0.5, u) : 1));
        K.set(HILL.x, HILL.y, HILL.z);
        if (ch === 5) K.set(HILL.x - 0.6, HILL.y, HILL.z + 0.8);
        child.position.copy(K);
        if (ch === 3 || ch === 4) { child.position.y += hop * 0.06; child.rotation.z = Math.sin(Math.PI * bar) * 0.08; }
        if (ch === 5) kit.dance3d(child, bar, -0.6);

        // the SUV: rolling down the road in, parked after
        truck.rotation.set(0, 0, 0);
        truck.userData.gate.rotation.x = ch === 9 ? 1.15 : 0;
        if (ch <= 1) {
          truck.position.set(-1.5, 1 + hop * 0.03, lerp(20, PARK.z, ch === 0 ? 0 : smooth(0, 0.95, u)));
          truck.userData.wheels.forEach((w) => { w.rotation.x = ch ? -bar * 3 : 0; });
        } else truck.position.copy(PARK);
        truck.visible = ch >= 1;

        // the grown ronin
        ronin.visible = ch >= 2;
        ronin.scale.setScalar(1.12);
        ronin.rotation.set(0, 0, 0);
        let walking = 0;
        if (ch === 2) {
          const q = smooth(0, 0.9, u);
          R.set(PARK.x + 1.6, 0, PARK.z).lerp(TOP, q);
          walking = u < 0.9 ? 1 : 0;
          ronin.rotation.y = -2.4;
        } else if (ch === 7) {
          R.copy(TOP).lerp(tmp.set(HILL.x - 0.9, 0, HILL.z + 0.6), smooth(0, 0.85, u));
          walking = u < 0.85 ? 1.5 : 0;
          ronin.rotation.y = -2.4;
        } else if (ch === 8) R.set(HILL.x - 0.9, 0, HILL.z + 0.6);
        else if (ch === 9) R.set(PARK.x + 0.4, 0, PARK.z + 3.1);
        else if (ch === 5) R.set(HILL.x - 1.6, 0, HILL.z + 1.5);
        else R.copy(TOP);
        R.y = ch === 9 ? 1 : ground(R.x, R.z);
        ronin.position.copy(R);
        ronin.position.y += walking * hop * 0.08;
        ronin.rotation.z = walking * Math.sin(Math.PI * bar) * 0.07;
        if (ch === 3 || ch === 4 || ch === 6) ronin.rotation.y = -0.7 + (ch === 6 ? Math.sin(t * 0.8) * 0.3 : 0);
        if (ch === 5) kit.dance3d(ronin, bar, -0.7);
        if (ch === 8) { ronin.rotation.y = -0.7 + Math.sin(t * 1.3) * 0.5; ronin.position.y += hop * 0.04 * E; }
        if (ch === 9) { ronin.scale.set(1.12, 0.85, 1.12); ronin.rotation.set(0.1, Math.PI, 0); }
        const shooting = ch === 4;
        if (shooting) kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = shooting;

        // framings, cycling on the music
        const setups = [
          ['wide'],
          ['chase', 'cab', 'road'],
          ['walk', 'valley', 'back'],
          ['child', 'over', 'valley', 'blocks'],
          ['finder', 'shooter', 'child'],
          ['pair', 'child', 'walk', 'low'],
          ['valley', 'over', 'child', 'top'],
          ['walk', 'low', 'over', 'top'],
          ['low', 'top', 'pair', 'valley'],
          ['sit', 'blocks', 'wide'],
        ][ch];
        const cam = setups[fr % setups.length];
        const drift = ev.u;
        finder.visible = cam === 'finder';
        cab.visible = cam === 'cab';
        if (cam === 'cab') truck.visible = false;
        if (cam === 'finder') ronin.visible = false;
        camera.fov = 46;
        if (cam === 'wide') { camera.fov = 52; camera.position.set(lerp(-18, -10, ch ? drift : u), 20 - (ch ? 0 : u * 3), 32); look.set(0, 5, -6); }
        if (cam === 'chase') { camera.position.copy(truck.position).add(tmp.set(-2.5 + drift * 2, 3.2, 7.5)); look.copy(truck.position).add(tmp.set(0, 1, -6)); }
        if (cam === 'road') { camera.position.set(-8, 4.5, lerp(12, 6, drift)); look.copy(truck.position).add(tmp.set(0, 0.8, 0)); }
        if (cam === 'cab') {
          camera.fov = 62;
          camera.position.copy(truck.position).add(tmp.set(-0.4, 1.75 + hop * 0.02, -0.2));
          look.copy(camera.position).add(tmp.set(0.6 + Math.sin(t * 0.4) * 0.4, -0.6, -10));
          wheel.rotation.z = Math.sin(t * 0.5) * 0.2;
          charm.position.x = 0.15 + Math.sin(Math.PI * bar) * 0.03;
        }
        if (cam === 'walk') { camera.fov = 40; camera.position.copy(R).add(tmp.set(2.4 - drift, 2.6, 3.4)); look.copy(R).add(tmp.set(0, 1.1, 0)); }
        if (cam === 'back') { camera.position.copy(R).add(tmp.set(-1.2, 3.2, 4.2)); look.set(HILL.x, HILL.y + 1.5, HILL.z - 2); }
        if (cam === 'valley') { camera.fov = 48; camera.position.set(-7 + drift * 2, 9, 19); look.set(2.5, 3.5, 3); }
        if (cam === 'child') { camera.fov = 40; camera.position.set(HILL.x + 1.6 - drift * 0.5, HILL.y + 3.4, HILL.z + 3.6); look.set(HILL.x + 0.4, HILL.y + 1.0, HILL.z - 0.3); }
        if (cam === 'blocks') { camera.fov = 34; camera.position.set(HILL.x + 0.6, HILL.y + 2.2 + drift * 3, HILL.z + 3.0); look.set(HILL.x + 0.7, HILL.y + 1 + drift * 3.2, HILL.z - 0.4); }
        if (cam === 'over') { camera.position.copy(R).add(tmp.set(-0.9 - drift * 1.2, 3.0 + drift * 0.8, 2.2 + drift * 1.4)); look.set(HILL.x + 0.3, HILL.y + 0.9, HILL.z - 0.2); }
        if (cam === 'finder') {
          camera.fov = 48;
          camera.position.copy(R).add(tmp.set(-0.9 + Math.sin(t * 0.8) * 0.02, 2.0 + Math.sin(t * 1.1) * 0.015, 1.4));
          look.set(HILL.x + 0.3, HILL.y + 0.7, HILL.z - 0.2);
        }
        if (cam === 'shooter') { camera.fov = 38; camera.position.copy(R).add(tmp.set(1.4, 2.4, -2.0 + drift)); look.copy(R).add(tmp.set(0, 1.4, 0)); }
        if (cam === 'pair') { camera.fov = 44; camera.position.set(HILL.x - 0.6 + drift, HILL.y + 2.4, HILL.z + 5.4); look.set(HILL.x - 1, HILL.y + 0.9, HILL.z + 0.8); }
        if (cam === 'low') { camera.fov = 56; camera.position.copy(R).add(tmp.set(-1.6, 0.6, 3.2)); look.set(1, 7 + drift * 2, -12); }
        if (cam === 'top') { camera.fov = 50; camera.position.set(HILL.x - 1, HILL.y + 13 + drift * 3, HILL.z + 5); look.set(HILL.x - 1, HILL.y, HILL.z - 1); }
        if (cam === 'sit') { camera.position.set(PARK.x + 5.5 - drift, 3, PARK.z + 9.5); look.set(PARK.x, 1.6, PARK.z + 1); }

        if (cam !== 'cab' && cam !== 'finder') camera.position.y = Math.max(camera.position.y, clearance(camera.position.x, camera.position.z) + 1.2);
        // the ronin's own view: brackets, a red dot, and a flash when the shutter fires on each bar
        const fire = (bar / 4) % 1;
        flashPlane.material.opacity = cam === 'finder' && fire < 0.12 ? 0.45 * (1 - fire / 0.12) : 0;
        rec.material.opacity = Math.sin(t * 6) > 0 ? 1 : 0.2;
        dip.material.opacity = ch > 0 ? 0.85 * (1 - smooth(0, 0.6, sinceCh)) : 0;
        // the camera nods on the beat, and jolts a little on each cut
        camera.position.y += beat * 0.03 * E + ev.hit * 0.08;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (since < 0.5 && ch >= 7) camera.rotation.z += (1 - since * 2) * 0.05 * (ev.i % 2 ? 1 : -1);
      },
    };
  },
};
