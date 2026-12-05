// Meridian — clarity and arrival: a choir lifting, the night giving out.
// STYLE: crisp faceted crystal geometry over a sea of dark rocks; clean light,
// no texture.
// STORY: an overnight drive across a plain of stone toward the coast. A line of
// orange shows at the edge of the world; the ronin pulls over, climbs a rock,
// and watches a crystal turn in the sky as dawn finds every edge. The choir
// lifts them; they take one picture as proof, sit in the full morning, and
// drive on into it.
//   0 night over the rocks (title)   1 alongside the SUV in the dark
//   2 the driver's seat, the tail lights, the road   3 the line on the horizon
//   4 pulling over, stepping out, the climb   5 dawn: the crystal turns, edges
//   6 the lift: arms up on the rock, rays opening   7 the picture: shoulder,
//     hands, viewfinder, shutter on the bar   8 full morning   9 driving on
const MARKS = [0, 0.05, 0.15, 0.26, 0.37, 0.48, 0.59, 0.7, 0.83, 0.93];
const HEAT = [0.3, 0.4, 0.45, 0.5, 0.5, 0.65, 0.85, 1, 0.55, 0.4];
const RUN = [8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

// a hand, palm down, fingers forward along -z; curl bends the fingers under (radians)
function hand(THREE, mat, curl = 0.3, side = 1) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.085), mat);
  g.add(palm);
  for (let n = 0; n < 4; n++) {
    const len = [0.048, 0.056, 0.053, 0.042][n];
    const k = new THREE.Group();
    k.position.set((n - 1.5) * 0.019 * side, 0, -0.042);
    k.rotation.x = -curl;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.017, len * 0.55), mat);
    a.position.z = -len * 0.27;
    const j = new THREE.Group();
    j.position.z = -len * 0.55;
    j.rotation.x = -curl * 1.3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.016, len * 0.5), mat);
    b.position.z = -len * 0.24;
    j.add(b);
    k.add(a, j);
    g.add(k);
  }
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.05), mat);
  th.position.set(-0.045 * side, -0.008, -0.02);
  th.rotation.set(-0.3, 0.6 * side, 0);
  g.add(th);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 10), new THREE.MeshLambertMaterial({ color: '#0b1218' }));
  cuff.rotation.x = Math.PI / 2;
  cuff.position.z = 0.19;
  g.add(cuff);
  return g;
}

