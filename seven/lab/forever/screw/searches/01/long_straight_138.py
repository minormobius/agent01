"""A partial fifth disk whose remaining centers form two short paths."""

from collections import Counter

from long_straight_122 import direct, edges, extend, read, samples, topology

PATHS = ((191, 29, 28, 27, 108), (168, 169, 170, 230))


def families():
    groups = read("138")
    changed = {i for _, row in groups for i, _, _ in row if i < 232}
    assert len(changed) == 50
    for p, f in samples():
        rim = {tuple(v[:2]) for v in f[315:462]}
        assert changed <= {i for e in rim for i in e}
        q, g = extend(p, f, groups)
        counts = Counter(i for face in g for i in face)
        assert (len(q), len(edges(g)), len(g)) == (602, 1424, 823)
        assert sum(n == 7 for n in counts.values()) == 223
        missing = {i for i in range(232) if counts[i] != 7}
        assert missing == set().union(*PATHS)
        assert {i for i in missing if counts[i] == 5} == {27, 29, 170}
        assert all(counts[i] in (4, 5) for i in missing)
        assert {e for e in rim if set(e) <= missing} == {
            tuple(sorted(e)) for row in PATHS for e in zip(row, row[1:])}
        yield q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (p, f) in enumerate(families()):
        if not i:
            topology(p, f, (602, 823))
            direct(p, f, 338253)
