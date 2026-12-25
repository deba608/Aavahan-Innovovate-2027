import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createStage } from './gl.js';
import { path } from './ikat.js';
import { FEST_START, REALMS, EVENTS } from './config.js';
gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches || new URLSearchParams(location.search).get('motion') === 'off', fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* countdown: shows dashes until a real start time is set */
if (FEST_START) {
  const end = new Date(FEST_START).getTime(), out = Object.fromEntries([...document.querySelectorAll('[data-u]')].map(e => [e.dataset.u, e]));
  const run = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1000)), v = { d: s / 86400, h: s / 3600 % 24, m: s / 60 % 60, s: s % 60 }; for (const k in v) out[k].textContent = String(Math.floor(v[k])).padStart(2, '0'); };
  run(); setInterval(run, 1000);
}

/* events */
const nameOf = id => REALMS.find(r => r.id === id).name;
let filter = 'all';
const motif = `<svg viewBox="0 0 400 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor">${[10, 8, 6, 4].map(r => `<path d="${path(200, 88, r, 8)}"/>`).join('')}<path d="${path(200, 88, 2, 8)}" fill="currentColor"/>${[36, 364].map(x => `<path d="${path(x, 88, 6, 8)}"/><path d="${path(x, 88, 4, 8)}"/><path d="${path(x, 88, 2, 8)}" fill="currentColor"/>`).join('')}</g></svg>`;
function drawEvents() {
  const list = EVENTS.filter(e => filter === 'all' || e.realm === filter);
  $('#filters').innerHTML = [['all', 'All'], ...REALMS.map(r => [r.id, r.name])].map(([id, n]) => `<button type="button" data-f="${id}" aria-pressed="${id === filter}">${n}</button>`).join('');
  $('#result').textContent = `${list.length} placeholder ${list.length === 1 ? 'event' : 'events'}`;
  $('#cards').innerHTML = list.map(e => `<article class="card">${motif}<div class="in"><p class="cat">${nameOf(e.realm)}</p><h3>${e.name}</h3><p>${e.about}</p><dl><div><dt>When</dt><dd>${e.when}</dd></div><div><dt>Where</dt><dd>${e.where}</dd></div><div><dt>Team</dt><dd>${e.team}</dd></div><div><dt>Fee</dt><dd>${e.fee}</dd></div></dl><button class="btn primary" type="button" data-reg="${e.realm}">Register</button></div></article>`).join('');
  if (!still) gsap.from('.card', { y: 36, rotateX: -14, opacity: 0, duration: .6, stagger: .07, ease: 'power3.out', clearProps: 'opacity' });
}
drawEvents();
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; drawEvents(); $(`[data-f="${filter}"]`).focus(); ScrollTrigger.refresh(); });
$('#cards').addEventListener('click', e => { const b = e.target.closest('[data-reg]'); if (!b) return; $('#dlg h3').textContent = 'Registration is not connected yet'; $('#dlg p').textContent = `This is where a student would register for a ${nameOf(b.dataset.reg)} event. The registration screens come after this look is approved.`; $('#dlg').showModal(); });
if (fine && !still) {
  $('#cards').addEventListener('pointermove', e => { const c = e.target.closest('.card'); if (!c) return; const r = c.getBoundingClientRect(); gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - .5) * 10, rotateX: (.5 - (e.clientY - r.top) / r.height) * 8, duration: .4, overwrite: 'auto' }); });
  $('#cards').addEventListener('pointerout', e => { const c = e.target.closest('.card'); if (c && !c.contains(e.relatedTarget)) gsap.to(c, { rotateX: 0, rotateY: 0, duration: .6, overwrite: 'auto' }); });
}

