import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'wouter';
import QRCode from 'qrcode';
import { useSite } from '../lib/site.jsx';
import Header from '../components/Header.jsx';

export function Page({ title, picture, tone = '', wide, children, lead }) {
  const { fest, demo } = useSite(); useEffect(() => { document.title = `${title} | AAVAHAN × INNOVOVATE 2027`; }, [title]);
  return <div className={`chamber ${tone}`}><a className="skip" href="#content">Skip to content</a><Header full={false} />{picture && <div className="banner" style={{ backgroundImage: `url(${picture})` }} />}
    <main id="content" tabIndex={-1} className={`${wide ? 'wide' : ''} ${picture ? 'under' : ''}`}>{demo && fest.notice && <p className="note demo">{fest.notice}</p>}<h1 className={/\S{11}/.test(title) ? 'long' : undefined}>{title}</h1>{lead && <p className="lead">{lead}</p>}{children}</main><Footer /></div>;
}
export const Footer = () => <footer className="foot"><nav aria-label="More pages">{[['/schedule', 'Schedule'], ['/about', 'About'], ['/contact', 'Contact'], ['/terms', 'Terms'], ['/refunds', 'Refunds']].map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}</nav><p>Sambalpur University Institute of Information Technology</p></footer>;
export function Field({ label, hint, area, options, ...p }) {
  const id = useId(), C = area ? 'textarea' : options ? 'select' : 'input'; return <div className="field"><label htmlFor={id}>{label}</label><C id={id} aria-describedby={hint ? id + 'h' : undefined} {...p}>{options?.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}</C>{hint && <small id={id + 'h'}>{hint}</small>}</div>;
}
export const Check = ({ label, checked, onChange }) => <label className="check"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />{label}</label>;
export const Problem = ({ children }) => <div role="alert">{children && <p className="problem">{children}</p>}</div>;
export const Badge = ({ s, names }) => <span className={`badge ${s}`}>{names[s]}</span>;
/** Asks once more before something that cannot be undone. */
export function Sure({ label, ask, yes, onYes, busy, className = 'text' }) {
  const [open, setOpen] = useState(false); if (!open) return <button type="button" className={className} disabled={busy} onClick={() => setOpen(true)}>{label}</button>;
  return <div className="sure" role="group" aria-label={ask}><p>{ask}</p><div className="acts"><button type="button" autoFocus className="btn small" disabled={busy} onClick={async () => { await onYes(); setOpen(false); }}>{yes}</button><button type="button" className="btn small ghost" onClick={() => setOpen(false)}>Go back</button></div></div>;
}
export function Qr({ text, label, size = 220 }) { const [src, set] = useState(''); useEffect(() => { let on = true; QRCode.toDataURL(text, { margin: 2, width: size * 2, errorCorrectionLevel: 'M', color: { dark: '#14110d', light: '#ffffff' } }).then(s => on && set(s)); return () => { on = false; }; }, [text, size]); return src ? <img className="qr-img" src={src} width={size} height={size} alt={label} /> : <span className="qr-img" style={{ width: size, height: size }} />; }
export function Copy({ text, label }) { const [done, set] = useState(false); return <button type="button" className="btn small ghost" onClick={async () => { try { await navigator.clipboard.writeText(text); set(true); setTimeout(() => set(false), 2000); } catch { prompt('Copy this link', text); } }}><span aria-live="polite">{done ? 'Copied' : label}</span></button>; }
export function Wait({ of, children }) { if (of.data) return children(of.data); if (of.error) return <div className="empty"><Problem>{of.error.message}</Problem><button className="btn small ghost" onClick={of.load}>Try again</button></div>; return <p className="empty" role="status">Loading…</p>; }
/** Sends people to sign in, then to their details, and back to where they were. */
export function Gate({ details = true, children }) {
  const { user, ready, error, reload } = useSite(), [path, go] = useLocation(), need = ready && !error && (!user ? '/signin' : details && !user.ready ? '/details' : null);
  useEffect(() => { if (need) go(`${need}?next=${encodeURIComponent(path)}`, { replace: true }); }, [need, path, go]);
  if (error) return <Page title="No connection"><p>{error}</p><button className="btn" onClick={reload}>Try again</button></Page>; return ready && !need ? children : <p className="empty" role="status">Loading…</p>;
}
/** Phone photos are large; payment screenshots only need to be readable. */
export async function shrink(file, max = 1600) { if (file.size < 9e5) return file; try { const b = await createImageBitmap(file), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const out = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); return new File([out], 'picture.jpg', { type: 'image/jpeg' }); } catch { return file; } }
