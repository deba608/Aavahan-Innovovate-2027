/** Sample data for trying the site. Lives in memory and disappears when the demo stops. */
export async function fill(db) {
  const set = (k, v) => db.q('insert into settings (key, value) values ($1, $2::jsonb)', [k, JSON.stringify(v)]);
  await set('fest', { date_label: 'March 2027', start: null, registration_open: true, notice: 'Demo with sample details. Do not send real money.' });
  await set('pay', { upi_id: 'sample@demo', payee: 'Sample account' }); await set('shirt', { open: true, price: 1, sizes: ['S', 'M', 'L', 'XL', 'XXL'], description: 'Sample order form. The real design and price are not decided.', collect: 'Sample desk' });
  await db.q("update events set status = 'open', description = 'Sample description.', rules = 'Sample rules.', venue = 'Sample place'"); await db.q("update events set team_min = 2, team_max = 4, fee_outside = 1 where slug in ('hackathon', 'robotics')"); await db.q("update events set team_min = 2, team_max = 8 where slug in ('tug-of-war', 'antakshari')");
}
