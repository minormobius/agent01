"""Seven changes cannot complete the seven specified stars of the common fifth disk."""

from itertools import combinations, product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_far345 import (together, complete, repair, start, gap, far, far345, read,
                                  bound569, enclose, blocked, complement, trial, tests,
                                  scope, ray, add, Q)
from long_straight_pair6 import clash, filters, reject
from long_straight_turn569 import coordinates, run_native


def single_filters(f, record):
    l, r, joint = record
    t, i, j = l[0]
    u, k, m = r[0]
    assert t == u and tuple(sorted(l[0])) in f and tuple(sorted(r[0])) in f
    assert len([a for a in f if t in a]) == 3
    assert (i, j, k, m) == {291: (551, 105, 385, 106), 345: (566, 175, 569, 176)}[t]
    assert (t, i, k) in [(291, 551, 385), (345, 566, 569)]
    for a, tip in [(l, i), (r, k)]:
        tests(f+[(t, tip, 617)], a[1])
        assert all(set(row) <= set(range(618)) for row in a[1])
    trial(f, t, i, k, 617, joint)
    return l[1], [[618 if v == 617 else v for v in row] for row in r[1]]


def native(binary, base, mode, jobs, early, joint=(), *, crossings=(), prior=None):
    assert jobs and early and bool(joint) == (mode in (4, 5, 8, 10))
    assert (mode == 10) == bool(crossings) == (prior is not None)
    lines = [[mode]] + base
    if joint:
        lines += [[len(joint)], *joint]
    lines += [[len(early)], *early]
    if crossings:
        lines += [[len(crossings)], *crossings, prior]
    lines.append([len(jobs)])
    for job in jobs:
        lines.extend(job)
    data = "".join(" ".join(map(str, row))+"\n" for row in lines)
    out = subprocess.run([binary], input=data, check=True, text=True, stdout=subprocess.PIPE)
    counts = tuple(map(int, out.stdout.split()))
    print("mode, jobs, visits, empty, early, both", mode, *counts)
    assert len(counts) == 5 and counts[0] == len(jobs)
    assert counts[1] == 2*sum(counts[2:])-counts[0]
    return counts


def extra532(p, f, edge):
    # moved532() in far(q,g) has already proved that either 532 is fixed
    # or it lies on this arc. Cover the extra thousandth as well.
    assert edge == [291, 385, 106]
    rows = [[385, 617, 205, 532, 533]]
    tests(f+[(291, 385, 617)], rows)
    unit = Q//10000
    cuts = [-120, -40, 0, 10, 15, 18, 20, 21, 22]
    for lo, hi in zip(cuts, cuts[1:]):
        w = p.copy()
        v = ray(p, [205, 533, 532], (1, 1, lo*unit, hi*unit))
        w[532] = add(p[205], v)
        blocked(w, edge, rows, [[-1, -1, 443, 520]], tip=617)


def pair(p, f, rows, binary, fine):
    # The turn at 566 and positive root for 567 come from gap() and far().
    a = read("short291")
    b = read("eight")[0]
    assert a[0][0][0] == 291 and b[0][0][0] == 345
    free = {552, 553}.union(*(r["triple"] for r in rows))
    assert free.isdisjoint(scope(a) | scope(b))
    assert {175, 345, 346, 566, 567}.isdisjoint(free)
    assert free.intersection({205, 532, 533}) == {532}
    assert [r["triple"] for r in rows if 532 in r["triple"]] == [[311, 531, 532]]
    extra532(p, f, a[1][0])
    narrow_pair(p, f, a, b, binary, fine)


