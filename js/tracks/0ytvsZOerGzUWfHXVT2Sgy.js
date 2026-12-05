// Eternal Youth — RŮDE. Lo-fi tenderness for a moment you already miss while
// you are still in it; wanting it to stay.
// STYLE: holographic 3D. Iridescent surfaces whose colour slides with the
// viewing angle (a small shader), violet night, a soft beam of light.
// STORY: the ronin drives in at night and camps by a pool where a beam of
// light falls on a lotus. They photograph it; the beam flickers as if it might
// go; they walk out over the water into it and dance; time slows; the dance
// becomes everything; then the beam fades and they keep it anyway.
//   0 high above the pool, the beam arrives (title)
//   1 headlights: the SUV rolls in and parks; the tailgate lifts
//   2 out of the open tailgate: the pool and the beam framed by the car (first person)
//   3 a photograph of the lotus opening, colours sliding
//   4 the beam flickers; the petals start to close
//   5 walking out over the water, a ring under every step
//   6 dancing in the light
//   7 time slows: petals hang in the air, the camera circles
//   8 the dance at full height, rings bursting on every beat (climax)
//   9 the beam thins; back on the tailgate, watching it go
//   10 pull back: the beam fades to stars; one small light by the water
// Every chapter cuts on the music between wide, close, first person, detail and reverse.
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.8, 0.9];
const CAD = [8, 8, 8, 8, 8, 4, 8, 8, 4, 8, 8];
const FR = [
  ['high', 'wide'],
  ['wide', 'pov', 'det', 'ron'],
  ['pov', 'wide', 'pov', 'det'],
  ['wide', 'ron', 'det', 'pov'],
  ['det', 'ron', 'wide', 'rev'],
  ['wide', 'pov', 'ron', 'rev'],
  ['wide', 'ron', 'pov', 'det'],
  ['wide', 'ron', 'rev', 'det'],
  ['high', 'ron', 'pov', 'rev', 'wide', 'det'],
  ['pov', 'wide', 'ron', 'pov'],
  ['wide', 'pov', 'high'],
];
const TEXT = [
  'Headlights, then quiet. Somewhere to stop for the night.',
  'Some nights are a memory while they are still happening.',
  'Everything shimmers when you know it ends.',
  'And then it wavers, as if it might go.',
  'So you walk out to it, while it lasts.',
  'Dance like nobody will remember. You will.',
  'Hold still, world. Just for a while.',
  'This. Exactly this.',
  'It goes the way light goes, slowly.',
  'Young for as long as you remember this.',
];

const VERT = `varying vec3 vN; varying vec3 vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform float time; uniform float alpha; uniform float glow; varying vec3 vN; varying vec3 vV;
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
void main() {
  float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  vec3 c = mix(vec3(0.42, 0.45, 0.78), hue(f * 1.4 + time * 0.04 + 0.55), 0.7) * (0.35 + 0.85 * f) * glow;
  gl_FragColor = vec4(c, alpha);
}`;