/* realm controls work with or without WebGL */
$('#realms').innerHTML = REALMS.map((r, i) => `<li><button type="button" data-i="${i}" aria-pressed="false">${r.name}</button></li>`).join('');
const rb = [...document.querySelectorAll('#realms button')]; let chosen = -1, stage = null;
const wake = i => { stage?.wake(i); rb[i].classList.add('awake'); };
function choose(i, giveFocus) {
  chosen = i; rb.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const d = $('#detail'); d.hidden = i < 0;
  if (i >= 0) { wake(i); const n = EVENTS.filter(e => e.realm === REALMS[i].id).length; d.querySelector('h3').textContent = REALMS[i].name; d.querySelector('p').textContent = `[Short description of this category.] ${n} placeholder ${n === 1 ? 'event' : 'events'}.`; }
  stage?.focus(i); if (i < 0 && giveFocus >= 0) rb[giveFocus].focus();
}
$('#realms').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i === chosen ? -1 : +b.dataset.i); });
$('#back').addEventListener('click', () => choose(-1, chosen));
addEventListener('keydown', e => { if (e.key === 'Escape' && chosen >= 0 && !$('#dlg').open) choose(-1, chosen); });
$('#detail a').addEventListener('click', () => { filter = REALMS[chosen].id; drawEvents(); ScrollTrigger.refresh(); });

/* 3D stage */
async function start() {
  await document.fonts.ready; await $('#title-art').decode().catch(() => {});
  if (still) root.classList.add('still');
  try { stage = createStage($('#stage'), { still }); } catch (e) { console.warn('3D unavailable, using still artwork', e); root.classList.remove('still'); root.classList.add('no-gl'); return; }
  root.classList.add('gl');
  $('#stage').addEventListener('webglcontextlost', () => { root.classList.remove('gl'); root.classList.add('no-gl'); ScrollTrigger.refresh(); });
  $('#labels').innerHTML = REALMS.map(r => `<span>${r.name}</span>`).join(''); stage.labels.push(...$('#labels').children);
  const S = stage.state;
  if (still) {
    REALMS.forEach((_, i) => wake(i));
    ScrollTrigger.create({ trigger: '.kingdom', start: 'top 50%', onToggle: () => {}, onEnter: () => { S.inMap = true; stage.draw(0); }, onLeaveBack: () => { S.inMap = false; stage.draw(0); } });
  } else {
    gsap.timeline().to(S, { reveal: 1.9, duration: 3.2, ease: 'power2.out' }, .2).to(S, { titleIn: 1, duration: 1.7, ease: 'none' }, .5).from('.hero-rest > *', { y: 20, opacity: 0, duration: .7, stagger: .09, ease: 'power2.out' }, 1.1);
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .6 } }).to(S, { hero: 1, duration: 1, ease: 'none' }, 0).fromTo('.hero-copy', { autoAlpha: 1 }, { autoAlpha: 0, duration: .22, ease: 'none' }, .08);
    ScrollTrigger.create({ trigger: '.kingdom', start: 'top top', onEnter: () => { S.inMap = true; }, onLeaveBack: () => { S.inMap = false; } });
    gsap.fromTo('.k-head,.k-panel,.k-labels', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '.kingdom', start: 'top top', end: '+=35%', scrub: true } });
    const progress = { v: 0 };
    gsap.to(progress, { v: 1, ease: 'none', onUpdate: () => { S.map = progress.v; REALMS.forEach((_, i) => { if (progress.v > .16 + i * .17) wake(i); }); }, scrollTrigger: { trigger: '.kingdom', start: 'top top', end: 'bottom bottom', scrub: .8 } });
  }
  ScrollTrigger.create({ trigger: '.events', start: 'top top', onEnter: () => { S.visible = false; choose(-1); }, onLeaveBack: () => { S.visible = true; } });
  ScrollTrigger.create({ start: 80, end: 'max', toggleClass: { targets: '.top', className: 'solid' } });

  const k = $('.kingdom'); let down = null;
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; stage.pointer(e.clientX, e.clientY); if (!S.inMap) return; const over = k.contains(e.target) && !e.target.closest('.k-panel') ? stage.pick(e.clientX, e.clientY) : -1; S.hover = over; k.style.cursor = over >= 0 ? 'pointer' : ''; if (over >= 0) wake(over); });
  k.addEventListener('click', e => { if (e.target.closest('.k-panel')) return; const i = stage.pick(e.clientX, e.clientY); if (i >= 0) choose(i); else if (chosen >= 0) choose(-1); });
  if (import.meta.env.DEV) window.__stage = stage;
}
start();
