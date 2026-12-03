// Meridian — clarity and arrival: a choir lifting, the night giving out.
// STYLE: crisp faceted crystal geometry over a sea of dark rocks; clean light,
// no texture.
// STORY: an overnight drive across a plain of stone toward the coast. Dawn
// breaks along one orange line, a crystal turns in the sky, and the ronin
// steps out of the SUV to photograph it.
//   0 night over the rocks (title)       1 alongside the SUV in the dark
//   2 the driver's seat: hands on the wheel, the line glowing through the glass
//   3 dawn: the crystal turns, everything gets edges
//   4 out of the SUV, a photograph: over the shoulder, then their own hands raising
//     the camera, then the viewfinder itself      5 wide, full morning, light fanning from the crystal
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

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
  style: { overlay: '', type: 'sans' },
  bloom: { strength: 0.45, radius: 0.5, threshold: 0.72 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Drive through the dark long enough and it thins.' },
    { at: 0.32, until: 0.47, text: 'There is a line where the night gives out.' },
    { at: 0.48, until: 0.63, text: 'Then everything finds its edges.' },
    { at: 0.64, until: 0.81, text: 'Stand still. Take one picture, as proof.' },
    { at: 0.84, until: 0.97, text: 'Arrived. Clear all the way to the horizon.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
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

    const starPos = new Float32Array(800 * 3);
    for (let i = 0; i < 800; i++) {
      const a = rnd(i, 1) * TAU, e = 0.05 + rnd(i, 2) * 1.4;
      starPos.set([Math.cos(a) * Math.cos(e) * 800, Math.sin(e) * 800, Math.sin(a) * Math.cos(e) * 800], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#dfeaff', size: 2.2, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    // light from the east, which comes up with the dawn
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
    const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 600), new THREE.MeshLambertMaterial({ color: '#1d2832' }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, -260);
    scene.add(road);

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
    crystal.position.set(0, 70, -420);
    crystal.scale.setScalar(14);
    scene.add(crystal);
    // rays fanning out at full morning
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
    const ronin = kit.walker3d(THREE, 0x05080c);
    // a flat-topped stone to stand on, so the ronin stands against the sky
    const perch = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 1.4, 7), new THREE.MeshLambertMaterial({ color: '#2b3d4c', flatShading: true }));
    perch.position.set(-1.8, 0.7, -155);
    scene.add(ronin, perch);
    // ---- first person kit, carried on the camera ----
    const skin = new THREE.MeshLambertMaterial({ color: '#8a6450', emissive: '#2a1810' });
    const shade = new THREE.MeshLambertMaterial({ color: '#0a1118' });
    // the cab: dash, hood, pillars, mirror, the wheel and two hands on it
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
    // hands at ten and two, fingers wrapping the rim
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
    // its back screen already shows the crystal: that is how you know it is a camera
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
    [camL, camR].forEach((hh) => { hh.children[hh.children.length - 1].visible = false; }); // no sleeves this close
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

    const look = new THREE.Vector3(), c = new THREE.Color();
    const PARK = -150;

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // how far into the dawn we are
        const dawn = [0, 0.04, lerp(0.08, 0.3, u), lerp(0.4, 0.85, smooth(0, 1, u)), 0.9, 1][shot];
        const sc = skyGeo.attributes.position;
        for (let i = 0; i < sc.count; i++) {
          const y = sc.getY(i) / 900;
          const top = c.copy(NIGHT_TOP).lerp(DAWN_TOP, dawn);
          const low = new THREE.Color().copy(NIGHT_LOW).lerp(DAWN_LOW, dawn);
          const mid = new THREE.Color().copy(NIGHT_LOW).lerp(DAWN_MID, dawn);
          const col = y < 0 ? low : y < 0.15 ? low.lerp(mid, y / 0.15) : mid.lerp(top, smooth(0.15, 0.7, y));
          skyCol.set([col.r, col.g, col.b], i * 3);
        }
        skyGeo.attributes.color.needsUpdate = true;
        scene.fog.color.copy(NIGHT_LOW).lerp(new THREE.Color('#c98a5e'), dawn * 0.8);
        stars.material.opacity = 1 - smooth(0.1, 0.6, dawn);
        line.material.opacity = 0.15 + 0.85 * smooth(0.02, 0.4, dawn);
        line.scale.y = 0.6 + dawn * 1.2;
        dawnGlow.material.opacity = smooth(0.05, 0.6, dawn) * 0.7;
        sun.intensity = 0.1 + 2.2 * dawn;
        hemi.intensity = 0.25 + 1.0 * dawn;

        // the crystal climbs into view and turns, a little faster as the choir lifts
        crystal.visible = shot >= 2 || shot === 0;
        crystal.rotation.y = t * (0.15 + 0.25 * dawn);
        crystal.rotation.x = 0.3 * Math.sin(t * 0.2);
        core.rotation.y = -t * 0.8;
        shell.material.emissiveIntensity = 0.4 + 1.2 * dawn + 0.4 * beat;
        edges.material.opacity = 0.3 + 0.7 * dawn;
        halo.material.opacity = 0.2 + 0.6 * dawn;
        crystal.scale.setScalar(shot === 0 ? 8 : 10 + 6 * dawn);
        crystal.position.y = shot === 0 ? 90 : 55 + 20 * dawn;
        rays.visible = shot === 5;
        rays.rotation.z = t * 0.05;
        rays.children.forEach((r, i) => { r.material.opacity = (0.15 + 0.15 * Math.sin(t + i)) * (shot === 5 ? smooth(0, 0.4, u) : 0); });

        // the SUV: driving through the night, then parked at the edge of the morning
        let z = PARK;
        if (shot === 1) z = lerp(-20, -70, u);
        if (shot === 2) z = lerp(-95, -140, u);
        truck.position.set(0.8, 0, z);
        truck.rotation.y = 0;
        const driving = shot === 1 || shot === 2;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 9 : 0; });
        truck.position.y = driving ? beat * 0.02 : 0;
        truck.userData.gate.rotation.x = shot >= 4 ? 1.1 : 0;

        ronin.visible = shot >= 4;
        ronin.position.set(-1.8, 1.4, PARK - 5);
        ronin.rotation.set(0, 0, 0);
        let flash = 0;
        if (shot >= 4) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = shot === 4;
        if (shot !== 4) flash = 0;
        hemi.intensity += flash * 0.8;

        camera.fov = [50, 42, 38, 50, 44, 55][shot];
        const T = truck.position;
        if (shot === 0) { camera.position.set(0, 6, lerp(40, 30, u)); look.set(0, 14, -400); }
        if (shot === 1) { camera.position.set(-9, 1.4, T.z + lerp(1, -1, u)); look.set(T.x, 1, T.z - 1.5); }
        if (shot === 2) { camera.position.set(3 + Math.sin(t * 0.4) * 0.2, 2.2, T.z + 17); look.set(0, 3, T.z - 60); }
        if (shot === 3) { camera.position.set(lerp(14, 10, u), lerp(9, 7, u), PARK + 22); look.set(0, 22 + 10 * u, -420); }
        if (shot === 4) camera.position.set(-1.5 + px * 0.2, 1.2, PARK + 4.5);
        if (shot === 5) { camera.position.set(-2.2, 2.4, lerp(PARK + 16, PARK + 22, u)); look.set(0, 20, -420); }
        if (shot === 4) {
          // over the shoulder, tilting up from the ronin to the crystal
          look.set(-1.9, lerp(2.6, 9, smooth(0.1, 0.8, u)), lerp(PARK - 10, PARK - 40, smooth(0.1, 0.8, u)));
        }
        // first person: the driver's seat, then their own hands and the viewfinder
        const drive = shot === 2, raise = shot === 4 && u >= 0.4 && u < 0.62, finder = shot === 4 && u >= 0.62;
        cab.visible = drive;
        rig.visible = raise;
        vf.visible = finder;
        if (drive) {
          truck.visible = false;
          camera.fov = 62;
          camera.position.set(T.x - 0.38 + Math.sin(t * 7) * 0.004, 1.5 + beat * 0.01, T.z + 0.1);
          look.set(T.x - 0.38 + Math.sin(t * 0.3) * 0.6, 0.4, T.z - 60);
          wheel.rotation.z = Math.sin(t * 0.3) * 0.08;
          mirrorGlass.material.color.set('#16283a').lerp(new THREE.Color('#f08a3a'), 0.1 * beat);
        } else truck.visible = true;
        if (raise || finder) {
          ronin.visible = false;
          const lift = smooth(0, 1, (u - 0.4) / 0.22);
          camera.fov = 50;
          camera.position.set(-1.8, 2.95, PARK - 5.2);
          look.set(lerp(-1.4, 0, raise ? lift : 1), lerp(8, 73, raise ? lift * 0.6 : 1), lerp(PARK - 40, -420, raise ? lift * 0.6 : 1));
          rig.position.set(0.0, lerp(-0.2, -0.1, lift), -0.46);
          rig.rotation.x = lerp(-0.4, 0.22, lift);
          // the shutter goes once, near the end
          fl.material.opacity = finder ? Math.max(0, 1 - Math.abs(u - 0.78) * 30) : 0;
          focus.material.opacity = finder ? 0.5 + 0.4 * Math.sin(t * 6) : 0;
          hemi.intensity += finder ? fl.material.opacity * 0.8 : 0;
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
