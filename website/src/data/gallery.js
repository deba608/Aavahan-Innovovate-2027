export const GALLERY_LOGOS = {
  INNOVOVATE: '/brand/innovovate.webp',
  AAVAHAN: '/brand/aavahan.webp',
  cross: '/brand/cross.webp',
};

/**
 * 160 frames from the 1280×720 source clip, cleaned and upscaled with
 * Real-ESRGAN (realesrgan-x4plus) to remove the clip's compression blocks.
 * `frames-hd` is 2560×1440 for large and high-density screens; `frames` is
 * the same result at 1280×720 for phones.
 */
export const NIGHT_KING = {
  frameCount: 160,
  poster: '/gallery/night-king/frames/frame_0001.webp',
  frameUrl: (index, hd = false) =>
    `/gallery/night-king/${hd ? 'frames-hd' : 'frames'}/frame_${String(index + 1).padStart(4, '0')}.webp`,
};

/** The HD frames pay off once the stage is wider than ~1400 device pixels. */
export const wantsHdFrames = () =>
  typeof window !== 'undefined' && window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) > 1400;

/** Lightbox copy of a photo: 1600px wide, made from the 960px thumbnail. */
const fullSrcOf = (src) => src.replace('/gallery/', '/gallery/full/');

// Order matters: gallery-formations.js puts even slots (and 11) in the AAVAHAN realm, odd slots in INNOVOVATE.
export const cinematicCast = [
  { id: 'aav-9099', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9099.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'First Light' },
  { id: 'inno-3260', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3260.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'The Forge' },
  { id: 'aav-9105', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9105.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Rhythm & Fire' },
  { id: 'inno-4394', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4394.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Circuit Blaze' },
  { id: 'aav-9116', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9116.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Stage Glow' },
  { id: 'inno-5269', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5269.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Code Storm' },
  { id: 'aav-9132', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9132.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Night Chorus' },
  { id: 'inno-7072', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7072.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Bot Wars' },
  { id: 'aav-9148', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9148.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Dusk Dance' },
  { id: 'inno-8295', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8295.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Spark Lab' },
  { id: 'aav-9168', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9168.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Drum Circle' },
  { id: 'aav-9206', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9206.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Bonfire' },
];

/**
 * Night King hand positions through the scroll, read off the frame sequence.
 * Points are normalized to the drawn frame (0..1 on each axis); `left` is the
 * hand on the viewer's left. `energy` (0..1) drives the blue hand glow: it
 * builds as the arms start to rise and fades before the final reveal.
 */
const HAND_KEYS = [
  // [progress, leftX, leftY, rightX, rightY]
  [0.00, 0.42, 0.60, 0.57, 0.62],
  [0.17, 0.42, 0.64, 0.58, 0.62],
  [0.25, 0.40, 0.68, 0.60, 0.66],
  [0.32, 0.33, 0.70, 0.67, 0.67],
  [0.40, 0.21, 0.47, 0.79, 0.44],
  [0.50, 0.16, 0.46, 0.83, 0.44],
  [0.62, 0.08, 0.49, 0.92, 0.44],
  [0.75, 0.06, 0.54, 0.95, 0.53],
  [0.87, 0.03, 0.61, 0.97, 0.60],
  [1.00, 0.01, 0.70, 0.99, 0.70],
];

const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function sampleHandPositions(progress) {
  const p = Math.max(0, Math.min(1, progress || 0));
  let i = 1;
  while (i < HAND_KEYS.length - 1 && HAND_KEYS[i][0] < p) i++;
  const a = HAND_KEYS[i - 1], b = HAND_KEYS[i];
  const t = (p - a[0]) / (b[0] - a[0] || 1);
  const lerp = (k) => a[k] + (b[k] - a[k]) * t;
  return {
    left: [lerp(1), lerp(2)],
    right: [lerp(3), lerp(4)],
    energy: smooth(0.1, 0.24, p) * (1 - smooth(0.85, 0.94, p)),
  };
}

const galleryPhotoList = [
  // INNOVOVATE
  { id: 'inno-3260', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3260.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'The Forge' },
  { id: 'inno-3501', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3501.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Workshop' },
  { id: 'inno-3503', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3503.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Brainstorm' },
  { id: 'inno-3563', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3563.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Innovation Hub' },
  { id: 'inno-3597', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3597.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Debug Hour' },
  { id: 'inno-3609', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3609.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Team Spirit' },
  { id: 'inno-3659', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_3659.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Prototyping' },
  { id: 'inno-4394', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4394.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Circuit Blaze' },
  { id: 'inno-4401', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4401.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Soldering' },
  { id: 'inno-4490', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4490.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Electronics Lab' },
  { id: 'inno-4491', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4491.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Wire Dance' },
  { id: 'inno-4579', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4579.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Presentation' },
  { id: 'inno-4582', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4582.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Demo Day' },
  { id: 'inno-4586', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4586.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Hackathon' },
  { id: 'inno-4614', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4614.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Victory Lap' },
  { id: 'inno-4755', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4755.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Award Ceremony' },
  { id: 'inno-4761', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4761.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Trophy Shot' },
  { id: 'inno-4777', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_4777.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Group Photo' },
  { id: 'inno-5269', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5269.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Code Storm' },
  { id: 'inno-5348', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5348.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Algorithm Arena' },
  { id: 'inno-5412', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5412.webp', w: 720, h: 960, alt: 'INNOVOVATE moment', title: 'Build Phase' },
  { id: 'inno-5435', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5435.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Focus Mode' },
  { id: 'inno-5445', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5445.webp', w: 720, h: 960, alt: 'INNOVOVATE moment', title: 'Late Night Code' },
  { id: 'inno-5457', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5457.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Debug Session' },
  { id: 'inno-5531', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5531.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Testing Ground' },
  { id: 'inno-5551', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5551.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Sprint' },
  { id: 'inno-5556', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5556.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Collaboration' },
  { id: 'inno-5574', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5574.webp', w: 720, h: 960, alt: 'INNOVOVATE moment', title: 'Innovation Wave' },
  { id: 'inno-5583', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5583.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Eureka' },
  { id: 'inno-5600', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_5600.webp', w: 720, h: 960, alt: 'INNOVOVATE moment', title: 'Ship It' },
  { id: 'inno-6191', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_6191.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Keynote' },
  { id: 'inno-6197', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_6197.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Panel Talk' },
  { id: 'inno-6217', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_6217.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Workshop Hour' },
  { id: 'inno-6219', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_6219.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Mentor Session' },
  { id: 'inno-7072', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7072.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Bot Wars' },
  { id: 'inno-7076', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7076.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Robo Arena' },
  { id: 'inno-7110', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7110.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Mechatronics' },
  { id: 'inno-7120', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7120.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Bot Pit' },
  { id: 'inno-7249', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7249.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Finals' },
  { id: 'inno-7253', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7253.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Championship' },
  { id: 'inno-7255', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7255.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Winners' },
  { id: 'inno-7258', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7258.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Celebration' },
  { id: 'inno-7260', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7260.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Cheers' },
  { id: 'inno-7289', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7289.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Legacy' },
  { id: 'inno-7299', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_7299.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Hall of Fame' },
  { id: 'inno-8295', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8295.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Spark Lab' },
  { id: 'inno-8296', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8296.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Voltage' },
  { id: 'inno-8317', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8317.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Circuitry' },
  { id: 'inno-8330', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8330.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Power Up' },
  { id: 'inno-8352b', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8352b.webp', w: 960, h: 720, alt: 'INNOVOVATE moment', title: 'Amplified' },
  { id: 'inno-8361', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8361.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Grand Finale' },
  { id: 'inno-8361b', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8361b.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Encore' },
  { id: 'inno-8362', fest: 'INNOVOVATE', src: '/gallery/thumbs-innovovate/IMG_8362.webp', w: 960, h: 540, alt: 'INNOVOVATE moment', title: 'Curtain Call' },

  // AAVAHAN
  { id: 'aav-6529', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_6529.webp', w: 960, h: 540, alt: 'AAVAHAN moment', title: 'Opening Act' },
  { id: 'aav-6531', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_6531.webp', w: 960, h: 540, alt: 'AAVAHAN moment', title: 'Overture' },
  { id: 'aav-9099', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9099.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'First Light' },
  { id: 'aav-9105', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9105.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Rhythm & Fire' },
  { id: 'aav-9116', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9116.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Stage Glow' },
  { id: 'aav-9117', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9117.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Melody' },
  { id: 'aav-9118', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9118.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Harmony' },
  { id: 'aav-9122', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9122.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Beats' },
  { id: 'aav-9132', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9132.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Night Chorus' },
  { id: 'aav-9140', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9140.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Crescendo' },
  { id: 'aav-9146', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9146.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Spotlight' },
  { id: 'aav-9148', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9148.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Dusk Dance' },
  { id: 'aav-9151', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9151.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Footwork' },
  { id: 'aav-9157', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9157.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Expression' },
  { id: 'aav-9159', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9159.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Grace' },
  { id: 'aav-9163', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9163.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Folk Fusion' },
  { id: 'aav-9168', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9168.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Drum Circle' },
  { id: 'aav-9169', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9169.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Vibrance' },
  { id: 'aav-9174', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9174.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Color Burst' },
  { id: 'aav-9176', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9176.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Celebration' },
  { id: 'aav-9183', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9183.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Unity' },
  { id: 'aav-9188', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9188.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Echoes' },
  { id: 'aav-9189', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9189.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Twilight Set' },
  { id: 'aav-9191', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9191.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Star Night' },
  { id: 'aav-9192', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9192.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Encore' },
  { id: 'aav-9200', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9200.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Standing Ovation' },
  { id: 'aav-9201', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9201.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Applause' },
  { id: 'aav-9203', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9203.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Group Joy' },
  { id: 'aav-9206', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9206.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Bonfire' },
  { id: 'aav-9212', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9212.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Campfire Tales' },
  { id: 'aav-9215', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9215.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Warm Glow' },
  { id: 'aav-9216', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9216.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Ember' },
  { id: 'aav-9226', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9226.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Finale' },
  { id: 'aav-9238', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9238.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Farewell' },
  { id: 'aav-9239', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9239.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Last Dance' },
  { id: 'aav-9240', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9240.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Memories' },
  { id: 'aav-9245', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9245.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Golden Hour' },
  { id: 'aav-9246', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9246.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Dusk' },
  { id: 'aav-9247', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9247.webp', w: 720, h: 960, alt: 'AAVAHAN moment', title: 'Horizon' },
  { id: 'aav-9248', fest: 'AAVAHAN', src: '/gallery/thumbs/IMG_9248.webp', w: 960, h: 720, alt: 'AAVAHAN moment', title: 'Till Next Time' },
];

export const galleryPhotos = galleryPhotoList.map((p) => ({ ...p, fullSrc: fullSrcOf(p.src) }));
