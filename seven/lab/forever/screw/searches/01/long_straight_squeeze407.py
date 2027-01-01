"""Neither remaining motion of 407 permits full stars at both 311 and 344."""

from itertools import product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_threeangles import (together, complete, repair, start, read, turn, roots,
                                       Q, scope, classify, ROWS, mirror)
from long_straight_pair6 import trial, filters, rescaled
from long_straight_mirror314 import cover, compiler
from long_straight_turn588 import kernel


def bands(p, row, step):
    t, j, k, x, a, y, b, low, high, sg, *_ = row
    unit = Q//10**6
    for lo in range(1000*low, 1000*high, step):
        hi = min(lo+step, 1000*high)
        w = turn(p, [j, k, t], 1, lo*unit, hi*unit)
        w[x] = roots(w, j, t, a)[sg]
        w[y] = roots(w, k, t, b)[sg]
        yield w


def plus(x, y):
    return [a+b for a, b in zip(x, y, strict=True)]


def squeeze(q, g):
    p, f = q[:617], g[:847]
    assert Q % 10**6 == 0 and (len(p), len(f)) == (617, 847)
    old = mirror(p, f)
    first, second = read('squeeze407')
    assert {292, 385, 552, 553}.isdisjoint(scope(first) | scope(second))
    l, r, cases = first
    a, b, more = second
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 780, 1000], [1, -1, 0, 30], [1, -1, 850, 1000]]
    assert b[2] == [[-1, -1, 0, 1000], [1, -1, 0, 160], [1, 1, 580, 1000], [-1, 1, 0, 60]]
    trial(f, 311, 531, 532, 617, cases)
    early = a[1]+[[618 if x == 617 else x for x in row] for row in b[1]]
    trial(f, 344, 568, 407, 617, more+early)
    # This subset suffices at the simultaneous coincidences.
    subset = [1, 2, 9, 12, 13, 15, 16, 17, 18, 22, 26, 28, 48, 53]
    corner = trial(f, 344, 568, 407, 617, [more[i] for i in subset])

    # At 344 remove the upper tail of the negative half and chart +.
    # The missing 680..740 rectangle at the short left arc is handled below.
    tail = [[-1, -1, 700, 1000], b[2][1]]
    jobs = list(product(a[2][::2], tail+[b[2][2]]))
    jobs += list(product(a[2][1:2], tail+[[1, 1, 580, 680], [1, 1, 740, 1000]]))
    projected = [[-1, -1, 0, 700], b[2][3]]
    centers = {}
    for i, step, wider in [(1, 3000, 10000), (2, 300, 750)]:
        row = ROWS[i]
        t = row[0]
        assert t == 342+i and 407 in (row[3], row[5])
        classify(old, f, row, read('threeangles')[i])
        centers[t] = list(bands(p, row, step))
        for w in centers[t]:
            filters(w, f, l, r)
            filters(w, f, a, b)
        counts = [0, 0]
        for j, w in enumerate(bands(p, row, wider), 1):
            counts = plus(counts, rescaled(w, corner, 30, 680, 740, 65))
        print('center, regular bands, corner bands, leaves', t, len(centers[t]), j, counts)

    source = Path(__file__).with_name("long_straight_turn588.cpp")
    for fine in (False, True):
        with TemporaryDirectory() as tmp, compiler(fine) as binary:
            exe = Path(tmp)/"project"
            flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
            subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", exe], check=True)
            for t, group in centers.items():
                first_counts, second_counts = [0]*5, [0]*5
                for w in group:
                    second_counts = plus(second_counts, kernel(exe, 4, w, more, early, jobs, fine))
                    for arc in projected:
                        values = cover(w, cases, f, l[2], r[2], arc, fine, binary=binary)
                        first_counts = plus(first_counts, values)
                print('center, fine, totals at 344 and 311', t, fine, second_counts, first_counts)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    squeeze(*together(*complete(*repair(*start()))))
