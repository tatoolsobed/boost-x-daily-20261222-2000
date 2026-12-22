// Entry program for the boost-x-daily bounty.
//
// The job here is deliberately small: take the POSTS.json that sits in
// the bot directory, make sure it lists between one and four distinct
// X post addresses, then hand the exact same bytes to the output
// directory so the grader sees precisely what was submitted.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Every failure leaves through this door: one clear line on stderr
// with a fixed prefix, then a non-zero exit for the caller.
function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// A post address is an https link to x.com (twitter.com also counts)
// with a handle segment and a numeric status id at the end.
const POST_PATTERN =
  /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;

function statusIdOf(address) {
  if (typeof address !== "string") return null;
  const match = POST_PATTERN.exec(address.trim());
  return match ? match[2] : null;
}

function readInput() {
  const inputPath = join(botDir, "POSTS.json");
  let raw;
  try {
    raw = readFileSync(inputPath);
  } catch {
    fail(`cannot read POSTS.json in ${botDir}`);
  }
  if (raw.length === 0 || raw.toString("utf8").trim().length === 0) {
    fail("POSTS.json is empty");
  }
  return raw;
}

function validate(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    fail("POSTS.json is not valid JSON");
  }
  const posts = parsed && parsed.posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    fail("POSTS.json must contain a posts array with 1 to 4 entries");
  }
  const seen = new Set();
  for (const entry of posts) {
    const id = statusIdOf(entry);
    if (id === null) {
      fail(`not a valid X post address: ${String(entry)}`);
    }
    if (seen.has(id)) {
      fail(`duplicate status id: ${id}`);
    }
    seen.add(id);
  }
}

const raw = readInput();
validate(raw);
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
console.log("main.ts: POSTS.json validated and copied to output");
