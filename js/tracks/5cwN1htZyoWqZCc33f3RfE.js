// The High Road — Broken Bells. Letting go of a fight without winning it:
// grown-up, rueful, steady, the road climbing away from what was lost.
// STYLE: retro-futurist chrome and sunset: an elevated highway on pillars,
// banded chrome peaks, a faceted pink sun.
// STORY: the ronin drives out of town, reaches a fork, takes the road that
// climbs instead of the one back into the noise, and sits beside the SUV at
// the top facing the sun.
//   0 the town, the sun far up the mountain (title)   1 alongside: leaving town
//   2 from above: the fork, one road down, one up        3 the ronin's eyes: wheel, dash, the climb
//   4 ahead of the SUV, the town small below behind it    5 the top: sitting beside the SUV
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fbe9ee', accent: '#e47a98', scrim: '#1a0d14' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'caps' },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.74 },
  acts: [
    { at: 0.16, until: 0.31, text: 'You can leave without slamming the door.' },
    { at: 0.32, until: 0.47, text: 'One road runs back down to the noise. Take the other.' },
    { at: 0.48, until: 0.63, text: 'It is slower up here. Quieter, too.' },
    { at: 0.64, until: 0.81, text: 'What you lost looks small from here. So does the anger.' },
    { at: 0.84, until: 0.97, text: 'The high road is long. It is also yours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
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
        grp.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: '#ff7aa0' })));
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
    const look = V(0, 0, 0), P = V(0, 0, 0), T = V(0, 0, 0);
    const place = (s) => {
      high.getPointAt(s, P);
      high.getTangentAt(s, T);
      truck.position.set(P.x, P.y - 0.25, P.z);
      truck.lookAt(P.x - T.x, P.y - 0.25 - T.y, P.z - T.z);
    };

    return {
      scene,
      camera,
      update({ t, p, beat, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        sun.rotation.y = t * 0.08;
        sun.rotation.x = t * 0.03;
        sunGlow.material.opacity = 0.55 + 0.15 * beat;
        windows.material.opacity = 0.7 + 0.3 * beat;

        const s = [0.01, lerp(0.02, 0.17, u), lerp(0.18, 0.3, u), lerp(0.42, 0.7, u), lerp(0.76, 0.9, u), 0.985][shot];
        place(s);
        const driving = shot >= 1 && shot <= 4;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 9 : 0; });
        truck.userData.gate.rotation.x = shot === 5 ? 1.15 : 0;
        const pov = shot === 3;
        cab.visible = pov;
        truck.visible = !pov;
        wheel.rotation.z = Math.sin(s * 40) * 0.5; // the road turns, so do the hands

        // at the top the ronin sits up on the roof rack, facing the sun
        ronin.visible = shot === 5;
        const sd = T.clone().cross(UP).normalize();
        ronin.position.set(P.x - sd.x * 0.2 + T.x * 0.6, P.y + 1.75, P.z - sd.z * 0.2 + T.z * 0.6);
        ronin.scale.set(1, 0.68, 1);
        ronin.rotation.set(0, Math.PI, 0);

        camera.fov = [48, 40, 45, 70, 52, 50][shot];
        const side = T.clone().cross(UP).normalize();
        if (shot === 0) { camera.position.set(lerp(36, 28, u), 14, 110); look.set(0, 46, -320); }
        if (shot === 1) { camera.position.copy(P).addScaledVector(side, 8).add(V(0, 1.6, 0)); look.copy(P).add(V(0, 1.2, 0)).addScaledVector(T, 2); }
        if (shot === 2) { camera.position.set(40, 70, lerp(-30, -50, u)); look.set(-12, 0, -125); }
        if (shot === 3) { camera.position.copy(P).addScaledVector(side, -0.45).add(V(0, 1.55 + beat * 0.01, 0)); look.copy(P).addScaledVector(T, 25).add(V(px * 2, 3 + py, 0)); }
        if (shot === 4) { camera.position.copy(P).addScaledVector(T, 16).addScaledVector(side, 5).add(V(0, 6, 0)); look.copy(P).addScaledVector(T, -40).add(V(0, -12, 0)); }
        if (shot === 5) { camera.position.copy(P).addScaledVector(T, -13).addScaledVector(side, -2).add(V(px * 0.3, 2.4, 0)); look.set(0, 105 + py * 3, -720); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
