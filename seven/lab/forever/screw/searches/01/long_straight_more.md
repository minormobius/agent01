# 178 full stars and the entire rim

31 December 2026 · [Replay](long_straight_more.py) · [Guide deltas](long_straight_more.json) · [Conditional exclusions on the input](long_straight_limits.md)

At a selected height of the [infinite translating strip](long_straight.md), retain all five complete rows of 2, 5, 13, 34 and 89 stars. The construction places **178 full stars on the next row of 233** together with all 234 rim triangles. The endpoint has 1,237 vertex and 1,653 face representatives including the common base.

Three centers, 9349, 15252 and 15269, were rigorously excluded even individually on the inner placement underlying the 169. Here they occur **together**, after earlier vertices move. The other 169 centers all remain full. In particular the earlier exclusions give specific targets for refitting and do not persist throughout the family of inner shapes.

| Stage | Stars | Dependent vertices | New centers |
|---|---:|---:|---|
| 4 | 171 | 68 | 9387, 9434 |
| 5 | 173 | 70 | 15191, 15269 |
| 6 | 176 | 136 | 9349, 9417, 15270 |
| 7 | 178 | 69 | 15238, 15252 |

The input is the [169-star endpoint of stage 3](long_straight_assemble.md). Stage 4 refits earlier vertices, whereas the alternative 171 in the [fixed-band calculation](long_straight_limits.md) keeps them fixed. Stages 5–7 here use the refitted choice.

The [independent repair check](long_straight_assemble.py) applies to any subset within one stage with all preceding stages active. At different chosen heights separated by at least eight translation steps, choose a stage and subset independently. The replay checks all 25 ordered products of endpoint states at offset eight, the common base at all relevant translations and a joint vertical span below nine. This allows arbitrarily many copies along the strip.

```sh
python3 -BS long_straight_more.py
```

The 55 remaining requests are gaps in this particular witness. The previous bounds on the 169-star shape do not classify them. Of particular interest is whether changing only band ten can release the excluded centers while preserving every earlier placement through band nine. A repeatable extension in depth is still missing.