export default {
  kind: '3d',
  look: { fg: '#eef5fa', accent: '#f08a3a', scrim: '#07121a' },
  style: { overlay: '', type: 'sans', kick: 0.6 },
  bloom: { strength: 0.45, radius: 0.5, threshold: 0.72 },
  acts: [
    act(1, 'Drive through the dark long enough and it thins.'),
    act(2, 'Hands on the wheel. Eyes on the far end of the road.'),
    act(3, 'There is a line where the night gives out.'),
    act(4, 'Pull over. Climb up where you can see it.'),
    act(5, 'Then everything finds its edges.'),
    act(6, 'Something lifts, and you lift with it.'),
    act(7, 'Stand still. Take one picture, as proof.'),
    act(8, 'Arrived. Clear all the way to the horizon.'),
    act(9, 'And the road keeps going, into the light.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#0b1626', 60, 520);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 2000);
    scene.add(camera);

    // the sky: a dome whose colours move from night to dawn
    const skyGeo = new THREE.SphereGeometry(900, 32, 16);
    const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const NIGHT_TOP = new THREE.Color('#03060d'), NIGHT_LOW = new THREE.Color('#0b1626');
    const DAWN_TOP = new THREE.Color('#17587d'), DAWN_LOW = new THREE.Color('#f39a4a'), DAWN_MID = new THREE.Color('#6f9bb3');
    const cTop = new THREE.Color(), cLow = new THREE.Color(), cMid = new THREE.Color(), cOut = new THREE.Color(), WARM = new THREE.Color('#c98a5e');
    let lastDawn = -1;

    const starPos = new Float32Array(800 * 3);
    for (let i = 0; i < 800; i++) {
      const a = rnd(i, 1) * TAU, e = 0.05 + rnd(i, 2) * 1.4;
      starPos.set([Math.cos(a) * Math.cos(e) * 800, Math.sin(e) * 800, Math.sin(a) * Math.cos(e) * 800], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#dfeaff', size: 2.2, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    const hemi = new THREE.HemisphereLight('#6f9bb3', '#05080c', 0.25);
    const sun = new THREE.DirectionalLight('#ffb070', 0.1);
    sun.position.set(0, 12, -100);
    scene.add(hemi, sun);

    // the plain: thousands of faceted stones to the horizon
    const N = 2200;
    const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#2b3d4c', flatShading: true }), N);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      let x = (rnd(i, 3) - 0.5) * 360;
      if (Math.abs(x) < 4.5) x += Math.sign(x || 1) * 5;
      const s = 0.4 + rnd(i, 4) ** 2 * 3.5;
      dummy.position.set(x, s * 0.25, 40 - rnd(i, 5) * 520);
      dummy.rotation.set(rnd(i, 6) * 3, rnd(i, 7) * 3, rnd(i, 8) * 3);
      dummy.scale.set(s, s * (0.5 + rnd(i, 9) * 0.6), s);
      dummy.updateMatrix();
      rocks.setMatrixAt(i, dummy.matrix);
    }
    scene.add(rocks);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshLambertMaterial({ color: '#141f29' }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -300;
    scene.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 900), new THREE.MeshLambertMaterial({ color: '#1d2832' }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, -400);
    scene.add(road);
    // the centre line, so speed shows
    const DASH = 160;
    const dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.15, 2.2), new THREE.MeshBasicMaterial({ color: '#c9d4dc' }), DASH);
    for (let i = 0; i < DASH; i++) {
      dummy.position.set(-0.4, 0.03, 40 - i * 5.5);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dashes.setMatrixAt(i, dummy.matrix);
    }
    scene.add(dashes);

    // the horizon: one orange line
    const line = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2.4), new THREE.MeshBasicMaterial({ color: '#f08a3a', transparent: true, fog: false }));
    line.position.set(0, 1, -560);
    scene.add(line);
    const dawnGlow = kit.glow(THREE, '#f08a3a', 260);
    dawnGlow.position.set(0, 4, -580);
    dawnGlow.scale.set(900, 120, 1);
    scene.add(dawnGlow);

    // the crystal: two facets turning against each other, edges drawn in light
    const crystal = new THREE.Group();
    const shellGeo = new THREE.OctahedronGeometry(1, 0);
    const shell = new THREE.Mesh(shellGeo, new THREE.MeshStandardMaterial({ color: '#bfe6ff', emissive: '#1b4a66', metalness: 0.4, roughness: 0.2, flatShading: true, transparent: true, opacity: 0.92 }));
    shell.scale.set(1, 1.7, 1);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(shellGeo), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true }));
    edges.scale.copy(shell.scale).multiplyScalar(1.002);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: '#ffd9a8' }));
    crystal.add(shell, edges, core);
    const halo = kit.glow(THREE, '#9fd4ff', 9);
    crystal.add(halo);
    // satellites: small facets that orbit it once the choir comes in
    const sats = [];
    for (let i = 0; i < 6; i++) {
      const sm = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), shell.material);
      crystal.add(sm);
      sats.push(sm);
    }
    crystal.position.set(0, 70, -420);
    crystal.scale.setScalar(14);
    scene.add(crystal);
    const rays = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const r = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 9), new THREE.MeshBasicMaterial({ color: '#ffe1b8', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      r.geometry.translate(0, 5.5, 0);
      r.rotation.z = (i / 14) * TAU;
      rays.add(r);
    }
    crystal.add(rays);

    const truck = kit.suv3d(THREE, { paint: 0x0c141c, glass: 0x23384a, head: 0xfff0d8 });
    scene.add(truck);
    const beams = kit.glow(THREE, '#fff0d8', 10);
    beams.scale.set(6, 3, 1);
    scene.add(beams);
    const ronin = kit.walker3d(THREE, 0x05080c);
    const perch = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.4, 7), new THREE.MeshLambertMaterial({ color: '#2b3d4c', flatShading: true }));
    perch.position.set(-1.8, 0.7, -155);
    scene.add(ronin, perch);

    // ---- first person kit, carried on the camera ----
    const skin = new THREE.MeshLambertMaterial({ color: '#8a6450', emissive: '#2a1810' });
    const shade = new THREE.MeshLambertMaterial({ color: '#0a1118' });
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.7), shade);
    dash.position.set(0.25, -0.42, -0.85);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.6), new THREE.MeshLambertMaterial({ color: '#0c141c' }));
    hood.position.set(0.25, -0.62, -2.1);
    const gauges = new THREE.Group();
    for (let n = 0; n < 2; n++) {
      const gg = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.045, 24), new THREE.MeshBasicMaterial({ color: '#f08a3a' }));
      gg.position.set(-0.06 + n * 0.12, -0.33, -0.5);
      gauges.add(gg);
    }
    const needle = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.035), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    needle.geometry.translate(0, 0.016, 0);
    needle.position.set(-0.06, -0.33, -0.499);
    gauges.add(needle);
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.6, 0.09), shade);
    pillarL.position.set(-0.78, 0.0, -0.95);
    pillarL.rotation.z = -0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.35;
    pillarR.rotation.z = 0.35;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.5), shade);
    roof.position.set(0.25, 0.42, -0.8);
    const mirrorBox = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.03), shade);
    mirrorBox.position.set(0.3, 0.26, -0.7);
    const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.065), new THREE.MeshBasicMaterial({ color: '#16283a' }));
    mirrorGlass.position.set(0.3, 0.26, -0.684);
    const wheel = new THREE.Group();
    wheel.position.set(0, -0.2, -0.5);
    wheel.rotation.x = -0.35;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 10, 40), new THREE.MeshLambertMaterial({ color: '#141b22' }));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), shade);
    hub.rotation.x = Math.PI / 2;
    wheel.add(rim, hub);
    for (const a of [0, Math.PI * 0.75, Math.PI * 1.25]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.015), shade);
      sp.position.set(Math.sin(a) * 0.09, -Math.cos(a) * 0.09, 0);
      sp.rotation.z = a;
      wheel.add(sp);
    }
    const wheelHands = [-1, 1].map((d) => {
      const hnd = hand(THREE, skin, 1.0, -d);
      hnd.position.set(d * 0.165, 0.1, 0.03);
      hnd.rotation.set(Math.PI / 2 - 0.3, 0, d * 0.9);
      wheel.add(hnd);
      return hnd;
    });
    const dashLight = new THREE.PointLight('#ffb070', 0.25, 1.2, 2);
    dashLight.position.set(0, -0.2, -0.3);
    cab.add(dash, hood, gauges, pillarL, pillarR, roof, mirrorBox, mirrorGlass, wheel, dashLight);
    camera.add(cab);

    // the camera in their hands, raised toward the crystal
    const rig = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.06), new THREE.MeshLambertMaterial({ color: '#39434d' }));
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.045), new THREE.MeshLambertMaterial({ color: '#1a2128' }));
    top.position.y = 0.058;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.07, 20), new THREE.MeshLambertMaterial({ color: '#0d1116' }));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, -0.005, -0.065);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 20), new THREE.MeshBasicMaterial({ color: '#bfe6ff' }));
    ring.position.set(0, -0.005, -0.1);
    const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.062), new THREE.MeshBasicMaterial({ color: '#6f9bb3' }));
    lcd.position.set(-0.012, -0.004, 0.0305);
    const lcdGem = new THREE.Mesh(new THREE.CircleGeometry(0.012, 4), new THREE.MeshBasicMaterial({ color: '#e6f4ff' }));
    lcdGem.scale.y = 1.6;
    lcdGem.position.set(-0.012, 0.004, 0.031);
    const lcdLine = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.006), new THREE.MeshBasicMaterial({ color: '#f39a4a' }));
    lcdLine.position.set(-0.012, -0.02, 0.031);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16), new THREE.MeshLambertMaterial({ color: '#8a96a2' }));
    dial.position.set(0.05, 0.05, 0);
    rig.add(lcd, lcdGem, lcdLine, dial);
    const camL = hand(THREE, skin, 1.1, 1);
    camL.position.set(-0.088, -0.005, -0.005);
    camL.rotation.set(0, 0, Math.PI / 2);
    const camR = hand(THREE, skin, 1.1, -1);
    camR.position.set(0.088, -0.005, -0.005);
    camR.rotation.set(0, 0, -Math.PI / 2);
    [camL, camR].forEach((hh) => { hh.children[hh.children.length - 1].visible = false; });
    const fill = new THREE.PointLight('#ffd2a8', 0.6, 0.8, 2);
    fill.position.set(0, 0.08, 0.22);
    rig.add(body, top, lens, ring, camL, camR, fill);
    camera.add(rig);

    // the viewfinder: black all round a 3:2 window, corner marks, a focus circle
    const vf = new THREE.Group();
    const blk = new THREE.MeshBasicMaterial({ color: '#000000', depthTest: false });
    const wW = 0.12, wH = 0.08;
    [[0, wH + 1, 4, 2], [0, -wH - 1, 4, 2], [-wW - 1, 0, 2, wH * 2], [wW + 1, 0, 2, wH * 2]].forEach(([x, y, sw, sh]) => {
      const q = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), blk);
      q.position.set(x, y, 0);
      q.renderOrder = 10;
      vf.add(q);
    });
    const wht = new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: 0.85 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.018, 0.0016), wht);
      a.position.set(sx * (wW - 0.012), sy * (wH - 0.004), 0.001);
      const b2 = new THREE.Mesh(new THREE.PlaneGeometry(0.0016, 0.018), wht);
      b2.position.set(sx * (wW - 0.004), sy * (wH - 0.012), 0.001);
      vf.add(a, b2);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.011, 0.0125, 32), wht.clone());
    focus.position.z = 0.001;
    const meter = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.004), new THREE.MeshBasicMaterial({ color: '#f08a3a', depthTest: false }));
    meter.position.set(0, -wH - 0.012, 0.001);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(wW * 2, wH * 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false }));
    fl.position.z = 0.002;
    fl.renderOrder = 12;
    vf.add(focus, meter, fl);
    vf.children.forEach((o) => { o.renderOrder ||= 11; });
    vf.position.z = -0.3;
    camera.add(vf);

    // a veil over the lens, for dips between angles and soft flashes
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 20;
    camera.add(veil);

    const look = new THREE.Vector3(), V = new THREE.Vector3();
    const PARK = -150, PERCH = new THREE.Vector3(-1.8, 1.4, PARK - 5);
    // where the truck is on the road, chapter by chapter
    const roadZ = (ch, u) => [lerp(50, 30, u), lerp(30, -30, u), lerp(-30, -95, u), lerp(-95, -140, u), lerp(-140, PARK, smooth(0, 0.35, u)), PARK, PARK, PARK, PARK, lerp(PARK, PARK - 140, smooth(0.1, 1, u))][ch];

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down: dn } = f;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
        const run = every(f, RUN[ch]);
        const fr = run.i, ru = run.u, k = fr;
        const bob = bounce(f);

        // how far into the dawn we are
        const dawn = [0, 0.03, lerp(0.05, 0.15, u), lerp(0.15, 0.35, u), lerp(0.35, 0.5, u), lerp(0.5, 0.85, smooth(0, 1, u)), 0.88, 0.92, 1, 1][ch];
        if (Math.abs(dawn - lastDawn) > 0.002) {
          lastDawn = dawn;
          const sc = skyGeo.attributes.position;
          cTop.copy(NIGHT_TOP).lerp(DAWN_TOP, dawn);
          for (let i = 0; i < sc.count; i++) {
            const y = sc.getY(i) / 900;
            cLow.copy(NIGHT_LOW).lerp(DAWN_LOW, dawn);
            cMid.copy(NIGHT_LOW).lerp(DAWN_MID, dawn);
            if (y < 0) cOut.copy(cLow);
            else if (y < 0.15) cOut.copy(cLow).lerp(cMid, y / 0.15);
            else cOut.copy(cMid).lerp(cTop, smooth(0.15, 0.7, y));
            skyCol.set([cOut.r, cOut.g, cOut.b], i * 3);
          }
          skyGeo.attributes.color.needsUpdate = true;
        }
        scene.fog.color.copy(NIGHT_LOW).lerp(WARM, dawn * 0.8);
        stars.material.opacity = (1 - smooth(0.1, 0.6, dawn)) * (0.7 + 0.3 * beat);
        stars.material.size = 2.2 + 1.2 * beat * (1 - dawn);
        line.material.opacity = 0.15 + 0.85 * smooth(0.02, 0.4, dawn);
        line.scale.y = 0.6 + dawn * 1.2 + 0.5 * dn * heat;
        dawnGlow.material.opacity = smooth(0.05, 0.6, dawn) * (0.6 + 0.2 * dn) + (0.1 + 0.15 * beat) * (1 - dawn); // a pulse at the edge of the world
        sun.intensity = 0.1 + 2.2 * dawn + 0.3 * dn * heat;
        hemi.intensity = 0.25 + 1.0 * dawn + 0.15 * beat * heat;

        // the crystal climbs into view and turns, faster as the choir lifts; it pulses on the beat
        crystal.visible = ch === 0 || ch >= 3;
        crystal.rotation.y = t * (0.15 + 0.25 * dawn) + (ch >= 6 ? Math.floor(bar) * 0.08 : 0);
        crystal.rotation.x = 0.3 * Math.sin(t * 0.2);
        core.rotation.y = -t * 0.8;
        shell.material.emissiveIntensity = 0.4 + 1.2 * dawn + 0.6 * beat * heat;
        edges.material.opacity = 0.3 + 0.7 * dawn;
        halo.material.opacity = 0.2 + 0.6 * dawn + 0.2 * dn;
        const lift = ch === 6 ? smooth(0, 1, u) : ch >= 7 ? 1 : 0;
        crystal.scale.setScalar((ch === 0 ? 8 : 10 + 6 * dawn) * (1 + 0.04 * beat * heat));
        crystal.position.y = ch === 0 ? 90 : 55 + 20 * dawn + 8 * lift;
        sats.forEach((sm, i) => {
          sm.visible = lift > 0;
          const a = t * 0.6 + (i / 6) * TAU, r = 1.6 + 0.8 * lift + 0.3 * beat;
          sm.position.set(Math.cos(a) * r, Math.sin(a * 2 + i) * 0.6, Math.sin(a) * r);
          sm.rotation.y = t * 2;
        });
        rays.visible = ch >= 6;
        rays.rotation.z = t * 0.05 + (ch >= 6 ? Math.floor(bar / 4) * 0.1 : 0);
        rays.children.forEach((r, i) => {
          r.material.opacity = (0.15 + 0.15 * Math.sin(t + i)) * (ch === 6 ? smooth(0, 1, u) : 1) + 0.15 * dn * heat;
          r.scale.y = 1 + 0.3 * dn * heat;
        });

        // the SUV on the road
        const z = roadZ(ch, u);
        truck.position.set(0.8, 0, z);
        truck.rotation.y = 0;
        const driving = ch <= 3 || (ch === 4 && u < 0.35) || ch === 9;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 9 : 0; });
        truck.position.y = driving ? (1 - bob) * 0.02 : 0;
        truck.userData.gate.rotation.x = ch >= 5 && ch <= 8 ? 1.1 : ch === 4 ? 1.1 * smooth(0.4, 0.6, u) : 0;
        beams.visible = driving && dawn < 0.6;
        beams.position.set(0.8, 1, z - 5);
        beams.material.opacity = (0.5 + 0.2 * beat) * (1 - dawn);

        // the ronin: out at the side of the road, up onto the rock, then back in for the drive on
        ronin.visible = ch >= 4 && ch <= 8;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (ch === 4) {
          const w = smooth(0.4, 0.95, u);
          ronin.visible = u > 0.38;
          ronin.position.set(lerp(-0.6, PERCH.x, w), w > 0.85 ? 1.4 * smooth(0.85, 1, w) : (1 - bob) * 0.06, lerp(PARK + 0.4, PERCH.z, w));
          ronin.rotation.set(0, Math.atan2(-(PERCH.x + 0.6), -(PERCH.z - PARK)) + Math.PI, Math.sin(bar * Math.PI) * 0.05);
        } else if (ch >= 5) {
          ronin.position.copy(PERCH);
          if (ch === 6) kit.dance3d(ronin, bar, 0); // the lift: swaying, hopping on the beat
          if (ch === 8) ronin.scale.set(1, 0.62, 1); // sitting on the rock
          if (ch === 5) ronin.position.y += (1 - bob) * 0.02;
        }
        let flash = 0;
        if (ch === 7) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = ch === 7;

        // ---------- the framings ----------
        let fov = 50, fp = null, push = 1;
        const T = truck.position;
        if (ch === 0) {
          if (k % 2 === 0) { camera.position.set(0, 6, lerp(40, 30, u)); look.set(0, lerp(220, 14, smooth(0, 1, ru)), -400); push = 0; } // down from the stars to the road
          else { fov = 45; camera.position.set(-3.5, 1.2, T.z - 16); look.set(T.x, 1, T.z); push = 0.5; } // the lamps coming at us out of the dark
        }
        if (ch === 1) {
          const c = k % 4;
          if (c === 0) { fov = 42; camera.position.set(-9, 1.4, T.z + lerp(1, -1, ru)); look.set(T.x, 1, T.z - 1.5); }
          if (c === 1) { fov = 45; camera.position.set(-1.5, 0.6, T.z - 14 + ru * 4); look.set(T.x, 1, T.z); push = 0; } // headlights coming at us
          if (c === 2) { fov = 50; camera.position.set(6, 14, T.z + 12); look.set(T.x, 0, T.z - 10); }
          if (c === 3) { fov = 40; camera.position.set(4.5, 2.5, T.z - 10 + ru * 3); look.set(T.x, 1, T.z); push = 0; } // three-quarter front, the lamps on us
        }
        if (ch === 2) {
          const c = k % 3;
          if (c === 0) fp = 'cab';
          if (c === 1) { fov = 40; camera.position.set(T.x - 0.4, 1.6, T.z + 9); look.set(T.x, 1.2, T.z - 40); push = 0; } // the tail lights, the dark ahead
          if (c === 2) { fov = 46; camera.position.set(-6, 3, T.z - 4); look.set(T.x, 1, T.z); }
        }
        if (ch === 3) {
          const c = k % 3;
          if (c === 0) { fov = 32; camera.position.set(-14 + ru * 3, 0.8, T.z - 30); look.set(0, 1, -560); } // low over the stones to the line
          if (c === 1) fp = 'cab';
          if (c === 2) { fov = 50; camera.position.set(4, 4, T.z + 8); look.set(0, 8, -500); }
        }
        if (ch === 4) {
          const c = k % 3, R = ronin.position;
          if (u < 0.38) { fov = 44; camera.position.set(-6, 1.6, PARK + 6); look.set(T.x, 1, T.z); } // pulling up
          else if (c === 0) { fov = 46; camera.position.set(R.x - 4, 1.8, R.z + 5); look.set(R.x, R.y + 1, R.z); }
          else if (c === 1) { fov = 36; camera.position.set(T.x + 2.5, 1.6, T.z + 6); look.set(T.x, 1.6, T.z + 2.2); } // the gate lifting
          else { fov = 60; camera.position.set(R.x, R.y + 1.55, R.z); look.set(PERCH.x, 1, PERCH.z - 6); ronin.visible = false; } // their own way up the rock
        }
        if (ch === 5) {
          const c = k % 4;
          if (c === 0) { fov = 50; camera.position.set(lerp(14, 10, ru), lerp(9, 7, ru), PARK + 22); look.set(0, 22 + 10 * ru, -420); }
          if (c === 1) { fov = 8; camera.position.set(-1.8, 3, PARK - 5); look.copy(crystal.position); push = 0; } // close on the crystal turning
          if (c === 2) { fov = 40; camera.position.set(-1.4, 0.6, PARK + 5); look.set(-1.8, 3, PARK - 20); } // the ronin against the sky, from below
          if (c === 3) { fov = 34; camera.position.set(-12, 1.2, PARK - 20); look.set(-30, 0.5, PARK - 60); } // rocks catching the light
        }
        if (ch === 6) {
          const c = k % 4;
          if (c === 0) { fov = 40; camera.position.set(-1.0, 0.7, PARK + 4); look.set(-1.8, 3.2, PARK - 20); }
          if (c === 1) { fov = 12; camera.position.set(-1.8, 3, PARK - 5); look.copy(crystal.position); push = 0; }
          if (c === 2) { const a = t * 0.3; fov = 46; camera.position.set(PERCH.x + Math.cos(a) * 5, 2.4, PERCH.z + Math.sin(a) * 5); look.set(PERCH.x, 2.4, PERCH.z); push = 0; } // circling the dancer
          if (c === 3) { fov = 55; camera.position.set(-1.8, 9 - 3 * ru, PARK + 14); look.set(0, 40, -420); }
        }
        if (ch === 7) {
          const c = k % 4;
          if (c === 0) { fov = 44; camera.position.set(-1.5, 1.2, PARK + 4.5); look.set(-1.9, lerp(2.6, 9, smooth(0, 1, ru)), lerp(PARK - 10, PARK - 40, ru)); push = 0; }
          if (c === 1) fp = 'raise';
          if (c === 2) fp = 'finder';
          if (c === 3) { fov = 50; camera.position.set(-6, 2.5, PARK - 2); look.set(-1.8, 2.6, PARK - 5); }
        }
        if (ch === 8) {
          const c = k % 3;
          if (c === 0) { fov = 55; camera.position.set(-2.2 + 3 * ru, 2.4 + 4 * ru, lerp(PARK + 16, PARK + 22, u)); look.set(0, 20, -420); push = 0; } // craning up
          if (c === 1) { fov = 34; camera.position.set(-6, 2.2, PARK - 1); look.set(-1.8, 1.8, PARK - 5); } // close, sitting, the light on them
          if (c === 2) { fov = 55; camera.position.set(0.8, 2.9, PARK + 3.2); look.set(lerp(-14, 8, ru), 3 + 4 * ru, PARK - 40); push = 0; } // from the roof rack, panning across // from the open tailgate, out past the rock
        }
        if (ch === 9) {
          const c = k % 3;
          if (c === 0) { fov = 50; camera.position.set(0, 20 - 4 * ru, T.z + 30); look.set(0, 0, T.z - 40); }
          if (c === 1) fp = 'cab';
          if (c === 2) { fov = 42; camera.position.set(-8, 1.4, T.z + lerp(2, -2, ru)); look.set(T.x, 1, T.z); push = 0; }
        }

        // first person rigs
        camera.fov = fov;
        cab.visible = fp === 'cab';
        rig.visible = fp === 'raise';
        vf.visible = fp === 'finder';
        truck.visible = fp !== 'cab';
        if (fp === 'cab') {
          camera.fov = 62;
          camera.position.set(T.x - 0.38 + Math.sin(t * 7) * 0.004, 1.5 + (1 - bob) * 0.012, T.z + 0.1);
          look.set(T.x - 0.38 + Math.sin(t * 0.3) * 0.6, 0.4 + 6 * dawn, T.z - 60);
          wheel.rotation.z = Math.sin(t * 0.3) * 0.08;
          needle.rotation.z = -0.6 + 0.1 * beat + 0.05 * Math.sin(t * 2);
          mirrorGlass.material.color.set('#16283a').lerp(cOut.set('#f08a3a'), 0.1 * beat + 0.3 * dawn);
          wheelHands.forEach((hh, i) => { hh.position.y = 0.1 + (i ? 1 - bob : bob) * 0.006; }); // tapping along
        }
        if (fp === 'raise' || fp === 'finder') {
          ronin.visible = false;
          const lift2 = smooth(0, 0.6, ru);
          camera.fov = 50;
          camera.position.set(-1.8, 2.95, PARK - 5.2);
          look.set(lerp(-1.4, 0, fp === 'raise' ? lift2 : 1), lerp(8, 73, fp === 'raise' ? lift2 * 0.6 : 1), lerp(PARK - 40, -420, fp === 'raise' ? lift2 * 0.6 : 1));
          rig.position.set(0.0, lerp(-0.2, -0.1, lift2), -0.46);
          rig.rotation.x = lerp(-0.4, 0.22, lift2);
          fl.material.opacity = fp === 'finder' ? 0.5 * dn : 0; // the shutter, on the bar
          focus.material.opacity = fp === 'finder' ? 0.5 + 0.4 * beat : 0;
          focus.scale.setScalar(1 + 0.4 * (1 - beat));
          push = 0;
        }
        if (!fp) {
          camera.position.x += Math.sin(t * 0.37) * 0.15;
          camera.position.y += Math.sin(t * 0.29) * 0.08 + (1 - bob) * 0.03 * heat;
        }
        V.subVectors(look, camera.position).normalize();
        camera.position.addScaledVector(V, ru * (1 + 2 * heat) * push);
        camera.fov *= 1 - 0.02 * beat * heat;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        hemi.intensity += flash * 0.6;

        // the veil: a quick dip in from black on each new angle (dawn grey later), soft light on new phrases
        const since = bar - fr * RUN[ch];
        let dip = ch > 0 ? Math.exp(-6 * since) * 0.8 : 0;
        if (ch > 0 && u < 0.03) dip = Math.max(dip, 1 - smooth(0, 0.03, u));
        let white = 0;
        if (f.pu * 16 < 1 && heat > 0.6) white = 0.3 * dn * heat;
        if (white > dip) { veil.material.color.set('#fff4e6'); veil.material.opacity = Math.min(0.5, white); }
        else { veil.material.color.set('#000000'); veil.material.opacity = dip; }
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
