"""Three disjoint pairs force crossings, even with the whole sixth ring free."""

from itertools import combinations

from long_straight_compat6 import partition
from long_straight_corner344 import rescaled
from long_straight_force305 import (read, filters, tests, trial, paired,
                                    together, complete, repair, start)
from long_straight_paths import ray
from long_straight_528 import factored
from check import add, Q


def reject(p, left, right, rows, first, second):
    assert first and second
    result = factored(p, left[:2]+[first], right[:2]+[second],
                      rows, test=paired, depth_limit=38)
    print("center, excluded rectangles, empty rectangles", left[0][0], *result)
    return result


def project(p, f, data):
    left, right, cases = data
    filters(p, f, left, right)
    t, i, a = left[0]
    _, j, b = right[0]
    rows = trial(f, t, i, j, len(p), cases)
    if t == 291:
        assert (i, a, j, b) == (551, 105, 385, 106)
        assert left[2] == [[-1, -1, 0, 471], [-1, 1, 0, 358],
                           [1, -1, 0, 53], [1, 1, 0, 69], [1, 1, 212, 344]]
        assert right[2] == [[-1, -1, 322, 426], [1, -1, 0, 49]]
        reject(p, left, right, rows, left[2][:-1], right[2])
        reject(p, left, right, rows, left[2][-1:], [[1, -1, 0, 49], [-1, -1, 372, 426]])
        return right[0], (-1, -1, 322, 372)
    if t == 345:
        assert (i, a, j, b) == (566, 175, 569, 176)
        assert right[2] == [[-1, 1, 5, 118], [1, 1, 0, 16]]
        reject(p, left, right, rows, left[2], [[-1, 1, 52, 118]])
        reject(p, left, right, rows, left[2], [[1, 1, 0, 16]])
        return right[0], (-1, 1, 5, 52)
    if t == 235:
        assert (i, a, j, b) == (591, 115, 588, 116)
        assert right[2] == [[-1, -1, 291, 422], [1, -1, 0, 16]]
        reject(p, left, right, rows, left[2], right[2][1:])
        return right[0], (-1, -1, 291, 422)
    if t == 236:
        assert (i, a, j, b) == (589, 116, 388, 117)
        assert left[2] == [[-1, 1, 511, 616], [1, -1, 701, 881], [1, 1, 0, 108]]
        reject(p, left, right, rows, left[2][::2], right[2])
        reject(p, left, right, rows, [[1, -1, 701, 755]], right[2])
        return left[0], (1, -1, 755, 881)
    if t == 311:
        assert (i, a, j, b) == (531, 204, 532, 205)
        assert left[2] == [[-1, -1, 328, 1000], [1, 1, 0, 10],
                           [1, 1, 68, 73], [1, 1, 728, 1000]]
        reject(p, left, right, rows, left[2][1:]+[[-1, -1, 344, 1000]], right[2])
        return left[0], (-1, -1, 328, 344)
    assert (t, i, a, j, b) == (344, 568, 176, 407, 177)
    assert left[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert right[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    rest = [[-1, -1, 340, 1000], [1, -1, 0, 90]]
    reject(p, left, right, rows, left[2][:1], rest+[[1, 1, 638, 1000]])
    reject(p, left, right, rows, left[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("344 rescaled boxes", rescaled(p, rows, 24, 680, 740, 60))
    return right[0], (-1, -1, 166, 340)


def clash(p, f, first, second):
    (e, x), (g, y) = first, second
    a, b = [tuple(sorted([*h[:2], v])) for h, v in ((e, 617), (g, 618))]
    assert set(a).isdisjoint(b)
    rows = tests(f+[a, b], [(*edge, *tri) for u, tri in ((a, b), (b, a))
                           for edge in combinations(u, 2)])

    def visit(l, r, u, v, depth=0):
        A = ray(p, e, (*x[:2], l, r))
        B = ray(p, g, (*y[:2], u, v))
        if paired(p+[add(p[e[0]], A), add(p[g[0]], B)], rows):
            return 1
        assert depth < 24, (l/Q,r/Q,u/Q,v/Q)
        if r-l > v-u:
            m = (l+r)//2
            return visit(l, m, u, v, depth+1) + visit(m, r, u, v, depth+1)
        m = (u+v)//2
        return visit(l, r, u, m, depth+1) + visit(l, r, m, v, depth+1)

    count = visit(*(k*(Q//1000) for k in (*x[2:], *y[2:])))
    print("incompatible charts, boxes", e, x, g, y, count)
    return count


def scope(record):
    (e, a, _), (g, b, _), c = record
    return set(e+g).union(*a, *b, *c) - {617, 618, 619}


def verify(q, g):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    links = partition(g)
    data = read("pair6")
    assert [r[0][0][0] for r in data] == [291, 345, 235, 236, 311, 344]
    for left, right, _ in data:
        t = left[0][0]
        assert {i for i, j, k in g[847:1232] if j == t and k in links[t]} | {
            j for i, j, k in g[847:1232] if i == t and k in links[t]
        } == {left[0][1], right[0][1]}
    scopes = []
    for a, b in zip(data[::2], data[1::2]):
        clash(p, f, project(p, f, a), project(p, f, b))
        scopes.append(scope(a) | scope(b))
    return scopes


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify(*together(*complete(*repair(*start()))))
