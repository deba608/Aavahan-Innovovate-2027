import { useAutoAnimate } from '@formkit/auto-animate/react';
import SpotlightCard from '../reactbits/SpotlightCard.jsx';
import { KINGDOMS } from '../data.js';
export default function Events({ filter, setFilter, ui }) {
  const [box] = useAutoAnimate({ duration: 320 }), { kingdom, q } = filter, find = q.trim().toLowerCase(), hit = (...words) => words.join(' ').toLowerCase().includes(find);
  const shown = KINGDOMS.map((k, side) => ({ ...k, side, groups: kingdom !== 'all' && kingdom !== k.id ? [] : k.groups.map(g => ({ ...g, events: g.events.filter(e => hit(e, g.name, k.name)) })).filter(g => g.events.length) })).filter(k => k.groups.length), total = shown.reduce((n, k) => n + k.groups.reduce((m, g) => m + g.events.length, 0), 0);
  return <section className="events" id="events"><div className="wrap">
    <div className="events-top"><h2>Choose your contest</h2><label className="search"><span className="sr">Search events</span><input type="search" placeholder="Search events" value={q} onChange={e => setFilter({ ...filter, q: e.target.value })} /></label></div>
    <div className="filters" role="group" aria-label="Kingdom">{[{ id: 'all', name: 'All events' }, ...KINGDOMS].map(k => <button key={k.id} className={`chip ${k.id}`} aria-pressed={kingdom === k.id} onClick={() => setFilter({ ...filter, kingdom: k.id })}>{k.name}</button>)}</div>
    <p className="tally" aria-live="polite">{total} {total === 1 ? 'event' : 'events'}</p>
    <div ref={box}>{shown.map(k => <section key={k.id} className={`realm ${k.id}`} aria-label={k.name}><header><h3>{k.name}</h3><p>{k.who}</p></header>
      <ul className="tiles">{k.groups.map(g => <li key={g.id} id={`group-${g.id}`}><SpotlightCard className="tile" proximity={0} spotlightColor={k.side ? '#a9cfe2' : '#ff9a45'} intensity={.3} spotlightSize={380} borderGlow={.95} style={{ '--spotlight-card-surface': 'var(--keep)', '--spotlight-card-border': 'transparent', '--spotlight-card-shadow': 'none' }}>
        <img src={`/scenes/${g.id}.webp`} width="1100" height="733" alt="" loading="lazy" /><div className="tile-body"><h4>{g.name}</h4><ul className="picks">{g.events.map(name => <li key={name}><button onClick={() => ui.openEvent({ name, group: g.id, groupName: g.name, kingdom: k.id, side: k.side })}>{name}</button></li>)}</ul></div></SpotlightCard></li>)}</ul></section>)}</div>
    {!total && <p className="none">No event matches that search. <button className="text" onClick={() => setFilter({ kingdom: 'all', q: '' })}>Show all events</button></p>}
  </div></section>;
}
