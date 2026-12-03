// Something About Us (instrumental) — closeness without words; a warm,
// weightless drift.
// STYLE: a vaporwave grid in 3D: magenta lines racing to a striped sun, cyan
// wireframe hills, deep blue sky, floating wireframe shapes in the dark.
// STORY: the ronin drives the grid toward the sun until the road lets go; the
// SUV lifts into the stars, the ronin floats alongside it, and they come down
// on a small island of grid where the ronin dances under the sun.
//   0 the grid and the striped sun (title)
//   1 alongside: the SUV gliding over the grid
//   2 the driver's seat: the hood tips up, the grid falls away (first person)
//   3 weightless: the ronin turning slowly beside the floating SUV
//   4 a small island of grid; the ronin dances
//   5 wide: the island tiny among the stars and the sun
const MARKS = [0, 0.16, 0.32, 0.5, 0.66, 0.82];

export default {
  kind: '3d',
  look: { fg: '#f4e9ff', accent: '#ff5fb4', scrim: '#07152e' },
  style: { overlay: 'grain', grade: 'saturate(1.15)', type: 'caps' },
  bloom: { strength: 0.55, radius: 0.45, threshold: 0.7 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Some feelings never needed words.' },
    { at: 0.32, until: 0.49, text: 'Somewhere along the way, the road lets go.' },
    { at: 0.5, until: 0.65, text: 'No up, no down. Only the drift, and who you are thinking of.' },
    { at: 0.66, until: 0.81, text: 'Land somewhere soft. Move a little.' },
    { at: 0.84, until: 0.97, text: 'Whatever this is, it is ours.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 4000);
    scene.add(camera);
    const look = new THREE.Vector3();

    // sky: deep blue overhead, magenta haze at the horizon
    const skyGeo = new THREE.SphereGeometry(2000, 32, 16);
    const sc = new Float32Array(skyGeo.attributes.position.count * 3), c = new THREE.Color();
    const TOP = new THREE.Color('#07152e'), MID = new THREE.Color('#2e1f5e'), LOW = new THREE.Color('#ff4fa3');
    for (let i = 0; i < skyGeo.attributes.position.count; i++) {
      const y = skyGeo.attributes.position.getY(i) / 2000;
      c.copy(LOW).lerp(MID, smooth(-0.05, 0.18, y)).lerp(TOP, smooth(0.15, 0.6, y));
      if (y < -0.05) c.copy(TOP);
      sc.set([c.r, c.g, c.b], i * 3);
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
    const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false }));
    scene.add(sky);

    // the striped sun
    const sCan = document.createElement('canvas');
    sCan.width = sCan.height = 256;
    const sx = sCan.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 256);
    sg.addColorStop(0, '#ffe66a');
    sg.addColorStop(1, '#ff3f9a');
    sx.fillStyle = sg;
    sx.beginPath();
    sx.arc(128, 128, 126, 0, TAU);
    sx.fill();
    sx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 8; i++) sx.fillRect(0, 140 + i * 14, 256, 2 + i * 1.2);
    const sunMesh = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sCan), transparent: true, depthWrite: false }));
    sunMesh.position.set(0, 90, -1500);
    scene.add(sunMesh);

    // stars
    const S = 1600, sp = new Float32Array(S * 3);
    for (let i = 0; i < S; i++) {
      const a = rnd(i, 1) * TAU, e = Math.asin(rnd(i, 2) * 2 - 1), r = 1200 + rnd(i, 3) * 500;
      sp.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#cfe0ff', size: 2, sizeAttenuation: false, transparent: true }));
    scene.add(stars);

    // the grid: lines toward the sun and across, scrolling toward us
    const CELL = 8, gl = [];
    for (let x = -40; x <= 40; x++) gl.push(x * CELL, 0, 40, x * CELL, 0, -1400);
    for (let z = 0; z <= 180; z++) gl.push(-320, 0, 40 - z * CELL, 320, 0, 40 - z * CELL);
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
    const grid = new THREE.LineSegments(gridGeo, new THREE.LineBasicMaterial({ color: '#ff3fae' }));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(700, 1500), new THREE.MeshBasicMaterial({ color: '#0a0620' }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -0.05, -680);
    const ground = new THREE.Group();
    ground.add(floor, grid);

    // cyan wireframe hills on both sides
    for (const s of [-1, 1]) {
      const hg = new THREE.PlaneGeometry(260, 1300, 14, 40);
      hg.rotateX(-Math.PI / 2);
      const hp = hg.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const x = hp.getX(i), z = hp.getZ(i), edge = smooth(-130, 130, x * s);
        hp.setY(i, edge * (20 + 40 * Math.abs(Math.sin(z * 0.013 + x * 0.02))) * (0.6 + 0.4 * rnd(i, 7)));
      }
      const hills = new THREE.LineSegments(new THREE.WireframeGeometry(hg), new THREE.LineBasicMaterial({ color: '#36e0ff', transparent: true, opacity: 0.55 }));
      hills.position.set(s * 230, 0, -700);
      ground.add(hills);
    }
    scene.add(ground);

    // floating shapes for the weightless part
    const shapes = new THREE.Group();
    const geos = [new THREE.OctahedronGeometry(1), new THREE.TetrahedronGeometry(1), new THREE.TorusGeometry(1, 0.3, 6, 12), new THREE.BoxGeometry(1.4, 1.4, 1.4)];
    for (let i = 0; i < 40; i++) {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geos[i % 4]), new THREE.LineBasicMaterial({ color: i % 2 ? '#36e0ff' : '#ff5fb4' }));
      e.userData = { x: (rnd(i, 11) - 0.5) * 80, y: (rnd(i, 12) - 0.5) * 50, z: -10 - rnd(i, 13) * 120, s: 0.6 + rnd(i, 14) * 2.5, r: rnd(i, 15) };
      shapes.add(e);
    }
    scene.add(shapes);

    // the island: a small round patch of grid in space
    const island = new THREE.Group();
    const il = [];
    for (let k = -6; k <= 6; k++) {
      const half = Math.sqrt(Math.max(0, 36 - k * k)) * 2;
      il.push(k * 2, 0, -half, k * 2, 0, half, -half, 0, k * 2, half, 0, k * 2);
    }
    const ig = new THREE.BufferGeometry();
    ig.setAttribute('position', new THREE.Float32BufferAttribute(il, 3));
    island.add(new THREE.LineSegments(ig, new THREE.LineBasicMaterial({ color: '#ff3fae' })));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(12.2, 40), new THREE.MeshBasicMaterial({ color: '#0a0620' }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = -0.03;
    island.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.08, 6, 64), new THREE.MeshBasicMaterial({ color: '#36e0ff' }));
    rim.rotation.x = Math.PI / 2;
    island.add(rim);
    scene.add(island);

    const truck = kit.suv3d(THREE, { paint: 0x14102c, glass: 0x36e0ff, head: 0xfff2ff, tail: 0xff3f6a });
    const me = kit.walker3d(THREE, 0x05030f);
    const meRim = kit.glow(THREE, '#ff5fb4', 3.2);
    meRim.position.y = 1;
    me.add(meRim);
    scene.add(truck, me);

    // first person: the hood and the dash, carried in front of the eye
    const cab = new THREE.Group(), cabMat = new THREE.MeshBasicMaterial({ color: '#0d0a22' });
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.6), cabMat);
    hood.position.set(0, -0.7, -1.6);
    hood.rotation.x = 0.12;
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 0.4), cabMat);
    dash.position.set(0, -0.62, -0.75);
    const glowLine = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: '#36e0ff' }));
    glowLine.position.set(0, -0.46, -0.74);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 8, 24), cabMat);
    wheel.position.set(-0.4, -0.45, -0.6);
    wheel.rotation.x = -0.4;
    cab.add(hood, dash, glowLine, wheel);
    for (const s of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.8, 0.1), cabMat);
      pillar.position.set(s * 1.05, 0.1, -1.0);
      pillar.rotation.z = s * 0.3;
      cab.add(pillar);
    }
    camera.add(cab);

    return {
      scene,
      camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const space = shot >= 3;
        const lift = shot === 2 ? smooth(0.15, 1, u) : 0;

        ground.visible = !space;
        ground.position.set(0, -lift * 90, (t * 24) % CELL);
        island.visible = shot >= 4;
        shapes.visible = shot >= 2;
        cab.visible = shot === 2;
        sunMesh.position.set(0, space ? 40 : 90, -1500);
        sunMesh.scale.setScalar(1 + 0.03 * beat);
        sky.material.opacity = 1;

        shapes.children.forEach((e, i) => {
          const d = e.userData;
          e.position.set(d.x + Math.sin(t * 0.2 + i) * 2, d.y + Math.cos(t * 0.17 + i) * 2 + (shot === 2 ? 20 : 0), d.z + (shot === 2 ? -60 : 0));
          e.rotation.set(t * 0.3 * d.r, t * 0.2 + i, 0);
          e.scale.setScalar(d.s);
        });

        // the SUV and the ronin in each shot
        truck.visible = shot !== 2;
        me.visible = shot >= 3;
        truck.rotation.set(0, 0, 0);
        const wheelsTurn = shot <= 1;
        for (const wh of truck.userData.wheels) wh.rotation.x = wheelsTurn ? -t * 10 : 0;
        if (shot <= 1) truck.position.set(0, 0.02 + Math.sin(t * 3) * 0.02, 0);
        if (shot === 3) {
          truck.position.set(-3, Math.sin(t * 0.5) * 0.4, -6);
          truck.rotation.set(Math.sin(t * 0.3) * 0.2, t * 0.12, Math.sin(t * 0.25) * 0.15);
          me.position.set(2, 1 + Math.sin(t * 0.6) * 0.5, -5);
          me.rotation.set(Math.sin(t * 0.4) * 0.5, t * 0.3, Math.cos(t * 0.35) * 0.4);
        }
        if (shot >= 4) {
          island.position.set(0, 0, 0);
          truck.position.set(-5, 0, 2);
          truck.rotation.set(0, 0.5, 0);
          me.position.set(1.5, 0, 0);
          me.rotation.set(0, 0, 0);
          kit.dance3d(me, bar / 2, 0.3);
        }

        // cameras
        if (shot === 0) { camera.position.set(0, lerp(3, 5, u), 14); look.set(0, 12, -400); }
        if (shot === 1) { camera.position.set(7.5, 1.8, lerp(-2, 3, u)); look.set(0, 1, -3); }
        if (shot === 2) {
          camera.position.set(-0.4, 1.7 + lift * 4, 0);
          look.set(-0.4, 1.7 + lift * 40, -60);
          cab.rotation.x = -lift * 0.15;
        }
        if (shot === 3) {
          const a = t * 0.1;
          camera.position.set(Math.sin(a) * 12 - 1, 2 + Math.sin(t * 0.2), -5 + Math.cos(a) * 12);
          look.set(-0.5, 0.8, -5.5);
        }
        if (shot === 4) { camera.position.set(lerp(6, 5, u), 1.6, lerp(7, 6, u)); look.set(1, 1.2, 0); }
        if (shot === 5) { camera.position.set(lerp(20, 60, u), lerp(10, 30, u), lerp(40, 120, u)); look.set(0, 0, 0); }
        camera.lookAt(look);
      },
    };
  },
};
