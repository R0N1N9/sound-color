// The High Road — Broken Bells. Letting go of a fight without winning it:
// grown-up, rueful, steady, the road climbing away from what was lost.
// STYLE: retro-futurist chrome and sunset: an elevated highway on pillars,
// banded chrome peaks, a faceted pink sun; the road's neon edges pulse on
// the beat and flare on each bar.
// STORY: the ronin walks out of town to the SUV and drives off past the last
// lights. At the fork the old road back into the noise pulls at them; they
// sit there idling, then take the one that climbs. Halfway up they pull over
// and photograph the chrome peaks. The city shrinks behind them, the climb
// steepens and quickens, and they come over the top into the sun; at the
// end they sit up on the roof rack, facing it.
//   0 the town, the sun far up the mountain (title)   1 walking out to the SUV
//   2 leaving town                                     3 the fork: idling, the old road calling
//   4 taking the road that climbs                      5 pulled over: a photograph of the peaks
//   6 the city small below                             7 the climb quickens
//   8 over the top into the sun (climax)               9 sitting on the roof, facing it
const MARKS = [0, 0.05, 0.14, 0.24, 0.33, 0.43, 0.52, 0.61, 0.71, 0.85];
const STEP = [16, 8, 8, 8, 8, 8, 8, 4, 4, 8]; // beats per framing, chapter by chapter

