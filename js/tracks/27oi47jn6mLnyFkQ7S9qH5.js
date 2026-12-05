// Pound Cake / Paris Morton Music 2 — earned, unhurried pride; the long game,
// a choir lifting under the boast.
// STYLE: marble statuary under an open blue sky: veined white stone, soft
// clouds, one ring of gold. Phrases turn over with the camera passing behind
// a column.
// STORY: the ronin walks a colonnade of statues of their past selves, passing
// each without stopping, to an empty plinth and a raw block. They carve, a
// strike on every beat. Night falls and the stone cracks; they carve on
// through it, days turning over. At dawn the figure comes out of the stone,
// the gold ring rises, light pours down and the doves go up. One photograph
// to remember the work; then down the steps to the SUV, and away.
//   0 a marble head against the sky (title)   1 walking into the colonnade
//   2 past selves on their plinths            3 the empty plinth and the raw block
//   4 carving: a strike on every beat         5 night; the stone cracks
//   6 carving on, days turning over           7 dawn: the figure comes out
//   8 climax: the ring rises, light, doves    9 POV through the viewfinder, flash
//   10 coda: down the steps to the SUV, and drive
const MARKS = [0, 0.05, 0.13, 0.22, 0.31, 0.40, 0.49, 0.58, 0.67, 0.82, 0.90];

