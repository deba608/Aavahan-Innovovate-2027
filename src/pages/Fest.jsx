import { Link } from 'wouter';
import { formOf, useSite } from '../lib/site.jsx';
import { KINGDOMS } from '../content/kingdoms.js';
import { clock, day, fee, team, who } from '../lib/format.js';
import { Page } from '../components/Page.jsx';
import Reveal from '../components/Reveal.jsx';
const Text = ({ children }) => children.split(/\n{2,}/).map((p, i) => <p key={i} className="prose">{p}</p>);

export function EventPage({ params }) {
  const { events, fest } = useSite(), e = events.find(x => x.slug === params.slug); if (!e) return <NotFound />; const k = KINGDOMS.find(x => x.id === e.kingdom);
  const facts = [['Who can join', who(e)], ['Date', e.starts_at ? `${day(e.starts_at)}, ${clock(e.starts_at)}${e.ends_at ? ` to ${clock(e.ends_at)}` : ''}` : `${fest.date_label}, day to be announced`], ['Place', e.venue ?? 'To be announced'], ['Team', e.status === 'soon' ? 'To be announced' : team(e)], ['Fee', fee(e)], ['Prize', e.prize], ['Coordinator', e.coordinator && <>{e.coordinator}{e.coordinator_phone && <> <a href={`tel:${e.coordinator_phone.replace(/[^\d+]/g, '')}`}>{e.coordinator_phone}</a></>}</>]].filter(f => f[1] != null && f[1] !== '');
  const group = events.filter(x => x.kingdom === e.kingdom && x.grp === e.grp), more = k.groups.find(g => g.id === e.grp)?.more;
  return <Page title={e.name} picture={`/scenes/${e.grp}.webp`} tone={e.kingdom} wide lead={`${k.name}, ${e.group_name}`}>{group.length > 1 && <nav className="siblings" aria-label={`${e.group_name} events`}>{group.map(x => <Link key={x.slug} href={`/event/${x.slug}`} aria-current={x.slug === e.slug ? 'page' : undefined}>{x.name}</Link>)}{more && <span>{more}</span>}</nav>}<div className="split"><div>{e.description && <Text>{e.description}</Text>}<h2>Rules</h2>{e.rules ? <Text>{e.rules}</Text> : <p>To be announced.</p>}</div><aside className="enter"><dl>{facts.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl><Enter key={e.slug} e={e} /></aside></div></Page>;
}
function Enter({ e }) {
  const link = formOf(e);
  if (!link) return <p className="note">Registration opens soon.</p>;
  return <div className="stack"><a className="btn" href={link} target="_blank" rel="noreferrer">Register on Google Forms</a><small>The form opens in a new tab.</small></div>;
}
export function About() { const { contact, fest, events } = useSite(); return <Page title="About the fest" picture="/scenes/aavahan.webp"><Reveal variant="body" delay={0.5} className="prose">AAVAHAN × INNOVOVATE 2027 is the annual techno-cultural fest of Sambalpur University Institute of Information Technology (SUIIT), Burla. It is planned for {fest.date_label}.</Reveal><Reveal variant="body" delay={0.7} className="prose">AAVAHAN is the cultural kingdom, for SUIIT students. INNOVOVATE is the innovation kingdom, open to students from any college. Together they hold {events.length} events.</Reveal>{contact.about && <Text>{contact.about}</Text>}<Link className="btn" href="/#events">See all events</Link></Page>; }
export function Contact() { const { contact: c, events } = useSite(), people = events.filter(e => e.coordinator); return <Page title="Contact" picture="/scenes/ideas.webp">{c.email || c.phone || c.instagram ? <dl>{c.email && <div><dt>Email</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a></dd></div>}{c.phone && <div><dt>Phone</dt><dd><a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>{c.phone}</a></dd></div>}{c.instagram && <div><dt>Instagram</dt><dd><a href={c.instagram} target="_blank" rel="noreferrer">Open Instagram</a></dd></div>}</dl> : <p>Contact details will be announced.</p>}<h2>Place</h2><p>SUIIT campus, Burla, Odisha</p>{people.length > 0 && <><h2>Event coordinators</h2><ul className="plain">{people.map(e => <li key={e.slug}><span>{e.name}</span><span>{e.coordinator} {e.coordinator_phone}</span></li>)}</ul></>}</Page>; }
export const Policy = ({ kind }) => { const { policy } = useSite(); return <Page title={kind === 'terms' ? 'Terms' : 'Refunds'}>{policy[kind] ? <Text>{policy[kind]}</Text> : <p>To be announced.</p>}</Page>; };
export const NotFound = () => <Page title="Page not found"><p>This page does not exist or has moved.</p><Link className="btn" href="/">Go home</Link></Page>;