export default {
  kind: '3d',
  look: { fg: '#eef0ff', accent: '#85b4cb', scrim: '#120e22' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.55, radius: 0.55, threshold: 0.55 },
  acts: TEXT.map((text, k) => ({ at: MARKS[k + 1] + 0.004, until: (MARKS[k + 2] ?? 0.985) - 0.004, text })),
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#100c1e');
    scene.fog = new THREE.FogExp2('#1a1430', 0.03);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 400);
    scene.add(camera);

    const uni = { time: { value: 0 }, glow: { value: 1 } };
    const holo = (alpha = 1) => new THREE.ShaderMaterial({
      uniforms: { time: uni.time, glow: uni.glow, alpha: { value: alpha } }, vertexShader: VERT, fragmentShader: FRAG,
      transparent: alpha < 1, side: THREE.DoubleSide, depthWrite: alpha >= 1,
    });

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshBasicMaterial({ color: '#16112a' }));
    ground.rotation.x = -Math.PI / 2;
    const pool = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.MeshBasicMaterial({ color: '#262864' }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.02;
    scene.add(ground, pool);
    // reeds round the edge, swaying
    const reedGeo = new THREE.ConeGeometry(0.03, 1, 4);
    const reedMat = holo();
    const reeds = [];
    for (let k = 0; k < 40; k++) {
      const a = rnd(k, 11) * TAU, r = 4.2 + rnd(k, 12) * 1.2;
      const reed = new THREE.Mesh(reedGeo, reedMat);
      reed.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r);
      reed.scale.y = 0.6 + rnd(k, 13) * 1.2;
      reed.userData.ph = rnd(k, 14) * TAU;
      reeds.push(reed);
      scene.add(reed);
    }

    // ripples of light on the water, and footstep rings
    const rings = [];
    for (let k = 0; k < 6; k++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), holo(0.6));
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.04;
      rings.push(r);
      scene.add(r);
    }
    const steps = [];
    for (let k = 0; k < 4; k++) {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), holo(0.7));
      r.rotation.x = -Math.PI / 2;
      r.position.y = 0.05;
      steps.push(r);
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
    drift.frustumCulled = false;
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

    // camp: the SUV, nose toward the pool once parked
    const truck = kit.suv3d(THREE, { paint: 0x1d1838, glass: 0x3b3c7c, lights: true, head: 0xe6e8ff, tail: 0xff6a9a });
    const lamps = truck.children.filter((o) => o.isSprite);
    scene.add(truck);
    const PARK = new THREE.Vector3(-7.5, 0, 2.2), PARKR = 1.85;
    // the way in: a straight run, then a curve that ends nose-out with the tailgate to the pool
    const R = 5.5, NX = -Math.sin(PARKR), NZ = -Math.cos(PARKR);
    const CX = PARK.x - R * NZ, CZ = PARK.z + R * NX, PH1 = Math.atan2(PARK.z - CZ, PARK.x - CX), SWEEP = 2.2, RUN = 26;
    const arcLen = R * SWEEP, total = RUN + arcLen;
    const path = (s, out) => {
      const d = s * total;
      const ph0 = PH1 - SWEEP, sx = CX + R * Math.cos(ph0), sz = CZ + R * Math.sin(ph0), tx = -Math.sin(ph0), tz = Math.cos(ph0);
      if (d < RUN) {
        out.set(sx - tx * (RUN - d), 0, sz - tz * (RUN - d));
        return Math.atan2(-tx, -tz);
      }
      const ph = ph0 + (d - RUN) / R;
      out.set(CX + R * Math.cos(ph), 0, CZ + R * Math.sin(ph));
      return Math.atan2(Math.sin(ph), -Math.cos(ph));
    };
    // the headlight beams while driving in
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 9, 24, 1, true), new THREE.MeshBasicMaterial({
      color: '#cfd6ff', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    }));
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, 0.9, -6.9);
    truck.add(cone);
    const lantern = kit.glow(THREE, '#ffd9a8', 1.2);
    lantern.position.set(0, 1.8, 2.7);
    truck.add(lantern);

    const me = kit.walker3d(THREE, 0x0b0918);
    scene.add(me);
    kit.shoot3d(THREE, me, 0);

    // ---- first-person pieces, all riding on the camera ----
    const dark = new THREE.MeshBasicMaterial({ color: '#07060d', fog: false });
    // the open tailgate's frame and the bed
    const frame = new THREE.Group();
    const bar = (w, h, x, y) => {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dark);
      b.position.set(x, y, -1);
      frame.add(b);
    };
    bar(3, 0.32, 0, 0.5);
    bar(0.4, 1.4, -0.82, 0);
    bar(0.4, 1.4, 0.82, 0);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.36), new THREE.MeshBasicMaterial({ color: '#3a2f5a', fog: false }));
    bed.position.set(0, -0.48, -1);
    frame.add(bed);
    const boots = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), dark);
    boots.position.set(0.05, -0.36, -0.98);
    frame.add(boots);
    camera.add(frame);
    // the cab: dash and wheel
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), dark);
    dash.position.set(0, -0.42, -0.95);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 10, 40), dark);
    wheel.position.set(-0.22, -0.3, -0.62);
    wheel.rotation.x = -0.45;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.6), dark);
    roof.position.set(0, 0.42, -0.85);
    const pillars = [-1, 1].map((s) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.3, 0.07), dark);
      pl.position.set(s * 0.66, 0, -0.85);
      pl.rotation.z = -s * 0.32;
      return pl;
    });
    const dial = kit.glow(THREE, '#b7a6ff', 0.14);
    dial.position.set(-0.22, -0.34, -0.7);
    cab.add(dash, wheel, roof, ...pillars, dial);
    camera.add(cab);
    // two hands: a holographic palm, four fingers and a thumb, a dark cloak sleeve
    const skin = holo();
    skin.uniforms = { ...skin.uniforms, glow: { value: 0.6 } };
    const fingerGeo = new THREE.CapsuleGeometry(0.0095, 0.04, 4, 8);
    const hands = [-1, 1].map((side) => {
      const g = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), skin);
      palm.scale.set(0.04, 0.046, 0.017);
      g.add(palm);
      [0.04, 0.05, 0.048, 0.038].forEach((len, k) => {
        const fi = new THREE.Mesh(fingerGeo, skin);
        fi.scale.y = len / 0.05;
        fi.position.set((-0.026 + k * 0.0175) * side, 0.03 + len * 0.5, 0);
        fi.rotation.z = (k - 1.5) * 0.08 * side;
        g.add(fi);
        g.userData[`f${k}`] = fi;
      });
      const th = new THREE.Mesh(fingerGeo, skin);
      th.position.set(-0.042 * side, 0.005, 0.008);
      th.rotation.z = 0.95 * side;
      g.add(th);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.06, 0.5, 14), dark);
      sleeve.position.y = -0.29;
      g.add(sleeve);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.008, 6, 20), skin);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.045;
      g.add(cuff);
      camera.add(g);
      return g;
    });
    const curl = (g, c) => { for (let k = 0; k < 4; k++) g.userData[`f${k}`].rotation.x = -c * 1.3; };
    // a soft veil for dips and flashes
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 999;
    camera.add(veil);

    const look = new THREE.Vector3(), from = new THREE.Vector3(), tmp = new THREE.Vector3();
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const len = f.len || 206, bpm = f.bpm || 70, E = 0.4 + 0.6 * (f.energy ?? 0.5);
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch], e = every(f, cad), list = FR[ch];
        const fr = list[(e.i + ch) % list.length];
        // time nearly stops in chapter 7; afterwards it carries on from where it was
        const s0 = MARKS[7] * len, s1 = MARKS[8] * len;
        const tt = t < s0 ? t : t < s1 ? s0 + (t - s0) * 0.15 : t - (s1 - s0) * 0.85;
        const bb = (tt * bpm) / 60; // the beat count in slowed time
        const slow = ch === 7;
        uni.time.value = t;

        // ---- the beam and the lotus through the story ----
        let beamOn = 1;
        if (ch === 0) beamOn = smooth(0, 0.35, u);
        if (ch === 4) beamOn = 0.55 + 0.45 * Math.abs(Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1));
        if (ch === 9) beamOn = 1 - smooth(0, 1, u) * 0.75;
        if (ch === 10) beamOn = 0.25 * (1 - smooth(0, 0.7, u));
        beam.scale.y = ch === 0 ? smooth(0, 0.3, u) + 0.001 : 1;
        beam.position.y = 20 + (1 - beam.scale.y) * 20;
        const climax = ch === 8 ? 1 : ch === 6 ? 0.5 : 0;
        beam.material.opacity = 0.16 * beamOn * (0.85 + (0.15 + 0.2 * climax) * beat * E);
        beam.scale.x = beam.scale.z = 1 + climax * 0.3 * f.down;
        let open = 1;
        if (ch === 0) open = smooth(0.5, 1, u) * 0.3;
        else if (ch <= 2) open = 0.3;
        else if (ch === 3) open = lerp(0.3, 1, smooth(0, 0.8, u));
        else if (ch === 4) open = lerp(1, 0.55, smooth(0, 0.7, u));
        else if (ch === 5) open = lerp(0.55, 1, smooth(0.4, 1, u));
        else if (ch === 9) open = lerp(1, 0.5, u);
        else if (ch === 10) open = 0.45;
        petals.forEach((pv, k) => {
          const inner = pv.userData.inner ? 0.55 : 1;
          pv.children[0].rotation.x = -lerp(1.3, 0.25, open) * inner - Math.sin(tt * 1.2 + k) * 0.04 - beat * 0.06 * climax;
          pv.children[0].position.y = 0.08 + (1 - inner) * 0.08;
        });
        heart.material.opacity = (0.5 + 0.4 * open) * (0.6 + 0.4 * beamOn) + 0.15 * beat;
        heart.scale.setScalar(1.4 * (1 + 0.25 * beat * E + 0.4 * climax * f.down));
        stars.rotation.y = t * 0.004;
        stars.material.opacity = ch === 10 ? lerp(0.6, 1, u) : ch === 9 ? lerp(0.6, 0.8, u) : 0.6;
        uni.glow.value = 0.85 + 0.15 * beamOn + 0.15 * climax * beat;

        // rings spread from the lotus, faster and brighter with the music
        rings.forEach((r, k) => {
          const speed = 0.18 + 0.12 * climax;
          const q = (tt * speed + k / 6) % 1;
          r.scale.setScalar((0.3 + q * 3.8) * (1 + 0.05 * beat * E));
          r.material.uniforms.alpha.value = (1 - q) * (0.45 + 0.35 * beat * (0.5 + climax)) * (0.5 + 0.5 * beamOn);
        });
        reeds.forEach((rd, k) => {
          rd.rotation.z = Math.sin(tt * 0.9 + rd.userData.ph) * 0.12 + Math.sin(bb * Math.PI) * 0.04;
        });
        for (let i = 0; i < DRIFT; i++) {
          const a = rnd(i, 3) * TAU + tt * (0.05 + rnd(i, 4) * 0.1) * (1 + climax), r = 0.6 + rnd(i, 5) * 3.5;
          dpos.set([Math.cos(a) * r, ((rnd(i, 6) + tt * 0.02 * (0.5 + rnd(i, 7))) % 1) * 4, Math.sin(a) * r], i * 3);
        }
        driftGeo.attributes.position.needsUpdate = true;
        drift.material.size = slow ? 0.16 : 0.09 + 0.05 * climax * f.down;
        drift.material.opacity = ch === 0 ? beamOn : 1;

        // ---- the SUV: rolling in, then parked with the gate up ----
        truck.visible = true;
        const drive = ch === 0 ? 0 : ch === 1 ? smooth(0, 0.6, u) : 1;
        const gate = ch === 0 ? 0 : ch === 1 ? smooth(0.65, 0.9, u) : 1;
        truck.rotation.y = path(drive, truck.position);
        truck.userData.gate.rotation.x = 1.2 * gate;
        truck.userData.wheels.forEach((w) => { w.rotation.x = -drive * 40; });
        const lightsOn = ch === 1 && u < 0.7;
        lamps.forEach((l) => { l.visible = lightsOn; });
        cone.visible = lightsOn;
        cone.material.opacity = 0.08 * (1 - smooth(0.55, 0.7, u));
        lantern.visible = ch >= 2 || (ch === 1 && u > 0.8);
        lantern.material.opacity = 0.7 + 0.3 * beat;

        // ---- the ronin ----
        me.visible = true;
        me.rotation.set(0, 0, 0);
        me.scale.set(1, 1, 1);
        me.userData.cam.visible = false;
        const gatePos = truck.localToWorld(tmp.set(0, 0.7, 2.5)).clone();
        let face = 0;
        if (ch === 0) me.visible = false;
        else if (ch === 1) {
          me.visible = u > 0.75;
          me.position.copy(truck.localToWorld(tmp.set(1.6, 0, 1.2)));
          me.position.y = Math.abs(Math.sin(bar * Math.PI)) * 0.04;
          me.rotation.y = -0.8;
        } else if (ch === 2 || ch === 9 || ch === 10) {
          me.position.copy(gatePos);
          me.position.y = 0.55;
          me.scale.set(1, 0.72, 1);
          me.rotation.y = Math.atan2(-gatePos.x, -gatePos.z) + Math.PI;
          me.rotation.z = Math.sin(bar * Math.PI / 2) * 0.03;
        } else if (ch === 3 || ch === 4) {
          me.position.set(-2.9, 0, 1.6);
          me.rotation.y = Math.atan2(2.9, -1.6) + Math.PI;
          if (ch === 3) {
            me.userData.cam.visible = true;
            const fl = kit.shoot3d(THREE, me, bar);
            me.userData.cam.userData.bulb.material.opacity = fl * 0.9;
          } else {
            me.rotation.x = -0.12 * Math.sin(t * 0.7);
            me.position.x += Math.sin(bar * Math.PI / 4) * 0.08;
          }
        } else if (ch === 5) {
          const k = smooth(0, 0.85, u);
          me.position.set(lerp(-2.9, 0.9, k), Math.abs(Math.sin(bar * Math.PI)) * 0.06, lerp(1.6, 0.5, k));
          me.rotation.y = Math.atan2(3.8, -1.1) + Math.PI;
          me.rotation.z = Math.sin(bar * Math.PI) * 0.05;
        } else {
          me.position.set(1.1, 0.02, 0.6);
          face = -0.6;
          kit.dance3d(me, slow ? bb : ch === 8 ? bar : bar / 2, face);
          if (ch === 8) me.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.1 * E;
        }
        // footstep rings while walking, one per beat
        steps.forEach((r, k) => {
          const n = Math.floor(bar) - k, age = bar - n;
          const on = ch === 5 || ch === 6 || ch === 8;
          r.visible = on;
          if (!on) return;
          const fu = clamp(((n / bpm) * 60 / len - MARKS[ch]) / ((MARKS[ch + 1] ?? 1) - MARKS[ch]));
          const k5 = smooth(0, 0.85, fu);
          if (ch === 5) r.position.set(lerp(-2.9, 0.9, k5), 0.05, lerp(1.6, 0.5, k5));
          else r.position.set(1.1, 0.05, 0.6);
          r.scale.setScalar(0.1 + age * (ch === 8 ? 0.9 : 0.5));
          r.material.uniforms.alpha.value = Math.max(0, 0.8 - age * 0.25);
        });

        // ---- first-person rigs off by default ----
        frame.visible = false;
        cab.visible = false;
        hands.forEach((hd) => { hd.visible = false; });

        // ---- the camera for this framing ----
        const drift0 = Math.sin(t * 0.3) * 0.25, push = e.u;
        const mp = me.position;
        let shot = fr;
        if (shot === 'pov' && ch === 1 && u > 0.7) shot = 'ron';
        if (shot === 'pov' && ch === 3) shot = 'det';
        if (shot === 'ron' && ch === 1 && u < 0.75) shot = 'det';
        if (shot === 'high') {
          const a = t * 0.12 + ch;
          from.set(Math.sin(a) * 5, lerp(15, 11, push) + (ch === 0 ? lerp(5, 0, u) : 0), Math.cos(a) * 5 + 5);
          look.set(0, 0, 0);
        } else if (shot === 'wide') {
          const a = [0, 2.2, 0.9, 0.5, 1.4, 0.2, 0.7, 1.6, 2.4, 1.1, 0.6][ch] + push * 0.35 + u * (ch === 10 ? 1.2 : 0.4) + Math.sin(t * 0.2) * 0.05;
          const r = ch === 10 ? lerp(12, 26, u) : ch === 1 ? 16 : 11 - push * 1.5;
          from.set(Math.sin(a) * r - 2, (ch === 10 ? lerp(4, 12, u) : 3.2) + drift0, Math.cos(a) * r + 2);
          look.set(ch === 1 ? truck.position.x * 0.6 : -1.2, 0.6, ch === 1 ? truck.position.z * 0.6 : 0.8);
        } else if (shot === 'ron') {
          const a = [0, -0.6, 0.5, 2.2, 2.6, 1.9, 0.7, 1.6 + u * 1.8, 0.9, 1.2, 1.2][ch] + push * 0.4 + (ch === 8 ? e.i * 1.3 : 0);
          const d = ch === 8 ? 2.6 : 3.4 - push * 0.6;
          from.set(mp.x + Math.sin(a) * d, 1.3 + drift0 * 0.4, mp.z + Math.cos(a) * d);
          if (ch === 2 || ch === 9 || ch === 10) {
            const b = Math.atan2(-mp.x, -mp.z) + 0.45 * (e.i % 2 ? 1 : -1) + push * 0.2;
            from.set(mp.x + Math.sin(b) * 3, 1.1 + drift0 * 0.3, mp.z + Math.cos(b) * 3);
          }
          look.set(mp.x, me.scale.y * 1.05, mp.z);
        } else if (shot === 'det') {
          if (ch === 1) {
            // low by the track as the car sweeps past and round
            from.set(-14 + push * 2, 0.5, -6);
            look.copy(truck.position);
            look.y = 0.9;
          } else {
            const a = 0.6 + push * 0.8 + ch;
            from.set(Math.sin(a) * (1.9 - push * 0.4), 0.75 + push * 0.2, Math.cos(a) * (1.9 - push * 0.4));
            look.set(0, 0.3, 0);
          }
        } else if (shot === 'rev') {
          const a = Math.atan2(mp.x - PARK.x, mp.z - PARK.z);
          from.set(mp.x + Math.sin(a) * 4, 1.6, mp.z + Math.cos(a) * 4);
          look.set(PARK.x * 0.3 + mp.x * 0.7, 1, PARK.z * 0.3 + mp.z * 0.7);
        } else {
          // pov: through the ronin's own eyes
          if (ch === 1) {
            cab.visible = true;
            truck.localToWorld(from.set(-0.45, 1.45, -0.1));
            truck.localToWorld(look.set(-0.45, 1.0, -12));
            truck.visible = false;
            wheel.rotation.z = Math.sin(t * 0.5) * 0.2;
            hands.forEach((hd, k) => {
              const s = k ? 1 : -1;
              hd.visible = true;
              hd.position.set(-0.22 + s * 0.17 + Math.sin(t * 0.5) * 0.02, -0.28 + (f.n % 2 === k ? beat * 0.015 : 0), -0.6);
              hd.rotation.set(-1.0, 0, -s * 0.5);
              curl(hd, 0.85);
            });
          } else if (ch === 2 || ch === 9 || ch === 10) {
            frame.visible = true;
            truck.localToWorld(from.set(0, 1.35, 0.9));
            truck.localToWorld(look.set(Math.sin(t * 0.25) * 1.2, 0.6 + Math.sin(t * 0.2) * 0.3, 9));
            boots.position.y = -0.36 + (f.n % 2 ? beat * 0.02 : 0);
            truck.visible = false;
            me.visible = false;
            if (ch === 2) {
              // a hand on the knee, tapping along
              const hd = hands[0];
              hd.visible = true;
              hd.position.set(-0.2, -0.36 + beat * 0.02, -0.62);
              hd.rotation.set(-1.2, 0, 0.4);
              curl(hd, 0.5 - beat * 0.3);
            }
            if (ch === 9) {
              // a hand lifts toward the light as if to hold it there
              const hd = hands[1];
              hd.visible = true;
              const reach = smooth(0, 0.6, e.u);
              hd.position.set(0.22 - reach * 0.08, -0.32 + reach * 0.22 + Math.sin(bar * Math.PI / 2) * 0.01, -0.6);
              hd.rotation.set(-0.3 - reach * 0.6, 0, 0.3);
              curl(hd, 0.2 + 0.5 * reach);
            }
          } else {
            // walking or dancing: eye height, both hands in frame
            me.visible = false;
            const bob = ch === 5 ? Math.abs(Math.sin(bar * Math.PI)) * 0.04 : Math.sin((ch === 7 ? bb : bar) * Math.PI) * 0.05;
            from.set(mp.x, 1.55 + bob, mp.z);
            const tgt = ch === 5 ? tmp.set(0, 0.4, 0) : tmp.set(-3 + Math.sin(t * 0.4) * 2.5, 1.3 + Math.sin(t * 0.3) * 0.5, -1.5 + Math.cos(t * 0.35) * 1.5);
            look.copy(tgt);
            const bt = ch === 7 ? bb : bar;
            hands.forEach((hd, k) => {
              const s = k ? 1 : -1;
              hd.visible = true;
              if (ch === 5) {
                const sw = Math.sin(bt * Math.PI + k * Math.PI);
                hd.position.set(s * 0.24, -0.4 + sw * 0.03, -0.55 - sw * 0.05);
                hd.rotation.set(-0.9 + sw * 0.15, 0, -s * 0.2);
                curl(hd, 0.5);
              } else {
                const up = 0.5 + 0.5 * Math.sin(bt * Math.PI + (k ? 0 : Math.PI));
                hd.position.set(s * (0.24 + 0.06 * up), -0.2 + up * 0.26, -0.55);
                hd.rotation.set(0.1, 0, -s * (0.35 - up * 0.3) + Math.sin(bt * Math.PI / 2) * 0.2);
                curl(hd, 0.15 + 0.2 * (1 - up));
              }
            });
          }
        }
        // a camera bob on the beat, scaled by the song's energy
        from.y += beat * 0.03 * E * (ch === 8 ? 2 : 1);
        camera.position.copy(from);
        camera.lookAt(look);
        camera.rotateZ(Math.sin(t * 0.37) * 0.02 + (ch === 8 ? Math.sin(bar * Math.PI / 2) * 0.03 : 0));

        // ---- edits: a dip to violet-black opening each chapter, a soft glow on new phrases ----
        const since = (p - MARKS[ch]) * len * bpm / 60;
        let vo = 0;
        veil.material.color.set('#0a0716');
        if (ch > 0 && since < 2) vo = 1 - smooth(0, 2, since);
        else if (f.pu < 0.0625 && ch >= 5 && ch <= 8) {
          veil.material.color.set('#b9b2ff');
          vo = 0.22 * (1 - f.pu * 16) * E;
        }
        if (p > 0.975) {
          veil.material.color.set('#0a0716');
          vo = Math.max(vo, smooth(0.975, 0.995, p));
        }
        veil.material.opacity = vo;
        veil.visible = vo > 0.001;
      },
    };
  },
};
