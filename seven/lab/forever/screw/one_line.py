"""Local order and incidence checks for one_line.md. Python 3.10+, standard library."""

from itertools import combinations, pairwise, permutations, product

from strip import build, shifted


def comparisons():
    # Interleave two monotone triples, in both vertical directions.
    seen = set()
    for slots in combinations(range(6), 3):
        for da, db in product((-1, 1), repeat=2):
            a = slots[::da]
            b = tuple(j for j in range(6) if j not in a)[::db]
            for i in (0, 1):
                lo, hi = sorted(a[i : i + 2])
                x, y = sorted(b[i : i + 2])
                if lo < x < hi < y or x < lo < y < hi:
                    break
                # The remaining face escapes at this edge in each strip.
                if lo < b[2 - 2 * i] < hi or x < a[2 - 2 * i] < y:
                    break
            else:
                signs = tuple(u < v for u, v in zip(a, b))
                seen.add(signs)
                if len(set(signs)) == 1:
                    assert max(a) < min(b) or max(b) < min(a)
    # Use the geometric six-face lemma only to remove the alternating cases.
    candidates = {
        s
        for s in product((True, False), repeat=6)
        if all(s[i : i + 3] in seen for i in range(4))
    }
    assert len(candidates) == 4
    assert {s for s in candidates if any(x == y for x, y in pairwise(s))} == {
        (True,) * 6,
        (False,) * 6,
    }
    windows = [set(range(i - 2, i + 3)) for i in (0, 3)]
    assert windows[0] & windows[1] == {1, 2}
    assert {x % 3 for x in windows[0]} == {0, 1, 2}
    # Across adjacent blocks the missed crease is opposite the marked vertex.
    # Check every possible insertion of a singleton among the six levels.
    for i in range(3):
        labels = set(range(3))
        for j in range(i - 2, i + 3):
            hinge = {(j + 1) % 3, (j + 2) % 3}
            assert (i % 3 not in hinge) == (j == i)
            assert any({k % 3, (k + 2) % 3} == hinge for k in labels)
    print("Two constant six-face signs after the geometric test. All three exits used.")


def shut():
    # C,D each have two faces at three indices. All within-index patterns.
    # C copies increase and D copies decrease. Test all interleavings.
    total = 0
    for c, d in product(("ab", "ba"), ("uv", "vu")):
        up = [(x, j) for j in range(3) for x in c]
        down = [(x, j) for j in reversed(range(3)) for x in d]
        for places in combinations(range(12), 6):
            ic, idn = iter(up), iter(down)
            merged = [next(ic if j in places else idn) for j in range(12)]
            orders = ["".join(x for x, i in merged if i == j) for j in range(3)]
            if len(set(orders)) > 1:
                continue
            w = orders[1]
            assert w in (c + d, d + c)
            p, q = sorted((w.index("a"), w.index("u")))
            if (p < w.index("b") < q) != (p < w.index("v") < q):
                continue
            assert (w.index("a") < w.index("b")) == (w.index("v") < w.index("u"))
            total += 1
    assert total == 4
    print(total, "noncrossing shut orders. All agree after reversing the normal.")


def lifts():
    # Reconstruct stars from the abstract strip. Orient triangles consistently
    # in the source by flipping their template order at each index step.
    block, _ = build(2)
    around = {}
    for k in range(-3, 10):
        for face in block:
            tri = shifted(face, k)[:: (-1 if k % 2 else 1)]
            for i, (t, j) in enumerate(tri):
                if t == 0 and 0 <= j < 6:
                    link = around.setdefault(j, {})
                    assert tri[i - 1] not in link
                    link[tri[i - 1]] = tri[(i + 1) % 3]

    def side(j):
        link = around[j]
        assert len(link) == 7
        a, b = (0, j - 1), (0, j + 1)
        assert (link[a] == b) != (link[b] == a)
        ordinary = set(link) - {a, b}
        assert ordinary == {(0, j - 2), (0, j + 2), (1, j), (1, j - 2), (2, j)}
        slots = {(t, k % 3) for t, k in ordinary}
        assert len(slots) == 5
        return slots, link[a] == b

    for j in range(3):
        slots, orientation = side(j)
        assert side(j + 3) == (slots, not orientation)
    # Check relabeling the three central positions never loses an alignment.
    assert {
        tuple((k + d * i) % 3 for i in range(3)) for k, d in product(range(3), (-1, 1))
    } == set(permutations(range(3)))
    print("All 5 ordinary slots repeat for every residue. Outer spokes switch sides.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    comparisons()
    shut()
    lifts()
