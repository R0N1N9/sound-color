// Move Me — wanting to be moved; a room that pulls you onto the floor.
// STYLE: liquid chrome, Y2K: everything is polished metal reflecting a sky
// that is not there, with gold where the rhythm lands.
// STORY: the ronin parks outside a club, stands at the edge, gets taken by the
// beat, and is still dancing after the lights come up.
//   0 the SUV parks under the sign (title)   1 from the SUV to the door
//   2 at the edge of the floor, only watching; then through their eyes, a gold foot
//     that will not keep still          3 taken: ribbons wrap the dancer
//   4 from above: the whole room as one thing   5 lights up, floor empty, still moving;
//     then looking down at their own feet and hands, still going
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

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
  style: { overlay: '', grade: 'contrast(1.1)', type: 'caps' },
  bloom: { strength: 0.45, radius: 0.5, threshold: 0.62 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Park up. The bass is already in the pavement.' },
    { at: 0.32, until: 0.47, text: 'You stand at the edge and say you are only watching.' },
    { at: 0.48, until: 0.63, text: 'Then something takes hold, and you stop deciding.' },
    { at: 0.64, until: 0.81, text: 'The whole room moves like one body.' },
    { at: 0.84, until: 0.97, text: 'Lights up. Floor empty. Still moving.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050507');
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
    // the sign: a chrome pill with a gold bar that pulses
    const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 2.6, 8, 20), chrome);
    pill.rotation.z = Math.PI / 2;
    pill.position.set(0, 3.6, 0.6);
    const signBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.1), gold);
    signBar.position.set(0, 3.6, 1.08);
    const signGlow = kit.glow(THREE, '#e6b85c', 2.2);
    signGlow.position.set(0, 3.6, 1.2);
    const truck = kit.suv3d(THREE, { paint: 0x1a1c24, glass: 0x2a3550 });
    truck.position.set(4.6, 0, 5);
    truck.rotation.y = Math.PI / 2;
    outside.add(street, kerb, facade, door, doorGlow, spill, pill, signBar, signGlow, truck);
    scene.add(outside);

    // ---------- inside: the floor, the crowd, the mirror balls, the ribbons ----------
    const inside = new THREE.Group();
    const C = new THREE.Vector3(0, 0, -12); // centre of the floor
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
      b.material = chrome;
      b.position.set(C.x - 4 + i * 4, 5.2 + (i % 2) * 0.6, C.z - 2 + (i % 2) * 3);
      inside.add(b);
      balls.push(b);
    }
    const crowd = [];
    for (let i = 0; i < 16; i++) {
      const f = kit.walker3d(THREE);
      f.traverse((o) => { if (o.material) o.material = chrome; });
      const a = (i / 16) * TAU + rnd(i, 1) * 0.3, r = 2.6 + rnd(i, 2) * 3.2;
      f.userData.home = new THREE.Vector3(C.x + Math.cos(a) * r, 0, C.z + Math.sin(a) * r);
      f.userData.face = Math.atan2(C.x - f.userData.home.x, C.z - f.userData.home.z) + Math.PI;
      f.userData.k = rnd(i, 3);
      inside.add(f);
      crowd.push(f);
    }
    // two ribbons, chrome and gold, each a chain of small plates on a moving helix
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
    // first person: their own legs on the floor (and under it, reflected), their hands on the camera
    const myLegs = legs(THREE, gold, dark), myLegsUnder = legs(THREE, gold, dark);
    myLegsUnder.scale.y = -1;
    scene.add(myLegs, myLegsUnder);
    const myHands = [-1, 1].map((d) => {
      const hh = hand(THREE, gold, 0.25, -d);
      camera.add(hh);
      return hh;
    });
    scene.add(camera);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const out = shot <= 1;
        outside.visible = out;
        inside.visible = !out;
        scene.fog.near = out ? 18 : 10;

        signGlow.material.opacity = 0.55 + 0.45 * beat;
        signBar.scale.x = 0.6 + 0.4 * beat;
        doorGlow.material.opacity = 0.7 + 0.3 * beat;

        // the floor: tiles light in a travelling pattern on the beat, dimmer once it is over
        const lit = shot === 5 ? 0.35 : shot === 2 ? 0.6 : 1;
        const step = Math.floor(bar);
        for (let i = 0; i < TN * TN; i++) {
          const gx = i % TN, gz = Math.floor(i / TN);
          const on = rnd(gx * 3 + gz * 7, step) < 0.18 * lit || ((gx + gz + step) % 6 === 0 && shot >= 3 && shot < 5);
          col.set(on ? (rnd(i, step) < 0.5 ? '#e6b85c' : '#b9c6ee') : '#0d0d14').multiplyScalar(on ? (0.4 + 0.6 * beat) * lit + 0.15 : 1);
          tiles.setColorAt(i, col);
        }
        tiles.instanceColor.needsUpdate = true;
        balls.forEach((b, i) => { b.rotation.y = t * (0.4 + i * 0.1); });
        lasers.forEach((l, i) => {
          l.visible = shot === 3 || shot === 4;
          l.rotation.set(-0.4 + Math.sin(t * 0.7 + i) * 0.3, (i - 2.5) * 0.25 + Math.sin(t * 0.5 + i * 2) * 0.4, 0);
          l.material.opacity = 0.25 + 0.4 * beat;
        });

        // the crowd bounces; it goes home in the last shot
        crowd.forEach((f) => {
          f.visible = shot >= 2 && shot <= 4;
          f.position.copy(f.userData.home);
          if (shot === 2) f.position.y += Math.abs(Math.sin((bar + f.userData.k) * Math.PI)) * 0.1;
          else kit.dance3d(f, bar + f.userData.k * 2, f.userData.face);
          if (shot === 2) f.rotation.set(0, f.userData.face, 0);
        });

        // the ronin
        me.rotation.set(0, 0, 0);
        if (shot === 0) {
          me.visible = smooth(0.55, 0.7, u) > 0.5;
          me.position.set(3.3, 0, 4.1);
          me.rotation.y = Math.PI * 0.85;
        } else if (shot === 1) {
          me.visible = true;
          const w = smooth(0, 0.95, u);
          me.position.set(lerp(3.3, 0, w), Math.abs(Math.sin(u * 30)) * 0.04, lerp(4.1, 0.6, w));
          me.rotation.y = Math.atan2(-3.3, -3.5);
        } else if (shot === 2) {
          // at the edge: still, but the head starts to nod
          me.position.set(C.x - 6.2, Math.abs(Math.sin(bar * Math.PI)) * 0.03 * u, C.z + 4.2);
          me.rotation.set(0, Math.atan2(C.x - me.position.x, C.z - me.position.z) + Math.PI, Math.sin(bar * Math.PI) * 0.05 * u);
        } else {
          me.position.copy(C);
          kit.dance3d(me, bar, shot === 5 ? t * 0.2 : 0);
        }
        me.visible = shot === 0 ? me.visible : true;
        mirror.visible = !out;
        mirror.position.set(me.position.x, -me.position.y, me.position.z);
        mirror.rotation.set(-me.rotation.x, me.rotation.y, -me.rotation.z);

        // ribbons: they find the dancer once the dancer gives in
        const wrap = shot === 3 ? smooth(0, 0.4, u) : shot === 4 || shot === 5 ? 1 : 0;
        ribbons.forEach((r, k) => {
          r.visible = wrap > 0 && !(shot === 5 && u >= 0.5);
          for (let s = 0; s < SEG; s++) {
            const q = s / SEG;
            const a = q * TAU * 2.2 + t * (1.4 + k * 0.3) * (k ? -1 : 1) + k * Math.PI;
            const rad = (1.0 + 0.35 * Math.sin(q * 9 + t * 2 + k)) * lerp(4, 1, wrap) * (shot === 5 ? 1.3 : 1);
            const y = 0.2 + q * 2.6 + Math.sin(q * 12 + t * 3) * 0.15 + beat * 0.15 * Math.sin(q * 20);
            dummy.position.set(C.x + Math.cos(a) * rad, y, C.z + Math.sin(a) * rad);
            dummy.rotation.set(Math.sin(q * 7 + t) * 0.6, -a, 0);
            const sc = Math.sin(q * Math.PI) * (0.6 + 0.4 * wrap);
            dummy.scale.set(1, sc, sc);
            dummy.updateMatrix();
            r.setMatrixAt(s, dummy.matrix);
          }
          r.instanceMatrix.needsUpdate = true;
        });

        camera.fov = [40, 48, 44, 55, 60, 46][shot];
        if (shot === 0) { camera.position.set(lerp(-6, -4.5, u), 1.5, lerp(14, 12.5, u)); look.set(2, 1.8, 2); }
        if (shot === 1) { camera.position.set(lerp(-4.5, -3.6, u), 1.2, lerp(7.5, 6.5, u)); look.set(lerp(2.6, 0.6, u), 1.2, lerp(3.6, 1.2, u)); }
        if (shot === 2) { camera.position.set(C.x - 9.6, 2.0, C.z + 8.4); look.set(C.x - 3, 1.0 + u * 0.3, C.z + 1.5); }
        if (shot === 3) {
          const a = t * 0.35 + 0.8;
          camera.position.set(C.x + Math.cos(a) * 2.2, 2.6 + Math.sin(t * 0.6) * 0.2, C.z + Math.sin(a) * 2.2);
          look.set(C.x, 1.2, C.z);
        }
        if (shot === 4) { camera.position.set(C.x + Math.sin(t * 0.2) * 0.5, lerp(11, 13, u), C.z + 0.6); look.copy(C); }
        if (shot === 5) { camera.position.set(C.x + lerp(1.5, 0.8, u), lerp(0.6, 0.9, u), C.z + lerp(6.5, 4.8, u)); look.set(C.x, 0.9, C.z); }
        // first person: at the edge, looking down at a foot that taps anyway; at the end,
        // looking down at both feet and hands, still dancing on the dim floor
        const edgeEyes = shot === 2 && u >= 0.5, endEyes = shot === 5 && u >= 0.5;
        const eyes = edgeEyes || endEyes;
        myLegs.visible = myLegsUnder.visible = eyes;
        myHands.forEach((hh) => { hh.visible = endEyes; });
        if (eyes) {
          me.visible = false;
          mirror.visible = false;
          const pos = edgeEyes ? new THREE.Vector3(C.x - 6.2, 0, C.z + 4.2) : C.clone();
          const face = edgeEyes ? Math.atan2(C.x - pos.x, C.z - pos.z) + Math.PI : 0.6 + t * 0.15;
          const fwd = new THREE.Vector3(-Math.sin(face), 0, -Math.cos(face));
          const bounce = endEyes ? Math.abs(Math.sin(bar * Math.PI)) * 0.05 : 0;
          myLegs.position.copy(pos).addScaledVector(fwd, 0.55);
          myLegs.rotation.set(0, face, 0);
          myLegs.userData.feet.forEach(({ leg, shoe, d }, n) => {
            leg.position.z = 0;
            leg.position.y = 0;
            shoe.rotation.x = 0;
            if (edgeEyes && d > 0) shoe.rotation.x = 0.35 * Math.max(0, Math.sin(bar * Math.PI * 2)) * smooth(0.5, 0.7, u); // the toe taps
            if (endEyes) {
              const st = Math.sin(bar * Math.PI + n * Math.PI);
              leg.position.z = -st * 0.16;
              leg.position.y = Math.max(0, st) * 0.07;
              shoe.rotation.x = Math.max(0, st) * 0.25;
            }
          });
          myLegsUnder.position.set(myLegs.position.x, 0, myLegs.position.z);
          myLegsUnder.rotation.copy(myLegs.rotation);
          myLegsUnder.userData.feet.forEach((f, n) => {
            const src = myLegs.userData.feet[n];
            f.leg.position.copy(src.leg.position).setY(src.leg.position.y);
            f.shoe.rotation.x = src.shoe.rotation.x;
          });
          camera.fov = 75;
          camera.position.copy(pos).addScaledVector(fwd, -0.05).setY(1.6 + bounce);
          look.copy(pos).addScaledVector(fwd, edgeEyes ? 1.0 : 0.9);
          myHands.forEach((hh, n) => {
            const d = n ? 1 : -1, sw = Math.sin(bar * Math.PI + n * Math.PI);
            hh.position.set(d * (0.17 + 0.02 * sw), -0.11 + sw * 0.03, -0.34);
            hh.rotation.set(0.7 + sw * 0.25, d * -0.2, d * 0.25);
          });
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
