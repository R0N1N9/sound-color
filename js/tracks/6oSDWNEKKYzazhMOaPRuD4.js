// Best Light — wanting to be seen as you are, not as you were on your worst
// day. Restraint that cracks open into a pulse.
// STYLE: frost and ice in cold blue light. Fern frost grows across glass,
// crystals catch the low sun and glitter on the beat. New phrases open with
// frost flashing across the lens and melting away.
// STORY: a frozen night at camp. From the driver's seat the windscreen is iced
// over, and someone outside is only a blur. The defroster clears the glass;
// the ronin steps out and walks to them, but a squall closes in and they are a
// shape again. Then the two stand face to face by the SUV, breath in the air.
// The sun comes up; the ronin photographs them in the first light, and both
// dance on the ice as every crystal catches fire. They sit on the open
// tailgate as it all melts.
//   0 frost ferns grow across black glass (title)   1 the SUV iced over under a sodium lamp
//   2 POV, driver's seat: a blur through the frost  3 the frost clears from the bottom up
//   4 out into the cold, walking to them            5 a squall: they are a shape again
//   6 face to face beside the SUV, breath           7 first light: a photograph of them
//   8 climax: dancing on the ice in full sun        9 two on the open tailgate, melting
//   10 coda: the camera rises over the camp
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.40, 0.50, 0.60, 0.70, 0.85, 0.93];