def narrow_pair(p, f, a, b, binary, fine):
    # With the positive 567 root and h in [-11,101], this forces
    # the (-,-) [443,520] arc. Its exclusion is a separate hypothesis
    # in pair() and does not transfer to a different 532 or 533.
    a[1][2] = [[-1, -1, 300, 426], [-1, -1, 443, 520], [1, -1, 0, 49]]
    assert b[1][2] == [[-1, -1, 0, 25], [-1, 1, 0, 140], [1, 1, 0, 17]]
    base = coordinates(p, 44 if fine else 40)
    turns = [[1, -1, 0, 11], [1, 1, 0, 101]]
    dummy = [[1, 1, 0, 1]]
    early = []
    for mode, record in [(6, a), (7, b)]:
        one, two = single_filters(f, record)
        early.append(one+two)
        # Only the tested bridge occurs in the supplied contact list.
        # The dummy coordinate cannot cause a rejection in these modes.
        native(binary, base, mode, list(product(turns, complement(record[0][2]), dummy)), one)
        native(binary, base, mode, list(product(turns, dummy, complement(record[1][2]))), two)

    # Same old parameter for both projections. The last interval keeps
    # the entire first right arc at 291, so it needs no upper cut.
    cuts = [0, 30, 60, 85, 101]
    bands = turns[:1] + [[1, 1, l, h] for l, h in zip(cuts, cuts[1:])]
    clash(p, f, (a[1][0], (-1, -1, 300, 426)), (b[1][0], (-1, -1, 0, 25)))
    for h, u, v in zip(bands, [372, 372, 380, 401, 426], [64, 52, 50, 39, 16], strict=True):
        right = ([[-1, -1, u, 426]] if u < 426 else []) + a[1][2][2:]
        native(binary, base, 4, list(product([h], a[0][2], right)), early[0], a[2])
        right = [[-1, 1, v, 140]] + b[1][2][2:]
        native(binary, base, 5, list(product([h], b[0][2], right)), early[1], b[2])
        clash(p, f, (a[1][0], (-1, -1, 300, u)), (b[1][0], (-1, 1, 0, v)))


def triple(p, f, rows, fine):
    # Relax both partner pairs simultaneously. No restriction on 346 or 405.
    free = {552, 553, 346, 405, 567}.union(*(r["pair"] for r in rows))
    edge = bound569(p, f, free)
    a, b = read("eight")[1:]
    assert scope(a) & free == {567} and scope(b) & free == {567, 569}
    assert a[0][0][0] == 291 and b[0][0][0] == 345
    assert (175, 566, 567) in f and free.isdisjoint({175, 566, 176, 345, 344})
    single_filters(f, a)
    single_filters(f, b)
    l, r, cases = a
    assert r[2] == [[-1, -1, 322, 426], [-1, -1, 443, 518], [1, -1, 0, 49]]
    old = [175, 566, 567]
    for lo, hi in [(-14, 0), (0, 20)]:
        w = enclose(p, old, lo, hi)
        filters(w, f, l, r)
        assert 569 not in set(b[0][0]).union(*b[0][1])
        blocked(w, b[0][0], b[0][1], complement(b[0][2]), tip=617)
        cuts = [-26, -23, -19, -15, -11, -4, 0, 4, 8]
        for x, y in zip(cuts, cuts[1:]):
            blocked(enclose(w, edge, x, y), b[1][0], b[1][1], complement(b[1][2]), tip=617)
    w = enclose(p, old, -14, 20)
    checked = trial(f, 291, 551, 385, 617, cases)
    assert reject(w, l, r, checked, l[2], [[-1, -1, 363, 426]]+r[2][1:]) == (320, 5)
    assert (free-{569}).isdisjoint(set().union(*b[2]))
    x, y = (291, 385, 620), (345, 569, 618)
    crossings = [(*e, *t) for s, t in ((x, y), (y, x)) for e in combinations(s, 2)]
    tests(f+[x, y], crossings)
    jobs = list(product([[1, -1, 0, 26], [1, 1, 0, 8]], b[0][2], b[1][2]))
    counts = run_native(p, b[2], crossings, [-1, -1, 322, 363], jobs, fine=fine)
    assert counts == (18, 66142, 0, 1360, 31720)


def eight(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert Q % 10000 == 0 and (len(p), len(f)) == (617, 847)
    rows = read("remaining8")
    a = [r for r in rows if r["pair"] == [566, 567]]
    b = [r for r in rows if r["triple"] == [346, 405, 567]]
    assert len(a) == 3 and len(b) == 2 and len(rows) == 8
    assert [r for r in rows if r["with292"]] == a+b
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/"near"
        source = Path(__file__).with_name("long_straight_free531.cpp")
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, source, "-o", binary], check=True)
        pair(p, f, a, binary, fine)
    triple(p, f, b, fine)
    rest = [r for r in rows if r not in a+b]
    assert all(r["pair"] == [292, 385] and not r["with292"] for r in rest)
    print("remaining without 292, with 292", len(rest), 0)
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    gap(q, g)
    for fine in (False, True):
        far(q, g, fine=fine)
        far345(q, g, fine=fine)
        eight(q, g, fine=fine)
