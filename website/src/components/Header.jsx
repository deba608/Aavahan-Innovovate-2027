import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation } from 'wouter';
import { createSound } from '../sound.js';
import { useSite } from '../lib/site.jsx';
const LINKS = [['kingdoms', 'Kingdoms'], ['events', 'Events'], ['pass', 'Royal pass'], ['tshirt', 'T-shirt'], ['/schedule', 'Schedule'], ['/gallery', 'Gallery']];
/** `ui` exists on the home page only; elsewhere the links lead back to it. */
export default function Header({ ui, full }) {
  const { user } = useSite(), [path, nav] = useLocation(), account = () => { setOpen(false); nav(user ? '/dashboard' : `/signin${path === '/' || path === '/signin' ? '' : `?next=${encodeURIComponent(path)}`}`); }, accountName = user ? 'Dashboard' : 'Sign in';
  const [past, setPast] = useState(false), [open, setOpen] = useState(false), [on, setOn] = useState(false), sound = useRef(null);
  useEffect(() => { const f = () => setPast(scrollY > innerHeight * .6); f(); addEventListener('scroll', f, { passive: true }); return () => { removeEventListener('scroll', f); sound.current?.dispose(); }; }, []);
  useEffect(() => { if (!open) return; const f = e => e.key === 'Escape' && setOpen(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [open]);
  const toggle = () => { sound.current ??= createSound(); on ? sound.current.stop() : sound.current.play(); setOn(!on); };
  const go = id => { setOpen(false); if (id.startsWith('/')) { nav(id); return; } ui ? ui.goTo(id) : nav(id === 'home' ? '/' : `/#${id}`); };
  const SoundButton = ui && <button className="icon" aria-pressed={on} aria-label="Sound" title={on ? 'Turn sound off' : 'Turn sound on'} onClick={toggle}><svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 8.5v5h3.5L11 17V5L6.500 8.500Z" />{on ? <path d="M14 8a4.500 4.500 0 0 1 0 6M16.500 5.500a8 8 0 0 1 0 11" /> : <path d="m14.500 8.500 5 5m0-5-5 5" />}</svg></button>;
  return <header className={`top ${past || !full ? 'past' : ''} ${open ? 'open' : ''}`}>
    <button className="brand" onClick={() => go('home')} aria-label="AAVAHAN and INNOVOVATE, back to top"><img src="/brand/aavahan.webp" alt="" /><img className="cross" src="/brand/cross.webp" alt="" /><img src="/brand/innovovate.webp" alt="" /></button>
    <nav aria-label="Main">{LINKS.map(([id, l]) => <button key={id} aria-current={path === id ? 'page' : undefined} onClick={() => go(id)}>{l}</button>)}</nav>
    <div className="tools">{SoundButton}<button className="account" onClick={account}>{accountName}</button>{ui && <button className="btn small" onClick={ui.openRegister}>Register</button>}
      <button className="icon menu" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d={open ? 'M4 4l14 14M18 4L4 18' : 'M3 7h16M3 15h16'} /></svg></button></div>
    <AnimatePresence>{open && <motion.div id="menu" className="sheet" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .22 }}>{LINKS.map(([id, l]) => <button key={id} aria-current={path === id ? 'page' : undefined} onClick={() => go(id)}>{l}</button>)}<button onClick={account}>{accountName}</button></motion.div>}</AnimatePresence>
  </header>;
}
