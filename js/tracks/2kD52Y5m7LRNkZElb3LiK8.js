// Cosmopolitan — glamour and ease, a city that wants you out tonight;
// clipped house rhythm, everything polished.
// STYLE: art-deco gold. Black lacquer towers outlined in gold line, stepped
// crowns, searchlights, a ballroom floor laid as a sunburst fan.
// STORY: the ronin drives into the city at night, pulls up at a gold door,
// and dances on the sunburst until the room becomes a medallion.
//   0 the skyline and its searchlights (title)
//   1 first person: behind the wheel, down the avenue of towers
//   2 the SUV pulls up at a gold door; out steps the ronin
//   3 dancing on the fan floor among deco silhouettes
//   4 first person: looking down at their own feet turning on the gold
//   5 straight down: the floor a gold medallion, the ronin at its centre
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f6e7c1', accent: '#d4a84a', scrim: '#070605' },
  style: { overlay: 'grain', grade: 'contrast(1.08)', type: 'caps' },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.5 },
  acts: [
    { at: 0.16, until: 0.31, text: 'The city puts its good clothes on after dark.' },
    { at: 0.32, until: 0.47, text: 'Park it at the door like you were expected.' },
    { at: 0.48, until: 0.63, text: 'Everyone moves like they belong. So do you.' },
    { at: 0.64, until: 0.81, text: 'Gold underfoot. Do not look down for long.' },
    { at: 0.84, until: 0.97, text: 'From above, the whole night is one pattern.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const GOLD = new THREE.Color('#d4a84a'), DARK = new THREE.Color('#0b0a08');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070605');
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
        // vertical gold fins on the base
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
    const street = new THREE.Mesh(new THREE.PlaneGeometry(14, 420), new THREE.MeshBasicMaterial({ color: '#100e0a' }));
    street.rotation.x = -Math.PI / 2;
    street.position.z = -170;
    scene.add(street);
    const dashes = new THREE.Group();
    for (let i = 0; i < 60; i++) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 2), gold);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.02, 20 - i * 7);
      dashes.add(d);
    }
    scene.add(dashes);

    // searchlights sweeping from behind the skyline
    const beams = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.ConeGeometry(3, 160, 16, 1, true), new THREE.MeshBasicMaterial({
        color: '#f3d58c', transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
      }));
      b.geometry.rotateX(Math.PI);
      b.geometry.translate(0, 80, 0);
      b.position.set((i - 1.5) * 30, 0, -220);
      beams.push(b);
      scene.add(b);
    }

    // the gold door and the SUV at the kerb
    const door = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 5, 0.3), gold);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.5, 0.35), new THREE.MeshBasicMaterial({ color: '#fff0c0' }));
    frame.position.y = inner.position.y = 2.5;
    inner.position.z = 0.05;
    const fan = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24, 0, Math.PI), gold);
    fan.position.y = 5;
    door.add(frame, inner, fan);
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
    for (let i = 0; i < RAYS; i++) {
      const tri = new THREE.Mesh(new THREE.CircleGeometry(floorR, 1, (i / RAYS) * TAU, TAU / RAYS), new THREE.MeshBasicMaterial({ color: i % 2 ? '#14110b' : '#c39a42' }));
      tri.rotation.x = -Math.PI / 2;
      rays.push(tri);
      room.add(tri);
    }
    for (let r = 1; r <= 4; r++) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 3.6, r * 3.6 + 0.12, 64), gold);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      room.add(ring);
    }
    // deco columns around the floor
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 12, 8), black);
      col.position.set(Math.cos(a) * 20, 6, Math.sin(a) * 20);
      const cap = new THREE.LineSegments(new THREE.EdgesGeometry(col.geometry), goldLine);
      cap.position.copy(col.position);
      room.add(col, cap);
    }
    // other dancers: tall black silhouettes edged in gold
    const crowd = [];
    for (let i = 0; i < 14; i++) {
      const d = kit.walker3d(THREE, 0x16120b);
      const a = (i / 14) * TAU, r = 6 + rnd(i, 1) * 6;
      d.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      d.userData.base = d.position.clone();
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

    // first-person pieces: the wheel and hands, and the feet seen from above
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
    const feet = new THREE.Group();
    for (const d of [-1, 1]) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.34), new THREE.MeshBasicMaterial({ color: '#050403' }));
      const shine = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.01, 0.06), gold);
      shine.position.set(0, 0.045, -0.12);
      shoe.add(shine);
      shoe.position.set(d * 0.13, 0, 0);
      feet.add(shoe);
    }
    // the cloak's hem, cut off at the bottom of view
    const hem = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.9, 20, 1, Math.PI * 0.15, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: '#0b0907', side: THREE.DoubleSide }));
    hem.rotation.x = -Math.PI / 2;
    hem.position.set(0, 0.5, 0.25);
    feet.add(hem);
    room.add(feet);

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const inRoom = shot >= 3;
        city.visible = street.visible = dashes.visible = !inRoom;
        beams.forEach((b, i) => {
          b.visible = !inRoom;
          b.rotation.z = Math.sin(t * 0.4 + i * 1.7) * 0.5;
          b.rotation.x = Math.cos(t * 0.3 + i) * 0.2;
        });
        cab.visible = shot === 1;
        feet.visible = shot === 4;
        door.visible = shot === 1 || shot === 2;
        truck.visible = shot === 2;
        room.visible = inRoom;
        roomLight.visible = shot === 3;
        ronin.visible = shot === 2 || shot === 3 || shot === 5;

        // the floor flashes ray by ray on the beat
        const lit = Math.floor(bar * 2) % RAYS;
        rays.forEach((r, i) => {
          const on = i % 2 === 0;
          r.material.color.set(on ? '#c39a42' : '#14110b');
          if (on && Math.abs(((i - lit + RAYS) % RAYS) - 0) < 8) r.material.color.lerp(new THREE.Color('#fff2c4'), beat * 0.7);
        });
        crowd.forEach((d) => {
          d.position.copy(d.userData.base);
          kit.dance3d(d, bar / 2 + d.userData.ph, Math.atan2(-d.userData.base.x, -d.userData.base.z));
        });

        if (shot === 0) {
          camera.position.set(0, 3 + u * 4, 40);
          look.set(0, 22, -120);
        }
        if (shot === 1) {
          // driving down the avenue
          camera.position.set(-1.2, 1.45, lerp(18, -20, u));
          look.set(-1.2, 1.6, camera.position.z - 30);
          wheel.rotation.z = Math.sin(t * 0.8) * 0.08;
        }
        if (shot === 2) {
          // the SUV rolls to a stop at the door; the ronin steps out toward it
          const stop = smooth(0, 0.45, u);
          truck.position.set(3.5, 0, lerp(-10, -30, stop));
          truck.rotation.y = 0;
          truck.userData.wheels.forEach((wh) => { wh.rotation.x = -t * 8 * (1 - stop); });
          const walk = smooth(0.5, 1, u);
          ronin.position.set(lerp(4.8, 6.2, walk), 0, -30);
          ronin.rotation.set(0, -Math.PI / 2, 0);
          camera.position.set(-4, 1.6, -20);
          look.set(5, 2, -30);
        }
        if (shot === 3) {
          ronin.position.set(0, 0, -600);
          halo.scale.setScalar(3.2);
          kit.dance3d(ronin, bar / 2);
          camera.position.set(Math.sin(t * 0.25) * 9, 2.2, -600 + Math.cos(t * 0.25) * 9);
          look.set(0, 1.2, -600);
        }
        if (shot === 4) {
          // looking down at their own feet stepping and turning on the fan
          feet.position.set(0, 0.03 + Math.abs(Math.sin(bar * Math.PI)) * 0.04, 0);
          feet.rotation.y = smooth(0, 1.5, (bar / 2) % 8) * TAU;
          for (const [j, shoe] of feet.children.slice(0, 2).entries()) shoe.position.z = Math.sin(bar * Math.PI + j * Math.PI) * 0.12;
          camera.position.set(0, 1.55, -600 + 0.25);
          look.set(0, 0, -600 - 0.15);
          camera.up.set(0, 1, 0);
        }
        if (shot === 5) {
          ronin.position.set(0, 0, -600);
          kit.dance3d(ronin, bar / 2);
          camera.position.set(0, lerp(16, 30, u), -600 + 0.01);
          halo.scale.setScalar(1.6);
          look.set(0, 0, -600);
        }
        camera.lookAt(look);
      },
    };
  },
};
