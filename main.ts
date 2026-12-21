import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePng = join(here, "entry.png");
const outputDir = "/output";
const targetPng = join(outputDir, "entry.png");
const maxBytes = 1048576;
const expectedWidth = 1024;
const expectedHeight = 1024;

function validatePng(buf: Buffer): void {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(sig)) {
    throw new Error("Source file is not a valid PNG image");
  }
  if (buf.length > maxBytes) {
    throw new Error(`PNG size ${buf.length} exceeds 1 MiB limit (${maxBytes})`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== expectedWidth || height !== expectedHeight) {
    throw new Error(`Expected ${expectedWidth}x${expectedHeight} PNG, got ${width}x${height}`);
  }
}

function writeImage(): void {
  const data = readFileSync(sourcePng);
  validatePng(data);
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true, mode: 0o755 });
  }
  writeFileSync(targetPng, data, { mode: 0o644 });
  chmodSync(targetPng, 0o644);
  const written = readFileSync(targetPng);
  if (!written.equals(data)) {
    throw new Error("Written PNG bytes did not match source image");
  }
}

writeImage();
