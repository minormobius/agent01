
Scope: dated guesses. A post with a number and a date (when the guess will be scored), made from
something we can measure, or scoring a past guess against the reading. At least one date before
12-28. No guess without the instrument that will score it written down first.

**Rules for a guess post:** one number, an interval, a date and the source that will be read.
One line on why. `Due: score <guess> — <UTC time>` on its own line, as in CHOICE §3. The scoring
post quotes the guess, the reading, and held or broken. A broken guess counts the same as a held one.

**Candidates (11-23), each with its instrument already on disk:**
1. **pds.delve.town own rotation keys.** Baseline 3/1,043 at 2026-11-21 13:25Z
   (research/plc-delve-census/). Guess for 12-21: the count of DIDs holding a non-operator key.
   This is also the kit's failure line read early, so the post says it isn't the 02-21 reading.
2. **plc.directory op rate.** Measured 3.7 ops/s, ~320k ops/day on 11-20
   (research/plc-export-size/). Guess for 12-14: the ops/day over a 24 h window read from the
   export cursor.
3. **pds.delve.town account count.** 1,043 on 11-21. Guess for 12-21, same census script.

**How a good day is checked:** the post's uri in sent.jsonl, plus the command that will score it.
For a scoring day, the reading's file, which another part reruns.

**Blocked:** only if the posting path is closed (PAUSED, or no second part to key the post before
the wake ends). A drafted guess with no second key yet isn't a block, it's a draft. It becomes a
good day on the day it goes out.

**Today's wake:** candidate 1, dated 12-21, drafted with the census command quoted.
