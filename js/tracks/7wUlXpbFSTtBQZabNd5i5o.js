// Beam — looking inward until you find the way out.
// STYLE: luminous particle CG; nothing solid but the door and the one who walks to it.
// STORY: a traveller lost inside their own head finds the single lit doorway and goes through.
//   0 a hollow head of stars, far off (title)   1 inside it: a traveller, small under their own thoughts
//   2 across the dark, one blue door            3 at the threshold
//   4 through it                                5 outside: the head is one small constellation among the moons
const MARKS = [0, 0.16, 0.34, 0.5, 0.66, 0.82];

export default {
  kind: '3d',
  look: { fg: '#eaf8ff', accent: '#7fd8ff', scrim: '#06182a' },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.2 },
  style: { overlay: '', type: 'caps' },
  acts: [
    { at: 0.17, until: 0.33, text: 'Every light in here is something you once paid attention to.' },
    { at: 0.35, until: 0.49, text: 'It is easy to wander in here for years.' },
    { at: 0.51, until: 0.65, text: 'But there is always a door.' },
    { at: 0.67, until: 0.8, text: 'Walk through it.' },
    { at: 0.85, until: 0.96, text: 'From outside, it was only ever one small sky among others.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU, cut } = kit;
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
    const skin = figure.children[0].material; // shared by hat, cloak and sword
    const lit = new THREE.Color('#4fa9d6'), shade = new THREE.Color('#02060c');
    const halo = kit.glow(THREE, '#7fd8ff', 3.2);
    scene.add(door, doorGlow, figure, halo);
    // a faint path of lights from the traveller to the door
    const pathGeo = new THREE.BufferGeometry();
    const pp = new Float32Array(40 * 3);
    for (let i = 0; i < 40; i++) pp.set([Math.sin(i * 1.7) * 0.25, -1.9, 1.5 + i * 0.7], i * 3);
    pathGeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const path = new THREE.Points(pathGeo, new THREE.PointsMaterial({ color: '#9fe8ff', size: 0.22, map: dot, transparent: true, depthWrite: false }));
    scene.add(path);

    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({
      color: '#e9fbff', transparent: true, depthTest: false, opacity: 0,
    }));
    flash.position.z = -0.5;
    flash.renderOrder = 998;
    camera.add(flash);

    // the traveller's own hands, seen from their eyes as they reach for the light
    const handMat = new THREE.MeshBasicMaterial({ color: '#02060c' });
    const box = (bw, bh, bd, x, y, z, mat = handMat) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      b.position.set(x, y, z);
      return b;
    };
    const hands = [-1, 1].map((side) => {
      const g = new THREE.Group();
      g.add(box(0.3, 0.26, 1.4, 0, -0.05, 0.72)); // sleeve
      g.add(box(0.34, 0.08, 0.4, 0, 0, -0.18)); // the back of the hand
      g.fingers = [0, 1, 2, 3].map((n) => {
        const pivot = new THREE.Group();
        pivot.position.set(side * (-0.135 + n * 0.09), 0, -0.36);
        pivot.add(box(0.048, 0.055, 0.3 - Math.abs(n - 1.4) * 0.04, 0, 0, -0.14));
        g.add(pivot);
        return pivot;
      });
      const thumb = new THREE.Group();
      thumb.position.set(-side * 0.17, 0, -0.16);
      thumb.rotation.y = side * 0.5;
      thumb.add(box(0.065, 0.06, 0.2, 0, 0, -0.1));
      g.add(thumb);
      g.side = side;
      camera.add(g);
      return g;
    });

    return {
      scene,
      camera,
      update({ t, p, beat, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const out = shot === 5;

        const breathe = 1 + 0.015 * Math.sin(t * 0.6) + 0.012 * beat;
        shell.scale.setScalar(breathe);
        shell.rotation.y = Math.sin(t * 0.05) * 0.08;
        shellMat.size = (shot === 0 ? 0.45 : out ? 0.9 : 0.7) * (1 + 0.35 * beat);
        for (let i = 0; i < N; i++) {
          const b = 0.45 + 0.4 * Math.sin(t * tw[i] + ph[i]) + 0.4 * beat * (i % 7 === 0);
          col[i * 3] = base[i * 3] * b;
          col[i * 3 + 1] = base[i * 3 + 1] * b;
          col[i * 3 + 2] = base[i * 3 + 2] * b;
        }
        geo.attributes.color.needsUpdate = true;
        stars.rotation.y = t * 0.004;

        // where the traveller is in each shot
        const step = Math.abs(Math.sin(t * 3)) * 0.06;
        const fz = [40, lerp(24, 19, u), lerp(15, 11, u), lerp(3.2, 1.1, u), 0.4, lerp(196, 201, u)][shot];
        figure.position.set(shot === 1 ? -0.6 : out ? 2.2 : 0, -1.9 + (shot === 3 || out ? step * 0.5 : step), fz);
        figure.visible = shot !== 0 && shot !== 4;
        skin.color.copy(shot === 3 ? shade : lit);
        halo.position.set(figure.position.x, -0.9, fz - 0.2);
        halo.visible = shot === 1 || shot === 2 || out;
        halo.material.opacity = 0.25 + 0.1 * beat;

        door.visible = !out;
        door.material.opacity = frameMat.opacity = 1;
        doorGlow.visible = !out && shot !== 0;
        doorGlow.scale.setScalar(shot === 2 ? 9 : 7);
        doorGlow.material.opacity = (0.35 + 0.25 * beat) * (shot === 4 ? 0.4 : shot === 3 ? 0.55 : 1);
        path.visible = shot === 2;
        path.material.opacity = 0.35 + 0.3 * beat;
        // shot 4 is through their eyes: two hands rise into frame and reach for the opening
        const reach = shot === 4 ? smooth(0, 0.35, u) : 0;
        for (const g of hands) {
          g.visible = reach > 0;
          g.position.set(g.side * lerp(0.7, 0.3, reach), lerp(-1.1, -0.55, reach) + Math.sin(t * 3 + g.side) * 0.015, -1.3 - 0.25 * smooth(0.3, 0.9, u));
          g.rotation.set(lerp(0.4, 1.45, reach), 0, -g.side * 0.18); // palms up to the light
          g.fingers.forEach((f, n) => { f.rotation.y = g.side * (n - 1.5) * 0.1 * (1 + smooth(0.3, 0.8, u)); f.rotation.x = -0.1 + 0.08 * Math.sin(t * 2 + n); });
        }
        flash.material.opacity = shot === 4 ? smooth(0.45, 0.95, u) : out ? 1 - smooth(0, 0.3, u) : 0;

        camera.fov = 58;
        if (shot === 0) {
          camera.position.set(px * 1.2, 0.2 - py * 0.8, lerp(150, 105, u));
          camera.lookAt(0, 0, 0);
        } else if (shot === 1) {
          // low, behind the traveller, looking up into the vault of their own thoughts
          camera.position.set(1.8 + px * 0.4, -1.4, fz + 5.5);
          camera.lookAt(-0.4, 5 - py, fz - 12);
        } else if (shot === 2) {
          // high and wide: the door is a long way off, and it is the only one
          camera.fov = 46;
          camera.position.set(9 - u * 2, 7, 29);
          camera.lookAt(0, -0.6, 4);
        } else if (shot === 3) {
          camera.position.set(1.5 - u * 0.5, -0.5, lerp(7.5, 5.2, u));
          camera.lookAt(0, -0.1, 0);
        } else if (shot === 4) {
          camera.position.set(0, 0.1, lerp(4.5, 0.25, smooth(0, 1, u)));
          camera.lookAt(0, 0, -30);
        } else {
          // outside, looking back past the traveller
          camera.fov = 50;
          camera.position.set(px * 0.6, -0.4, lerp(207, 213, u));
          camera.lookAt(-6, 5, 0);
        }
        camera.updateProjectionMatrix();
      },
    };
  },
};
