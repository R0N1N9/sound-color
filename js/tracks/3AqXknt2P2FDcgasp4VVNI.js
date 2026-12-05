// Something About Us (instrumental) — closeness without words; a warm,
// weightless drift.
// STYLE: a vaporwave grid in 3D: magenta lines racing to a striped sun, cyan
// wireframe hills, deep blue sky, floating wireframe shapes in the dark. The
// grid and the sun pulse with the beat.
// STORY: the ronin drives the grid toward the sun and sees a small warm light
// up ahead. Following it, the road lets go and the SUV lifts into the stars.
// Weightless, the ronin tries to photograph the light; it drifts off, and they
// chase it at speed through a tunnel of rings, catch up on a small island of
// grid and dance with it under the sun, then sit together on the hood.
//   0 the grid and the striped sun (title)
//   1 cruising the grid                       2 a light up ahead; following it
//   3 the road lets go (first person, hood tipping up)
//   4 weightless beside the floating SUV      5 the camera raised to the light
//   6 the light slipping away into the dark   7 the chase through the rings
//   8 the island: dancing with the light (climax)
//   9 sitting on the hood, the island tiny among the stars
// Inside each chapter the camera cuts on the music, every CAD beats.
const MARKS = [0, 0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.63, 0.73, 0.86];
const CAD = [16, 8, 8, 8, 8, 8, 8, 4, 4, 16];

