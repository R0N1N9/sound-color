// Firefly — giddy, glowing infatuation: someone lights you up and you glow back.
//   1 one light in the dark   2 a field of them, blinking out of time, then in time
//   3 they gather into wings above a cupped light   4 they lift away and become stars
export default {
  kind: '3d',
  look: { fg: '#f4ffe0', accent: '#d9ff7a', scrim: '#050605' },
  bloom: { strength: 1.1, radius: 0.6, threshold: 0.08 },
  acts: [
    { at: 0.16, text: 'One small light in the dark.' },
    { at: 0.34, text: 'Wait, and they start to blink in time with you.' },
    { at: 0.56, text: 'Someone lights you up, and you glow back.' },
    { at: 0.82, until: 0.97, text: 'Open your hands. Let it fly.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040504');
    scene.fog = new THREE.Fog('#040504', 8, 34);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 300);
    const dot = kit.dot(THREE);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: '#070907' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // grass, swaying
    const BLADES = 1600;
    const gp = new Float32Array(BLADES * 6), gx = new Float32Array(BLADES), gz = new Float32Array(BLADES), gh = new Float32Array(BLADES);
    for (let i = 0; i < BLADES; i++) {
      gx[i] = (rnd(i, 1) - 0.5) * 34;
      gz[i] = 5 - rnd(i, 2) * 30;
      gh[i] = 0.35 + rnd(i, 3) * 1.1;
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const grass = new THREE.LineSegments(grassGeo, new THREE.LineBasicMaterial({ color: '#1c2b1a' }));
    grass.frustumCulled = false;
    scene.add(grass);

    // the fireflies
    const N = 720;
    const fp = new Float32Array(N * 3), fc = new Float32Array(N * 3);
    const fx = new Float32Array(N), fy = new Float32Array(N), fz = new Float32Array(N), phase = new Float32Array(N);
    const wx = new Float32Array(N), wy = new Float32Array(N), sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      fx[i] = i === 0 ? 0.3 : (rnd(i, 4) - 0.5) * 26;
      fy[i] = i === 0 ? 1.7 : 0.3 + rnd(i, 5) * 3.4;
      fz[i] = i === 0 ? -2 : 3 - rnd(i, 6) * 24;
      phase[i] = rnd(i, 7);
      // wings: points on a butterfly curve, some on the outline, some inside it
      const th = rnd(i, 8) * 12 * Math.PI;
      const r = (Math.exp(Math.sin(th)) - 2 * Math.cos(4 * th) + Math.pow(Math.sin((2 * th - Math.PI) / 24), 5)) * (rnd(i, 9) < 0.55 ? 1 : 0.3 + 0.7 * Math.sqrt(rnd(i, 10)));
      wx[i] = Math.sin(th) * r * 0.85;
      wy[i] = Math.cos(th) * r * 0.85;
      // and where each goes when it leaves
      const a = rnd(i, 11) * TAU, el = 0.2 + rnd(i, 12) * 1.2;
      sx[i] = Math.cos(a) * Math.cos(el) * 70;
      sy[i] = Math.sin(el) * 70;
      sz[i] = Math.sin(a) * Math.cos(el) * 70 - 20;
    }
    const flyGeo = new THREE.BufferGeometry();
    flyGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    flyGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    const flyMat = new THREE.PointsMaterial({
      size: 0.22, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    });
    const flies = new THREE.Points(flyGeo, flyMat);
    flies.frustumCulled = false;
    scene.add(flies);

    // a cupped pair of hands drawn in white line, and the light they hold
    const W = new THREE.Vector3(0, 3.0, -6.3), L = new THREE.Vector3(0, 1.75, -6);
    const hands = new THREE.Group();
    const handMat = new THREE.LineBasicMaterial({ color: '#e8efe0', transparent: true, opacity: 0 });
    for (const side of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, a = Math.PI * (side < 0 ? 1.05 + u * 0.55 : 1.95 - u * 0.55);
          const r = 1.05 + s * 0.12 + Math.sin(u * Math.PI) * 0.1;
          pts.push(new THREE.Vector3(L.x + Math.cos(a) * r + side * 0.05, L.y + Math.sin(a) * r * 0.75 + 0.15, L.z + s * 0.05));
        }
        hands.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), handMat));
      }
    }
    scene.add(hands);
    const light = kit.glow(THREE, '#fff1a8', 3.2);
    light.position.copy(L);
    scene.add(light);

    const warm = new THREE.Color('#d9ff7a'), star = new THREE.Color('#fff6d8'), c = new THREE.Color();
    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const count = 1 + Math.floor((N - 1) * smooth(0.14, 0.38, p));
        const sync = smooth(0.24, 0.5, p);
        const gather = smooth(0.5, 0.66, p) * (1 - smooth(0.8, 0.9, p));
        const leave = smooth(0.82, 1, p);
        const loose = 1 + 1.6 * Math.min(1, Math.hypot(px, py));
        const flap = Math.sin(bar * Math.PI * 0.5) * 0.9;

        for (let i = 0; i < BLADES; i++) {
          const sway = (Math.sin(t * 0.9 + gx[i] * 0.3 + gz[i] * 0.2) * 0.14 + px * 0.06) * gh[i];
          gp.set([gx[i], 0, gz[i], gx[i] + sway, gh[i], gz[i] + sway * 0.3], i * 6);
        }
        grassGeo.attributes.position.needsUpdate = true;

        flyGeo.setDrawRange(0, count);
        for (let i = 0; i < count; i++) {
          const ax = fx[i] + Math.sin(t * 0.35 + i) * 0.7, ay = fy[i] + Math.sin(t * 0.5 + i * 1.3) * 0.35, az = fz[i] + Math.cos(t * 0.3 + i * 0.7) * 0.7;
          const jit = (j) => Math.sin(t * (1.5 + rnd(i, j)) + i * j) * 0.12 * loose;
          const bx = W.x + wx[i] * (0.72 + 0.28 * Math.cos(flap)) + jit(13), by = W.y + wy[i] + jit(14), bz = W.z - Math.abs(wx[i]) * 0.5 * Math.sin(flap) + jit(15);
          let x = lerp(ax, bx, gather), y = lerp(ay, by, gather), z = lerp(az, bz, gather);
          x = lerp(x, sx[i], leave);
          y = lerp(y, sy[i], leave);
          z = lerp(z, sz[i], leave);
          fp.set([x, y, z], i * 3);
          const ft = ((bar / 2 + phase[i] * (1 - sync)) % 1 + 1) % 1;
          let b = 0.06 + 0.95 * Math.exp(-ft * 7);
          b = lerp(b, 0.55 + 0.45 * beat, gather);
          b = lerp(b, 0.35 + 0.35 * Math.sin(t * 2 + i), leave);
          c.copy(warm).lerp(star, leave).multiplyScalar(b);
          fc.set([c.r, c.g, c.b], i * 3);
        }
        flyGeo.attributes.position.needsUpdate = true;
        flyGeo.attributes.color.needsUpdate = true;
        flyMat.size = 0.2 + 0.08 * gather + 0.25 * leave;

        handMat.opacity = smooth(0.48, 0.6, p) * (1 - smooth(0.86, 0.96, p)) * 0.55;
        light.material.opacity = (0.5 + 0.5 * beat) * smooth(0.48, 0.6, p) * (1 - leave * 0.6);
        light.scale.setScalar(2.6 + 1.2 * beat);

        const z = lerp(7, 4.5, smooth(0.1, 0.7, p));
        camera.position.set(px * 1.2, lerp(1.5, 1.2, leave) - py * 0.4, z);
        camera.lookAt(px * 2, lerp(2.2, 9, leave), -6);
      },
    };
  },
};
