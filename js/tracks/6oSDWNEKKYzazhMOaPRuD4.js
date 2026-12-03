// Best Light — wanting to be seen as you are, not as you were on your worst
// day. Restraint that cracks open into a pulse.
// STYLE: frost and ice in cold blue light. Fern frost grows across glass,
// crystals catch the low sun and glitter on the beat.
// STORY: a frozen morning at camp. From the driver's seat the windscreen is
// iced over, and someone outside is only a blur. The frost clears from the
// bottom up until they are plain to see. The sun comes up, the ronin dances
// on the ice, and they sit together on the tailgate as it all melts.
//   0 frost ferns grow across black glass (title)   1 the SUV iced over in a frozen field
//   2 POV, driver's seat: a blur through the frost  3 cleared: face to face beside the SUV, breath in the air
//   4 sunrise, the ronin dances on the ice          5 wide: two on the open tailgate, frost melting
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#eef4f6', accent: '#b3d6e6', scrim: '#0b1418' },
  style: { overlay: '', grade: 'saturate(0.9) contrast(1.05)', type: 'sans' },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.78 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Cold enough that everything holds still.' },
    { at: 0.32, until: 0.47, text: 'Through the glass, they are only a shape.' },
    { at: 0.48, until: 0.63, text: 'Wait for it to clear. See them properly.' },
    { at: 0.64, until: 0.81, text: 'In the right light, nobody has to pretend.' },
    { at: 0.84, until: 0.97, text: 'Let it melt. You were seen.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0d1820');
    scene.fog = new THREE.Fog('#24343c', 10, 90);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.02, 400);
    scene.add(camera);
    const hemi = new THREE.HemisphereLight('#9aa4b4', '#0c1216', 0.7);
    const sun = new THREE.DirectionalLight('#ffd8b0', 0);
    sun.position.set(-30, 6, -40);
    scene.add(hemi, sun);

    // the frozen field and lake
    const snow = new THREE.Mesh(new THREE.PlaneGeometry(400, 400, 60, 60), new THREE.MeshLambertMaterial({ color: '#b3beb4' }));
    snow.rotation.x = -Math.PI / 2;
    const sp = snow.geometry.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setZ(i, (rnd(i, 1) - 0.5) * 0.25 + Math.sin(sp.getX(i) * 0.05) * 0.6 * (Math.abs(sp.getY(i)) > 30 ? 1 : 0));
    snow.geometry.computeVertexNormals();
    scene.add(snow);
    const ice = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshLambertMaterial({ color: '#6c8a96', transparent: true, opacity: 0.9 }));
    ice.rotation.x = -Math.PI / 2;
    ice.position.set(-4, 0.04, -18);
    scene.add(ice);
    // a sodium lamp on a pole, humming above the camp
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6), new THREE.MeshLambertMaterial({ color: '#2a3236' }));
    pole.position.set(5, 3, -3);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: '#dff4ff' }));
    bar.position.set(4.4, 6, -3);
    const barGlow = kit.glow(THREE, '#bfe8ff', 4);
    barGlow.position.copy(bar.position);
    scene.add(pole, bar, barGlow);
    // pines along the far shore
    const pine = new THREE.ConeGeometry(1, 3.5, 7);
    const pines = new THREE.InstancedMesh(pine, new THREE.MeshLambertMaterial({ color: '#1e2a2c', flatShading: true }), 90);
    const d = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const a = -0.4 + rnd(i, 3) * 3.8, r = 34 + rnd(i, 4) * 30, s = 0.8 + rnd(i, 5) * 1.6;
      d.position.set(Math.cos(a + Math.PI) * r, s * 1.7, -Math.abs(Math.sin(a)) * r - 10);
      d.scale.set(s, s, s);
      d.updateMatrix();
      pines.setMatrixAt(i, d.matrix);
    }
    scene.add(pines);

    // ice crystals scattered on the snow: they glitter when the sun reaches them
    const CN = 420;
    const crystals = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), CN);
    for (let i = 0; i < CN; i++) {
      d.position.set((rnd(i, 6) - 0.5) * 40, 0.08, -rnd(i, 7) * 36 + 6);
      d.rotation.set(rnd(i, 8) * 3, rnd(i, 9) * 3, 0);
      d.scale.set(1, 1.6 + rnd(i, 10) * 2, 1);
      d.updateMatrix();
      crystals.setMatrixAt(i, d.matrix);
      crystals.setColorAt(i, new THREE.Color('#9aa4b4'));
    }
    scene.add(crystals);
    const cc = new THREE.Color();

    const truck = kit.suv3d(THREE, { paint: 0x6c7679, glass: 0xc8d6dc, lights: false });
    truck.position.set(0, 0, -2);
    truck.rotation.y = 0.5;
    scene.add(truck);
    const me = kit.walker3d(THREE, 0x0a1014), them = kit.walker3d(THREE, 0x2a3640);
    scene.add(me, them);
    // breath in the cold
    const puffs = [0, 1].map(() => {
      const g = kit.glow(THREE, '#e8f2f6', 0.6);
      g.material.blending = THREE.NormalBlending;
      scene.add(g);
      return g;
    });

    // the cockpit, carried by the camera for the POV shot
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 0.6), new THREE.MeshBasicMaterial({ color: '#0b1216' }));
    dash.position.set(0, -0.42, -0.75);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.022, 8, 28), new THREE.MeshBasicMaterial({ color: '#05080a' }));
    wheel.position.set(-0.14, -0.3, -0.5);
    wheel.rotation.x = -0.35;
    const hands = [-1, 1].map((sx) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#1a2226' }));
      hnd.position.set(-0.14 + sx * 0.17, -0.27, -0.48);
      hnd.scale.set(1.3, 0.9, 1);
      return hnd;
    });
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.05), new THREE.MeshBasicMaterial({ color: '#06090b' }));
    pillarL.position.set(-0.7, 0, -0.68);
    pillarL.rotation.z = -0.35;
    const pillarR = pillarL.clone();
    pillarR.position.x = 0.7;
    pillarR.rotation.z = 0.35;
    const roofIn = new THREE.Mesh(new THREE.BoxGeometry(2, 0.16, 0.5), new THREE.MeshBasicMaterial({ color: '#06090b' }));
    roofIn.position.set(0, 0.37, -0.7);
    // frost on the windscreen: fern patterns drawn once, cleared from the bottom up
    const fc = document.createElement('canvas');
    fc.width = 512;
    fc.height = 256;
    const fx = fc.getContext('2d');
    const base = document.createElement('canvas');
    base.width = 512;
    base.height = 256;
    const bx = base.getContext('2d');
    bx.fillStyle = 'rgba(120,140,150,0.82)';
    bx.fillRect(0, 0, 512, 256);
    const fern = (x, y, a, len, depth, seed) => {
      if (depth <= 0 || len < 3) return;
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      bx.strokeStyle = `rgba(200,215,222,${0.3 + depth * 0.08})`;
      bx.lineWidth = depth * 0.7;
      bx.beginPath();
      bx.moveTo(x, y);
      bx.lineTo(x2, y2);
      bx.stroke();
      fern(x2, y2, a + (rnd(seed, depth) - 0.5) * 0.4, len * 0.8, depth - 1, seed + 1);
      fern(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a + 0.9, len * 0.5, depth - 1, seed + 7);
      fern(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5, a - 0.9, len * 0.5, depth - 1, seed + 13);
    };
    for (let i = 0; i < 26; i++) fern(rnd(i, 20) * 512, rnd(i, 21) * 256, rnd(i, 22) * TAU, 30 + rnd(i, 23) * 30, 5, i * 17);
    const frostTex = new THREE.CanvasTexture(fc);
    frostTex.colorSpace = THREE.SRGBColorSpace;
    const frost = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: frostTex, transparent: true, depthWrite: false, fog: false }));
    frost.position.set(0, 0.02, -0.7);
    cab.add(frost, dash, wheel, ...hands, pillarL, pillarR, roofIn);
    cab.traverse((o) => { if (o.material) o.material.fog = false; });
    camera.add(cab);
    let lastClear = -1;
    const paintFrost = (clear) => {
      if (Math.abs(clear - lastClear) < 0.004) return;
      lastClear = clear;
      fx.clearRect(0, 0, 512, 256);
      fx.globalCompositeOperation = 'source-over';
      fx.drawImage(base, 0, 0);
      fx.globalCompositeOperation = 'destination-out';
      // the defroster's arc grows up from the bottom of the glass
      const g = fx.createRadialGradient(256, 300, 10, 256, 300, 40 + clear * 420);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.75, 'rgba(0,0,0,0.95)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fx.fillStyle = g;
      fx.fillRect(0, 0, 512, 256);
      frostTex.needsUpdate = true;
    };

    // the title shot: frost ferns growing over black glass, in 3D, close
    const ferns = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ color: '#cfe6f0', transparent: true, fog: false });
    for (let i = 0; i < 140; i++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 0.004), fm);
      const L = 0.03 + rnd(i, 30) * 0.12;
      seg.scale.x = L / 0.02;
      seg.position.set((rnd(i, 31) - 0.5) * 1.4, (rnd(i, 32) - 0.5) * 0.8, 0);
      seg.rotation.z = rnd(i, 33) * TAU;
      seg.userData.at = rnd(i, 34);
      ferns.add(seg);
    }
    // black glass behind the title frost
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ color: '#05090c', fog: false }));
    pane.position.z = -0.02;
    ferns.add(pane);
    scene.add(ferns);
    const look = new THREE.Vector3();

    return {
      scene,
      camera,
      update({ t, p, beat, bar: beats }) {
        const { i: shot, u } = cut(p, MARKS);
        const sunUp = shot >= 4 ? (shot === 4 ? smooth(0, 0.7, u) : 1) : 0;
        sun.intensity = 2.2 * sunUp;
        hemi.intensity = 0.6 + 0.4 * sunUp;
        scene.background.set('#0d1820').lerp(new THREE.Color('#9fb6c2'), sunUp * 0.8);
        scene.fog.color.set('#24343c').lerp(new THREE.Color('#c9d7dc'), sunUp * 0.7);
        bar.material.color.set('#dff4ff').multiplyScalar(0.7 + 0.3 * Math.sin(t * 50) * 0.2 + 0.3 * (1 - sunUp));
        barGlow.material.opacity = 0.9 * (1 - sunUp * 0.8);

        // crystals glitter on the beat once the light reaches them
        for (let i = 0; i < CN; i++) {
          const g = sunUp * Math.max(0, Math.sin(t * 3 + i * 1.7)) ** 8 + beat * 0.5 * (rnd(i, Math.floor(beats)) > 0.85 ? 1 : 0);
          crystals.setColorAt(i, cc.set('#5a6670').lerp(new THREE.Color('#ffffff'), Math.min(1, g)).multiplyScalar(0.8 + g * 1.6));
        }
        crystals.instanceColor.needsUpdate = true;

        ferns.visible = shot === 0;
        ferns.children.forEach((s) => { if (s.userData.at !== undefined) s.visible = s.userData.at < smooth(0, 0.9, u) + 0.05; });
        cab.visible = shot === 2;
        if (shot === 2) paintFrost(smooth(0.2, 1, u));

        truck.userData.gate.rotation.x = shot === 5 ? 1.25 : 0;
        truck.visible = shot !== 2 && shot !== 0; // inside it, the cockpit rides on the camera instead
        // the ronin and the other one
        me.visible = shot === 3 || shot === 4 || shot === 5;
        them.visible = shot >= 2;
        me.rotation.set(0, 0, 0);
        them.rotation.set(0, 0, 0);
        if (shot === 2) them.position.set(-2.2, 0, -6.4);
        if (shot === 3) {
          me.position.set(-1.6, 0, 1.6);
          me.rotation.y = -Math.PI / 2;
          them.position.set(0.2, 0, 1.6);
          them.rotation.y = Math.PI / 2;
        }
        if (shot === 4) {
          me.position.set(-4, 0.04, -14);
          kit.dance3d(me, beats / 2);
          them.position.set(3.5, 0, -11);
          them.rotation.y = -Math.PI / 3;
        }
        if (shot === 5) {
          // sitting on the tailgate, legs over the edge
          const back = new THREE.Vector3(0, 0, 2.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), truck.rotation.y).add(truck.position);
          me.position.set(back.x - 0.35, 0.55, back.z);
          them.position.set(back.x + 0.45, 0.55, back.z - 0.2);
          me.scale.set(1, 0.8, 1);
          them.scale.set(1, 0.8, 1);
        } else {
          me.scale.set(1, 1, 1);
          them.scale.set(1, 1, 1);
        }
        puffs.forEach((pf, n) => {
          const who = n ? them : me, ph = ((t * 0.5 + n * 0.5) % 1);
          pf.visible = shot === 3;
          pf.position.set(who.position.x + (n ? -1 : 1) * (0.3 + ph * 0.5), 1.45 + ph * 0.3, who.position.z);
          pf.material.opacity = 0.5 * (1 - ph);
          pf.scale.setScalar(0.3 + ph * 0.8);
        });

        camera.fov = 55;
        if (shot === 0) {
          camera.position.set(0, 1.6, 30.9);
          ferns.position.set(0, 1.6, 30);
          look.set(0, 1.6, 30);
        } else if (shot === 1) {
          camera.position.set(lerp(9, 7, u), 2.2, 9);
          look.set(0, 1, -2);
        } else if (shot === 2) {
          // through the ronin's eyes, from the driver's seat
          const seat = new THREE.Vector3(-0.45, 1.5, 0.3).applyAxisAngle(new THREE.Vector3(0, 1, 0), truck.rotation.y).add(truck.position);
          camera.position.copy(seat);
          look.set(seat.x - Math.sin(truck.rotation.y) * 10, 1.3, seat.z - Math.cos(truck.rotation.y) * 10);
        } else if (shot === 3) {
          camera.position.set(-0.7, 2.2, 13);
          look.set(-0.7, 0.9, 1.6);
          camera.fov = 30;
        } else if (shot === 4) {
          camera.position.set(lerp(2, 0, u), 1.2, -4);
          look.set(-4, 1, -14);
        } else {
          camera.position.set(lerp(-6, -10, u), lerp(3, 5, u), lerp(10, 14, u));
          look.set(0, 0.8, 0);
        }
        camera.updateProjectionMatrix();
        camera.lookAt(look);
      },
    };
  },
};
