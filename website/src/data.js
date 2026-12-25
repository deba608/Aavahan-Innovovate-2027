// All fest content lives here. Add an event to a group and it appears on the site.
// `at` is where the group's label sits on the kingdom picture (960 x 540). Group pictures are public/scenes/<id>.webp.
export const DATE_LABEL = 'March 2027';
export const FEST_START = null; // set when confirmed, e.g. '2027-03-08T09:00:00+05:30', to start the countdown
export const KINGDOMS = [
  { id: 'aavahan', name: 'AAVAHAN', side: 'Cultural', who: 'SUIIT students only', short: 'SUIIT only', logo: '/brand/aavahan.webp', w: 849, h: 315,
    groups: [
      { id: 'art', name: 'Art & Craft', at: [395, 330], events: ['Rangoli', 'Mehendi', 'Origami', 'Paint Without Brush'] },
      { id: 'music', name: 'Music', at: [480, 150], events: ['Song Competition', 'Instrumental Music Competition', 'Antakshari', 'Guess the Song', 'Lyrical Bingo'] },
      { id: 'stage', name: 'Dance & Stage', at: [640, 250], events: ['Dance Competition', 'Traditional Dress / Cultural Walk'] },
      { id: 'games', name: 'Fun Games', at: [480, 395], events: ['Tug of War', 'Arm Wrestling', 'Musical Chairs', 'Lemon & Spoon Race', 'Guide Your Friends', 'Burst the Balloon', 'Cup Pyramid'] },
    ] },
  { id: 'innovovate', name: 'INNOVOVATE', side: 'Innovation', who: 'Open to students from any college', short: 'Open to all', logo: '/brand/innovovate.webp', w: 1000, h: 401,
    groups: [
      { id: 'hackathon', name: 'Hackathon', at: [575, 262], events: ['Hackathon'] },
      { id: 'robotics', name: 'Robotics', at: [640, 160], events: ['Robotics'] },
      { id: 'coding', name: 'Coding', at: [405, 240], events: ['Coding Contest'] },
      { id: 'gaming', name: 'Gaming', at: [735, 372], events: ['Gaming / Esports'] },
      { id: 'prompt', name: 'Prompt War', at: [700, 218], events: ['Prompt War'] },
    ] },
];
export const TOWERS = KINGDOMS.flatMap((k, side) => k.groups.map(g => ({ ...g, side, kingdom: k.id })));
export const EVENTS = TOWERS.flatMap((g, tower) => g.events.map(name => ({ name, tower, group: g.id, groupName: g.name, kingdom: g.kingdom, side: g.side })));
export const countOf = k => k.groups.reduce((n, g) => n + g.events.length, 0);
