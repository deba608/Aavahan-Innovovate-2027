import * as THREE from 'three';
export const OBSIDIAN = new THREE.Color('#0c0d10'), GOLD = new THREE.Color('#c8a45c'), ICE = new THREE.Color('#a9cfe2');
export const FIRE_LIGHT = '#ff9d45', ICE_LIGHT = '#8fd0ff';
export const { clamp, lerp, smoothstep: smooth } = THREE.MathUtils;

/** Stepped-diamond outline from Sambalpuri ikat, used for ornament and terraces. */
export function steps(r) {
  const q = []; for (let i = 0; i < r; i++) q.push([i, -(r - i)], [i + 1, -(r - i)]);
  return [...q, ...q.map(([x, y]) => [-y, x]), ...q.map(([x, y]) => [-x, -y]), ...q.map(([x, y]) => [y, -x])];
}
export const ikatPath = (cx, cy, r, u) => 'M' + steps(r).map(([x, y]) => `${cx + x * u} ${cy + y * u}`).join('L') + 'Z';

export function noiseTexture(n = 256) {
  const f = new Float32Array(n * n);
  for (let o = 0, cells = 4, amp = .5; o < 5; o++, cells *= 2, amp /= 2) {
    const g = Float32Array.from({ length: cells * cells }, Math.random);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), at = (p, q) => g[(q % cells) * cells + p % cells];
      f[y * n + x] += amp * lerp(lerp(at(i, j), at(i + 1, j), s), lerp(at(i, j + 1), at(i + 1, j + 1), s), t);
    }
  }
  const d = new Uint8Array(n * n * 4); f.forEach((v, i) => { d.fill(clamp(v, 0, 1) * 255, i * 4, i * 4 + 3); d[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; t.userData = { f, n }; return t;
}
export function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.16, 'rgba(255,255,255,.6)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
export const glowSprite = (map, color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false })); s.scale.setScalar(size); return s; };
export const flicker = (t, k = 0) => 1 + .08 * Math.sin(t * 8.3 + k) + .05 * Math.sin(t * 19 + k * 2.7);
