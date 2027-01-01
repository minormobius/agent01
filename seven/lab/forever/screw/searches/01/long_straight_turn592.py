"""Opposite views of 592/593 keep the 235 and 236 bridges in collision."""

from long_straight_turn551 import (reduce551, finish, together, complete, repair, start,
                                   read, scope, tests, trial, filters, reject, clash,
                                   adjacent, blocked, complement, ray, Q, add)
from long_straight_pair6 import project
from long_straight_56 import PAIRS, QUARTETS


def enclose(p, edge, lo, hi):
    v = ray(p, edge, (1, 1, lo*(Q//1000), hi*(Q//1000)))
    w = p.copy()
    w[edge[2]] = add(p[edge[0]], v)
    return w


def constrain(p, f, data, j, other, cutoff):
    (edge, cases, keep), witnesses = data
    u, t, k = edge
    assert tuple(edge) in f and {k, j} == {592, 593}
    assert keep[-2][:3] == [1, -1, 0] and keep[-1][:3] == [1, 1, 0]
    pool = [r for r in f if {k, j}.isdisjoint(r)] + [(u, t, 617)]
    tests(pool, cases)
    print("old angle", k, blocked(p, edge, cases, complement(keep), tip=617))
    used = set(edge[:2]).union(*cases) - {617}
    boxes = keep[:-2] + [[1, -1, cutoff, keep[-2][-1]]]
    assert 0 < cutoff < keep[-2][-1] and len(boxes) == len(witnesses)
    for (d, s, lo, hi), rows in zip(boxes, witnesses):
        box = d, s, lo*(Q//1000), hi*(Q//1000)
        used.update(adjacent(p, f, edge, box, [j, other, rows]))
    return used


def force592(q, g):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    x, y, left, right = read("turn592")
    assert x[0][0] == [125, 240, 593] and y[0][0] == [125, 239, 592]
    assert x[0][2][-1][-1] == 8 and y[0][2][-1][-1] == 16
    used = constrain(p, f, x, 592, 239, 20) | constrain(p, f, y, 593, 240, 6)
    # Each projection bounds the same pair. Enclosing them independently
    # only enlarges the domain. In particular zero is allowed on both axes.
    v = enclose(p, x[0][0], -20, 8)
    w = enclose(v, y[0][0], -6, 16)
    a, b = read("pair6")[2:4]
    a = a[:2] + [[r for r in a[2] if {592, 593}.isdisjoint(r)]]
    assert scope(a).isdisjoint({592, 593})
    first = project(p, f, a)
    assert left[0] == [236, 589, 116] and right[0] == [236, 388, 117]
    assert left[2] == [[-1, 1, 511, 616], [1, -1, 701, 881], [1, 1, 0, 118]]
    filters(w, f, left, right)
    rows = trial(f, 236, 589, 388, 617, b[2])
    for l, h in [(-6, 5), (5, 16)]:
        reject(enclose(v, y[0][0], l, h), left, right, rows, left[2][:1], right[2][:1])
    reject(w, left, right, rows, left[2][:1], right[2][1:])
    reject(w, left, right, rows, [left[2][2], [1, -1, 701, 755]], right[2])
    clash(w, f, first, (left[0], (1, -1, 755, 881)))
    used |= (scope(a) | scope([left, right, b[2]])) - {592, 593}
    assert len(used) == 58 and used.isdisjoint({592, 593})
    print("required change among", len(used), sorted(used))
    return used


def reduce592(q, g, groups):
    used = force592(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    quartets = [b for b in QUARTETS if {464, 534, 550}.isdisjoint(b)]
    pairs = [a for a in PAIRS if 592 not in a]
    expected = {tuple(sorted(a+b)) for a in pairs for b in quartets}
    assert len(expected) == 24 and {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [33, 24]
    print("after bounding 592 and 593", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce592(q, g, reduce551(q, g, finish(q, g)))
