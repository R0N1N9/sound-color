// ruminate — slenderbodies. Turning a thought over and over until it goes
// soft: dreamy, inward, safe enough to let the mind wander.
// STYLE: thought bubbles in a redwood grove. Tall rust trunks in green fog,
// and translucent, rim-lit bubbles that rise, gather and drift, each holding
// a small warm light.
// STORY: camped among the redwoods, tailgate open. The ronin lies in the back
// of the SUV and the thoughts start floating up; they crowd in, then lift
// through the canopy and become stars, and sleep comes easy.
//   0 straight up through the trunks, the canopy turning (title)   1 the SUV camped in the grove at dusk
//   2 out of the open tailgate (first person), thoughts rising   3 sitting by the SUV, thoughts crowding round
//   4 lying back, looking up (first person): they lift away        5 night, a lantern, asleep
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#eef3e6', accent: '#e7b77a', scrim: '#141b14' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif' },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.7 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Somewhere quiet enough to hear yourself think.' },
    { at: 0.32, until: 0.47, text: 'One thought, then another, rising on their own.' },
    { at: 0.48, until: 0.63, text: 'Turn them over. None of them need answering tonight.' },
    { at: 0.64, until: 0.81, text: 'Let them go up. The trees have room for all of it.' },
    { at: 0.84, until: 0.97, text: 'Safe. Small. Breathing slow with the forest.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const FOG = new THREE.Color('#5d7258');
    scene.background = FOG.clone();
    scene.fog = new THREE.FogExp2(FOG, 0.016);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);

    scene.add(new THREE.HemisphereLight('#d2e0c0', '#3a2c1c', 1.6));
    const lamp = new THREE.PointLight('#ffb36a', 0, 14, 1.6);
    lamp.position.set(-1.2, 1.4, 2.6);
    scene.add(lamp);

    // ground and the grove
    const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 40), new THREE.MeshLambertMaterial({ color: '#2b2418' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const bark = new THREE.MeshLambertMaterial({ color: '#7a3f2a' });
    const trunks = [];
    for (let i = 0; i < 70; i++) {
      const a = rnd(i, 1) * TAU, d = 16 + rnd(i, 2) * 70, r = 0.9 + rnd(i, 3) * 2.2;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r, 140, 12), bark);
      tr.position.set(Math.cos(a) * d, 70, Math.sin(a) * d - 4);
      trunks.push(tr);
      scene.add(tr);
    }
    // the canopy: dark green discs high up, with gaps of sky
    const leaves = new THREE.Group();
    const leafMat = new THREE.MeshLambertMaterial({ color: '#2f4a2c', side: THREE.DoubleSide });
    for (let i = 0; i < 60; i++) {
      const c = new THREE.Mesh(new THREE.CircleGeometry(6 + rnd(i, 4) * 10, 10), leafMat);
      c.rotation.x = Math.PI / 2;
      const a = rnd(i, 5) * TAU, d = rnd(i, 6) * 70;
      c.position.set(Math.cos(a) * d, 95 + rnd(i, 7) * 40, Math.sin(a) * d);
      leaves.add(c);
    }
    scene.add(leaves);

    const truck = kit.suv3d(THREE, { paint: '#2c3e30', glass: '#6f8a72', lights: false });
    truck.position.set(0, 0, 0);
    truck.userData.gate.rotation.x = 1.25;
    const me = kit.walker3d(THREE, '#121812');
    scene.add(truck, me);

    // thoughts: rim-lit bubbles with a small warm light inside
    const bubbleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { a: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float a; varying vec3 vN; varying vec3 vV;
        void main() { float rim = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(vec3(0.85, 0.95, 1.0) * rim * 0.55 * a + vec3(0.02, 0.025, 0.02) * a, 1.0); }`,
    });
    const B = 40, bubbles = [];
    const bGeo = new THREE.SphereGeometry(1, 24, 16);
    for (let i = 0; i < B; i++) {
      const b = new THREE.Mesh(bGeo, bubbleMat);
      const core = kit.glow(THREE, i % 3 ? '#ffc98a' : '#bfe3ff', 0.6);
      b.add(core);
      b.userData = { core, r: 0.25 + rnd(i, 8) * 0.45, ph: rnd(i, 9), sp: 0.5 + rnd(i, 10), a: rnd(i, 11) * TAU };
      bubbles.push(b);
      scene.add(b);
    }

    // stars, seen through the canopy gaps at the end
    const sp = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const a = rnd(i, 12) * TAU, d = rnd(i, 13) * 200;
      sp.set([Math.cos(a) * d, 180 + rnd(i, 14) * 30, Math.sin(a) * d], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f4f0dc', size: 1.6, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    // first person: the edges of the open tailgate and their own boots
    const P = new THREE.MeshBasicMaterial({ color: '#0c100c' });
    const frame = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.1), P);
    top.position.set(0, 0.9, -1.2);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 0.1), P);
    bottom.position.set(0, -0.95, -1.2);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2, 0.1), P);
    left.position.set(-1.35, 0, -1.2);
    const right = left.clone();
    right.position.x = 1.35;
    const boots = [-1, 1].map((d) => {
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.34), P);
      bt.position.set(d * 0.18, -0.72, -0.9);
      return bt;
    });
    frame.add(top, bottom, left, right, ...boots);
    camera.add(frame);
    scene.add(camera);

    const look = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), flat = new THREE.Vector3(0, 0, -1);
    return {
      scene,
      camera,
      update({ t, p, beat }) {
        const { i: shot, u } = cut(p, MARKS);
        const night = shot === 5 ? 1 : shot === 4 ? smooth(0.3, 1, u) : 0;
        FOG.set('#5d7258').lerp(new THREE.Color('#16241d'), night);
        scene.background.copy(FOG);
        scene.fog.color.copy(FOG);
        stars.material.opacity = night;
        lamp.intensity = shot >= 3 ? 2.2 + 0.4 * beat : 0;
        leaves.rotation.y = t * 0.03;
        frame.visible = shot === 2;
        bubbleMat.uniforms.a.value = shot === 4 ? 2.2 : 1;

        // the ronin: lying in the back, sitting by the tailgate, lying back again
        me.visible = shot === 1 || shot === 3 || shot === 5;
        if (shot === 1 || shot === 5) {
          me.position.set(0, 0.95, 1.2);
          me.rotation.set(-Math.PI / 2, 0, 0); // lying down in the back
        } else {
          me.position.set(-1.6, 0, 3.2);
          me.rotation.set(0, 0.4, 0);
        }

        // thoughts: none at first, then rising, then crowding round, then lifting away
        const count = shot <= 1 ? 0 : shot === 2 ? Math.floor(B * smooth(0, 0.8, u) * 0.6) : B;
        const lift = shot === 4 ? smooth(0, 1, u) : shot === 5 ? 1 : 0;
        bubbles.forEach((b, i) => {
          const d = b.userData;
          b.visible = i < count && shot !== 5;
          const rise = ((t * 0.12 * d.sp + d.ph) % 1);
          let x = -0.5 + Math.cos(d.a + t * 0.2) * (1.5 + 2.5 * d.ph), y = 0.8 + rise * 6, z = 4 + Math.sin(d.a + t * 0.2) * (1.5 + 2.5 * d.ph);
          if (shot === 3) { x = -1.6 + Math.cos(d.a + t * 0.3) * (1 + d.ph * 2); y = 1.6 + Math.sin(t * 0.6 + i) * 0.4 + d.ph * 2.5; z = 3.2 + Math.sin(d.a + t * 0.3) * (1 + d.ph * 2); }
          y += lift * (10 + rise * 80);
          b.position.set(x, y, z);
          b.scale.setScalar(d.r * (1 + 0.08 * Math.sin(t * 2 + i)) * (1 + lift * 1.5));
          d.core.material.opacity = 0.5 + 0.3 * Math.sin(t * 1.5 + i);
        });

        camera.fov = 55;
        camera.up.copy(up);
        if (shot === 0) {
          // straight up the trunks; the canopy wheels slowly
          camera.fov = 75;
          camera.position.set(0.5, 1.6, 6);
          camera.up.set(Math.sin(t * 0.05), 0, -Math.cos(t * 0.05));
          look.set(0.5, 100, 6);
        } else if (shot === 1) {
          camera.position.set(lerp(8, 6, u), 2.2, lerp(11, 9, u));
          look.set(0, 1, 0.5);
        } else if (shot === 2) {
          // from inside the back of the SUV, out over their boots, into the grove
          camera.position.set(0, 1.3, 1.5);
          look.set(0, 1.4 + u * 2, 10);
        } else if (shot === 3) {
          camera.position.set(2.4, 1.7, 7.5);
          look.set(-1.2, 1.6, 3);
        } else if (shot === 4) {
          // lying back on the ground by the SUV: the bubbles lift away up the trunks
          camera.fov = 70;
          camera.position.set(-2.6, 0.35, 4.2);
          camera.up.copy(flat);
          look.set(-1.2, 60, 5.5);
        } else {
          camera.position.set(lerp(9, 12, u), lerp(3, 5, u), lerp(10, 13, u));
          look.set(0, 1, 0.5);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
