"""Four compatible bridges. Either remaining star fits, but the two cannot both fit."""

from long_straight_threeangles import (together, complete, repair, start, read, scope, four,
                                        ROWS, turn, roots, identify6, check_pairs, tests,
                                        Q, ray, sub, add, pierces, norm2)
from long_straight_pair6 import filters, trial, rescaled, reject
from long_straight_mirror314 import cover


def old(p):
    v = p.copy()
    for (t, j, k, x, a, y, b, _, _, sg, _, _), h in zip(ROWS[:2], (42, 152)):
        v = turn(v, [j, k, t], 1, h*(Q//1000), h*(Q//1000))
        v[x] = roots(v, j, t, a)[sg]
        v[y] = roots(v, k, t, b)[sg]
    return v


def impossible(p, f):
    # Only the 617 old sites enter the obstruction. The early and joint
    # contacts do not even require 292, 385, 552 or 553 to be fixed.
    first, second = read("last311")
    used = scope(first) | scope(second)
    assert used.isdisjoint({292, 385, 552, 553})
    print("required old positions", len(used), sorted(used))
    l, r, cases = first
    a, b, more = second
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    filters(p, f, l, r)
    filters(p, f, a, b)
    trial(f, 311, 531, 532, 617, cases)
    other = trial(f, 344, 568, 407, 617, more)
    assert a[2] == [[-1, 1, 820, 963], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 7, 1000], [1, -1, 0, 114], [1, 1, 626, 1000]]
    # First cover 344 independently, including the corner where two
    # tips simultaneously approach old vertices.
    reject(p, a, b, other, a[2], [[-1, -1, 600, 1000]])
    reject(p, a, b, other, a[2][:1], b[2][1:])
    reject(p, a, b, other, a[2][1:], [b[2][1], [1, 1, 626, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, other, 24, 680, 740, 60))
    for fine in (False, True):
        counts = cover(p, cases, f, l[2], r[2], [-1, -1, 7, 600], fine)
        assert counts == (14, 786, 8, 154, 238)


def controls(q, g):
    pairs = read("pair6")
    scopes = [scope(a) | scope(b) for a, b in zip(pairs[::2], pairs[1::2])]
    p, f = four(q, g, scopes)
    assert (len(p), len(f)) == (629, 863)
    assert {(345, 569, 627), (345, 626, 628), (345, 627, 628)} <= set(f)
    for t, j, k, x, a, y, b, *_ in ROWS[:2]:
        assert {face for face in f if not {t, x, y}.isdisjoint(face)} == {
            tuple(sorted(r)) for r in [(j, k, t), (j, t, x), (j, a, x), (k, t, y), (k, b, y)]}
    v = old(p)
    changed = {292, 385, 552, 553, 311, 531, 532, 343, 407, 465}
    assert all(norm2(sub(v[i], q[i])).lo > 0 for i in changed)
    assert all(v[i] == q[i] for i in range(617) if i not in changed)

    def tip(t, i, j, z):
        assert tuple(sorted((t, i, j))) in f[:847]
        h = z*(Q//10**6)
        return add(v[t], ray(v, [t, i, j], (-1, 1, h, h)))

    # Adjust the right bridge slightly further for these two alternatives.
    v[627] = tip(345, 569, 176, 11500)
    v[628] = roots(v, 345, 626, 627)[1]
    v.extend([tip(311, 531, 204, 80000), tip(311, 532, 205, -633000)])
    v.append(roots(v, 311, 629, 630)[1])
    v.extend([tip(344, 568, 176, 862822), tip(344, 407, 177, -266916)])
    v.append(roots(v, 344, 632, 633)[1])
    left = [(311, 531, 629), (311, 532, 630)]
    first = [(311, 629, 631), (311, 630, 631)]
    right = [(344, 568, 632), (344, 407, 633)]
    second = [(344, 632, 634), (344, 633, 634)]
    # Verify both from scratch relative to the original fifth disk.
    for t, w, faces in [
            (311, v[:632], f+left+first),
            (344, v[:631]+v[632:], f+left+[tuple(i-int(i>631) for i in face)
                                          for face in right+second])]:
        counts = identify6(w, faces)
        assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {
            235, 236, 291, 345, t}
        check_pairs(w, faces, changed | set(range(617, len(w))))
    # At these exact tips, neither sign for the missing vertex at 311 works.
    both = f+left+first+right+second
    assert pierces(v, tests(both, [[311, 631, 344, 407, 633]]))
    v[631] = roots(v, 311, 629, 630)[-1]
    assert pierces(v, tests(both, [[531, 629, 311, 630, 631]]))
    print("both alternatives passed, both signs obstructed")
    return v[:617], f[:847]


def last(q, g):
    assert Q % 10**6 == 0
    p, f = controls(q, g)
    impossible(p, f)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    last(*together(*complete(*repair(*start()))))
