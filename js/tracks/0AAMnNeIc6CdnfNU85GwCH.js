// Self Love — learning to choose the version of yourself you already are.
// STYLE: an offset-printed comic in 3D: three-tone cel shading, thick ink
// outlines, the colour plates slipping off register, drawn on twos.
// STORY: a night city of rooftops. The ronin stands at the edge and sees every
// other version of themselves on the roofs around, falls (seen through their
// own eyes), lands by the SUV as all the versions fold back into one, and
// takes a picture of the one that is left.
//   0 the city from above (title)        1 on the edge, low against the sky
//   2 every version on every roof        3 the fall, through the ronin's eyes
//   4 landing by the SUV; the versions converge   5 a self-portrait, flash
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const SELVES = ['#ff4fa3', '#3dff8a', '#3d8bff', '#ffe23d', '#ff8a3d', '#b04fff', '#3dfff0'];

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#ff4fa3', scrim: '#14050f' },
  style: { fps: 12, overlay: 'halftone', grade: 'contrast(1.15) saturate(1.3)', type: 'caps' },
  bloom: { strength: 0.45, radius: 0.4, threshold: 0.6 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Up here, every version of you is awake.' },
    { at: 0.32, until: 0.47, text: 'Some of them did it better. Some did it worse.' },
    { at: 0.48, until: 0.63, text: 'You fall the way you always fall.' },
    { at: 0.64, until: 0.81, text: 'Then you land, and they all turn out to be you.' },
    { at: 0.84, until: 0.97, text: 'Take the picture yourself. Keep the one you are.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2a0a24');
    scene.fog = new THREE.Fog('#2a0a24', 60, 220);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 1000);
    scene.add(camera);

    // three flat tones per surface, the way a comic is coloured
    const ramp = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]), 3, 1);
    ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
    ramp.needsUpdate = true;
    const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: ramp });
    const INK = new THREE.MeshBasicMaterial({ color: '#08020a', side: THREE.BackSide });
    // an ink line: the same shape a little larger, inside out, in black
    const outline = (obj, k = 1.06) => {
      obj.traverse((o) => {
        if (!o.isMesh || o.userData.ink) return;
        const ln = new THREE.Mesh(o.geometry, INK);
        ln.userData.ink = true;
        ln.scale.setScalar(k);
        o.add(ln);
      });
      return obj;
    };

    scene.add(new THREE.HemisphereLight('#ff9ad8', '#1a0620', 0.7));
    const key = new THREE.DirectionalLight('#ffffff', 1.4);
    key.position.set(30, 60, 40);
    scene.add(key);

    // the city: a grid of towers, the ronin's own in the middle
    const cells = [];
    for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 6; gz++) {
      if (gx === 0 && gz === 0) continue;
      if (gz === 1 && Math.abs(gx) <= 1) continue; // the street in front stays open
      const k = cells.length, hgt = 10 + rnd(k, 1) * 38 + (Math.abs(gx) + Math.abs(gz) > 6 ? 10 : 0);
      cells.push({ x: gx * 14 + (rnd(k, 2) - 0.5) * 3, z: gz * 14 + (rnd(k, 3) - 0.5) * 3, w: 8 + rnd(k, 4) * 3, h: hgt });
    }
    const box = new THREE.BoxGeometry(1, 1, 1);
    const towers = new THREE.InstancedMesh(box, toon('#ffffff'), cells.length);
    const inks = new THREE.InstancedMesh(box, INK, cells.length);
    const d = new THREE.Object3D(), col = new THREE.Color();
    const TONES = ['#5d1f4a', '#3a1640', '#7a2a5a', '#4f1f43', '#2c1838'];
    cells.forEach((c, i) => {
      d.position.set(c.x, c.h / 2, c.z);
      d.scale.set(c.w, c.h, c.w);
      d.updateMatrix();
      towers.setMatrixAt(i, d.matrix);
      towers.setColorAt(i, col.set(TONES[i % 5]));
      d.scale.set(c.w + 0.5, c.h + 0.5, c.w + 0.5);
      d.updateMatrix();
      inks.setMatrixAt(i, d.matrix);
    });
    scene.add(towers, inks);
    const home = outline(new THREE.Mesh(new THREE.BoxGeometry(10, 30, 10), toon('#6a2456')), 1.02);
    home.position.y = 15;
    scene.add(home);
    // windows: lit dots on every face, in the cover's pinks and a few greens
    const W = 2600, wp = new Float32Array(W * 3), wc = new Float32Array(W * 3);
    for (let i = 0; i < W; i++) {
      const c = cells[i % cells.length], side = Math.floor(rnd(i, 5) * 4), a = (rnd(i, 6) - 0.5) * c.w * 0.85, y = 2 + rnd(i, 7) * (c.h - 4);
      const off = c.w / 2 + 0.06;
      const [x, z] = [[a, off], [a, -off], [off, a], [-off, a]][side];
      wp.set([c.x + x, y, c.z + z], i * 3);
      col.set(rnd(i, 8) < 0.15 ? '#7dffb0' : '#ffb0e0');
      wc.set([col.r, col.g, col.b], i * 3);
    }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.BufferAttribute(wp, 3));
    wg.setAttribute('color', new THREE.BufferAttribute(wc, 3));
    scene.add(new THREE.Points(wg, new THREE.PointsMaterial({ size: 0.5, vertexColors: true })));
    const street = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon('#1c0a1c'));
    street.rotation.x = -Math.PI / 2;
    scene.add(street);
    const moon = kit.glow(THREE, '#ffd6f0', 40);
    moon.position.set(-60, 90, -160);
    scene.add(moon);

    // the ronin, and two slipped colour plates riding on them
    const ronin = outline(kit.walker3d(THREE, 0x120614), 1.08);
    scene.add(ronin);
    const plate = (hex) => {
      const g = kit.walker3d(THREE, hex);
      Object.assign(g.children[0].material, { transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      scene.add(g);
      return g;
    };
    const plates = [plate(0x00e0ff), plate(0xff2a8a)];
    // the other versions, one on each nearby roof, each in its own colour
    const near = cells.map((c, i) => [Math.hypot(c.x, c.z), i]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(([, i]) => cells[i]);
    const selves = SELVES.map((hex, k) => {
      const g = outline(kit.walker3d(THREE, new THREE.Color(hex).getHex()), 1.08);
      g.userData.roof = new THREE.Vector3(near[k].x, near[k].h, near[k].z);
      scene.add(g);
      return g;
    });

    const truck = outline(kit.suv3d(THREE, { paint: 0x1a0a20, glass: 0x5d2a5a, head: 0xfff0f8, tail: 0xff2a8a }), 1.04);
    truck.position.set(5, 0, 11);
    truck.rotation.y = Math.PI / 2;
    scene.add(truck);

    // the fall, seen from inside: sleeves at the edges of view, speed lines rushing past
    const pov = new THREE.Group();
    for (const sd of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.22), new THREE.MeshBasicMaterial({ color: '#120614' }));
      sleeve.position.set(sd * 0.42, -0.42, -0.6);
      sleeve.rotation.set(0.6, 0, sd * 0.5);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#c08a70' }));
      hand.position.y = 0.34;
      sleeve.add(hand);
      pov.add(sleeve);
    }
    camera.add(pov);
    const LN = 70, lp = new Float32Array(LN * 6);
    const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7 }));
    lines.geometry.setAttribute('position', new THREE.BufferAttribute(lp, 3));
    scene.add(lines);

    const look = new THREE.Vector3(), LAND = new THREE.Vector3(1.6, 0, 9);

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);

        // where the ronin is: on the edge, falling, landed
        const fall = shot === 3 ? smooth(0, 1, u) : shot > 3 ? 1 : 0;
        ronin.visible = shot !== 3 && shot !== 0;
        ronin.position.set(lerp(0, LAND.x, fall), lerp(30, 0, fall), lerp(4.4, LAND.z, fall));
        ronin.rotation.set(0, shot === 5 ? 0.3 : 0, 0);
        let flash = 0;
        if (shot === 5) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) {
          ronin.userData.cam.visible = shot === 5;
          ronin.userData.cam.userData.bulb.scale.setScalar(0.2 + 0.9 * flash); // close up, a big flash would white out the frame
        }
        key.intensity = 1.4 + flash * 1.5;

        // the slipped plates: off register, re-registering on every other drawing
        const slip = shot === 4 ? 0.18 * (1 - u) + 0.04 : 0.06;
        plates.forEach((g, k) => {
          g.visible = ronin.visible;
          g.position.copy(ronin.position);
          g.position.x += (k ? -1 : 1) * slip * (0.6 + rnd(Math.floor(t * 12), k));
          g.position.y += (k ? 1 : -1) * slip * 0.4;
          g.rotation.copy(ronin.rotation);
        });

        // the others: standing on their roofs, then all folding into the ronin
        const fold = shot === 4 ? smooth(0.15, 0.85, u) : shot === 5 ? 1 : 0;
        selves.forEach((g, k) => {
          g.visible = (shot === 1 || shot === 2 || shot === 4) && fold < 1;
          g.position.lerpVectors(g.userData.roof, ronin.position, fold);
          g.rotation.set(0, Math.atan2(-g.position.x, -g.position.z) + (shot === 2 ? Math.sin(bar * Math.PI + k) * 0.3 : 0), 0);
          g.scale.setScalar(lerp(3, 0.4, fold)); // larger than life up on the roofs
        });

        truck.userData.gate.rotation.x = shot >= 4 ? 1.1 : 0;
        pov.visible = lines.visible = shot === 3;

        camera.fov = [50, 40, 46, 80, 42, 34][shot];
        camera.up.set(0, 1, 0);
        const R = ronin.position;
        if (shot === 0) { camera.position.set(lerp(70, 55, u), 95, lerp(90, 75, u)); look.set(0, 10, 0); }
        if (shot === 1) { camera.position.set(1.2, 28.4, 9); look.set(0, 33, 2); }
        if (shot === 2) {
          // high over the ronin's roof: every nearby roof has a version standing on it
          const a = lerp(-0.4, 0.4, u) + 0.5;
          camera.position.set(Math.sin(a) * 34, 72, Math.cos(a) * 34);
          look.set(0, 24, 0);
        }
        if (shot === 3) {
          // eyes of the faller: looking down past the hands at the street and the SUV roof
          camera.position.set(R.x, R.y + 1.5, R.z);
          look.set(R.x + 2, 0, R.z + 6);
          for (let i = 0; i < LN; i++) {
            const a = rnd(i, 21) * TAU, r = 1.5 + rnd(i, 22) * 6, y = ((rnd(i, 23) * 20 + t * 40) % 20) - 4;
            const x = R.x + Math.cos(a) * r, z = R.z + Math.sin(a) * r, yy = R.y + y;
            lp.set([x, yy, z, x, yy + 2.5, z], i * 6);
          }
          lines.geometry.attributes.position.needsUpdate = true;
        }
        if (shot === 4) { camera.position.set(R.x - 6, 1.2, R.z + 7); look.set(R.x + 1, 2.2, R.z - 1); }
        if (shot === 5) { camera.position.set(R.x + 0.8 + px * 0.2, 1.5, R.z - 3.4); look.set(R.x, 1.2, R.z); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        if (shot === 3) camera.rotateZ(Math.sin(t * 1.5) * 0.25);
      },
    };
  },
};