export default {
  kind: '3d',
  look: { fg: '#ffffff', accent: '#e7c46a', scrim: '#1b4f78' },
  style: { overlay: 'grain', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.25, radius: 0.4, threshold: 0.88 },
  acts: [
    { at: 0.05, until: 0.125, text: 'Every one of these took years nobody saw.' },
    { at: 0.13, until: 0.215, text: 'You walk past the old ones without stopping.' },
    { at: 0.22, until: 0.305, text: 'One plinth is still empty.' },
    { at: 0.31, until: 0.395, text: 'The next one is already in the stone. Cut toward it.' },
    { at: 0.40, until: 0.485, text: 'Some nights the stone fights back.' },
    { at: 0.49, until: 0.575, text: 'Keep cutting. Nobody has to watch.' },
    { at: 0.58, until: 0.665, text: 'There it is, coming up out of the block.' },
    { at: 0.67, until: 0.815, text: 'Earned. Every inch of it.' },
    { at: 0.82, until: 0.895, text: 'One picture. Not to show. To remember the work.' },
    { at: 0.90, until: 0.99, text: 'Then leave it standing, and drive.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#5ea7dc');
    scene.fog = new THREE.Fog('#9cc9ea', 40, 160);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
    scene.add(camera);

    // sky dome, deep blue overhead to pale at the horizon
    const skyGeo = new THREE.SphereGeometry(400, 24, 12);
    const col = new Float32Array(skyGeo.attributes.position.count * 3), A = new THREE.Color('#1c78b8'), B = new THREE.Color('#bfe0f5'), c = new THREE.Color();
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      c.copy(B).lerp(A, Math.max(0, skyGeo.attributes.position.getY(i) / 400) ** 0.6);
      col.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })));
    const clouds = Array.from({ length: 14 }, (_, i) => {
      const g = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const s = kit.glow(THREE, 0xffffff, 18 + rnd(i * 4 + k, 1) * 16);
        s.material.blending = THREE.NormalBlending;
        s.material.opacity = 0.85;
        s.material.fog = false;
        s.position.set((k - 1.5) * 8, rnd(k, i) * 3, 0);
        g.add(s);
      }
      g.position.set((rnd(i, 2) - 0.5) * 300, 40 + rnd(i, 3) * 50, -60 - rnd(i, 4) * 200);
      g.userData.x = g.position.x;
      scene.add(g);
      return g;
    });

    scene.add(new THREE.HemisphereLight('#cfe8ff', '#b9a98f', 1.1));
    const sun = new THREE.DirectionalLight('#fff2dc', 2.2);
    sun.position.set(30, 50, 20);
    scene.add(sun);

    // marble: white with grey veins drawn once
    const vc = document.createElement('canvas');
    vc.width = vc.height = 256;
    const vx = vc.getContext('2d');
    vx.fillStyle = '#f3f1ec';
    vx.fillRect(0, 0, 256, 256);
    for (let n = 0; n < 14; n++) {
      vx.strokeStyle = `rgba(120,120,128,${0.15 + rnd(n, 5) * 0.3})`;
      vx.lineWidth = 0.6 + rnd(n, 6) * 1.6;
      vx.beginPath();
      let x = rnd(n, 7) * 256, y = 0;
      vx.moveTo(x, y);
      while (y < 256) { x += (rnd(n, y) - 0.5) * 30; y += 12; vx.lineTo(x, y); }
      vx.stroke();
    }
    const vein = new THREE.CanvasTexture(vc);
    vein.colorSpace = THREE.SRGBColorSpace;
    vein.wrapS = vein.wrapT = THREE.RepeatWrapping;
    const marble = new THREE.MeshStandardMaterial({ map: vein, roughness: 0.35, metalness: 0 });
    const gold = new THREE.MeshStandardMaterial({ color: '#e7c46a', roughness: 0.25, metalness: 1, emissive: '#5a4210', emissiveIntensity: 0.4 });

    const stone = (fig) => { fig.traverse((o) => { if (o.isMesh) o.material = marble; }); return fig; };

    // the hall: a floor, two rows of columns, plinths with past selves
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 120), marble);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -50.5; // ends at the top of the steps
    scene.add(floor);
    const colGeo = new THREE.CylinderGeometry(0.7, 0.8, 12, 20), capGeo = new THREE.BoxGeometry(2, 0.5, 2);
    for (let i = 0; i < 9; i++) for (const sx of [-7, 7]) {
      const cl = new THREE.Mesh(colGeo, marble);
      cl.position.set(sx, 6, 6 - i * 9);
      const cap = new THREE.Mesh(capGeo, marble);
      cap.position.set(sx, 12.2, 6 - i * 9);
      scene.add(cl, cap);
    }
    const plinthGeo = new THREE.BoxGeometry(1.8, 2.2, 1.8);
    const poses = [];
    for (let i = 0; i < 8; i++) {
      const sx = i % 2 ? 4 : -4, z = 1.5 - Math.floor(i / 2) * 9 - (i % 2) * 4.5;
      const pl = new THREE.Mesh(plinthGeo, marble);
      pl.position.set(sx, 1.1, z);
      const st = stone(kit.walker3d(THREE));
      st.scale.setScalar(1.4);
      st.position.set(sx, 2.2, z);
      st.rotation.set(0, sx > 0 ? -1.2 : 1.2, [0, 0.18, -0.12, 0.25][i % 4]);
      scene.add(pl, st);
      poses.push(st);
    }
    // the new statue at the end of the hall, the block it comes out of, and its gold ring
    const endZ = -40;
    const tallPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 2.6), marble);
    tallPlinth.position.set(0, 1.7, endZ);
    const hero = stone(kit.walker3d(THREE));
    hero.scale.setScalar(2.1);
    hero.position.set(0, 3.4, endZ);
    const block = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 2.2), marble);
    const laurel = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.06, 8, 48), gold);
    laurel.rotation.x = Math.PI / 2;
    laurel.position.set(0, 7.2, endZ);
    scene.add(tallPlinth, hero, block, laurel);
    const chipGeo = new THREE.TetrahedronGeometry(0.12);
    const chips = Array.from({ length: 24 }, () => { const ch = new THREE.Mesh(chipGeo, marble); scene.add(ch); return ch; });

    // the ronin, the SUV, the steps outside
    const me = kit.walker3d(THREE, 0x15161a);
    scene.add(me);
    const steps = new THREE.Group();
    for (let i = 0; i < 8; i++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 1.2), marble);
      st.position.set(0, -i * 0.5 - 0.25, 10 + i * 1.2);
      steps.add(st);
    }
    scene.add(steps);
    const truck = kit.suv3d(THREE, { paint: 0x15161a, glass: 0x2b5d84, lights: false });
    truck.position.set(3, -4, 24);
    truck.rotation.y = 1.4;
    scene.add(truck);
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.9 }));
    lot.rotation.x = -Math.PI / 2;
    lot.position.set(0, -4, 32);
    scene.add(lot);

    // the viewfinder, carried on the camera for the POV shot
    const finder = new THREE.Group();
    const barMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, depthTest: false });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const hbar = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.005), barMat), vbar = new THREE.Mesh(new THREE.PlaneGeometry(0.005, 0.08), barMat);
      hbar.position.set(sx * 0.26, sy * 0.15, 0);
      hbar.position.x -= sx * 0.04;
      vbar.position.set(sx * 0.26, sy * 0.15, 0);
      vbar.position.y -= sy * 0.04;
      finder.add(hbar, vbar);
    }
    const flashPlane = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthTest: false }));
    flashPlane.position.z = -0.1;
    finder.add(flashPlane);
    finder.position.z = -1;
    finder.renderOrder = 999;
    camera.add(finder);

    // night: stars, a lantern by the block, and a crack through the stone
    const SN = 500, sg = new THREE.BufferGeometry(), spos = new Float32Array(SN * 3);
    for (let i = 0; i < SN; i++) {
      const a = rnd(i, 90) * TAU, e = 0.1 + rnd(i, 91) * 1.3;
      spos.set([Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380], i * 3);
    }
    sg.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const stars = new THREE.Points(sg, starMat);
    scene.add(stars);
    const lantern = kit.glow(THREE, '#ffc878', 5);
    lantern.position.set(2.6, 1.9, endZ + 2.4);
    scene.add(lantern);
    const lanternLight = new THREE.PointLight('#ffb060', 0, 14, 1.5);
    lanternLight.position.copy(lantern.position);
    scene.add(lanternLight);
    const crack = new THREE.Group();
    const crackMat = new THREE.MeshBasicMaterial({ color: '#2a2a30' });
    let cy = 2.0, cx = -0.6;
    for (let i = 0; i < 7; i++) {
      const nx = cx + (rnd(i, 92) - 0.3) * 0.5, ny = cy - 0.55;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.02), crackMat);
      seg.position.set((cx + nx) / 2, (cy + ny) / 2, 1.11);
      seg.rotation.z = Math.atan2(nx - cx, 0.55);
      seg.userData.at = i / 7;
      crack.add(seg);
      cx = nx; cy = ny;
    }
    block.add(crack);
    // a scaffold step to carve from
    const scaffold = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.6, 1.2), new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: 0.9 }));
    scaffold.position.set(1.9, 1.3, endZ + 1.6);
    scene.add(scaffold);
    // light pouring down on the statue, and doves going up
    const shafts = Array.from({ length: 3 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.4 + i * 0.3, 1.2 + i * 0.6, 40, 24, 1, true),
        new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      m.position.set(0, 22, endZ);
      scene.add(m);
      return m;
    });
    const birdGeo = new THREE.BoxGeometry(0.5, 0.04, 0.16), birdMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const birds = Array.from({ length: 16 }, () => { const b = new THREE.Mesh(birdGeo, birdMat); scene.add(b); return b; });
    // the sword doubles as the chisel
    const chisel = me.children[2];
    const NIGHT = new THREE.Color('#0b1830'), DAY = new THREE.Color('#5ea7dc'), DUSK = new THREE.Color('#d08a5a'), GOLDSKY = new THREE.Color('#e0a878');
    const skyMesh = scene.children.find((o) => o.isMesh && o.geometry.type === 'SphereGeometry');
    const tmp = new THREE.Vector3();

    // a column carried in front of the lens, for the phrase wipes
    const wipe = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3, 20), marble);
    wipe.position.set(0, 0, -1.2);
    camera.add(wipe);
    kit.shoot3d(THREE, me, 0);
    const meCamVisible = (v) => { me.userData.cam.visible = v; };
    const look = new THREE.Vector3();
    const place = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); };
    return {
      scene, camera,
      update(f) {
        const { t, p, beat, bar, down } = f;
        const { i: ch, u } = cut(p, MARKS);
        const step = ch <= 3 || ch === 10 ? 16 : ch === 8 || (ch === 7 && u > 0.5) ? 4 : 8;
        const run = every(f, step), k = run.i, rk = k % 4;
        const bob = Math.abs(Math.sin(Math.PI * bar));
        const drift = Math.sin(t * 0.35) * 0.6, rise = Math.cos(t * 0.27) * 0.25;

        // the sky: day, night falling in 5, days turning over in 6, gold in 7-8
        let night = 0, gold = 0;
        if (ch === 5) night = smooth(0, 0.4, u);
        if (ch === 6) night = 0.5 + 0.5 * Math.cos((bar / 32) * TAU); // a day every 32 beats
        if (ch === 7) { night = 1 - smooth(0, 0.5, u); gold = smooth(0.3, 1, u); }
        if (ch === 8) gold = 1;
        if (ch === 9) gold = 0.3;
        scene.background.copy(DAY).lerp(GOLDSKY, gold * 0.4).lerp(NIGHT, night);
        skyMesh.material.color.setRGB(1, 1, 1).lerp(DUSK, gold * 0.35).lerp(NIGHT, night * 0.92);
        scene.fog.color.set('#9cc9ea').lerp(DUSK, gold * 0.3).lerp(NIGHT, night);
        sun.intensity = 2.2 * (1 - night * 0.85) * (1 - 0.15 * gold);
        starMat.opacity = night;
        stars.rotation.y = t * 0.01;
        clouds.forEach((g, i) => {
          g.position.x = ((g.userData.x + t * (0.6 + rnd(i, 8)) * (ch === 6 ? 8 : 1) + 150) % 300) - 150;
          g.children.forEach((c) => { c.material.opacity = 0.85 * (1 - night * 0.7); });
        });
        const lamp = ch === 5 || ch === 6 ? night : 0;
        lantern.visible = lamp > 0.05;
        lantern.material.opacity = lamp * (0.8 + 0.2 * Math.sin(t * 9) * 0.5 + 0.2 * beat);
        lanternLight.intensity = lamp * 6 * (0.85 + 0.15 * beat);

        // the carving: how much of the figure is out of the block
        const carved = ch < 4 ? 0 : ch === 4 ? smooth(0, 1, u) * 0.3 : ch === 5 ? 0.3 + u * 0.1 : ch === 6 ? 0.4 + u * 0.3 : ch === 7 ? 0.7 + smooth(0, 0.6, u) * 0.3 : 1;
        block.visible = carved < 1 && ch > 0;
        block.scale.set(1 - carved * 0.6, 1 - carved * 0.75, 1 - carved * 0.6);
        block.position.set(0, 3.4 + 2.1 * (1 - carved * 0.75), endZ);
        hero.visible = carved > 0.15 || ch === 0;
        hero.scale.setScalar(2.1);
        crack.visible = ch === 5 || ch === 6;
        crack.children.forEach((c) => { c.visible = ch === 6 || c.userData.at < smooth(0.15, 0.6, u); });
        laurel.visible = carved >= 1 || ch === 0;
        laurel.position.y = ch === 8 ? 7.2 + smooth(0, 0.3, u) * 1.4 + down * 0.15 : 7.2;
        laurel.rotation.z = t * (ch === 8 ? 1.6 : 0.3);
        laurel.scale.setScalar(1 + (ch === 8 ? 0.08 * beat : 0));
        laurel.material.emissiveIntensity = 0.3 + 0.7 * beat * (ch === 8 ? 1 : 0.5);
        scaffold.visible = ch >= 4 && ch <= 7;

        // a strike on every beat: chips fly while carving
        const carving = ch >= 4 && ch <= 7;
        chips.forEach((chp, i) => {
          const age = (bar % 1) + rnd(i, 1) * 0.3, side = rnd(i + f.n, 3) * TAU;
          chp.visible = carving && (ch !== 7 || u < 0.6);
          chp.position.set(0.9 + Math.cos(side) * (0.3 + age * 1.6), 4.8 - age * age * 3 + rnd(i, 2) * 0.6, endZ + 1 + Math.sin(side) * (0.3 + age * 1.6));
          chp.rotation.set(age * 6, i, age * 4);
        });
        // shafts of light and doves for the climax
        const pour = ch === 7 ? smooth(0.5, 1, u) : ch === 8 ? 1 : ch === 9 ? 0.5 : 0;
        shafts.forEach((sh, i) => {
          sh.visible = pour > 0;
          sh.material.opacity = pour * (0.035 + 0.045 * (i === (f.n % 3) ? beat : 0) + 0.03 * down);
          sh.rotation.y = t * 0.1 * (i + 1);
        });
        birds.forEach((b, i) => {
          b.visible = ch === 8 || (ch === 9 && i < 8);
          const a = t * (0.5 + rnd(i, 60) * 0.3) + rnd(i, 61) * TAU, r = 4 + rnd(i, 62) * 6;
          b.position.set(Math.cos(a) * r, 8 + rnd(i, 63) * 6 + (ch === 8 ? u * 6 : 0), endZ + Math.sin(a) * r);
          b.rotation.set(0, -a, 0);
          b.scale.set(1, 1, 0.6 + 0.8 * Math.abs(Math.sin(Math.PI * bar + i))); // wingbeats on the beat
        });

        // the ronin
        me.visible = ch >= 1;
        me.scale.setScalar(1);
        chisel.rotation.set(0, 0, -0.3);
        chisel.position.set(0.15, 0.8, 0.12);
        meCamVisible(false);
        finder.visible = false;
        flashPlane.material.opacity = 0;
        if (ch === 1) place(me, 0, bob * 0.05, lerp(9, -4, u), Math.PI);
        else if (ch === 2) place(me, 0, bob * 0.05, lerp(-4, -28, u), Math.PI);
        else if (ch === 3) place(me, 0, bob * 0.04 * (1 - smooth(0, 0.4, u)), lerp(-28, -35, smooth(0, 0.4, u)), Math.PI);
        else if (carving) {
          place(me, 1.9, 2.6, endZ + 1.6, 2.4);
          // the strike: chisel raised between beats, driven home on the beat
          chisel.rotation.set(0, 0, -0.3 - 1.4 * (1 - beat));
          chisel.position.set(0.15, 0.95, -0.2);
          me.rotation.x = -0.06 * beat;
        } else if (ch === 8) {
          // standing back at the foot of the plinth, looking up, then turning a slow circle with the music
          place(me, 0, 0, endZ + 5, Math.PI + Math.sin(t * 0.4) * 0.3);
          me.position.y = bob * 0.05;
        } else if (ch === 9) {
          place(me, 0.6, 0, endZ + 9, Math.PI + 0.08);
          meCamVisible(true);
        } else if (ch === 10) {
          const walk = smooth(0, 0.6, u);
          place(me, lerp(0, 2.5, walk), lerp(0, -4, walk) + bob * 0.05 * (1 - walk), lerp(9, 21.6, walk), 0.2);
          me.visible = walk < 0.98;
        }
        truck.position.set(3 - (ch === 10 ? smooth(0.65, 1, u) * 30 : 0), -4, 24);
        truck.userData.wheels.forEach((wh) => { wh.rotation.x = ch === 10 ? -t * 6 * smooth(0.65, 0.8, u) : 0; });

        // ---- the camera ----
        camera.fov = 50;
        if (ch === 0) {
          camera.fov = 32;
          const a = 1.0 + t * 0.03;
          camera.position.set(Math.cos(a) * 6.4, 4.2 + Math.sin(t * 0.2) * 0.3, endZ + Math.sin(a) * 6.4);
          look.set(0, 6.6, endZ);
        } else if (ch === 1 || ch === 2) {
          const z = me.position.z;
          if (rk === 0) { camera.position.set(drift, 3 + rise, z + 9); look.set(0, 2.5, z - 10); }
          else if (rk === 1) {
            // their own view: plinths gliding past, bobbing a step at a time
            camera.position.set(0, 1.6 + bob * 0.04, z - 0.2);
            look.set(Math.sin(t * 0.25) * 4, 3 + rise, z - 10);
            me.visible = false;
          } else if (rk === 2) {
            // a past self, from below on its plinth, the ronin passing beneath
            const n = Math.max(0, Math.min(7, Math.floor((1.5 - z) / 4.5) + 1)), st = poses[n];
            camera.position.set(st.position.x * 0.2 + drift, 1.1, st.position.z + 4 - run.u * 1.5);
            look.set(st.position.x, 4 + rise * 2, st.position.z);
            camera.fov = 40;
          } else { camera.position.set(-6.2, 9 + rise, z + 6); look.set(0, 0, z - 4); }
        } else if (ch === 3) {
          if (rk === 0) { camera.position.set(0, 0.6, me.position.z + 5); look.set(0, 5, endZ); camera.fov = 60; }
          else if (rk === 1) { camera.position.set(2.5 + drift * 0.3, 5.2, endZ + 4); look.set(0, 4.5, endZ); camera.fov = 40; }
          else if (rk === 2) { camera.position.set(0, 1.6 + Math.sin(t * 0.8) * 0.04, me.position.z - 0.2); look.set(Math.sin(t * 0.4) * 2.5, 5.5 + rise * 3, endZ); me.visible = false; }
          else { camera.position.set(-5 + drift, 12, endZ + 14); look.set(0, 2, endZ); }
        } else if (carving) {
          // the work, in close-ups, from behind, and from the hall
          const r = ch === 6 ? k % 5 : rk;
          if (r === 0) { camera.position.set(6 + drift * 0.5, 3.5 + rise, endZ + 8); look.set(0.5, 3.8, endZ); camera.fov = 45; }
          else if (r === 1) { camera.position.set(4.4 + drift * 0.2, 4.8, endZ + 4.6); look.set(1.2, 4.1, endZ + 1); camera.fov = 40; }
          else if (r === 2) {
            // their own view: the stone at arm's length, the chisel coming down
            camera.position.set(1.75, 4.2 - beat * 0.05, endZ + 1.75);
            look.set(0, 4.6 + Math.sin(t * 0.3) * 0.3, endZ);
            me.visible = false;
            camera.fov = 60;
          } else if (r === 3) { camera.position.set(-2 + drift, 6, endZ + 15); look.set(0.5, 4, endZ); camera.fov = 35; }
          else { const a = t * 0.25; camera.position.set(Math.cos(a) * 5, 6, endZ + Math.sin(a) * 5); look.set(0, 4, endZ); }
        } else if (ch === 8) {
          const r5 = k % 5;
          if (r5 === 0) { camera.position.set(0, 0.5, endZ + 9); look.set(0, 7, endZ); camera.fov = 55; }
          else if (r5 === 1) { const a = t * 0.6; camera.position.set(Math.cos(a) * 4.6, 8 + down * 0.3, endZ + Math.sin(a) * 4.6); look.set(0, 6.5, endZ); }
          else if (r5 === 2) { camera.position.set(0, 1.6, endZ + 5.2); look.set(Math.sin(t * 0.8) * 3, 8, endZ - 3); me.visible = false; camera.fov = 65; }
          else if (r5 === 3) { camera.position.set(lerp(-2, 2, run.u), 4.4, 6); look.set(0, 4, endZ); camera.fov = 35; }
          else { camera.position.set(4.5, 8.4, endZ + 5.5); look.set(0, 7.2, endZ); camera.fov = 40; }
        } else if (ch === 9) {
          if (rk === 0 || rk === 2) {
            me.visible = false;
            camera.fov = 38;
            camera.position.set(0.6 + Math.sin(t * 0.5) * 0.15, 1.7, endZ + 9);
            look.set(0, 5, endZ);
            finder.visible = true;
            flashPlane.material.opacity = 0.5 * Math.exp(-7 * ((bar / 4) % 1) * 4);
          } else if (rk === 1) { camera.position.set(2.2, 1.9, endZ + 11.5); look.set(0.6, 1.5, endZ + 9); camera.fov = 40; }
          else { camera.position.set(-3 + drift, 3, endZ + 16); look.set(0, 3, endZ); }
        } else if (u > 0.72) {
          // the last look back: the hall on the hill, the ring catching the sun, the SUV pulling away below
          const cu = smooth(0.72, 1, u);
          camera.position.set(-6 + cu * 2, -2 + cu * 5, 40 + cu * 4);
          look.set(0, 2, endZ * 0.5);
          camera.fov = 45;
        } else {
          if (rk === 0 || rk === 2) { camera.position.set(-12, 2, 40); look.set(me.visible ? me.position.x : truck.position.x, -2.5, 18); }
          else if (rk === 1) { camera.position.set(me.position.x - 1.5, me.position.y + 1.4, me.position.z + 3.5); look.set(me.position.x + 1, me.position.y + 0.5, me.position.z + 8); }
          else { camera.position.set(0, 9, -6); look.set(0, 2, 16); }
        }
        // every framing keeps creeping in toward its subject through the cut
        if (ch > 0) camera.position.lerp(look, 0.08 * run.u);
        if (ch > 0) camera.position.y += down * 0.04;

        // each phrase turns over with a column sliding past the lens
        const into = f.pu * 16;
        wipe.visible = ch > 0 && into < 1;
        if (wipe.visible) wipe.position.x = lerp(1.6, -1.6, into);

        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
