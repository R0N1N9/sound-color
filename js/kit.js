// Shared helpers for track scenes.
export { rnd, clamp, mix, walker } from './scenes.js';
import { clamp, walker } from './scenes.js';

export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Musical time. every(f, 8) splits the song into runs of 8 beats: i counts
// them, u runs 0..1 through the current one, hit flashes on its first beat
// and falls away within the beat. Cut angles, swap props or fire an event on
// it so something new lands on the music every few bars.
export function every(f, beats) {
  const x = f.bar / beats, i = Math.floor(x);
  return { i, u: x - i, hit: Math.exp(-4 * (f.bar - i * beats)) };
}

// A bounce that lands on every beat (0 at the hit, 1 halfway between): for
// steps, nods, bobbing heads, swinging lamps.
export const bounce = (f) => Math.abs(Math.sin(Math.PI * f.bar));

// Which shot of a film is on screen. marks are the scroll positions where each
// shot begins (the first is usually 0). Returns the shot number and how far
// through it we are, so a film can cut hard between shots like a movie.
export function cut(p, marks) {
  let i = 0;
  while (i < marks.length - 1 && p >= marks[i + 1]) i++;
  const end = marks[i + 1] ?? 1;
  return { i, u: clamp((p - marks[i]) / (end - marks[i])) };
}

// The walker in 3D: straw hat, cloak, sword. About 1.7 units tall, feet at y=0.
export function walker3d(THREE, color = 0x050505) {
  const m = new THREE.MeshBasicMaterial({ color });
  const g = new THREE.Group();
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 20), m);
  hat.position.y = 1.58;
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.5, 14), m);
  body.position.y = 0.75;
  const sword = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.035, 0.035), m);
  sword.position.set(0.15, 0.8, 0.12);
  sword.rotation.z = -0.3;
  g.add(hat, body, sword);
  return g;
}

// A soft round glow as a sprite.
export function glow(THREE, color, size) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(c), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  s.scale.set(size, size, 1);
  return s;
}

// A soft round dot texture, for Points.
export function dot(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// The SUV, side on, in 2D: boxy, roof rack with gear, facing right (dir -1
// flips it). Same scale as walker(): at the same s the two belong together.
// About 9s long and 4s tall, wheels on the ground at y.
//   glass  window colour (omit for a pure silhouette)   lights  0..1 headlights and beam
//   spin   wheel angle, for driving                     open    0..1 tailgate lifted, for camp
export function suv(ctx, x, y, s, color, { dir = 1, glass, lights = 0, spin = 0, open = 0, lamp = '#ffe9b0' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * s, s);
  if (lights > 0) {
    const g = ctx.createLinearGradient(4.4, 0, 15, 0);
    g.addColorStop(0, lamp);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha *= 0.35 * lights;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(4.4, -2);
    ctx.lineTo(15, -3.4);
    ctx.lineTo(15, 0);
    ctx.lineTo(4.4, -1.6);
    ctx.fill();
    ctx.globalAlpha /= 0.35 * lights;
  }
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.beginPath();
  for (const [px, py] of [[-4.5, -0.9], [-4.5, -2.4], [-4.3, -3.7], [1.1, -3.7], [2.1, -2.45], [4.3, -2.25], [4.55, -1.7], [4.55, -0.9]]) ctx.lineTo(px, py);
  ctx.fill();
  // roof rack, a case and a bedroll
  ctx.fillRect(-3.9, -3.98, 4.6, 0.12);
  ctx.fillRect(-3.3, -4.45, 1.9, 0.5);
  ctx.beginPath();
  ctx.ellipse(-0.4, -4.2, 0.75, 0.26, 0, 0, TAU);
  ctx.fill();
  if (open > 0) {
    ctx.lineWidth = 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.3, -3.65);
    ctx.lineTo(-4.3 - 1.7 * open, -3.65 - 0.75 * open);
    ctx.stroke();
  }
  for (const wx of [-2.8, 2.8]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(wx, -0.9, 0.95, 0, TAU);
    ctx.fill();
    if (glass) {
      ctx.strokeStyle = glass;
      ctx.lineWidth = 0.12;
      ctx.beginPath();
      ctx.arc(wx, -0.9, 0.4, 0, TAU);
      for (let a = 0; a < 3; a++) {
        ctx.moveTo(wx, -0.9);
        ctx.lineTo(wx + Math.cos(spin + (a * TAU) / 3) * 0.4, -0.9 + Math.sin(spin + (a * TAU) / 3) * 0.4);
      }
      ctx.stroke();
    }
  }
  if (glass) {
    ctx.fillStyle = glass;
    for (const win of [[[-3.95, -3.4], [-1.6, -3.4], [-1.6, -2.6], [-4.08, -2.6]], [[-1.35, -3.4], [0.95, -3.4], [1.6, -2.6], [-1.35, -2.6]]]) {
      ctx.beginPath();
      for (const [px, py] of win) ctx.lineTo(px, py);
      ctx.fill();
    }
  }
  if (lights > 0) {
    ctx.fillStyle = lamp;
    ctx.fillRect(4.15, -2.1, 0.4, 0.32);
    ctx.fillStyle = '#e0352b';
    ctx.fillRect(-4.56, -2.3, 0.14, 0.45);
  }
  ctx.restore();
}

