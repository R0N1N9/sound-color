// Yellow — a dark shore, a sky that fills the longer you look, and something warm rising.
//   1 a black beach, a few stars   2 look up: thousands   3 lines drawn between them   4 the globe rises and turns it all yellow
export default {
  kind: '3d',
  look: { fg: '#f6ead2', accent: '#f0b53a', scrim: '#000000' },
  bloom: { strength: 0.7, radius: 0.5, threshold: 0.35 },
  acts: [
    { at: 0.16, text: 'Stop walking. Look up.' },
    { at: 0.34, text: 'The longer you look, the more there are.' },
    { at: 0.54, text: 'People drew lines between them to find their way.' },
    { at: 0.8, until: 0.97, text: 'Beauty asks nothing of you but your attention.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU } = kit;
    const scene = new THREE.Scene();
    const black = new THREE.Color('#010101'), amber = new THREE.Color('#1c0e02');
    scene.background = black.clone();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 500);

    const dir = (a, y, R) => {
      const r = Math.sqrt(1 - Math.min(1, y * y));
      return [Math.cos(a) * r * R, y * R, Math.sin(a) * r * R];
    };
    const N = 4200;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) pos.set(dir(rnd(i, 1) * TAU, 0.02 + rnd(i, 2) * 0.98, 150 + rnd(i, 3) * 60), i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.1, transparent: true, depthWrite: false }));

    // constellations: a few bright stars joined by lines
    const lines = [], bright = [];
    for (let k = 0; k < 16; k++) {
      const a0 = -Math.PI / 2 + (rnd(k, 5) - 0.5) * 2.6, y0 = 0.3 + rnd(k, 6) * 0.55;
      let prev = null;
      for (let j = 0; j < 5 + Math.floor(rnd(k, 7) * 3); j++) {
        const v = dir(a0 + (rnd(j, k + 20) - 0.5) * 0.32, Math.min(0.98, y0 + (rnd(j, k + 40) - 0.5) * 0.24), 148);
        bright.push(...v);
        if (prev) lines.push(...prev, ...v);
        prev = v;
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const figures = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#ffd23a', transparent: true, opacity: 0.55 }));
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bright, 3));
    const anchors = new THREE.Points(bg, new THREE.PointsMaterial({ size: 2.6, color: '#fff3c4', transparent: true, depthWrite: false }));
    const sky = new THREE.Group();
    sky.add(stars, figures, anchors);
    scene.add(sky);

    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    const streak = new THREE.Line(streakGeo, new THREE.LineBasicMaterial({ color: '#fff8dd', transparent: true }));
    streak.frustumCulled = false;
    scene.add(streak);

    const globe = new THREE.Group();
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(14, 48, 32), new THREE.MeshBasicMaterial({ color: '#c7700c' })));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(14.08, 18, 12), new THREE.MeshBasicMaterial({ color: '#5a2c0c', wireframe: true, transparent: true, opacity: 0.5 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(14.1, 0.14, 6, 90), new THREE.MeshBasicMaterial({ color: '#2a1404' }));
    band.rotation.x = Math.PI / 2 + 0.12;
    const halo = kit.glow(THREE, '#d58712', 70);
    globe.add(mesh, band, halo);
    scene.add(globe);

    const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ color: '#030302' }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.z = -140;
    scene.add(sea);
    const glints = [];
    for (let i = 0; i < 26; i++) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.12), new THREE.MeshBasicMaterial({
        color: '#f0a52a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      g.rotation.x = -Math.PI / 2;
      g.position.set(0, 0.02, -3 - i * 2.1);
      scene.add(g);
      glints.push(g);
    }
    const surf = [];
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.05), new THREE.MeshBasicMaterial({ color: '#6f6a5c', transparent: true }));
      s.rotation.x = -Math.PI / 2;
      scene.add(s);
      surf.push(s);
    }
    const figure = kit.walker3d(THREE, 0x000000);
    figure.position.set(0.5, 0, 1.6);
    scene.add(figure);

    const white = new THREE.Color('#fff8ee'), yellow = new THREE.Color('#ffd23a');
    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const more = smooth(0.14, 0.52, p);
        const drawn = smooth(0.48, 0.66, p);
        const rise = smooth(0.66, 0.92, p);
        const up = smooth(0.14, 0.34, p) * (1 - smooth(0.64, 0.8, p));

        scene.background.copy(black).lerp(amber, rise);
        sky.rotation.y = t * 0.006;
        geo.setDrawRange(0, Math.floor(N * (0.05 + 0.95 * more)));
        stars.material.color.copy(white).lerp(yellow, smooth(0.4, 0.9, p));
        stars.material.opacity = 0.5 + 0.3 * more + 0.2 * beat;
        lg.setDrawRange(0, Math.floor((lines.length / 3) * drawn / 2) * 2);
        figures.material.opacity = 0.6 * drawn * (1 - rise * 0.6);
        anchors.material.opacity = 0.3 + 0.7 * drawn;

        // a falling star every eight beats
        const k = Math.floor(bar / 8), ph = (bar / 8) % 1;
        const a = -Math.PI / 2 + (rnd(k, 60) - 0.5) * 1.6, y = 0.35 + rnd(k, 61) * 0.4;
        const head = Math.min(1, ph * 5), tail = Math.max(0, head - 0.35);
        const A = dir(a + tail * 0.25, y - tail * 0.2, 140), B = dir(a + head * 0.25, y - head * 0.2, 140);
        streakGeo.attributes.position.array.set([...A, ...B]);
        streakGeo.attributes.position.needsUpdate = true;
        streak.material.opacity = ph < 0.2 ? more : 0;

        globe.position.set(0, lerp(-16, 17, rise), -120);
        mesh.rotation.y = t * 0.04;
        halo.material.opacity = (0.45 + 0.3 * beat) * rise;
        glints.forEach((g, i) => {
          g.scale.x = (1.5 + i * 0.45) * (0.5 + 0.5 * Math.abs(Math.sin(t * 1.3 + i * 1.7)));
          g.position.x = Math.sin(t * 0.7 + i) * 0.4;
          g.material.opacity = rise * (0.25 + 0.5 * rnd(i, 9));
        });
        surf.forEach((s, i) => {
          const u = (t * 0.06 + i / 4) % 1;
          s.position.set(0, 0.01, -1 - u * 9);
          s.material.opacity = (1 - u) * 0.35;
        });

        camera.position.set(-0.6 + px * 0.5, 1.1, 6.5);
        camera.lookAt(px * 30, lerp(4, 95, up) + rise * 9 - py * 14, -120);
      },
    };
  },
};
