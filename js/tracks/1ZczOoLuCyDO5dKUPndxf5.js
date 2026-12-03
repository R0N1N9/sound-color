// Say a Little Prayer (Live) — Lianne La Havas. Everyday devotion, sung out
// loud to a room: from the moment you wake up, you think of them.
// STYLE: a stage-lit 3D theatre: velvet curtains, haze, hard spotlights,
// everything else lost in purple dark.
// STORY: the ronin stands alone at a mic in one spotlight, finds one face in
// the seats, steps down off the stage and dances with them in the aisle while
// the whole room sways; the stage is left with only the mic stand.
//   0 the empty house, curtain closed (title)   1 the spotlight finds the ronin at the mic
//   2 POV from the stage: glare, the mic, the seats, one face lit
//   3 down in the aisle, dancing with them      4 from the back: the whole room swaying
//   5 the empty stage, the mic, the light going down
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f6eefa', accent: '#ffcf8a', scrim: '#140c1b' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif' },
  bloom: { strength: 0.35, radius: 0.4, threshold: 0.85 },
  acts: [
    { at: 0.16, until: 0.31, text: 'One light, one voice, and nothing to hide behind.' },
    { at: 0.32, until: 0.47, text: 'Every morning starts with the same small thought of them.' },
    { at: 0.48, until: 0.63, text: 'Somewhere between the stage and the seats, they meet.' },
    { at: 0.64, until: 0.81, text: 'A whole room, holding the same feeling.' },
    { at: 0.84, until: 0.97, text: 'The light goes down. The feeling stays on.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07040a');
    scene.fog = new THREE.FogExp2('#140c1b', 0.035);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    scene.add(camera);
    scene.add(new THREE.AmbientLight('#7a4e90', 0.9));

    const std = (color, rough = 0.8) => new THREE.MeshStandardMaterial({ color, roughness: rough });
    // the stage, the boards, the lip lights
    const stage = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 7), std('#3a2418', 0.6));
    stage.position.set(0, 0.6, -4);
    scene.add(stage);
    const lip = [];
    for (let i = 0; i < 9; i++) {
      const l = kit.glow(THREE, '#ffb070', 0.35);
      l.position.set(-6 + i * 1.5, 1.25, -0.45);
      lip.push(l);
      scene.add(l);
    }
    // curtains: folded planes either side and one across, opening
    const fold = (w, hgt) => {
      const g = new THREE.PlaneGeometry(w, hgt, 40, 1);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 4) * 0.18);
      g.computeVertexNormals();
      return g;
    };
    const velvet = std('#6e1424', 0.9);
    const left = new THREE.Mesh(fold(4, 9), velvet), right = new THREE.Mesh(fold(4, 9), velvet);
    left.position.set(-8, 5.2, -6.5);
    right.position.set(8, 5.2, -6.5);
    const main = new THREE.Group();
    const halfL = new THREE.Mesh(fold(6.5, 8), velvet), halfR = new THREE.Mesh(fold(6.5, 8), velvet);
    main.add(halfL, halfR);
    main.position.set(0, 5.2, -1.2);
    const valance = new THREE.Mesh(fold(18, 1.6), velvet);
    valance.position.set(0, 9.2, -1.1);
    scene.add(left, right, main, valance);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), std('#140c1b'));
    back.position.set(0, 6, -7.5);
    scene.add(back);

    // the seats and the people in them
    const ROWS = 9, PER = 16;
    const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.8, 0.9, 0.7), std('#2a1430'), ROWS * PER);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 10, 8), std('#0d0710', 1), ROWS * PER);
    const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 0.8, 8), std('#0d0710', 1), ROWS * PER);
    const dummy = new THREE.Object3D(), seatAt = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < PER; c++) {
      const i = r * PER + c;
      let x = -7.5 + c;
      x += x > -0.5 ? 1.4 : 0; // the aisle
      const z = 2 + r * 1.2, y = 0.45 + r * 0.25;
      seatAt.push([x, y, z]);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      seats.setMatrixAt(i, dummy.matrix);
    }
    scene.add(seats, heads, body);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), std('#100812'));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = 8;
    scene.add(floor);

    // two people: the ronin, and the one they sing to (both catch the light)
    const lit = (color) => {
      const f = kit.walker3d(THREE, 0x000000);
      const mat = std(color, 0.7);
      f.traverse((o) => { if (o.isMesh) o.material = mat; });
      return f;
    };
    const ronin = lit('#9c86b4');
    const them = lit('#b49086');
    scene.add(ronin, them);
    const THEM_SEAT = 3 * PER + 9;

    // the mic stand
    const mic = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: '#c0c0c8', metalness: 0.8, roughness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 8), steel);
    pole.position.y = 0.8;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16), steel);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: '#222', metalness: 0.5, roughness: 0.4 }));
    head.position.y = 1.62;
    mic.add(pole, base, head);
    mic.position.set(0, 1.2, -2.2);
    scene.add(mic);

    // spotlights, each with a visible beam through the haze
    const spot = (color) => {
      const s = new THREE.SpotLight(color, 0, 0, 0.16, 0.5, 0);
      scene.add(s, s.target);
      // the beam through the haze: soft glows strung along the light's path
      const beam = [];
      for (let i = 0; i < 10; i++) {
        const g = kit.glow(THREE, color, 1);
        g.material.fog = false;
        scene.add(g);
        beam.push(g);
      }
      return { s, beam };
    };
    const A = spot('#ffe2b0'), B = spot('#e6b8ff');
    const aim = (L, from, to, power) => {
      L.s.position.copy(from);
      L.s.target.position.copy(to);
      L.s.intensity = power * 3.5;
      const d = from.distanceTo(to);
      L.beam.forEach((g, i) => {
        const k = (i + 0.5) / L.beam.length;
        g.position.copy(from).lerp(to, k);
        const r = Math.tan(0.16) * d * k * 1.3 + 0.15;
        g.scale.set(r, r, 1);
        g.material.opacity = 0.022 * power * (0.4 + k);
        g.visible = power > 0.01;
      });
    };

    // dust drifting in the light
    const DUST = 300, dust = new Float32Array(DUST * 3);
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
    scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#ffe8c8', size: 0.05, map: kit.dot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

    const look = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const swayAll = shot >= 3 && shot <= 4;
        // the crowd: still, then swaying together
        for (let i = 0; i < ROWS * PER; i++) {
          const [x, y, z] = seatAt[i], sw = swayAll ? Math.sin(bar * Math.PI * 0.5 + (i % PER) * 0.15) * 0.12 : Math.sin(t * 0.5 + i) * 0.02;
          const gone = i === THEM_SEAT && shot >= 3;
          dummy.position.set(x + sw, y + 0.75, z);
          dummy.scale.setScalar(gone || shot === 5 ? 0.0001 : 1);
          dummy.updateMatrix();
          body.setMatrixAt(i, dummy.matrix);
          dummy.position.y += 0.6;
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
        }
        body.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;

        const open = shot === 0 ? smooth(0.6, 1, u) : 1;
        halfL.position.x = -3.25 - open * 5;
        halfR.position.x = 3.25 + open * 5;
        main.visible = open < 1;
        for (const l of lip) l.material.opacity = 0.5 + 0.5 * beat;

        // where everyone is
        const [tx, ty, tz] = seatAt[THEM_SEAT];
        ronin.rotation.set(0, Math.PI, 0);
        ronin.position.set(0, 1.2, -2.6);
        them.position.set(tx, ty - 0.1, tz);
        them.rotation.set(0, 0, 0);
        them.visible = shot >= 1 && shot <= 4;
        ronin.visible = shot === 1 || shot === 3 || shot === 4; // shot 2 is through their eyes
        if (shot >= 3) {
          // down in the aisle, facing each other, dancing
          ronin.position.set(0.7, 0.05, 5.2);
          them.position.set(0.7, 0.05, 6.2);
          kit.dance3d(ronin, bar / 2, Math.PI);
          kit.dance3d(them, bar / 2 + 0.5, 0);
        }

        // the lights
        const sing = 0.75 + 0.25 * beat;
        if (shot === 0) {
          aim(A, from.set(0, 12, 10), to.set(0, 1.2, -1.2), 0.15);
          aim(B, from.set(0, 12, 10), to.set(0, 0, 4), 0);
        } else if (shot <= 2) {
          aim(A, from.set(0, 12, 12), to.copy(ronin.position), sing * (shot === 1 ? smooth(0, 0.2, u) : 1));
          aim(B, from.set(-6, 12, 14), to.copy(them.position).setY(ty + 1), shot === 2 ? smooth(0.15, 0.5, u) : 0);
        } else if (shot <= 4) {
          aim(A, from.set(0, 12, 12), to.set(0.7, 0.8, 5.7), sing);
          aim(B, from.set(0, 12, -2), to.set(0, 1.2, -2.2), 0.25);
        } else {
          aim(A, from.set(0, 12, 10), to.set(0, 1.2, -2.2), lerp(0.9, 0.05, smooth(0.2, 1, u)));
          aim(B, from.set(0, 12, 10), to.set(0, 0, 4), 0);
        }

        // dust in the main beam
        for (let i = 0; i < DUST && shot !== 2; i++) {
          const k = (rnd(i, 1) + t * 0.01 * (1 + rnd(i, 4))) % 1;
          dust.set([A.s.target.position.x + (rnd(i, 2) - 0.5) * 1.6, A.s.target.position.y + k * 6, A.s.target.position.z + (rnd(i, 3) - 0.5) * 1.6], i * 3);
        }
        dustGeo.attributes.position.needsUpdate = true;

        // the cameras
        if (shot === 0) { camera.position.set(0, 3.5 + u * 0.3, 14 - u * 1.5); look.set(0, 3, -2); camera.fov = 50; }
        if (shot === 1) { camera.position.set(lerp(0.1, 0.5, u), 2.4, 7); look.set(0, 2.2, -2.6); camera.fov = 30; }
        if (shot === 2) {
          // through the ronin's own eyes: the mic just below, glare, the seats, one face lit
          camera.position.set(0.12, 3.0, -2.7);
          look.set(tx * smooth(0, 0.6, u) + px * 0.5, 2.3 + py * 0.2, tz);
          camera.fov = 62;
        }
        if (shot === 3) { camera.position.set(0.7 + Math.sin(t * 0.4) * 0.3, 2.3, 0.2 + u * 0.6); look.set(0.7, 1.2, 5.7); camera.fov = 42; }
        if (shot === 4) { camera.position.set(lerp(-3, 3, u), 5.5, 15); look.set(0, 1.5, 3); camera.fov = 46; }
        if (shot === 5) { camera.position.set(0, 2.2, 3 + u * 2); look.set(0, 2, -2.2); camera.fov = 40; }
        mic.visible = true;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
