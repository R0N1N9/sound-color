// Move Me — wanting to be moved; a room that pulls you onto the floor.
// STYLE: liquid chrome, Y2K: everything is polished metal reflecting a sky
// that is not there, with gold where the rhythm lands.
// STORY: the ronin parks outside a club and walks in, stands at the edge
// telling themselves they are only watching, feels the floor pull, steps in,
// hides behind the camera for a while, then gets taken by the beat: ribbons,
// lasers, the whole room as one body. Lights up, floor empty, still moving;
// and still dancing out on the street beside the SUV as the sky goes blue.
//   0 the SUV parks under the sign (title)   1 from the SUV to the door
//   2 at the edge, only watching; a gold foot that will not keep still
//   3 the floor pulls: stepping in           4 behind the camera, flash on the bar
//   5 taken: ribbons wrap the dancer         6 the crowd finds the same pulse
//   7 the whole room as one body             8 lights up, floor empty, still moving
//   9 outside by the SUV at first light, still dancing
const MARKS = [0, 0.05, 0.15, 0.26, 0.37, 0.48, 0.59, 0.7, 0.83, 0.92];
const HEAT = [0.35, 0.45, 0.5, 0.6, 0.65, 0.75, 0.85, 1, 0.6, 0.45];
const RUN = [16, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

// a matcap: a little sphere painted with the sky and floor it pretends to reflect
function matcap(THREE, [top, horizon, glint, bottom]) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top);
  g.addColorStop(0.47, horizon);
  g.addColorStop(0.53, glint);
  g.addColorStop(1, bottom);
  x.fillStyle = g;
  x.beginPath();
  x.arc(128, 128, 128, 0, Math.PI * 2);
  x.fill();
  const h = x.createRadialGradient(88, 74, 0, 88, 74, 70);
  h.addColorStop(0, 'rgba(255,255,255,0.95)');
  h.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = h;
  x.fillRect(0, 0, 256, 256);
  const r = x.createRadialGradient(128, 128, 90, 128, 128, 128);
  r.addColorStop(0, 'rgba(0,0,0,0)');
  r.addColorStop(1, 'rgba(0,0,0,0.75)');
  x.fillStyle = r;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// a hand, palm down, fingers forward along -z; curl bends the fingers under (radians)
function hand(THREE, mat, curl = 0.3, side = 1) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.026, 0.085), mat));
  for (let n = 0; n < 4; n++) {
    const len = [0.05, 0.058, 0.055, 0.044][n];
    const k = new THREE.Group();
    k.position.set((n - 1.5) * 0.019 * side, 0, -0.042);
    k.rotation.x = -curl;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.017, len * 0.55), mat);
    a.position.z = -len * 0.27;
    const j = new THREE.Group();
    j.position.z = -len * 0.55;
    j.rotation.x = -curl * 1.2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.016, len * 0.5), mat);
    b.position.z = -len * 0.24;
    j.add(b);
    k.add(a, j);
    g.add(k);
  }
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.05), mat);
  th.position.set(-0.048 * side, -0.006, -0.015);
  th.rotation.set(0, 0.7 * side, 0);
  g.add(th);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.16, 10), mat);
  wrist.rotation.x = Math.PI / 2;
  wrist.position.z = 0.11;
  g.add(wrist);
  return g;
}

// two legs from the shin down, feet pointing along -z: what you see looking down
function legs(THREE, mat, cloth = mat) {
  const g = new THREE.Group();
  g.userData.feet = [-1, 1].map((d) => {
    const leg = new THREE.Group();
    leg.position.x = d * 0.13;
    // the leg runs from the ankle back and up toward the hip, under the eye
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.065, 0.85, 12, 1, true), cloth);
    shin.position.set(0, 0.45, 0.275);
    shin.rotation.x = 0.7;
    const shoe = new THREE.Group();
    shoe.position.set(0, 0.05, 0.04); // pivot at the heel
    shoe.scale.setScalar(1.5);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.26), mat);
    sole.position.z = -0.1;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), mat);
    toe.scale.set(1, 0.7, 1.2);
    toe.position.set(0, -0.005, -0.24);
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.1), new THREE.MeshBasicMaterial({ color: '#1a1206' }));
    lace.position.set(0, 0.045, -0.1);
    shoe.add(lace);
    shoe.add(sole, toe);
    leg.add(shin, shoe);
    g.add(leg);
    return { leg, shoe, d };
  });
  return g;
}

