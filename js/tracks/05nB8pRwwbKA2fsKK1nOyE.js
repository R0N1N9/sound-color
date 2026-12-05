// Perkys Calling — numb, heavy, late; the night slowed to syrup. Under it, the
// only thing that matters is getting home safe.
// STYLE: syrup-purple slow motion: violet rain falling at half speed, lamps
// smeared into long streaks, the SUV leaving ghosts of itself behind.
// STORY: the ronin crawls through a purple downpour while the phone on the dash
// keeps lighting up. The rain stops in mid-air and they step out into it; back
// at the wheel the lamps become a tunnel and the ghosts multiply. They pull over
// and dance it off in the rain, then push through the worst of it, and finally
// sleep in the back with the tailgate up until the violet goes grey.
//   0 purple rain on a black street (title)   1 the SUV crawls, ghosts behind it
//   2 POV: wheel, hands, wipers on the beat    3 the phone keeps lighting up
//   4 the rain stops; standing among the drops 5 the lamps become a tunnel
//   6 every lamp leaves a ghost                7 pulled over: dancing in the rain
//   8 CLIMAX: the hardest stretch, lightning   9 parked; out through the tailgate; dawn
const MARKS = [0, 0.05, 0.13, 0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.85];
const CAD = [16, 16, 8, 8, 8, 8, 8, 8, 4, 8];
const SPD = [0, 2.2, 2.6, 3.0, 0, 4.5, 3.6, 0, 6.5, 0]; // how fast the SUV crawls in each chapter
const STOP = [-40, 0, 0, 0, -62, 0, 0, -96, 0, -30]; // where it waits when it is not moving

