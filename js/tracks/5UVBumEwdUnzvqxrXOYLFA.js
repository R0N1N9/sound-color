// 17 — Youth Lagoon. Nostalgia for being young; a parent's voice telling you
// never to stop imagining; tender, faded, a little afraid of forgetting.
// STYLE: voxel 3D — a valley built of blocks like a game you played at
// seventeen, washed in faded home-movie colour, animated on twelves.
// STORY: a child builds a tower of blocks on a hill under a rainbow. Years
// later the grown ronin drives back into the valley, frames the child in a
// viewfinder, and watches the memory fall apart into coloured blocks — then
// sits beside the SUV with the tower still standing.
//   0 the valley and its rainbow (title)       1 the child stacking blocks on the hill
//   2 the SUV drives back down into the valley   3 POV through the viewfinder: the child, a flash
//   4 the rainbow falls into the valley           5 dusk: sitting by the SUV, the tower still there
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];
const BANDS = ['#e98a8a', '#f0b07a', '#efd88a', '#9fcf8f', '#86aed6', '#a99ad0'];

export default {
  kind: '3d',
  look: { fg: '#fff1ea', accent: '#efd88a', scrim: '#3f2e39' },
  style: { fps: 12, overlay: 'grain', grade: 'sepia(0.3) saturate(0.9) contrast(0.95)', type: 'hand' },
  bloom: { strength: 0.35, radius: 0.45, threshold: 0.78 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Back then you built things just to watch them stand.' },
    { at: 0.32, until: 0.47, text: 'You come back older, by road.' },
    { at: 0.48, until: 0.63, text: 'Hold still. Let me keep this one.' },
    { at: 0.64, until: 0.81, text: 'It comes apart the moment you look straight at it.' },
    { at: 0.84, until: 0.97, text: 'Keep imagining anyway. That part was always yours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut } = kit;
    const scene = new THREE.Scene();
    const DAY = new THREE.Color('#d9b8b0'), DUSK = new THREE.Color('#5a4058');
    scene.background = DAY.clone();
    scene.fog = new THREE.Fog(DAY.clone(), 28, 75);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#fff0e0', '#5a4a48', 1.0);
    const sun = new THREE.DirectionalLight('#ffe2c0', 1.4);
    sun.position.set(-10, 20, 12);
    scene.add(hemi, sun);

    // the valley: columns of blocks, low along the middle, stepping up to the sides
    const S = 44;
    const H = (x, z) => {
      if (Math.abs(x + 1.5) < 1.1 && z > 4) return 1; // the road in
      const d = Math.abs(x);
      return Math.max(1, Math.min(13, Math.floor(1 + Math.pow(d / 4.2, 1.6) + rnd(Math.round(x * 7 + z * 13), 2) * 1.3 + Math.max(0, -z - 6) * 0.25)));
    };
    const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), S * S);
    const dummy = new THREE.Object3D(), c = new THREE.Color();
    let n = 0;
    for (let i = 0; i < S; i++) for (let j = 0; j < S; j++) {
      const x = i - S / 2, z = j - S / 2, hh = H(x, z);
      dummy.position.set(x, hh / 2, z);
      dummy.scale.set(1, hh, 1);
      dummy.updateMatrix();
      cols.setMatrixAt(n, dummy.matrix);
      const road = Math.abs(x + 1.5) < 1.1 && z > 4;
      c.set(road ? '#8f8478' : hh > 9 ? '#9a8f88' : hh > 5 ? '#6f9a6a' : ['#86b47a', '#7aa86f', '#93bd85'][(i + j) % 3]);
      cols.setColorAt(n++, c);
    }
    scene.add(cols);

    // the hill where the child plays, the tower, and a little house
    const HILL = new THREE.Vector3(4, H(4, 5), 5);
    const blockGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const tower = [];
    for (let b = 0; b < 11; b++) {
      const m = new THREE.Mesh(blockGeo, new THREE.MeshLambertMaterial({ color: BANDS[b % 6] }));
      m.position.set(HILL.x + 0.7 + (rnd(b, 3) - 0.5) * 0.08, HILL.y + 0.21 + b * 0.42, HILL.z - 0.4);
      m.rotation.y = (rnd(b, 4) - 0.5) * 0.3;
      scene.add(m);
      tower.push(m);
    }
    const house = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 2), new THREE.MeshLambertMaterial({ color: '#efe1d0' }));
    wall.position.y = 0.8;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.1, 4), new THREE.MeshLambertMaterial({ color: '#b5655e' }));
    roof.position.y = 2.15;
    roof.rotation.y = Math.PI / 4;
    house.add(wall, roof);
    house.position.set(7.5, H(7.5, 2), 2);
    scene.add(house);

    // the rainbow: six bands of blocks in an arch over the far end of the valley
    const PER = 34, rainbow = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshBasicMaterial({ fog: false }), PER * BANDS.length);
    const arc = [], land = [];
    for (let b = 0; b < BANDS.length; b++) for (let k = 0; k < PER; k++) {
      const a = Math.PI * (k / (PER - 1)), r = 15 - b * 0.95;
      arc.push(new THREE.Vector3(Math.cos(a) * r, 1 + Math.sin(a) * r, -14));
      const lx = (rnd(b * PER + k, 5) - 0.5) * 9, lz = -10 + rnd(b * PER + k, 6) * 18;
      land.push(new THREE.Vector3(lx, H(lx, lz) + 0.45, lz));
      rainbow.setColorAt(b * PER + k, c.set(BANDS[b]));
    }
    scene.add(rainbow);

    const child = kit.walker3d(THREE, 0x3f2e39);
    const ronin = kit.walker3d(THREE, 0x2a1f27);
    const truck = kit.suv3d(THREE, { paint: '#4a3b46', glass: '#8fa3b8', lights: true });
    scene.add(child, ronin, truck);

    // the viewfinder, carried by the camera for the ronin's own view
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#fff6ee', fog: false, depthTest: false, transparent: true });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.001), fm), b = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.08, 0.001), fm);
      a.position.set(sx * 0.36 - sx * 0.04, sy * 0.19, -1);
      b.position.set(sx * 0.36, sy * 0.19 - sy * 0.04, -1);
      finder.add(a, b);
    }
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: '#ff4a4a', fog: false, depthTest: false, transparent: true }));
    rec.position.set(-0.3, 0.15, -1);
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false, depthTest: false }));
    flashPlane.position.z = -0.9;
    finder.add(rec, flashPlane);
    finder.children.forEach((o) => { o.renderOrder = 999; });
    camera.add(finder);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);

        // light: a faded afternoon that falls to dusk at the end
        const dusk = shot === 5 ? smooth(0, 0.8, u) : 0;
        scene.background.copy(DAY).lerp(DUSK, dusk);
        scene.fog.color.copy(scene.background);
        sun.intensity = 1.4 * (1 - dusk * 0.7);
        hemi.intensity = 1.0 - dusk * 0.5;

        // the rainbow: standing, then falling block by block, then lying in the grass glowing
        const fall = shot === 4 ? u : shot === 5 ? 1 : 0;
        for (let k = 0; k < arc.length; k++) {
          const q = smooth(rnd(k, 7) * 0.55, rnd(k, 7) * 0.55 + 0.35, fall);
          tmp.copy(arc[k]).lerp(land[k], q);
          tmp.y += Math.sin(q * Math.PI) * 2;
          dummy.position.copy(tmp);
          dummy.rotation.set(q * rnd(k, 8) * 4, q * rnd(k, 9) * 4, 0);
          dummy.scale.setScalar(1 - q * 0.45 + 0.05 * beat);
          dummy.updateMatrix();
          rainbow.setMatrixAt(k, dummy.matrix);
        }
        rainbow.instanceMatrix.needsUpdate = true;

        // the tower grows while the child stacks it, and stays standing after
        const built = shot === 0 ? 3 : shot === 1 ? 3 + Math.floor(8 * smooth(0, 0.9, u)) : 11;
        tower.forEach((m, b) => { m.visible = b < built; });

        // the child, bobbing at the tower; fades out as the memory falls
        child.visible = shot <= 4;
        child.scale.setScalar(0.55 * (shot === 4 ? 1 - smooth(0.35, 0.85, u) : 1));
        child.position.set(HILL.x, HILL.y + (shot === 1 ? Math.abs(Math.sin(t * 3)) * 0.06 : 0), HILL.z);
        child.rotation.set(0, shot === 3 ? 0.4 : -0.6, 0);

        // the SUV: coming down the road in shot 2, parked after
        const PARK = new THREE.Vector3(-1.5, 1, 9);
        truck.rotation.y = 0;
        truck.userData.gate.rotation.x = shot === 5 ? 1.15 : 0;
        if (shot === 2) {
          truck.position.set(-1.5, 1, lerp(21, PARK.z, smooth(0, 0.9, u)));
          truck.userData.wheels.forEach((w) => { w.rotation.x = -t * 8; });
        } else truck.position.copy(PARK);
        truck.visible = shot >= 2;

        // the grown ronin: inside the truck, behind the camera, then sitting beside it
        ronin.visible = shot === 4 || shot === 5;
        ronin.scale.set(1, shot === 5 ? 0.8 : 1, 1);
        if (shot === 4) { ronin.position.set(0.6, 1, 8.2); ronin.rotation.set(0, 0, 0); }
        if (shot === 5) { ronin.position.set(PARK.x, 0.75, PARK.z + 3.1); ronin.rotation.set(0.1, Math.PI, 0); }

        // the ronin's own view: brackets, a red dot, and a flash when the shutter fires
        finder.visible = shot === 3;
        const click = shot === 3 ? Math.exp(-Math.max(0, u - 0.62) * 30) * (u > 0.62 ? 1 : 0) : 0;
        flashPlane.material.opacity = click * 0.9;
        rec.material.opacity = Math.sin(t * 6) > 0 ? 1 : 0.2;

        camera.fov = [52, 40, 46, 34, 50, 46][shot];
        if (shot === 0) { camera.position.set(lerp(-18, -12, u), 20, 32); look.set(0, 5, -6); }
        if (shot === 1) { camera.position.set(HILL.x + 2.4, HILL.y + 4.2, HILL.z + 3.2); look.set(HILL.x + 0.4, HILL.y + 1.1, HILL.z - 0.3); }
        if (shot === 2) { camera.position.set(-8, 4.5, 5); look.copy(truck.position).add(tmp.set(0, 0.8, 0)); }
        if (shot === 3) {
          // standing by the parked truck, at eye height, camera to the eye; a little breath in the hands
          camera.position.set(0.6 + Math.sin(t * 0.8) * 0.02, 2.6 + Math.sin(t * 1.1) * 0.015, 8.2);
          look.set(HILL.x, HILL.y + 0.5, HILL.z);
        }
        if (shot === 4) { camera.position.set(0, 11, 27); look.set(0, 5, -6); }
        if (shot === 5) { camera.position.set(PARK.x + 5.5, 3, PARK.z + 9.5); look.set(PARK.x, 1.6, PARK.z + 1); }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
