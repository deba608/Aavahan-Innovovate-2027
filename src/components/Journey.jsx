import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KINGDOMS, TOWERS, countOf } from '../content/kingdoms.js';
import { useSite } from '../lib/site.jsx';

const SPLIT = .42; // share of the journey spent at the wall; the rest belongs to the kingdoms
const plural = n => `${n} event${n === 1 ? '' : 's'}`;

function When() {
  const { fest: { start: FEST_START, date_label: DATE_LABEL } } = useSite(), [now, setNow] = useState(Date.now()); useEffect(() => { if (!FEST_START) return; const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, [FEST_START]);
  const left = FEST_START ? Math.max(0, new Date(FEST_START) - now) / 1000 : 0;
  return <p className="when"><strong>{DATE_LABEL}</strong><span className="when-sep" aria-hidden="true">|</span><span>SUIIT campus, Burla</span>{left > 0 && <span className="count" role="timer">{[[86400, 'days', 1e9], [3600, 'hrs', 24], [60, 'min', 60], [1, 'sec', 60]].map(([d, l, m]) => <b key={l}>{String(Math.floor(left / d) % m).padStart(2, '0')}<small>{l}</small></b>)}</span>}</p>;
}
const ScrollCue = ({ onClick }) => <button type="button" className="scroll-cue" onClick={onClick}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3v10m-4-4 4 4 4-4" /></svg><span>Scroll to explore</span></button>;
const Titles = () => <><h1><img src="/brand/aavahan.webp" width="1300" height="482" alt="AAVAHAN" /><img className="cross" src="/brand/cross.webp" width="360" height="355" alt="and" /><img src="/brand/innovovate.webp" width="1500" height="602" alt="INNOVOVATE 2027" /></h1><img className="tagline" src="/brand/tagline.webp" width="1200" height="82" alt="Beyond the Wall of Ordinary" /></>;

function KingdomPanel({ side, tower, setTower, close, ui }) {
  const { kingdoms } = useSite(), k = kingdoms[side], g = tower == null ? null : k.groups.find(q => q.id === TOWERS[tower].id), box = useRef(null); useEffect(() => { box.current?.focus({ preventScroll: true }); }, [side]);
  return <motion.aside ref={box} tabIndex={-1} aria-label={k.name} className={`panel ${k.id}`} data-lenis-prevent initial={{ opacity: 0, x: side ? -60 : 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: side ? -60 : 60 }} transition={{ type: 'spring', stiffness: 170, damping: 26 }}>
    <div className="panel-top"><button className="text" onClick={() => g ? setTower(null) : close()}>← {g ? k.name : 'Both kingdoms'}</button></div>
    <AnimatePresence mode="wait" initial={false}>{g
      ? <motion.div key={g.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .2 }}><img className="shot" src={`/scenes/${g.id}.webp`} width="1800" height="1200" alt="" /><h2>{g.name}</h2><p>{k.who}</p><ul className="rows">{g.events.map(e => <li key={e.slug}><button onClick={() => ui.openEvent(e)}>{e.name}<span aria-hidden="true">→</span></button></li>)}{g.more && <li className="more">{g.more}</li>}</ul></motion.div>
      : <motion.div key={k.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .2 }}><h2 className="logo"><img src={k.logo} width={k.w} height={k.h} alt={k.name} /></h2><p>{k.who}</p><ul className="rows">{k.groups.map(q => { const i = TOWERS.findIndex(t => t.id === q.id); return <li key={q.id}><button onClick={() => setTower(i)}><b>{q.name}<small>{q.events.map(e => e.name).join(', ')}</small></b><span>{plural(q.events.length)}</span></button></li>; })}</ul></motion.div>}</AnimatePresence>
    <button className="btn" onClick={() => ui.showEvents(g ? { kingdom: k.id, group: g.id } : { kingdom: k.id })}>See {g ? g.name : k.name} events</button>
  </motion.aside>;
}

