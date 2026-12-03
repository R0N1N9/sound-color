// All We Need — warm longing that turns hopeful; the feeling that the little you have is enough.
// STYLE: claymation. Rounded, thumb-pressed shapes, soft light, animated on twelves so
// everything boils very slightly from frame to frame.
// STORY: camped in red ruins at dusk, the ronin notices a light hanging over the stones, walks
// to it with a camera, takes its picture, stands in what pours down, and walks back to camp.
//   0 the ruins at dusk (title)    1 camp: sitting by the SUV, the light appears
//   2 through the arches toward it   3 through the viewfinder: the photograph   4 light pours down   5 back at camp, night
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#fbe9dc', accent: '#eda87f', scrim: '#2a1418' },
  style: { fps: 12, overlay: 'grain', grade: 'saturate(1.1)', type: 'hand' },
  bloom: { strength: 0.5, radius: 0.6, threshold: 0.8 },
  acts: [
    { at: 0.16, until: 0.31, text: 'The day is nearly spent. Camp is enough.' },
    { at: 0.32, until: 0.47, text: 'Something up there is shining, and it will not wait.' },
    { at: 0.48, until: 0.63, text: 'Keep it. Not for anyone else. Just to remember.' },
    { at: 0.64, until: 0.81, text: 'Stand in it a while. Let it find you.' },
    { at: 0.84, until: 0.97, text: 'Walk back with your hands full of nothing. It is plenty.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#5b2d33', 30, 160);
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
    scene.add(camera);
    const clay = (c) => new THREE.MeshLambertMaterial({ color: c });

    // the sky: a dome from deep plum to coral at the horizon
    const skyGeo = new THREE.SphereGeometry(400, 32, 16);
    const col = new Float32Array(skyGeo.attributes.position.count * 3);
    const top = new THREE.Color('#222029'), low = new THREE.Color('#cb685d'), c = new THREE.Color();
    for (let i = 0; i < col.length / 3; i++) {
      c.copy(low).lerp(top, Math.min(1, Math.max(0, skyGeo.attributes.position.getY(i) / 220)));
      col.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    scene.add(sky);

    const hemi = new THREE.HemisphereLight('#eda87f', '#3a1a20', 0.9);
    const key = new THREE.DirectionalLight('#ffd2a8', 1.4);
    key.position.set(-20, 30, -40);
    scene.add(hemi, key);

    // the ground: rolled sand and half-buried lumps
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), clay('#9b494d'));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const lumps = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), clay('#a85a55'), 120);
    const d = new THREE.Object3D();
    for (let i = 0; i < 120; i++) {
      let x = (rnd(i, 1) - 0.5) * 160;
      const z = 10 - rnd(i, 2) * 150;
      if (Math.abs(x) < 18 && z > -75) x += Math.sign(x || 1) * 18; // keep the camp and the path clear
      d.position.set(x, -0.6, z);
      d.scale.set(2 + rnd(i, 3) * 6, 1 + rnd(i, 4) * 2, 2 + rnd(i, 5) * 6);
      d.updateMatrix();
      lumps.setMatrixAt(i, d.matrix);
    }
    scene.add(lumps);

    // the ruins: a row of rounded arches and broken columns
    const ruins = new THREE.Group();
    for (let k = 0; k < 7; k++) {
      const z = -6 - k * 9, side = k % 2 ? 1 : -1;
      const arch = new THREE.Group();
      for (const x of [-2.6, 2.6]) {
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 4.5 - (k === 3 && x > 0 ? 2.5 : 0), 6, 12), clay('#753333'));
        leg.position.set(x, 2.4, 0);
        arch.add(leg);
      }
      if (k !== 3) {
        const top = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.7, 10, 20, Math.PI), clay('#7f3a39'));
        top.position.y = 4.9;
        arch.add(top);
      }
      arch.position.set(side * 0.4, 0, z);
      arch.rotation.y = (rnd(k, 6) - 0.5) * 0.3;
      ruins.add(arch);
    }
    scene.add(ruins);

    // the light: a fat clay crystal, lit from within
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.2, 0), new THREE.MeshBasicMaterial({ color: '#ffe2c4' }));
    crystal.position.set(0, 16, -70);
    const halo = kit.glow(THREE, '#ffcf9e', 26);
    halo.position.copy(crystal.position);
    const pour = new THREE.Mesh(new THREE.ConeGeometry(4.5, 30, 24, 1, true), new THREE.MeshBasicMaterial({
      color: '#ffd9b0', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    }));
    scene.add(crystal, halo, pour);

    // camp: the SUV, re-made in clay
    const truck = kit.suv3d(THREE, { lights: false });
    const tones = ['#3b2a2e', '#5c4a4a'];
    let n = 0;
    truck.traverse((o) => { if (o.isMesh) o.material = clay(tones[n++ % 2]); });
    truck.position.set(-4.5, 0, 2);
    truck.rotation.y = 1.2;
    truck.userData.gate.rotation.x = 1.2;
    const lamp = kit.glow(THREE, '#ffcf8a', 3);
    lamp.position.set(-3.2, 1.6, 3.2);
    scene.add(truck, lamp);

    // the ronin in clay: rounded body, ball head, soft hat
    const me = new THREE.Group();
    const cloak = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.9, 6, 12), clay('#2a1f22'));
    cloak.position.y = 0.85;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), clay('#e2b29a'));
    head.position.y = 1.62;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.32, 20), clay('#d9b26a'));
    hat.position.y = 1.86;
    const sword = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 1, 4, 6), clay('#1a1214'));
    sword.position.set(0.3, 0.9, 0.2);
    sword.rotation.z = 1.25;
    me.add(cloak, head, hat, sword);
    scene.add(me);

    // the viewfinder: corner brackets and a flash, riding in front of the lens
    const finder = new THREE.Group();
    const fp = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = sx * 0.62, y = sy * 0.36;
      fp.push(x, y, 0, x - sx * 0.12, y, 0, x, y, 0, x, y - sy * 0.12, 0);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
    finder.add(new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: '#fff4e8', depthTest: false, fog: false })));
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false, fog: false }));
    finder.add(flash);
    finder.position.z = -1;
    finder.renderOrder = 999;
    camera.add(finder);

    const look = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const k = Math.floor(t * 12);
        const boil = (s) => (rnd(k, s) - 0.5) * 0.03; // thumbprints shifting between frames

        const night = shot === 5 ? smooth(0, 0.7, u) : 0;
        sky.material.color.setScalar(1 - night * 0.65);
        hemi.intensity = 0.9 - night * 0.55;
        key.intensity = 1.4 - night * 1.1;
        const bright = shot === 0 ? 0.3 : shot === 1 ? smooth(0.3, 0.9, u) : shot >= 2 && shot <= 4 ? 1 : 0.6;
        crystal.rotation.set(t * 0.2, t * 0.35, 0);
        crystal.scale.setScalar((0.6 + 0.4 * bright) * (1 + 0.05 * beat));
        halo.material.opacity = 0.3 + 0.6 * bright;
        pour.material.opacity = shot === 4 ? smooth(0, 0.5, u) * 0.22 : 0;
        pour.position.set(0, 15, -28);
        lamp.material.opacity = shot === 1 || shot === 5 ? 1 : 0.2;

        // where the ronin is and what they are doing
        me.rotation.set(0, 0, 0);
        me.scale.setScalar(1);
        if (me.userData.cam) me.userData.cam.visible = false;
        if (shot <= 1) {
          me.position.set(-2.8, -0.35, 3.4);
          me.scale.set(1, 0.78, 1); // sitting against the bumper
          me.rotation.y = shot === 1 ? lerp(0.6, -0.4, smooth(0.3, 0.8, u)) : 0.6;
        } else if (shot === 2) {
          const z = lerp(0, -24, u);
          me.position.set(Math.sin(z * 0.3) * 0.3, Math.abs(Math.sin(u * 30)) * 0.08, z);
          me.rotation.y = Math.PI;
        } else if (shot === 3) {
          me.position.set(0, 0, -28); // first person: we are the ronin, looking through the camera
        } else if (shot === 4) {
          me.position.set(0, 0, -28);
          kit.dance3d(me, bar / 4, Math.PI);
        } else {
          me.position.set(-2.8, -0.35, 3.4);
          me.scale.set(1, 0.78, 1);
          me.rotation.y = 0.6;
        }
        me.visible = shot !== 3;
        finder.visible = shot === 3;
        flash.material.opacity = shot === 3 ? Math.exp(-((bar / 4) % 1) * 12) * 0.85 : 0;
        me.position.x += boil(1);
        me.position.y += boil(2);

        if (shot === 0) { camera.position.set(lerp(14, 10, u), 9, 30); look.set(0, 5, -30); }
        if (shot === 1) { camera.position.set(7, 2.4, 11); look.set(-3.5, 1, 1); }
        if (shot === 2) { camera.position.set(3.5, 1.6, me.position.z + 6); look.set(0, 2, me.position.z - 8); }
        if (shot === 3) { camera.position.set(0, 1.62, -28); look.set(Math.sin(t * 0.5) * 0.6, lerp(11, 14, u), -70); }
        if (shot === 4) { camera.position.set(lerp(5, 4, u), 1.2, -31.5); look.set(0, 2.6, -28); }
        if (shot === 5) { camera.position.set(lerp(12, 18, u), lerp(6, 10, u), 24); look.set(-3, 1, 0); }
        camera.position.x += boil(3);
        camera.position.y += boil(4);
        camera.lookAt(look);
      },
    };
  },
};
