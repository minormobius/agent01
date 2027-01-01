"""Exclude the two 534/535 quartets by widening the forced collision arcs."""

from long_straight_56 import run, factor, PAIRS, QUARTETS, together, complete, repair, start
from long_straight_pair6 import read, scope, tests, filters, trial, reject, clash, rescaled
from long_straight_swing import adjacent
from long_straight_gates import blocked
from long_straight_paths import complement, ray
from check import Q, add


def constrain534(p, f):
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    unit = Q//1000
    (edge, cases, keep), arcs, first, second = read("turn534")
    assert edge == [207, 313, 534] and tuple(edge) in f
    assert keep == [[-1, -1, 845, 1000], [-1, 1, 210, 321], [-1, 1, 464, 553],
                    [1, -1, 0, 40], [1, -1, 95, 295], [1, 1, 0, 1000]]
    pool = [r for r in f if {534, 535}.isdisjoint(r)] + [(207, 313, 617)]
    tests(pool, cases)
    print("534 filter", blocked(p, edge, cases, complement(keep), tip=617))
    used = set(edge[:2]).union(*cases) - {617}
    assert [box for box, _ in arcs] == keep[:3]+[keep[4], [1, 1, 50, 1000]]
    for (d, s, l, h), rows in arcs:
        used.update(adjacent(p, f, edge, (d, s, l*unit, h*unit), [535, 314, rows]))

    return used, edge, first, second


def projection(q, g):
    p, f = q[:617], g[:847]
    used, edge, first, second = constrain534(p, f)
    unit = Q//1000

    def enclose(l, h):
        w = p.copy()
        w[534] = add(p[207], ray(p, edge, (1, 1, l*unit, h*unit)))
        return w

    # Zero represents the unchanged old position. Include it throughout.
    w = enclose(-40, 50)
    a, b, c = first
    assert a[0] == [311, 531, 204] and b[0] == [311, 532, 205]
    assert a[2] == [[-1, -1, 245, 1000], [1, 1, 0, 10],
                    [1, 1, 68, 73], [1, 1, 728, 1000]]
    filters(w, f, a, b)
    rows = trial(f, 311, 531, 532, 617, c)
    reject(w, a, b, rows, a[2][1:3], b[2])
    survivors = [(a[0], tuple(x)) for x in (a[2][0], a[2][-1])]

    a, b, c = second
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 755, 905], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    # Only the first filter needs the finer partition. The right filter
    # contains no test on 534, so it is identical on all pieces.
    assert all(534 not in row for row in b[1])
    cuts = [-40, 5, 27, 38, 44, 50]
    for lo, hi in zip(cuts, cuts[1:]):
        filters(enclose(lo, hi), f, a, b)
    rows = trial(f, 344, 568, 407, 617, c)
    far = [b[2][1], [-1, -1, 700, 1000]]
    reject(w, a, b, rows, a[2][:1], far+[b[2][2]])
    reject(w, a, b, rows, a[2][1:], far+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("344 rescaled", rescaled(w, rows, 24, 680, 740, 60))
    for arc in survivors:
        clash(w, f, arc, (b[0], (-1, -1, 166, 700)))
    used.update((scope(first) | scope(second)) - {534})
    assert used.isdisjoint({534, 535, 550, 551, 566, 567, 552, 553, 588, 589,
                            590, 591, 592, 593})
    print("required change among", len(used), sorted(used))
    return used


def reduce534(q, g, groups):
    factor(groups[1])
    used = projection(q, g)
    result = [[s for s in group if not used.isdisjoint(s)] for group in groups]
    quartets = [b for b in QUARTETS if 534 not in b]
    assert len(quartets) == 12
    expected = {tuple(sorted(a+b)) for a in PAIRS for b in quartets}
    assert {tuple(sorted(s)) for s in result[1]} == expected
    print("surviving six-site sets", *map(len, result))
    assert list(map(len, result)) == [60, 48]
    return result


def finish(q, g):
    groups, stronger = run(q, g, details=True)
    result = reduce534(q, g, groups)
    assert stronger.isdisjoint({464, 465, 568, 569})
    out = [[s for s in group if not stronger.isdisjoint(s)] for group in result]
    quartets = [b for b in QUARTETS if {464, 534}.isdisjoint(b)]
    expected = {tuple(sorted(a+b)) for a in PAIRS for b in quartets}
    assert {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [56, 44]
    print("after omitting 464", *map(len, out))
    for s in out[1]:
        print("surviving seven-center candidate", *s)
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    finish(q, g)