export default {
  kind: '3d',
  look: { fg: '#f4e9ff', accent: '#ff5fb4', scrim: '#07152e' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'caps', kick: 0.5 },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.7 },
  acts: [
    { at: 0.055, until: 0.145, text: 'Some feelings never needed words.' },
    { at: 0.155, until: 0.245, text: 'A small warm light up ahead. You follow it.' },
    { at: 0.255, until: 0.345, text: 'Somewhere along the way, the road lets go.' },
    { at: 0.355, until: 0.445, text: 'No up, no down. Only the drift.' },
    { at: 0.455, until: 0.545, text: 'You try to keep it in a picture.' },
    { at: 0.555, until: 0.625, text: 'The closer you reach, the further it floats.' },
    { at: 0.635, until: 0.725, text: 'So you go after it, as fast as it goes.' },
    { at: 0.735, until: 0.855, text: 'Land somewhere soft. Move with it.' },
    { at: 0.865, until: 0.975, text: 'Whatever this is, it is ours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU, every } = kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 4000);
    scene.add(camera);
    const look = new THREE.Vector3();

    // sky: deep blue overhead, magenta haze at the horizon
    const skyGeo = new THREE.SphereGeometry(2000, 32, 16);
    const sc = new Float32Array(skyGeo.attributes.position.count * 3), c = new THREE.Color();
    const TOP = new THREE.Color('#07152e'), MID = new THREE.Color('#2e1f5e'), LOW = new THREE.Color('#ff4fa3');
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      const y = skyGeo.attributes.position.getY(i) / 2000;
      c.copy(LOW).lerp(MID, smooth(-0.05, 0.18, y)).lerp(TOP, smooth(0.15, 0.6, y));
      if (y < -0.05) c.copy(TOP);
      sc.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false }));
    scene.add(sky);

    // the striped sun
    const sCan = document.createElement('canvas');
    sCan.width = sCan.height = 256;
    const sx = sCan.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0, '#ffe66a');
    sg.addColorStop(1, '#ff3f9a');
    sx.fillStyle = sg;
    sx.beginPath();
    sx.arc(128, 128, 126, 0, TAU);
    sx.fill();
    sx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 8; i++) sx.fillRect(0, 140 + i * 14, 256, 2 + i * 1.2);
    const sunMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sCan), transparent: true, depthWrite: false }));
    sunMesh.position.set(0, 90, -1500);
    scene.add(sunMesh);

    // stars
    const S = 1600, sp = new Float32Array(S * 3);
    for (let i = 0; i < S; i++) {
      const a = rnd(i, 1) * TAU, e = Math.asin(rnd(i, 2) * 2 - 1), r = 1200 + rnd(i, 3) * 500;
      sp.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#cfe0ff', size: 2, sizeAttenuation: false, transparent: true }));
    scene.add(stars);

    // the grid: lines toward the sun and across, scrolling toward us
    const CELL = 8, gl = [];
    for (let x = -40; x <= 40; x++) gl.push(x * CELL, 0, 40, x * CELL, 0, -1400);
    for (let z = 0; z <= 180; z++) gl.push(-320, 0, 40 - z * CELL, 320, 0, 40 - z * CELL);
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
    const gridMat = new THREE.LineBasicMaterial({ color: '#ff3fae' });
    const grid = new THREE.LineSegments(gridGeo, gridMat);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 1500), new THREE.MeshBasicMaterial({ color: '#0a0620' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.05, -680);
    const ground = new THREE.Group();
    ground.add(floor, grid);
    const hillMat = new THREE.LineBasicMaterial({ color: '#36e0ff', transparent: true, opacity: 0.55 });
    for (const s of [-1, 1]) {
      const hg = new THREE.PlaneGeometry(260, 1300, 14, 40);
      hg.rotateX(-Math.PI / 2);
      const hp = hg.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const x = hp.getX(i), z = hp.getZ(i), edge = smooth(-130, 130, x * s);
        hp.setY(i, edge * (20 + 40 * Math.abs(Math.sin(z * 0.013 + x * 0.02))) * (0.6 + 0.4 * rnd(i, 7)));
      }
      const hills = new THREE.LineSegments(new THREE.WireframeGeometry(hg), hillMat);
      hills.position.set(s * 230, 0, -700);
      ground.add(hills);
    }
    scene.add(ground);

    // floating shapes for the weightless part
    const shapes = new THREE.Group();
    const geos = [new THREE.OctahedronGeometry(1), new THREE.TetrahedronGeometry(1), new THREE.TorusGeometry(1, 0.3, 6, 12), new THREE.BoxGeometry(1.4, 1.4, 1.4)];
    for (let i = 0; i < 40; i++) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geos[i % 4]), new THREE.LineBasicMaterial({ color: i % 2 ? '#36e0ff' : '#ff5fb4' }));
      e.userData = { x: (rnd(i, 11) - 0.5) * 80, y: (rnd(i, 12) - 0.5) * 50, z: -10 - rnd(i, 13) * 120, s: 0.6 + rnd(i, 14) * 2.5, r: rnd(i, 15) };
      shapes.add(e);
    }
    scene.add(shapes);

    // the ring tunnel for the chase
    const rings = new THREE.Group(), RN = 24;
    const ringGeo = new THREE.TorusGeometry(9, 0.12, 6, 40);
    const ringMats = [new THREE.MeshBasicMaterial({ color: '#ff5fb4' }), new THREE.MeshBasicMaterial({ color: '#36e0ff' })];
    for (let i = 0; i < RN; i++) rings.add(new THREE.Mesh(ringGeo, ringMats[i % 2]));
    scene.add(rings);

    // the island: a small round patch of grid in space
    const island = new THREE.Group();
    const il = [];
    for (let k = -6; k <= 6; k++) {
      const half = Math.sqrt(Math.max(0, 36 - k * k)) * 2;
      il.push(k * 2, 0, -half, k * 2, 0, half, -half, 0, k * 2, half, 0, k * 2);
    }
    const ig = new THREE.BufferGeometry();
    ig.setAttribute('position', new THREE.Float32BufferAttribute(il, 3));
    island.add(new THREE.LineSegments(ig, gridMat));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(12.2, 40), new THREE.MeshBasicMaterial({ color: '#0a0620' }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.03;
    island.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.08, 6, 64), new THREE.MeshBasicMaterial({ color: '#36e0ff' }));
    rim.rotation.x = Math.PI / 2;
    island.add(rim);
    scene.add(island);

    const truck = kit.suv3d(THREE, { paint: 0x14102c, glass: 0x36e0ff, head: 0xfff2ff, tail: 0xff3f6a });
    const me = kit.walker3d(THREE, 0x05030f);
    const meRim = kit.glow(THREE, '#ff5fb4', 3.2);
    meRim.position.y = 1;
    me.add(meRim);
    scene.add(truck, me);
    kit.shoot3d(THREE, me, 0);

    // the light: a warm core in a soft halo
    const orb = new THREE.Group();
    orb.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' })));
    const halo = kit.glow(THREE, '#ffe2b0', 4);
    orb.add(halo);
    scene.add(orb);

    // first person: the hood and the dash, carried in front of the eye
    const cab = new THREE.Group(), cabMat = new THREE.MeshBasicMaterial({ color: '#0d0a22' });
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.6), cabMat);
    hood.position.set(0, -0.7, -1.6);
    hood.rotation.x = 0.12;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.4), cabMat);
    dash.position.set(0, -0.62, -0.75);
    const glowLine = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: '#36e0ff' }));
    glowLine.position.set(0, -0.46, -0.74);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), cabMat);
    wheel.position.set(-0.4, -0.45, -0.6);
    wheel.rotation.x = -0.4;
    cab.add(hood, dash, glowLine, wheel);
    for (const s of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 0.1), cabMat);
      pillar.position.set(s * 1.05, 0.1, -1.0);
      pillar.rotation.z = s * 0.3;
      cab.add(pillar);
    }
    camera.add(cab);

    // the viewfinder: corners and a focus ring
    const vf = new THREE.Group(), vfMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false });
    for (const [px, py] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.012), vfMat), b = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.12), vfMat);
      a.position.set(px * 0.4 - px * 0.06, py * 0.24, -1);
      b.position.set(px * 0.4, py * 0.24 - py * 0.06, -1);
      vf.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.025, 0.03, 24), vfMat);
    focus.position.z = -1;
    vf.add(focus);
    vf.renderOrder = 999;
    camera.add(vf);

    const PINK = new THREE.Color('#ff3fae'), WHITE = new THREE.Color('#ffd0ec');

    return {
      scene,
      camera,
      update(f) {
        const { t, p, bar } = f;
        const beat = f.beat ?? 0, down = f.down ?? 0, en = f.energy ?? 0.75;
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch], E = every(f, cad), v = E.i, b = bar - E.i * cad;
        const push = 0.35 + 0.65 * smooth(0.2, 0.78, p) * (1 - 0.6 * smooth(0.86, 0.92, p));
        const amp = (0.5 + 0.5 * en) * push;
        const step = Math.abs(Math.sin(bar * Math.PI));
        const space = ch >= 4;
        const lift = ch === 3 ? smooth(0.1, 0.9, u) : space ? 1 : 0;

        // the world pulses with the beat
        gridMat.color.copy(PINK).lerp(WHITE, beat * 0.4 * amp);
        hillMat.opacity = 0.45 + 0.3 * beat * amp;
        sunMesh.scale.setScalar(1 + 0.04 * beat * amp + 0.03 * down);
        sunMesh.position.set(0, space ? 40 : 90, -1500);
        stars.material.opacity = 0.6 + 0.4 * (space ? 1 : 0.5);

        ground.visible = ch <= 3;
        ground.position.set(0, -lift * 90, (t * (ch === 1 || ch === 2 ? 30 : 20)) % CELL);
        island.visible = ch >= 8;
        island.rotation.y = t * 0.05;
        rim.scale.setScalar(1 + 0.02 * beat * amp);
        shapes.visible = ch >= 3 && ch !== 7;
        rings.visible = ch === 7;
        cab.visible = false;
        vf.visible = false;

        shapes.children.forEach((e, i) => {
          const d = e.userData, scatter = ch === 6 ? smooth(0, 1, u) * 30 : 0;
          e.position.set(d.x * (1 + scatter * 0.03) + Math.sin(t * 0.2 + i) * 2, d.y + Math.cos(t * 0.17 + i) * 2 + (ch === 3 ? 20 * (1 - lift) : 0), d.z - scatter);
          e.rotation.set(t * 0.3 * d.r + (i % 4 === Math.floor(bar) % 4 ? beat * 0.3 : 0), t * 0.2 + i, 0);
          e.scale.setScalar(d.s * (1 + 0.15 * beat * amp * (i % 2)));
        });

        // the rings rush past on the beat
        if (ch === 7) {
          const travel = bar * 6 + t * 4;
          rings.children.forEach((r, i) => {
            const z = -((i * 14 - travel) % (RN * 14) + RN * 14) % (RN * 14);
            r.position.set(Math.sin(i * 0.7 + t * 0.2) * 2, 1 + Math.cos(i * 0.5) * 2, z + 10);
            r.rotation.set(0, 0, i * 0.3 + t * 0.3);
            r.scale.setScalar(1 + 0.12 * beat * amp);
          });
        }

        // the SUV and the ronin
        truck.visible = true;
        me.visible = ch >= 4 && ch !== 7;
        me.userData.cam.visible = ch === 5;
        truck.rotation.set(0, 0, 0);
        truck.userData.gate.rotation.x = 0;
        for (const wh of truck.userData.wheels) wh.rotation.x = ch <= 3 || ch === 7 ? -t * 10 : 0;
        if (ch <= 3) truck.position.set(0, 0.02 + Math.sin(t * 3) * 0.02 + step * 0.03 * amp, 0);
        if (ch >= 4 && ch <= 6) {
          truck.position.set(-3, Math.sin(t * 0.5) * 0.4, -6);
          truck.rotation.set(Math.sin(t * 0.3) * 0.2, t * 0.12, Math.sin(t * 0.25) * 0.15);
          me.position.set(2, 1 + Math.sin(t * 0.6) * 0.5 + step * 0.08, -5);
          me.rotation.set(Math.sin(t * 0.4) * 0.5, t * 0.3, Math.cos(t * 0.35) * 0.4);
        }
        if (ch === 5) {
          me.rotation.set(Math.sin(t * 0.4) * 0.1, -Math.PI / 2 - 0.4, 0);
          me.userData.cam.userData.bulb.material.opacity = Math.exp(-4 * (bar % 2));
        }
        if (ch === 7) {
          truck.position.set(Math.sin(t * 0.7) * 1.5, 1 + Math.sin(t * 0.5), 0);
          truck.rotation.set(0, 0, Math.sin(t * 0.7) * -0.25);
        }
        if (ch >= 8) {
          truck.position.set(-5, 0, 2);
          truck.rotation.set(0, 0.5, 0);
          me.position.set(1.5, 0, 0);
          me.rotation.set(0, 0, 0);
          if (ch === 8) kit.dance3d(me, bar, 0.3);
          else {
            // sitting on the hood, a nod on every other beat
            me.position.set(-5.8, 1.25, 0.5);
            me.scale.setScalar(0.85);
            me.rotation.set(0, 0.5, Math.sin(bar * Math.PI * 0.5) * 0.05);
          }
        }
        if (ch < 9) me.scale.setScalar(1);

        // the light: far ahead, then near, slipping away, then home
        orb.visible = ch >= 2;
        let ox = 0, oy = 3, oz = -200;
        if (ch === 2) { ox = 22 - 16 * u; oz = lerp(-200, -70, u); oy = 1.6 + Math.sin(t) * 0.4; }
        if (ch === 3) { oz = -60; oy = 3 + lift * 30; }
        if (ch === 4) { ox = 6 + Math.sin(t * 0.3) * 2; oy = 2 + Math.cos(t * 0.4); oz = -9; }
        if (ch === 5) { ox = 7 + Math.sin(t * 0.4); oy = 1.5 + Math.sin(t * 0.7) * 0.5; oz = -4; }
        if (ch === 6) { const a = smooth(0, 1, u); ox = lerp(7, 0, a); oy = lerp(1.5, 10, a); oz = lerp(-4, -160, a * a); }
        if (ch === 7) { ox = Math.sin(t * 1.1) * 3; oy = 2 + Math.cos(t * 0.9) * 1.5; oz = -40 + Math.sin(t * 0.4) * 10; }
        if (ch === 8) { const a = bar * Math.PI * 0.25; ox = 1.5 + Math.cos(a) * 1.6; oy = 1.3 + Math.sin(bar * Math.PI) * 0.3; oz = Math.sin(a) * 1.6; }
        if (ch === 9) { ox = -4.7 + Math.sin(t * 0.5) * 0.2; oy = 2 + Math.sin(t) * 0.15; oz = -0.3; }
        orb.position.set(ox, oy, oz);
        halo.scale.setScalar(4 * (1 + 0.25 * beat * amp));

        // ---------- the camera, cut on the music ----------
        let fov = 60;
        const k4 = v % 4;
        if (ch === 0) { camera.position.set(0, lerp(3, 5, u), 14); look.set(0, 12, -400); }
        if (ch === 1 || ch === 2) {
          if (k4 === 0) { camera.position.set(7.5, 1.8, lerp(-2, 3, E.u)); look.set(0, 1, -3); }
          if (k4 === 1) { cab.visible = true; truck.visible = false; camera.position.set(-0.4, 1.7 + beat * 0.02, 0); look.set(-0.4 + Math.sin(t * 0.3) * 0.5, 1.9, -60); }
          if (k4 === 2) { camera.position.set(Math.sin(t * 0.3) * 2, 0.5, -9 + E.u * 2); look.set(0, 1, 0); fov = 50; }
          if (k4 === 3) { camera.position.set(-8 + E.u * 2, 4, 10); look.set(ch === 2 ? orb.position.x : 3, ch === 2 ? orb.position.y : 1.5, ch === 2 ? orb.position.z : -30); }
        }
        if (ch === 3) {
          const k = v % 3;
          if (k === 0) {
            cab.visible = true;
            truck.visible = false;
            camera.position.set(-0.4, 1.7 + lift * 4, 0);
            look.set(-0.4, 1.7 + lift * 40, -60);
            cab.rotation.x = -lift * 0.15;
          }
          if (k === 1) { camera.position.set(8, 1.2, 4); look.set(0, 1.5, -4); }
          if (k === 2) { camera.position.set(30, 6, 26); look.set(0, 2, -10); fov = 45; }
        }
        if (ch === 4) {
          if (k4 === 0 || k4 === 3) {
            const a = t * 0.12 + v;
            camera.position.set(Math.sin(a) * 12 - 1, 2 + Math.sin(t * 0.2), -5 + Math.cos(a) * 12);
            look.set(-0.5, 0.8, -5.5);
          }
          if (k4 === 1) { camera.position.set(3.5, 2.2 + Math.sin(t * 0.5) * 0.3, -2); look.set(2, 1.3, -5); fov = 45; }
          if (k4 === 2) {
            // the ronin's own eyes: the SUV turning slowly, the light beyond
            me.visible = false;
            camera.position.set(2, 2.4 + Math.sin(t * 0.6) * 0.5, -5);
            look.set(-3 + Math.sin(t * 0.2), 0.5, -7);
          }
        }
        if (ch === 5) {
          if (k4 === 0) { camera.position.set(1, 1.6, 2); look.set(4, 1.5, -4.5); }
          if (k4 === 1 || k4 === 3) {
            vf.visible = true;
            me.visible = false;
            camera.position.set(2, 2.3, -5);
            look.copy(orb.position);
            fov = lerp(40, 26, E.u) - beat * 2;
            vfMat.opacity = 0.85 - 0.4 * Math.exp(-4 * (bar % 2));
          }
          if (k4 === 2) { camera.position.set(ox + 2.5, oy + 0.5, oz - 3); look.set(2, 1.5, -5); fov = 50; }
        }
        if (ch === 6) {
          const k = v % 3;
          if (k === 0) { camera.position.set(9, 3, 6); look.set(ox * 0.5, oy * 0.5, oz * 0.5); }
          if (k === 1) {
            me.visible = false;
            camera.position.set(2, 2.3, -5);
            look.copy(orb.position);
            fov = 40;
          }
          if (k === 2) { camera.position.set(2.5, 1.5, -1.5); look.set(2, 1.6, -5); fov = 40; me.rotation.set(-0.4, Math.PI, 0); }
        }
        if (ch === 7) {
          if (k4 === 0) { cab.visible = true; truck.visible = false; camera.position.set(truck.position.x - 0.4, truck.position.y + 1.7, 0); look.set(ox, oy, oz); cab.rotation.x = 0; camera.rotation.z = 0; }
          if (k4 === 1) { camera.position.set(7, 2.5, -3); look.copy(truck.position); fov = 55; }
          if (k4 === 2) { camera.position.set(0, 3.5, 12); look.set(ox, oy, oz); }
          if (k4 === 3) { camera.position.set(-2, 1.5, -14); look.copy(truck.position); fov = 50; }
          fov += beat * 4 * amp;
        }
        if (ch === 8) {
          const a = t * 0.5 + v * 1.7;
          if (k4 === 0) { camera.position.set(1.5 + Math.cos(a) * 6, 1.6, Math.sin(a) * 6); look.set(1.5, 1.1, 0); }
          if (k4 === 1) { camera.position.set(3.5, 0.3, 3.5); look.set(1.5, 1.8, 0); fov = 70; }
          if (k4 === 2) { camera.position.set(1.5 + Math.cos(-a) * 2.6, 2.3, Math.sin(-a) * 2.6); look.set(1.5, 1.2, 0); fov = 50; }
          if (k4 === 3) { camera.position.set(1.5, 18 + Math.sin(t * 0.4) * 2, 4); look.set(1.5, 0, 0); fov = 50; }
          fov -= down * 6 * amp;
        }
        if (ch === 9) {
          const k = v % 3;
          if (k === 0) { const a = 0.5 + t * 0.08, R = lerp(30, 120, u); camera.position.set(Math.cos(a) * R, lerp(8, 30, u), Math.sin(a) * R); look.set(0, 0, 0); }
          if (k === 1) { camera.position.set(-2 + Math.sin(t * 0.3), 1.9, -5); look.set(-5.4, 1.7, 0.3); fov = 45; }
          if (k === 2) {
            // what they are looking at together: the sun over the edge of the island
            me.visible = false;
            camera.position.set(-5.8, 2.6, 0.5);
            look.set(0 + Math.sin(t * 0.1) * 30, 40, -1500);
          }
        }
        camera.position.y += beat * 0.04 * amp;
        orb.scale.setScalar(Math.max(1, Math.hypot(ox - camera.position.x, oz - camera.position.z) * 0.08));
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (ch > 0 && b < 0.5) camera.rotateY((v % 2 ? 1 : -1) * 0.22 * Math.pow(1 - b / 0.5, 2));
        if (!(ch === 3 && v % 3 === 0)) cab.rotation.x = 0;
      },
    };
  },
};
