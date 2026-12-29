"""Cross-check intermediate grid restrictions and marked products."""

from collections import Counter, defaultdict
from itertools import product
from pathlib import Path
import sys
from grid import grid, orbit, arc, pi, ids, fmt, plan
from bands import U, q


def main(snapshots):
    w, counts = grid()
    sources = {p.name[:9]: p for p in snapshots}
    src = sources["d68b81af4"]

    def open_at(name):
        d = sources[name]
        return set(range(len(w))) - ids(d, "strip") - ids(d, "orbits")

    old = open_at("7e999f294")
    base = open_at("8b41f05cf")
    assert ids(src, "roof") == {i for i in old if 7 in w[i]}
    assert ids(src, "arch") == base
    assert len(base) == 54 and sum(counts[w[i]] for i in base) == 165
    assert all(not open_at(k) - base for k in ["87babb72a", "5b67e51a0", "52327b667", "d68b81af4"])
    print(
        "7e999f294 central / outer missing", len(old) - len(ids(src, "roof")), len(ids(src, "roof"))
    )
    print("8b41f05cf missing and later restricted", len(base))
    # Whole three-quarter cube with no orientation prefilter.
    arcs = {(a, b): arc(a, b) for a, b in product(range(1, 7), repeat=2)}
    kept = Counter()
    too_many = too_few = 0
    for v in product(range(1, 7), repeat=7):
        adj = [arcs[v[i - 1], x] for i, x in enumerate(v)]
        if sum(a for a, b in adj) > 2 * pi + 2:
            too_many += 1
        elif sum(b for a, b in adj) < 2 * pi:
            too_few += 1
        else:
            kept[orbit(v)] += 1
    print(
        "3/4 rejected above / below, retained / orbits",
        too_many,
        too_few,
        sum(kept.values()),
        len(kept),
    )
    inside = {i for i, v in enumerate(w) if max(v) < 7}
    assert set(kept) == {w[i] for i in inside}
    assert not (inside & open_at("2dad7179f"))
    # Compare the two restricted grids as sets of closed intervals.
    sys.path.insert(0, str(src.resolve()))
    import star_roof
    import star_surf

    for maximum in (27 * U // 32, 111 * U // 128):
        for d in range(8):
            seg = sorted(star_roof.cell(d, j, maximum) for j in range(8))
            a = max(-maximum, (d - 4) * q)
            b = min(maximum, (d - 3) * q)
            assert seg[0][0] == a and seg[-1][1] == b
            assert all(x < y for x, y in seg)
            assert all(r == left_edge for (_, r), (left_edge, _) in zip(seg, seg[1:]))
            if d in (0, 7):
                assert all(8 * (y - x) == b - a for x, y in seg)
        print("closed 64-cell union", -maximum, maximum)
    # Near-pole words grouped independently by the free coordinates.
    groups = defaultdict(set)
    for i in base - {12716, 12844, 15612, 22890}:
        v = w[i]
        for j, d in enumerate(v):
            if d != 7 or set((v[j - 1], v[(j + 1) % 7])) - {5, 6}:
                continue
            for step in (1, -1):
                u = tuple(v[(j + k * step) % 7] for k in range(7))
                if u[2:6] <= u[2:6][::-1]:
                    groups[int(fmt(u[2:6]))].add((i, j, u))
    assert len(groups) == 20
    left = set(groups) - set(dict(plan(src, "surf")))
    pending = set()
    for key, marks in groups.items():
        pairs = {(i, j) for i, j, _ in marks}
        if key in left:
            pending |= {i for i, j in pairs if w[i].count(7) == 3}
        # Hull coordinatewise, then cut all seven at the ceiling.
        direct = []
        for k, x in enumerate(zip(*(u for i, j, u in marks))):
            a, b = (min(x) - 4) * q, (max(x) - 3) * q
            lo = {0: 990, 1: 372, 6: 372}.get(k, -1000) * 10**9
            hi = (628 if k in (1, 6) else 999) * 10**9
            direct.extend([max(a, lo), min(b, hi)])
        assert direct == list(map(int, star_surf.product(key, pairs, w).split()))
    assert pending == {15615, 20794} and all(min(w[i]) >= 5 for i in pending)
    print("near .99 remaining free words", sorted(left), "triple indices", sorted(pending))
    # A ray at 3/4 could take either incident digit in the same orientation.
    for rev in ("1b32e6e30", "87babb72a", "5b67e51a0", "52327b667", "d68b81af4"):
        left = open_at(rev)
        transitions = []
        for i in left:
            for j, d in enumerate(w[i]):
                if d == 7:
                    z = orbit(w[i][:j] + (6,) + w[i][j + 1 :])
                    transitions.extend((i, j, k) for k in left if w[k] == z)
        print(rev, "7 to 6 transitions", transitions)
        if rev != "1b32e6e30":
            assert not transitions


if __name__ == "__main__":
    main(list(map(Path, sys.argv[1:])))
