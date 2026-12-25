import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { fest } from './kit.js';
let f; before(async () => { f = await fest(); }); after(() => f.close());
test('a wrong code fails, five tries end it, a used code cannot be reused', async () => {
  const p = await f.person(), email = 'a@x.com', { data } = await p.post('/auth/code', { email }), wrong = data.testCode === '000000' ? '111111' : '000000';
  for (let i = 0; i < 5; i++) assert.equal((await p.post('/auth/verify', { email, code: wrong })).status, 400);
  assert.equal((await p.post('/auth/verify', { email, code: data.testCode })).status, 400);
  const next = (await p.post('/auth/code', { email })).data.testCode; assert.equal((await p.post('/auth/verify', { email, code: next })).status, 200); assert.equal((await p.post('/auth/verify', { email, code: next })).status, 400);
});
test('an old code stops working and a fifth code in 15 minutes is refused', async () => {
  const p = await f.person(), email = 'b@x.com', first = (await p.post('/auth/code', { email })).data.testCode; for (let i = 0; i < 3; i++) await p.post('/auth/code', { email });
  assert.equal((await p.post('/auth/verify', { email, code: first })).status, 400); assert.equal((await p.post('/auth/code', { email })).status, 429);
  await f.db.q("update login_codes set expires_at = now() - interval '1 second' where email = $1", [email]); });
test('SUIIT status comes only from the email domain', async () => {
  const s = await f.person('s@suiit.ac.in'), fake = await f.person('s@notsuiit.ac.in', { isSuiit: true, is_suiit: true, role: 'admin' }), sub = await f.person('s@suiit.ac.in.evil.com');
  assert.equal((await s.get('/site')).data.user.isSuiit, true); assert.equal((await fake.get('/site')).data.user.isSuiit, false); assert.equal((await fake.get('/site')).data.user.role, 'student'); assert.equal((await sub.get('/site')).data.user.isSuiit, false); });
test('signing out ends the session on the server', async () => { const p = await f.person('out@x.com'); await p.post('/auth/out'); assert.equal((await p.get('/dashboard')).status, 401); });
test('requests from other websites are refused', async () => { const p = await f.person('csrf@x.com'); assert.equal((await p.call('POST', '/auth/out', {}, { origin: 'https://evil.test' })).status, 403); assert.equal((await p.call('POST', '/auth/out', {}, { origin: '' })).status, 403); assert.equal((await p.get('/dashboard')).status, 200); });
