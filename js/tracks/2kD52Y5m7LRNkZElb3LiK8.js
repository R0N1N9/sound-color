// Cosmopolitan — glamour and ease, a city that wants you out tonight;
// clipped house rhythm, everything polished.
// STYLE: art-deco gold. Black lacquer towers outlined in gold line, stepped
// crowns, searchlights, a ballroom floor laid as a sunburst fan.
// STORY: the ronin watches the city from the tailgate at its edge, drives in,
// waits at a gold door until it opens, watches the dancers from the wall,
// photographs them, steps in, and the floor becomes a medallion. At dawn the
// SUV rolls back out with the shine still on it.
//   0 the skyline and its searchlights (title)
//   1 the edge of town: tailgate up, the ronin looking in, a photo of the skyline
//   2 the drive in: hands on the wheel, the SUV down the avenue of towers
//   3 the gold door, shut; a knock on every bar until it swings open
//   4 inside, by the columns: everyone else already dancing
//   5 the camera comes up: viewfinder on the dancers, a flash per bar
//   6 stepping onto the fan floor; the crowd opens a ring
//   7 climax: own feet turning on the gold, the room spinning around
//   8 peak: from above, the floor a medallion with the ronin at its centre
//   9 coda: dawn, the SUV back out of the avenue, a last sit on the tailgate
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.45, 0.56, 0.68, 0.8, 0.9];

