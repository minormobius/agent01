"""Sharp minimum long-chord counts by number of flat folds in an embedded star."""

from collections import Counter
from itertools import combinations

from long_straight_six import witness
from long_straight_signed import (
    Q, examples, fold_sign, lune, marks, norm2, orbit_signed,
    read, star, sub, test_star,
)


def cubes():
    base, boundary = examples(read())
    signed = {x for L, h in base | boundary for x in orbit_signed(L, h)}
    assert len(signed) == 6174
    counts = Counter()
    for L, h in signed:
        # Enumerate each cube once from the vertex positive at all free slots.
        # A flat is necessarily marked since its opposite distance is sqrt(3).
        slots = [i for i in marks(L) if h[i] == 1]
        live = {()}
        for k in range(1, len(slots)+1):
            for I in combinations(slots, k):
                if all(J in live for J in combinations(I, k-1)):
                    alt = tuple(-s if i in I else s for i, s in enumerate(h))
                    if (L, alt) in signed:
                        live.add(I)
        counts.update((len(I), len(L)) for I in live if I)
    assert max(k for k, _ in counts) == 4
    for k, (minimum, num) in enumerate([(8, 168), (9, 70), (11, 28), (13, 42)], 1):
        m = min(n for d, n in counts if k == d)
        print("dimension, minimum count, cubes at minimum", k, m, counts[k, m])
        assert (m, counts[k, m]) == (minimum, num)


def hinge():
    p = star([(-1, 0, 0), (1, 1, 1), (-1, 0, 1), (2, 0, 1)], 1)
    L = test_star(p)
    assert len(L) == 8
    assert [fold_sign(p, i) for i in range(7)] == [1, 0, 1, -1, 1, 1, -1]
    # The construction puts the first three rays in z = 0. A half-turn
    # about p0--p2 puts every remaining ray strictly below that plane.
    assert all(v[2].lo > 0 for v in p[3:])
    assert all(3 * norm2(sub(p[i-1], p[i+1])).hi < Q for i in (0, 2))
    print("flat hinge, eight long pairs at each end", L)


def verify():
    cubes()
    p = witness()
    assert len(test_star(p)) == 6 and all(fold_sign(p, i) for i in range(7))
    hinge()
    # The lune construction has flats {1,2} for j=4 and {1,2,6} for j=3.
    assert len(lune(7, 15, 4, 1, [1, -1, -1, 1, 1, -1, 1])[0]) == 9
    assert len(lune(7, 15, 3, -1, [1, -1, -1, 1, 1, -1, -1])[0]) == 11


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
