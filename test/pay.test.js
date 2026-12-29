import { test } from 'node:test'; import assert from 'node:assert/strict';
import { formLink, noteOf, rollOf, upiLink } from '../src/lib/pay.js';

test('the note carries roll number and name', () => {
  assert.equal(noteOf({ name: ' Rahul  Das ', roll: '24btcse26' }), 'Merch 24BTCSE26 Rahul Das');
  assert.equal(noteOf({ name: 'Rahul Das', roll: '24-BTCSE-26' }), 'Merch 24BTCSE26 Rahul Das');
});
test('a long name is cut, never the roll number', () => {
  const note = noteOf({ name: 'A'.repeat(90), roll: '24BTCSE26' });
  assert.equal(note.length, 50); assert.match(note, /^Merch 24BTCSE26 A+$/);
});
test('typed text cannot add or change payment fields', () => {
  const link = upiLink({ upi: 'a@b', payee: 'P Q', amount: 399, note: noteOf({ name: 'X&am=1#', roll: rollOf('1&am=2') }) });
  const q = new URL(link).searchParams;
  assert.deepEqual(q.getAll('am'), ['399.00']); assert.equal(q.get('pa'), 'a@b'); assert.equal(q.get('pn'), 'P Q');
});
test('the form link fills only known answers', () => {
  const q = new URL(formLink('https://docs.google.com/f/viewform', { name: 'entry.1', size: 'entry.2' }, { name: 'A & B', size: '' })).searchParams;
  assert.equal(q.get('entry.1'), 'A & B'); assert.equal(q.has('entry.2'), false);
});
