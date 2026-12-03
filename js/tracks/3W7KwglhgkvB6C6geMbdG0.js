// Canaima — calm wonder at a place far older than you; stillness that the beat
// barely ripples.
// STYLE: jungle tepui in 3D: sheer flat-topped mesas, a thread of waterfall,
// palms and their perfect reflection in a still lagoon. Soft blue haze.
// STORY: the ronin drives the SUV across the savanna to the lagoon, wades
// out to photograph the mesas in the mirror of the water, and camps at
// the shore as the light goes rose.
//   0 the tepuis rising out of haze (title)   1 the SUV crossing the savanna
//   2 at the lagoon: palms and their double     3 POV through the viewfinder, a flash
//   4 the beat ripples the mirror                5 camp at the shore, rose light
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f4f1ea', accent: '#e8a6a0', scrim: '#22324a' },
  style: { overlay: 'grain', grade: 'saturate(1.05)', type: 'serif' },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.8 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Some places you drive toward for days.' },
    { at: 0.32, until: 0.47, text: 'The water holds a second sky, upside down.' },
    { at: 0.48, until: 0.63, text: 'Stand very still. Let it come to you.' },
    { at: 0.64, until: 0.81, text: 'Even the quiet has a pulse here.' },
    { at: 0.84, until: 0.97, text: 'Older than every road. Stay the night.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const HAZE = new THREE.Color('#9fb2c8'), ROSE = new THREE.Color('#d9a7a4');
    scene.background = HAZE.clone();
    scene.fog = new THREE.Fog(HAZE.clone(), 90, 700);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1500);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#dfe6f0', '#3a4a3c', 1.1);
    const sun = new THREE.DirectionalLight('#fff1dc', 1.2);
    sun.position.set(-60, 80, 40);
    scene.add(hemi, sun);

    // everything above the water is built once, then mirrored below it
    const world = new THREE.Group();
    const rock = new THREE.MeshLambertMaterial({ color: '#7a6f74', flatShading: true });
    const green = new THREE.MeshLambertMaterial({ color: '#3f5f45', flatShading: true });
    const tepui = (x, z, r, hgt, seed) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, hgt, 9, 3), rock);
      const pos = body.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const k = 1 + (rnd(i, seed) - 0.5) * 0.12;
        pos.setX(i, pos.getX(i) * k);
        pos.setZ(i, pos.getZ(i) * k);
      }
      body.geometry.computeVertexNormals();
      body.position.y = hgt / 2;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.02, r * 1.02, hgt * 0.04, 9), green);
      top.position.y = hgt;
      g.add(body, top);
      g.position.set(x, -2, z);
      g.rotation.y = rnd(seed, 3) * TAU;
      return g;
    };
    world.add(tepui(-60, -280, 46, 120, 1), tepui(70, -330, 60, 150, 2), tepui(190, -270, 34, 95, 3), tepui(-190, -340, 50, 135, 4));
    // a thread of waterfall off the big one
    const fall = new THREE.Mesh(new THREE.PlaneGeometry(4, 140), new THREE.MeshBasicMaterial({ color: '#eef3f6', transparent: true, opacity: 0.85 }));
    fall.position.set(36, 70, -268);
    world.add(fall);
    const mist = kit.glow(THREE, '#ffffff', 16);
    mist.position.set(36, 2, -268);
    world.add(mist);
    // palms around the lagoon
    const trunk = new THREE.MeshLambertMaterial({ color: '#4a3b30' });
    const leaf = new THREE.MeshLambertMaterial({ color: '#2f4f36', side: THREE.DoubleSide, flatShading: true });
    const palms = [];
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group(), hgt = 6 + rnd(i, 5) * 6, lean = (rnd(i, 6) - 0.5) * 0.4;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, hgt, 6), trunk);
      tr.position.y = hgt / 2;
      g.add(tr);
      const crown = new THREE.Group();
      crown.position.y = hgt;
      for (let k = 0; k < 7; k++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), leaf);
        f.geometry.translate(0, 2.1, 0);
        f.rotation.set(1.1 + rnd(k, i) * 0.4, (k / 7) * TAU, 0, 'YXZ');
        crown.add(f);
      }
      g.add(crown);
      g.rotation.z = lean;
      const side = i % 2 ? 1 : -1, d = 16 + rnd(i, 7) * 40;
      g.position.set(side * (14 + rnd(i, 8) * 30), 0, 2 + rnd(i, 9) * 30 - (i < 8 ? 0 : 140 + d));
      palms.push(crown);
      world.add(g);
    }
    // savanna banks either side of the water
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(800, 250), new THREE.MeshLambertMaterial({ color: '#7c8a5a' }));
    bank.rotation.x = -Math.PI / 2;
    bank.position.set(0, 0.05, 125);
    world.add(bank);
    const truck = kit.suv3d(THREE, { paint: 0x2c3a3a, glass: 0x5a6c7a, head: 0xfff0d8 });
    const ronin = kit.walker3d(THREE, 0x1b1f22);
    world.add(truck, ronin);
    scene.add(world);
    const mirror = world.clone(true);
    mirror.scale.y = -1;
    mirror.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } });
    scene.add(mirror);
    // the water: a translucent skin over the reflection
    const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 260, 120, 40), new THREE.MeshLambertMaterial({ color: '#4f698b', transparent: true, opacity: 0.38, depthWrite: false }));
    water.rotation.x = -Math.PI / 2;
    water.position.z = -130;
    scene.add(water);
    const wpos = water.geometry.attributes.position;
    const mirrorTruck = mirror.children[world.children.indexOf(truck)];
    const mirrorRonin = mirror.children[world.children.indexOf(ronin)];
    // the viewfinder: corner brackets in front of the lens, for the shot seen through the camera
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthTest: false, fog: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), fm), b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), fm);
      a.position.set(sx * 0.103, sy * 0.075, 0);
      b.position.set(sx * 0.13, sy * 0.048, 0);
      a.renderOrder = b.renderOrder = 999;
      finder.add(a, b);
    }
    const dotRec = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), new THREE.MeshBasicMaterial({ color: '#ff3b30', depthTest: false, fog: false }));
    dotRec.position.set(-0.11, 0.06, 0);
    finder.add(dotRec);
    const blink = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, fog: false }));
    blink.renderOrder = 1000;
    finder.add(blink);
    finder.position.z = -0.3;
    camera.add(finder);
    const look = new THREE.Vector3(), c = new THREE.Color();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const rose = shot === 5 ? smooth(0, 0.8, u) : shot === 4 ? 0.2 : 0;
        c.copy(HAZE).lerp(ROSE, rose);
        scene.background.copy(c);
        scene.fog.color.copy(c);
        sun.color.set('#fff1dc').lerp(new THREE.Color('#ffb59a'), rose);

        // ripples: still, until the beat runs through the water
        const amp = shot === 4 ? 0.25 + 0.5 * beat : shot === 3 ? 0.06 * beat : 0.02;
        for (let i = 0; i < wpos.count; i++) {
          const x = wpos.getX(i), y = wpos.getY(i), d = Math.hypot(x + 2, y + 110);
          wpos.setZ(i, Math.sin(d * 0.6 - t * 3) * amp * Math.exp(-d * 0.02));
        }
        wpos.needsUpdate = true;
        water.geometry.computeVertexNormals();
        // the reflection wavers with the water
        mirror.position.x = Math.sin(t * 2) * amp * 0.6;
        mirror.scale.x = 1 + amp * 0.01 * Math.sin(t * 3);
        palms.forEach((cr, k) => { cr.rotation.y = Math.sin(t * 0.4 + k) * 0.08; });
        fall.material.opacity = 0.7 + 0.15 * Math.sin(t * 5);

        // the SUV crosses the savanna, then parks on the bank
        const driving = shot === 1;
        truck.visible = shot !== 0;
        if (driving) {
          truck.position.set(lerp(-30, -6, u), 0.05, lerp(60, 10, u));
          truck.rotation.y = 0.45;
        } else {
          truck.position.set(-6, 0.05, 6);
          truck.rotation.y = 0.3;
        }
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = driving ? -t * 8 : 0; });
        truck.userData.gate.rotation.x = shot === 5 ? 1.1 : 0;
        mirrorTruck.visible = truck.visible;

        // the ronin wades out with the camera; sits by the SUV at the end
        ronin.visible = shot >= 4; // in shot 3 we are the ronin
        ronin.rotation.set(0, Math.PI, 0);
        if (shot === 3 || shot === 4) ronin.position.set(1.5, -0.35, lerp(-6, -9, shot === 3 ? u : 1));
        if (shot === 5) { ronin.position.set(-3.2, 0.05, 9); ronin.rotation.set(0, 2.4, 0); ronin.scale.set(1, 0.7, 1); } else ronin.scale.set(1, 1, 1);
        let flash = 0;
        if (shot >= 3) flash = kit.shoot3d(THREE, ronin, bar);
        if (ronin.userData.cam) ronin.userData.cam.visible = shot === 3 || shot === 4;
        if (shot !== 3) flash = 0;
        hemi.intensity = 1.1 + flash * 0.8;
        finder.visible = shot === 3;
        blink.material.opacity = shot === 3 ? Math.exp(-((bar / 4) % 1) * 28) * 0.9 : 0;
        dotRec.visible = Math.floor(t * 2) % 2 === 0;
        mirrorRonin.visible = ronin.visible;

        camera.fov = [40, 45, 50, 42, 55, 48][shot];
        const T = truck.position;
        if (shot === 0) { camera.position.set(0, lerp(4, 7, u), 60); look.set(20, 60, -280); }
        if (shot === 1) { camera.position.set(T.x - 14, 2.2, T.z + 6); look.set(T.x, 1.4, T.z - 2); }
        if (shot === 2) { camera.position.set(lerp(-8, 6, u), 1.2, -2); look.set(10, 2, -200); }
        if (shot === 3) {
          // through the ronin's own eyes, knee-deep, framing the mesa and its double
          camera.position.set(1.5 + px * 0.15 + Math.sin(t * 0.7) * 0.03, 1.45 + Math.sin(t * 1.1) * 0.02, lerp(-6, -8, u));
          look.set(lerp(10, 36, smooth(0, 0.7, u)), lerp(40, 4, smooth(0, 0.7, u)), -268);
        }
        if (shot === 4) { camera.position.set(1, 0.45, -24); look.set(1.5, 2, -6); }
        if (shot === 5) { camera.position.set(-14, 3.5, 26); look.set(-4, 3, -40); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
