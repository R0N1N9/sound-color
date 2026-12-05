// Self Love — learning to choose the version of yourself you already are.
// STYLE: an offset-printed comic in 3D: three-tone cel shading, thick ink
// outlines, the colour plates slipping off register on every beat, drawn on
// twos. Phrase changes snap like a page turn: a roll of the camera, a pop of colour.
// STORY: a night city of rooftops. The ronin stands at the edge and, one bar
// at a time, every other version of themselves appears on the roofs around.
// They copy every move; the ronin tries to out-dance them, loses the edge and
// falls (seen through their own eyes), and lands on their feet by the SUV. The
// versions come down from every roof at once, they all dance as one, and fold
// back into the ronin. A self-portrait on the tailgate; then the drive home.
//   0 the city from above (title)          1 on the edge, low against the sky
//   2 a version on every roof, one per bar 3 they copy every move
//   4 trying to out-dance them             5 the fall, through the ronin's eyes
//   6 landing on their feet by the SUV     7 the versions come down from the roofs
//   8 CLIMAX: all dancing as one, folding in   9 a self-portrait, flash
//  10 the drive home
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.82, 0.91];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const SELVES = ['#ff4fa3', '#3dff8a', '#3d8bff', '#ffe23d', '#ff8a3d', '#b04fff', '#3dfff0'];

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#ff4fa3', scrim: '#14050f' },
  style: { fps: 12, overlay: 'halftone', grade: 'contrast(1.15) saturate(1.3)', type: 'caps', kick: 0.5 },
  bloom: { strength: 0.45, radius: 0.4, threshold: 0.6 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Up here, every version of you is awake.' },
    { at: 0.14, until: 0.225, text: 'Some of them did it better. Some did it worse.' },
    { at: 0.23, until: 0.315, text: 'Every move you make, they make too.' },
    { at: 0.32, until: 0.405, text: 'So you try to out-move all of them.' },
    { at: 0.41, until: 0.495, text: 'You fall the way you always fall.' },
    { at: 0.5, until: 0.585, text: 'Then you land. On your feet, for once.' },
    { at: 0.59, until: 0.675, text: 'They come down from every roof at once.' },
    { at: 0.68, until: 0.815, text: 'Every one of them turns out to be you.' },
    { at: 0.82, until: 0.905, text: 'Take the picture yourself. Keep the one you are.' },
    { at: 0.91, until: 0.985, text: 'Then drive home as one.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    const BG = new THREE.Color('#2a0a24'), POP = new THREE.Color('#6a1048');
    scene.background = BG.clone();
    scene.fog = new THREE.Fog('#2a0a24', 60, 220);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 1000);
    scene.add(camera);

    // three flat tones per surface, the way a comic is coloured
    const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
    ramp.needsUpdate = true;
    const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: ramp });
    const INK = new THREE.MeshBasicMaterial({ color: '#08020a', side: THREE.BackSide });
    // an ink line: the same shape a little larger, inside out, in black
    const outline = (obj, k = 1.06) => {
      obj.traverse((o) => {
        if (!o.isMesh || o.userData.ink) return;
        const ln = new THREE.Mesh(o.geometry, INK);
        ln.userData.ink = true;
        ln.scale.setScalar(k);
        o.add(ln);
      });
      return obj;
    };

    scene.add(new THREE.HemisphereLight('#ff9ad8', '#1a0620', 0.7));
    const key = new THREE.DirectionalLight('#ffffff', 1.4);
    key.position.set(30, 60, 40);
    scene.add(key);

    // the city: a grid of towers, the ronin's own in the middle, an avenue in front
    const cells = [];
    for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) {
      if (gx === 0 && gz === 0) continue;
      if (gz === 1) continue; // the avenue
      const k = cells.length, hgt = 10 + rnd(k, 1) * 38 + (Math.abs(gx) + Math.abs(gz) > 6 ? 10 : 0);
      cells.push({ x: gx * 14 + (rnd(k, 2) - 0.5) * 3, z: gz * 14 + (rnd(k, 3) - 0.5) * 3, w: 8 + rnd(k, 4) * 3, h: hgt });
    }
    const boxG = new THREE.BoxGeometry(1, 1, 1);
    const towers = new THREE.InstancedMesh(boxG, toon('#ffffff'), cells.length);
    const inks = new THREE.InstancedMesh(boxG, INK, cells.length);
    const d = new THREE.Object3D(), col = new THREE.Color();
    const TONES = ['#5d1f4a', '#3a1640', '#7a2a5a', '#4f1f43', '#2c1838'];
    cells.forEach((c, i) => {
      d.position.set(c.x, c.h / 2, c.z);
      d.scale.set(c.w, c.h, c.w);
      d.updateMatrix();
      towers.setMatrixAt(i, d.matrix);
      towers.setColorAt(i, col.set(TONES[i % 5]));
      d.scale.set(c.w + 0.5, c.h + 0.5, c.w + 0.5);
      d.updateMatrix();
      inks.setMatrixAt(i, d.matrix);
    });
    scene.add(towers, inks);
    const home = outline(new THREE.Mesh(new THREE.BoxGeometry(10, 30, 10), toon('#6a2456')), 1.02);
    home.position.y = 15;
    scene.add(home);
    // windows: lit dots on every face, in the cover's pinks and a few greens
    const W = 2600, wp = new Float32Array(W * 3), wc = new Float32Array(W * 3);
    for (let i = 0; i < W; i++) {
      const c = cells[i % cells.length], side = Math.floor(rnd(i, 5) * 4), a = (rnd(i, 6) - 0.5) * c.w * 0.85, y = 2 + rnd(i, 7) * (c.h - 4);
      const off = c.w / 2 + 0.06;
      const [x, z] = [[a, off], [a, -off], [off, a], [-off, a]][side];
      wp.set([c.x + x, y, c.z + z], i * 3);
      col.set(rnd(i, 8) < 0.15 ? '#7dffb0' : '#ffb0e0');
      wc.set([col.r, col.g, col.b], i * 3);
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
    wg.setAttribute('color', new THREE.BufferAttribute(wc, 3));
    const windows = new THREE.Points(wg, new THREE.PointsMaterial({ size: 0.5, vertexColors: true }));
    scene.add(windows);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon('#1c0a1c'));
    street.rotation.x = -Math.PI / 2;
    scene.add(street);
    // the avenue's lane marks: they stream past when the SUV drives
    const laneMat = new THREE.MeshBasicMaterial({ color: '#ff9ad8' });
    const lanes = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4, 0.02, 0.2), laneMat, 40);
    for (let i = 0; i < 40; i++) {
      d.position.set(-100 + i * 5, 0.02, 14);
      d.scale.set(1, 1, 1);
      d.updateMatrix();
      lanes.setMatrixAt(i, d.matrix);
    }
    scene.add(lanes);
    const moon = kit.glow(THREE, '#ffd6f0', 40);
    moon.position.set(-60, 90, -160);
    scene.add(moon);

    // the ronin, and two slipped colour plates riding on them
    const ronin = outline(kit.walker3d(THREE, 0x120614), 1.08);
    scene.add(ronin);
    const plate = (hex) => {
      const g = kit.walker3d(THREE, hex);
      Object.assign(g.children[0].material, { transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      scene.add(g);
      return g;
    };
    const plates = [plate(0x00e0ff), plate(0xff2a8a)];
    // the other versions, one on each nearby roof, each in its own colour
    const near = cells.map((c, i) => [Math.hypot(c.x, c.z), i]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, i]) => cells[i]);
    const selves = SELVES.map((hex, k) => {
      const g = outline(kit.walker3d(THREE, new THREE.Color(hex).getHex()), 1.08);
      g.userData.roof = new THREE.Vector3(near[k].x, near[k].h, near[k].z);
      g.userData.ring = new THREE.Vector3(1.6 + Math.cos((k / 7) * TAU) * 4.5, 0, 9 + Math.sin((k / 7) * TAU) * 4.5);
      scene.add(g);
      return g;
    });
    // a pop of colour behind each version as it appears
    const pops = SELVES.map((hex) => {
      const s = kit.glow(THREE, hex, 12);
      scene.add(s);
      return s;
    });

    const truck = outline(kit.suv3d(THREE, { paint: 0x1a0a20, glass: 0x5d2a5a, head: 0xfff0f8, tail: 0xff2a8a }), 1.04);
    truck.position.set(5, 0, 11);
    truck.rotation.y = Math.PI / 2;
    scene.add(truck);

    // the fall, seen from inside: sleeves at the edges of view, speed lines rushing past
    const pov = new THREE.Group();
    const sleeveMat = new THREE.MeshBasicMaterial({ color: '#120614' }), skinMat = new THREE.MeshBasicMaterial({ color: '#d39a7c' }), shadeMat = new THREE.MeshBasicMaterial({ color: '#a86e58' });
    const sleeves = [];
    for (const sd of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.22), sleeveMat);
      sleeve.position.set(sd * 0.42, -0.42, -0.6);
      sleeve.rotation.set(0.6, 0, sd * 0.5);
      // a hand with its fingers splayed against the rushing air
      const hand = new THREE.Group();
      hand.position.y = 0.36;
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), skinMat);
      palm.scale.set(0.075, 0.085, 0.03);
      hand.add(palm);
      const fingerG = new THREE.CapsuleGeometry(0.017, 0.075, 3, 8);
      for (let k = 0; k < 4; k++) {
        const fg = new THREE.Mesh(fingerG, k % 2 ? skinMat : shadeMat);
        const an = (k - 1.5) * 0.22;
        fg.position.set(Math.sin(an) * 0.1 - sd * 0.008 * k, 0.12 - Math.abs(k - 1.5) * 0.012, 0);
        fg.rotation.z = -an;
        hand.add(fg);
      }
      const thumb = new THREE.Mesh(fingerG, shadeMat);
      thumb.position.set(-sd * 0.08, 0.02, 0.01);
      thumb.rotation.z = sd * 1.0;
      hand.add(thumb);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.06, 10), new THREE.MeshBasicMaterial({ color: '#ff4fa3' }));
      cuff.position.y = -0.08;
      hand.add(cuff);
      sleeve.add(hand);
      pov.add(sleeve);
      sleeves.push(sleeve);
    }
    outline(pov, 1.12);
    camera.add(pov);
    // first person on the edge: the ronin's own boot tips over the parapet
    const edgeView = new THREE.Group();
    const bootMat = new THREE.MeshBasicMaterial({ color: '#120614' });
    const boots = [];
    for (const sd of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.36), bootMat);
      b.position.set(sd * 0.15, -0.36, -0.7);
      edgeView.add(b);
      boots.push(b);
    }
    camera.add(edgeView);
    const LN = 70, lp = new Float32Array(LN * 6);
    const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    lines.geometry.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    lines.frustumCulled = false;
    scene.add(lines);

    const look = new THREE.Vector3(), LAND = new THREE.Vector3(1.6, 0, 9), EDGE = new THREE.Vector3(0, 30, 4.4);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, pu } = f;
        const px = f.px || 0, en = f.energy ?? 0.7;
        const { i: ch, u } = cut(p, MARKS);
        const E = every(f, CAD[ch]);
        let a = E.i % 4;
        if (ch === 7 && u > 0.5) a = every(f, 4).i % 4;
        // bars since this chapter began
        const into = (bar - (MARKS[ch] * (f.len || 189) * (f.bpm || 120)) / 60) / 4;
        const bob = Math.abs(Math.sin(Math.PI * bar));

        // where the ronin is: on the edge, falling, landed
        const fall = ch === 5 ? smooth(0.2, 1, u) : ch > 5 ? 1 : 0;
        ronin.visible = ch !== 0;
        ronin.position.set(lerp(EDGE.x, LAND.x, fall), lerp(EDGE.y, 0, fall * fall), lerp(EDGE.z, LAND.z, fall));
        ronin.rotation.set(0, ch >= 9 ? 0.3 : 0, 0);
        ronin.scale.setScalar(1);
        if (ch === 1) ronin.rotation.z = Math.sin(t * 0.8) * 0.04 + (bob - 0.5) * 0.04; // swaying in the wind, nodding along
        if (ch === 3) { ronin.rotation.z = Math.sin(bar * Math.PI) * 0.16; ronin.position.y += bob * 0.12; }
        if (ch === 4 || ch === 7 || ch === 8) kit.dance3d(ronin, bar, 0);
        if (ch === 5) { ronin.rotation.x = fall * 3 * Math.PI; ronin.rotation.z = Math.sin(t * 2) * 0.4; }
        if (ch === 6) {
          // the landing: a deep crouch that rises over the first two bars, a nod on each beat after
          const rise = smooth(0, 0.25, u);
          ronin.scale.set(1, lerp(0.55, 1, rise), 1);
          ronin.rotation.z = rise > 0.99 ? (bob - 0.5) * 0.06 : 0;
        }
        let flash = 0;
        if (ch === 9) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) {
          ronin.userData.cam.visible = ch === 9;
          ronin.userData.cam.userData.bulb.scale.setScalar(0.2 + 0.9 * flash); // close up, a big flash would white out the frame
        }
        key.intensity = 1.4 + flash * 1.2 + down * 0.3 * en;

        // the slipped plates: off register, jumping out on every beat, and wildly at the climax
        const slip = (ch === 8 ? 0.16 : 0.05) + 0.12 * beat * en + (ch === 8 ? 0.1 * down : 0);
        plates.forEach((g, k) => {
          g.visible = ronin.visible;
          g.position.copy(ronin.position);
          g.position.x += (k ? -1 : 1) * slip * (0.6 + rnd(Math.floor(t * 12), k));
          g.position.y += (k ? 1 : -1) * slip * 0.4;
          g.rotation.copy(ronin.rotation);
          g.scale.copy(ronin.scale);
        });

        // the others: appear one per bar, copy, dance, come down, fold in
        const fold = ch === 8 ? smooth(0.72, 0.98, u) : ch > 8 ? 1 : 0;
        const descend = ch === 7 ? smooth(0, 0.85, u) : ch === 8 ? 1 : 0;
        selves.forEach((g, k) => {
          const shown = ch === 2 ? k < into : ch >= 1 && ch <= 8 && ch !== 5 && ch !== 6 ? true : ch === 6 ? true : false;
          g.visible = shown && fold < 1 && ch !== 1;
          const from = g.userData.roof, ring = g.userData.ring;
          g.position.lerpVectors(from, ring, descend);
          // the drop is a hop off the roof: up first, then down
          g.position.y += Math.sin(descend * Math.PI) * 12;
          g.position.lerp(ronin.position, fold);
          g.scale.setScalar(lerp(descend > 0 ? lerp(3, 1, descend) : 3, 0.4, fold));
          const face = Math.atan2(ronin.position.x - g.position.x, ronin.position.z - g.position.z);
          g.rotation.set(0, face, 0);
          if (ch === 2) g.rotation.y = face + Math.sin(bar * Math.PI * 0.5 + k) * 0.6; // each in its own world
          if (ch === 3) { g.rotation.z = Math.sin(bar * Math.PI) * 0.16; g.position.y += bob * 0.3; } // copying every move
          if (ch === 4) kit.dance3d(g, bar + k * 0.37, face); // their own steps, never quite yours
          if (ch === 7) kit.dance3d(g, bar * 0.5 + k, face);
          if (ch === 8) kit.dance3d(g, bar, face); // all at once, in step
          // the pop behind each new arrival
          const pp = pops[k];
          const born = ch === 2 ? into - k : 99;
          pp.visible = ch === 2 && born > 0 && born < 1;
          pp.position.copy(g.position).y += 4;
          pp.material.opacity = pp.visible ? 1 - born : 0;
        });
        windows.material.size = 0.5 + 0.3 * beat * en;

        // the SUV waits on the avenue, gate up for the portrait, then drives off
        const drive = ch === 10 ? smooth(0.1, 1, u) : 0;
        truck.position.set(lerp(5, -70, drive * drive), drive > 0 ? bob * 0.04 : 0, 11);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = drive > 0 ? -t * 10 : 0; });
        truck.userData.gate.rotation.x = ch === 9 ? 1.1 : 0;

        // overlays: the fall's own eyes, the edge's own boots
        pov.visible = ch === 5 && a !== 1;
        edgeView.visible = (ch === 1 && a === 2) || (ch === 3 && a === 2);
        if (pov.visible || edgeView.visible) ronin.visible = plates[0].visible = plates[1].visible = false;
        sleeves.forEach((s, k) => { s.rotation.x = 0.6 + Math.sin(t * 6 + k * 2) * 0.25; });
        boots.forEach((b, k) => { b.position.y = -0.36 + (k === f.n % 2 ? beat * 0.03 : 0); });

        // the ink lines: rushing up past the faller, or bursting out round the landing on each bar
        lines.visible = ch === 5 || ch === 6 || ch === 8;
        const R = ronin.position;
        if (ch === 5) {
          lines.material.opacity = 0.7;
          for (let i = 0; i < LN; i++) {
            const an = rnd(i, 21) * TAU, r = 1.5 + rnd(i, 22) * 6, y = ((rnd(i, 23) * 20 + t * 40) % 20) - 4;
            const x = R.x + Math.cos(an) * r, z = R.z + Math.sin(an) * r, yy = R.y + y;
            lp.set([x, yy, z, x, yy + 2.5, z], i * 6);
          }
        } else if (lines.visible) {
          const burst = ch === 6 ? 1 - ((bar / 4) % 1) : 1 - ((bar / 2) % 1);
          lines.material.opacity = 0.9 * burst ** 2;
          for (let i = 0; i < LN; i++) {
            const an = (i / LN) * TAU, r0 = 1.2 + (1 - burst) * 3, r1 = r0 + 1 + rnd(i, 24) * 2;
            lp.set([R.x + Math.cos(an) * r0, 0.05, R.z + Math.sin(an) * r0, R.x + Math.cos(an) * r1, 0.05, R.z + Math.sin(an) * r1], i * 6);
          }
        }
        if (lines.visible) lines.geometry.attributes.position.needsUpdate = true;

        // ---- cameras ----
        let fov = 50;
        camera.up.set(0, 1, 0);
        if (ch === 0) { camera.position.set(lerp(70, 55, u), 95, lerp(90, 75, u)); look.set(0, 10, 0); }
        if (ch === 1) {
          if (a === 0) { camera.position.set(1.2, 28.4, 9); look.set(0, 33, 2); fov = 40; }
          else if (a === 1) { camera.position.set(0 + Math.sin(t * 0.2) * 3, 32, -6); look.set(0, 30, 10); fov = 50; }
          else if (a === 2) { camera.position.set(0, 31.6, 5.4); look.set(1, 0, 16); fov = 62; }
          else { camera.position.set(-1.4, 31.4, 7); look.set(0, 31.3, 4.4); fov = 35; }
        }
        if (ch === 2 || ch === 3 || ch === 4) {
          const k = ((Math.floor(into) % 7) + 7) % 7, S = selves[Math.min(k, 6)].position;
          if (a === 0) {
            // high over the ronin's roof: every nearby roof has a version standing on it
            const an = t * 0.08 + 0.5;
            camera.position.set(Math.sin(an) * 34, 72, Math.cos(an) * 34);
            look.set(0, 24, 0);
            fov = 46;
          } else if (a === 1) {
            // close on one version, the newest, whichever world it lives in
            const dir = Math.atan2(S.x, S.z);
            camera.position.set(S.x - Math.sin(dir) * 9, S.y + 4, S.z - Math.cos(dir) * 9);
            look.set(S.x, S.y + 3.5, S.z);
            fov = 40;
          } else if (a === 2) {
            if (ch === 3) { camera.position.set(0, 31.6, 4.6); look.set(selves[2].position.x, 32, selves[2].position.z); fov = 60; }
            else { camera.position.set(R.x + 3, R.y + 1.2, R.z + 3); look.set(R.x, R.y + 1.2, R.z); fov = 40; }
          } else {
            // low behind the ronin: their back, the versions ringed all round
            camera.position.set(R.x - 1, R.y + 0.6, R.z - 4);
            look.set(R.x + 2, R.y + 4, R.z + 20);
            fov = 62;
          }
        }
        if (ch === 5) {
          if (a === 1) {
            // from below on the street: a tiny figure tumbling down the tower face
            camera.position.set(LAND.x + 4, 1, LAND.z + 10);
            look.set(R.x, R.y, R.z);
            fov = 50;
          } else if (u < 0.2) {
            // eyes of the ronin at the edge: looking straight down past their own hands
            camera.position.set(R.x, R.y + 1.5, R.z);
            look.set(R.x + 0.5, 0, R.z + 6 + u * 10);
            fov = 70;
          } else {
            // eyes of the faller: looking down past the hands at the street and the SUV roof
            camera.position.set(R.x, R.y + 1.5, R.z);
            look.set(R.x + 2, 0, R.z + 6);
            fov = 80;
          }
        }
        if (ch === 6) {
          if (a === 0) { camera.position.set(R.x - 6, 1.2, R.z + 7); look.set(R.x + 1, 1.2, R.z - 1); }
          else if (a === 1) { camera.position.set(R.x + 2.5, 5, R.z + 3.5); look.set(R.x, 0.6, R.z); fov = 50; }
          else if (a === 2) { camera.position.set(R.x + 1.5, 0.3, R.z + 2.5); look.set(R.x, 1.4, R.z); fov = 45; }
          else { camera.position.set(R.x - 2, 0.4, R.z + 3); look.set(0, 30, 0); fov = 62; }
        }
        if (ch === 7 || ch === 8) {
          if (a === 0) {
            const an = bar * (ch === 8 ? 0.12 : 0.06);
            camera.position.set(R.x + Math.sin(an) * 9, 2, R.z + Math.cos(an) * 9);
            look.set(R.x, 2.2, R.z);
            fov = 55;
          } else if (a === 1) { camera.position.set(R.x - 0.8, 0.25, R.z + 2.6); look.set(R.x, 2.4, R.z - 2); fov = 60; }
          else if (a === 2) { camera.position.set(R.x, 16, R.z + 6); look.set(R.x, 0, R.z); fov = 50; }
          else {
            const an = f.n * 1.7;
            camera.position.set(R.x + Math.sin(an) * 7, 2.6, R.z + 3 + Math.abs(Math.cos(an)) * 4);
            look.set(R.x, 1.4, R.z);
            fov = 42;
          }
          if (ch === 8) fov *= 1 - 0.07 * down * en;
        }
        if (ch === 9) {
          if (a % 2 === 0) { camera.position.set(R.x + 0.8 + px * 0.2, 1.5, R.z - 3.4); look.set(R.x, 1.2, R.z); fov = 34; }
          else { camera.position.set(R.x - 5, 1.6, R.z + 5); look.set(R.x + 2, 1.2, R.z); fov = 45; }
        }
        if (ch === 10) {
          const T = truck.position;
          if (a % 3 === 0) { camera.position.set(T.x + 9, 1.2, T.z + 7); look.set(T.x, 1.2, T.z); fov = 45; }
          else if (a % 3 === 1) { camera.position.set(T.x + 12, 2.5, T.z); look.set(T.x - 20, 3, T.z); fov = 55; }
          else { camera.position.set(T.x + 40, 60, T.z + 50); look.set(T.x - 10, 0, T.z); fov = 40; }
        }

        // a hand-held drift on every shot
        const dist = camera.position.distanceTo(look) * (pov.visible || edgeView.visible ? 0.004 : 0.03);
        camera.position.x += Math.sin(t * 0.43) * dist;
        camera.position.y += Math.sin(t * 0.57) * dist * 0.5;
        camera.position.z += Math.cos(t * 0.39) * dist;

        // phrase changes: a page turn, the camera rolls and the paper pops pink
        const pb = pu * 16;
        const turn = pb < 0.6 && f.ph > 0 ? (1 - pb / 0.6) ** 2 : 0;
        scene.background.copy(BG).lerp(POP, turn * 0.8);
        scene.fog.color.copy(scene.background);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (ch === 5 && a !== 1 && u >= 0.2) camera.rotateZ(Math.sin(t * 1.5) * 0.25);
        if (turn > 0) camera.rotateZ((f.ph % 2 ? 1 : -1) * turn * 0.5);
      },
    };
  },
};
