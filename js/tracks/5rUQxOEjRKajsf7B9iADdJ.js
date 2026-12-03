// Ohemaa — melvitto, taves. Adoration, unhurried: someone treated like
// royalty, an afrobeats sway that never rushes.
// STYLE: a woven cloth in 3D, strips of green, gold and black laid over and
// under each other in a bold geometric weave, satin light sliding across.
// STORY: the ronin dances alone on a woven floor; someone joins; the floor
// lifts and folds into a rose around them, and the ronin takes her picture.
//   0 the loom: weft strips slide in over the warp (title)
//   1 third person: the ronin alone on the cloth, the SUV parked at its edge
//   2 she arrives; they dance facing each other
//   3 first person: looking down at our own hands and the cloth as we sway
//   4 the strips peel up and curl; a photograph, a flash
//   5 wide: the rose closed around the two of them, gold light
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const G = 26, GAP = 0.46; // strips each way, and their spacing

export default {
  kind: '3d',
  look: { fg: '#f4ead0', accent: '#d9a63a', scrim: '#06120d' },
  style: { overlay: 'grain', grade: 'saturate(1.2) contrast(1.05)', type: 'serif' },
  bloom: { strength: 0.4, radius: 0.5, threshold: 0.75 },
  acts: [
    { at: 0.16, until: 0.31, text: 'You dance anyway. Nobody is watching yet.' },
    { at: 0.32, until: 0.47, text: 'Then somebody worth all of it walks in.' },
    { at: 0.48, until: 0.63, text: 'Slow. There is no hurry with someone like this.' },
    { at: 0.64, until: 0.81, text: 'Keep the picture. Keep the moment longer.' },
    { at: 0.84, until: 0.97, text: 'Treat them like the whole kingdom.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0d3324');
    scene.fog = new THREE.Fog('#0d3324', 10, 34);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#b9e6cf', '#0a0603', 0.55);
    const sheen = new THREE.DirectionalLight('#ffe0a0', 1.6); // the light that slides over the satin
    scene.add(hemi, sheen, sheen.target);

    // the weave: warp strips run along z, weft along x, each cut into segments
    // so every crossing can go over or under
    const N = G * G * 2;
    const strip = new THREE.BoxGeometry(GAP * 1.02, 0.035, GAP * 0.8);
    const weave = new THREE.InstancedMesh(strip, new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.15 }), N);
    const PAL = ['#16392c', '#325d4e', '#d9a63a', '#0b0b08', '#d9a63a', '#7a1e1a', '#e8d9a8'];
    const band = (k) => { // a bold, blocky band pattern, the same on both axes
      const b = Math.floor(k / 3) % 7, inner = k % 3;
      return inner === 1 && b % 2 ? 6 : b;
    };
    const col = new THREE.Color();
    for (let n = 0; n < N; n++) {
      const dir = n < G * G ? 0 : 1, k = n % (G * G), a = Math.floor(k / G);
      weave.setColorAt(n, col.set(PAL[band(a + dir * 2)]));
    }
    weave.instanceColor.needsUpdate = true;
    scene.add(weave);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 40), new THREE.MeshLambertMaterial({ color: '#05100b' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    scene.add(floor);

    const me = kit.walker3d(THREE, 0x020403);
    const her = kit.walker3d(THREE, 0x2a1a06);
    scene.add(me, her);
    const truck = kit.suv3d(THREE, { paint: '#0c120f', glass: '#1d3a2e', head: '#ffe9b0' });
    truck.position.set(-7.4, 0, -2.5);
    truck.rotation.y = 0.9;
    scene.add(truck);
    // our own hands, for the first-person shot
    const hands = new THREE.Group();
    for (const sd of [-1, 1]) {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#2a1c12' }));
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), new THREE.MeshBasicMaterial({ color: '#050505' }));
      arm.rotation.x = Math.PI / 2;
      arm.position.z = 0.25;
      hnd.add(arm);
      hnd.userData.sd = sd;
      hands.add(hnd);
    }
    camera.add(hands);

    const d = new THREE.Object3D();
    const look = new THREE.Vector3();
    const half = ((G - 1) * GAP) / 2;

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px }) {
        const { i: shot, u } = cut(p, MARKS);
        const sway = bar / 2;
        // how far the weft has come in, and how far the cloth has folded into a rose
        const woven = shot === 0 ? smooth(0.05, 0.95, u) : 1;
        const fold = shot === 4 ? smooth(0.1, 0.9, u) : shot === 5 ? 1 : 0;

        for (let n = 0; n < N; n++) {
          const dir = n < G * G ? 0 : 1, k = n % (G * G), a = Math.floor(k / G), b = k % G;
          // flat on the floor: segment b of strip a
          let x = dir ? b * GAP - half : a * GAP - half;
          let z = dir ? a * GAP - half : b * GAP - half;
          const over = (a + b + dir) % 2;
          let y = 0.02 + over * 0.035 + Math.sin(x * 0.9 + z * 0.7 - t * 1.4) * 0.015 * (1 + beat);
          let rx = 0, ry = dir ? 0 : Math.PI / 2, rz = 0, s = 1;
          if (dir === 1) {
            const enter = clampUnit((woven * (G + 6) - a) / 6); // each weft strip slides in from the side
            x -= (1 - enter) * (G * GAP * 0.9);
            s = enter > 0 ? 1 : 0;
          }
          if (fold > 0) {
            // the rose: strips spiral up into curved petals around the dancers
            const q = n / N, delay = clampUnit(fold * 1.6 - q * 0.6);
            const ang = q * TAU * 9 + t * 0.15, rad = 0.9 + q * 4.2, hgt = Math.pow(q, 0.55) * 3.4 * (1 - 0.25 * q);
            const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad, ty = 0.1 + hgt;
            x = lerp(x, tx, delay); z = lerp(z, tz, delay); y = lerp(y, ty, delay);
            ry = lerp(ry, -ang, delay);
            rx = lerp(0, 0.9 - q * 0.6, delay);
            rz = lerp(0, Math.sin(q * 40) * 0.2, delay);
          }
          d.position.set(x, y, z);
          d.rotation.set(rx, ry, rz);
          d.scale.setScalar(s);
          d.updateMatrix();
          weave.setMatrixAt(n, d.matrix);
        }
        weave.instanceMatrix.needsUpdate = true;

        // the light slides across the satin
        sheen.position.set(Math.cos(t * 0.35) * 8, 6, Math.sin(t * 0.35) * 8);
        sheen.intensity = (shot === 5 ? 2.2 : 1.5) + 0.3 * beat;
        hemi.color.set(shot === 5 ? '#ffd98a' : '#b9e6cf');

        // the two of them
        me.position.set(shot >= 2 ? -0.7 : 0, 0, 0);
        me.rotation.set(0, 0, 0);
        her.position.set(0.75, 0, lerp(shot === 2 ? 6 : 0, 0, shot === 2 ? smooth(0, 0.45, u) : 1));
        her.rotation.set(0, 0, 0);
        her.visible = shot >= 2;
        me.visible = shot >= 1 && shot !== 3;
        if (shot >= 1 && shot !== 4) kit.dance3d(me, sway, shot >= 2 ? Math.PI / 2 : 0);
        else if (shot === 4) me.rotation.y = -Math.PI / 2;
        if (shot === 2 && u > 0.45 || shot === 3 || shot === 5) kit.dance3d(her, sway + 0.5, -Math.PI / 2);
        else her.rotation.y = shot === 4 ? Math.PI / 2 : Math.PI;
        if (shot === 4) {
          const flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
          hemi.intensity = 0.55 + flash * 1.5;
        } else {
          if (me.userData.cam) me.userData.cam.visible = false;
          hemi.intensity = 0.55;
        }
        truck.visible = shot === 1 || shot === 5;
        hands.visible = shot === 3;

        camera.fov = [55, 45, 40, 72, 42, 50][shot];
        if (shot === 0) { camera.position.set(0, lerp(11, 9, u), 6); look.set(0, 0, -0.5); }
        if (shot === 1) { camera.position.set(lerp(3.2, 2.6, u), 0.6, 3.6); look.set(-0.6, 1.1, -0.5); }
        if (shot === 2) { camera.position.set(0, 1.3, -4.2); look.set(0, 1, 0.5); }
        if (shot === 3) {
          // through our eyes: head bobbing with the sway, looking down past our hands
          const bob = Math.abs(Math.sin(sway * Math.PI)) * 0.12, tilt = Math.sin(sway * Math.PI) * 0.35;
          camera.position.set(-0.7 + tilt * 0.3, 1.55 + bob, 0);
          look.set(0.6 + tilt + px * 0.3, 0.2, 0);
          for (const hnd of hands.children) {
            const sd = hnd.userData.sd, lift = Math.sin(sway * Math.PI + (sd > 0 ? 0 : Math.PI));
            hnd.position.set(sd * 0.32, -0.38 + lift * 0.12, -0.55);
          }
        }
        if (shot === 4) { camera.position.set(-2.6, 1.5, 1.4); look.set(0.6, 1.1, 0); }
        if (shot === 5) { camera.position.set(Math.cos(t * 0.1) * 10, lerp(6, 7.5, u), Math.sin(t * 0.1) * 10); look.set(0, 1.2, 0); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };

    function clampUnit(v) { return Math.min(1, Math.max(0, v)); }
  },
};
