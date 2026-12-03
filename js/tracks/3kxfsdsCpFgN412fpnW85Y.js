// Redbone — unease, and the decision to keep your eyes open.
// STYLE: featherwork on black velvet, glowing; twelve frames a second.
// STORY: someone dozing by an ember wakes to the feeling of being circled, and chooses to keep watch.
//   0 a faint ring in the dark (title)     1 a figure dozing by an ember
//   2 the feathers wake around them        3 the eye opens and follows a shadow circling the sleeper
//   4 the figure stands                    5 pulled back: the watch is kept
const MARKS = [0, 0.16, 0.34, 0.52, 0.68, 0.84];

export default {
  kind: '3d',
  look: { fg: '#e6f4ff', accent: '#52b4e0', scrim: '#060912' },
  bloom: { strength: 0.75, radius: 0.55, threshold: 0.15 },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.25)', type: 'serif' },
  acts: [
    { at: 0.17, until: 0.33, text: 'It was warm, and it was late, and it was easy to drift.' },
    { at: 0.35, until: 0.51, text: 'Something is off. You feel it before you see it.' },
    { at: 0.53, until: 0.67, text: 'Something has been circling for a while.' },
    { at: 0.69, until: 0.83, text: 'So get up. Learn how the room usually feels.' },
    { at: 0.85, until: 0.96, text: 'Once you have seen it, you do not close your eyes again.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, TAU, cut } = kit;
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

    // the sleeper, their ember, and the thing that circles
    const FX = 0, FY = -3.1, FZ = 5;
    const figure = kit.walker3d(THREE, 0x8a3c22);
    const ember = kit.glow(THREE, '#ff8a4a', 1.6);
    ember.position.set(FX + 0.9, FY + 0.15, FZ + 0.2);
    const shadow = kit.walker3d(THREE, 0x8a1030);
    const menace = kit.glow(THREE, '#ff2a4a', 2.4);
    scene.add(figure, ember, shadow, menace);

    // their own two hands, open on their knees, lit from below by the ember (seen only through their eyes)
    const hands = new THREE.Group();
    const skin = new THREE.MeshBasicMaterial({ color: '#8e4528' }), lit = new THREE.MeshBasicMaterial({ color: '#ffb27a' });
    for (const sx of [-1, 1]) {
      const hnd = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.22), skin);
      hnd.add(palm);
      [-0.075, -0.025, 0.025, 0.075].forEach((fx, f) => {
        const len = [0.15, 0.19, 0.18, 0.13][f];
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, len), skin);
        finger.position.set(fx * sx, 0, -0.11 - len / 2);
        finger.rotation.x = 0.25; // curled a little, at rest
        hnd.add(finger);
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.03), lit);
        tip.position.set(fx * sx, 0.022, -0.11 - len + 0.025);
        hnd.add(tip);
      });
      const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.13), skin);
      thumb.position.set(-sx * 0.12, 0.005, -0.05);
      thumb.rotation.y = sx * 0.6;
      hnd.add(thumb);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.4), new THREE.MeshBasicMaterial({ color: '#3a1810' }));
      sleeve.position.set(0, 0.02, 0.3);
      hnd.add(sleeve);
      hnd.position.set(sx * 0.3, -0.4, -1.45);
      hnd.rotation.set(1.0, sx * 0.25, sx * 0.2);
      hands.add(hnd);
    }
    camera.add(hands);
    scene.add(camera);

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
      s.addColorStop(0, '#8fb4d2');
      s.addColorStop(1, '#2b4566');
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
        const { i: shot, u } = cut(p, MARKS);
        const grow = shot < 2 ? 0 : shot === 2 ? smooth(0.05, 0.7, u) : 1;
        let i = 0;
        RINGS.forEach(([r, n], k) => {
          const show = k < 2 ? (shot === 0 ? smooth(k * 0.3, 0.5 + k * 0.3, u) : 1)
            : k < 4 ? (shot < 2 ? 0 : shot === 2 ? smooth((k - 2) * 0.2, 0.3 + (k - 2) * 0.2, u) : 1)
              : shot === 5 ? smooth((k - 4) * 0.22, 0.3 + (k - 4) * 0.22, u) : 0;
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
            const lit = (shot === 1 ? 0.05 : 0.15) + 0.85 * Math.exp(-dd * 2.2) * grow + 0.2 * beat * (shot === 1 ? 0.3 : 1);
            c.copy(dark).lerp(mid, clamp(lit * 1.5)).lerp(blue, clamp(lit * 1.5 - 0.5)).lerp(ice, clamp(lit * 2 - 1.4));
            mesh.setColorAt(i, c);
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;

        // the shadow circles the sleeper; it backs away once they stand
        const oa = t * 0.9;
        const orad = shot === 3 ? 2.4 : shot === 4 ? lerp(2.4, 6, smooth(0.3, 1, u)) : 7;
        const sx = FX + Math.cos(oa) * orad, sz = FZ + Math.sin(oa) * orad * 0.6;
        shadow.visible = menace.visible = shot === 3 || shot === 4;
        shadow.position.set(sx, FY, sz);
        shadow.scale.set(1, 1.25, 1);
        menace.position.set(sx, FY + 1, sz - 0.2);
        menace.material.opacity = 0.12 + 0.1 * beat;

        // the sleeper: slumped, then upright
        const up = shot < 4 ? 0 : shot === 4 ? smooth(0.1, 0.6, u) : 1;
        figure.position.set(FX, FY, FZ);
        figure.scale.set(1, lerp(0.6, 1, up), 1);
        figure.rotation.z = lerp(0.22, 0, up) + (up ? 0 : Math.sin(t * 0.8) * 0.02);
        figure.visible = shot > 0 && shot !== 2;
        ember.visible = shot > 0;
        hands.visible = shot === 2;
        // the hands stay at the bottom of the view as the eyes lift; they tighten a little at the end
        hands.position.y = -0.04 * smooth(0.25, 0.75, u);
        hands.children.forEach((hd, n) => { hd.rotation.x = 1.0 - 0.3 * smooth(0.6, 1, u) + Math.sin(t * 0.9 + n) * 0.02; });
        ember.material.opacity = 0.35 + 0.2 * Math.sin(t * 3.1) * Math.sin(t * 1.3) + 0.15 * beat;

        const m16 = bar % 16;
        const blink = shot === 5 && m16 < 0.35 ? Math.sin((m16 / 0.35) * Math.PI) : 0;
        const open = (shot < 3 ? 0 : shot === 3 ? smooth(0.05, 0.5, u) : 1) * (1 - blink) * (1 - 0.15 * Math.max(0, 1 - (bar % 1) * 4));
        const tracking = shot === 3 || shot === 4;
        drawEye(open, tracking ? clamp((sx - FX) / 2.6, -1, 1) : px, tracking ? 0.9 : shot === 5 ? 0.7 : py, beat);
        etex.needsUpdate = true;
        eye.material.opacity = shot < 2 ? 0 : shot === 2 ? smooth(0.6, 1, u) : 1;
        eye.scale.setScalar(shot === 3 ? lerp(0.85, 1.15, u) : 1.15);
        dust.rotation.z = t * 0.01;

        camera.fov = 55;
        if (shot === 0) {
          camera.position.set(px * 1.6, -py * 1.2, 17);
          camera.lookAt(0, 0, 0);
        } else if (shot === 1) {
          // close and low: only the ember lights them
          camera.fov = 38;
          camera.position.set(2.6 - u * 0.6, FY + 0.9, FZ + 6);
          camera.lookAt(FX + 0.3, FY + 0.8, FZ);
        } else if (shot === 2) {
          // through their own eyes: waking, looking down at their hands, then up at the feathers
          camera.fov = 62;
          const lift = smooth(0.25, 0.75, u);
          camera.position.set(FX, FY + 1.15 + Math.sin(t * 0.7) * 0.02, FZ + 0.25);
          camera.lookAt(FX + Math.sin(t * 0.3) * 0.15, lerp(FY - 0.4, -0.4, lift), lerp(FZ - 1.5, 0, lift));
        } else if (shot === 3) {
          camera.position.set(Math.sin(t * 0.2) * 0.3, -1.2, lerp(13.5, 12, u));
          camera.lookAt(0, -1, 0);
        } else if (shot === 4) {
          // from the floor, looking up past the figure at the eye
          camera.fov = 50;
          camera.position.set(-2.6, FY + 0.3, FZ + 6.5);
          camera.lookAt(FX + 0.3, FY + 2.1, FZ - 2);
        } else {
          camera.position.set(Math.sin(t * 0.2) * 0.3, -0.5, lerp(15, 34, smooth(0, 1, u)));
          camera.lookAt(0, -0.3, 0);
        }
        camera.updateProjectionMatrix();
      },
    };
  },
};
