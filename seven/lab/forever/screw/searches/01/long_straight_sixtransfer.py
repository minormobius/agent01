"""Recover 136 simultaneous singles on the refit that closes all three pairs."""

from long_straight_sixrim import (join, four, verify, together, complete, repair, start,
                                  refit, root, refine, read, identify6, check_pairs,
                                  circle, rat, add, sub, norm2)
from long_straight_137joint import gain


def transfer(q, original, patch):
    old, h = original
    p, f = patch
    assert (len(old), len(h), len(p), len(f)) == (1139, 1506, 639, 875)
    changed = {292, 311, 346, 385, 405, 531, 532, 552, 553, 567, 568, 569}
    assert f[:847] == h[:847]
    assert all(old[i] == q[i] for i in range(617))
    assert all(p[i] == q[i] for i in range(617) if i not in changed)
    assert all(norm2(sub(p[i], q[i])).lo > 0 for i in changed)
    # Retain the last of the four bridge triangles added in refit.
    assert f[-1] == (566, 567, 638)
    p, f = p[:635]+[p[638]], f[:871]+[(566, 567, 635)]
    rows = read("sixtransfer")
    reserved = {(i, j) for _, arms in rows for i, j, *_ in arms}
    reserved.update((i, j) for i, j, k in f[847:] if j < 617)
    where = {}
    for a, b, i in h[847:1232]:
        if (a, b) in reserved:
            continue
        assert not {a, b} & changed
        where[i] = len(p)
        f.append((a, b, len(p)))
        p.append(old[i])
    assert len(where) == 334
    copied = set()
    for j in range(1232, len(h), 2):
        a, i, k = h[j]
        b, l, m = h[j+1]
        assert a == b and k == m
        if i in where and l in where:
            assert a not in changed and a not in copied
            copied.add(a)
            f.extend([(a, where[i], len(p)), (a, where[l], len(p))])
            p.append(old[k])
    assert len(copied) == 124
    for sign, arms in rows:
        tips = []
        for a, b, c, d, x in arms:
            assert tuple(sorted((a, b, c))) in f[:847] and d in (-1, 1)
            u, v = sub(p[b], p[a]), sub(p[c], p[a])
            tips.append(len(p))
            f.append((a, b, len(p)))
            p.append(add(p[a], circle(u, v, d, rat(abs(x), 10**7), 1 if x >= 0 else -1)))
        if sign:
            assert len(arms) == 2 and arms[0][0] == arms[1][0]
            anchors = (p[a], p[tips[0]], p[tips[1]])
            f.extend((a, i, len(p)) for i in tips)
            p.append(refine(root(*anchors, sign), *anchors))
    edges = [(a, b) for a, b, i in f[847:] if b < 617]
    assert len(edges) == 385 and set(edges) == {(a, b) for a, b, i in h[847:1232]}
    counts = identify6(p, f)
    missing = {233, 234, 241, 247, 292, 334, 338, 354, 366, 375, 378}
    assert {i for i in counts if counts[i] == 7} == set(range(379))-missing
    check_pairs(p, f, changed | set(range(617, len(p))))
    return p, f


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    transfer(q, gain(q, g), refit(q, *join(q, g, four(q, g, verify(q, g)))))