export default {
  kind: '3d',
  look: { fg: '#eef4f6', accent: '#b3d6e6', scrim: '#0b1418' },
  style: { overlay: '', grade: 'saturate(0.9) contrast(1.05)', type: 'sans', kick: 0.6 },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.78 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Cold enough that everything holds still.' },
    { at: 0.13, until: 0.215, text: 'Through the glass, they are only a shape.' },
    { at: 0.22, until: 0.305, text: 'Wait for it to clear. See them properly.' },
    { at: 0.31, until: 0.395, text: 'Go out into the cold to meet them.' },
    { at: 0.40, until: 0.495, text: 'The weather closes in. A shape again.' },
    { at: 0.50, until: 0.595, text: 'Close enough now. Nothing in between.' },
    { at: 0.60, until: 0.695, text: 'In the right light, nobody has to pretend.' },
    { at: 0.70, until: 0.845, text: 'Not your worst day. Just you, lit up.' },
    { at: 0.85, until: 0.925, text: 'Let it melt.' },
    { at: 0.93, until: 0.99, text: 'You were seen.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0d1820');
    scene.fog = new THREE.Fog('#24343c', 10, 90);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.02, 400);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#9aa4b4', '#0c1216', 0.7);
    const sun = new THREE.DirectionalLight('#ffd8b0', 0);
    sun.position.set(-30, 6, -40);
    scene.add(hemi, sun);
    // the low sun itself, a gold disc over the far pines
    const sunDisc = kit.glow(THREE, '#ffd38a', 60);
    sunDisc.material.fog = false;
    sunDisc.position.set(-90, 10, -160);
    scene.add(sunDisc);
    const WARM = new THREE.Color('#e9d3b4');
    const BG0 = new THREE.Color('#0d1820'), BG1 = new THREE.Color('#9fb6c2'), FOG0 = new THREE.Color('#24343c'), FOG1 = new THREE.Color('#c9d7dc'), WHITE = new THREE.Color('#ffffff');
    const LAMP = new THREE.Color('#dff4ff'), COLD = new THREE.Color('#5a6670'), SQUALL = new THREE.Color('#8a9aa2');

    // the frozen field and lake
    const snow = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60), new THREE.MeshLambertMaterial({ color: '#b3beb4' }));
    snow.rotation.x = -Math.PI / 2;
    const sp = snow.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setZ(i, (rnd(i, 1) - 0.5) * 0.25 + Math.sin(sp.getX(i) * 0.05) * 0.6 * (Math.abs(sp.getY(i)) > 30 ? 1 : 0));
    snow.geometry.computeVertexNormals();
    scene.add(snow);
    const ice = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshLambertMaterial({ color: '#6c8a96', transparent: true, opacity: 0.9 }));
    ice.rotation.x = -Math.PI / 2;
    ice.position.set(-4, 0.04, -18);
    scene.add(ice);
    // a sodium lamp on a pole, humming above the camp
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6), new THREE.MeshLambertMaterial({ color: '#2a3236' }));
    pole.position.set(5, 3, -3);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: '#dff4ff' }));
    bar.position.set(4.4, 6, -3);
    const barGlow = kit.glow(THREE, '#bfe8ff', 4);
    barGlow.position.copy(bar.position);
    scene.add(pole, bar, barGlow);
    // pines along the far shore
    const pines = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3.5, 7), new THREE.MeshLambertMaterial({ color: '#1e2a2c', flatShading: true }), 90);
    const d = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const a = -0.4 + rnd(i, 3) * 3.8, r = 34 + rnd(i, 4) * 30, s = 0.8 + rnd(i, 5) * 1.6;
      d.position.set(Math.cos(a + Math.PI) * r, s * 1.7, -Math.abs(Math.sin(a)) * r - 10);
      d.scale.set(s, s, s);
      d.updateMatrix();
      pines.setMatrixAt(i, d.matrix);
    }
    scene.add(pines);

    // ice crystals scattered on the snow: they glitter when the sun reaches them
    const CN = 420;
    const crystals = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), CN);
    for (let i = 0; i < CN; i++) {
      d.position.set((rnd(i, 6) - 0.5) * 40, 0.08, -rnd(i, 7) * 36 + 6);
      d.rotation.set(rnd(i, 8) * 3, rnd(i, 9) * 3, 0);
      d.scale.set(1, 1.6 + rnd(i, 10) * 2, 1);
      d.updateMatrix();
      crystals.setMatrixAt(i, d.matrix);
      crystals.setColorAt(i, COLD);
    }
    scene.add(crystals);
    const cc = new THREE.Color();

    // falling snow: two stacked copies so it can wrap; a squall thickens and spins it
    const SN = 1400, H = 16;
    const sg = new THREE.BufferGeometry(), spos = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) spos.set([(rnd(i, 80) - 0.5) * 50, rnd(i, 81) * H, (rnd(i, 82) - 0.5) * 50 - 6], i * 3);
    sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const sm = new THREE.PointsMaterial({ color: '#eef6fa', size: 0.08, map: kit.dot(THREE), transparent: true, depthWrite: false, opacity: 0.8 });
    const flakes = new THREE.Group();
    const fa = new THREE.Points(sg, sm), fb = new THREE.Points(sg, sm);
    fb.position.y = H;
    flakes.add(fa, fb);
    scene.add(flakes);

    const truck = kit.suv3d(THREE, { paint: 0x6c7679, glass: 0xc8d6dc, lights: false });
    truck.position.set(0, 0, -2);
    truck.rotation.y = 0.5;
    scene.add(truck);
    const Y = new THREE.Vector3(0, 1, 0);
    const me = kit.walker3d(THREE, 0x0a1014), them = kit.walker3d(THREE, 0x2a3640);
    them.children[0].material.transparent = true;
    scene.add(me, them);
    kit.shoot3d(THREE, me, 0);
    const meCam = me.userData.cam;
    // breath in the cold
    const puffs = [0, 1].map(() => {
      const g = kit.glow(THREE, '#e8f2f6', 0.6);
      g.material.blending = THREE.NormalBlending;
      scene.add(g);
      return g;
    });
    // meltwater dripping from the tailgate
    const drips = Array.from({ length: 8 }, () => {
      const g = kit.glow(THREE, '#dff4ff', 0.12);
      scene.add(g);
      return g;
    });

    // the cockpit, carried by the camera for the POV shot
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), new THREE.MeshBasicMaterial({ color: '#0b1216' }));
    dash.position.set(0, -0.42, -0.75);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), new THREE.MeshBasicMaterial({ color: '#05080a' }));
    wheel.position.set(-0.14, -0.3, -0.5);
    wheel.rotation.x = -0.35;
    const hands = [-1, 1].map((sx) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#1a2226' }));
      hnd.position.set(-0.14 + sx * 0.17, -0.27, -0.48);
      hnd.scale.set(1.3, 0.9, 1);
      return hnd;
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.05), new THREE.MeshBasicMaterial({ color: '#06090b' }));
    pillarL.position.set(-0.7, 0, -0.68);
    pillarL.rotation.z = -0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.7;
    pillarR.rotation.z = 0.35;
    const roofIn = new THREE.Mesh(new THREE.BoxGeometry(2, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: '#06090b' }));
    roofIn.position.set(0, 0.37, -0.7);
    // frost on the windscreen: fern patterns drawn once, cleared from the bottom up
    const fc = document.createElement('canvas');
    fc.width = 512;
    fc.height = 256;
    const fx = fc.getContext('2d');
    const base = document.createElement('canvas');
    base.width = 512;
    base.height = 256;
    const bx = base.getContext('2d');
    bx.fillStyle = 'rgba(120,140,150,0.82)';
    bx.fillRect(0, 0, 512, 256);
    const fern = (x, y, a, len, depth, seed) => {
      if (depth <= 0 || len < 3) return;
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      bx.strokeStyle = `rgba(200,215,222,${0.3 + depth * 0.08})`;
      bx.lineWidth = depth * 0.7;
      bx.beginPath();
      bx.moveTo(x, y);
      bx.lineTo(x2, y2);
      bx.stroke();
      fern(x2, y2, a + (rnd(seed, depth) - 0.5) * 0.4, len * 0.8, depth - 1, seed + 1);
      fern(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a + 0.9, len * 0.5, depth - 1, seed + 7);
      fern(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a - 0.9, len * 0.5, depth - 1, seed + 13);
    };
    for (let i = 0; i < 26; i++) fern(rnd(i, 20) * 512, rnd(i, 21) * 256, rnd(i, 22) * TAU, 30 + rnd(i, 23) * 30, 5, i * 17);
    const frostTex = new THREE.CanvasTexture(fc);
    frostTex.colorSpace = THREE.SRGBColorSpace;
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, fog: false }));
    frost.position.set(0, 0.02, -0.7);
    // a wiper, scraping at the ice
    const wiper = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.01), new THREE.MeshBasicMaterial({ color: '#06090b' }));
    blade.position.x = 0.475;
    wiper.add(blade);
    wiper.position.set(-0.45, -0.36, -0.69);
    cab.add(frost, dash, wheel, ...hands, pillarL, pillarR, roofIn, wiper);
    cab.traverse((o) => { if (o.material) o.material.fog = false; });
    camera.add(cab);
    let lastClear = -1;
    const paintFrost = (clear) => {
      if (Math.abs(clear - lastClear) < 0.004) return;
      lastClear = clear;
      fx.clearRect(0, 0, 512, 256);
      fx.globalCompositeOperation = 'source-over';
      fx.drawImage(base, 0, 0);
      fx.globalCompositeOperation = 'destination-out';
      const g = fx.createRadialGradient(256, 300, 10, 256, 300, 40 + clear * 420);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.75, 'rgba(0,0,0,0.95)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fx.fillStyle = g;
      fx.fillRect(0, 0, 512, 256);
      frostTex.needsUpdate = true;
    };
    // the frost wipe across the lens at each new phrase: the uncleared fern texture
    const baseTex = new THREE.CanvasTexture(base);
    baseTex.colorSpace = THREE.SRGBColorSpace;
    const lensFrost = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8), new THREE.MeshBasicMaterial({ map: baseTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    lensFrost.position.z = -0.5;
    lensFrost.renderOrder = 998;
    camera.add(lensFrost);
    // a viewfinder, for the photograph
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const hb = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.005), fm), vb = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.08), fm);
      hb.position.set(sx * 0.22, sy * 0.13, 0);
      vb.position.set(sx * 0.26, sy * 0.09, 0);
      finder.add(hb, vb);
    }
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, fog: false }));
    flashPlane.position.z = -0.1;
    finder.add(flashPlane);
    finder.position.z = -1;
    finder.renderOrder = 999;
    camera.add(finder);

    // the title shot: frost ferns growing over black glass, in 3D, close
    const ferns = new THREE.Group();
    const fernMat = new THREE.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, fog: false });
    for (let i = 0; i < 140; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), fernMat);
      const L = 0.03 + rnd(i, 30) * 0.12;
      seg.scale.x = L / 0.02;
      seg.position.set((rnd(i, 31) - 0.5) * 1.4, (rnd(i, 32) - 0.5) * 0.8, 0);
      seg.rotation.z = rnd(i, 33) * TAU;
      seg.userData.at = rnd(i, 34);
      ferns.add(seg);
    }
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#05090c', fog: false }));
    pane.position.z = -0.02;
    ferns.add(pane);
    ferns.position.set(0, 1.6, 30);
    scene.add(ferns);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), seat = new THREE.Vector3(), back = new THREE.Vector3();
    seat.set(-0.45, 1.5, 0.3).applyAxisAngle(Y, truck.rotation.y).add(truck.position);
    back.set(0, 0, 2.6).applyAxisAngle(Y, truck.rotation.y).add(truck.position);
    const fwd = new THREE.Vector3(-Math.sin(truck.rotation.y), 0, -Math.cos(truck.rotation.y));
    const place = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(1, 1, 1); };
    const face = (o, target) => { o.rotation.y = Math.atan2(target.position.x - o.position.x, target.position.z - o.position.z) + Math.PI; };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar: beats, down } = f;
        const { i: ch, u } = cut(p, MARKS);
        const step = ch <= 3 || ch === 10 ? 16 : ch === 8 || (ch === 7 && u > 0.5) ? 4 : 8;
        const run = every(f, step), k = run.i, rk = k % 4;
        const bob = Math.abs(Math.sin(Math.PI * beats));
        const sunUp = ch < 7 ? 0 : ch === 7 ? smooth(0, 0.9, u) : 1;
        sun.intensity = 2.2 * sunUp;
        hemi.intensity = 0.6 + 0.4 * sunUp;
        const squall = ch === 5 ? Math.sin(Math.PI * smooth(0, 1, u)) : 0;
        const glowUp = ch === 7 ? sunUp : ch === 8 ? 1 : ch === 9 ? 1 - u * 0.5 : 0;
        scene.background.copy(BG0).lerp(BG1, sunUp * 0.8).lerp(WARM, glowUp * 0.6).lerp(SQUALL, squall * 0.7);
        sunDisc.visible = sunUp > 0;
        sunDisc.position.y = lerp(-4, 14, sunUp) + (ch >= 9 ? 6 : 0);
        sunDisc.scale.setScalar(60 * (1 + 0.08 * beat * glowUp));
        sunDisc.material.opacity = sunUp;
        scene.fog.color.copy(FOG0).lerp(FOG1, sunUp * 0.7).lerp(SQUALL, squall * 0.8);
        scene.fog.near = lerp(10, 1, squall);
        scene.fog.far = lerp(90, 14, squall);
        // the lamp hums and flickers; on each beat it ticks brighter
        const flick = 0.6 + 0.4 * rnd(f.n, 7);
        bar.material.color.copy(LAMP).multiplyScalar((0.55 + 0.45 * flick * (0.6 + 0.4 * beat)) * (1 - sunUp * 0.5));
        barGlow.material.opacity = (0.4 + 0.6 * flick * (0.6 + 0.4 * beat)) * (1 - sunUp * 0.8);
        barGlow.scale.setScalar(4 * (0.8 + 0.4 * flick));
        frost.material.color.setScalar(0.7 + 0.3 * flick);
        if (sunUp < 1) hemi.intensity *= 0.8 + 0.25 * flick * (1 - sunUp);

        // crystals glitter on the beat; more of them, and brighter, as the sun rises and the song builds
        const share = 0.85 - 0.25 * sunUp - (ch === 8 ? 0.15 : 0);
        for (let i = 0; i < CN; i++) {
          const g = sunUp * Math.max(0, Math.sin(t * 3 + i * 1.7)) ** 8 + (0.4 + sunUp) * beat * (rnd(i, f.n) > share ? 1 : 0);
          crystals.setColorAt(i, cc.copy(COLD).lerp(WHITE, Math.min(1, g)).multiplyScalar(0.8 + g * 1.6));
        }
        crystals.instanceColor.needsUpdate = true;

        // snow: light at night, a squall that spins, gone in the sun
        flakes.visible = ch >= 1 && ch <= 6;
        flakes.position.y = -((t * (0.6 + squall * 3)) % H);
        flakes.rotation.y = t * (0.01 + squall * 0.25);
        sm.size = 0.11 + squall * 0.12;
        sm.opacity = 0.6 + squall * 0.4;

        ferns.visible = ch === 0;
        ferns.children.forEach((s) => { if (s.userData.at !== undefined) s.visible = s.userData.at < smooth(0, 0.9, u) + 0.05; });
        cab.visible = false;
        finder.visible = false;
        flashPlane.material.opacity = 0;
        meCam.visible = false;
        truck.visible = ch !== 0;
        truck.userData.gate.rotation.x = ch >= 9 ? 1.25 : 0;
        me.visible = ch >= 1;
        them.visible = ch >= 1;
        them.children[0].material.opacity = 1;
        puffs.forEach((pf) => { pf.visible = false; });
        drips.forEach((g) => { g.visible = false; });
        camera.fov = 55;

        // where everyone is, chapter by chapter
        place(me, -1.4, 0, -3.4, 0.5);
        place(them, -2.2, 0, -6.4, 0.5 + Math.PI);
        if (ch === 1) { me.visible = false; place(them, -6, 0, -14); }
        if (ch === 2 || ch === 3) { me.visible = false; place(them, -2.6, 0, -8.4, Math.PI * 0.2 + Math.sin(t * 0.3) * 0.3); }
        if (ch === 4) {
          // walking out to them, a step on every beat
          const wu = smooth(0, 1, u);
          place(me, lerp(-2.4, -3.2, wu), bob * 0.06, lerp(-4.6, -7.4, wu));
          place(them, -3.8, 0, -9.4);
          face(me, them);
          face(them, me);
          me.rotation.z = Math.sin(Math.PI * beats) * 0.05;
        }
        if (ch === 5) {
          // they drift back into the white; the ronin pushes on against the wind
          place(me, -3.2 - u * 0.6, bob * 0.05, -7.4 - u * 1.4);
          me.rotation.x = -0.15 * squall;
          place(them, lerp(-3.8, -6, u), 0, lerp(-9.4, -14, u));
          face(them, me);
          them.children[0].material.opacity = 1 - 0.75 * squall;
        }
        if (ch === 6 || ch === 7) {
          place(me, -1.6, 0, 1.6, -Math.PI / 2);
          place(them, 0.2, 0, 1.6, Math.PI / 2);
          if (ch === 6) {
            // a nod each bar, a shift of weight on the beat
            me.rotation.x = 0.06 * down;
            them.rotation.z = Math.sin(Math.PI * beats / 2) * 0.04;
          }
          if (ch === 7) {
            place(me, -2.2, 0, -0.6);
            place(them, -3.2, 0, -6.2);
            face(me, them);
            face(them, me);
            meCam.visible = true;
            kit.shoot3d(THREE, me, beats);
          }
        }
        if (ch === 8) {
          place(me, -4, 0.04, -14);
          place(them, -1.8, 0.04, -12.8);
          kit.dance3d(me, beats, 0);
          kit.dance3d(them, beats + 0.5, Math.PI);
        }
        if (ch >= 9) {
          // sitting on the tailgate, legs over the edge
          place(me, back.x - 0.35, 0.55, back.z);
          place(them, back.x + 0.45, 0.55, back.z - 0.2);
          me.scale.set(1, 0.8, 1);
          them.scale.set(1, 0.8, 1);
          me.rotation.z = Math.sin(Math.PI * beats / 2) * 0.04;
          them.rotation.z = -Math.sin(Math.PI * beats / 2) * 0.04;
          drips.forEach((g, i) => {
            const life = (beats / 2 + i / drips.length) % 1;
            g.visible = true;
            g.position.set(back.x - 0.9 + i * 0.25, 1.95 - life * 1.9, back.z + 0.5);
            g.material.opacity = 1 - life;
          });
        }
        // breath: a puff on every other beat
        if (ch >= 4 && ch <= 7) puffs.forEach((pf, n) => {
          const who = n ? them : me, ph = ((beats / 2 + n * 0.5) % 1);
          pf.visible = who.visible;
          tmp.set(0, 0, -1).applyAxisAngle(Y, who.rotation.y);
          pf.position.set(who.position.x + tmp.x * (0.3 + ph * 0.5), 1.45 + ph * 0.3, who.position.z + tmp.z * (0.3 + ph * 0.5));
          pf.material.opacity = 0.55 * (1 - ph);
          pf.scale.setScalar(0.3 + ph * 0.8);
        });

        // ---- the camera: a few framings per chapter, cut on the music ----
        const drift = Math.sin(t * 0.4) * 0.3, rise = Math.cos(t * 0.33) * 0.15;
        const pov = (from, at) => { camera.position.copy(from); look.copy(at); };
        if (ch === 0) {
          camera.position.set(Math.sin(t * 0.2) * 0.05, 1.6, 30.9 - u * 0.2);
          look.set(0, 1.6, 30);
        } else if (ch === 1) {
          if (rk === 0) { camera.position.set(9 + drift, 2.2 + rise, 9 - run.u); look.set(0, 1, -2); }
          else if (rk === 1) { camera.position.set(2.2 + drift * 0.3, 1.7, 1.4); look.set(0.6, 1.5, -1); camera.fov = 35; }
          else if (rk === 2) { camera.position.set(4.6, 4.5, 0.5 + drift); look.set(4.4, 6, -3); camera.fov = 40; }
          else { camera.position.set(-3 + drift, 0.3, 4); look.set(0, 0.8, -2); }
        } else if (ch === 2 || ch === 3) {
          // in the seat, the frost; the hat behind the glass; the shape out in the field
          if (rk === 0 || rk === 2) {
            pov(seat, tmp.copy(seat).addScaledVector(fwd, 10).setY(1.3 + Math.sin(t * 0.5) * 0.05));
            cab.visible = true;
            truck.visible = false;
            paintFrost(ch === 2 ? 0.05 + 0.03 * Math.sin(t) : smooth(0, 1, u));
            hands[1].position.y = -0.27 + beat * 0.01;
            // the wiper goes over on every second beat, labouring
            wiper.rotation.z = 0.12 + 1.5 * Math.abs(Math.sin(Math.PI * beats / 2)) * (ch === 2 ? 0.5 : 1);
          } else if (rk === 1) {
            // a detail: the fern frost itself, growing in the night, then melting back
            ferns.visible = true;
            const grow = ch === 2 ? smooth(0, 0.6, run.u) : 1 - smooth(0, 1, u);
            ferns.children.forEach((s) => { if (s.userData.at !== undefined) s.visible = s.userData.at < grow + 0.05; });
            camera.position.set(Math.sin(t * 0.3) * 0.15, 1.6 + Math.cos(t * 0.25) * 0.08, 30.75 - run.u * 0.15);
            look.set(Math.sin(t * 0.3) * 0.1, 1.6, 30);
          } else {
            camera.position.set(-6 + drift, 1.6, -12);
            look.set(-2.6, 1, -8.4);
            camera.fov = 40;
          }
        } else if (ch === 4) {
          if (rk === 0) { camera.position.set(4 + drift, 2.4, 2); look.set(-2.4, 1, -6); }
          else if (rk === 1) {
            // their own view, walking: bobbing on every step
            pov(tmp.copy(me.position).setY(1.55 + bob * 0.04), tmp2.copy(them.position).setY(1.3));
            me.visible = false;
          } else if (rk === 2) { camera.position.set(-4.6, 1.8, -10.6); look.copy(me.position).setY(1.2); camera.fov = 40; }
          else { camera.position.set(me.position.x + 1.2, 0.25, me.position.z + 0.5); look.set(me.position.x - 1, 0.6, me.position.z - 3); }
        } else if (ch === 5) {
          if (rk === 0 || rk === 2) {
            pov(tmp.copy(me.position).setY(1.5 + bob * 0.03 + Math.sin(t * 3) * 0.02), tmp2.copy(them.position).setY(1.2));
            me.visible = false;
          } else if (rk === 1) { camera.position.set(me.position.x + 2 + drift, 1.6, me.position.z + 3); look.copy(me.position).setY(1.2); }
          else { camera.position.set(-1, 6, 2); look.set(-4, 0, -10); }
        } else if (ch === 6) {
          // shot and reverse shot, close, and the two-shot
          if (rk === 0) { camera.position.set(-0.7 + drift * 0.3, 1.9, 9); look.set(-0.7, 1.1, 1.6); camera.fov = 30; }
          else if (rk === 1) { camera.position.set(1.4, 1.75, 3.6); look.set(-1.6, 1.3, 1.6); camera.fov = 32; }
          else if (rk === 2) { camera.position.set(-3, 1.75, 3.6); look.set(0.2, 1.3, 1.6); camera.fov = 32; }
          else { camera.position.set(-0.7, 0.4, 3.6 + drift * 0.2); look.set(-0.7, 1.4, 1.6); camera.fov = 42; }
        } else if (ch === 7) {
          // first light; the ronin raises the camera; through the viewfinder
          if (rk === 0) { camera.position.set(-6 + drift, 1.6, 4); look.set(-2.7, 1, -3.4); }
          else if (rk === 1) {
            pov(tmp.copy(me.position).setY(1.4), tmp2.copy(them.position).setY(1.2));
            me.visible = false;
            camera.fov = 32;
            finder.visible = true;
            flashPlane.material.opacity = 0.45 * Math.exp(-7 * ((beats / 4) % 1) * 4);
          } else if (rk === 2) { camera.position.set(-1.2, 1.5, 1.6); look.set(-2.2, 1.3, -0.6); camera.fov = 35; }
          else { camera.position.set(-20, 1, -26); look.set(-4, 2, -8); camera.fov = 45; }
        } else if (ch === 8) {
          // climax: orbiting the dancers, a spinning POV, low on the glittering ice
          const r5 = k % 5, c = tmp.set(-2.9, 1, -13.4);
          if (r5 === 0) { const a = t * 0.5; camera.position.set(c.x + Math.cos(a) * 7, 2 + down * 0.2, c.z + Math.sin(a) * 7); look.copy(c); }
          else if (r5 === 1) { camera.position.set(-4.8, 1.6, -11.4); look.set(-4, 1.2, -14); camera.fov = 38; }
          else if (r5 === 2) {
            // their own view while turning: the world spins, the other one flashes past
            const a = me.rotation.y;
            camera.position.set(me.position.x, 1.55 + me.position.y, me.position.z);
            look.set(me.position.x - Math.sin(a) * 5, 1.2, me.position.z - Math.cos(a) * 5);
            me.visible = false;
          } else if (r5 === 3) { camera.position.set(c.x + 3 + drift, 0.15, c.z + 2.5); look.set(c.x, 0.9, c.z - 1); camera.fov = 50; }
          else { const a = -t * 0.7; camera.position.set(c.x + Math.cos(a) * 3.2, 2.6, c.z + Math.sin(a) * 3.2); look.copy(c); camera.fov = 50; }
        } else if (ch === 9) {
          if (rk === 0 || rk === 2) { camera.position.set(lerp(-6, -9, u), lerp(3, 4, u), lerp(10, 12, u)); look.set(0, 0.8, 0); }
          else if (rk === 1) { camera.position.set(back.x + 0.2, 1.3, back.z + 3.2); look.set(back.x, 1.1, back.z); camera.fov = 35; }
          else {
            // their view from the tailgate: the melting field, the ice going bright
            camera.position.set(back.x, 1.45, back.z + 0.2);
            look.set(back.x + 2, 0.5, back.z + 10);
            me.visible = false;
          }
        } else {
          const cu = smooth(0, 1, u);
          camera.position.set(lerp(-9, -16, cu), lerp(4, 14, cu), lerp(12, 22, cu));
          look.set(0, 0.5, -2);
        }
        if (ch > 0 && ch !== 2 && ch !== 3) camera.position.y += down * 0.03;

        // a new phrase opens under frost that melts off the lens within the beat
        const into = f.pu * 16;
        lensFrost.material.opacity = ch > 0 ? 0.6 * Math.max(0, 1 - into / 0.9) : 0;

        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
