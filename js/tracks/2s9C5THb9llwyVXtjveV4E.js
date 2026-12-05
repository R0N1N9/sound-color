// Firefly — giddy, glowing infatuation: someone lights you up and you glow back.
// STYLE: chunky pixel-art night, twelve frames a second. The lights blink on
// the beat, the grass leans in a gust on every bar, and at each new phrase the
// camera passes behind a stalk of dark grass.
// STORY: the SUV rolls into a dark field and parks for the night; one light,
// then hundreds; someone else is out there with a camera; the lights fall into
// time and the two walk toward each other; neither meant to dance; the swarm
// turns around them; one light is held; the hands open and every light rises;
// two figures under a sky that was not there before.
//   0 alone, one light (title)  1 the SUV arrives, camp     2 the field wakes
//   3 someone else, a flash     4 the lights keep time      5 the dance
//   6 the swarm turns           7 one light, held            8 open your hands (climax)
//   9 two figures under the new stars
const MARKS = [0, 0.05, 0.14, 0.25, 0.35, 0.45, 0.55, 0.66, 0.77, 0.89];
const CAD = [8, 16, 16, 16, 8, 8, 8, 8, 4, 16];

export default {
  kind: '3d',
  look: { fg: '#f4ffe0', accent: '#d9ff7a', scrim: '#050605' },
  style: { pixel: 5, fps: 12, overlay: 'pixel', type: 'mono' },
  bloom: { strength: 0.45, radius: 0.3, threshold: 0.35 },
  acts: [
    { at: 0.055, until: 0.135, text: 'Engine off. The dark gets bigger, then softer.' },
    { at: 0.145, until: 0.245, text: 'One small light. Then the whole field answers.' },
    { at: 0.255, until: 0.345, text: 'Someone else came out here to see it too.' },
    { at: 0.355, until: 0.445, text: 'The lights start keeping time. So do your feet.' },
    { at: 0.455, until: 0.545, text: 'Neither of you meant to dance.' },
    { at: 0.555, until: 0.655, text: 'Everything turning around the two of you.' },
    { at: 0.665, until: 0.765, text: 'Hold it gently. It glows because you do.' },
    { at: 0.775, until: 0.88, text: 'Open your hands.' },
    { at: 0.895, until: 0.99, text: 'Two people, and a sky that was not there before.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, TAU, cut, every, clamp } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0a1626');
    scene.fog = new THREE.Fog('#0a1626', 14, 60);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 300);
    scene.add(camera);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: '#030603' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // grass, swaying
    const BLADES = 1600;
    const gp = new Float32Array(BLADES * 6), gx = new Float32Array(BLADES), gz = new Float32Array(BLADES), gh = new Float32Array(BLADES);
    for (let i = 0; i < BLADES; i++) {
      gx[i] = (rnd(i, 1) - 0.5) * 34;
      gz[i] = 5 - rnd(i, 2) * 30;
      gh[i] = 0.35 + rnd(i, 3) * 1.1;
    }
    const grassGeo = new THREE.BufferGeometry();
    grassGeo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const grass = new THREE.LineSegments(grassGeo, new THREE.LineBasicMaterial({ color: '#12301c' }));
    grass.frustumCulled = false;
    scene.add(grass);

    // the fireflies: square points, so each one lands as a pixel or two
    const N = 720;
    const fp = new Float32Array(N * 3), fc = new Float32Array(N * 3);
    const fx = new Float32Array(N), fy = new Float32Array(N), fz = new Float32Array(N), phase = new Float32Array(N);
    const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      fx[i] = i === 0 ? -0.6 : (rnd(i, 4) - 0.5) * 28;
      fy[i] = i === 0 ? 2.0 : 0.3 + rnd(i, 5) * 3.6;
      fz[i] = i === 0 ? -5.2 : 3 - rnd(i, 6) * 24;
      phase[i] = rnd(i, 7);
      const a = rnd(i, 11) * TAU, el = 0.15 + rnd(i, 12) * 1.25;
      sx[i] = Math.cos(a) * Math.cos(el) * 70;
      sy[i] = Math.sin(el) * 70;
      sz[i] = Math.sin(a) * Math.cos(el) * 70 - 20;
    }
    const flyGeo = new THREE.BufferGeometry();
    flyGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    flyGeo.setAttribute('color', new THREE.BufferAttribute(fc, 3));
    const flyMat = new THREE.PointsMaterial({ size: 0.3, vertexColors: true, depthWrite: false, fog: false });
    const flies = new THREE.Points(flyGeo, flyMat);
    flies.frustumCulled = false;
    scene.add(flies);

    // two people
    const A = kit.walker3d(THREE, 0x010201), B = kit.walker3d(THREE, 0x010201);
    scene.add(A, B);
    kit.shoot3d(THREE, B, 0); // the newcomer came out here with a camera
    // the SUV: drives in, parks at the edge of the field; this is camp for the night
    const truck = kit.suv3d(THREE, { paint: 0x010201, glass: 0x0a1410, lights: false });
    scene.add(truck);
    const PARK = new THREE.Vector3(-6.5, 0, -10), NOSE = new THREE.Vector3(-Math.sin(1.1), 0, -Math.cos(1.1));
    truck.rotation.y = 1.1;
    const heads = [], tails = [];
    for (const s of [-1, 1]) {
      const hl = kit.glow(THREE, '#fff2cc', 2.2);
      hl.position.set(s * 0.66, 1.0, -2.5);
      const tl = kit.glow(THREE, '#ff2a3a', 1.0);
      tl.position.set(s * 0.66, 1.0, 2.45);
      truck.add(hl, tl);
      heads.push(hl);
      tails.push(tl);
    }
    const lamp = kit.glow(THREE, '#ffd98a', 2.6); // a lantern hung inside the lifted tailgate
    lamp.position.set(0, 1.7, 2.7);
    truck.add(lamp);

    // the ronin's own cupped hands, seen through their eyes, lit from inside by the light they hold
    const L = new THREE.Vector3(0, 1.75, -6);
    const hands = new THREE.Group();
    const skin = new THREE.MeshBasicMaterial({ color: '#b07a4a' }), shade = new THREE.MeshBasicMaterial({ color: '#5a3820' });
    const sleeve = new THREE.MeshBasicMaterial({ color: '#0d1410' });
    const box = (bw, bh, bd, x, y, z, mat) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      b.position.set(x, y, z);
      return b;
    };
    const halves = [];
    for (const side of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(side * 0.27, -0.12, 0.05);
      g.rotation.z = side * 0.55; // palms tilt in to make a bowl
      g.add(box(0.36, 0.3, 1.6, side * 0.02, -0.12, 0.95, sleeve));
      g.add(box(0.32, 0.07, 0.36, 0, 0, 0, skin)); // palm, facing up
      for (let n = 0; n < 4; n++) {
        const f = new THREE.Group();
        f.position.set(side * (0.12 - n * 0.075), 0.01, -0.18);
        f.rotation.x = 0.9 + n * 0.05; // fingers curl up around the light
        f.add(box(0.06, 0.06, 0.26 - Math.abs(n - 1.3) * 0.03, 0, 0, -0.13, n % 2 ? shade : skin));
        g.add(f);
      }
      const th = new THREE.Group();
      th.position.set(side * 0.17, 0.02, -0.02);
      th.rotation.set(0.6, side * 0.5, 0);
      th.add(box(0.07, 0.07, 0.22, 0, 0, -0.11, skin));
      g.add(th);
      hands.add(g);
      halves.push(g);
    }
    hands.position.copy(L);
    hands.scale.setScalar(1.7);
    scene.add(hands);
    const light = kit.glow(THREE, '#fff1a8', 3.2);
    light.position.copy(L);
    scene.add(light);

    // carried with the camera: the ronin's own feet in the grass, a viewfinder, and two overlays
    const feet = new THREE.Group();
    const shoe = new THREE.MeshBasicMaterial({ color: '#33422c', fog: false }), toe = new THREE.MeshBasicMaterial({ color: '#9fbf6a', fog: false });
    const shoes = [-1, 1].map((s) => {
      const g = new THREE.Group();
      g.add(box(0.1, 0.06, 0.2, 0, 0, 0, shoe), box(0.08, 0.08, 0.5, 0, 0.03, 0.3, shoe), box(0.1, 0.015, 0.05, 0, 0.035, -0.08, toe));
      g.position.set(s * 0.1, -0.22, -0.6);
      feet.add(g);
      return g;
    });
    camera.add(feet);
    const finder = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#d9ff7a', transparent: true, opacity: 0.8, fog: false, depthTest: false });
    const black = new THREE.MeshBasicMaterial({ color: '#000000', fog: false, depthTest: false });
    // at the viewfinder's narrow lens the window is about 0.3 x 0.17 at this distance
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      finder.add(box(0.03, 0.003, 0.001, x * 0.095, y * 0.055, 0, fm), box(0.003, 0.02, 0.001, x * 0.11, y * 0.045, 0, fm));
    }
    finder.add(box(0.008, 0.001, 0.001, 0, 0, 0, fm), box(0.001, 0.008, 0.001, 0, 0, 0, fm));
    finder.add(box(1, 0.3, 0.001, 0, 0.215, 0, black), box(1, 0.3, 0.001, 0, -0.215, 0, black), box(0.3, 1, 0.001, 0.28, 0, 0, black), box(0.3, 1, 0.001, -0.28, 0, 0, black));
    finder.position.z = -0.5;
    finder.children.forEach((c) => { c.renderOrder = 10; });
    camera.add(finder);
    const flashMat = new THREE.MeshBasicMaterial({ color: '#f4ffd0', transparent: true, opacity: 0, fog: false, depthTest: false, depthWrite: false });
    const flash = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), flashMat);
    flash.position.z = -0.3;
    flash.renderOrder = 20;
    const stalk = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2), new THREE.MeshBasicMaterial({ color: '#010301', fog: false, depthTest: false }));
    stalk.position.z = -0.32;
    stalk.renderOrder = 19;
    camera.add(flash, stalk);

    const warm = new THREE.Color('#d9ff7a'), star = new THREE.Color('#fff6d8'), c = new THREE.Color();
    const look = new THREE.Vector3(), v = new THREE.Vector3(), w2 = new THREE.Vector3();
    const cam = (x, y, z, lx, ly, lz, fov) => {
      camera.position.set(x, y, z);
      look.set(lx, ly, lz);
      camera.fov = fov;
    };
    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const down = f.down ?? 0, e = f.energy ?? 0.8, n = Math.floor(bar);
        const { i: ch, u } = cut(p, MARKS);
        const S = every(f, ch === 6 && u > 0.5 ? 4 : CAD[ch]), su = S.u;
        let fr = S.i % 4;
        // the arrival runs in order: drive in, step out, then look out of the open tailgate
        if (ch === 1) fr = u < 0.5 ? S.i % 2 : u < 0.72 ? 3 : S.i % 2 ? 2 : 0;
        if (ch === 9) fr = [1, 0, 3, 2][S.i % 4];

        const count = ch === 0 ? 1 : ch === 1 ? 1 + Math.floor(24 * u) : ch === 2 ? 25 + Math.floor((N - 25) * smooth(0, 0.7, u)) : N;
        const sync = ch < 4 ? 0 : ch === 4 ? smooth(0, 0.8, u) : 1;
        const vort = ch === 5 ? 0.35 * smooth(0.4, 1, u) : ch === 6 ? lerp(0.35, 1, smooth(0, 0.4, u)) : ch === 7 ? 0.55 : ch === 8 ? 0.55 : 0;
        const leave = ch < 8 ? 0 : ch === 8 ? smooth(0.08, 0.85, u) : 1;
        const pulse = ch >= 5 ? 1 : 2; // beats per blink: every other beat, then every beat once they dance

        // grass: a slow breeze, and a gust that leans the whole field on each bar
        const gust = down * 0.25 * e;
        for (let i = 0; i < BLADES; i++) {
          const sway = (Math.sin(t * 0.9 + gx[i] * 0.3 + gz[i] * 0.2) * 0.14 + gust) * gh[i];
          const o = i * 6;
          gp[o] = gx[i]; gp[o + 1] = 0; gp[o + 2] = gz[i];
          gp[o + 3] = gx[i] + sway; gp[o + 4] = gh[i]; gp[o + 5] = gz[i] + sway * 0.3;
        }
        grassGeo.attributes.position.needsUpdate = true;


        // the SUV: rolls in along its own nose and parks, lights die, the tailgate lifts
        const drive = ch === 0 ? 0 : ch === 1 ? smooth(0, 0.45, u) : 1;
        truck.visible = ch >= 1;
        truck.position.copy(PARK).addScaledVector(NOSE, -(1 - drive) * 16);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = -(1 - drive) * 16 / 0.46; });
        const lit = ch === 1 ? 1 - smooth(0.5, 0.56, u) : 0;
        heads.forEach((s) => { s.visible = lit > 0.01; s.material.opacity = lit; });
        tails.forEach((s) => { s.visible = lit > 0.01; s.material.opacity = lit * (0.7 + 0.3 * beat); });
        truck.userData.gate.rotation.x = ch === 1 ? 1.2 * smooth(0.6, 0.85, u) : ch > 1 ? 1.2 : 0;
        lamp.visible = ch === 1 ? u > 0.7 : ch >= 2;
        lamp.material.opacity = 0.45 + 0.15 * Math.sin(t * 2.3) + 0.2 * beat * (ch === 9 ? 0.5 : 0.2);

        // where everyone stands
        const stepT = Math.abs(Math.sin(bar * Math.PI)) * 0.05; // a step on every beat
        A.visible = !((ch === 7 && fr % 2 === 0) || (ch === 8 && fr === 2));
        A.rotation.set(0, 0, 0);
        if (ch === 1) {
          // out of the driver's door and across to the middle of the field
          const walk = smooth(0.55, 1, u);
          A.visible = u > 0.5;
          A.position.set(lerp(-5.2, -1.3, walk), walk > 0 && walk < 1 ? stepT : 0, lerp(-8, -6, walk));
          A.rotation.y = -1.2;
        } else {
          A.position.set(ch === 4 ? lerp(-1.3, -0.9, smooth(0, 1, u)) : ch === 7 || ch === 8 ? -0.6 : ch >= 5 ? -0.9 : -1.3, 0, -6);
          A.rotation.y = ch >= 3 ? -Math.PI / 2 : 0;
          if (ch === 4) A.position.y = stepT;
        }
        B.visible = ch >= 3;
        const come = ch === 3 ? 0.25 * smooth(0, 1, u) : ch === 4 ? lerp(0.25, 1, smooth(0, 0.9, u)) : 1;
        B.position.set(lerp(9, 0.9, come), ch === 4 && come < 1 ? stepT : 0, lerp(-13, -6, come));
        B.rotation.set(0, ch >= 4 ? Math.PI / 2 : Math.PI, 0);
        if (ch === 7 || ch === 8) {
          // across from the cupped hands, watching the light between them
          B.position.set(0.5, 0, -9.2);
          B.rotation.y = 0;
        }
        if (ch === 5 || ch === 6) {
          kit.dance3d(A, bar, -Math.PI / 2);
          kit.dance3d(B, bar + 1, Math.PI / 2);
        }
        if (ch === 9) {
          // sitting side by side on the tailgate's edge, in the lantern light
          truck.localToWorld(A.position.set(-0.45, 0.45, 2.7));
          truck.localToWorld(B.position.set(0.45, 0.45, 2.7));
          A.rotation.y = B.rotation.y = 1.1 + Math.PI;
          A.scale.set(1, 0.78, 1);
          B.scale.set(1, 0.78, 1);
        } else {
          A.scale.set(1, 1, 1);
          B.scale.set(1, 1, 1);
        }
        const fl = kit.shoot3d(THREE, B, bar);
        B.userData.cam.visible = ch === 3 || (ch === 4 && u < 0.4);
        B.userData.cam.userData.bulb.visible = B.userData.cam.visible && fl > 0.02;

        // the light that is held, then lifted away
        hands.visible = ch === 7 || (ch === 8 && fr === 2);
        const open = ch === 8 ? smooth(0, 0.5, su) : 0;
        halves.forEach((g, k) => { g.rotation.z = (k ? 1 : -1) * lerp(0.55, 1.2, open); });
        light.visible = ch >= 7;
        const up = ch === 8 ? smooth(0, 0.9, u) : ch === 9 ? 1 : 0;
        light.position.set(L.x, L.y + up * up * 16, L.z);
        light.material.opacity = (0.65 + 0.35 * beat) * (ch === 9 ? 0.8 : 1);
        light.scale.setScalar((ch === 7 ? 0.45 : 1.4) + (ch === 7 ? 0.15 : 0.5) * beat * e);
        hands.position.y = L.y - 0.05 + Math.sin(t * 1.2) * 0.03 - beat * 0.012;

        // ---------- one framing per run of beats ----------
        feet.visible = false;
        finder.visible = false;
        const bob = beat * 0.03 * e, drift = Math.sin(t * 0.4) * 0.3;
        if (ch === 0) cam(1.6 + drift * 0.3, 1.5, lerp(2.5, 0.2, u), -1.3, 1.5, -6, 52);
        if (ch === 1) {
          if (fr === 0) cam(4 + drift, 2.4, 7, truck.position.x, 1, truck.position.z, 50);
          if (fr === 1) cam(-1 + drift, 0.3, -2, truck.position.x, 1.2, truck.position.z, 44);
          if (fr === 2) {
            // inside the boot, looking out of the lifted tailgate at the field
            truck.localToWorld(v.set(0, 1.45, 1.4 - su * 0.3));
            truck.localToWorld(w2.set(Math.sin(t * 0.3) * 1.5, 1.2, 12));
            cam(v.x, v.y + bob, v.z, w2.x, w2.y, w2.z, 64);
          }
          if (fr === 3) cam(A.position.x + 2.5, 1.7 + bob, A.position.z + 3, A.position.x, 1.5, A.position.z, 36);
        }
        if (ch === 2) {
          if (fr === 0) cam(lerp(-6.5, -5, su), 0.45, -1.5, -1.3, 1.9, -6, 60);
          if (fr === 1) cam(drift, 4.5, 6, -1, 1, -9, 58);
          if (fr === 2) cam(-1.6, 1.9 + bob, -4.6, 2, 1.6, -14, 50);
          if (fr === 3) { const a = t * 0.25; cam(-1.3 + Math.cos(a) * 3.5, 0.6, -6 + Math.sin(a) * 3.5, -1.3, 1.4, -6, 54); }
        }
        if (ch === 3) {
          if (fr === 0) cam(lerp(-2, -1, su), 0.6, 1.5, 3, 1.7, -9, 48);
          if (fr === 1) {
            // through the ronin's own viewfinder, finding the stranger across the field
            finder.visible = true;
            cam(-1.3, 1.55, -6, B.position.x + Math.sin(t * 0.7) * 0.4, 1.2, B.position.z, 22 - 4 * su);
          }
          if (fr === 2) cam(B.position.x - 2.2, 1.4 + bob, B.position.z + 2.6, B.position.x, 1.3, B.position.z, 40);
          if (fr === 3) cam(B.position.x + 1.5, 1.6, B.position.z - 1.5, -1.3, 1.3, -6, 46);
        }
        if (ch === 4) {
          if (fr === 0) cam(0.5 + drift, 0.9, 2, 2, 1.2, -9, 56);
          if (fr === 1) {
            // looking down at their own feet in the grass, one step a beat
            feet.visible = true;
            shoes.forEach((s, k) => {
              const mine = n % 2 === k, ph = bar - n;
              s.position.set(k ? 0.1 : -0.1, -0.22 + (mine ? Math.sin(ph * Math.PI) * 0.04 : 0), -0.6 + (mine ? 0.05 - ph * 0.1 : ph * 0.1 - 0.05));
            });
            cam(A.position.x + su * 0.6, 1.6 + bob, -6, A.position.x + 1.6 + su * 0.6, 0.2, -6.2, 66);
          }
          if (fr === 2) cam(0, 7.5, -3, 0.5, 0, -7, 60);
          if (fr === 3) cam(B.position.x + 1.6, 1.0, B.position.z + 2.2, B.position.x - 1, 1.5, B.position.z, 42);
        }
        if (ch === 5) {
          if (fr === 0) cam(drift, 1.3, -0.5, 0, 1.4, -6, 52);
          if (fr === 1) cam(0, 0.75, -4.0, 0, 1.6, -6, 70);
          if (fr === 2) cam(-2.6, 1.6 + bob, -4.3, -0.9, 1.4, -6, 38);
          if (fr === 3) {
            feet.visible = true;
            shoes.forEach((s, k) => {
              const mine = n % 2 === k;
              s.position.set((k ? 0.1 : -0.1) + Math.sin(bar * Math.PI) * 0.03, -0.22 + (mine ? Math.abs(Math.sin(bar * Math.PI)) * 0.05 : 0), -0.6);
            });
            cam(-0.9, 1.6 + bob, -6, 0.2, 0.2, -6, 66);
          }
        }
        if (ch === 6) {
          const a = t * 0.35 + S.i;
          if (fr === 0) cam(Math.cos(a) * 6, 1.6 + bob, -6 + Math.sin(a) * 6, 0, 1.4, -6, 56);
          if (fr === 1) cam(0.01, 9 - su, -6, 0, 0, -6.01, 62);
          if (fr === 2) cam(0.3, 0.2, -4.5, 0, 5, -6.5, 76);
          if (fr === 3) cam(Math.cos(-a) * 2.6, 1.5, -6 + Math.sin(-a) * 2.6, 0, 1.4, -6, 44);
        }
        if (ch === 7) {
          if (fr === 0 || fr === 2) cam(0, 2.0 + bob * 0.3, lerp(-2.6, -3.2, su), L.x, L.y + 0.15, L.z, fr === 2 ? 32 : 40);
          if (fr === 1) cam(-2.4, 2.1, -4.2, 0.2, 1.6, -6.4, 40);
          if (fr === 3) cam(2.4, 1.8, -4.6, -0.4, 1.7, -6.2, 38);
        }
        if (ch === 8) {
          if (fr === 0) cam(0, 0.9, 0.5, 0, lerp(1.8, 10, smooth(0.1, 1, u)), -6, 64);
          if (fr === 1) cam(drift * 3, 3, 8, 0, 3 + up * 8, -10, 66);
          if (fr === 2) cam(0, 2.0 + bob * 0.3, -3.1, L.x, L.y + 0.4 + su * 1.2, L.z, 48);
          if (fr === 3) { const a = t * 0.5; cam(Math.cos(a) * 4, 0.4, -6 + Math.sin(a) * 4, 0, 6, -6, 74); }
        }
        if (ch === 9) {
          if (fr === 0) cam(-1 + drift, 0.35, lerp(0.5, 2, su), -3, 4.2, -8, 72);
          if (fr === 1) {
            truck.localToWorld(v.set(2.2 + drift, 2.0, 10));
            truck.localToWorld(w2.set(0, 1.1, 2.5));
            cam(v.x, v.y, v.z, w2.x, w2.y, w2.z, 42);
          }
          if (fr === 2) {
            truck.localToWorld(v.set(0, 1.4, 1.2));
            truck.localToWorld(w2.set(0.5, 5, 14));
            cam(v.x, v.y, v.z, w2.x, w2.y, w2.z, 66);
          }
          if (fr === 3) cam(-1.4 + drift, 1.5, -5.4, -3.4, 1.5, -8.3, 40);
        }
        if (feet.visible || finder.visible) A.visible = false; // the camera is their eyes
        camera.position.y += bob * 0.5;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        const cp = camera.position;
        flyGeo.setDrawRange(0, count);
        const vc = ch >= 7 ? 1.75 : 1.5;
        for (let i = 0; i < count; i++) {
          let ax = fx[i] + Math.sin(t * 0.35 + i) * 0.7, ay = fy[i] + Math.sin(t * 0.5 + i * 1.3) * 0.35, az = fz[i] + Math.cos(t * 0.3 + i * 0.7) * 0.7;
          if (vort > 0) {
            // drawn into a slow whirl around the two of them, faster near the middle
            const r = 0.9 + rnd(i, 21) * (ch === 7 ? 3 : 6), a = rnd(i, 22) * TAU + t * (2.2 / r + 0.15) + bar * 0.02;
            const k = vort * smooth(0, 1, rnd(i, 23) * 0.5 + 0.5);
            ax = lerp(ax, Math.cos(a) * r, k);
            ay = lerp(ay, vc + Math.sin(a * 2 + i) * 0.5 + (rnd(i, 24) - 0.3) * 3, k);
            az = lerp(az, -6 + Math.sin(a) * r, k);
          }
          const rise = smooth(rnd(i, 20) * 0.4, 0.6 + rnd(i, 20) * 0.4, leave);
          const o = i * 3;
          let qx = lerp(ax, sx[i], rise), qy = lerp(ay, sy[i], rise), qz = lerp(az, sz[i], rise);
          // nothing drifts right up against the lens, where a pixel would fill the screen
          const dx = qx - cp.x, dy = qy - cp.y, dz = qz - cp.z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < 4) { const k = 2 / Math.sqrt(d2 + 1e-6); qx = cp.x + dx * k; qy = cp.y + dy * k; qz = cp.z + dz * k; }
          fp[o] = qx; fp[o + 1] = qy; fp[o + 2] = qz;
          const ft = ((bar / pulse + phase[i] * (1 - sync)) % 1 + 1) % 1;
          let b = 0.05 + 1.1 * Math.exp(-ft * 6) * (ch >= 5 ? 0.7 + 0.3 * e : 1);
          if (ch === 0 || (ch === 1 && i === 0)) b = 0.5 + 0.5 * Math.sin(t * 3);
          b = lerp(b, 0.35 + 0.3 * Math.sin(t * 2 + i) + 0.4 * beat * (i % 3 === n % 3 ? 1 : 0.3), leave);
          c.copy(warm).lerp(star, leave).multiplyScalar(b);
          fc[o] = c.r; fc[o + 1] = c.g; fc[o + 2] = c.b;
        }
        flyGeo.attributes.position.needsUpdate = true;
        flyGeo.attributes.color.needsUpdate = true;
        flyMat.size = (ch === 7 && fr % 2 === 0 ? 0.16 : ch === 6 ? 0.22 : 0.3 + 0.5 * leave) * (1 + 0.25 * beat * (ch >= 5 ? e : 0));

        // a new phrase: the camera slides past one dark stalk of grass, close to the lens
        const fresh = bar % 16;
        stalk.visible = ch > 0 && fresh < 1;
        stalk.position.x = lerp(-0.5, 0.5, clamp(fresh));
        stalk.rotation.z = 0.15;
        // the climax breathes: a soft warm wash on each bar, never more
        flashMat.opacity = ch === 8 ? 0.3 * down * e : ch === 3 && fr === 1 ? 0.25 * Math.max(0, 1 - (bar % 4) * 2) : 0;
      },
    };
  },
};
