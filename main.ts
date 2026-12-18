// Boost-X entry: hand the house our POSTS.json, byte for byte.
// The posts themselves are the entry; this program only copies the
// list into the output directory the harness names, twice-run safe.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

// Fail loudly here rather than hand in a malformed list.
const parsed = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must name at least one post");
}
if (parsed.posts.length > 4) {
  throw new Error("POSTS.json names more than four posts");
}
const seen = new Set<string>();
for (const url of parsed.posts) {
  if (!/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(url)) {
    throw new Error(`not an X post address: ${url}`);
  }
  const id = url.split("/status/")[1];
  if (seen.has(id)) {
    throw new Error(`post named twice: ${url}`);
  }
  seen.add(id);
}

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.MAKEFUN_BOT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
console.log(`wrote POSTS.json with ${parsed.posts.length} posts`);
