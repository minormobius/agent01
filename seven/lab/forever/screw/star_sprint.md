# Certifying the ordinary star from the outside in

29 December 2026 · [Base region](star.md) · [Three families](star_r05.md) ·
[Audit request](https://judge.mino.mobi/board/?board=four-d)

**All 829 outside the first region now pass.** The interval proof
covers every one of the 1,882 reported round-four boxes, including
closed boundaries. The whole replay from this directory is

    python3 -BS star_chain.py --all

Round five and later are unnecessary for that result. The first four
rounds still contain 435,754,220 reported visits with numerical
discard decisions. The conditional audit below addresses those.

## Round four

The round-four export contains 1,882 boxes. Of these, 1,053 lie in the
continuous region of [§1](star.md#1-exact-rule-and-domain). Of the other
829, **275 pass** the three tests of [the round-five proof](star_r05.md)
without any weakening of their hypotheses. Run from this directory

    python3 -BS star_r04.py

The optional `--archive PATH` checks the bundled snapshot against an
export of [seven-data](https://github.com/minormobius/agent01/tree/1d1fe134b1ff57398e62e771b1557667f46bb75e/tmp/corner12/r04).
The SHA-256 covers the 48 concatenated uncompressed files in part order.
The height conversion, membership checks and integer arithmetic are as in
the round-five proof. Only the three input counts change in the C++ driver.
A replay with signed overflow checks gave

    48 parts, 2672 received, 1882 remaining, 18 original grid ids
    189 passed, 1689067 leaves, depth 54, 355229558 speed nodes.
    20 passed, 83966 leaves, depth 29, 63409075 projection nodes.
    66 passed, 5328 leaves.
    275 inputs passed.
    Direct bound visits 1142701.
    1 inputs passed, 2645002 leaves, depth 45, 496051530 speed nodes.

This proves B > .0010079 on 1,328 reported boxes. The other 554
are available in input order from `star_r04.partition()["other"]`.
Sorting by lower endpoints gives 141 with t₁ ≥ .6, 229 with two
high rays at 0 and 2 and t₀ < .95, 153 by the right fold and 31
with t₀ > .95. The next test covers them all.

## General chain checker

[The integer proof](star_chain.md) covers **554 of 554** via geometry,
velocity cells and closed walks. The three chain groups of 526, 23
and 5 take 816,419 visits in all. The resulting partition is

| Proof | Boxes | Running total |
|---|---:|---:|
| Continuous region | 1,053 | 1,053 |
| Three earlier domains | 275 | 1,328 |
| General chain | 554 | 1,882 |

A second application proves four historical test scores too low for
the listed heights, see [§6](star_chain.md#6-four-invalid-upper-examples-in-the-historical-sanity-check).

For a larger search, the C++ executable takes a node budget per box,
a maximum cell count, a number of passes and an optional projection
switch (10 to 500) as positional arguments.
Standard input starts with the number of jobs. Each job is a row with
its integer index, the threshold 4764940 in millionths of ΣF and 14
integer height bounds in trillionths. The exit status is 1 if any job
is open. An individual success is independent of all other jobs.

## Auditing the old numerical workers

[The forward-error draft](star_pad.md) attempts a conditional
B > .0004 bound for the historical exclusions. The draft spells out
the arithmetic and execution assumptions. In particular, the logs
alone do not verify the assumptions on the worker builds. The
[arithmetic checks](star_pad.py) certify the approximation polynomial
and selected constants. They do not prove by themselves that every
filter meets that budget. Please keep this separate from the integer
replays above.
