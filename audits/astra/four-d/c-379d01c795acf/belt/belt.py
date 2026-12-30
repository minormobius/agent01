"""Finite tests of the belt and of a one-sided sequence of Cantor cylinders."""

from collections import Counter
from fractions import Fraction as F
from itertools import product, combinations
from math import prod


def main():
    faces = [f for f in product((-1, 1), repeat=3) if abs(sum(f)) == 1]
    # Opposites are labelled 0/3,1/4,2/5. Check the orientation by cancellation.
    darts = Counter()
    for f in faces:
        ring = [a + 3 * (s < 0) for a, s in enumerate(f)]
        if prod(f) < 0:
            ring.reverse()
        darts.update(zip(ring, ring[1:] + ring[:1]))
    assert len(darts) == 18
    assert {tuple(sorted(t)) for t in darts} == {
        (a, b) for a, b in combinations(range(6), 2) if (a - b) % 3
    }
    assert sum((a, b) in darts and (b, a) in darts for a, b in combinations(range(6), 2)) == 6
    assert all(tuple(-x for x in f) in faces for f in faces)
    assert [sum(row) for row in zip(*faces)] == [0] * 3
    assert [[sum(r[i] * r[j] for r in faces) for i in range(3)] for j in range(3)] == [
        [6, -2, -2],
        [-2, 6, -2],
        [-2, -2, 6],
    ]
    total = 0
    for mask in range(1, 8):

        def image(f):
            return tuple(0 if mask >> k & 1 else f[k] for k in range(3))

        for i in range(3):
            if not mask >> i & 1:
                continue
            pairs = [
                (a, b)
                for a, b in combinations(faces, 2)
                if [j for j in range(3) if a[j] != b[j]] == [i]
            ]
            assert len(pairs) == 2
            for a, b in pairs:
                assert image(a) == image(b) and prod(a) == -prod(b)
                total += 1
    assert total == 24
    print("6 triangles, 12 edges, 6 interior. Raw normal frame eigenvalues 2,8,8.")
    print(
        "All 7 nonempty collapse masks,", total, "reversed pairs with a designated collapsed axis."
    )
    q = F(1, 4)

    def A(t):
        return t / 3

    def B(t):
        return (2 + t) / 3

    assert A(B(q)) == q
    lo, z, hi = A(A(F(0))), A(A(q)), A(A(F(1)))
    for n in range(257):
        assert 0 <= lo < z < hi < q
        assert (
            (q - lo) * 9**n == q and (hi - lo) * 9 ** (n + 1) == 1 and (q - z) * 9 ** (n + 1) == 2
        )
        lo, z, hi = [A(B(t)) for t in (lo, z, hi)]
    print("W_n=(AB)^n AA, n=0..256. Both ends strictly below q, width 9^(-n-1).")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
