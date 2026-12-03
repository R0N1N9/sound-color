// Mutombo — unhurried confidence; your own space, your own rules, a groove nobody can take.
// STYLE: a children's picture book painted in gouache, made 3D: soft round
// trees, flat colour, teal dusk, one amber lantern; no hard edges anywhere.
// STORY: the ronin makes camp at the edge of a wood. The open tailgate
// becomes a little lit room with curtains, the ronin looks out from it, then
// dances in the lantern light, then sits beside the SUV as night comes in.
//   0 the wood at dusk, the SUV parked (title)   1 hanging the lantern, curtains up
//   2 POV: looking out from the open tailgate     3 dancing in the lantern light
//   4 night: sitting beside the SUV               5 from above: one warm room in the dark wood
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f6ead8', accent: '#ca8245', scrim: '#052735' },
  style: { fps: 12, overlay: 'paper', grade: 'saturate(1.1)', type: 'hand' },
  bloom: { strength: 0.6, radius: 0.6, threshold: 0.62 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Pick your spot. Make it yours.' },
    { at: 0.32, until: 0.47, text: 'A door that opens onto the whole wood.' },
    { at: 0.48, until: 0.63, text: 'Nobody gets to tell you how to move here.' },
    { at: 0.64, until: 0.81, text: 'Sit with it. Nothing to prove tonight.' },
    { at: 0.84, until: 0.97, text: 'One small lit room, and it is enough.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const FOG = new THREE.Color('#0e3a44');
    scene.fog = new THREE.Fog(FOG, 18, 90);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
    scene.add(camera);

    // the sky: a painted wash from teal overhead to amber at the treeline
    const skyGeo = new THREE.SphereGeometry(200, 24, 12);
    const skyCol = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCol, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const TOP_D = new THREE.Color('#1b5566'), LOW_D = new THREE.Color('#e3a463'), TOP_N = new THREE.Color('#031620'), LOW_N = new THREE.Color('#0e3a44');

    const starPos = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const a = rnd(i, 1) * TAU, e = 0.15 + rnd(i, 2) * 1.3;
      starPos.set([Math.cos(a) * Math.cos(e) * 180, Math.sin(e) * 180, Math.sin(a) * Math.cos(e) * 180], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#f6ead8', size: 2, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    const hemi = new THREE.HemisphereLight('#9fd0c8', '#20302a', 0.9);
    const sun = new THREE.DirectionalLight('#ffc27a', 0.8);
    sun.position.set(-30, 12, -40);
    scene.add(hemi, sun);

    // ground and soft hills
    const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 48), new THREE.MeshLambertMaterial({ color: '#4d6b3c' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    for (let i = 0; i < 7; i++) {
      const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshLambertMaterial({ color: i % 2 ? '#3d5e3a' : '#58764a' }));
      const a = (i / 7) * TAU + 0.4;
      hill.position.set(Math.cos(a) * 70, -6, Math.sin(a) * 70);
      hill.scale.set(28, 14, 20);
      scene.add(hill);
    }

    // round picture-book trees, all around the clearing
    const T = 140;
    const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 2.4, 8), new THREE.MeshLambertMaterial({ color: '#59423d' }), T);
    const crownMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshLambertMaterial({ color: '#ffffff' }), T);
    const dummy = new THREE.Object3D(), col = new THREE.Color();
    const greens = ['#2f6b4f', '#3f7d4a', '#557f3b', '#2a5a4d', '#6b8a3e'];
    for (let i = 0; i < T; i++) {
      const a = rnd(i, 4) * TAU, r = 11 + rnd(i, 5) * 40, s = 0.8 + rnd(i, 6) * 1.2;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      dummy.position.set(x, 1.2 * s, z);
      dummy.scale.set(s, s, s);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      trunkMesh.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, 2.9 * s, z);
      dummy.scale.set(1.5 * s, 1.7 * s, 1.5 * s);
      dummy.updateMatrix();
      crownMesh.setMatrixAt(i, dummy.matrix);
      crownMesh.setColorAt(i, col.set(greens[i % greens.length]));
    }
    scene.add(trunkMesh, crownMesh);

    // the SUV, parked with its back to the clearing
    const ROT = 0.7;
    const truck = kit.suv3d(THREE, { paint: '#a05d3d', glass: '#382c32', lights: false });
    truck.rotation.y = ROT;
    scene.add(truck);
    const back = new THREE.Vector3(Math.sin(ROT), 0, Math.cos(ROT)); // which way the tailgate faces
    const side = new THREE.Vector3(Math.cos(ROT), 0, -Math.sin(ROT));
    const at = (b, s, y = 0) => back.clone().multiplyScalar(b).addScaledVector(side, s).setY(y);

    // curtains in the open back, and a lantern hanging from the gate
    const curtains = [-1, 1].map((d) => {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), new THREE.MeshLambertMaterial({ color: '#2f7a5a', side: THREE.DoubleSide }));
      truck.add(c);
      c.position.set(d * 0.52, 1.52, 2.34);
      return c;
    });
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd59a' }));
    const halo = kit.glow(THREE, '#ffb15a', 2.4);
    const lamp = new THREE.PointLight('#ffb15a', 0, 14, 1.6);
    scene.add(lantern, halo, lamp);

    // the ronin, and moths that come to the lantern
    const ronin = kit.walker3d(THREE, '#2b1f24');
    scene.add(ronin);
    const boots = new THREE.Group();
    for (const d of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.3), new THREE.MeshLambertMaterial({ color: '#2b1f24' }));
      b.position.set(d * 0.13, 0, 0);
      boots.add(b);
    }
    scene.add(boots);
    const M = 40, mothPos = new Float32Array(M * 3);
    const mothGeo = new THREE.BufferGeometry();
    mothGeo.setAttribute('position', new THREE.BufferAttribute(mothPos, 3));
    const moths = new THREE.Points(mothGeo, new THREE.PointsMaterial({ color: '#ffe6b8', size: 0.07, map: kit.dot(THREE), transparent: true, depthWrite: false }));
    scene.add(moths);

    // what frames the ronin's own view from the tailgate: the curtains at either side, the gate overhead
    const sill = new THREE.Group();
    for (const d of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.4), new THREE.MeshBasicMaterial({ color: '#1f5a44', side: THREE.DoubleSide }));
      c.position.set(d * 0.62, 0, -0.6);
      c.rotation.y = -d * 0.5;
      sill.add(c);
    }
    const gateEdge = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.35), new THREE.MeshBasicMaterial({ color: '#4a2a22' }));
    gateEdge.position.set(0, 0.42, -0.6);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.3), new THREE.MeshBasicMaterial({ color: '#6b3d2c' }));
    floor.position.set(0, -0.38, -0.6);
    sill.add(gateEdge, floor);
    camera.add(sill);

    const look = new THREE.Vector3(), tmp = new THREE.Color();

    return {
      scene,
      camera,
      update({ t, p, beat, bar, px, py }) {
        const { i: shot, u } = cut(p, MARKS);
        const night = [0.15, 0.35, 0.55, 0.7, 1, 1][shot] + (shot < 4 ? u * 0.15 : 0);

        // sky and light go from dusk to night
        const pos = skyGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const y = pos.getY(i) / 200;
          const top = tmp.copy(TOP_D).lerp(TOP_N, night);
          const low = new THREE.Color().copy(LOW_D).lerp(LOW_N, Math.min(1, night * 1.3));
          const c = low.lerp(top, smooth(-0.05, 0.6, y));
          skyCol.set([c.r, c.g, c.b], i * 3);
        }
        skyGeo.attributes.color.needsUpdate = true;
        stars.material.opacity = smooth(0.5, 1, night);
        hemi.intensity = lerp(0.9, 0.25, night);
        sun.intensity = lerp(0.8, 0, night);
        scene.fog.color.copy(FOG).lerp(new THREE.Color('#041a22'), night);

        // the camp: gate up, curtains, lantern
        const open = shot === 0 ? 0 : shot === 1 ? smooth(0, 0.3, u) : 1;
        truck.userData.gate.rotation.x = 1.2 * open;
        curtains.forEach((c, k) => {
          c.visible = open > 0.5;
          c.rotation.y = Math.sin(t * 0.9 + k * 2) * 0.12;
          c.position.x = (k ? 1 : -1) * (0.52 + 0.08 * Math.sin(t * 0.6 + k));
        });
        const lit = shot === 0 ? 0 : shot === 1 ? smooth(0.35, 0.6, u) : 1;
        const L = at(3.1, 0, 2.15);
        lantern.position.copy(L).add(new THREE.Vector3(Math.sin(t * 1.3) * 0.03, 0, 0));
        halo.position.copy(lantern.position);
        lamp.position.copy(lantern.position);
        lantern.visible = halo.visible = lit > 0.05;
        lamp.intensity = lit * (2.2 + 0.4 * beat) * (0.6 + night * 0.6);
        halo.material.opacity = lit * (0.7 + 0.2 * beat);

        // the ronin: hanging the lantern, then dancing, then sitting
        ronin.visible = shot !== 2 && shot !== 0;
        ronin.rotation.set(0, 0, 0);
        ronin.scale.set(1, 1, 1);
        if (shot === 1) {
          ronin.position.copy(at(3.6, 0.4));
          ronin.rotation.y = ROT; // facing the truck
        }
        if (shot === 3) {
          ronin.position.copy(at(5.2, 0.2));
          kit.dance3d(ronin, bar / 2, ROT);
        }
        if (shot >= 4) {
          ronin.position.copy(at(2.2, 1.9, -0.05));
          ronin.rotation.y = ROT + Math.PI;
          ronin.scale.set(1, 0.75, 1); // sat down against the wheel
        }
        boots.visible = sill.visible = shot === 2;
        truck.visible = shot !== 2;

        // moths wheel about the lantern
        for (let i = 0; i < M; i++) {
          const a = t * (0.6 + rnd(i, 1)) + rnd(i, 2) * TAU, r = 0.3 + rnd(i, 3) * 1.2;
          mothPos.set([L.x + Math.cos(a) * r, L.y + Math.sin(t * 2 + i) * 0.4 - 0.3, L.z + Math.sin(a) * r], i * 3);
        }
        mothGeo.attributes.position.needsUpdate = true;
        moths.visible = lit > 0.5;

        // cameras: wide, close, through the ronin's eyes, orbiting, low, overhead
        camera.fov = [45, 42, 62, 48, 40, 50][shot];
        if (shot === 0) { camera.position.set(lerp(18, 15, u), 3.5, lerp(16, 13, u)); look.set(0, 1.2, 0); }
        if (shot === 1) {
          camera.position.copy(at(5.8, -3.2, 1.7));
          look.copy(at(2.6, 0, 1.6));
        }
        if (shot === 2) {
          // sitting on the tailgate floor, looking out; own boots dangling in front
          camera.position.copy(at(2.5, 0, 1.3)).add(new THREE.Vector3(px * 0.05, py * -0.03, 0));
          look.copy(at(12, Math.sin(t * 0.2) * 1.5, 0.6));
          boots.position.copy(at(3.15, 0, 0.78 + Math.sin(bar * Math.PI) * 0.03));
          boots.rotation.y = ROT;
        }
        if (shot === 3) {
          const a = t * 0.35, c = at(5.2, 0.2);
          camera.position.set(c.x + Math.cos(a) * 4.2, 1.5, c.z + Math.sin(a) * 4.2);
          look.set(c.x, 1.1, c.z);
        }
        if (shot === 4) { camera.position.copy(at(6.5, 5.5, 1.1)); look.copy(at(1.8, 1.2, 0.8)); }
        if (shot === 5) {
          camera.position.copy(at(lerp(10, 22, smooth(0, 1, u)), 6, lerp(5, 14, smooth(0, 1, u))));
          look.copy(at(2, 0, 0.5));
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
