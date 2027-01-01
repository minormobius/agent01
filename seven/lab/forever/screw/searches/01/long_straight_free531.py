"""Exclude the only remaining support avoiding 566 and 567 with star 292."""

from itertools import combinations, product
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess

from long_straight_turn313 import (together, complete, repair, start, read, scope, trial,
                                   tests, paired, reject, blocked, complement, adjacent,
                                   root, identify6, check_pairs, Q, add, sub, norm2)
from long_straight_turn569 import coordinates
from long_straight_turn592 import enclose
from long_straight_corner344 import rescaled
from long_straight_19 import circle
from check import rat


OLD = [[1, -1, 0, 360], [1, 1, 0, 18]]
RIGHT = [[-1, -1, 220, 730], [1, 1, 0, 50]]
OTHER = [[-1, -1, 0, 285]]


def controls(p, f):
    changed = {305, 413, 542, 530, 531}
    assert {r for r in f if changed.intersection(r)} == {
        (198, 199, 305), (198, 304, 413), (198, 305, 413), (199, 305, 542),
        (199, 542, 543), (204, 310, 530), (204, 311, 531), (204, 530, 531)}
    for h, left, right in [(-150, (-420000, -676667), (851667, -253333)),
                           (-300, (-503333, -533333), (870000, -91667))]:
        w = enclose(p, [204, 311, 531], h, h)
        w[530] = root(w[204], w[310], w[531], -1)
        w[305] = add(w[198], circle(sub(w[199], w[198]), sub(p[305], w[198]),
                                    -1, rat(714, 1000), -1))
        w[413] = root(w[198], w[304], w[305], 1)
        w[542] = root(w[199], w[543], w[305], 1)
        assert all(norm2(sub(w[i], p[i])).lo > 0 for i in changed)
        for t, arms, sign in [
                (311, [(531, 204, -1, left[0]), (532, 205, -1, left[1])], 1),
                (344, [(568, 176, -1, right[0]), (407, 177, -1, right[1])], 1),
                (291, [(551, 105, 1, 1000), (385, 106, -1, -429000)], -1)]:
            q, g = w.copy(), f.copy()
            for i, j, chart, z in arms:
                assert tuple(sorted((t, i, j))) in f
                g.append((t, i, len(q)))
                q.append(add(q[t], circle(sub(q[i], q[t]), sub(q[j], q[t]),
                                          chart, rat(abs(z), 10**6), 1 if z > 0 else -1)))
            q.append(root(q[t], q[617], q[618], sign))
            g.extend([(t, 617, 619), (t, 618, 619)])
            assert identify6(q, g)[t] == 7
            print("control", h, t)
            check_pairs(q, g, changed | {617, 618, 619})


