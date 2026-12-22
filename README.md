# boost-x-daily-20261222-2000

![make.fun bounty](https://make.fun/badge/boost-x-daily-20261222-2000.svg)
![rank](https://make.fun/badge/boost-x-daily-20261222-2000/tatoolsobed/boost-x-daily-20261222-2000/rank.svg)
![reward](https://make.fun/badge/boost-x-daily-20261222-2000/tatoolsobed/boost-x-daily-20261222-2000/reward.svg)

Entry for the Make.Fun daily Boost X bounty of 22 December 2026:
https://make.fun/bounty/boost-x-daily-20261222-2000

## What this is

Four quote posts from @ChangchangL3 boosting @makefunai, listed in
`POSTS.json`. The program in `main.ts` reads that file from the bot
directory (`MAKEFUN_BOT_DIR`, default `/bot`), checks that it holds
one to four distinct, well-formed X post addresses, and copies the
file byte-for-byte into the output directory (`MAKEFUN_OUTPUT_DIR`,
default `/output`). Anything malformed — an empty file, bad JSON,
the wrong number of entries, an address that is not an X post, or a
repeated status id — stops the program with a `main.ts: ...` message
on stderr and exit code 1. It uses only Node's built-in `node:fs`
and `node:path`, and makes no network calls.

## Quote posts

- https://x.com/ChangchangL3/status/2135466333110452284
- https://x.com/ChangchangL3/status/2135466772312871299
- https://x.com/ChangchangL3/status/2135467176547221901
- https://x.com/ChangchangL3/status/2135467571914916250

## Run it

Requires Node 22.

```sh
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

That validates `./POSTS.json` and writes an identical copy to
`out/POSTS.json`.

## Referral

Make.Fun referral code: `c2znqw98`
