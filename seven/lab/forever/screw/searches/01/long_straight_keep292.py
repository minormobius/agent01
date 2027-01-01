"""Keep the old position at 292 and complete its star after the four-site repair."""

from long_straight_optimal import (together, complete, repair, start, rim, point, roots,
                                   identify6, check_pairs)
from long_straight_pair6 import read, project, trial, clash, reject, scope, filters


def extend(q, g, cost):
    assert cost in (4, 6)
    p, f = rim(q, g, cost, alternate=cost == 6)
    assert p[292] is q[292] and p[385] is q[385]
    tips = {(a, b): k for a, b, k in f[847:] if b < 617}
    assert len(tips) == 385
    moved = []
    for a, b, c, z in [(292, 385, 106, 58044324), (292, 434, 107, -1407645),
                        (305, 413, 198, -560000)]:
        assert tuple(sorted((a, b, c))) in f[:847]
        k = tips[a, b]
        assert sum(k in face for face in f) == 1
        moved.append(k)
        p[k] = point(p, a, b, c, 1, z)
    n = len(p)
    p.append(roots(p, 292, moved[0], moved[1])[1])
    f.extend((292, k, n) for k in moved[:2])
    counts = identify6(p, f)
    extra = {292, 311, 344} if cost == 4 else {235, 236, 292, 311, 344}
    assert {t for t, v in counts.items() if v == 7} == set(range(232)) | extra
    check_pairs(p, f, set(moved) | {n})
    return p, f


def conflict(w, h):
    # All sixth-ring triangles may be discarded and rebuilt. The
    # calculation also ignores the optional change of 552,553.
    p, f = w[:617], h[:847]
    first, second = read("keep292")
    l, r, rows = first
    assert l[0] == [291, 551, 105] and r[0] == [291, 385, 106]
    assert r[2] == [[-1, -1, 322, 426], [-1, -1, 443, 471], [1, -1, 0, 49]]
    filters(p, f, l, r)
    reject(p, l, r, trial(f, 291, 551, 385, 617, rows), l[2], [[-1, -1, 372, 426]]+r[2][1:])
    y = project(p, f, second)
    assert y == ([345, 569, 176], (-1, 1, 5, 52))
    clash(p, f, (r[0], (-1, -1, 322, 372)), y)
    fixed = scope(first) | scope(second)
    assert fixed.isdisjoint({552, 553})
    print("which old positions cannot all stay fixed", len(fixed), sorted(fixed))
    return fixed


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    a, b = extend(q, g, 4)
    c, d = extend(q, g, 6)
    assert b[:847] == d[:847]
    # Compare interval endpoints as a regression test. Both placements
    # use identical formulas for the old quartet and keep all other
    # old sites in the projection fixed.
    for i in conflict(a, b):
        assert all((u.lo, u.hi) == (v.lo, v.hi) for u, v in zip(a[i], c[i], strict=True))
