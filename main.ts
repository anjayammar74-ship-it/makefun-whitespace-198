// Whitespace Squeezer: fastest Node 22 normalizer.
//
// Contract (competition.yaml / RULES.txt): no command-line argument.
// Read the only file in the input directory (<id>.in; MAKEFUN_INPUT_DIR
// for grade-local, else /input) and write the normalized bytes to
// <id>.out in the output directory (MAKEFUN_OUTPUT_DIR, else /output).
//
// A blank is exactly space (0x20) or tab (0x09); a line ends exactly at
// LF (0x0A). Every other byte -- VT, FF, CR, the UTF-8 bytes of Unicode
// spaces, U+2028/U+2029, a byte-order mark -- is ordinary text and is
// copied unchanged. Each run of blanks inside a line becomes one space;
// a run at a line's start or end (or a blanks-only line) disappears.
// LFs are preserved exactly, including a missing final LF, and an empty
// input produces an empty output file.
//
// Method: one pass over the input Buffer, compacting it in place (the
// output is never longer than the input, so no second buffer is
// allocated). Bytes are never decoded, so multi-byte characters and a
// BOM survive byte for byte and no Unicode-whitespace rule can leak in.
//
// Measured locally (Node 24, shared CPU, warm, median of interleaved
// rounds, copy of the input included): ~45 ms on an 8.4 MB mixture
// (the 2.8 MB practice file three times) and ~20 ms on an 8.0 MB
// tab/double-space mixture, against ~264 ms / ~322 ms for a naive
// latin1 regex version and ~85 ms / ~203 ms for a reference-style
// regex version on the same files. A lookup-table loop, a
// pending-space loop writing to a second buffer, an inner word-copy
// loop and a clean-file fast path built on Buffer.includes were all
// measured slower, so none of them is used.
//
// State: 0 = at line start (nothing written for this line yet),
//        1 = inside line content,
//        2 = a blank run after content: its single space has already
//            been written speculatively. If the next byte is text the
//            space was correct; if it is LF (or the file ends) the
//            write position steps back over it. That keeps the common
//            text-byte path free of any pending-space check.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
const buf = readFileSync(inDir + "/" + name);
const n = buf.length;

let o = 0; // write position; o <= i always, so in-place is safe
let state = 0;

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b > 32) {
    // Ordinary text: every letter, digit, punctuation mark and every
    // byte of a multi-byte UTF-8 character lands here.
    buf[o++] = b;
    state = 1;
  } else if (b === 32 || b === 9) {
    // Blank: only the first blank of a run after content writes the
    // run's single (speculative) space.
    if (state === 1) {
      buf[o++] = 32;
      state = 2;
    }
  } else if (b === 10) {
    if (state === 2) o--; // trailing run: take the space back
    buf[o++] = 10;
    state = 0;
  } else {
    // VT (11), FF (12), CR (13) and any other control byte: text.
    buf[o++] = b;
    state = 1;
  }
}
if (state === 2) o--; // file ends in a blank run: no trailing space

writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", buf.subarray(0, o));
