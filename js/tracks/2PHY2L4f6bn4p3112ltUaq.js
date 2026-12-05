// One By One — The Black Seeds. Steady, patient reggae: troubles come one at
// a time, so do friends, and you meet both together.
// STYLE: glossy toy-vinyl figures on a wooden dojo floor, lit warm by paper
// lanterns; a tabletop diorama with shallow depth of field feeling.
// STORY (over the whole song): the toy ronin sits alone by the toy SUV under
// the lanterns. Grey blocks of trouble come tumbling down the long floor, one
// per bar. The ronin stands and shoves them aside, one by one. Then friends
// hop in, one at a time, and together they stack the troubles into a little
// stage. Everyone squeezes into a photograph; the bobbing starts; at the
// climax the ronin dances on top of the stage with everyone round it. Then a
// ring of friends round the camp, seen from above, and rest in the tailgate.
// Each chapter cuts between framings on the music (every 8 beats, every 4 at
// the climax): wide, close on the ronin, first-person (down the corridor,
// through the camera), from above, low on the floor, a lantern insert.
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.72, 0.86, 0.94];
const CAD = [16, 8, 8, 8, 8, 8, 8, 8, 4, 8, 16];
const SHOTS = [
  ['wide'],
  ['wide', 'close', 'pov', 'lantern'],
  ['pov', 'close', 'wide', 'low'],
  ['close', 'wide', 'top', 'low'],
  ['pov', 'wide', 'close', 'low'],
  ['wide', 'top', 'low', 'close'],
  ['finder', 'wide', 'finder', 'close'],
  ['orbit', 'low', 'close', 'lantern'],
  ['orbit', 'close', 'low', 'top', 'orbit', 'finder', 'pov', 'close'],
  ['top', 'wide', 'close', 'top'],
  ['crane'],
];
const TOYS = ['#e8504a', '#4a8fd8', '#f2c94a', '#5fbf6a', '#c96ad0', '#f08a3a', '#3fc2c2', '#f4f0e8'];
const NB = 6;

