import 'server-only';
import { closeSync, existsSync, openSync, readSync } from 'node:fs';
import path from 'node:path';
import { env } from './env';

/**
 * Whether an image path points at a real file under public/ (or is an upload).
 *
 * The site ships before the photographs exist, so many stored paths name files
 * that are not there yet. Components use this to render a placeholder or to
 * leave an optional image out; metadata uses it so a social card never points
 * at a 404 — a shared link with a broken image shows no picture at all.
 */
const publicDir = path.join(process.cwd(), 'public');

/**
 * Memoised because `existsSync` is a blocking syscall and a page can ask about
 * a couple of dozen images: without this every render stats the disk on the
 * request thread. The answer only changes when files are added, which in this
 * deployment means a redeploy for /images and an upload for /uploads.
 */
const existsCache = new Map<string, boolean>();

export function mediaExists(src: string | null | undefined): boolean {
  if (!src || !src.startsWith('/')) return false;
  // Uploads live on a mounted volume that can change under a running process,
  // so they are assumed present and left to 404 if they are not.
  if (src.startsWith('/uploads/')) return true;

  const cached = existsCache.get(src);
  if (cached !== undefined) return cached;

  let present = false;
  try {
    present = existsSync(path.join(publicDir, src.replace(/^\//, '').split('?')[0]));
  } catch {
    present = false;
  }
  // Only cache in production: in development the point is to see a file appear
  // as soon as it is dropped into the folder.
  if (process.env.NODE_ENV === 'production') existsCache.set(src, present);
  return present;
}

/* -------------------------------------------------------------------------- */
/* Dimensions                                                                 */
/* -------------------------------------------------------------------------- */

export type Dimensions = { width: number; height: number };

/**
 * The real pixel size of a JPEG, PNG, GIF or WebP, read from the file header.
 *
 * Open Graph lets a page declare the size of its image so a link preview can
 * be laid out before the picture arrives. Declaring 1200×630 for every image,
 * as the site did, was a claim about files it had never looked at: the stock
 * photograph used as the social card was 2400×1350. A size that cannot be read
 * (AVIF, a file that is not there) is simply not declared.
 */
const dimensionsCache = new Map<string, Dimensions | null>();

/** Where a public image path lives on disk. Uploads are on their own volume. */
function fileFor(src: string): string | null {
  if (!src.startsWith('/')) return null;
  const clean = src.split('?')[0];
  if (clean.includes('..')) return null;
  if (clean.startsWith('/uploads/')) return path.join(path.resolve(env.UPLOAD_DIR), clean.slice('/uploads/'.length));
  if (clean.startsWith('/images/')) return path.join(publicDir, clean.slice(1));
  return null;
}

/** Reads the first bytes of a file; JPEG headers can sit after a large EXIF block. */
function head(file: string, bytes = 256 * 1024): Buffer | null {
  let fd: number | undefined;
  try {
    fd = openSync(file, 'r');
    const buffer = Buffer.alloc(bytes);
    const read = readSync(fd, buffer, 0, bytes, 0);
    return buffer.subarray(0, read);
  } catch {
    return null;
  } finally {
    if (fd !== undefined) closeSync(fd);
  }
}

export function parseDimensions(buffer: Buffer): Dimensions | null {
  if (buffer.length < 30) return null;
  // PNG: signature, then the IHDR chunk with width and height.
  if (buffer.readUInt32BE(0) === 0x89504e47) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  // GIF87a / GIF89a: logical screen size, little-endian.
  if (buffer.toString('ascii', 0, 4) === 'GIF8') {
    return { width: buffer.readUInt16LE(6), height: buffer.readUInt16LE(8) };
  }
  // WebP: RIFF container, three possible first chunks.
  if (buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8X') {
      return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
    }
    if (chunk === 'VP8 ') {
      return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
    }
    if (chunk === 'VP8L') {
      const bits = buffer.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
    return null;
  }
  // JPEG: walk the segments until a start-of-frame marker.
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 0xff) return null;
      const marker = buffer[offset + 1];
      // Padding bytes between segments.
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isFrame) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      offset += 2 + buffer.readUInt16BE(offset + 2);
    }
  }
  return null;
}

export function imageDimensions(src: string | null | undefined): Dimensions | null {
  if (!src) return null;
  const cached = dimensionsCache.get(src);
  if (cached !== undefined) return cached;
  const file = fileFor(src);
  const buffer = file ? head(file) : null;
  const dimensions = buffer ? parseDimensions(buffer) : null;
  const valid = dimensions && dimensions.width > 0 && dimensions.height > 0 ? dimensions : null;
  // Uploads can be replaced under a running process; the shipped images only
  // change with a deploy. Same rule as mediaExists.
  if (process.env.NODE_ENV === 'production' && !src.startsWith('/uploads/')) dimensionsCache.set(src, valid);
  return valid;
}
