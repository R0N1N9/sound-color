// Miami (Original Mix) — Jasper Byrne. Restless late-night motion: neon, heat, a city that
// will not sleep, and the pull to keep driving until the sky changes.
// STYLE: 80s airbrush neon: soft sprayed gradients, glowing tube outlines, haze.
// STORY: three in the morning on the strip. The ronin cruises, stops under a buzzing sign
// to dance, drives on to the shore and watches the dark turn pink.
//   0 a buzzing sign, palms (title)          1 alongside the SUV on the strip
//   2 first person: wheel, hands, neon road   3 parked under the sign, dancing
//   4 the shore road, the moon on the water   5 parked at the sea; the dark goes pink
const MARKS = [0, 0.16, 0.32, 0.48, 0.64, 0.82];

export default {
  kind: '3d',
  look: { fg: '#ffe6f6', accent: '#ff3fa8', scrim: '#14061a' },
  style: { overlay: 'grain', grade: 'saturate(1.3) blur(0.5px)', type: 'sans' },
  bloom: { strength: 0.8, radius: 0.7, threshold: 0.45 },
  acts: [
    { at: 0.16, until: 0.31, text: 'Three in the morning and still driving.' },
    { at: 0.32, until: 0.47, text: 'Every street lit like it is the only one.' },
    { at: 0.48, until: 0.63, text: 'Stop where the buzzing is loudest. Move.' },
    { at: 0.64, until: 0.81, text: 'Then the city runs out of road.' },
    { at: 0.84, until: 0.97, text: 'Watch the dark go pink. Then go home.' },
  ],
  setup({ THREE, kit }) {
    const { rnd, smooth, lerp, cut, TAU } = kit;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#2a0f3a', 30, 180);
    const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 1200);

    // the sky, sprayed on: deep violet to hot pink at the horizon
    const skyGeo = new THREE.SphereGeometry(600, 32, 16);
    const col = new Float32Array(skyGeo.attributes.position.count * 3);
    skyGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
    const TOP = new THREE.Color('#100822'), LOW = new THREE.Color('#e0408a'), DAWN = new THREE.Color('#ffb0a0'), c = new THREE.Color();
    const paintSky = (dawn) => {
      const pos = skyGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) / 600;
        c.copy(TOP).lerp(LOW.clone().lerp(DAWN, dawn), Math.pow(1 - Math.max(0, y), 3 - dawn));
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
    for (const x of [-4.5, 4.5]) {
      const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 800), new THREE.MeshBasicMaterial({ color: '#ff3fa8' }));
      edge.rotation.x = -Math.PI / 2;
      edge.position.set(x, 0.02, 0);
      scene.add(edge);
    }

    // the strip: palms and signs on a loop that slides past while driving
    const L = 180, strip = [];
    const dark = new THREE.MeshBasicMaterial({ color: '#07030c' });
    const neon = ['#ff3fa8', '#3ff0ff', '#ffe04a', '#b05cff'];
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1, g = new THREE.Group();
      if (i % 3) {
        // a palm: dark trunk, fronds traced in tube light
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
        g.position.x = side * (7 + rnd(i, 2) * 3);
      } else {
        // a sign on a pole, a glowing panel with a soft halo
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
      strip.push(g);
      scene.add(g);
    }

    // the arcade: a low building, a sign that says so in the ronin's own words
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
    arcade.add(front, sign, signGlow);
    arcade.position.set(-11, 0, -20);
    arcade.rotation.y = Math.PI / 2;
    scene.add(arcade);

    // the sea at the end of the road
    const sea = new THREE.Group();
    const water = new THREE.Mesh(new THREE.PlaneGeometry(800, 400), new THREE.MeshBasicMaterial({ color: '#341660' }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.03, -220);
    sea.add(water);
    const glints = [];
    for (let i = 0; i < 40; i++) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(2 + rnd(i, 3) * 4, 0.15), new THREE.MeshBasicMaterial({ color: '#ffb0dc', transparent: true }));
      g.rotation.x = -Math.PI / 2;
      g.position.set(-60 + (rnd(i, 4) - 0.5) * 18, 0.05, -30 - i * 6);
      glints.push(g);
      sea.add(g);
    }
    scene.add(sea);

    const suv = kit.suv3d(THREE, { paint: 0x1a0e2a, glass: 0x3a1a4a });
    scene.add(suv);
    const me = kit.walker3d(THREE, 0xff5ab8); // lit pink by the signs
    scene.add(me);

    // first person: dash, wheel, two hands, the gauges glowing cyan
    const cab = new THREE.Group();
    const dash = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.6), new THREE.MeshBasicMaterial({ color: '#0a0510' }));
    dash.position.set(0, -0.55, -0.9);
    const gauge = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.04), new THREE.MeshBasicMaterial({ color: '#1a7a8a' }));
    gauge.position.set(-0.05, -0.33, -0.62);
    gauge.rotation.x = -0.6;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 32), new THREE.MeshBasicMaterial({ color: '#05020a' }));
    wheel.position.set(-0.05, -0.42, -0.55);
    wheel.rotation.x = -0.5;
    const hands = [-1, 1].map((s) => {
      const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: '#2a1a2e' }));
      hnd.scale.set(1, 0.7, 1.4);
      hnd.position.set(s * 0.24, 0, 0);
      wheel.add(hnd);
      return hnd;
    });
    const pillars = [-1, 1].map((s) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: '#05020a' }));
      pl.position.set(s * 0.95, 0.05, -0.9);
      pl.rotation.z = s * 0.35;
      cab.add(pl);
      return pl;
    });
    cab.add(dash, gauge, wheel);
    camera.add(cab);
    scene.add(camera);

    const look = new THREE.Vector3();
    return {
      scene, camera,
      update({ t, p, beat, bar }) {
        const { i: shot, u } = cut(p, MARKS);
        const driving = shot === 1 || shot === 2 || shot === 4;
        const dist = driving ? t * 16 : 0;
        const onStrip = shot <= 3;

        strip.forEach((g, i) => {
          g.visible = onStrip;
          g.position.z = 20 - (((g.userData.base + dist) % L) + L) % L;
          if (g.userData.panel) {
            const buzz = rnd(i, Math.floor(t * 14)) < 0.08 ? 0.25 : 1; // a tube that stutters now and then
            g.userData.panel.material.color.set(neon[(i / 3) % 4 | 0]).multiplyScalar(buzz * (0.8 + 0.2 * beat));
          }
        });
        arcade.visible = shot === 0 || shot === 3;
        sea.visible = shot >= 4;
        signGlow.material.opacity = rnd(1, Math.floor(t * 9)) < 0.1 ? 0.3 : 0.9 + 0.1 * beat;
        glints.forEach((g, i) => { g.material.opacity = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2 + i)); });
        paintSky(shot === 5 ? smooth(0, 1, u) : 0);

        suv.visible = shot !== 0 && shot !== 2;
        suv.userData.wheels.forEach((w) => { w.rotation.x = driving ? -t * 12 : 0; });
        cab.visible = shot === 2;
        me.visible = shot === 3 || shot === 5;
        me.rotation.set(0, 0, 0);

        if (shot === 0) {
          camera.position.set(-2, 4.5, -5);
          look.set(-10, 6, -20);
        }
        if (shot === 1) {
          suv.position.set(1.8, 0, 0);
          suv.rotation.set(0, 0, 0);
          camera.position.set(-9 + Math.sin(t * 0.4) * 0.3, 1.4, lerp(4, 0, u));
          look.set(1.8, 1, -1);
        }
        if (shot === 2) {
          camera.position.set(1.4, 1.55 + Math.sin(t * 9) * 0.005, 0);
          look.set(1.4, 1.2, -30);
          wheel.rotation.z = Math.sin(t * 0.8) * 0.12;
        }
        if (shot === 3) {
          suv.position.set(-1.5, 0, -25);
          suv.rotation.set(0, 0.4, 0);
          me.position.set(-6, 0, -18.5);
          kit.dance3d(me, bar / 2, Math.PI / 2);
          camera.position.set(1, 1.3, -12);
          look.set(-6, 2.2, -19);
        }
        if (shot === 4) {
          suv.position.set(1.8, 0, 0);
          suv.rotation.set(0, 0, 0);
          camera.position.set(lerp(14, 10, u), 7, 10);
          look.set(-20, 0, -40);
        }
        if (shot === 5) {
          suv.position.set(-2, 0, -12);
          suv.rotation.set(0, -0.9, 0);
          me.position.set(-4.2, 0, -14);
          me.rotation.set(0, Math.PI / 2, 0);
          camera.position.set(4, lerp(1.6, 2.4, u), 2);
          look.set(-25, 6, -80);
        }
        camera.lookAt(look);
      },
    };
  },
};
