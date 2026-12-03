// North Face — ODIE. Easy, breezy confidence: moving up, windows down, no
// rush and no doubt, a clear blue sky all the way.
// STYLE: a topographic map come alive. Cream terrain drawn only in contour
// lines (every fifth one heavier), a flat cerulean sky, fast white clouds,
// one orange SUV.
// STORY: the switchbacks up a mountain, from the map to the wheel to the top.
// At the summit the ronin throws an arm up into the wind, looks down at their
// own feet on the edge, and the mountain shrinks to lines again.
//   0 the map from above, a dot climbing (title)   1 the SUV on the switchbacks
//   2 the driver's seat, the road climbing (first person)   3 the summit, arm up in the wind
//   4 looking down past their own feet (first person)       5 wide: a speck on a peak, clouds racing
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#f08a3a', scrim: '#155f86' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'sans' },
  bloom: { strength: 0.25, radius: 0.4, threshold: 0.9 },
  acts: [
    { at: 0.16, until: 0.31, text: 'No hurry. The mountain is not going anywhere.' },
    { at: 0.32, until: 0.47, text: 'Every turn of the road gives you a little more sky.' },
    { at: 0.48, until: 0.63, text: 'Up top the wind wants a word. Let it have one.' },
    { at: 0.64, until: 0.81, text: 'Look how far the ground dropped while you were busy.' },
    { at: 0.84, until: 0.97, text: 'Keep moving. It suits you.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2a9fd3');
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 3000);

    // the mountain: one peak, a shoulder, a few ripples
    const H = (x, z) => {
      const r2 = x * x + z * z;
      return 46 * Math.exp(-r2 / 3600) + 12 * Math.exp(-((x - 60) ** 2 + (z + 30) ** 2) / 1500)
        + 2.2 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 1.2 * Math.sin((x + z) * 0.13);
    };
    const geo = new THREE.PlaneGeometry(520, 520, 260, 260);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
    // contour lines drawn in the shader from the height itself
    const land = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { sky: { value: new THREE.Color('#2a9fd3') }, glow: { value: 0 } },
      vertexShader: `varying float vY; varying float vD;
        void main() { vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 sky; uniform float glow; varying float vY; varying float vD;
        void main() {
          float s = vY / 1.2;
          float d = abs(fract(s - 0.5) - 0.5) / fwidth(s);
          float major = abs(fract(s / 5.0 - 0.5) - 0.5) / fwidth(s / 5.0);
          float line = max(1.0 - smoothstep(1.0, 2.4, d), 1.0 - smoothstep(1.4, 3.6, major));
          vec3 paper = mix(vec3(0.86, 0.82, 0.7), vec3(0.8, 0.66, 0.45), clamp(vY / 50.0, 0.0, 1.0));
          vec3 ink = mix(vec3(0.01, 0.1, 0.18), vec3(0.12, 0.05, 0.02), clamp(vY / 50.0, 0.0, 1.0));
          vec3 c = mix(paper, ink, line * 0.85);
          c += glow * vec3(0.06, 0.03, 0.0);
          gl_FragColor = vec4(mix(c, sky, smoothstep(220.0, 480.0, vD)), 1.0);
        }`,
    }));
    scene.add(land);

    // the road: switchbacks spiralling up to the summit
    const road = (s) => {
      const a = s * TAU * 3.2 + 0.4, r = lerp(150, 4, s);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      return new THREE.Vector3(x, H(x, z) + 0.15, z);
    };
    const roadPts = [];
    for (let i = 0; i <= 400; i++) roadPts.push(road(i / 400));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(roadPts), new THREE.LineBasicMaterial({ color: '#e0662a' })));

    const truck = kit.suv3d(THREE, { paint: '#e07a2c', glass: '#24485c' });
    const me = kit.walker3d(THREE, '#1c2430');
    // an orange-striped arm for the summit, thrown up into the wind
    const arm = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), new THREE.MeshBasicMaterial({ color: i % 2 ? '#f08a3a' : '#1c2430' }));
      seg.position.y = 0.11 + i * 0.22;
      arm.add(seg);
    }
    arm.position.set(0.25, 1.15, 0);
    me.add(arm);
    scene.add(truck, me);

    // clouds: flat stacks of white spheres racing across
    const clouds = [];
    const cm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    for (let c = 0; c < 14; c++) {
      const g = new THREE.Group();
      for (let k = 0; k < 6; k++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cm);
        b.scale.set(8 + rnd(c * 9 + k, 1) * 10, 3 + rnd(c * 9 + k, 2) * 3, 6 + rnd(c * 9 + k, 3) * 6);
        b.position.set((k - 2.5) * 7, rnd(c * 9 + k, 4) * 2, (rnd(c * 9 + k, 5) - 0.5) * 6);
        g.add(b);
      }
      g.userData = { y: 75 + rnd(c, 6) * 40, z: (rnd(c, 7) - 0.5) * 500, x0: rnd(c, 8) * 900 };
      clouds.push(g);
      scene.add(g);
    }

    // what the ronin sees of themselves: the cab (wheel, hands, dash) and, at the top, boots and the cloak's hem
    const P = new THREE.MeshBasicMaterial({ color: '#16202b' }), SKIN = new THREE.MeshBasicMaterial({ color: '#c9a07c' });
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), P);
    dash.position.set(0, -0.62, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 30), P);
    wheel.position.set(-0.3, -0.45, -0.62);
    wheel.rotation.x = -0.5;
    const hands = [-1, 1].map((d) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), SKIN);
      hnd.position.set(-0.3 + d * 0.2, -0.42, -0.6);
      return hnd;
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.1), P);
    pillarL.position.set(-1.0, 0, -0.9);
    pillarL.rotation.z = -0.3;
    const pillarR = pillarL.clone();
    pillarR.position.x = 1.0;
    pillarR.rotation.z = 0.3;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.8), P);
    roof.position.set(0, 0.6, -0.8);
    cab.add(dash, wheel, ...hands, pillarL, pillarR, roof);
    const feet = new THREE.Group();
    for (const d of [-1, 1]) {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.3), P);
      boot.position.set(d * 0.13, -0.36, -0.8);
      boot.rotation.x = 0.5;
      feet.add(boot);
    }
    const hem = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 14, 1, true), P);
    hem.position.set(0, -0.62, -0.25);
    hem.visible = false;
    feet.add(hem);
    camera.add(cab, feet);
    scene.add(camera);

    const look = new THREE.Vector3(), fwd = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        for (const c of clouds) {
          const d = c.userData;
          c.position.set(((d.x0 + t * 22) % 900) - 450, d.y, d.z);
        }
        land.material.uniforms.glow.value = 0.3 * beat;
        cab.visible = shot === 2;
        truck.visible = shot !== 2 && shot !== 4; // the camera is inside it, or turned away from it
        feet.visible = shot === 4;

        // where the SUV is on the road
        const s = shot === 0 ? lerp(0.05, 0.4, u) : shot === 1 ? lerp(0.35, 0.7, u) : shot === 2 ? lerp(0.7, 0.96, u) : 1;
        const at = road(Math.min(s, 0.995)), ahead = road(Math.min(s + 0.006, 1));
        truck.position.copy(at);
        truck.lookAt(ahead.x, at.y, ahead.z);
        truck.rotateY(Math.PI); // the model's nose points to -z
        for (const wh of truck.userData.wheels) wh.rotation.x = -t * 8;
        truck.userData.gate.rotation.x = shot >= 3 ? 1.2 : 0;
        if (shot >= 3) {
          truck.position.copy(road(0.97));
          truck.lookAt(0, truck.position.y, 0);
        }

        // the ronin: in the cab, then out on the summit
        me.visible = shot >= 3 && shot !== 4;
        me.position.set(1.5, H(1.5, 0.5) + 0.05, 0.5);
        me.rotation.set(0, -0.6, 0);
        arm.rotation.z = shot === 3 ? -lerp(0.2, 2.6, smooth(0, 0.3, u)) + 0.15 * Math.sin(t * 6) : -0.2;
        if (shot === 3 && u > 0.55) kit.dance3d(me, bar / 2, -0.6);

        camera.fov = 50;
        if (shot === 0) {
          camera.position.set(0, 330, 40);
          look.set(0, 0, 0);
        } else if (shot === 1) {
          fwd.set(at.x, 0, at.z).normalize();
          camera.position.set(at.x + fwd.x * 26, at.y + 14, at.z + fwd.z * 26);
          look.copy(at);
        } else if (shot === 2) {
          camera.fov = 70;
          camera.position.copy(at).add(new THREE.Vector3(0, 1.6, 0));
          look.copy(ahead).add(new THREE.Vector3(0, 1.4, 0));
          look.sub(camera.position).normalize().multiplyScalar(30).add(camera.position);
          look.y -= 1.5;
        } else if (shot === 3) {
          camera.position.set(9, me.position.y + 2.4, 9);
          look.set(me.position.x, me.position.y + 1.6, me.position.z);
        } else if (shot === 4) {
          camera.fov = 75;
          // walked out to where the slope falls away
          camera.position.set(27, H(27, 36) + 1.6, 36);
          look.set(27 + 30, H(27, 36) - lerp(30, 45, smooth(0, 0.6, u)), 36 + 40);
        } else {
          camera.position.set(lerp(80, 150, u), lerp(70, 110, u), lerp(120, 200, u));
          look.set(0, 30, 0);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
