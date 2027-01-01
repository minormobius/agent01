"""The entire old turn at 311 fails when the 344 bridge is projected tightly."""

from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_threeangles import (together, complete, repair, start, read, turn, roots,
                                        Q, blocked, complement, tests, scope, classify, ROWS,
                                        mirror)
from long_straight_pair6 import trial, reject, rescaled
from long_straight_mirror314 import cover


def motion(p, lo, hi):
    u = Q//10**6
    v = turn(p, [204, 205, 311], 1, lo*u, hi*u)
    v[531] = roots(v, 204, 311, 530)[1]
    v[532] = roots(v, 205, 311, 533)[1]
    return v


def filter_bands(p, f, record, cuts):
    edge, cases, keep = record
    tests(f+[(*edge[:2], 617)], cases)
    for l, h in zip(cuts, cuts[1:]):
        assert l < h
        v = motion(p, 1000*l, 1000*h)
        blocked(v, edge, cases, complement(keep), tip=617)
    print("filter", edge, "bands", len(cuts)-1)


def squeeze(q, g):
    p, f = q[:617], g[:847]
    assert Q % 10**6 == 0 and (len(p), len(f)) == (617, 847)
    assert ROWS[0][:10] == (311, 204, 205, 531, 530, 532, 533, -26, 47, 1)
    classify(mirror(p, f), f, ROWS[0], read("threeangles")[0])
    first, second, cuts = read("squeeze311")
    # After classification neither projection needs any of the two
    # other pairs. Use the reference at those unused labels only.
    assert {292, 385, 552, 553}.isdisjoint(scope(first) | scope(second))
    l, r, cases = first
    a, b, more = second
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert {311, 531, 532}.isdisjoint(set(a[0]).union(*a[1], *more))
    assert a[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 130, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    tests(f+[(344, 568, 617)], a[1])
    blocked(p, a[0], a[1], complement(a[2]), tip=617)
    filter_bands(p, f, b, [-26, 0, 25, 47])
    # joint() uses only the bridge axes and the joint contacts.
    assert {311, 531, 532}.isdisjoint(b[0])
    other = trial(f, 344, 568, 407, 617, more)
    reject(p, a, b, other, a[2], [[-1, -1, 400, 1000]])
    reject(p, a, b, other, a[2], [[-1, -1, 290, 400]])
    reject(p, a, b, other, a[2], b[2][1:2])
    reject(p, a, b, other, a[2][:1], b[2][2:])
    reject(p, a, b, other, a[2][1:], [[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, other, 24, 680, 740, 60))
    filter_bands(p, f, l, list(range(-26, 45, 5))+[47])
    filter_bands(p, f, r, list(range(-26, -14, 2))+list(range(-14, 32, 5))
                 +[33, 35, 37, 39, 41, 43, 45, 47])
    trial(f, 311, 531, 532, 617, cases)
    assert cuts[0] == -26000 and cuts[-1] == 47000 and len(cuts) == 47
    args = []
    for lo, hi in zip(cuts, cuts[1:]):
        assert lo < hi
        args.append(motion(p, lo, hi))
    source = Path(__file__).with_name("long_straight_mirror314.cpp")
    for fine in (False, True):
        with TemporaryDirectory() as tmp:
            binary = Path(tmp)/"cover"
            flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
            subprocess.run(["g++", "-O3", "-std=c++20", "-DSEVEN_TIGHT_ROOT",
                            *flags, source, "-o", binary], check=True)
            totals = [0]*5
            for w in args:
                values = cover(w, cases, f, l[2], r[2], [-1, -1, 130, 290], fine, binary=binary)
                totals = [x+y for x, y in zip(totals, values, strict=True)]
            print("fine, totals", fine, totals)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    squeeze(*together(*complete(*repair(*start()))))