export default {
  kind: '3d',
  look: { fg: '#f2f4fa', accent: '#e6b85c', scrim: '#050507' },
  style: { overlay: '', grade: 'contrast(1.1)', type: 'caps', kick: 0.7 },
  bloom: { strength: 0.45, radius: 0.5, threshold: 0.62 },
  acts: [
    act(1, 'Park up. The bass is already in the pavement.'),
    act(2, 'You stand at the edge and say you are only watching.'),
    act(3, 'The floor keeps lighting up under your feet.'),
    act(4, 'You hide behind the camera for a while.'),
    act(5, 'Then something takes hold, and you stop deciding.'),
    act(6, 'Everyone around you finds the same pulse.'),
    act(7, 'The whole room moves like one body.'),
    act(8, 'Lights up. Floor empty. Still moving.'),
    act(9, 'All the way back to the car, still moving.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const scene = new THREE.Scene();
    const BG = new THREE.Color('#050507'), DAWN = new THREE.Color('#1c2440'), HOUSE = new THREE.Color('#2a2a33');
    scene.background = BG.clone();
    scene.fog = new THREE.Fog('#050507', 14, 40);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
    const chrome = new THREE.MeshMatcapMaterial({ matcap: matcap(THREE, ['#eef2fa', '#161a24', '#ffffff', '#4b5262']) });
    const gold = new THREE.MeshMatcapMaterial({ matcap: matcap(THREE, ['#fff3c4', '#3e2506', '#ffe39a', '#7a4f12']) });
    const dark = new THREE.MeshMatcapMaterial({ matcap: matcap(THREE, ['#4a4f5c', '#07080b', '#8a90a0', '#15171d']) });

    // ---------- outside: the street, the facade, the sign, the SUV ----------
    const outside = new THREE.Group();
    const street = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ color: '#0b0c10' }));
    street.rotation.x = -Math.PI / 2;
    street.position.z = 12;
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(60, 0.15, 0.4), chrome);
    kerb.position.set(0, 0.07, 3.2);
    const facade = new THREE.Mesh(new THREE.BoxGeometry(30, 10, 1), new THREE.MeshBasicMaterial({ color: '#0d0d13' }));
    facade.position.set(0, 5, -0.5);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshBasicMaterial({ color: '#ffd889' }));
    door.position.set(0, 1.3, 0.02);
    const doorGlow = kit.glow(THREE, '#ffb347', 2.6);
    doorGlow.position.set(0, 1.4, 0.4);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5), new THREE.MeshBasicMaterial({
      color: '#ffc46b', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    spill.rotation.x = -Math.PI / 2;
    spill.position.set(0, 0.02, 2.4);
    const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 2.6, 8, 20), chrome);
    pill.rotation.z = Math.PI / 2;
    pill.position.set(0, 3.6, 0.6);
    const signBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.1), gold);
    signBar.position.set(0, 3.6, 1.08);
    const signGlow = kit.glow(THREE, '#e6b85c', 2.2);
    signGlow.position.set(0, 3.6, 1.2);
    // windows up the facade that light in turn on the beat
    const wins = [];
    for (let i = 0; i < 12; i++) {
      const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.7), new THREE.MeshBasicMaterial({ color: '#e6b85c', transparent: true }));
      wn.position.set(-7.5 + (i % 6) * 3 + (i % 6 >= 3 ? 1.2 : 0), 6 + Math.floor(i / 6) * 1.6, 0.02);
      outside.add(wn);
      wins.push(wn);
    }
    const truck = kit.suv3d(THREE, { paint: 0x1a1c24, glass: 0x2a3550 });
    truck.position.set(4.6, 0, 5);
    truck.rotation.y = Math.PI / 2;
    outside.add(street, kerb, facade, door, doorGlow, spill, pill, signBar, signGlow, truck);
    scene.add(outside);

    // ---------- inside: the floor, the crowd, the mirror balls, the ribbons ----------
    const inside = new THREE.Group();
    const C = new THREE.Vector3(0, 0, -12);
    const E = new THREE.Vector3(C.x - 6.2, 0, C.z + 4.2); // the edge of the floor
    const TN = 18, tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.94, 0.94), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.82 }), TN * TN);
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < TN * TN; i++) {
      dummy.position.set(C.x + (i % TN) - TN / 2 + 0.5, 0, C.z + Math.floor(i / TN) - TN / 2 + 0.5);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      tiles.setMatrixAt(i, dummy.matrix);
      tiles.setColorAt(i, col.set('#101018'));
    }
    inside.add(tiles);
    const balls = [];
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 1), chrome);
      b.position.set(C.x - 4 + i * 4, 5.2 + (i % 2) * 0.6, C.z - 2 + (i % 2) * 3);
      inside.add(b);
      balls.push(b);
    }
    const crowd = [];
    for (let i = 0; i < 16; i++) {
      const fg = kit.walker3d(THREE);
      fg.traverse((o) => { if (o.material) o.material = chrome; });
      const a = (i / 16) * TAU + rnd(i, 1) * 0.3, r = 2.6 + rnd(i, 2) * 3.2;
      fg.userData.home = new THREE.Vector3(C.x + Math.cos(a) * r, 0, C.z + Math.sin(a) * r);
      fg.userData.face = Math.atan2(C.x - fg.userData.home.x, C.z - fg.userData.home.z) + Math.PI;
      fg.userData.k = rnd(i, 3);
      inside.add(fg);
      crowd.push(fg);
    }
    const SEG = 90;
    const ribbons = [chrome, gold].map((m) => {
      const r = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.28, 0.22), m, SEG);
      inside.add(r);
      return r;
    });
    const lasers = [];
    for (let i = 0; i < 6; i++) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 30), new THREE.MeshBasicMaterial({
        color: i % 2 ? '#e6b85c' : '#c9d6ff', transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      l.position.set(C.x, 6, C.z - 8);
      inside.add(l);
      lasers.push(l);
    }
    scene.add(inside);

    // the ronin, in gold, and their reflection under the floor
    const me = kit.walker3d(THREE);
    me.traverse((o) => { if (o.material) o.material = gold; });
    const mirror = kit.walker3d(THREE);
    mirror.traverse((o) => { if (o.material) o.material = gold; });
    mirror.scale.y = -1;
    scene.add(me, mirror);
    const myLegs = legs(THREE, gold, dark), myLegsUnder = legs(THREE, gold, dark);
    myLegsUnder.scale.y = -1;
    scene.add(myLegs, myLegsUnder);
    const myHands = [-1, 1].map((d) => {
      const hh = hand(THREE, gold, 0.25, -d);
      camera.add(hh);
      return hh;
    });
    scene.add(camera);

    // a veil over the lens: dips between angles, the flash, soft light on new phrases
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 20;
    camera.add(veil);

    const look = new THREE.Vector3(), V = new THREE.Vector3(), POS = new THREE.Vector3(), FWD = new THREE.Vector3();
    const DOOR = new THREE.Vector3(0, 0, 0.6), CAR = new THREE.Vector3(3.3, 0, 4.1);

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down: dn } = f;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.7));
        const run = every(f, RUN[ch]);
        const fr = run.i, ru = run.u, k = fr;
        const bob = bounce(f);
        const out = ch <= 1 || ch === 9;
        outside.visible = out;
        inside.visible = !out;
        scene.fog.near = out ? 18 : 10;
        const sky = ch === 9 ? smooth(0, 1, u) : 0, house = ch === 8 ? smooth(0, 0.2, u) : 0;
        scene.background.copy(BG).lerp(DAWN, sky).lerp(HOUSE, house * 0.7);
        scene.fog.color.copy(scene.background);

        signGlow.material.opacity = 0.55 + 0.45 * beat;
        signBar.scale.x = 0.6 + 0.4 * beat;
        doorGlow.material.opacity = 0.7 + 0.3 * beat;
        wins.forEach((wn, i) => { wn.material.opacity = (i + Math.floor(bar)) % 4 === 0 ? 0.9 : 0.12 + 0.1 * (1 - sky); });

        // the floor: tiles light in a travelling pattern on the beat; dimmer at the edges of the night
        const lit = [0, 0, 0.6, 0.8, 0.8, 1, 1, 1.2, 0.35, 0][ch];
        const step = Math.floor(bar);
        if (!out) {
          for (let i = 0; i < TN * TN; i++) {
            const gx = i % TN, gz = Math.floor(i / TN);
            let on = rnd(gx * 3 + gz * 7, step) < 0.18 * lit || ((gx + gz + step) % 6 === 0 && ch >= 5 && ch <= 7);
            // in the pulling chapter, a path of light from the edge to the middle
            if (ch === 3) { const d = Math.hypot(gx - 3.3, gz - 13.2) - (step % 8) * 1.6; on = on || Math.abs(d) < 0.8; }
            col.set(on ? (rnd(i, step) < 0.5 ? '#e6b85c' : '#b9c6ee') : '#0d0d14').multiplyScalar(on ? (0.4 + 0.6 * beat) * lit + 0.15 : 1);
            tiles.setColorAt(i, col);
          }
          tiles.instanceColor.needsUpdate = true;
        }
        balls.forEach((b, i) => { b.rotation.y = t * (0.4 + i * 0.1); b.scale.setScalar(1 + 0.08 * dn * heat); });
        lasers.forEach((l, i) => {
          l.visible = ch >= 5 && ch <= 7;
          l.rotation.set(-0.4 + Math.sin(t * 0.7 + i) * 0.3, (i - 2.5) * 0.25 + Math.sin(t * 0.5 + i * 2) * 0.4 + (ch === 7 ? Math.floor(bar / 2) * 0.3 : 0), 0);
          l.material.opacity = 0.2 + 0.45 * beat;
        });

        // the crowd: bouncing at first, dancing once the room is one; gone when the lights come up
        crowd.forEach((fg) => {
          fg.visible = ch >= 2 && ch <= 7;
          fg.position.copy(fg.userData.home);
          fg.rotation.set(0, fg.userData.face, 0);
          if (ch <= 4) fg.position.y += Math.abs(Math.sin((bar + fg.userData.k) * Math.PI)) * 0.1;
          else kit.dance3d(fg, bar + (ch >= 6 ? 0 : fg.userData.k * 2), fg.userData.face);
          if (ch === 4 && dn > 0.5) fg.rotation.z = 0; // frozen in the flash
        });

        // ---------- the ronin ----------
        me.visible = true;
        me.rotation.set(0, 0, 0);
        me.scale.set(1, 1, 1);
        if (me.userData.cam) me.userData.cam.visible = false;
        let flash = 0;
        if (ch === 0) {
          me.visible = u > 0.6;
          me.position.copy(CAR);
          me.rotation.y = Math.PI * 0.85;
        } else if (ch === 1) {
          const wk = smooth(0, 0.9, u);
          me.position.lerpVectors(CAR, DOOR, wk);
          me.position.y = (1 - bob) * 0.05;
          me.rotation.set(0, Math.atan2(-3.3, -3.5), Math.sin(bar * Math.PI) * 0.06);
        } else if (ch === 2) {
          me.position.copy(E);
          me.position.y = (1 - bob) * 0.03 * u;
          me.rotation.set(0, Math.atan2(C.x - E.x, C.z - E.z) + Math.PI, Math.sin(bar * Math.PI) * 0.06 * u);
        } else if (ch === 3) {
          // stepping in, one step a beat, a little further each bar
          const s = smooth(0.05, 0.95, u);
          me.position.lerpVectors(E, C, s);
          me.position.y = (1 - bob) * 0.05;
          me.rotation.set(0, Math.atan2(C.x - E.x, C.z - E.z) + Math.PI, Math.sin(bar * Math.PI) * 0.08);
        } else if (ch === 4) {
          me.position.set(C.x - 1.5, 0, C.z + 2.2);
          me.rotation.y = Math.PI + Math.sin(Math.floor(bar / 8) * 2.1) * 0.6;
          flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
        } else if (ch === 9) {
          me.position.set(8.8, 0, 5.6);
          kit.dance3d(me, bar, -Math.PI / 2);
        } else {
          me.position.copy(C);
          kit.dance3d(me, bar, ch === 8 ? t * 0.2 : 0);
        }
        mirror.visible = !out && me.visible;
        mirror.position.set(me.position.x, -me.position.y, me.position.z);
        mirror.rotation.set(-me.rotation.x, me.rotation.y, -me.rotation.z);
        truck.userData.gate.rotation.x = ch === 9 ? 1.2 : 0;

        // ribbons: they find the dancer once the dancer gives in
        const wrap = ch === 5 ? smooth(0, 0.4, u) : ch === 6 || ch === 7 ? 1 : ch === 8 ? 1 - smooth(0, 0.5, u) : 0;
        ribbons.forEach((r, kk) => {
          r.visible = wrap > 0.01 && !out;
          if (!r.visible) return;
          for (let s = 0; s < SEG; s++) {
            const q = s / SEG;
            const a = q * TAU * 2.2 + t * (1.4 + kk * 0.3) * (kk ? -1 : 1) + kk * Math.PI;
            const rad = (1.0 + 0.35 * Math.sin(q * 9 + t * 2 + kk) + 0.25 * dn * heat) * lerp(4, 1, wrap);
            const y = 0.2 + q * 2.6 + Math.sin(q * 12 + t * 3) * 0.15 + beat * 0.2 * Math.sin(q * 20);
            dummy.position.set(C.x + Math.cos(a) * rad, y, C.z + Math.sin(a) * rad);
            dummy.rotation.set(Math.sin(q * 7 + t) * 0.6, -a, 0);
            const sc = Math.sin(q * Math.PI) * (0.6 + 0.4 * wrap);
            dummy.scale.set(1, sc, sc);
            dummy.updateMatrix();
            r.setMatrixAt(s, dummy.matrix);
          }
          r.instanceMatrix.needsUpdate = true;
        });

        // ---------- the framings ----------
        let fov = 46, eyes = null, push = 1;
        const M = me.position;
        if (ch === 0) {
          if (k % 2 === 0) { fov = 40; camera.position.set(lerp(-6, -4.5, u), 1.5, lerp(14, 12.5, u)); look.set(2, 1.8, 2); }
          else { fov = 40; camera.position.set(-2.5, 1.2, 9); look.set(0, 3.2, 0.6); push = 0.4; } // up at the sign
        }
        if (ch === 1) {
          const c = k % 4;
          if (c === 0) { fov = 48; camera.position.set(lerp(-4.5, -3.6, ru), 1.2, lerp(7.5, 6.5, ru)); look.set(M.x, 1.2, M.z); }
          if (c === 1) eyes = 'walk';
          if (c === 2) { fov = 40; camera.position.set(-2.5, 0.8, 1.5); look.set(M.x, 1.3, M.z); push = 0.3; } // from beside the door, them coming
          if (c === 3) { fov = 44; camera.position.set(2.5, 2.4, 6.5); look.set(0, 3.2, 0.6); push = 0.4; } // the sign pulsing
        }
        if (ch === 2) {
          const c = k % 4;
          if (c === 0) { fov = 44; camera.position.set(C.x - 9.6, 2.0, C.z + 8.4); look.set(C.x - 3, 1.0 + ru * 0.3, C.z + 1.5); }
          if (c === 1) eyes = 'tap';
          if (c === 2) { fov = 50; const a = t * 0.2; camera.position.set(C.x + Math.cos(a) * 4, 1.2, C.z + Math.sin(a) * 4); look.set(C.x, 1.2, C.z); } // in among the crowd
          if (c === 3) { fov = 38; camera.position.set(M.x + 1.8, 1.3, M.z + 2.2); look.set(M.x, 1.3, M.z); push = 0.3; } // their face, nodding despite themselves
        }
        if (ch === 3) {
          const c = k % 4;
          if (c === 0) { fov = 50; camera.position.set(C.x - 2, 7, C.z + 9); look.set(lerp(E.x, C.x, 0.5), 0, lerp(E.z, C.z, 0.5)); }
          if (c === 1) eyes = 'step';
          if (c === 2) { fov = 44; camera.position.set(M.x + 0.8, 0.35, M.z - 2.4); look.set(M.x, 0.5, M.z); push = 0; } // low on the feet and the lit tiles
          if (c === 3) { fov = 46; camera.position.set(M.x - 2.4, 1.7, M.z + 3); look.set(C.x, 1.2, C.z); } // following them in
        }
        if (ch === 4) {
          const c = k % 3;
          if (c === 0) { fov = 44; camera.position.set(M.x + 2.5, 1.7, M.z + 2.5); look.set(M.x, 1.4, M.z); }
          if (c === 1) { fov = 40; camera.position.set(M.x, 1.4, M.z + 0.2); look.set(C.x + 1.5, 1.2, C.z - 2); me.visible = mirror.visible = false; } // what the lens sees
          if (c === 2) { fov = 52; camera.position.set(C.x + 4, 2.6, C.z - 4); look.set(M.x, 1.2, M.z); } // reverse, the flash coming at us
        }
        if (ch === 5) {
          const c = k % 4;
          if (c === 0 || c === 2) { const a = t * 0.35 + 0.8 + c; fov = 55; camera.position.set(C.x + Math.cos(a) * 2.4, 2.6 + Math.sin(t * 0.6) * 0.2, C.z + Math.sin(a) * 2.4); look.set(C.x, 1.2, C.z); push = 0; }
          if (c === 1) { fov = 60; camera.position.set(C.x + 0.4, 0.3, C.z + 2.4); look.set(C.x, 2.4, C.z); } // low, up through the ribbons
          if (c === 3) eyes = 'hands';
        }
        if (ch === 6) {
          const c = k % 4;
          if (c === 0) { fov = 46; camera.position.set(C.x + 6, 2.2, C.z + 6); look.set(C.x, 1.2, C.z); }
          if (c === 1) { const hd = crowd[k % crowd.length].position; fov = 40; camera.position.set(hd.x + 1.5, 1.4, hd.z + 1.5); look.set(hd.x, 1.2, hd.z); } // close on a stranger, in step
          if (c === 2) eyes = 'step';
          if (c === 3) { fov = 60; camera.position.set(C.x, 0.4, C.z + 7); look.set(C.x, 4.5, C.z - 2); } // the balls and lasers overhead
        }
        if (ch === 7) {
          const c = k % 4;
          if (c === 0) { fov = 60; camera.position.set(C.x + Math.sin(t * 0.2) * 0.5, lerp(11, 13, ru), C.z + 0.6); look.copy(C); }
          if (c === 1) { const a = t * 0.8 + k; fov = 58; camera.position.set(C.x + Math.cos(a) * 2.2, 1.8, C.z + Math.sin(a) * 2.2); look.set(C.x, 1.2, C.z); push = 0; }
          if (c === 2) eyes = 'hands';
          if (c === 3) { fov = 50; camera.position.set(C.x - 7, 3.5, C.z + 3); look.set(C.x, 1, C.z); }
        }
        if (ch === 8) {
          const c = k % 3;
          if (c === 0) { fov = 46; camera.position.set(C.x + lerp(1.5, 0.8, u), lerp(0.6, 0.9, u), C.z + lerp(6.5, 4.8, u)); look.set(C.x, 0.9, C.z); }
          if (c === 1) eyes = 'hands';
          if (c === 2) { fov = 55; camera.position.set(C.x - 8, 6, C.z + 8); look.set(C.x, 0.5, C.z); } // wide, the empty room
        }
        if (ch === 9) {
          const c = k % 3;
          if (c === 0) { fov = 46; camera.position.set(2, 1.6, 12); look.set(M.x - 2, 1.3, M.z); }
          if (c === 1) eyes = 'hands';
          if (c === 2) { fov = 40; camera.position.set(M.x + 1.5, 0.6, M.z + 3.4); look.set(M.x - 1.2, 1.3, M.z); push = 0.3; } // low, the open tailgate behind them
        }

        // first person: their own feet (and hands) under them
        const legsOn = eyes === 'walk' || eyes === 'tap' || eyes === 'step' || eyes === 'hands';
        myLegs.visible = legsOn;
        myLegsUnder.visible = legsOn && !out;
        myHands.forEach((hh) => { hh.visible = eyes === 'hands'; });
        if (legsOn) {
          me.visible = false;
          mirror.visible = false;
          POS.copy(M).setY(0);
          const face = eyes === 'hands' ? 0.6 + t * 0.15 : me.rotation.y;
          FWD.set(-Math.sin(face), 0, -Math.cos(face));
          myLegs.position.copy(POS).addScaledVector(FWD, 0.55);
          myLegs.rotation.set(0, face, 0);
          myLegs.userData.feet.forEach(({ leg, shoe, d }, n) => {
            leg.position.set(0, 0, 0);
            shoe.rotation.x = 0;
            if (eyes === 'tap' && d > 0) shoe.rotation.x = 0.35 * Math.max(0, Math.sin(bar * Math.PI * 2)) * smooth(0, 0.3, ru);
            if (eyes !== 'tap') {
              const st = Math.sin(bar * Math.PI + n * Math.PI);
              leg.position.z = -st * (eyes === 'walk' ? 0.3 : 0.16);
              leg.position.y = Math.max(0, st) * 0.07;
              shoe.rotation.x = Math.max(0, st) * 0.25;
            }
          });
          myLegsUnder.position.set(myLegs.position.x, 0, myLegs.position.z);
          myLegsUnder.rotation.copy(myLegs.rotation);
          myLegsUnder.userData.feet.forEach((ft, n) => {
            const src = myLegs.userData.feet[n];
            ft.leg.position.copy(src.leg.position);
            ft.shoe.rotation.x = src.shoe.rotation.x;
          });
          fov = 75;
          camera.position.copy(POS).addScaledVector(FWD, -0.05).setY(1.6 + (eyes === 'tap' ? 0 : (1 - bob) * 0.05));
          look.copy(POS).addScaledVector(FWD, eyes === 'walk' ? 1.6 : 0.9);
          myHands.forEach((hh, n) => {
            const d = n ? 1 : -1, sw = Math.sin(bar * Math.PI + n * Math.PI);
            hh.position.set(d * (0.17 + 0.02 * sw), -0.11 + sw * 0.03, -0.34);
            hh.rotation.set(0.7 + sw * 0.25, d * -0.2, d * 0.25);
          });
          push = 0;
        }
        camera.fov = fov * (1 - 0.025 * beat * heat);
        if (!eyes) {
          camera.position.y += (1 - bob) * 0.04 * heat;
          camera.position.x += Math.sin(t * 0.41) * 0.1;
        }
        V.subVectors(look, camera.position).normalize();
        camera.position.addScaledVector(V, ru * (0.6 + 1.2 * heat) * push);
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // the veil
        const since = bar - fr * RUN[ch];
        let dip = ch > 0 ? Math.exp(-6 * since) * 0.8 : 0;
        if (ch > 0 && u < 0.03) dip = Math.max(dip, 1 - smooth(0, 0.03, u));
        let white = ch === 4 ? 0.45 * flash : 0;
        if (f.pu * 16 < 1 && heat > 0.6) white = Math.max(white, 0.3 * dn * heat);
        if (white > dip) { veil.material.color.set('#fff2d6'); veil.material.opacity = Math.min(0.45, white); }
        else { veil.material.color.set('#000000'); veil.material.opacity = dip; }
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
