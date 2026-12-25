import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DATE_LABEL, KINGDOMS } from '../data.js';
import { slugOf } from './slug.js';

export async function api(method, path, body) {
  let r; try { r = await fetch('/api' + path, { method, headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined, body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined }); } catch { throw new Error('No connection. Check your internet and try again.'); }
  if (!r.headers.get('content-type')?.includes('application/json')) throw new Error('Cannot reach the site server. Start it with npm run dev (or npm run demo).');
  const data = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(data.error ?? 'Something went wrong. Try again.'), { status: r.status, code: data.code }); return data;
}

// Shown until the server answers, so the home page never waits.
const START = { demo: false, fest: { date_label: DATE_LABEL, start: null, registration_open: false, notice: '' }, shirt: { open: false, sizes: [] }, contact: {}, policy: {}, user: null,
  events: KINGDOMS.flatMap(k => k.groups.flatMap(g => g.events.map(name => ({ slug: slugOf(name), name, kingdom: k.id, grp: g.id, group_name: g.name, status: 'soon', suiit_only: k.id === 'aavahan', team_min: 1, team_max: 1, fee_suiit: 0, fee_outside: 0 })))) };
const Site = createContext(null);
export const useSite = () => useContext(Site);
export function SiteProvider({ children }) {
  const [site, setSite] = useState(START), [ready, setReady] = useState(false), [error, setError] = useState('');
  const reload = useCallback(async () => { try { setSite(await api('GET', '/site')); setError(''); } catch (e) { setError(e.message); } setReady(true); }, []);
  useEffect(() => { reload(); }, [reload]);
  const setUser = useCallback(user => setSite(s => ({ ...s, user })), []);
  const value = useMemo(() => ({ ...site, ready, error, reload, setUser, kingdoms: KINGDOMS.map(k => ({ ...k, groups: k.groups.map(g => ({ ...g, events: site.events.filter(e => e.kingdom === k.id && e.grp === g.id) })) })) }), [site, ready, error, reload, setUser]);
  return <Site.Provider value={value}>{children}</Site.Provider>;
}

/** Loads one address. `data` stays on screen while it refreshes. */
export function useLoad(path) {
  const [s, set] = useState({ data: null, error: null, path: null });
  const load = useCallback(async () => { if (!path) return; try { const data = await api('GET', path); set({ data, error: null, path }); } catch (error) { set(o => ({ data: o.path === path ? o.data : null, error, path })); } }, [path]);
  useEffect(() => { let live = true; if (path) api('GET', path).then(data => live && set({ data, error: null, path }), error => live && set({ data: null, error, path })); return () => { live = false; }; }, [path]);
  return { data: s.path === path ? s.data : null, error: s.path === path ? s.error : null, load };
}
/** Runs a save once at a time and keeps its error for the page to show. */
export function useAction() {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const run = useCallback(async fn => { setBusy(true); setError(''); try { return await fn(); } catch (e) { setError(e.message); return undefined; } finally { setBusy(false); } }, []);
  return { busy, error, run, setError };
}