export default {
  kind: '3d',
  look: { fg: '#fff2dc', accent: '#c9904f', scrim: '#171812' },
  style: { overlay: 'grain', grade: 'saturate(1.1) contrast(1.05)', type: 'sans', kick: 0.5 },
  bloom: { strength: 0.5, radius: 0.5, threshold: 0.7 },
  acts: [
    { at: 0.05, until: 0.135, text: 'Just the lanterns, the car, and you.' },
    { at: 0.14, until: 0.235, text: 'Trouble shows up the way friends do. One at a time.' },
    { at: 0.24, until: 0.335, text: 'So meet it the same way. One by one.' },
    { at: 0.34, until: 0.435, text: 'Then someone hops in. Then another.' },
    { at: 0.44, until: 0.535, text: 'Every pair of hands makes the weight smaller.' },
    { at: 0.54, until: 0.635, text: 'Squeeze in. Everyone in the picture.' },
    { at: 0.64, until: 0.715, text: 'Nobody carries the weight alone.' },
    { at: 0.72, until: 0.855, text: 'Up on what was trouble, dancing.' },
    { at: 0.86, until: 0.935, text: 'Slow and steady, and still standing together.' },
    { at: 0.94, until: 0.995, text: 'Rest now. The lanterns stay lit.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, clamp, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171812');
    scene.fog = new THREE.Fog('#171812', 8, 26);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#ffd8a0', '#2a1a10', 0.55);
    scene.add(hemi);
    const key = new THREE.DirectionalLight('#ffe6c0', 1.4);
    key.position.set(3, 6, 4);
    scene.add(key);

    const vinyl = (color) => new THREE.MeshPhongMaterial({ color, shininess: 90, specular: '#ffffff' });
    // the dojo floor: planks running away
    const planks = new THREE.Group();
    for (let i = 0; i < 14; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 40), new THREE.MeshPhongMaterial({ color: i % 2 ? '#875b2f' : '#7a5028', shininess: 30 }));
      b.position.set(-6.3 + i * 0.92, -0.04, -12);
      planks.add(b);
    }
    scene.add(planks);
    // paper lanterns hanging down the corridor, each a real light
    const lanterns = [];
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffb760' }));
      shade.scale.y = 1.25;
      g.add(shade, kit.glow(THREE, '#ff9a3a', 2.2));
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3, 4), new THREE.MeshBasicMaterial({ color: '#111' }));
      cord.position.y = 1.7;
      g.add(cord);
      const pl = new THREE.PointLight('#ffae5a', 1.2, 6, 1.5);
      g.add(pl);
      g.position.set(i % 2 ? 1.6 : -1.6, 2.6, 1 - i * 3.2);
      g.userData.pl = pl;
      lanterns.push(g);
      scene.add(g);
    }

    // a toy: big round head, small body, a hat brim for the ronin
    const toy = (color, hat) => {
      const g = new THREE.Group();
      const m = vinyl(color);
      const bodyM = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.25, 6, 12), m);
      bodyM.position.y = 0.35;
      const headM = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), m);
      headM.position.y = 0.88;
      g.add(bodyM, headM);
      for (const s of [-1, 1]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), vinyl('#111111'));
        eye.position.set(s * 0.11, 0.92, 0.27);
        g.add(eye);
      }
      if (hat) {
        const brim = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.3, 24), vinyl('#d8b46a'));
        brim.position.y = 1.2;
        const sword = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), vinyl('#2a2a2a'));
        sword.rotation.z = 1.2;
        sword.position.set(0.12, 0.42, -0.2);
        g.add(brim, sword);
      }
      return g;
    };
    const ronin = toy('#1e2230', true);
    scene.add(ronin);
    const friends = TOYS.map((c) => { const f = toy(c, false); scene.add(f); return f; });

    // the troubles: grey blocks with a scowl, later stacked into a stage
    const blockGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7), blockM = new THREE.MeshPhongMaterial({ color: '#6d6a66', shininess: 40 });
    const browM = vinyl('#222');
    const blocks = [];
    for (let j = 0; j < NB; j++) {
      const b = new THREE.Group();
      const cube = new THREE.Mesh(blockGeo, blockM);
      cube.position.y = 0.35;
      b.add(cube);
      for (const s of [-1, 1]) {
        const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.02), browM);
        brow.position.set(s * 0.14, 0.5, 0.36);
        brow.rotation.z = s * 0.35;
        b.add(brow);
      }
      scene.add(b);
      blocks.push(b);
    }
    // where each block lands, gets shoved to, and sits in the stage
    const landAt = Array.from({ length: NB }, (_, j) => [(rnd(j, 1) - 0.5) * 2.4, -0.6 - rnd(j, 2) * 1.6]);
    const shoveTo = Array.from({ length: NB }, (_, j) => [(j % 2 ? 1 : -1) * (2.6 + rnd(j, 3) * 0.8), -1 - j * 0.6]);
    const stageAt = [[-0.36, 0, 0], [0.36, 0, 0], [-0.36, 0, -0.72], [0.36, 0, -0.72], [0, 0.7, -0.36], [0, 0.7, -0.36]];
    const STAGE = [0.2, 0, -1.4];

    // the toy SUV, shiny like the rest
    const car = kit.suv3d(THREE, { paint: 0x2f5a46, glass: 0x9fc6d8, head: 0xfff2cc });
    car.traverse((o) => { if (o.isMesh && o.material.type === 'MeshBasicMaterial' && !o.material.transparent) o.material = vinyl(o.material.color.getHex()); });
    car.scale.setScalar(0.42);
    car.position.set(-2.9, 0, -1.8);
    car.rotation.y = 0.5;
    car.userData.gate.rotation.x = 1.2;
    scene.add(car);

    // where each friend ends up: a ring round the camp
    const ring = TOYS.map((_, i) => {
      const a = (i / TOYS.length) * TAU + 0.4;
      return [STAGE[0] + Math.cos(a) * 1.7, STAGE[2] + Math.sin(a) * 1.7];
    });
    // viewfinder marks, carried in front of the lens for the POV shots
    const finder = new THREE.Group();
    const markM = new THREE.MeshBasicMaterial({ color: '#fff2dc', fog: false, depthTest: false, transparent: true });
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.006), markM), vBar = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.06), markM);
      hBar.position.set(sx * 0.27 - sx * 0.03, sy * 0.15, 0);
      vBar.position.set(sx * 0.3, sy * 0.12, 0);
      finder.add(hBar, vBar);
    }
    finder.add(new THREE.Mesh(new THREE.RingGeometry(0.012, 0.016, 24), markM));
    finder.position.z = -1;
    finder.traverse((o) => { o.renderOrder = 999; });
    camera.add(finder);
    // a dark paper screen that slides across the lens on chapter changes (a wipe)
    const wipe = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: '#120d08', fog: false, depthTest: false, transparent: true, opacity: 0.96 }));
    wipe.position.z = -0.5;
    wipe.renderOrder = 1000;
    camera.add(wipe);
    const look = new THREE.Vector3();
    const place = (o, x, y, z) => o.position.set(x, y, z);
    const hopTo = (o, from, to, q, height = 0.35, hops = 4) => {
      const x = lerp(from[0], to[0], q), z = lerp(from[1], to[1], q);
      o.position.set(x, q < 1 ? Math.abs(Math.sin(q * hops * Math.PI)) * height : 0, z);
    };

    return {
      scene,
      camera,
      update(f) {
        const { t, p, beat, bar, down, px = 0, py = 0 } = f;
        const { i: ch } = cut(p, MARKS);
        const cad = CAD[ch], run = every(f, cad), since = bar - run.i * cad;
        const list = SHOTS[ch], shot = list[(run.i + ch) % list.length];
        const B = (c) => (MARKS[c] * f.len * f.bpm) / 60; // the beat each chapter starts on
        const sinceCh = bar - B(ch);
        const I = 0.35 + 0.45 * smooth(0.05, 0.7, p) + 0.2 * smooth(0.7, 0.75, p) - 0.45 * smooth(0.86, 0.96, p);
        const hop = Math.abs(Math.sin(bar * Math.PI));

        // lanterns sway; they pulse on the beat, harder as the song builds
        lanterns.forEach((l, i) => {
          l.rotation.z = Math.sin(t * 0.8 + i) * 0.06 + Math.sin(bar * Math.PI) * 0.03 * I;
          l.children[1].material.opacity = 0.6 + 0.4 * beat * I;
          l.userData.pl.intensity = 1.0 + (0.4 + 1.2 * (ch === 8 ? 1 : 0)) * beat * I;
        });
        hemi.intensity = 0.45 + 0.2 * smooth(0.34, 0.6, p) + 0.08 * down * I;

        // the troubles: arrive one per bar, get shoved aside one per bar, then stacked as a stage
        blocks.forEach((b, j) => {
          const arrive = clamp((bar - B(2) - j * 4) / 3), shove = clamp((bar - B(3) - 2 - j * 4) / 2), stack = clamp((bar - B(5) - j * 5) / 3);
          b.visible = ch >= 2 && arrive > 0;
          b.rotation.set(0, 0, 0);
          if (ch < 3) {
            // tumbling down the long floor, a roll per beat
            b.position.set(lerp(landAt[j][0] * 0.3, landAt[j][0], arrive), 0, lerp(-14, landAt[j][1], arrive));
            b.rotation.x = (1 - arrive) * -Math.PI * 6;
            b.position.y = arrive < 1 ? Math.abs(Math.sin(arrive * 6 * Math.PI)) * 0.3 : 0;
          } else if (ch < 5) {
            b.position.set(lerp(landAt[j][0], shoveTo[j][0], smooth(0, 1, shove)), 0, lerp(landAt[j][1], shoveTo[j][1], shove));
            b.rotation.y = shove * 0.6 * (j % 2 ? 1 : -1);
          } else {
            const [sx, sy, sz] = stageAt[j], top = j === 5 ? 0 : 1;
            b.visible = j < 5 || ch < 5;
            b.position.set(lerp(shoveTo[j][0], STAGE[0] + sx, stack), lerp(0, sy, stack) + (stack < 1 ? Math.sin(stack * Math.PI) * 0.8 : 0), lerp(shoveTo[j][1], STAGE[2] + sz, stack));
            b.rotation.y = (1 - stack) * 0.6 * (j % 2 ? 1 : -1);
            if (top && stack >= 1 && ch >= 7) b.position.y += (ch === 8 ? 0.04 : 0.02) * hop; // the stage thumps with the dancing
          }
          // they grimace less once they are part of the stage
          b.children[1].rotation.z = ch >= 5 ? -0.1 : 0.35;
          b.children[2].rotation.z = ch >= 5 ? 0.1 : -0.35;
        });

        // the ronin
        ronin.scale.set(1, 1, 1);
        ronin.rotation.set(0, -0.3, 0);
        if (ch <= 2) {
          // sitting alone by the car; nodding to the beat; turning to watch the troubles roll in
          place(ronin, -0.6, 0, -0.4);
          ronin.scale.set(1, 0.8, 1);
          ronin.rotation.y = ch === 2 ? Math.PI + 0.3 : -0.3;
          ronin.rotation.x = hop * 0.06;
        } else if (ch === 3) {
          // shoving them aside: step to the block of this bar, lean into it on the downbeat
          const j = clamp(Math.floor((bar - B(3) - 2) / 4), 0, NB - 1);
          const [lx, lz] = landAt[j];
          place(ronin, lx - Math.sign(shoveTo[j][0]) * 0.6, 0, lz);
          ronin.rotation.set(0, Math.sign(shoveTo[j][0]) * Math.PI / 2, -Math.sign(shoveTo[j][0]) * down * 0.25);
          ronin.position.y = hop * 0.08;
        } else if (ch <= 5) {
          place(ronin, STAGE[0] - 0.8, hop * 0.12, STAGE[2] + 0.9);
          ronin.rotation.y = Math.sin(bar * Math.PI * 0.25) * 0.5;
        } else if (ch === 6) {
          place(ronin, 0.3, 0, 2.2);
          ronin.rotation.y = Math.PI;
        } else if (ch === 7) {
          place(ronin, STAGE[0] - 0.9, 0, STAGE[2] + 1);
          kit.dance3d(ronin, bar / 2, 0);
        } else if (ch === 8) {
          place(ronin, STAGE[0], 1.4, STAGE[2] - 0.36);
          kit.dance3d(ronin, bar, 0);
        } else if (ch === 9) {
          place(ronin, STAGE[0], 1.4 + hop * 0.04, STAGE[2] - 0.36);
          ronin.rotation.y = t * 0.2;
        } else {
          // resting in the open tailgate
          place(ronin, -2.4, 0.4, -0.5);
          ronin.scale.set(1, 0.8, 1);
          ronin.rotation.y = 0.5 + Math.PI;
          ronin.rotation.x = hop * 0.04;
        }

        // the friends: one hops in every five beats, then they help, pose, bob and dance
        friends.forEach((fr, i) => {
          const [rx, rz] = ring[i];
          const come = clamp((bar - B(4) - i * 5) / 4);
          fr.visible = ch >= 4 && (ch > 4 || come > 0);
          fr.rotation.set(0, Math.atan2(STAGE[0] - rx, STAGE[2] - rz), 0);
          if (ch === 4) {
            hopTo(fr, [rx * 0.3, -14], [rx, rz], come);
            if (come >= 1) fr.position.y = hop * 0.1;
            if (come < 1) fr.rotation.y = 0;
          } else if (ch === 5) {
            // ferrying the troubles to the stage, hopping every beat
            const a = (i / TOYS.length) * TAU + bar * 0.15;
            place(fr, STAGE[0] + Math.cos(a) * (1.4 + 0.3 * Math.sin(i)), hop * 0.2, STAGE[2] + Math.sin(a) * 1.4);
            fr.rotation.y = -a;
          } else if (ch === 6) {
            place(fr, -1 + (i % 4) * 0.7, 0, -0.9 - Math.floor(i / 4) * 0.7);
            fr.rotation.set(0, 0, Math.floor(bar / 4) % 2 ? 0.12 * (i % 2 ? 1 : -1) : 0); // a new pose each shot
          } else if (ch === 7 || ch === 8) {
            place(fr, rx, 0, rz);
            kit.dance3d(fr, (ch === 8 ? bar : bar / 2) + i * 0.13, Math.atan2(STAGE[0] - rx, STAGE[2] - rz));
          } else if (ch >= 9) {
            place(fr, rx, hop * 0.05, rz);
            if (ch === 10) fr.scale.set(1, 0.85, 1);
          }
          if (ch < 10) fr.scale.set(1, 1, 1);
        });

        car.visible = shot !== 'finder';
        car.userData.wheels.forEach((w) => (w.rotation.x = 0));
        finder.visible = shot === 'finder';
        ronin.visible = shot !== 'pov' && !(shot === 'finder' && ch !== 8); // the climax photo is of the ronin, on the timer

        // the framings; each creeps through its run so nothing is ever still
        const u = run.u, r = ronin.position;
        let fov = 40;
        if (shot === 'wide') {
          camera.position.set(lerp(-0.6, 0.6, u) + px * 0.3, 1.2 + (ch >= 9 ? 0.6 : 0), 4.2 - u * 0.4);
          look.set(-0.8, 0.6, -1);
        } else if (shot === 'close') {
          const a = -0.3 + (u - 0.5) * 0.6 + (run.i % 2 ? 0.8 : -0.4);
          camera.position.set(r.x + Math.sin(a) * 1.8, r.y + 0.95, r.z + Math.cos(a) * 1.8);
          look.set(r.x, r.y + 0.85, r.z);
          fov = 32;
        } else if (shot === 'pov') {
          // first person from where the ronin is, down the long floor (or, on the stage, over everyone)
          if (ch === 8) {
            camera.position.set(STAGE[0], 2.7 + hop * 0.08, STAGE[2] - 0.2);
            look.set(STAGE[0] + Math.sin(bar * 0.4) * 2, 0.3, STAGE[2] + Math.cos(bar * 0.4) * 2);
          } else {
            camera.position.set(r.x, 0.75 + hop * 0.03, r.z);
            look.set(r.x + Math.sin(u * 0.6 - 0.3) * 2, 0.6 - py * 0.3, r.z - 10);
          }
          fov = 50;
        } else if (shot === 'low') {
          // low on the floor between the planks, things passing close
          camera.position.set(lerp(1.8, 0.8, u), 0.18, 1.5 - u * 0.6);
          look.set(-0.4, 0.5, -2);
          fov = 46;
        } else if (shot === 'top') {
          camera.position.set(STAGE[0] + Math.sin(t * 0.1) * 0.5, lerp(6, 7.5, u), STAGE[2] + 2);
          look.set(STAGE[0], 0, STAGE[2]);
          fov = 45;
        } else if (shot === 'orbit') {
          const a = bar * 0.12 + run.i;
          camera.position.set(STAGE[0] + Math.sin(a) * 3.8, 1.6 + Math.sin(bar * 0.25) * 0.3, STAGE[2] + Math.cos(a) * 3.8);
          look.set(STAGE[0], 0.8, STAGE[2]);
          fov = 44;
        } else if (shot === 'lantern') {
          // insert: a lantern close, swinging; the floor and toys soft behind
          const L = lanterns[run.i % 3];
          camera.position.set(L.position.x * 0.4 + Math.sin(u) * 0.3, 2.4, L.position.z + 2.2);
          look.copy(L.position);
          look.y -= 0.2;
          fov = 34;
        } else if (shot === 'finder') {
          // the viewfinder: everyone squeezed into frame, a flash on the bar
          camera.position.set(0.3 + Math.sin(bar * Math.PI * 0.25) * 0.05, 0.95, 2.4 - u * 0.3);
          look.set(0.1 + px * 0.1, 0.7, -1.2);
          if (ch === 8) { camera.position.set(STAGE[0] + (u - 0.5) * 0.6, 1.9, STAGE[2] + 4.8); look.set(STAGE[0], 1.45, STAGE[2]); }
          fov = 38;
        } else {
          // crane: rising slowly away from the camp at the end
          const q = smooth(0.94, 1, p);
          camera.position.set(lerp(1, 0, q) + Math.sin(t * 0.1) * 0.3, lerp(2, 8, q), lerp(4.5, 3, q));
          look.set(-1, 0.3, -1.2);
          fov = 42;
        }
        camera.fov = fov;
        camera.updateProjectionMatrix();
        camera.lookAt(look);
        // a whip into each new framing, and a little bob on every beat
        const whip = (1 - smooth(0, 0.6, since)) * 0.35 * (run.i % 2 ? 1 : -1);
        if (bar > 1) camera.rotateY(whip);
        camera.rotateZ(Math.sin(bar * Math.PI) * 0.008 * I);
        camera.position.y += hop * 0.02 * I;
        // never film from inside a toy's head: hide whoever stands right at the lens
        friends.forEach((fr) => { if (fr.visible && camera.position.distanceTo(fr.position) < 1.1) fr.visible = false; });
        blocks.forEach((b) => { if (b.visible && camera.position.distanceTo(b.position) < 0.8) b.visible = false; });

        // the flash: a quick light from the camera, once per bar during the photographs
        const flash = shot === 'finder' ? Math.exp(-((bar / 4) % 1) * 14) : 0;
        key.intensity = 1.4 + flash * 5;
        // the chapter wipe: a paper screen slides across the lens
        const wq = ch > 0 && sinceCh >= 0 && sinceCh < 1.2 ? sinceCh / 1.2 : -1;
        wipe.visible = wq >= 0;
        if (wq >= 0) wipe.position.x = lerp(-1.7, 1.7, wq);
      },
    };
  },
};
