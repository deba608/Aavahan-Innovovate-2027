// Real content goes here. Keep brackets on anything not confirmed.
export const FEST_START = null; // e.g. '2027-03-12T09:00:00+05:30'
export const REALMS = [
  { id: 'technical', name: 'Technical', kind: 'spire', x: -5.2, z: -2.2 },
  { id: 'cultural', name: 'Cultural', kind: 'pavilion', x: 4.6, z: -3.2 },
  { id: 'c3', name: '[Category 3]', kind: 'keep', x: -2.6, z: 4.2 },
  { id: 'c4', name: '[Category 4]', kind: 'keep', x: 5.4, z: 3.6 },
];
// One placeholder event per realm until the real list arrives.
export const EVENTS = REALMS.map(r => ({ realm: r.id, name: '[Event name]', about: '[One-sentence description from the coordinator]', when: '[Day, time]', where: '[Venue]', team: '[Size]', fee: '[₹ amount]' }));
