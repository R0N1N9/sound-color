// Miami (Original Mix) — Jasper Byrne. Restless late-night motion: neon, heat, a city that
// will not sleep, and the pull to keep driving until the sky changes.
// STYLE: 80s airbrush neon: soft sprayed gradients, glowing tube outlines, haze.
// STORY: three in the morning on the strip. The ronin cruises, floors it, stops under a
// buzzing sign to dance, photographs the neon, then drives until the city runs out of road
// and dances on the shore in their own headlights. They watch the dark go pink, and go home.
//   0 a buzzing sign, palms (title)          1 cruising the strip
//   2 first person: wheel, hands, neon road  3 the strip at speed
//   4 parked under the sign, stepping out     5 dancing under the sign
//   6 photographing the neon                  7 flooring it, the city a tunnel of light
//   8 dancing on the shore in the headlights (climax)
//   9 sitting at the tailgate, moon on water 10 the dark goes pink; driving home
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.4, 0.49, 0.58, 0.67, 0.79, 0.9];
const HEAT = [0.35, 0.45, 0.55, 0.65, 0.5, 0.7, 0.65, 0.85, 1, 0.55, 0.4];
const RUN = [16, 16, 8, 8, 16, 8, 8, 4, 4, 8, 16];
const FRAMES = [
  ['sign', 'sign'],
  ['side', 'chase', 'top'],
  ['pov', 'side', 'pov', 'hands'],
  ['low', 'side', 'chase', 'top'],
  ['park', 'close', 'signs'],
  ['dance', 'close', 'feet', 'low'],
  ['shooter', 'finder', 'reverse'],
  ['pov', 'chase', 'side', 'top'],
  ['beams', 'close', 'feet', 'low', 'wide'],
  ['sea', 'sit', 'gate'],
  ['dawn', 'side', 'pov'],
];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

// a hand, palm down, fingers forward along -z; curl bends the fingers under
function hand(THREE, mat, curl = 0.6, side = 1) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.028, 0.085), mat);
  g.add(palm);
  for (let n = 0; n < 4; n++) {
    const len = [0.05, 0.058, 0.055, 0.044][n];
    const k = new THREE.Group();
    k.position.set((n - 1.5) * 0.019 * side, 0, -0.042);
    k.rotation.x = -curl;
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.017, len * 0.55), mat);
    a.position.z = -len * 0.27;
    const j = new THREE.Group();
    j.position.z = -len * 0.55;
    j.rotation.x = -curl * 1.2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.016, len * 0.5), mat);
    b.position.z = -len * 0.24;
    j.add(b);
    k.add(a, j);
    g.add(k);
  }
  const th = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.05), mat);
  th.position.set(-0.048 * side, -0.006, -0.015);
  th.rotation.y = 0.7 * side;
  g.add(th);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.18, 10), mat);
  wrist.rotation.x = Math.PI / 2;
  wrist.position.z = 0.12;
  g.add(wrist);
  return g;
}

// two legs from the shin down, feet along -z: what you see looking down
function legs(THREE, mat, trim) {
  const g = new THREE.Group();
  g.userData.feet = [-1, 1].map((d) => {
    const leg = new THREE.Group();
    leg.position.x = d * 0.13;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.065, 0.85, 12, 1, true), mat);
    shin.position.set(0, 0.45, 0.275);
    shin.rotation.x = 0.7;
    const shoe = new THREE.Group();
    shoe.position.set(0, 0.05, 0.04);
    shoe.scale.setScalar(1.5);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.26), mat);
    sole.position.z = -0.1;
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), mat);
    toe.scale.set(1, 0.7, 1.2);
    toe.position.set(0, -0.005, -0.24);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.015, 0.2), trim);
    stripe.position.set(0, -0.03, -0.12);
    shoe.add(sole, toe, stripe);
    leg.add(shin, shoe);
    g.add(leg);
    return { leg, shoe, d };
  });
  return g;
}

