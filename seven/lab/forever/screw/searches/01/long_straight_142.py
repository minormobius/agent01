"""Four more stars together and two separate responses at 27 and 29."""

from long_straight_138 import Counter, direct, edges, extend, families, read, topology


def patches():
    data = read("142")
    for p, f in families():
        for key, scope in (("single27", {28, 29, 191, 192, 193, 194}), ("single29", {191, 192})):
            groups = data[key]
            assert {j for _, row in groups for j, _, _ in row if j < 232} == scope
            assert [x for ts, _ in groups for x in ts] == [int(key[-2:])]
            w, h = extend(p, f, groups)
            assert (len(w), len(h)) == (603, 825)
        q, g = extend(p, f, data["joint"])
        counts = Counter(i for face in g for i in face)
        assert (len(q), len(edges(g)), len(g)) == (609, 1442, 834)
        assert sum(n == 7 for n in counts.values()) == 227
        assert {i: counts[i] for i in range(232) if counts[i] != 7} == {
            27: 5, 28: 4, 168: 4, 169: 4, 170: 5}
        yield q, g


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    for i, (p, f) in enumerate(patches()):
        if not i:
            topology(p, f, (609, 834))
            direct(p, f, 347361)
