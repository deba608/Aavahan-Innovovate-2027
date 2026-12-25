import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { fest } from './kit.js';
let f; before(async () => { f = await fest(); }); after(() => f.close());
test('a free solo event confirms at once and gives a private pass', async () => {
  await f.event('rangoli'); const s = await f.person('one@suiit.ac.in'), r = await s.post('/registrations', { event: 'rangoli' }); assert.equal(r.data.status, 'confirmed');
  const t = (await s.get('/dashboard')).data.registrations[0].pass_token; assert.equal((await s.get(`/passes/${t}`)).status, 200); assert.equal((await (await f.person('peek@x.com')).get(`/passes/${t}`)).status, 404);
  assert.equal((await s.post('/registrations', { event: 'rangoli' })).status, 409); });
test('outside students cannot enter AAVAHAN, alone or through a team link', async () => {
  await f.event('antakshari', { team_min: 2, team_max: 3 }); const out = await f.person('o@x.com'), s = await f.person('two@suiit.ac.in'); assert.equal((await out.post('/registrations', { event: 'antakshari', teamName: 'A' })).status, 403);
  await s.post('/registrations', { event: 'antakshari', teamName: 'A' }); const code = (await s.get('/dashboard')).data.registrations[0].invite_code; assert.equal((await out.post(`/join/${code}`)).status, 403); });
test('teams keep their size and one student stays in one team', async () => {
  await f.event('robo-race', { team_min: 2, team_max: 2 }); const [a, b, c] = await Promise.all(['a', 'b', 'c'].map(x => f.person(`${x}@x.com`))), { data } = await a.post('/registrations', { event: 'robo-race', teamName: 'R' });
  assert.equal((await a.post(`/registrations/${data.id}/finish`)).status, 409); const code = (await a.get('/dashboard')).data.registrations[0].invite_code;
  assert.equal((await b.post(`/join/${code}`)).status, 200); assert.equal((await c.post(`/join/${code}`)).status, 409); assert.equal((await b.post('/registrations', { event: 'robo-race', teamName: 'S' })).status, 409);
  assert.equal((await b.post(`/registrations/${data.id}/finish`)).status, 404); assert.equal((await c.del(`/registrations/${data.id}/members/1`)).status, 404); assert.equal((await a.post(`/registrations/${data.id}/finish`)).data.status, 'confirmed'); });
test('ten people asking for two seats get exactly two', async () => {
  await f.event('competitive-programming', { seats: 2 }); const people = await Promise.all(Array.from({ length: 10 }, (_, i) => f.person(`seat${i}@x.com`))), r = await Promise.all(people.map(p => p.post('/registrations', { event: 'competitive-programming' })));
  assert.equal(r.filter(x => x.status === 200).length, 2); assert.equal((await f.db.q("select count(*)::int n from registrations r join events e on e.id = r.event_id where e.slug = 'competitive-programming'"))[0].n, 2); });
test('closed registration and unfinished details are refused', async () => { const p = await f.person('late@x.com'); assert.equal((await p.post('/registrations', { event: 'game-dev' })).status, 409); await f.event('game-dev'); const q = await f.person('new@x.com', null); assert.equal((await q.post('/registrations', { event: 'game-dev' })).data.code, 'profile'); });
test('cancelling a free place frees the seat and kills the pass', async () => { await f.event('hackverse-3-0', { seats: 1 }); const p = await f.person('gone@x.com'), { data } = await p.post('/registrations', { event: 'hackverse-3-0' }), t = (await p.get('/dashboard')).data.registrations[0].pass_token; assert.equal((await p.post(`/registrations/${data.id}/cancel`)).status, 200); assert.equal((await f.admin.post('/staff/scan', { token: t })).data.result, 'invalid'); assert.equal((await (await f.person('next@x.com')).post('/registrations', { event: 'hackverse-3-0' })).status, 200); });
