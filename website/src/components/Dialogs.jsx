import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { KINGDOMS, countOf } from '../data.js';
function Dialog({ open, close, label, className = '', children }) {
  const ref = useRef(null); useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} aria-label={label} className={className} onClose={close} onClick={e => e.target === ref.current && close()} data-lenis-prevent>{open && <motion.div className="sheet-body" initial={{ opacity: 0, y: 40, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}><button className="icon close" aria-label="Close" onClick={close}><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 4l14 14M18 4L4 18" /></svg></button>{children}</motion.div>}</dialog>;
}
export function EventDialog({ event, close, openRegister }) {
  const k = event && KINGDOMS[event.side];
  return <Dialog open={!!event} close={close} label={event?.name ?? 'Event'} className={k?.id}>{event && <><img className="shot" src={`/scenes/${event.group}.webp`} width="1100" height="733" alt="" /><h2>{event.name}</h2><p>{k.name}, {event.groupName}</p>
    <dl><div><dt>Who can join</dt><dd>{k.who}</dd></div><div><dt>Date</dt><dd>March 2027, day to be announced</dd></div><div><dt>Rules, team size and fee</dt><dd>To be announced</dd></div></dl><button className="btn" onClick={openRegister}>Register</button></>}</Dialog>;
}
export function RegisterDialog({ open, close, showEvents }) {
  const [suiit, setSuiit] = useState(null); useEffect(() => { if (!open) setSuiit(null); }, [open]); const [a, b] = KINGDOMS;
  return <Dialog open={open} close={close} label="Register"><h2>Registration opens soon</h2><p>Check which events you can join.</p><fieldset><legend>Are you a SUIIT student?</legend><div className="acts">{[[true, 'Yes'], [false, 'No, another college']].map(([v, l]) => <button key={l} className="chip" aria-pressed={suiit === v} onClick={() => setSuiit(v)}>{l}</button>)}</div></fieldset>
    <div aria-live="polite">{suiit != null && <motion.div className="answer" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><p>{suiit ? `You can join both kingdoms: ${countOf(a)} ${a.name} events and ${countOf(b)} ${b.name} events.` : `You can join all ${countOf(b)} ${b.name} events. ${a.name} events are for SUIIT students.`}</p><button className="btn" onClick={() => showEvents(suiit ? {} : { kingdom: b.id })}>See your events</button></motion.div>}</div></Dialog>;
}
