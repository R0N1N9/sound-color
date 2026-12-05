// Instantané — joy that is already a memory.
// STYLE: a Super 8 home movie: warm stock, 18 frames a second, the gate weaving.
// STORY: one summer day by the sea, remembered, from waking in the car to the reel burning out.
//   0 dawn over the water (title)            1 waking in the back of the car, tailgate open to the sea
//   2 walking down to the water              3 photographs: a friend in the shallows, through the viewfinder
//   4 swimming out, the shore falling away   5 the friend comes alongside, stroke for stroke
//   6 from above: two wakes cross and part   7 under the surface, holding the breath
//   8 bursting up into the light (climax)    9 dancing on the sand as the sun goes (climax)
//   10 dusk, alone at the tailgate; the reel burns out
// Inside each chapter the camera cuts on the music between three or four framings;
// a phrase change whips the camera in and fires a soft burn, like a splice.
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.77, 0.87];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 4, 16];

export default {
  kind: '3d',
  look: { fg: '#fff6e6', accent: '#ffc97a', scrim: '#062a40' },
  bloom: { strength: 0.35, radius: 0.5, threshold: 0.88 },
  style: { fps: 18, overlay: 'super8', grade: 'sepia(0.35) saturate(1.3) contrast(1.08)', type: 'hand' },
  acts: [
    { at: 0.055, until: 0.125, text: 'We slept with the tailgate open, to hear the water.' },
    { at: 0.135, until: 0.215, text: 'The sea looked like it had been waiting for us.' },
    { at: 0.225, until: 0.305, text: 'I kept trying to catch the light before it moved.' },
    { at: 0.315, until: 0.395, text: 'We swam out while it was still gold.' },
    { at: 0.405, until: 0.485, text: 'For a while we matched each other, stroke for stroke.' },
    { at: 0.495, until: 0.575, text: 'Then our paths crossed, and drifted.' },
    { at: 0.585, until: 0.665, text: 'I held my breath to make it last a little longer.' },
    { at: 0.675, until: 0.765, text: 'Everything at once, and all of it gold.' },
    { at: 0.775, until: 0.865, text: 'We danced until the sand went cold.' },
    { at: 0.875, until: 0.96, text: 'Some summers last exactly one afternoon.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, clamp, cut, every } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#e9b98a');
    scene.fog = new THREE.Fog(scene.background, 30, 170);
    const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 400);
    scene.add(camera); // so the burn and the viewfinder ride with it (the player re-parents it to its rig)

    // the water: a grid that is dense near the eye and sparse at the horizon
    const geo = new THREE.PlaneGeometry(2, 2, 90, 120);
    const pos = geo.attributes.position;
    const bx = new Float32Array(pos.count), bz = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getY(i) + 1) / 2; // 0 near, 1 far
      bz[i] = 6 - u * u * 190;
      bx[i] = pos.getX(i) * (26 + u * u * 230);
    }
    const col = new Float32Array(pos.count * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const water = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    water.frustumCulled = false;
    scene.add(water);

    const sun = kit.glow(THREE, '#ffc983', 34);
    const disc = kit.glow(THREE, '#fff1d6', 11);
    sun.material.fog = disc.material.fog = false;
    scene.add(sun, disc);

    // two swimmers: the ronin (a straw hat even in the water) and the friend
    const swimmer = (hat) => {
      const g = new THREE.Group();
      const m = new THREE.MeshBasicMaterial({ color: '#2a170e' });
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), m);
      head.position.y = 0.1;
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), m);
      back.scale.set(0.9, 0.35, 1.6);
      back.position.set(0, -0.04, 0.55);
      const arm = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 6, 16, Math.PI), m);
      arm.position.z = 0.2;
      g.add(head, back, arm);
      if (hat) {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.16, 18), new THREE.MeshBasicMaterial({ color: '#c9a25e' }));
        h.position.y = 0.38;
        g.add(h);
      }
      scene.add(g);
      return { g, arm, x: 0, z: 0, hx: 0, hz: -1 };
    };
    const swimmers = [swimmer(true), swimmer(false)];
    const paths = [
      [-16, -26, 11, -9],
      [16, -28, -11, -11],
    ];

    // splashes from strokes
    const DROPS = 160;
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3));
    const dot = kit.dot(THREE);
    const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({
      color: '#f2fbff', size: 0.08, map: dot, transparent: true, depthWrite: false, fog: false,
    }));
    drops.frustumCulled = false;
    scene.add(drops);

    // underwater: light shafts and bubbles
    const shafts = [];
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(1 + rnd(i, 1) * 1.6, 16), new THREE.MeshBasicMaterial({
        color: '#c4ecff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      }));
      s.position.set((rnd(i, 2) - 0.5) * 18, -8, -4 - rnd(i, 3) * 16);
      s.rotation.z = (rnd(i, 4) - 0.5) * 0.5;
      scene.add(s);
      shafts.push(s);
    }
    const BUB = 180;
    const bubGeo = new THREE.BufferGeometry();
    bubGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BUB * 3), 3));
    const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({
      color: '#e6f8ff', size: 0.09, map: dot, transparent: true, depthWrite: false,
    }));
    bubbles.frustumCulled = false;
    scene.add(bubbles);

    // the shore, the car they live out of, and the two of them on land
    const shore = new THREE.Group();
    const sand = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), new THREE.MeshBasicMaterial({ color: '#d9b98a' }));
    sand.rotation.x = -Math.PI / 2;
    sand.position.set(0, 0.22, 33);
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(400, 3), new THREE.MeshBasicMaterial({ color: '#8a6d4c' }));
    wet.rotation.x = -Math.PI / 2;
    wet.position.set(0, 0.23, 4.4);
    const truck = kit.suv3d(THREE, { paint: 0x2a170e, glass: 0x4a3524, lights: false });
    truck.position.set(-4.2, 0.22, 9.4);
    truck.rotation.y = Math.PI; // nose inland, tailgate to the sea
    const lamp = kit.glow(THREE, '#ffcf8a', 2.2); // a lantern hung in the open tailgate
    lamp.position.set(-4.2, 1.75, 6.9);
    shore.add(sand, wet, truck, lamp);
    const prints = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const fp = new THREE.Mesh(new THREE.CircleGeometry(0.11, 8), new THREE.MeshBasicMaterial({ color: '#a9895e' }));
      fp.rotation.x = -Math.PI / 2;
      fp.scale.y = 1.8;
      prints.add(fp);
    }
    shore.add(prints);
    scene.add(shore);
    const figure = kit.walker3d(THREE, 0x2a170e);
    kit.shoot3d(THREE, figure, 0); // builds the camera once; shown only when taking pictures
    const friend = kit.walker3d(THREE, 0x4a2516);
    friend.children[0].visible = false; // bare-headed, so the ronin is always the one in the hat
    friend.scale.setScalar(0.94);
    // your own feet, for the first-person shots on the sand
    const feetMat = new THREE.MeshBasicMaterial({ color: '#2a170e' });
    const feet = [-1, 1].map(() => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.3), feetMat);
      scene.add(m);
      return m;
    });
    scene.add(figure, friend);

    // things that ride on the lens: the burn of the film, and a viewfinder
    const burn = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({
      color: '#fff3dc', transparent: true, depthTest: false, opacity: 0, fog: false,
    }));
    burn.position.z = -0.5;
    burn.renderOrder = 998;
    camera.add(burn);
    const finder = new THREE.Group();
    const finderMat = new THREE.MeshBasicMaterial({ color: '#140b06', transparent: true, opacity: 0.86, depthTest: false, fog: false });
    const markMat = new THREE.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: 0.7, depthTest: false, fog: false });
    const HW = 0.3, HH = 0.18;
    for (const [w, h, x, y, m] of [
      [4, 1, 0, HH + 0.5, finderMat], [4, 1, 0, -HH - 0.5, finderMat], [1, 4, -HW - 0.5, 0, finderMat], [1, 4, HW + 0.5, 0, finderMat],
      [0.05, 0.003, 0, 0, markMat], [0.003, 0.05, 0, 0, markMat],
      [0.06, 0.004, -HW + 0.04, HH - 0.01, markMat], [0.004, 0.06, -HW + 0.012, HH - 0.03, markMat],
      [0.06, 0.004, HW - 0.04, -HH + 0.01, markMat], [0.004, 0.06, HW - 0.012, -HH + 0.03, markMat],
    ]) {
      const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      b.position.set(x, y, 0);
      b.renderOrder = 997;
      finder.add(b);
    }
    const rec = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), new THREE.MeshBasicMaterial({ color: '#e0352b', depthTest: false, transparent: true }));
    rec.position.set(HW - 0.03, HH - 0.03, 0);
    rec.renderOrder = 997;
    finder.add(rec);
    finder.position.z = -0.5;
    camera.add(finder);

    const C = {
      deep: new THREE.Color('#05324e'), mid: new THREE.Color('#0f6f8f'), crest: new THREE.Color('#62c6d0'),
      gold: new THREE.Color('#ffd79a'), foam: new THREE.Color('#f4fbff'), below: new THREE.Color('#8fe0ee'),
      dawn: new THREE.Color('#d9a477'), night: new THREE.Color('#3a1c2c'), ember: new THREE.Color('#c9653f'), dusk: new THREE.Color('#e08a4c'), sea: new THREE.Color('#064a62'),
    };
    const c = new THREE.Color();
    const SKY = [0, 0.05, 0.12, 0.2, 0.3, 0.38, 0.45, 0.5, 0.6, 0.85, 1];
    // which framings each chapter cuts between
    const VIEWS = [
      ['horizon', 'sunclose'],
      ['campwide', 'tailgate', 'campclose', 'sunclose'],
      ['shoulder', 'feet', 'side', 'fromwater'],
      ['photowide', 'finder', 'photoclose', 'overfriend'],
      ['swimfp', 'swimside', 'swimback', 'swimhigh'],
      ['pairfp', 'pairfront', 'friendside', 'swimhigh'],
      ['top', 'oblique', 'level'],
      ['up', 'silhouette', 'bubbles', 'down'],
      ['burst', 'pairfront', 'upclimax', 'sunclose'],
      ['dancewide', 'danceclose', 'dancefeet', 'dancesun'],
      ['duskwide', 'tailgate', 'campclose'],
    ];

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, bpm } = f;
        const px = f.px || 0, py = f.py || 0;
        const en = 0.6 + 0.6 * (f.energy ?? 0.7);
        const { i: ch, u } = cut(p, MARKS);
        const cad = CAD[ch];
        const E = every(f, cad);
        const b = f.bar - E.i * cad; // beats since the last cut
        const list = VIEWS[ch];
        const view = list[(E.i + ch) % list.length];
        const climax = ch === 8 || ch === 9;
        const down = f.down ?? 0;

        const under = view === 'up' || view === 'silhouette' || view === 'bubbles' || view === 'down' || view === 'upclimax';
        const onShore = ch <= 3 || ch >= 9;
        const crossing = ch === 6 ? 1 : 0;
        const dusk = ch >= 9 ? (ch === 10 ? 1 : 0.5) : 0;
        const swim = ch === 4 || ch === 5 || ch === 8 ? 1 : 0;
        const dist = t * 2.4 * swim;

        // swimmers: where they are, and which way they face
        const stroke = Math.sin(bar * Math.PI) * 0.05;
        swimmers.forEach((s, k) => {
          const [x0, z0, x1, z1] = paths[k];
          if (ch === 7) {
            // overhead, shapes against the light
            s.x = lerp(-4, 4, (u * 3 + k * 0.4) % 1) + k * 1.2;
            s.z = -7 - k * 1.5;
            s.hx = 1;
            s.hz = 0;
          } else if (ch === 6) {
            const q = clamp(0.08 + u * 0.9);
            s.x = lerp(x0, x1, q);
            s.z = lerp(z0, z1, q);
            const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz);
            s.hx = dx / l;
            s.hz = dz / l;
          } else if (k === 0) {
            s.x = 0;
            s.z = 2.2;
            s.hx = 0;
            s.hz = -1;
          } else {
            // the friend: arrives alongside in chapter 5, close all through the climax
            s.x = ch === 5 ? lerp(8, 1.7, smooth(0, 0.3, u)) + Math.sin(t * 0.7) * 0.2 : 1.7 + Math.sin(t * 1.1) * 0.25;
            s.z = 2.0 + Math.sin(t * 0.9) * 0.3;
            s.hx = 0;
            s.hz = -1;
          }
          const fp = view === 'swimfp' || view === 'pairfp' || view === 'burst';
          s.g.visible = !onShore && (ch === 6 || ch === 7 || (k === 0 ? !fp : ch !== 4));
          s.g.position.set(s.x, Math.sin(t * 2 + k) * 0.05 + stroke * (k ? -1 : 1) + (ch === 8 ? beat * 0.12 * en : 0), s.z);
          s.g.rotation.y = Math.atan2(-s.hx, -s.hz);
          s.arm.rotation.z = bar * Math.PI + k;
        });

        // the sea
        const k7 = Math.floor(t * 7);
        const glintCut = 0.86 - 0.12 * beat * en;
        for (let i = 0; i < pos.count; i++) {
          const x = bx[i], z = bz[i], zz = z - dist;
          let h = 0.22 * Math.sin(x * 0.35 + zz * 0.5 + t * 1.1)
            + 0.14 * Math.sin(-x * 0.6 + zz * 0.9 + t * 1.7)
            + 0.07 * Math.sin(x * 1.3 + zz * 1.6 + t * 2.3);
          let wake = 0;
          if (crossing > 0 && z > -70) {
            for (const s of swimmers) {
              const rx = x - s.x, rz = z - s.z;
              const d = -(rx * s.hx + rz * s.hz);
              if (d <= 0) continue;
              const lat = Math.abs(rx * -s.hz + rz * s.hx);
              wake += 0.32 * Math.exp(-d * 0.07) * Math.exp(-Math.pow(lat - d * 0.36, 2) / 0.3) * (0.6 + 0.4 * Math.sin(d * 2.4 - t * 4));
            }
            h += wake;
          }
          pos.setXYZ(i, x, h, z);

          const kk = clamp((h + 0.35) / 0.7);
          c.copy(C.deep).lerp(C.mid, clamp(kk * 2)).lerp(C.crest, clamp(kk * 2 - 1));
          const band = Math.exp(-Math.pow(x / (2 + -z * 0.16), 2));
          c.lerp(C.gold, band * (0.3 + (climax ? 0.2 : 0)) * (under ? 0 : 1));
          if (band > 0.15 && kk > 0.55 && rnd(i, k7) > glintCut) c.lerp(C.gold, band * 0.9);
          c.lerp(C.foam, clamp(wake * 3));
          if (under) c.lerp(C.below, 0.65);
          if (dusk) c.lerp(C.night, 0.45 * dusk);
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
        }
        pos.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;

        // sky and sun
        scene.background.copy(C.dawn).lerp(C.dusk, SKY[ch] + u * 0.05);
        if (dusk) scene.background.lerp(C.ember, 0.4 + 0.3 * dusk);
        if (under || crossing) scene.background.copy(C.sea);
        scene.fog.near = under ? 3 : 30;
        scene.fog.far = under ? 34 : 170;
        const sunY = [lerp(1, 3, u), lerp(3, 4.5, u), 6, 8, 10, 11, 11, 11, 10, lerp(5, 2.5, u), lerp(2.2, 0.6, u)][ch];
        sun.position.set(0, sunY, -185);
        disc.position.set(0, sunY, -184);
        sun.material.opacity = 0.5 + (0.2 + (climax ? 0.25 : 0)) * beat * en;
        sun.scale.setScalar(34 * (1 + 0.08 * down * en));
        disc.material.opacity = 1;
        sun.visible = disc.visible = !crossing && !under;

        // the shore: it falls away behind you as you swim out
        shore.visible = onShore || view === 'swimback' || view === 'swimhigh';
        shore.position.z = onShore ? 0 : ch === 4 ? 2 + u * 30 : 40;
        truck.userData.gate.rotation.x = ch === 2 || ch === 3 ? 0 : 1.2; // open for camp, shut while out
        lamp.visible = ch === 1 || ch >= 9;
        lamp.material.opacity = 0.55 + 0.35 * beat * en;

        // the ronin on land
        figure.visible = onShore;
        friend.visible = ch === 3 || ch === 9;
        figure.rotation.set(0, 0, 0);
        figure.scale.set(1, 1, 1);
        figure.userData.cam.visible = ch === 3;
        friend.rotation.set(0, 0, 0);
        let fx = -4.2, fz = 6.6, fy = 0.22;
        const step = Math.abs(Math.sin(bar * Math.PI)); // one step on each beat
        if (ch === 0 || ch === 1 || ch === 10) {
          // sitting on the bumper under the open tailgate, nodding along
          figure.scale.set(1, 0.72, 1);
          fy = 0.5;
          figure.rotation.x = -0.06 * beat * en;
          figure.rotation.y = ch === 10 ? Math.sin(t * 0.3) * 0.3 : 0;
        } else if (ch === 2) {
          // from the car down to the water and along the edge, a step on every beat
          fx = lerp(-4.2, 3, u);
          fz = lerp(6.4, 4.9, smooth(0, 0.35, u));
          fy = 0.22 + step * 0.06;
          figure.rotation.z = Math.sin(bar * Math.PI) * 0.05;
          figure.rotation.y = -Math.PI / 2 + 0.3 * (1 - smooth(0, 0.35, u));
        } else if (ch === 3) {
          fx = 0.6;
          fz = 5.2;
          figure.rotation.y = Math.atan2(0.6, 4.7);
          // the flash fires on each downbeat; between frames a small hunt for the shot
          figure.rotation.y += Math.sin(t * 0.8) * 0.06;
          kit.shoot3d(THREE, figure, bar);
          friend.position.set(0 + Math.sin(t * 0.4) * 0.4, -0.35 + step * 0.12 * en, 0.5);
          friend.rotation.z = Math.sin(bar * Math.PI) * 0.12; // splashing about for the camera
          friend.rotation.y = Math.PI + Math.sin(t * 0.5) * 0.4;
        } else if (ch === 9) {
          fx = -1.8;
          fz = 6.0;
          friend.position.set(-0.1, 0.22, 6.5);
          kit.dance3d(friend, bar + 4, 0.6);
        }
        figure.position.set(fx, fy, fz);
        if (ch === 9) kit.dance3d(figure, bar, -0.4);
        figure.visible = onShore && !['tailgate', 'finder', 'feet', 'dancefeet'].includes(view);

        // footprints trail behind on the walk; at dusk the day's prints lead back to the car
        prints.visible = ch === 2 || ch >= 9;
        prints.children.forEach((pr, k) => {
          if (ch === 2) {
            const back = (k + 1 + (bar % 2) * 0.5) * 0.45;
            pr.position.set(fx - back, 0.235, fz + 0.1 + (k % 2) * 0.22);
            pr.visible = fx - back > -4.2;
          } else {
            pr.position.set(lerp(-4.0, 1.5, k / 11) + (k % 2) * 0.2, 0.235, lerp(6.4, 4.8, k / 11));
            pr.visible = true;
          }
        });

        // first-person feet, stepping on the beat
        const fpFeet = view === 'feet' || view === 'dancefeet';
        feet.forEach((m, k) => {
          m.visible = fpFeet;
          const lift = k === Math.floor(bar) % 2 ? step : 0;
          m.position.set(fx + (k ? 0.13 : -0.13), 0.26 + lift * 0.12 * en, fz - 0.6 - lift * 0.12);
          m.rotation.y = (k ? -0.1 : 0.1) + (view === 'dancefeet' ? Math.sin(bar * Math.PI + k) * 0.4 : 0);
        });

        // splashes: alternating arms on each beat, both swimmers in the climax
        const dp = dropGeo.attributes.position.array;
        const side = Math.floor(bar) % 2 ? 1 : -1;
        const age = (bar % 1) * (60 / bpm);
        const splashing = (swim && !under) || ch === 3;
        for (let j = 0; j < DROPS; j++) {
          const who = ch === 8 && j % 2 ? 1 : 0;
          const ox = ch === 3 ? friend.position.x : swimmers[who].x, oz = ch === 3 ? 0.6 : swimmers[who].z - 0.4;
          const power = (ch === 8 ? 1.5 : 1) * en;
          const vx = side * (0.2 + rnd(j, 1) * 0.9), vy = (1 + rnd(j, 2) * 1.8) * power, vz = -rnd(j, 3) * 1.6;
          const y = 0.02 + vy * age - 4.9 * age * age;
          const ok = splashing && y > -0.1 && (ch !== 3 || j < 50);
          dp[j * 3] = ok ? ox + side * 0.6 + vx * age : 0;
          dp[j * 3 + 1] = ok ? y : -50;
          dp[j * 3 + 2] = ok ? oz + vz * age : 0;
        }
        dropGeo.attributes.position.needsUpdate = true;

        shafts.forEach((s, i) => { s.material.opacity = under ? 0.08 + 0.05 * Math.sin(t * 0.7 + i * 1.7) + 0.06 * beat * en : 0; });
        const bp = bubGeo.attributes.position.array;
        for (let j = 0; j < BUB; j++) {
          // a breath let go on every downbeat rises in a burst
          const puff = j < 40 ? ((bar % 4) / 4) * 6 : 0;
          bp[j * 3] = (rnd(j, 1) - 0.5) * (j < 40 ? 1.2 : 14) + Math.sin(t * 2 + j) * 0.1;
          bp[j * 3 + 1] = under ? (j < 40 ? -4 + puff + rnd(j, 5) * 0.6 : -9 + ((rnd(j, 2) + t * (0.08 + rnd(j, 3) * 0.1)) % 1) * 9) : -50;
          bp[j * 3 + 2] = j < 40 ? -2.5 - rnd(j, 4) * 1.2 : -1 - rnd(j, 4) * 16;
        }
        bubGeo.attributes.position.needsUpdate = true;

        // the camera
        const sway = Math.sin(t * 0.9) * 0.08, lift = Math.sin(t * 1.4) * 0.05;
        const hop = 0.03 * beat * en * (climax ? 2 : 1);
        let fov = 56;
        const at = (x, y, z, tx, ty, tz, fv) => {
          camera.position.set(x, y, z);
          camera.lookAt(tx, ty, tz);
          fov = fv;
        };
        camera.up.set(0, 1, 0);
        const sy = swimmers[1];
        switch (view) {
          case 'horizon': at(px * 0.6 + Math.sin(t * 0.2) * 0.5, 0.7 + lift, 4, 0, 1.2, -40, 62); break;
          case 'sunclose': at(sway, 0.8 + lift, 4, 0, sunY, -185, 18 + 3 * Math.sin(t * 0.3)); break;
          case 'campwide': at(3 + sway, 1.3 + lift, -1.5 + b * 0.04, -4.2, 1.2, 7.5, 50); break;
          case 'tailgate': at(-4.2 + sway * 0.3, 1.45 + hop, 8.6 - b * 0.04, -4.2 + Math.sin(t * 0.4) * 3, 1.2, -30, 70); break;
          case 'campclose': at(-1.4 + sway * 0.4, 1.15 + lift, 5.4 - b * 0.03, -4.2, 1.05, 6.6, 38); break;
          case 'shoulder': at(fx + 1.4 + sway, 1.75 + lift, fz + 4.8, fx - 0.3, 1.2, -30, 56); break;
          case 'feet': at(fx, 1.5 + step * 0.05, fz + 0.1, fx + 0.5, 0.2, fz - 1.3, 70); break;
          case 'side': at(fx + 0.6, 1.1 + lift, fz + 4.2, fx, 1.0, fz, 48); break;
          case 'fromwater': at(fx + 3, 0.6 + lift, -2, fx, 1.0, fz + 1, 44); break;
          case 'photowide': at(6 + sway, 1.4 + lift, 3.5, 0.2, 1, 3, 50); break;
          case 'finder': at(0.6, 1.55 + lift * 0.4, 5.0, friend.position.x + Math.sin(t * 0.8) * 0.15, 1.0, 0.5, 50); break;
          case 'photoclose': at(2.3 + sway * 0.3, 1.25 + lift, 2.7, 0.6, 1.4, 5.2, 40); break;
          case 'overfriend': at(-0.4 + sway * 0.3, 1.6 + lift, -0.8, 0.6, 1.3, 5.2, 46); break;
          case 'swimfp': at(px * 0.6, 0.5 + Math.sin(t * 1.3) * 0.06 + hop, 2.6, px * 6, 0.6 - py * 1.5, -40, 62); break;
          case 'swimside': at(2.4 + sway * 0.3, 0.45 + lift, 2.3, 0, 0.1, 2.0, 45); break;
          case 'swimback': at(0.3 + sway, 0.8 + lift, -3, 0, 0.3, 6, 50); break;
          case 'swimhigh': at(Math.sin(t * 0.2) * 2, 8 + lift, 10, 0.8, 0, -3, 50); break;
          case 'pairfp': at(px * 0.6, 0.5 + Math.sin(t * 1.3) * 0.06 + hop, 2.6, 4 * smooth(0, 0.6, b / cad), 0.5, -30, 62); break;
          case 'pairfront': at(0.85 + sway, 0.7 + lift + hop, -2.6 + b * 0.05, 0.85, 0.2, 2.1, 48); break;
          case 'friendside': at(sy.x + 2.1 + sway * 0.3, 0.45 + lift, sy.z + 1.1, sy.x - 0.6, 0.15, sy.z - 0.2, 44); break;
          case 'top':
            camera.up.set(0, 0, -1);
            at(Math.sin(t * 0.5) * 0.3, 15 + u * 3, -18.5, 0, 0, -18.5, 56);
            break;
          case 'oblique': at(-20 + b * 0.3, 9 + lift, -4, 0, 0, -18, 50); break;
          case 'level': at(6 + sway, 0.5 + lift, -9, 0, 0.1, -20, 50); break;
          case 'up': at(px * 0.6, -3.6 + Math.sin(t * 0.6) * 0.2, 4, px * 6 + Math.sin(t * 0.3) * 2, 1.6, -12, 62); break;
          case 'silhouette': at(-2.5 + b * 0.08, -1.5 + lift, -5.5, 0.5, -0.1, -7.6, 56); break;
          case 'bubbles': at(sway, -3.2, 0.2, 0, -1.5, -3, 38); break;
          case 'down': at(0, -1 + lift, -5, sway * 4, -12, -10, 62); break;
          case 'burst': {
            // coming up through the surface on the cut, into spray and light
            const rise = smooth(0, 0.7, b);
            at(px * 0.6, lerp(-0.7, 0.55, rise) + hop, 2.6, 1.2 * Math.sin(t * 0.7), lerp(1.5, 0.7, rise), -30, 66);
            break;
          }
          case 'upclimax': at(0.8 + sway, -3 + lift, 4.5, 0.8, 0.5, 1, 62); break;
          case 'dancewide': at(3 + sway, 1.3 + lift + hop, -0.5, -1.8, 1.1, 6.5, 48); break;
          case 'danceclose': at(-2.4 + sway * 0.5, 1.4 + lift, 3.4, -1.6, 1.2, 6.0, 40); break;
          case 'dancefeet': at(fx, 1.55 + hop * 2, fz, -1.2, 0.3, 4.6, 72); break;
          case 'dancesun': at(-1.3 + sway, 0.9 + lift, 11, -1.3, 1.2, -100, 34); break;
          case 'duskwide': at(2.5 + sway, 1.4 + lift, lerp(-1, -3, u), -4.2, 1.2, 7.5, 48); break;
          default: at(0, 1, 4, 0, 1, -30, 56);
        }
        // the edit: each cut punches in and settles; a phrase change whips the camera across
        const sincePh = f.bar % 16;
        camera.rotateY(0.32 * Math.exp(-5 * sincePh) * (f.ph % 2 ? 1 : -1));
        camera.rotateZ(climax ? Math.sin(bar * Math.PI) * 0.015 * en : 0);
        camera.fov = fov * (1 - 0.07 * Math.exp(-3 * b) * en);
        camera.updateProjectionMatrix();

        finder.visible = view === 'finder';
        rec.visible = Math.floor(t * 2) % 2 === 0;
        // the shutter in the viewfinder; the reel's soft splice-burn on phrase changes; the end burns out
        let br = 0.28 * Math.exp(-4 * sincePh);
        if (view === 'finder') br = Math.max(br, 0.35 * Math.exp(-6 * (bar % 4)));
        if (ch === 0) br = Math.max(br, 0.85 * (1 - smooth(0, 0.25, u)));
        if (ch === 10) br = Math.max(br, 0.82 * smooth(0.6, 0.98, u));
        burn.material.opacity = br;
      },
    };
  },
};
