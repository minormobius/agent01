"""The 312 triple and 568 pair together still cannot separate 311 from 344."""

from itertools import product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_turn313 import (together, complete, repair, start, reduce313, tests,
                                   blocked, complement, adjacent, paired, Q, scope,
                                   root, filters, trial, reject, clash, cover, read)
from long_straight_turn568 import old_turns, enclose, kernel
from long_straight_drop310 import reduce310


def project312(p, f):
    (edge, rows, arcs), contacts = read("turn312")
    assert edge == [205, 206, 312] and tuple(edge) in f and len(contacts) == 4
    assert arcs == [[-1, 1, 529, 573], [1, -1, 0, 211], [1, 1, 0, 59], [1, 1, 591, 596]]
    pool = [r for r in f if {312, 415, 533}.isdisjoint(r)] + [(205, 206, 617)]
    tests(pool, rows)
    print("old 312", blocked(p, edge, rows, complement(arcs), tip=617))
    used = set(edge[:2]).union(*rows) - {617}
    u = Q//1000
    # Reverse the axis to use 206 as origin when solving 415.
    boxes = [arcs[0], [1, -1, 5, 211], [1, 1, 16, 59], arcs[3]]
    for (d, s, lo, hi), cases in zip(boxes, contacts):
        used |= adjacent(p, f, [206, 205, 312], (d, -s, lo*u, hi*u),
                         [415, 313, cases], test=paired)
    # Solve 533 from the other endpoint. Its negative root pierces an old face.
    for sign, hi in ((-1, 5), (1, 16)):
        used |= adjacent(p, f, edge, (1, sign, 0, hi*u),
                         [533, 532, [[532, 533, 206, 207, 313]]], signs=(-1,))
    w = enclose(p, edge, -5, 16)
    w[533] = root(w[205], w[532], w[312], 1)
    return w, used


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    w, used = project312(p, f)
    d, a, required = old_turns(w, f)
    assert required.isdisjoint({415, 568, 569})
    used |= required - {312, 533}

    first, (_, b, other) = read("skip345")
    l, r, cases = first
    cases[:] = [t for t in cases if {312, 415, 533, 567}.isdisjoint(t)]
    other = [t for t in other if 533 not in t]
    second = [a, b, other]
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert l[2] == [[-1, -1, 328, 1000], [1, 1, 0, 10], [1, 1, 68, 73], [1, 1, 728, 1000]]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 800, 1000], [1, -1, 0, 26], [1, 1, 0, 26]]
    assert b[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    moving = {312, 415, 533, 568, 569}
    assert scope(first).isdisjoint(moving) and scope(second).isdisjoint(moving - {568})
    used |= scope(first) | (scope(second) - {568})
    filters(p, f, l, r)
    reject(p, l, r, trial(f, 311, 531, 532, 617, cases), l[2][1:3], r[2])
    cuts = [-14, 0, 20, 40, 55, 62, 70]
    for lo, hi in zip(cuts, cuts[1:]):
        filters(enclose(p, d, lo, hi), f, a, b)
    trial(f, 344, 568, 407, 617, other)
    # The positive arc on 344-407 can be rejected using 311 alone.
    # Hence there is no need for a separate two-tip corner chart at 344.
    turns = [[1, -1, 0, 14], [1, 1, 0, 70]]
    jobs = list(product(turns, a[2], [[-1, -1, 600, 1000], b[2][1]]))
    with TemporaryDirectory() as tmp:
        exe = Path(tmp)/"turn"
        source = Path(__file__).with_name("long_straight_turn588.cpp")
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", exe], check=True)
        counts = kernel(exe, 3, p, other, a[1], jobs, fine)
        assert counts == (12, 13558, 20, 1403, 5362)
    for arc in l[2][::3]:
        clash(p, f, (l[0], tuple(arc)), (b[0], (-1, -1, 166, 600)))
    clash(p, f, (l[0], tuple(l[2][3])), (b[0], tuple(b[2][-1])))
    assert cover(p, cases, f, l[2][:1], r[2], b[2][-1], fine) == (2, 130, 0, 7, 59)
    assert len(used) == 45 and used.isdisjoint(moving | {552, 553})
    print("fixed positions excluding 311 and 344", len(used), sorted(used))
    return used


def reduce312(q, g, rows, *, fine=False):
    used = force(q, g, fine=fine)
    rest = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
    assert (len(rows), len(rest), sum(r["with292"] for r in rest)) == (25, 24, 21)
    assert all(312 not in r["triple"] for r in rest)
    assert rest == read("remaining24")
    print("remaining, with 292", len(rest), sum(r["with292"] for r in rest))
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    from long_straight_mirror346 import reduce346
    from long_straight_mirror314 import reduce314
    q, g = together(*complete(*repair(*start())))
    rows = reduce314(q, g, reduce346(q, g))
    rows = reduce310(q, g, reduce313(q, g, rows))
    reduce312(q, g, rows)
