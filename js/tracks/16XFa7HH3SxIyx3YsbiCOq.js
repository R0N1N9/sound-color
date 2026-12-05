// Candela — The Change. A slow warm burn: one small flame against the dark, and how
// light catches from one to the next until a whole street glows.
// STYLE: a candle-lit street at night, 3D, everything lit only by flames; deep shadow,
// amber pools, soft flicker.
// STORY: the power is out. By the SUV the ronin strikes a match, walks the dark street
// with one candle and lights each doorstep as they pass; windows answer, a neighbour's
// room full of candles is worth a photograph, then the light runs the length of the street,
// the ronin dances in the middle of it and lanterns go up. Rest at the open tailgate.
//   0 a dark street, one flame far off (title)   1 by the SUV: the match, the first flame
//   2 walking into the dark with it               3 first person: hands around the flame
//   4 every doorstep catches as they pass         5 the windows answer, one by one
//   6 the amber room: a photograph                7 the light runs the street
//   8 dancing in the glow; lanterns go up (climax) 9 rest at the open tailgate
const MARKS = [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.65, 0.76, 0.88];
const HEAT = [0.3, 0.35, 0.45, 0.5, 0.6, 0.65, 0.6, 0.85, 1, 0.45];
const RUN = [8, 16, 8, 8, 8, 8, 8, 4, 4, 16];
const FRAMES = [
  ['far', 'farlow'],
  ['wide', 'match', 'close'],
  ['front', 'follow', 'close', 'side'],
  ['pov', 'pov', 'front'],
  ['side', 'step', 'front', 'pov'],
  ['high', 'reverse', 'window', 'close'],
  ['room', 'shooter', 'candles'],
  ['rush', 'reverse', 'high', 'close'],
  ['dance', 'low', 'lanterns', 'close', 'high'],
  ['coda', 'gate', 'over', 'close'],
];
const act = (k, text) => ({ at: MARKS[k] + 0.004, until: (MARKS[k + 1] ?? 1) - 0.006, text });

