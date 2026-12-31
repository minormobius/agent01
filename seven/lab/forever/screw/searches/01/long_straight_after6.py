"""Remaining possibilities for an exact six-position repair."""

from long_straight_pairsix import six, together, complete, repair, start
from long_straight_pairfour import roots, scope, read, clash
from long_straight_pair6 import project


def reduce_sets(q, g, found):
    p, f = q[:617], g[:847]
    assert len(found) == 202
    for i, j, cases in [
            (244, 393, [[245, 393, 80, 128, 129], [130, 393, 131, 245, 498]]),
            (250, 395, [[249, 395, 105, 290, 550], [249, 505, 135, 250, 395]]),
            (313, 534, []), (342, 408, [])]:
        group = roots(p, f, i, j, cases, set())
        found = [s for s in found if i not in s or not group.isdisjoint(s)]
        print("after reflection at", i, len(found))
    assert len(found) == 129

    a, b = read("pair6")[4:]
    a[1][1] = [r for r in a[1][1] if {566, 567}.isdisjoint(r)]
    a[2] = [r for r in a[2] if {566, 567}.isdisjoint(r)]
    b[2] = [r for r in b[2] if {464, 465}.isdisjoint(r)]
    clash(p, f, project(p, f, a), project(p, f, b))
    used = scope(a) | scope(b)
    assert used.isdisjoint({464, 465, 566, 567})
    found = [s for s in found if not used.isdisjoint(s)]
    assert len(found) == 108
    for s in found:
        print("six-site candidate", *s)
    return found


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce_sets(q, g, six(q, g))
