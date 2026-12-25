import { useState } from 'react';
import { motion, useMotionTemplate, useSpring, useTransform } from 'motion/react';
import Sigil from './Sigil.jsx';
/** The 3D pass. It leans towards the pointer and turns over when pressed. */
export default function RoyalPass({ k, who, front, back, label, startBack = false }) {
  const spring = { stiffness: 140, damping: 16 }, x = useSpring(0, spring), y = useSpring(0, spring), turn = useSpring(startBack ? 180 : 0, { stiffness: 90, damping: 15 }), [over, setOver] = useState(startBack), rx = useTransform(y, v => v * -18), ry = useTransform([x, turn], ([a, b]) => a * 26 + b), shine = useMotionTemplate`${useTransform(x, v => 50 + v * 70)}% ${useTransform(y, v => 50 + v * 70)}%`;
  const move = e => { if (e.pointerType === 'touch') return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left) / r.width * 2 - 1); y.set((e.clientY - r.top) / r.height * 2 - 1); };
  return <div className="pass-space" onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}><motion.button className={`pass ${k.id}`} style={{ rotateX: rx, rotateY: ry, '--shine': shine }} onClick={() => { turn.set(over ? 0 : 180); setOver(!over); }} aria-label={label}>
    {[...Array(7)].map((_, i) => <span key={i} className="edge" style={{ transform: `translateZ(${i - 3}px)` }} />)}
    <span className="face front"><img src={k.logo} width={k.w} height={k.h} alt="" /><span className="big"><Sigil name={who} size={190} /></span><b>{who}</b>{front}</span><span className="face back">{back}</span></motion.button></div>;
}
