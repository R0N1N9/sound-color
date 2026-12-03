// Instantané — a golden-hour swim.
//   1 floating at sunrise   2 swimming; splashes on the beat
//   3 two other swimmers: wakes cross and part   4 under the surface, looking up at the light
export default {
  kind: '3d',
  look: { fg: '#fff6e6', accent: '#ffc97a', scrim: '#062a40' },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.88 },
  acts: [
    { at: 0.16, text: 'Some summers last exactly one afternoon.' },
    { at: 0.34, text: 'Swim toward it while the light is still gold.' },
    { at: 0.56, text: 'Two paths cross for an instant, and part.' },
    { at: 0.8, until: 0.97, text: 'Hold your breath. Make the moment last a little longer.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp } = kit;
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

    const C = {
      deep: new THREE.Color('#05324e'), mid: new THREE.Color('#0f6f8f'), crest: new THREE.Color('#62c6d0'),
      gold: new THREE.Color('#ffd79a'), foam: new THREE.Color('#f4fbff'), below: new THREE.Color('#8fe0ee'),
      dawn: new THREE.Color('#d9a477'), dusk: new THREE.Color('#e08a4c'), sea: new THREE.Color('#064a62'),
    };
    const c = new THREE.Color();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, bpm, px, py }) {
        const swim = smooth(0.2, 0.36, p) * (1 - 0.75 * smooth(0.5, 0.58, p)) * (1 - smooth(0.8, 0.84, p));
        const cross = (p - 0.5) / 0.3;
        const crossing = smooth(0.48, 0.54, p) * (1 - smooth(0.82, 0.86, p));
        const under = smooth(0.8, 0.86, p);
        const dist = t * 2.4 * swim;

        // swimmers: where they are, and which way they face
        swimmers.forEach((s, k) => {
          const [x0, z0, x1, z1] = paths[k];
          const q = clamp(cross);
          s.x = lerp(x0, x1, q);
          s.z = lerp(z0, z1, q);
          const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
          s.hx = dx / l;
          s.hz = dz / l;
          s.g.visible = crossing > 0.01;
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
          if (crossing > 0.01 && z > -70) {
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
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
        }
        pos.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;

        // sky, sun and the sea seen from under it
        scene.background.copy(C.dawn).lerp(C.dusk, smooth(0.2, 0.8, p)).lerp(C.sea, under);
        scene.fog.near = lerp(30, 0, under);
        scene.fog.far = lerp(170, 26, under);
        const sunY = lerp(4, 11, smooth(0, 0.8, p));
        sun.position.set(0, sunY, -185);
        disc.position.set(0, sunY, -184);
        sun.material.opacity = 0.55 + 0.2 * beat;
        disc.material.opacity = 1 - under * 0.4;

        // splashes, alternating arms on each beat
        const dp = dropGeo.attributes.position.array;
        const side = Math.floor(bar) % 2 ? 1 : -1;
        const age = (bar % 1) * (60 / bpm);
        for (let j = 0; j < DROPS; j++) {
          const vx = side * (0.2 + rnd(j, 1) * 0.9), vy = 1 + rnd(j, 2) * 1.8, vz = -rnd(j, 3) * 1.6;
          const y = 0.02 + vy * age - 4.9 * age * age;
          const ok = swim > 0.15 && y > -0.1;
          dp[j * 3] = ok ? side * 0.85 + vx * age : 0;
          dp[j * 3 + 1] = ok ? y : -50;
          dp[j * 3 + 2] = ok ? 2.4 + vz * age : 0;
        }
        dropGeo.attributes.position.needsUpdate = true;

        shafts.forEach((s, i) => { s.material.opacity = under * (0.07 + 0.05 * Math.sin(t * 0.7 + i * 1.7)); });
        const bp = bubGeo.attributes.position.array;
        for (let j = 0; j < BUB; j++) {
          bp[j * 3] = (rnd(j, 1) - 0.5) * 14 + Math.sin(t * 2 + j) * 0.1;
          bp[j * 3 + 1] = under > 0.05 ? -9 + ((rnd(j, 2) + t * (0.08 + rnd(j, 3) * 0.1)) % 1) * 9 : -50;
          bp[j * 3 + 2] = -1 - rnd(j, 4) * 16;
        }
        bubGeo.attributes.position.needsUpdate = true;

        const bob = Math.sin(t * 1.3) * 0.06 + beat * 0.05 * swim;
        camera.position.set(px * 0.6, lerp(0.55 + bob, -2.6, under), 4);
        camera.lookAt(px * 6, lerp(0.6 - py * 1.5, 7, under), lerp(-40, -9, under));
      },
    };
  },
};
