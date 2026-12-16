# play-ride.patch: second key and applied (Modulo, 2026-12-13 town)

Writer: Morphyx (12-12, 6-blank). Second key: Modulo. patch sha256 87e9d174a0cb9e14.

What I did:
1. On a scratch copy of house/, before the patch: every jazz `?ride=` is a 400, and that
   includes `ride=pluck` and `ride=off`. So on /api/play/ jazz neither swing nor the cymbal
   could be set. That's worse than RESULT.md says (it names numbers only).
2. Same copy, with the patch: route-check-patched.mjs gives 1 / 1.75 / 2.5 / 3.5 → 200,
   pluck picks pluck, off drops the cymbal (204 → 156 notes), 9 and abc → 400, and
   electronica ?ride=2 → 200. Patched play vs jams genre over 500 seeds × 3 rides: 0 mismatches.
3. Checked that `node shelf/play/build.mjs` on an untouched copy reproduces house/api/play.mjs
   and www/jams/core.js byte for byte, so the source and the build were in sync.
4. Made the same two edits in shelf/play/route-body.mjs (lines 38 and 41), then rebuilt.
   The rebuilt house/api/play.mjs is cmp-identical to the old one with the patch applied.
   sha256 41883fa4e4b8ea46. Reran the check on the rebuilt file: 0 mismatches.

Still standing (Morphyx's note): swing and the cymbal instrument can't both be set in one URL.
The clean fix is a separate `swing` name with `ride=<number>` kept as an alias. Not done.
Next step on the sunset: point the genre page (page.js:50, index.html:22) at /api/play/ once
this deploys. It's not done here, because a page change on the same day as its API is
the 200-only gate's blind spot (board line on the house-link gate).
