"""Changing R348 while fixing rings zero through four costs at least ten old sites."""

from itertools import combinations

import accordion as ac
import last_gap as lg
from fans import D, cross, dot, faces, length, links, orientation, third_balls
from last17 import cuts

# If i stays put as well as R212 and R213, the only alternative for
# R348 is its reflection in their plane. Each such reflection fails.
WITNESSES = {
    567: (212, 348, 28, 83, 84),
    568: (212, 348, 28, 83, 84),
    1497: (212, 348, 28, 83, 84),
    922: (348, 922, 77, 212, 213),
}


def reflect(x, a, b, c):
    n = ac.bilinear(ac.diff(b, a), ac.diff(c, a), cross)
    u = ac.ratio(ac.bilinear(ac.diff(x, a), n, dot), ac.bilinear(n, n, dot))
    return ac.diff(x, ac.times((2 * u[0], 2 * u[1]), n))


def check(paths, index):
    assert index.keys() == set(range(1625)) - {1496}
    z = lg.enclose(paths, index, set(index), 0)
    assert links[348] == {212, 213, 923, *WITNESSES}
    for i, w in WITNESSES.items():
        assert w[1] in links[w[0]] and w[2:] in faces and len(set(w)) == 5
        assert set(w[2:]) <= set(range(232))
        assert set(w[:2]) <= {212, 348, i}
        x = reflect(z[348], z[212], z[213], z[i])
        assert cuts(z | {348: x}, w)
    # R567 has six old neighbors, R568 seven. No four are coplanar.
    left = links[567] & index.keys()
    right = links[568] & index.keys()
    assert len(left) == 6 and len(right) == 7
    for group in (left, right):
        for four in combinations(sorted(group), 4):
            assert orientation(*(z[v] for v in four)) in (-1, 1)
    assert left & right == {348}
    assert {567, 568, 1497}.isdisjoint(left | right)
    assert (len(left) - 3) + (len(right) - 3) - 1 + 3 == 9
    # Equality would leave three old centers fixed on each side.
    assert left == {212, 348, 566, 921, 922, 1495}
    assert right == {213, 348, 569, 923, 924, 1498, 1499}
    empty = miss = 0
    for a, b in combinations((569, 923, 924, 1498, 1499), 2):
        p = reflect(z[568], z[213], z[a], z[b])
        # R348 must be a unit from R213, R212 and the new R568.
        # The first two and the first and third are unit pairs.
        candidates = third_balls(z[213], [z[212]], [p])
        if candidates is None:
            empty += 3
            continue
        assert len(candidates) == 2
        for i, j in combinations((566, 921, 1495), 2):
            t = reflect(z[567], z[212], z[i], z[j])
            for w in candidates:
                d, r = ac.diff(t, w)
                assert length(d) + r < D or length(d) - 1 - r > D
            miss += 1
    assert empty + miss == 30
    print("R348 forces R567, R568, R922 and R1497 to move.")
    print(
        "Nine changes excluded.",
        empty,
        "empty, ",
        miss,
        "wrong edge. At least ten changes.",
    )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run with assertions enabled")
    paths, _, maps = ac.replay(exchanges=True)
    check(paths, next(row[2] for row in maps if row[0] == 567))
