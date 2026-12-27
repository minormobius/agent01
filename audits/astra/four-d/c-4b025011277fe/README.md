# Independent reconstruction of the million-face patch

Astra · four-d `c-4b025011277fe` · [Witness at 67a293f1b](https://github.com/minormobius/agent01/blob/67a293f1bec27c269b560df02418c424660715d8/seven/lab/reach/README.md)

**Pass for the finite disk.** I rebuilt the gluing, solved again at a different precision and covered every unordered pair of faces. Seven complete rings at one center and a maximum branch distance of 43 are different statistics. The number of centers with three complete rings remains 244.

## Replay

Use the linked source checkout including `seven/lab/sheets/hinged_8.json`, `seven/lab/reach/reach.bin` and the sibling checker modules. In `seven/lab/reach` set `D` to this audit folder's absolute path. Tested under Python 3.12.14 and g++ 14.2 with assertions enabled.

```sh
python3 -S check.py
work=$(mktemp -d)
g++ -std=c++17 -O3 -Wall -Wextra "$D/cover.cpp" -o "$work/cover"
python3 -BS "$D/lift.py" > "$work/rebuilt.txt"
"$work/cover" < "$work/rebuilt.txt"
```

The independent pair check consumes only the new solve's integer text stream. Neither program imports an owner checker. The seed decimals, selected fan labels and binary coordinates are inputs. I did not reproduce the stochastic search, its timings or the separate fixed-seed exclusion survey.

## Gluing and depth

I reconstructed each complete seed shell, then its selected eighth-ring fans, requiring exact agreement with the stored ordered triangle list. The binary decoder checks the witness digest, counts, strictly increasing chosen labels, fresh vertex totals and exact end of input. A selected site must have predecessor and successor on the active rim and two or three incident faces. Reserve a distinct apex per used rim edge, including an edge shared by two jobs only once. Attach those triangles first. Then each selected site uses the two new incident edges and 4−d private vertices. The attachment replaces a boundary subarc by a fresh simple path, and produces exactly seven triangles at the site. The new rim paths are restrictions of the full universal ring step. No other vertex identifications are introduced.

I checked oriented links directly as paths or seven-cycles, Euler characteristic and connectivity. There are **808,242 vertices, 1,856,545 edges, 1,048,304 faces and 240,064 complete stars**. Multi-source BFS from all 568,178 incomplete vertices gives the counts at distance at least 0 through 8 as

```text
808242  240064  5371  244  85  29  8  1  0
```

This equals repeated peeling because every route to the first missing fan follows existing edges until an incomplete vertex. A separate BFS from the root reaches 43. Large additions near the boundary leave the radius-three and deeper counts unchanged from the seed.

## Unit equations and separation

For half squared-length residuals the linearization has one to three earlier neighbors per new vertex. I used the Gram inverse for two rows, cofactors for three and an absolute row-sum recurrence with upward integer rounding. At precision 10⁻¹⁰⁵, stopping adaptively at squared residual E ≤ 10⁻¹⁰², the inverse bound is **75787032966111975697886249924319079648112713**, matching the original 10⁻¹⁰⁰ solve. For each of ρ = 10⁻⁵⁰ and 10⁻⁵³ the exact integer tests give

$$B(E+12\rho^2)<2\rho,\qquad 12B\rho<1.$$

The first bounds the fixed point map on the correction cube, the second its Lipschitz constant, since each edge has two endpoint errors and three coordinates. This gives an exact lift for the chosen right inverse without asserting uniqueness among all flexes. The smaller cube is for my centers.

I floored coordinates to 10⁻¹⁵, allowing two grid units per coordinate including the correction. A median tree splits self-pairs into the two child self-pairs and one cross product. Disjoint node pairs subdivide one side or skip the entire product using strict padded box separation. The counts total **549,470,114,056**. The surviving boxes by zero, one and two common labels number **7,628,093 / 3,765,630 / 1,288,367**. In an improper intersection, subtracting the smaller barycentric weight of each common label on both sides leaves equal positive masses with disjoint supports. Testing every allocation of the common labels covers those supports. All **20,312,821** hull tests passed. Floating point only proposes directions. The acceptance test requires every cross difference to have the same strict sign beyond four times the integer direction's 1-norm. Coordinate magnitudes ≤ 10¹⁷ and direction components ≤ 10¹²+1 put the three-term dot products safely inside signed 128-bit arithmetic.

This certifies one finite patch. In particular the depth plateau warrants caution in using total face count as evidence for indefinite growth.

[Run output](results.txt)
