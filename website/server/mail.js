/** Mail is written to the database first, then sent, so a mail outage never loses a pass or blocks a registration. */
export async function createMailer(db, { smtp, from }) {
  let sender = null; if (smtp) { const { default: nm } = await import('nodemailer'); sender = nm.createTransport(smtp); }
  let busy = false;
  const flush = async () => { if (!sender || busy) return; busy = true; try {
    for (const m of await db.q('select id, recipient, subject, body from mail where sent_at is null and tries < 5 order by id limit 20')) {
      try { await sender.sendMail({ from, to: m.recipient, subject: m.subject, text: m.body }); await db.q("update mail set sent_at = now(), body = case when subject like 'Your sign-in code%' then '' else body end where id = $1", [m.id]); } catch (e) { console.error('Mail not sent:', e.message); await db.q('update mail set tries = tries + 1 where id = $1', [m.id]); } }
  } finally { busy = false; } };
  return { live: !!sender, flush };
}
export const queueMail = (q, to, subject, body) => q('insert into mail (recipient, subject, body) values ($1,$2,$3)', [to, subject, body]);
