// Prepares the scene photos for the web. "-xl" copies are for the full-screen scenes on computers; the plain copies serve phones and page banners.
import sharp from 'sharp'; import fs from 'fs';
const S = '../assets/scenes/', O = 'public/scenes/'; fs.mkdirSync(O, { recursive: true });
const save = (n, out, width, quality) => sharp(S + n + '.jpg').resize(width).webp({ quality, smartSubsample: true, effort: 5 }).toFile(`${O}${out}.webp`);
await Promise.all([...['wall', 'aavahan', 'innovovate', 'bridge', 'dragon'].flatMap(n => [save(n, n + '-xl', 3072, 82), save(n, n, 1920, 82)]), save('bridge-tall', 'bridge-tall-xl', 1728, 82), save('bridge-tall', 'bridge-tall', 1280, 82),
  ...['art', 'music', 'stage', 'games', 'hackathon', 'robotics', 'coding', 'gaming', 'prompt'].map(n => save(n, n, 1800, 82))]);
console.log(fs.readdirSync(O).map(f => `${f} ${fs.statSync(O + f).size >> 10}K`).join(', '));
