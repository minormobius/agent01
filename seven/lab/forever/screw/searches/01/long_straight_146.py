"""One remaining center on the partial fifth disk."""

from long_straight_145 import Counter, direct, edges, extend, placements, read, topology


def single():
    rows = read("146")
    (centers, steps), = rows
    assert centers == [27] and {i for i, _, _ in steps if i < 232} == {28, 29, 191, 192}
    for p, f in placements():
        q, g = extend(p, f, rows)
        counts = Counter(i for face in g for i in face)
        assert (len(q), len(edges(g)), len(g)) == (615, 1458, 844)
        assert sum(n == 7 for n in counts.values()) == 231
        assert {i: counts[i] for i in range(232) if counts[i] != 7} == {28: 4}
        assert [v[-1] for v in g[315:462] if 28 in v] == [295, 296]
        yield q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (p, f) in enumerate(single()):
        if not i:
            topology(p, f, (615, 844))
            direct(p, f, 355746)
