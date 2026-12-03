// Shared helpers for track scenes.
export { rnd, clamp, mix, walker } from './scenes.js';
import { clamp } from './scenes.js';

export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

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
