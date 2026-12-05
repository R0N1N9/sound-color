// ruminate — slenderbodies. Turning a thought over and over until it goes
// soft: dreamy, inward, safe enough to let the mind wander.
// STYLE: thought bubbles in a redwood grove. Tall rust trunks in green fog,
// and translucent, rim-lit bubbles that rise, gather and drift, each holding
// a small warm light. The ronin is lit by their own lantern: warm on one
// side, a halo behind the hat, always close enough to read.
// STORY: driving into the redwoods at dusk, the ronin makes camp with the
// tailgate up and lights a lantern. Lying in the back, the first thoughts
// float up; sitting by the car they crowd in; walking among the trunks they
// follow. The ronin turns one over and photographs it, then starts to sway
// with them, dances, and lets the whole crowd lift through the canopy to
// become stars. Sleep comes easy in the back of the car.
//   0 up through the trunks (title)   1 driving in at dusk
//   2 making camp: gate up, the lantern   3 lying in the back: the first thoughts
//   4 sitting by the car: they crowd in   5 walking the grove, followed
//   6 turning one over, a photograph      7 swaying, then dancing with them
//   8 letting them go up (climax)         9 night, asleep
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.7, 0.86];
const HEAT = [0.3, 0.4, 0.4, 0.45, 0.6, 0.55, 0.6, 0.8, 1, 0.35];
const RUN = [8, 8, 8, 8, 8, 8, 8, 4, 4, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '3d',
  look: { fg: '#eef3e6', accent: '#e7b77a', scrim: '#141b14' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif', kick: 0.5 },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.7 },
  acts: [
    act(1, 'Somewhere quiet enough to hear yourself think.'),
    act(2, 'Gate up. A light against the dark.'),
    act(3, 'One thought, then another, rising on their own.'),
    act(4, 'They come closer when you sit still.'),
    act(5, 'Walk, and they walk with you.'),
    act(6, 'Turn one over. Keep a picture of it.'),
    act(7, 'None of them need answering tonight.'),
    act(8, 'Let them go up. The trees have room for all of it.'),
    act(9, 'Safe. Small. Breathing slow with the forest.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const scene = new THREE.Scene();
    const DAY = new THREE.Color('#7f9878'), DUSK = new THREE.Color('#4f6650'), NITE = new THREE.Color('#1a2a22');
    const FOG = DAY.clone();
    scene.background = FOG.clone();
    scene.fog = new THREE.FogExp2(FOG, 0.014);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);

    const hemi = new THREE.HemisphereLight('#d2e0c0', '#3a2c1c', 1.6);
    scene.add(hemi);
    const lamp = new THREE.PointLight('#ffb36a', 0, 16, 1.4);
    scene.add(lamp);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 40), new THREE.MeshLambertMaterial({ color: '#3a3020' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    // ferns: low dark fans scattered around
    const ferns = new THREE.InstancedMesh(new THREE.ConeGeometry(0.6, 0.5, 6, 1, true), new THREE.MeshLambertMaterial({ color: '#2f4a2c', side: THREE.DoubleSide }), 220);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 220; i++) {
      const a = rnd(i, 40) * TAU, d = 4 + rnd(i, 41) * 50;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.abs(x) < 3 && z > 2 && z < 80) { dummy.position.set(-30, -5, 0); } else dummy.position.set(x, 0.2, z);
      dummy.rotation.set(Math.PI, rnd(i, 42) * 3, 0);
      dummy.scale.setScalar(0.6 + rnd(i, 43));
      dummy.updateMatrix();
      ferns.setMatrixAt(i, dummy.matrix);
    }
    scene.add(ferns);
    const bark = new THREE.MeshLambertMaterial({ color: '#8a4630' });
    const tg = new THREE.CylinderGeometry(0.55, 1, 140, 12);
    let placed = 0;
    for (let i = 0; placed < 70 && i < 400; i++) {
      const a = rnd(i, 1) * TAU, d = 9 + rnd(i, 2) * 75, r = 0.9 + rnd(i, 3) * 2.2;
      const x = Math.cos(a) * d, z = Math.sin(a) * d - 4;
      if (Math.abs(x) < 6 && z > -4) continue; // keep the lane the SUV drives in by
      const tr = new THREE.Mesh(tg, bark);
      tr.scale.set(r, 1, r);
      tr.position.set(x, 70, z);
      scene.add(tr);
      placed++;
    }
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
    // shafts of light slanting down through the fog
    const shafts = [];
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(4, 120), new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      s.position.set(-20 + i * 9, 50, -10 - (i % 3) * 8);
      s.rotation.z = 0.25;
      shafts.push(s);
      scene.add(s);
    }

    const truck = kit.suv3d(THREE, { paint: '#2c3e30', glass: '#6f8a72' });
    scene.add(truck);
    // the ronin: lit by the lantern, not a black cut-out
    const me = kit.walker3d(THREE);
    const skin = new THREE.MeshLambertMaterial({ color: '#5a4a3a', emissive: '#22160c' });
    const hatMat = new THREE.MeshLambertMaterial({ color: '#b89a62', emissive: '#3a2a14' });
    me.children.forEach((ch, i) => { ch.material = i === 0 ? hatMat : skin; });
    const halo = kit.glow(THREE, '#ffd9a0', 2.6);
    halo.position.set(0, 1.45, -0.2);
    halo.material.opacity = 0.55;
    me.add(halo);
    // the lantern they carry or hang
    const lantern = new THREE.Group();
    const lglass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 10), new THREE.MeshBasicMaterial({ color: '#ffd08a' }));
    const lglow = kit.glow(THREE, '#ffb36a', 1.6);
    lantern.add(lglass, lglow);
    scene.add(me, lantern);

    // thoughts: rim-lit bubbles with a small warm light inside
    const bubbleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { a: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float a; varying vec3 vN; varying vec3 vV;
        void main() { float rim = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(vec3(0.85, 0.95, 1.0) * rim * 0.6 * a + vec3(0.02, 0.025, 0.02) * a, 1.0); }`,
    });
    const B = 48, bubbles = [];
    const bGeo = new THREE.SphereGeometry(1, 24, 16);
    for (let i = 0; i < B; i++) {
      const b = new THREE.Mesh(bGeo, bubbleMat);
      const core = kit.glow(THREE, i % 3 ? '#ffc98a' : '#bfe3ff', 0.6);
      b.add(core);
      b.userData = { core, r: 0.13 + rnd(i, 8) * 0.25, ph: rnd(i, 9), sp: 0.5 + rnd(i, 10), a: rnd(i, 11) * TAU };
      bubbles.push(b);
      scene.add(b);
    }
    // the one they hold
    const held = new THREE.Mesh(bGeo, bubbleMat);
    const heldCore = kit.glow(THREE, '#ffe2b0', 1.2);
    held.add(heldCore);
    scene.add(held);

    const sp = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const a = rnd(i, 12) * TAU, d = rnd(i, 13) * 200;
      sp.set([Math.cos(a) * d, 180 + rnd(i, 14) * 30, Math.sin(a) * d], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f4f0dc', size: 1.8, sizeAttenuation: false, transparent: true, fog: false }));
    scene.add(stars);

    // first person: the edges of the open tailgate and their own boots
    const P = new THREE.MeshBasicMaterial({ color: '#0c100c' });
    const frame = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.1), P);
    top.position.set(0, 0.55, -1.2);
    const bottom = new THREE.Mesh(new THREE.BoxGeometry(3, 0.5, 0.1), P);
    bottom.position.set(0, -0.58, -1.2);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2, 0.1), P);
    left.position.set(-0.98, 0, -1.2);
    const right = left.clone();
    right.position.x = 0.98;
    const boots = [-1, 1].map((d) => {
      const bt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.34), skin);
      bt.position.set(d * 0.16, -0.36, -0.95);
      return bt;
    });
    frame.add(top, bottom, left, right, ...boots);
    camera.add(frame);
    // a camera in their hands, for the photograph
    const rig = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.06), new THREE.MeshLambertMaterial({ color: '#39434d' }));
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 16), new THREE.MeshLambertMaterial({ color: '#0d1116' }));
    lens.rotation.x = Math.PI / 2;
    lens.position.z = -0.06;
    const hands = [-1, 1].map((d) => {
      const hh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshLambertMaterial({ color: '#b98a66', emissive: '#3a2010' }));
      hh.position.set(d * 0.09, -0.01, 0.01);
      return hh;
    });
    rig.add(body, lens, ...hands);
    rig.position.set(0, -0.14, -0.4);
    camera.add(rig);
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#0e1610', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 20;
    camera.add(veil);
    scene.add(camera);

    const look = new THREE.Vector3(), V = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const SIT = new THREE.Vector3(-1.7, 0, 3.4), GATE = new THREE.Vector3(0, 0, 3.6);
    const centre = new THREE.Vector3(), dirV = new THREE.Vector3();

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down: dn } = f;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * (f.energy ?? 0.5));
        const run = every(f, RUN[ch]);
        const k = run.i, ru = run.u, since = bar - k * RUN[ch];
        const bob = bounce(f), step = 1 - bob;

        // light: day-green fog to dusk to night
        const night = ch <= 1 ? 0.15 * u + (ch ? 0.15 : 0) : ch <= 6 ? 0.3 + 0.05 * (ch - 2) : ch === 7 ? 0.55 : ch === 8 ? 0.55 + 0.35 * u : 1;
        if (night < 0.5) FOG.copy(DAY).lerp(DUSK, night * 2); else FOG.copy(DUSK).lerp(NITE, (night - 0.5) * 2);
        scene.background.copy(FOG);
        scene.fog.color.copy(FOG);
        hemi.intensity = lerp(1.6, 0.5, night);
        stars.material.opacity = smooth(0.6, 1, night) * (0.7 + 0.3 * beat);
        leaves.rotation.y = t * 0.03;
        shafts.forEach((s, i) => { s.material.opacity = (0.1 + 0.04 * Math.sin(t * 0.5 + i)) * (1 - night) + 0.03 * dn * heat; });

        // the SUV: driving in down the lane, then camped with the gate up
        const drive = ch === 1 ? u : 1;
        truck.position.set(0, ch === 1 ? step * 0.03 : 0, lerp(70, 0, smooth(0, 1, drive)));
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = ch === 1 ? t * 7 : 0; });
        truck.userData.gate.rotation.x = ch === 2 ? 1.25 * smooth(0.1, 0.4, u) : ch >= 3 ? 1.25 : 0;
        // head and tail lamps only while driving in
        truck.children.forEach((o) => { if (o.isSprite) o.visible = ch <= 1; });

        // the lantern: carried, hung on the gate, flickering on the beat
        const flick = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3) + 0.25 * beat * heat;
        lamp.intensity = ch >= 2 ? (2 + 2 * night) * flick : 0;
        lglow.material.opacity = 0.6 * flick;
        lantern.visible = ch >= 2;

        // the ronin
        me.visible = ch >= 2;
        me.rotation.set(0, 0, 0);
        me.scale.set(1, 1, 1);
        if (ch === 2) {
          const w2 = smooth(0.35, 0.8, u);
          me.position.set(lerp(1.4, GATE.x + 0.8, w2), step * 0.04, lerp(-0.5, GATE.z, w2));
          me.rotation.y = lerp(-0.4, Math.PI * 0.85, w2);
          me.visible = u > 0.3;
        } else if (ch === 3 || ch === 9) {
          me.position.set(0, 1.05, 0.95);
          me.rotation.set(Math.PI / 2, 0, 0); // lying in the back, head out at the open gate
          me.position.y += Math.sin(t * 0.8) * 0.01;
        } else if (ch === 4) {
          me.position.copy(SIT);
          me.scale.set(1, 0.66, 1);
          me.rotation.y = 0.5 + Math.sin(bar * Math.PI * 0.25) * 0.15;
        } else if (ch === 5) {
          // a step a beat along a loop through the trunks
          const a = -0.6 + (bar / 64) * 0.9;
          me.position.set(Math.cos(a) * 9 - 4, step * 0.06, Math.sin(a) * 9 + 2);
          me.rotation.set(0, -a + Math.PI, Math.sin(bar * Math.PI) * 0.06);
        } else if (ch === 6) {
          me.position.set(-1.2, 0, 4.4);
          me.rotation.y = 0.9;
        } else if (ch === 7 || ch === 8) {
          me.position.set(-0.8, 0, 5.2);
          if (ch === 8 || k % 2 || u > 0.5) kit.dance3d(me, bar, 0.6);
          else me.rotation.set(0, 0.6, Math.sin(bar * Math.PI * 0.5) * 0.1); // swaying
        }
        if (ch === 8 && k % 4 === 3) me.visible = false; // the lying-back view is theirs
        const M = me.position;
        // where the lantern is
        if (ch === 2) lantern.position.set(M.x + 0.4, 1.0 + step * 0.05, M.z);
        else if (ch === 5) lantern.position.set(M.x + 0.4 * Math.cos(t), 1.0 + step * 0.05, M.z + 0.3);
        else lantern.position.set(0.7, 1.5 + Math.sin(t * 1.1) * 0.03, 2.9);
        lamp.position.copy(lantern.position);
        halo.material.opacity = (ch === 3 || ch === 9 ? 0.25 : 0.55) * (0.8 + 0.3 * beat);

        // thoughts
        const count = ch <= 2 ? 0 : ch === 3 ? Math.floor(B * (0.15 + 0.45 * smooth(0, 1, u))) : B;
        const lift = ch === 8 ? smooth(0, 1, u) : 0;
        if (ch === 3) centre.set(0, 1.4, 6.8);
        else if (ch === 9) centre.set(0, 1.6, 4.2);
        else if (ch === 5) centre.set(M.x, 1.5, M.z);
        else centre.set(M.x, 1.4, M.z);
        const tight = ch === 4 ? lerp(3, 1.2, u) : ch === 6 ? 1.8 : ch >= 7 ? 2.2 + 1.5 * lift : 2.6;
        const spin = ch === 4 ? 0.3 + 0.5 * u : ch >= 7 ? 0.6 : 0.2;
        bubbles.forEach((b, i) => {
          const d = b.userData;
          b.visible = i < count && (ch !== 9 || i < 10);
          const rise = (t * 0.12 * d.sp + d.ph) % 1;
          const ang = d.a + t * spin * (0.6 + d.sp * 0.4);
          const rad = tight * (0.6 + d.ph);
          let y = centre.y - 0.6 + rise * (ch === 3 ? 6 : 2.5) + Math.sin(t * 0.6 + i) * 0.3;
          if (ch >= 7) y += Math.sin(bar * Math.PI + i) * 0.15;
          y += lift * (6 + rise * 70);
          b.position.set(centre.x + Math.cos(ang) * rad, y, centre.z + Math.sin(ang) * rad);
          const lit = Math.floor(bar) % 8 === i % 8 ? beat : 0;
          b.scale.setScalar(d.r * (1 + 0.1 * Math.sin(t * 2 + i) + 0.15 * lit * heat) * (1 + lift));
          d.core.material.opacity = 0.45 + 0.25 * Math.sin(t * 1.5 + i) + 0.5 * lit;
        });
        bubbleMat.uniforms.a.value = 1 + night * 0.8 + 0.3 * dn * heat;
        held.visible = ch === 6;
        let flash = 0;
        if (ch === 6) {
          flash = Math.exp(-((bar / 4) % 1) * 9);
          held.position.set(M.x + 0.55, 1.45 + Math.sin(t) * 0.05, M.z - 0.35);
          held.scale.setScalar(0.32 + 0.04 * beat);
          held.rotation.y = t;
          heldCore.material.opacity = 0.7 + 0.3 * flash;
        }

        // ---------- the framings ----------
        let fov = 50, fp = null, push = 1;
        const c = (n) => k % n, cam = camera.position, T = truck.position;
        camera.up.copy(up);
        if (ch === 0) {
          if (c(2) === 0) { fov = 75; cam.set(0.5, 1.6, 6); camera.up.set(Math.sin(t * 0.05), 0, -Math.cos(t * 0.05)); look.set(0.5, 100, 6); push = 0; }
          else { fov = 50; cam.set(lerp(-4, 4, ru), 2, 30); look.set(0, 8, -20); }
        }
        if (ch === 1) {
          const a = c(3);
          if (a === 0) { fov = 45; cam.set(-5, 1.2, T.z - 12); look.set(T.x, 1, T.z); push = 0; } // the lamps coming at us through the trunks
          if (a === 1) { fov = 40; cam.set(9, 1.6, T.z + lerp(-3, 3, ru)); look.set(T.x, 1.2, T.z); push = 0; } // alongside, the trunks sliding by
          if (a === 2) { fov = 55; cam.set(3, 14, T.z + 14); look.set(T.x, 0, T.z - 6); } // a crane down over the roof
        }
        if (ch === 2) {
          const a = c(3);
          if (a === 0 || u < 0.3) { fov = 45; cam.set(5, 2, 9); look.set(0, 1.2, 1.5); }
          else if (a === 1) { fov = 38; cam.set(M.x + 2.2, 1.6, M.z + 2.4); look.set(M.x, 1.1, M.z); push = 0; } // close: lantern lit, face warm
          else { fov = 45; cam.set(-3.5, 1.4, 6.5); look.set(0.3, 1.4, 2); }
        }
        if (ch === 3) {
          const a = c(3);
          if (a === 0) fp = 'gate';
          if (a === 1) { fov = 42; cam.set(1.5, 2.0, 5.2); look.set(0, 1.25, 2.3); push = 0; } // close: lying in the back, thoughts lifting off them
          if (a === 2) { fov = 55; cam.set(0, 1.2, 9); look.set(0, 2.2 + ru, 2); }
        }
        if (ch === 4) {
          const a = c(4);
          if (a === 0) { fov = 42; cam.set(SIT.x + 3, 1.3, SIT.z + 2.6); look.set(SIT.x, 0.9, SIT.z); }
          if (a === 1) { fov = 35; cam.set(SIT.x - 1.2, 1.25, SIT.z + 1.6); look.set(SIT.x + 1, 1.0, SIT.z - 1); push = 0; } // over the shoulder into the crowd
          if (a === 2) { fov = 50; cam.set(SIT.x, 5 + ru, SIT.z + 0.1); look.set(SIT.x, 0, SIT.z); camera.up.set(0, 0, -1); push = 0; } // from above: the ring closing in
          if (a === 3) { fov = 30; cam.set(SIT.x + 1.8, 1.0, SIT.z + 0.9); look.set(SIT.x, 1.0, SIT.z); push = 0; } // close on the hat
        }
        if (ch === 5) {
          const a = c(3), dir = dirV.set(Math.sin(me.rotation.y), 0, Math.cos(me.rotation.y));
          if (a === 0) { fov = 42; cam.set(M.x + dir.z * 4, 1.5, M.z - dir.x * 4); look.set(M.x, 1.1, M.z); push = 0; } // tracking alongside
          if (a === 1) { fov = 45; cam.set(M.x - dir.x * 3, 1.7, M.z - dir.z * 3); look.set(M.x + dir.x * 4, 1.3, M.z + dir.z * 4); push = 0; } // following, the bubbles bobbing ahead
          if (a === 2) { fov = 60; cam.set(M.x + 8, 10, M.z + 8); look.set(M.x, 1, M.z); } // high, small among giants
        }
        if (ch === 6) {
          const a = c(3);
          if (a === 0) { fov = 36; cam.set(M.x + 2.6, 1.6, M.z + 1.2); look.set(M.x + 0.3, 1.35, M.z - 0.2); push = 0; }
          if (a === 1) fp = 'shoot';
          if (a === 2) { fov = 22; cam.set(M.x + 1.8, 1.5, M.z + 0.8); look.copy(held.position); push = 0; } // close on the thought itself
        }
        if (ch === 7) {
          const a = c(4);
          if (a === 0) { fov = 42; cam.set(M.x + 3.5, 1.4, M.z + 2.5); look.set(M.x, 1.1, M.z); }
          if (a === 1) { const an = Math.PI * 0.5 + 1.1 * Math.sin(t * 0.4); fov = 45; cam.set(M.x + Math.cos(an) * 4, 1.8, M.z + Math.sin(an) * 4); look.set(M.x, 1.2, M.z); push = 0; }
          if (a === 2) { fov = 42; cam.set(M.x - 2.2, 0.8, M.z + 2.4); look.set(M.x, 1.5, M.z); push = 0; } // from low down
          if (a === 3) { fov = 55; cam.set(5, 3, 11); look.set(-0.5, 1.5, 3); }
        }
        if (ch === 8) {
          const a = c(4);
          if (a === 0) { const an = Math.PI * 0.5 - 1.1 * Math.sin(t * 0.5); fov = 45; cam.set(M.x + Math.cos(an) * 4, 1.5, M.z + Math.sin(an) * 4); look.set(M.x, 1.4 + 2 * u, M.z); push = 0; }
          if (a === 1) { fov = 50; cam.set(M.x + 2.5, 0.6, M.z + 3); look.set(M.x, 4 + 20 * u, M.z - 2); push = 0; } // low, the bubbles streaming up past the hat
          if (a === 2) { fov = 55; cam.set(M.x + 1, 7 + 6 * u, M.z + 4); look.set(M.x, 1, M.z); push = 0; } // from above, the crowd rising past us
          if (a === 3) { fov = 70; cam.set(M.x + 0.2, 0.35, M.z); camera.up.set(0, 0, -1); look.set(M.x + 0.2, 60, M.z + 1); push = 0; } // lying back: they go up the trunks
        }
        if (ch === 9) {
          const a = c(3);
          if (a === 0) { fov = 45; cam.set(lerp(7, 9, u), lerp(2.5, 3.5, u), lerp(9, 11, u)); look.set(0, 1, 1); }
          if (a === 1) { fov = 38; cam.set(-1.3, 1.9, 5.0); look.set(0, 1.2, 2.3); push = 0; } // close: asleep in the back
          if (a === 2) { fov = 75; cam.set(0.5, 1.6, 6); camera.up.set(Math.sin(t * 0.05), 0, -Math.cos(t * 0.05)); look.set(0.5, 100, 6); push = 0; } // up to the stars
        }

        frame.visible = fp === 'gate';
        rig.visible = fp === 'shoot';
        if (fp === 'gate') {
          fov = 55;
          cam.set(0, 1.35 + Math.sin(t * 0.8) * 0.01, 2.55);
          look.set(Math.sin(t * 0.2) * 1.5, 1.6 + ru * 2.5, 10);
          boots.forEach((bt, i) => { bt.rotation.x = (Math.floor(bar) % 2 === i ? step : 0) * 0.25; }); // toes keeping time
          push = 0;
        }
        if (fp === 'shoot') {
          fov = 45;
          cam.set(M.x - 0.4, 1.6, M.z + 0.45);
          look.copy(held.position);
          rig.position.y = -0.14 + step * 0.004;
          me.visible = false;
          push = 0;
        }
        hemi.intensity += flash * 0.8;
        if (!fp) {
          cam.x += Math.sin(t * 0.37) * 0.12;
          cam.y += Math.sin(t * 0.29) * 0.06 + step * 0.03 * heat;
        }
        V.subVectors(look, cam).normalize();
        cam.addScaledVector(V, Math.min(ru * (1 + 2 * heat) * push, cam.distanceTo(look) * 0.2));
        camera.fov = fov * (1 - 0.02 * beat * heat);
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        // thoughts drift aside rather than fill the lens
        bubbles.forEach((b) => { if (b.visible) b.scale.multiplyScalar(smooth(0.5, 2.4, b.position.distanceTo(cam))); });
        if (ch === 3 && fp === 'gate') me.visible = false;

        // the veil: a soft dip into the dark between angles; warm light on the bar at the top
        let dip = k > 0 && since < 0.6 ? 0.6 * (1 - smooth(0, 0.6, since)) : 0;
        if (ch > 0 && u < 0.025) dip = Math.max(dip, 1 - smooth(0, 0.025, u));
        let warm = ch === 8 ? 0.25 * dn * heat : ch === 6 ? 0.3 * flash : 0;
        if (warm > dip) { veil.material.color.set('#ffe2b0'); veil.material.opacity = Math.min(0.45, warm); }
        else { veil.material.color.set('#0e1610'); veil.material.opacity = dip; }
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
