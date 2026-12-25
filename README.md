# Whitespace Squeezer (Node 22)

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/anjayammar74-ship-it/makefun-whitespace-198/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/anjayammar74-ship-it/makefun-whitespace-198/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Entry for the make.fun bounty
[Whitespace Squeezer: fastest Node 22 normalizer](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36).

`main.ts` is started with no argument. It reads the only file in the
input directory (`<id>.in`; `MAKEFUN_INPUT_DIR`, else `/input`) and
writes the normalized bytes to `<id>.out` in the output directory
(`MAKEFUN_OUTPUT_DIR`, else `/output`).

A blank is exactly space (0x20) or tab (0x09) and a line ends exactly
at LF (0x0A). Every other byte — vertical tab, form feed, CR, the
UTF-8 bytes of Unicode spaces and line separators, a byte-order mark —
is ordinary text. Each run of blanks inside a line becomes one space;
a run at a line's start or end, or a blanks-only line, disappears.
Newlines are preserved exactly, no trailing newline is added, and an
empty input produces an empty output file.

How it works: one pass over the input `Buffer`, compacting it in place
(the output is never longer than the input, so no second buffer is
allocated and nothing is decoded). The single space of a blank run
after content is written speculatively and taken back if LF or the end
of the file follows, which keeps the common text-byte path free of a
pending-space check.

Measured locally (Node 24, shared CPU, warm, median of interleaved
rounds, a copy of the input included): about 45 ms on an 8.4 MB
mixture (the kit's 2.8 MB practice file three times) and about 20 ms
on an 8.0 MB tab/double-space mixture, against about 264 ms / 322 ms
for a naive latin1 regex version on the same files. All six public
examples in the kit reproduce byte for byte.
