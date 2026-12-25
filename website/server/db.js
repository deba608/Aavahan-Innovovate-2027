import fs from 'node:fs';
import { KINGDOMS } from '../src/data.js';
import { slugOf } from '../src/lib/slug.js';

/** Real Postgres when DATABASE_URL is set; otherwise a built-in Postgres stored in ./data (or in memory for tests and the demo). */
export async function openDb({ url, dir }) {
  let db;
  if (url) {
    const { default: pg } = await import('pg'); pg.types.setTypeParser(20, Number);
    const pool = new pg.Pool({ connectionString: url, max: 10, options: '-c search_path=fest' }); pool.on('error', e => console.error('Database connection lost:', e.message));
    const wrap = c => async (sql, args) => (await c.query(sql, args)).rows;
    db = { q: wrap(pool), async tx(fn, tries = 3) { const c = await pool.connect(), lost = e => { c.lost = e; }; c.on('error', lost); try { await c.query('begin'); const r = await fn(wrap(c)); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); if (e.code === '40P01' && tries > 1) return this.tx(fn, tries - 1); throw e; } finally { c.off('error', lost); c.release(c.lost); } }, exec: sql => pool.query(sql), close: () => pool.end() };
  } else {
    const { PGlite } = await import('@electric-sql/pglite'); if (dir) fs.mkdirSync(dir, { recursive: true }); const lite = await PGlite.create(dir);
    const wrap = c => async (sql, args) => (await c.query(sql, args)).rows;
    db = { q: wrap(lite), tx: fn => lite.transaction(t => fn(wrap(t))), exec: sql => lite.exec(sql), close: () => lite.close() };
  }
  await db.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const [{ n }] = await db.q('select count(*)::int n from events');
  if (!n) { let i = 0; for (const k of KINGDOMS) for (const g of k.groups) for (const name of g.events) await db.q('insert into events (slug, name, kingdom, grp, group_name, position, suiit_only) values ($1,$2,$3,$4,$5,$6,$7)', [slugOf(name), name, k.id, g.id, g.name, i++, k.id === 'aavahan']); }
  return db;
}
