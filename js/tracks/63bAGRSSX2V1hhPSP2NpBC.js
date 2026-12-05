// North Face — ODIE. Easy, breezy confidence: moving up, windows down, no
// rush and no doubt, a clear blue sky all the way.
// STYLE: a topographic map come alive. Cream terrain drawn only in contour
// lines (every fifth one heavier), a flat cerulean sky, fast white clouds,
// one orange SUV. On each bar a ring of contour light pulses out from the car.
// STORY: the switchbacks up a mountain, from the map to the wheel to the top.
// Windows down, an arm out in the wind; then the road climbs into cloud and
// the world goes white for a while. They break out above it into a sea of
// cloud, park at the summit, throw an arm up into the wind and dance on the
// top of everything, look down past their own boots, and the mountain
// shrinks back to lines on a map.
//   0 the map from above (title)       1 the lower switchbacks
//   2 windows down: the wheel, an arm out in the wind   3 climbing, clouds racing
//   4 into the cloud: whiteout         5 breaking out above the cloud sea
//   6 the summit: park, gate up, step out   7 looking down past their own feet
//   8 arm up, dancing in the wind (climax)  9 back to lines on a map
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.6, 0.68, 0.85];
const HEAT = [0.3, 0.45, 0.55, 0.6, 0.55, 0.75, 0.7, 0.6, 1, 0.4];
const RUN = [8, 8, 8, 8, 8, 8, 8, 4, 8, 8];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#f08a3a', scrim: '#155f86' },
  style: { overlay: 'grain', grade: 'saturate(1.1)', type: 'sans', kick: 0.5 },
  bloom: { strength: 0.25, radius: 0.4, threshold: 0.9 },
  acts: [
    act(1, 'No hurry. The mountain is not going anywhere.'),
    act(2, 'Windows down. Let the air do some of the talking.'),
    act(3, 'Every turn of the road gives you a little more sky.'),
    act(4, 'For a while you cannot see a thing. You keep climbing.'),
    act(5, 'And then you are above all of it.'),
    act(6, 'Park it. Step out. Feel how high you came.'),
    act(7, 'Look how far the ground dropped while you were busy.'),
    act(8, 'Up top the wind wants a word. Let it have one.'),
    act(9, 'Keep moving. It suits you.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const SKY = new THREE.Color('#2a9fd3'), MIST = new THREE.Color('#eef4f6');
    const scene = new THREE.Scene();
    scene.background = SKY.clone();
    scene.fog = new THREE.Fog(MIST, 2000, 4000);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 3000);

    const H = (x, z) => {
      const r2 = x * x + z * z;
      return 46 * Math.exp(-r2 / 3600) + 12 * Math.exp(-((x - 60) ** 2 + (z + 30) ** 2) / 1500)
        + 2.2 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 1.2 * Math.sin((x + z) * 0.13);
    };
    const geo = new THREE.PlaneGeometry(520, 520, 240, 240);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, H(pos.getX(i), pos.getZ(i)));
    const land = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { sky: { value: SKY.clone() }, glow: { value: 0 }, ring: { value: new THREE.Vector3(0, 0, 0) }, ringA: { value: 0 }, mist: { value: 0 }, mistC: { value: MIST.clone() } },
      vertexShader: `varying float vY; varying float vD; varying vec2 vXZ;
        void main() { vY = position.y; vXZ = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 sky; uniform float glow; uniform vec3 ring; uniform float ringA; uniform float mist; uniform vec3 mistC;
        varying float vY; varying float vD; varying vec2 vXZ;
        void main() {
          float s = vY / 1.2;
          float d = abs(fract(s - 0.5) - 0.5) / fwidth(s);
          float major = abs(fract(s / 5.0 - 0.5) - 0.5) / fwidth(s / 5.0);
          float line = max(1.0 - smoothstep(1.0, 2.4, d), 1.0 - smoothstep(1.4, 3.6, major));
          vec3 paper = mix(vec3(0.86, 0.82, 0.7), vec3(0.8, 0.66, 0.45), clamp(vY / 50.0, 0.0, 1.0));
          vec3 ink = mix(vec3(0.01, 0.1, 0.18), vec3(0.12, 0.05, 0.02), clamp(vY / 50.0, 0.0, 1.0));
          float r = length(vXZ - ring.xy);
          float band = exp(-pow((r - ring.z) / 3.0, 2.0)) * ringA;
          vec3 c = mix(paper, ink, line * 0.85);
          c = mix(c, vec3(0.94, 0.45, 0.16), band * (0.35 + 0.65 * line));
          c += glow * vec3(0.06, 0.03, 0.0) * line;
          c = mix(c, sky, smoothstep(220.0, 480.0, vD));
          c = mix(c, mistC, mist * smoothstep(0.0, 30.0, vD));
          gl_FragColor = vec4(c, 1.0);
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
    for (let i = 0; i <= 500; i++) roadPts.push(road(i / 500));
    const roadLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(roadPts), new THREE.LineBasicMaterial({ color: '#e0662a' }));
    scene.add(roadLine);

    const truck = kit.suv3d(THREE, { paint: '#e07a2c', glass: '#24485c' });
    const marker = kit.glow(THREE, '#f08a3a', 14); // the dot on the map
    const me = kit.walker3d(THREE, '#1c2430');
    const arm = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), new THREE.MeshBasicMaterial({ color: i % 2 ? '#f08a3a' : '#1c2430' }));
      seg.position.y = 0.11 + i * 0.22;
      arm.add(seg);
    }
    arm.position.set(0.25, 1.15, 0);
    me.add(arm);
    // a scarf that streams out in the wind
    const scarf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), new THREE.MeshBasicMaterial({ color: '#f08a3a', side: THREE.DoubleSide }));
    scarf.geometry.translate(0.45, 0, 0);
    scarf.position.set(0, 1.35, 0.1);
    me.add(scarf);
    scene.add(truck, me, marker);

    // clouds: flat stacks of white spheres racing across
    const clouds = [];
    const cm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const sph = new THREE.SphereGeometry(1, 12, 8);
    for (let c = 0; c < 14; c++) {
      const g = new THREE.Group();
      for (let k = 0; k < 6; k++) {
        const b = new THREE.Mesh(sph, cm);
        b.scale.set(8 + rnd(c * 9 + k, 1) * 10, 3 + rnd(c * 9 + k, 2) * 3, 6 + rnd(c * 9 + k, 3) * 6);
        b.position.set((k - 2.5) * 7, rnd(c * 9 + k, 4) * 2, (rnd(c * 9 + k, 5) - 0.5) * 6);
        g.add(b);
      }
      g.userData = { y: 75 + rnd(c, 6) * 40, z: (rnd(c, 7) - 0.5) * 500, x0: rnd(c, 8) * 900 };
      clouds.push(g);
      scene.add(g);
    }
    // the cloud sea the road climbs through, its top at about y = 23
    const SEA = 260;
    const sea = new THREE.InstancedMesh(sph, new THREE.MeshBasicMaterial({ color: '#f6fafc' }), SEA);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < SEA; i++) {
      const a = rnd(i, 20) * TAU, d = 40 + Math.sqrt(rnd(i, 21)) * 230;
      dummy.position.set(Math.cos(a) * d, 17 + rnd(i, 22) * 4, Math.sin(a) * d);
      dummy.scale.set(10 + rnd(i, 23) * 14, 3 + rnd(i, 24) * 3, 10 + rnd(i, 25) * 14);
      dummy.updateMatrix();
      sea.setMatrixAt(i, dummy.matrix);
    }
    scene.add(sea);

    // wind: fast streaks blowing across the frame
    const WN = 70, windPos = new Float32Array(WN * 6);
    const windGeo = new THREE.BufferGeometry();
    windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
    const wind = new THREE.LineSegments(windGeo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 }));
    wind.frustumCulled = false;
    scene.add(wind);

    // the cab: wheel, hands, dash; and an arm out of the open window
    const P = new THREE.MeshBasicMaterial({ color: '#16202b' }), SKIN = new THREE.MeshBasicMaterial({ color: '#c9a07c' });
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), P);
    dash.position.set(0, -0.62, -0.9);
    const wheel = new THREE.Group();
    wheel.position.set(-0.3, -0.36, -0.68);
    wheel.rotation.x = -0.5;
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 8, 30), P));
    const hands = [-1, 1].map((d) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), SKIN);
      hnd.position.set(d * 0.2, 0.03, 0.02);
      wheel.add(hnd);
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
    const outArm = new THREE.Group();
    outArm.position.set(0.95, -0.35, -0.5);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.09), P);
    sleeve.position.x = 0.25;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.11), SKIN);
    palm.position.x = 0.56;
    outArm.add(sleeve, palm);
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.12), new THREE.MeshBasicMaterial({ color: '#f08a3a', side: THREE.DoubleSide }));
    tag.position.set(0.25, 0.42, -0.75);
    cab.add(dash, wheel, pillarL, pillarR, roof, outArm, tag);
    const feet = new THREE.Group();
    const boots = [-1, 1].map((d) => {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.3), P);
      boot.position.set(d * 0.13, -0.36, -0.8);
      boot.rotation.x = 0.5;
      feet.add(boot);
      return boot;
    });
    const hem = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.5, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#1c2430', side: THREE.DoubleSide }));
    hem.position.set(0, -0.55, -0.3);
    feet.add(hem);
    camera.add(cab, feet);
    // a veil over the lens for cuts: a sky-blue dip that clears in a moment
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.2;
    veil.renderOrder = 20;
    camera.add(veil);
    scene.add(camera);

    const look = new THREE.Vector3(), V = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3(), out = new THREE.Vector3();
    const stand = new THREE.Vector3(), away = new THREE.Vector3(), across = new THREE.Vector3();
    const S = [[0, 0.04], [0.04, 0.2], [0.2, 0.36], [0.36, 0.52], [0.52, 0.68], [0.68, 0.9], [0.9, 0.975]];
    const SUM = road(0.975);
    const lift = (v, min = 2) => { v.y = Math.max(v.y, H(v.x, v.z) + min); return v; };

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

        for (const c of clouds) {
          const d = c.userData;
          c.position.set(((d.x0 + t * (22 + 20 * heat)) % 900) - 450, d.y, d.z);
        }
        sea.position.x = Math.sin(t * 0.05) * 20;
        sea.visible = ch >= 3 && ch <= 8;

        // where the SUV is on the road
        const sr = S[Math.min(ch, 6)];
        const s = ch <= 5 ? lerp(sr[0], sr[1], u) : ch === 6 ? lerp(sr[0], sr[1], smooth(0, 0.35, u)) : 0.975;
        const driving = ch <= 5 || (ch === 6 && u < 0.35) || ch === 9;
        const at = road(Math.min(s, 0.995)), ahead = road(Math.min(s + 0.006, 1));
        truck.position.copy(at);
        truck.position.y += driving ? step * 0.05 : 0;
        truck.lookAt(ahead.x, at.y, ahead.z);
        truck.rotateY(Math.PI);
        for (const wh of truck.userData.wheels) wh.rotation.x = driving ? -t * 8 : 0;
        truck.userData.gate.rotation.x = ch === 6 ? 1.2 * smooth(0.4, 0.6, u) : ch >= 7 && ch <= 8 ? 1.2 : 0;
        fwd.subVectors(ahead, at).setY(0).normalize();
        side.set(fwd.z, 0, -fwd.x);
        out.set(at.x, 0, at.z).normalize();
        const T = truck.position;

        // the contour ring pulses out from the car on every bar
        const ringR = ((bar / 4) % 1) * (40 + 40 * heat);
        land.material.uniforms.ring.value.set(T.x, T.z, ringR);
        land.material.uniforms.ringA.value = (1 - ((bar / 4) % 1)) * (0.4 + 0.6 * heat);
        land.material.uniforms.glow.value = 0.6 * beat * heat;

        // the cloud: inside it the whole world goes to mist
        const mist = ch === 4 ? Math.sin(Math.PI * smooth(0, 1, u)) * 0.95 : 0;
        land.material.uniforms.mist.value = mist;
        scene.fog.near = lerp(2000, 1, mist);
        scene.fog.far = lerp(4000, 45, mist);
        scene.background.copy(SKY).lerp(MIST, mist);
        land.material.uniforms.sky.value.copy(scene.background);

        // the ronin
        me.visible = (ch === 6 && u > 0.45) || ch === 7 || ch === 8;
        const R = me.position;
        stand.set(1.5, 0, 0.5);
        if (ch === 6) stand.set(lerp(SUM.x + 2, 1.5, smooth(0.45, 0.9, u)), 0, lerp(SUM.z + 2, 0.5, smooth(0.45, 0.9, u)));
        me.position.set(stand.x, H(stand.x, stand.z) + 0.05 + (ch === 6 ? step * 0.06 : 0), stand.z);
        me.rotation.set(0, -0.6, 0);
        arm.rotation.z = ch === 8 ? -lerp(0.2, 2.6, smooth(0, 0.08, u)) + 0.35 * Math.sin(bar * Math.PI) * heat : -0.2;
        if (ch === 8 && run.i % 4 !== 1) kit.dance3d(me, bar, -0.6);
        scarf.rotation.y = 0.4 + 0.3 * Math.sin(t * 9);
        scarf.rotation.x = 0.4 * Math.sin(t * 13);

        // wind streaks around whatever we are looking at
        const wc = ch === 7 || ch === 8 ? R : T;
        for (let i = 0; i < WN; i++) {
          const life = (t * (0.8 + rnd(i, 30)) + rnd(i, 31)) % 1;
          const x = wc.x + lerp(-30, 30, life), y = wc.y + rnd(i, 32) * 8 - 1, z = wc.z + (rnd(i, 33) - 0.5) * 30;
          windPos.set([x, y, z, x + 2 + 3 * heat, y, z], i * 6);
        }
        windGeo.attributes.position.needsUpdate = true;
        wind.visible = ch >= 2 && ch !== 4 && ch !== 9;
        wind.material.opacity = 0.25 + 0.4 * heat * (0.5 + 0.5 * beat);

        marker.visible = ch === 0 || ch === 9;
        marker.position.set(T.x, T.y + 3, T.z);
        marker.material.opacity = 0.6 + 0.4 * beat;
        marker.scale.setScalar(10 + 8 * dn);

        // ---------- the framings ----------
        let fov = 50, fp = null, push = 1, low = 1.5;
        away.set(R.x - SUM.x, 0, R.z - SUM.z).normalize();
        across.set(away.z, 0, -away.x);
        const c = (n) => k % n;
        const cam = camera.position;
        if (ch === 0) {
          if (c(2) === 0) { cam.set(0, 270, 40); look.set(0, 0, 0); camera.up.set(Math.sin(t * 0.05), 0, -Math.cos(t * 0.05)); }
          else { fov = 40; cam.set(220, 160, 220); look.set(0, 20, 0); }
          push = 0.5;
        } else {
          camera.up.set(0, 1, 0);
        }
        if (ch === 1) {
          const a = c(3);
          if (a === 0) { cam.copy(T).addScaledVector(fwd, -16).addScaledVector(out, 6); cam.y = T.y + 7; look.copy(T); } // chase
          if (a === 1) { fov = 36; cam.copy(T).addScaledVector(side, 12 + ru * 3); cam.y = T.y + 2; look.copy(T).addScaledVector(fwd, 2); push = 0; } // alongside
          if (a === 2) { fov = 55; cam.copy(T).addScaledVector(out, 40); cam.y = T.y + 45; look.copy(T); } // a drone, high
        }
        if (ch === 2) {
          const a = c(3);
          if (a === 0 || a === 2) fp = 'cab';
          else { fov = 34; cam.copy(T).addScaledVector(fwd, 16 - ru * 6).addScaledVector(out, 3); cam.y = T.y + 1.2; look.copy(T); look.y += 1; push = 0; } // coming at us round the bend
        }
        if (ch === 3) {
          const a = c(4);
          if (a === 0) { const an = t * 0.12; fov = 55; cam.set(Math.cos(an) * 120, 62, Math.sin(an) * 120); look.set(T.x * 0.5, 20, T.z * 0.5); } // the whole mountain wheeling
          if (a === 1) { fov = 36; cam.copy(T).addScaledVector(side, -5).addScaledVector(fwd, 7); cam.y = T.y + 0.8; look.copy(T); look.y += 1; push = 0; low = 0.4; } // low front quarter, the grille climbing past
          if (a === 2) fp = 'cab';
          if (a === 3) { fov = 45; cam.copy(T).addScaledVector(out, 22); cam.y = T.y + 30; look.copy(T).addScaledVector(fwd, 10); }
        }
        if (ch === 4) {
          const a = c(3);
          if (a === 0) fp = 'cab';
          if (a === 1) { fov = 40; cam.copy(T).addScaledVector(fwd, -11).addScaledVector(out, 2); cam.y = T.y + 2.5; look.copy(T); push = 0; } // tail lights in the white
          if (a === 2) { fov = 32; cam.copy(T).addScaledVector(side, 6); cam.y = T.y + 1.5; look.copy(T); push = 0; }
        }
        if (ch === 5) {
          const a = c(4);
          if (a === 0) { fov = 50; cam.copy(T).addScaledVector(fwd, -14).addScaledVector(out, 10); cam.y = T.y + lerp(1, 12, ru); look.copy(T); look.y += 2; push = 0; } // rising out of the sea with it
          if (a === 1) fp = 'cab';
          if (a === 2) { fov = 60; cam.set(T.x + out.x * 120, 34, T.z + out.z * 120); look.set(0, 30, 0); } // the peak an island in the cloud
          if (a === 3) { fov = 34; cam.copy(T).addScaledVector(side, 9).addScaledVector(fwd, 4); cam.y = T.y + 3; look.copy(T); push = 0; }
        }
        if (ch === 6) {
          const a = c(3);
          if (u < 0.35) { fov = 45; cam.set(SUM.x + 14, SUM.y + 6, SUM.z + 10); look.copy(T); } // pulling up
          else if (a === 0) { fov = 40; cam.set(SUM.x - 6, SUM.y + 2, SUM.z + 8); look.copy(T); look.y += 1.5; } // the gate lifts
          else if (a === 1) { fov = 45; cam.copy(R).addScaledVector(away, 5).addScaledVector(across, 2); cam.y = R.y + 1.8; look.set(R.x, R.y + 1.2, R.z); }
          else { fov = 42; cam.copy(R).addScaledVector(away, 2.6); cam.y = R.y + 0.5; look.set(R.x, R.y + 1.5, R.z); push = 0; low = 0.3; } // from below: hat against the sky
        }
        if (ch === 8) {
          const a = c(4);
          if (a === 0) { const an = t * 0.5; fov = 45; cam.set(R.x + Math.cos(an) * 6, R.y + 2.2, R.z + Math.sin(an) * 6); look.set(R.x, R.y + 1.4, R.z); push = 0; }
          if (a === 1) { fov = 42; cam.copy(R).addScaledVector(away, 2.8).addScaledVector(across, 0.8); cam.y = R.y + 0.4; look.set(R.x, R.y + 1.5, R.z); push = 0; low = 0.3; } // low, the arm up into the sky
          if (a === 2) { fov = 55; cam.set(R.x + 40, R.y + 18, R.z + 40); look.set(R.x, R.y, R.z); } // a speck dancing on the top
          if (a === 3) { fov = 40; cam.copy(R).addScaledVector(across, -5).addScaledVector(away, 2); cam.y = R.y + 1.6; look.set(R.x, R.y + 1.2, R.z); push = 0; }
        }
        if (ch === 7) {
          const a = c(3);
          if (a === 0 || a === 2) {
            fp = 'feet';
            fov = 75;
            const sweep = Math.sin(t * 0.35) * 18;
            cam.set(27, H(27, 36) + 1.6 + step * 0.03, 36);
            look.set(27 + 30 + sweep, H(27, 36) - lerp(30, 45, smooth(0, 1, ru)), 36 + 40 - sweep);
            feet.rotation.z = Math.sin(bar * Math.PI * 0.5) * 0.04;
            boots.forEach((bt, i) => { bt.position.y = -0.36 + (Math.floor(bar) % 2 === i ? step * 0.04 : 0); });
            hem.rotation.y = Math.sin(t * 7) * 0.1;
            hem.scale.x = 1 + 0.08 * Math.sin(t * 11);
          } else { fov = 40; cam.set(27 + 6, H(27, 36) + 2, 36 - 4); look.set(27, H(27, 36) + 1, 36); me.position.set(27, H(27, 36), 36); me.rotation.y = 2.2; }
        }
        if (ch === 9) {
          const a = c(2);
          const back = smooth(0, 1, u);
          if (a === 0) { fov = 50; cam.set(lerp(80, 0, back), lerp(70, 340, back), lerp(120, 40, back)); look.set(0, lerp(30, 0, back), 0); }
          else { fov = 40; cam.set(lerp(160, 260, back), lerp(90, 180, back), lerp(-60, -120, back)); look.set(0, 20, 0); }
        }

        cab.visible = fp === 'cab';
        feet.visible = fp === 'feet';
        truck.visible = fp !== 'cab' && ch !== 8;
        if (fp === 'cab') {
          fov = 70;
          cam.copy(at);
          cam.y += 1.6 + step * 0.02;
          look.copy(ahead);
          look.y += 1.4;
          look.sub(cam).normalize().multiplyScalar(30).add(cam);
          look.y -= 1.5;
          wheel.rotation.z = Math.sin(t * 0.8) * 0.25;
          hands.forEach((hh, i) => { hh.position.y = 0.03 + (i ? step : 1 - step) * 0.015; });
          outArm.rotation.z = 0.15 + Math.sin(bar * Math.PI) * 0.25 * (0.4 + heat); // surfing the air on the beat
          outArm.rotation.y = -0.2 + Math.sin(t * 3) * 0.08;
          tag.rotation.z = Math.sin(t * 5) * 0.3 + 0.2 * beat;
          push = 0;
        }
        if (!fp && ch >= 1) lift(cam, low);
        if (fp !== 'cab' && fp !== 'feet') {
          cam.x += Math.sin(t * 0.37) * 0.3;
          cam.y += Math.sin(t * 0.29) * 0.2 + step * 0.08 * heat;
        }
        V.subVectors(look, cam).normalize();
        cam.addScaledVector(V, Math.min(ru * (2 + 4 * heat) * push, cam.distanceTo(look) * 0.2));
        camera.fov = fov * (1 - 0.025 * beat * heat);
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // the veil: a quick sky-blue breath on each new angle, a soft one on the bar at the top
        let dip = k > 0 && since < 0.5 ? 0.5 * (1 - smooth(0, 0.5, since)) : 0;
        if (ch > 0 && u < 0.02) dip = Math.max(dip, 0.5 * (1 - smooth(0, 0.02, u)));
        if (ch === 8) dip = Math.max(dip, 0.2 * dn);
        veil.material.opacity = dip;
        veil.visible = dip > 0.01;
      },
    };
  },
};
