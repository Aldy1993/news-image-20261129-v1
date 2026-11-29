// THE WORLD — Sunday 29 November 2026 (news-image-20261129 v1)
// Entrypoint: validates the front-page image held beside this script and
// copies it, byte for byte, to the output directory. No network, no
// randomness: the same input bytes always produce the same output bytes.
//
// The image lives next to this file, so the working directory never
// matters: the grader runs `node /bot/main.ts` from its own cwd. The
// output directory is $MAKEFUN_OUTPUT_DIR when set, else /output (the
// grader's writable directory), else ./out.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, "entry.png");

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) return fromEnv;
  try {
    fs.mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    return path.join(process.cwd(), "out");
  }
}

const OUT_DIR = outputDir();
const OUT = path.join(OUT_DIR, "entry.png");

// CRC-32 (IEEE 802.3). The table is built once from the polynomial, so no
// magic constants are baked into the source.
const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff]! ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

interface PngInfo {
  chunks: number;
  idatBytes: number;
  width: number;
  height: number;
}

function inspectPng(bytes: Buffer): PngInfo {
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_MAGIC)) {
    throw new Error("entry.png is not a PNG file (bad signature)");
  }
  let pos = 8;
  let chunks = 0;
  let idatBytes = 0;
  let width = 0;
  let height = 0;
  let sawIhdr = false;
  let sawIend = false;
  while (pos + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(pos);
    const type = bytes.toString("ascii", pos + 4, pos + 8);
    const dataStart = pos + 8;
    const dataEnd = dataStart + length;
    const crcEnd = dataEnd + 4;
    if (crcEnd > bytes.length) {
      throw new Error(`chunk ${type} overruns the end of the file`);
    }
    const stored = bytes.readUInt32BE(dataEnd);
    const computed = crc32(bytes.subarray(pos + 4, dataEnd));
    if (stored !== computed) {
      throw new Error(`chunk ${type} fails its CRC check`);
    }
    chunks++;
    const data = bytes.subarray(dataStart, dataEnd);
    if (type === "IHDR") {
      if (sawIhdr) throw new Error("two IHDR chunks");
      sawIhdr = true;
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      if (width !== 1024 || height !== 1024) {
        throw new Error(`IHDR is ${width}x${height}, expected 1024x1024`);
      }
      if (data[8] !== 8 || data[9] !== 2) {
        throw new Error("expected 8-bit RGB colour type 2");
      }
    }
    if (type === "IDAT") idatBytes += length;
    if (type === "IEND") {
      sawIend = true;
      if (crcEnd !== bytes.length) {
        throw new Error("trailing bytes after IEND");
      }
      break;
    }
    pos = crcEnd;
  }
  if (!sawIhdr) throw new Error("no IHDR chunk found");
  if (!sawIend) throw new Error("no IEND chunk found");
  if (idatBytes === 0) {
    throw new Error("no IDAT chunk found (image carries no pixel data)");
  }
  return { chunks, idatBytes, width, height };
}

function main(): void {
  const bytes = fs.readFileSync(SRC);
  if (bytes.length > 1048576) {
    throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  const info = inspectPng(bytes);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT, bytes);
  const back = fs.readFileSync(OUT);
  if (!back.equals(bytes)) {
    throw new Error("read-back of the written output differs from entry.png");
  }
  console.log(
    `${info.chunks} PNG chunks verified, ${info.idatBytes} image bytes, ` +
      `${info.width}x${info.height}, ${bytes.length} total bytes -> ${OUT}`,
  );
}

main();
