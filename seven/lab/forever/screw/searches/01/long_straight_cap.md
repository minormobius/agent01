# All seven-long stars and all stars in a neighbor's cap

31 December 2026 · [Verifier](long_straight_cap.py) · [Single-star sign rules](long_straight_words.md)

**Follow-up.** The [complete catalogue](long_straight_catalogue.md) now resolves all remaining classes.

**Theorem.** Exactly six patterns of seven long chords occur at an injective equilateral unit seven-star in space, up to cyclic shift and reversal. Independently of the count, if every neighbor is within distance one of some one of the neighbors, exactly five patterns are possible. A long chord has length strictly greater than one.

The seven-long lists are

    02 03 04 05 14 15 35
    02 03 04 13 14 15 35
    02 03 04 13 15 25 36
    02 03 04 13 16 25 35
    02 03 04 14 15 25 46
    02 03 04 14 15 35 46

The lists in a neighbor's closed cap, with that neighbor labeled 6, are

    02 03 04 14 15 35
    02 03 04 05 14 15 35
    02 03 04 13 14 15 35
    02 03 04 05 13 14 15 35
    02 03 04 13 14 15 24 25 35

All lists have exact examples in the [guide file](long_straight_words.json). The proof below eliminates seven previously unresolved lists. This leaves 86 realized and 22 undecided among all chord counts. In particular all cases with at most seven long chords are decided.

## The five azimuth steps

Take the star center as origin and neighbor 6 as unit pole. Denote the axial coordinate of neighbor i by xᵢ. The closed cap condition says 1/2 ≤ xᵢ < 1 for all i from 0 to 5. Equality to 1 would identify two neighbors. The first and last have x₀ = x₅ = 1/2. Set ω = arccos(1/3).

Suppose the signs of the five determinants [6,i,i+1] for i = 0 through 4 all agree. These determinants cannot vanish. Equal azimuths would put distinct points of positive polar angle at most 60 degrees on one meridian with angular distance strictly below 60 degrees. Opposite azimuths would put the pole in the interior of their unit minor arc, violating simplicity. Choose orientation so the five steps increase azimuth. A minor arc between these endpoints sweeps the shorter azimuth interval monotonically, as seen by projecting positive combinations to the transverse plane.

The sweep from 0 through 5 has total angle less than 2π. The link stays inside the cap by convexity. Reaching 2π would meet the link edge from the pole to 0, which occupies the entire cap radius at that longitude. A final vertex at exactly 2π would coincide with 0.

For adjacent rays with heights x,y, the azimuth step Ω satisfies

    cos Ω = (1/2−xy) / √((1−x²)(1−y²)).

The expression decreases in both arguments on [1/2,1). Hence every step is at least ω. Since there are five steps, every step is also less than 2π−4ω. Thus for either endpoint x,

    17/81 = cos(4ω) < cos Ω ≤ √((1−x)/(3(1+x))).

In particular x ≤ m = 5694/7428. Points two or three steps apart along this path have at least 2ω of azimuth in either direction, so their dot product is at most

    m² − (7/9)(1−m²) < 1/2.

They are all long pairs. The unused angular gap from 5 to 0 is positive and at most 2π−5ω < ω. Thus 05 is short. The angle from 4 to 0 through 5 is larger than the step from 4 to 5 and at most 2π−4ω < π. As 0 and 5 have equal height, 04 is long. The same gives 15 long. This proves the last cap list is the only possible pattern with all five determinant signs equal.

## Exhaustion

Use the [finite sign test](long_straight_words.md) for every pattern passing the previous necessary conditions. Of the 115 remaining symmetry classes, twelve have a neighbor incident to no long chord. For each such pole relabel it as 6. For each of the last four steps separately, require its sign opposite the first and test for a consistent assignment. If all four tests fail, the five signs must agree. The use of generic perturbations in the sign test is legitimate here because each of these determinants was already nonzero.

Seven of the twelve are thereby excluded, including the only previously unresolved seven-long list, 02 03 04 13 15 25 35. The sweep pattern itself passes the equality-of-signs test and has an exact witness. All earlier examples survive. The replay prints the lists and checks the integer inequalities.

```sh
python3 -BS long_straight_cap.py
```
