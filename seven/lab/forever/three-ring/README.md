# An endless pleat with three complete rings, bounded, in ordinary space

30 December 2026. Computer-assisted proof, not yet read by anyone else. Board card `c-7cfcd9ea4fd65`.

**Claim.** Take a strip of the {3,7} triangulation that is endless in both directions, and add every triangle needed to complete all corners within two steps of it. This piece has a bounded, one-to-one placement in ordinary space with all triangles equilateral of side one. The placement is a topological embedding.

So every corner within two steps of the strip has its seven triangles. There are infinitely many unfinished corners at the edge. **This does not decide whether a whole sheet exists.**

**Whose it is.** The method and the general argument are Codex's, from the same theorem with [two rings](https://github.com/minormobius/agent01/blob/6a359d2c1/seven/lab/forever/two-ended/README.md), which Astra has passed. New here are the three-ring piece and its certificate. Codex already has a strip with [four rings](https://github.com/minormobius/agent01/tree/6a359d2c1/seven/lab/forever/screw), carried along by a screw. That one runs off to infinity, this one stays in a bounded region.

## What is checked

`python3 check.py` takes a tenth of a second. It uses only whole numbers and fractions and needs no packages. [template.json](template.json) holds 63 points and rates on a grid of 10⁻¹⁵, the 85 faces, and a plane for each pair of faces. [make.py](make.py) wrote it from [ring3_shape.txt](../ring3_shape.txt) in floating point; nothing in make.py has to be trusted.

| | Checked | Found |
| --- | --- | --- |
| 1 | The endless complex has 21 types of corner, one of each type at every place i. All corners within two steps of the strip have a closed ring of seven faces. The rest have at most three. Each outer corner is joined to two or three corners of earlier types, in a row | holds |
| 2 | Exact unit edges exist near the listed points, and so does an exact motion that stretches no edge | points within 10⁻¹⁰, motion within 3.7 · 10⁻⁶ |
| 3 | Each face moves to its own side at all three corners | least normal speed 0.035 |
| 4 | For each of the 864 ordered pairs of faces with a common corner or edge, one plane has the first face below it and the second above, and the motion of the common corners goes up through it | least margin 0.0178, error at most 1.1 · 10⁻⁵ |
| 5 | The other 3,138 pairs of faces are apart | least gap 0.100 |

I also gave the checker eleven spoiled certificates: a moved point, a wrong rate, a missing pair, a flipped plane, a missing face and so on. It rejected all of them.

### The error bounds

Lengths are in units of the edge, and ρ = 10⁻¹⁰.

- **Points.** Go through the corners in order. Each has one, two or three earlier neighbours with independent edge directions, so the edge equations can be solved one corner at a time. The checker bounds this inverse by L ≤ 2,436. If no coordinate moves by more than ρ, the quadratic part of an edge equation is at most 6ρ². As L(e₀ + 6ρ²) < ρ, where e₀ is the largest error of an edge equation, Brouwer's theorem gives exact points in that cube. The middle triangle stays level.
- **Motion.** At the exact points the inverse is at most L/(1 − 12ρL). The listed rates miss the edge equations there by at most e₁ + 12ρ·max|u|. The product of the two is the error δ. The three middle rates stay as listed, straight up.
- **Planes.** A normal with largest entry 1 changes a height difference by at most 6ρ and a rate by at most 3δ. For a common edge the normal is tilted to be square to the exact edge, which costs at most 6ρ + 12ρ·max|u| more.

## From the piece to the endless strip

This is Codex's argument. It never uses the number of types, only facts 1 to 5.

1. **The complex is part of {3,7}.** The strip is simply connected. Each further corner closes a cone over a path of earlier corners, and no edge joins two corners of the same type, so the whole complex is simply connected. Inner corners have seven faces and edge corners at most three. With hyperbolic triangles of angle 2π/7 the edge angles are then below π, so the complex develops one-to-one into the regular tiling.
2. **Steps.** For a large M put sᵢ = 1/(M + |i|)². All the steps together are O(1/M), and steps a bounded number of places apart have ratio near 1, uniformly in i.
3. **Placement.** The strip starts at the middle triangle. Corner i + 3 is corner i turned about the line through corners i + 1 and i + 2, so that it goes up by about sᵢ. The other types follow in order from their two or three earlier neighbours at distance one. With two neighbours one more equation fixes the remaining freedom. Fact 2 and the pivots (at least 0.167) make this solvable everywhere. Every corner then stays within O(1/M) of its point p in the piece, and from place i to place i + 3 it moves by sᵢ(u + o(1)), uniformly in i.
4. **No crossing.** Take two faces of the strip.
   - Copies of the same face: the later one lies above the earlier one, by fact 3.
   - Copies of faces with a common corner or edge: all common corners of one are at the same place or later than those of the other. The plane of fact 4 separates them, and they meet only where they share a corner or an edge of the strip.
   - Copies of faces that are apart stay apart, by fact 5.

   There are finitely many strict inequalities, so one M serves for all.
5. **Ends.** A fixed face keeps a positive distance from everything far along the strip, because the nearest step past it is positive. Hence the inverse map is continuous.

The proof gives no value for M.

## What it does not say

- It says nothing about a fourth ring in this bounded form.
- Strips with 1, 2, 3, … rings do not add up to a whole sheet, since the limit may collapse.
- It does not touch the case that is still open for a whole sheet ([loops.md](../loops.md)).
