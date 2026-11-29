// main.ts — news-image-20261129 entrypoint.
// Copies the bundled entry.png to the output directory after validating
// that it is a whole, well-formed PNG (magic + IHDR + CRC-32 chunk walk).
// Node 22, standard library only. No network, no other files read.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// CRC-32 (IEEE 802.3, polynomial 0xedb88320), built from scratch.
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buf) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

// Walk every chunk: length, type, data, stored CRC. Reject a bad CRC,
// a truncated chunk, a second IHDR, a missing IHDR/IEND, or a bad magic.
function validatePng(data: Buffer): { width: number; height: number } {
  if (data.length < 8 || !data.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("not a PNG: bad magic bytes");
  }
  let offset = 8;
  let seenIhdr = false;
  let seenIend = false;
  let firstChunk = true;
  let width = 0;
  let height = 0;
  while (offset + 8 <= data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.subarray(offset + 4, offset + 8).toString("ascii");
    if (firstChunk && type !== "IHDR") throw new Error("first chunk must be IHDR");
    firstChunk = false;
    const chunkEnd = offset + 12 + length;
    if (chunkEnd > data.length) throw new Error(`truncated chunk ${type}`);
    const storedCrc = data.readUInt32BE(offset + 8 + length);
    const computed = crc32(Buffer.concat([data.subarray(offset + 4, offset + 8), data.subarray(offset + 8, offset + 8 + length)]));
    if (storedCrc !== computed) throw new Error(`CRC mismatch in chunk ${type}`);
    if (type === "IHDR") {
      if (seenIhdr) throw new Error("duplicate IHDR chunk");
      seenIhdr = true;
      if (length !== 13) throw new Error("IHDR must be 13 bytes");
      width = data.readUInt32BE(offset + 8);
      height = data.readUInt32BE(offset + 12);
    }
    if (type === "IEND") {
      seenIend = true;
      if (length !== 0) throw new Error("IEND must be empty");
      offset = chunkEnd;
      break;
    }
    offset = chunkEnd;
  }
  if (!seenIhdr) throw new Error("missing IHDR chunk");
  if (!seenIend) throw new Error("missing IEND chunk");
  if (offset !== data.length) throw new Error("trailing bytes after IEND");
  return { width, height };
}

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const bytes = readFileSync(source);
const { width, height } = validatePng(bytes);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
}
if (bytes.length > 1048576) {
  throw new Error(`entry.png must be at most 1 MiB, got ${bytes.length} bytes`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(source, dest);
console.log(`wrote ${dest} (${bytes.length} bytes, ${width}x${height})`);
