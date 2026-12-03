// Beam — a head full of sky, and one lit doorway inside it.
//   1 deep space; a vast hollow shape of stars, far off   2 drifting closer; it breathes with the synth
//   3 inside: stars all around, the door ahead   4 through the door; the stars spread into a sky
export default {
  kind: '3d',
  look: { fg: '#eaf8ff', accent: '#7fd8ff', scrim: '#06182a' },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.2 },
  acts: [
    { at: 0.16, text: 'Some places you can only reach by looking inward.' },
    { at: 0.34, text: 'Come closer. It is larger inside than it looks.' },
    { at: 0.56, text: 'Every light in here is something you once paid attention to.' },
    { at: 0.82, until: 0.97, text: 'There is always a door. Walk through it.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#040b17');
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1400);
    const dot = kit.dot(THREE);

    // the shell: a hollow head of stars, open on the side facing you
    const R = 30, N = 9000;
    const pos = new Float32Array(N * 3), base = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const tw = new Float32Array(N), ph = new Float32Array(N);
    const palette = ['#135c7f', '#17799b', '#2399b2', '#2399b2', '#9fe8ff', '#7d6bff', '#dff6ff'].map((h) => new THREE.Color(h));
    for (let i = 0, n = 0; n < N; i++) {
      const y = rnd(i, 1) * 2 - 1, a = rnd(i, 2) * TAU, r = Math.sqrt(1 - y * y);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (z > 0.86) continue;
      const jaw = y < 0 ? 1 + y * 0.32 : 1;
      const th = 1 + (rnd(i, 3) - 0.5) * 0.12 - (rnd(i, 4) < 0.15 ? rnd(i, 5) * 0.5 : 0);
      pos.set([x * R * jaw * th, y * R * 1.22 * th, z * R * 1.08 * jaw * th], n * 3);
      const c = palette[Math.floor(rnd(i, 6) * palette.length)];
      base.set([c.r, c.g, c.b], n * 3);
      tw[n] = 0.6 + rnd(i, 7) * 2.2;
      ph[n] = rnd(i, 8) * TAU;
      n++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const shellMat = new THREE.PointsMaterial({
      size: 0.5, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const shell = new THREE.Points(geo, shellMat);
    shell.frustumCulled = false;
    scene.add(shell);

    const sg = new THREE.BufferGeometry();
    const sp = new Float32Array(2600 * 3);
    for (let i = 0; i < 2600; i++) {
      const y = rnd(i, 11) * 2 - 1, a = rnd(i, 12) * TAU, r = Math.sqrt(1 - y * y);
      sp.set([Math.cos(a) * r * 600, y * 600, Math.sin(a) * r * 600], i * 3);
    }
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#bcd8ff', size: 2.2, map: dot, transparent: true, depthWrite: false }));
    scene.add(stars);

    const moonA = kit.glow(THREE, '#cfefff', 10), moonB = kit.glow(THREE, '#cfefff', 7);
    moonA.position.set(-75, 22, -40);
    moonB.position.set(82, -8, -30);
    scene.add(moonA, moonB);

    // the door, and someone standing in it
    // a soft blue opening with a bright frame, so the figure in it stays readable
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.8), new THREE.MeshBasicMaterial({ color: '#2a6a8e', transparent: true }));
    const frameMat = new THREE.MeshBasicMaterial({ color: '#e9fbff', transparent: true });
    for (const [w2, h2, x2, y2] of [[2.36, 0.08, 0, 1.94], [0.08, 3.9, -1.14, 0], [0.08, 3.9, 1.14, 0]]) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(w2, h2), frameMat);
      bar.position.set(x2, y2, 0.01);
      door.add(bar);
    }
    const doorGlow = kit.glow(THREE, '#9fe8ff', 7);
    doorGlow.position.z = -0.3;
    const figure = kit.walker3d(THREE, 0x02060c);
    figure.scale.setScalar(1.05);
    figure.position.set(0, -1.9, 0.35);
    scene.add(door, doorGlow, figure);

    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({
      color: '#e9fbff', transparent: true, depthTest: false, opacity: 0,
    }));
    flash.position.z = -0.5;
    flash.renderOrder = 998;
    camera.add(flash);

    return {
      scene,
      camera,
      update({ t, p, beat, px, py }) {
        const approach = smooth(0.08, 0.56, p);
        const toDoor = smooth(0.6, 0.84, p);
        const through = smooth(0.82, 0.86, p);
        const after = smooth(0.84, 0.96, p);
        const inside = smooth(0.4, 0.56, p);

        const breathe = 1 + 0.015 * Math.sin(t * 0.6) + 0.012 * beat;
        shell.scale.setScalar(lerp(1, 7, after) * breathe);
        shell.rotation.y = Math.sin(t * 0.05) * 0.08;
        shellMat.size = (0.45 + 0.25 * inside) * (1 + 0.35 * beat);
        for (let i = 0; i < N; i++) {
          const b = 0.45 + 0.4 * Math.sin(t * tw[i] + ph[i]) + 0.4 * beat * (i % 7 === 0);
          col[i * 3] = base[i * 3] * b;
          col[i * 3 + 1] = base[i * 3 + 1] * b;
          col[i * 3 + 2] = base[i * 3 + 2] * b;
        }
        geo.attributes.color.needsUpdate = true;
        stars.rotation.y = t * 0.004;

        door.material.opacity = frameMat.opacity = 1 - after;
        doorGlow.material.opacity = (0.35 + 0.25 * beat) * (0.3 + 0.7 * inside) * (1 - after) * (1 - 0.6 * toDoor);
        figure.visible = after < 0.5;
        flash.material.opacity = Math.sin(through * Math.PI);

        const z = lerp(lerp(150, 12, approach), 0.4, toDoor) - after * 6;
        camera.position.set(px * 1.2 * (1 - toDoor), 0.2 - py * 0.8 * (1 - toDoor), z);
        camera.lookAt(px * 10, -py * 6, z - 30);
      },
    };
  },
};
