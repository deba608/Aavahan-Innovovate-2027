import { useState } from 'react';
import { motion, useMotionTemplate, useSpring, useTransform } from 'motion/react';
import Sigil from './Sigil.jsx';
import { KINGDOMS } from '../data.js';
export default function Pass() {
  const [name, setName] = useState(''), [side, setSide] = useState(0), [flip, setFlip] = useState(false), k = KINGDOMS[side], who = name.trim() || 'Your name';
  const spring = { stiffness: 140, damping: 16 }, x = useSpring(0, spring), y = useSpring(0, spring), turn = useSpring(0, { stiffness: 90, damping: 15 }), rx = useTransform(y, v => v * -18), ry = useTransform([x, turn], ([a, b]) => a * 26 + b), shine = useMotionTemplate`${useTransform(x, v => 50 + v * 70)}% ${useTransform(y, v => 50 + v * 70)}%`;
  const move = e => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width * 2 - 1); y.set((e.clientY - r.top) / r.height * 2 - 1); }, rest = () => { x.set(0); y.set(0); };
  const spin = () => { turn.set(turn.get() > 90 ? 0 : 180); setFlip(!flip); }, choose = i => { if (i === side) return; setSide(i); setFlip(false); turn.jump(-180); turn.set(0); };
  return <section className="pass-section" id="pass"><div className="wrap"><div className="pass-copy"><h2>Your royal pass</h2><p>Once your registration is confirmed, your pass appears here with a QR code for entry. Write a name to try one on. It is not saved.</p>
      <label className="field">Name on the pass<input value={name} maxLength={22} autoComplete="off" placeholder="Your name" onChange={e => setName(e.target.value)} /></label>
      <div className="filters" role="group" aria-label="Kingdom on the pass">{KINGDOMS.map((q, i) => <button key={q.id} className={`chip ${q.id}`} aria-pressed={side === i} onClick={() => choose(i)}>{q.name}</button>)}</div></div>
    <div className="pass-space" onPointerMove={move} onPointerLeave={rest}><motion.button className={`pass ${k.id}`} style={{ rotateX: rx, rotateY: ry, '--shine': shine }} onClick={spin} aria-label={`Sample ${k.name} pass for ${who}. Press to turn it over.`}>
      {[...Array(7)].map((_, i) => <span key={i} className="edge" style={{ transform: `translateZ(${i - 3}px)` }} />)}
      <span className="face front"><img src={k.logo} width={k.w} height={k.h} alt="" /><span className="big"><Sigil name={who} size={190} /></span><b>{who}</b><small>Sample pass</small></span>
      <span className="face back"><span className="qr">QR code<br />goes here</span><b>March 2027</b><small>SUIIT campus, Burla</small></span></motion.button></div></div></section>;
}
