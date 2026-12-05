// Say a Little Prayer (Live) — Lianne La Havas. Everyday devotion, sung out
// loud to a room: from the moment you wake up, you think of them.
// STYLE: a stage-lit 3D theatre: velvet curtains, haze, hard spotlights,
// everything else lost in purple dark. Edited like a concert film: the angle
// changes on the music (every two bars, every bar at the peak), each cut lands
// with a quick whip of the camera and a dip through the dark.
// STORY (over the whole song): the curtain opens on the ronin alone at a mic;
// the glare and the dark seats from the stage; one face caught by the light;
// singing to them while the room begins to sway; the light loses them and the
// seat is empty; the ronin steps down off the stage and walks up the aisle to
// find them; they dance in the aisle; the whole room on its feet with the
// lights sweeping; both of them back on stage as the light goes down; then
// just the mic stand and the dust in the last of the beam.
//              0 title 1 open 2 glare 3 face 4 sing 5 lost 6 search 7 meet 8 room 9 bow 10 empty
const MARKS = [0, 0.05, 0.14, 0.23, 0.33, 0.43, 0.52, 0.62, 0.72, 0.86, 0.94];
const TEXT = [
  'One light, one voice, and nothing to hide behind.',
  'From up here, a room full of strangers in the dark.',
  'Then one face, and it is only them.',
  'Every morning starts with the same small thought of them.',
  'The light swings back. The seat is empty.',
  'So step down off the stage, and go and look.',
  'Somewhere between the stage and the seats, they meet.',
  'A whole room on its feet, holding the same feeling.',
  'Back up together. The light goes down.',
  'The feeling stays on.',
];
const CAD = [8, 8, 8, 8, 8, 8, 8, 8, 4, 8, 8];