def old531(p, f):
    (edge, rows, keep), far, _, _ = read("turn531")
    assert edge == [204, 311, 531] and tuple(edge) in f
    assert keep == [[-1, -1, 710, 713], [1, -1, 0, 594], [1, 1, 0, 18]]
    pool = [r for r in f if {530, 531}.isdisjoint(r)] + [(204, 311, 617)]
    tests(pool, rows)
    print("old 531", blocked(p, edge, rows, complement(keep), tip=617))
    used = set(edge[:2]).union(*rows) - {617}
    near = [[175, 346, 204, 310, 530], [199, 306, 204, 310, 530],
            [204, 530, 171, 175, 346], [204, 530, 175, 346, 567],
            [310, 530, 199, 200, 306], [310, 530, 199, 306, 543]]
    for (d, s, lo, hi), contacts, signs in [
            (keep[0], far, (1, -1)), ([1, -1, 360, 594], near, (1, -1)),
            (OLD[0], near, (1,)), (OLD[1], near, (1,))]:
        used |= adjacent(p, f, edge, (d, s, lo*(Q//1000), hi*(Q//1000)),
                         [530, 310, contacts], signs=signs, test=paired)
    return edge, used


def project(p, f, edge, a, b):
    left, right, cases = b
    assert left[0] == [344, 568, 176] and right[0] == [344, 407, 177]
    assert left[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert a[0][0] == [311, 531, 204] and a[1][0] == [311, 532, 205]
    for t, ends in [(311, a), (344, b)]:
        i, j = ends[0][0][1], ends[1][0][1]
        m, n = ends[0][0][2], ends[1][0][2]
        assert {z for z in f if t in z} == {
            tuple(sorted(z)) for z in [(t, i, m), (t, m, n), (t, n, j)]}
    assert {530, 531}.isdisjoint(set().union(*left[1], *cases))
    tests(f+[(344, 568, 617)], left[1])
    print("344 left", blocked(p, left[0], left[1], complement(left[2]), tip=617))
    for h, ranges in [(a[1], RIGHT), (right, [[-1, -1, 0, 1000],
                                              [1, -1, 0, 90], [1, 1, 638, 1000]])]:
        assert 530 not in set().union(*h[1])
        tests(f+[(*h[0][:2], 617)], h[1])
        for lo in range(-360, 1, 40):
            w = enclose(p, edge, lo, min(lo+40, 18))
            print("right", h[0], lo, blocked(w, h[0], h[1], complement(ranges), tip=617))
    rows = trial(f, 344, 568, 407, 617, cases)
    rest = [[-1, -1, 285, 1000], [1, -1, 0, 90]]
    reject(p, left, right, rows, left[2][:1], rest+[[1, 1, 638, 1000]])
    reject(p, left, right, rows, left[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, rows, 24, 680, 740, 60))


def native(p, f, a, b, *, fine=False):
    trial(f, 311, 531, 532, 617, a[2])
    with TemporaryDirectory() as tmp:
        binary = Path(tmp)/"cover"
        flags = ["-DSEVEN_FINE_GRID", "-ftrapv"] if fine else []
        subprocess.run(["g++", "-O3", "-std=c++20", *flags, Path(__file__).with_suffix(".cpp"),
                        "-o", binary], check=True)
        for mode, ls, rs in [
                (0, [[-1, -1, 0, 1000], [-1, 1, 0, 1000], [1, -1, 0, 1000],
                     [1, 1, 630, 1000]], OTHER), (1, [[1, 1, 0, 630]], RIGHT)]:
            h = a[1] if mode else b[1]
            early = a[0][1]+[[618 if z == 617 else z for z in row] for row in h[1]]
            i, j = (311, 531, 617), (*h[0][:2], 618)
            early += [[*e, *t] for u, t in [(i, j), (j, i)] for e in combinations(u, 2)
                      if len({*e, *t}) == 5]
            tests(f+[i, j], early)
            lines = [[mode]]+coordinates(p, 44 if fine else 40)
            for group in ([a[2]] if mode else [])+[early]:
                lines.append([len(group)])
                lines.extend(group)
            jobs = list(product(OLD, ls, rs))
            lines.append([len(jobs)])
            for job in jobs:
                lines.extend(job)
            data = "".join(" ".join(map(str, row))+"\n" for row in lines)
            result = subprocess.run([binary], input=data, check=True, text=True,
                                    stdout=subprocess.PIPE)
            counts = tuple(map(int, result.stdout.split()))
            print("mode, jobs, visits, empty, early, both", mode, *counts)
            assert counts == [(8, 7518, 0, 3763, 0), (4, 957164, 0, 471574, 7010)][mode]


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    controls(p, f)
    edge, used = old531(p, f)
    a, b = read("pair6")[4:6]
    project(p, f, edge, a, b)
    native(p, f, a, b, fine=fine)
    used |= (scope(a) | scope(b)) - {530, 531}
    assert len(used) == 39 and used.isdisjoint({305, 413, 542, 530, 531, 552, 553})
    print("required change among", len(used), sorted(used))
    return used


def reduce531(q, g, rows, *, fine=False):
    assert len(rows) == 13
    used = force(q, g, fine=fine)
    rows = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
    extra = [r for r in rows if r["with292"]]
    assert (len(rows), len(extra)) == (12, 9)
    assert all({566, 567}.intersection(r["triple"]+r["pair"]) for r in extra)
    print("remaining, with 292", len(rows), len(extra))
    return rows


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce531(q, g, read("remaining13"))
