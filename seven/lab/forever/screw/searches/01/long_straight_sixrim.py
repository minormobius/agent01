"""All six obstructed stars and all 385 bridges simultaneously."""

from collections import Counter
from itertools import combinations

from long_straight_sixjoint import (join, four, verify, together, complete, repair, start,
                                    root, refine, identify6, check_pairs, norm2,
                                    circle, rat, add, sub)
from long_straight_twomove import third, read


def refit(q, p, f):
    assert (len(p), len(f)) == (635, 871)
    p, f = p.copy(), f.copy()

    def turn(a, b, c, d, x):
        assert tuple(sorted((a, b, c))) in f[:847]
        u, v = sub(p[b], p[a]), sub(p[c], p[a])
        assert d in (-1, 1)
        return add(p[a], circle(u, v, d, rat(abs(x), 10**7), 1 if x >= 0 else -1))

    p[552] = q[552]
    p[552] = turn(110, 232, 552, 1, -2114756)
    p[553] = third(p[110], p[552], p[233], -1)
    changed = {292, 311, 346, 385, 405, 531, 532, 552, 553, 567, 568, 569}
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in changed)
    assert all(p[i] == q[i] for i in range(617) if i not in changed)
    for k, t, sign, rows in [
            (617, 235, -1, [(588, 116, -1, -1512001), (591, 115, -1, -6827717)]),
            (620, 236, -1, [(589, 116, 1, -9248707), (388, 117, -1, -901003)]),
            (632, 345, 1, [(566, 175, 1, -7255699), (569, 176, -1, -46544)])]:
        for h, (b, c, d, x) in enumerate(rows):
            assert (t, b, k+h) in f and (t, k+h, k+2) in f
            p[k+h] = turn(t, b, c, d, x)
        anchors = (p[t], p[k], p[k+1])
        p[k+2] = refine(root(*anchors, sign), *anchors)

    for row in [(232, 387, 111, -1, 5577661), (378, 387, 111, -1, 4552340),
                (346, 567, 175, -1, -2682165), (566, 567, 175, -1, -4302254)]:
        f.append((*row[:2], len(p)))
        p.append(turn(*row))
    identify6(p, f)
    check_pairs(p, f, {552, 553, *range(617, 623), *range(632, 639)})
    return p, f


def rim(p, f):
    assert (len(p), len(f)) == (639, 875)
    p, f = p.copy(), f.copy()
    for a, b, c, d, x in read("sixrim"):
        assert tuple(sorted((a, b, c))) in f[:847] and d in (-1, 1)
        u, v = sub(p[b], p[a]), sub(p[c], p[a])
        f.append((a, b, len(p)))
        p.append(add(p[a], circle(u, v, d, rat(abs(x), 10**7), 1 if x >= 0 else -1)))
    counts = Counter(e for t in f[:847] for e in combinations(sorted(t), 2))
    boundary = {e for e, n in counts.items() if n == 1}
    assert len(boundary) == 385
    for a, b, c in f[847:]:
        if b < 617:
            assert a < b and c >= 617
            boundary.remove((a, b))
    assert not boundary
    counts = identify6(p, f)
    assert {t for t in counts if counts[t] == 7} == set(range(232)) | {
        235, 236, 291, 311, 344, 345}
    check_pairs(p, f, set(range(639, len(p))))
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    rim(*refit(q, *join(q, g, four(q, g, verify(q, g)))))
