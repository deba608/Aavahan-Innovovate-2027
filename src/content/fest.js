// Everything the fest team edits lives in this file. Change it, commit, and Vercel rebuilds the site.
// Leave a value empty ('' or null) and the site shows "To be announced" in its place.
// Event names and groups live in kingdoms.js. Times are Indian time, written like '2027-03-12T10:00:00+05:30'.

export const FEST = {
  dateLabel: 'March 2027',
  start: null, // first moment of the fest, for the countdown on the home page
  registrationOpen: false, // true shows the Register buttons that open the Google Forms
  notice: '', // one line shown across the top of the home page
};

// The Google Form for each kingdom. An event can use its own form instead (see DETAILS).
export const FORMS = {
  aavahan: '',
  innovovate: '',
};

export const CONTACT = {
  email: '',
  phone: '',
  instagram: '', // full address, like https://instagram.com/...
  about: '', // extra paragraphs for the About page; a blank line starts a new paragraph
};

export const POLICY = {
  terms: '',
  refunds: '',
};

// Orders open on the T-shirt page once price, upi and form are all filled in.
export const SHIRT = {
  price: 399, // in rupees, for one T-shirt; 0 means "to be announced"
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'], // spelled exactly as in the Google Form
  upi: 'merch27@ptyes', // the account that receives the money
  payee: 'Debashish Pradhan',
  form: 'https://docs.google.com/forms/d/e/1FAIpQLSd4OUiB-_IHNDnliy-DhUsnWaAn0PddB-OIm1XgXXVHJANh3Q/viewform',
  formEntries: { name: 'entry.1396249991', roll: 'entry.1391671428', size: 'entry.1960667250' }, // from the form's pre-filled link
};

// Details per event, keyed by the event's address name (the part after /event/ in its link).
// Any field may be left out. teamMin/teamMax, feeSuiit/feeOutside are numbers (fees in rupees, 0 = free).
// Example:
//   'hackverse-3-0': { description: '...', rules: '...', teamMin: 2, teamMax: 4, feeSuiit: 200, feeOutside: 300,
//     prize: '₹20,000', venue: 'Main auditorium', coordinator: 'Name', coordinatorPhone: '+91 ...',
//     startsAt: '2027-03-12T10:00:00+05:30', endsAt: '2027-03-13T10:00:00+05:30', form: 'https://forms.gle/...' },
export const DETAILS = {
};
