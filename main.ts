// Relay the declared boost posts into the grader output folder.
// The manifest is validated before anything is written, and the copy
// that lands in the output keeps the manifest bytes exactly as found.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOURCE_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const TARGET_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const MANIFEST_NAME = "POSTS.json";

function halt(reason: string): never {
  process.stderr.write(`main.ts: ${reason}\n`);
  process.exit(1);
}

// Pull the numeric status id out of an X post address, or return null
// when the address is not a well-formed post link.
function statusIdOf(address: unknown): string | null {
  if (typeof address !== "string") return null;
  let parsed: URL;
  try {
    parsed = new URL(address);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const allowedHosts = new Set([
    "x.com",
    "www.x.com",
    "mobile.x.com",
    "twitter.com",
    "www.twitter.com",
    "mobile.twitter.com",
  ]);
  if (!allowedHosts.has(host)) return null;

  const segments = parsed.pathname.split("/").filter((part) => part !== "");
  // Shape A: /<user>/status/<id>   Shape B: /i/web/status/<id>
  let candidate: string | undefined;
  if (segments.length === 3 && segments[1] === "status") {
    candidate = segments[2];
  } else if (
    segments.length === 4 &&
    segments[0] === "i" &&
    segments[1] === "web" &&
    segments[2] === "status"
  ) {
    candidate = segments[3];
  } else {
    return null;
  }
  return /^[0-9]+$/.test(candidate) ? candidate : null;
}

function loadManifest(): Buffer {
  const manifestPath = join(SOURCE_DIR, MANIFEST_NAME);
  try {
    return readFileSync(manifestPath);
  } catch {
    halt(`cannot read ${MANIFEST_NAME} from ${SOURCE_DIR}`);
  }
}

function validateManifest(raw: Buffer): void {
  if (raw.length === 0) {
    halt(`${MANIFEST_NAME} is empty`);
  }
  let decoded: unknown;
  try {
    decoded = JSON.parse(raw.toString("utf8"));
  } catch {
    halt(`${MANIFEST_NAME} is not valid JSON`);
  }
  if (decoded === null || typeof decoded !== "object" || Array.isArray(decoded)) {
    halt(`${MANIFEST_NAME} must contain a JSON object`);
  }
  const posts = (decoded as Record<string, unknown>).posts;
  if (!Array.isArray(posts)) {
    halt(`${MANIFEST_NAME} must carry a "posts" array`);
  }
  if (posts.length < 1 || posts.length > 4) {
    halt(`"posts" must list between 1 and 4 post URLs, found ${posts.length}`);
  }
  const seenIds = new Set<string>();
  for (const entry of posts) {
    const id = statusIdOf(entry);
    if (id === null) {
      halt(`not a valid X post URL: ${JSON.stringify(entry)}`);
    }
    if (seenIds.has(id)) {
      halt(`duplicate status id in "posts": ${id}`);
    }
    seenIds.add(id);
  }
}

function relayManifest(raw: Buffer): void {
  try {
    mkdirSync(TARGET_DIR, { recursive: true });
    writeFileSync(join(TARGET_DIR, MANIFEST_NAME), raw);
  } catch {
    halt(`cannot write ${MANIFEST_NAME} into ${TARGET_DIR}`);
  }
}

const manifestBytes = loadManifest();
validateManifest(manifestBytes);
relayManifest(manifestBytes);
