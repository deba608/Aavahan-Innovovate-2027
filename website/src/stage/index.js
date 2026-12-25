import * as THREE from 'three';
import { OBSIDIAN, noiseTexture, glowTexture, smooth } from './shared.js';
import { createFilm, createKingdoms } from './film.js';
import { createEmbers } from './embers.js';

/** Owns the single canvas. Scenes run one at a time (two only while flying into a kingdom), and nothing is drawn while page content covers it. */
export async function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !matchMedia('(pointer: coarse)').matches, powerPreference: 'high-performance' }); renderer.setClearColor(OBSIDIAN); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const phone = matchMedia('(max-width: 767px), (pointer: coarse)').matches, tall = innerWidth / innerHeight < .9, shared = { noise: noiseTexture(), glow: glowTexture(), phone, tall }, s = { film: await createFilm(shared) };
  const mouse = new THREE.Vector2(), eased = new THREE.Vector2(), state = { scene: 'film', g: 0, l: 0, p: 0, on: true }; let ratio = Math.min(devicePixelRatio, phone ? 1.5 : 1.75), labels = [], raf = 0, last = 0, t = 0, slow = 0, dead = false, focus = { side: null, tower: null };
  const size = () => { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); Object.values(s).forEach(q => q.resize(w / h, ratio * h / 900)); };
  const draw = dt => {
    eased.lerp(mouse, 1 - Math.exp(-dt * 4)); renderer.clear();
    if (state.scene === 'embers') { if (s.embers) { s.embers.update(state.p, t, eased); renderer.render(s.embers.scene, s.embers.cam); } return; }
    const k = s.kingdoms; k?.update(t, eased, dt); const a = k?.alpha ?? 0; if (a < .995) { s.film.update(state.g, state.l, t, eased, smooth(t, .1, 2), a, k?.side); renderer.render(s.film.scene, s.film.cam); }
    if (a > 0) { renderer.clearDepth(); renderer.render(k.scene, k.cam); k.project().forEach(([x, y], i) => { const el = labels[i]; if (el) el.style.transform = `translate(${x * canvas.clientWidth}px,${y * canvas.clientHeight}px) translate(-50%,-100%)`; }); }
  };
  const loop = now => { raf = requestAnimationFrame(loop); const raw = (now - last) / 1000, dt = Math.min(raw, .05); last = now; if (!state.on || document.hidden) return; t += dt; draw(dt);
    // Lower the resolution a step if this device cannot hold about 40 frames a second.
    slow = raw < .3 && raw > .025 ? slow + 1 : Math.max(0, slow - 2); if (slow > 45 && ratio > .8) { ratio = Math.max(.75, ratio - .25); slow = 0; size(); } };
  const onMove = e => { if (e.pointerType === 'mouse') mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); };
  addEventListener('resize', size); addEventListener('pointermove', onMove); size(); raf = requestAnimationFrame(n => { last = n; loop(n); });
  // The later scenes load after the first one is on screen.
  Promise.all([createKingdoms(shared), createEmbers(shared)]).then(([k, e]) => { if (dead) return; s.kingdoms = k; s.embers = e; size(); k.setFocus(focus); for (const q of [k, e]) renderer.compile(q.scene, q.cam); }).catch(() => {});
  return { state, renderer, setLabels(els) { labels = els; }, focus(side, tower) { focus = { side, tower }; s.kingdoms?.setFocus(focus); }, get ratio() { return ratio; },
    dispose() { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', onMove); renderer.dispose(); } };
}
