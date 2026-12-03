// Station - 2014 — Låpsley. A reprise of track 40: the same ache at the same
// platform, later on. Waiting for someone who is leaving, and this time
// letting the train go and driving away yourself.
// STYLE: foggy train platform 3D. Dense pink fog, plum shapes, lamps that
// bloom, a ghost of the other person drawn half-transparent.
// STORY: the ronin waits on a bench; the train comes; the other one boards; the
// ronin photographs it leaving; walks out to the SUV; drives beside the tracks.
//   0 the empty platform in fog (title)    1 waiting on the bench; someone further down
//   2 the train comes in out of the fog    3 they board; the train pulls away; one photograph
//   4 walking the length of the platform toward the SUV's lights
//   5 behind the wheel: the road beside the tracks, a train passing in the fog (first person)
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#3a2340', accent: '#c288b0', scrim: '#efd6e6' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif' },
  bloom: { strength: 0.45, radius: 0.6, threshold: 0.8 },
  acts: [
    { at: 0.16, until: 0.31, text: 'The same platform. Later now.' },
    { at: 0.32, until: 0.47, text: 'You knew the train would come. It comes.' },
    { at: 0.48, until: 0.63, text: 'Keep one picture. Let the rest go.' },
    { at: 0.64, until: 0.81, text: 'You do not have to wait here any more.' },
    { at: 0.84, until: 0.97, text: 'Drive. The station stays where it is.' },
  ],
  setup({ THREE, kit }) {
    const { smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#d9b3cd');
    scene.fog = new THREE.Fog('#d9b3cd', 4, 46);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);

    const mat = (c) => new THREE.MeshBasicMaterial({ color: c });
    const box = (w, h, d, c, x, y, z) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
      b.position.set(x, y, z);
      scene.add(b);
      return b;
    };
    // the ground outside, the platform, its edge, the track bed and rails
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), mat('#a98aa2'));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1;
    scene.add(ground);
    box(64, 1, 6, '#8a6f8f', 0, -0.5, 0);
    box(64, 0.02, 0.3, '#f1e3ea', 0, 0.01, 2.85);
    box(400, 0.1, 3.2, '#5c3d5d', 0, -0.95, 5.5);
    for (const z of [4.8, 6.2]) box(400, 0.12, 0.1, '#3d2740', 0, -0.85, z);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 5), mat('#7d6478'));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -0.98, 12);
    scene.add(road);
    // pillars, roof, lamps, a bench, a railing at the far end
    for (let x = -30; x <= 30; x += 6) {
      box(0.3, 4.6, 0.3, '#5c3d5d', x, 2.3, -1.6);
      const lamp = kit.glow(THREE, '#fff0e6', 1.6);
      lamp.position.set(x + 3, 4.1, 0.6);
      scene.add(lamp);
    }
    box(64, 0.15, 5, '#5c3d5d', 0, 4.65, 0);
    box(2.2, 0.12, 0.6, '#3d2740', 0, 0.5, -2);
    box(2.2, 0.6, 0.1, '#3d2740', 0, 0.8, -2.3);
    for (let x = 40; x < 400; x += 10) {
      box(0.15, 3, 0.15, '#5c3d5d', x, 0.5, 14.8);
      const l = kit.glow(THREE, '#ffe6d0', 1.2);
      l.position.set(x, 2.1, 14.4);
      scene.add(l);
    }

    // the train: four plum cars with a ribbon of lit windows on each side
    const train = new THREE.Group();
    for (let c = 0; c < 4; c++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 2.8), mat('#5c3d5d'));
      car.position.x = -c * 14.6;
      const win = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.9, 2.84), mat('#fff1e0'));
      win.position.set(-c * 14.6, 0.4, 0);
      train.add(car, win);
    }
    const nose = kit.glow(THREE, '#fff6ee', 4);
    nose.position.set(7.2, 0, 0);
    train.add(nose);
    train.position.set(0, 0.6, 5.5);
    scene.add(train);

    // the two people: the ronin, and the one leaving, half there already
    const me = kit.walker3d(THREE, 0x2e1b31);
    const other = kit.walker3d(THREE, 0x6a4a72);
    other.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.opacity = 0.55; } });
    other.rotation.y = Math.PI / 2;
    scene.add(me, other);

    const truck = kit.suv3d(THREE, { paint: 0x3d2740, glass: 0x7d6478 });
    truck.rotation.y = -Math.PI / 2;
    truck.position.set(36, -1, 12);
    scene.add(truck);

    // in the driver's seat: dash, wheel, two hands, all attached to the eyes
    const cab = new THREE.Group();
    const dark = mat('#24152a');
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.6), dark);
    dash.position.set(0, -0.36, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 32), dark);
    wheel.position.set(-0.26, -0.3, -0.62);
    wheel.rotation.x = -0.4;
    const hands = [-1, 1].map((s) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#3d2740'));
      hnd.position.set(-0.26 + s * 0.2, -0.29, -0.6);
      return hnd;
    });
    const glowDial = kit.glow(THREE, '#ffb38a', 0.12);
    glowDial.position.set(-0.26, -0.3, -0.66);
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), dark);
    pillarL.position.set(-0.72, 0.02, -0.85);
    pillarL.rotation.z = -0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.72;
    pillarR.rotation.z = 0.35;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.6), dark);
    roof.position.set(0, 0.42, -0.8);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.02), dark);
    mirror.position.set(0, 0.33, -0.82);
    cab.add(dash, wheel, ...hands, glowDial, pillarL, pillarR, roof, mirror);
    camera.add(cab);

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        cab.visible = shot === 5;
        me.visible = shot !== 0 && shot !== 5;
        other.visible = shot === 1 || shot === 2 || (shot === 3 && u < 0.45);
        me.rotation.set(0, 0, 0);
        if (me.userData.cam) me.userData.cam.visible = false;

        // the train: absent, arriving and easing in, leaving and gathering speed, then another passing
        let tx = -200;
        if (shot === 2) tx = lerp(-150, 0, 1 - (1 - smooth(0, 0.9, u)) ** 3);
        if (shot === 3) tx = u < 0.4 ? 0 : 140 * ((u - 0.4) / 0.6) ** 2;
        train.position.x = tx;
        nose.material.opacity = 0.7 + 0.3 * beat;

        if (shot === 0) { camera.position.set(-24, 1.4, 1.5); look.set(10, 1.2, 0.6); }
        if (shot === 1) {
          me.position.set(0, 0.15, -1.85);
          me.scale.set(1, 0.82, 1); // sitting
          other.position.set(9, 0, 2);
          camera.position.set(-6.5, 1.5, 4.2);
          look.set(3, 1, -0.5);
        }
        if (shot !== 1) me.scale.set(1, 1, 1);
        if (shot === 2) {
          me.position.set(0.5, 0, -1.2);
          me.rotation.y = -Math.PI / 2;
          other.position.set(9, 0, 2);
          camera.position.set(4.5, 1.8, -0.9);
          look.set(-30, 0.6, 5);
        }
        if (shot === 3) {
          // they step toward the doors and are gone; the ronin raises the camera
          other.position.set(9, 0, lerp(2, 3.6, smooth(0, 0.4, u)));
          me.position.set(1, 0, 1.2);
          me.rotation.y = -0.15;
          const flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
          me.userData.cam.userData.bulb.material.opacity = u > 0.5 ? flash : 0;
          camera.position.set(-3.2, 1.9, -1.4);
          look.set(4, 1.2, 4);
        }
        if (shot === 4) {
          const x = lerp(10, 24, u);
          me.position.set(x, Math.abs(Math.sin(bar * Math.PI)) * 0.03, 0);
          me.rotation.y = -Math.PI / 2;
          camera.position.set(x - 5, 1.8, -0.8);
          look.set(x + 12, 0.8, 4);
        }
        if (shot === 5) {
          // driving east beside the tracks; the train overtakes on the left
          const cx = 40 + u * 60;
          train.position.x = cx - 30 + u * 90;
          truck.visible = false;
          camera.position.set(cx, 0.25 + Math.sin(t * 9) * 0.004, 12.4);
          look.set(cx + 20, 0.1, 11.6);
          wheel.rotation.z = Math.sin(t * 0.5) * 0.06;
        } else truck.visible = true;
        camera.lookAt(look);
      },
    };
  },
};