export default {
  kind: '3d',
  look: { fg: '#f6e7c1', accent: '#d4a84a', scrim: '#070605' },
  style: { overlay: 'grain', grade: 'contrast(1.08)', type: 'caps', kick: 0.5 },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.5 },
  acts: [
    { at: 0.055, until: 0.135, text: 'From out here the city looks like a promise.' },
    { at: 0.145, until: 0.235, text: 'Put the good coat on. Drive in.' },
    { at: 0.245, until: 0.335, text: 'The door does not open for just anyone.' },
    { at: 0.345, until: 0.445, text: 'Everyone in here already knows the steps.' },
    { at: 0.455, until: 0.555, text: 'Watch first. Keep a few frames for later.' },
    { at: 0.565, until: 0.675, text: 'Then stop watching. Step in.' },
    { at: 0.685, until: 0.795, text: 'Gold underfoot. Do not look down for long.' },
    { at: 0.805, until: 0.895, text: 'From above, the whole night is one pattern.' },
    { at: 0.91, until: 0.985, text: 'Morning. Keep the shine for the road.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const GOLD = new THREE.Color('#d4a84a'), DARK = new THREE.Color('#0b0a08');
    const NIGHT = new THREE.Color('#070605'), DAWN = new THREE.Color('#3b2a24');
    const scene = new THREE.Scene();
    scene.background = NIGHT.clone();
    scene.fog = new THREE.Fog('#070605', 40, 260);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 1000);
    scene.add(camera);
    const gold = new THREE.MeshBasicMaterial({ color: GOLD });
    const goldLine = new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.85 });
    const black = new THREE.MeshBasicMaterial({ color: DARK });

    // a deco tower: stacked stepped boxes, every edge in gold line
    const city = new THREE.Group();
    const tower = (x, z, hgt, wd, seed) => {
      const g = new THREE.Group();
      let y = 0, s = wd;
      const tiers = 3 + Math.floor(rnd(seed, 1) * 3);
      for (let i = 0; i < tiers; i++) {
        const th = i === 0 ? hgt : hgt * (0.12 + 0.05 * rnd(seed, i + 2));
        const geo = new THREE.BoxGeometry(s, th, s);
        const box = new THREE.Mesh(geo, black);
        box.position.y = y + th / 2;
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), goldLine);
        edges.position.copy(box.position);
        g.add(box, edges);
        if (i === 0) for (let f = -1; f <= 1; f += 2) {
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.15, th * 0.9, 0.15), gold);
          fin.position.set(f * s * 0.25, th * 0.45, s / 2 + 0.05);
          g.add(fin);
        }
        y += th;
        s *= 0.72;
      }
      const spire = new THREE.Mesh(new THREE.ConeGeometry(s * 0.3, hgt * 0.2, 4), gold);
      spire.position.y = y + hgt * 0.1;
      g.add(spire);
      g.position.set(x, 0, z);
      return g;
    };
    for (let i = 0; i < 26; i++) {
      for (const side of [-1, 1]) {
        city.add(tower(side * (9 + rnd(i, side + 5) * 8), -i * 14 + 20, 18 + rnd(i, side + 9) * 30, 5 + rnd(i, side + 3) * 3, i * 2 + (side > 0 ? 1 : 0)));
      }
    }
    scene.add(city);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(14, 520), new THREE.MeshBasicMaterial({ color: '#100e0a' }));
    street.rotation.x = -Math.PI / 2;
    street.position.z = -150;
    scene.add(street);
    const dashMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true });
    const dashes = new THREE.Group();
    for (let i = 0; i < 80; i++) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.02, 90 - i * 7);
      dashes.add(d);
    }
    scene.add(dashes);
    // street lamps: gold globes on posts, each pulsing as the beat passes down the line
    const lampGlows = [];
    for (let i = 0; i < 24; i++) for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4, 0.12), black);
      post.position.set(side * 6.2, 2, 30 - i * 14);
      const gl = kit.glow(THREE, '#f3d58c', 1.6);
      gl.position.set(side * 6.2, 4.1, 30 - i * 14);
      gl.userData.i = i;
      lampGlows.push(gl);
      city.add(post, gl);
    }

    // searchlights sweeping from behind the skyline
    const beams = [];
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.ConeGeometry(3, 160, 16, 1, true), new THREE.MeshBasicMaterial({
        color: '#f3d58c', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
      }));
      b.geometry.rotateX(Math.PI);
      b.geometry.translate(0, 80, 0);
      b.position.set((i - 2) * 26, 0, -220);
      beams.push(b);
      scene.add(b);
    }

    // the gold door: a frame, a fan, and a leaf that swings open on its hinge
    const door = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5, 0.3), gold);
    frame.position.y = 2.5;
    const spill = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.5, 0.32), new THREE.MeshBasicMaterial({ color: '#fff0c0' }));
    spill.position.set(0, 2.25, 0.02);
    const hinge = new THREE.Group();
    hinge.position.set(-1.3, 0, 0.2);
    const leafMat = new THREE.MeshBasicMaterial({ color: '#120f0a' });
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.5, 0.1), leafMat);
    leaf.position.set(1.3, 2.25, 0);
    const leafTrim = new THREE.LineSegments(new THREE.EdgesGeometry(leaf.geometry), goldLine);
    leafTrim.position.copy(leaf.position);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), gold);
    knob.position.set(2.3, 2.2, 0.08);
    hinge.add(leaf, leafTrim, knob);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24, 0, Math.PI), gold);
    fan.position.y = 5;
    const doorGlow = kit.glow(THREE, '#ffe6a8', 9);
    doorGlow.position.set(0, 2.4, 1.2);
    door.add(frame, spill, hinge, fan, doorGlow);
    door.position.set(6.8, 0, -30);
    door.rotation.y = -Math.PI / 2;
    scene.add(door);
    const truck = kit.suv3d(THREE, { paint: 0x0d0c0a, glass: 0x2a2416, head: 0xffe6a8 });
    scene.add(truck);

    // the ballroom: a sunburst fan floor of alternating gold and black rays, far away from the street
    const room = new THREE.Group();
    room.position.set(0, 0, -600);
    const RAYS = 48, floorR = 16;
    const rays = [];
    const RAY_ON = new THREE.Color('#c39a42'), RAY_OFF = new THREE.Color('#14110b'), RAY_HOT = new THREE.Color('#fff2c4');
    for (let i = 0; i < RAYS; i++) {
      const tri = new THREE.Mesh(new THREE.CircleGeometry(floorR, 1, (i / RAYS) * TAU, TAU / RAYS), new THREE.MeshBasicMaterial({ color: i % 2 ? RAY_OFF : RAY_ON }));
      tri.rotation.x = -Math.PI / 2;
      rays.push(tri);
      room.add(tri);
    }
    const rings = [];
    for (let r = 1; r <= 4; r++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 3.6, r * 3.6 + 0.12, 64), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      rings.push(ring);
      room.add(ring);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 12, 8), black);
      col.position.set(Math.cos(a) * 20, 6, Math.sin(a) * 20);
      const cap = new THREE.LineSegments(new THREE.EdgesGeometry(col.geometry), goldLine);
      cap.position.copy(col.position);
      room.add(col, cap);
    }
    // a chandelier of gold drops that swings on the downbeat
    const chand = new THREE.Group();
    chand.position.y = 11;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const drop = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 4), gold);
      drop.position.set(Math.cos(a) * 2.4, -0.4 - (i % 3) * 0.35, Math.sin(a) * 2.4);
      drop.rotation.x = Math.PI;
      chand.add(drop);
    }
    const chandGlow = kit.glow(THREE, '#f3d58c', 8);
    chand.add(chandGlow);
    room.add(chand);
    // other dancers: tall black silhouettes edged in gold
    const crowd = [];
    for (let i = 0; i < 16; i++) {
      const d = kit.walker3d(THREE, 0x16120b);
      const a = (i / 16) * TAU, r = 6 + rnd(i, 1) * 6;
      d.userData.a = a;
      d.userData.r = r;
      d.userData.ph = rnd(i, 2) * 8;
      crowd.push(d);
      room.add(d);
    }
    const ronin = kit.walker3d(THREE, 0x050403);
    const halo = kit.glow(THREE, '#f3d58c', 3.2);
    halo.position.y = 1.2;
    ronin.add(halo);
    scene.add(ronin);
    const roomLight = kit.glow(THREE, '#f3d58c', 30);
    roomLight.position.set(0, 14, 0);
    room.add(roomLight);
    scene.add(room);

    // the camera-mounted pieces: wheel and hands, the inside of the open back, a viewfinder, a flash card
    const cab = new THREE.Group();
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 32), new THREE.MeshBasicMaterial({ color: '#080706' }));
    wheel.position.set(-0.28, -0.42, -0.65);
    wheel.rotation.x = -0.5;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, 0.6), new THREE.MeshBasicMaterial({ color: '#0a0907' }));
    dash.position.set(0, -0.55, -0.9);
    const dashTrim = new THREE.Mesh(new THREE.BoxGeometry(3, 0.015, 0.02), gold);
    dashTrim.position.set(0, -0.35, -0.6);
    const hands = [-1, 1].map((d) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#3a2b1f' }));
      hnd.position.set(-0.28 + d * 0.27, -0.36, -0.62);
      return hnd;
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2, 0.08), new THREE.MeshBasicMaterial({ color: '#080706' }));
    pillarL.position.set(-0.95, 0.2, -0.9);
    pillarL.rotation.z = -0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.95;
    pillarR.rotation.z = 0.35;
    cab.add(wheel, dash, dashTrim, ...hands, pillarL, pillarR);
    camera.add(cab);
    const boot = new THREE.Group();
    const bootMat = new THREE.MeshBasicMaterial({ color: '#060504', fog: false });
    for (const [w, h, x, y] of [[3, 0.5, 0, -0.66], [3, 0.4, 0, 0.62], [0.6, 2, -1.0, 0], [0.6, 2, 1.0, 0]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), bootMat);
      b.position.set(x, y, -0.9);
      boot.add(b);
    }
    const bootTrim = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.012, 0.02), gold);
    bootTrim.position.set(0, -0.41, -0.84);
    boot.add(bootTrim);
    const boots = [-1, 1].map((d) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.36), bootMat);
      b.position.set(d * 0.12, -0.5, -0.7);
      boot.add(b);
      return b;
    });
    camera.add(boot);
    const vf = new THREE.Group();
    const vfMat = new THREE.MeshBasicMaterial({ color: '#f6e7c1', depthTest: false, transparent: true, opacity: 0.9, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), vfMat);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), vfMat);
      a.position.set(sx * 0.17, sy * 0.1, -0.5);
      b.position.set(sx * 0.2, sy * 0.073, -0.5);
      vf.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.028, 0.032, 32), vfMat);
    focus.position.z = -0.5;
    vf.add(focus);
    vf.traverse((o) => { o.renderOrder = 998; });
    camera.add(vf);
    const flashMat = new THREE.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: 0, depthTest: false, fog: false });
    const flashCard = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flashCard.position.z = -0.4;
    flashCard.renderOrder = 999;
    camera.add(flashCard);

    // the ronin's feet, seen from above on the dance floor
    const feet = new THREE.Group();
    for (const d of [-1, 1]) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.34), new THREE.MeshBasicMaterial({ color: '#050403' }));
      const shine = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.01, 0.06), gold);
      shine.position.set(0, 0.045, -0.12);
      shoe.add(shine);
      shoe.position.set(d * 0.13, 0, 0);
      feet.add(shoe);
    }
    room.add(feet);

    const look = new THREE.Vector3();
    const R = -600; // the ballroom's z
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const en = f.energy ?? 0.7;
        const { i: ch, u } = cut(p, MARKS);
        // cut cadence follows the song: spacious early, every 4 beats at the peak
        const per = ch === 0 ? 16 : ch >= 7 && ch <= 8 ? 4 : ch === 6 && u > 0.5 ? 4 : ch === 9 ? 16 : 8;
        const run = every(f, per);
        const ang = run.i % 4;
        const phrase = every(f, 16);
        const shake = beat * 0.05 * (0.5 + en) * (ch >= 6 && ch <= 8 ? 1.6 : 1);
        const whip = per >= 8 ? smooth(0.9, 1, run.u) ** 2 * (run.i % 2 ? 1 : -1) : 0;

        const inRoom = ch >= 4 && ch <= 8;
        const dawn = ch === 9 ? smooth(0, 0.7, u) : 0;
        scene.background.copy(NIGHT).lerp(DAWN, dawn);
        scene.fog.color.copy(scene.background);
        city.visible = street.visible = dashes.visible = !inRoom;
        beams.forEach((b, i) => {
          b.visible = !inRoom;
          b.rotation.z = Math.sin(t * 0.4 + i * 1.7) * 0.5 + (ch === 0 ? Math.sin(f.n * 0.5 + i) * 0.05 : 0);
          b.rotation.x = Math.cos(t * 0.3 + i) * 0.2;
          b.material.opacity = (0.06 + 0.07 * down) * (1 - dawn * 0.8);
        });
        // street lamps pulse in a wave down the avenue on every beat
        lampGlows.forEach((g) => {
          const k = Math.exp(-3 * (((f.bar * 2 - g.userData.i * 0.5) % 6 + 6) % 6));
          g.material.opacity = (0.4 + 0.6 * k) * (1 - dawn * 0.6);
          g.scale.setScalar(1.2 + 1.4 * k);
        });
        dashMat.opacity = 0.6 + 0.4 * beat;
        cab.visible = boot.visible = vf.visible = feet.visible = false;
        door.visible = ch >= 2 && ch <= 3;
        truck.visible = ch === 1 || ch === 2 || ch === 3 || ch === 9;
        room.visible = inRoom;
        roomLight.visible = ch !== 7;
        ronin.visible = false;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.setScalar(1);
        halo.scale.setScalar(3.2);
        if (ronin.userData.cam) ronin.userData.cam.visible = false;
        truck.userData.gate.rotation.x = 0;
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = 0; });
        camera.fov = 55;
        let flash = 0.28 * phrase.hit; // a soft gold frame on every phrase change, like a splice

        // the floor flashes ray by ray on the beat; faster and hotter the closer we get to the peak
        const heat = ch === 4 ? 0.4 : ch === 5 ? 0.5 : ch === 6 ? 0.5 + 0.4 * u : ch === 7 ? 1 : 0.7;
        const lit = Math.floor(bar * (ch >= 7 ? 4 : 2)) % RAYS;
        rays.forEach((r, i) => {
          const on = i % 2 === 0;
          r.material.color.copy(on ? RAY_ON : RAY_OFF);
          const d = (i - lit + RAYS) % RAYS;
          if (on && d < 6 + heat * 10) r.material.color.lerp(RAY_HOT, (0.3 + 0.6 * beat) * heat);
          if (!on && ch >= 7) r.material.color.lerp(RAY_ON, 0.25 * down);
        });
        rings.forEach((rg, i) => { rg.material.opacity = 0.5 + 0.5 * Math.exp(-3 * ((f.bar - i * 0.5) % 2)); });
        chand.rotation.y = t * 0.2;
        chand.rotation.z = Math.sin(f.bar * Math.PI / 2) * 0.04 * (0.5 + down);
        chandGlow.material.opacity = 0.5 + 0.5 * beat;
        // the crowd: a loose ring that tightens around the ronin as the night builds
        const ringR = ch >= 6 ? lerp(1, 0.75, ch === 6 ? u : 1) : 1;
        const spin = ch >= 7 ? t * 0.25 : t * 0.05;
        crowd.forEach((d) => {
          const a = d.userData.a + spin, r = d.userData.r * ringR + (ch >= 6 ? 1.2 : 0);
          d.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
          kit.dance3d(d, (ch >= 7 ? bar : bar / 2) + d.userData.ph, Math.atan2(-d.position.x, -d.position.z));
        });

        const C = camera.position;
        if (ch === 0) {
          // the skyline: a slow crane up, searchlights crossing on the downbeat
          C.set(Math.sin(t * 0.25) * 4, 3 + u * 6 + Math.sin(t * 0.7) * 0.3, 60 - u * 12);
          look.set(0, 22, -120);
        }

        if (ch === 1) {
          // the edge of town: the SUV parked backwards, tailgate open to the skyline
          truck.position.set(0, 0, 40);
          truck.rotation.y = Math.PI;
          truck.userData.gate.rotation.x = 1.2;
          ronin.visible = true;
          ronin.position.set(0.3, 0.55 + Math.abs(Math.sin(bar * Math.PI)) * 0.02, 37.2);
          ronin.rotation.x = 0.05 * beat;
          if (u > 0.5) {
            // photographs the skyline, the bulb going once a bar
            kit.shoot3d(THREE, ronin, bar);
            ronin.userData.cam.visible = true;
          }
          if (ang === 0) { C.set(-1.6, 2.2, 47); look.set(0, 8, -60); }
          if (ang === 1) { C.set(4.5, 1.2, 36 + Math.sin(t * 0.3)); look.set(0.3, 1.3, 37.2); }
          if (ang === 2) {
            // first person: sitting in the back, looking out of the open tailgate at the city
            boot.visible = true;
            boots.forEach((b, j) => { b.position.y = -0.5 + Math.abs(Math.sin(bar * Math.PI + j * Math.PI)) * 0.03; });
            ronin.visible = false;
            C.set(0.2, 1.3, 38.6);
            look.set(Math.sin(t * 0.2) * 4, 6, -80);
          }
          if (ang === 3) { C.set(Math.sin(t * 0.2) * 4, 26 - run.u * 4, 52); look.set(0, 0, 32); }
        }

        if (ch === 2) {
          // the drive in, down the avenue of towers
          const z = lerp(32, -250, u);
          truck.position.set(-1.6, 0, z);
          truck.rotation.y = 0;
          truck.userData.wheels.forEach((wh) => { wh.rotation.x = -t * 10; });
          const bob = Math.abs(Math.sin(bar * Math.PI)) * 0.02;
          if (ang === 0) {
            truck.visible = false;
            cab.visible = true;
            wheel.rotation.z = Math.sin(t * 0.8) * 0.08 + Math.sin(bar * Math.PI) * 0.02;
            hands.forEach((hnd, j) => { hnd.position.y = -0.36 + (j === 1 ? 0.02 * beat : 0); });
            C.set(-1.6, 1.45 + bob, z - 1);
            look.set(-1.6, 1.6, z - 31);
          }
          if (ang === 1) { C.set(4.5, 1.2, z - 6); look.set(-1.6, 1, z); }
          if (ang === 2) { C.set(-1.6 + Math.sin(t) * 0.5, 0.5, z - 9); look.set(-1.6, 1, z); }
          if (ang === 3) { C.set(0, 30, z + 14); look.set(-1.6, 0, z - 6); }
        }

        if (ch === 3) {
          // pulled up at the gold door; it stays shut, a knock every bar, and opens at the end
          truck.position.set(3.5, 0, -24);
          truck.rotation.y = 0;
          const open = smooth(0.72, 0.9, u);
          hinge.rotation.y = -open * 1.6;
          doorGlow.material.opacity = 0.3 + 0.7 * open + 0.2 * down;
          ronin.visible = true;
          const walkIn = smooth(0.85, 1, u);
          ronin.position.set(lerp(5.2, 7.2, walkIn), Math.abs(Math.sin(bar * Math.PI)) * 0.03 * (1 - open), -30);
          ronin.rotation.set(0, -Math.PI / 2, 0);
          // a lean in on every downbeat: the knock
          ronin.rotation.z = -0.12 * down * (1 - open);
          if (ang === 0) { C.set(-4, 1.6, -20); look.set(5, 2, -30); }
          if (ang === 1) { C.set(3.4, 1.7, -26.2 + Math.sin(t * 0.4) * 0.3); look.set(6.4, 2, -30.2); }
          if (ang === 2) { C.set(9, 1.4, -30.8); look.set(5, 1.6, -29.5); } // reverse: from inside the door
          if (ang === 3) { camera.fov = 30; C.set(5.4, 2.4, -31.6); look.set(6.8, 2.2, -30.8 + 0.4 * open); }
        }

        if (inRoom) ronin.visible = true;

        if (ch === 4) {
          // at the wall, between columns, watching the floor; nodding on the beat
          ronin.position.set(0, 0, R + 15);
          ronin.rotation.set(0.08 * beat, 0, 0);
          if (ang === 0) { C.set(Math.sin(t * 0.2) * 12, 7, R + 22); look.set(0, 0, R); }
          if (ang === 1) { C.set(2, 1.6, R + 18); look.set(0, 1.4, R + 15); }
          if (ang === 2) { C.set(0, 1.55, R + 15.2); look.set(Math.sin(t * 0.3) * 4, 1.2, R); ronin.visible = false; }
          if (ang === 3) { C.set(-3, 0.6, R + 3); look.set(0, 0.2, R - 3); }
        }

        if (ch === 5) {
          // the camera comes up; a flash once a bar
          ronin.position.set(0, 0, R + 14);
          kit.shoot3d(THREE, ronin, bar);
          ronin.userData.cam.visible = true;
          if (ang === 0) { C.set(3, 1.8, R + 17); look.set(0, 1.4, R + 13); }
          if (ang === 1 || ang === 3) {
            // through the viewfinder, panning across the dancers
            ronin.visible = false;
            vf.visible = true;
            camera.fov = 32;
            focus.scale.setScalar(1 + 0.5 * beat);
            C.set(0, 1.5, R + 14);
            look.set(Math.sin(t * 0.4 + ang) * 6, 1.2, R);
            flash = Math.max(flash, 0.45 * Math.exp(-6 * ((f.bar / 4) % 1)));
          }
          if (ang === 2) { C.set(-5, 2.5, R + 8); look.set(0, 1.2, R + 14); }
        }

        if (ch >= 6 && ch <= 8) {
          ronin.position.set(0, 0, R + (ch === 6 ? lerp(10, 0, smooth(0, 0.4, u)) : 0));
          kit.dance3d(ronin, ch === 6 ? bar / 2 : bar);
        }
        if (ch === 6) {
          if (ang === 0) { C.set(Math.sin(t * 0.3) * 10, 2.4, R + Math.cos(t * 0.3) * 10); look.set(0, 1.2, R); }
          if (ang === 1) { C.set(1.8, 1.5, R + 3 + ronin.position.z - R); look.set(0, 1.3, ronin.position.z); }
          if (ang === 2) { C.set(0, 9, R + 14); look.set(0, 0, R); }
          if (ang === 3) { C.set(-8, 0.4, R + 2); look.set(0, 1.4, R); }
        }
        if (ch === 7) {
          // the climax: cutting every bar between feet, orbit, low and close
          if (ang === 0) {
            ronin.visible = false;
            feet.visible = true;
            feet.position.set(0, 0.03 + Math.abs(Math.sin(bar * Math.PI)) * 0.05, 0);
            feet.rotation.y = smooth(0, 1.5, bar % 8) * TAU;
            for (const [j, shoe] of feet.children.slice(0, 2).entries()) shoe.position.z = Math.sin(bar * Math.PI + j * Math.PI) * 0.12;
            C.set(0, 1.05, R + 0.3);
            look.set(0, 0, R - 0.1);
          }
          if (ang === 1) { C.set(Math.sin(t * 0.9) * 6, 1.8, R + Math.cos(t * 0.9) * 6); look.set(0, 1.2, R); }
          if (ang === 2) { C.set(1.2, 0.3, R + 2.4); look.set(0, 1.6, R); }
          if (ang === 3) { C.set(Math.sin(-t * 0.6) * 14, 6, R + Math.cos(-t * 0.6) * 14); look.set(0, 0.5, R); }
        }
        if (ch === 8) {
          // the peak: straight down on the medallion, then back to the floor
          halo.scale.setScalar(2 + beat);
          if (ang === 0 || ang === 2) {
            C.set(0, lerp(14, 34, u) + (ang === 2 ? 8 : 0), R + 0.01);
            look.set(0, 0, R);
            camera.up.set(Math.sin(t * 0.3), 0, Math.cos(t * 0.3));
          }
          if (ang === 1) { C.set(Math.sin(t * 0.5) * 3, 1.4, R + Math.cos(t * 0.5) * 3); look.set(0, 1.4, R); }
          if (ang === 3) { C.set(0, 3 + 4 * u, R + 18); look.set(0, 2, R); }
        }

        if (ch === 9) {
          // dawn: the SUV rolls back out, then a last sit on the tailgate at the edge of town
          if (u < 0.5) {
            const z = lerp(-120, 30, u * 2);
            truck.position.set(1.6, 0, z);
            truck.rotation.y = Math.PI;
            truck.userData.wheels.forEach((wh) => { wh.rotation.x = t * 8; });
            if (ang % 2 === 0) { C.set(-4, 1.4, z + 14); look.set(1.6, 1.2, z); }
            else { C.set(1.6, 18, z - 30); look.set(1.6, 0, z); }
          } else {
            truck.position.set(0, 0, 40);
            truck.rotation.y = Math.PI;
            truck.userData.gate.rotation.x = 1.2;
            ronin.visible = true;
            ronin.position.set(0.3, 0.55, 37.2);
            ronin.rotation.x = 0.04 * beat;
            if (ang % 2 === 0) { C.set(-1.6 - u * 2, 2 + u * 3, 47 + u * 6); look.set(0, 8, -60); }
            else {
              boot.visible = true;
              ronin.visible = false;
              C.set(0.2, 1.3, 38.6);
              look.set(0, 6, -80);
            }
          }
        }

        if (!(ch === 8 && ang !== 1 && ang !== 3)) camera.up.set(0, 1, 0);
        // a hand-held drift under every shot, so no frame is ever still
        C.x += Math.sin(t * 0.5) * 0.2;
        C.y += Math.sin(t * 0.37) * 0.08;
        C.y += shake * Math.sin(t * 37);
        C.x += shake * 0.6 * Math.cos(t * 29);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (whip) camera.rotateY(whip * 0.7); // a whip pan into the next cut
        flashMat.opacity = Math.min(0.45, flash);
      },
    };
  },
};
