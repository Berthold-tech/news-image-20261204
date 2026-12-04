// news-image-20261204 — copies the front-page image to the output dir.
// Node 22, standard library only, no network, deterministic.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(here, "entry.png");
const dst = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);

// Verify the copy: same bytes (sha256), within the 1 MiB cap, and a
// 1024x1024-or-smaller PNG (dimensions read from the IHDR chunk).
const before = readFileSync(src);
const after = readFileSync(dst);
const sha = (b: Buffer) => createHash("sha256").update(b).digest("hex");
if (sha(before) !== sha(after)) throw new Error("copy mismatch: sha256 differs");
const bytes = statSync(dst).size;
if (bytes > 1024 * 1024) throw new Error(`entry.png too big: ${bytes} bytes`);
if (after.subarray(1, 4).toString("latin1") !== "PNG") throw new Error("not a PNG");
const width = after.readUInt32BE(16);
const height = after.readUInt32BE(20);
if (width > 1024 || height > 1024) throw new Error(`image too large: ${width}x${height}`);
console.log(`wrote ${dst} (${bytes} bytes, ${width}x${height}, sha256 ${sha(after).slice(0, 12)}…)`);
