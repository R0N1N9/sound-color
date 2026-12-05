// Retrograde — tender devotion while the world tilts; a quiet plea, a siren swelling under it.
// STYLE: wireframe vector lines, teal and bone on black, like an old vector display.
// STORY: alone in a snowfield before a teal wall, the ronin waits by the SUV and photographs
// the empty white. Someone walks out of it. They sit together on the tailgate. Then the ground
// leans, the wall comes apart and the snow starts falling upward; the two hold on, and dance
// while the loose panels wheel round them. It settles; the wall knits; the field is level again.
//   0 the field and the wall (title)    1 alone: by the SUV, through their eyes
//   2 the camera: framing the empty field  3 someone walks out of the white
//   4 together on the tailgate          5 the ground starts to lean
//   6 the wall unravels, snow falls up  7 holding on while it turns
//   8 the dance in the wheeling panels (climax)  9 it settles, the wall knits
//   10 high and level again
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.85, 0.93];

export default {
  kind: '3d',
  look: { fg: '#dfe9e6', accent: '#3fb7c4', scrim: '#020607' },
  style: { overlay: '', type: 'serif', kick: 0.5 },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.35 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Snow, a wall, nobody watching. You can be honest here.' },
    { at: 0.14, until: 0.235, text: 'You frame the empty field. Something moves in it.' },
    { at: 0.24, until: 0.335, text: 'Someone walks out of the white toward you.' },
    { at: 0.34, until: 0.435, text: 'Two in the cold. One warm place to sit.' },
    { at: 0.44, until: 0.535, text: 'Then the ground starts to lean.' },
    { at: 0.54, until: 0.635, text: 'Everything falls the wrong way.' },
    { at: 0.64, until: 0.715, text: 'Hold on to each other while it turns.' },
    { at: 0.72, until: 0.845, text: 'Dance through it. Do not let go.' },
    { at: 0.85, until: 0.925, text: 'When it settles, you are both still standing.' },
    { at: 0.93, until: 0.995, text: 'The same field. Not alone in it now.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const TEAL = '#3fb7c4', BONE = '#c8ccc6', WARM = '#f0d9c4';
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020405');
    scene.fog = new THREE.Fog('#020405', 20, 140);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
    scene.add(camera);

    // turn any mesh group into its outline: every solid becomes edges
    const wire = (obj, color) => {
      const mat = new THREE.LineBasicMaterial({ color });
      const meshes = [];
      obj.traverse((o) => { if (o.isMesh) meshes.push(o); if (o.isSprite) o.visible = false; });
      for (const m of meshes) {
        const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 20), mat);
        l.position.copy(m.position);
        l.rotation.copy(m.rotation);
        l.scale.copy(m.scale);
        m.parent.add(l);
        m.visible = false;
      }
      obj.userData.mat = mat;
      return obj;
    };

    // the world tilts about the spot where the two of them will stand
    const CX = -3, CZ = -10;
    const pivot = new THREE.Group(), world = new THREE.Group();
    pivot.position.set(CX, 0, CZ);
    const G = Math.sin(CX * 0.15) * Math.cos(CZ * 0.11) * 0.6 + Math.sin(CX * 0.04 + CZ * 0.07) * 1.2;
    world.position.set(-CX, 0, -CZ);
    pivot.add(world);
    scene.add(pivot);

    // the snowfield: a line grid over soft drifts
    const hgt = (x, z) => Math.sin(x * 0.15) * Math.cos(z * 0.11) * 0.6 + Math.sin(x * 0.04 + z * 0.07) * 1.2;
    const pts = [];
    for (let z = -120; z <= 20; z += 2.5) for (let x = -80; x < 80; x += 2.5) pts.push(x, hgt(x, z), z, x + 2.5, hgt(x + 2.5, z), z);
    for (let x = -80; x <= 80; x += 2.5) for (let z = -120; z < 20; z += 2.5) pts.push(x, hgt(x, z), z, x, hgt(x, z + 2.5), z + 2.5);
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const gridMat = new THREE.LineBasicMaterial({ color: '#1d4a52' });
    world.add(new THREE.LineSegments(gridGeo, gridMat));
    const gridBase = new THREE.Color('#1d4a52'), gridHot = new THREE.Color('#3a8a96');

    // the teal wall: a lattice of panels that will come apart
    const wall = new THREE.Group();
    const panels = [];
    const panelGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(2.4, 2.4));
    const panelMat = new THREE.LineBasicMaterial({ color: TEAL });
    const tealC = new THREE.Color(TEAL), hotC = new THREE.Color('#bff6ff');
    for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) {
      const p = new THREE.LineSegments(panelGeo, panelMat);
      p.userData.home = new THREE.Vector3((i - 5.5) * 2.5, 1.3 + j * 2.5, 0);
      p.userData.ij = [i, j];
      p.position.copy(p.userData.home);
      wall.add(p);
      panels.push(p);
    }
    wall.position.set(0, hgt(0, -22), -22);
    world.add(wall);

    // the SUV and the two of them, all in outline
    const truck = wire(kit.suv3d(THREE, { lights: false }), BONE);
    truck.position.set(3.2, hgt(3.2, -8), -8);
    truck.rotation.y = -0.5;
    const me = wire(kit.walker3d(THREE), BONE);
    const you = wire(kit.walker3d(THREE), WARM);
    world.add(truck, me, you);
    pivot.updateMatrixWorld(true);
    // two seats on the open tailgate, in world space
    const seatA = truck.localToWorld(new THREE.Vector3(-0.45, 0.25, 2.75));
    const seatB = truck.localToWorld(new THREE.Vector3(0.45, 0.25, 2.75));
    const gateLook = truck.localToWorld(new THREE.Vector3(0, 1.2, 9));
    // a warm glow from the cabin while they sit there
    const cabinGlow = kit.glow(THREE, WARM, 2.5);
    cabinGlow.position.copy(truck.localToWorld(new THREE.Vector3(0, 1.4, 1.2)));
    world.add(cabinGlow);

    // snow falling everywhere (and, when the world turns, falling up)
    const S = 1500, snowPos = new Float32Array(S * 3), snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    scene.add(new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: BONE, size: 0.12, map: kit.dot(THREE), transparent: true, depthWrite: false })));

    // overlays riding in front of the lens: the viewfinder and a soft flash for cuts
    const hud = new THREE.Group();
    const fp = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = sx * 0.62, y = sy * 0.36;
      fp.push(x, y, 0, x - sx * 0.12, y, 0, x, y, 0, x, y - sy * 0.12, 0);
    }
    fp.push(-0.04, 0, 0, 0.04, 0, 0, 0, -0.04, 0, 0, 0.04, 0);
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    const finder = new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: '#dfe9e6', depthTest: false, fog: false }));
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#bfe9ee', transparent: true, opacity: 0, depthTest: false, fog: false }));
    hud.add(finder, flash);
    hud.position.z = -1;
    hud.renderOrder = 999;
    camera.add(hud);

    const look = new THREE.Vector3(), eye = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3();
    return {
      scene,
      camera,
      update(f) {
        const { t, p, bar } = f;
        const { i: ch, u } = cut(p, MARKS);
        const cad = ch === 8 ? 4 : ch === 0 ? 16 : 8;
        const e = every(f, cad);
        const beat = f.beat * 0.7, down = f.down * 0.7;
        const gy = (x, z) => hgt(x, z);

        // snow: down normally, up while the world is turned over
        const up = ch >= 6 && ch <= 8 ? 1 : 0;
        for (let k = 0; k < S; k++) {
          const ph = (t * (0.6 + rnd(k, 1) * 0.6) * (1 + up * 0.6) + rnd(k, 2) * 20) % 20;
          snowPos[k * 3] = (rnd(k, 3) - 0.5) * 70 + Math.sin(t * 0.3 + k) * 0.6;
          snowPos[k * 3 + 1] = up ? ph - 2 : 18 - ph;
          snowPos[k * 3 + 2] = 10 - rnd(k, 4) * 60;
        }
        snowGeo.attributes.position.needsUpdate = true;

        // the grid and the wall breathe on the beat
        gridMat.color.copy(gridBase).lerp(gridHot, down * 0.6 + (ch >= 5 && ch <= 8 ? beat * 0.3 : 0));
        panelMat.color.copy(tealC).lerp(hotC, beat * (ch >= 5 && ch <= 8 ? 0.6 : 0.25));

        // the lean: the whole world tilts, rocks with the music at the height of it, then rights itself
        const rock = Math.sin(bar * Math.PI / 8) * 0.14;
        const lean = ch === 5 ? smooth(0, 1, u) * 0.2 + Math.sin(bar * Math.PI / 2) * 0.015 * u
          : ch === 6 ? lerp(0.2, 0.32, u) : ch === 7 ? 0.32 * Math.cos(u * Math.PI)
            : ch === 8 ? lerp(-0.32, 0, smooth(0, 0.2, u)) * (1 - smooth(0, 0.2, u)) + rock * smooth(0, 0.2, u)
              : ch === 9 ? rock * (1 - smooth(0, 0.7, u)) : 0;
        pivot.rotation.z = lean;

        // the wall: loosens, flies apart, wheels round the two of them, then knits back together
        const undo = ch === 5 ? smooth(0.5, 1, u) * 0.25 : ch === 6 ? lerp(0.25, 1, smooth(0, 0.8, u)) : ch === 7 || ch === 8 ? 1 : ch === 9 ? 1 - smooth(0.1, 0.9, u) : 0;
        const ring = ch === 8 ? smooth(0, 0.25, u) * (1 - smooth(0.85, 1, u)) : 0;
        panels.forEach((pn, k) => {
          const hm = pn.userData.home, d = undo * (0.5 + rnd(k, 5));
          let x = hm.x + (rnd(k, 6) - 0.5) * 14 * d, y = hm.y + d * (2 + rnd(k, 7) * 8) + Math.sin(t + k) * 0.2 * d, z = d * (rnd(k, 8) * 12);
          if (ring > 0) {
            const a = (k / panels.length) * TAU + bar * 0.06 * (k % 2 ? 1 : -1), r = 6 + rnd(k, 12) * 6;
            x = lerp(x, CX + Math.cos(a) * r, ring);
            y = lerp(y, 0.8 + rnd(k, 13) * 7 + Math.sin(bar * Math.PI / 4 + k) * 0.6, ring);
            z = lerp(z, CZ + 22 + Math.sin(a) * r, ring);
          }
          // a ripple runs across the standing wall on each downbeat
          const [i, j] = pn.userData.ij;
          const ripple = (1 - undo) * f.down * Math.sin(i * 0.7 - (bar % 4) * 3) * 0.5;
          pn.position.set(x, y, z + ripple);
          pn.rotation.set(d * rnd(k, 9) * 3 + ring * bar * 0.1, d * rnd(k, 10) * 3 + ring * bar * 0.15, d * rnd(k, 11) * 2);
          pn.scale.setScalar(1 + beat * 0.12 * (undo > 0.2 ? 1 : 0.3) + j * 0);
        });

        // where the two of them are
        me.rotation.set(0, 0, 0);
        you.rotation.set(0, 0, 0);
        me.scale.setScalar(1);
        you.scale.setScalar(1);
        me.visible = true;
        you.visible = ch >= 3 || (ch === 2 && u > 0.45);
        if (me.userData.cam) me.userData.cam.visible = ch === 2;
        truck.userData.gate.rotation.x = ch === 4 ? 1.2 : ch === 3 ? 1.2 * smooth(0.6, 1, u) : ch === 5 ? 1.2 * (1 - smooth(0, 0.3, u)) : 0;
        cabinGlow.material.opacity = ch === 4 ? 0.3 + 0.15 * beat : 0;
        const stand = (fig, x, z, face) => { fig.position.set(x, gy(x, z), z); fig.rotation.y = face; };
        const sway = bar / 2; // the slow dance, half time
        if (ch <= 1) {
          stand(me, 0, -12, Math.PI);
          me.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.03; // breathing on the beat
        } else if (ch === 2) {
          stand(me, 0.4, -11, Math.PI + 0.9);
          kit.shoot3d(THREE, me, bar);
          stand(you, -34, -30, -0.9);
        } else if (ch === 3) {
          // sitting low against the SUV while the other walks in, then standing to meet them
          const up3 = smooth(0.75, 1, u);
          me.position.set(1.6, gy(1.6, -7.2) - 0.55 * (1 - up3), -7.2);
          me.scale.set(1, lerp(0.7, 1, up3), 1);
          me.rotation.y = 0.3 - up3 * 1.6;
          const q = smooth(0, 0.85, u), x = lerp(-34, -1.2, q), z = lerp(-30, -8, q);
          stand(you, x, z, Math.atan2(-(1.6 - x), -(-7.2 - z)) + Math.PI);
          you.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.08 * (1 - smooth(0.85, 1, u));
          you.rotation.z = Math.sin(bar * Math.PI) * 0.04;
        } else if (ch === 4) {
          me.position.copy(seatA);
          you.position.copy(seatB);
          me.scale.set(1, 0.7, 1);
          you.scale.set(1, 0.7, 1);
          me.rotation.y = truck.rotation.y + Math.PI;
          you.rotation.y = truck.rotation.y + Math.PI;
          // swinging their feet, nodding with the beat, leaning in on the downbeat
          me.rotation.z = Math.sin(bar * Math.PI / 2) * 0.05 - 0.04;
          you.rotation.z = -Math.sin(bar * Math.PI / 2) * 0.05 + 0.04;
          me.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.03;
        } else {
          stand(me, CX - 0.55, CZ, -Math.PI / 2);
          stand(you, CX + 0.55, CZ, Math.PI / 2);
          if (ch === 5 || ch === 6) {
            // bracing against the tilt, rocking on each beat
            me.rotation.z = -lean * 0.6 + Math.sin(bar * Math.PI) * 0.03;
            you.rotation.z = -lean * 0.6 - Math.sin(bar * Math.PI) * 0.03;
            if (ch === 6) { me.position.x = CX - 0.45; you.position.x = CX + 0.45; }
          } else if (ch >= 7 && ch <= 9) {
            kit.dance3d(me, sway, -Math.PI / 2);
            kit.dance3d(you, sway, Math.PI / 2);
            const a = sway * 0.5;
            me.position.x = CX - Math.cos(a) * 0.5;
            me.position.z = CZ - Math.sin(a) * 0.5;
            you.position.x = CX + Math.cos(a) * 0.5;
            you.position.z = CZ + Math.sin(a) * 0.5;
          } else {
            me.rotation.y = 0.3;
            you.rotation.y = -0.3;
            me.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.02;
          }
        }

        // eyes of the two, in scene space, for the over-the-shoulder shots
        pivot.updateMatrixWorld(true);
        me.getWorldPosition(pa);
        you.getWorldPosition(pb);
        const over = (a, b) => { abs = true; eye.copy(a).lerp(b, -1.6); eye.y = a.y + 2.2; look.copy(b); look.y += 1.3; fov = 50; };
        // the camera: each chapter cycles its framings on the music
        const v = e.u, dr = Math.sin(t * 0.3);
        let fov = 45, hud2 = false, abs = ch < 5;
        const shots = [
          [() => { eye.set(lerp(-6, 6, u), 5 + dr * 0.3, 18); look.set(0, 4, -22); }],
          [
            () => { eye.set(-2 + v, 2.6, -3); look.set(0, 3, -22); },
            () => { eye.set(Math.sin(t * 0.7) * 0.04, gy(0, -12) + 1.62, -12); look.set(Math.sin(t * 0.2) * 3, 3.5 + v * 1.5, -22); fov = 62; },
            () => { eye.set(8 - v, 2.6, -2.5); look.set(3.2, 1.2, -8); fov = 38; },
            () => { eye.set(1.5, 2.2, -19); look.set(0, 1.4, -11); fov = 40; },
          ],
          [
            () => { eye.set(3.4, 1.6, -9.5 + v * 0.5); look.set(0.2, 1.4, -11); fov = 40; },
            () => { eye.set(0.4, gy(0.4, -11) + 1.45, -11); look.set(-34, 2 + dr * 0.2, -30); fov = 24 - v * 4; hud2 = true; },
            () => { eye.set(-6, 4, -2); look.set(-8, 1, -20); fov = 50; },
            () => { eye.set(1.6, 1.6, -11.5); look.set(-0.4, 1.4, -11); fov = 34; },
          ],
          [
            () => { eye.set(-6, 1.3, -2); look.set(-2, 1, -12); },
            () => { eye.set(1.6, gy(1.6, -7.2) + 1.1, -7.2); look.copy(you.position).y += 1.2; fov = 40; },
            () => { eye.copy(you.position).add({ x: 3, y: 1.5, z: 3 }); look.copy(you.position).y += 1; fov = 38; },
            () => { eye.copy(you.position).add({ x: -1.2, y: 1.7, z: -2.5 }); look.set(1.6, 1, -7.2); fov = 42; },
          ],
          [
            () => { eye.copy(gateLook).add({ x: 2 * dr, y: 1.2, z: 0 }); look.copy(seatA).y += 0.8; fov = 42; },
            () => { eye.copy(seatA).lerp(gateLook, 0.35); eye.y += 0.6; look.copy(seatA).lerp(seatB, 0.5); look.y += 1.0; fov = 30; },
            () => { eye.copy(seatA).y += 1.15; look.copy(gateLook); look.y += 1 + v; fov = 60; },
            () => { eye.set(-6, 9, 4); look.copy(truck.position); fov = 45; },
          ],
          [
            () => { eye.set(CX - 3, 0.8, CZ + 9 - 1); look.set(CX, 3, CZ + 9 - 16); fov = 55; },
            () => { eye.set(CX - 0.55, 1.6, CZ); look.set(CX, 4 + v * 2, CZ + 9 - 22); fov = 62; },
            () => { eye.set(CX, 1.5, CZ + 9 - 5.5); look.set(CX, 1.2, CZ + 9 - 9); fov = 40; },
            () => { eye.set(CX + 2, 3, CZ + 9 - 19); look.set(CX, 1, CZ + 9 - 9); fov = 46; },
          ],
          [
            () => { eye.set(CX + Math.sin(t * 0.2) * 2, 2.2, CZ + 9 - 1); look.set(CX, 3 + v * 3, CZ + 9 - 15); fov = 58; },
            () => { eye.set(CX - 0.45, 1.6, CZ); look.set(CX, 9 + v * 4, CZ + 9 - 18); fov = 70; },
            () => { eye.set(CX + 1.5, 0.6, CZ + 9 - 6); look.set(CX, 2.2, CZ + 9 - 9); fov = 45; },
            () => { eye.set(CX - 10, 12, CZ + 9 - 2); look.set(CX, 2, CZ + 9 - 14); fov = 50; },
          ],
          [
            () => { const a = t * 0.25; eye.set(CX + Math.sin(a) * 4.5, 1.6, CZ + 9 - 9 + Math.cos(a) * 4.5); look.set(CX, 1.1, CZ + 9 - 9); },
            () => over(pa, pb),
            () => { eye.set(CX, 6 + v * 2, CZ + 9 - 9.01); look.set(CX, 0, CZ + 9 - 9); fov = 50; },
            () => { eye.set(CX + 3, 0.6, CZ + 9 - 6); look.set(CX, 2, CZ + 9 - 9); fov = 48; },
          ],
          [
            () => { const a = t * 0.4; eye.set(CX + Math.sin(a) * 9, 3, CZ + 9 - 9 + Math.cos(a) * 9); look.set(CX, 2, CZ + 9 - 9); fov = 50; },
            () => over(pa, pb),
            () => { const a = -t * 0.6; eye.set(CX + Math.sin(a) * 3, 1.3, CZ + 9 - 9 + Math.cos(a) * 3); look.set(CX, 1.4, CZ + 9 - 9); fov = 45; },
            () => { eye.set(CX, 14, CZ + 9 - 8.99); look.set(CX, 0, CZ + 9 - 9); fov = 55; },
            () => over(pb, pa),
            () => { eye.set(CX - 12, 1, CZ + 9 - 2); look.set(CX, 5, CZ + 9 - 12); fov = 60; },
          ],
          [
            () => { eye.set(CX, 2.5, CZ + 9 + 2); look.set(CX, 4, CZ + 9 - 22); fov = 50; },
            () => { eye.set(CX + 1.2, 1.4, CZ + 9 - 6.5); look.set(CX, 1.2, CZ + 9 - 9); fov = 38; },
            () => { eye.set(CX - 0.5, 1.6, CZ); look.set(CX, 5, CZ + 9 - 22); fov = 60; },
          ],
          [
            () => { eye.set(CX, lerp(6, 22, smooth(0, 1, u)), CZ + 9 + lerp(4, 14, u)); look.set(CX, 0, CZ + 9 - 12); fov = 50; },
            () => { eye.set(CX + 5, 1.2, CZ + 9 - 4); look.set(CX, 1.4, CZ + 9 - 9); fov = 40; },
          ],
        ][ch];
        shots[((e.i % shots.length) + shots.length) % shots.length]();
        if (!abs) { eye.y += G; look.y += G; } // lift to the ground where they stand
        if (!hud2) eye.lerp(look, 0.12 * v); // every framing dollies in a touch while it holds

        // editing: a whip pan into some shots, a soft glow on others, a hard cut on the rest
        const hit = Math.exp(-4 * (bar - e.i * cad)), kind = e.i % 3;
        if (kind === 0) look.x += hit * 10 * (e.i % 2 ? 1 : -1);
        flash.material.opacity = kind === 1 ? hit * 0.35 : 0;
        if (hud2) flash.material.opacity = Math.max(flash.material.opacity, Math.exp(-((bar / 4) % 1) * 12) * 0.45);
        finder.visible = hud2;
        finder.scale.setScalar(Math.tan((fov * Math.PI) / 360) / 0.42); // keep the corners inside the frame at any zoom
        // a breath on every beat
        eye.y += Math.sin(bar * Math.PI) * 0.02 + beat * 0.02;
        camera.position.copy(eye);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
