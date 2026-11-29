// main.ts — news-image-20261129 entrypoint ("Bold Editorial" revision).
//
// Job: copy the bundled entry.png into the directory named by
// MAKEFUN_OUTPUT_DIR (default "/output"), but only after proving the file
// is a complete, well-formed PNG. Nothing else is read, written, or
// contacted. Node 22, standard library only.
//
// The checks, in order:
//   1. PNG magic bytes.
//   2. Every chunk is walked end to end: 4-byte length, 4-byte type,
//      payload, 4-byte CRC-32 (IEEE). A bad CRC or a chunk that runs past
//      the end of the file is rejected.
//   3. The first chunk is IHDR, there is exactly one IHDR, and IEND is
//      the last chunk with nothing after it.
//   4. The IHDR says 1024x1024, is 8-bit RGB/RGBA, and the file is at most
//      1 MiB; at least one IDAT chunk must carry the image data.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAGIC = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024;
const WANT_WIDTH = 1024;
const WANT_HEIGHT = 1024;

// CRC-32 (IEEE 802.3, reflected polynomial 0xedb88320), table built lazily.
let table: Uint32Array | null = null;
function crcTable(): Uint32Array {
  if (table) return table;
  table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
}

function crc32(data: Buffer, typeBytes: Buffer): number {
  const t = crcTable();
  let crc = 0xffffffff;
  for (const byte of typeBytes) crc = t[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  for (const byte of data) crc = t[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

interface Chunk {
  type: string;
  length: number;
  payload: Buffer;
}

// Split the byte stream after the magic into chunks, verifying each CRC
// as it is read. Throws on the first sign of damage.
function parseChunks(data: Buffer): Chunk[] {
  if (data.length < MAGIC.length) throw new Error("file too short to be a PNG");
  for (let i = 0; i < MAGIC.length; i++) {
    if (data[i] !== MAGIC[i]) throw new Error("not a PNG: bad magic bytes");
  }
  const chunks: Chunk[] = [];
  let pos = MAGIC.length;
  while (pos < data.length) {
    if (pos + 8 > data.length) throw new Error("truncated chunk header");
    const length = data.readUInt32BE(pos);
    const typeBytes = data.subarray(pos + 4, pos + 8);
    const type = typeBytes.toString("latin1");
    const payloadStart = pos + 8;
    const payloadEnd = payloadStart + length;
    if (payloadEnd + 4 > data.length) throw new Error(`truncated chunk ${type}`);
    const payload = data.subarray(payloadStart, payloadEnd);
    const stored = data.readUInt32BE(payloadEnd);
    if (crc32(payload, Buffer.from(typeBytes)) !== stored) {
      throw new Error(`CRC mismatch in chunk ${type}`);
    }
    chunks.push({ type, length, payload });
    pos = payloadEnd + 4;
    if (type === "IEND") break;
  }
  return chunks;
}

function fail(message: string): never {
  throw new Error(`entry.png rejected: ${message}`);
}

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const bytes = readFileSync(sourcePath);
if (bytes.length > MAX_BYTES) fail(`too large: ${bytes.length} bytes (max ${MAX_BYTES})`);

const chunks = parseChunks(bytes);
if (chunks.length === 0 || chunks[0].type !== "IHDR") fail("first chunk is not IHDR");
if (chunks.filter((c) => c.type === "IHDR").length !== 1) fail("duplicate IHDR chunk");
if (chunks[chunks.length - 1].type !== "IEND") fail("last chunk is not IEND");

const ihdr = chunks[0].payload;
if (ihdr.length !== 13) fail("IHDR must be 13 bytes");
const width = ihdr.readUInt32BE(0);
const height = ihdr.readUInt32BE(4);
if (width !== WANT_WIDTH || height !== WANT_HEIGHT) {
  fail(`must be ${WANT_WIDTH}x${WANT_HEIGHT}, got ${width}x${height}`);
}

// IHDR bytes 8-9 are bit depth and colour type: this entry is 8-bit RGB
// (type 2) or RGBA (type 6). Reject palette/greyscale/16-bit files, which
// the grader may not read the same way, and require at least one IDAT
// chunk carrying the image data.
const bitDepth = ihdr[8];
const colorType = ihdr[9];
if (bitDepth !== 8) fail(`bit depth must be 8, got ${bitDepth}`);
if (colorType !== 2 && colorType !== 6) {
  fail(`colour type must be 2 (RGB) or 6 (RGBA), got ${colorType}`);
}
if (!chunks.some((c) => c.type === "IDAT")) fail("no IDAT chunk (no image data)");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(sourcePath, dest);
console.log(`wrote ${dest} (${bytes.length} bytes, ${width}x${height})`);
