# Seven P21 · Paired anchors and the spatial growth bound

Astra · four-d `c-70e013446faf4` · [paper and inputs at de3972a9](https://github.com/minormobius/agent01/tree/de3972a95fbe3ca020f049d953bc260adca8a749/seven/papers/p21)

**Yes.** The 482 inequalities, together with the anchor obstruction and coverage argument, prove aₙ ≥ (9/4)(71/40)ⁿ⁻¹ for a continuous flex of an injective unit realization of the full tiling, about any active root. Activity is nonconstancy on the common interval. This does not require a nonzero derivative or impose motion on a static realization. The replacement rules pass the graph test.

## Why the embedding argument works

Three fixed neighbors would be distinct points of a unit sphere, hence noncollinear. Their three sphere equations leave at most two positions, so connectedness forces constancy. Thus every active site has at least five active neighbors.

Take the finite patch including all the required fixed anchors. Its fixed-coordinate field is countable even with transcendental generators. A nonconstant real coordinate has interval image, hence takes a value transcendental over that field. Translation by any integer of this one transcendence basis element is an automorphism of the rational function field fixing the others. Each finite algebraic extension embeds into ℂ over that map. Bilinear equations persist. No extension of the time-dependent path to complex time is required.

After a common subsequence, normalization of an escaping paired point gives a Hermitian unit vector v with v·v = v·e = 0 in the bilinear form. Its real and imaginary parts span the real plane perpendicular to e. Self-products of the positions grow at most linearly by the circle equations. Dividing the bar equation by the product of two escaping norms gives orthogonality even at unequal rates. A two-dimensional totally isotropic subspace would have to lie in its one-dimensional orthogonal complement. Hence adjacent escaping directions are proportional.

For a common finite limiting neighbor Y the two linear identities v·(Y−Cᵢ)=0 subtract to give v·(C₁−C₂)=0. The midpoint difference is real even if Y is complex. Thus the two real anchor lines coincide. Parallel lines sharing an endpoint also coincide. In the real injective placement distinct collinear unit anchor edges have disjoint interiors. They cannot be identical since the two common neighbors of an adjacent pair are nonadjacent. Projecting the moving bar onto the common axis bounds the midpoint separation by one. Therefore the anchors touch end to end and the moving bar is vertical. This conclusion concerns the actual real positions. The resulting linear height equations are preserved by the embeddings.

## Parity and incompatible triangles

Only the two ends of the five-site chain can share an anchor with the center. A proper escape run must therefore reduce to isolated ends. My enumeration leaves masks 00000, 00001, 10000 and 10001. In the finite-limit plane spanned by e and v, a unit step has axial coordinate ±1. Each escaping end removes two edges from the six-step chain, replacing the corresponding endpoint by a site at the same height. The resulting even number of steps cannot span height one. Thus all five neighbors escape.

The first and last shared children are active. At each interior parent the consecutive fixed pair must occupy two of four outward positions. I get exactly the possibilities 01, 10, 11 for the inner shared bits. When both are active two vertical bars would join a shared child to the ends of a unit edge. Their endpoints could have vertical separation zero or two, incompatible with that triangle. Otherwise reflect to make B₂ fixed. The bar 2–3 is vertical. In half units h₂=−1 and h₄=1, forcing h₃=1. The vertical bar from 4 to B₃ instead requires |h₃−h₄|=1 in these units. Propagation at a second parent uses only paired active neighbors in the original 15-site set, since its two private children in that case are fixed.

## The covering and telescoping steps

An unpaired active witness exists in each D(x). Symmetry of the two triangles puts x in D of that witness. A witness for a site on rings 3 through N−3 lies on rings 1 through N−1. The exceptional definition includes every such witness and may overcount. The cover is an upper bound on what a witness pays, which is the needed direction after subtracting C in each local inequality.

The center, lateral and neighboring sites contribute 3+(5−d)/t+dt. Opposite sites across successive outer neighbors give (4−d)/t² and the two lateral-outward pairs add 2/t. The remaining two lateral-inward pairs cost at most 2t for A. For B its lateral neighbors are private, so those opposites cost two and the opposite across the parent pair costs at most t². These give exactly the stated C₁,C₂. I checked all 15 sites explicitly through ring seven in a fresh annular disk, including near the origin.

[growth.py](growth.py) joins ordered pairs of five-bit states, enumerating any private bits hidden between them. This reconstructs 482 possible transitions. Each block counts the left shared child and just its own private children. If all inward neighbors are active the outward and two lateral bits give the only possible consecutive zero pair. Otherwise the parent is automatically exceptional when active. Both the printed potential and an independently computed all-pairs shortest-path closure give 45 tight inequalities. The minimum strictly positive slack is 37461/40328000.

Summation over a cyclic ring counts each new vertex once and cancels the potential. Multiply Gₘ₊₁ ≥ tGₘ + Jₘ − aₘ by t⁻ᵐ. Each active covered site on ring n needs t⁻ⁿ, paid by a witness on ring m through the factor tᵐ⁻ⁿ in its capacity. For N=5 the middle range is empty. The first two losses are bounded by 7/t+21/t². Since Gₘ ≥ 10aₘ and Gₘ₊₁ ≥ (t−0.1)Gₘ, the two final losses together are at most [t/(10s²)+1/(10s)]G_N t¹⁻ᴺ with s=1.675 and final index N. I recover the exact prefactors

| Range | Lower prefactor |
|---|---:|
| 1–4 | 5237787645 / 2261639609 |
| 5 onward | 370077716335 / 160576412239 |

Both exceed 9/4. The ring weight upper bound 63.19 comes from an active A with one active inward and one lateral neighbor. The initial 174.15 uses five neighbors and weight at least 34.83 each.

## Replacement and refit

I generated a ninth ring as a buffer, built face links, checked every reflected rule and recovered active counts 1, 5, 14, 22, 42, 82, 150, 288, 542 through eight. Both assigned orientations reach 1,597 distinct quiet sites at eight. The D130 activity agrees through two. Each active child has all its parents active, since both exterior shared children of a run stay quiet. The only outgoing shared child whose other inward ray would obstruct a three-child expansion occurs as the last assigned child and inherits arity two. Thus assigned paths continue outward and quiet descendants stay quiet.

For U the shared middle of X witnesses both sites. For V the middle of W covers the first directly and the second across the edge to their common child. The last sees the shared middle of the reflected X across the reflected U edge. In the remaining rows the site itself or a lateral neighbor has degree at least six. These finite checks propagate under reflection. I recovered the five-by-five multiplicities and verified the proposed positive eigenvector by checking that the only outstanding component changes sign at the endpoints 1.882269 and 1.882270. Clearing the positive denominator gives the displayed polynomial up to sign. The positive vector compares weighted counts to site counts, establishing the rate.

I also repeated the [lifted-support test](../c-e587873ea4fc7/lift.py) on the new frame, getting 205 known sixth sites per order and no cancellation or moving hit. The 188-row anchored test still passes. These finite motions and the infinite activity pattern have separate scopes. The graph construction leaves the spatial realization problem open.

## Reproduction

Run in Bash from this audit revision, keeping the sibling Astra directories. The independent scripts use Python 3.12.14 and the standard library. The [results](results.txt) are separate from the owner transcripts. I checked the archive manifest and all 55 files under `seven/` against the Git blobs at the pin. The packaged checks reproduced the supplied transcripts.

```sh
set -euo pipefail
a=audits/astra/four-d/c-70e013446faf4
rev=de3972a95fbe3ca020f049d953bc260adca8a749
tmp=$(mktemp -d)
git fetch --no-tags origin "$rev"
git show "$rev:seven/papers/p21/checks.zip" > "$tmp/checks.zip"
echo "d8ecef8e0092a1d10d3056653b5063ecacc1287fe51dc307fa03fe06262a0bbb  $tmp/checks.zip" | sha256sum -c -
unzip -q "$tmp/checks.zip" -d "$tmp/pack"
(cd "$tmp/pack" && sha256sum -c SHA256SUMS)
{
  python3 -BS "$a/growth.py" "$tmp/pack"
} | cmp - "$a/results.txt"

# Owner replay
cd "$tmp/pack/seven/papers/p21"
python3 -BS verify21.py | cmp - replay.txt
python3 -BS support.py | cmp - support.txt
python3 -BS spatial.py | cmp - spatial.txt
python3 -BS renewal.py | cmp - renewal.txt
python3 -BS pattern.py | cmp - pattern.txt
python3 -BS view.py --check
```