export function Journey({ stage, ui, intro = false }) {
  const { kingdoms } = useSite(), root = useRef(null), names = useRef([]), [side, setSide] = useState(null), [tower, setTower] = useState(null), [ready, setReady] = useState(false);
  useEffect(() => { if (!stage) return; stage.setLabels(names.current);
    const ctx = gsap.context(() => {
      const clamp = gsap.utils.clamp(0, 1), hero = gsap.timeline({ paused: true }).to('.hero-top', { yPercent: -60, opacity: 0, duration: .5, ease: 'power1.in' }, 0).to('.hero-foot', { y: 60, opacity: 0, duration: .3, ease: 'power1.in' }, 0).to('.scroll-cue', { y: 16, opacity: 0, duration: .2, ease: 'power1.in' }, 0).to({}, { duration: .5 });
      const lines = gsap.timeline({ paused: true }).fromTo('.line-1', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .06 }, .12).to('.line-1', { opacity: 0, y: -30, duration: .05 }, .33).fromTo('.line-2', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .06 }, .5).to('.line-2', { opacity: 0, y: -30, duration: .05 }, .7).to({}, { duration: .2 }, .8);
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', onUpdate: s => run(s.progress), onRefresh: s => run(s.progress) });
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom top', onLeave: () => { stage.state.on = false; }, onEnterBack: () => { stage.state.scene = 'film'; stage.state.on = true; } });
      function run(p) { const element = root.current; if (!element) return; const a = clamp(p / SPLIT), b = clamp((p - SPLIT) / (1 - SPLIT)), land = p > SPLIT; if (p < 1) stage.state.scene = 'film'; stage.state.g = a; stage.state.l = b;
        hero.progress(a); lines.progress(b); const r = b > .74; setReady(r); if (!r) { setSide(null); setTower(null); } element.classList.toggle('at-land', land); }
    }, root); return () => ctx.revert(); }, [stage]);
  // The title rises in once the stage is up and any first-visit intro has finished.
  useEffect(() => { if (!stage || intro) return; const ctx = gsap.context(() => gsap.from('.hero-top h1 img, .hero-top .tagline', { opacity: 0, y: 26, filter: 'blur(10px)', duration: 1.5, stagger: .22, ease: 'power3.out', delay: .5 }), root); return () => ctx.revert(); }, [stage, intro]);
  useEffect(() => { stage?.focus(side, tower); }, [stage, side, tower]);
  useEffect(() => { if (side == null) return; const f = e => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; tower != null ? setTower(null) : setSide(null); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [side, tower]);
  // Clicking the picture itself also chooses the kingdom on that side.
  const tap = e => { if (!ready || side != null || e.target.closest('button,aside')) return; setSide(e.clientX < innerWidth / 2 ? 0 : 1); };
  return <div id="home" className="journey" ref={root}><div id="kingdoms" className="kingdom-stop" />
    <div className="view" onClick={tap}>
      <section className="hero" aria-label="Welcome"><div className="hero-center"><div className="hero-top"><Titles /></div><div className="hero-foot"><When /><div className="acts"><button className="btn" onClick={ui.openRegister}>Register</button><button className="btn ghost" onClick={() => ui.goTo('kingdoms')}>Open the gates</button></div></div></div><ScrollCue onClick={() => ui.goTo('kingdoms')} /></section>
      <p className="line line-1">Culture. Innovation.</p><p className="line line-2">Find your festival.</p>
      <div className={`choose ${ready && side == null ? 'show' : ''}`} inert={!(ready && side == null)}>{kingdoms.map((k, i) => <button key={k.id} className={`kingdom ${k.id}`} onClick={() => setSide(i)}><img src={k.logo} width={k.w} height={k.h} alt={k.name} /><span>{k.side}, {plural(countOf(k))}</span><small>{k.who}</small><strong className="kingdom-action">Explore events →</strong></button>)}</div>
      <div className="names" aria-hidden="true">{TOWERS.map((t, i) => <span key={t.id} ref={el => { names.current[i] = el; }}><button tabIndex={-1} onClick={() => setTower(i)} className={`${KINGDOMS[t.side].id} ${ready && side === t.side && (tower == null || tower === i) ? 'show' : ''}`}>{t.name}</button></span>)}</div>
      <AnimatePresence>{side != null && <KingdomPanel key={side} {...{ side, tower, setTower, ui }} close={() => setSide(null)} />}</AnimatePresence>
    </div></div>;
}

/** Same content without scroll scenes, for reduced motion or devices without 3D. */
export function StillHome({ ui }) {
  const { kingdoms } = useSite();
  return <><section id="home" className="hero static" aria-label="Welcome"><div className="hero-center"><div className="hero-top"><Titles /></div><div className="hero-foot"><When /><div className="acts"><button className="btn" onClick={ui.openRegister}>Register</button><button className="btn ghost" onClick={() => ui.goTo('kingdoms')}>See the kingdoms</button></div></div></div><ScrollCue onClick={() => ui.goTo('kingdoms')} /></section>
    <section id="kingdoms" className="duo">{kingdoms.map(k => <div key={k.id} className={k.id}><h2 className="logo"><img src={k.logo} width={k.w} height={k.h} alt={k.name} /></h2><p>{k.who}</p><ul className="rows">{k.groups.map(g => <li key={g.id}><button onClick={() => ui.showEvents({ kingdom: k.id, group: g.id })}>{g.name}<span>{plural(g.events.length)}</span></button></li>)}</ul></div>)}</section></>;
}
