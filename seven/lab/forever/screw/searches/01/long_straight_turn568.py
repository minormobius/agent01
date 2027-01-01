"""A collision between 311 and 344 even when all of 566 through 569 move."""

from itertools import product
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

from long_straight_drop567 import (project311, reduce567, reduce588, reduce590, reduce592,
                                   reduce551, finish, together, complete, repair, start,
                                   read, scope, filters, trial, clash)
from long_straight_turn588 import (kernel, adjacent, enclose, tests, blocked, complement,
                                   Q, norm2, sub)
from long_straight_pair6 import rescaled
from long_straight_paths import ray
from check import add


def old_turns(p, f):
    (d, cases, arcs), left = read("turn568")
    (e, first, keep), old, _ = read("turn569")
    assert d == [176, 344, 568] and e == [176, 345, 569]
    assert tuple(d) in f and tuple(e) in f and (176, 568, 569) in f
    assert arcs == [[-1, -1, 138, 235], [-1, 1, 507, 510], [1, -1, 0, 38], [1, 1, 0, 69]]
    assert keep == [[1, -1, 0, 79], [1, 1, 0, 4]]
    used = set()
    unit = Q//1000
    pool = [r for r in f if {568, 569}.isdisjoint(r)]
    for edge, rows, bounds in [(d, cases, arcs), (e, first, keep)]:
        tests(pool+[(*edge[:2], 617)], rows)
        print("old filter", edge, blocked(p, edge, rows, complement(bounds), tip=617))
        used |= set(edge[:2]).union(*rows) - {617}
    used |= adjacent(p, f, e, (1, -1, 26*unit, 79*unit), [568, 344, old])

    counts = [distance_leaves(p, d, e, *box, -26, 4) for box in arcs[:2]+[[1, -1, 14, 38]]]
    print("nonunit edge rectangles", counts)
    assert counts == [24, 1, 71]
    return d, left, used


def distance_leaves(p, d, e, *z):
    unit = Q//1000

    def separate(chart, sign, l, h, a, b):
        w = enclose(p, e, a, b)
        w[568] = add(p[176], ray(p, d, (chart, sign, l*unit, h*unit)))
        dist = norm2(sub(w[568], w[569]))
        if dist.lo > Q or dist.hi < Q:
            return 1
        if h-l >= b-a:
            m = (l+h)//2
            assert l < m < h
            return separate(chart, sign, l, m, a, b)+separate(chart, sign, m, h, a, b)
        m = (a+b)//2
        assert a < m < b
        return separate(chart, sign, l, h, a, m)+separate(chart, sign, l, h, m, b)

    return separate(*z)


def project568(p, f, d, left, right, cases, *, fine=False):
    assert d == [176, 344, 568]
    assert left[0] == [344, 568, 176] and right[0] == [344, 407, 177]
    assert left[2] == [[-1, 1, 800, 1000], [1, -1, 0, 26], [1, 1, 0, 26]]
    assert right[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    rows = trial(f, 344, 568, 407, 617, cases)
    # Include all of [-14,69] and round the upper end out to 70.
    cuts = [-14, 0, 20, 40, 55, 62, 70]
    for lo, hi in zip(cuts, cuts[1:]):
        w = enclose(p, d, lo, hi)
        filters(w, f, left, right)
        for s in (1, -1):
            print("corner", lo, hi, s, rescaled(w, rows, 26, 680, 740, 60, first_sign=s))

    turns = [[1, -1, 0, 14], [1, 1, 0, 70]]
    far = [[-1, -1, 700, 1000], [1, -1, 0, 90]]
    jobs = list(product(turns, left[2][:1], far+[[1, 1, 638, 1000]]))
    jobs += list(product(turns, left[2][1:], far+[[1, 1, 638, 680], [1, 1, 740, 1000]]))
    with TemporaryDirectory() as tmp:
        exe = Path(tmp)/"turn"
        source = Path(__file__).with_name("long_straight_turn588.cpp")
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", exe], check=True)
        return kernel(exe, 3, p, cases, left[1], jobs, fine)


def conflict568(q, g, constrain, *, omit405=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    arm, used, (_, right, cases) = project311(p, f)
    d, left, required = constrain(p, f)
    if omit405:
        left[1] = [r for r in left[1] if 405 not in r]
    counts = project568(p, f, d, left, right, cases)
    assert counts == (22, 46920, 30, 1741, 21700)
    for box in (arm[2][0], arm[2][-1]):
        clash(p, f, (arm[0], tuple(box)), (right[0], (-1, -1, 166, 700)))
    used |= required | (scope([left, right, cases]) - {568})
    print("required change among", len(used), sorted(used))
    assert not omit405 or 405 not in used
    assert used <= set(range(617)) and used.isdisjoint({552, 553, 566, 567, 568, 569})
    return used


def force568(q, g):
    used = conflict568(q, g, old_turns)
    assert len(used) == 43
    return used


def reduce568(q, g, groups):
    used = force568(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    print("after moving 568 and 569", *map(len, out))
    assert list(map(len, out)) == [8, 6]
    assert all(len({344, 345, 346, 530, 532}.intersection(s)) == 1 for s in out[0])
    for s in out[1]:
        print("seven-center candidate", *s)
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce592(q, g, reduce551(q, g, finish(q, g)))
    reduce568(q, g, reduce567(q, g, reduce588(q, g, reduce590(q, g, groups))))
