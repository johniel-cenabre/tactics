// Renders the game's icon for places that cannot use the SVG.
//
//   npm run sprites
//
// Output: assets/icons/icon-32.webp (older browsers) and home-screen.png, which stays a PNG
// because iPhones take no other format for it.

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ICONS = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'assets', 'icons');
const HOME = 180; // phones round the corners themselves and want no transparency
const BACKDROP = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${HOME}" height="${HOME}">
  <radialGradient id="g" cy=".42" r=".75"><stop offset="0" stop-color="#3a4686"/><stop offset="1" stop-color="#0d1022"/></radialGradient>
  <rect width="100%" height="100%" fill="url(#g)"/></svg>`);

const render = (size) => sharp(join(ICONS, 'icon.svg'), { density: (72 * size * 2) / 64 }).resize(size, size).png().toBuffer();

await sharp(await render(32)).webp({ lossless: true }).toFile(join(ICONS, 'icon-32.webp'));
await sharp(BACKDROP).composite([{ input: await render(148) }]).png({ compressionLevel: 9, palette: true, quality: 92 }).toFile(join(ICONS, 'home-screen.png'));
console.log('icons');
