// Talk Show Host — Radiohead. Alienation and waiting to be found; wanting
// to be someone else, then deciding to walk off the set.
// STYLE: a CRT TV studio in 3D — a wall of humming monitors standing alone in
// an empty lot at night, blue static, scanlines, cold light.
// STORY: the ronin walks into the lot and finds their own image on every
// screen, a beat late. The screens offer other lives; the signal breaks up;
// they sit and wait for someone to tune in, and nobody does. So they walk off
// the set to the SUV, photograph the wall themselves, and at the peak every
// screen takes their own picture, column by column, on the downbeat. Then they
// drive past the wall as it goes dark one screen at a time.
//   0 the monitor wall hums (title)        1 walking into the lot
//   2 on every screen, a second late       3 the screens offer other lives
//   4 the signal breaks up                 5 sitting, waiting to be found
//   6 walking off the set to the SUV       7 photographing the wall from the car
//   8 CLIMAX: the wall takes their picture 9 POV driving past as the screens die
const MARKS = [0, 0.05, 0.13, 0.23, 0.33, 0.43, 0.53, 0.63, 0.72, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8];

export default {
  kind: '3d',
  look: { fg: '#e6f1fb', accent: '#6597ae', scrim: '#05080b' },
  style: { overlay: 'grain', grade: 'saturate(0.85)', type: 'mono' },
  bloom: { strength: 0.55, radius: 0.5, threshold: 0.55 },
  acts: [
    { at: 0.05, until: 0.125, text: 'An empty lot. A wall of screens somebody left on.' },
    { at: 0.13, until: 0.225, text: 'Every screen is showing you, a second late.' },
    { at: 0.23, until: 0.325, text: 'On every channel, someone you could be instead.' },
    { at: 0.33, until: 0.425, text: 'Then the picture breaks up.' },
    { at: 0.43, until: 0.525, text: 'Waiting for someone to tune in and find you.' },
    { at: 0.53, until: 0.625, text: 'Nobody is coming to change the channel.' },
    { at: 0.63, until: 0.715, text: 'So take the picture yourself.' },
    { at: 0.72, until: 0.855, text: 'Your face, your channel, every screen.' },
    { at: 0.86, until: 0.98, text: 'Then drive. Let them broadcast to the dark.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, walker, dancer, shooter, suv, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020407');
    scene.fog = new THREE.Fog('#020407', 18, 70);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);

    // what the screens show: eight 160x120 tiles in one canvas, redrawn each frame
    const TW = 160, TH = 120;
    const tv = document.createElement('canvas');
    tv.width = TW * 4;
    tv.height = TH * 2;
    const tx = tv.getContext('2d');
    const tvTex = new THREE.CanvasTexture(tv);
    tvTex.colorSpace = THREE.SRGBColorSpace;
    tvTex.magFilter = THREE.NearestFilter;

    // the wall: eight across, four high, stood in the open; each screen shows one tile
    const COLS = 8, ROWS = 4, screens = [];
    const caseMat = new THREE.MeshLambertMaterial({ color: '#1b2228' });
    const caseGeo = new THREE.BoxGeometry(1.25, 0.95, 1.0);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = r * COLS + c, tile = (c + r * 3) % 8, tu = (tile % 4) / 4, tvv = Math.floor(tile / 4) / 2;
      const geo = new THREE.PlaneGeometry(1.05, 0.78);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, tu + uv.getX(i) / 4, 1 - (tvv + (1 - uv.getY(i)) / 2));
      const box = new THREE.Mesh(caseGeo, caseMat);
      const x = (c - (COLS - 1) / 2) * 1.32, y = 0.55 + r * 1.0;
      box.position.set(x, y, -0.5);
      const face = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tvTex, color: '#ffffff' }));
      face.position.set(x, y, 0.01);
      face.userData = { k, c, r, tile };
      scene.add(box, face);
      screens.push(face);
    }
    const spill = kit.glow(THREE, '#6fa8d0', 22);
    spill.position.set(0, 2, 1.5);
    spill.material.opacity = 0.35;
    scene.add(spill);
    const hemi = new THREE.HemisphereLight('#5d86a8', '#020304', 0.6);
    const key = new THREE.PointLight('#9cc8ff', 30, 25);
    key.position.set(0, 2.2, 3);
    scene.add(hemi, key);

    const lot = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshLambertMaterial({ color: '#0b1014' }));
    lot.rotation.x = -Math.PI / 2;
    scene.add(lot);
    const lineMat = new THREE.MeshBasicMaterial({ color: '#33424c' });
    for (let i = 0; i < 9; i++) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 4.5), lineMat);
      l.rotation.x = -Math.PI / 2;
      l.position.set(-6 + i * 3, 0.01, 15);
      scene.add(l);
    }
    const cableMat = new THREE.MeshBasicMaterial({ color: '#05070a' });
    for (let i = 0; i < 6; i++) {
      const pts = [];
      for (let j = 0; j < 8; j++) pts.push(new THREE.Vector3((i - 2.5) * 1.4 + Math.sin(j + i) * 0.6, 0.02, j * 1.2));
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.04, 5), cableMat));
    }
    const studio = [];
    for (const sx of [-6.5, 6.5]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 6), caseMat);
      pole.position.set(sx, 1.6, 1.5);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.4), caseMat);
      head.position.set(sx, 3.3, 1.5);
      const g = kit.glow(THREE, '#cfe4ff', 2.2);
      g.position.set(sx * 0.95, 3.3, 1.8);
      scene.add(pole, head, g);
      studio.push(g);
    }
    // a far road and a few lamps along it, for the drive out
    for (let i = 0; i < 8; i++) {
      const lp = kit.glow(THREE, '#ffcf9a', 1.6);
      lp.position.set(-30 + i * 9, 4, 30);
      scene.add(lp);
    }

    const ronin = kit.walker3d(THREE, 0x05080b);
    kit.shoot3d(THREE, ronin, 0); // builds the little camera once; shown only when shooting
    const truck = kit.suv3d(THREE, { paint: '#10161c', glass: '#28465a' });
    scene.add(ronin, truck);

    // the driver's seat, carried by the camera
    const cockpit = new THREE.Group();
    const dashMat = new THREE.MeshBasicMaterial({ color: '#141b22', fog: false });
    const rimMat = new THREE.MeshBasicMaterial({ color: '#3a4b58', fog: false });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 0.6), dashMat);
    dash.position.set(0, -0.47, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.028, 8, 28), rimMat);
    wheel.position.set(-0.3, -0.36, -0.62);
    wheel.rotation.x = -0.35;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), dashMat);
    pillar.position.set(0.72, 0, -0.85);
    pillar.rotation.z = -0.35;
    const pillarL = pillar.clone();
    pillarL.position.x = -0.72;
    pillarL.rotation.z = 0.35;
    const roofEdge = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.4), dashMat);
    roofEdge.position.set(0, 0.42, -0.8);
    const gauge = kit.glow(THREE, '#6fd0ff', 0.12);
    gauge.position.set(-0.3, -0.36, -0.66);
    const hands = [-0.47, -0.17].map((x) => {
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#6b5a52', fog: false }));
      h.position.set(x + 0.02, -0.3, -0.6);
      return h;
    });
    cockpit.add(dash, wheel, pillar, pillarL, roofEdge, gauge, ...hands);
    camera.add(cockpit);

    const look = new THREE.Vector3();
    const PARK = new THREE.Vector3(5, 0, 14);
    const STAND = new THREE.Vector3(0.4, 0, 3.6);

    // one tile of what the screens show
    const drawTile = (n, mode, f, k) => {
      const ox = (n % 4) * TW, oy = Math.floor(n / 4) * TH;
      tx.save();
      tx.translate(ox, oy);
      tx.beginPath(); tx.rect(0, 0, TW, TH); tx.clip();
      tx.fillStyle = '#0c1a24';
      tx.fillRect(0, 0, TW, TH);
      const noise = mode === 'static' ? 0.9 : mode === 'torn' ? 0.8 : 0.4;
      for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
        const v = rnd(x + y * 20 + n * 300, k) * noise;
        tx.fillStyle = `rgb(${120 * v + 20} ${170 * v + 30} ${210 * v + 40})`;
        tx.fillRect(x * 8, y * 8, 8, 8);
      }
      const ink = '#e9f3fb';
      tx.globalAlpha = 0.85;
      if (mode === 'self' || mode === 'torn') {
        // the ronin on screen, a beat behind the real one
        const lag = f.bar - 1 - n * 0.15;
        walker(tx, 80 + Math.sin(lag * Math.PI * 0.25) * 10, 104 + Math.abs(Math.sin(lag * Math.PI)) * -3, 13, ink);
      } else if (mode === 'lives') {
        // other lives: dancing, photographing, driving, each tile its own
        const which = (n + Math.floor(f.bar / 4)) % 3;
        if (which === 0) dancer(tx, 80, 108, 12, ink, f.bar + n);
        else if (which === 1) shooter(tx, 70, 108, 12, ink, { flash: n % 2 ? f.beat : 0 });
        else suv(tx, 80 - ((f.bar * 6 + n * 20) % 60) + 30, 105, 5, ink, { glass: '#0c1a24', spin: f.bar * 3, lights: 1 });
      } else if (mode === 'test') {
        const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
        bars.forEach((c, i) => { tx.fillStyle = c; tx.fillRect(i * 23, 0, 23, 80); });
        tx.fillStyle = '#e9f3fb';
        tx.font = '14px monospace';
        tx.fillText('PLEASE STAND BY', 16, 104);
      } else if (mode === 'photo') {
        // the picture the ronin took: their own silhouette before the glowing wall
        tx.fillStyle = '#9cc8ff';
        tx.fillRect(10, 10, 140, 70);
        tx.globalAlpha = 1;
        walker(tx, 80, 112, 20, '#05080b');
      }
      tx.globalAlpha = 1;
      tx.restore();
    };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const en = f.energy ?? 0.85;
        const { i: ch, u } = cut(p, MARKS);
        const v = every(f, CAD[ch]).i;
        const pu = f.pu ?? 0;
        const bpm = f.bpm || 89, len = f.len || 281;
        const cb = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60);
        const hop = Math.abs(Math.sin(bar * Math.PI));

        // ---- the screens' pictures
        const k = Math.floor(t * 24);
        const shotNow = Math.floor(cb / 4); // in the climax, one more column per bar shows the photo
        for (let n = 0; n < 8; n++) {
          let mode = 'static';
          if (ch === 2) mode = 'self';
          if (ch === 3) mode = n % 4 === 0 ? 'self' : 'lives';
          if (ch === 4) mode = rnd(n, f.n) < 0.4 + u * 0.4 ? 'static' : 'torn';
          if (ch === 5) mode = n % 3 === 0 ? 'test' : 'static';
          if (ch === 7) mode = 'static';
          if (ch >= 8) mode = 'photo';
          drawTile(n, mode, f, k);
        }
        const roll = ((t * 30) % 240) - 20;
        tx.fillStyle = 'rgb(255 255 255 / 0.08)';
        tx.fillRect(0, roll, TW * 4, 14);
        tx.fillStyle = 'rgb(0 0 0 / 0.35)';
        for (let y = 0; y < TH * 2; y += 2) tx.fillRect(0, y, TW * 4, 1);
        const tear = ch === 4 ? 0.5 : 0.12;
        if (rnd(k, 7) < tear) {
          const y = rnd(k, 8) * (TH * 2 - 10);
          tx.drawImage(tv, 0, y, TW * 4, 10, (rnd(k, 9) - 0.5) * 40, y, TW * 4, 10);
        }
        tvTex.needsUpdate = true;

        // ---- screen brightness: a pulse on the beat; waves in the climax; dying at the end
        const dying = ch === 9 ? smooth(0.1, 0.9, u) : 0;
        for (const s of screens) {
          const { k: sk, c, r } = s.userData;
          let lvl = 0.85 + 0.15 * beat + 0.1 * Math.sin(t * 9 + sk);
          if (ch === 4) lvl *= rnd(sk, f.n) < 0.25 ? 0.15 : 1; // screens drop out on the beat
          if (ch === 8) {
            // columns flip to the photo one per bar; a wave runs across on each beat
            const on = c <= shotNow % 9 || shotNow >= 8;
            const wave = Math.max(0, 1 - Math.abs(((bar % 1) * 10 - 1) - c) * 0.7);
            lvl = (on ? 1 : 0.35) + 0.5 * wave * en;
          }
          if (ch === 5) lvl *= 0.6 + 0.4 * Math.abs(Math.sin(bar * Math.PI * 0.5 + r)); // slow breathing while waiting
          if (rnd(sk, 3) < dying) lvl = 0.02;
          s.material.color.setScalar(lvl);
          // in the climax the photo is only on the columns already taken
          s.visible = true;
        }
        spill.material.opacity = 0.35 * (1 - dying * 0.9) * (ch === 8 ? 1 + 0.5 * down : 1);
        key.intensity = 30 * (1 - dying * 0.85) * (ch === 8 ? 1 + 0.6 * beat : 1);
        studio.forEach((g, i) => { g.material.opacity = ch === 8 ? 0.5 + 0.5 * ((f.n + i) % 2 ? beat : 0) : 0.8; });

        // ---- the ronin and the truck
        ronin.visible = ch >= 1 && ch <= 8;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        ronin.userData.cam.visible = false;
        truck.position.copy(PARK);
        truck.rotation.set(0, 0.35, 0);
        truck.userData.gate.rotation.x = 0;
        truck.userData.wheels.forEach((w) => { w.rotation.x = 0; });
        truck.visible = ch >= 5;
        const face = (dx, dz) => Math.atan2(-dx, -dz); // walker3d's front is -z
        if (ch === 1) {
          const q = smooth(0, 0.9, u);
          ronin.position.set(lerp(-9, STAND.x, q), hop * 0.05, lerp(13, STAND.z, q));
          ronin.rotation.y = face(STAND.x + 9, STAND.z - 13);
        }
        if (ch === 2 || ch === 4) {
          ronin.position.copy(STAND);
          ronin.position.y = 0;
          // a small shift of weight on the downbeat; in 4, reaching toward the wall
          ronin.rotation.z = Math.sin(bar * Math.PI * 0.25) * 0.04;
          if (ch === 4) ronin.position.z = lerp(STAND.z, 2.2, smooth(0, 0.8, u));
        }
        if (ch === 3) {
          // trying on the other lives: dancing along with the screens
          ronin.position.copy(STAND);
          kit.dance3d(ronin, bar, 0);
        }
        if (ch === 5) {
          ronin.position.set(STAND.x, -0.3, STAND.z + 0.6);
          ronin.rotation.set(-0.15, Math.sin(bar * Math.PI * 0.25) * 0.08, 0);
          ronin.scale.set(1, 0.8, 1);
        }
        if (ch === 6) {
          const q = smooth(0, 0.95, u);
          ronin.position.set(lerp(STAND.x, PARK.x - 1.9, q), hop * 0.05, lerp(STAND.z, PARK.z + 0.6, q));
          ronin.rotation.y = face(PARK.x - 1.9 - STAND.x, PARK.z + 0.6 - STAND.z);
        }
        if (ch === 7 || ch === 8) {
          // standing by the SUV, the camera raised at the wall; the bulb fires on the downbeat
          ronin.position.set(PARK.x - 3.4, 0, PARK.z - 2.6);
          ronin.rotation.y = 0.15;
          if (ch === 8 && v % 4 === 3) kit.dance3d(ronin, bar, 0.15);
          else kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = !(ch === 8 && v % 4 === 3);
        }

        // ---- framings
        let shot = 'wide';
        const pick = (arr) => arr[v % arr.length];
        if (ch === 0) shot = 'title';
        if (ch === 1) shot = pick(['walkwide', 'track', 'walkclose']);
        if (ch === 2) shot = pick(['wide', 'screen', 'reverse', 'over']);
        if (ch === 3) shot = pick(['over', 'screen', 'wide', 'reverse']);
        if (ch === 4) shot = pick(['screen', 'reverse', 'low', 'over']);
        if (ch === 5) shot = pick(['wide', 'reverse', 'screen', 'side']);
        if (ch === 6) shot = pick(['overhead', 'walkclose', 'wide']);
        if (ch === 7) shot = pick(['bycar', 'shooter', 'screen', 'pov']);
        if (ch === 8) shot = pick(['wall', 'bycar', 'screen', 'shooter', 'low', 'pov']);
        if (ch === 9) shot = u > 0.8 ? 'tail' : pick(['pov', 'pov', 'tail']);
        cockpit.visible = shot === 'pov';

        const rp = ronin.position;
        const bob = beat * 0.02 * en;
        const drive = ch === 9 ? u : 0;
        if (shot === 'title') { camera.position.set(lerp(-1.5, 1.5, u), 2.0, lerp(10, 7.5, u)); camera.fov = 48; look.set(0, 2.1, 0); }
        if (shot === 'wide') { camera.position.set(-3.2 + Math.sin(t * 0.2) * 0.6, 1.3 + bob, 11); camera.fov = 42; look.set(0.2, 1.9, 0); }
        if (shot === 'walkwide') { camera.position.set(-2, 2.5, 16); camera.fov = 44; look.set(rp.x * 0.5, 1.2, rp.z * 0.5); }
        if (shot === 'track') { camera.position.set(rp.x - 3.5, 1.3 + bob, rp.z + 1.5); camera.fov = 45; look.set(rp.x, 1.1, rp.z - 1); }
        if (shot === 'walkclose') { camera.position.set(rp.x + 1.4, 1.5, rp.z + 2.2); camera.fov = 40; look.set(rp.x, 1.3, rp.z); }
        if (shot === 'screen') {
          // one screen, close; it is a different screen each time
          const s = screens[(v * 11 + 9) % 32];
          camera.position.set(s.position.x, s.position.y + Math.sin(t) * 0.01, lerp(1.6, 1.3, (cb % CAD[ch]) / CAD[ch]));
          camera.fov = 38;
          look.set(s.position.x, s.position.y, 0);
        }
        if (shot === 'reverse') {
          // oblique and low beside the ronin: their silhouette cut out against the glowing wall
          camera.position.set(rp.x + 3.2 + Math.sin(t * 0.4) * 0.3, 0.9 + bob, rp.z + 1.4);
          camera.fov = 42;
          look.set(rp.x - 0.6, 1.5, rp.z - 2.2);
        }
        if (shot === 'over') { camera.position.set(rp.x - 0.7, 1.75 + bob, rp.z + 2.4); camera.fov = 50; look.set(rp.x - 0.3, 1.8, 0); }
        if (shot === 'low') { camera.position.set(-5 + Math.sin(t * 0.3), 0.3, 6); camera.fov = 55; look.set(1, 2.4, 0); }
        if (shot === 'side') { camera.position.set(rp.x - 5, 1.0, rp.z + 0.5); camera.fov = 40; look.set(rp.x, 0.9, rp.z - 1); }
        if (shot === 'overhead') { camera.position.set(-6, 6.5, 19); camera.fov = 45; look.set(2.4, 0.6, 8); }
        if (shot === 'bycar') { camera.position.set(PARK.x - 6.5, 1.1 + bob, PARK.z + 6.5); camera.fov = 44; look.set(PARK.x - 3.0, 1.0, PARK.z - 2); }
        if (shot === 'shooter') { camera.position.set(PARK.x - 4.4 + Math.sin(t * 0.3) * 0.4, 1.3 + bob, PARK.z - 6); camera.fov = 42; look.set(PARK.x - 3.4, 1.3, PARK.z - 2.6); }
        if (shot === 'wall') { camera.position.set(Math.sin(t * 0.25) * 2, 2.1 + bob * 2, 6.5); camera.fov = 52; look.set(0, 2.0, 0); }
        if (shot === 'tail') {
          // behind the SUV as it pulls away past the dying wall
          const dz = PARK.z + 6 - drive * 4;
          camera.position.set(lerp(-8, 6, drive), 2.2, dz + 6);
          camera.fov = 44;
          look.set(lerp(-6, 8, drive), 1.6, 0);
        }
        if (shot === 'pov') {
          if (ch === 9) {
            const dx = lerp(-12, 9, u);
            camera.position.set(dx, 1.2, 7.5);
            look.set(dx + 2.5, 2.2, 0);
          } else {
            // from the driver's seat of the parked SUV, looking at the wall
            camera.position.set(PARK.x - 0.4, 1.4, PARK.z - 0.3);
            look.set(0, 2.0, 0);
          }
          camera.fov = 60;
          wheel.rotation.z = Math.sin(t * 0.7) * 0.1;
          hands.forEach((h, n) => { h.position.y = -0.3 + (n ? beat * 0.012 : Math.sin(t * 0.7) * 0.01); });
        }
        if (ch === 9) {
          truck.visible = shot === 'tail';
          truck.position.set(lerp(-8, 9, drive), 0, 7.5);
          truck.rotation.set(0, -Math.PI / 2, 0);
          truck.userData.wheels.forEach((w) => { w.rotation.x = -t * 6; });
        }
        // a channel-change on each new phrase: the camera jolts sideways for a moment
        if (ch > 0 && pu < 0.04 && shot !== 'pov') {
          const q = 1 - pu / 0.04;
          look.y += q * q * 2.5;
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
