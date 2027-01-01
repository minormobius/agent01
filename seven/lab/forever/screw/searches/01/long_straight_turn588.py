"""Track both endpoints of the 235/236 crossing through their coupled turn."""

from itertools import combinations, product
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from long_straight_turn590 import (reduce590, reduce592, enclose, reduce551, finish,
                                   together, complete, repair, start, read, scope,
                                   tests, trial, filters, adjacent, blocked, complement,
                                   QUARTETS, Q, coordinates, paired)
from check import norm2, sub

TURNS = [[1, -1, 0, 45], [1, 1, 0, 2]]


def constrain(p, f, x, y, ca, cb):
    # x turns 589 and solves 588. y turns 588 and solves 589.
    assert x[0] == [116, 236, 589] and y[0] == [116, 235, 588]
    assert x[2] == [[-1, -1, 230, 649], [1, -1, 0, 774], [1, 1, 0, 2], [1, 1, 48, 90]]
    assert y[2] == [[-1, 1, 388, 391], [1, -1, 0, 45], [1, 1, 0, 702], [1, 1, 777, 850]]
    pool = [r for r in f if {588, 589}.isdisjoint(r)]
    used = set()
    for (edge, cases, keep), witnesses, j, m, sign, rest in [
            (x, ca, 588, 235, 1, [1, -1, 45, 774]),
            (y, cb, 589, 236, -1, [1, 1, 2, 702])]:
        assert tuple(edge) in f
        tests(pool + [(*edge[:2], 617)], cases)
        used |= set(edge[:2]).union(*cases) - {617}
        print("old angle", edge, blocked(p, edge, cases, complement(keep), tip=617))
        for box, signs in [(keep[0], (1, -1)), (keep[3], (1, -1)), (rest, (1, -1)),
                           (keep[1], (sign,)), (keep[2], (sign,))]:
            d, s, lo, hi = box
            arc = d, s, lo*(Q//1000), hi*(Q//1000)
            used |= adjacent(p, f, edge, arc, [j, m, sum(witnesses, [])],
                             test=paired, signs=signs)
    return used


def kernel(exe, mode, p, rows, early, jobs, fine):
    assert all(max(r) <= 618 for r in early)
    lines = [[mode]] + coordinates(p, 44 if fine else 40)
    if rows:
        assert mode != 2 and all(max(r) <= 619 for r in rows)
        lines += [[len(rows)], *rows]
    else:
        assert mode == 2
    lines += [[len(early)], *early, [len(jobs)]]
    for job in jobs:
        lines.extend(job)
    data = "".join(" ".join(map(str, row)) + "\n" for row in lines)
    result = subprocess.run([exe], input=data, text=True, stdout=subprocess.PIPE, check=True)
    counts = tuple(map(int, result.stdout.split()))
    print("task", mode, "jobs, visits, empty, early, both", counts)
    if mode in (3, 4):
        return counts
    expected = [(12, 184942, 95, 17634, 74748), (45, 236779, 24, 7632, 110756),
                (2, 7532, 0, 3767, 0)]
    if fine:
        expected = [(12, 184948, 95, 17637, 74748), (45, 236971, 24, 7632, 110852),
                    (2, 7532, 0, 3767, 0)]
    assert counts == expected[mode]


def force588(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    x, y, ca, cb, (a, b), extra = read("turn588")
    used = constrain(p, f, x, y, ca, cb)
    (left, _, first), (_, right, second) = read("pair6")[2:4]
    assert left[0] == [235, 591, 115] and right[0] == [236, 388, 117]
    assert a[0] == [235, 588, 116] and b[0] == [236, 589, 116]
    assert a[2] == [[-1, -1, 285, 485], [1, -1, 0, 16], [1, 1, 495, 780]]
    assert b[2] == [[-1, 1, 465, 640], [1, -1, 545, 910], [1, 1, 0, 110]]
    first += [r for r in extra if 619 in r]
    for i, (turn, other, l, r, rows) in enumerate([(y, x, left, a, first),
                                                    (x, y, b, right, second)]):
        base = enclose(p, other[0], -45, 2)
        for h in range(-45, 1, 5):
            filters(enclose(base, turn[0], h, min(h+5, 2)), f, l, r)
        used |= scope([l, r, rows]) - {588, 589}
    # Right tips are 618 in a joint test, although a single bridge filter
    # uses 617 on both arms.
    early0 = [[618 if i == 617 else i for i in r] for r in a[1]]
    early0 += [r for r in extra if 619 not in r]
    used |= set().union(*early0) - {588, 589, 617, 618}
    trial(f, 235, 591, 588, 617, first+early0)
    trial(f, 236, 589, 388, 617, second+b[1])
    jobs1 = list(product(TURNS, [b[2][0], [1, -1, 545, 715], b[2][2]], right[2]))
    for lo, hi in [(20, 45), (12, 20), (10, 12)]:
        jobs1 += list(product([[1, -1, lo, hi]], [[1, -1, 715, 910]], right[2]))

    with TemporaryDirectory() as tmp:
        exe = Path(tmp)/"pair"
        source = Path(__file__).with_suffix(".cpp")
        flags = ["-O2", "-ftrapv", "-DSEVEN_FINE_GRID"] if fine else ["-O3"]
        subprocess.run(["g++", *flags, "-std=c++20", source, "-o", exe], check=True)
        kernel(exe, 1, p, second, b[1], jobs1, fine)

        # Given a completed 236, turn 589 is in [-10,2]. Earlier values
        # for 588 put the two neighbors strictly more than a unit apart.
        w = enclose(enclose(p, x[0], -10, 2), y[0], -45, -12)
        assert (116, 588, 589) in f
        d = norm2(sub(w[588], w[589]))
        assert d.lo*10**6 >= 1000570*Q
        print("old squared distance lower bound in millionths", d.lo*10**6//Q)
        turns = [[1, -1, 0, 12], [1, 1, 0, 2]]
        jobs0 = list(product(turns, left[2], a[2][1:]))
        kernel(exe, 0, p, first, early0, jobs0, fine)

        # The two remaining bridges are disjoint simplices. Check them
        # together using the positive root for 589 given 588.
        u, v = (235, 588, 617), (236, 589, 618)
        contacts = [(*e, *t) for s, t in ((u, v), (v, u)) for e in combinations(s, 2)]
        tests(f+[u, v], contacts)
        jobs2 = list(product(turns, a[2][:1], [[1, -1, 715, 910]]))
        kernel(exe, 2, p, [], contacts, jobs2, fine)

    print("required change among", len(used), sorted(used))
    assert len(used) == 44 and used.isdisjoint({588, 589}) and used <= set(range(617))
    return used


def reduce588(q, g, groups):
    used = force588(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    expected = {tuple(sorted((552, 553)+b)) for b in QUARTETS if {464, 534, 550}.isdisjoint(b)}
    print("after both moving bridges", *map(len, out))
    assert len(expected) == 8 and {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [11, 8]
    assert all({552, 553} <= set(s) for group in out for s in group)
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce592(q, g, reduce551(q, g, finish(q, g)))
    reduce588(q, g, reduce590(q, g, groups))
