// Redbone — paranoid, simmering suspicion: you feel it before you see it.
// A feathered ring of blue lights turning in the dark, and an eye at its centre.
//   1 a faint ring of beads   2 they grow into feathers; light runs around the rings
//   3 the eye opens, wider each bar, and follows you   4 pulled back: more rings, wider awareness
export default {
  kind: '3d',
  look: { fg: '#e6f4ff', accent: '#52b4e0', scrim: '#060912' },
  bloom: { strength: 1.0, radius: 0.55, threshold: 0.15 },
  acts: [
    { at: 0.16, text: 'Something is off. You feel it before you see it.' },
    { at: 0.34, text: 'Stay awake. Learn how the room usually feels.' },
    { at: 0.56, text: 'Watch for what does not belong.' },
    { at: 0.82, until: 0.97, text: 'Once you have seen it, you cannot close your eyes again.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#05070f');
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);

    const RINGS = [[3.0, 40], [3.9, 52], [4.9, 64], [6.0, 76], [7.3, 90], [8.8, 104], [10.5, 120]];
    const total = RINGS.reduce((s, r) => s + r[1], 0);
    const geo = new THREE.ConeGeometry(0.11, 1.2, 4);
    geo.rotateZ(-Math.PI / 2);
    geo.translate(0.6, 0, 0);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), total);
    const dummy = new THREE.Object3D(), c = new THREE.Color();
    mesh.setColorAt(0, c.set('#000000'));
    scene.add(mesh);
    const dark = new THREE.Color('#0d1a33'), mid = new THREE.Color('#265989'), blue = new THREE.Color('#3995cc'), ice = new THREE.Color('#bfe9ff');

    // the eye, drawn fresh each frame so the lids can close over the iris
    const ec = document.createElement('canvas');
    ec.width = 512;
    ec.height = 256;
    const ex = ec.getContext('2d');
    const etex = new THREE.CanvasTexture(ec);
    etex.colorSpace = THREE.SRGBColorSpace;
    const eye = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: etex, transparent: true, depthWrite: false }));
    eye.position.z = 0.3;
    scene.add(eye);

    const dot = kit.dot(THREE);
    const dg = new THREE.BufferGeometry();
    const dp = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) dp.set([(rnd(i, 1) - 0.5) * 60, (rnd(i, 2) - 0.5) * 40, -rnd(i, 3) * 40], i * 3);
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: '#3995cc', size: 0.15, map: dot, transparent: true, opacity: 0.5, depthWrite: false }));
    scene.add(dust);

    function drawEye(open, lookX, lookY, beat) {
      ex.clearRect(0, 0, 512, 256);
      ex.lineWidth = 5;
      ex.strokeStyle = '#7fd0ff';
      ex.beginPath();
      ex.moveTo(18, 128);
      ex.quadraticCurveTo(256, 128 - 236 * open, 494, 128);
      ex.quadraticCurveTo(256, 128 + 236 * open, 18, 128);
      ex.closePath();
      if (open < 0.02) {
        ex.stroke();
        return;
      }
      ex.save();
      ex.clip();
      const s = ex.createRadialGradient(256, 128, 10, 256, 128, 260);
      s.addColorStop(0, '#dcefff');
      s.addColorStop(1, '#5e7fa3');
      ex.fillStyle = s;
      ex.fillRect(0, 0, 512, 256);
      const ix = 256 + lookX * 90, iy = 128 + lookY * 36;
      const ir = ex.createRadialGradient(ix, iy, 8, ix, iy, 74);
      ir.addColorStop(0, '#0a2a4a');
      ir.addColorStop(0.35, '#3995cc');
      ir.addColorStop(0.9, '#52b4e0');
      ir.addColorStop(1, '#0d1a33');
      ex.fillStyle = ir;
      ex.beginPath();
      ex.arc(ix, iy, 74, 0, TAU);
      ex.fill();
      ex.fillStyle = '#020306';
      ex.beginPath();
      ex.arc(ix, iy, 26 * (1 + 0.22 * beat), 0, TAU);
      ex.fill();
      ex.fillStyle = 'rgba(255,255,255,0.85)';
      ex.beginPath();
      ex.arc(ix - 22, iy - 24, 9, 0, TAU);
      ex.fill();
      ex.restore();
      ex.stroke();
    }

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const grow = smooth(0.28, 0.44, p);
        const wide = smooth(0.8, 0.98, p);
        let i = 0;
        RINGS.forEach(([r, n], k) => {
          const show = k < 4 ? smooth(0.12 + k * 0.05, 0.2 + k * 0.05, p) : smooth(0.8 + (k - 4) * 0.04, 0.86 + (k - 4) * 0.04, p);
          const dir = k % 2 ? 1 : -1;
          const spin = t * 0.04 * dir;
          const head = (bar / 8) * TAU * dir;
          for (let j = 0; j < n; j++, i++) {
            const a = (j / n) * TAU + spin;
            dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, -k * 0.2);
            dummy.rotation.set(0, 0, a);
            const len = lerp(0.12, 1 + k * 0.08, grow) * (1 + 0.15 * beat) * show;
            dummy.scale.set(Math.max(len, 0.0001), Math.max(show, 0.0001) * (0.7 + 0.3 * grow), 0.35);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
            const dd = ((((a - head) * dir) % TAU) + TAU) % TAU;
            const lit = 0.15 + 0.85 * Math.exp(-dd * 2.2) * grow + 0.2 * beat;
            c.copy(dark).lerp(mid, clamp(lit * 1.5)).lerp(blue, clamp(lit * 1.5 - 0.5)).lerp(ice, clamp(lit * 2 - 1.4));
            mesh.setColorAt(i, c);
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;

        const m16 = bar % 16;
        const blink = m16 < 0.35 ? Math.sin((m16 / 0.35) * Math.PI) : 0;
        const open = smooth(0.48, 0.76, p) * (1 - blink) * (1 - 0.15 * Math.max(0, 1 - (bar % 1) * 4));
        drawEye(open, px, py, beat);
        etex.needsUpdate = true;
        eye.material.opacity = smooth(0.3, 0.42, p);
        eye.scale.setScalar(lerp(0.8, 1.15, smooth(0.5, 0.78, p)));
        dust.rotation.z = t * 0.01;

        const z = lerp(lerp(17, 12.5, smooth(0.1, 0.7, p)), 34, wide);
        camera.position.set(px * 1.6 + Math.sin(t * 0.2) * 0.3, -py * 1.2, z);
        camera.lookAt(0, 0, 0);
      },
    };
  },
};
