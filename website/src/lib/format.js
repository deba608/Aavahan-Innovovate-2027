const IN = { timeZone: 'Asia/Kolkata' };
export const rupees = n => `₹${Number(n).toLocaleString('en-IN')}`;
export const day = t => new Date(t).toLocaleDateString('en-IN', { ...IN, weekday: 'long', day: 'numeric', month: 'long' });
export const clock = t => new Date(t).toLocaleTimeString('en-IN', { ...IN, hour: 'numeric', minute: '2-digit' });
export const stamp = t => new Date(t).toLocaleString('en-IN', { ...IN, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
/** Times are typed and shown in Indian time, wherever the browser is. */
export const toInput = t => t ? new Date(new Date(t).getTime() + 198e5).toISOString().slice(0, 16) : '';
export const fromInput = v => v ? `${v}:00+05:30` : null;
export const who = e => e.suiit_only ? 'SUIIT students only' : 'Students from any college';
export const team = e => e.team_max === 1 ? 'Solo' : e.team_min === e.team_max ? `Teams of ${e.team_max}` : `Teams of ${e.team_min} to ${e.team_max}`;
export const fee = e => { if (e.status === 'soon' && !e.fee_suiit && !e.fee_outside) return 'To be announced'; const per = e.team_max > 1 ? ' per team' : ''; if (e.suiit_only || e.fee_suiit === e.fee_outside) return e.fee_suiit ? rupees(e.fee_suiit) + per : 'Free'; const one = n => n ? rupees(n) : 'free'; return `SUIIT ${one(e.fee_suiit)}, other colleges ${one(e.fee_outside)}${per}`; };
export const safeNext = s => s && /^\/(?![/\\])/.test(s) ? s : null;
export const REG = { forming: 'Waiting for team', payment: 'Waiting for payment', checking: 'Checking payment', confirmed: 'Confirmed', cancelled: 'Cancelled', expired: 'Expired' };
export const ORDER = { due: 'Waiting for payment', checking: 'Checking payment', paid: 'Paid', ready: 'Ready to collect', collected: 'Collected', cancelled: 'Cancelled', refund_due: 'Refund due', refunded: 'Refunded' };
