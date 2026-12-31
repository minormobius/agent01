"""Complete the fifth ring with exactly two fourth-disk changes from 146."""

from long_straight_146 import Counter, direct, edges, extend, read, single, topology
from long_straight_chord import verify as shortfall
from long_straight_paths import Q, norm2, sub


def complete():
    rows = read("147")
    (centers, steps), = rows
    assert centers == [28]
    assert steps[:2] == [[29, [11, 14, 191], -1], [28, [11, 27, 29], 1]]
    assert {i for i, _, _ in steps if i < 232} == {28, 29}
    for p, f in single():
        shortfall(p, f)
        q, g = extend(p, f, rows)
        assert (len(q), len(edges(g)), len(g)) == (617, 1463, 847)
        for i in (28, 29):
            assert norm2(sub(q[i], p[i])).lo > 2*Q
        counts = Counter(j for tri in g for j in tri)
        assert {i for i, n in counts.items() if n == 7} == set(range(232))
        assert Counter(counts.values()) == {7: 232, 3: 147, 2: 238}
        assert g[-3:] == [(28, 295, 615), (28, 615, 616), (28, 296, 616)]
        yield q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (p, f) in enumerate(complete()):
        if not i:
            topology(p, f, (617, 847))
            direct(p, f, 358281)