// The SUV in 3D: nose toward -z, wheels on y=0, about 4.8 long and 2 tall
// (walker3d is 1.7). group.userData.wheels spin on x for driving;
// group.userData.gate lifts (positive rotation.x, about 1.2) for camp; lights adds lamps and halos.
export function suv3d(THREE, { paint = 0x0a0a0a, glass = 0x1b2434, lights = true, head = 0xfff2cc, tail = 0xff2a3a } = {}) {
  const P = new THREE.MeshBasicMaterial({ color: paint, fog: false }), G = new THREE.MeshBasicMaterial({ color: glass, fog: false });
  const box = (w, h, d, m, x, y, z) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z);
    return b;
  };
  const g = new THREE.Group();
  g.add(
    box(1.95, 0.8, 4.8, P, 0, 0.85, 0), // body
    box(1.8, 0.7, 3.0, G, 0, 1.6, 0.75), // cabin glass
    box(1.86, 0.09, 3.1, P, 0, 1.98, 0.75), // roof
    box(1.6, 0.05, 2.5, P, 0, 2.12, 0.8), // rack
    box(1.2, 0.28, 0.9, P, 0, 2.28, 1.3), // case
    box(1.9, 0.72, 0.12, P, 0, 1.6, -0.2), // pillars
    box(1.9, 0.72, 0.12, P, 0, 1.6, 0.9),
    box(2.0, 0.18, 0.12, P, 0, 0.55, -2.42), // bumper
  );
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 10), P);
  roll.rotation.z = Math.PI / 2;
  roll.position.set(0, 2.3, 0.2);
  g.add(roll);
  const gate = new THREE.Group();
  gate.position.set(0, 1.98, 2.3);
  // hinged so that a positive rotation.x lifts the gate up and out behind the car
  gate.rotation.order = 'YXZ';
  gate.rotation.y = Math.PI;
  gate.add(box(1.8, 0.7, 0.08, P, 0, -0.35, 0));
  g.add(gate);
  const wheels = [];
  const wg = new THREE.CylinderGeometry(0.46, 0.46, 0.32, 16), wm = new THREE.MeshBasicMaterial({ color: 0x020202, fog: false });
  for (const sx of [-1, 1]) for (const sz of [-1.5, 1.5]) {
    const w = new THREE.Mesh(wg, wm);
    w.rotation.z = Math.PI / 2;
    w.position.set(sx * 0.98, 0.46, sz);
    wheels.push(w);
    g.add(w);
    if (lights) {
      const front = sz < 0;
      const l = box(0.4, 0.16, 0.06, new THREE.MeshBasicMaterial({ color: front ? head : tail, fog: false }), sx * 0.66, 1.0, front ? -2.42 : 2.42);
      const halo = glow(THREE, front ? head : tail, front ? 1.4 : 0.9);
      halo.position.copy(l.position);
      g.add(l, halo);
    }
  }
  g.userData = { wheels, gate };
  return g;
}

// The ronin dancing, in 2D: sways and hops on the beat, arms up, turning
// every eight beats. bar is the running beat count (f.bar).
export function dancer(ctx, x, y, s, color, bar) {
  const sway = Math.sin(bar * Math.PI), hop = Math.abs(Math.sin(bar * Math.PI)) * s * 0.35;
  const turn = Math.cos(Math.min(1, (bar % 8) / 1.5) * Math.PI * 2); // a spin at the top of every eight
  ctx.save();
  ctx.translate(x, y - hop);
  ctx.rotate(sway * 0.16);
  ctx.scale(turn < 0 ? Math.min(-0.25, turn) : Math.max(0.25, turn), 1);
  walker(ctx, 0, 0, s, color);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, s * 0.16);
  ctx.lineCap = 'round';
  for (const d of [-1, 1]) {
    const lift = 0.5 + 0.5 * Math.sin(bar * Math.PI + (d > 0 ? 0 : Math.PI));
    ctx.beginPath();
    ctx.moveTo(d * 0.3 * s, -2.1 * s);
    ctx.lineTo(d * (0.9 + 0.3 * lift) * s, (-2.0 - 1.1 * lift) * s);
    ctx.stroke();
  }
  ctx.restore();
}

