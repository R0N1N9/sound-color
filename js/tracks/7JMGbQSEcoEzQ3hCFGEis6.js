// Station - 2014 — Låpsley. A reprise of track 40: the same ache at the same
// platform, later on. Waiting for someone who is leaving, and this time
// letting the train go and driving away yourself.
// STYLE: foggy train platform 3D. Dense pink fog, plum shapes, lamps that
// bloom, a ghost of the other person drawn half-transparent.
// STORY: the ronin drives to the station, waits on the bench, remembers a
// dance on this platform, watches the train come, photographs the other one
// boarding, runs a little way after it, stands alone while the lamps go out,
// then gets back in the SUV and races the next train out of the fog until the
// road turns away from the tracks into the dawn.
//   0 the empty platform in fog (title)        1 driving in: hands on the wheel, wipers on the beat
//   2 waiting on the bench; someone further down
//   3 a memory: the two of them dancing here once
//   4 the train comes in out of the fog        5 they board; one photograph through the viewfinder
//   6 the train pulls away; running a little way after it
//   7 the end of the platform; the lamps go out one by one
//   8 behind the wheel: racing the next train, lamps strobing past (climax)
//   9 overtaking; the road turns off from the tracks (climax)
//   10 dawn: parked on the open road, a photograph of the sunrise
// Every chapter cuts on the music between wide, close, first person, detail and reverse.
const MARKS = [0, 0.05, 0.14, 0.23, 0.32, 0.41, 0.5, 0.59, 0.68, 0.8, 0.89];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 16];
const FR = [
  ['wide', 'det'],
  ['pov', 'wide', 'pov', 'det'],
  ['wide', 'ron', 'pov', 'rev'],
  ['wide', 'ron', 'pov', 'det'],
  ['wide', 'det', 'ron', 'rev'],
  ['ron', 'pov', 'wide', 'pov'],
  ['wide', 'pov', 'det', 'ron'],
  ['wide', 'ron', 'rev', 'det'],
  ['pov', 'wide', 'pov', 'det', 'high', 'pov'],
  ['pov', 'high', 'wide', 'pov', 'det'],
  ['wide', 'ron', 'pov', 'wide'],
];
const TEXT = [
  'Back again. The same road in.',
  'The same platform. Later now.',
  'Once, this was where you danced.',
  'You knew the train would come. It comes.',
  'Keep one picture. Let the rest go.',
  'A few steps after it. Then you stop.',
  'You do not have to wait here any more.',
  'Drive. Faster than the thing that left.',
  'And then your road turns its own way.',
  'Morning. The station stays where it is.',
];

