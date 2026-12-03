// Eternal Youth — RŮDE. Lo-fi tenderness for a moment you already miss while
// you are still in it; wanting it to stay.
// STYLE: holographic 3D. Iridescent surfaces whose colour slides with the
// viewing angle (a small shader), violet night, a soft beam of light.
// STORY: camped by a pool at night, the ronin watches a beam fall on a lotus,
// steps into the light and dances; time slows around them; then it fades.
//   0 high above the pool, the beam arrives (title)
//   1 out of the open tailgate: the pool and the beam framed by the car (first person)
//   2 close on the lotus opening, colours sliding   3 the ronin steps into the light and dances
//   4 time slows: petals hang in the air, the camera circles   5 pull back: the beam fades to stars
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

const VERT = `varying vec3 vN; varying vec3 vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float time; uniform float alpha; varying vec3 vN; varying vec3 vV;
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  vec3 c = mix(vec3(0.42, 0.45, 0.78), hue(f * 1.4 + time * 0.04 + 0.55), 0.7) * (0.35 + 0.85 * f);
  gl_FragColor = vec4(c, alpha);
}`;

export default {
  kind: '3d',
  look: { fg: '#eef0ff', accent: '#85b4cb', scrim: '#120e22' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif' },
  bloom: { strength: 0.55, radius: 0.55, threshold: 0.55 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Some nights are a memory while they are still happening.' },
    { at: 0.32, until: 0.47, text: 'Everything shimmers when you know it ends.' },
    { at: 0.48, until: 0.63, text: 'So you step into it, while it lasts.' },
    { at: 0.64, until: 0.81, text: 'Hold still, world. Just for a while.' },
    { at: 0.84, until: 0.97, text: 'Young for as long as you remember this.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#100c1e');
    scene.fog = new THREE.FogExp2('#1a1430', 0.035);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 400);
    scene.add(camera);

    const uni = { time: { value: 0 }, alpha: { value: 1 } };
    const holo = (alpha = 1) => new THREE.ShaderMaterial({
      uniforms: { time: uni.time, alpha: { value: alpha } }, vertexShader: VERT, fragmentShader: FRAG,
      transparent: alpha < 1, side: THREE.DoubleSide, depthWrite: alpha >= 1,
    });

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: '#16112a' }));
    ground.rotation.x = -Math.PI / 2;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshBasicMaterial({ color: '#262864' }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.02;
    scene.add(ground, pool);

    // ripples of light on the water
    const rings = [];
    for (let k = 0; k < 6; k++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), holo(0.6));
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.04;
      rings.push(r);
      scene.add(r);
    }

    // the lotus: two layers of petals that open
    const lotus = new THREE.Group();
    lotus.position.set(0, 0.06, 0);
    const petalGeo = new THREE.SphereGeometry(0.5, 16, 10);
    const petals = [];
    for (let k = 0; k < 14; k++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (k / 7) * TAU + (k >= 7 ? 0.45 : 0);
      const leaf = new THREE.Mesh(petalGeo, holo());
      leaf.scale.set(0.32, 0.08, 1);
      leaf.position.z = 0.42;
      pivot.add(leaf);
      pivot.userData.inner = k >= 7;
      petals.push(pivot);
      lotus.add(pivot);
    }
    const heart = kit.glow(THREE, '#cfe0ff', 1.4);
    heart.position.y = 0.3;
    lotus.add(heart);
    scene.add(lotus);

    // the beam
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.5, 40, 32, 1, true), new THREE.MeshBasicMaterial({
      color: '#9fb4ff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    }));
    beam.position.y = 20;
    scene.add(beam);

    // drifting petals of light, and stars
    const DRIFT = 260, dpos = new Float32Array(DRIFT * 3);
    const driftGeo = new THREE.BufferGeometry();
    driftGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const drift = new THREE.Points(driftGeo, new THREE.PointsMaterial({ color: '#d7c8ff', size: 0.09, map: kit.dot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(drift);
    const spos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      const a = rnd(i, 1) * TAU, e = 0.08 + rnd(i, 2) * 1.4;
      spos.set([Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#e6e2ff', size: 1.6, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    // camp: the SUV with its tailgate up, facing the pool
    const truck = kit.suv3d(THREE, { paint: 0x1d1838, glass: 0x3b3c7c, lights: false });
    truck.position.set(-7.5, 0, 2.2);
    truck.rotation.y = 1.85;
    truck.userData.gate.rotation.x = 1.2;
    scene.add(truck);

    const me = kit.walker3d(THREE, 0x0b0918);
    scene.add(me);

    // what the eyes see from inside the car: the open tailgate's frame and the bed
    const frame = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: '#07060d', fog: false });
    const bar = (w, h, x, y) => {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dark);
      b.position.set(x, y, -1);
      frame.add(b);
    };
    bar(3, 0.32, 0, 0.5); // the lifted gate edge
    bar(0.4, 1.4, -0.82, 0); // pillars
    bar(0.4, 1.4, 0.82, 0);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), new THREE.MeshBasicMaterial({ color: '#3a2f5a', fog: false }));
    bed.position.set(0, -0.48, -1);
    frame.add(bed);
    const boots = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), dark);
    boots.position.set(0.05, -0.36, -0.98);
    frame.add(boots);
    camera.add(frame);

    const look = new THREE.Vector3(), from = new THREE.Vector3();
    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const slow = shot === 4;
        const tt = slow ? 0.64 * 120 + u * 2 : t; // time nearly stops in shot 4
        uni.time.value = t;
        frame.visible = shot === 1;
        truck.visible = shot !== 1; // from inside it, only the frame of the open tailgate shows

        // rings spread from the lotus
        rings.forEach((r, k) => {
          const q = (tt * 0.18 + k / 6) % 1;
          r.scale.setScalar(0.3 + q * 3.8);
          r.material.uniforms.alpha.value = (1 - q) * 0.6;
        });
        // the lotus opens as the beam arrives
        const open = shot === 0 ? smooth(0.5, 1, u) * 0.3 : shot === 2 ? lerp(0.3, 1, smooth(0, 0.8, u)) : 1;
        petals.forEach((pv) => {
          const inner = pv.userData.inner ? 0.55 : 1;
          pv.children[0].rotation.x = -lerp(1.3, 0.25, open) * inner - Math.sin(t * 1.2) * 0.04;
          pv.children[0].position.y = 0.08 + (1 - inner) * 0.08;
        });
        heart.material.opacity = 0.5 + 0.4 * open + 0.1 * beat;
        beam.scale.y = shot === 0 ? smooth(0, 0.6, u) + 0.001 : 1;
        beam.position.y = 20 + (1 - beam.scale.y) * 20;
        beam.material.opacity = (shot === 5 ? 0.16 * (1 - smooth(0.2, 0.9, u)) : 0.16) * (0.85 + 0.15 * beat);
        stars.material.opacity = shot === 5 ? lerp(0.6, 1, u) : 0.6;

        for (let i = 0; i < DRIFT; i++) {
          const a = rnd(i, 3) * TAU + tt * (0.05 + rnd(i, 4) * 0.1), r = 0.6 + rnd(i, 5) * 3.5;
          dpos.set([Math.cos(a) * r, ((rnd(i, 6) + tt * 0.02 * (0.5 + rnd(i, 7))) % 1) * 4, Math.sin(a) * r], i * 3);
        }
        driftGeo.attributes.position.needsUpdate = true;
        drift.material.size = slow ? 0.14 : 0.09;

        // the ronin: by the car at first, then in the light
        me.rotation.set(0, 0, 0);
        if (shot === 0) me.position.set(-5.6, 0, 1.6);
        else {
          me.position.set(1.1, 0.02, 0.6);
          me.visible = shot !== 1 && shot !== 2;
          if (shot >= 3) kit.dance3d(me, slow ? (tt * 120) / 120 * 0.4 + u * 1.5 : bar / 2, -0.6);
        }
        if (shot === 0) me.visible = true;

        if (shot === 0) { from.set(0, 16, 12); look.set(0, 0, 0); }
        if (shot === 1) {
          truck.localToWorld(from.set(0, 1.35, 0.9));
          truck.localToWorld(look.set(0, 0.6, 9));
        }
        if (shot === 2) { from.set(1.4 - u * 0.3, 0.75, 1.9 - u * 0.3); look.set(0, 0.3, 0); }
        if (shot === 3) { const a = 0.7 + u * 0.4; from.set(Math.sin(a) * 5, 1.3, Math.cos(a) * 5); look.set(0.6, 1.0, 0.3); }
        if (shot === 4) { const a = 1.6 + u * 1.8; from.set(1.1 + Math.sin(a) * 4.2, 1.4, 0.6 + Math.cos(a) * 4.2); look.set(0.8, 1.1, 0.4); }
        if (shot === 5) { from.set(lerp(2, 0, u), lerp(5, 13, u), lerp(11, 22, u)); look.set(-1.5, 0, 0); }
        camera.position.copy(from);
        camera.lookAt(look);
      },
    };
  },
};
