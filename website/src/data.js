// The two kingdoms and their groups. Events here fill a new database once; after that, change them in the Fest office (or raise LIST in server/db.js).
// `at` is where the group's label sits on the kingdom picture (960 x 540). Group pictures are public/scenes/<id>.webp.
export const DATE_LABEL = 'March 2027';
export const KINGDOMS = [
  { id: 'aavahan', name: 'AAVAHAN', side: 'Cultural', who: 'SUIIT students only', short: 'SUIIT only', logo: '/brand/aavahan.webp', w: 1300, h: 482,
    groups: [
      { id: 'art', name: 'Art & Craft', at: [405, 345], events: ['Rangoli', 'Mehendi', 'Origami', 'Paint Without Brush'] },
      { id: 'music', name: 'Music', at: [508, 200], events: ['Song Competition', 'Instrumental Music Competition', 'Antakshari', 'Guess the Song', 'Lyrical Bingo'] },
      { id: 'stage', name: 'Dance & Stage', at: [626, 292], events: ['Dance Competition', 'Traditional Dress / Cultural Walk'] },
      { id: 'games', name: 'Fun Games', at: [560, 425], events: ['Tug of War', 'Arm Wrestling', 'Musical Chairs', 'Lemon & Spoon Race', 'Guide Your Friends', 'Burst the Balloon', 'Cup Pyramid'] },
    ] },
  { id: 'innovovate', name: 'INNOVOVATE', side: 'Innovation', who: 'Open to students from any college', short: 'Open to all', logo: '/brand/innovovate.webp', w: 1500, h: 602,
    groups: [
      { id: 'coding', name: 'Code & Dev', at: [362, 266], events: ['HackVerse 3.0', 'Competitive Programming', 'Game Dev'] },
      { id: 'robotics', name: 'Robotics', at: [486, 118], events: ['Robo Race', 'Robo Soccer', 'Line Follower', 'Drone Race'] },
      { id: 'esports', name: 'Esports', at: [530, 392], events: ['Free Fire', 'BGMI', 'Valorant'], more: 'More games soon' },
      { id: 'ideas', name: 'Ideas & Expo', at: [697, 204], events: ['Tech Expo', 'IdeaNest'] },
      { id: 'media', name: 'Design & Media', at: [692, 440], events: ['Edit a Reel', 'Make a Poster'] },
    ] },
];
export const TOWERS = KINGDOMS.flatMap((k, side) => k.groups.map(g => ({ ...g, side, kingdom: k.id })));
export const EVENTS = TOWERS.flatMap((g, tower) => g.events.map(name => ({ name, tower, group: g.id, groupName: g.name, kingdom: g.kingdom, side: g.side })));
export const countOf = k => k.groups.reduce((n, g) => n + g.events.length, 0);
