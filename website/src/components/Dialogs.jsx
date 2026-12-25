import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { motion } from 'motion/react';
import { KINGDOMS, countOf } from '../data.js';
import { useSite } from '../lib/site.jsx';
import { clock, day, fee, team, who } from '../lib/format.js';
function Dialog({ open, close, label, className = '', children }) {
  const ref = useRef(null); useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} aria-label={label} className={className} onClose={close} onClick={e => e.target === ref.current && close()} data-lenis-prevent>{open && <motion.div className="sheet-body" initial={{ opacity: 0, y: 40, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}><button className="icon close" aria-label="Close" onClick={close}><svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 4l14 14M18 4L4 18" /></svg></button>{children}</motion.div>}</dialog>;
}
export function EventDialog({ event: e, close }) {
  const { fest } = useSite(), k = e && KINGDOMS.find(x => x.id === e.kingdom), open = e && fest.registration_open && e.status === 'open' && e.seats_left !== 0;
  return <Dialog open={!!e} close={close} label={e?.name ?? 'Event'} className={k?.id}>{e && <><img className="shot" src={`/scenes/${e.grp}.webp`} width="1800" height="1200" alt="" /><h2>{e.name}</h2><p>{k.name}, {e.group_name}</p>
    <dl><div><dt>Who can join</dt><dd>{who(e)}</dd></div><div><dt>Date</dt><dd>{e.starts_at ? `${day(e.starts_at)}, ${clock(e.starts_at)}` : `${fest.date_label}, day to be announced`}</dd></div>{e.status === 'soon' ? <div><dt>Rules, team size and fee</dt><dd>To be announced</dd></div> : <><div><dt>Team</dt><dd>{team(e)}</dd></div><div><dt>Fee</dt><dd>{fee(e)}</dd></div></>}</dl><Link className="btn" href={`/event/${e.slug}`}>{open ? 'Rules and register' : 'Event page'}</Link></>}</Dialog>;
}
export function RegisterDialog({ open, close, showEvents }) {
  const { kingdoms, fest, user } = useSite(), [suiit, setSuiit] = useState(null); useEffect(() => { setSuiit(open && user ? user.isSuiit : null); }, [open, user]); const [a, b] = kingdoms;
  return <Dialog open={open} close={close} label="Register"><h2>{fest.registration_open ? 'Register' : 'Registration opens soon'}</h2><p>Check which events you can join.</p><fieldset><legend>Are you a SUIIT student?</legend><div className="acts">{[[true, 'Yes'], [false, 'No, another college']].map(([v, l]) => <button key={l} className="chip" aria-pressed={suiit === v} onClick={() => setSuiit(v)}>{l}</button>)}</div></fieldset>
    <div aria-live="polite">{suiit != null && <motion.div className="answer" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><p>{suiit ? `You can join both kingdoms: ${countOf(a)} ${a.name} events and ${countOf(b)} ${b.name} events.${fest.registration_open ? ' Sign in with your college email.' : ''}` : `You can join all ${countOf(b)} ${b.name} events. ${a.name} events are for SUIIT students.`}</p><button className="btn" onClick={() => showEvents(suiit ? {} : { kingdom: b.id })}>See your events</button></motion.div>}</div></Dialog>;
}
