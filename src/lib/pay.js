const plain = s => s.replace(/[^\p{L}\p{M}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();

export const rollOf = s => s.replace(/[^a-z0-9]/gi, '').toUpperCase();

/** UPI apps cut long notes, so the name gives way before the roll number. */
export function noteOf({ name, roll }) {
  const start = `Merch ${rollOf(roll)} `;
  return start + plain(name).slice(0, 50 - start.length).trim();
}

export function upiLink({ upi, payee, amount, note }) {
  const q = { pn: payee, am: amount.toFixed(2), cu: 'INR', tn: note };
  return `upi://pay?pa=${upi}&${Object.entries(q).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&')}`;
}

export function formLink(form, entries, values) {
  const q = new URLSearchParams({ usp: 'pp_url' });
  for (const [key, id] of Object.entries(entries)) if (values[key]) q.set(id, values[key]);
  return `${form}?${q}`;
}
