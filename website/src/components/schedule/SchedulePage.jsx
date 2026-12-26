import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'wouter';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import gsap from 'gsap';
import Header from '../Header.jsx';
import AtmosphereLayer from './AtmosphereLayer.jsx';
import { CONQUEST_ROUTE_D, SCHEDULE_ASSETS, SCHEDULE_DAYS } from '../../data/schedule.js';
import './schedule.css';

const INTRO_KEY = 'aavahan-schedule-intro-v2';

const dayFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get('day');
  return SCHEDULE_DAYS.some(d => d.id === id) ? id : null;
};

const syncUrl = (id) => {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set('day', id);
  else url.searchParams.delete('day');
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
};

export default function SchedulePage() {
  const reduce = useReducedMotion();
  const [introDone, setIntroDone] = useState(() => {
    try { return sessionStorage.getItem(INTRO_KEY) === '1'; } catch { return false; }
  });
  const [view, setView] = useState('map');
  const [activeId, setActiveId] = useState(dayFromUrl);
  const [hoverId, setHoverId] = useState(null);
  const [mobile, setMobile] = useState(() => window.innerWidth < 600);
  const decreeRef = useRef(null);
  const pinRefs = useRef({});

  const active = useMemo(() => SCHEDULE_DAYS.find(d => d.id === activeId) || null, [activeId]);
  const theme = active?.theme || 'default';

  useEffect(() => { document.title = 'Schedule | AAVAHAN × INNOVOVATE 2027'; }, []);
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 599px)');
    const onPhone = () => setMobile(phone.matches);
    onPhone();
    phone.addEventListener('change', onPhone);
    return () => phone.removeEventListener('change', onPhone);
  }, []);

  // Opening cinematic — once per session, skippable.
  useEffect(() => {
    if (introDone || reduce) { setIntroDone(true); return; }
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power2.out' }, onComplete: finishIntro })
        .fromTo('.sch-intro-table', { scale: 1.08, opacity: 0.15 }, { scale: 1, opacity: 1, duration: 1.5 })
        .fromTo('.sch-intro-sweep', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 1.25 }, '-=1.15')
        .fromTo('.sch-intro-copy', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.9')
        .to('.sch-intro', { opacity: 0, duration: 0.55, delay: 0.35 });
    });
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finishIntro() {
    setIntroDone(true);
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch {}
  }

  useEffect(() => {
    if (introDone || reduce) return;
    const onKey = (e) => { if (e.key === 'Escape') finishIntro(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [introDone, reduce]);

  const openDay = useCallback((id) => {
    setView('map');
    setActiveId(id);
    syncUrl(id);
    if (window.innerWidth < 1100) {
      setTimeout(() => decreeRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 140);
    }
  }, [reduce]);

  const closeDay = useCallback(() => {
    const lastId = activeId;
    setActiveId(null);
    syncUrl(null);
    if (lastId) pinRefs.current[lastId]?.focus();
  }, [activeId]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e) => { if (e.key === 'Escape') closeDay(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, closeDay]);

  // Gentle camera move inside the table's own frame, never pushing it outside.
  const cameraStyle = useMemo(() => {
    if (!active || reduce) return undefined;
    const tx = (50 - active.pin.x) * 0.7;
    const ty = (50 - active.pin.y) * 0.7;
    return { transform: `scale(1.07) translate(${tx}%, ${ty}%)` };
  }, [active, reduce]);

  const focusStyle = active
    ? { '--fx': `${active.pin.x}%`, '--fy': `${active.pin.y}%` }
    : undefined;

  return (
    <motion.div
      className={`sch-page theme-${theme} ${active ? 'is-open' : ''}`}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <a className="skip" href="#sch-main">Skip to schedule</a>
      <Header full={false} />
      <div className="sch-bg" style={{ backgroundImage: `url(${SCHEDULE_ASSETS.chamber})` }} aria-hidden="true" />
      <div className="sch-smoke" aria-hidden="true" />

      <main id="sch-main" className="sch-main" tabIndex={-1}>
        <div className="sch-head">
          <div className="sch-identity">
            <p className="sch-kicker">Aavahan × Innovovate · 11–16 March 2027</p>
            <h1 className="sch-title">The Chronicles of the Fest</h1>
            <p className="sch-sub">Six days. Seven kingdoms. One convergence.</p>
          </div>
          <div className="sch-view-toggle" role="group" aria-label="Schedule view">
            <button aria-pressed={view === 'map'} onClick={() => setView('map')}>Map View</button>
            <span aria-hidden="true" />
            <button aria-pressed={view === 'list'} onClick={() => setView('list')}>List View</button>
          </div>
        </div>

        {view === 'list' ? <ListView days={SCHEDULE_DAYS} /> : (
          <div className={`sch-stage ${active ? 'is-open' : ''}`} style={focusStyle}>
            <section className="sch-map-wrap" aria-label="The Painted Table">
              <div className="sch-table-edge">
                <div className="sch-map">
                  <div className="sch-camera" style={cameraStyle}>
                    <img
                      className="sch-table-img"
                      src={SCHEDULE_ASSETS.table}
                      alt="Carved wooden Painted Table showing the six kingdoms"
                      draggable="false"
                    />
                    <img
                      className={`sch-table-lit ${active ? 'on' : ''}`}
                      src={SCHEDULE_ASSETS.illuminated}
                      alt=""
                      aria-hidden="true"
                      draggable="false"
                      loading="lazy"
                    />
                    <svg className="sch-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <path className="sch-route-cut" d={CONQUEST_ROUTE_D} pathLength="100" />
                      <path className={`sch-route-line ${introDone ? 'drawn' : ''}`} d={CONQUEST_ROUTE_D} pathLength="100" />
                      <path className="sch-route-focus" d={CONQUEST_ROUTE_D} pathLength="100" />
                    </svg>
                    <div className="sch-map-shade" aria-hidden="true" />
                    <div className="sch-focus-light" aria-hidden="true" />
                    {SCHEDULE_DAYS.map(d => {
                      const isActive = activeId === d.id;
                      const isHover = hoverId === d.id;
                      const subdued = (activeId && !isActive) || (hoverId && !isHover);
                      return (
                        <button
                          key={d.id}
                          ref={(el) => { if (el) pinRefs.current[d.id] = el; else delete pinRefs.current[d.id]; }}
                          className={`sch-pin theme-${d.theme} ${isActive ? 'active' : ''} ${subdued ? 'subdued' : ''}`}
                          style={{ left: `${d.pin.x}%`, top: `${d.pin.y}%`, '--tone': d.accent, '--tone-soft': d.accentSoft }}
                          onClick={() => openDay(d.id)}
                          onMouseEnter={() => setHoverId(d.id)}
                          onMouseLeave={() => setHoverId(null)}
                          onFocus={() => setHoverId(d.id)}
                          onBlur={() => setHoverId(null)}
                          aria-pressed={isActive}
                          aria-label={`${d.day}: ${d.kingdom}, ${d.date}`}
                        >
                          <span className="sch-pin-base sch-pin-emblem" aria-hidden="true">
                            <span className="sch-pin-face">
                              <img src={d.sigil} alt="" loading="lazy" />
                              <span className="sch-pin-sheen" />
                            </span>
                          </span>
                          <span className="sch-pin-label">
                            <span className="sch-pin-name">{d.kingdom}</span>
                            <span className="sch-pin-date">{d.day} · {d.date.replace(', 2027', '')}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="sch-map-candle" aria-hidden="true" />
                  <AtmosphereLayer theme={theme} reducedMotion={!!reduce} isMobile={mobile} />
                </div>
              </div>

              <div className="sch-selector" role="group" aria-label="Choose a day">
                {SCHEDULE_DAYS.map(d => (
                  <button
                    key={d.id}
                    className={`sch-sel ${activeId === d.id ? 'active' : ''}`}
                    style={{ '--tone': d.accent }}
                    onClick={() => openDay(d.id)}
                    aria-pressed={activeId === d.id}
                  >
                    <img src={d.sigil} alt="" loading="lazy" />
                    <span className="sch-sel-text">
                      <span className="sch-sel-day">{d.day}</span>
                      <span className="sch-sel-name">{d.kingdom}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <div className="sch-decree-slot" ref={decreeRef}>
              <AnimatePresence mode="wait">
                {active && (
                  <RoyalDecree
                    key={active.id}
                    day={active}
                    onClose={closeDay}
                    reduce={reduce}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </main>

      <footer className="sch-footer">
        <p>Sambalpur University Institute of Information Technology · Burla</p>
      </footer>

      <AnimatePresence>
        {!introDone && !reduce && (
          <motion.div className="sch-intro" initial={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-label="Schedule introduction">
            <div className="sch-intro-table" style={{ backgroundImage: `url(${SCHEDULE_ASSETS.table})` }} />
            <div className="sch-intro-scrim" />
            <div className="sch-intro-sweep" aria-hidden="true" />
            <div className="sch-intro-copy">
              <p className="sch-intro-kicker">Aavahan × Innovovate</p>
              <h2 className="sch-intro-title">The Chronicles of the Fest</h2>
              <p className="sch-intro-sub">Six days. Seven kingdoms. One epic convergence.</p>
              <button className="sch-intro-enter" onClick={finishIntro} autoFocus>Explore the Realm</button>
              <button className="sch-intro-skip" onClick={finishIntro}>Skip intro</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function RoyalDecree({ day, onClose, reduce }) {
  return (
    <motion.article
      className={`sch-decree theme-${day.theme}`}
      style={{ '--tone': day.accent }}
      initial={reduce ? false : { opacity: 0, x: 22, clipPath: 'inset(0 0 0 18%)' }}
      animate={{ opacity: 1, x: 0, clipPath: 'inset(0 0 0 0%)' }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 14 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label={`${day.day}: ${day.kingdom} decree`}
    >
      <button className="sch-back" onClick={onClose}>
        <span aria-hidden="true">←</span> Return to the Painted Table
      </button>

      <header className="sch-decree-head">
        <img className="sch-decree-sigil" src={day.sigil} alt="" />
        <div>
          <p className="sch-decree-house">{day.house}</p>
          <h2 className="sch-decree-kingdom">{day.kingdom}</h2>
          <p className="sch-decree-date">{day.weekday}, {day.date} · {day.day}</p>
        </div>
      </header>

      {day.motto && <p className="sch-decree-motto">{day.motto}</p>}
      <div className="sch-decree-rule" aria-hidden="true"><span /></div>

      {day.restDay ? (
        <p className="sch-rest">No official events scheduled. The realm gathers its strength for the days ahead.</p>
      ) : (
        <ul className="sch-events">
          {day.events.map((ev, i) => (
            <motion.li
              key={ev.id}
              className="sch-event"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: reduce ? 0 : 0.04 * i + 0.1 }}
            >
              <h3 className="sch-event-name">
                {ev.slug ? <Link href={`/event/${ev.slug}`}>{ev.name}</Link> : ev.name}
              </h3>
              <p className="sch-event-meta">
                <span className="sch-event-time">{ev.time}</span>
                <span className="sch-dot" aria-hidden="true">·</span>
                <span>{ev.category}</span>
                {ev.fest && ev.fest !== 'FEST' && <><span className="sch-dot" aria-hidden="true">·</span><span>{ev.fest}</span></>}
                {ev.venue && <><span className="sch-dot" aria-hidden="true">·</span><span>{ev.venue}</span></>}
              </p>
              {ev.description && <p className="sch-event-desc">{ev.description}</p>}
            </motion.li>
          ))}
        </ul>
      )}

      <footer className="sch-decree-foot">
        <span className="sch-wax" aria-hidden="true"><img src={day.sigil} alt="" /></span>
        <p>{day.atmosphereLabel}</p>
      </footer>
    </motion.article>
  );
}

function ListView({ days }) {
  return (
    <div className="sch-list" aria-label="Schedule list view">
      {days.map(d => (
        <section key={d.id} className={`sch-list-day theme-${d.theme}`}>
          <div className="sch-list-head">
            <img className="sch-list-sigil" src={d.sigil} alt="" loading="lazy" />
            <div>
              <p className="sch-list-daynum">{d.day} · {d.date}</p>
              <h2>{d.kingdom}</h2>
              <p className="sch-list-house">{d.house}</p>
            </div>
          </div>
          {d.restDay ? (
            <p className="sch-list-rest">No official events scheduled.</p>
          ) : (
            <ul className="sch-list-events">
              {d.events.map(ev => (
                <li key={ev.id} className="sch-list-event">
                  <span className="sch-list-time">{ev.time}</span>
                  <span className="sch-list-name">{ev.slug ? <Link href={`/event/${ev.slug}`}>{ev.name}</Link> : ev.name}</span>
                  <span className="sch-list-cat">{ev.category}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
