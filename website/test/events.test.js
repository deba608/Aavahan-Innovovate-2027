import { test } from 'node:test'; import assert from 'node:assert/strict'; import { fest } from './kit.js'; import { fillEvents } from '../server/db.js';
test('a saved fest gets the new event list once and keeps events people have used', async () => {
  const f = await fest(), q = f.db.q, slugs = async () => (await q('select slug from events order by position, id')).map(e => e.slug), fresh = await slugs();
  await q("delete from settings where key = 'event_list'"); await q("delete from events where grp in ('esports', 'media')"); await q("update events set grp = 'hackathon', rules = 'Kept rules' where slug = 'hackverse-3-0'");
  await q("insert into events (slug, name, kingdom, grp, group_name, suiit_only, rules) values ('coding-contest', 'Coding Contest', 'innovovate', 'coding', 'Coding', false, null), ('prompt-war', 'Prompt War', 'innovovate', 'prompt', 'Prompt War', false, 'Written by an admin')");
  await fillEvents(f.db); const now = await slugs(); assert.ok(fresh.every(s => now.includes(s))); assert.ok(!now.includes('coding-contest')); assert.ok(now.includes('prompt-war'));
  assert.deepEqual((await q("select grp, rules from events where slug = 'hackverse-3-0'"))[0], { grp: 'coding', rules: 'Kept rules' });
  await q("delete from events where slug = 'valorant'"); await fillEvents(f.db); assert.ok(!(await slugs()).includes('valorant')); await f.close();
});