export default {
  kind: '3d',
  look: { fg: '#fbe8c8', accent: '#f0a040', scrim: '#120a05' },
  style: { overlay: 'grain', grade: 'contrast(1.05)', type: 'serif', kick: 0.6 },
  bloom: { strength: 0.7, radius: 0.6, threshold: 0.55 },
  acts: [
    act(1, 'When the lights go out, carry one of your own.'),
    act(2, 'One small flame is enough to start with.'),
    act(3, 'Keep it close. Keep walking.'),
    act(4, 'Every door you pass, leave a little light.'),
    act(5, 'Light catches. It wants to.'),
    act(6, 'Somebody else kept a whole room of it.'),
    act(7, 'Now it runs ahead of you.'),
    act(8, 'The whole street burning gold. Move with it.'),
    act(9, 'Rest beside it. It will keep.'),
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, every, bounce, TAU } = kit;
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050302');
    scene.fog = new THREE.Fog('#050302', 8, 70);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 300);
    const amb = new THREE.AmbientLight('#5a3a22', 0.9);
    scene.add(amb);

    // a flame: a little cylinder of wax and a flickering glow
    const wax = new THREE.MeshLambertMaterial({ color: '#e9dcc0' });
    const waxGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10);
    const flames = [];
    const candle = (x, y, z, size = 1) => {
      const g = new THREE.Group();
      const c = new THREE.Mesh(waxGeo, wax);
      c.position.y = 0.11;
      const f = kit.glow(THREE, '#ffb04a', 0.5 * size);
      f.position.y = 0.3;
      const core = kit.glow(THREE, '#fff2d0', 0.12 * size);
      core.position.y = 0.28;
      g.add(c, f, core);
      g.position.set(x, y, z);
      g.userData = { f, core, size, seed: flames.length };
      flames.push(g);
      return g;
    };

    // the street: houses on both sides, doorsteps, windows
    const street = new THREE.Group();
    scene.add(street);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 160), new THREE.MeshLambertMaterial({ color: '#2b2219' }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -45;
    street.add(ground);
    const wall = new THREE.MeshLambertMaterial({ color: '#6a4a32' });
    const doorsteps = [], windows = [];
    for (let i = 0; i < 18; i++) for (const side of [-1, 1]) {
      const z = 6 - i * 5, hgt = 4.5 + rnd(i * 2 + side, 1) * 3;
      const house = new THREE.Mesh(new THREE.BoxGeometry(4, hgt, 4.6), wall);
      house.position.set(side * 5, hgt / 2, z);
      street.add(house);
      if (i % 2 === (side > 0 ? 0 : 1)) {
        const d = candle(side * 2.85, 0.1, z + 0.6);
        d.userData.order = i;
        doorsteps.push(d);
        street.add(d);
      }
      for (let r = 0; r < 2; r++) {
        const win = candle(side * 2.95, 1.8 + r * 1.6, z - 1 + rnd(i, r + 5) * 2, 0.8);
        win.userData.order = rnd(i * 5 + side * 3, r + 9);
        windows.push(win);
        street.add(win);
      }
    }
    // lanterns, released over the street in the climax
    const lanterns = [];
    for (let i = 0; i < 28; i++) {
      const l = kit.glow(THREE, i % 3 ? '#ffb060' : '#ffd890', 1.1 + rnd(i, 40) * 0.6);
      l.userData = { x: (rnd(i, 41) - 0.5) * 6, z: -10 - rnd(i, 42) * 50, k: i };
      lanterns.push(l);
      scene.add(l);
    }

    // the ronin: lit warm by the flame they carry, so they read against the dark
    const skin = new THREE.MeshLambertMaterial({ color: '#b87444', emissive: '#3a1a08' });
    const dress = (fig) => { fig.children.forEach((c) => { c.material = skin; }); return fig; };
    const me = dress(kit.walker3d(THREE));
    const held = candle(0.05, 1.02, -0.4);
    me.add(held);
    const hand = new THREE.PointLight('#ffa040', 6, 12, 1.4);
    hand.position.set(0.05, 1.5, -0.7);
    me.add(hand);
    scene.add(me);
    // a soft glow behind the ronin, so the hat and cloak always cut a clear shape
    const rim = kit.glow(THREE, '#ff9a40', 4);
    rim.material.opacity = 0.55;
    scene.add(rim);
    const match = kit.glow(THREE, '#ffe0a0', 0.6);
    me.add(match);

    // first person: two hands cupped around the flame, close to the eye
    const pov = new THREE.Group();
    const palm = new THREE.MeshLambertMaterial({ color: '#8a5230', emissive: '#2a1206' });
    for (const s of [-1, 1]) {
      const hnd = new THREE.Group();
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), palm);
      back.scale.set(0.9, 0.55, 1.3);
      hnd.add(back);
      for (let n = 0; n < 4; n++) { // fingers curling up around the flame
        const fg = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.05, 4, 8), palm);
        fg.position.set(-s * 0.02 + s * 0.0, 0.03, -0.05 + n * 0.028);
        fg.rotation.z = s * 0.9;
        fg.position.x = -s * 0.045;
        hnd.add(fg);
      }
      const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.04, 4, 8), palm);
      thumb.position.set(-s * 0.03, 0.02, 0.06);
      thumb.rotation.x = 0.8;
      hnd.add(thumb);
      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 10), new THREE.MeshLambertMaterial({ color: '#2a1a12' }));
      wrist.rotation.x = Math.PI / 2 - 0.3;
      wrist.position.set(s * 0.03, -0.04, 0.14);
      hnd.add(wrist);
      hnd.position.set(s * 0.075, -0.02, 0);
      hnd.rotation.z = -s * 0.35;
      pov.add(hnd);
    }
    const mine = candle(0, -0.04, 0, 0.25);
    mine.scale.setScalar(0.4); // a small candle, close to the eye
    pov.add(mine);
    const povLight = new THREE.PointLight('#ffa040', 0.5, 7, 1.6);
    povLight.position.set(0, 0.2, 0.15);
    pov.add(povLight);
    camera.add(pov);
    // a veil in front of the lens, for the warm flash as a chapter opens
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, depthTest: false, depthWrite: false, fog: false }));
    veil.position.z = -0.3;
    veil.renderOrder = 999;
    camera.add(veil);
    scene.add(camera);

    // the amber room, somewhere else entirely
    const room = new THREE.Group();
    room.position.set(200, 0, 0);
    const roomMat = new THREE.MeshLambertMaterial({ color: '#7a4a24', side: THREE.BackSide });
    const box = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), roomMat);
    box.position.y = 2.5;
    room.add(box);
    const roomLight = new THREE.PointLight('#ffa040', 6, 14, 1.4);
    roomLight.position.set(0, 0.8, 0);
    room.add(roomLight);
    const roomCandles = [];
    for (let i = 0; i < 40; i++) {
      const a = rnd(i, 30) * TAU, r = 1 + rnd(i, 31) * 2.6;
      const c = candle(Math.cos(a) * r, 0, Math.sin(a) * r, 0.9);
      roomCandles.push(c);
      room.add(c);
    }
    const guest = dress(kit.walker3d(THREE));
    guest.position.set(-2.6, 0, -2.6);
    room.add(guest);
    scene.add(room);

    // the SUV at the mouth of the street, back to the glow, tailgate up, a candle on the sill
    const suv = kit.suv3d(THREE, { paint: 0x4a2c1a, glass: 0xe0903a, lights: false });
    suv.position.set(1.4, 0, 12);
    suv.rotation.y = Math.PI + 0.15;
    suv.userData.gate.rotation.x = 1.2;
    const dark = new THREE.MeshLambertMaterial({ color: '#1a100a' });
    for (const [w, hh, d, x, y, z] of [[0.12, 1.4, 0.12, -0.92, 1.3, 2.36], [0.12, 1.4, 0.12, 0.92, 1.3, 2.36], [1.9, 0.12, 0.3, 0, 1.98, 2.3], [1.9, 0.1, 1.4, 0, 0.98, 1.7]]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), dark); // the opening, seen from inside
      b.position.set(x, y, z);
      suv.add(b);
    }
    const sill = candle(0.6, 1.03, 2.2, 1.2);
    const camp = new THREE.PointLight('#ffa040', 4, 12, 1.4);
    camp.position.set(0, 1.4, 3);
    suv.add(sill, camp);
    scene.add(suv);

    // where the ronin is along the street, through the song
    const walkZ = (ch, u) => (ch <= 1 ? 9 : ch === 2 ? lerp(8, -14, u) : ch === 3 ? lerp(-14, -34, u) : ch === 4 ? lerp(-34, -68, u) : ch <= 6 ? -70 : ch === 7 ? lerp(-60, -20, u) : -12);

    const look = new THREE.Vector3(), tmp = new THREE.Vector3(), dir = new THREE.Vector3();
    return {
      scene, camera,
      update(f) {
        const { t, p, beat, bar } = f;
        const down = f.down ?? 0, energy = f.energy ?? 0.6, bpm = f.bpm ?? 97.5, len = f.len ?? 218;
        const { i: ch, u } = cut(p, MARKS);
        const heat = HEAT[ch] * (0.6 + 0.4 * energy);
        const run = every(f, RUN[ch]);
        const startBeat = (MARKS[ch] * len * bpm) / 60;
        const li = Math.max(0, run.i - Math.floor(startBeat / RUN[ch]));
        const view = FRAMES[ch][li % FRAMES[ch].length];
        const chBeats = Math.max(0, bar - startBeat), chSec = (chBeats * 60) / bpm;
        const bob = bounce(f);
        const flare = 1 + 0.3 * beat * heat;

        const lit = (g, on, boost = 1) => {
          g.visible = on > 0;
          const n = 0.85 + 0.15 * Math.sin(t * 11 + g.userData.seed * 1.7) * Math.sin(t * 7.3 + g.userData.seed);
          g.userData.f.scale.setScalar(0.5 * g.userData.size * n * flare * boost * Math.min(1, on));
          g.userData.core.scale.setScalar(0.12 * g.userData.size * n * Math.min(1, on));
        };

        // the ronin's place in the street; the doorsteps behind them are lit
        const W = walkZ(ch, u);
        const passed = ch >= 3;
        doorsteps.forEach((d) => {
          const z = d.position.z;
          let on = 0;
          if (ch === 0) on = d.userData.order === 12 ? 1 : 0;
          else if (ch >= 5) on = 1;
          else if (passed) on = clamp01((z - W) * 0.6);
          // in the run, a wave of brightness travels the street on every bar
          const wave = ch === 7 || ch === 8 ? Math.exp(-Math.pow(((z + 80) / 90 - ((bar / 4) % 1)) * 8, 2)) * 1.2 : 0;
          lit(d, on, ch === 0 ? 5 + 3 * beat : 1 + wave + (on > 0 && on < 1 ? 0.8 : 0));
        });
        windows.forEach((w) => {
          let on = 0;
          if (ch === 5) on = clamp01((chBeats / 40 - w.userData.order) * 6); // a few more answer each beat
          else if (ch > 5) on = 1;
          lit(w, on);
        });
        roomCandles.forEach((c) => lit(c, 1));
        lit(sill, ch === 9 ? 1 : 0);
        lit(held, ch === 1 ? (chBeats > 8 ? 1 : 0) : ch === 6 ? 0 : 1, ch === 1 ? 1 + 2 * Math.exp(-(chBeats - 8) * 1.5) : 1);
        match.visible = ch === 1 && chBeats > 6 && chBeats < 9;
        match.position.set(0.25, 1.1, -0.35);
        match.scale.setScalar(0.4 + 0.3 * Math.sin(t * 30) ** 2);

        // lanterns: one goes up every two beats in the climax, still drifting in the coda
        lanterns.forEach((l) => {
          const ud = l.userData;
          const age = ch === 8 ? chBeats - ud.k * 2 : ch === 9 ? 60 + chBeats - ud.k : -1;
          l.visible = age > 0;
          if (age > 0) l.position.set(ud.x + Math.sin(t * 0.5 + ud.k) * 0.6, Math.min(40, 1.2 + age * 0.22), ud.z + age * 0.05);
          l.material.opacity = 0.75 + 0.25 * beat;
        });

        scene.fog.far = ch === 0 ? 150 : 70;
        street.visible = ch !== 6;
        room.visible = ch === 6;
        pov.visible = view === 'pov';
        suv.visible = (ch >= 1 && ch <= 2) || ch === 9;
        camp.intensity = ch === 9 ? 4 : 0;
        hand.intensity = (ch === 1 && chBeats < 8 ? 0.5 : 6) * (0.9 + 0.1 * Math.sin(t * 9)) * (1 + 0.25 * beat * heat);
        amb.intensity = 1.35 + (ch >= 7 ? 0.5 : 0) + 0.3 * down * heat;

        // ---------- the ronin ----------
        me.visible = view !== 'pov' && view !== 'gate' && ch !== 6 && ch !== 0;
        me.scale.set(1, 1, 1);
        me.rotation.set(0, 0, 0);
        if (ch === 1) {
          me.position.set(-0.4, 0, 8.2);
          me.rotation.y = Math.PI * 0.85;
          if (chBeats < 8) me.scale.y = 1 - 0.06 * smooth(4, 7, chBeats); // bent over the match
        } else if (ch >= 2 && ch <= 5) {
          const walking = ch !== 5;
          me.position.set(-0.4 + Math.sin(W * 0.2) * 0.3, walking ? bob * 0.05 : 0, W);
          me.rotation.set(0, ch === 5 ? Math.PI : 0, walking ? Math.sin(bar * Math.PI) * 0.05 : 0);
          if (ch === 4) { // stooping to each doorstep on the bar
            me.scale.y = 1 - 0.14 * down;
            me.rotation.x = -0.25 * down;
          }
        } else if (ch === 7) {
          me.position.set(0, bob * 0.07, W);
          me.rotation.set(0, Math.PI, Math.sin(bar * Math.PI) * 0.07);
        } else if (ch === 8) {
          me.position.set(0, 0, W);
          kit.dance3d(me, bar, Math.PI);
        } else if (ch === 9) {
          me.position.set(0.9, 0.35, 9.3); // sitting on the sill of the open tailgate
          me.scale.y = 0.72;
          me.rotation.y = Math.sin(bar * Math.PI) * 0.05;
        }

        // ---------- the camera ----------
        const M = me.position;
        const sway = Math.sin(t * 0.37) * 0.15, nod = (1 - bob) * 0.02 * heat;
        if (view === 'farlow') {
          camera.position.set(0.6 + sway, 0.35, lerp(-44, -48, run.u));
          look.set(2.6, 0.45, -53.4);
        } else if (ch === 0) {
          camera.position.set(0.4 + sway, 1.3 + (1 - bob) * 0.03, lerp(-38, -46, u));
          look.set(1.4 + Math.sin(t * 0.2), 0.5, -54);
        } else if (view === 'wide') {
          camera.position.set(-3 + sway, 2.2, 15.5);
          look.set(0, 1, 8);
        } else if (view === 'match') {
          camera.position.set(M.x + 0.9, 1.25, M.z - 1.2);
          look.set(M.x + 0.2, 1.05, M.z - 0.3);
        } else if (view === 'front') {
          camera.position.set(M.x + 0.6 + sway, 1.4, M.z - 3.6 + run.u * 0.6);
          look.set(M.x, 1.1, M.z);
        } else if (view === 'follow') {
          camera.position.set(M.x - 0.8, 1.9, M.z + 4);
          look.set(M.x, 1, M.z - 8);
        } else if (view === 'close') {
          camera.position.set(M.x + 0.7, 1.45, M.z + (ch === 9 ? 2.2 : -2.0));
          look.set(M.x, 1.15 * me.scale.y, M.z);
        } else if (view === 'side') {
          camera.position.set(2.3, 1.1 + sway * 0.3, M.z - 1);
          look.set(M.x, 0.9, M.z - 1.5);
        } else if (view === 'step') {
          // low at the doorsteps, the flame lowered to the next wick
          camera.position.set(-1.4, 0.4, M.z - 1.2);
          look.set(-2.6, 0.3, M.z + 4);
        } else if (view === 'pov') {
          const z = ch === 4 ? M.z : walkZ(3, u);
          camera.position.set(-0.4, 1.62 + bob * 0.03, z);
          // look toward the doorsteps as they catch: left, ahead, right, on the bar
          const glance = [0, -0.6, 0, 0.6][Math.floor(bar / 4) % 4];
          look.set(glance * 3, 0.9, z - 4);
          pov.position.set(0.02, -0.17 + bob * 0.015, -0.5);
        } else if (view === 'high' && ch === 8) {
          camera.position.set(sway * 4, 3.4, M.z + 5.5);
          look.set(0, 1, M.z - 5);
        } else if (view === 'high') {
          camera.position.set(sway, lerp(7, 9, run.u), ch === 7 ? M.z + 12 : -30);
          look.set(0, 0.5, ch === 7 ? M.z - 15 : -70);
        } else if (view === 'reverse') {
          // from the far end, back toward the start: the ronin black against the lit street
          camera.position.set(0.5 + sway, 1.3, M.z - 4.5);
          look.set(M.x, 1.2, M.z + 10);
        } else if (view === 'window') {
          const wi = Math.floor(chBeats) % 18;
          camera.position.set(0, 2.6, -wi * 4);
          look.set(-3, 2.6, -wi * 4 - 4);
        } else if (view === 'room') {
          camera.position.set(202.5 + sway, 1.7, 2.5);
          look.set(197, 1.0, -3);
        } else if (view === 'shooter') {
          camera.position.set(198.2, 1.4, -0.6);
          look.set(197.4, 1.3, -2.6);
        } else if (view === 'candles') {
          camera.position.set(200 + Math.cos(t * 0.2) * 1.5, 0.5, Math.sin(t * 0.2) * 1.5);
          look.set(200, 0.2, 0);
        } else if (view === 'rush') {
          camera.position.set(0.8, 0.9, M.z - 3 - run.u * 2);
          look.set(0, 1, M.z + 6);
        } else if (view === 'dance') {
          camera.position.set(Math.sin(t * 0.3) * 3, 1.6, M.z - 4.5);
          look.set(0, 1.1, M.z);
        } else if (view === 'low') {
          camera.position.set(1.4, 0.3, M.z - 2.4);
          look.set(0, 1.5, M.z);
        } else if (view === 'lanterns') {
          camera.position.set(0.5, 1.2, M.z + 3);
          look.set(0, 6 + run.u * 4, M.z - 20);
        } else if (view === 'coda') {
          camera.position.set(-4 + sway, lerp(2.2, 3.2, run.u), 4.5);
          look.set(1, 1.0, 10.5);
        } else if (view === 'over') {
          camera.position.set(2 + sway, lerp(6, 8, u), 18);
          look.set(0, 0.5, -30);
        } else if (view === 'gate') {
          // first person, out of the open tailgate at the glowing street
          suv.updateMatrixWorld(true);
          suv.localToWorld(tmp.set(0.1, 1.45, 1.35));
          camera.position.copy(tmp);
          look.set(0, 1.2 + nod * 4, -40);
        }
        camera.position.y += nod;
        camera.lookAt(look);
        camera.updateMatrixWorld(true);

        // ---------- the room ----------
        if (ch === 6) {
          guest.position.set(-2.6, 0, -2.6);
          guest.rotation.set(0, Math.PI * 0.75, Math.sin(bar * Math.PI) * 0.03);
          if (guest.userData.cam) guest.userData.cam.visible = true;
          kit.shoot3d(THREE, guest, bar);
          guest.rotation.y = Math.PI * 0.25 + Math.sin(t * 0.3) * 0.2;
        }

        // the rim glow sits just behind the ronin from wherever the camera is
        const fig = ch === 6 ? guest.getWorldPosition(tmp) : me.position;
        rim.visible = (me.visible || ch === 6) && view !== 'pov';
        if (rim.visible) {
          const d = dir.subVectors(fig, camera.position).setY(0).normalize();
          rim.position.set(fig.x + d.x * 0.9, 1.0 * (ch === 9 ? 0.8 : 1) + (ch === 9 ? 0.35 : 0), fig.z + d.z * 0.9);
          rim.scale.setScalar(3.6 * (1 + 0.15 * beat * heat));
        }

        // a warm flash as each chapter opens
        const open = ch > 0 ? Math.exp(-chSec * 3) : 0;
        veil.visible = open > 0.02;
        veil.material.opacity = 0.35 * open;
      },
    };
  },
};