export default {
  kind: '3d',
  look: { fg: '#ffe6f6', accent: '#ff3fa8', scrim: '#14061a' },
  style: { overlay: 'grain', grade: 'saturate(1.3) blur(0.5px)', type: 'sans', kick: 0.5 },
  bloom: { strength: 0.8, radius: 0.7, threshold: 0.45 },
  acts: [
    act(1, 'Three in the morning and still driving.'),
    act(2, 'Every street lit like it is the only one.'),
    act(3, 'Faster. The signs blur into one long colour.'),
    act(4, 'Stop where the buzzing is loudest.'),
    act(5, 'Nobody watching. Move.'),
    act(6, 'Keep one frame of it, for later.'),
    act(7, 'Back in. Foot down. Chase it.'),
    act(8, 'Then the city runs out of road, and you dance anyway.'),
    act(9, 'Quiet water. Heart still going.'),
    act(10, 'Watch the dark go pink. Then go home.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#2a0f3a', 30, 180);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 1200);

    // the sky, sprayed on: deep violet to hot pink at the horizon
    const skyGeo = new THREE.SphereGeometry(600, 32, 16);
    const col = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const TOP = new THREE.Color('#100822'), LOW = new THREE.Color('#e0408a'), DAWN = new THREE.Color('#ffb0a0'), c = new THREE.Color(), lowNow = new THREE.Color();
    let painted = -1;
    const paintSky = (dawn) => {
      if (Math.abs(dawn - painted) < 0.01) return;
      painted = dawn;
      lowNow.copy(LOW).lerp(DAWN, dawn);
      const pos = skyGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) / 600;
        c.copy(TOP).lerp(lowNow, Math.pow(1 - Math.max(0, y), 3 - dawn));
        col.set([c.r, c.g, c.b], i * 3);
      }
      skyGeo.attributes.color.needsUpdate = true;
    };
    paintSky(0);
    const moon = kit.glow(THREE, '#ffd0ea', 60);
    moon.position.set(-80, 70, -300);
    moon.material.fog = false;
    scene.add(moon);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({ color: '#0c0614' }));
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 800), new THREE.MeshBasicMaterial({ color: '#160b22' }));
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    scene.add(road);
    const edges = [-4.5, 4.5].map((x) => {
      const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 800), new THREE.MeshBasicMaterial({ color: '#ff3fa8' }));
      edge.rotation.x = -Math.PI / 2;
      edge.position.set(x, 0.02, 0);
      scene.add(edge);
      return edge;
    });
    // centre dashes, recycled as the car moves
    const dashes = [];
    for (let i = 0; i < 30; i++) {
      const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 2), new THREE.MeshBasicMaterial({ color: '#ffe04a' }));
      d.rotation.x = -Math.PI / 2;
      d.userData.base = i * 6;
      dashes.push(d);
      scene.add(d);
    }

    // the strip: palms and signs on a loop that slides past while driving
    const L = 180, strip = [];
    const dark = new THREE.MeshBasicMaterial({ color: '#07030c' });
    const neon = ['#ff3fa8', '#3ff0ff', '#ffe04a', '#b05cff'];
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, g = new THREE.Group();
      if (i % 3) {
        const tall = 6 + rnd(i, 1) * 4;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, tall, 6), dark);
        trunk.position.y = tall / 2;
        g.add(trunk);
        const tube = new THREE.LineBasicMaterial({ color: neon[i % 4] });
        for (let f = 0; f < 7; f++) {
          const a = (f / 7) * TAU, pts = [];
          for (let s = 0; s <= 6; s++) pts.push(new THREE.Vector3(Math.cos(a) * s * 0.5, tall - (s * s) * 0.06, Math.sin(a) * s * 0.5));
          g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), tube));
        }
        g.userData.tube = tube;
        g.position.x = side * (7 + rnd(i, 2) * 3);
      } else {
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 0.2), dark);
        pole.position.y = 2.5;
        const color = neon[(i / 3) % 4 | 0];
        const panel = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 0.2), new THREE.MeshBasicMaterial({ color }));
        panel.position.y = 5.4;
        const halo = kit.glow(THREE, color, 6);
        halo.position.y = 5.4;
        g.add(pole, panel, halo);
        g.userData.panel = panel;
        g.position.x = side * 7;
      }
      g.userData.base = (i / 26) * L;
      g.userData.i = i;
      strip.push(g);
      scene.add(g);
    }

    // the arcade: a low building, a sign in the ronin's own words
    const arcade = new THREE.Group();
    const front = new THREE.Mesh(new THREE.BoxGeometry(12, 5, 6), new THREE.MeshBasicMaterial({ color: '#1a0c26' }));
    front.position.y = 2.5;
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 128;
    const sx = sc.getContext('2d');
    sx.fillStyle = '#000';
    sx.fillRect(0, 0, 512, 128);
    sx.font = 'italic 700 86px Georgia, serif';
    sx.textAlign = 'center';
    sx.fillStyle = '#ff5ab8';
    sx.fillText('open late', 256, 92);
    const signTex = new THREE.CanvasTexture(sc);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: signTex, blending: THREE.AdditiveBlending, transparent: true }));
    sign.position.set(0, 6.2, 3.05);
    const signGlow = kit.glow(THREE, '#ff3fa8', 14);
    signGlow.position.set(0, 6.2, 3.3);
    // a pavement of tiles under the sign that light on the beat
    const tiles = [];
    for (let i = 0; i < 24; i++) {
      const tl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ color: neon[i % 4], transparent: true, opacity: 0.2 }));
      tl.rotation.x = -Math.PI / 2;
      tl.position.set(((i % 6) - 2.5) * 1.5, 0.03, 4 + Math.floor(i / 6) * 1.5);
      tiles.push(tl);
      arcade.add(tl);
    }
    arcade.add(front, sign, signGlow);
    arcade.position.set(-11, 0, -20);
    arcade.rotation.y = Math.PI / 2;
    scene.add(arcade);

    // the sea at the end of the road
    const sea = new THREE.Group();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), new THREE.MeshBasicMaterial({ color: '#341660' }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.03, -230);
    sea.add(water);
    const glints = [];
    for (let i = 0; i < 40; i++) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(2 + rnd(i, 3) * 4, 0.15), new THREE.MeshBasicMaterial({ color: '#ffb0dc', transparent: true }));
      g.rotation.x = -Math.PI / 2;
      g.position.set(-40 + (rnd(i, 4) - 0.5) * 30, 0.05, -34 - i * 6);
      glints.push(g);
      sea.add(g);
    }
    scene.add(sea);

    const suv = kit.suv3d(THREE, { paint: 0x1a0e2a, glass: 0x3a1a4a });
    scene.add(suv);
    // headlight beams for the shore, soft cones that breathe with the beat
    const beamMat = new THREE.MeshBasicMaterial({ color: '#fff2cc', transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beams = [-0.66, 0.66].map((x) => {
      const b = new THREE.Mesh(new THREE.ConeGeometry(2.2, 14, 20, 1, true), beamMat);
      b.rotation.x = -Math.PI / 2;
      b.position.set(x, 1, -2.4 - 7);
      suv.add(b);
      return b;
    });
    // the ronin: bright neon pink, a cyan halo behind so the shape always reads
    const me = kit.walker3d(THREE, 0xff7ac8);
    me.scale.setScalar(1.12);
    scene.add(me);
    const rim = kit.glow(THREE, '#3ff0ff', 4.5);
    rim.material.opacity = 0.6;
    scene.add(rim);

    // first person, the cab: dash, wheel, two gripping hands, the gauges glowing cyan
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.6), new THREE.MeshBasicMaterial({ color: '#0a0510' }));
    dash.position.set(0, -0.46, -0.9);
    const gauges = [-0.12, 0.02].map((x) => {
      const gg = new THREE.Mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshBasicMaterial({ color: '#3ff0ff' }));
      gg.position.set(x - 0.05, -0.27, -0.64);
      gg.rotation.x = -0.6;
      cab.add(gg);
      return gg;
    });
    const wheel = new THREE.Group();
    wheel.position.set(-0.05, -0.33, -0.55);
    wheel.rotation.x = -0.5;
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 10, 40), new THREE.MeshBasicMaterial({ color: '#3a1a48' })));
    const skin = new THREE.MeshBasicMaterial({ color: '#b05a9a' });
    const hands = [-1, 1].map((s) => {
      const hd = hand(THREE, skin, 0.9, s);
      hd.position.set(s * 0.25, 0.03, 0.01);
      hd.rotation.set(Math.PI / 2 - 0.2, 0, -s * 0.5);
      wheel.add(hd);
      return hd;
    });
    for (const s of [-1, 1]) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: '#05020a' }));
      pl.position.set(s * 0.95, 0.05, -0.9);
      pl.rotation.z = s * 0.35;
      cab.add(pl);
    }
    cab.add(dash, wheel);
    camera.add(cab);
    // first person, looking down: the ronin's own feet on the pavement
    const feet = legs(THREE, new THREE.MeshBasicMaterial({ color: '#6a2a78' }), new THREE.MeshBasicMaterial({ color: '#3ff0ff' }));
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: kit.dot(THREE), color: '#ff3fa8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.04, -0.3);
    feet.add(pool);
    scene.add(feet);
    // through the viewfinder: four corner brackets and a focus square
    const finder = new THREE.Group();
    const lineMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, depthTest: false });
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), lineMat);
      a.position.set(x * 0.19, y * 0.105, 0);
      a.position.x -= x * 0.03;
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), lineMat);
      b.position.set(x * 0.19, y * 0.105 - y * 0.03, 0);
      finder.add(a, b);
    }
    const focus = new THREE.Mesh(new THREE.RingGeometry(0.025, 0.028, 4, 1), lineMat);
    focus.rotation.z = Math.PI / 4;
    finder.add(focus);
    finder.position.z = -0.3;
    finder.renderOrder = 998;
    camera.add(finder);
    // a veil in front of the lens, for flashes
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ff9ad0', transparent: true, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.25;
    veil.renderOrder = 999;
    camera.add(veil);
    scene.add(camera);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), dir = new THREE.Vector3();
    const SHORE = new THREE.Vector3(0, 0, -6); // where the car stops at the end of the road
    return {
      scene, camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const down = f.down ?? 0, energy = f.energy ?? 0.7, bpm = f.bpm ?? 95.5, len = f.len ?? 271;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * energy);
        const run = every(f, RUN[ch]);
        const startBeat = (MARKS[ch] * len * bpm) / 60;
        const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
        const view = FRAMES[ch][li % FRAMES[ch].length];
        const chBeats = Math.max(0, bar - startBeat), chSec = (chBeats * 60) / bpm;
        const bob = bounce(f);

        const driving = ch === 1 || ch === 2 || ch === 3 || ch === 7 || ch === 10;
        const speed = ch === 7 ? 44 : ch === 3 ? 34 : 18;
        const dist = driving ? t * speed : 0;
        const onStrip = ch <= 7;
        const shift = Math.floor(bar / 4); // the neon palette steps round on every bar

        arcade.visible = ch === 0 || (ch >= 4 && ch <= 6);
        strip.forEach((g) => {
          const i = g.userData.i;
          g.position.z = 20 - (((g.userData.base + dist) % L) + L) % L;
          g.visible = onStrip && !(arcade.visible && g.position.x < 0 && Math.abs(g.position.z + 20) < 8);
          if (g.userData.panel) {
            const buzz = rnd(i, Math.floor(t * 14)) < 0.08 ? 0.25 : 1;
            g.userData.panel.material.color.set(neon[((i / 3 | 0) + shift) % 4]).multiplyScalar(buzz * (0.7 + 0.3 * beat));
          }
          if (g.userData.tube) g.userData.tube.color.set(neon[(i + shift) % 4]);
        });
        dashes.forEach((d) => {
          d.visible = ch !== 8 && ch !== 9;
          d.position.set(0, 0.025, 20 - (((d.userData.base + dist) % 180) + 180) % 180);
        });
        edges.forEach((e) => e.material.color.set(neon[shift % 4]).multiplyScalar(0.6 + 0.4 * beat));
        tiles.forEach((tl, i) => { tl.material.opacity = 0.12 + (rnd(i, f.n ?? Math.floor(bar)) < 0.35 ? 0.7 * beat * heat : 0); });
        sea.visible = ch >= 8 && ch <= 10 && view !== 'side' && view !== 'pov';
        if (ch === 10 && (view === 'side' || view === 'pov')) sea.visible = false;
        signGlow.material.opacity = rnd(1, Math.floor(t * 9)) < 0.1 ? 0.3 : 0.75 + 0.25 * beat;
        glints.forEach((g, i) => { g.material.opacity = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i)) * (0.7 + 0.3 * beat); });
        const dawn = ch === 10 ? smooth(0, 0.7, u) : ch === 9 ? 0.15 * u : 0;
        paintSky(dawn);
        moon.material.opacity = 1 - dawn;

        // ---------- the car ----------
        suv.visible = !(ch === 0 || view === 'pov' || view === 'hands' || view === 'gate');
        suv.userData.wheels.forEach((w) => { w.rotation.x = driving ? -t * speed * 0.8 : 0; });
        suv.userData.gate.rotation.x = ch === 9 ? 1.2 : 0;
        beams.forEach((b) => { b.visible = (ch === 8 && view !== 'feet' && view !== 'low') || (ch === 9 && view === 'sea'); });
        beamMat.opacity = 0.05 + 0.07 * beat * heat;
        if (driving) {
          suv.position.set(1.8, (1 - bob) * 0.03 * heat, 0);
          suv.rotation.set(0, 0, Math.sin(t * 0.8) * 0.01);
        } else if (ch >= 4 && ch <= 6) {
          suv.position.set(-1.5, 0, -25);
          suv.rotation.set(0, 0.4, 0);
        } else if (ch === 8) {
          suv.position.copy(SHORE);
          suv.rotation.set(0, 0, 0);
        } else if (ch === 9) {
          suv.position.copy(SHORE);
          suv.rotation.set(0, Math.PI, 0); // turned round: the open back to the sea
        }

        // ---------- the ronin ----------
        me.visible = (ch >= 4 && ch <= 6) || ch === 8 || (ch === 9 && view !== 'gate');
        if (view === 'feet') me.visible = false;
        me.rotation.set(0, 0, 0);
        me.scale.setScalar(1.12);
        if (me.userData.cam) me.userData.cam.visible = false;
        let flash = 0;
        if (ch === 4) {
          // out of the car and across to the sign, a step on every beat
          const wk = smooth(0.1, 0.8, u);
          me.position.set(lerp(-3.2, -6, wk), (1 - bob) * 0.05 * (wk < 1 ? 1 : 0), lerp(-23.5, -18.5, wk));
          me.rotation.y = Math.atan2(-2.8, 5) + Math.PI;
        } else if (ch === 5) {
          me.position.set(-6, 0, -18.5);
          kit.dance3d(me, bar, Math.PI / 2);
        } else if (ch === 6) {
          me.position.set(-3.5, 0, -16);
          me.rotation.y = Math.PI * 0.62;
          flash = kit.shoot3d(THREE, me, bar);
          me.userData.cam.visible = true;
        } else if (ch === 8) {
          me.position.set(0, 0, SHORE.z - 8);
          kit.dance3d(me, bar, 0);
        } else if (ch === 9) {
          me.position.set(0.5, 0.38, SHORE.z - 2.6); // sat on the sill of the open tailgate
          me.scale.set(1.12, 0.8, 1.12);
          me.rotation.y = Math.sin(bar * Math.PI) * 0.06;
        }

        // ---------- first-person rigs ----------
        cab.visible = view === 'pov' || view === 'hands';
        feet.visible = view === 'feet';
        finder.visible = view === 'finder';
        wheel.rotation.z = Math.sin(t * 0.8) * 0.12 + (ch === 7 ? Math.sin(bar * Math.PI / 2) * 0.1 : 0);
        hands.forEach((hd, i) => { hd.position.y = 0.03 + (i ? (1 - bob) * 0.012 : 0); }); // a finger-drum on the beat
        gauges.forEach((g, i) => g.material.color.set(i ? neon[shift % 4] : '#3ff0ff').multiplyScalar(0.6 + 0.4 * beat));
        if (feet.visible) {
          const P = ch === 5 ? tmp.set(-6, 0, -18.5) : tmp.set(0, 0, SHORE.z - 8);
          feet.position.set(P.x, 0, P.z - 0.5);
          feet.scale.setScalar(1.25);
          pool.material.opacity = 0.25 + 0.45 * beat * heat;
          pool.material.color.set(neon[shift % 4]);
          const left = Math.floor(bar) % 2 === 0;
          feet.userData.feet.forEach(({ leg, shoe, d }) => {
            const up = (d < 0) === left ? 1 - bob : 0;
            leg.position.y = up * 0.12;
            leg.position.z = -up * 0.08;
            shoe.rotation.x = up * 0.35;
          });
        }
        focus.scale.setScalar(1 + 0.6 * (1 - ((bar % 4) / 4)));

        // ---------- the camera ----------
        const M = me.position, S = suv.position;
        const sway = Math.sin(t * 0.37) * 0.3, nod = (1 - bob) * 0.03 * heat;
        if (view === 'sign') {
          camera.position.set(-2 + sway, 4.5, lerp(-4, -10, u));
          look.set(-10, 6, -20);
        } else if (view === 'side') {
          camera.position.set(-8 + sway, 1.4, S.z + lerp(4, -2, run.u));
          look.set(S.x, 1, S.z - 1);
        } else if (view === 'chase') {
          camera.position.set(S.x + sway * 0.5, 2.2, S.z + 7.5);
          look.set(S.x, 1.2, S.z - 6);
        } else if (view === 'top') {
          camera.position.set(S.x + 3, 14, S.z + 6);
          look.set(S.x, 0, S.z - 4);
        } else if (view === 'low') {
          // low on the road ahead of the bumper, the car coming at us
          camera.position.set(S.x - 1.2, 0.45, S.z - 6.5);
          look.set(S.x, 1.1, S.z + 2);
          if (ch === 5) { camera.position.set(-3.6, 0.35, -17.4); look.set(M.x, 1.6, M.z); }
          if (ch === 8) { camera.position.set(M.x + 1.5, 0.35, M.z - 2.5); look.set(M.x, 1.6, M.z); }
        } else if (view === 'pov') {
          camera.position.set(1.4, 1.55 + Math.sin(t * 9) * 0.005 + nod * 0.3, 0);
          look.set(1.4 + Math.sin(t * 0.5) * 1.5, 1.2, -30);
        } else if (view === 'hands') {
          camera.position.set(1.4, 1.5, 0);
          look.set(1.4, 0.5, -1.2);
        } else if (view === 'park') {
          camera.position.set(4 + sway, 2.2, -14);
          look.set(-5, 2, -23);
        } else if (view === 'close') {
          camera.position.set(M.x + 2.4, 1.6, M.z + 1.8 + sway * 0.3);
          look.set(M.x, 1.25 * me.scale.y, M.z);
        } else if (view === 'signs') {
          camera.position.set(-6, 4.4, -15);
          look.set(-8, 6.2, -20 + Math.sin(t * 0.3) * 2);
        } else if (view === 'dance') {
          camera.position.set(-1 + sway, 1.6, -14);
          look.set(M.x, 1.8, M.z - 0.5);
        } else if (view === 'feet') {
          const P = ch === 5 ? tmp.set(-6, 0, -18.5) : tmp.set(0, 0, SHORE.z - 8);
          camera.position.set(P.x, 1.62 + nod, P.z);
          look.set(P.x + Math.sin(t * 0.4) * 0.2, 0, P.z - 1.3);
        } else if (view === 'shooter') {
          camera.position.set(M.x - 1.5, 1.5, M.z + 2.5);
          look.set(M.x - 2, 2.6, M.z - 3);
        } else if (view === 'finder') {
          camera.position.set(M.x - 0.3, 1.5, M.z - 0.4);
          look.set(-10, 6, -20 + Math.sin(t * 0.4) * 1.5);
        } else if (view === 'reverse') {
          camera.position.set(-8.5, 3.2, -20);
          look.set(M.x, 1.4, M.z);
        } else if (view === 'beams') {
          camera.position.set(S.x + 3 + sway, 1.4, S.z - 1);
          look.set(M.x, 1.2, M.z);
        } else if (view === 'wide') {
          camera.position.set(9, 5, S.z + 8);
          look.set(-6, 0, M.z - 20);
        } else if (view === 'sea') {
          camera.position.set(4, lerp(1.6, 2.4, u), 2);
          look.set(-25, 4, -80);
        } else if (view === 'sit') {
          camera.position.set(M.x + 2.6, 1.3, M.z - 2.2);
          look.set(M.x, 1, M.z);
        } else if (view === 'gate') {
          // first person from inside the car, out of the open tailgate at the water
          suv.updateMatrixWorld(true);
          suv.localToWorld(tmp.set(0.1, 1.45, 1.35));
          camera.position.copy(tmp);
          look.set(Math.sin(t * 0.2) * 3, 1.4 + nod * 4, -60);
          suv.visible = true;
        } else if (view === 'dawn') {
          camera.position.set(-6 + sway, 3, 12);
          look.set(2, 1, -40);
        }
        camera.position.y += nod * (view === 'pov' ? 0 : 1);
        camera.lookAt(look);

        // the cyan halo sits just behind the ronin, from wherever the camera is
        rim.visible = me.visible;
        if (rim.visible) {
          dir.subVectors(M, camera.position).setY(0).normalize();
          rim.position.set(M.x + dir.x * 1.0, M.y + 1.1 * me.scale.y, M.z + dir.z * 1.0);
          rim.scale.setScalar(4.5 * (1 + 0.2 * beat * heat));
          rim.material.color.set(ch === 8 ? neon[shift % 4] : '#3ff0ff');
        }

        // a pink flash as each chapter opens, a white one when the shutter fires
        const open = ch > 0 ? Math.exp(-chSec * 3) : 0;
        const shutter = view === 'finder' ? down * 0.45 : ch === 6 ? flash * 0.2 : 0;
        veil.material.color.set(shutter > open ? '#ffffff' : '#ff9ad0');
        veil.material.opacity = Math.min(0.5, Math.max(0.35 * open, shutter));
        veil.visible = veil.material.opacity > 0.01;
      },
    };
  },
};