export default {
  kind: '3d',
  look: { fg: '#fbe9ee', accent: '#e47a98', scrim: '#1a0d14' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'caps', kick: 0.7 },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.74 },
  acts: [
    { at: 0.05, until: 0.135, text: 'You can leave without slamming the door.' },
    { at: 0.14, until: 0.235, text: 'Out past the last lights of town.' },
    { at: 0.24, until: 0.325, text: 'At the fork, the old road calls you back.' },
    { at: 0.33, until: 0.425, text: 'Take the other one. The one that climbs.' },
    { at: 0.43, until: 0.515, text: 'It is slower up here. Quieter, too.' },
    { at: 0.52, until: 0.605, text: 'What you lost looks small from here.' },
    { at: 0.61, until: 0.705, text: 'So does the anger. Keep climbing.' },
    { at: 0.71, until: 0.845, text: 'Over the top, into the light.' },
    { at: 0.85, until: 0.97, text: 'Slower this way. Also yours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU, every, clamp } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#7a3f55', 140, 950);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 3000);
    scene.add(camera);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    // sky: pink at the horizon, dusk overhead
    const skyGeo = new THREE.SphereGeometry(1400, 32, 16);
    const skyCol = [], c = new THREE.Color();
    const LOW = new THREE.Color('#f0a0b4'), MID = new THREE.Color('#9d4462'), TOP = new THREE.Color('#122120');
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      const y = skyGeo.attributes.position.getY(i) / 1400;
      c.copy(LOW).lerp(MID, smooth(0, 0.25, y)).lerp(TOP, smooth(0.25, 0.8, y));
      skyCol.push(c.r, c.g, c.b);
    }
    skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(skyCol, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));

    // the faceted sun
    scene.add(new THREE.HemisphereLight('#f6c4cf', '#2a1420', 0.7));
    const key = new THREE.DirectionalLight('#ffffff', 1.4);
    key.position.set(-300, 200, 400);
    scene.add(key);
    const sun = new THREE.Mesh(new THREE.IcosahedronGeometry(48, 1), new THREE.MeshLambertMaterial({ color: '#e46a8c', emissive: '#6a2238', flatShading: true, fog: false }));
    sun.position.set(0, 120, -720);
    const sunGlow = kit.glow(THREE, '#ff9fb6', 330);
    sunGlow.position.copy(sun.position).add(V(0, 0, -20));
    scene.add(sun, sunGlow);

    // chrome peaks: banded like a mirror catching sky and ground
    const BANDS = [[0, '#122120'], [0.42, '#748888'], [0.5, '#1c2b2a'], [0.62, '#cea6aa'], [0.85, '#fff4f6'], [1, '#ffffff']];
    const band = (f) => {
      for (let i = 1; i < BANDS.length; i++) if (f <= BANDS[i][0]) return c.set(BANDS[i - 1][1]).lerp(new THREE.Color(BANDS[i][1]), (f - BANDS[i - 1][0]) / (BANDS[i][0] - BANDS[i - 1][0]));
      return c.set('#ffffff');
    };
    for (let i = 0; i < 26; i++) {
      const hgt = 90 + rnd(i, 2) * 170, rad = 70 + rnd(i, 3) * 90;
      const g = new THREE.ConeGeometry(rad, hgt, 5 + (i % 3), 4).toNonIndexed();
      const col = [];
      for (let k = 0; k < g.attributes.position.count; k++) { band((g.attributes.position.getY(k) + hgt / 2) / hgt); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }));
      const a = -Math.PI / 2 + (rnd(i, 4) - 0.5) * 2.4, d = 480 + rnd(i, 5) * 300;
      m.position.set(Math.cos(a) * d, hgt / 2 - 4, Math.sin(a) * d - 200);
      m.rotation.y = rnd(i, 6) * TAU;
      scene.add(m);
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: '#2a1a24' }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.2;
    scene.add(ground);

    // the roads: a shared stretch out of town, then one down into the city, one up
    const high = new THREE.CatmullRomCurve3([V(0, 0.3, 60), V(0, 0.3, -20), V(0, 0.3, -80), V(14, 6, -130), V(34, 16, -170), V(12, 28, -212), V(-26, 40, -246), V(-12, 54, -286), V(22, 68, -324), V(8, 82, -362)]);
    const low = new THREE.CatmullRomCurve3([V(0, 0.3, -80), V(-16, 0.3, -125), V(-55, 0.3, -165), V(-100, 0.3, -205), V(-130, 0.3, -250)]);
    const UP = V(0, 1, 0);
    const edgeMat = new THREE.LineBasicMaterial({ color: '#ff7aa0' }), EDGE = new THREE.Color('#ff7aa0'), HOT = new THREE.Color('#fff0f6');
    const ribbon = (curve, width, n) => {
      const pos = [], edgeL = [], edgeR = [];
      for (let k = 0; k <= n; k++) {
        const s = k / n, P = curve.getPointAt(s), T = curve.getTangentAt(s), S = T.clone().cross(UP).normalize().multiplyScalar(width / 2);
        pos.push(P.x - S.x, P.y, P.z - S.z, P.x + S.x, P.y, P.z + S.z);
        edgeL.push(P.x - S.x, P.y + 0.06, P.z - S.z);
        edgeR.push(P.x + S.x, P.y + 0.06, P.z + S.z);
      }
      const idx = [];
      for (let k = 0; k < n; k++) idx.push(2 * k, 2 * k + 1, 2 * k + 2, 2 * k + 1, 2 * k + 3, 2 * k + 2);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#1a2524', side: THREE.DoubleSide })));
      for (const e of [edgeL, edgeR]) {
        const lg = new THREE.BufferGeometry();
        lg.setAttribute('position', new THREE.Float32BufferAttribute(e, 3));
        grp.add(new THREE.Line(lg, edgeMat));
      }
      // chrome pillars under the raised part
      for (let k = 0; k <= n; k += 6) {
        const P = curve.getPointAt(k / n);
        if (P.y < 2) continue;
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, P.y, 6), new THREE.MeshLambertMaterial({ color: '#b8c4c4', flatShading: true }));
        pil.position.set(P.x, P.y / 2, P.z);
        grp.add(pil);
      }
      scene.add(grp);
    };
    ribbon(high, 7, 240);
    ribbon(low, 7, 80);

    // the town at the start and the city at the end of the low road
    const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#3a2433' }), 160);
    const lights = [], d = new THREE.Object3D();
    for (let i = 0; i < 160; i++) {
      const city = i >= 60, side = rnd(i, 1) < 0.5 ? -1 : 1;
      const x = city ? -130 + (rnd(i, 2) - 0.5) * 120 : side * (12 + rnd(i, 2) * 50);
      const z = city ? -260 + (rnd(i, 3) - 0.5) * 110 : 20 + rnd(i, 3) * 70;
      const w = 5 + rnd(i, 4) * 8, h = city ? 10 + rnd(i, 5) * 45 : 4 + rnd(i, 5) * 10;
      d.position.set(x, h / 2, z);
      d.scale.set(w, h, w);
      d.updateMatrix();
      towers.setMatrixAt(i, d.matrix);
      for (let k = 0; k < (city ? 7 : 3); k++) lights.push(x + (rnd(i, 10 + k) - 0.5) * w, rnd(i, 20 + k) * h, z + w / 2 + 0.2);
    }
    scene.add(towers);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
    const windows = new THREE.Points(lg, new THREE.PointsMaterial({ color: '#ffd2dc', size: 1.4, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(windows);

    const truck = kit.suv3d(THREE, { paint: 0x1a1016, glass: 0x5a3a48, head: 0xfff0f4 });
    const ronin = kit.walker3d(THREE, 0x120a0e);
    scene.add(truck, ronin);
    // the driver's seat, seen through the ronin's own eyes: wheel, hands, dash, pillars
    const cab = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: '#140c10', fog: false });
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 28), dark);
    wheel.position.set(-0.08, -0.36, -0.6);
    wheel.rotation.x = -0.5;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.5), dark);
    dash.position.set(0.3, -0.46, -0.75);
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), new THREE.MeshBasicMaterial({ color: '#ff7aa0', fog: false }));
    gauge.position.set(-0.08, -0.37, -0.68);
    gauge.rotation.x = -0.6;
    cab.add(wheel, dash, gauge);
    for (const sx of [-1, 1]) {
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), dark);
      hand.position.set(-0.08 + sx * 0.19, -0.33, -0.59);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), dark);
      pillar.position.set(sx > 0 ? 0.85 : -0.68, 0.05, -0.85);
      pillar.rotation.z = sx * 0.35;
      cab.add(hand, pillar);
    }
    const roofEdge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.3), dark);
    roofEdge.position.set(0.1, 0.44, -0.8);
    cab.add(roofEdge);
    cab.traverse((o) => { o.renderOrder = 10; if (o.material) o.material.depthTest = false; });
    camera.add(cab);
    // the viewfinder, for the photograph of the peaks
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#fff0f4', fog: false, depthTest: false, transparent: true });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.001), fm), b = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.08, 0.001), fm);
      a.position.set(sx * 0.36 - sx * 0.04, sy * 0.19, -1);
      b.position.set(sx * 0.36, sy * 0.19 - sy * 0.04, -1);
      finder.add(a, b);
    }
    const shutter = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#ffe6ee', transparent: true, opacity: 0, fog: false, depthTest: false }));
    shutter.position.z = -0.9;
    finder.add(shutter);
    finder.traverse((o) => { o.renderOrder = 999; });
    camera.add(finder);
    // a dip to sunset pink between chapters
    const dip = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: '#f0a0b4', transparent: true, opacity: 0, fog: false, depthTest: false }));
    dip.position.z = -0.5;
    dip.renderOrder = 1000;
    camera.add(dip);

    // where the fork is along the high road
    let FORK = 0.2;
    for (let k = 0; k <= 400; k++) if (high.getPointAt(k / 400).z <= -80) { FORK = k / 400; break; }
    const look = V(0, 0, 0), P = V(0, 0, 0), T = V(0, 0, 0), Q = V(0, 0, 0), Wk = V(0, 0, 0), side = V(0, 0, 0), tmp = V(0, 0, 0);
    const place = (s) => {
      high.getPointAt(s, P);
      high.getTangentAt(s, T);
      truck.position.set(P.x, P.y - 0.25, P.z);
      truck.lookAt(P.x - T.x, P.y - 0.25 - T.y, P.z - T.z);
      side.copy(T).cross(UP).normalize();
    };
    const CITY = V(-130, 10, -260), SUN = sun.position;

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f, px = f.px || 0, py = f.py || 0;
        const E = clamp(f.energy ?? 0.5, 0.3, 1);
        const len = f.len || 232, bpm = f.bpm || 80, B = (q) => (q * len * bpm) / 60;
        const { i: ch, u } = cut(p, MARKS);
        const cad = STEP[ch], ev = every(f, cad);
        const fr = Math.max(0, ev.i - Math.floor(B(MARKS[ch]) / cad));
        const since = bar - ev.i * cad, sinceCh = bar - B(MARKS[ch]);
        const bb = Math.abs(Math.sin(Math.PI * bar)), hop = 1 - bb;
        const crest = ch === 8 ? smooth(0, 0.5, u) : ch === 9 ? 1 : 0;

        sun.rotation.y = t * 0.08 + bar * 0.02;
        sun.rotation.x = t * 0.03;
        sun.scale.setScalar(1 + 0.04 * beat * E + 0.25 * crest);
        sunGlow.material.opacity = 0.55 + 0.15 * beat + 0.3 * crest;
        windows.material.opacity = 0.7 + 0.3 * beat;
        // the neon edges: a pulse on every beat, a flare on every bar
        edgeMat.color.copy(EDGE).lerp(HOT, 0.25 * beat + 0.5 * f.down * (ch >= 7 ? 1 : 0.4));

        // how far up the road the SUV is
        const s = [
          0.01, 0.01,
          lerp(0.012, FORK - 0.05, smooth(0, 1, u)),
          lerp(FORK - 0.05, FORK - 0.01, smooth(0, 0.35, u)) + (u > 0.85 ? smooth(0.85, 1, u) * 0.012 : 0),
          lerp(FORK, FORK + 0.14, u),
          FORK + 0.145,
          lerp(FORK + 0.15, 0.66, u),
          lerp(0.66, 0.88, u),
          lerp(0.88, 0.985, smooth(0, 0.7, u)),
          0.985,
        ][ch];
        place(s);
        const driving = ch === 2 || ch === 4 || ch === 6 || ch === 7 || (ch === 8 && u < 0.7) || (ch === 3 && (u < 0.35 || u > 0.85));
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -bar * (ch >= 7 ? 5 : 3) : 0; });
        truck.position.y += driving ? hop * 0.04 : ch === 3 ? Math.sin(t * 30) * 0.008 : 0; // a road bump each beat, a shiver idling
        truck.userData.gate.rotation.x = ch === 9 ? 1.15 : 0;

        // the ronin: walking out to the car, then out with the camera, then up on the roof
        ronin.visible = ch === 1 || ch === 5 || ch === 9;
        ronin.scale.set(1, 1, 1);
        ronin.rotation.set(0, 0, 0);
        if (ch === 1) {
          const q = smooth(0, 0.9, u);
          Wk.set(lerp(9, P.x + 1.6, q), 0, lerp(72, P.z + 0.8, q));
          ronin.position.copy(Wk);
          ronin.position.y += (u < 0.9 ? hop * 0.07 : 0);
          ronin.rotation.set(0, Math.atan2(9 - P.x, 72 - P.z), u < 0.9 ? Math.sin(Math.PI * bar) * 0.06 : 0);
          if (u > 0.94) ronin.visible = false; // in, door shut
        }
        if (ch === 5) {
          Wk.copy(P).addScaledVector(side, 2.4).addScaledVector(T, 1.5);
          ronin.position.copy(Wk);
          ronin.rotation.set(0, Math.atan2(-side.x, -side.z) + 0.4, 0);
        }
        const shooting = ch === 5;
        if (shooting) kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = shooting;
        if (ch === 9) {
          ronin.position.set(P.x - side.x * 0.2 + T.x * 0.6, P.y + 1.75, P.z - side.z * 0.2 + T.z * 0.6);
          ronin.scale.set(1, 0.68, 1);
          ronin.rotation.set(0, Math.PI, Math.sin(Math.PI * bar / 2) * 0.04);
        }

        const setups = [
          ['town'],
          ['street', 'walkfront', 'town'],
          ['along', 'cab', 'chase', 'low'],
          ['top', 'cab', 'idle'],
          ['chase', 'cab', 'along', 'low'],
          ['shoot', 'finder', 'wide'],
          ['back', 'cab', 'along', 'front'],
          ['cab', 'low', 'chase', 'along'],
          ['cab', 'front', 'sunlow', 'along'],
          ['sun', 'rack', 'tele', 'wide'],
        ][ch];
        const cam = setups[fr % setups.length];
        const drift = ev.u;
        const pov = cam === 'cab';
        cab.visible = pov;
        truck.visible = !pov;
        finder.visible = cam === 'finder';
        if (cam === 'finder') ronin.visible = false;
        wheel.rotation.z = Math.sin(s * 40) * 0.5;
        camera.fov = 50;
        if (cam === 'town') { camera.fov = 48; const q = ch ? drift : u; camera.position.set(lerp(40, 26, q), lerp(16, 10, q), lerp(122, 104, q)); look.set(lerp(0, -10, q), 46, -320); }
        if (cam === 'street') { camera.fov = 42; camera.position.copy(Wk).add(tmp.set(4.5 - drift, 1.8, 3.5)); look.copy(Wk).add(tmp.set(0, 1.1, 0)); }
        if (cam === 'walkfront') { camera.fov = 44; camera.position.copy(Wk).add(tmp.set(-1.6, 1.5, -4.5 + drift)); look.copy(Wk).add(tmp.set(0, 1.2, 0)); }
        if (cam === 'along') { camera.fov = 40; camera.position.copy(P).addScaledVector(side, 8 - drift * 2).add(tmp.set(0, 1.6, 0)); look.copy(P).add(tmp.set(0, 1.2, 0)).addScaledVector(T, 2); }
        if (cam === 'cab') {
          camera.fov = 70;
          camera.position.copy(P).addScaledVector(side, -0.45).add(tmp.set(0, 1.55 + hop * 0.015, 0));
          look.copy(P).addScaledVector(T, 25).add(tmp.set(px * 2, 3 + py + (ch === 8 ? 6 * crest : 0), 0));
        }
        if (cam === 'chase') { camera.position.copy(P).addScaledVector(T, -10 + drift * 2).add(tmp.set(0, 3.2, 0)); look.copy(P).addScaledVector(T, 12).add(tmp.set(0, 1, 0)); }
        if (cam === 'low') {
          high.getPointAt(Math.min(0.99, s + 0.025), Q);
          camera.fov = 56;
          camera.position.copy(Q).addScaledVector(side, 4.5).add(tmp.set(0, 0.5, 0));
          look.copy(P).add(tmp.set(0, 1, 0));
        }
        if (cam === 'top') { const a = 0.6 + drift * 0.7; camera.position.set(-6 + Math.cos(a) * 60, 72 - drift * 10, -110 + Math.sin(a) * 60); look.set(-8, 0, -115); }
        if (cam === 'idle') { camera.fov = 38; camera.position.copy(P).addScaledVector(T, 7 - drift * 3).addScaledVector(side, -3 - drift * 4).add(tmp.set(0, 1.4 + drift, 0)); look.copy(P).add(tmp.set(0, 1.1, 0)); }
        if (cam === 'front') { camera.position.copy(P).addScaledVector(T, 16).addScaledVector(side, 5).add(tmp.set(0, 6, 0)); look.copy(P).addScaledVector(T, -40).add(tmp.set(0, -12, 0)); }
        if (cam === 'back') { camera.fov = 44; camera.position.copy(P).addScaledVector(side, 3).add(tmp.set(0, 4, 0)).addScaledVector(T, 6); look.lerpVectors(P, CITY, 0.6 + drift * 0.2); }
        if (cam === 'shoot') { camera.fov = 40; camera.position.copy(Wk).addScaledVector(side, 3.2).addScaledVector(T, 3.5 - drift).add(tmp.set(0, 1.6, 0)); look.copy(Wk).add(tmp.set(0, 1.3, 0)); }
        if (cam === 'finder') {
          camera.fov = 32;
          camera.position.copy(Wk).add(tmp.set(Math.sin(t * 0.9) * 0.03, 1.55, 0));
          look.copy(Wk).addScaledVector(side, 300).add(tmp.set(-200, 60 + Math.sin(t * 0.7) * 4, -300));
        }
        if (cam === 'wide') { camera.fov = 46; camera.position.copy(P).addScaledVector(side, 30 - drift * 14).addScaledVector(T, 10 - drift * 16).add(tmp.set(0, 14 - drift * 6, 0)); look.copy(P).add(tmp.set(0, 2, 0)); }
        if (cam === 'sunlow') { camera.fov = 40; camera.position.copy(P).addScaledVector(T, -7 + drift * 2).add(tmp.set(0, 2.2, 0)); look.copy(P).addScaledVector(T, 40).add(tmp.set(0, 8, 0)); }
        if (cam === 'tele') { camera.fov = 16; camera.position.copy(P).addScaledVector(T, -45 - drift * 6).add(tmp.set(0, 3, 0)); look.copy(P).add(tmp.set(0, 3.5, 0)); }
        if (cam === 'sun') { camera.position.copy(P).addScaledVector(T, -13 + drift * 6).addScaledVector(side, -2 + drift * 2).add(tmp.set(px * 0.3, 2.4 + drift, 0)); look.set(0, 105 + py * 3, -720); }
        if (cam === 'rack') { camera.fov = 40; camera.position.copy(P).addScaledVector(side, 3.4 - drift * 1.5).addScaledVector(T, -2 + drift * 4).add(tmp.set(0, 2.6 + drift * 0.8, 0)); look.copy(P).add(tmp.set(0, 2.1, 0)).addScaledVector(T, 1); }

        // the shutter fires on the bar
        const fire = (bar / 4) % 1;
        shutter.material.opacity = cam === 'finder' && fire < 0.1 ? 0.45 * (1 - fire / 0.1) : 0;
        dip.material.opacity = ch > 0 ? 0.8 * (1 - smooth(0, 0.6, sinceCh)) : 0;
        // the camera rides the beat; a whip into each new phrase
        camera.position.y += beat * 0.04 * E * (ch >= 7 ? 1.5 : 1);
        const whip = since < 0.6 && (ev.i * cad) % 16 === 0 && ch > 0 ? (1 - smooth(0, 0.6, since)) : 0;
        look.addScaledVector(side, whip * 30 * (ev.i % 2 ? 1 : -1));
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