const HV = `varying vec3 vN; varying vec3 vV;
void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const HF = `uniform vec3 base; uniform vec3 rim; varying vec3 vN; varying vec3 vV;
void main() {
  vec3 n = normalize(vN);
  float l = 0.5 + 0.5 * dot(n, normalize(vec3(0.35, 0.8, 0.45)));
  float r = pow(1.0 - abs(dot(n, normalize(vV))), 2.2);
  gl_FragColor = vec4(base * (0.5 + 0.7 * l) + rim * r * 0.9, 1.0);
}`;

export default {
  kind: '3d',
  look: { fg: '#3a2340', accent: '#c288b0', scrim: '#efd6e6' },
  style: { overlay: 'grain', grade: 'saturate(0.9)', type: 'serif', kick: 0.5 },
  bloom: { strength: 0.45, radius: 0.6, threshold: 0.8 },
  acts: TEXT.map((text, k) => ({ at: MARKS[k + 1] + 0.004, until: (MARKS[k + 2] ?? 0.985) - 0.004, text })),
  setup({ THREE, kit }) {
    const { smooth, lerp, cut, every, clamp, rnd } = kit;
    const FOG = new THREE.Color('#d9b3cd'), NIGHT = new THREE.Color('#a9839f'), DAWN = new THREE.Color('#f8dfe2');
    const scene = new THREE.Scene();
    scene.background = FOG.clone();
    scene.fog = new THREE.Fog(FOG.clone(), 4, 46);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 400);
    scene.add(camera);

    const mat = (c) => new THREE.MeshBasicMaterial({ color: c });
    const box = (w, h, d, c, x, y, z, parent = scene) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
      b.position.set(x, y, z);
      parent.add(b);
      return b;
    };
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 600), mat('#a98aa2'));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(400, -1.01, 0);
    scene.add(ground);
    box(64, 1, 6, '#8a6f8f', 0, -0.5, 0);
    box(64, 0.02, 0.3, '#f1e3ea', 0, 0.01, 2.85);
    box(2400, 0.1, 3.2, '#5c3d5d', 400, -0.95, 5.5);
    for (const z of [4.8, 6.2]) box(2400, 0.12, 0.1, '#3d2740', 400, -0.85, z);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(2400, 5), mat('#7d6478'));
    road.rotation.x = -Math.PI / 2;
    road.position.set(400, -0.98, 12);
    scene.add(road);
    // the dashes down the middle of the road
    const dashGeo = new THREE.BoxGeometry(2, 0.02, 0.15), dashMat = mat('#efd6e6');
    for (let x = -200; x < 1400; x += 6) {
      const d = new THREE.Mesh(dashGeo, dashMat);
      d.position.set(x, -0.96, 12);
      scene.add(d);
    }
    // pillars, roof, platform lamps, a bench
    const plampGlow = kit.glow(THREE, '#fff0e6', 1.6);
    const plamps = [];
    for (let x = -30; x <= 30; x += 6) {
      box(0.3, 4.6, 0.3, '#5c3d5d', x, 2.3, -1.6);
      const lamp = plampGlow.clone();
      lamp.material = plampGlow.material.clone();
      lamp.position.set(x + 3, 4.1, 0.6);
      scene.add(lamp);
      plamps.push(lamp);
    }
    box(64, 0.15, 5, '#5c3d5d', 0, 4.65, 0);
    box(2.2, 0.12, 0.6, '#3d2740', 0, 0.5, -2);
    box(2.2, 0.6, 0.1, '#3d2740', 0, 0.8, -2.3);
    // road lamps every ten units: driving at speed, one passes on every beat
    const rlampGlow = kit.glow(THREE, '#ffe6d0', 1.2);
    const postGeo = new THREE.BoxGeometry(0.15, 3, 0.15), postMat = mat('#5c3d5d');
    for (let x = -100; x < 1400; x += 10) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(x, 0.5, 14.8);
      scene.add(post);
      const l = rlampGlow.clone();
      l.position.set(x, 2.1, 14.4);
      scene.add(l);
    }
    // the road that turns off from the tracks, placed when the drive needs it
    const branch = new THREE.Group();
    const broad = new THREE.Mesh(new THREE.PlaneGeometry(600, 5), mat('#8a7088'));
    broad.rotation.x = -Math.PI / 2;
    broad.position.set(300, 0.01, 0);
    branch.add(broad);
    for (let k = 0; k < 40; k++) {
      const d = new THREE.Mesh(dashGeo, dashMat);
      d.position.set(k * 8, 0.03, 0);
      branch.add(d);
    }
    scene.add(branch);
    const sun = kit.glow(THREE, '#ffd2a8', 60);
    scene.add(sun);

    // the train: four plum cars with a ribbon of lit windows on each side
    const train = new THREE.Group();
    for (let c = 0; c < 4; c++) {
      const car = new THREE.Mesh(new THREE.BoxGeometry(14, 3, 2.8), mat('#5c3d5d'));
      car.position.x = -c * 14.6;
      const win = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.9, 2.84), mat('#fff1e0'));
      win.position.set(-c * 14.6, 0.4, 0);
      train.add(car, win);
    }
    const nose = kit.glow(THREE, '#fff6ee', 4);
    nose.position.set(7.2, 0, 0);
    train.add(nose);
    train.position.set(0, 0.6, 5.5);
    scene.add(train);

    // the two people: the ronin, and the one leaving, half there already
    const me = kit.walker3d(THREE, 0x2e1b31);
    const other = kit.walker3d(THREE, 0x6a4a72);
    other.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.55; } });
    scene.add(me, other);
    kit.shoot3d(THREE, me, 0);

    const truck = kit.suv3d(THREE, { paint: 0x3d2740, glass: 0x7d6478 });
    scene.add(truck);

    // ---- first person: everything here rides on the camera ----
    const dark = mat('#24152a');
    const handMat = new THREE.ShaderMaterial({
      uniforms: { base: { value: new THREE.Color('#4a2c4d') }, rim: { value: new THREE.Color('#f2b8d8') } }, vertexShader: HV, fragmentShader: HF,
    });
    const sleeveMat = new THREE.ShaderMaterial({
      uniforms: { base: { value: new THREE.Color('#2a1830') }, rim: { value: new THREE.Color('#b77fa6') } }, vertexShader: HV, fragmentShader: HF,
    });
    const fingerGeo = new THREE.CapsuleGeometry(0.0105, 0.042, 4, 10);
    const makeHand = (side) => {
      const g = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), handMat);
      palm.scale.set(0.043, 0.048, 0.019);
      g.add(palm);
      const knuckles = [];
      [0.042, 0.05, 0.048, 0.039].forEach((len, k) => {
        // each finger hinges at its knuckle so it can curl round a wheel or a camera
        const kn = new THREE.Group();
        kn.position.set((-0.027 + k * 0.018) * side, 0.04, 0);
        kn.rotation.z = (k - 1.5) * 0.06 * side;
        const fi = new THREE.Mesh(fingerGeo, handMat);
        fi.scale.y = len / 0.05;
        fi.position.y = len * 0.45;
        kn.add(fi);
        g.add(kn);
        knuckles.push(kn);
      });
      const tk = new THREE.Group();
      tk.position.set(-0.036 * side, -0.012, 0.006);
      tk.rotation.z = 0.9 * side;
      const th = new THREE.Mesh(fingerGeo, handMat);
      th.scale.y = 0.8;
      th.position.y = 0.022;
      tk.add(th);
      g.add(tk);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.05, 16), sleeveMat);
      cuff.position.y = -0.06;
      g.add(cuff);
      g.userData = { knuckles, thumb: tk };
      return g;
    };
    const curl = (g, c, thumb = 0.9) => {
      g.userData.knuckles.forEach((kn) => { kn.rotation.x = -c * 1.4; });
      g.userData.thumb.rotation.x = -c * 0.6;
      g.userData.thumb.rotation.z = thumb * Math.sign(g.userData.thumb.position.x) * -1;
    };
    const hands = [-1, 1].map((s) => makeHand(s));
    // sleeves run from each wrist back to a shoulder below the eyes
    const sleeveGeo = new THREE.CylinderGeometry(0.05, 0.075, 1, 14);
    sleeveGeo.translate(0, 0.5, 0);
    const sleeves = [0, 1].map(() => new THREE.Mesh(sleeveGeo, sleeveMat));
    const rig = new THREE.Group();
    rig.add(...hands, ...sleeves);
    camera.add(rig);
    const wristW = new THREE.Vector3(), shoulder = new THREE.Vector3(), dir = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    const placeSleeves = () => {
      hands.forEach((hd, k) => {
        const s = k ? 1 : -1;
        hd.updateMatrix();
        wristW.set(0, -0.07, 0).applyMatrix4(hd.matrix);
        if (hd.parent !== rig) {
          hd.parent.updateMatrix();
          wristW.set(0, -0.07, 0).applyMatrix4(hd.matrix).applyMatrix4(hd.parent.matrix);
        }
        shoulder.set(s * 0.32, -0.62, 0.05);
        dir.subVectors(shoulder, wristW);
        const L = dir.length();
        const sl = sleeves[k];
        sl.position.copy(wristW);
        sl.quaternion.setFromUnitVectors(UP, dir.normalize());
        sl.scale.set(1, L, 1);
      });
    };
    // the cab: dash with two glowing dials, a wheel the hands hold, wipers, pillars
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.32, 0.7), dark);
    dash.position.set(0, -0.48, -0.95);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.7), dark);
    roof.position.set(0, 0.44, -0.8);
    const pillars = [-1, 1].map((s) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), dark);
      pl.position.set(s * 0.74, 0, -0.88);
      pl.rotation.z = -s * 0.35;
      return pl;
    });
    const dials = [-0.12, 0.12].map((x) => {
      const d = kit.glow(THREE, '#ffb38a', 0.1);
      d.position.set(x, -0.33, -0.85);
      return d;
    });
    const wheel = new THREE.Group();
    wheel.position.set(0, -0.24, -0.6);
    wheel.rotation.x = -0.35;
    const rimM = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.02, 10, 48), dark);
    wheel.add(rimM);
    for (const a of [Math.PI / 2 + 0.3, -Math.PI / 2, Math.PI * 1.5 - 0.3 + Math.PI]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.025, 0.012), dark);
      sp.position.set(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0);
      sp.rotation.z = a;
      wheel.add(sp);
    }
    const wipers = [-0.35, 0.35].map((x) => {
      const pv = new THREE.Group();
      pv.position.set(x, -0.28, -1.05);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.62, 0.01), dark);
      arm.position.y = 0.31;
      pv.add(arm);
      return pv;
    });
    cab.add(dash, roof, ...pillars, ...dials, wheel, ...wipers);
    camera.add(cab);
    // the viewfinder: a dark surround with a window, a thin bright frame
    const finder = new THREE.Group();
    const surround = new THREE.MeshBasicMaterial({ color: '#1a0f1d', fog: false });
    for (const [w, h, x, y] of [[2, 0.5, 0, 0.45], [2, 0.5, 0, -0.45], [0.5, 0.5, -0.55, 0], [0.5, 0.5, 0.55, 0]]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), surround);
      pl.position.set(x, y, -0.5);
      finder.add(pl);
    }
    const lineM = new THREE.MeshBasicMaterial({ color: '#f6dce9', fog: false });
    for (const [w, h, x, y] of [[0.6, 0.004, 0, 0.2], [0.6, 0.004, 0, -0.2], [0.004, 0.4, -0.3, 0], [0.004, 0.4, 0.3, 0]]) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineM);
      pl.position.set(x, y, -0.49);
      finder.add(pl);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.033, 40), lineM);
    focus.position.z = -0.49;
    finder.add(focus);
    camera.add(finder);
    // a soft veil for dips and flashes
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.12;
    veil.renderOrder = 999;
    camera.add(veil);

    const look = new THREE.Vector3(), from = new THREE.Vector3(), tmp = new THREE.Vector3();
    const PARKED = new THREE.Vector3(36, -1, 12);
    // where the car is on the drive out, from the beat count since the drive began
    const drivePos = (beats, xb, out) => {
      const x = 40 + 10 * beats, R = 30, TH = 0.5;
      if (x < xb) { out.set(x, -1, 12); return -Math.PI / 2; }
      const d = x - xb;
      if (d < R * TH) {
        const ph = d / R;
        out.set(xb + R * Math.sin(ph), -1, 12 + R * (1 - Math.cos(ph)));
        return Math.atan2(-Math.cos(ph), -Math.sin(ph));
      }
      const e0x = xb + R * Math.sin(TH), e0z = 12 + R * (1 - Math.cos(TH)), r = d - R * TH;
      out.set(e0x + r * Math.cos(TH), -1, e0z + r * Math.sin(TH));
      return Math.atan2(-Math.cos(TH), -Math.sin(TH));
    };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const len = f.len || 194, bpm = f.bpm || 120, E = 0.4 + 0.6 * (f.energy ?? 0.5);
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch], e = every(f, cad), list = FR[ch];
        let fr = list[(e.i + ch) % list.length];
        const push = e.u, sway = Math.sin(t * 0.37) * 0.25;
        const B = (m) => (m * len * bpm) / 60; // beats at a mark

        // ---- light and fog through the story: pink, a darker drive, then dawn ----
        const night = smooth(0.62, 0.7, p) * (1 - smooth(0.82, 0.9, p));
        const dawn = smooth(0.84, 0.93, p);
        scene.background.copy(FOG).lerp(NIGHT, night).lerp(DAWN, dawn);
        scene.fog.color.copy(scene.background);
        scene.fog.far = lerp(46, 90, dawn);
        sun.visible = dawn > 0.01;
        sun.material.opacity = dawn;

        // ---- defaults ----
        cab.visible = false;
        finder.visible = false;
        rig.visible = false;
        me.visible = true;
        other.visible = false;
        me.rotation.set(0, 0, 0);
        me.scale.set(1, 1, 1);
        me.userData.cam.visible = false;
        truck.visible = true;
        truck.position.copy(PARKED);
        truck.rotation.set(0, -Math.PI / 2, 0);
        truck.userData.gate.rotation.x = 0;
        branch.visible = false;
        plamps.forEach((l, k) => { l.material.opacity = 0.75 + 0.25 * beat; });

        // ---- the train ----
        let tx = -260;
        if (ch === 4) tx = lerp(-150, 0, 1 - (1 - smooth(0, 0.85, u)) ** 3);
        if (ch === 5) tx = 0;
        if (ch === 6) tx = 140 * u * u;
        train.position.set(tx, 0.6, 5.5);
        nose.material.opacity = 0.7 + 0.3 * beat;

        // ---- the drive (chapters 1, 8, 9, 10) ----
        const b8 = B(MARKS[8]), xb = 40 + 10 * (B(MARKS[9]) - b8) + 80;
        if (ch === 1) {
          const k = smooth(0, 0.8, u);
          truck.position.set(lerp(-90, 36, 1 - (1 - k) ** 2), -1, 12);
          truck.userData.wheels.forEach((w) => { w.rotation.x = -k * 60; });
        }
        if (ch >= 8) {
          const beats = ch === 10 ? B(MARKS[10]) - b8 + 6 * smooth(0, 0.3, u) : bar - b8;
          truck.rotation.y = drivePos(beats, xb, truck.position);
          truck.userData.wheels.forEach((w) => { w.rotation.x = -beats * 4; });
          branch.visible = true;
          branch.position.set(xb + 30 * Math.sin(0.5), -0.97, 12 + 30 * (1 - Math.cos(0.5)));
          branch.rotation.y = -0.5;
          // the next train, out of the fog and overtaking, then gone down the tracks
          train.position.x = truck.position.x - 50 + (bar - b8) * 2.4 * (ch === 9 ? 1.3 : 1);
          if (ch === 10) train.position.x = -400;
          sun.position.set(truck.position.x + 160, 18, truck.position.z + 120);
        }

        // ---- the ronin and the other one ----
        if (ch === 0) { me.visible = false; truck.visible = false; }
        if (ch === 1) {
          me.visible = u > 0.85;
          me.position.set(38, -1, 13.6);
          me.rotation.y = Math.PI;
        }
        if (ch === 2) {
          me.position.set(0, 0.15, -1.85);
          me.scale.set(1, 0.82, 1);
          me.rotation.z = Math.sin(bar * Math.PI / 4) * 0.02;
          other.visible = true;
          other.position.set(9, 0, 2);
          other.rotation.y = Math.PI / 2 + Math.sin(t * 0.3) * 0.2;
        }
        if (ch === 3) {
          // a memory: both dancing, the other at full strength for once
          me.position.set(-0.9, 0, 0.6);
          kit.dance3d(me, bar / 2, Math.PI / 2);
          other.visible = true;
          other.position.set(0.9, 0, 0.6);
          other.rotation.set(0, 0, 0);
          kit.dance3d(other, bar / 2 + 1, -Math.PI / 2);
          other.traverse((o) => { if (o.material) o.material.opacity = 0.75; });
        } else other.traverse((o) => { if (o.material) o.material.opacity = 0.55; });
        if (ch === 4) {
          me.position.set(0.5, 0, -1.2);
          me.rotation.y = -Math.PI / 2;
          other.visible = true;
          other.position.set(9, 0, 2);
          other.rotation.set(0, Math.PI / 2, 0);
        }
        if (ch === 5) {
          other.visible = u < 0.55;
          other.position.set(9, 0, lerp(2, 3.4, smooth(0, 0.5, u)));
          other.rotation.set(0, 0, 0);
          me.position.set(1, 0, 1.2);
          me.rotation.y = -0.15 - Math.PI / 2 + 0.4;
          me.userData.cam.visible = true;
          const flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.userData.bulb.material.opacity = flash;
        }
        if (ch === 6) {
          const k = smooth(0, 0.7, u);
          me.position.set(lerp(1, 18, k), Math.abs(Math.sin(bar * Math.PI)) * 0.08 * (1 - smooth(0.6, 0.75, u)), 1.4);
          me.rotation.y = -Math.PI / 2;
          me.rotation.z = -0.08 * (1 - k);
          // the other, in the window as it leaves
          other.visible = tx < 60;
          other.position.set(tx + 3, -0.1, 3.95);
          other.rotation.set(0, Math.PI, 0);
        }
        if (ch === 7) {
          me.position.set(lerp(24, 28, smooth(0, 0.3, u)), Math.abs(Math.sin(bar * Math.PI)) * 0.03 * (1 - smooth(0.3, 0.35, u)), 0.6);
          me.rotation.y = u < 0.6 ? -Math.PI / 2 : lerp(-Math.PI / 2, -Math.PI * 0.85, smooth(0.6, 0.8, u));
          // the lamps go out one by one, on the beat, from the far end
          const out = Math.floor(smooth(0.1, 0.9, u) * 11);
          plamps.forEach((l, k) => { if (k < out) l.material.opacity = 0.05; });
          truck.userData.gate.rotation.x = 0;
        }
        if (ch >= 8) {
          me.visible = ch === 10;
          if (ch === 10) {
            truck.localToWorld(me.position.set(2.2, 0, 0.6));
            me.rotation.y = truck.rotation.y - Math.PI / 2 + 0.3;
            me.userData.cam.visible = true;
            const flash = kit.shoot3d(THREE, me, bar);
            me.userData.cam.userData.bulb.material.opacity = flash * 0.8;
            truck.userData.gate.rotation.x = 1.2 * smooth(0, 0.2, u);
          }
        }

        // ---- framings that need the person or the car ----
        if (fr === 'pov' && ch === 1 && u > 0.82) fr = 'wide';
        const mp = me.position;
        const drivePov = (ch === 1 || ch === 8 || ch === 9) && fr === 'pov';
        if (fr === 'high') {
          const a = t * 0.08;
          from.set(truck.position.x - 12 + Math.sin(a) * 6, 13 - push * 3, truck.position.z + 12);
          look.set(truck.position.x + 10, -1, truck.position.z - 2);
        } else if (fr === 'wide') {
          if (ch === 0) { from.set(lerp(-26, -14, u), 1.4, 1.5); look.set(10, 1.2, 0.6); }
          else if (ch === 1) {
            from.set(truck.position.x - 12 + push * 4, 1.2, 22);
            look.set(truck.position.x + 4, 0, 12);
          } else if (ch === 2) { from.set(-6.5 + push, 1.5, 4.2); look.set(3, 1, -0.5); }
          else if (ch === 3) {
            const a = 0.6 + push * 0.6 + e.i;
            from.set(Math.sin(a) * 6, 2, Math.cos(a) * 5);
            look.set(0, 1, 0.6);
          } else if (ch === 4) { from.set(-8 + push * 3, 1.5, 1.8); look.set(-40, 1, 5.5); }
          else if (ch === 5) { from.set(-3.2, 1.9, -1.4); look.set(4, 1.2, 4); }
          else if (ch === 6) { from.set(mp.x - 9 + push * 2, 2.2, -1); look.set(mp.x + 20, 1, 4); }
          else if (ch === 7) { from.set(18 + push * 3, 2, -1.8); look.set(30, 0.8, 4); }
          else if (ch === 10) {
            const a = truck.rotation.y + 2.4 + push * 0.5;
            from.set(truck.position.x + Math.sin(a) * 12, 2.5 + push, truck.position.z + Math.cos(a) * 12);
            look.set(truck.position.x + 4, 0.5, truck.position.z + 2);
          } else {
            // alongside the car at speed, the train beyond
            from.set(truck.position.x - 6 + push * 3, 1.4 + sway * 0.4, truck.position.z + 9);
            look.set(truck.position.x + 6, 0, truck.position.z - 4);
          }
        } else if (fr === 'ron') {
          const base = [0, 0, 0.9, 1.2, 2.2, 2.6, -2.0, 1.7, 0, 0, 0.8][ch];
          const a = base + push * 0.5 + (e.i % 2 ? 0.4 : -0.4);
          const d = ch === 3 ? 3.4 : 2.8 - push * 0.4;
          from.set(mp.x + Math.sin(a) * d, mp.y + 1.35, mp.z + Math.cos(a) * d);
          look.set(mp.x, mp.y + 1.1 * me.scale.y, mp.z);
        } else if (fr === 'rev') {
          // from the far side, back past the ronin at the train, the bench, or the lights of the car
          if (ch === 7) { from.set(mp.x + 3, 1.4, mp.z - 1.5); look.set(PARKED.x, -0.5, PARKED.z); }
          else { from.set(mp.x - 3.5, 1.6, mp.z + 2.5); look.set(mp.x + 2, 1, mp.z - 1); }
        } else if (fr === 'det') {
          if (ch === 0) { from.set(2 + push, 0.6, 2.4); look.set(-14, 0.1, 5.5); }
          else if (ch === 1) { truck.localToWorld(from.set(2.6, 0.6, -2.5)); truck.localToWorld(look.set(0, 0.8, 1)); }
          else if (ch === 3) { from.set(2.4, 1.6, 2.4); look.set(0.9, 1.2, 0.6); }
          else if (ch === 4) { from.set(-6, 0.6, 3.2); look.set(train.position.x + 7, 0.6, 5.5); }
          else if (ch === 6) { from.set(train.position.x + 1, 1.2, 1.6); look.set(train.position.x + 3, 0.8, 4); }
          else if (ch === 7) { from.set(29.5, 1.2, 1.8); look.set(28, 1.2, 0.6); }
          else {
            // out ahead of the car, low, the road rushing under it
            truck.localToWorld(from.set(1.8 + push, 0.55, -6.5 + push * 2));
            truck.localToWorld(look.set(0, 1, 0));
          }
        } else if (drivePov) {
          // behind the wheel: both hands on it, wipers on the beat
          cab.visible = true;
          rig.visible = true;
          truck.visible = false;
          truck.localToWorld(from.set(-0.45, 1.5, -0.1));
          truck.localToWorld(look.set(-0.45, 1.25, -20));
          const steer = Math.sin(t * 0.6) * 0.1 + (ch === 9 ? Math.sin(smooth(0, 0.5, u) * Math.PI) * 0.35 : 0);
          wheel.rotation.z = steer;
          hands.forEach((hd, k) => {
            const s = k ? 1 : -1, a = Math.PI / 2 - s * 1.0 - steer;
            if (hd.parent !== wheel) wheel.add(hd);
            const tap = f.n % 2 === k ? beat * 0.012 * E : 0;
            hd.position.set(Math.cos(a + steer) * 0.19, Math.sin(a + steer) * 0.19, 0.03 + tap);
            hd.rotation.set(0, 0, a + steer - Math.PI / 2);
            hd.scale.setScalar(1);
            curl(hd, 0.95, 0.6);
          });
          const sweep = (bar % 2) / 2, sw = Math.sin(sweep * Math.PI);
          wipers.forEach((wp, k) => { wp.rotation.z = 1.25 - sw * 1.4 + (k ? 0 : 0.05); });
          dials.forEach((d, k) => { d.material.opacity = 0.6 + 0.4 * (f.n % 2 === k ? beat : 0); });
        } else {
          // on foot: eye height, hands where the moment puts them
          rig.visible = true;
          me.visible = false;
          for (const hd of hands) if (hd.parent !== rig) rig.add(hd);
          let eye = mp.y + 1.55;
          if (ch === 2) eye = 1.1;
          from.set(mp.x, eye, mp.z);
          const pose = (k, x, y, z, rx, ry, rz, c, th = 0.9) => {
            const hd = hands[k];
            hd.position.set(x, y, z);
            hd.rotation.set(rx, ry, rz);
            curl(hd, c, th);
          };
          if (ch === 2) {
            // on the bench: looking down the platform at them; hands clasped on the knees
            look.set(9, 1 + Math.sin(t * 0.35) * 0.3, 2 + Math.sin(t * 0.23) * 1.5);
            const tw = Math.sin(bar * Math.PI / 2) * 0.12;
            pose(0, -0.05, -0.36, -0.5, -1.2, 0.3, -0.5 + tw, 0.75);
            pose(1, 0.05, -0.37, -0.52, -1.2, -0.3, 0.5 + tw, 0.75);
          } else if (ch === 3) {
            // dancing with them: hands up, swaying on the beat
            from.x -= 1.2;
            look.set(0.9 + Math.sin(t * 0.5) * 0.3, 1.2, 0.6);
            for (let k = 0; k < 2; k++) {
              const s = k ? 1 : -1, up = 0.5 + 0.5 * Math.sin(bar * Math.PI + (k ? 0 : Math.PI));
              pose(k, s * (0.26 + 0.05 * up), -0.22 + up * 0.24, -0.55, 0.15, 0, -s * (0.3 - up * 0.25), 0.15);
            }
          } else if (ch === 5 || ch === 10) {
            // the viewfinder: both hands on the camera body at the edges of the frame
            finder.visible = true;
            if (ch === 5) look.set(9, 1.3, lerp(2.4, 3.6, smooth(0, 0.5, u)));
            else look.set(sun.position.x, 4 + Math.sin(t * 0.3) * 2, sun.position.z);
            focus.scale.setScalar(1 + (1 - smooth(0, 0.5, (bar % 4) / 4)) * 0.6);
            pose(0, -0.44, -0.27, -0.5, 0.2, 0.3, 0.35, 0.8);
            pose(1, 0.44, -0.27, -0.5, 0.2, -0.3, -0.35, 0.55, 0.3);
          } else {
            // running after the train, arms pumping on the beat
            look.set(mp.x + 20, 1, 4);
            for (let k = 0; k < 2; k++) {
              const s = k ? 1 : -1, sw = Math.sin(bar * Math.PI + (k ? 0 : Math.PI));
              pose(k, s * 0.28, -0.42 + sw * 0.08, -0.5 - sw * 0.06, -0.9 + sw * 0.3, 0, -s * 0.15, 0.85);
            }
            from.y += Math.abs(Math.sin(bar * Math.PI)) * 0.05;
          }
        }
        if (rig.visible) placeSleeves();
        // every outside shot keeps creeping in, so no frame ever sits still
        if (!rig.visible) {
          tmp.subVectors(look, from).normalize();
          from.addScaledVector(tmp, push * 1.2 + Math.sin(t * 0.4) * 0.15);
        }

        // the camera moves a little on every beat, more in the climax
        const hard = ch === 8 || ch === 9 ? 1 : 0.4;
        from.y += beat * 0.025 * E * hard;
        camera.position.copy(from);
        camera.lookAt(look);
        camera.rotateZ(Math.sin(t * 0.3) * 0.015 + (drivePov ? Math.sin(bar * Math.PI) * 0.006 * hard : 0));

        // ---- edits: a dip into the fog at each new chapter, a soft pink flash on climax phrases ----
        const since = (p - MARKS[ch]) * len * bpm / 60;
        let vo = 0;
        veil.material.color.copy(scene.background);
        if (ch > 0 && since < 2) vo = 1 - smooth(0, 2, since);
        else if ((ch === 8 || ch === 9) && f.pu < 0.0625) {
          veil.material.color.set('#ffe6f0');
          vo = 0.32 * (1 - f.pu * 16) * E;
        } else if (ch === 5 && fr === 'pov') {
          veil.material.color.set('#fff6fa');
          vo = 0.4 * Math.exp(-((bar / 4) % 1) * 14);
        }
        if (p > 0.98) {
          veil.material.color.copy(DAWN);
          vo = Math.max(vo, smooth(0.98, 0.997, p) * 0.8);
        }
        veil.material.opacity = vo;
        veil.visible = vo > 0.001;
      },
    };
  },
};
