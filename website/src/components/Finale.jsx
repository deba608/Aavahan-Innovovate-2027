import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSite } from '../lib/site.jsx';
import { Footer } from '../chamber/ui.jsx';
export default function Finale({ stage, full, ui }) {
  const root = useRef(null), { fest } = useSite();
  useEffect(() => { if (!stage) return; const ctx = gsap.context(() => {
    const tl = gsap.timeline({ paused: true }).fromTo('.end', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .14 }, .8).to({}, { duration: .06 });
    ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom bottom', onUpdate: s => { const h = innerHeight, total = root.current.offsetHeight, p = gsap.utils.clamp(0, 1, (s.progress * total - h * .6) / (total - h * .6)); stage.state.scene = 'embers'; stage.state.p = p; stage.state.on = s.progress > 0; tl.progress(p); root.current.classList.toggle('ready', p > .82); }, onLeaveBack: () => { stage.state.on = false; } });
  }, root); return () => ctx.revert(); }, [stage]);
  return <section className={`finale ${full ? '' : 'static ready'}`} ref={root} aria-label="Register"><div className="view"><div className="end"><h2><img className="tagline" src="/brand/tagline.webp" width="1200" height="82" alt="Beyond the Wall of Ordinary" loading="lazy" /></h2><p>{fest.date_label}, SUIIT campus, Burla</p><div className="acts"><button className="btn" onClick={ui.openRegister}>Register</button><button className="btn ghost" onClick={() => ui.showEvents({})}>See all events</button></div></div>
    <Footer /></div></section>;
}
