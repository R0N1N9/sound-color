// Odd Look — being watched, and driving on anyway.
// STYLE: neon VHS: scanlines, soft focus, colours pushed too far. The lamps
// count the beats off as they pass, the underglow throbs, and every new phrase
// rolls a tracking line down the picture.
// STORY: a night drive past a window where someone is always looking.
//   0 the SUV idles under a lamp (title)   1 the ronin walks out and gets in
//   2 pulling out: lamps streak past        3 into the city, over the hood
//   4 pulled over, photographing the lit windows
//   5 the window, and the watcher in it     6 still there in the mirror
//   7 foot down                             8 faster than the looking (climax)
//   9 the city thins and sinks              10 parked under the moon, dancing
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.5, 0.6, 0.7, 0.82, 0.91];
const CAD = [16, 16, 16, 16, 16, 8, 8, 8, 4, 16, 16];
const SPEED = [0, 0, 1, 1, 0, 1, 1.2, 1.5, 1.8, 0.7, 0];

export default {
  kind: '3d',
  look: { fg: '#dfe9ff', accent: '#ff4f8b', scrim: '#020206' },
  style: { pixel: 2, overlay: 'vhs', grade: 'saturate(1.5) contrast(1.1) blur(0.4px)', type: 'sans', kick: 0.6 },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.3 },
  acts: [
    { at: 0.055, until: 0.125, text: 'Late. Keys. The road already knows the way.' },
    { at: 0.135, until: 0.215, text: 'Pull out. The lamps start counting you off.' },
    { at: 0.225, until: 0.305, text: 'Into the city, under all that glass.' },
    { at: 0.315, until: 0.395, text: 'Pull over. Frame it. A thousand lit windows.' },
    { at: 0.405, until: 0.495, text: 'One of them is always looking back.' },
    { at: 0.505, until: 0.595, text: 'Still there in the mirror, a street later.' },
    { at: 0.605, until: 0.695, text: 'Let them look. Keep your foot down.' },
    { at: 0.705, until: 0.815, text: 'Faster than the looking.' },
    { at: 0.825, until: 0.905, text: 'The city thins out behind you, then lets go.' },
    { at: 0.915, until: 0.99, text: 'Out here, nobody is watching but the moon.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020208');
    scene.fog = new THREE.FogExp2('#020208', 0.011);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
    const LOOP = 320;
    let shift = 0;
    const wrap = (z) => ((z % LOOP) + LOOP) % LOOP - LOOP + 8 + shift;

    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 900), new THREE.MeshBasicMaterial({ color: '#05050c' }));
    road.rotation.x = -Math.PI / 2;
    road.position.z = -300;
    scene.add(road);

    const dashes = [];
    const dashGeo = new THREE.BoxGeometry(0.16, 0.02, 3);
    const dashMat = new THREE.MeshBasicMaterial({ color: '#8fa6d6' });
    for (let i = 0; i < 40; i++) dashes.push(scene.add(new THREE.Mesh(dashGeo, dashMat)).children.at(-1));

    const posts = [], halos = [];
    const poleGeo = new THREE.BoxGeometry(0.12, 6, 0.12), headGeo = new THREE.BoxGeometry(1.6, 0.12, 0.3);
    const poleMat = new THREE.MeshBasicMaterial({ color: '#0d1024' }), headMat = new THREE.MeshBasicMaterial({ color: '#7fb0ff' });
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const g = new THREE.Group();
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.y = 3;
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(-side * 0.7, 6, 0);
      const halo = kit.glow(THREE, '#3f7fff', 4);
      halo.position.set(-side * 0.9, 5.9, 0);
      g.add(pole, head, halo);
      g.position.x = side * 7.5;
      scene.add(g);
      posts.push(g);
      halos.push(halo);
    }

    // the city: dark blocks with a scatter of lit windows
    const tex = document.createElement('canvas');
    tex.width = 128;
    tex.height = 256;
    const x2 = tex.getContext('2d');
    x2.fillStyle = '#04040a';
    x2.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 16 * 40; i++) {
      if (rnd(i, 40) < 0.86) continue;
      x2.fillStyle = ['#3f6fc0', '#b8336a', '#8fa8d8', '#2f4f9a', '#3f6fc0'][i % 5];
      x2.fillRect(4 + (i % 16) * 7.6, 5 + Math.floor(i / 16) * 6.2, 3.5, 2.5);
    }
    const map = new THREE.CanvasTexture(tex);
    const N = 150;
    const cityMat = new THREE.MeshBasicMaterial({ map });
    const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityMat, N);
    scene.add(city);
    const dummy = new THREE.Object3D();

    // the window of blinds, and whoever is standing in it
    const win = new THREE.Group();
    const slats = [];
    for (let i = 0; i < 18; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(52, 1.2), new THREE.MeshBasicMaterial({
        color: '#4f8fdc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      s.position.y = 1.5 + i * 1.75;
      win.add(s);
      slats.push(s);
    }
    const watcher = kit.walker3d(THREE, 0x000002);
    watcher.scale.setScalar(10);
    watcher.position.z = 2;
    watcher.traverse((o) => { if (o.material) o.material.fog = false; });
    win.add(watcher);
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      pts.push(new THREE.Vector3(-17 + u * 34, 17 + Math.sin(u * 15) * 2.4 * (1 - u * 0.4) + u * 3, 3));
    }
    const sign = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.18, 6),
      new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }),
    );
    win.add(sign);
    scene.add(win);

    // the car you are in: a hood, and a line of dashboard light
    const hood = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 2.6), new THREE.MeshBasicMaterial({ color: '#05050b', fog: false }));
    const strip = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }));
    strip.position.set(0, 0.27, 1.2);
    hood.add(strip);
    scene.add(hood);

    // the driver's seat, carried with the camera: pillars, mirror, wheel, two gloved hands
    const cabin = new THREE.Group();
    const flat = (c) => new THREE.MeshBasicMaterial({ color: c, fog: false });
    const frameMat = flat('#03030a');
    for (const sx of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.05), frameMat);
      pillar.position.set(sx * 0.98, 0.05, -1);
      pillar.rotation.z = sx * 0.42;
      cabin.add(pillar);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.05), frameMat);
    roof.position.set(0, 0.62, -1);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.05), frameMat);
    dash.position.set(0, -0.6, -1);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.01), flat('#3f7fff'));
    glow.position.set(0.45, -0.5, -0.97);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.03), flat('#0a0a16'));
    mirror.position.set(0.12, 0.5, -0.98);
    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.06), flat('#4a1a3a'));
    mirrorGlass.position.set(0.12, 0.5, -0.96);
    cabin.add(roof, dash, glow, mirror, mirrorGlass);
    const wheelG = new THREE.Group();
    wheelG.position.set(-0.05, -0.43, -0.7);
    wheelG.rotation.x = -0.5;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.032, 8, 40), flat('#0b0c18'));
    const rimLine = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.006, 4, 40, Math.PI * 0.7), flat('#ff4f8b'));
    rimLine.position.z = 0.03;
    rimLine.rotation.z = Math.PI * 0.15;
    wheelG.add(rim, rimLine);
    const gloveMat = flat('#4a5690'), knuckle = flat('#7a8ad0');
    const gloves = [];
    for (const sx of [-1, 1]) {
      const hand = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.05), gloveMat);
      hand.add(palm);
      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.07, 0.03), knuckle);
        finger.position.x = (f - 1.5) * 0.025;
        finger.rotation.x = -0.9;
        hand.add(finger);
      }
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.06, 0.03), knuckle);
      thumb.position.set(sx * 0.055, 0.02, 0.03);
      thumb.rotation.z = sx * -0.6;
      hand.add(thumb);
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.06), flat('#151a33'));
      cuff.position.set(sx * 0.03, -0.13, -0.01);
      cuff.rotation.z = sx * 0.3;
      hand.add(cuff);
      hand.position.set(sx * 0.22, 0.19, 0.02);
      hand.rotation.z = sx * -0.75;
      wheelG.add(hand);
      gloves.push(hand);
    }
    cabin.add(wheelG);
    camera.add(cabin);

    // a viewfinder, for the photographs, and two overlays: a tracking line and a soft flash
    const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.renderOrder = 10; return b; };
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false, depthTest: false, transparent: true, opacity: 0.85 });
    const black = new THREE.MeshBasicMaterial({ color: '#000000', fog: false, depthTest: false });
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) finder.add(box(0.04, 0.004, 0.001, x * 0.13, y * 0.08, 0, fm), box(0.004, 0.03, 0.001, x * 0.15, y * 0.065, 0, fm));
    finder.add(box(1.2, 0.3, 0.001, 0, 0.25, 0, black), box(1.2, 0.3, 0.001, 0, -0.25, 0, black), box(0.3, 1, 0.001, 0.32, 0, 0, black), box(0.3, 1, 0.001, -0.32, 0, 0, black));
    const shutter = box(0.5, 0.25, 0.001, 0, 0, 0.001, black);
    finder.add(shutter);
    finder.position.z = -0.5;
    camera.add(finder);
    const bandMat = new THREE.MeshBasicMaterial({ color: '#8fa6d6', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, fog: false });
    const band = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.05), bandMat);
    band.position.z = -0.45;
    band.renderOrder = 12;
    const flashMat = new THREE.MeshBasicMaterial({ color: '#ffd0e4', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.4;
    flash.renderOrder = 13;
    camera.add(band, flash);

    // after the window: a moon, some stars, one traveller on the shoulder
    const moon = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshBasicMaterial({ color: '#cfdcff', fog: false, transparent: true }));
    moon.position.set(40, 70, -500);
    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) sp.set([(rnd(i, 1) - 0.5) * 900, 20 + rnd(i, 2) * 300, -300 - rnd(i, 3) * 300], i * 3);
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const starMat = new THREE.PointsMaterial({ color: '#dfe9ff', size: 1.6, fog: false, transparent: true });
    const stars = new THREE.Points(sg, starMat);
    const traveller = kit.walker3d(THREE, 0x232c52);
    traveller.traverse((o) => { if (o.material) o.material.fog = false; });
    traveller.scale.setScalar(1.3);
    scene.add(moon, stars, traveller);

    // the SUV, seen from outside: tall, boxy, racked, lit at both ends
    const car = kit.suv3d(THREE, { paint: '#11142c', glass: '#141f3c', head: '#fff6d0' });
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.04, 4.9), new THREE.MeshBasicMaterial({ color: '#ff4f8b', fog: false }));
    under.position.y = 0.42;
    car.add(under);
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 16), new THREE.MeshBasicMaterial({
      color: '#3a5a9a', transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 0.03, -10.5);
    car.add(beam);
    scene.add(car);
    scene.add(camera);
    const look = new THREE.Vector3(), dir = new THREE.Vector3();
    const cam = (x, y, z, lx, ly, lz, fov) => { camera.position.set(x, y, z); look.set(lx, ly, lz); camera.fov = fov; };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const bpm = f.bpm || 105, down = f.down ?? 0, e = f.energy ?? 0.8, n = Math.floor(bar);
        const { i: ch, u } = cut(p, MARKS);
        const S = every(f, ch === 7 && u > 0.5 ? 4 : CAD[ch]), su = S.u;
        const fr = S.i % 4;
        const go = SPEED[ch];
        const after = ch === 10 ? 1 : ch === 9 ? smooth(0.1, 0.9, u) : 0;
        const dist = t * (bpm / 60) * 10 * go;
        shift = ch === 6 || ch === 8 ? 120 : 0; // the road has to run on behind the car when we look back

        dashes.forEach((d, i) => d.position.set(0, 0.02, wrap(i * 8 + dist)));
        posts.forEach((g, i) => {
          g.position.z = wrap(Math.floor(i / 2) * 16 + dist);
          g.visible = ch < 10 || i % 10 < 2;
        });
        // the lamps count the beats: one pair flares on each beat, harder as the drive builds
        const flare = ch >= 7 && ch <= 8 ? 1 : ch >= 2 && ch <= 6 ? 0.5 : 0.2;
        halos.forEach((hl, i) => {
          const mine = (Math.floor(i / 2) % 4) === n % 4;
          hl.material.opacity = 0.55 + (mine ? flare * beat * e : 0) * 1.2;
          hl.scale.setScalar(4 * (1 + (mine ? flare * beat : 0)));
        });
        for (let i = 0; i < N; i++) {
          const side = i % 2 ? 1 : -1;
          const hgt = (6 + rnd(i, 1) * 34) * (1 - after);
          const wd = 5 + rnd(i, 2) * 7;
          dummy.position.set(side * (15 + rnd(i, 3) * 26 + wd / 2), hgt / 2, wrap(i * (LOOP / N) * 2 + dist * 0.999));
          dummy.scale.set(wd, Math.max(hgt, 0.001), 6 + rnd(i, 4) * 8);
          dummy.updateMatrix();
          city.setMatrixAt(i, dummy.matrix);
        }
        city.instanceMatrix.needsUpdate = true;
        cityMat.color.setScalar(0.8 + 0.2 * (ch === 4 ? down : beat * 0.5));

        // the window: far ahead, then all there is, then behind in the mirror
        win.visible = ch === 5 || ch === 6 || ch === 8 || (ch === 4 && fr === 3);
        win.rotation.y = ch === 6 || ch === 8 ? Math.PI : 0;
        win.position.z = ch === 4 ? -260 : ch === 5 ? lerp(-240, -28, smooth(0, 1, u)) : ch === 6 ? lerp(40, 120, u) : lerp(70, 300, u);
        const lit = ch === 4 ? 0.35 : 1;
        slats.forEach((s, i) => {
          s.scale.y = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.35 + i * 0.12));
          s.material.opacity = (0.3 + 0.35 * lit + 0.25 * beat) * lit;
        });
        sign.material.color.set('#ff4f8b').multiplyScalar(0.5 + 0.5 * Math.abs(Math.sin(t * 3)) + 0.3 * beat);
        watcher.rotation.y = ch === 5 ? Math.sin(t * 0.5) * 0.4 : 0; // their head turning to follow you

        moon.material.opacity = ch === 10 ? 1 : ch === 9 ? smooth(0.5, 1, u) : 0;
        stars.rotation.z = t * 0.004;
        starMat.opacity = ch === 10 ? 0.6 + 0.4 * beat : ch === 9 ? 0.5 * smooth(0.3, 1, u) : 0;

        // the traveller: walks out to the car, photographs the city, dances under the moon
        traveller.visible = ch === 1 && u < 0.85 || ch === 4 || ch === 10;
        traveller.rotation.set(0, 0, 0);
        if (ch === 1) {
          const wk = smooth(0, 0.85, u);
          traveller.position.set(lerp(-6, -1.6, wk), Math.abs(Math.sin(bar * Math.PI)) * 0.06, lerp(12, 4.5, wk));
          traveller.rotation.y = -0.5;
        }
        if (ch === 4) {
          traveller.position.set(-2.6, 0, 3.6);
          traveller.rotation.y = 0.9; // facing the city, camera up
        }
        if (ch === 10) {
          traveller.position.set(-0.75 + Math.sin(t * 0.7) * 0.5, 0, 5 + Math.cos(t * 0.45) * 0.6); // wandering as they dance
          kit.dance3d(traveller, bar); // out of the SUV and dancing where nobody can see
        }
        const fl = kit.shoot3d(THREE, traveller, bar);
        traveller.userData.cam.visible = ch === 4;
        traveller.userData.cam.userData.bulb.material.opacity = ch === 4 ? fl : 0;

        // the car
        const pov = (ch === 2 && fr === 1) || (ch === 3 && fr === 0) || (ch === 5 && fr % 2 === 0) || (ch === 6 && fr === 1)
          || (ch === 7 && fr % 2 === 0) || (ch === 8 && fr === 1) || (ch === 9 && fr === 1);
        hood.visible = pov;
        cabin.visible = pov;
        wheelG.rotation.z = Math.sin(t * 0.3) * 0.12 + (ch >= 7 && ch <= 8 ? Math.sin(bar * Math.PI) * 0.05 : 0);
        gloves.forEach((g, k) => { g.position.y = 0.19 + (k === n % 2 && ch >= 2 && ch <= 9 ? beat * 0.02 : 0); }); // fingers drumming the beat on the wheel
        glow.material.color.set('#3f7fff').multiplyScalar(0.5 + 0.4 * beat);
        mirrorGlass.material.color.set(ch === 6 ? '#ff4f8b' : '#4a1a3a').multiplyScalar(ch === 6 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 3)) : 1);
        car.visible = !pov;
        const idle = go ? 0 : Math.sin(t * 9) * 0.006;
        car.position.set(ch === 10 ? 3.4 : ch === 4 ? 3.2 : 0, idle + (go ? beat * 0.03 * e : 0), 5);
        car.userData.wheels.forEach((wh) => { wh.rotation.x = -dist / 0.46; });
        car.userData.gate.rotation.x = ch === 10 ? 1.2 * smooth(0, 0.2, u) : 0;
        beam.visible = ch !== 10;
        strip.material.color.set('#ff4f8b').multiplyScalar(0.25 + 0.2 * beat);
        under.material.color.set('#ff4f8b').multiplyScalar(0.4 + 0.6 * beat * (go ? 1 : 0.4) + 0.3 * down);

        // ---------- one framing per run of beats ----------
        finder.visible = false;
        const drift = Math.sin(t * 0.3) * 0.3, shake = go * beat * 0.04 * e;
        if (ch === 0) {
          if (fr % 2 === 0) cam(lerp(6, 4.6, u), 1.1, 12, 0, 0.9, 4.5, 38);
          else cam(-2.5 + drift, 0.5, -1.5, 0, 0.9, 4, 44);
        }
        if (ch === 1) {
          if (fr === 0) cam(lerp(6, 4.6, u), 1.1, 12, -1, 1, 6, 42);
          if (fr === 1) cam(traveller.position.x - 2, 1.6, traveller.position.z + 4, traveller.position.x + 1.5, 1.3, traveller.position.z - 3, 50);
          if (fr === 2) cam(0.01 + drift, 18, 6, 0, 0, 5.5, 46);
          if (fr === 3) cam(-0.6, 0.6, -2.4, -1.2, 1.4, 6, 50);
        }
        if (ch === 2) {
          if (fr === 0) cam(-5.2, 0.7 + shake, lerp(2.5, 4, su), 1, 1.0, 5.5, 58);
          if (fr === 1) cam(drift, 1.35 + shake, 6, 0, 3, -100, 64);
          if (fr === 2) cam(drift, 2.4 + shake, 13, 0, 1.2, -10, 54);
          if (fr === 3) cam(-1.8, 0.45, 5.6, 0, 0.5, 2.5, 60);
        }
        if (ch === 3) {
          if (fr === 0) cam(drift, 1.35 + shake, 6, 0, lerp(3, 7, su), -100, 62);
          if (fr === 1) cam(0.01, 34 - su * 6, 8, 0, 0, -2, 50);
          if (fr === 2) cam(-9, 2.5 + shake, 2, 2, 4, 7, 60);
          if (fr === 3) cam(2.2 + drift, 2.8, 14, 0, 4, -30, 52);
        }
        if (ch === 4) {
          if (fr === 0) cam(4 + drift, 1.6, 13, -6, 6, -10, 58);
          if (fr === 1) {
            // through the viewfinder: a grid of lit windows, the shutter blinking on the bar
            finder.visible = true;
            shutter.visible = bar % 4 < 0.25;
            cam(-2.6, 1.8, 3.6, -30 + Math.sin(t * 0.4) * 3, 18 + su * 6, -14, 30);
          }
          if (fr === 2) cam(-5.2, 1.3, 1.6, -2.4, 1.5, 4, 42); // from the front: the flash in their face, the SUV behind
          if (fr === 3) cam(-3.5, 2, 6.5, 0, 14, -260, 46); // far off down the road, one window, pink
        }
        if (ch === 5) {
          if (fr === 0) cam(drift, 1.35 + shake, 6, 0, lerp(6, 14, su), win.position.z, 70);
          if (fr === 1) cam(-6, 1.2 + shake, 9, 2, 6, -30, 56);
          if (fr === 2) cam(0, 1.35 + shake, 6, 0, 15, win.position.z, 52);
          if (fr === 3) cam(4, 3, 16, 0, 10, win.position.z, 50);
        }
        if (ch === 6) {
          if (fr === 0) cam(lerp(2.6, 1.2, su), lerp(1.6, 3.4, su), -9, 0, 1.2 + su * 3, 30, 46);
          if (fr === 1) cam(drift, 1.35 + shake, 6, 0.4, 3.2, -100, 62); // the mirror burns pink
          if (fr === 2) cam(-5.2, 0.8 + shake, 3, 1, 1.2, 7, 58);
          if (fr === 3) cam(1.5, 3.2, 1.5, 0, 6, 60, 50);
        }
        if (ch === 7) {
          if (fr === 0 || fr === 2) cam(drift, 1.3 + shake, 6, 0, 3, -100, 68 + 8 * su);
          if (fr === 1) cam(-4.6, 0.5 + shake, 3.5, 1, 1.1, 6.5, 62);
          if (fr === 3) cam(drift, 2 + shake, 12.5, 0, 1.4, -10, 58);
        }
        if (ch === 8) {
          if (fr === 0) cam(lerp(2.6, 1.2, su), lerp(1.6, 3.4, su), -9, 0, 1.2 + su * 3, 30, 46);
          if (fr === 1) cam(drift, 1.3 + shake, 6, 0, 3, -100, 78);
          if (fr === 2) cam(-4.2, 0.45 + shake, 5, 2, 1.4, 3, 64);
          if (fr === 3) cam(0.01, 22, 4, 0, 0, 2, 58);
        }
        if (ch === 9) {
          if (fr === 0) cam(-8, 2 + shake, 8, 2, 2, 0, 56);
          if (fr === 1) cam(drift, 1.35 + shake, 6, 0, lerp(3, 10, su), -100, 62);
          if (fr === 2) cam(0, 2.5 + su * 6, 13 + su * 4, 0, 2, -20, 54);
          if (fr === 3) cam(1.2, 0.5, -2, 0, 1, 6, 48);
        }
        if (ch === 10) {
          if (fr === 0) cam(-1.5 + drift, 1.0, lerp(13, 11, su), 3, lerp(4.5, 6, su), -40, 55);
          if (fr === 1) cam(-3.2, 1.6, 7.6, -0.75, 1.4, 5, 40);
          if (fr === 2) cam(-0.4, 0.3, 1.5, -0.75, 2.5, 6, 62);
          if (fr === 3) cam(6, 4, 18, 1, 2, 3, 46);
        }
        if (finder.visible) traveller.visible = false; // the camera is their eye
        if (!pov && !finder.visible) {
          // every outside framing creeps in toward what it looks at, faster when the car is still
          dir.copy(look).sub(camera.position).normalize();
          camera.position.addScaledVector(dir, su * (go ? 1.2 : 2.6));
          if (!go) camera.position.x += Math.sin(t * 0.6) * 0.5;
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        hood.position.set(camera.position.x * 0.6, 0.55, 3.9);

        // a new phrase: a tracking line rolls down through the picture
        const fresh = bar % 16;
        band.visible = ch > 0 && fresh < 1.2;
        band.position.y = lerp(0.45, -0.45, clamp(fresh / 1.2));
        band.scale.y = 1 + 4 * (1 - clamp(fresh / 1.2));
        // the climax: a soft pink wash on each bar, never brighter than half
        flashMat.opacity = ch === 8 ? 0.28 * down * e : ch === 7 ? 0.15 * down * e : 0;
      },
    };
  },
};
