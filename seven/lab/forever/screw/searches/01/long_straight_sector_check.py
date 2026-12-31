"""Check sector tests on the two exact infinite path examples."""

import json
from collections import Counter, defaultdict
from functools import cache

from long_straight_cover import (
    Strip, Q, norm2, sub, dot, cross, test_star, translate, inverse, here,
)
from long_straight_opposite import blocked
from long_straight_sector import signature, reason


def cell(d2):
    # Distances squared at t = 0, 1/2, 1, 2, 4, 5, infinity.
    for i, (a, b) in enumerate([(1, 3), (1, 1), (2, 1), (8, 3), (25, 9), (3, 1)]):
        if d2.hi * b < Q * a:
            return i, i + 1
        assert d2.lo * b > Q * a
    raise AssertionError("Distance is outside all open cells")


def audit(case, patches):
    s = Strip(case)
    for patch in patches:
        s.grow(patch)
    assert s.check() == [(174, 225, 51, 6), (170, 219, 49, 8)][case]
    links = defaultdict(lambda: defaultdict(set))
    for f in s.faces:
        if any(s.pos[t] is None for t, _ in f):
            continue
        for i, (t, w) in enumerate(f):
            a, b = [translate(inverse(w), f[(i + j) % 3]) for j in (1, 2)]
            links[t][a].add(b)
            links[t][b].add(a)
    full = {t: l for t, l in links.items() if len(l) == 7 and
            all(len(z) == 2 for z in l.values())}
    assert len(full) == [51, 49][case]

    @cache
    def state(t, start, following):
        L = full[t]
        path = [start, following]
        assert following in L[start]
        for _ in range(6):
            (z,) = L[path[-1]] - {path[-2]}
            path.append(z)
        assert path[-1] == start and len(set(path)) == 7
        p = [sub(s.point(x), s.pos[t]) for x in path[:-1]]
        signs, cells = [], []
        for j in range(7):
            b = p[(j + 1) % 7]
            d = dot(p[j - 1], cross(p[j], b))
            assert d.lo > 0 or d.hi < 0
            signs.append(1 if d.lo > 0 else -1)
            cells.append(cell(norm2(sub(p[j - 1], b))))
        return tuple(sorted(test_star(p))), tuple(signs), tuple(cells)

    counts = Counter()
    for t, L in full.items():
        for v, w in L:
            if v not in full:
                continue
            counts["oriented"] += 1
            for a in L[v, w]:
                (b,) = L[v, w] - {a}
                x = state(t, (v, w), a)
                y = state(v, (t, inverse(w)), translate(inverse(w), b))
                assert x[1][0] == y[1][0] and x[2][0] == y[2][0]
                assert not blocked(x[0], 0, y[0], 0, 1)
                assert not reason(signature(x), signature(y))
                counts["orientations"] += 1
                if max(len(x[0]), len(y[0])) <= 8:
                    counts["low"] += 1
    print("case", "AB"[case], counts)
    return counts


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    guides = json.loads((here / "long_straight_cover.json").read_text())
    for c in (0, 1):
        assert audit(c, guides[c]) == {
            "oriented": [216, 228][c], "orientations": [432, 456][c], "low": [20, 4][c]
        }
