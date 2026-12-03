// Instantané — joy that is already a memory.
// STYLE: a Super 8 home movie: warm stock, 18 frames a second, the gate weaving.
// STORY: one summer day, remembered.
//   0 dawn over the water (title)        1 the shore: someone looks at the sea
//   2 swimming out; a friend comes alongside   3 from above: two wakes cross and part
//   4 under the surface, looking up      5 the same shore at dusk, alone; the reel burns out
const MARKS = [0, 0.16, 0.34, 0.52, 0.68, 0.84];

export default {
  kind: '3d',
  look: { fg: '#fff6e6', accent: '#ffc97a', scrim: '#062a40' },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.88 },
  style: { fps: 18, overlay: 'super8', grade: 'sepia(0.35) saturate(1.3) contrast(1.08)', type: 'hand' },
  acts: [
    { at: 0.17, until: 0.33, text: 'That morning the sea looked like it had been waiting.' },
    { at: 0.35, until: 0.51, text: 'We swam out while the light was still gold.' },
    { at: 0.53, until: 0.67, text: 'Two paths crossed for an instant, and parted.' },
    { at: 0.69, until: 0.83, text: 'I held my breath to make it last a little longer.' },
    { at: 0.85, until: 0.95, text: 'Some summers last exactly one afternoon.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e9b98a');
    scene.fog = new THREE.Fog(scene.background, 30, 170);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 400);

    // the water: a grid that is dense near the eye and sparse at the horizon
    const geo = new THREE.PlaneGeometry(2, 2, 90, 120);
    const pos = geo.attributes.position;
    const bx = new Float32Array(pos.count), bz = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getY(i) + 1) / 2; // 0 near, 1 far
      bz[i] = 6 - u * u * 190;
      bx[i] = pos.getX(i) * (8 + u * u * 230);
    }
    const col = new Float32Array(pos.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const water = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    water.frustumCulled = false;
    scene.add(water);

    const sun = kit.glow(THREE, '#ffc983', 34);
    const disc = kit.glow(THREE, '#fff1d6', 11);
    sun.material.fog = disc.material.fog = false;
    scene.add(sun, disc);

    // two other swimmers
    const swimmer = () => {
      const g = new THREE.Group();
      const m = new THREE.MeshBasicMaterial({ color: '#2a170e' });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), m);
      head.position.y = 0.1;
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), m);
      back.scale.set(0.9, 0.35, 1.6);
      back.position.set(0, -0.04, 0.55);
      const arm = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 16, Math.PI), m);
      arm.position.z = 0.2;
      g.add(head, back, arm);
      scene.add(g);
      return { g, arm, x: 0, z: 0, hx: 0, hz: -1 };
    };
    const swimmers = [swimmer(), swimmer()];
    const paths = [
      [-16, -26, 11, -9],
      [16, -28, -11, -11],
    ];

    // splashes from your own strokes
    const DROPS = 140;
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3));
    const dot = kit.dot(THREE);
    const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({
      color: '#f2fbff', size: 0.07, map: dot, transparent: true, depthWrite: false, fog: false,
    }));
    drops.frustumCulled = false;
    scene.add(drops);

    // underwater: light shafts and bubbles
    const shafts = [];
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1 + rnd(i, 1) * 1.6, 16), new THREE.MeshBasicMaterial({
        color: '#c4ecff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      }));
      s.position.set((rnd(i, 2) - 0.5) * 18, -8, -4 - rnd(i, 3) * 16);
      s.rotation.z = (rnd(i, 4) - 0.5) * 0.5;
      scene.add(s);
      shafts.push(s);
    }
    const BUB = 180;
    const bubGeo = new THREE.BufferGeometry();
    bubGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BUB * 3), 3));
    const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({
      color: '#e6f8ff', size: 0.09, map: dot, transparent: true, depthWrite: false,
    }));
    bubbles.frustumCulled = false;
    scene.add(bubbles);

    // the shore, and the one who remembers
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshBasicMaterial({ color: '#d9b98a' }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0.22, 33);
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(400, 3), new THREE.MeshBasicMaterial({ color: '#8a6d4c' }));
    wet.rotation.x = -Math.PI / 2;
    wet.position.set(0, 0.23, 4.4);
    const figure = kit.walker3d(THREE, 0x2a170e);
    const prints = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const f = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), new THREE.MeshBasicMaterial({ color: '#a9895e' }));
      f.rotation.x = -Math.PI / 2;
      f.scale.y = 1.8;
      f.position.set(-1.6 + (i % 2) * 0.3, 0.24, 7.6 + i * 0.7);
      prints.add(f);
    }
    // home on wheels, parked up the beach
    const truck = kit.suv3d(THREE, { paint: 0x2a170e, glass: 0x4a3524, lights: false });
    truck.position.set(-4.4, 0.22, 6.6);
    truck.rotation.y = -1.25;
    scene.add(sand, wet, figure, prints, truck);
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({
      color: '#fff3dc', transparent: true, depthTest: false, opacity: 0, fog: false,
    }));
    burn.position.z = -0.5;
    burn.renderOrder = 998;
    camera.add(burn);

    const C = {
      deep: new THREE.Color('#05324e'), mid: new THREE.Color('#0f6f8f'), crest: new THREE.Color('#62c6d0'),
      gold: new THREE.Color('#ffd79a'), foam: new THREE.Color('#f4fbff'), below: new THREE.Color('#8fe0ee'),
      dawn: new THREE.Color('#d9a477'), night: new THREE.Color('#3a1c2c'), ember: new THREE.Color('#c9653f'), dusk: new THREE.Color('#e08a4c'), sea: new THREE.Color('#064a62'),
    };
    const c = new THREE.Color();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, bpm, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const swim = shot === 2 ? 1 : 0;
        const crossing = shot === 3 ? 1 : 0;
        const under = shot === 4 ? 1 : 0;
        const shore = shot === 1 || shot === 5;
        const dusk = shot === 5 ? 1 : 0;
        const dist = t * 2.4 * swim;

        // swimmers: where they are, and which way they face
        swimmers.forEach((s, k) => {
          const [x0, z0, x1, z1] = paths[k];
          if (under) {
            // the friend passes overhead, a shape against the light
            s.x = lerp(-3, 4, u);
            s.z = -7;
            s.hx = 1;
            s.hz = 0;
          } else if (shot === 2) {
            // the friend comes up alongside, then the two pull apart a little
            s.x = lerp(9, 2.1, smooth(0, 0.45, u)) + smooth(0.7, 1, u) * 1.5;
            s.z = -3.5 - u * 2;
            s.hx = 0;
            s.hz = -1;
          } else {
            const q = clamp(0.08 + u * 0.9);
            s.x = lerp(x0, x1, q);
            s.z = lerp(z0, z1, q);
            const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
            s.hx = dx / l;
            s.hz = dz / l;
          }
          s.g.visible = crossing > 0 || ((shot === 2 || under) && k === 0);
          s.g.position.set(s.x, Math.sin(t * 2 + k) * 0.05, s.z);
          s.g.rotation.y = Math.atan2(-s.hx, -s.hz);
          s.arm.rotation.z = bar * Math.PI + k;
        });

        const k7 = Math.floor(t * 7);
        for (let i = 0; i < pos.count; i++) {
          const x = bx[i], z = bz[i], zz = z - dist;
          let h = 0.22 * Math.sin(x * 0.35 + zz * 0.5 + t * 1.1)
            + 0.14 * Math.sin(-x * 0.6 + zz * 0.9 + t * 1.7)
            + 0.07 * Math.sin(x * 1.3 + zz * 1.6 + t * 2.3);
          let wake = 0;
          if (crossing > 0 && z > -70) {
            for (const s of swimmers) {
              const rx = x - s.x, rz = z - s.z;
              const d = -(rx * s.hx + rz * s.hz);
              if (d <= 0) continue;
              const lat = Math.abs(rx * -s.hz + rz * s.hx);
              wake += 0.32 * Math.exp(-d * 0.07) * Math.exp(-Math.pow(lat - d * 0.36, 2) / 0.3) * (0.6 + 0.4 * Math.sin(d * 2.4 - t * 4));
            }
            wake *= crossing;
            h += wake;
          }
          pos.setXYZ(i, x, h, z);

          const k = clamp((h + 0.35) / 0.7);
          c.copy(C.deep).lerp(C.mid, clamp(k * 2)).lerp(C.crest, clamp(k * 2 - 1));
          const band = Math.exp(-Math.pow(x / (2 + -z * 0.16), 2));
          c.lerp(C.gold, band * 0.3 * (1 - under));
          if (band > 0.15 && k > 0.55 && rnd(i, k7) > 0.8) c.lerp(C.gold, band * 0.9);
          c.lerp(C.foam, clamp(wake * 3));
          c.lerp(C.below, under * 0.65);
          if (dusk) c.lerp(C.night, 0.45);
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
        }
        pos.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;

        // sky, sun and the sea seen from under it
        scene.background.copy(C.dawn).lerp(C.dusk, [0, 0.15, 0.4, 0.6, 0.7, 1][shot]);
        if (dusk) scene.background.lerp(C.ember, 0.7);
        if (under || crossing) scene.background.copy(C.sea);
        scene.fog.near = under ? 3 : 30;
        scene.fog.far = under ? 34 : 170;
        const sunY = dusk ? lerp(5, 1.5, u) : [4, 6, 9, 11, 11, 3][shot] + u;
        sun.position.set(0, sunY, -185);
        disc.position.set(0, sunY, -184);
        sun.material.opacity = 0.55 + 0.2 * beat;
        disc.material.opacity = 1 - under * 0.4;
        sun.visible = disc.visible = shot !== 3 && !under;

        sand.visible = wet.visible = figure.visible = truck.visible = shore;
        truck.userData.gate.rotation.x = dusk ? 1.2 : 0; // tailgate up for the evening
        prints.visible = dusk > 0;
        // morning: walking down to the water. dusk: standing still, further back
        const fz = dusk ? 7.2 : lerp(9.5, 5.2, smooth(0, 0.9, u));
        figure.position.set(dusk ? -1.45 : -1.2, 0.22 + (dusk ? 0 : Math.abs(Math.sin(u * 26)) * 0.05), fz);
        if (dusk) kit.dance3d(figure, bar / 2); // one last dance on the sand before the light goes
        else figure.rotation.set(0, 0, 0);
        burn.material.opacity = dusk ? smooth(0.55, 0.98, u) : shot === 0 ? 1 - smooth(0, 0.12, u) : 0;

        // splashes, alternating arms on each beat
        const dp = dropGeo.attributes.position.array;
        const side = Math.floor(bar) % 2 ? 1 : -1;
        const age = (bar % 1) * (60 / bpm);
        for (let j = 0; j < DROPS; j++) {
          const vx = side * (0.2 + rnd(j, 1) * 0.9), vy = 1 + rnd(j, 2) * 1.8, vz = -rnd(j, 3) * 1.6;
          const y = 0.02 + vy * age - 4.9 * age * age;
          const ok = swim > 0 && y > -0.1;
          dp[j * 3] = ok ? side * 0.85 + vx * age : 0;
          dp[j * 3 + 1] = ok ? y : -50;
          dp[j * 3 + 2] = ok ? 2.4 + vz * age : 0;
        }
        dropGeo.attributes.position.needsUpdate = true;

        shafts.forEach((s, i) => { s.material.opacity = under * (0.09 + 0.05 * Math.sin(t * 0.7 + i * 1.7)); });
        const bp = bubGeo.attributes.position.array;
        for (let j = 0; j < BUB; j++) {
          bp[j * 3] = (rnd(j, 1) - 0.5) * 14 + Math.sin(t * 2 + j) * 0.1;
          bp[j * 3 + 1] = under ? -9 + ((rnd(j, 2) + t * (0.08 + rnd(j, 3) * 0.1)) % 1) * 9 : -50;
          bp[j * 3 + 2] = -1 - rnd(j, 4) * 16;
        }
        bubGeo.attributes.position.needsUpdate = true;

        const bob = Math.sin(t * 1.3) * 0.06 + beat * 0.05 * swim;
        camera.up.set(0, 1, 0);
        camera.fov = 62;
        if (shore) {
          // over the shoulder, a little unsteady, like a camera held by a friend
          camera.fov = dusk ? 48 : 56;
          camera.position.set(1.6 + Math.sin(t * 0.9) * 0.08, 1.75 + Math.sin(t * 1.4) * 0.05, dusk ? lerp(13.5, 16, u) : 13);
          camera.lookAt(dusk ? -0.6 : -0.3, 1.3, -30);
        } else if (crossing) {
          camera.up.set(0, 0, -1);
          camera.position.set(Math.sin(t * 0.5) * 0.3, 15 + u * 3, -18.5);
          camera.lookAt(0, 0, -18.5);
        } else if (under) {
          camera.position.set(px * 0.6, -3.6 + Math.sin(t * 0.6) * 0.2, 4);
          camera.lookAt(px * 6, 1.6, -12);
        } else {
          camera.position.set(px * 0.6, 0.55 + bob, 4);
          camera.lookAt(shot === 2 ? 1.2 * smooth(0.1, 0.5, u) : px * 6, 0.6 - py * 1.5, -40);
        }
        camera.updateProjectionMatrix();
      },
    };
  },
};
