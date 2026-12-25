import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createStage } from './stage/index.js';
import Header from './components/Header.jsx';
import { Journey, StillHome } from './components/Journey.jsx';
import Events from './components/Events.jsx';
import CinematicGallery from './components/gallery/CinematicGallery.jsx';
import Pass from './components/Pass.jsx';
import Finale from './components/Finale.jsx';
import { Link } from 'wouter';
import { useSite } from './lib/site.jsx';
import { EventDialog, RegisterDialog } from './components/Dialogs.jsx';

gsap.registerPlugin(ScrollTrigger);
const params = new URLSearchParams(location.search);
const calm = params.get('motion') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGL = (() => { if (params.get('webgl') === 'off') return false; try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();

export default function App() {
  const { shirt, fest, demo } = useSite(); useEffect(() => { document.title = 'AAVAHAN × INNOVOVATE 2027 | Beyond the Wall of Ordinary'; return () => document.documentElement.classList.remove('locked'); }, []);
  const canvas = useRef(null), lenis = useRef(null), [stage, setStage] = useState(null), [failed, setFailed] = useState(!hasGL);
  const [filter, setFilter] = useState({ kingdom: 'all', q: '' }), [event, setEvent] = useState(null), [register, setRegister] = useState(false), full = !calm && !failed;

  useEffect(() => {
    if (!full) return; let s, gone = false; createStage(canvas.current).then(x => { if (gone) return x.dispose(); s = x; setStage(x); if (import.meta.env.DEV) window.__stage = x; }).catch(() => setFailed(true)); return () => { gone = true; s?.dispose(); };
  }, [full]);
  useEffect(() => {
    if (calm) return; const l = new Lenis({ lerp: .11, anchors: true }), tick = t => l.raf(t * 1000); lenis.current = l; l.on('scroll', ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); if (import.meta.env.DEV) window.__lenis = l;
    return () => { gsap.ticker.remove(tick); l.destroy(); };
  }, []);
  useEffect(() => { const l = lenis.current, open = event || register; open ? l?.stop() : l?.start(); document.documentElement.classList.toggle('locked', !!open); }, [event, register]);

  const goTo = useCallback(id => { const el = document.getElementById(id); if (!el) return; lenis.current ? lenis.current.scrollTo(el, { duration: id === 'kingdoms' && scrollY < innerHeight ? 7 : 1.4, easing: x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2 }) : el.scrollIntoView(); }, []);
  // Arriving from another page with an address such as /#events.
  useEffect(() => { const id = location.hash.slice(1); if (id) { const t = setTimeout(() => { const el = document.getElementById(id); lenis.current ? lenis.current.scrollTo(el, { immediate: true, force: true }) : el?.scrollIntoView(); }, 120); return () => clearTimeout(t); } }, []);
  const showEvents = useCallback(({ kingdom = 'all', group } = {}) => { setFilter({ kingdom, q: '' }); setRegister(false); setTimeout(() => goTo(group ? `group-${group}` : 'events'), 420); }, [goTo]);
  const openRegister = useCallback(() => { setEvent(null); setRegister(true); }, []);
  const ui = useMemo(() => ({ goTo, showEvents, openRegister, openEvent: setEvent }), [goTo, showEvents, openRegister]);

  return <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
    <a className="skip" href="#events">Skip to events</a>
    {full && <canvas ref={canvas} className={`stage ${stage ? 'ready' : ''}`} aria-hidden="true" />}
    <Header ui={ui} full={full} />
    {fest.notice && <p className={`ribbon ${demo ? 'demo' : ''}`}>{fest.notice}</p>}
    <main>
      {full ? <Journey stage={stage} ui={ui} /> : <StillHome ui={ui} />}
      <Events filter={filter} setFilter={setFilter} ui={ui} />
      <Pass />
      <section className="shirt" id="tshirt"><div className="wrap"><h2>Fest T-shirt</h2><div className="stack"><p>{shirt.open ? 'Choose your size, pay by UPI QR and collect it on campus.' : 'The design, price and sizes will be announced. You will pay by UPI QR and collect it on campus.'}</p>{shirt.open && <Link className="btn" href="/tshirt">Order a T-shirt</Link>}</div></div></section>
      <CinematicGallery reducedMotion={calm} />
      <Finale stage={full ? stage : null} full={full} ui={ui} />
    </main>
    <EventDialog event={event} close={() => setEvent(null)} />
    <RegisterDialog open={register} close={() => setRegister(false)} showEvents={showEvents} />
  </MotionConfig>;
}