export default {
  kind: '3d',
  look: { fg: '#efe2ff', accent: '#b07cff', scrim: '#0b0612' },
  style: { overlay: 'grain', grade: 'saturate(1.25)', type: 'caps' },
  bloom: { strength: 0.6, radius: 0.55, threshold: 0.3 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Everything moves slower than it should.' },
    { at: 0.13, until: 0.215, text: 'Both hands on the wheel. Just get there.' },
    { at: 0.22, until: 0.315, text: 'It keeps lighting up. Eyes on the road.' },
    { at: 0.32, until: 0.415, text: 'For a second the whole night holds still.' },
    { at: 0.42, until: 0.515, text: 'Slow is still moving.' },
    { at: 0.52, until: 0.615, text: 'Every lamp leaves a ghost of you behind.' },
    { at: 0.62, until: 0.715, text: 'Pull over. Shake it off in the rain.' },
    { at: 0.72, until: 0.845, text: 'The last stretch is the hardest. Hold on.' },
    { at: 0.85, until: 0.98, text: 'Lie down. Morning finds you. That was the whole job.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    const BG = new THREE.Color('#0b0612'), DAWN = new THREE.Color('#6f6680'), FLASH = new THREE.Color('#5a3c90');
    scene.background = BG.clone();
    scene.fog = new THREE.Fog(BG, 8, 70);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 300);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#5a2a8a', '#000000', 0.6);
    scene.add(hemi);

    // the wet street: dark, with every lamp mirrored faintly beneath it
    const street = new THREE.Mesh(new THREE.PlaneGeometry(40, 320), new THREE.MeshLambertMaterial({ color: '#0d0814' }));
    street.rotation.x = -Math.PI / 2;
    street.position.z = -110;
    scene.add(street);
    const dashMat = new THREE.MeshBasicMaterial({ color: '#3a2458' });
    for (let i = 0; i < 40; i++) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 2.4), dashMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(0, 0.01, 20 - i * 6);
      scene.add(d);
    }
    const lamps = [], heads = [];
    for (let i = 0; i < 17; i++) {
      const z = 10 - i * 14, x = i % 2 ? 6 : -6;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 6, 0.15), new THREE.MeshBasicMaterial({ color: '#05030a' }));
      post.position.set(x, 3, z);
      const head = kit.glow(THREE, '#c58cff', 4);
      head.position.set(x * 0.85, 6, z);
      const smear = kit.glow(THREE, '#9a5cff', 3);
      smear.position.set(x * 0.85, 6, z);
      const mirror = kit.glow(THREE, '#7a3cff', 3);
      mirror.material.opacity = 0.35;
      mirror.position.set(x * 0.85, -0.2, z);
      mirror.scale.set(1.2, 6, 1);
      scene.add(post, head, smear, mirror);
      lamps.push(smear);
      heads.push(head);
    }
    for (let i = 0; i < 40; i++) {
      const hgt = 6 + rnd(i, 1) * 18, side = i % 2 ? 1 : -1;
      const b = new THREE.Mesh(new THREE.BoxGeometry(6, hgt, 8), new THREE.MeshLambertMaterial({ color: '#120a1c' }));
      b.position.set(side * 14, hgt / 2, 10 - Math.floor(i / 2) * 10);
      scene.add(b);
      if (rnd(i, 2) < 0.6) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.4), new THREE.MeshBasicMaterial({ color: '#d4a0ff' }));
        win.position.set(side * 10.95, 2 + rnd(i, 3) * (hgt - 3), b.position.z + (rnd(i, 4) - 0.5) * 5);
        win.rotation.y = -side * Math.PI / 2;
        scene.add(win);
      }
    }

    // the rain: long violet streaks, falling slow
    const N = 2500;
    const rainPos = new Float32Array(N * 6);
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#b98cff', transparent: true, opacity: 0.55 }));
    rain.frustumCulled = false;
    scene.add(rain);
    // splashes on the street, a ring of them on every beat
    const SPL = 160, splPos = new Float32Array(SPL * 3), splGeo = new THREE.BufferGeometry();
    splGeo.setAttribute('position', new THREE.BufferAttribute(splPos, 3));
    const splash = new THREE.Points(splGeo, new THREE.PointsMaterial({ color: '#d9bfff', size: 0.12, map: kit.dot(THREE), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    splash.frustumCulled = false;
    scene.add(splash);

    // the SUV and its ghosts, each a moment behind
    const truck = kit.suv3d(THREE, { paint: '#140c1f', glass: '#3a2458', head: '#f0d8ff', tail: '#ff3a8a' });
    scene.add(truck);
    const ghosts = [0.35, 0.7, 1.05, 1.4, 1.75, 2.1].map((lag, k) => {
      const g = kit.suv3d(THREE, { paint: '#6a3aa8', glass: '#6a3aa8', head: '#b07cff', tail: '#b07cff' });
      g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = Math.max(0.05, 0.24 - k * 0.035); o.material.depthWrite = false; } });
      g.userData.lag = lag;
      scene.add(g);
      return g;
    });
    const me = kit.walker3d(THREE, 0x05030a);
    const halo = kit.glow(THREE, '#9a5cff', 5);
    halo.position.set(0, 1.2, -0.6);
    me.add(halo);
    scene.add(me);
    // ghosts of the ronin too, for the dance: echoes a beat behind
    const echoes = [1, 2].map((k) => {
      const e = kit.walker3d(THREE, 0x6a3aa8);
      e.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.3 / k; o.material.depthWrite = false; } });
      scene.add(e);
      return e;
    });

    // the cabin for the driver's POV: dash, wheel, hands, wipers, a phone
    const cabin = new THREE.Group();
    const dark = new THREE.MeshBasicMaterial({ color: '#1c1028', fog: false });
    const rim = new THREE.MeshBasicMaterial({ color: '#7a4cc0', fog: false });
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 0.6), dark);
    dash.position.set(0, -0.42, -0.9);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 32), rim);
    wheel.position.set(-0.32, -0.36, -0.6);
    wheel.rotation.x = -0.5;
    const handMat = new THREE.MeshBasicMaterial({ color: '#8a5a6a', fog: false });
    const hands = [-1, 1].map((s) => {
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), handMat);
      hd.scale.set(1.3, 0.8, 1);
      hd.position.set(-0.32 + s * 0.2, -0.3, -0.62);
      return hd;
    });
    const glowDash = kit.glow(THREE, '#b07cff', 0.3);
    glowDash.position.set(0.1, -0.3, -0.85);
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), dark);
    pillarL.position.set(-0.85, 0.2, -0.9);
    pillarL.rotation.z = 0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.85;
    pillarR.rotation.z = -0.35;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.8), dark);
    roof.position.set(0, 0.62, -0.7);
    const wipers = [-0.45, 0.2].map((x) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, -0.26, -0.95);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.62, 0.01), dark);
      blade.position.y = 0.31;
      pivot.add(blade);
      return pivot;
    });
    const phone = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.13), new THREE.MeshBasicMaterial({ color: '#e8d8ff', fog: false, transparent: true }));
    phone.position.set(0.3, -0.24, -0.72);
    phone.rotation.x = -0.6;
    const phoneGlow = kit.glow(THREE, '#d8b8ff', 0.5);
    phoneGlow.position.set(0.3, -0.22, -0.7);
    cabin.add(dash, wheel, ...hands, glowDash, pillarL, pillarR, roof, ...wipers, phone, phoneGlow);
    camera.add(cabin);
    // the open tailgate frame, for lying in the back looking out
    const gateView = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 0.1), dark);
    top.position.set(0, 0.55, -0.9);
    const bed = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.5, 0.1), dark);
    bed.position.set(0, -0.6, -0.9);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 0.1), dark);
    sideL.position.set(-1.0, 0, -0.9);
    const sideR = sideL.clone();
    sideR.position.x = 1.0;
    const lampIn = kit.glow(THREE, '#f0d8ff', 0.5);
    lampIn.position.set(0, 0.5, -0.85);
    const feet = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), handMat);
    feet.scale.set(1, 0.7, 1.6);
    feet.position.set(0.15, -0.42, -0.7);
    const feet2 = feet.clone();
    feet2.position.x = -0.12;
    gateView.add(top, bed, sideL, sideR, feet, feet2, lampIn);
    camera.add(gateView);

    const look = new THREE.Vector3();
    const SLOW = 0.45;
    return {
      scene, camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const en = f.energy ?? 1;
        const { i: ch, u } = cut(p, MARKS);
        const v = every(f, CAD[ch]).i;
        const st = t * SLOW;
        const pu = f.pu ?? 0;

        const hold = ch === 4 ? smooth(0, 0.15, u) * (1 - smooth(0.9, 1, u)) : 0;
        const dawn = ch === 9 ? smooth(0.2, 0.9, u) : 0;
        // ---- lamps throb on the beat and smear with speed
        const speed = SPD[ch];
        lamps.forEach((l, i) => {
          const hit = (i + (f.n ?? 0)) % 4 === 0 ? beat : beat * 0.4;
          l.scale.set(3, 3 + (speed * 2 + 2) * (0.6 + 0.6 * hit * en), 1);
        });
        heads.forEach((hd, i) => hd.scale.setScalar(4 * (1 + 0.3 * ((i + (f.n ?? 0)) % 4 === 0 ? beat : 0))));

        // ---- the sky: lightning on the downbeat in the climax (soft), dawn at the end
        const bolt = ch === 8 ? down * (f.n % 8 < 4 ? 1 : 0.5) : 0;
        scene.background.copy(BG).lerp(FLASH, bolt * 0.5).lerp(DAWN, dawn);
        scene.fog.color.copy(scene.background);
        hemi.intensity = 0.6 + bolt * 0.7 + dawn * 0.6;

        // ---- the SUV and its ghosts
        const zAt = (tt) => 6 - ((tt * speed) % 150);
        const tz = speed > 0 ? zAt(t) : STOP[ch];
        truck.position.set(1.8, (speed > 0 ? Math.abs(Math.sin(bar * Math.PI)) * 0.03 : 0), tz);
        truck.rotation.set(0, 0, 0);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = -t * speed * 2; });
        truck.userData.gate.rotation.x = ch === 9 || ch === 7 ? 1.2 : 0;
        const nGhost = ch === 1 ? 3 : ch === 6 ? 6 : ch === 8 ? 6 : ch === 5 ? 2 : 0;
        ghosts.forEach((g, k) => {
          g.visible = speed > 0 && k < nGhost;
          g.position.set(1.8 + (ch === 6 ? Math.sin(t * 0.8 + k) * 0.25 * k : 0), 0, zAt(t - g.userData.lag * (ch === 8 ? 0.6 : 1)));
        });

        // ---- choose the framing for this run of beats
        const pick = (n) => v % n;
        let shot = 'wide';
        if (ch === 0) shot = 'title';
        if (ch === 1) shot = ['side', 'trail', 'wheel'][pick(3)];
        if (ch === 2) shot = ['pov', 'front', 'pov', 'side'][pick(4)];
        if (ch === 3) shot = ['pov', 'phone', 'front', 'trail'][pick(4)];
        if (ch === 4) shot = ['orbit', 'close', 'drops', 'orbit'][pick(4)];
        if (ch === 5) shot = ['pov', 'overhead', 'front', 'wheel'][pick(4)];
        if (ch === 6) shot = ['overhead', 'trail', 'pov', 'side'][pick(4)];
        if (ch === 7) shot = ['dance', 'danceclose', 'low', 'dancewide'][pick(4)];
        if (ch === 8) shot = ['pov', 'trail', 'overhead', 'front', 'wheel', 'pov'][pick(6)];
        if (ch === 9) shot = u > 0.75 ? 'dawn' : ['gate', 'dawn', 'gate', 'truckclose'][pick(4)];

        const inCar = shot === 'pov' || shot === 'phone';
        cabin.visible = inCar;
        gateView.visible = shot === 'gate';
        truck.visible = !inCar && shot !== 'gate';
        me.visible = (ch === 4 || ch === 7);
        echoes.forEach((e) => { e.visible = ch === 7; });

        // wipers sweep once a beat; the hands nudge the wheel; the phone buzzes
        const sweep = Math.sin(bar * Math.PI);
        wipers.forEach((wp, k) => { wp.rotation.z = 1.25 - Math.abs(sweep) * 1.5 - k * 0.05; });
        hands.forEach((hd, k) => { hd.position.y = -0.3 + (k ? beat * 0.012 * en : 0); });
        wheel.rotation.z = Math.sin(t * 0.5) * 0.08 + (ch === 8 ? Math.sin(bar * Math.PI * 0.5) * 0.12 : 0);
        const ring = ch === 3 || ch === 2 ? (f.n % 2 === 0 ? beat : 0) : 0;
        phone.material.opacity = 0.15 + ring * 0.85;
        phoneGlow.material.opacity = ring;
        phone.position.x = 0.3 + ring * 0.006 * Math.sin(t * 80);

        // the ronin: still among the drops in 4, dancing beside the SUV in 7
        if (ch === 4) {
          me.position.set(0, 0, tz + 3.5);
          me.rotation.set(0, Math.sin(t * 0.3) * 0.6 + smooth(0, 1, u) * TAU * 0.25, 0);
          // reaching out to touch a drop, on the downbeat a little shiver
          me.position.y = Math.abs(Math.sin(bar * Math.PI)) * 0.02;
        }
        if (ch === 7) {
          me.position.set(-0.5, 0, tz + 2);
          kit.dance3d(me, bar, 0.4);
          echoes.forEach((e, k) => {
            e.position.set(-0.5, 0, tz + 2);
            kit.dance3d(e, bar - (k + 1) * 0.5, 0.4);
          });
        }
        // lying in the back: feet tapping out the beat, the dome lamp flickering
        feet.position.y = -0.42 + Math.max(0, Math.sin(bar * Math.PI)) * 0.04;
        feet2.position.y = -0.42 + Math.max(0, Math.sin(bar * Math.PI + Math.PI)) * 0.04;
        lampIn.material.opacity = 0.4 + 0.6 * beat;
        lampIn.scale.setScalar(0.5 * (1 + 0.6 * beat));

        // ---- camera
        const bob = beat * (ch === 8 ? 0.08 : 0.03) * en;
        if (shot === 'title') {
          camera.fov = 45;
          camera.position.set(-2 + u * 1.5, 1.2, 8 - u * 6);
          look.set(0, 3 - u, -20);
        } else if (shot === 'side') {
          camera.fov = 50;
          camera.position.set(-4, 1.1 + bob, tz + 4);
          look.set(1.8, 1, tz);
        } else if (shot === 'trail') {
          camera.fov = 42;
          camera.position.set(-7, 3 + bob, tz + 16);
          look.set(1.8, 1, tz + 3);
        } else if (shot === 'wheel') {
          // low behind the tail-lights, the ghosts peeling off it
          camera.fov = 42;
          camera.position.set(-1.6, 0.5 + bob * 0.5, tz - 1.5 + Math.sin(t * 0.3) * 0.5);
          look.set(1.8, 0.9, tz + 3);
        } else if (shot === 'pov' || shot === 'phone') {
          camera.fov = shot === 'phone' ? 48 : 70;
          camera.position.set(1.4, 1.5 + bob * 0.4, tz - 0.4);
          if (shot === 'phone') look.set(1.6, 0.6, tz - 2.2);
          else look.set(1.4 + Math.sin(st * 0.5) * 0.3, 1.3, tz - 20);
        } else if (shot === 'front') {
          camera.fov = 40;
          const back = 9 - (ch === 8 ? 3 : 0);
          camera.position.set(1.0, 0.7 + bob, tz - back);
          look.set(1.6, 1.3, tz);
        } else if (shot === 'overhead') {
          camera.fov = 50;
          camera.position.set(1.8 + Math.sin(t * 0.2) * 2, 15, tz + 7);
          look.set(1.8, 0, tz - 3);
        } else if (shot === 'orbit') {
          const a = t * 0.12 + v;
          camera.fov = 45;
          camera.position.set(Math.sin(a) * 6, 1.6, tz + 3.5 + Math.cos(a) * 6);
          look.set(0, 1.3, tz + 3.5);
        } else if (shot === 'close') {
          camera.fov = 35;
          camera.position.set(1.2, 1.5, tz + 5.6);
          look.set(0, 1.4, tz + 3.5);
        } else if (shot === 'drops') {
          // through the hanging drops, very close, drifting sideways
          camera.fov = 30;
          camera.position.set(-1 + u * 2, 1.4, tz + 7.5);
          look.set(0, 1.2, tz + 3.5);
        } else if (shot === 'dance' || shot === 'dancewide' || shot === 'danceclose') {
          const r = shot === 'dancewide' ? 11 : shot === 'danceclose' ? 3.2 : 6;
          const a = -0.8 + Math.sin(t * 0.15) * 0.4;
          camera.fov = shot === 'danceclose' ? 40 : 46;
          camera.position.set(-0.5 + Math.sin(a) * r, (shot === 'dancewide' ? 3 : 1.3) + bob, tz + 2 + Math.cos(a) * r);
          look.set(0.2, 1.1, tz + 1.5);
        } else if (shot === 'low') {
          // from the puddles, looking up at the dancer and the lamp above
          camera.fov = 55;
          camera.position.set(-2.8 + Math.sin(t * 0.3) * 0.5, 0.25, tz + 5.5);
          look.set(-0.3, 2.2, tz + 1.5);
        } else if (shot === 'gate') {
          camera.fov = 65;
          camera.position.set(1.8 + Math.sin(t * 0.3) * 0.08, 1.0 + Math.sin(t * 0.4) * 0.06 + bob, tz + 1.2);
          look.set(1.8 + Math.sin(t * 0.35) * 3.5, 1.6 + Math.sin(t * 0.27) * 0.8, tz + 20);
        } else if (shot === 'truckclose') {
          camera.fov = 38;
          camera.position.set(-2.2 + Math.sin(t * 0.25) * 1.2, 1.2 + bob, tz + 6 - Math.sin(t * 0.2) * 1.0);
          look.set(1.8, 1.2, tz + 2.4);
        } else {
          // dawn: high and wide, drifting back
          camera.fov = 40;
          camera.position.set(-4 - u * 2, 6 + u * 3, tz + 20 + u * 8);
          look.set(1.8, 1, tz);
        }
        // a whip on each new phrase: the camera swings in from the side
        if (ch > 0 && pu < 0.05 && !inCar && shot !== 'gate') {
          const q = 1 - pu / 0.05;
          look.x += q * q * 8;
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);

        // ---- rain: slow, stopped dead in chapter 4, harder in the climax
        const rt = st * (1 - hold) + (ch === 4 ? 40 : 0);
        const fall = ch === 8 ? 1.8 : 1;
        const len = lerp(0.9 * fall, 0.08, hold);
        for (let i = 0; i < N; i++) {
          const x = (rnd(i, 1) - 0.5) * 30, z = 12 - rnd(i, 2) * 80;
          const y = 14 - (((rnd(i, 3) * 14 + rt * 9 * fall) % 14));
          rainPos.set([x, y, z, x - 0.05, y + len, z], i * 6);
        }
        rainGeo.attributes.position.needsUpdate = true;
        rain.material.opacity = 0.55 * (1 - dawn * 0.7);
        // the rain follows the camera so there is always some around it
        rain.position.z = camera.position.z - 2;
        // splashes: a fresh ring on each beat around the camera's spot on the street
        const bf = bar % 1;
        for (let i = 0; i < SPL; i++) {
          const a = rnd(i, 7) * TAU, r = 1 + rnd(i, 8) * 9;
          splPos.set([camera.position.x + Math.cos(a) * r, 0.05 + bf * 0.25 * rnd(i, 9), camera.position.z - 4 + Math.sin(a) * r], i * 3);
        }
        splGeo.attributes.position.needsUpdate = true;
        splash.material.opacity = (1 - bf) * 0.9 * (1 - hold) * (1 - dawn);
      },
    };
  },
};
