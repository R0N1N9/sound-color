// Going Home (reprise) — Ásgeir. The homecoming: the same road as before, the other way,
// in the other light. Quiet relief, slow and clear.
// STYLE: mist and mountains in 3D: ridge behind ridge fading into pale fog, cold blue-grey,
// one warm window.
// STORY: the ronin drives back through the mountains, the SUV small in the mist, finds the
// house with its light still on and walks the last few steps up the path.
//   0 ridges appear out of the mist (title)   1 the SUV small on the winding road
//   2 headlights coming through the fog         3 the house, its window lit; the SUV stops
//   4 first person: own feet on the path, the door opening   5 high and wide, mist lifting, sun
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f2f4f8', accent: '#f0c070', scrim: '#1c2028' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif' },
  bloom: { strength: 0.5, radius: 0.6, threshold: 0.7 },
  acts: [
    { at: 0.16, until: 0.31, text: 'The same road, the other way round.' },
    { at: 0.32, until: 0.47, text: 'Slower now. Nothing left to prove out there.' },
    { at: 0.48, until: 0.63, text: 'You know the turns before you see them.' },
    { at: 0.64, until: 0.81, text: 'Somebody kept the light on.' },
    { at: 0.84, until: 0.97, text: 'This is where the road finally rests.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const MIST = new THREE.Color('#b9bdc8');
    scene.background = MIST.clone();
    scene.fog = new THREE.FogExp2(MIST.clone(), 0.012);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1500);
    scene.add(new THREE.HemisphereLight('#e8e9ef', '#353843', 1.1));
    const sunLight = new THREE.DirectionalLight('#ffe2b0', 0.2);
    sunLight.position.set(-60, 40, -120);
    scene.add(sunLight);

    // ridges: jagged silhouettes, layer behind layer
    const ridges = [];
    for (let r = 0; r < 6; r++) {
      const shape = new THREE.Shape(), wdt = 900, z = -175 - r * 60;
      shape.moveTo(-wdt / 2, -10);
      for (let x = -wdt / 2; x <= wdt / 2; x += 18) {
        const hgt = 18 + r * 9 + 22 * Math.sin(x * 0.012 + r * 2) + 14 * rnd(Math.floor(x), r + 3);
        shape.lineTo(x, hgt);
      }
      shape.lineTo(wdt / 2, -10);
      const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshLambertMaterial({ color: new THREE.Color('#353843').lerp(MIST, r * 0.08) }));
      mesh.position.z = z;
      ridges.push(mesh);
      scene.add(mesh);
    }

    // the valley floor and the winding road
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#5a606c' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -200;
    scene.add(floor);
    const roadX = (z) => 7 * Math.sin(z * 0.035);
    const roadMat = new THREE.MeshLambertMaterial({ color: '#2c2f37' });
    for (let z = 40; z > -160; z -= 2) {
      const seg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.2), roadMat);
      seg.rotation.set(-Math.PI / 2, 0, Math.atan(7 * 0.035 * Math.cos(z * 0.035)));
      seg.position.set(roadX(z), 0.02, z);
      scene.add(seg);
    }
    // pines along the road, dark cones going grey in the mist
    const pine = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 4, 6), new THREE.MeshLambertMaterial({ color: '#2a3036' }), 240);
    const d = new THREE.Object3D();
    for (let i = 0; i < 240; i++) {
      const z = 40 - rnd(i, 1) * 200, side = rnd(i, 2) < 0.5 ? -1 : 1;
      const s = 0.6 + rnd(i, 3) * 1.2;
      d.position.set(roadX(z) + side * (4 + rnd(i, 4) * 30), 2 * s, z);
      // keep the clearing around the house open
      if (Math.hypot(d.position.x - (roadX(-120) - 9), z + 124) < 30) d.position.y = -50;
      d.scale.setScalar(s);
      d.updateMatrix();
      pine.setMatrixAt(i, d.matrix);
    }
    scene.add(pine);

    // mist: soft sheets drifting across
    const mc = document.createElement('canvas');
    mc.width = mc.height = 128;
    const mx = mc.getContext('2d'), mg = mx.createRadialGradient(64, 64, 0, 64, 64, 64);
    mg.addColorStop(0, 'rgba(235,238,245,0.85)');
    mg.addColorStop(1, 'rgba(235,238,245,0)');
    mx.fillStyle = mg;
    mx.fillRect(0, 0, 128, 128);
    const mistTex = new THREE.CanvasTexture(mc);
    const sheets = [];
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.6 }));
      s.userData = { x: (rnd(i, 5) - 0.5) * 200, y: 2 + rnd(i, 6) * 18, z: 20 - rnd(i, 7) * 220, v: 0.5 + rnd(i, 8) };
      sheets.push(s);
      scene.add(s);
    }

    // the house on the slope, one warm window, a door that opens
    const house = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 4), new THREE.MeshLambertMaterial({ color: '#7c8697' }));
    walls.position.y = 1.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.2, 4), new THREE.MeshLambertMaterial({ color: '#353843' }));
    roof.position.y = 4.3;
    roof.rotation.y = Math.PI / 4;
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: '#ffc870' }));
    win.position.set(1.4, 1.9, 2.01);
    const winGlow = kit.glow(THREE, '#ffb860', 4);
    winGlow.position.set(1.4, 1.9, 2.2);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.9), new THREE.MeshBasicMaterial({ color: '#ffd890' }));
    door.position.set(-0.8, 0.95, 2.01);
    const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.06), new THREE.MeshLambertMaterial({ color: '#353843' }));
    const hinge = new THREE.Group();
    hinge.position.set(-1.25, 0.95, 2.04);
    doorLeaf.position.x = 0.45;
    hinge.add(doorLeaf);
    const spill = kit.glow(THREE, '#ffcc80', 5);
    spill.position.set(-0.8, 1, 2.6);
    house.add(walls, roof, win, winGlow, door, hinge, spill);
    house.position.set(roadX(-120) - 9, 0, -124);
    house.rotation.y = 0.5;
    scene.add(house);

    const suv = kit.suv3d(THREE, { paint: 0x23262e, glass: 0x50586a, head: 0xfff0d0 });
    scene.add(suv);
    const sun = kit.glow(THREE, '#fff0d0', 90);
    sun.position.set(-120, 60, -400);
    sun.material.fog = false;
    scene.add(sun);

    // first person: two feet stepping up the path
    const feet = [-1, 1].map((s) => {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.36), new THREE.MeshLambertMaterial({ color: '#2a2c34' }));
      f.userData.side = s;
      scene.add(f);
      return f;
    });
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 14), new THREE.MeshLambertMaterial({ color: '#8a8478' }));
    path.rotation.x = -Math.PI / 2;
    house.add(path);
    path.position.set(-0.8, 0.03, 9);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3();
    const place = (z) => {
      const ahead = roadX(z - 1) - roadX(z);
      suv.position.set(roadX(z), 0, z);
      suv.rotation.set(0, Math.atan2(-ahead, 1), 0);
    };
    return {
      scene, camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);
        const lift = shot === 5 ? smooth(0, 1, u) : 0; // the mist thins at the end
        scene.fog.density = lerp(shot === 0 ? lerp(0.03, 0.014, u) : 0.012, 0.004, lift);
        sheets.forEach((s) => {
          const ud = s.userData;
          s.position.set(((ud.x + t * ud.v * 2 + 100) % 200) - 100, ud.y + lift * 25, ud.z);
          // sheets too near the camera thin out, so the view never whites out
          s.material.opacity = 0.6 * (1 - lift * 0.8) * Math.min(1, Math.max(0, (s.position.distanceTo(camera.position) - 12) / 25));
          s.lookAt(camera.position);
        });
        sun.visible = shot === 5;
        sun.material.opacity = lift;
        sunLight.intensity = 0.2 + 1.2 * lift;
        winGlow.scale.setScalar(4 * (0.92 + 0.08 * Math.sin(t * 3)));

        const open = shot === 4 ? smooth(0.35, 0.9, u) : shot === 5 ? 1 : 0;
        hinge.rotation.y = -open * 1.6;
        spill.visible = open > 0;
        spill.material.opacity = open;
        feet.forEach((f) => { f.visible = shot === 4; });
        suv.visible = shot !== 0 && shot !== 4;

        if (shot === 0) {
          camera.position.set(0, lerp(6, 10, u), 40);
          look.set(0, 20, -150);
        }
        if (shot === 1) {
          place(lerp(20, -40, u));
          camera.position.set(38, 26, -20);
          look.copy(suv.position);
        }
        if (shot === 2) {
          place(lerp(-50, -78, u));
          tmp.set(roadX(-92), 1.1, -92);
          camera.position.copy(tmp);
          look.set(suv.position.x, 1.2, suv.position.z);
        }
        if (shot === 3) {
          place(lerp(-100, -116, smooth(0, 0.8, u)));
          camera.position.set(house.position.x + 16, 4, house.position.z + 18);
          look.set(house.position.x + 2, 2, house.position.z);
        }
        if (shot === 4) {
          // walking up the path, looking down at the steps and up at the door
          house.updateMatrixWorld(true);
          const s = lerp(8, 3.2, smooth(0, 0.9, u)), step = Math.floor(u * 10);
          const start = house.localToWorld(tmp.set(-0.8, 0, s));
          camera.position.set(start.x, 1.62 + Math.abs(Math.sin(u * 10 * Math.PI)) * 0.03, start.z);
          const doorAt = door.getWorldPosition(new THREE.Vector3());
          const fwd = new THREE.Vector3().subVectors(doorAt, camera.position).setY(0).normalize();
          // eyes on your own feet first, then up to the door as it opens
          const down = tmp.copy(camera.position).addScaledVector(fwd, 0.9).setY(0);
          look.copy(down).lerp(doorAt.setY(1.1), smooth(0.35, 0.8, u));
          const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
          feet.forEach((f) => {
            const lead = (step + (f.userData.side > 0 ? 1 : 0)) % 2 ? 0.85 : 0.5;
            f.position.copy(camera.position).addScaledVector(fwd, lead).addScaledVector(right, 0.13 * f.userData.side).setY(0.06);
            f.rotation.y = Math.atan2(fwd.x, fwd.z);
          });
        }
        if (shot === 5) {
          place(-116);
          camera.position.set(house.position.x + lerp(30, 45, u), lerp(14, 34, u), house.position.z + lerp(30, 55, u));
          look.set(house.position.x - 10, 8, house.position.z - 60);
        }
        camera.lookAt(look);
      },
    };
  },
};