// The ronin taking a photograph, in 2D: camera raised toward dir (1 right,
// -1 left). flash 0..1 fires the bulb.
export function shooter(ctx, x, y, s, color, { dir = 1, flash = 0 } = {}) {
  walker(ctx, x, y, s, color);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath(); // both arms up to the camera
  ctx.moveTo(0.2 * s, -1.9 * s);
  ctx.lineTo(0.75 * s, -2.3 * s);
  ctx.stroke();
  ctx.fillRect(0.6 * s, -2.62 * s, 0.62 * s, 0.42 * s);
  ctx.fillRect(1.2 * s, -2.52 * s, 0.2 * s, 0.24 * s);
  if (flash > 0) {
    const g = ctx.createRadialGradient(1.3 * s, -2.5 * s, 0, 1.3 * s, -2.5 * s, s * 5 * flash);
    g.addColorStop(0, `rgba(255,255,255,${flash})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-4 * s, -8 * s, 12 * s, 12 * s);
  }
  ctx.restore();
}

// The same two things for walker3d figures. Call every frame after placing
// the figure: dance3d sways, hops and turns it (face = which way it faces); shoot3d adds (once) and
// raises a little camera with a flash sprite, returning how bright it is.
export function dance3d(figure, bar, face = 0) {
  figure.position.y += Math.abs(Math.sin(bar * Math.PI)) * 0.14;
  figure.rotation.z = Math.sin(bar * Math.PI) * 0.16;
  figure.rotation.y = face + smooth(0, 1.5, bar % 8) * TAU;
}
export function shoot3d(THREE, figure, bar) {
  let cam = figure.userData.cam;
  if (!cam) {
    cam = new THREE.Group();
    cam.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.14), figure.children[0].material));
    const bulb = glow(THREE, 0xffffff, 3);
    bulb.position.set(0, 0.05, -0.15);
    cam.add(bulb);
    cam.userData.bulb = bulb;
    cam.position.set(0, 1.32, -0.42);
    figure.add(cam);
    figure.userData.cam = cam;
  }
  const flash = Math.exp(-7 * ((bar / 4) % 1) * 4);
  cam.userData.bulb.material.opacity = flash;
  cam.userData.bulb.scale.setScalar(0.4 + 4 * flash);
  return flash;
}

// ---------- Jaga Jaga: the same man, without his hat ----------
// The playlist's films share one character, redrawn in each film's own style.
// He is the ronin bare-headed: the hat falls when his mind breaks and goes
// back on near the end. While he is unwell he has a second outline, out of
// step with the first. His demons are his own shape with white eyes.

// The man in 2D, feet at (x, y), about 3.2 * s tall.
//   hat    0..1: 1 wears the straw hat, 0 is bare-headed
//   split  0..1 how far the second outline has come away; at moves it (pass f.t)
//   ghost  the second outline's colour; line draws him as an outline only
export function soul(ctx, x, y, s, color, { hat = 0, split = 0, at = 0, ghost = color, line = 0, sword = true } = {}) {
  const shape = (ox, oy, stroke) => {
    ctx.beginPath(); // cloak
    ctx.moveTo(x + ox - 0.3 * s, y + oy - 2.5 * s);
    ctx.lineTo(x + ox + 0.3 * s, y + oy - 2.5 * s);
    ctx.lineTo(x + ox + 0.62 * s, y + oy);
    ctx.lineTo(x + ox - 0.62 * s, y + oy);
    ctx.closePath();
    stroke ? ctx.stroke() : ctx.fill();
    ctx.beginPath(); // head
    ctx.arc(x + ox, y + oy - 2.82 * s, 0.34 * s, 0, TAU);
    stroke ? ctx.stroke() : ctx.fill();
    if (hat > 0.5) {
      ctx.beginPath();
      ctx.moveTo(x + ox - 0.95 * s, y + oy - 2.72 * s);
      ctx.lineTo(x + ox, y + oy - 3.4 * s);
      ctx.lineTo(x + ox + 0.95 * s, y + oy - 2.72 * s);
      ctx.closePath();
      stroke ? ctx.stroke() : ctx.fill();
    }
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (split > 0.01) {
    ctx.strokeStyle = ghost;
    ctx.lineWidth = Math.max(1, s * 0.09);
    shape(Math.cos(at * 3.1) * split * 0.55 * s + split * 0.3 * s, Math.sin(at * 4.3) * split * 0.3 * s, true);
  }
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, s * 0.1);
  shape(0, 0, !!line);
  if (sword) {
    ctx.lineWidth = Math.max(1, s * 0.12);
    ctx.beginPath();
    ctx.moveTo(x - 0.7 * s, y - 1.55 * s);
    ctx.lineTo(x + 1.35 * s, y - 1.0 * s);
    ctx.stroke();
  }
  ctx.restore();
}

// The hat by itself (falling, lying on the ground, picked up). (x, y) is the
// middle of its brim; rot tips it.
export function hat(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-0.95 * s, 0);
  ctx.lineTo(0, -0.68 * s);
  ctx.lineTo(0.95 * s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A demon in 2D: his own shape, taller and bent, with white eyes. open 0..1
// widens the eyes; reach 0..1 stretches an arm toward dir.
export function demon(ctx, x, y, s, color = '#000', { eyes = '#fff', open = 1, reach = 0, dir = 1, at = 0 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = ctx.strokeStyle = color;
  const sway = Math.sin(at * 2.3) * 0.12 * s;
  ctx.beginPath();
  ctx.moveTo(-0.7 * s, 0);
  ctx.quadraticCurveTo(-0.5 * s + sway, -1.8 * s, -0.28 * s + sway, -2.9 * s);
  ctx.lineTo(0.5 * s + sway, -2.9 * s);
  ctx.quadraticCurveTo(0.75 * s + sway, -1.6 * s, 0.85 * s, 0);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0.22 * s + sway, -3.2 * s, 0.4 * s, 0, TAU);
  ctx.fill();
  if (reach > 0) {
    ctx.lineWidth = Math.max(1, s * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.4 * s + sway, -2.4 * s);
    ctx.quadraticCurveTo((0.9 + reach) * s, -2.9 * s, (0.9 + 1.6 * reach) * s, (-2.3 + 0.4 * Math.sin(at * 5)) * s);
    ctx.stroke();
  }
  ctx.fillStyle = eyes;
  for (const ex of [0.1, 0.38]) {
    ctx.beginPath();
    ctx.ellipse(ex * s + sway, -3.22 * s, 0.07 * s, 0.1 * s * Math.max(0.15, open), 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// The man in 3D, about 1.75 units tall, feet at y = 0. userData: hat (hide it
// with .visible), twin (a wire copy of him to pull out of step; hidden at first).
export function soul3d(THREE, { color = 0x050505, ghost = 0xffffff, hat = false } = {}) {
  const m = new THREE.MeshBasicMaterial({ color });
  const g = new THREE.Group();
  const build = (mat) => {
    const b = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.45, 14), mat);
    body.position.y = 0.725;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), mat);
    head.position.y = 1.56;
    b.add(body, head);
    return b;
  };
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 20), m);
  cap.position.y = 1.78;
  cap.visible = hat;
  const sword = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.035, 0.035), m);
  sword.position.set(0.15, 0.8, 0.12);
  sword.rotation.z = -0.3;
  const twin = build(new THREE.MeshBasicMaterial({ color: ghost, wireframe: true, transparent: true, opacity: 0.6 }));
  twin.visible = false;
  g.add(build(m), cap, sword, twin);
  g.userData = { hat: cap, twin, material: m };
  return g;
}

// A demon in 3D: a tall bent shape with two white eyes. userData.eyes is the
// eyes' material (fade or flare it).
export function demon3d(THREE, { color = 0x000000, eyes = 0xffffff } = {}) {
  const m = new THREE.MeshBasicMaterial({ color });
  const e = new THREE.MeshBasicMaterial({ color: eyes, fog: false });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.1, 12), m);
  body.position.y = 1.05;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), m);
  head.position.set(0, 2.2, 0.12);
  g.add(body, head);
  for (const x of [-0.1, 0.1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), e);
    eye.position.set(x, 2.22, 0.36);
    g.add(eye);
  }
  g.rotation.x = 0.12;
  g.userData = { eyes: e, material: m };
  return g;
}
