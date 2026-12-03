// Sound & Color — waking in the dark. Vibraphone bars hang in a spiral, and
// each struck note brings colour into a grey world.
export default {
  kind: '3d',
  look: { fg: '#f5ecf0', accent: '#ff9ec4', scrim: '#0b090a' },
  setup({ THREE, kit }) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b090a');
    scene.fog = new THREE.Fog('#0b090a', 6, 22);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);

    const N = 56;
    const grey = new THREE.Color('#5a5557');
    const bars = [];
    for (let i = 0; i < N; i++) {
      const hue = new THREE.Color().setHSL((0.92 + (i / N) * 0.85) % 1, 0.8, 0.62);
      const geo = new THREE.BoxGeometry(0.46, 0.07, 2.3 - i * 0.022);
      const bar = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
      const halo = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
        transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      halo.scale.set(1.8, 4, 1.15);
      const a = i * 0.42;
      const g = new THREE.Group();
      g.add(bar, halo);
      g.position.set(Math.cos(a) * 3.3, i * 0.2 - 5.2, Math.sin(a) * 3.3);
      g.rotation.y = -a;
      scene.add(g);
      bars.push({ g, bar, halo, hue, y: g.position.y });
    }

    const dust = new THREE.BufferGeometry();
    const pos = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      pos[i * 3] = (kit.rnd(i, 1) - 0.5) * 16;
      pos[i * 3 + 1] = (kit.rnd(i, 2) - 0.5) * 16;
      pos[i * 3 + 2] = (kit.rnd(i, 3) - 0.5) * 16;
    }
    dust.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const motes = new THREE.Points(dust, new THREE.PointsMaterial({ color: '#ffd9e8', size: 0.04, transparent: true, opacity: 0.6 }));
    scene.add(motes);

    const figure = kit.walker3d(THREE, 0x2a2426);
    figure.position.y = -5.4;
    scene.add(figure);

    const c = new THREE.Color();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const struck = (Math.floor(bar) * 7) % N;
        bars.forEach((b, i) => {
          const woke = kit.smooth(i / N - 0.12, i / N + 0.1, p * 1.2);
          const hit = i === struck ? beat : 0;
          c.copy(grey).lerp(b.hue, woke).lerp(new THREE.Color('#ffffff'), hit * 0.6);
          b.bar.material.color.copy(c);
          b.halo.material.color.copy(b.hue);
          b.halo.material.opacity = 0.03 + 0.14 * woke + 0.35 * hit;
          b.g.position.y = b.y + Math.sin(t * 0.8 + i * 0.5) * 0.05 - hit * 0.12;
        });
        motes.rotation.y = t * 0.02;
        const a = p * kit.TAU * 1.1 + t * 0.04 + 1;
        const y = -4.6 + p * 9.5;
        camera.position.set(Math.cos(a) * (8.5 - 2.5 * p), y + 1.2, Math.sin(a) * (8.5 - 2.5 * p));
        camera.lookAt(0, y, 0);
      },
    };
  },
};
