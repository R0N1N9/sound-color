// Redbone — unease, and the decision to keep your eyes open.
// STYLE: featherwork on black velvet, glowing; twelve frames a second. The
// feathers lengthen on every beat, a ring of light sweeps round on each bar,
// and at each new phrase the great eye blinks, or a dark feather crosses the lens.
// STORY: camp for the night, the SUV's tailgate up beside a small fire. The
// ronin dozes; the feathers wake; an eye opens; something is circling, closer
// each time round. They raise the camera and the flash shows it. They stand,
// and move with it, keeping their own time, until it backs off into the dark.
// The watch is kept.
//   0 a faint ring in the dark (title)   1 camp: the SUV, the ember     2 dozing
//   3 the feathers wake                  4 the eye opens; the circling  5 closer
//   6 the camera, the flash              7 standing up
//   8 moving with it (climax)            9 it backs off                 10 the watch is kept
const MARKS = [0, 0.05, 0.13, 0.21, 0.3, 0.39, 0.48, 0.57, 0.66, 0.79, 0.89];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8, 16];

export default {
  kind: '3d',
  look: { fg: '#e6f4ff', accent: '#52b4e0', scrim: '#060912' },
  bloom: { strength: 0.75, radius: 0.55, threshold: 0.15 },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.25)', type: 'serif', kick: 0.6 },
  acts: [
    { at: 0.055, until: 0.125, text: 'It was warm, and it was late, and it was easy to drift.' },
    { at: 0.135, until: 0.205, text: 'The fire talking low. Eyes getting heavy.' },
    { at: 0.215, until: 0.295, text: 'Something is off. You feel it before you see it.' },
    { at: 0.305, until: 0.385, text: 'Something has been circling for a while.' },
    { at: 0.395, until: 0.475, text: 'Closer, every time it comes around.' },
    { at: 0.485, until: 0.565, text: 'Raise the camera. Let the flash show what is there.' },
    { at: 0.575, until: 0.655, text: 'So get up. Learn how the room usually feels.' },
    { at: 0.665, until: 0.785, text: 'Move with it. Keep your own time.' },
    { at: 0.795, until: 0.885, text: 'It backs off into the dark, still watching.' },
    { at: 0.895, until: 0.99, text: 'Once you have seen it, you do not close your eyes again.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, TAU, cut, every } = kit;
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
    const dustMat = new THREE.PointsMaterial({ color: '#3995cc', size: 0.15, map: dot, transparent: true, opacity: 0.5, depthWrite: false });
    const dust = new THREE.Points(dg, dustMat);
    scene.add(dust);

    // the sleeper, their ember, the SUV they camp from, and the thing that circles
    const FX = 0, FY = -3.1, FZ = 5;
    const figure = kit.walker3d(THREE, 0x8a3c22);
    const ember = kit.glow(THREE, '#ff8a4a', 1.6);
    ember.position.set(FX + 0.9, FY + 0.15, FZ + 0.2);
    const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.08, 8), new THREE.MeshBasicMaterial({ color: '#5a1a0a' }));
    coals.position.set(FX + 0.9, FY + 0.06, FZ + 0.2);
    const shadow = kit.walker3d(THREE, 0x8a1030);
    const menace = kit.glow(THREE, '#ff2a4a', 2.4);
    const truck = kit.suv3d(THREE, { paint: 0x1a0c12, glass: 0x1a3550, lights: false });
    truck.position.set(FX - 3.4, FY, FZ - 1.2);
    truck.rotation.y = -1.2; // side on to the fire, tailgate swung round toward it
    truck.userData.gate.rotation.x = 1.2;
    const lantern = kit.glow(THREE, '#ffb070', 1.4);
    lantern.position.set(0, 1.6, 2.7);
    truck.add(lantern);
    scene.add(figure, ember, coals, shadow, menace, truck);
    kit.shoot3d(THREE, figure, 0);

    // their own two hands, open on their knees, lit from below by the ember (seen only through their eyes)
    const hands = new THREE.Group();
    const skin = new THREE.MeshBasicMaterial({ color: '#8e4528' }), lit = new THREE.MeshBasicMaterial({ color: '#ffb27a' });
    const hs = [];
    for (const sx of [-1, 1]) {
      const hnd = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.22), skin);
      hnd.add(palm);
      [-0.075, -0.025, 0.025, 0.075].forEach((fx, f) => {
        const len = [0.15, 0.19, 0.18, 0.13][f];
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, len), skin);
        finger.position.set(fx * sx, 0, -0.11 - len / 2);
        finger.rotation.x = 0.25;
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
      hs.push(hnd);
    }
    camera.add(hands);
    // two overlays carried with the camera: a dark feather crossing the lens, and a soft flash
    const quill = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.6), new THREE.MeshBasicMaterial({ color: '#02030a', depthTest: false, fog: false }));
    quill.position.z = -0.3;
    quill.renderOrder = 10;
    const flashMat = new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0, depthTest: false, depthWrite: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.28;
    flash.renderOrder = 11;
    camera.add(quill, flash);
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

    const look = new THREE.Vector3(), dir = new THREE.Vector3();
    const cam = (x, y, z, lx, ly, lz, fov) => { camera.position.set(x, y, z); look.set(lx, ly, lz); camera.fov = fov; };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const px = f.px || 0, py = f.py || 0, down = f.down ?? 0, e = f.energy ?? 0.8, n = Math.floor(bar);
        const { i: ch, u } = cut(p, MARKS);
        const S = every(f, ch === 7 && u > 0.5 ? 4 : CAD[ch]), su = S.u, fr = S.i % 4;

        // ---------- the feathers ----------
        const grow = ch < 3 ? (ch === 0 ? 0.45 : 0.3) : ch === 3 ? lerp(0.2, 1, smooth(0.05, 0.7, u)) : 1;
        const fast = ch === 8 ? 2 : ch === 7 ? 1.4 : 1; // the rings speed up as the figure takes control
        const sweep = ch >= 7 && ch <= 8 ? 4 : 8; // beats per turn of the light
        let i = 0;
        RINGS.forEach(([r, cnt], k) => {
          const show = k < 2 ? (ch === 0 ? smooth(k * 0.4 - 0.4, 0.3 + k * 0.4, u) : 1)
            : k < 4 ? (ch < 3 ? 0 : ch === 3 ? smooth((k - 2) * 0.2, 0.3 + (k - 2) * 0.2, u) : 1)
              : ch < 7 ? 0 : ch === 7 ? smooth((k - 4) * 0.22, 0.3 + (k - 4) * 0.22, u) : ch === 9 ? 1 - 0.5 * smooth(0, 1, u) : 1;
          const dir2 = k % 2 ? 1 : -1;
          const spin = t * 0.04 * dir2 * fast;
          const head = (bar / sweep) * TAU * dir2;
          const outer = k === RINGS.length - 1 || (k === 3 && ch < 7) ? down : 0; // the outermost ring flares on the bar
          for (let j = 0; j < cnt; j++, i++) {
            const a = (j / cnt) * TAU + spin;
            dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, -k * 0.2);
            dummy.rotation.set(0, 0, a);
            const len = lerp(0.12, 1 + k * 0.08, grow) * (1 + 0.18 * beat * e + 0.2 * outer) * show;
            dummy.scale.set(Math.max(len, 0.0001), Math.max(show, 0.0001) * (0.7 + 0.3 * grow), 0.35);
            dummy.updateMatrix();
            mesh.setMatrixAt(i, dummy.matrix);
            const dd = ((((a - head) * dir2) % TAU) + TAU) % TAU;
            const lt = (ch <= 2 ? 0.08 : 0.15) + 0.85 * Math.exp(-dd * 2.2) * Math.max(grow, ch <= 2 ? 0.6 : 0) + 0.2 * beat * (ch === 0 ? 2 : ch <= 2 ? 0.6 : 1) + 0.3 * outer;
            c.copy(dark).lerp(mid, clamp(lt * 1.5)).lerp(blue, clamp(lt * 1.5 - 0.5)).lerp(ice, clamp(lt * 2 - 1.4));
            mesh.setColorAt(i, c);
          }
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;

        // ---------- the circling thing ----------
        const oa = t * (ch >= 8 ? 1.2 : 0.9);
        const orad = ch === 4 ? lerp(7, 3.6, smooth(0, 1, u)) : ch === 5 ? lerp(3.6, 2.1, smooth(0, 1, u)) : ch === 6 ? 2.1 : ch === 7 ? 2.4
          : ch === 8 ? lerp(2.4, 4.2, smooth(0, 1, u)) : ch === 9 ? lerp(4.2, 12, smooth(0, 1, u)) : 7;
        const sx = FX + Math.cos(oa) * orad, sz = FZ + Math.sin(oa) * orad * 0.6;
        shadow.visible = menace.visible = ch >= 4 && ch <= 9;
        shadow.position.set(sx, FY, sz);
        shadow.rotation.y = -oa;
        shadow.scale.set(1, 1.25, 1);
        menace.position.set(sx, FY + 1, sz - 0.2);
        // the camera's flash catches it on the bar
        const fl = kit.shoot3d(THREE, figure, bar);
        figure.userData.cam.visible = ch === 6;
        figure.userData.cam.userData.bulb.material.opacity = ch === 6 ? fl : 0;
        menace.material.opacity = (0.12 + 0.12 * beat) * (ch === 9 ? 1 - u : 1) + (ch === 6 ? fl * 0.9 : 0);
        shadow.children.forEach((o) => o.material.color.set(ch === 6 ? '#ff6a8a' : '#8a1030').multiplyScalar(ch === 6 ? 0.4 + 1.2 * fl : 1));

        // ---------- the sleeper ----------
        const up = ch < 7 ? 0 : ch === 7 ? smooth(0.05, 0.4, u) : 1;
        const sat = ch === 1 ? smooth(0.3, 0.6, u) : ch >= 2 && ch <= 6 ? (ch === 6 ? 0.6 : 1) : 0; // how slumped
        figure.position.set(FX, FY, FZ);
        figure.rotation.set(0, 0, 0);
        const slump = ch === 7 ? 1 - up : sat;
        figure.scale.set(1, lerp(1, 0.6, slump), 1);
        figure.rotation.z = lerp(0, 0.22, slump) + (slump > 0.5 ? Math.sin(bar * Math.PI * 0.5) * 0.03 : 0); // a slow nod, every other beat
        if (ch === 8) kit.dance3d(figure, bar, oa + Math.PI); // turning with it, matching its time
        if (ch === 9 || ch === 10) figure.rotation.y = Math.sin(t * 0.3) * 0.5; // looking round the dark
        figure.visible = ch > 0;
        truck.visible = coals.visible = ember.visible = ch > 0;
        lantern.material.opacity = 0.4 + 0.15 * Math.sin(t * 1.7) + 0.15 * beat;
        ember.material.opacity = (0.35 + 0.2 * Math.sin(t * 3.1) * Math.sin(t * 1.3) + 0.2 * beat) * (ch === 5 ? 1 - 0.4 * u : 1);
        ember.scale.setScalar(1.6 * (1 + 0.15 * beat));

        // ---------- the eye ----------
        const fresh = bar % 16;
        const blink = ch >= 4 && fresh < 0.5 ? Math.sin((fresh / 0.5) * Math.PI) : 0; // it blinks at each new phrase
        const open = (ch < 4 ? 0 : ch === 4 ? smooth(0.05, 0.5, u) : 1) * (1 - blink) * (1 - 0.15 * Math.max(0, 1 - (bar % 1) * 4));
        const tracking = ch >= 4 && ch <= 9;
        drawEye(open, tracking ? clamp((sx - FX) / 2.6, -1, 1) : px, tracking ? 0.9 : ch === 10 ? 0.7 : py, beat);
        etex.needsUpdate = true;
        eye.material.opacity = ch < 3 ? 0 : ch === 3 ? smooth(0.6, 1, u) : 1;
        eye.scale.setScalar(ch === 4 ? lerp(0.85, 1.15, u) : ch === 8 ? 1.15 + 0.06 * beat : 1.15);
        dust.rotation.z = t * 0.01;
        mesh.rotation.z = ch <= 2 ? Math.sin(t * 0.2) * 0.15 : 0; // the first rings drift as if breathing
        dustMat.opacity = 0.35 + 0.25 * beat;

        // ---------- one framing per run of beats ----------
        hands.visible = (ch === 3 && fr === 0) || (ch === 1 && fr === 2);
        const orbit = (r, y, a, fov) => cam(FX + Math.cos(a) * r, FY + y, FZ + Math.sin(a) * r, FX, FY + 1, FZ, fov);
        if (ch === 0) cam(px * 1.6, -py * 1.2, lerp(12, 8, u), 0, 0, 0, 55);
        if (ch === 1) {
          if (fr === 0) cam(6, FY + 2, FZ + 9, FX - 1.6, FY + 1, FZ - 1, 50);
          if (fr === 1) cam(2.6 - su * 0.6, FY + 0.9, FZ + 6, FX + 0.3, FY + 0.8, FZ, 38);
          if (fr === 2) {
            camera.fov = 62;
            camera.position.set(FX, FY + 1.15 + Math.sin(t * 0.7) * 0.02, FZ + 0.25);
            look.set(FX + 0.9, FY, FZ - 0.4);
          }
          if (fr === 3) cam(FX + 0.6, FY + 1.5, FZ + 4, FX - 2.4, FY + 1.1, FZ - 0.4, 44); // the lantern in the open tailgate
        }
        if (ch === 2) {
          if (fr === 0) cam(2.6 - su * 0.6, FY + 0.9, FZ + 6, FX + 0.3, FY + 0.8, FZ, 38);
          if (fr === 1) cam(-1, FY + 1.2, FZ + 6, 0, -1.2, 0, 56);
          if (fr === 2) cam(FX + 0.4, FY + 6, FZ + 1.5, FX + 0.4, FY, FZ, 48);
          if (fr === 3) cam(FX + 2.6, FY + 2.2, FZ + 2.8, FX + 0.6, FY + 0.2, FZ + 0.1, 40); // down over the coals at the sleeper
        }
        if (ch === 3) {
          if (fr === 0) {
            // through their own eyes: waking, looking down at their hands, then up at the feathers
            camera.fov = 62;
            const lift = smooth(0.2, 0.8, su);
            camera.position.set(FX, FY + 1.15 + Math.sin(t * 0.7) * 0.02, FZ + 0.25);
            look.set(FX + Math.sin(t * 0.3) * 0.15, lerp(FY - 0.4, -0.4, lift), lerp(FZ - 1.5, 0, lift));
          }
          if (fr === 1) cam(Math.sin(t * 0.2) * 0.3, -1.2, 13.5, 0, -1, 0, 55);
          if (fr === 2) cam(3, 2.2, 4.5, 4.5, 1.5, 0, 40);
          if (fr === 3) cam(-2.6, FY + 0.3, FZ + 6.5, FX + 0.3, FY + 2.1, FZ - 2, 50);
        }
        if (ch === 4 || ch === 5) {
          const tight = ch === 5 ? 0.75 : 1;
          if (fr === 0) cam(Math.sin(t * 0.2) * 0.3, -1.2, lerp(13.5, 12, su) * tight, 0, -1, 0, 55);
          if (fr === 1) cam(0, 0, 6 * tight, 0, 0, 0, ch === 5 ? 32 : 42);
          if (fr === 2) cam(FX + 1.2, FY + 2.6, FZ + 3.8, sx, FY + 0.8, sz, 50); // over their shoulder, at it
          if (fr === 3) orbit(5 * tight, 4, t * 0.15, 52);
        }
        if (ch === 6) {
          if (fr === 0) cam(FX + 2.6, FY + 1.2, FZ + 3.4, FX, FY + 1, FZ, 42);
          if (fr === 1) cam(FX - 0.3, FY + 1.3, FZ + 0.6, sx, FY + 0.9, sz, 54); // past the camera, into the dark
          if (fr === 2) cam(0, -0.5, 15, 0, -1, 0, 55);
          if (fr === 3) cam(0, 0, 4.6, 0, 0, 0, 34);
        }
        if (ch === 7) {
          if (fr === 0) cam(-2.6, FY + 0.3, FZ + 6.5, FX + 0.3, FY + 2.1, FZ - 2, 50);
          if (fr === 1) cam(0, -0.5, 16, 0, -0.8, 0, 58);
          if (fr === 2) orbit(4, 1.6, -t * 0.3, 46);
          if (fr === 3) cam(0, 0, 5.5, 0, 0, 0, 38);
        }
        if (ch === 8) {
          if (fr === 0) orbit(4.2, 1.8, t * 0.5, 50);
          if (fr === 1) cam(0, 0, 5, 0, 0, 0, 36);
          if (fr === 2) cam(0, -0.2, 21, 0, -0.5, 0, 62);
          if (fr === 3) cam(-2.2, FY + 0.25, FZ + 4.5, FX, FY + 2.4, FZ - 3, 60);
        }
        if (ch === 9) {
          if (fr === 0) cam(0, -0.5, lerp(15, 22, su), 0, -0.6, 0, 55);
          if (fr === 1) cam(FX + 3.5, FY + 1.3, FZ + 6, FX - 1.5, FY + 1, FZ - 0.5, 44);
          if (fr === 2) cam(FX, FY + 1.6, FZ + 1.2, sx, FY + 1, sz, 50);
          if (fr === 3) cam(0, 0, 5.5, 0, 0, 0, 40);
        }
        if (ch === 10) {
          if (fr % 2 === 0) cam(Math.sin(t * 0.2) * 0.3, -0.5, lerp(15, 34, smooth(0, 1, u)), 0, -0.3, 0, 55);
          if (fr === 1) cam(FX + 2.6, FY + 1.5, FZ + 4, FX, FY + 1.3, FZ, 40);
          if (fr === 3) cam(FX - 0.6, FY + 0.3, FZ + 3.5, FX, FY + 5, FZ - 6, 62); // up past them at the open eye
        }
        if (!hands.visible) {
          // every framing creeps in, slowly, the way you lean toward a noise
          dir.copy(look).sub(camera.position).normalize();
          camera.position.addScaledVector(dir, su * Math.min(2, 0.3 * camera.position.distanceTo(look)));
          camera.position.x += Math.sin(t * 0.5) * 0.25;
        }
        camera.position.y += beat * 0.02 * e;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (hands.visible) {
          hands.position.y = -0.04 * smooth(0.25, 0.75, su);
          hs.forEach((hd, k) => { hd.rotation.x = 1.0 - 0.3 * smooth(0.6, 1, su) + Math.sin(t * 0.9 + k) * 0.02 - (k === n % 2 ? beat * 0.06 : 0); });
        }
        figure.visible = figure.visible && !hands.visible;

        // a new phrase: a dark feather crosses close to the lens
        quill.visible = ch > 0 && fresh < 1;
        quill.position.x = lerp(-0.4, 0.4, clamp(fresh));
        quill.rotation.z = 0.3;
        // the climax: a soft cold wash on each bar
        flashMat.opacity = ch === 8 ? 0.25 * Math.exp(-8 * (bar % 4)) * e : ch === 6 ? 0.2 * fl : 0;
      },
    };
  },
};
