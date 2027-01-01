# lost-towns: can the tablets place a town we've lost?

**No, not with this model.** It was tested by hiding 21 towns whose place is known and asking the
Ur III tablets where they are. The pass mark was committed first ([`PLAN.md`](PLAN.md), commit
`63af11c9`). It failed all three parts, so **no position is given for Irisagrig or Garshana**.
Unreviewed: no Assyriologist has read this.

| | needed | got |
|---|---|---|
| median error | at most 75% of the better rival's (36 km) | 45 km; the rival gets 48 |
| median error | 40 km or less | 45 km |
| 80% regions that hold the true place | 70% | 10 of 21 (48%) |

The rival is a plain average of the towns it's named with, weighted by how often. The other, the middle of
all the towns, gets 86 km. Per town: [`data/result.json`](data/result.json).

## Is it the method or the evidence?

The evidence, as far as we can tell. In made-up kingdoms where distance does govern who is named with whom,
the same code finds hidden towns to about 10 km (`lost-towns.selftest.mjs`). In the real tablets naming falls
off slowly with distance.

**A flaw in the test.** Even in those kingdoms the "80%" regions hold the town about 72% of the time (241 of
336), so they are too narrow, and the 70% mark was nearly a coin toss for a method that works. The real
result, 48%, is well below that, and the other two marks failed without it.

- It did well where the archives are thick and local: Zabalam 8 km, Lagash 8, Umma 11, Eridu 13, Ur 14.
  It did badly on Shuruppak (100), Adab (69), Uruk (69) and everything in the north. Picked out afterwards,
  so that's a description, not a result.
- Guess made afterwards: Puzrish-Dagan, the king's livestock depot, took animals from everywhere and blurs
  the picture. Leaving it out made things worse, 68 km (`explore.mjs`). The guess was wrong.

## Travel days

Only 36 boat trips are clean enough to use, and only 6 routes join two towns we can place. The implied
speed is about 9 km a day in a straight line, but one route can differ from another by a lot.

**Some "days" are labour totals.** P109319 books 42 to 60 men towing from Apisal to Nippur in "1 day";
P141537 books 3 or 4 men taking 10 or 11 days on the same route. Nine entries of the first kind are left out.
Anyone working out distance from these tablets has to separate the two. Specialists have raised this already.

## Files

| file | what it is |
|---|---|
| `PLAN.md` | the test and pass mark, committed before the model existed |
| `towns.mjs` | spellings to towns; coordinates come from CIGS (CC BY 4.0) through `ur/data/sites.json` |
| `build.mjs` | reads the transliterations in `ur/data`, writes `data/evidence.json` (`--check` compares) |
| `model.mjs` | the model: travel days, company, archive; a flat map prior |
| `test.mjs` | the hidden-city test, writes `data/result.json` |
| `explore.mjs` | the afterwards check on Puzrish-Dagan |
| `synth.mjs` | made-up kingdoms for the selftest |

## If someone picks this up

Changing the model until these 21 towns pass would prove nothing: they've now been seen. A new attempt needs
new evidence, or towns this test didn't use. Distances here are straight lines; boats followed canals, and a map
of the ancient channels is the most obvious thing missing. Nothing here is linked from ur.mino.mobi.
