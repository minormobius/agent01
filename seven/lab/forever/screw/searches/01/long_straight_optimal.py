"""Matching four-, six- and eight-site repairs, all with 385 bridges."""

from collections import Counter
from itertools import combinations

from long_straight_threeangles import (together, complete, repair, start, read, mirror, roots,
                                      Q, add, sub, norm2, cross, check_pairs, identify6)
from long_straight_fiveofsix import rat, circle, scale
from long_straight_twomove import third


def point(p, t, j, k, d, value):
    # Signed hundred-millionths of the half-angle tangent.
    assert d in (-1, 1) and abs(value) <= 10**8
    u, v = sub(p[j], p[t]), sub(p[k], p[t])
    if d == 1 and abs(value) < 5*10**6:
        # Group the displacement from the original opposite vertex.
        z = rat(value, 10**8)
        a = add(scale(sub(u, scale(v, rat(2))), z), scale(cross(u, v), rat(2)))
        return add(p[k], scale(a, z*(rat(1)+z*z).inv()))
    return add(p[t], circle(u, v, d, rat(abs(value), 10**8), 1 if value >= 0 else -1))


def fan(p, f, t, sign, arms):
    n = len(p)
    assert len(arms) == 2
    for j, k, d, v in arms:
        assert tuple(sorted((t, j, k))) in f[:847]
        f.append((t, j, len(p)))
        p.append(point(p, t, j, k, d, v))
    p.append(roots(p, t, n, n+1)[sign])
    f.extend([(t, n, n+2), (t, n+1, n+2)])


def build(q, g, cost, *, alternate=False):
    # Alternate six-change case uses the 235/236 pair instead of 291/345.
    assert not alternate or cost == 6
    assert cost in (4, 6, 8) and Q % 10**8 == 0
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    changed = {311, 531, 532, 533}
    targets = {311, 344}
    assert {r for r in f if changed.intersection(r)} == {
        (204, 205, 311), (204, 311, 531), (204, 530, 531),
        (205, 311, 532), (205, 312, 533), (205, 532, 533)}
    if cost == 8 or alternate:
        assert {r for r in f if {552, 553}.intersection(r)} == {
            (110, 232, 552), (110, 552, 553), (110, 233, 553)}
        p[552] = point(p, 110, 232, 552, 1, -21147560)
        p[553] = third(p[110], p[552], p[233], -1)
        changed.update((552, 553))
        targets.update((235, 236))
        fan(p, f, 235, -1, [(588, 116, -1, -15120010), (591, 115, -1, -68277170)])
        fan(p, f, 236, -1, [(589, 116, 1, -92487070), (388, 117, -1, -9010030)])
    if cost >= 6 and not alternate:
        assert {r for r in f if {292, 385}.intersection(r)} == {
            (106, 107, 292), (106, 291, 385), (106, 292, 385), (107, 292, 434)}
        p[:617] = mirror(p[:617], f[:847])
        changed.update((292, 385))
        targets.update((291, 345))
        fan(p, f, 291, 1, [(385, 106, -1, 30204650), (551, 105, 1, 4950700)])
        fan(p, f, 345, 1, [(566, 175, 1, -73108330), (569, 176, -1, 1100000)])
    p[311] = point(p, 204, 205, 311, 1, 4520785)
    p[533] = point(p, 205, 312, 533, 1, -1210181)
    p[531] = roots(p, 204, 311, 530)[1]
    p[532] = roots(p, 205, 311, 533)[1]
    fan(p, f, 311, 1, [(531, 204, 1, -78444368), (532, 205, -1, -66055642)])
    fan(p, f, 344, 1, [(568, 176, -1, 83961379), (407, 177, -1, -28134214)])
    print('old changes', sorted(changed))
    assert len(changed) == cost and all(norm2(sub(p[i], q[i])).lo > 0 for i in changed)
    assert all(p[i] == q[i] for i in range(617) if i not in changed)
    counts = identify6(p, f)
    assert {t for t, n in counts.items() if n == 7} == set(range(232)) | targets
    check_pairs(p, f, changed | set(range(617, len(p))))
    return p, f


def rim(q, g, cost, *, alternate=False):
    p, f = build(q, g, cost, alternate=alternate)
    n = len(p)
    original = {(a, b): k for a, b, k in g[847:1232]}
    es = Counter(e for t in f[:847] for e in combinations(sorted(t), 2))
    boundary = {e for e, count in es.items() if count == 1}
    assert len(boundary) == 385 and boundary == set(original)
    for a, b, k in f[847:]:
        if b < 617:
            boundary.remove((a, b))
    rows = [[232, 387, 111, -1, 5577661], [378, 387, 111, -1, 4552340],
            [346, 567, 175, -1, -2456666], [566, 567, 175, -1, -4302254]] + read("sixrim")
    patch = {(313, 415): (-1, 5395000), (346, 405): (-1, -7250058)}
    angles = {}
    for a, b, c, d, x in rows:
        d, x = patch.pop((a, b), (d, x))
        angles[a, b] = c, d, 10*x
    assert not patch and len(angles) == 373
    if cost == 4 or alternate:
        angles[292, 385] = 106, 1, 38562680
        angles[345, 566] = 175, 1, -73108330
        angles[345, 569] = 176, -1, 1100000
    assert len(boundary) == 385-2*(cost-2)
    for a, b in sorted(boundary):
        f.append((a, b, len(p)))
        first = (a, b) == (363, 424) or a in {235, 236} or {a, b} & {552, 553}
        second = {a, b} & {291, 292, 385} and (a, b) != (292, 385)
        if (cost < 8 and not alternate and first) or ((cost == 4 or alternate) and second):
            # The original tip is used only with its original anchors.
            assert p[a] is q[a] and p[b] is q[b]
            p.append(q[original[a, b]])
        else:
            c, d, x = angles[a, b]
            assert tuple(sorted((a, b, c))) in f[:847]
            p.append(point(p, a, b, c, d, x))
    counts = identify6(p, f)
    targets = [311, 344, 235, 236] if alternate else [311, 344, 291, 345, 235, 236][:cost-2]
    assert {t for t, n0 in counts.items() if n0 == 7} == set(range(232)) | set(targets)
    check_pairs(p, f, set(range(n, len(p))))
    return p, f


def verify(q, g):
    for cost in (4, 6, 8):
        rim(q, g, cost)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*together(*complete(*repair(*start()))))