export default {
  kind: '3d',
  look: { fg: '#f6eefa', accent: '#ffcf8a', scrim: '#140c1b' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.35, radius: 0.4, threshold: 0.85 },
  acts: TEXT.map((text, n) => ({ at: MARKS[n + 1] + 0.004, until: (MARKS[n + 2] ?? 1) - 0.008, text })),
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07040a');
    scene.fog = new THREE.FogExp2('#140c1b', 0.035);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    scene.add(camera);
    const ambient = new THREE.AmbientLight('#7a4e90', 0.9);
    scene.add(ambient);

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
    // steps down from the stage into the aisle
    for (let i = 0; i < 3; i++) {
      const hgt = 0.3 * (i + 1), s = new THREE.Mesh(new THREE.BoxGeometry(1.4, hgt, 0.5), std('#2e1c14', 0.7));
      s.position.set(0.2, hgt / 2, 0.75 - i * 0.5);
      scene.add(s);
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
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 10, 8), std('#3a2448', 1), ROWS * PER);
    const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 0.8, 8), std('#2a1838', 1), ROWS * PER);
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
    const AISLE = 0.2;
    const aisleY = (z) => 0.02 + clamp((z - 2) / 1.2, 0, 8) * 0.25; // the floor rakes up with the rows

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
    // at the very end, the straw hat left hanging on the mic stand
    const leftHat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 20), std('#9c86b4', 0.7));
    leftHat.position.set(0, 1.62, 0);
    leftHat.rotation.z = 0.25;
    mic.add(leftHat);

    // spotlights, each with a visible beam through the haze
    const spot = (color) => {
      const s = new THREE.SpotLight(color, 0, 0, 0.16, 0.5, 0);
      scene.add(s, s.target);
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
    // coloured movers for the big moments, sweeping the room on the beat
    const MOVER = ['#ff5a8a', '#5ab8ff', '#ffc85a', '#9a6aff'].map((c) => spot(c));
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

    // a dark veil just in front of the lens: the dip through black on each cut
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#07040a', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.3;
    veil.renderOrder = 999;
    camera.add(veil);

    // phones and cameras going off in the seats
    const bulbs = [];
    for (let i = 0; i < 8; i++) {
      const b = kit.glow(THREE, '#ffffff', 0.6);
      b.material.fog = false;
      scene.add(b);
      bulbs.push(b);
    }
    const look = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();
    const R = new THREE.Vector3(), H = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f, px = f.px || 0, py = f.py || 0;
        const len = f.len ?? 204, bpm = f.bpm ?? 107.5, energy = f.energy ?? 0.6;
        const { i: ch, u } = cut(p, MARKS);
        const inten = p < 0.72 ? lerp(0.3, 0.85, p / 0.72) : p < 0.86 ? 1 : lerp(0.6, 0.3, (p - 0.86) / 0.14);
        const punch = inten * (0.55 + 0.6 * energy);
        const cad = CAD[ch], E = every(f, cad), k0 = Math.floor((MARKS[ch] * len * bpm) / 60 / cad);
        const fr = Math.max(0, E.i - k0), fu = E.u;
        const inBeats = Math.max(0, bar - (MARKS[ch] * len * bpm) / 60);
        const nod = Math.abs(Math.sin(bar * Math.PI));

        // the crowd: still at first, swaying a little from the fourth chapter, on its feet at the peak
        const sway = ch === 4 ? 0.04 + 0.06 * u : ch >= 5 && ch <= 7 ? 0.08 : ch === 8 ? 0.16 : 0.015;
        const stand = ch === 8 ? 0.35 * smooth(0, 0.15, u) : ch === 7 ? 0.1 * u : 0;
        for (let i = 0; i < ROWS * PER; i++) {
          const [x, y, z] = seatAt[i];
          const sw = Math.sin(bar * Math.PI * 0.5 + (i % PER) * 0.15) * sway + Math.sin(t * 0.5 + i) * 0.015;
          const gone = (i === THEM_SEAT && ch >= 2) || i === THEM_SEAT - PER || ch >= 10; // nobody sits in front of them
          dummy.position.set(x + sw, y + 0.75 + stand + (ch === 8 || ch === 9 ? nod * (ch === 8 ? 0.06 * punch : 0.05) * (rnd(i, 5) > 0.4 ? 1 : 0) : 0), z);
          dummy.rotation.set(0, 0, sw * 0.6);
          dummy.scale.setScalar(gone ? 0.0001 : 1);
          dummy.updateMatrix();
          body.setMatrixAt(i, dummy.matrix);
          dummy.position.y += 0.6;
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
        }
        body.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;

        const open = ch === 0 ? smooth(0.6, 1, u) : ch === 1 ? 1 : 1;
        main.rotation.y = Math.sin(t * 0.6) * 0.03; // the curtain breathing before it opens
        halfL.position.x = -3.25 - open * 5;
        halfR.position.x = 3.25 + open * 5;
        main.visible = open < 1;
        for (let i = 0; i < lip.length; i++) lip[i].material.opacity = 0.35 + 0.65 * (Math.floor(bar) % lip.length === i || Math.floor(bar) % lip.length === lip.length - 1 - i ? beat : 0.2 * beat) * (ch >= 10 ? 0.6 : 1);

        // camera flashes in the crowd: a few new ones on every beat at the peak and the bow
        bulbs.forEach((b, n) => {
          const on = (ch === 8 || ch === 9 || (ch === 7 && u > 0.5)) && rnd(n, Math.floor(bar)) < 0.6;
          const s = seatAt[Math.floor(rnd(n + 9, Math.floor(bar)) * ROWS * PER)];
          b.position.set(s[0], s[1] + 1.9, s[2] - 0.2);
          b.material.opacity = on ? beat : 0;
          b.visible = on;
        });

        // ---------- where everyone is ----------
        const [tx, ty, tz] = seatAt[THEM_SEAT];
        ronin.rotation.set(0, Math.PI, 0);
        ronin.position.set(0, 1.2, -2.6);
        them.position.set(tx, ty - 0.1, tz);
        them.rotation.set(0, 0, 0);
        them.visible = ch >= 2 && ch <= 9;
        ronin.visible = ch >= 1 && ch <= 9;
        mic.rotation.z = 0;
        if (ch >= 1 && ch <= 4) { // at the mic, singing: a nod on each beat, a lean into the bar
          ronin.rotation.x = -nod * 0.03 * punch;
          ronin.rotation.z = Math.sin(bar * Math.PI * 0.25) * 0.04;
          ronin.position.z = -2.6 + down * 0.05;
          mic.rotation.z = ronin.rotation.z * 0.5;
        }
        if (ch === 5) { // they slip out of the seat and up toward the back
          const k = smooth(0.1, 0.9, u), z = lerp(tz, 13, smooth(0.35, 1, k));
          them.position.set(lerp(tx, AISLE + 0.4, smooth(0, 0.35, k)), lerp(ty - 0.1, aisleY(z), smooth(0, 0.35, k)), z);
          them.rotation.y = k > 0.35 ? Math.PI : -Math.PI / 2;
          them.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.05;
          ronin.rotation.y = Math.PI + Math.sin(t * 0.8) * 0.4; // looking for them
        }
        if (ch === 6) { // down the steps and up the aisle, a step on each beat
          const k = clamp(inBeats / 40);
          let x, y, z;
          if (k < 0.2) { const q = k / 0.2; x = lerp(0, AISLE, q); z = lerp(-2.6, 0.2, q); y = lerp(1.2, 0.02, q * q); }
          else { const q = (k - 0.2) / 0.8; x = AISLE; z = lerp(0.2, 11.5, q); y = aisleY(z); }
          ronin.position.set(x, y + Math.abs(Math.sin(bar * Math.PI)) * 0.06, z);
          ronin.rotation.set(0, Math.PI + Math.sin(bar * Math.PI) * 0.06, Math.sin(bar * Math.PI) * 0.05);
          them.position.set(AISLE + 0.4, aisleY(13), 13);
          them.rotation.y = 0;
        }
        const MEET = 11.6;
        if (ch === 7 || ch === 8) { // dancing together in the aisle
          ronin.position.set(AISLE, aisleY(MEET), MEET);
          them.position.set(AISLE, aisleY(MEET + 1), MEET + 1);
          kit.dance3d(ronin, bar / (ch === 8 ? 1 : 2), Math.PI);
          kit.dance3d(them, bar / (ch === 8 ? 1 : 2) + 0.5, 0);
        }
        if (ch === 9) { // back up on stage, side by side at the mic; a bow on the bar
          ronin.position.set(-0.45, 1.2, -2.5);
          them.position.set(0.55, 1.2, -2.5);
          const bow = smooth(0.5, 0.7, u) * (1 - smooth(0.8, 0.95, u));
          ronin.rotation.set(-bow * 0.5, Math.PI, 0);
          them.rotation.set(-bow * 0.5, Math.PI, 0);
          ronin.position.y += nod * 0.03; them.position.y += nod * 0.03;
        }

        // ---------- the lights ----------
        const sing = 0.75 + 0.25 * beat * punch;
        const seatLook = (x, z) => to.set(x, aisleY(z) + 1, z);
        MOVER.forEach((L) => aim(L, from.set(0, 12, 0), to.set(0, 0, 0), 0));
        if (ch === 0) {
          aim(A, from.set(0, 12, 10), to.set(Math.sin(t * 0.8) * 4 * (1 - smooth(0.5, 0.9, u)), lerp(4, 1.2, smooth(0.5, 0.9, u)), -1.2), 0.4); // the follow-spot looking over the curtain
          aim(B, from.set(0, 12, 10), to.set(0, 0, 4), 0);
        } else if (ch <= 4) {
          aim(A, from.set(0, 12, 12), to.copy(ronin.position).setY(2.2), sing * (ch === 1 ? smooth(0, 0.15, u) : 1));
          const findB = ch === 2 ? 0 : ch === 3 ? smooth(0, 0.3, u) : 1;
          // in the glare chapter B hunts across the seats, landing on a new one each bar
          if (ch === 2) {
            const s = seatAt[Math.floor(rnd(Math.floor(bar / 2), 3) * ROWS * PER)];
            aim(B, from.set(-6, 12, 14), to.set(s[0], s[1] + 1, s[2]), 0.5);
          } else aim(B, from.set(-6, 12, 14), to.set(tx, ty + 1, tz), findB * (0.8 + 0.2 * beat));
        } else if (ch === 5) {
          aim(A, from.set(0, 12, 12), to.copy(ronin.position).setY(2.2), 0.7);
          // B swings back to the seat and finds nobody, then searches the room on every bar
          const s = seatAt[Math.floor(rnd(Math.floor(bar / 4), 11) * ROWS * PER)];
          aim(B, from.set(-6, 12, 14), u < 0.3 ? to.set(tx, ty + 1, tz) : to.set(s[0], s[1] + 1, s[2]), 0.8);
        } else if (ch === 6) {
          aim(A, from.set(0, 12, 12), to.copy(ronin.position).setY(ronin.position.y + 1), 0.9);
          aim(B, from.set(-6, 12, 14), seatLook(AISLE + 0.4, 13), smooth(0.6, 0.9, u));
        } else if (ch <= 8) {
          aim(A, from.set(0, 12, 12), to.set(AISLE, aisleY(MEET) + 0.8, MEET + 0.5), sing);
          aim(B, from.set(0, 12, -2), to.set(0, 1.2, -2.2), 0.25);
          if (ch === 8 || u > 0.6) MOVER.forEach((L, n) => { // sweeping on the beat, swapping sides on the bar
            const side = (Math.floor(bar / 4) + n) % 2 ? 1 : -1, a = bar * Math.PI * 0.5 + (n * TAU) / 4;
            aim(L, from.set((n - 1.5) * 3.5, 9.5, -1), to.set(side * (3 + 3 * Math.sin(a)), 1, 6 + 4 * Math.cos(a)), (0.4 + 0.6 * beat) * (ch === 8 ? 1 : 0.5) * punch);
          });
        } else if (ch === 9) {
          aim(A, from.set(0, 12, 10), to.set(0, 2, -2.4), lerp(1, 0.4, smooth(0.3, 1, u)));
          aim(B, from.set(-6, 12, 14), to.set(0, 2, -2.4), lerp(0.6, 0.0, smooth(0, 0.8, u)));
        } else {
          aim(A, from.set(0, 12, 10), to.set(0, 1.2, -2.2), lerp(0.4, 0.06, smooth(0.1, 1, u)));
          aim(B, from.set(0, 12, 10), to.set(0, 0, 4), 0);
        }
        // the house lights come up as the show ends, then go out
        ambient.intensity = 1.6 * (ch === 8 ? 1 + 0.35 * down * punch : ch === 9 ? 1 + 0.9 * smooth(0, 1, u) : ch >= 10 ? lerp(1.9, 0.4, u) : 1);

        // dust in the main beam
        for (let i = 0; i < DUST; i++) {
          const k = (rnd(i, 1) + t * 0.035 * (1 + rnd(i, 4))) % 1;
          dust.set([A.s.target.position.x + (rnd(i, 2) - 0.5) * 1.6, A.s.target.position.y - 1 + k * 6, A.s.target.position.z + (rnd(i, 3) - 0.5) * 1.6], i * 3);
        }
        dustGeo.attributes.position.needsUpdate = true;

        // ---------- the cameras: a few angles per chapter, cut on the music ----------
        R.copy(ronin.position);
        H.copy(them.position);
        const fov = (v) => { camera.fov = v; };
        let pov = false;
        const set = (x, y, z, lx, ly, lz, v) => { camera.position.set(x, y, z); look.set(lx, ly, lz); fov(v); };
        const eyes = (...a) => { pov = true; set(...a); }; // first person: the ronin is the camera
        const A0 = aisleY(MEET);
        const angles = {
          0: [() => set(Math.sin(t * 0.9) * 2.5, 5 + u * 0.5, 14 - u * 3, 0, 3, -2, 50)],
          1: [
            () => set(lerp(-1, 1, fu), 3.6, 7, 0, 2.3, -2.6, 30), // over the heads of the front rows
            () => set(0, 6, 16 - fu, 0, 2.5, -2, 40), // from the back of the house
            () => set(-2.2, 2.6, -0.5, 0, 2.4, -2.6, 28), // the side of the stage, close
            () => set(0.45, 2.5, 0.2, 0, 2.4, -2.6, 22), // from the lip of the stage, close on the face
          ],
          2: [
            () => eyes(0, 3.05, -2.75, tx * 0.3 + Math.sin(t * 0.3) * 2 + px * 0.5, 2 + py * 0.2, tz, 62), // through the ronin's eyes
            () => set(0.6, 3.1, -4.6, 0, 2, 6, 48), // over the shoulder into the seats
            () => set(-7 + fu * 2, 6.5, 0.5, 2, 1.5, 7, 45), // craning over the rows of strangers
          ],
          3: [
            () => eyes(0, 3.05, -2.75, tx * smooth(0, 0.6, fu), 2.2, tz, 50),
            () => set(tx - 0.4, 2.9, tz - 2.2, tx, 2.4, tz, 26), // their face, lit
            () => set(1.2, 2.4, 1.5, 0, 2.6, -2.6, 30), // back to the stage
          ],
          4: [
            () => set(lerp(-2, 2, fu), 4.5, 15, 0, 1.8, 2, 40),
            () => eyes(0, 3.05, -2.75, tx, 2.1, tz, 34),
            () => set(tx - 0.4, 2.9, tz - 2.2, tx, 2.4, tz, 26),
            () => set(-2, 2.6, -1, 0, 2.4, -2.6, 28),
          ],
          5: [
            () => eyes(0, 3.05, -2.75, B.s.target.position.x, 2, B.s.target.position.z, 48), // following the light as it searches
            () => set(tx - 0.4, 2.7, tz - 2.2, tx, 1.7, tz, 30), // the empty seat
            () => set(1.2, 2.4, 1.5, 0, 2.6, -2.6, 30),
            () => set(-4, 5, 16, H.x, 1.5, H.z, 35), // a figure slipping out at the back
          ],
          6: [
            () => set(R.x + 1.5, R.y + 2.2, R.z - 3, R.x, R.y + 1.2, R.z, 40), // following behind
            () => eyes(R.x, R.y + 1.5, R.z + 0.3, R.x, R.y + 1.3 + (1 - Math.abs(Math.sin(bar * Math.PI))) * 0.05, R.z + 5, 60), // first person up the aisle
            () => set(R.x - 0.1, R.y + 1.6, R.z + 3.2, R.x, R.y + 1.1, R.z, 40), // ahead of them, looking back down the aisle
            () => set(0, 9, R.z - 2, R.x, 0, R.z + 2, 45), // overhead
          ],
          7: [
            () => set(AISLE + 3 + Math.sin(t * 0.4) * 0.5, A0 + 2.7, MEET - 1.5, AISLE, A0 + 1.1, MEET + 0.5, 40),
            () => eyes(AISLE, A0 + 1.45, MEET - 0.9, AISLE, A0 + 1.15, MEET + 1, 50), // first person, face to face
            () => set(-9, A0 + 3.4, MEET + 1, AISLE, A0 + 1.2, MEET, 34),
            () => set(AISLE, A0 + 3, MEET + 5, AISLE, A0 + 0.8, MEET, 40), // from behind the last row
          ],
          8: [
            () => set(Math.sin(t * 0.3) * 4, 6, 18, 0, 1.6, 6, 50),
            () => set(AISLE + 3, A0 + 2.5, MEET - 1.4, AISLE, A0 + 1.1, MEET + 0.5, 34),
            () => set(0.8, 3.1, -2.9, 0, 1.8, 8, 66), // from the stage: the whole room up
            () => set(0, 12, 6, 0, 0, 7, 55), // straight down on the swaying rows
            () => set(-9, A0 + 3.4, MEET - 1, AISLE, A0 + 1.2, MEET, 34),
            () => eyes(AISLE, A0 + 1.45, MEET - 0.9, AISLE, A0 + 1.15, MEET + 1, 55),
          ],
          9: [
            () => set(lerp(-1.5, 1.5, fu), 2.5, 0.4, 0, 2.2, -2.5, 34), // from the lip of the stage, the two of them
            () => set(Math.sin(t * 0.3) * 3, 7, 16, 0, 2, -2, 38),
            () => set(0.6, 3.1, -4.8, 0, 2, 6, 50), // behind them, looking out at the room
          ],
          10: [
            () => set(0, 2.2, 3 + u * 2, 0, 2, -2.2, 40),
            () => set(0.6 + Math.sin(t * 0.4) * 0.8, 2.6, 0.3, 0, 2.2, -2.2, 26),
          ],
        };
        const list = angles[ch];
        list[fr % list.length]();
        // handheld: drift between beats, a bob on each beat; the cut arrives with a whip
        const hit = ch === 0 && fr === 0 ? 0 : E.hit;
        const hand = 0.05 + 0.1 * inten;
        camera.position.x += Math.sin(t * 0.7) * hand + (fu - 0.5) * 0.4;
        camera.position.y += Math.sin(t * 0.53) * hand * 0.6 + beat * 0.04 * punch;
        look.x += Math.sin(t * 0.45) * 0.5 * (1 + inten); look.y += Math.sin(t * 0.37) * 0.25; // the operator never quite settles
        if (pov) { look.x += Math.sin(t * 0.7) * 0.6; look.y += Math.sin(t * 0.9) * 0.2; } // a person looking around, not a tripod
        camera.position.lerp(look, 0.16 * fu + 0.03 * down * punch); // a slow push in through each angle
        look.x += hit * hit * ((E.i % 2) * 2 - 1) * 0.8;
        camera.fov *= 1 - 0.03 * down * punch;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        veil.material.opacity = Math.max(hit * 0.85, ch === 5 && u > 0.25 && u < 0.32 ? 0.6 : 0);
        veil.visible = veil.material.opacity > 0.01;
        mic.visible = true;
        leftHat.visible = ch >= 10;
        if (pov) ronin.visible = false;
      },
    };
  },
};
