import { openDb } from '../server/db.js'; import { createApi } from '../server/app.js';
export const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const SITE = 'http://fest.test';
/** A fresh fest in memory. `url` runs the same tests on a real Postgres. */
export async function fest() {
  const db = await openDb({}), mailer = { live: false, flush() {} }, { app, sweep } = createApi({ db, mailer, origin: SITE, admins: ['admin@fest.test'] });
  const person = async (email, details = {}) => {
    let cookie = '';
    const call = async (method, path, body, headers = {}) => { const form = body instanceof FormData, r = await app.request(SITE + '/api' + path, { method, headers: { origin: SITE, cookie, ...(form || !body ? {} : { 'content-type': 'application/json' }), ...headers }, body: form ? body : body && JSON.stringify(body) }); const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0]; const text = await r.text(); let data = text; try { data = JSON.parse(text); } catch {} return { status: r.status, data, headers: r.headers }; };
    const me = { call, email, get: p => call('GET', p), post: (p, b = {}) => call('POST', p, b), put: (p, b) => call('PUT', p, b), del: p => call('DELETE', p), pay: (code, utr, file = PNG) => { const f = new FormData(); f.set('utr', utr); f.set('screenshot', new File([file], 'a.png', { type: 'image/png' })); return call('POST', `/orders/${code}/payment`, f); } };
    if (email) { const c = await me.post('/auth/code', { email }); await me.post('/auth/verify', { email, code: c.data.testCode }); if (details) { const r = await me.put('/me', { name: email.split('@')[0], phone: '9876543210', college: 'Other College', rollNo: '1', ...details }); if (r.status !== 200) throw new Error(JSON.stringify(r.data)); } }
    return me;
  };
  const admin = await person('admin@fest.test'); await admin.put('/admin/settings/pay', { upi_id: 'sample@demo', payee: 'Sample' }); await admin.put('/admin/settings/fest', { date_label: 'March 2027', registration_open: true });
  const event = async (slug, change = {}) => { const e = (await admin.get('/admin/events')).data.find(x => x.slug === slug); const r = await admin.put(`/admin/events/${e.id}`, { ...e, status: 'open', ...change }); if (r.status !== 200) throw new Error(JSON.stringify(r.data)); return e.id; };
  return { db, person, admin, event, sweep, close: () => db.close() };
}
