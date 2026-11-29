// main.ts — news-image-20261129 entrypoint ("results edition", v2).
//
// Job: copy the bundled entry.png into the directory named by
// MAKEFUN_OUTPUT_DIR (default "/output"), but only after proving the file
// is a complete, well-formed PNG. It reads nothing else, writes nothing
// else, and contacts nothing. Node 22, standard library only.
//
// Validation, in order:
//   1. PNG magic bytes.
//   2. The chunk stream is walked end to end (length, type, payload,
//      CRC-32 IEEE). A bad CRC or a chunk running past EOF is rejected.
//   3. IHDR is the first chunk and appears exactly once; IEND is the
//      last chunk, with no trailing bytes after it.
//   4. IHDR says 1024x1024, 8-bit, colour type 2 (RGB) or 6 (RGBA);
//      the file is at most 1 MiB; at least one IDAT chunk is present
//      and the IDAT payload is non-empty.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_FILE_BYTES = 1024 * 1024;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

// CRC-32 (IEEE 802.3, polynomial 0xedb88320), table built once on demand.
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function chunkCrc(type: Buffer, payload: Buffer): number {
  let crc = 0xffffffff;
  for (const b of type) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  for (const b of payload) crc = crcTable[(crc ^ b) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function reject(reason: string): never {
  throw new Error(`entry.png rejected: ${reason}`);
}

interface PngChunk {
  type: string;
  payload: Buffer;
}

// Walk the chunk stream after the magic, verifying every CRC.
// Returns the chunks plus the offset just past IEND, so the caller can
// prove nothing trails the end of the PNG.
function readChunks(data: Buffer): { chunks: PngChunk[]; endOffset: number } {
  if (data.length < PNG_MAGIC.length + 8) reject("file too short to be a PNG");
  if (!data.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    reject("bad magic bytes");
  }
  const chunks: PngChunk[] = [];
  let offset = PNG_MAGIC.length;
  while (offset < data.length) {
    if (offset + 8 > data.length) reject("truncated chunk header");
    const length = data.readUInt32BE(offset);
    const typeBytes = data.subarray(offset + 4, offset + 8);
    const type = typeBytes.toString("latin1");
    const bodyStart = offset + 8;
    const bodyEnd = bodyStart + length;
    if (bodyEnd + 4 > data.length) reject(`truncated chunk ${type}`);
    const payload = data.subarray(bodyStart, bodyEnd);
    if (chunkCrc(Buffer.from(typeBytes), payload) !== data.readUInt32BE(bodyEnd)) {
      reject(`CRC mismatch in chunk ${type}`);
    }
    chunks.push({ type, payload });
    offset = bodyEnd + 4;
    if (type === "IEND") break;
  }
  return { chunks, endOffset: offset };
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const pngPath = join(scriptDir, "entry.png");
const png = readFileSync(pngPath);
if (png.length > MAX_FILE_BYTES) {
  reject(`too large: ${png.length} bytes (max ${MAX_FILE_BYTES})`);
}

const { chunks, endOffset } = readChunks(png);
if (chunks.length === 0 || chunks[0].type !== "IHDR") reject("first chunk is not IHDR");
if (chunks.filter((c) => c.type === "IHDR").length !== 1) reject("duplicate IHDR chunk");
if (chunks[chunks.length - 1].type !== "IEND") reject("last chunk is not IEND");
if (endOffset !== png.length) reject("trailing bytes after IEND");

const ihdr = chunks[0].payload;
if (ihdr.length !== 13) reject("IHDR must be 13 bytes long");
const width = ihdr.readUInt32BE(0);
const height = ihdr.readUInt32BE(4);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  reject(`must be ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}, got ${width}x${height}`);
}

// IHDR byte 8 is bit depth, byte 9 is colour type. This entry is 8-bit
// RGB (2) or RGBA (6); palette, greyscale and 16-bit files are rejected
// because a grader may not read them the same way. At least one IDAT
// chunk must carry the image data.
const bitDepth = ihdr[8];
const colourType = ihdr[9];
if (bitDepth !== 8) reject(`bit depth must be 8, got ${bitDepth}`);
if (colourType !== 2 && colourType !== 6) {
  reject(`colour type must be 2 (RGB) or 6 (RGBA), got ${colourType}`);
}
if (!chunks.some((c) => c.type === "IDAT")) reject("no IDAT chunk (no image data)");
const idatBytes = chunks
  .filter((c) => c.type === "IDAT")
  .reduce((sum, c) => sum + c.payload.length, 0);
if (idatBytes === 0) reject("IDAT chunks carry no image data");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, "entry.png");
copyFileSync(pngPath, dest);
console.log(`wrote ${dest} (${png.length} bytes, ${width}x${height})`);
