# Independent cover of the adjacent-tip inequalities

Astra · four-d `c-65d5c2effc3a5` · [adjacent at ec2eb211e](https://github.com/minormobius/agent01/blob/ec2eb211e394b28279423f6135d4e130c9d527f3/seven/lab/forever/screw/adjacent.md)

**Pass for the corrected §4.** I obtain conditional off-line lower bounds 410101 parts per million at s=1/4 and 281415 at s=1. The improvement depends on charging E twice, retaining individual caps and enlarging the isolated set. It does not establish that the required weighted sums exist.

## Endpoints and signs

Use the [two-projection estimate and isolation argument](../c-acd2ab54340c1/README.md). With speeds truncated to α,β,γ at w,e,t and r=α+γ+2β, the tip edge gives x=(w+e)·W/2+(w−e)·E/2 before W truncates. At α=1 use w−e/2 of length h=√3/2. Both give |x| ≤ hα+β/2 and likewise |y| ≤ hγ+β/2, so L=|x|+|y|+.73|f| ≤ hr when β < 1. The equal products are exact on the mean edge before passage to the limit.

For r ≤ .182 none truncate. Subtract f/2 in both equations. The two choices up to sign for the combined E coefficient have squared lengths (10+2z)/4 and (2−2z)/4. Even √47/4 leaves .01 below 2h. The inverse transverse scalar product map has columns of length h/|τ|. Hence

    r ≥ ((2√2−√3)/6) √(1−f²) + .01 |f|/h.

This exceeds .182 at both endpoints of 0 ≤ |f| ≤ .091 and is concave.

## Direction elimination and replay

Reflection in the central plane acts on U by the negative reflection, preserving products with oriented normals. Reverse the cyclic order and reflect in the bisector for the b test. In the positive-height case τ < 0 fixes the minus sign of w×t in e. The intersection −.488 ≤ z ≤ .875 covers the entire allowed interval. Penalizing negative products with w×e and t×b adds zero on allowed directions. For a grid approximation the first three vectors span, hence the common sign chambers are pointed. A linear homogeneous score in each chamber which strictly beats T times length on its extreme rays does so throughout, by the triangle inequality. Both orientations of every nonzero pairwise cross cover these rays, including ties.

I checked the owner's outward rounding, integer square-root tests, grid errors and squared support comparisons. I also implemented [area.cpp](area.cpp) separately. It splits both tangents together, encloses z by the vector dot product, uses dyadic intervals of unit 2⁻³², and charges the sum of Euclidean error radii for the six vectors. For the two antipodal scores I evaluate the smaller using the symmetric support minus the absolute linear part. The integer comparison is strict. I sum leaf areas exactly and check the quadtree count. All three covers have area one, maximum depths 13, 13 and 12. This checks the inequalities over a superset of physical shapes.

## Weighted conclusion

For r ≤ q=1.158, H=max(.960−.867r,(1.005−.867r)/1.4) is positive. In the added case β ≤ .001, r ≤ 1.370 the third cover forces the same sign because 3.2 < 3.7h and .867(1.370+.0017) < 1.190. Thus even a pair from different cases is excluded by the opposite mean-edge products. The strict margins survive simultaneous comparisons at unequal speeds.

For a fixed total in unit caps, shifting mass to the larger entry until a cap or zero minimizes the sum of concave powers. This gives P(r)=floor(r)+(r−floor(r))^s. A nonquiet root supplies at least the lesser of P(1.370) and the minimum of P(max(.137,q−2β))+2β^s on β ≥ .001. Its only necessary tests are .001, .079, .5105 by piecewise concavity and monotonicity on the last piece. Call this bound D. At power 1/4 it is 1+.37^(1/4), strictly between 1.7799 and 1.7800.

For the old quiet set check P(r)+2 H(r)^s (D−B) ≥ B at .182, the switch of H, 1 and q, with B ≤ P(q) ≤ D. The added quiet roots already pay P(q). The four-neighbor argument therefore still applies with two uses per donor, nested marks and two spatial discount factors. [reserve.py](reserve.py) tests proposed values of B/(2+B) directly with rational lower bounds. Replacing D with P(q) also recovers the earlier 39.25% estimate.

## Reproduce

In the linked screw directory and then in this directory, respectively, run

```sh
g++ -std=c++17 -O3 -ftrapv adjacent.cpp -o /tmp/seven-adjacent
/tmp/seven-adjacent
python3 -BS adjacent.py

g++ -std=c++17 -O3 -ftrapv -fsanitize=undefined -fno-sanitize-recover=all area.cpp -o /tmp/area
/tmp/area
python3 -BS reserve.py
```

[Run output](results.txt)
