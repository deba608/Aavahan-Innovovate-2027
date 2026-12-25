import { useState } from 'react';
import { motion, useSpring } from 'motion/react';
import Sigil from './Sigil.jsx';
/** The 3D pass. It stays still until it is pressed, then turns over. */
export default function RoyalPass({ k, who, front, back, label, startBack = false }) {
  const turn = useSpring(startBack ? 180 : 0, { stiffness: 90, damping: 18 }), [over, setOver] = useState(startBack);
  return <div className="pass-space"><motion.button className={`pass ${k.id}`} style={{ rotateY: turn, '--shine': '32% 18%' }} onClick={() => { turn.set(over ? 0 : 180); setOver(!over); }} aria-label={label}>
    {[...Array(7)].map((_, i) => <span key={i} className="edge" style={{ transform: `translateZ(${i - 3}px)` }} />)}
    <span className="face front"><img src={k.logo} width={k.w} height={k.h} alt="" /><span className="big"><Sigil name={who} size={190} /></span><b>{who}</b>{front}</span><span className="face back">{back}</span></motion.button></div>;
}
