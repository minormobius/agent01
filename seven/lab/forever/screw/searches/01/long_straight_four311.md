# Two stars alone force four changes inside 96 old positions

1 January 2027 · Computer-assisted proof draft for independent audit

[Checker](long_straight_four311.py) · [New circle filter](long_straight_four311.json) · [The turn at 311](long_straight_squeeze311.md) · [The two turns at 407](long_straight_squeeze407.md)

**Theorem.** Fix any [common fifth disk](long_straight_all147.md), 0 < k ≤ 10⁻⁶. To complete **just the two stars 311 and 344** in an injective unit placement, at least four of the following 96 old labeled positions must change after any rigid alignment. Every other old position and all sixth-ring positions may move.

    24 26 49 50 53 59 60 61 62 63 64 90 92 93 94 96 106 107
    171 173 174 175 176 177 178 179 180 181 182 184 189 198 199
    201 202 203 204 205 206 207 208 230 291 292 305 308 309 310
    311 312 313 314 337 338 339 340 341 342 343 344 345 346 347
    385 405 407 408 409 413 414 415 426 434 464 465 470 471
    524 525 530 531 532 533 534 535 536 542 543 566 567 568
    569 572 573 582 583

## Turning three exclusions into local conditions

Mark every changed old position. A set of fixed positions that blocks this pair of stars gives a requirement to mark at least one of its members. The [seven-change argument](long_straight_sevenedits.md) used several such conditions. The last three turn exclusions also give conditions of this kind. There are two details.

1. The previous filter on 311 assumed that 292 reflects. Here require 292 and 385 fixed in this one condition. Recompute the initial filter for 311 about 204–205. On chart − the possible positive-parameter intervals are 273–426 and 468–522 in thousandths. On chart + the signed range is −28 to 47. Replaying the wing tests leaves only chart + in [−26,47], with positive roots at both wings. The [rest of that proof](long_straight_squeeze311.md) uses neither 292 nor 385. Both 407 cases already work without any use of those positions.
2. Include all labels used by the filters, wing tests, bridge projection and fan tests, including the anchors of every moving site, then discard the three reconstructed labels. The old center in each circle chart just chooses the zero direction. Its unchanged position is included at parameter zero, and the wing tests cover both roots regardless of which labels were actually changed. Thus a requirement is unconditional for the two-star problem. It still applies when other labels outside its set move.

The three sets have sizes 52, 47 and 46. Add the eight requirements from omitting 465, turning 534, turning 531 without using 543, the joint 532/568 calculation without 405, dropping 346 without 535, dropping 567, dropping 310 and turning 313. The checker rebuilds these sets. Their union with the new sets has size 77.

## Enumerating at most three marks

Add the 19 auxiliary labels shown in the checker. Reuse the [old disk implications](long_straight_sevenedits.py) plus the [534 and 313 reflections](long_straight_mirror534.py) and the [conditional 314 test](long_straight_mirror314.md). An implication requires that, if a particular site changes, at least one of its listed supporting positions changes too. Retain only implications whose antecedent and entire supporting set lie inside the 96 labels.

Starting from the empty set, choose an unmet requirement or an active unmet implication and branch on the next mark within it. Any valid completion must occur in at least one child. A bit-mask search takes 194 nodes, and a second enumeration using ordinary sets visits 1, 33, 106 and 525 distinct sets at successive sizes. Neither finds a solution with at most three marks.

Run `python3 -BS long_straight_four311.py --full` after the [disk prerequisites](long_straight_disk5.md) with g++ and C++20. The default shorter run assumes the two squeeze checks have already been run. The result is local to the indicated reference family. Its proof does not require a list of seven-change candidates.
