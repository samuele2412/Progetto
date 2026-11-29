/**
 * Builds public/favicon.ico from src/app/icon.svg.
 *
 * The site already declares the SVG icon (and the Apple touch icon) in every
 * page's <head>, which is what browsers and Google read. Some clients still ask
 * for /favicon.ico at the root without looking at the page at all — feed
 * readers, link previews, older browsers — and got a 404. This is that file:
 * the same drawing at 48, 32 and 16 pixels (48 is the size Google asks for, in
 * multiples), each stored as a PNG inside the .ico container.
 *
 * The result is committed, so this is a one-off tool rather than part of the
 * build. Run it only when the icon changes:
 *
 *   node scripts/make-favicon.mjs
 *
 * It uses sharp, which Next.js already installs for image optimisation; nothing
 * is added to package.json for a file generated once.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SIZES = [48, 32, 16];

const svg = await readFile(path.join(ROOT, 'src/app/icon.svg'));
const images = await Promise.all(
  SIZES.map((size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer()),
);

// ICONDIR (6 bytes) + one ICONDIRENTRY (16 bytes) per image, then the images.
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // 1 = icon
header.writeUInt16LE(images.length, 4);

let offset = 6 + 16 * images.length;
const entries = images.map((data, index) => {
  const size = SIZES[index];
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width (0 means 256)
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // no palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(data.length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += data.length;
  return entry;
});

const output = path.join(ROOT, 'public/favicon.ico');
await writeFile(output, Buffer.concat([header, ...entries, ...images]));
console.log(`[favicon] wrote ${path.relative(ROOT, output)} (${SIZES.join(', ')} px)`);
