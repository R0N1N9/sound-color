// Yellow — a dim orange globe on black under a field of stars. Look up.
export default {
  kind: '3d',
  look: { fg: '#f6ead2', accent: '#f0b53a', scrim: '#000000' },
  setup({ THREE, kit }) {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#010101');
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 300);

    const N = 3200;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const a = kit.rnd(i, 1) * kit.TAU, y = kit.rnd(i, 2) * 1.15 - 0.15, r = Math.sqrt(1 - Math.min(1, y * y));
      const R = 70 + kit.rnd(i, 3) * 50;
      pos.set([Math.cos(a) * r * R, y * R, Math.sin(a) * r * R], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, transparent: true, depthWrite: false }));
    scene.add(stars);

    const globe = new THREE.Group();
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(3, 48, 32), new THREE.MeshBasicMaterial({ color: '#c7700c' })));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(3.02, 18, 12), new THREE.MeshBasicMaterial({
      color: '#6d3710', wireframe: true, transparent: true, opacity: 0.45,
    }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(3.03, 0.035, 6, 80), new THREE.MeshBasicMaterial({ color: '#2a1404' }));
    band.rotation.x = Math.PI / 2 + 0.12;
    const halo = kit.glow(THREE, '#d58712', 15);
    globe.add(mesh, band, halo);
    scene.add(globe);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: '#070503' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const figure = kit.walker3d(THREE, 0x000000);
    figure.position.set(0.4, 0, -3.5);
    scene.add(figure);

    const white = new THREE.Color('#fff8ee'), yellow = new THREE.Color('#ffd23a');
    return {
      scene,
      camera,
      update({ t, p, beat }) {
        stars.rotation.y = t * 0.012;
        stars.material.color.copy(white).lerp(yellow, kit.smooth(0.15, 0.8, p));
        stars.material.opacity = 0.35 + 0.45 * p + 0.2 * beat;
        stars.material.size = 0.45 + 0.35 * p;
        globe.position.set(0, 3.4 + p * 1.5, -14);
        mesh.rotation.y = t * 0.05;
        halo.material.opacity = 0.5 + 0.3 * beat;
        camera.position.set(1.6 - p * 1.2, 0.9, 3.5);
        camera.lookAt(0, kit.lerp(2.6, 15, kit.smooth(0.1, 1, p)), -14);
      },
    };
  },
};
