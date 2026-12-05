// Ohemaa — melvitto, taves. Adoration, unhurried: someone treated like
// royalty, an afrobeats sway that never rushes.
// STYLE: a woven cloth in 3D, strips of green, gold and black laid over and
// under each other in a bold geometric weave, satin light sliding across.
// Every beat sends a ripple through the cloth; every bar, a ring of light.
// STORY: the ronin drives out at night to a woven floor and dances alone.
// Someone walks in. They circle, not quite sure; then they dance, slow. The
// strips begin to lift; the ronin takes her picture; the cloth folds up into a
// rose around the two of them. At the end they sit on the open tailgate as the
// rose stays open around them.
//   0 the loom: weft strips slide in (title)     1 the SUV arrives at the cloth's edge
//   2 dancing alone                              3 she walks in
//   4 circling, not quite sure                   5 dancing together, slow
//   6 first person: our hands, the cloth lifting 7 the photograph, the strips peel up
//   8 the rose closes around them (climax)       9 on the tailgate, the rose open, gold
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.86];
const STEP = [16, 16, 8, 8, 8, 8, 8, 8, 4, 16];
const G = 26, GAP = 0.46; // strips each way, and their spacing

export default {
  kind: '3d',
  look: { fg: '#f4ead0', accent: '#d9a63a', scrim: '#06120d' },
  style: { overlay: 'grain', grade: 'saturate(1.2) contrast(1.05)', type: 'serif', kick: 0.7 },
  bloom: { strength: 0.4, radius: 0.5, threshold: 0.75 },
  acts: [
    { at: 0.05, until: 0.135, text: 'A warm night, and a floor laid out like cloth.' },
    { at: 0.14, until: 0.235, text: 'You dance anyway. Nobody is watching yet.' },
    { at: 0.24, until: 0.335, text: 'Then somebody worth all of it walks in.' },
    { at: 0.34, until: 0.435, text: 'You circle. Neither of you rushes it.' },
    { at: 0.44, until: 0.535, text: 'Slow. There is no hurry with someone like this.' },
    { at: 0.54, until: 0.635, text: 'Everything else starts to fall away.' },
    { at: 0.64, until: 0.715, text: 'Keep the picture. Keep the moment longer.' },
    { at: 0.72, until: 0.855, text: 'Treat them like the whole kingdom.' },
    { at: 0.86, until: 0.98, text: 'No rush home. No rush at all.' },
  ],
  setup({ THREE, kit }) {
    const { smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0d3324');
    scene.fog = new THREE.Fog('#0d3324', 10, 34);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#b9e6cf', '#0a0603', 0.55);
    const sheen = new THREE.DirectionalLight('#ffe0a0', 1.6); // the light that slides over the satin
    const spot = new THREE.PointLight('#ffd27a', 0, 12, 1.4); // on the dancers, pulsing
    spot.position.set(0, 3, 0);
    scene.add(hemi, sheen, sheen.target, spot);

    // the weave: warp strips run along z, weft along x, each cut into segments
    const N = G * G * 2;
    const strip = new THREE.BoxGeometry(GAP * 1.02, 0.035, GAP * 0.8);
    const weave = new THREE.InstancedMesh(strip, new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.15 }), N);
    const PAL = ['#16392c', '#325d4e', '#d9a63a', '#0b0b08', '#d9a63a', '#7a1e1a', '#e8d9a8'];
    const band = (k) => {
      const b = Math.floor(k / 3) % 7, inner = k % 3;
      return inner === 1 && b % 2 ? 6 : b;
    };
    const col = new THREE.Color();
    for (let n = 0; n < N; n++) {
      const dir = n < G * G ? 0 : 1, k = n % (G * G), a = Math.floor(k / G);
      weave.setColorAt(n, col.set(PAL[band(a + dir * 2)]));
    }
    weave.instanceColor.needsUpdate = true;
    scene.add(weave);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshLambertMaterial({ color: '#05100b' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    scene.add(floor);

    const me = kit.walker3d(THREE, 0x020403);
    const her = kit.walker3d(THREE, 0x2a1a06);
    scene.add(me, her);
    const truck = kit.suv3d(THREE, { paint: '#0c120f', glass: '#1d3a2e', head: '#ffe9b0' });
    scene.add(truck);
    // our own hands, for the first-person shots
    const hands = new THREE.Group();
    for (const sd of [-1, 1]) {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#2a1c12' }));
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), new THREE.MeshBasicMaterial({ color: '#050505' }));
      arm.rotation.x = Math.PI / 2;
      arm.position.z = 0.25;
      hnd.add(arm);
      hnd.userData.sd = sd;
      hands.add(hnd);
    }
    camera.add(hands);
    // the viewfinder's corner marks
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#f4ead0', depthTest: false, transparent: true, opacity: 0.9 });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), fm), b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), fm);
      a.position.set(sx * 0.2 - sx * 0.03, sy * 0.11, 0);
      b.position.set(sx * 0.2, sy * 0.11 - sy * 0.03, 0);
      finder.add(a, b);
    }
    finder.position.z = -0.5;
    camera.add(finder);
    // a soft gold wash for the shutter and the bar changes
    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffe6a8', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.3;
    flash.renderOrder = 20;
    camera.add(flash);
    // gold motes that rise on each beat once the rose closes
    const motes = [];
    for (let k = 0; k < 14; k++) { const s = kit.glow(THREE, '#ffd27a', 0.35); scene.add(s); motes.push(s); }

    const d = new THREE.Object3D();
    const look = new THREE.Vector3();
    const half = ((G - 1) * GAP) / 2;
    const clampUnit = (v) => Math.min(1, Math.max(0, v));
    const tail = new THREE.Vector3(-5.5, 0, -1.0); // where the open tailgate is, once parked

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, px = 0 } = f;
        const E = 0.6 + 0.4 * (f.energy ?? 0.7);
        const { i: ch, u } = cut(p, MARKS);
        const step = STEP[ch], run = every(f, step), k = run.i, since = bar - k * step;
        const settle = Math.exp(-2 * since);
        const I = (0.35 + 0.65 * smooth(0.1, 0.78, p)) * (1 - 0.5 * smooth(0.87, 0.98, p));
        const bob = Math.abs(Math.sin(Math.PI * bar));
        const sway = bar / 2;

        // ----- the cloth -----
        const woven = ch === 0 ? smooth(0.05, 0.95, u) : 1;
        const lift = ch === 6 ? smooth(0, 1, u) * 0.4 : ch === 7 ? 0.4 : 0;
        let fold = ch === 7 ? 0.45 * smooth(0.2, 1, u) : ch === 8 ? lerp(0.45, 1, smooth(0, 0.5, u)) : ch === 9 ? 1 - 0.25 * smooth(0, 0.6, u) : 0;
        fold *= 1 + 0.03 * down * (ch === 8 ? 1 : 0);
        const ring = ((bar % 4) / 4) * 13; // a ring of light runs out from the dancers every bar
        const ringAmp = ch >= 2 ? 0.1 * I * E : 0.03;
        const cx0 = ch >= 3 ? 0 : -0.35;
        for (let n = 0; n < N; n++) {
          const dir = n < G * G ? 0 : 1, kk = n % (G * G), a = Math.floor(kk / G), b = kk % G;
          let x = dir ? b * GAP - half : a * GAP - half;
          let z = dir ? a * GAP - half : b * GAP - half;
          const over = (a + b + dir) % 2;
          const dist = Math.hypot(x - cx0, z);
          let y = 0.02 + over * 0.035 + Math.sin(x * 0.9 + z * 0.7 - t * 1.4) * 0.015 * (1 + beat);
          y += ringAmp * Math.exp(-((dist - ring) ** 2) * 1.5) + beat * 0.05 * I * Math.exp(-dist * 0.6);
          let rx = 0, ry = dir ? 0 : Math.PI / 2, rz = 0, s = 1;
          if (dir === 1) {
            const enter = clampUnit((woven * (G + 6) - a) / 6);
            x -= (1 - enter) * (G * GAP * 0.9);
            s = enter > 0 ? 1 : 0;
          }
          if (lift > 0) { // loose ends curl up at the edges of the cloth
            const edge = clampUnit((dist - 3.5) / 3);
            y += lift * edge * (0.6 + 0.6 * Math.sin(n * 1.7 + t * 0.8)) * (1 + 0.4 * beat);
            rx += lift * edge * Math.sin(n) * 0.9;
          }
          if (fold > 0) {
            const q = n / N, delay = clampUnit(fold * 1.6 - q * 0.6);
            const ang = q * TAU * 9 + t * 0.15, rad = 0.9 + q * 4.2 + (ch === 9 ? q * 1.5 * (1 - fold) * 4 : 0), hgt = Math.pow(q, 0.55) * 3.4 * (1 - 0.25 * q);
            const breathe = 1 + 0.07 * beat * I;
            const tx = Math.cos(ang) * rad * breathe, tz = Math.sin(ang) * rad * breathe, ty = 0.1 + hgt;
            x = lerp(x, tx, delay); z = lerp(z, tz, delay); y = lerp(y, ty, delay);
            ry = lerp(ry, -ang, delay);
            rx = lerp(rx, 0.9 - q * 0.6, delay);
            rz = lerp(0, Math.sin(q * 40) * 0.2, delay);
          }
          d.position.set(x, y, z);
          d.rotation.set(rx, ry, rz);
          d.scale.setScalar(s);
          d.updateMatrix();
          weave.setMatrixAt(n, d.matrix);
        }
        weave.instanceMatrix.needsUpdate = true;

        // ----- light -----
        sheen.position.set(Math.cos(t * 0.35) * 8, 6, Math.sin(t * 0.35) * 8);
        const gold = ch === 8 ? smooth(0, 0.4, u) : ch === 9 ? 1 : 0;
        sheen.intensity = 1.5 + 0.7 * gold + 0.4 * beat * I;
        hemi.color.set('#b9e6cf').lerp(col.set('#ffd98a'), gold);
        hemi.intensity = 0.55 + 0.25 * down * I;
        spot.intensity = ch >= 2 ? (0.6 + 1.6 * beat * I * E) * (0.6 + 0.4 * gold) : 0;
        scene.background.set('#0d3324').lerp(col.set('#2b2410'), gold * 0.6);
        scene.fog.color.copy(scene.background);

        // ----- the SUV -----
        const park = ch === 1 ? smooth(0, 0.6, u) : 1;
        truck.position.set(lerp(-22, -7.4, park), 0, lerp(-14, -2.5, park));
        truck.rotation.y = 0.9;
        for (const wl of truck.userData.wheels) wl.rotation.x = -t * 5 * (1 - park);
        truck.userData.gate.rotation.x = ch === 9 ? 1.2 : ch === 1 ? 0 : 0.4 * (ch >= 2 ? 1 : 0);
        truck.visible = ch >= 1 && ch !== 8;

        // ----- the two of them -----
        me.position.set(0, 0, 0); me.rotation.set(0, 0, 0); me.scale.set(1, 1, 1);
        her.position.set(0.75, 0, 0); her.rotation.set(0, 0, 0); her.scale.set(1, 1, 1);
        me.visible = ch >= 1;
        her.visible = ch >= 3;
        if (ch === 1) {
          // out of the car, walking onto the cloth, a step a beat
          const wk = smooth(0.55, 1, u);
          me.visible = u > 0.55;
          me.position.set(lerp(-5.8, -0.4, wk), bob * 0.05, lerp(-0.8, 0, wk));
          me.rotation.y = Math.atan2(5.4, 0.8) - Math.PI;
        }
        if (ch === 2) { me.position.x = -0.35; kit.dance3d(me, sway, 0); }
        if (ch === 3) {
          me.position.x = -0.7;
          kit.dance3d(me, sway, Math.PI / 2 * smooth(0.3, 0.6, u));
          const wk = smooth(0, 0.7, u);
          her.position.set(0.75, bob * 0.05 * (1 - wk), lerp(7, 0, wk));
          her.rotation.y = Math.PI;
          if (wk >= 1) kit.dance3d(her, sway + 0.5, -Math.PI / 2);
        }
        if (ch === 4) {
          // circling, facing each other across the middle, a step on every beat
          const a = bar * 0.09;
          me.position.set(Math.cos(a) * 1.3, bob * 0.05, Math.sin(a) * 1.3);
          her.position.set(-Math.cos(a) * 1.3, (1 - bob) * 0.05, -Math.sin(a) * 1.3);
          me.rotation.y = -a - Math.PI / 2;
          her.rotation.y = -a + Math.PI / 2;
        }
        if (ch === 5 || ch === 6 || ch === 8) {
          me.position.x = -0.7;
          kit.dance3d(me, sway, Math.PI / 2);
          kit.dance3d(her, sway + 0.5, -Math.PI / 2);
          her.position.x = 0.75;
          if (ch === 8) { // closer now
            me.position.x = -0.45; her.position.x = 0.45;
          }
        }
        let shutter = 0;
        if (ch === 7) {
          me.position.set(-2.4, 0, 1.3);
          me.rotation.y = -Math.PI / 2 + 0.5;
          shutter = kit.shoot3d(THREE, me, bar);
          kit.dance3d(her, sway, -Math.PI / 2 - 0.5);
          her.position.x = 0.75;
        }
        if (me.userData.cam) me.userData.cam.visible = ch === 7;
        if (ch === 9) {
          // sitting on the open tailgate, shoulders swaying
          me.position.set(tail.x - 0.35, 0.55, tail.z); me.scale.set(1, 0.62, 1); me.rotation.set(0, 0.9 + Math.PI, Math.sin(bar * Math.PI) * 0.06);
          her.position.set(tail.x + 0.3, 0.55, tail.z + 0.3); her.scale.set(1, 0.62, 1); her.rotation.set(0, 0.9 + Math.PI, Math.sin(bar * Math.PI + 1) * 0.06);
        }
        motes.forEach((m, n) => {
          const life = ((bar + n * 0.29) % 4) / 4;
          m.visible = ch >= 8;
          const a = n * 2.4 + t * 0.2, r = 1 + (n % 5) * 0.8;
          m.position.set(Math.cos(a) * r, 0.3 + life * 4, Math.sin(a) * r);
          m.material.opacity = (1 - life) * (0.6 + 0.4 * beat);
        });

        // ----- the camera: framings cut on the music -----
        const fr = [];
        const add = (fov, cx, cy, cz, lx, ly, lz) => fr.push([fov, cx, cy, cz, lx, ly, lz]);
        const tp = truck.position;
        if (ch === 0) add(55, 0, lerp(11, 9, u), 6, 0, 0, -0.5);
        if (ch === 1) {
          add(44, 3.2, 1.6, 6, tp.x, 1, tp.z);
          add(38, tp.x + 3, 0.5, tp.z - 3.5, tp.x, 0.8, tp.z); // low, the wheels rolling in
          add(50, 4, 6, 8, -2, 0.3, -1);
        }
        if (ch === 2) {
          add(45, 2.6, 0.6, 3.6, -0.6, 1.1, -0.5);
          add(70, -0.35, 1.55, 0, 0.7, 0.2, 0); // first person: looking down at our hands and the cloth
          add(34, -3.2, 1.2, 2.4, -0.35, 1.0, 0);
          add(55, 0, 7.5, 5.5, -0.35, 0, 0); // high: alone on the pattern, the ring running out
        }
        if (ch === 3) {
          add(40, 0, 1.3, -4.2, 0, 1, 0.5);
          add(36, 3, 1.0, 6, 0.75, 1.0, her.position.z); // her, walking in
          add(60, -0.7, 1.55, 0, 0.75, 1.2, her.position.z); // through our eyes: her coming
          add(46, -4, 2.2, 3, 0, 0.8, 1);
        }
        if (ch === 4) {
          add(42, 0, 1.3, 5, 0, 1, 0);
          add(56, 0, 8, 0.01, 0, 0, 0); // straight down: the circling, the rings
          add(34, me.position.x * 2.4, 1.4, me.position.z * 2.4, her.position.x, 1.2, her.position.z);
          add(34, her.position.x * 2.4, 1.4, her.position.z * 2.4, me.position.x, 1.2, me.position.z);
        }
        if (ch === 5) {
          add(40, 0, 1.3, -4.2, 0, 1, 0.5);
          add(32, -3, 0.5, 1.5, 0, 0.9, 0); // low, side on
          add(48, Math.cos(t * 0.3) * 6, 3, Math.sin(t * 0.3) * 6, 0, 0.8, 0);
          add(30, 2.2, 1.5, 0.8, -0.7, 1.4, 0); // close on the ronin's face, past her shoulder
        }
        if (ch === 6) {
          add(72, -0.7, 1.55, 0, 0.6, 0.2, 0); // first person: our hands and the cloth
          add(46, 0, 2.2, 6.5, 0, 0.6, 0);
          add(72, -0.7, 1.55, 0, 0.6, 1.2, 0); // first person: up, at her
          add(38, 5, 0.5, -3, 0, 0.6, 0);
        }
        if (ch === 7) {
          add(56, -2.4, 1.42, 1.3, 0.75, 1.1, 0); // through the viewfinder
          add(42, -2.6, 1.5, 1.4 + 2.5, 0.6, 1.1, 0);
          add(40, 3.5, 1.4, -1.5, -1.5, 1.1, 0.6); // reverse: the camera, its flash
          add(50, 0, 6, 6, 0, 0.6, 0);
        }
        if (ch === 8) {
          add(50, Math.cos(t * 0.25) * 9, 6.5, Math.sin(t * 0.25) * 9, 0, 1.2, 0);
          add(42, 0, 4.4, -2.6, 0, 1.0, 0); // over the petals, down into the middle
          add(48, 0, 9, 0.01, 0, 0, 0); // straight down: the spiral and the two hats
          add(38, 3.6, 3.2, 3.6, 0, 1.1, 0);
        }
        if (ch === 9) {
          add(50, Math.cos(t * 0.1) * 11, lerp(6, 8, u), Math.sin(t * 0.1) * 11, -2, 1, -0.5);
          add(38, tail.x + 3.2, 1.3, tail.z + 2.8, tail.x, 0.9, tail.z);
        }
        const c = fr[k % fr.length];
        const fp = (ch === 2 && k % 4 === 1) || (ch === 3 && k % 4 === 2) || (ch === 6 && k % 2 === 0) || (ch === 7 && k % 4 === 0);
        camera.fov = c[0] * (1 + 0.05 * settle);
        const side = (k % 2 ? 1 : -1) * settle * 0.6;
        camera.position.set(c[1] + side + Math.sin(t * 0.31) * 0.12, c[2] + (fp ? bob * 0.08 : bob * 0.02 * I), c[3] + Math.cos(t * 0.27) * 0.12);
        look.set(c[4] + (fp ? Math.sin(sway * Math.PI) * 0.25 + px * 0.3 : 0), c[5], c[6]);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        hands.visible = fp && ch !== 7 && ch !== 3;
        if (hands.visible) for (const hnd of hands.children) {
          const sd = hnd.userData.sd, lf = Math.sin(sway * Math.PI + (sd > 0 ? 0 : Math.PI));
          hnd.position.set(sd * 0.32, -0.38 + lf * 0.12, -0.55);
        }
        finder.visible = ch === 7 && k % 4 === 0;
        if (fp) me.visible = false;

        const phaseHit = Math.exp(-3 * (bar - f.ph * 16));
        flashMat.opacity = Math.min(0.45, phaseHit * 0.2 + down * 0.1 * I * (ch >= 7 ? 1.5 : 1) + (ch === 7 ? shutter * 0.3 : 0));
      },
    };
  },
};
